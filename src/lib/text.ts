/** Text helpers: split practice text into sentences, and turn speech into comparable tokens. */

const ABBREV = new Set([
  "mr", "mrs", "ms", "dr", "prof", "sr", "jr", "st", "vs", "etc", "e.g", "i.e", "u.s", "u.k", "a.m", "p.m", "no",
]);

/** Split a block of text into practice sentences. Long sentences are cut at commas or semicolons when `maxWords` is set. */
export function splitSentences(text: string, maxWords = 0): string[] {
  const out: string[] = [];
  for (const para of text.replace(/\r/g, "").split(/\n+/)) {
    const p = para.trim();
    if (!p) continue;
    let start = 0;
    const re = /[.!?…]+["'”’)\]]*(?=\s+|$)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(p))) {
      const end = m.index + m[0].length;
      const piece = p.slice(start, end);
      const before = p.slice(start, m.index).split(/\s+/).pop()?.toLowerCase() ?? "";
      if (m[0] === "." && ABBREV.has(before.replace(/\.$/, ""))) continue;
      // "Morning!" or "Yes." on its own is too short to practise: keep it with the next sentence.
      if (words(piece).length < 3 && p.slice(end).trim()) continue;
      push(piece);
      start = end;
    }
    push(p.slice(start));
  }
  return out;

  function push(s: string) {
    const t = s.trim();
    if (!t || !/[a-z0-9]/i.test(t)) return;
    if (maxWords > 0 && words(t).length > maxWords) out.push(...chunk(t, maxWords));
    else out.push(t);
  }
}

/** Cut a long sentence at clause punctuation into pieces of at most about `max` words. */
function chunk(s: string, max: number): string[] {
  const parts = s.split(/(?<=[,;:—–])\s+/);
  const out: string[] = [];
  let cur = "";
  for (const part of parts) {
    const next = cur ? `${cur} ${part}` : part;
    if (cur && words(next).length > max) {
      out.push(cur);
      cur = part;
    } else cur = next;
  }
  if (cur) out.push(cur);
  return out;
}

/** Visible words of a sentence, keeping their punctuation, for display. */
export function words(s: string): string[] {
  return s.trim().split(/\s+/).filter(Boolean);
}

const ONES = [
  "zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen",
];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

function numberWords(n: number): string[] {
  if (n < 20) return [ONES[n]];
  if (n < 100) return n % 10 ? [TENS[Math.floor(n / 10)], ONES[n % 10]] : [TENS[n / 10]];
  if (n < 1000) {
    const rest = n % 100;
    return [ONES[Math.floor(n / 100)], "hundred", ...(rest ? numberWords(rest) : [])];
  }
  for (const [scale,label] of [[1e9,"billion"],[1e6,"million"],[1000,"thousand"]] as const) {
    if (n >= scale && Number.isSafeInteger(n)) {
      return [...numberWords(Math.floor(n/scale)), label, ...(n%scale ? numberWords(n%scale) : [])];
    }
  }
  return [String(n)];
}

const SAME: Record<string, string> = {
  okay: "ok",
  mister: "mr",
  missus: "mrs",
  doctor: "dr",
  percent: "percent",
  "%": "percent",
  "&": "and",
  alright: "allright",
  grey: "gray",
  colour: "color",
  favourite: "favorite",
  centre: "center",
  theatre: "theater",
  organise: "organize",
  realise: "realize",
};

/** Normalise one display word into zero or more comparison tokens. */
export function tokenize(word: string): string[] {
  let w = word.toLowerCase().replace(/[’‘`]/g, "'");
  w = w.replace(/%/g, " percent ").replace(/&/g, " and ");
  // "$5" is said "five dollars"; "$1.2m" / "$1.2 million" is said "one point two million dollars".
  w = w.replace(/(?:\b(?:s|us))?\$(\d[\d,]*(?:\.\d+)?)(k|m|bn)?\b/g, (_, n: string, scale?: string) => {
    const s = scale === "k" ? " thousand" : scale === "m" ? " million" : scale === "bn" ? " billion" : "";
    return ` ${n}${s} dollars `;
  });
  const out: string[] = [];
  for (const piece of w.split(/[\s\-–—/]+/)) {
    const num = piece.replace(/[^0-9.:,]/g, "");
    const time = /^(\d{1,2}):(\d{2})$/.exec(num);
    if (time && /^[\d:]+[^a-z0-9]*$/.test(piece)) {
      out.push(...numberWords(Number(time[1])));
      if (time[2] !== "00") out.push(...(time[2][0] === "0" ? ["oh", ONES[Number(time[2][1])]] : numberWords(Number(time[2]))));
      continue;
    }
    const dec = /^(\d{1,3})\.(\d+)$/.exec(num.replace(/,/g, "").replace(/\.$/, ""));
    if (dec && /^[\d.,]+[^a-z0-9]*$/.test(piece)) {
      out.push(...numberWords(Number(dec[1])), "point", ...dec[2].split("").map((d) => ONES[Number(d)]));
      continue;
    }
    const clean = piece.replace(/[^a-z0-9']/g, "").replace(/'/g, "");
    if (!clean) continue;
    if (/^\d+$/.test(clean) && clean.length <= 12 && (clean.length===1 || clean[0]!=="0")) {
      out.push(...numberWords(Number(clean)));
      continue;
    }
    out.push(Object.hasOwn(SAME, clean) ? SAME[clean] : clean);
  }
  return out;
}

/** "$1.2 million" tokenizes word by word as "… dollars million": put the scale word first, as it is said. */
export function fixMoneyOrder(t: string[], owner?: number[]): string[] {
  for (let i = 0; i + 1 < t.length; i++)
    if (t[i] === "dollars" && /^(thousand|million|billion)$/.test(t[i + 1])) {
      [t[i], t[i + 1]] = [t[i + 1], t[i]];
      if (owner) [owner[i],owner[i+1]] = [owner[i+1],owner[i]];
    }
  return t;
}

/** Comparison tokens for a whole sentence. */
export function tokens(s: string): string[] {
  return fixMoneyOrder(words(s).flatMap(tokenize));
}

/** Text as it should be read aloud: "$1.2 million" is said "1.2 million dollars". */
export function speakable(text: string): string {
  // Some ASR transcripts attach prices to the preceding verb, e.g. "was$5".
  const spaced = text.replace(/[a-z](?=\$\d)/gi, (letter, offset) =>
    /\b(?:us|s)$/i.test(text.slice(0, offset + 1)) ? letter : letter + " "
  );
  return spaced.replace(/(?:\b(?:S|US))?\$(\d[\d,]*(?:\.\d+)?)(\s*(?:k|m|bn|thousand|million|billion)\b)?/gi, (_, n: string, scale = "") => {
    const s = scale.trim().toLowerCase();
    const word = s === "k" ? "thousand" : s === "m" ? "million" : s === "bn" ? "billion" : s;
    return `${n}${word ? " " + word : ""} dollars`;
  });
}
