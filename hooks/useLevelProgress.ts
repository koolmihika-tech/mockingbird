import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useSupabaseAuth } from "../context/SupabaseAuth";
import { CURRICULUM, getCurrentLevelName, VOCAB_LESSONS, type VocabLesson } from "../data/curriculum";
import { fetchCompletedLessonIds } from "../Supabase/services/activityHistory";
import { fetchUserLevel } from "../Supabase/services/levels";

export type LevelEntry = { levelName: string; topics: VocabLesson[] };
export type LevelStatus = "completed" | "in_progress" | "not_started";

const LEVELS: LevelEntry[] = CURRICULUM.map(({ levelName }) => ({
  levelName,
  topics: VOCAB_LESSONS.filter((l) => l.level_name === levelName),
}));

/** The lesson levels (data/curriculum.ts) with the signed-in user's progress
 *  through them — shared by the Lessons and Flashcards pages. */
export function useLevelProgress() {
  const { user } = useSupabaseAuth();
  // null until loaded
  const [startLevel, setStartLevel] = useState<{ name?: string } | null>(null);
  const [completedLessons, setCompletedLessons] = useState<Set<string> | null>(null);

  useEffect(() => {
    if (!user) return;
    fetchUserLevel(user.id)
      .then((level) => setStartLevel({ name: level?.level_name }))
      .catch(() => setStartLevel({}));
  }, [user]);

  // Which goals are already done, from the lessons logged in
  // user_activity_history. Refetched on focus so a goal finished in a lesson
  // shows its completed state as soon as we come back.
  useFocusEffect(
    useCallback(() => {
      if (!user) {
        setCompletedLessons(new Set());
        return;
      }
      fetchCompletedLessonIds(user.id)
        .then(setCompletedLessons)
        .catch(() => setCompletedLessons(new Set()));
    }, [user])
  );

  const isGoalComplete = useCallback((topic: VocabLesson) => !!completedLessons?.has(topic.lessonId), [completedLessons]);

  const statusOf = useCallback(
    (topics: VocabLesson[]): LevelStatus => {
      const done = topics.filter(isGoalComplete).length;
      if (done === 0) return "not_started";
      return done >= topics.length ? "completed" : "in_progress";
    },
    [isGoalComplete]
  );

  // Undefined until loaded, and when signed out (nothing is locked then, as
  // progress can't be saved).
  const currentLevelName =
    user && startLevel && completedLessons ? getCurrentLevelName(startLevel.name, completedLessons) : undefined;

  const isLevelLocked = useCallback(
    (levelName: string) => !!user && Number(levelName) > Number(currentLevelName ?? LEVELS[0].levelName),
    [user, currentLevelName]
  );

  return { levels: LEVELS, currentLevelName, isGoalComplete, statusOf, isLevelLocked };
}
