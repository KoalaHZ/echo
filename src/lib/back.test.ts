import { test } from "node:test";
import assert from "node:assert/strict";
import { handleBack, onBack } from "./back";

test("one back press closes only the top sheet, then navigation can handle back", () => {
  const closed: string[] = [];
  const dismissLesson = onBack(() => closed.push("lesson"));
  const dismissWord = onBack(() => closed.push("word"));
  try {
    assert.equal(handleBack(), true);
    assert.deepEqual(closed, ["word"]);
    dismissWord();
    assert.equal(handleBack(), true);
    assert.deepEqual(closed, ["word", "lesson"]);
    assert.equal(handleBack(), false);
  } finally {
    dismissWord();
    dismissLesson();
  }
});

test("a screen that was removed cannot consume back on the new screen", () => {
  const removeOld = onBack(() => assert.fail("stale handler"));
  let calls = 0;
  const removeNew = onBack(() => { calls++; });
  try {
    removeOld();
    removeOld();
    assert.equal(handleBack(), true);
    assert.equal(calls, 1);
    assert.equal(handleBack(), false);
  } finally {
    removeNew();
    removeOld();
  }
});
