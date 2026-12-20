// Split only the new material so the baseline release cache is never rewritten.
import { workSeries } from "../src/content/work-series";
import { parseLines } from "../src/content/types";

const group = Number(process.argv[2]);
if (!Number.isInteger(group) || group < 0 || group >= 4) throw Error("Expected shard 0 to 3");
const lines = workSeries.flatMap(t => parseLines(t.lines).map(line => line.en));
process.stdout.write(JSON.stringify(lines.filter((_, i) => i % 4 === group)));
