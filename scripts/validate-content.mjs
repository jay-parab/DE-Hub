// Checks course content for mistakes. Run from the project root:  npm run validate
import fs from 'node:fs';
import path from 'node:path';

const root = path.join('public', 'courses');
const errors = [];
const warns = [];
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const TYPES = ['mcq', 'scenario', 'sql', 'pyspark'];

const index = readJson(path.join(root, 'index.json'));
const allLessonIds = new Set();
const courses = index.courses.map((c) => readJson(path.join(root, c.id, 'course.json')));
courses.forEach((c) =>
  c.modules.forEach((m) => m.lessons.forEach((l) => allLessonIds.add(l.id)))
);

const seen = new Set();
const unique = (id, what) => {
  if (seen.has(id)) errors.push(`Duplicate ${what} id: ${id}`);
  seen.add(id);
};

let totals = { lessons: 0, ready: 0, questions: 0, cards: 0 };

for (const course of courses) {
  const dir = path.join(root, course.id);
  const lessonIds = new Set();
  const ready = new Set();
  const qCount = {};
  const cCount = {};

  for (const m of course.modules) {
    for (const l of m.lessons) {
      totals.lessons++;
      if (lessonIds.has(l.id)) errors.push(`Duplicate lesson id in course.json: ${l.id}`);
      lessonIds.add(l.id);
      if (!l.objectives || !l.objectives.length) warns.push(`${l.id} has no exam objectives listed`);
      if (l.ready === false) continue;
      ready.add(l.id);
      totals.ready++;
      const f = path.join(dir, 'lessons', l.id + '.json');
      if (!fs.existsSync(f)) {
        errors.push(`${l.id} is ready but ${f} is missing`);
        continue;
      }
      let d;
      try {
        d = readJson(f);
      } catch (e) {
        errors.push(`${f} is not valid JSON`);
        continue;
      }
      if (d.id !== l.id) errors.push(`${f}: id "${d.id}" does not match "${l.id}"`);
      for (const k of ['concept', 'why', 'simple', 'analogy', 'howItWorks', 'connections'])
        if (!d[k]) errors.push(`${l.id}: missing "${k}"`);
      if (!d.example || !d.example.code) errors.push(`${l.id}: missing example.code`);
      for (const k of ['examNotes', 'misconceptions', 'takeaways'])
        if (!Array.isArray(d[k]) || !d[k].length) errors.push(`${l.id}: missing "${k}"`);
    }

    const qf = path.join(dir, 'questions', m.id + '.json');
    if (fs.existsSync(qf)) {
      for (const q of readJson(qf)) {
        totals.questions++;
        unique(q.id, 'question');
        if (!lessonIds.has(q.lessonId)) errors.push(`${q.id}: unknown lessonId ${q.lessonId}`);
        if (!q.id.startsWith(q.lessonId + '.q')) warns.push(`${q.id}: id does not start with ${q.lessonId}.q`);
        if (!TYPES.includes(q.type)) errors.push(`${q.id}: bad type "${q.type}"`);
        if (!q.prompt || !q.explanation || !q.concept) errors.push(`${q.id}: missing prompt/explanation/concept`);
        const ids = (q.options || []).map((o) => o.id);
        if (ids.length < 3) errors.push(`${q.id}: needs at least 3 options`);
        if (new Set(ids).size !== ids.length) errors.push(`${q.id}: duplicate option ids`);
        if (!ids.includes(q.answer)) errors.push(`${q.id}: answer "${q.answer}" is not an option`);
        (q.options || []).forEach((o) => {
          if (!o.text || !o.why) errors.push(`${q.id}: option ${o.id} needs text and why`);
        });
        qCount[q.lessonId] = (qCount[q.lessonId] || 0) + 1;
      }
    }

    const ff = path.join(dir, 'flashcards', m.id + '.json');
    if (fs.existsSync(ff)) {
      for (const c of readJson(ff)) {
        totals.cards++;
        unique(c.id, 'flashcard');
        if (!lessonIds.has(c.lessonId)) errors.push(`${c.id}: unknown lessonId ${c.lessonId}`);
        if (!c.front || !c.back) errors.push(`${c.id}: needs front and back`);
        cCount[c.lessonId] = (cCount[c.lessonId] || 0) + 1;
      }
    }
  }

  for (const id of ready) {
    const q = qCount[id] || 0;
    const c = cCount[id] || 0;
    if (q < 3 || q > 5) warns.push(`${id}: ${q} questions (aim for 3-5)`);
    if (c < 3) warns.push(`${id}: ${c} flashcards (aim for at least 3)`);
  }
}

const relFile = path.join(root, 'relations.json');
if (fs.existsSync(relFile)) {
  readJson(relFile).forEach((r, i) => {
    if (!allLessonIds.has(r.from)) errors.push(`relations[${i}]: unknown "from" ${r.from}`);
    if (!allLessonIds.has(r.to)) errors.push(`relations[${i}]: unknown "to" ${r.to}`);
  });
}

console.log(
  `Lessons: ${totals.ready} ready of ${totals.lessons} planned | Questions: ${totals.questions} | Flashcards: ${totals.cards}`
);
warns.forEach((w) => console.log('WARN  ' + w));
errors.forEach((e) => console.log('ERROR ' + e));
console.log(errors.length ? `\n${errors.length} error(s) found.` : '\nContent check passed.');
process.exit(errors.length ? 1 : 0);
