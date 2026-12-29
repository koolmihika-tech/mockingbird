import { supabase } from "../lib/supabase";

export async function hasUserPrefs(userId: string): Promise<boolean> {
  const { count, error } = await supabase
    .schema("Mockingbird")
    .from("user_prefs")
    .select("pref_id", { count: "exact", head: true })
    .eq("user_id", userId);

  if (error) throw error;
  return (count ?? 0) > 0;
}

/** Genres can't be chosen in the app, so a user without a preference row gets
 *  "No preference". */
export async function ensureDefaultPrefs(userId: string): Promise<void> {
  if (await hasUserPrefs(userId)) return;

  const { data: genre, error: genreError } = await supabase
    .schema("Mockingbird")
    .from("Genre")
    .select("genre_id")
    .ilike("genre_name", "no preference")
    .single();

  if (genreError) throw genreError;

  const { error } = await supabase
    .schema("Mockingbird")
    .from("user_prefs")
    .insert({ user_id: userId, genre_id: genre.genre_id });

  if (error) throw error;
}
