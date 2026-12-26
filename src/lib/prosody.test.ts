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

import { sentenceCues, guideMode } from "./prosody";
import { syllable } from "./syllable";

test("preserve spelling, punctuation and lexical stress in both reading views", () => {
  for (const [token, part] of [
    ["“Prepayment,”","pay"],["APPROVE!","PROVE"],["transaction.","sac"],
    ["figures","fig"],["budget","bud"],["thousand","thou"],["percent","cent"],
    ["preparing","par"],["money","mon"],["before","fore"],["$12.50",""],["ten",""],
    ["the",""],["unknown-name-xxxx",""],["__proto__",""],
  ]) {
    const pieces = syllable(token);
    assert.equal(pieces.join(""),token);
    assert.equal(pieces[1],part);
  }
  assert.equal(syllable("department","diˈpɑːtmənt")[1],"part");
  assert.equal(syllable("financial","faiˈnænʃəl")[1],"nan");
});

test("each sentence has its own focus and boundary in the passage", () => {
  const lines = ["Could you waive the prepayment fee?","It comes to about ten thousand dollars."];
  const whole = lines.flatMap(sentenceCues);
  assert.equal(whole.length,13);
  assert.equal(whole[5].link,false);
  assert.equal(whole[5].tone,"↗");
  assert.equal(whole.at(-1)?.tone,"↘");
  assert.equal(whole[2].focus,true);
  assert.deepEqual(whole.slice(0,6),sentenceCues(lines[0]));
  assert.equal(sentenceCues("Please check it.")[1].focus,true);
  assert.equal(sentenceCues("Can we approve this before the meeting starts?").at(-1)?.tone,"↗");
  assert.equal(sentenceCues("What do we need?").at(-1)?.tone,"↘");
  assert.equal(sentenceCues("We need a plan before we sign.")[3].pause,true);
  assert.equal(sentenceCues("The person preparing a payment must not approve the same transaction.")[6].focus,true);
});

test("previous settings still select an appropriate guide", () => {
  assert.equal(guideMode({marks:false}),"plain");
  assert.equal(guideMode({marks:true}),"rhythm");
  assert.equal(guideMode({marks:true, detailedMarks:true}),"detail");
});
