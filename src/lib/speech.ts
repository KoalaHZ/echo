/**
 * Speech in and out. On Android: the phone's own text-to-speech and speech recogniser
 * (our EchoSpeech plugin, offline first). In a desktop browser: Web Speech where it
 * exists, otherwise typed input so the app can still be tried out.
 */
import { Capacitor, registerPlugin, type PluginListenerHandle } from "@capacitor/core";
import { readingSpan, type ReadingSpan } from "./readingTime";
import { speakable } from "./text";
import { hasModelVoice, loadModelVoices, playModelVoice, preloadModelVoice, stopModelVoice } from "./modelVoice";

/** Use the pre-recorded natural voices for built-in sentences when they exist. */
let modelVolume = 100, replayVolume = 100;
export function setPlaybackLevels(model = 100, replay = 100) {
  modelVolume = model;
  replayVolume = replay;
}
let modelVoices = true;
export function setModelVoices(on: boolean) {
  modelVoices = on;
  if (on) loadModelVoices();
}

export type Accent = "en-US" | "en-GB";
/** "builtin" = engines bundled in the APK (offline, any phone); "system" = the phone's own. */
export type Engine = "builtin" | "system";
let engine: Engine = "builtin";
export function setEngine(e: Engine) {
  engine = e;
}
export type ListenMode = "native" | "web" | "typed";

export interface Diagnosis {
  android?: string;
  device?: string;
  googleApp?: boolean;
  googleTts?: boolean;
  defaultRecognizer?: string;
  recognizers?: string[];
  onDevice?: boolean;
  dialog?: boolean;
  builtin?: boolean;
  remembered?: string;
  ttsReady?: boolean;
  ttsEngine?: string;
  ttsEngines?: string[];
  ttsUS?: number;
  ttsUK?: number;
}

interface EchoSpeechPlugin {
  available(): Promise<{ available: boolean }>;
  listen(o: { lang: string; preferOffline: boolean; prompt?: string; engine?: Engine; maxSeconds?: number; sentenceWords?: number; shadow?: boolean }): Promise<{
    matches: string[];
    confidence: number[];
    route: string;
    lang: string;
    duration?: number;
    takeId?: string;
  }>;
  saveRecording(o: { name: string }): Promise<void>;
  playSaved(o: { name: string; volume:number }): Promise<void>;
  forgetRecording(): Promise<void>;
  deleteSaved(o: { name: string }): Promise<void>;
  stop(): Promise<void>;
  cancel(): Promise<void>;
  speak(o: { volume:number; text: string; lang: string; rate: number; engine?: Engine }): Promise<{ engine: string; lang: string }>;
  prefetch(o: { text: string; lang: string; rate: number; engine?: Engine }): Promise<void>;
  playRecording(o:{volume:number}): Promise<void>;
  assessmentPcm(o: { takeId: string }): Promise<{ pcm: string }>;
  playWord(o: { volume:number; takeId: string; startMs: number; endMs: number }): Promise<void>;
  stopSpeaking(): Promise<void>;
  openTtsSettings(): Promise<void>;
  diagnose(): Promise<Diagnosis>;
  resetRoute(): Promise<void>;
  addListener(event: "partial", fn: (d: { text: string }) => void): Promise<PluginListenerHandle>;
  addListener(event: "state", fn: (d: { state: "ready" | "speaking" | "processing" }) => void): Promise<PluginListenerHandle>;
  addListener(event: "level", fn: (d: { rms: number }) => void): Promise<PluginListenerHandle>;
}

const EchoSpeech = registerPlugin<EchoSpeechPlugin>("EchoSpeech");
export const isNative = Capacitor.isNativePlatform();

type WebRecognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};
const WebRecognitionCtor: (new () => WebRecognition) | undefined =
  typeof window === "undefined"
    ? undefined
    : ((window as unknown as Record<string, unknown>).SpeechRecognition ??
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as (new () => WebRecognition) | undefined;

export function listenMode(): ListenMode {
  if (isNative) return "native";
  return WebRecognitionCtor ? "web" : "typed";
}

export async function recogniserAvailable(): Promise<boolean> {
  if (!isNative) return listenMode() !== "typed";
  try {
    return (await EchoSpeech.available()).available;
  } catch {
    return false;
  }
}

export interface ListenHandlers {
  onPartial?: (text: string) => void;
  onLevel?: (level: number) => void;
  onState?: (state: "ready" | "speaking" | "processing") => void;
}

export class ListenError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

let webActive: WebRecognition | null = null;
/** Which recognition route and accent actually worked last time (for the UI to explain fallbacks). */
export let lastRoute: { reading?: ReadingSpan; route: string; lang: string; duration?: number; takeId?: string } | null = null;

/** Listen once and return the best transcript ("" if nothing was heard). */
export async function listen(
  lang: Accent,
  preferOffline: boolean,
  h: ListenHandlers = {},
  prompt?: string,
  maxSeconds = 20,
  sentenceWords = 0,
  shadow = false,
): Promise<string> {
  lastRoute = null;
  if (isNative) {
    let start: number | undefined;
    let end: number | undefined;
    const subs = await Promise.all([
      EchoSpeech.addListener("partial", (d) => h.onPartial?.(d.text)),
      EchoSpeech.addListener("level", (d) => h.onLevel?.(Math.max(0, Math.min(1, (d.rms + 2) / 12)))),
      EchoSpeech.addListener("state", (d) => {
        if (d.state === "speaking") start ??= Date.now();
        if (d.state === "processing") end ??= Date.now();
        h.onState?.(d.state);
      }),
    ]);
    try {
      const r = await EchoSpeech.listen({ lang, preferOffline, prompt, engine, maxSeconds, sentenceWords, shadow });
      // Recorder duration excludes recognition work and most endpoint silence.
      // Without audio length, require both speech events; never time an entire dialog.
      const reading = readingSpan(start, end ?? (r.duration ? Date.now() : undefined), r.duration);
      lastRoute = { reading, route: r.route, lang: r.lang, duration: r.duration, takeId: r.takeId };
      return r.matches[0] ?? "";
    } catch (e) {
      const err = e as { message?: string; code?: string };
      throw new ListenError(err.message || "识别出错", err.code || "ERROR");
    } finally {
      subs.forEach((s) => s.remove());
    }
  }
  if (!WebRecognitionCtor) throw new ListenError("这个浏览器不支持语音识别", "UNAVAILABLE");
  return new Promise((resolve, reject) => {
    const rec = new WebRecognitionCtor();
    webActive = rec;
    rec.lang = lang;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.continuous = maxSeconds > 25;
    let final = "";
    let failed = false;
    h.onState?.("ready");
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) final = text;
      }
      h.onState?.("speaking");
      h.onPartial?.(text);
    };
    rec.onerror = (e) => {
      failed = true;
      reject(new ListenError(e.error === "no-speech" ? "没听到声音，再说一次" : `识别出错（${e.error}）`, e.error));
    };
    rec.onend = () => {
      webActive = null;
      if (!failed) resolve(final);
    };
    rec.start();
  });
}

/** Finish listening now and score what was heard so far. */
export async function stopListening(): Promise<void> {
  if (isNative) await EchoSpeech.stop().catch(() => null);
  else webActive?.stop();
}

export async function cancelListening(): Promise<void> {
  if (isNative) await EchoSpeech.cancel().catch(() => null);
  else webActive?.abort();
}

/**
 * Speak text aloud. Resolves when finished (or stopped) with the accent actually used,
 * which can differ when the phone has no voice for the chosen one. Throws with a message
 * the user can act on when the phone cannot speak English at all.
 */
export async function speak(text: string, lang: Accent, rate: number): Promise<string> {
  const ticket=playbackEpoch+1;
  await stopSpeaking();
  return speakCurrent(text,lang,rate,ticket);
}
async function speakCurrent(text:string,lang:Accent,rate:number,ticket:number){
  if(ticket!==playbackEpoch) return lang;
  if (modelVoices && (await playModelVoice(text, lang, rate, modelVolume))) return lang;
  if(ticket!==playbackEpoch) return lang;
  if (isNative) {
    try {
      return (await EchoSpeech.speak({ volume:modelVolume, text: speakable(text), lang, rate, engine })).lang;
    } catch (e) {
      throw new Error((e as { message?: string }).message || "朗读失败");
    }
  }
  if (!("speechSynthesis" in window)) return lang;
  await new Promise<void>((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.volume = Math.min(1,modelVolume/100);
    u.lang = lang;
    u.rate = rate;
    const voice = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-") === lang);
    if (voice) u.voice = voice;
    u.onend = u.onerror = () => resolve();
    speechSynthesis.speak(u);
  });
  return lang;
}

/** Prepare a sentence's audio in the background (built-in engine), so it plays instantly later. */
export function prefetch(text: string, lang: Accent, rate: number): void {
  if (modelVoices && hasModelVoice(text, lang)) return preloadModelVoice(text, lang);
  if (isNative && engine === "builtin") EchoSpeech.prefetch({ text: speakable(text), lang, rate, engine }).catch(() => null);
}

/** Play back the user's last attempt (built-in engine only). */
export async function playMyRecording(): Promise<void> {
  const ticket=playbackEpoch+1;
  await stopSpeaking();
  if(ticket===playbackEpoch)await playCurrentRecording();
}
async function playCurrentRecording(): Promise<void> {
  if (!isNative) return;
  try {
    await EchoSpeech.playRecording({volume:replayVolume});
  } catch (e) {
    throw new Error((e as { message?: string }).message || "没有录音");
  }
}

export async function stopSpeaking(): Promise<void> {
  playbackEpoch++;
  stopModelVoice();
  if (isNative) await EchoSpeech.stopSpeaking().catch(() => null);
  else if ("speechSynthesis" in window) speechSynthesis.cancel();
}

/** Open the phone's text-to-speech settings so the user can install an English voice. */
export async function openVoiceInstall(): Promise<boolean> {
  if (!isNative) return false;
  try {
    await EchoSpeech.openTtsSettings();
    return true;
  } catch {
    return false;
  }
}

export async function diagnose(): Promise<Diagnosis | null> {
  if (!isNative) return null;
  try {
    return await EchoSpeech.diagnose();
  } catch {
    return null;
  }
}

/** Forget the remembered recognition route, so the next attempt searches again. */
export async function resetRoute(): Promise<void> {
  if (isNative) await EchoSpeech.resetRoute().catch(() => null);
}

/** Keep the last recording (built-in engine only) under a name, to listen to it again later. */
export async function saveRecording(name: string): Promise<void> {
  if (!isNative) throw new Error("电脑预览里不能保存录音");
  await EchoSpeech.saveRecording({ name });
}

export async function playSaved(name: string): Promise<void> {
  await stopSpeaking();
  if (!isNative) return;
  try {
    await EchoSpeech.playSaved({ name,volume:replayVolume });
  } catch (e) {
    throw new Error((e as { message?: string }).message || "播放失败");
  }
}

export async function forgetRecording(): Promise<void> {
  if (isNative) await EchoSpeech.forgetRecording();
}

export async function deleteSaved(name: string): Promise<void> {
  if (isNative) await EchoSpeech.deleteSaved({ name });
}

export async function assessmentPcm(takeId: string) {
  return (await EchoSpeech.assessmentPcm({ takeId })).pcm;
}

export async function replayWord(takeId: string, start: number, end: number) {
  await stopSpeaking();
  await EchoSpeech.playWord({ volume:replayVolume,takeId, startMs: Math.round(1000 * start), endMs: Math.round(1000 * end) });
}

// One owner across model audio, native playback and recording. A competing request
// invalidates every remaining step even if a stopped utterance resolves normally.
let playbackEpoch=0;
export function playbackOwner(){return playbackEpoch;}
export async function compareTake(lines:string[],accent:Accent,rate:number,stage:(s:string)=>void) {
  const wait=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
  const ticket=playbackEpoch+1;
  stage("1/3 示范");
  await stopSpeaking();
  for(let n=0;n<3;n++){
    if(ticket!==playbackEpoch) return;
    if(n===1){
      stage("2/3 我的录音");
      await playCurrentRecording();
    } else {
      stage(n?"3/3 再听示范":"1/3 示范");
      for(let i=0;i<lines.length;i++){
        if(ticket!==playbackEpoch) return;
        if(lines[i+1])prefetch(lines[i+1],accent,rate);
        await speakCurrent(lines[i],accent,rate,ticket);
        if(i+1<lines.length && ticket===playbackEpoch)await wait(210);
      }
    }
    if(n<2 && ticket===playbackEpoch)await wait(380);
  }
}
