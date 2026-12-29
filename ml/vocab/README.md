# Vocab bank

A1–A2 Spanish vocabulary for lessons, grouped by CEFR sublevel and topic.

| File | What it is |
|---|---|
| `words.txt` | Which words are in the bank, with their level and topics. **Edit this** to add, move or drop words. |
| `entries.tsv` | Hand-written entries and corrections. Any filled cell overrides the source data. **Edit this** to fix a meaning, gender or example. |
| `build_bank.py` | Joins the two files to the source data and writes the output. |
| `../../data/vocab/bank.json` | Output. The app reads it through `lessonWords.json` (see below). |
| `../../data/vocab/review.csv` | The same words as a spreadsheet, for checking by hand. Edits here are lost on rebuild. |

Rebuild with `python ml/vocab/build_bank.py` (add `--download` the first time).

Sublevels: sets such as weekdays, colors and numbers are pinned in `words.txt`.
Everything else is split by frequency within its level and topic, so each
sublevel covers every topic of its level. CEFR levels are not official: they
combine the deck's labels, the iRead4Skills lexicon and hand judgement.

## Extended bank

`build_extended.py` loads the rest of the deck (B1 to C2, plus A1-A2 words left
out of the bank above) into `../../data/vocab/extended/`, with the same topics
and entry shape. Rebuild with
`python ml/vocab/build_extended.py` after `build_bank.py`.

- `topics_extended.txt` holds the topic labels, words to drop, and words marked
  vulgar or sensitive. **Edit this** to change them. Unlisted verbs go to "actions",
  adjectives and adverbs to "description", nouns to "ideas".
- Meanings and examples come straight from the deck and have only been checked
  by script. Review them before showing them to learners.
- Levels are the deck's, except very common words rated B2 or higher become B1,
  and leftover A1-A2 words become A2.3. Sublevels go by frequency within each
  level and topic.
- It has no `region` or `source` fields, and adds two markers. `vulgar` is true for
  ordinary words that are also crude slang (*concha*); purely crude words are
  dropped. `sensitive` lists any of `sex`, `drugs`, `violence`, or is empty.
  Sex and drug words are dropped, except a few that are also about violence.

## Lessons and flashcards

`build_lessons.py` combines both banks into `../../data/vocab/lessonWords.json`, the
only vocab file the app loads. Rerun it after either script above. Which topics
each level teaches is set in `../../data/curriculum.ts`.

It marks each word in its Spanish example, and `align.py` marks the meaning in the
English one. Lessons quiz only words with both marked (about 97%); flashcards use
them all. The grammar half of each lesson is handwritten in `../../data/grammar/`.

## Sources and licences

- [Language-Learning-decks](https://github.com/vbvss199/Language-Learning-decks): meanings and most example sentences. MIT, built on `wordfreq` data (CC BY-SA 4.0).
- [doozan/spanish_data](https://github.com/doozan/spanish_data): frequency ranks (CC BY-SA 3.0, from hermitdave/FrequencyWords) and noun genders (CC BY-SA, from Wiktionary).
- [iRead4Skills lexicons](https://zenodo.org/records/10889986): consulted when choosing levels. CC BY 4.0.

These need crediting in the app. Check the share-alike terms before a paid launch.
