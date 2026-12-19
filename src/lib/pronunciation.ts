import { voiceKey } from "./voicekey";

export type SoundWord = {
  text: string; start: number; end: number; review: boolean; omitted: boolean; stress: boolean; ipa: string;
};
export type Assessment =
  | { status: "ready"; accuracy: number; fluency: number; prosodic: number; words: SoundWord[] }
  | { status: "loading" | "unsupported" | "error" | "retry" };

export class PronunciationSession {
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
