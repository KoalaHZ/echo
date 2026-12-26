/**
 * Rule-based reading marks, the way pronunciation teachers mark a script:
 *  - weak: function words said lightly and quickly (a, the, to, can, was, …)
 *  - focus: the last content word of each thought group carries the main stress
 *  - link: a word ending in a consonant sound runs into a next word starting with a vowel
 *  - pause: a short pause after the word (punctuation, or before a linking word in a long group)
 * These are guides for shadowing, not a phonetic analysis.
 */

const WEAK = new Set(
  (
    "a an the and but or nor of to for from at in on by with as than that " +
    "can could would should will shall must may might " +
    "have has had do does did am is are was were be been being " +
    "i you he she it we they me him her us them my your his its our their " +
    "some any there just so"
  ).split(" "),
);

/** Words that start a new thought group, so a pause before them sounds natural. */
const GROUP_START = new Set("and but because so which who when if while although though or that where".split(" "));

/** Vowel-letter words that actually start with a consonant sound, and silent-h words. */
const CONSONANT_START = /^(uni|use|usu|uti|eu|one|once|euro)/;
const SILENT_H = /^(hour|honest|honou?r|heir)/;

export interface Mark {
  weak: boolean;
  focus: boolean;
  /** Link this word to the next one. */
  link: boolean;
  /** Pause after this word. */
  pause: boolean;
}

function bare(word: string): string {
  return word.toLowerCase().replace(/[’]/g, "'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, "");
}

const VOWEL_E = new Set("the he she we me be ye".split(" "));

function endsWithConsonantSound(w: string): boolean {
  if (!w || /\d$/.test(w) || VOWEL_E.has(w)) return false;
  if (/(ay|ey|oy|ow|ew|aw|igh)$/.test(w)) return false;
  if (/[^aeiou]e$/.test(w) && w.length > 2) return true; // "time", "like": silent e after a consonant
  return /[bcdfgjklmnpqrstvxz]$/.test(w);
}

function startsWithVowelSound(w: string): boolean {
  if (!w) return false;
  if (SILENT_H.test(w)) return true;
  if (CONSONANT_START.test(w)) return false;
  return /^[aeiou]/.test(w);
}

export function annotate(display: string[]): Mark[] {
  const n = display.length;
  const marks: Mark[] = display.map(() => ({ weak: false, focus: false, link: false, pause: false }));
  const words = display.map(bare);
  // Function words are weak, except at the very end of a group ("Who are you looking for?").
  words.forEach((w, i) => {
    marks[i].weak = WEAK.has(w) && !/[,.!?;:]$/.test(display[i]);
  });
  // Pauses: punctuation, or before a group-starting word after 5+ words without a pause.
  let since = 0;
  for (let i = 0; i < n; i++) {
    since++;
    if (/[,;:—–]$/.test(display[i]) || (/[.!?]["”']?$/.test(display[i]) && i < n - 1)) {
      marks[i].pause = true;
      since = 0;
    } else if (i + 2 < n && ((GROUP_START.has(words[i + 1]) && since >= 5) ||
      (since >= 4 && /^(before|after|unless|until|provided|once)$/.test(words[i+1]) && i+3 < n) ||
      (since >= 5 && /^(must|should|would|will|cannot)$/.test(words[i+1])))) {
      marks[i].pause = true;
      since = 0;
    }
  }
  // Focus: the last strong word of each thought group.
  let start = 0;
  for (let i = 0; i < n; i++) {
    if (marks[i].pause || i === n - 1) {
      // Prefer a content word to a final, punctuated function word ("send it.").
      for (let j = i; j >= start; j--) {
        if (j === i && WEAK.has(words[j]) && words.slice(start,i).some(w=>w && !WEAK.has(w))) continue;
        if (!marks[j].weak && words[j]) {
          marks[j].focus = true;
          break;
        }
      }
      start = i + 1;
    }
  }
  // Linking: consonant sound + vowel sound with no punctuation or pause between.
  for (let i = 0; i + 1 < n; i++) {
    if (marks[i].pause || /[^a-z0-9']$/i.test(display[i])) continue;
    if (endsWithConsonantSound(words[i]) && startsWithVowelSound(words[i + 1])) marks[i].link = true;
  }
  return marks;
}

export function guideMode(settings:{marks:boolean; detailedMarks?:boolean}) {
  return !settings.marks ? "plain" : settings.detailedMarks ? "detail" : "rhythm";
}

export type Cue = Mark & { tone?: "↗" | "↘" };
// A single teaching reading of selected lines. Other choices are possible in context.
// Keep overrides keyed by the words, never by a mutable lesson position.
const emphasis = new Map<string,string[]>([
  ["could you waive the prepayment fee", ["waive","prepayment"]],
  ["we'll need the prepayment fee waived before we sign", ["waived","sign"]],
  ["the person preparing a payment must not approve the same transaction", ["payment","not","transaction"]],
  ["it comes to about ten thousand dollars", ["ten","thousand"]],
  ["up five percent from last year", ["up","percent"]],
  ["down slightly this quarter", ["down","slightly"]],
  ["over budget by two thousand", ["over","thousand"]],
  ["under budget this month", ["under","month"]],
  ["roughly half of the total", ["half","total"]],
  ["the figures don't add up", ["figures","up"]],
  ["let me double-check the numbers", ["double-check","numbers"]],
  ["is that before or after tax", ["before","after"]],
  ["round it to the nearest dollar", ["round","dollar"]],
]);

/** Sentence boundaries are shared by passage and individual practice. */
export function sentenceCues(sentence:string): Cue[] {
  const tokens = sentence.trim().split(/\s+/).filter(Boolean);
  const cues: Cue[] = annotate(tokens);
  const keys = tokens.map(bare);
  const teaching = emphasis.get(keys.join(" "));
  let sentenceStart = 0;
  cues.forEach((cue,i) => {
    if (teaching) cue.focus = teaching.includes(keys[i]);
    else if (keys[i] === "not" || /n't$/.test(keys[i])) cue.focus = true;
    if (cue.focus) cue.weak = false;
    if (cue.pause || i === tokens.length-1) {
      const question = /\?["”’')]*$/.test(tokens[i]);
      const yesNo = /^(am|is|are|was|were|do|does|did|can|could|will|would|should|shall|may|might|have|has|had)$/.test(keys[sentenceStart]);
      if (question) cue.tone = yesNo && !keys.slice(sentenceStart,i).includes("or") ? "↗" : "↘";
      else if (/[.!]["”’')]*$/.test(tokens[i])) cue.tone = "↘";
      if (cue.tone) sentenceStart = i+1;
    }
  });
  return cues;
}
