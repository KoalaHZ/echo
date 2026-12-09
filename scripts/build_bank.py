"""Build the sentence bank (public/bank/) from the 词光 Word Atlas dataset.

Usage: python3 scripts/build_bank.py /path/to/word-atlas

Source: https://github.com/designfuchen/word-atlas — dataset under CC BY 4.0.
Output: public/bank/index.json and one file per topic: [[en, zh, word, level], ...],
in a fixed shuffled order so "next batch" walks through each topic without repeats.
"""
import glob
import json
import os
import random
import sys

src = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), "..", "public", "bank")
os.makedirs(out, exist_ok=True)

idx = json.load(open(os.path.join(src, "public/atlas/index.json"), encoding="utf-8"))
entries = {}
for f in glob.glob(os.path.join(src, "public/atlas/entries/*.json")):
    for e in json.load(open(f, encoding="utf-8")):
        entries[e["id"]] = e

topics = idx["topics"]
levels = idx["cefr"]
by_topic = {t[0]: [] for t in topics}
seen = set()
for row in idx["words"]:
    e = entries.get(row[0])
    if not e:
        continue
    for ex in e.get("ex", []):
        en = " ".join(ex["en"].split())
        zh = ex.get("zh", "").strip()
        n = len(en.split())
        if en in seen or not (5 <= n <= 24):
            continue
        seen.add(en)
        by_topic[topics[row[5]][0]].append([en, zh, e["w"], row[4]])

index = {"source": "词光 Word Atlas · designfuchen/word-atlas · CC BY 4.0", "levels": levels, "topics": []}
for key, name in topics:
    items = by_topic[key]
    random.Random(f"echo-{key}").shuffle(items)
    with open(os.path.join(out, f"{key}.json"), "w", encoding="utf-8") as fh:
        json.dump(items, fh, ensure_ascii=False, separators=(",", ":"))
    counts = [0] * len(levels)
    for it in items:
        counts[it[3]] += 1
    index["topics"].append({"id": key, "name": name, "count": len(items), "levels": counts})
index["topics"].sort(key=lambda t: -t["count"])
with open(os.path.join(out, "index.json"), "w", encoding="utf-8") as fh:
    json.dump(index, fh, ensure_ascii=False, indent=1)
print(sum(t["count"] for t in index["topics"]), "sentences in", len(topics), "topics")
