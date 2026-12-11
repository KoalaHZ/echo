"""Build the offline word lookup (public/dict.json) from ECDICT (MIT, github.com/skywind3000/ECDICT).

Usage: python3 scripts/build_dict.py /path/to/ECDICT

Keeps common words (exam word lists, top word frequency) plus every word used in Echo's own
texts and sentence bank, each with its phonetic spelling and a short Chinese meaning, and a
map from inflected forms to their base word ("periods" -> "period").
"""
import csv, glob, json, os, re, sys

src = sys.argv[1]
root = os.path.join(os.path.dirname(__file__), "..")
csv.field_size_limit(10**8)

# Words used anywhere in Echo's content.
used = set()
texts = [open(os.path.join(root, "src", f), encoding="utf-8").read() for f in ("packs.ts", "samples.ts")]
for f in glob.glob(os.path.join(root, "public", "bank", "*.json")):
    if not f.endswith("index.json"):
        texts.extend(r[0] for r in json.load(open(f, encoding="utf-8")))
for t in texts:
    used.update(w.lower() for w in re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", t))

def ipa(p: str) -> str:
    """ECDICT uses older symbols: Cyrillic schwa, ' and , for stress, : for length."""
    p = p.replace("ә", "ə").replace("'", "ˈ").replace(",", "ˌ").replace(":", "ː").replace("ʒ", "ʒ")
    return p.strip()

def short(translation: str) -> str:
    lines = [l.strip() for l in translation.replace("\\n", "\n").replace("\\r", "").replace("\r", "").split("\n") if l.strip()]
    # Field-specific senses ("[计] 累加器", "[医] 易损的") are noise for everyday use.
    general = [l for l in lines if not re.match(r"^([a-z]+\.\s*)?\[", l)]
    lines = general or lines
    out, n = [], 0
    for l in lines[:4]:
        if n + len(l) > 90 and out:
            break
        out.append(l)
        n += len(l)
    return "\n".join(out)

entries, lemma = {}, {}
with open(os.path.join(src, "ecdict.csv"), encoding="utf-8") as fh:
    for row in csv.DictReader(fh):
        w = row["word"].strip()
        lw = w.lower()
        if not re.fullmatch(r"[a-z][a-z'\-]*", lw) or not row["translation"]:
            continue
        tags = row["tag"] or ""
        frq = int(row["frq"] or 0)
        bnc = int(row["bnc"] or 0)
        common = (0 < frq <= 50000) or (0 < bnc <= 50000) or any(t in tags for t in ("zk", "gk", "cet4", "cet6", "ky", "ielts", "toefl"))
        if not (common or lw in used):
            continue
        if w != lw and lw in entries:  # keep the lowercase entry when both exist
            continue
        base = ""
        for part in (row["exchange"] or "").split("/"):
            if part.startswith("0:"):
                base = part[2:].strip().lower()
        entry = [ipa(row["phonetic"]), short(row["translation"])]
        if base and base != lw:
            entry.append(base)
        entries[lw] = entry
        for part in (row["exchange"] or "").split("/"):
            if ":" in part:
                kind, form = part.split(":", 1)
                form = form.strip().lower()
                if kind in "pdi3srt" and form and form != lw:
                    lemma.setdefault(form, lw)
# Keep only lemma links that point to kept words, and are not words of their own.
lemma = {f: b for f, b in lemma.items() if b in entries and f not in entries}
# An inflected entry's base must exist too; otherwise drop the link.
for w, e in entries.items():
    if len(e) == 3 and e[2] not in entries:
        e.pop()
missing = sorted(w for w in used if w not in entries and w not in lemma and not w.endswith("'s"))
out = {"source": "ECDICT (MIT) · github.com/skywind3000/ECDICT", "words": entries, "lemma": lemma}
path = os.path.join(root, "public", "dict.json")
json.dump(out, open(path, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(f"{len(entries)} words, {len(lemma)} forms, {os.path.getsize(path)/1e6:.1f} MB; "
      f"content words not found: {len(missing)} e.g. {missing[:25]}")
