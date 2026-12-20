import { test } from "node:test";
import assert from "node:assert/strict";
import { TRACKS } from "./index";
import { parseLines } from "./types";
import { scoreAttempt } from "../lib/score";
import { SAMPLES } from "../samples";

test("every line has English and Chinese, braces balance, and ids are unique", () => {
  const ids = new Set(SAMPLES.map((s) => s.id));
  for (const tr of TRACKS)
    for (const t of tr.texts) {
      assert.ok(!ids.has(t.id), `duplicate id ${t.id}`);
      ids.add(t.id);
      assert.ok([1, 2, 3].includes(t.stage), `${t.id}: bad stage`);
      const raw = t.lines.split("\n").map((l) => l.trim()).filter(Boolean);
      assert.ok(raw.length >= 10, `${t.id} is short (${raw.length})`);
      for (const l of raw) {
        const en = l.split(" | ")[0];
        assert.equal((en.match(/\{/g) ?? []).length, (en.match(/\}/g) ?? []).length, `${t.id}: braces in "${en}"`);
        assert.ok(!/\{[^}]*\{/.test(en), `${t.id}: nested braces in "${en}"`);
      }
      for (const i of parseLines(t.lines)) {
        assert.ok(i.zh && /[一-鿿]/.test(i.zh), `${t.id}: missing Chinese for "${i.en}"`);
        assert.ok(!/[一-鿿{}|]/.test(i.en), `${t.id}: bad English side "${i.en}"`);
        assert.ok(i.en.split(" ").length <= 30, `${t.id}: sentence too long "${i.en}"`);
      }
    }
});

test("reading every sentence exactly scores 5", () => {
  const bad: string[] = [];
  for (const tr of TRACKS)
    for (const t of tr.texts)
      for (const { en } of parseLines(t.lines)) {
        // Recognisers return plain words without most punctuation.
        const heard = en.replace(/[,;:](\s|$)/g, " ").replace(/[!?—]/g, " ").replace(/\.(\s|$)/g, "$1").replace(/["“”]/g, "");
        const g = scoreAttempt(en, heard).grade;
        if (g !== "5") bad.push(`${t.id}: ${en} → ${g}`);
      }
  assert.deepEqual(bad, []);
});

test("stage 1 lines are short chunks", () => {
  for (const tr of TRACKS)
    for (const t of tr.texts)
      if (t.stage === 1 && tr.id !== "poems" && tr.id !== "sounds")
        for (const { en } of parseLines(t.lines))
          assert.ok(en.split(" ").length <= 10, `${t.id}: stage 1 line too long "${en}"`);
});

test("work topics offer linked progression, unique sentences and two contexts per target", async () => {
  const { workTopics, workSeries, workScenes, workCards } = await import("./work-series");
  const work = TRACKS.find(t => t.id === "work")!;
  assert.equal(work.texts.length, 180);
  assert.equal(workTopics.length, 20);
  assert.equal(workSeries.length, 80);
  const lines = new Set(work.texts.filter(t => !workSeries.includes(t)).flatMap(t => parseLines(t.lines).map(l => l.en)));
  for (const topic of workTopics) {
    const lessons = workSeries.filter(t => t.id.startsWith("workshop-" + topic.id + "-"));
    assert.deepEqual(lessons.map(t => t.stage), [1, 2, 3, 2]);
    const lesson = lessons[1].id;
    assert.ok(workScenes.some(s => s.lesson === lesson));
    assert.equal(workCards.filter(c => c.lesson === lesson).length, 6);
    for (const t of lessons) {
      const parsed = parseLines(t.lines);
      assert.equal(parsed.length, t.id.endsWith("-tone") ? 12 : 10);
      for (const {en} of parsed) {
        assert.ok(!lines.has(en), en);
        lines.add(en);
      }
    }
  }
});

test("adding the workshop restores older courses, notes and scores without resetting progress", async () => {
  const { builtins, refreshBuiltins } = await import("../lib/store");
  const old = builtins().filter(t => !t.id.startsWith("workshop-"));
  const first = { ...old[0], pos: 3, best: { 1: "5" }, round: [1] };
  const personal = { id:"custom-text", title:"Notes", body:"One example.", pos:0, best:{}, updated:0 };
  const refreshed = refreshBuiltins([first, ...old.slice(1), personal]);
  assert.equal(refreshed.length, old.length + 81);
  assert.deepEqual(refreshed.find(t => t.id === first.id)?.best, first.best);
  assert.equal(refreshed.find(t => t.id === first.id)?.pos, 3);
  assert.deepEqual(refreshed.find(t => t.id === personal.id), personal);
  assert.equal(refreshBuiltins(refreshed).length, refreshed.length);
});

test("executive pressure rounds and all three tone variants open the matching practice sentence", async () => {
  const { workScenes, workSeries } = await import("./work-series");
  const { versions } = await import("./tone");
  assert.equal(workScenes.filter(s => s.turns.length === 3).length, 8);
  for (const scene of workScenes) {
    const lesson = workSeries.find(t => t.id === scene.toneLesson)!;
    const prompts = parseLines(lesson.lines);
    assert.ok(scene.role);
    scene.turns.forEach((turn, index) => {
      const answers = versions(turn);
      assert.equal(new Set(answers).size, 3);
      assert.deepEqual(prompts.slice(index*3, index*3+3).map(x => x.en), answers);
    });
  }
});

test("executive catalogue has ten groups of six intents with five unique registers each", async () => {
  const { executiveGroups, executiveTones } = await import("./executive");
  assert.equal(executiveGroups.length, 10);
  const seen = new Set<string>();
  for (const g of executiveGroups) {
    assert.equal(g.lessons.length, 6);
    for (const lesson of g.lessons) {
      const items = parseLines(lesson.lines);
      assert.deepEqual(items.map(i=>i.zh?.split(" · ")[0]), [...executiveTones,...executiveTones]);
      assert.ok(lesson.focus && !lesson.focus.includes("undefined"));
      for (const {en} of items) {
        assert.match(en, /[.?]$/);
        assert.ok(!seen.has(en), en);
        seen.add(en);
      }
    }
  }
  assert.equal(seen.size,600);
});

test("all built-in lessons contain at least ten prompts with either split setting", async ()=>{
  const {builtins, sentencesOf} = await import("../lib/store");
  const lessons = builtins();
  assert.equal(lessons.length,292);
  for (const lesson of lessons) for (const split of [true,false]){
    const sentences=sentencesOf(lesson,split);
    assert.ok(sentences.length>=10,lesson.id);
    assert.ok(sentences.every(s=>!!s.trim()),lesson.id);
  }
});
