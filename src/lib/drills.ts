import type { Data, PracticeText } from "./store";
import type { SentenceItem } from "./bank";

export const lineCounts = [1, 2, 3, 5];
export const courseCounts = [...lineCounts, 0]; // zero means until explicitly stopped
export const DRILL_ID = "echo-sentence-session";
export interface Phrase extends SentenceItem { folder: string }
export interface WeakLine extends SentenceItem { misses: number; streak: number; critical: boolean }
export const folders = ["常用表达", "表达异议", "谈判让步", "要求解释", "推迟决定", "提示风险", "安排任务"];

export function savePhrase(d: Data, item: SentenceItem, folder = folders[0]): Data {
  const rest = (d.phrases ?? []).filter(p => p.en !== item.en);
  const { en, zh, chunks } = item;
  return { ...d, phrases: [{ en, zh, chunks, folder:folder.trim() || folders[0] }, ...rest] };
}

export function updateWeak(list: WeakLine[] = [], item: SentenceItem, passed: boolean, critical: boolean) {
  const {en, zh, chunks} = item;
  const prev = list.find(x => x.en === en);
  if (!prev && passed) return list;
  const rest = list.filter(x => x.en !== en);
  if (passed && prev && prev.streak >= 1) return rest;
  const entry: WeakLine = passed && prev ? {...prev, streak:1} :
    { en, zh, chunks, critical: critical || !!prev?.critical, misses: (prev?.misses ?? 0) + 1, streak:0 };
  return [entry,...rest].slice(0,300);
}

export function weakest(list: WeakLine[] = []) {
  return [...list].sort((a,b) => Number(b.critical)-Number(a.critical) ||
    a.streak-b.streak || b.misses-a.misses).slice(0,10);
}

// Freeze the queue while practising. Passing a sentence must not move the next prompt.
export function startDrill(d: Data, title: string, lines: SentenceItem[], pos = 0): Data {
  if (!lines[pos]) return d;
  const items = lines.map(({en, zh, chunks})=>({en, zh, chunks}));
  const t: PracticeText = { id: DRILL_ID, title, items, body:items.map(i=>i.en).join("\n"),
    pos, best:{}, updated:Date.now() };
  return { ...d, currentId:t.id, texts:[t,...d.texts.filter(x=>x.id!==t.id)] };
}

export function afterAttempt(target:number, attempt:number, passed:boolean, critical:boolean) {
  if (!passed && critical && (attempt >= 3 || (target > 1 && attempt >= target))) return "check";
  if (target === 1) return passed || attempt >= 3 ? "next" : "retry";
  return attempt >= target ? "next" : "retry";
}
