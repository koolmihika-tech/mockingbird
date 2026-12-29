import { VOCAB_LESSONS, type TopicKey } from "../curriculum";
import { getTopicWords } from "./lessons";

export interface VocabDeck {
  topic: TopicKey;
  title: string;
  entries: [string, string][]; // [word, meaning], most frequent first, unranked phrases last
}

/** One flashcard deck per topic the level teaches (data/curriculum.ts), with
 *  the same words as that topic's lesson. */
export function getVocabDecks(levelName: string): VocabDeck[] {
  return VOCAB_LESSONS.filter((l) => l.level_name === levelName).map((l) => ({
    topic: l.topic,
    title: l.topics,
    entries: getTopicWords(l.grade, l.topic).map(([word, meaning]): [string, string] => [word, meaning]),
  }));
}
