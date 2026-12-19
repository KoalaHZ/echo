"""Bucket by voiceKey so the worker reads only a fraction of the English targets."""
from collections import defaultdict
from pathlib import Path
from render_voices import key
from pronunciada.core import phones_for
import json, sys

out = Path("public/pronunciation/targets")
out.mkdir(parents=True, exist_ok=True)
buckets = defaultdict(list)
for text, spoken in json.load(sys.stdin):
    buckets[key(text)[:2]].append((text, spoken))
for name, rows in buckets.items():
    targets = {}
    for text, spoken in rows:
        target = phones_for(spoken, "en")
        if target["words"]:
            targets[text] = target
    (out / (name + ".json")).write_text(json.dumps(targets, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
print("English target sentences:", sum(map(len, buckets.values())))
