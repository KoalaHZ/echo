// Run in a fresh Chromium profile. Only the Capacitor bridge is simulated.
// Requires playwright, Chromium and ffmpeg. Uses the real bundled worker and the final clip in Asking to clarify.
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
      'const {TRACKS}=require("./src/content");const {parseLines}=require("./src/content/types");const {voiceKey}=require("./src/lib/voicekey");const text=parseLines(TRACKS.flatMap(t => t.texts).find(t => t.id === "w1-clarify").lines).at(-1).en;console.log(JSON.stringify({text,key:voiceKey(text)}))'
    ], {encoding:"utf8"}));
    const audio = accent => execFileSync("ffmpeg", ["-v", "error", "-i", "dist/voice/" + accent + "/" + sample.key + ".ogg",
      "-ac", "1", "-ar", "16000", "-f", "s16le", "-"]).toString("base64");
    await page.addInitScript(({ pcm, alternate }) => {
      window.analyses = [];
      window.androidBridge = {};
      window.clips = [];
      let seq = 0;
      window.Capacitor = {
        PluginHeaders: ["App","EchoSpeech"].map(name => ({ name, methods:
          "addListener removeListener available stopSpeaking listen speak cancel prefetch assessmentPcm playWord playRecording".split(" ").map(name => ({ name, rtype:"promise" })) })),
        nativePromise: async (_, method, options) => {
          if (method === "listen") {
            window.lastPrompt = options;
            return { matches:[options.prompt], route:"builtin", lang:"en-US", takeId: String(++seq) };
          }
          if (method === "assessmentPcm") {
            window.analyses.push(options.takeId);
            return { pcm: window.silent ? "AAAA" : seq === 2 ? alternate : pcm };
          }
          if (method === "playWord") window.clips.push(options);
          return { available:true, lang:"en-US" };
        }
      };
    }, { pcm: audio("us"), alternate: audio("gb") });
    await page.goto(origin);
    page.setDefaultTimeout(20000);
    await page.waitForFunction(() => localStorage.getItem("echo-data-v1"));
    await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem("echo-data-v1"));
      d.currentId = "w1-clarify";
      d.texts.find(t => t.id === d.currentId).pos = 9;
      localStorage.setItem("echo-data-v1", JSON.stringify(d));
    });
    await page.reload();
    assert.equal(sample.text, "Could you spell that name for me?");
    await page.click(".mic");
    await page.waitForSelector(".pron-panel");
    assert.equal(await page.evaluate(() => window.lastPrompt.sentenceWords), 7);
    assert.equal(await page.evaluate(() => window.lastPrompt.prompt), sample.text);
    console.log(sample.text, await page.innerText(".pron-panel"));
    assert.equal(await page.locator(".pron-scores b").count(), 3);
    assert.equal(await page.innerText(".grade strong"), "5");
    await page.click(".pron-words button");
    await page.waitForFunction(() => window.clips.length === 1);
    const [clip] = await page.evaluate(() => window.clips);
    assert(clip.takeId === "1" && clip.endMs > clip.startMs && clip.startMs >= 0);
    assert.equal(await page.evaluate(() => document.querySelector(".screen").scrollWidth <= document.querySelector(".screen").clientWidth), true);
    assert.equal(await page.locator(".pron-delta").count(), 0);
    const initial = await page.locator(".pron-scores b").allInnerTexts();
    await page.getByRole("button", { name: "自动跟读", exact: true }).click();
    await page.waitForSelector(".pron-delta");
    assert.match(await page.innerText(".notice"), /本轮练习已结束/);
    assert.equal(await page.locator(".pron-delta").count(), 3);
    const current = await page.locator(".pron-scores b").allInnerTexts();
    assert.notDeepEqual(current, initial);
    const changes = await page.locator(".pron-delta").allInnerTexts();
    console.log("Second recording", current, changes);
    assert.deepEqual(changes, initial.map((v,i) => {
      const diff = Number(current[i]) - Number(v);
      return "上次 " + v + " · " + (diff === 0 ? "持平" : diff > 0 ? "+" + diff : diff);
    }));
    const jump = page.locator(".pron-jump");
    const box = await jump.boundingBox();
    assert.ok(box && box.y >= 0 && box.y + box.height <= page.viewportSize().height);
    assert.deepEqual(await jump.locator("b").allInnerTexts(), current);
    await jump.click();
    await page.waitForFunction(() => document.querySelector(".pron-scores").getBoundingClientRect().bottom <
      document.querySelector(".dock").getBoundingClientRect().top);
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
    await page.waitForSelector(".pron-delta");
    assert.ok((await page.locator(".pron-delta").allInnerTexts()).every(s => s.includes("持平")));
    await page.click('[aria-label="上一句"]');
    await page.waitForTimeout(1000);
    assert.equal(await page.locator(".pron-panel,.pron-status").count(), 0);
    // Start from the penultimate sentence. Do not request PCM until auto stops.
    await page.getByRole("button", {name:"自动跟读", exact:true}).click();
    await page.waitForSelector(".pron-delta");
    assert.deepEqual(await page.evaluate(() => window.analyses), ["1","2","3","4","6"]);
    await page.click('[aria-label="上一句"]');
    await page.evaluate(() => { window.silent = true; });
    await page.getByRole("button", {name:"自动跟读", exact:true}).click();
    await page.getByRole("button", {name:"暂停看发音", exact:true}).click();
    await page.waitForTimeout(900);
    assert.equal(await page.evaluate(() => window.analyses.at(-1)), "7");
    assert.equal(await page.evaluate(() => window.lastPrompt.prompt), "Which figure did you mean?");
    assert.deepEqual(external, []);
    assert.deepEqual(errors, []);
    console.log("OK: offline scoring, auto finish, repeat comparison, word playback request, undo, silence, navigation");
  } finally {
    await browser.close();
    server.httpServer.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
