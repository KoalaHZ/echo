import { test } from "node:test";
import assert from "node:assert/strict";
import { gradeFor, scoreAttempt } from "./score";
import { speakable, splitSentences, tokens } from "./text";

test("perfect repeat gets a 5", () => {
  const s = scoreAttempt("I usually take the bus to work.", "i usually take the bus to work");
  assert.equal(s.grade, "5");
  assert.ok(s.words.every((w) => w.status === "ok"));
});

test("missed word is marked and lowers the grade", () => {
  const s = scoreAttempt("I usually take the bus to work.", "i take the bus to work");
  assert.equal(s.words[1].status, "missed");
  assert.equal(s.words[1].text, "usually");
  assert.ok(s.band < 5 && s.band >= 3, s.grade);
});

test("near miss is marked close and keeps what was heard", () => {
  const s = scoreAttempt("She walks to the station.", "she walk to the station");
  assert.equal(s.words[1].status, "close");
  assert.equal(s.words[1].heard, "walk");
});

test("numbers, contractions and homophones compare fairly", () => {
  assert.equal(scoreAttempt("We need 2 tickets for 15 people.", "we need two tickets for fifteen people").grade, "5");
  assert.equal(scoreAttempt("Don't worry, it's fine.", "dont worry its fine").grade, "5");
  assert.equal(scoreAttempt("I can hear you.", "i can here you").grade, "5");
  assert.deepEqual(tokens("well-known 100%"), ["well", "known", "one", "hundred", "percent"]);
  assert.deepEqual(tokens("$1.2 million"), tokens("1.2 million dollars"));
  assert.deepEqual(tokens("$1.2m"), ["one", "point", "two", "million", "dollars"]);
  assert.deepEqual(tokens("up 8.5%."), ["up", "eight", "point", "five", "percent"]);
  assert.deepEqual(tokens("at 9:30"), ["at", "nine", "thirty"]);
  assert.deepEqual(tokens("by 3:05 pm"), ["by", "three", "oh", "five", "pm"]);
  assert.deepEqual(tokens("costs $15."), ["costs", "fifteen", "dollars"]);
  assert.equal(scoreAttempt("Revenue grew 8.5% to $1.2 million.", "revenue grew 8.5% to $1.2 million").grade, "5");
});

test("extra words are reported and cost a little", () => {
  const s = scoreAttempt("Thank you very much.", "thank you very very much indeed");
  assert.deepEqual(s.extra.sort(), ["indeed", "very"]);
  assert.ok(s.accuracy < 1);
});

test("silence scores zero", () => {
  assert.equal(scoreAttempt("Good morning.", "").grade, "0");
});

test("grade bands", () => {
  assert.equal(gradeFor(1).grade, "5");
  assert.equal(gradeFor(0.86).grade, "4+");
  assert.equal(gradeFor(0.6).verdict, "还行");
});

test("sentence split keeps abbreviations and cuts long sentences", () => {
  assert.deepEqual(splitSentences("Mr. Lee is here. Is he ready? Yes!"), ["Mr. Lee is here.", "Is he ready?", "Yes!"]);
  assert.deepEqual(splitSentences("Morning! Did you sleep well?\nYes."), ["Morning! Did you sleep well?", "Yes."]);
  const long =
    "When the meeting finally ended, everyone rushed to the lifts, but the doors were stuck, so we took the stairs down to the lobby together.";
  const parts = splitSentences(long, 12);
  assert.ok(parts.length >= 2);
  assert.ok(parts.every((p) => p.split(" ").length <= 14), parts.join(" | "));
  assert.equal(parts.join(" "), long);
});

test("money is read in spoken order", () => {
  assert.equal(speakable("Revenue was $12.4 million, up 6%."), "Revenue was 12.4 million dollars, up 6%.");
  assert.equal(speakable("It costs $15."), "It costs 15 dollars.");
  assert.equal(speakable("about $300,000 a year"), "about 300,000 dollars a year");
  assert.equal(speakable("S$2m budget"), "2 million dollars budget");
});

test("a currency prefix must not consume the last letter of was or plus", () => {
  const target = "Net profit was five million dollars.";
  for (const value of ["was$5 million", "was $5 million", "was S$5m", "was US$5m"]) {
    assert.equal(scoreAttempt(target, "Net profit " + value).grade, "5", value);
    assert.equal(speakable(value), "was 5 million dollars");
  }
  assert.equal(scoreAttempt(target, "Net profit was$5 billion").passed, false);
  assert.deepEqual(tokens("plus$5"), tokens("plus five dollars"));
});

test("recognition review: spoken contractions and missing or conflicting onsets",()=>{
  const target="I'll make up for the delay.";
  assert.equal(scoreAttempt(target,"I will make up for the delay.").accuracy,1);
  assert.equal(scoreAttempt("We’ll sign.","We will sign.").accuracy,1);
  assert.notEqual(scoreAttempt(target,"Will make up for the delay.").words[0].status,"ok");
  assert.notEqual(scoreAttempt("Thanks for your patience.","Sucks for your patience.").words[0].status,"ok");
  assert.notEqual(scoreAttempt("We’ll sign.","Well sign.").accuracy,1);
  assert.equal(scoreAttempt(target,"I will not make up for the delay.").passed,false);
});
