"""
Build data/vocab/lessonWords.json, the words behind the app's lessons and
flashcard decks, from both vocab banks. Run after build_bank.py and
build_extended.py:

    python ml/vocab/build_lessons.py

Output: {"topics": {key: title}, "grades": {"A1": {topic: [row, ...]}, ...}}
with row = [word, meaning, example_es, example_en, part of speech]. Rows run
from most to least frequent. In example_es the word, and in example_en its
meaning, is wrapped in **...** when it could be found; only words with both are
used in lesson questions. Which topics each level teaches is in data/curriculum.ts.

- C2 has too few words for lessons of its own, so they are taught in C1.
- Words marked vulgar are left out; violence words are kept.
- A topic with fewer than MIN_WORDS words at a grade is topped up from the
  nearest grade that has some, easier grades first.
"""

from __future__ import annotations

import json
import re

from align import mark_meaning
from build_bank import ROOT, TOPICS, strip_accents

DATA = ROOT / "data" / "vocab"
GRADES = ["A1", "A2", "B1", "B2", "C1"]
MIN_WORDS = 8  # two lessons' worth of vocab questions (data/vocab/lessons.ts asks 4)


def mark(word: str, sentence: str) -> str:
    """Bold the word in its example: as is, else an inflected form of it."""
    exact = re.search(rf"(?<!\w){re.escape(word)}(?!\w)", sentence, re.IGNORECASE)
    if exact:
        return f"{sentence[:exact.start()]}**{exact[0]}**{sentence[exact.end():]}"
    plain = strip_accents(word.lower())
    stem = re.sub(r"(ar|er|ir)(se)?$|[aeo]s?$|s$", "", plain)
    if len(stem) < 3 or " " in word:
        return sentence
    for m in re.finditer(r"\w+", sentence):
        form = strip_accents(m[0].lower())
        if form.startswith(stem) and len(form) <= len(stem) + 6:
            return f"{sentence[:m.start()]}**{m[0]}**{sentence[m.end():]}"
    return sentence


def main() -> None:
    words = []
    for path in (DATA / "bank.json", DATA / "extended" / "bank.json"):
        words += json.loads(path.read_text(encoding="utf-8"))["words"]
    words = [w for w in words if not w.get("vulgar")]
    words.sort(key=lambda w: (w["rank"] is None, w["rank"] or 0, w["word"], w["pos"]))

    own: dict[str, dict[str, list[dict]]] = {g: {t: [] for t in TOPICS} for g in GRADES}
    for w in words:
        for topic in w["topics"]:
            own["C1" if w["level"] == "C2" else w["level"]][topic].append(w)

    out = {}
    for i, grade in enumerate(GRADES):
        out[grade] = {}
        for topic in TOPICS:
            rows = list(own[grade][topic])
            for other in GRADES[:i][::-1] + GRADES[i + 1:]:
                if len(rows) >= MIN_WORDS:
                    break
                extra = own[other][topic][: MIN_WORDS - len(rows)]
                if extra:
                    print(f"{grade} {topic}: {len(extra)} words borrowed from {other}")
                rows += extra
            out[grade][topic] = [
                [w["word"], w["translation"], mark(w["word"], w["example"]["es"]),
                 mark_meaning(w["translation"], w["example"]["en"]), w["pos"]] for w in rows
            ]

    dump = lambda x: json.dumps(x, ensure_ascii=False, separators=(",", ":"))  # noqa: E731
    grades = ",\n".join(
        f'"{g}":{{\n' + ",\n".join(f'"{t}":[\n' + ",\n".join(map(dump, rows)) + "]" for t, rows in topics.items()) + "}"
        for g, topics in out.items()
    )
    path = DATA / "lessonWords.json"
    path.write_text(f'{{"topics":{dump(TOPICS)},\n"grades":{{\n{grades}}}}}\n', encoding="utf-8", newline="\n")
    print({g: sum(map(len, t.values())) for g, t in out.items()}, f"{path.stat().st_size / 1e6:.1f} MB")


if __name__ == "__main__":
    main()
