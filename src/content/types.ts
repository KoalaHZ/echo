/**
 * Built-in practice content: tracks (work, life, fluency, sounds, poems, kids), each split into
 * three stages (1 short chunks → 2 full sentences → 3 short paragraphs).
 *
 * A text's `lines` hold one sentence per line as "English | 中文". In the English, {braces}
 * mark a chunk: a ready-made phrase worth learning whole ("{Could you send me} the file?").
 * Braces are removed for display, scoring and speech, and the chunk is highlighted.
 */

export type TrackId = "work" | "life" | "fluency" | "sounds" | "poems" | "kids";
export type Stage = 1 | 2 | 3;

export interface ContentText {
  id: string;
  title: string;
  stage: Stage;
  /** One-line tip shown above the text: what to focus on. */
  focus?: string;
  lines: string;
  /** Where a poem or quotation comes from (author, year); shown under the text. */
  credit?: string;
}

export interface Track {
  id: TrackId;
  name: string;
  desc: string;
  texts: ContentText[];
  /** Group the track's texts by stage (default true). */
  staged?: boolean;
  /** Track-specific names for the three stages. */
  stageNames?: Partial<Record<Stage, string>>;
}

export interface ParsedLine {
  /** English without chunk braces. */
  en: string;
  zh?: string;
  /** Indices (into the space-separated words of `en`) that belong to a chunk. */
  chunks?: number[];
}

export const STAGE_NAMES: Record<Stage, string> = {
  1: "第一阶段 · 短语块",
  2: "第二阶段 · 完整句",
  3: "第三阶段 · 小段落",
};

export function parseLine(line: string): ParsedLine {
  const [rawEn, zh] = line.split(" | ");
  const chunks: number[] = [];
  const out: string[] = [];
  let inChunk = false;
  for (const token of rawEn.trim().split(/\s+/)) {
    let t = token;
    const opens = t.includes("{");
    if (opens) inChunk = true;
    const closes = t.includes("}");
    t = t.replace(/[{}]/g, "");
    if (!t) continue;
    if (inChunk) chunks.push(out.length);
    out.push(t);
    if (closes) inChunk = false;
  }
  return { en: out.join(" "), zh: zh?.trim() || undefined, chunks: chunks.length ? chunks : undefined };
}

export function parseLines(lines: string): ParsedLine[] {
  return lines
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map(parseLine);
}
