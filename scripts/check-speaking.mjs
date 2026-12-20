// Run against the production web bundle with a synthetic answer in a fresh Chrome profile.
// The injected page lives in memory and is never packaged into the APK.
import { preview } from "vite";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

async function exercise() {
  const tick = () => new Promise(resolve => setTimeout(resolve, 100));
  const find = selector => {
    const node = document.querySelector(selector);
    if (!node) throw Error("Missing " + selector);
    return node;
  };
  async function click(selector) {
    const node = find(selector);
    if (node.disabled) throw Error("Disabled " + selector);
    node.click();
    await tick();
  }
  async function fill(selector, text) {
    const input = find(selector);
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(input, text);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    await tick();
  }
  const read = () => JSON.parse(localStorage.getItem("echo-data-v1"));
  try {
    await tick();
    await click(".modes button:last-child");
    find(".recall");
    const old = read();
    await fill(".typed input", "synthetic response");
    await click(".typed button");
    find(".grade");
    await click(".undo-score");
    if (JSON.stringify(old) !== JSON.stringify(read())) throw Error("Undo changed saved progress");
    await click(".tab:nth-child(3)");
    await fill(".course-search", "budget");
    find(".texts .text-main");
    await click(".tab:nth-child(2)");
    await click(".modes button:last-child");
    if (document.querySelectorAll(".scene-choice").length !== 13) throw Error("Level filter");
    await click(".scene-choice");
    if (document.querySelector(".example")) throw Error("Answer revealed too soon");
    await fill("form input", "synthetic answer");
    await click("form button");
    await click(".points label:first-of-type input");
    await click(".points label:last-of-type input");
    await click(".btn.primary.wide");
    find(".example");
    const saved = read().speaking;
    if (!Object.values(saved)[0].complete || JSON.stringify(saved).includes("synthetic")) throw Error("Unexpected record");
    await click(".btn.primary.wide");
    if (!find(".question small").textContent.includes("追问")) throw Error("Missing follow-up");
    await click(".tab:first-child");
    find(".practice");
    await click(".tab:nth-child(4)");
    for (let i=0; i<50 && !document.querySelector(".vocab-hide"); i++) await tick();
    const first = find(".vocab-card h2").textContent.trim();
    await click(".vocab-hide");
    if (find(".vocab-gap").textContent.toLowerCase().includes(first)) throw Error("Cloze leaked");
    await click(".vocab-show");
    await click(".vocab-save");
    if (read().vocabulary.history[first].step !== 0) throw Error("First exposure counted as mastery");
    await click(".vocab-saved button");
    if (read().vocabulary.history[first]) throw Error("Undo word");
    for (let i = 0; i < 3; i++) {
      await click(".vocab-hide");
      await click(".vocab-show");
      await click(".vocab-save");
    }
    if (document.querySelector(".vocab-hide")) throw Error("Daily limit exceeded");
    await click(".vocab-role");
    find(".question");
    await click(".vocab-hints button");
    if (!find(".vocab-hints").textContent.includes(first)) throw Error("Missing learned phrase");
    await click(".tab:nth-child(4)");
    await click(".modes button:last-child");
    find(".stats");
    console.log("VOCABULARY_UI_OK");
    document.body.textContent = "SPEAKING_UI_OK";
  } catch (e) {
    document.body.textContent = "SPEAKING_UI_ERROR " + e.message;
  }
}

const html = (await readFile("dist/index.html","utf8"))
  .replace("<head>", "<head><script>window.SpeechRecognition = window.webkitSpeechRecognition = undefined;</script>")
  .replace("</body>", "<script>addEventListener('load', " + exercise.toString() + ")</script></body>");
const profile = await mkdtemp(join(tmpdir(), "echo-check-"));
const server = await preview({
  preview: { host: "127.0.0.1", port: 4189, strictPort: true },
  plugins: [{ name: "local-smoke", configurePreviewServer(s) {
    s.middlewares.use("/speaking-check.html", (_, res) => {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.end(html);
    });
  } }],
});
try {
  const { stdout } = await promisify(execFile)("google-chrome", [
    "--headless", "--disable-gpu", "--disable-background-networking", "--no-first-run",
    "--user-data-dir=" + profile, "--window-size=390,844", "--virtual-time-budget=20000",
    "--dump-dom", "http://127.0.0.1:4189/speaking-check.html",
  ], { timeout: 45000, maxBuffer: 2e6 });
  if (!stdout.includes("<body>SPEAKING_UI_OK</body>"))
    throw Error(stdout.match(/<body>SPEAKING_UI_ERROR [^<]+/)?.[0] ?? "UI check did not finish");
  console.log("SPEAKING_UI_OK");
} finally {
  await server.close();
  await rm(profile, { recursive: true, force: true, maxRetries: 3 });
}
