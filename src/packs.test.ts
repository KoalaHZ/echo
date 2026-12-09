import { test } from "node:test";
import assert from "node:assert/strict";
import { PACKS, packItems } from "./packs";
import { scoreAttempt } from "./lib/score";

test("every pack line has English and Chinese, and ids are unique", () => {
  const ids = new Set<string>();
  for (const p of PACKS)
    for (const t of p.texts) {
      assert.ok(!ids.has(t.id), `duplicate id ${t.id}`);
      ids.add(t.id);
      const items = packItems(t.lines);
      assert.ok(items.length >= 6, `${t.id} is short`);
      for (const i of items) {
        assert.ok(i.zh && /[一-鿿]/.test(i.zh), `${t.id}: missing Chinese for "${i.en}"`);
        assert.ok(!/[一-鿿]/.test(i.en), `${t.id}: Chinese in English side "${i.en}"`);
      }
    }
});

test("reading every pack sentence exactly scores 5", () => {
  for (const p of PACKS)
    for (const t of p.texts)
      for (const { en } of packItems(t.lines)) {
        // Recognisers return plain words without most punctuation.
        const heard = en.replace(/[,!?]/g, "").replace(/\.(\s|$)/g, "$1");
        assert.equal(scoreAttempt(en, heard).grade, "5", en);
      }
});
