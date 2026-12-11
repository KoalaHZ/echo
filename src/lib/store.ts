/** Everything the app remembers, kept in localStorage on the phone. */
import { useCallback, useEffect, useState } from "react";
import type { Accent, Engine } from "./speech";
import type { SentenceItem } from "./bank";
import { splitSentences } from "./text";
import { SAMPLES } from "../samples";
import { PACKS, packItems } from "../packs";

export interface Settings {
  accent: Accent;
  rate: number;
  autoPlay: boolean;
  splitLong: boolean;
  preferOffline: boolean;
  showZh: boolean;
  engine: Engine;
}

export interface PracticeText {
  id: string;
  title: string;
  body: string;
  builtin?: boolean;
  /** Current sentence index. */
  pos: number;
  /** Best grade per sentence index, e.g. { 0: "4+" }. Reset when the text is edited. */
  best: Record<number, string>;
  updated: number;
  /** Ready-made sentences (sentence bank); when present the body is not split. */
  items?: SentenceItem[];
  /** Set for sentence-bank texts: which topic and level, and which batch number. */
  bank?: { topic: string; level: number; batch: number };
}

export interface WeakWord {
  word: string;
  miss: number;
  seen: number;
  last: number;
  /** Added by hand from the word sheet. */
  star?: boolean;
}

export interface DayStats {
  attempts: number;
  accuracySum: number;
}

export interface Data {
  version: 1;
  settings: Settings;
  texts: PracticeText[];
  currentId: string;
  words: Record<string, WeakWord>;
  days: Record<string, DayStats>;
  /** Next sentence position per sentence-bank topic|level. */
  bankCursor: Record<string, number>;
}

const KEY = "echo-data-v1";
export const WORDS_TEXT_ID = "my-weak-words";

export const DEFAULT_SETTINGS: Settings = {
  accent: "en-US",
  rate: 0.9,
  autoPlay: true,
  splitLong: true,
  preferOffline: true,
  showZh: true,
  engine: "builtin",
};

/** Every built-in text: scenario packs first, then the original small samples. */
function builtins(): PracticeText[] {
  const fromPacks = PACKS.flatMap((p) =>
    p.texts.map((t) => {
      const items = packItems(t.lines);
      return { id: t.id, title: t.title, body: items.map((i) => i.en).join("\n"), items, builtin: true, pos: 0, best: {}, updated: 0 };
    }),
  );
  const samples = SAMPLES.map((s) => ({ ...s, builtin: true, pos: 0, best: {}, updated: 0 }));
  return [...fromPacks, ...samples];
}

function fresh(): Data {
  const texts = builtins();
  return { version: 1, settings: DEFAULT_SETTINGS, texts, currentId: texts[0].id, words: {}, days: {}, bankCursor: {} };
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = JSON.parse(raw) as Data;
    d.settings = { ...DEFAULT_SETTINGS, ...d.settings };
    d.bankCursor ??= {};
    // New built-in texts shipped in a later version appear without touching the user's own.
    for (const b of builtins()) if (!d.texts.some((t) => t.id === b.id)) d.texts.push(b);
    if (!d.texts.some((t) => t.id === d.currentId)) d.currentId = d.texts[0]?.id ?? "";
    return d;
  } catch {
    return fresh();
  }
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function useData() {
  const [data, setData] = useState<Data>(load);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage full or unavailable: keep working in memory */
    }
  }, [data]);
  const update = useCallback((fn: (d: Data) => Data) => setData((d) => fn(d)), []);
  const reset = useCallback(() => setData(fresh()), []);
  return { data, update, reset };
}

export function newId(): string {
  return `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Grade strings compare by number then sign: "4+" > "4" > "4-". */
export function gradeValue(g: string | undefined): number {
  if (!g) return -1;
  return Number(g[0]) + (g[1] === "+" ? 0.3 : g[1] === "-" ? -0.3 : 0);
}

/** The practice sentences of a text. */
export function sentencesOf(t: PracticeText | undefined, splitLong: boolean): string[] {
  if (!t) return [];
  if (t.items) return t.items.map((i) => i.en);
  return splitSentences(t.body, splitLong ? 14 : 0);
}
