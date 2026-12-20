// Run after npm run build, with Playwright available. Only the Android bridge is simulated.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 4196, strictPort: true } });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || "/usr/bin/chromium" });
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.setDefaultTimeout(9000);
    page.on("pageerror", e => errors.push(e.message));
    await page.addInitScript(() => {
      window.androidBridge = {};
      window.calls = [];
      window.Capacitor = {
        PluginHeaders: ["App","EchoSpeech"].map(name => ({ name, methods:
          "addListener removeListener available stopSpeaking listen speak cancel prefetch".split(" ").map(name => ({ name, rtype:"promise" })) })),
        nativePromise: async (_, method, opts) => {
          if (method === "speak") window.calls.push(["play", opts.text]);
          if (method === "listen") {
            window.calls.push(["record", opts.prompt]);
            return {matches:[window.wrong ? "No deal." : opts.prompt], route:"builtin", lang:"en-US", takeId:String(window.calls.length)};
          }
          return { available:true, lang:"en-US" };
        }
      };
    });
    const tab = n => page.click(".tab:nth-child(" + n + ")");
    const button = name => page.getByRole("button", {name, exact:true});
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("echo-data-v1")));
    const shot = async name => {
      if (process.env.SCREEN_DIR) await page.screenshot({path: process.env.SCREEN_DIR + "/" + name + ".png"});
    };
    await page.goto("http://127.0.0.1:4196");
    await page.waitForFunction(() => localStorage.getItem("echo-data-v1"));
    await page.evaluate(() => {
      const d = JSON.parse(localStorage.getItem("echo-data-v1"));
      d.settings.modelVoice = false;
      d.settings.pronunciation = false;
      d.settings.autoPlay = false;
      for (const [id, body] of [["pair","First sentence. Second sentence."], ["single","Only one sentence."]])
        d.texts.unshift({id,title:id,body,items:body.split(/(?<=\.) /).map(en=>({en})),pos:0,best:{},updated:1});
      localStorage.setItem("echo-data-v1", JSON.stringify(d));
    });
    await page.reload();
    await tab(3);
    await shot("lab4-home");
    assert.equal(await page.locator(".work-grid button").count(),20);
    for (const width of [320,360,390]) {
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(() => document.querySelector("main").scrollWidth <= innerWidth));
    }
    await page.getByText("银行贷款议价",{exact:true}).click();
    assert.equal(await page.locator(".texts li").count(),4);
    await shot("lab4-bank");
    await page.fill(".course-search","战略定位");
    assert.equal(await page.locator(".texts li").count(),4);
    await page.locator(".course-star").first().click();
    await page.click(".text-main");
    assert.equal(await page.locator(".course-star").getAttribute("aria-pressed"),"true");
    await page.reload();
    await tab(3);
    await button("我的跟读").click();
    assert.match(await page.locator(".texts .title").first().innerText(), /战略定位/);
    const choose = async term => {
      await page.fill(".course-search",term);
      await page.locator(".text-main").first().click();
    };
    await choose("pair");
    await button("自动跟读").click();
    await page.waitForSelector(".repeat-auto");
    await shot("lab4-finish");
    const cycle = [["play","First sentence."],["record","First sentence."],["play","Second sentence."],["record","Second sentence."]];
    const log = () => page.evaluate(() => window.calls);
    assert.deepEqual(await log(),cycle);
    await page.click(".repeat-auto");
    await page.waitForSelector(".repeat-auto");
    assert.deepEqual(await log(),cycle.concat(cycle));
    assert.equal((await saved()).texts.find(t=>t.id==="pair").best[1],"5");
    await tab(3);
    await button("我的跟读").click();
    assert.ok((await page.locator(".texts .title").allInnerTexts()).includes("pair"));
    await choose("single");
    await page.evaluate(()=>{window.calls=[]});
    await button("自动跟读").click();
    await page.click(".repeat-auto");
    await page.waitForSelector(".repeat-auto");
    assert.deepEqual((await log()).map(c=>c[0]),["play","record","play","record"]);
    await page.click(".undo-score");
    assert.equal(await page.locator(".repeat-auto").count(),0);
    await tab(3);
    await choose("pair");
    await page.click('[aria-label="上一句"]');
    await page.evaluate(()=>{window.calls=[]});
    await button("自动跟读").click();
    await page.waitForSelector(".grade");
    await button("停止自动").click();
    await page.waitForTimeout(900);
    assert.equal(await page.locator(".repeat-auto").count(),0);
    assert.deepEqual(await log(),cycle.slice(0,2));
    assert.deepEqual(errors,[]);
    console.log("OK: global search, pins, recent, multi/single replay, undo and cancel");
  } finally {
    await browser.close();
    server.httpServer.close();
  }
})().catch(e => {console.error(e); process.exit(1);});
