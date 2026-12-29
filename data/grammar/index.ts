import type { Question } from "../../Supabase/services/questions";
import type { Grade, TopicKey } from "../curriculum";
import a1 from "./a1";
import a2 from "./a2";
import b1 from "./b1";
import b2 from "./b2";
import c1 from "./c1";
import { FOCUSES, type FocusKey } from "./focuses";

// Grammar questions for each lesson: one conjugation (a "focus"), practiced
// with verbs that suit the lesson's vocab topic. Each grade's file lists its
// topics as
//
//   # topic focus-key
//   infinitive|Spanish sentence with the **conjugated verb**|English sentence
//
// with 7 sentences per topic: a lesson uses 3 as the pattern question's
// examples, 1 as its question, and 3 as fill-in-the-blanks.

interface Item {
  verb: string;
  es: string;
  en: string;
}

interface TopicGrammar {
  focus: FocusKey;
  items: Item[];
}

function parse(text: string): Record<TopicKey, TopicGrammar> {
  const topics = {} as Record<TopicKey, TopicGrammar>;
  let current: TopicGrammar | undefined;
  for (const line of text.trim().split(/\r?\n/)) {
    if (line.startsWith("# ")) {
      const [topic, focus] = line.slice(2).split(" ");
      current = { focus: focus as FocusKey, items: [] };
      topics[topic as TopicKey] = current;
    } else {
      const [verb, es, en] = line.split("|");
      current?.items.push({ verb, es, en });
    }
  }
  return topics;
}

const GRAMMAR: Record<Grade, Record<TopicKey, TopicGrammar>> = {
  A1: parse(a1),
  A2: parse(a2),
  B1: parse(b1),
  B2: parse(b2),
  C1: parse(c1),
};

/** The conjugation a lesson practices, e.g. "Present tense · -ar verbs · yo". */
export function getGrammarFocus(grade: Grade, topic: TopicKey): string {
  return FOCUSES[GRAMMAR[grade][topic].focus].label;
}

const VERB_SPAN = /\*\*(.+?)\*\*/;

/** A lesson's 4 grammar questions, on randomly chosen sentences: a
 *  pattern-recognition question, then 3 fill-in-the-blanks. */
export function buildGrammarQuestions(
  grade: Grade,
  topic: TopicKey,
  shuffle: <T>(items: readonly T[]) => T[]
): Question[] {
  const { focus, items } = GRAMMAR[grade][topic];
  const { label, hint, rule } = FOCUSES[focus];
  const [ex1, ex2, ex3, ...asked] = shuffle(items);

  return asked.map(({ verb, es, en }, i) => {
    const answer = es.match(VERB_SPAN)![1];
    const base = {
      type: "fill_blank" as const,
      category: "grammar" as const,
      translation: en,
      targetWord: answer,
      answer,
      accentSensitive: true,
      explanation: `${rule} Here: ${verb} → ${answer.toLowerCase()}.`,
    };
    if (i === 0) {
      return {
        ...base,
        prompt: `${hint} Conjugate '${verb}' the same way.`,
        examples: [ex1, ex2, ex3].map((x) => ({ text: x.es, translation: x.en })),
        sentence: es.replace(VERB_SPAN, "____"),
      };
    }
    return {
      ...base,
      prompt: `Fill in the blank with the right form of the verb in parentheses. (${label})`,
      sentence: es.replace(VERB_SPAN, `____ (${verb})`),
    };
  });
}
