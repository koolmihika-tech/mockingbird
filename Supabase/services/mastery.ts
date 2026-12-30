import { CURRICULUM, levelRowId, VOCAB_LESSONS } from "../../data/curriculum";
import { pendingWritesSettled } from "../lib/pendingWrites";
import { supabase } from "../lib/supabase";

export interface TopicMastery {
  focusArea: string;
  accuracy: number | null; // 0-100 average score, or null if never attempted
  attempts: number;
}

export interface SubtopicMastery {
  levelId: string;
  topic: string; // vocab topic title
  accuracy: number | null;
  attempts: number;
}

export interface TopicMasteryDetail {
  focusArea: string;
  overall: TopicMastery;
  subtopics: SubtopicMastery[];
}

type AccuracySum = { total: number; count: number };

type ScoreRow = { key: unknown; score: number | null };

function sumByKey(rows: ScoreRow[]): Map<string, AccuracySum> {
  const sums = new Map<string, AccuracySum>();
  for (const { key, score } of rows) {
    if (score == null) continue;
    const entry = sums.get(String(key)) ?? { total: 0, count: 0 };
    entry.total += score;
    entry.count += 1;
    sums.set(String(key), entry);
  }
  return sums;
}

function toAccuracy(entry: AccuracySum | undefined) {
  return { accuracy: entry ? Math.round(entry.total / entry.count) : null, attempts: entry?.count ?? 0 };
}

// lesson_history.total_accuracy per level (lesson_id == levels.level_id), for one user.
async function fetchAccuracyByLevelRow(userId: string): Promise<Map<string, AccuracySum>> {
  await pendingWritesSettled();
  const { data, error } = await supabase
    .from("lesson_history")
    .select("lesson_id, total_accuracy")
    .eq("user_id", userId);

  if (error) {
    console.error("Failed to fetch lesson history for mastery:", error.message);
  }

  return sumByKey((data ?? []).map((row) => ({ key: row.lesson_id, score: row.total_accuracy })));
}

// lesson_history only records the level, so scores per topic come from
// user_activity_history, whose activity_id is VocabLesson.lessonId.
async function fetchAccuracyByLessonId(userId: string): Promise<Map<string, AccuracySum>> {
  await pendingWritesSettled();
  const { data, error } = await supabase
    .from("user_activity_history")
    .select("activity_id, score")
    .eq("user_id", userId)
    .eq("activity_type", "lesson");

  if (error) {
    console.error("Failed to fetch lesson scores for mastery:", error.message);
  }

  return sumByKey((data ?? []).map((row) => ({ key: row.activity_id, score: row.score })));
}

// One entry per level title in data/curriculum.ts, in level progression order — including
// levels the user hasn't attempted yet (accuracy: null) — so the profile
// page can show a mastery dial for every one.
export async function fetchTopicMastery(userId: string): Promise<TopicMastery[]> {
  const sums = await fetchAccuracyByLevelRow(userId);
  return CURRICULUM.map(({ focusArea, levelName }) => ({
    focusArea,
    ...toAccuracy(sums.get(levelRowId(levelName))),
  }));
}

// Drill-down for the "View details" page: the level's cumulative accuracy,
// plus one entry per vocab topic within it.
export async function fetchTopicMasteryDetail(userId: string, focusArea: string): Promise<TopicMasteryDetail> {
  const [levelSums, lessonSums] = await Promise.all([
    fetchAccuracyByLevelRow(userId),
    fetchAccuracyByLessonId(userId),
  ]);
  const level = CURRICULUM.find((l) => l.focusArea === focusArea);

  return {
    focusArea,
    overall: { focusArea, ...toAccuracy(level && levelSums.get(levelRowId(level.levelName))) },
    subtopics: VOCAB_LESSONS.filter((t) => t.focus_area === focusArea).map((t) => ({
      levelId: t.level_id,
      topic: t.topics,
      ...toAccuracy(lessonSums.get(t.lessonId)),
    })),
  };
}
