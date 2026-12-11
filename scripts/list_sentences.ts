// Print every built-in sentence (JSON array) for scripts/render_voices.py.
import { TRACKS } from "../src/content";
import { parseLines } from "../src/content/types";

const all = new Set<string>();
for (const tr of TRACKS) for (const t of tr.texts) for (const { en } of parseLines(t.lines)) all.add(en);
process.stdout.write(JSON.stringify([...all], null, 0));
