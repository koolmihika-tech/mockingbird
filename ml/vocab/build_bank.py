"""
Build the A1-A2 vocab bank that lessons can draw from.

words.txt says which words are in the bank and under which level and topic.
Everything else (meaning, part of speech, gender, frequency rank, example
sentence) is joined on from open datasets, with entries.tsv overriding them
wherever they are wrong or missing. See README.md for sources and licences.

Usage (from the repo root, standard library only):
    python ml/vocab/build_bank.py --download   # first run: fetch sources (~26 MB)
    python ml/vocab/build_bank.py              # writes data/vocab/

Writes data/vocab/bank.json (for the app) and data/vocab/review.csv (for
checking by hand in a spreadsheet). Exits with an error, writing nothing, if
any word lacks a meaning, an example or, for nouns, a gender.
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
import unicodedata
import urllib.request
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "data" / "vocab"

DOOZAN = "https://raw.githubusercontent.com/doozan/spanish_data/master/"
SOURCES = {
    "spanish.json": "https://raw.githubusercontent.com/vbvss199/Language-Learning-decks/main/spanish/spanish.json",
    "frequency.csv": DOOZAN + "frequency.csv",
    "es-en.data": DOOZAN + "es-en.data",
}

TOPICS = {
    "greetings": "Greetings & courtesy",
    "core": "Core words",
    "numbers": "Numbers & quantities",
    "time": "Time & dates",
    "people": "People & nationalities",
    "family": "Family & relationships",
    "body": "Body & health",
    "food": "Food & drink",
    "home": "Home",
    "clothing": "Clothing",
    "city": "City & directions",
    "travel": "Travel & transport",
    "work": "Work & jobs",
    "school": "School & learning",
    "shopping": "Shopping & money",
    "nature": "Nature & weather",
    "animals": "Animals",
    "leisure": "Leisure & sports",
    "media": "Arts & media",
    "communication": "Communication & technology",
    "feelings": "Feelings & personality",
    "description": "Colors & descriptions",
    "actions": "Everyday actions",
    "ideas": "Ideas & situations",
    "society": "Society & government",
}

DECK_POS = {"noun": "n", "verb": "v", "adjective": "adj", "adverb": "adv", "interjection": "interj", "conjunction": "conj"}
POS_NAMES = {v: k for k, v in DECK_POS.items()} | {
    "pron": "pronoun", "prep": "preposition", "det": "determiner", "num": "number", "phrase": "phrase",
}
UNRANKED = 99999


def strip_accents(word: str) -> str:
    """Drop accents but keep ñ, which is a different letter."""
    parts = unicodedata.normalize("NFD", word.replace("ñ", "\1"))
    return "".join(c for c in parts if not unicodedata.combining(c)).replace("\1", "ñ")


def download(cache: Path) -> None:
    cache.mkdir(parents=True, exist_ok=True)
    for name, url in SOURCES.items():
        print("downloading", name)
        urllib.request.urlretrieve(url, cache / name)


def load_wiktionary(path: Path) -> tuple[set[str], dict[str, str]]:
    """Every headword, and the gender of each noun's first noun entry."""
    heads: set[str] = set()
    gender: dict[str, str] = {}
    word = pos = None
    with path.open(encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n")
            if line == "_____":
                word = pos = None
            elif word is None:
                word = line
                heads.add(word)
            elif line.startswith("pos: "):
                pos = line[5:]
            elif line.startswith("  g: ") and pos == "n" and word not in gender:
                g = line[5:]
                gender[word] = "mf" if g.startswith("mf") or ";" in g else g[0]
    return heads, gender


def load_deck(path: Path, heads: set[str]) -> dict[str, list[dict]]:
    """Deck entries by correctly accented word; properly spelled ones first."""
    accented: dict[str, str] = {}
    for head in sorted(heads):
        if strip_accents(head) != head:
            accented.setdefault(strip_accents(head), head)
    deck: dict[str, list[dict]] = defaultdict(list)
    for x in json.loads(path.read_text(encoding="utf-8")):
        raw = x["word"]
        word = raw if raw in heads else accented.get(raw, raw)
        deck[word].append({
            "pos": DECK_POS[x["pos"]],
            "translation": "; ".join(t.strip() for t in x["english_translation"].split(";")),
            "es": x["example_sentence_native"].strip(),
            "en": x["example_sentence_english"].strip(),
            "rank": x["word_frequency"],
            "misspelled": raw != word,
        })
    for entries in deck.values():
        entries.sort(key=lambda e: (e["misspelled"], e["rank"]))
    return deck


def load_ranks(path: Path) -> dict[tuple[str, str], int]:
    csv.field_size_limit(10**9)
    ranks: dict[tuple[str, str], int] = {}
    with path.open(encoding="utf-8", newline="") as f:
        for i, row in enumerate(csv.DictReader(f), 1):
            ranks.setdefault((row["spanish"], row["pos"]), i)
            ranks.setdefault((row["spanish"], ""), i)
    return ranks


def load_words(path: Path) -> tuple[dict[tuple[str, str], dict], list[str]]:
    """{(word, requested pos or ''): {level, pinned, topics}} in file order."""
    words: dict[tuple[str, str], dict] = {}
    problems: list[str] = []
    topic = None
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if m := re.fullmatch(r"\[(\w+)\]", line):
            topic = m[1]
            if topic not in TOPICS:
                problems.append(f"words.txt:{n}: unknown topic {topic}")
            continue
        m = re.fullmatch(r"(A[12])(\.[12])?:\s*(.+)", line)
        if not m or not topic:
            problems.append(f"words.txt:{n}: cannot read line")
            continue
        for token in m[3].split():
            word, _, pos = token.partition("/")
            key = (word.replace("_", " "), pos)
            seen = words.get(key)
            if seen is None:
                words[key] = {"level": m[1], "pinned": m[1] + m[2] if m[2] else None, "topics": [topic]}
            elif topic in seen["topics"]:
                problems.append(f"words.txt:{n}: {token} listed twice under {topic}")
            elif seen["level"] != m[1]:
                problems.append(f"words.txt:{n}: {token} is {m[1]} here but {seen['level']} under {seen['topics'][0]}")
            else:
                seen["topics"].append(topic)
    return words, problems


def load_entries(path: Path) -> dict[tuple[str, str], dict]:
    with path.open(encoding="utf-8", newline="") as f:
        rows = list(csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE))
    return {(r["word"], r["pos"]): r for r in rows}


def build(cache: Path) -> tuple[list[dict], list[str]]:
    heads, genders = load_wiktionary(cache / "es-en.data")
    deck = load_deck(cache / "spanish.json", heads)
    ranks = load_ranks(cache / "frequency.csv")
    words, problems = load_words(HERE / "words.txt")
    manual = load_entries(HERE / "entries.tsv")
    used = set()

    bank: list[dict] = []
    for (word, want), info in words.items():
        fixes = [r for (w, p), r in manual.items() if w == word and (not want or p == want)]
        if len(fixes) > 1:
            problems.append(f"{word}: several entries.tsv rows, pick one with word/pos in words.txt")
        fix = fixes[0] if fixes else {}
        if fix:
            used.add((fix["word"], fix["pos"]))
        pos = want or fix.get("pos", "")
        # The deck files numerals under noun or adjective, so match any entry.
        numeral = not pos and info["topics"][0] == "numbers" and (word, "num") in ranks
        found = next((e for e in deck.get(word, []) if not pos or e["pos"] == pos), {})
        pos = "num" if numeral else pos or found.get("pos", "")

        entry = {
            "word": word,
            "pos": POS_NAMES.get(pos, ""),
            "gender": (fix.get("gender") or genders.get(word)) if pos == "n" else None,
            "translation": fix.get("translation") or found.get("translation", ""),
            "level": info["level"],
            "sublevel": info["pinned"],
            "topics": info["topics"],
            "region": fix.get("region") or None,
            # The frequency list folds feminines into masculines (madre into
            # padre); the deck ranks them separately, so take the better one.
            "rank": min(ranks.get((word, pos)) or ranks.get((word, ""), UNRANKED), found.get("rank", UNRANKED)),
            "example": {
                "es": fix.get("example_es") or found.get("es", ""),
                "en": fix.get("example_en") or found.get("en", ""),
            },
            "source": "mockingbird" if fix.get("translation") and fix.get("example_es") else "deck+edits" if fix else "deck",
        }
        lacks = [k for k in ("pos", "translation") if not entry[k]] + [k for k in ("es", "en") if not entry["example"][k]]
        if pos == "n" and not entry["gender"]:
            lacks.append("gender")
        if lacks:
            problems.append(f"{word}: no {', '.join(lacks)}")
        bank.append(entry)

    for key in manual.keys() - used:
        problems.append(f"entries.tsv: {key[0]} ({key[1]}) is not in words.txt")
    for key, n in Counter((e["word"], e["pos"]) for e in bank).items():
        if n > 1:
            problems.append(f"{key[0]} ({key[1]}) is in the bank {n} times")

    # Sublevels: within each level and main topic, the more frequent half goes
    # first, so every sublevel still covers every topic.
    groups: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for e in bank:
        if not e["sublevel"]:
            groups[e["level"], e["topics"][0]].append(e)
    for (level, _), group in groups.items():
        group.sort(key=lambda e: (e["rank"], e["word"]))
        for i, e in enumerate(group):
            e["sublevel"] = f"{level}.{1 if i < (len(group) + 1) // 2 else 2}"

    for e in bank:
        if e["rank"] == UNRANKED:
            e["rank"] = None

    order = list(TOPICS)
    bank.sort(key=lambda e: (e["sublevel"], order.index(e["topics"][0]), e["rank"] or UNRANKED, e["word"]))
    return bank, problems


def write(bank: list[dict]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    rows = ",\n".join("  " + json.dumps(e, ensure_ascii=False) for e in bank)
    topics = json.dumps(TOPICS, ensure_ascii=False)
    (OUT / "bank.json").write_text(f'{{\n"topics": {topics},\n"words": [\n{rows}\n]\n}}\n', encoding="utf-8", newline="\n")
    # utf-8-sig so Excel shows accents correctly
    with (OUT / "review.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["sublevel", "topic", "word", "pos", "gender", "translation", "example_es", "example_en", "extra_topics", "region", "rank", "source"])
        for e in bank:
            w.writerow([
                e["sublevel"], e["topics"][0], e["word"], e["pos"], e["gender"] or "", e["translation"],
                e["example"]["es"], e["example"]["en"], " ".join(e["topics"][1:]), e["region"] or "", e["rank"] or "", e["source"],
            ])


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--download", action="store_true", help="fetch the source datasets first")
    ap.add_argument("--cache", type=Path, default=HERE / "cache", help="folder holding the source datasets")
    args = ap.parse_args()
    if args.download:
        download(args.cache)

    bank, problems = build(args.cache)
    if problems:
        print(f"{len(problems)} problems, nothing written:")
        print("\n".join("  " + p for p in problems))
        sys.exit(1)
    write(bank)
    print(f"{len(bank)} words written to {OUT.relative_to(ROOT)}")
    for sub, n in sorted(Counter(e["sublevel"] for e in bank).items()):
        print(f"  {sub}: {n}")


if __name__ == "__main__":
    main()
