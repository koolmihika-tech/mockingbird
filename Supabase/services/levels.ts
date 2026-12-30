import { levelRowId } from "../../data/curriculum";
import { supabase } from "../lib/supabase";

export interface Level {
  level_id: string;
  level_name: string;
  complexity: string | null;
}

export interface LevelTopic extends Level {
  topics: string;
  focus_area: string | null;
  goal: string | null;
}

/** Everyone starts at level 1. A user who already has a level keeps it. */
export async function ensureDefaultLevel(userId: string): Promise<void> {
  const { error } = await supabase
    .schema("Mockingbird")
    .from("user_levels")
    .upsert({ user_id: userId, level_id: levelRowId("1") }, { onConflict: "user_id", ignoreDuplicates: true });

  if (error) throw error;
}

export async function fetchUserLevel(userId: string): Promise<Level | null> {
  const { data, error } = await supabase
    .schema("Mockingbird")
    .from("user_levels")
    .select("level_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const { data: level, error: levelError } = await supabase
    .schema("Mockingbird")
    .from("levels")
    .select("*")
    .eq("level_id", data.level_id)
    .maybeSingle();

  if (levelError) throw levelError;
  return level ?? null;
}
