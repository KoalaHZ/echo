import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { core } from "../content/vocabulary";
import { situations } from "../content/situations";
import type { BankIndex } from "./bank";
import { blank, buildDeck, emptyPlan, intervals, localDay, nextCard, pace, rateCard, status } from "./vocabulary";
import { pack, unpack } from "./backup";
import { builtins, DEFAULT_SETTINGS, type Data } from "./store";

const index: BankIndex = JSON.parse(readFileSync("public/bank/index.json", "utf8"));
const deck = buildDeck(index.topics.map(t => ({
  ...t, rows: JSON.parse(readFileSync("public/bank/" + t.id + ".json", "utf8")),
})));

test("every speaking situation has six usable targets and every card has two contexts", t => {
  assert.equal(core.length, 120);
  assert.equal(new Set(core.map(c => c.word)).size, core.length);
  for (const scene of situations) {
    assert.equal(core.filter(c => c.lesson === scene.lesson).length, 6);
  }
  const ids = new Set(deck.map(c => c.word));
  assert.equal(ids.size, deck.length);
  assert.ok(ids.size >= 5800);
  for (const c of deck) {
    assert.notEqual(c.examples[0].en, c.examples[1].en);
    for (const ex of c.examples) {
      assert.ok(ex.zh.trim().length);
      assert.notEqual(blank(ex.en, c.word), ex.en, c.word);
    }
  }
  assert.equal(blank("Rated at a flat rate.", "rate"), "Rated at a flat _____.");
  t.diagnostic("Vocabulary targets: " + ids.size);
});

test("daily limit, course selection, higher levels and due-first ordering", () => {
  let p = emptyPlan();
  for (let i=0; i<3; i++) {
    const card = nextCard(deck, p, 100)!;
    assert.equal(card.word, core[i].word);
    p = rateCard(p, card.word, true, 100);
  }
  assert.equal(nextCard(deck, p, 100), undefined);
  assert.equal(rateCard(p, core[3].word, true, 100), p);
  assert.deepEqual(status(p,100), { reviewed:0, added:3, due:0, total:3, limit:3, retained:0 });
  assert.equal(status(p,101).due, 3);
  assert.equal(nextCard(deck, {...p, start:4},101)?.word, core[0].word);
  for (let start=0; start<6; start++) {
    assert.equal(nextCard(deck,{...emptyPlan(),start},101)?.level, start);
  }
  assert.equal(nextCard(deck.slice(core.length), emptyPlan(), 101)?.level, 2);
  assert.equal(nextCard(deck.slice(core.length), emptyPlan(), 101)?.topic, "职场");
});

test("five delayed recalls required, no same-day credit, a miss restarts intervals", () => {
  let p = rateCard(emptyPlan(), "confirm", true, 100);
  assert.equal(rateCard(p,"confirm",true,100),p);
  assert.equal(p.recent.length,0);
  let date = 100;
  for (const gap of intervals) {
    assert.equal(p.history.confirm.due, date + gap);
    date += gap;
    const miss = rateCard(p, "confirm", false, date);
    assert.equal(miss.history.confirm.due, date + 1);
    assert.equal(miss.history.confirm.step,0);
    p = rateCard(p, "confirm", true, date);
  }
  assert.equal(status(p,date).retained, 1);
  assert.equal(status(p,date+1).due, 0);
});

test("pace follows delayed self-assessments, stays stable today and resets at local midnight", () => {
  const p = emptyPlan();
  assert.equal(pace({...p, recent:[true,true,true,true]},2),3);
  assert.equal(pace({...p, recent:[true,true,true,true,false]},2),5);
  assert.equal(pace({...p, recent:Array(20).fill(true)},2),8);
  assert.equal(pace({...p, recent:Array(20).fill(false)},2),3);
  assert.equal(pace({...p, recent:Array(20).fill(true), day:2, limit:5},2),5);
  assert.equal(localDay(new Date(2026,0,1,0,1)) - localDay(new Date(2025,11,31,23,59)),1);
});

test("legacy and new backups round-trip, malformed review states fail validation", () => {
  const texts = builtins().slice(0,1);
  const old: Data = {version:1,settings:DEFAULT_SETTINGS,texts,currentId:texts[0].id,
    words:{},days:{},bankCursor:{},mistakes:{},readings:[]};
  assert.equal(unpack(pack(old,false)).vocabulary, undefined);
  const vocabulary = rateCard(emptyPlan(), "confirm", true, 1234);
  const serialized = pack({...old,vocabulary}, true);
  assert.deepEqual(unpack(serialized).vocabulary, vocabulary);
  assert.throws(() => unpack(serialized.replace('"due":1235','"due":-1')));
  assert.throws(() => unpack(serialized.replace('"step":0','"step":9')));
});

test("a month of difficult reviews stays within budget and carries over a missed week", () => {
  let p = emptyPlan();
  for (let day = 1; day <= 30; day++) {
    let count = 0;
    let card;
    while ((card = nextCard(core, p, day))) {
      assert.ok(++count <= 20);
      p = rateCard(p, card.word, false, day);
    }
  }
  assert.equal(status(p,30).reviewed, 20);
  assert.equal(status(p,30).limit, 0);
  assert.equal(status(p,37).due, 20);
  assert.equal(status(p,37).total, 20);
  assert.equal(nextCard(core,p,37)?.word, core[0].word);
});
