import { useCallback } from "react";
import { useSupabaseAuth } from "../context/SupabaseAuth";
import { getGrade, getUnlockedGrades } from "../data/curriculum";
import type { Song } from "../data/songs";
import { useLevelProgress } from "./useLevelProgress";

/** Whether the learner has reached a song's CEFR grade — the rule the Songs and
 *  Home screens list by. Signed-out learners get the first grade. */
export function useSongUnlock() {
  const { user } = useSupabaseAuth();
  const { currentLevelName } = useLevelProgress();

  const isSongUnlocked = useCallback(
    (song: Song) => {
      const grade = getGrade(song.level);
      return !!grade && getUnlockedGrades(currentLevelName).includes(grade);
    },
    [currentLevelName]
  );

  // True until a signed-in learner's level has loaded.
  return { loading: !!user && !currentLevelName, isSongUnlocked };
}
