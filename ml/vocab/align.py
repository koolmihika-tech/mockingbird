"""Find a word's meaning inside the English translation of its example."""

from __future__ import annotations

import re

# Base form: other forms. Regular endings are handled in variants().
IRREGULAR = {
    line.split()[0]: line.split()[1:]
    for line in """be am is are was were been being 's 're 'm
have has had having 've|do does did done|go goes went gone|say said|get got gotten getting|make made making
know knew known|think thought|take took taken taking|see saw seen|come came coming|find found|give gave given giving
tell told|feel felt|become became becoming|leave left leaving|put putting|mean meant|keep kept|let letting|begin began begun beginning
show shown|hear heard|run ran running|hold held|bring brought|write wrote written writing|sit sat sitting|stand stood|lose lost losing
pay paid|meet met|lead led|understand understood|speak spoke spoken|read read|spend spent|grow grew grown|win won winning
teach taught|buy bought|send sent|build built|fall fell fallen|cut cutting|sell sold|break broke broken|eat ate eaten|drink drank drunk
sleep slept|wake woke woken waking|wear wore worn|choose chose chosen choosing|drive drove driven driving|ride rode ridden riding
fly flew flown flies|sing sang sung|swim swam swum swimming|throw threw thrown|catch caught|fight fought|forget forgot forgotten forgetting
forgive forgave forgiven forgiving|hide hid hidden hiding|hit hitting|hurt hurting|draw drew drawn|shake shook shaken shaking|steal stole stolen
shoot shot|shut shutting|sink sank sunk|smell smelt|spread spread|stick stuck|strike struck striking stricken|swear swore sworn|sweep swept
tear tore torn|weep wept|wind wound|bend bent|bind bound|bite bit bitten biting|bleed bled|blow blew blown|burn burnt|deal dealt|dig dug digging
dream dreamt|feed fed|flee fled|freeze froze frozen freezing|hang hung|kneel knelt|lay laid|lean leant|learn learnt|lend lent|lie lay lain lying lied
light lit|overcome overcame|quit quitting|rise rose risen rising|seek sought|set setting|sew sewn|shed shedding|shine shone shining|shrink shrank shrunk
slide slid sliding|spin spun spinning|spit spat spitting|split splitting|spring sprang sprung|sting stung|swing swung|undo undid undone
withdraw withdrew withdrawn|arise arose arisen arising|beat beaten|bet betting|bid bidding|breed bred|cast casting|creep crept|grind ground
prove proven|undergo underwent undergone|upset upsetting|weave wove woven weaving|die dying|tie tying
man men|woman women|child children|person people|foot feet|tooth teeth|mouse mice|goose geese|wife wives|life lives|knife knives|leaf leaves
half halves|wolf wolves|thief thieves|shelf shelves|loaf loaves|scarf scarves|calf calves|self selves|ox oxen|louse lice|crisis crises
good better best|bad worse worst|far farther further|i me my|we us our|he him his|she her|they them their|will would 'll won't|can could can't|not n't|a an|any some|would 'd""".replace("\n", "|").split("|")
}
FILLER = {"to", "a", "an", "the", "be", "of", "or", "and", "in", "on", "at", "for", "with", "by", "as", "it", "from", "up", "out",
          "one's", "oneself", "someone", "something", "sb", "sth", "that", "is", "very", "get", "make", "become", "have", "do"}


def variants(word: str) -> set[str]:
    out = {word, word + "s", word + "es", word + "ed", word + "d", word + "ing", word + "er", word + "est", word + "ly", *IRREGULAR.get(word, [])}
    if len(word) > 2:
        if word.endswith("e"):
            out |= {word[:-1] + "ing", word[:-1] + "est", word + "r"}
        if word.endswith("y"):
            out |= {word[:-1] + x for x in ("ies", "ied", "ier", "iest", "ily")}
        if re.search(r"[aeiou][bdglmnprtv]$", word):
            out |= {word + word[-1] + x for x in ("ed", "ing", "er", "est")}
        if word.endswith("ies"):
            out.add(word[:-3] + "y")
        elif word.endswith("s") and not word.endswith("ss"):
            out.add(word[:-1])
        for a, b in (("our", "or"), ("or", "our"), ("ise", "ize"), ("ize", "ise"), ("re", "er"), ("ey", "ay"), ("ay", "ey")):
            if word.endswith(a):
                out.add(word[: -len(a)] + b)
    return out


def either(word: str) -> str:
    return "(?:" + "|".join(sorted(map(re.escape, variants(word)), key=len, reverse=True)) + ")"


def mark_meaning(meaning: str, sentence: str) -> str:
    """Bold the meaning everywhere it occurs in the sentence. Tries each gloss
    as a whole phrase first, then the main words of the glosses. Returns the
    sentence unchanged if nothing matches."""
    text = sentence.replace("’", "'")
    glosses = []
    for part in re.split(r"[;,/]", re.sub(r"\(.*?\)", " ", meaning.lower())):
        words = re.findall(r"[^\W_]+(?:['-][^\W_]+)*|'\w+", part)
        while len(words) > 1 and words[0] in {"to", "a", "an", "the"}:
            words = words[1:]
        if len(words) > 1 and words[0] == "be":
            words = words[1:]
        if words:
            glosses.append(words)
    attempts = [r"(?:\s+(?:my|your|his|her|its|our|their|the|a|an))?\s+".join(map(either, ws)) for ws in glosses]
    attempts += [either(w) for ws in glosses if len(ws) > 1 for w in sorted(ws, key=len, reverse=True) if w not in FILLER and len(w) > 2]
    for pattern in attempts:
        full = rf"(?<![\w'*-])(?:{pattern})(?![\w-])" if not pattern.startswith("(?:'") else rf"(?:{pattern})(?!\w)"
        marked, n = re.subn(full, lambda m: f"**{m[0]}**", text, flags=re.IGNORECASE)
        if n:
            return marked
    return sentence
