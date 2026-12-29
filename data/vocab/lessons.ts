import type { Question } from "../../Supabase/services/questions";
import type { Grade, TopicKey } from "../curriculum";
import { buildGrammarQuestions } from "../grammar";
import data from "./lessonWords.json";

// Lesson questions: vocab from the vocab bank (lessonWords.json, built by
// ml/vocab/build_lessons.py) and grammar from data/grammar.

type Row = [word: string, meaning: string, exampleEs: string, exampleEn: string, pos: string];

/** Vocab questions per lesson; there are as many grammar questions. */
const VOCAB_QUESTIONS = 4;

const GRADES = data.grades as unknown as Record<Grade, Record<TopicKey, Row[]>>;

/** A topic's words at one CEFR grade, most frequent first. */
export function getTopicWords(grade: Grade, topic: TopicKey): Row[] {
  return GRADES[grade][topic];
}

function shuffled<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// "to meet; to know (someone)" → ["meet", "know"]
function glosses(meaning: string): string[] {
  return meaning
    .toLowerCase()
    .replace(/\(.*?\)/g, "")
    .split(/[;,]/)
    .map((g) => g.trim().replace(/^(to|the|an?) /, ""))
    .filter(Boolean);
}

/** Three wrong options: words whose meanings don't overlap with the target's
 *  or each other's. Same part of speech if possible, so the grammar doesn't
 *  give the answer away. */
function pickDistractors(target: Row, topicRows: Row[], gradeRows: Row[]): Row[] {
  const usedWords = new Set([target[0].toLowerCase()]);
  const usedGlosses = new Set(glosses(target[1]));
  const picked: Row[] = [];
  const samePos = (r: Row) => r[4] === target[4];
  for (const pool of [topicRows.filter(samePos), gradeRows.filter(samePos), topicRows, gradeRows]) {
    for (const row of shuffled(pool)) {
      if (picked.length === 3) return picked;
      const meanings = glosses(row[1]);
      if (usedWords.has(row[0].toLowerCase()) || meanings.some((g) => usedGlosses.has(g))) continue;
      usedWords.add(row[0].toLowerCase());
      meanings.forEach((g) => usedGlosses.add(g));
      picked.push(row);
    }
  }
  return picked;
}

/** Vocab in context: a Spanish sentence with the word in bold, and its English
 *  translation with the meaning in bold (blanked out until answered). */
function toVocabQuestion(row: Row, distractors: Row[]): Question {
  const [word, meaning, exampleEs, exampleEn] = row;
  return {
    type: "multiple_choice",
    prompt: `What does '${word}' mean?`,
    sentence: exampleEs,
    translation: exampleEn,
    targetWord: word,
    options: shuffled([row, ...distractors]).map((r) => r[1]),
    answer: meaning,
    category: "vocab",
    explanation: `'${word}' means: ${meaning}.`,
  };
}

/** A fresh lesson: 4 questions on random words from the topic, alternating
 *  with 4 on the topic's conjugation. */
export function buildLessonQuestions(grade: Grade, topic: TopicKey): Question[] {
  const topicRows = getTopicWords(grade, topic);
  const gradeRows = Object.values(GRADES[grade]).flat();
  // The word and its meaning must both be marked in the example sentences.
  const quizzable = topicRows.filter((r) => r[2].includes("**") && r[3].includes("**"));
  const vocab = shuffled(quizzable)
    .slice(0, VOCAB_QUESTIONS)
    .map((row) => toVocabQuestion(row, pickDistractors(row, topicRows, gradeRows)));
  const grammar = buildGrammarQuestions(grade, topic, shuffled);
  return vocab.flatMap((q, i) => [q, grammar[i]]);
}
