/**
 * Sentence bank: 14,589 example sentences with Chinese translations, by topic and CEFR level.
 * Source: 词光 Word Atlas (designfuchen/word-atlas), CC BY 4.0. Built by scripts/build_bank.py.
 */

export interface SentenceItem {
  en: string;
  zh?: string;
  /** The vocabulary word this example was written for. */
  word?: string;
  /** Word indices that belong to a ready-made chunk (highlighted). */
  chunks?: number[];
  /** For the mistake book: the key of the mistake this sentence came from. */
  ref?: string;
}

export interface BankTopic {
  id: string;
  name: string;
  count: number;
  /** Sentence count per level, same order as BankIndex.levels. */
  levels: number[];
}

export interface BankIndex {
  source: string;
  levels: string[];
  topics: BankTopic[];
}

export type Row = [en: string, zh: string, word: string, level: number];

export const BATCH = 10;
/** -1 means every level. */
export const ALL = -1;

const base = `${import.meta.env.BASE_URL}bank/`;
let indexPromise: Promise<BankIndex> | null = null;
const topics = new Map<string, Promise<Row[]>>();

export function loadBankIndex(): Promise<BankIndex> {
  indexPromise ??= fetch(`${base}index.json`).then((r) => {
    if (!r.ok) throw new Error(`句库加载失败（${r.status}）`);
    return r.json() as Promise<BankIndex>;
  });
  indexPromise.catch(() => (indexPromise = null));
  return indexPromise;
}

export function loadTopic(id: string): Promise<Row[]> {
  let p = topics.get(id);
  if (!p) {
    p = fetch(`${base}${id}.json`).then((r) => {
      if (!r.ok) throw new Error(`句库加载失败（${r.status}）`);
      return r.json() as Promise<Row[]>;
    });
    p.catch(() => topics.delete(id));
    topics.set(id, p);
  }
  return p;
}

export function bankKey(topic: string, level: number): string {
  return `${topic}|${level}`;
}

/**
 * The batch starting at `cursor` within the topic's sentences of `level`.
 * The file is pre-shuffled, so walking the cursor forward never repeats until it wraps.
 */
export async function makeBatch(
  topic: string,
  level: number,
  cursor: number,
): Promise<{ items: SentenceItem[]; next: number; total: number }> {
  const rows = (await loadTopic(topic)).filter((r) => level === ALL || r[3] === level);
  const total = rows.length;
  if (!total) return { items: [], next: 0, total };
  const start = cursor % total;
  const picked: Row[] = [];
  for (let i = 0; i < Math.min(BATCH, total); i++) picked.push(rows[(start + i) % total]);
  return {
    items: picked.map(([en, zh, word]) => ({ en, zh, word })),
    next: start + picked.length,
    total,
  };
}
