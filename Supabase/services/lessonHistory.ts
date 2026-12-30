import * as Crypto from "expo-crypto";
import { trackWrite } from "../lib/pendingWrites";
import { supabase } from "../lib/supabase";
import { getCurrentDbSessionId } from "./authenticate";

export interface LessonHistoryEntry {
  // null (not 0) means "no attempt in this category" — see logLessonHistory.
  grammarTimeSec?: number | null;
  vocabTimeSec: number;
  grammarAccuracy?: number | null; // 0-100
  vocabAccuracy: number; // 0-100
  totalAccuracy: number; // 0-100
}

// One row per lesson attempt: how long the learner spent on grammar- vs
// vocab-tagged questions (Question.category), and how accurately they answered
// each. lesson_id references levels.level_id (data/curriculum.ts levelRowId),
// so a row records the level practised, not the topic within it. Grammar
// fields are null, not 0, when there was no grammar: a 0 would read as a real
// failed attempt to the ML feature pipeline (ml/fetch_lesson_history.py).
// Song practice is not a level: it goes to song_history (songHistory.ts).
export function logLessonHistory(userId: string, lessonId: string, entry: LessonHistoryEntry) {
  return trackWrite(insertLessonHistory(userId, lessonId, entry));
}

// The user_sessions row to link a history row to. A session restored at app
// launch logs no new sign-in, so this falls back to the learner's latest one.
export async function resolveSessionId(userId: string): Promise<string | null> {
  const current = getCurrentDbSessionId();
  if (current) return current;
  const { data } = await supabase
    .from("user_sessions")
    .select("session_id")
    .eq("user_id", userId)
    .order("sign_in", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data?.session_id ?? null;
}

async function insertLessonHistory(userId: string, lessonId: string, entry: LessonHistoryEntry) {
  const { error } = await supabase.from("lesson_history").insert({
    id: Crypto.randomUUID(),
    user_id: userId,
    session_id: await resolveSessionId(userId),
    lesson_id: lessonId,
    grammar_time: entry.grammarTimeSec ?? null,
    vocab_time: entry.vocabTimeSec,
    grammar_accuracy: entry.grammarAccuracy ?? null,
    vocab_accuracy: entry.vocabAccuracy,
    total_accuracy: entry.totalAccuracy,
  });

  if (error) {
    console.error("Failed to log lesson history:", error.message);
  }
}

// Mirrors ml/priority_features.py's Attempt: one dated pass/fail observation
// for a (user, lesson_id/historyId, category) sequence, chronologically
// ordered, ready for Supabase/services/priorityScore.ts::scoreTopic.
export interface Attempt {
  day: number; // Unix days (seconds / 86400), matching the Python fetch script
  passed: boolean;
  timePerQSec: number;
}

const PASSING_SCORE = 70; // Supabase/services/activityHistory.ts PASSING_SCORE
const QUESTIONS_PER_CATEGORY = 4; // matches data/vocab/lessons.ts: 4 grammar + 4 vocab per topic

function toDayNumber(createdAt: string): number {
  return new Date(createdAt).getTime() / 1000 / 86400;
}

// Reshapes a user's lesson_history rows into per-(lesson_id, category)
// chronological attempt sequences — the exact transform
// ml/fetch_lesson_history.py::to_attempt_groups does for training, so the
// live TS score and the offline-fitted weights stay consistent. Rows with a
// null accuracy/time for a category (e.g. every song-practice row's grammar
// side) contribute no attempt for that category, same as the Python side.
export async function fetchAttemptsByLevel(userId: string): Promise<Map<string, { grammar: Attempt[]; vocab: Attempt[] }>> {
  const { data, error } = await supabase
    .from("lesson_history")
    .select("lesson_id, created_at, grammar_time, vocab_time, grammar_accuracy, vocab_accuracy")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Failed to fetch lesson history attempts:", error.message);
    return new Map();
  }

  const groups = new Map<string, { grammar: Attempt[]; vocab: Attempt[] }>();

  for (const row of data ?? []) {
    if (!row.lesson_id || !row.created_at) continue;
    const day = toDayNumber(row.created_at);
    const entry = groups.get(row.lesson_id) ?? { grammar: [], vocab: [] };
    groups.set(row.lesson_id, entry);

    if (row.grammar_time != null && row.grammar_accuracy != null) {
      entry.grammar.push({
        day,
        passed: row.grammar_accuracy >= PASSING_SCORE,
        timePerQSec: row.grammar_time / QUESTIONS_PER_CATEGORY,
      });
    }
    if (row.vocab_time != null && row.vocab_accuracy != null) {
      entry.vocab.push({
        day,
        passed: row.vocab_accuracy >= PASSING_SCORE,
        timePerQSec: row.vocab_time / QUESTIONS_PER_CATEGORY,
      });
    }
  }

  return groups;
}
