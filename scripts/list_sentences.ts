import { SAMPLES } from "../src/samples";
import { splitSentences } from "../src/lib/text";
// Print every built-in sentence (JSON array) for scripts/render_voices.py.
import { TRACKS } from "../src/content";
import { parseLines } from "../src/content/types";

const all = new Set<string>();
for (const tr of TRACKS) for (const t of tr.texts) for (const { en } of parseLines(t.lines)) all.add(en);
for (const t of SAMPLES) for (const limit of [0,14]) for (const s of splitSentences(t.body,limit)) all.add(s);
process.stdout.write(JSON.stringify([...all], null, 0));
