import { lineCounts, courseCounts } from "./drills";
import { validKey } from "./readingTime";
import type { Data } from "./store";

const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown): v is string => typeof v === "string";
const n = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0;
const count = (v: unknown): v is number => n(v) && Number.isSafeInteger(v);
const map = (v: unknown, valid: (x: unknown) => boolean) =>
  obj(v) && Object.entries(v).every(([k, x]) => !["__proto__", "constructor", "prototype"].includes(k) && valid(x));
const item = (v: unknown) => obj(v) && str(v.en) && [v.zh,v.word,v.ref].every(x => x === undefined || str(x)) &&
  (v.chunks === undefined || (Array.isArray(v.chunks) && v.chunks.every(count)));
const grade = (v: unknown) => str(v) && /^[0-5][+-]?$/.test(v);

export function validateData(d: unknown): asserts d is Data {
  const fail = () => { throw Error("记录缺失或格式不符合，已停止恢复"); };
  if (!obj(d) || d.version !== 1 || !obj(d.settings) || !str(d.currentId) ||
      !Array.isArray(d.texts) || !d.texts.length || !Array.isArray(d.readings)) throw Error("数据格式不支持");
  if (d.readingMs !== undefined && (!obj(d.readingMs) ||
    !Object.entries(d.readingMs).every(([key, value]) => validKey(key) && count(value) && value <= 172800000))) fail();
  if (d.readingDetail !== undefined && (!obj(d.readingDetail) ||
      !Object.entries(d.readingDetail).every(([day,row])=>validKey(day) && obj(row) &&
        ["single","passage","shadow","lines","passages","shadows"].every(k=>count(row[k]) && row[k]<=172800000)))) fail();
  if (d.speaking !== undefined && !map(d.speaking, v =>
    obj(v) && count(v.tries) && typeof v.complete === "boolean" && n(v.date))) fail();
  if (d.vocabulary !== undefined) {
    const v = d.vocabulary;
    if (!obj(v) || !count(v.day) || !count(v.limit) || ![3, 5, 8].includes(v.limit) ||
      typeof v.start !== "number" || !Number.isInteger(v.start) || v.start < -1 || v.start > 5 ||
      !Array.isArray(v.recent) || v.recent.length > 20 || !v.recent.every(b => typeof b === "boolean") ||
      !map(v.history, r => obj(r) && count(r.first) && count(r.last) && r.first <= r.last &&
        count(r.step) && r.step <= 5 && count(r.due) && (r.step === 5 ? r.due === 0 : r.due > r.last) &&
        count(r.tries) && r.tries > r.step)) fail();
  }
  if (d.phrases !== undefined && (!Array.isArray(d.phrases) ||
      d.phrases.some(p => !item(p) || !p.en.trim() || !str(p.folder) || !p.folder.trim() || p.folder.length>24) ||
      new Set(d.phrases.map(p=>p.en)).size !== d.phrases.length)) fail();
  if (d.weakLines !== undefined && (!Array.isArray(d.weakLines) || d.weakLines.length > 300 ||
      d.weakLines.some(p=>!item(p) || !p.en.trim() || !count(p.misses) || ![0,1].includes(p.streak) || typeof p.critical !== "boolean"))) fail();
  const s = d.settings;
  for(const volume of [s.modelVolume,s.replayVolume])
    if(volume!==undefined && (!count(volume) || volume>200)) fail();
  if ((s.lineRepeats !== undefined && (!count(s.lineRepeats) || !lineCounts.includes(s.lineRepeats))) ||
      (s.courseRepeats !== undefined && (!count(s.courseRepeats) || !courseCounts.includes(s.courseRepeats))) ||
      (s.fadePrompt !== undefined && typeof s.fadePrompt !== "boolean")) fail();
  if (!str(s.accent) || !str(s.engine) || !["en-US","en-GB"].includes(s.accent) || !["builtin","system"].includes(s.engine) ||
      (s.detailedMarks !== undefined && typeof s.detailedMarks !== "boolean") ||
      (s.keepScreenOn !== undefined && typeof s.keepScreenOn !== "boolean") ||
      (s.quickStop !== undefined && typeof s.quickStop !== "boolean") ||
      (s.pronunciation !== undefined && typeof s.pronunciation !== "boolean") ||
      !n(s.rate) || s.rate < 0.4 || s.rate > 2 ||
      !["autoPlay","splitLong","preferOffline","showZh","marks","modelVoice"].every(k=>typeof s[k]==="boolean")) fail();
  for (const list of [d.savedCourses, d.recentCourses]) {
    if (list !== undefined && (!Array.isArray(list) || !list.every(str) || new Set(list).size !== list.length)) fail();
  }
  const ids = new Set<string>();
  for (const t of d.texts) {
    if (!obj(t) || !str(t.id) || !t.id || ids.has(t.id) || !str(t.title) || !str(t.body) ||
        !count(t.pos) || !map(t.best,grade) || !n(t.updated) ||
        [t.focus,t.credit,t.track].some(x=>x!==undefined && !str(x)) ||
        (t.builtin !== undefined && typeof t.builtin !== "boolean") ||
        (t.items !== undefined && (!Array.isArray(t.items) || !t.items.every(item))) ||
        (t.review !== undefined && (!obj(t.review) || !count(t.review.step) || !n(t.review.due))) ||
        (t.round !== undefined && (!Array.isArray(t.round) || !t.round.every(count))) ||
        (t.bank !== undefined && (!obj(t.bank) || !str(t.bank.topic) || !Number.isInteger(t.bank.level) || !count(t.bank.batch)))) throw Error("文本记录无效");
    ids.add(t.id);
  }
  if (!ids.has(d.currentId) || !map(d.days, v=>obj(v) && count(v.attempts) && n(v.accuracySum)) ||
      !map(d.words, v=>obj(v) && str(v.word) && count(v.seen) && count(v.miss) && n(v.last)) ||
      !map(d.bankCursor,count) || !map(d.mistakes, v=>obj(v) && item(v) && str(v.from) && str(v.key) && n(v.added) && n(v.due) && count(v.step) && count(v.misses))) fail();
  const seen = new Set<string>();
  for (const r of d.readings) {
    if (!obj(r) || !str(r.id) || !/^r[a-z0-9]{1,64}$/.test(r.id) || seen.has(r.id) ||
        !str(r.textId) || !str(r.title) || !grade(r.grade) || !n(r.date) || !n(r.accuracy) ||
        typeof r.saved !== "boolean" || (r.wpm !== undefined && !n(r.wpm)) ||
        (r.seconds !== undefined && !n(r.seconds))) throw Error("录音记录无效");
    seen.add(r.id);
  }
}

export function compact(d: Data) {
  return {...d, texts:d.texts.map(t=>t.builtin ? {...t,items:undefined} : t)};
}
export function pack(d: Data, includeAudio: boolean) {
  const data = compact(d);
  if (!includeAudio) data.readings = data.readings.map(r=>({...r,saved:false}));
  validateData(data);
  return JSON.stringify({app:"echo",version:1,exported:Date.now(),data});
}
export function unpack(raw: string): Data {
  const doc: unknown = JSON.parse(raw);
  if (!obj(doc) || doc.app !== "echo" || doc.version !== 1 || !n(doc.exported)) throw Error("请选择 Echo 备份");
  validateData(doc.data);
  return doc.data;
}
