import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cleanWord, lookup } from "./dict";

// Serve public/dict.json to the module's fetch in Node.
const file = readFileSync(new URL("../../public/dict.json", import.meta.url), "utf8");
globalThis.fetch = (async (url: string) => {
  if (String(url).endsWith("dict.json")) return new Response(file);
  return new Response("", { status: 404 });
}) as typeof fetch;

test("clean words from the sentence", () => {
  assert.equal(cleanWord("Residents,"), "residents");
  assert.equal(cleanWord("baby's"), "baby");
  assert.equal(cleanWord("“Don’t"), "don't");
});

test("looks up base words, inflections and possessives offline", async () => {
  const heat = await lookup("heat,");
  assert.equal(heat.source, "offline");
  assert.ok(heat.ipa && heat.meanings[0].includes("热"));
  const periods = await lookup("periods");
  assert.equal(periods.base, "period");
  assert.ok(periods.ipa, "takes the base word's phonetics");
  assert.ok(periods.meanings.some((m) => m.includes("时期")));
  const baby = await lookup("baby's");
  assert.equal(baby.word, "baby");
  assert.ok(baby.meanings.length > 0);
});

import { stressLookup } from "./dict";
import { syllable } from "./syllable";
import { builtins, sentencesOf } from "./store";
import { sentenceCues } from "./prosody";
import { words } from "./text";

test("offline hints never change the score tokens or cross lesson sentences", async () => {
  const lookupIpa = await stressLookup();
  assert.equal(syllable("Department.", lookupIpa("Department."))[1],"part");
  let count = 0;
  for (const t of builtins()) for (const line of sentencesOf(t, false)) {
    const tokens = words(line);
    const cues = sentenceCues(line);
    assert.equal(tokens.length,cues.length);
    assert.equal(cues.at(-1)?.link,false);
    for (const word of tokens) {
      const parts = syllable(word,lookupIpa(word));
      assert.equal(parts.join(""),word);
      if (parts[1]) count++;
    }
  }
  assert.ok(count > 1000);
});
