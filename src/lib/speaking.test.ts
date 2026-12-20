import { test } from "node:test";
import assert from "node:assert/strict";
import { situations } from "../content/situations";
import { scoreAttempt } from "./score";
import { builtins, DEFAULT_SETTINGS, lessonProgress, saveResponse, sentencesOf, undoAttempt, type Data } from "./store";
import { pack, unpack } from "./backup";

function initial(): Data {
  const texts = builtins().slice(0, 1);
  return { version: 1, texts, currentId: texts[0].id, settings: DEFAULT_SETTINGS, words: {},
    days: {}, mistakes: {}, bankCursor: {}, readings: [] };
}

test("reversed financial or timing terms block a pass across work lessons", t => {
  const lines = builtins().filter(x => x.track === "work").flatMap(x => sentencesOf(x, true));
  let checked = 0;
  for (const [a, b] of [["below","above"], ["higher","lower"], ["grew","declined"], ["profit","loss"], ["before","after"]]) {
    const word = new RegExp("\\b" + a + "\\b", "i");
    for (const line of lines.filter(x => word.test(x))) {
      assert.equal(scoreAttempt(line, line).passed, true, line);
      const result = scoreAttempt(line, line.replace(word, b));
      assert.ok(!result.passed && result.checks.length && result.needsReview, line);
      checked++;
    }
  }
  t.diagnostic("Work reversal cases: " + checked);
  assert.ok(checked >= 17);
});

test("contractions and UK spellings match, changing a sign or a negation does not", () => {
  for (const [a, b] of [
    ["We can’t agree.", "we cannot agree"],
    ["Labour rose 5%.", "Labor rose five per cent."],
    ["It wasn't cancelled.", "It was not canceled."],
    ["Growth was -5%.", "growth was minus five percent"],
  ]) assert.equal(scoreAttempt(a,b).grade, "5");
  const line = "We cannot approve this lease at the meeting next Monday.";
  for (const wrong of [line.replace("cannot","can"), line.replace("Monday","Tuesday")])
    assert.equal(scoreAttempt(line,wrong).passed, false);
  assert.equal(scoreAttempt("The growth rate this year was -5%.", "The growth rate this year was 5%.").passed, false);
});

test("resume at the first unpassed sentence, ignoring stale indices", () => {
  const text = { ...initial().texts[0], items: [{en: "A"}, {en: "B"}, {en: "C"}],
    best: { 0: "4", 1: "4-", 2: "5", 5: "5" } };
  assert.deepEqual(lessonProgress(text, true), { n: 3, done: 2, next: 1 });
});

test("undo restores the last practice snapshot, preserving manual stars", () => {
  const old = initial();
  const changed: Data = { ...old, days: { now: { attempts: 1, accuracySum: 0.4 } },
    words: { labour: { word: "Labour", star: true, seen: 1, miss: 1, last: 5 } },
    texts: [{ ...old.texts[0], best: { 0: "3" }, round: [0] }],
    mistakes: { labour: {key:"labour", en:"Labour", from:"a", added:1, due:2, step:0, misses:1} } };
  const restored = undoAttempt(changed, old);
  assert.deepEqual(restored.days, old.days);
  assert.deepEqual(restored.mistakes, old.mistakes);
  assert.deepEqual(restored.texts, old.texts);
  assert.equal(restored.words.labour.star, true);
  assert.equal(restored.words.labour.miss, 0);
});

test("all dialogue turns link to courses and self-assessments round-trip with legacy data", () => {
  const ids = new Set(builtins().map(t => t.id));
  assert.equal(new Set(situations.map(s => s.lesson)).size, 28);
  const old = unpack(pack(initial(), false));
  assert.equal(old.speaking, undefined);
  let data = old;
  for (const s of situations) {
    assert.ok(ids.has(s.lesson), s.lesson);
    s.turns.forEach((turn, i) => {
      assert.equal(new Set(turn.facts).size, 2);
      const key = s.lesson + "/" + i;
      data = saveResponse(saveResponse(data, key, false, 10), key, true, 20);
    });
  }
  const restored = unpack(pack(data, false));
  assert.equal(Object.keys(restored.speaking!).length, situations.reduce((n, s) => n + s.turns.length, 0));
  for (const answer of Object.values(restored.speaking!))
    assert.deepEqual(answer, { tries: 2, complete: true, date: 20 });
  assert.throws(() => unpack(pack(data, false).replace('"tries":2','"tries":-1')));
});
