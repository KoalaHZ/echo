/**
 * Word lookup for the tap-a-word sheet: phonetic spelling and Chinese meaning.
 * Offline first, from public/dict.json (built from ECDICT, MIT, by scripts/build_dict.py);
 * words not in it are looked up online (dictionaryapi.dev, English definitions only).
 */

type Entry = [ipa: string, zh: string, base?: string];
interface DictFile {
  source: string;
  words: Record<string, Entry>;
  lemma: Record<string, string>;
}

export interface Lookup {
  /** The word as looked up (lower case, no punctuation). */
  word: string;
  /** Dictionary form when different ("periods" → "period"). */
  base?: string;
  ipa?: string;
  /** Meaning lines, e.g. "n. 时期, 周期". */
  meanings: string[];
  source: "offline" | "online" | "none";
}

let dictPromise: Promise<DictFile> | null = null;

function loadDict(): Promise<DictFile> {
  dictPromise ??= fetch(`${import.meta.env?.BASE_URL ?? "./"}dict.json`).then((r) => {
    if (!r.ok) throw new Error(`dict ${r.status}`);
    return r.json() as Promise<DictFile>;
  });
  dictPromise.catch(() => (dictPromise = null));
  return dictPromise;
}

/** Start loading in the background (the file is a few MB). */
export function preloadDict(): void {
  loadDict().catch(() => null);
}

/** "Residents," → "residents"; "baby's" → "baby"; "don't" stays "don't". */
export function cleanWord(text: string): string {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/^[^a-z']+|[^a-z']+$/g, "")
    .replace(/'s$|s'$/, (m) => (m === "s'" ? "s" : ""));
}

/** Guess the dictionary form with simple English rules when the lemma table has no entry. */
function candidates(w: string): string[] {
  const out = [w];
  const add = (x: string) => x.length > 1 && !out.includes(x) && out.push(x);
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) add(w.slice(0, -2));
  if (w.endsWith("s")) add(w.slice(0, -1));
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ed")) {
    add(w.slice(0, -2));
    add(w.slice(0, -1));
    if (/(.)\1ed$/.test(w)) add(w.slice(0, -3));
  }
  if (w.endsWith("ing")) {
    add(w.slice(0, -3));
    add(w.slice(0, -3) + "e");
    if (/(.)\1ing$/.test(w)) add(w.slice(0, -4));
  }
  if (w.endsWith("er")) add(w.slice(0, -2));
  if (w.endsWith("est")) add(w.slice(0, -3));
  if (w.endsWith("ly")) add(w.slice(0, -2));
  return out;
}

function fromEntry(word: string, d: DictFile, key: string): Lookup | null {
  const e = d.words[key];
  if (!e) return null;
  const baseKey = e[2] ?? (key !== word ? key : undefined);
  const base = baseKey ? d.words[baseKey] : undefined;
  const meanings = e[1].split("\n").filter(Boolean);
  // An inflected form's own line ("n. 周期（period的复数）") is short; add the base word's meanings.
  if (base && baseKey !== key) for (const m of base[1].split("\n")) if (m && !meanings.includes(m)) meanings.push(m);
  return {
    word,
    base: baseKey && baseKey !== word ? baseKey : undefined,
    ipa: e[0] || base?.[0] || undefined,
    meanings: meanings.slice(0, 5),
    source: "offline",
  };
}

async function online(word: string): Promise<Lookup | null> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 5000);
  try {
    const r = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`, { signal: ctl.signal });
    if (!r.ok) return null;
    const data = (await r.json()) as {
      phonetic?: string;
      phonetics?: { text?: string }[];
      meanings?: { partOfSpeech: string; definitions: { definition: string }[] }[];
    }[];
    const first = data[0];
    if (!first) return null;
    const ipa = (first.phonetic || first.phonetics?.find((p) => p.text)?.text || "").replace(/^\/|\/$/g, "");
    const meanings = (first.meanings ?? [])
      .slice(0, 3)
      .map((m) => `${m.partOfSpeech}. ${m.definitions[0]?.definition ?? ""}`);
    return { word, ipa: ipa || undefined, meanings, source: "online" };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function lookup(text: string): Promise<Lookup> {
  const word = cleanWord(text);
  if (!word) return { word: text, meanings: [], source: "none" };
  try {
    const d = await loadDict();
    const direct = fromEntry(word, d, word);
    if (direct) return direct;
    const viaLemma = d.lemma[word];
    if (viaLemma) {
      const hit = fromEntry(word, d, viaLemma);
      if (hit) return { ...hit, base: viaLemma };
    }
    for (const c of candidates(word).slice(1)) {
      const hit = fromEntry(word, d, c);
      if (hit) return { ...hit, base: c };
    }
  } catch {
    /* fall through to online */
  }
  return (await online(word)) ?? { word, meanings: [], source: "none" };
}
