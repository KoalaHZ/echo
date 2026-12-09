/** Everything the app remembers, kept in localStorage on the phone. */
import { useCallback, useEffect, useState } from "react";
import type { Accent } from "./speech";
import { SAMPLES } from "../samples";

export interface Settings {
  accent: Accent;
  rate: number;
  autoPlay: boolean;
  splitLong: boolean;
  preferOffline: boolean;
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
}

export interface WeakWord {
  word: string;
  miss: number;
  seen: number;
  last: number;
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
}

const KEY = "echo-data-v1";
export const WORDS_TEXT_ID = "my-weak-words";

export const DEFAULT_SETTINGS: Settings = {
  accent: "en-US",
  rate: 0.9,
  autoPlay: true,
  splitLong: true,
  preferOffline: true,
};

function fresh(): Data {
  const texts = SAMPLES.map((s) => ({ ...s, builtin: true, pos: 0, best: {}, updated: 0 }));
  return { version: 1, settings: DEFAULT_SETTINGS, texts, currentId: texts[0].id, words: {}, days: {} };
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = JSON.parse(raw) as Data;
    d.settings = { ...DEFAULT_SETTINGS, ...d.settings };
    // New built-in texts shipped in a later version appear without touching the user's own.
    for (const s of SAMPLES)
      if (!d.texts.some((t) => t.id === s.id)) d.texts.push({ ...s, builtin: true, pos: 0, best: {}, updated: 0 });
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
