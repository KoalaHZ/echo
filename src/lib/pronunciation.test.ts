import { test } from "node:test";
import assert from "node:assert/strict";
import { PronunciationSession, type Assessment } from "./pronunciation";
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
