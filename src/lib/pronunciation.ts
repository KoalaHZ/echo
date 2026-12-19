import { voiceKey } from "./voicekey";

export type SoundWord = {
  text: string; start: number; end: number; review: boolean; omitted: boolean; stress: boolean; ipa: string;
};
export type Assessment =
  | { status: "ready"; accuracy: number; fluency: number; prosodic: number; words: SoundWord[] }
  | { status: "loading" | "unsupported" | "error" | "retry" };

type Ready = Extract<Assessment, { status: "ready" }>;
export type Scores = Pick<Ready, "accuracy" | "fluency" | "prosodic">;
type Summary = Scores & { take: string; flagged: (string | null)[] };

export function pointsDelta(value: number, previous: number) {
  const diff = Math.round(value * 100) - Math.round(previous * 100);
  return diff > 0 ? "+" + diff : diff === 0 ? "持平" : String(diff);
}

export class PronunciationSession {
  // Only numeric results and marked words. Never cache recordings or alignment times.
  private history = new Map<string, Summary[]>();

  compare(sentence: string, take: string, result: Ready) {
    const key = sentence.trim();
    const recent = this.history.get(key) ?? [];
    if (recent.at(-1)?.take !== take) {
      const { accuracy, fluency, prosodic, words } = result;
      recent.push({ take, accuracy, fluency, prosodic, flagged: words.map(w => w.review ? w.text : null) });
      if (recent.length > 2) recent.shift();
      this.history.delete(key);
      this.history.set(key, recent);
      if (this.history.size > 32) this.history.delete(this.history.keys().next().value!);
    }
    return recent.at(-2);
  }

  undo(take: string) {
    for (const recent of this.history.values()) {
      if (recent.at(-1)?.take === take) recent.pop();
    }
  }

  private worker?: Worker;
  private timer?: ReturnType<typeof setTimeout>;
  private job = 0;
  private busy = false;

  dispose() {
    this.job++;
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = undefined;
    this.busy = false;
  }

  start(sentence: string, getAudio: () => Promise<string>, show: (r: Assessment) => void) {
    if (this.busy) this.dispose();
    clearTimeout(this.timer);
    const id = ++this.job;
    this.busy = true;
    const complete = (result: Assessment) => {
      if (id !== this.job || !this.busy) return;
      clearTimeout(this.timer);
      this.busy = false;
      if (result.status === "error") this.dispose();
      else this.timer = setTimeout(() => this.dispose(), 45000);
      show(result);
    };
    const fail = () => complete({ status: "error" });
    this.timer = setTimeout(fail, 20000);
    const text = sentence.trim();
    void getAudio().then(pcm => {
      if (id !== this.job) return;
      this.worker ??= new Worker("./pronunciation-worker.js", { type: "module" });
      this.worker.onmessage = e => complete(e.data);
      this.worker.onmessageerror = fail;
      this.worker.onerror = fail;
      this.worker.postMessage({ text, bucket: voiceKey(text).slice(0, 2), pcm });
    }).catch(fail);
    return () => {
      if (this.job === id && this.busy) this.dispose();
    };
  }
}
