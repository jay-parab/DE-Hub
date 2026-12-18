// Loads static course JSON from public/courses/. The app never contains course content.
const base = import.meta.env.BASE_URL;
const cache = {};

async function getJson(path) {
  if (cache[path]) return cache[path];
  const res = await fetch(base + path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  cache[path] = await res.json(); // throws if the server returned HTML instead of JSON
  return cache[path];
}

export const loadCourseIndex = () => getJson('courses/index.json');
export const loadCourse = (id) => getJson(`courses/${id}/course.json`);
export const loadLesson = (courseId, lessonId) =>
  getJson(`courses/${courseId}/lessons/${lessonId}.json`);
export const loadRelations = () => getJson('courses/relations.json');

export async function loadAllCourses() {
  const idx = await loadCourseIndex();
  return Promise.all(idx.courses.map((c) => loadCourse(c.id)));
}

// All questions of a course (one file per module; a missing file counts as no questions).
export async function loadCourseQuestions(course) {
  const parts = await Promise.all(
    course.modules.map((m) =>
      getJson(`courses/${course.id}/questions/${m.id}.json`).catch(() => [])
    )
  );
  return parts.flat();
}

// All flashcards of a course (one file per module; a missing file counts as no cards).
export async function loadCourseCards(course) {
  const parts = await Promise.all(
    course.modules.map((m) =>
      getJson(`courses/${course.id}/flashcards/${m.id}.json`).catch(() => [])
    )
  );
  return parts.flat();
}

// Flat, ordered list of lessons with their module info.
export const lessonList = (course) =>
  course.modules.flatMap((m) =>
    m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title }))
  );
