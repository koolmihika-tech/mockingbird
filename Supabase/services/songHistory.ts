import * as Crypto from "expo-crypto";
import { trackWrite } from "../lib/pendingWrites";
import { supabase } from "../lib/supabase";
import { resolveSessionId } from "./lessonHistory";

export interface SongHistoryEntry {
  mode: "reading" | "writing";
  timeSec: number;
  accuracy: number; // 0-100
}

// One row per song practice attempt. songId is data/songs.ts Song.historyId.
export function logSongHistory(userId: string, songId: string, entry: SongHistoryEntry) {
  return trackWrite(insertSongHistory(userId, songId, entry));
}

async function insertSongHistory(userId: string, songId: string, entry: SongHistoryEntry) {
  const { error } = await supabase.from("song_history").insert({
    id: Crypto.randomUUID(),
    user_id: userId,
    session_id: await resolveSessionId(userId),
    song_id: songId,
    mode: entry.mode,
    time_sec: entry.timeSec,
    accuracy: entry.accuracy,
  });

  if (error) {
    console.error("Failed to log song history:", error.message);
  }
}
