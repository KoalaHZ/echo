import { executiveLessons } from "../src/content/executive";
import { parseLines } from "../src/content/types";

const part = Number(process.argv[2]);
if (!Number.isInteger(part) || part < 0 || part >= 6) throw Error("Expected shard 0 to 5");
const lines = executiveLessons.flatMap(t => parseLines(t.lines).map(i => i.en));
process.stdout.write(JSON.stringify(lines.filter((_, i) => i % 6 === part)));
