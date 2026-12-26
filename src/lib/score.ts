/**
 * Word-level scoring: align what the recogniser heard with the target sentence,
 * mark each word, and turn the result into a 0-5 grade such as "4+".
 */
import { fixMoneyOrder, tokenize, tokens, words } from "./text";

export type WordStatus = "ok" | "close" | "missed" | "plain";

export interface ScoredWord {
  text: string;
  status: WordStatus;
  /** What the recogniser heard in this word's place, when it differs. */
  heard?: string;
}

export interface Score {
  grade: string;
  band: 0 | 1 | 2 | 3 | 4 | 5;
  verdict: string;
  accuracy: number;
  words: ScoredWord[];
  heard: string;
  /** Words the recogniser heard that are not in the sentence. */
  extra: string[];
  checks: string[];
  passed: boolean;
  needsReview: boolean;
  coverage: number;
}

const HOMOPHONES = [
  "to too two", "there their theyre", "your youre", "its", "hear here", "know no", "write right",
  "by buy bye", "for four", "one won", "weather whether", "whole hole", "meet meat", "see sea",
  "week weak", "wait weight", "peace piece", "which witch", "would wood", "new knew", "our hour",
  "ate eight", "i eye", "sun son", "flower flour", "mail male", "pair pear", "sale sail",
  "tail tale", "plain plane", "road rode", "cell sell", "cent sent scent", "aloud allowed",
  "waste waist", "steal steel", "break brake", "fair fare", "be bee", "blue blew", "dear deer",
  "made maid", "night knight", "not knot", "red read", "threw through", "way weigh", "whose whos",
];
const GROUP = new Map<string, number>();
HOMOPHONES.forEach((g, i) => g.split(" ").forEach((w) => GROUP.set(w, i)));

function same(a: string, b: string): boolean {
  if (a === b) return true;
  const ga = GROUP.get(a);
  return ga !== undefined && ga === GROUP.get(b);
}

function editDistance(a: string, b: string): number {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

/** Spelled almost the same: a sign the word was said but not quite right ("walks" for "walk"). */
function close(a: string, b: string): boolean {
  if (Math.min(a.length, b.length) < 3) return false;
  const d = editDistance(a, b);
  return d / Math.max(a.length, b.length) <= 0.34;
}

type Op = { kind: "match" | "close" | "sub" | "del"; t: number; h?: number } | { kind: "ins"; h: number };

function align(target: string[], heard: string[]): Op[] {
  const n = target.length;
  const m = heard.length;
  const cost = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 0; i <= n; i++) cost[i][0] = i;
  for (let j = 0; j <= m; j++) cost[0][j] = j;
  const sub = (i: number, j: number) => (same(target[i], heard[j]) ? 0 : close(target[i], heard[j]) ? 0.6 : 1);
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      cost[i][j] = Math.min(cost[i - 1][j] + 1, cost[i][j - 1] + 1, cost[i - 1][j - 1] + sub(i - 1, j - 1));
  const ops: Op[] = [];
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && cost[i][j] === cost[i - 1][j - 1] + sub(i - 1, j - 1)) {
      const s = sub(i - 1, j - 1);
      ops.push({ kind: s === 0 ? "match" : s < 1 ? "close" : "sub", t: i - 1, h: j - 1 });
      i--;
      j--;
    } else if (i > 0 && cost[i][j] === cost[i - 1][j] + 1) {
      ops.push({ kind: "del", t: i - 1 });
      i--;
    } else {
      ops.push({ kind: "ins", h: j - 1 });
      j--;
    }
  }
  return ops.reverse();
}

const BANDS: [number, string][] = [
  [0.97, "5"], [0.9, "5-"], [0.85, "4+"], [0.78, "4"], [0.72, "4-"], [0.66, "3+"],
  [0.58, "3"], [0.5, "3-"], [0.4, "2"], [0.25, "1"], [0, "0"],
];
const VERDICT = ["再试一次", "再试一次", "要加油", "还行", "不错", "优秀"];

export function gradeFor(accuracy: number): { grade: string; band: Score["band"]; verdict: string } {
  const grade = BANDS.find(([min]) => accuracy >= min)![1];
  const band = Number(grade[0]) as Score["band"];
  return { grade, band, verdict: VERDICT[band] };
}

const keyTokens = new Set((
  "not never no cannot cant wont dont doesnt didnt couldnt wouldnt shouldnt isnt arent wasnt werent havent hasnt hadnt mustnt " +
  "above below higher lower before after earlier later over under more less fewer grew grow grows grown growth " +
  "declined decline declines reduced reduce raised raise profit loss profits losses surplus deficit positive negative " +
  "approved rejected accept reject monday tuesday wednesday thursday friday saturday sunday " +
  "january february march april may june july august september october november december " +
  "up down rise rises rose rising fell fall falls falling drop drops dropped increase increased decrease decreased " +
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen " +
  "twenty thirty forty fifty sixty seventy eighty ninety hundred thousand million billion trillion point percent dollars dollar minus plus"
).toLowerCase().split(" "));

export function hasSpeech(heard: string) { return tokens(heard).length > 0; }

// Keep equivalences local to scoring. Existing word-book keys must stay stable.
const expansions = new Map(Object.entries({
  cant: "can not", cannot: "can not", dont: "do not", wont: "will not", didnt: "did not",
  doesnt: "does not", couldnt: "could not", wouldnt: "would not", shouldnt: "should not",
  isnt: "is not", arent: "are not", wasnt: "was not", werent: "were not", havent: "have not",
  hasnt: "has not", hadnt: "had not", mustnt: "must not", labour: "labor", cancelled: "canceled",
}));

function comparable(display: string[]) {
  const parts: string[] = [];
  const owner: number[] = [];
  display.forEach((word, i) => {
    if (/^[(“"]?[−-](?=(?:(?:US|S)?\$)?\d)/i.test(word)) {
      parts.push("minus");
      owner.push(i);
    }
    // Expand only explicit apostrophes. "well" and "ill" are separate words.
    const spoken = word.replace(/\b(i|we|he|she|it|you|they|that|there)['’]ll\b/gi, "$1 will")
      .replace(/\bi['’]m\b/gi,"I am").replace(/\b(we|they|you)['’]re\b/gi,"$1 are");
    for (const token of tokenize(spoken)) {
      for (const t of (expansions.get(token) ?? token).split(" ")) {
        if (parts.at(-1) === "per" && t === "cent") parts[parts.length - 1] = "percent";
        else {
          parts.push(t);
          owner.push(i);
        }
      }
    }
  });
  fixMoneyOrder(parts, owner);
  return { parts, owner };
}

export function scoreAttempt(sentence: string, heard: string, focus: number[] = []): Score {
  const display = words(sentence);
  const { parts: target, owner } = comparable(display);
  const heardTokens = comparable(words(heard)).parts;
  const state: WordStatus[] = new Array(target.length).fill("missed");
  const heardAt: (string | undefined)[] = new Array(target.length).fill(undefined);
  const extra: string[] = [];
  let credit = 0;
  for (const op of align(target, heardTokens)) {
    if (op.kind === "ins") extra.push(heardTokens[op.h]);
    else if (op.kind === "match") {
      state[op.t] = "ok";
      credit += 1;
    } else if (op.kind === "close") {
      state[op.t] = "close";
      heardAt[op.t] = heardTokens[op.h!];
      credit += 0.5;
    } else if (op.kind === "sub") heardAt[op.t] = heardTokens[op.h!];
  }
  const rank: Record<WordStatus, number> = { plain: 0, ok: 1, close: 2, missed: 3 };
  const scored: ScoredWord[] = display.map((text) => ({ text, status: "plain" }));
  target.forEach((_, k) => {
    const w = scored[owner[k]];
    if (rank[state[k]] > rank[w.status]) w.status = state[k];
    if (heardAt[k] && state[k] !== "ok") w.heard = w.heard ? `${w.heard} ${heardAt[k]}` : heardAt[k];
  });
  // Keep a partial contraction visible for comparison, not a full match.
  if (target[1] === "will" && owner[0] === owner[1] && state[0] === "missed" &&
      state[1] === "ok" && !scored[0].heard) scored[0].heard = "will";
  const accuracy = target.length ? Math.max(0, credit / (target.length + 0.25 * extra.length)) : 0;
  const checks = new Set<string>();
  target.forEach((token,i)=>{
    if (state[i] !== "ok" && (keyTokens.has(token) || keyTokens.has(heardAt[i] ?? "") || focus.includes(owner[i])))
      checks.add(heardAt[i] ? display[owner[i]] + "（识别为 " + heardAt[i] + "）" : display[owner[i]]);
  });
  for (const t of extra) if (keyTokens.has(t)) checks.add("+" + t);
  // Keep the transcript similarity visible independently of the pass gate.
  const capped = checks.size > 0 && accuracy >= 0.72;
  const grade = gradeFor(capped ? 0.66 : accuracy);
  const coverage = target.length ? state.filter(x=>x==="ok" || x==="close").length / target.length : 0;
  return { ...grade, verdict: checks.size ? "请核对" : grade.verdict, accuracy, words: scored, heard, extra,
    passed: !checks.size && accuracy >= 0.78, needsReview: checks.size > 0 || accuracy < 0.58,
    checks:[...checks], coverage };
}

export function estimatedWpm(heard:string, seconds?:number) {
  const count = words(heard).filter(w=>tokenize(w).length>0).length;
  return count && seconds && seconds>3 ? Math.round(60*count/seconds) : undefined;
}

/** Comparison tokens of a display word, for the weak-words list. */
export function wordKey(text: string): string {
  return tokenize(text).join(" ");
}
