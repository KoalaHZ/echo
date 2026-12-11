import { test } from "node:test";
import assert from "node:assert/strict";
import { annotate } from "./prosody";
import { parseLine } from "../content/types";

const show = (s: string) => {
  const w = s.split(" ");
  return annotate(w)
    .map((m, i) => `${m.focus ? "*" : ""}${m.weak ? "_" : ""}${w[i]}${m.link ? "‿" : ""}${m.pause ? " |" : ""}`)
    .join(" ");
};

test("weak forms, focus words, linking and pauses", () => {
  assert.equal(show("Could you send me the file?"), "_Could _you send _me _the *file?");
  assert.equal(show("Pick it up, and put it on the table."), "Pick‿ _it‿ *up, | _and put‿ _it‿ _on _the *table.");
  assert.equal(show("I need an hour."), "_I need‿ _an‿ *hour.");
  assert.equal(show("Take a useful one."), "Take‿ _a useful *one.");
});

test("the + vowel is not marked as a consonant link", () => {
  assert.equal(show("Walk me through the interest rate."), "Walk _me through _the interest *rate.");
});

test("long groups get a pause before a linking word", () => {
  const out = show("We closed the books early this month because the team worked hard");
  assert.ok(out.includes("month |"), out);
});

test("chunks in braces are parsed out", () => {
  const p = parseLine("{Could you send me} the latest version {when you have a moment}? | 你有空时能把最新版本发给我吗？");
  assert.equal(p.en, "Could you send me the latest version when you have a moment?");
  assert.deepEqual(p.chunks, [0, 1, 2, 3, 7, 8, 9, 10, 11]);
  assert.equal(p.zh, "你有空时能把最新版本发给我吗？");
});
