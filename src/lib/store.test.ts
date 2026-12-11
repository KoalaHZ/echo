import { test } from "node:test";
import assert from "node:assert/strict";
import { builtins, DAY, dueMistakes, noteFinished, noteMistake, refreshBuiltins, type Data, type PracticeText } from "./store";

const base = (): Data => ({
  version: 1,
  settings: {} as Data["settings"],
  texts: [],
  currentId: "",
  words: {},
  days: {},
  bankCursor: {},
  mistakes: {},
  readings: [],
});

test("mistake book: below 3 goes in, reviews after 1, 3, 7 days, then leaves", () => {
  const t0 = 1_000_000_000_000;
  let d = noteMistake(base(), { en: "Is this seat free?", zh: "座位" }, 2, "x", t0);
  const key = "is this seat free";
  assert.equal(d.mistakes[key].due, t0 + DAY);
  assert.equal(dueMistakes(d, t0).length, 0);
  // A good score before it is due changes nothing.
  assert.equal(noteMistake(d, { en: "Is this seat free?" }, 5, "x", t0 + 1000), d);
  d = noteMistake(d, { en: "x", ref: key }, 4, "x", t0 + DAY);
  assert.equal(d.mistakes[key].due, t0 + DAY + 3 * DAY);
  d = noteMistake(d, { en: "x", ref: key }, 5, "x", t0 + 4 * DAY);
  assert.equal(d.mistakes[key].due, t0 + 4 * DAY + 7 * DAY);
  // Failing again starts over.
  const again = noteMistake(d, { en: "x", ref: key }, 1, "x", t0 + 11 * DAY);
  assert.equal(again.mistakes[key].step, 0);
  d = noteMistake(d, { en: "x", ref: key }, 4, "x", t0 + 11 * DAY);
  assert.equal(d.mistakes[key], undefined);
});

test("text review: finished → 1 day → 3 days → 7 days → done", () => {
  const t0 = 5_000;
  let t = noteFinished(builtins()[0], t0);
  assert.deepEqual(t.review, { step: 1, due: t0 + DAY });
  assert.equal(noteFinished(t, t0 + 10), t);
  t = noteFinished(t, t0 + DAY);
  assert.deepEqual(t.review, { step: 2, due: t0 + 4 * DAY });
  t = noteFinished(t, t0 + 4 * DAY);
  assert.deepEqual(t.review, { step: 3, due: t0 + 11 * DAY });
  t = noteFinished(t, t0 + 11 * DAY);
  assert.equal(t.review?.step, 4);
});

test("built-in texts refresh but keep progress when unchanged", () => {
  const [a, b] = builtins();
  const mine = { id: "m1", title: "mine", body: "Hello there.", pos: 0, best: {}, updated: 1 };
  const stored: PracticeText[] = [{ ...a, items: undefined, pos: 3, best: { 0: "5" } }, { ...b, body: "old text", pos: 2, best: { 1: "4" } }, mine, { ...a, id: "gone", builtin: true }];
  const out = refreshBuiltins(stored);
  const ra = out.find((t) => t.id === a.id)!;
  assert.equal(ra.pos, 3);
  assert.deepEqual(ra.best, { 0: "5" });
  assert.ok(ra.items && ra.items.length > 0);
  const rb = out.find((t) => t.id === b.id)!;
  assert.equal(rb.pos, 0);
  assert.deepEqual(rb.best, {});
  assert.ok(out.some((t) => t.id === "m1"));
  assert.ok(!out.some((t) => t.id === "gone"));
  assert.equal(out.filter((t) => t.builtin).length, builtins().length);
});
