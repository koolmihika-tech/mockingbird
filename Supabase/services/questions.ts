import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export interface Question {
  prompt: string;
  targetWord: string;
  type: "multiple_choice" | "fill_blank" | "short_answer";
  options?: string[];
  answer: string;
  // Tags the question as testing a grammar structure or a vocabulary word.
  // Set on all static lesson-topic questions (see data/vocab/lessons.ts);
  // optional because AI-generated song/topic questions don't set it.
  category?: "grammar" | "vocab";
  // Teaches the rule behind the answer; shown once the learner has answered.
  // Required on static lesson questions; the edge function asks Gemini for
  // one too, but it's optional here in case a response omits it.
  explanation?: string;
  // Static lesson-topic extras (data/vocab/lessons.ts, data/archive). Text inside **…**
  // is rendered bold.
  // The Spanish sentence the question is about: for vocab, a sentence using
  // targetWord; for fill_blank, the sentence with the ____ to fill in.
  sentence?: string;
  // English translation of `sentence`, shown beneath it. On a vocab
  // (multiple_choice) question the **…** span is the target word's meaning
  // and is blanked out until the learner answers.
  translation?: string;
  // Pattern recognition: example sentences sharing one conjugation, shown
  // above a fill_blank prompt asking for the same form of a new verb.
  examples?: { text: string; translation?: string }[];
  // fill_blank only: accents count toward the answer — needed where an
  // accent is the whole difference (preterite habló vs present hablo).
  accentSensitive?: boolean;
}

// Calls the "generate-questions" Supabase Edge Function, which holds the
// Gemini API key server-side — the key never reaches the client.
export async function generateQuestions(
  songName: string,
  words: string[],
  mode: "reading" | "writing",
  count = 5
): Promise<Question[]> {
  // console.log("[questions] invoking generate-questions with:", { songName, words, mode, count });

  // const { data: sessionData } = await supabase.auth.getSession();
  // console.log("[questions] current session present:", !!sessionData?.session);

  const { data, error } = await supabase.functions.invoke("generate-questions", {
    body: { songName, words, mode, count },
  });

  // console.log("[questions] invoke returned, data:", data, "error:", error);

  if (error) {
    if (error instanceof FunctionsHttpError) {
      // console.log("[questions] FunctionsHttpError, status:", error.context?.status);
      const body = await error.context.json().catch((parseErr: any) => {
        // console.error("[questions] failed to parse error body as JSON:", parseErr);
        return null;
      });
      // console.log("[questions] parsed error body:", body);
      throw new Error(body?.error ?? error.message);
    }
    // console.error("[questions] non-HTTP error:", error);
    throw error;
  }
  // console.log("[questions] success, question count:", data?.questions?.length);
  return data.questions;
}

// Calls the same edge function in "mixed" mode: given a grammar/vocab topic
// (not a specific song), returns a blend of reading and writing questions.
export async function generateTopicQuestions(topic: string, count = 6): Promise<Question[]> {
  const { data, error } = await supabase.functions.invoke("generate-questions", {
    body: { topic, count },
  });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const body = await error.context.json().catch(() => null);
      throw new Error(body?.error ?? error.message);
    }
    throw error;
  }
  return data.questions;
}
