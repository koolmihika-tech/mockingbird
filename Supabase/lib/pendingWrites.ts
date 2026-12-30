// Lesson results are saved as the learner leaves a lesson, which can be the
// same moment the next screen reads them. Writes register here so readers can
// wait for them and not show figures from before the lesson.

const pending = new Set<Promise<unknown>>();

export function trackWrite<T>(write: Promise<T>): Promise<T> {
  pending.add(write);
  const done = () => pending.delete(write);
  write.then(done, done);
  return write;
}

export async function pendingWritesSettled(): Promise<void> {
  await Promise.allSettled([...pending]);
}
