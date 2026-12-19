// No user content. Precompute the target sounds of the packaged English courses only.
import { TRACKS } from "../src/content";
import { parseLines } from "../src/content/types";
import { SAMPLES } from "../src/samples";
import { splitSentences, speakable } from "../src/lib/text";
import { readFileSync } from "node:fs";
const lines = new Set<string>();
for (const tr of TRACKS) for (const t of tr.texts)
  for (const { en } of parseLines(t.lines)) lines.add(en.trim());
for (const sample of SAMPLES) for (const limit of [0, 14])
  for (const text of splitSentences(sample.body, limit)) lines.add(text.trim());
const bank = (id: string) => JSON.parse(readFileSync("public/bank/" + id + ".json", "utf8"));
for (const { id } of bank("index").topics)
  for (const [en] of bank(id)) lines.add(en.trim());
process.stdout.write(JSON.stringify([...lines].map(text => [text, speakable(text)])));
