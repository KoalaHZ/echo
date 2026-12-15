import type { Row } from "./bank";
import { core } from "../content/vocabulary";

type Example = { en: string; zh: string };
export type Card = {
  word: string; examples: [Example, Example]; lesson?: string; phrase?: string;
  meaning?: string; topic?: string; level?: number;
};
export type History = { first: number; last: number; step: number; due: number; tries: number };
export type Plan = {
  start: number; history: Record<string, History>; recent: boolean[];
  day: number; limit: number;
};
export const dailyBudget = 20;
export const intervals = [1, 3, 7, 14, 30];
export const levels = ["A1", "A2", "B1", "B2", "C1", "C2"];

// Calendar days, including across local midnight and daylight-saving changes.
export function localDay(now = new Date()) {
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000;
}
export function emptyPlan(): Plan {
  return { start: -1, history: {}, recent: [], day: 0, limit: 3 };
}

export function pace(plan: Plan, day: number) {
  if (plan.day === day) return plan.limit;
  const recent = plan.recent;
  const n = recent.length;
  const rate = recent.filter(Boolean).length / (n || 1);
  if (n >= 20 && rate >= 0.85) return 8;
  if (n >= 5 && rate >= 0.8) return 5;
  return 3;
}

export function status(plan: Plan, day: number) {
  const records = Object.values(plan.history);
  const due = records.filter(r => r.step < intervals.length && r.due <= day).length;
  const reviewed = records.filter(r => r.first < day && r.last === day).length;
  const limit = Math.min(pace(plan, day), Math.max(0, dailyBudget - reviewed - due));
  return {
    reviewed, added: records.filter(r => r.first === day).length,
    retained: records.filter(r => r.step === intervals.length).length,
    total: records.length, due, limit,
  };
}

// IDs are target words, independent of example order and of the chosen starting level.
export function nextCard(cards: Card[], p: Plan, day: number): Card | undefined {
  const stats = status(p, day);
  if (stats.reviewed >= dailyBudget) return;
  const due = cards.filter(c => {
    const r = p.history[c.word];
    return r && r.step < intervals.length && r.due <= day;
  }).sort((a,b) => p.history[a.word].due - p.history[b.word].due);
  if (due.length) return due[0];
  if (stats.added >= stats.limit) return;
  if (p.start === -1) {
    const first = cards.find(c => c.lesson && !p.history[c.word]);
    if (first) return first;
  }
  const level = p.start === -1 ? 2 : p.start;
  return cards.find(c => c.level !== undefined && c.level >= level && !p.history[c.word]);
}

export function rateCard(p: Plan, word: string, recalled: boolean, day: number): Plan {
  const prev = p.history[word];
  if (prev && (prev.due > day || prev.step >= intervals.length)) return p;
  const limit = pace(p, day);
  const stats = status(p, day);
  if (stats.reviewed >= dailyBudget || (!prev && (stats.due > 0 || stats.added >= stats.limit))) return p;
  // First exposure never counts as a successful delayed recall.
  const step = prev && recalled ? prev.step + 1 : 0;
  const history = { ...p.history, [word]: {
    first: prev?.first ?? day, last: day, tries: (prev?.tries ?? 0) + 1,
    step, due: step === intervals.length ? 0 : day + intervals[step],
  }};
  return { ...p, history, day, limit, recent: prev ? [...p.recent, recalled].slice(-20) : p.recent };
}

// Only simple headwords and unambiguous, whole-word occurrences are eligible for cloze.
export function blank(en: string, word: string): string {
  if (!/^[a-z]+(?:-[a-z]+)*$/.test(word)) return en;
  return en.replace(new RegExp("\\b" + word + "\\b", "gi"), "_____");
}

export function buildDeck(topics: { id: string; name: string; rows: Row[] }[]): Card[] {
  const seen = new Set(core.map(c => c.word));
  const priorities = ["work", "economy", "daily", "thinking", "travel"];
  const priority = (id: string) => priorities.includes(id) ? priorities.indexOf(id) : priorities.length;
  const expanded: Card[] = [];
  for (const topic of [...topics].sort((a,b) => priority(a.id) - priority(b.id))) {
    const pairs = new Map<string, Example>();
    for (const [en, zh, raw, level] of topic.rows) {
      const word = raw.trim().toLowerCase();
      if (seen.has(word) || word.length < 3 || Object.hasOwn(Object.prototype, word) ||
        !zh.trim() || !levels[level] || !/^[a-z]+(?:-[a-z]+)*$/.test(word)) continue;
      // Avoid compiling thousands of distinct regular expressions on the phone.
      if (word.includes("-") ? blank(en, word) === en : !en.toLowerCase().split(/\W+/).includes(word)) continue;
      const other = pairs.get(word);
      if (!other) { pairs.set(word, { en, zh }); continue; }
      if (other.en === en || other.zh === zh) continue;
      seen.add(word);
      const second = { en, zh };
      expanded.push({ word, topic: topic.name, level,
        examples: other.en.length < en.length ? [other, second] : [second, other] });
    }
  }
  // Stable sort preserves priority within each level.
  expanded.sort((a,b) => a.level! - b.level!);
  return [...core, ...expanded];
}
