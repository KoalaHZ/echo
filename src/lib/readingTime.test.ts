import { test } from "node:test";
import assert from "node:assert/strict";
import { addReading, readingSpan, readingWeek, clock, level, dateKey } from "./readingTime";
import { builtins, DEFAULT_SETTINGS, undoAttempt, type Data } from "./store";
import { pack, unpack } from "./backup";

const midnight = new Date(2027, 0, 4).getTime(); // Monday
test("local midnight splits one take across Sunday and Monday down to milliseconds", () => {
  const a = addReading({}, { start: midnight - 1500, ms: 4100 });
  assert.deepEqual(a, { "2027-01-03": 1500, "2027-01-04": 2600 });
  assert.equal(readingWeek(a, midnight - 1).total, 1500);
  assert.equal(readingWeek(a, midnight).total, 2600);
  assert.equal(readingWeek(a, midnight, -1).days[0].key, "2026-12-28");
  assert.equal(readingWeek(a, midnight, -1).days[6].ms, 1500);
  assert.equal(dateKey(new Date(midnight - 1)), "2027-01-03");
});
test("weekly total uses local calendar days, including Sunday, with no seven-day rolling window", () => {
  const week = readingWeek({"2027-01-03":7000, "2027-01-04":1200, "2027-01-10":2100,
    "2027-01-11":8000}, new Date(2027,0,10,23,59,59).getTime());
  assert.equal(week.total, 3300);
  assert.deepEqual(week.days.map(d => d.ms), [1200,0,0,0,0,0,2100]);
});
test("10, 20, 30 minute levels use accumulated milliseconds without rounding up", () => {
  const times = [599999, 600000, 1199999, 1200000, 1799999, 1800000, 3600000];
  assert.deepEqual(times.map(level), ["积累中","基本","基本","良好","良好","优秀","优秀"]);
  assert.equal(clock(599999), "09:59");
  assert.equal(clock(3723000), "1:02:03");
  assert.equal(clock(0), "00:00");
});
test("prefer actual recorded duration over recognition delay, fall back to speech events only", () => {
  assert.deepEqual(readingSpan(midnight-1000, midnight+2500, 2.25), {start:midnight-1000, ms:2250});
  assert.deepEqual(readingSpan(midnight, midnight+1900), {start:midnight, ms:1900});
  assert.equal(readingSpan(undefined, undefined), undefined);
  assert.equal(readingSpan(midnight, undefined), undefined);
  assert.equal(readingSpan(midnight, midnight+5000, 0), undefined);
  assert.equal(readingSpan(midnight, midnight+5000, Infinity), undefined);
});
test("old backups, undo, subsequent attempts and restored reading time", () => {
  const t = builtins()[0];
  const old: Data = {version:1, settings:DEFAULT_SETTINGS, texts:[t], currentId:t.id,
    words:{},days:{},bankCursor:{},mistakes:{},readings:[]};
  const data = unpack(pack(old,false));
  assert.equal(data.readingMs, undefined);
  const span = { start:midnight, ms:1540 };
  const first = addReading(data.readingMs,span);
  const second = addReading(first,span);
  assert.equal(first["2027-01-04"],1540);
  assert.equal(second["2027-01-04"],3080);
  const finished = undoAttempt({...data,readingMs:second},old);
  for (const audio of [true,false]) assert.deepEqual(unpack(pack(finished,audio)).readingMs,second);
  const invalidDays: Record<string, number>[] = [{"2027-01-04":-5},{"2027-01-04":2.5},{invalid:10},{"2027-02-31":100}];
  for (const invalid of invalidDays)
    assert.throws(() => pack({...data, readingMs:invalid}, false));
});
