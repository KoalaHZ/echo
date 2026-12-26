/**
 * Pre-recorded model sentences (Kokoro voices, rendered at build time) for the built-in texts.
 * They sound more natural than the on-phone voice; speed changes keep the pitch.
 */
import { voiceKey } from "./voicekey";

type Index = { us: string[]; gb: string[] };
let index: { us: Set<string>; gb: Set<string> } | null = null;
let loading: Promise<void> | null = null;
let current: HTMLAudioElement | null = null;
let finish: (() => void) | null = null;
const preloaded = new Map<string, HTMLAudioElement>();

const BASE = (import.meta.env?.BASE_URL as string | undefined) ?? "./";
const dir = (lang: string) => (lang === "en-GB" ? "gb" : "us");

export function loadModelVoices(): Promise<void> {
  if (loading) return loading;
  loading = fetch(`${BASE}voice/index.json`)
    .then((r) => (r.ok ? (r.json() as Promise<Index>) : { us: [], gb: [] }))
    .then((i) => {
      index = { us: new Set(i.us ?? []), gb: new Set(i.gb ?? []) };
    })
    .catch(() => {
      index = { us: new Set(), gb: new Set() };
    });
  return loading;
}

function url(text: string, lang: string): string | null {
  if (!index) return null;
  const k = voiceKey(text);
  return index[dir(lang)].has(k) ? `${BASE}voice/${dir(lang)}/${k}.ogg` : null;
}

export function hasModelVoice(text: string, lang: string): boolean {
  return !!url(text, lang);
}

export function preloadModelVoice(text: string, lang: string): void {
  const u = url(text, lang);
  if (!u || preloaded.has(u)) return;
  const a = new Audio(u);
  a.preload = "auto";
  preloaded.set(u, a);
  if (preloaded.size > 8) preloaded.delete(preloaded.keys().next().value!);
}

/** Play the recorded sentence. Resolves when it ends or is stopped; false when there is none. */
export async function playModelVoice(text: string, lang: string, rate: number, volume=100): Promise<boolean> {
  const ticket = playbackId;
  await loadModelVoices();
  if(ticket!==playbackId) return true;
  const u = url(text, lang);
  if (!u) return false;
  stopModelVoice();
  const a = preloaded.get(u) ?? new Audio(u);
  preloaded.delete(u);
  a.currentTime = 0;
  a.playbackRate = Math.max(0.5, Math.min(2, rate));
  (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
  current = a;
  let source:MediaElementAudioSourceNode|undefined;
  let limiter:WaveShaperNode|undefined;
  try {
    a.volume = Math.min(1,volume/100);
    if (volume>100) {
      // Same-origin bundled recordings only. Never touch the Android media stream.
      context ??= new AudioContext();
      if (context.state !== "running") {
        await Promise.race([context.resume(),new Promise<void>(resolve=>setTimeout(resolve,400))]);
        if (current!==a) return true;
        if (String(context.state)!=="running") return false;
      }
      const curve = new Float32Array(4097);
      for(let i=0;i<curve.length;i++){
        const x=(i/2048-1)*volume/100, m=Math.abs(x);
        curve[i]=m<=.75 ? x : Math.sign(x)*(1-.0625/(m-.5));
      }
      limiter=context.createWaveShaper();
      limiter.curve=curve;
      source=context.createMediaElementSource(a);
      source.connect(limiter).connect(context.destination);
    }
    await new Promise<void>((resolve, reject) => {
      finish = resolve;
      a.onended = () => resolve();
      a.onerror = () => reject(new Error("audio"));
      a.play().catch(reject);
    });
    return true;
  } catch {
    return current === a ? false : true; // stopped by us counts as played
  } finally {
    source?.disconnect();
    limiter?.disconnect();
    a.onended=a.onerror=null;
    if (current === a) { current = null; finish = null; }
  }
}

let context:AudioContext|undefined;
let playbackId=0;
export function stopModelVoice(): void {
  playbackId++;
  if (current) {
    current.pause();
    current = null;
  }
  finish?.();
  finish = null;
}
