"""
Build the extended vocab bank: every usable deck word that is not already in
the A1-A2 bank, labelled with the same topics. Nothing in the app reads it.

Unlike the A1-A2 bank, these words were not checked one by one. Meanings and
examples come straight from the deck; this script only cleans out junk, adds
genders, levels and topics, and marks vulgar words.

Topics come from topics_extended.txt. A word that is not listed there gets a
default by part of speech: verbs "actions", adjectives and adverbs
"description", nouns "ideas".

Levels are the deck's own, except:
  - very common words the deck rates B2 or higher are moved to B1
  - A1/A2 words left out of the curated bank become A2.3

Usage (from the repo root, after build_bank.py):
    python ml/vocab/build_extended.py            # writes data/vocab/extended/
    python ml/vocab/build_extended.py --list n   # print words of one pos (n v adj adv)
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

from build_bank import DECK_POS, HERE, POS_NAMES, ROOT, TOPICS, UNRANKED, load_deck, load_ranks, load_wiktionary, strip_accents

OUT = ROOT / "data" / "vocab" / "extended"
DEFAULT_TOPIC = {"v": "actions", "adj": "description", "adv": "description", "n": "ideas"}
SUBLEVELS = {"B1": 3, "B2": 3, "C1": 2, "C2": 1}
SENSITIVE = ("sex", "drugs", "violence")
COMMON_RANK = 1500  # at least this frequent: never above B1

# Deck meanings that describe the word without defining it.
TRANSLATIONS = {"cholo": "mestizo or Indigenous person (often derogatory)"}

# Words Wiktionary lacks in this spelling but which are worth keeping.
RESPELL = {
    "adn": "ADN", "ong": "ONG", "dni": "DNI", "iva": "IVA", "cd": "CD", "suiza": "Suiza", "noruega": "Noruega",
    "palestina": "Palestina", "norteamérica": "Norteamérica", "iberoamérica": "Iberoamérica", "oceanía": "Oceanía",
    "amazonía": "Amazonía", "prostituta": "prostituta", "constructora": "constructora", "patrona": "patrona",
    "automotriz": "automotriz", "reelecto": "reelecto", "sagitario": "sagitario", "tauro": "tauro",
}
GENDERS = {
    "preparativo": "m", "creyente": "mf", "difunto": "m", "fugitivo": "m", "denominador": "m", "subconsciente": "m",
    "cosmético": "m", "transgénero": "mf", "asalariado": "m", "decimal": "m", "ADN": "m", "ONG": "f", "DNI": "m",
    "IVA": "m", "CD": "m", "Suiza": "f", "Noruega": "f", "Palestina": "f", "Norteamérica": "f", "Iberoamérica": "f",
    "Oceanía": "f", "Amazonía": "f", "prostituta": "f", "constructora": "f", "patrona": "f", "sagitario": "m", "tauro": "m",
    "capricornio": "m", "piscis": "m", "samurai": "m", "pentecostés": "m", "eurozona": "f", "celibato": "m", "oratorio": "m",
    "veinticinco": "m", "veintidós": "m", "veintitrés": "m", "veintiocho": "m", "veintisiete": "m", "veintiún": "m", "veintinueve": "m", "veintiuno": "m",
}
NOT_MISSPELT = {"picnic", "samurai", "western"}
IRREGULAR_PARTICIPLE = re.compile(r"(scrito|puesto|vuelto|suelto|hecho|visto)$")


def load_misspelt(path: Path) -> set[str]:
    """Words whose first Wiktionary sense is just a misspelling of another."""
    misspelt: set[str] = set()
    word = None
    first = True
    with path.open(encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n")
            if line == "_____":
                word, first = None, True
            elif word is None:
                word = line
            elif line.startswith("  gloss: ") and first:
                first = False
                if "misspelling of" in line:
                    misspelt.add(word)
    return misspelt


def is_derived(word: str, heads: set[str]) -> bool:
    """Regular participles (mencionado) and reflexives (dedicarse) of real verbs."""
    if word.endswith("rse") and strip_accents(word) == word:
        return word[:-2] in heads
    if word.endswith("ado"):
        return word[:-3] + "ar" in heads
    if word.endswith(("ido", "ído")):
        return any(word[:-3] + end in heads for end in ("er", "ir", "ír"))
    return bool(IRREGULAR_PARTICIPLE.search(word))


def load_topics(path: Path) -> tuple[dict[tuple[str, str], list[str]], dict[str, set[str]], list[str]]:
    """({(word, pos or ''): topics}, {mark: words}, problems)."""
    topics: dict[tuple[str, str], list[str]] = {}
    marks: dict[str, set[str]] = {k: set() for k in ("drop", "vulgar", *SENSITIVE)}
    problems: list[str] = []
    topic = None
    for n, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        line = line.split("#")[0].strip()
        if not line:
            continue
        if m := re.fullmatch(r"\[(\w+)\]", line):
            topic = m[1]
            if topic not in TOPICS and topic not in marks:
                problems.append(f"{path.name}:{n}: unknown topic {topic}")
            continue
        for token in line.split():
            word, _, pos = token.partition("/")
            if topic in marks:
                marks[topic].add(word)
            elif topic not in topics.setdefault((word, pos), []):
                topics[word, pos].append(topic)
    return topics, marks, problems


def candidates(cache: Path, marks: dict[str, set[str]]) -> tuple[list[dict], Counter]:
    """Clean deck entries not in the A1-A2 bank, and why others were dropped."""
    heads, genders = load_wiktionary(cache / "es-en.data")
    deck = load_deck(cache / "spanish.json", heads)
    ranks = load_ranks(cache / "frequency.csv")
    misspelt = load_misspelt(cache / "es-en.data")
    drop, vulgar = marks["drop"], marks["vulgar"]
    bank = {w["word"].lower() for w in json.loads((ROOT / "data/vocab/bank.json").read_text(encoding="utf-8"))["words"]}
    levels = {}
    for x in json.loads((cache / "spanish.json").read_text(encoding="utf-8")):
        levels.setdefault((x["word_frequency"], DECK_POS[x["pos"]]), x["cefr_level"])

    out: list[dict] = []
    dropped: Counter = Counter()
    seen: set[tuple[str, str]] = set()
    for raw, entries in deck.items():
        if raw.lower() in bank:
            continue
        word = RESPELL.get(raw, raw)
        for e in entries:
            pos = e["pos"]
            reason = None
            if word in drop:
                reason = "listed under [drop]"
            elif word not in heads and raw not in RESPELL and not is_derived(word, heads):
                reason = "not a Spanish headword"
            elif word in misspelt - NOT_MISSPELT:
                reason = "misspelling"
            elif (word, pos) in seen:
                reason = "duplicate"
            gender = (GENDERS.get(word) or genders.get(word)) if pos == "n" else None
            if not reason and pos == "n" and not gender:
                reason = "noun without a known gender"
            if reason:
                dropped[reason] += 1
                continue
            seen.add((word, pos))
            rank = min(ranks.get((word, pos)) or ranks.get((word, ""), UNRANKED), e["rank"])
            level = levels[e["rank"], pos]
            if level in ("A1", "A2"):
                level = "A2"
            elif rank <= COMMON_RANK and word not in vulgar:
                level = "B1"
            out.append({
                "word": word, "pos": pos, "gender": gender, "translation": TRANSLATIONS.get(word, e["translation"]), "level": level,
                "rank": rank, "vulgar": word in vulgar,
                "sensitive": [k for k in SENSITIVE if word in marks[k]], "example": {"es": e["es"], "en": e["en"]},
            })
    out.sort(key=lambda e: (e["rank"], e["word"]))
    return out, dropped


def build(cache: Path) -> tuple[list[dict], Counter, list[str]]:
    topics, marks, problems = load_topics(HERE / "topics_extended.txt")
    words, dropped = candidates(cache, marks)
    used = set()
    for e in words:
        keys = [k for k in ((e["word"], e["pos"]), (e["word"], "")) if k in topics]
        used.update(keys)
        e["topics"] = topics[keys[0]] if keys else [DEFAULT_TOPIC.get(e["pos"], "core")]
    problems += [f"topics_extended.txt: {w} is not an extended word" for w, _ in topics.keys() - used]

    known = {e["word"] for e in words}
    for k in ("vulgar", *SENSITIVE):
        problems += [f"topics_extended.txt: [{k}] {w} is not an extended word" for w in sorted(marks[k] - known)]

    groups: dict[tuple[str, str], list[dict]] = defaultdict(list)
    for e in words:  # already in frequency order
        groups[e["level"], e["topics"][0]].append(e)
    for (level, _), group in groups.items():
        n = SUBLEVELS.get(level, 0)
        for i, e in enumerate(group):
            e["sublevel"] = f"{level}.{i * n // len(group) + 1}" if n else "A2.3"

    order = list(TOPICS)
    words.sort(key=lambda e: (e["sublevel"], order.index(e["topics"][0]), e["rank"], e["word"]))
    keys = ("word", "pos", "gender", "translation", "level", "sublevel", "topics", "vulgar", "sensitive", "rank", "example")
    for e in words:
        e["pos"] = POS_NAMES[e["pos"]]
    return [{k: e[k] for k in keys} for e in words], dropped, problems


def write(words: list[dict]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    rows = ",\n".join("  " + json.dumps(e, ensure_ascii=False) for e in words)
    head = json.dumps(TOPICS, ensure_ascii=False)
    (OUT / "bank.json").write_text(f'{{\n"topics": {head},\n"words": [\n{rows}\n]\n}}\n', encoding="utf-8", newline="\n")
    with (OUT / "review.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["sublevel", "topic", "word", "pos", "gender", "translation", "example_es", "example_en", "extra_topics", "vulgar", "sensitive", "rank"])
        for e in words:
            w.writerow([
                e["sublevel"], e["topics"][0], e["word"], e["pos"], e["gender"] or "", e["translation"], e["example"]["es"],
                e["example"]["en"], " ".join(e["topics"][1:]), "yes" if e["vulgar"] else "",
                " ".join(e["sensitive"]), e["rank"],
            ])


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--cache", type=Path, default=HERE / "cache", help="folder holding the source datasets")
    ap.add_argument("--list", metavar="POS", help="print the words of one part of speech and stop")
    args = ap.parse_args()

    if args.list:
        words, _ = candidates(args.cache, load_topics(HERE / "topics_extended.txt")[1])
        print(" ".join(e["word"] for e in words if e["pos"] == args.list))
        return
    words, dropped, problems = build(args.cache)
    if problems:
        print(f"{len(problems)} problems, nothing written:")
        print("\n".join("  " + p for p in problems))
        sys.exit(1)
    write(words)
    print(f"{len(words)} words written to {OUT.relative_to(ROOT)}")
    for sub, n in sorted(Counter(e["sublevel"] for e in words).items()):
        print(f"  {sub}: {n}")
    print("dropped:", dict(dropped))


if __name__ == "__main__":
    main()
