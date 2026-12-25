// Run one or more focused suites. The complete release checks still apply.
import { spawnSync } from "node:child_process";
const suites = {
  M01: ["back", "lessonOrder", "courseFinder"],
  M02: ["readingTime", "drills", "lessonOrder", "speaking"],
  M03: ["content", "courseFinder", "lessonOrder"],
  M04: ["pronunciation", "prosody", "speaking"],
  M05: ["score", "pronunciation", "safety"],
  M06: ["dict", "vocabulary"],
  M07: ["readingTime", "store", "safety", "lessonOrder"],
};
const modules = process.argv.slice(2).map(s => s.toUpperCase());
if (!modules.length || modules.some(id => !Object.hasOwn(suites, id))) {
  console.error("Usage: node scripts/check-patch.mjs M01 [M02 ... M07]");
  process.exit(2);
}
const tests = [...new Set(modules.flatMap(id => suites[id]))];
const files = tests.map(t => "src/" + (t === "content" ? "content" : "lib") + "/" + t + ".test.ts");
console.log(modules.join(" + "), files.join(" "));
const run = spawnSync(process.execPath, ["--import", "tsx", "--test", ...files], { stdio: "inherit" });
if (run.error) throw run.error;
process.exitCode = run.status ?? 1;
