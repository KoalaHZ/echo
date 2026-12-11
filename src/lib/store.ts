/** Everything the app remembers, kept in localStorage on the phone. */
import { useCallback, useEffect, useState } from "react";
import type { Accent, Engine } from "./speech";
import type { SentenceItem } from "./bank";
import { splitSentences } from "./text";
import { SAMPLES } from "../samples";
import { TRACKS } from "../content";
import { parseLines, type Stage, type TrackId } from "../content/types";

export interface Settings {
  accent: Accent;
  rate: number;
  autoPlay: boolean;
  splitLong: boolean;
  preferOffline: boolean;
  showZh: boolean;
  engine: Engine;
  /** Show stress, weak forms, linking and pauses on the sentence. */
  marks: boolean;
  /** Built-in sentences use the pre-recorded natural voices (Kokoro) when available. */
  modelVoice: boolean;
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
  /** Ready-made sentences (packs, sentence bank); when present the body is not split. */
  items?: SentenceItem[];
  /** Set for sentence-bank texts: which topic and level, and which batch number. */
  bank?: { topic: string; level: number; batch: number };
  track?: TrackId;
  stage?: Stage;
  focus?: string;
  credit?: string;
  /** Spaced review after finishing the text: step 1, 2, 3 = review after 1, 3, 7 days; 4 = done. */
  review?: { step: number; due: number };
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

/** A sentence scored below 3, to be practised again after 1, 3 and 7 days. */
export interface Mistake {
  key: string;
  en: string;
  zh?: string;
  chunks?: number[];
  from: string;
  added: number;
  due: number;
  /** 0 = not yet passed; each pass (4 or more) moves it on; after 3 passes it leaves the book. */
  step: number;
  misses: number;
}

/** A whole-text reading kept as audio (weekly check). */
export interface SavedReading {
  id: string;
  date: number;
  textId: string;
  title: string;
  grade: string;
  accuracy: number;
  wpm?: number;
  seconds?: number;
  saved: boolean;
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
  mistakes: Record<string, Mistake>;
  readings: SavedReading[];
  /** Data migrations already applied. */
  migrated?: number;
}

const KEY = "echo-data-v1";
export const WORDS_TEXT_ID = "my-weak-words";
export const MISTAKES_TEXT_ID = "my-mistakes";
export const DAY = 24 * 3600 * 1000;
/** Days until the next review, by step. */
export const REVIEW_DAYS = [1, 3, 7];

export const DEFAULT_SETTINGS: Settings = {
  accent: "en-US",
  rate: 1,
  autoPlay: true,
  splitLong: true,
  preferOffline: true,
  showZh: true,
  engine: "builtin",
  marks: true,
  modelVoice: true,
};

/** Every built-in text: the content tracks first, then the original small samples. */
export function builtins(): PracticeText[] {
  const fromTracks = TRACKS.flatMap((tr) =>
    tr.texts.map((t) => {
      const items: SentenceItem[] = parseLines(t.lines);
      return {
        id: t.id,
        title: t.title,
        body: items.map((i) => i.en).join("\n"),
        items,
        builtin: true,
        track: tr.id,
        stage: t.stage,
        focus: t.focus,
        credit: t.credit,
        pos: 0,
        best: {},
        updated: 0,
      } as PracticeText;
    }),
  );
  const samples = SAMPLES.map((s) => ({ ...s, builtin: true, pos: 0, best: {}, updated: 0 }));
  return [...fromTracks, ...samples];
}

function fresh(): Data {
  const texts = builtins();
  return {
    version: 1,
    settings: DEFAULT_SETTINGS,
    texts,
    currentId: texts[0].id,
    words: {},
    days: {},
    bankCursor: {},
    mistakes: {},
    readings: [],
    migrated: 1,
  };
}

/** Bring stored built-in texts up to date with the shipped content, keeping progress where the text is unchanged. */
export function refreshBuiltins(stored: PracticeText[]): PracticeText[] {
  const shipped = builtins();
  const byId = new Map(shipped.map((b) => [b.id, b]));
  const out: PracticeText[] = [];
  const seen = new Set<string>();
  for (const t of stored) {
    if (!t.builtin) {
      out.push(t);
      continue;
    }
    const b = byId.get(t.id);
    if (!b) continue; // retired built-in text
    seen.add(t.id);
    const same = b.body === t.body;
    out.push({ ...b, pos: same ? t.pos : 0, best: same ? t.best : {}, review: same ? t.review : undefined, updated: t.updated });
  }
  // New texts are placed where they belong in the shipped order, before the user's own texts.
  for (const b of shipped) if (!seen.has(b.id)) out.push(b);
  const order = new Map(shipped.map((b, i) => [b.id, i]));
  return out.sort((a, b) => (order.get(a.id) ?? -1) - (order.get(b.id) ?? -1));
}

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh();
    const d = JSON.parse(raw) as Data;
    d.settings = { ...DEFAULT_SETTINGS, ...d.settings };
    d.bankCursor ??= {};
    d.mistakes ??= {};
    d.readings ??= [];
    if (!d.migrated) {
      // Version with tracks: normal speed by default (was 0.9).
      if (d.settings.rate === 0.9) d.settings.rate = 1;
      d.migrated = 1;
    }
    d.texts = refreshBuiltins(d.texts);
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
      // Built-in content ships with the app: store only progress for it, to keep storage small.
      const slim = {
        ...data,
        texts: data.texts.map((t) => (t.builtin ? { ...t, items: undefined, body: t.body } : t)),
      };
      localStorage.setItem(KEY, JSON.stringify(slim));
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

export function mistakeKey(en: string): string {
  return en.toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
}

export function dueMistakes(d: Data, now = Date.now()): Mistake[] {
  return Object.values(d.mistakes)
    .filter((m) => m.due <= now)
    .sort((a, b) => a.due - b.due);
}

export function dueReviews(d: Data, now = Date.now()): PracticeText[] {
  return d.texts.filter((t) => t.review && t.review.step <= 3 && t.review.due <= now);
}

/** Record a sentence result in the mistake book: add when below 3; move on when a reviewed one passes. */
export function noteMistake(d: Data, item: { en: string; zh?: string; chunks?: number[]; ref?: string }, band: number, from: string, now = Date.now()): Data {
  const key = item.ref ?? mistakeKey(item.en);
  const prev = d.mistakes[key];
  const mistakes = { ...d.mistakes };
  if (band < 3) {
    mistakes[key] = prev
      ? { ...prev, step: 0, due: now + DAY, misses: prev.misses + 1 }
      : { key, en: item.en, zh: item.zh, chunks: item.chunks, from, added: now, due: now + DAY, step: 0, misses: 1 };
  } else if (prev && band >= 4 && prev.due <= now) {
    const step = prev.step + 1;
    if (step >= REVIEW_DAYS.length) delete mistakes[key];
    else mistakes[key] = { ...prev, step, due: now + REVIEW_DAYS[step] * DAY };
  } else return d;
  return { ...d, mistakes };
}

/** After the last sentence of a text is scored: start or advance its 1/3/7-day review. */
export function noteFinished(t: PracticeText, now = Date.now()): PracticeText {
  if (!t.review) return { ...t, review: { step: 1, due: now + REVIEW_DAYS[0] * DAY } };
  if (t.review.step > 3 || t.review.due > now) return t;
  const step = t.review.step + 1;
  return { ...t, review: { step, due: step <= 3 ? now + REVIEW_DAYS[step - 1] * DAY : 0 } };
}
