import { ALL, bankKey, makeBatch } from "./bank";
import type { Data, PracticeText } from "./store";

type Update = (fn: (d: Data) => Data) => void;

export function bankTextId(topic: string, level: number): string {
  return `bank-${topic}-${level === ALL ? "all" : level}`;
}

export function bankTitle(topicName: string, level: number, levels: string[]): string {
  return `句库 · ${topicName} · ${level === ALL ? "全部难度" : levels[level]}`;
}

/**
 * Open a topic/level in the sentence bank. Continues the batch in progress unless
 * `advance` is set, in which case the next 10 unseen sentences are loaded.
 */
export async function openBank(
  data: Data,
  update: Update,
  topic: string,
  level: number,
  title: string,
  advance = false,
): Promise<void> {
  const id = bankTextId(topic, level);
  const existing = data.texts.find((t) => t.id === id);
  if (existing && !advance) {
    update((d) => ({ ...d, currentId: id }));
    return;
  }
  const key = bankKey(topic, level);
  const { items, next } = await makeBatch(topic, level, data.bankCursor[key] ?? 0);
  if (!items.length) return;
  const text: PracticeText = {
    id,
    title,
    body: "",
    items,
    bank: { topic, level, batch: (existing?.bank?.batch ?? 0) + 1 },
    pos: 0,
    best: {},
    updated: Date.now(),
  };
  update((d) => ({
    ...d,
    currentId: id,
    bankCursor: { ...d.bankCursor, [key]: next },
    texts: d.texts.some((t) => t.id === id) ? d.texts.map((t) => (t.id === id ? text : t)) : [text, ...d.texts],
  }));
}
