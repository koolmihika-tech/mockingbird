import bank from "./bank.json";

// Flashcard decks drawn from the vocab bank (built by ml/vocab/build_bank.py).

type BankWord = { word: string; translation: string; sublevel: string; topics: string[]; rank: number | null };

export interface VocabDeck {
  topic: string; // key in bank.json "topics"
  title: string;
  entries: [string, string][]; // [word, meaning], most frequent first, unranked phrases last
}

/** Which CEFR sublevel of the bank each app level (levels.level_name) draws
 *  from. ml/vocab/words.txt pins word sets to match, e.g. days and months in
 *  A1.1 (level 2), colors and family in A1.2 (levels 3 and 4). */
const SUBLEVEL_BY_LEVEL: Record<string, string> = {
  "1": "A1.1",
  "2": "A1.1",
  "3": "A1.2",
  "4": "A1.2",
};

const WORDS = bank.words as BankWord[];

/** One deck per topic that has words at this level. A word with several
 *  topics appears in each of their decks. */
export function getVocabDecks(levelName: string): VocabDeck[] {
  const sublevel = SUBLEVEL_BY_LEVEL[levelName];
  if (!sublevel) return [];
  const words = WORDS.filter((w) => w.sublevel === sublevel).sort(
    (a, b) => (a.rank ?? Infinity) - (b.rank ?? Infinity) || 0
  );
  return Object.entries(bank.topics)
    .map(([topic, title]) => ({
      topic,
      title,
      entries: words
        .filter((w) => w.topics.includes(topic))
        .map((w): [string, string] => [w.word, w.translation]),
    }))
    .filter((deck) => deck.entries.length > 0);
}
