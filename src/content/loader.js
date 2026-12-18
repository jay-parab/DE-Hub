// Loads static course JSON from public/courses/. The app never contains course content.
const base = import.meta.env.BASE_URL;
const cache = {};

async function getJson(path) {
  if (cache[path]) return cache[path];
  const res = await fetch(base + path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  cache[path] = await res.json();
  return cache[path];
}

export const loadCourseIndex = () => getJson('courses/index.json');
export const loadCourse = (id) => getJson(`courses/${id}/course.json`);

// Flat, ordered list of lessons with their module info.
export const lessonList = (course) =>
  course.modules.flatMap((m) =>
    m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title }))
  );
