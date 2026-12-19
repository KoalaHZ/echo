import { test } from "node:test";
import assert from "node:assert/strict";
import { pointsDelta, PronunciationSession, type Assessment } from "./pronunciation";
import { voiceKey } from "./voicekey";

class TestWorker {
  onmessage?: (event: { data: Assessment }) => void;
  onerror?: () => void;
  posted: unknown;
  stopped = false;
  constructor() { workers.push(this); }
  postMessage(body: unknown) { this.posted = body; }
  terminate() { this.stopped = true; }
}
const workers: TestWorker[] = [];
const flush = () => new Promise(resolve => setImmediate(resolve));
test("recording changes drop old PCM and results, a worker error allows retry", async () => {
  const prev = globalThis.Worker;
  globalThis.Worker = TestWorker as unknown as typeof Worker;
  const session = new PronunciationSession();
  const results: string[] = [];
  const show = (a: Assessment) => results.push(a.status);
  try {
    const cancel = session.start("Old", async () => "old", show);
    cancel();
    await flush();
    assert.equal(workers.length, 0);
    const stop = session.start("First", async () => "first", show);
    await flush();
    const first = workers[0];
    stop();
    assert.equal(first.stopped, true);
    session.start(" New ", async () => "latest", show);
    await flush();
    first.onmessage?.({ data: { status: "unsupported" } });
    assert.deepEqual(results, []);
    assert.deepEqual(workers[1].posted, { text: "New", pcm: "latest", bucket: voiceKey("New").slice(0, 2) });
    workers[1].onerror?.();
    assert.equal(workers[1].stopped, true);
    session.start("New", async () => "retry", show);
    await flush();
    workers[2].onmessage?.({ data: { status: "retry" } });
    assert.deepEqual(results, ["error", "retry"]);
    session.start("Unlisted", async () => "other", show);
    await flush();
    assert.equal(workers.length, 3);
    workers[2].onmessage?.({ data: { status: "unsupported" } });
    assert.deepEqual(results, ["error", "retry", "unsupported"]);
  } finally {
    session.dispose();
    globalThis.Worker = prev;
  }
});

test("same sentence compares distinct completed takes, with undo and no audio retention", () => {
  const s = new PronunciationSession();
  const take = { status: "ready", accuracy: .713, fluency: .87, prosodic: .81,
    words: [{ text: "makes", review: true, stress: false, omitted: false, ipa: "", start: 0, end: .5 }] } as const;
  const a = { ...take, words: [...take.words] };
  const b = { ...a, accuracy: .83, words: [{ ...a.words[0], review: false }] };
  assert.equal(s.compare("That makes sense now.", "1", a), undefined);
  assert.equal(s.compare("That makes sense now.", "1", a), undefined);
  assert.equal(s.compare("Another", "2", b), undefined);
  const prev = s.compare("That makes sense now.", "3", b);
  assert.deepEqual(prev, { take: "1", accuracy: .713, fluency: .87, prosodic: .81, flagged: ["makes"] });
  assert.equal(s.compare("That makes sense now.", "3", b), prev);
  s.undo("3");
  assert.equal(s.compare("That makes sense now.", "4", b), prev);
  assert.deepEqual(s.compare("That makes sense now.", "5", a)?.flagged, [null]);
});

test("point changes agree with the displayed rounded scores", () => {
  assert.equal(pointsDelta(.855, .824), "+4");
  assert.equal(pointsDelta(.71, .814), "-10");
  assert.equal(pointsDelta(.711, .714), "持平");
});
