// Run in a fresh Chromium profile. Only the Capacitor bridge is simulated.
// Requires playwright, Chromium and ffmpeg. Uses the real bundled worker and the first Kokoro clip.
const { chromium } = require("playwright");
const { execFileSync } = require("node:child_process");
const { strict: assert } = require("node:assert");
(async () => {
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 4176, strictPort: true } });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || "/usr/bin/chromium" });
  const origin = "http://127.0.0.1:4176";
  const page = await browser.newPage({ viewport: { width: 390, height: 860 } });
  const external = [], errors = [];
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => { if (m.type() === "error") console.warn(m.text().slice(0, 180)); });
  await page.route("**/*", route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  try {
    const sample = JSON.parse(execFileSync("node", ["--import", "tsx", "-e",
      'const {TRACKS}=require("./src/content");const {parseLines}=require("./src/content/types");const {voiceKey}=require("./src/lib/voicekey");const text=parseLines(TRACKS[0].texts[0].lines)[0].en;console.log(JSON.stringify({text,key:voiceKey(text)}))'
    ], {encoding:"utf8"}));
    const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", "dist/voice/us/" + sample.key + ".ogg",
      "-ac", "1", "-ar", "16000", "-f", "s16le", "-"]).toString("base64");
    await page.addInitScript(({ pcm }) => {
      window.androidBridge = {};
      window.clips = [];
      let seq = 0;
      window.Capacitor = {
        PluginHeaders: ["App","EchoSpeech"].map(name => ({ name, methods:
          "addListener removeListener available stopSpeaking listen speak cancel prefetch assessmentPcm playWord playRecording".split(" ").map(name => ({ name, rtype:"promise" })) })),
        nativePromise: async (_, method, options) => {
          if (method === "listen") return { matches:[options.prompt], route:"builtin", lang:"en-US", takeId: String(++seq) };
          if (method === "assessmentPcm") return { pcm: window.silent ? "AAAA" : pcm };
          if (method === "playWord") window.clips.push(options);
          return { available:true, lang:"en-US" };
        }
      };
    }, { pcm });
    await page.goto(origin);
    page.setDefaultTimeout(20000);
    await page.click(".mic");
    await page.waitForSelector(".pron-panel");
    console.log(sample.text, await page.innerText(".pron-panel"));
    assert.equal(await page.locator(".pron-scores b").count(), 3);
    assert.equal(await page.innerText(".grade strong"), "5");
    await page.click(".pron-words button");
    await page.waitForFunction(() => window.clips.length === 1);
    const [clip] = await page.evaluate(() => window.clips);
    assert(clip.takeId === "1" && clip.endMs > clip.startMs && clip.startMs >= 0);
    assert.equal(await page.evaluate(() => document.querySelector(".screen").scrollWidth <= document.querySelector(".screen").clientWidth), true);
    if (process.env.ECHO_SCREENSHOT) await page.screenshot({ path: process.env.ECHO_SCREENSHOT });
    await page.click(".undo-score");
    await page.waitForSelector(".pron-panel", {state:"detached"});
    await page.evaluate(() => { window.silent = true; });
    await page.click(".mic");
    await page.waitForSelector(".pron-status");
    await page.waitForFunction(() => document.querySelector(".pron-status")?.textContent.includes("靠近"));
    assert.equal(await page.innerText(".grade strong"), "5");
    await page.evaluate(() => { window.silent = false; });
    await page.click(".mic");
    await page.waitForSelector(".grade");
    await page.click('[aria-label="下一句"]');
    await page.waitForTimeout(1000);
    assert.equal(await page.locator(".pron-panel,.pron-status").count(), 0);
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
    console.log("OK: offline scoring, word playback request, undo, silence, navigation");
  } finally {
    await browser.close();
    server.httpServer.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
