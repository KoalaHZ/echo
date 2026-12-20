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
    await shot("lab5-home");
    assert.equal(await page.locator(".work-grid button").count(),20);
    for (const width of [320,360,390]) {
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(() => document.querySelector("main").scrollWidth <= innerWidth));
    }
    await page.getByText("银行贷款议价",{exact:true}).click();
    assert.equal(await page.locator(".texts li").count(),4);
    await shot("lab5-bank");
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
    await shot("lab5-finish");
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
    await page.click(".drill-config");
    await button("3 遍").click();
    await button("2 轮").click();
    await page.check(".drill-options input");
    await shot("lab5-options");
    await page.evaluate(()=>{window.calls=[]});
    await button("开始练习").click();
    await page.waitForFunction(()=>document.querySelector(".sentence")?.innerText.includes("____"));
    await page.waitForSelector(".repeat-auto",{timeout:20000});
    const triple = cycle.slice(0,2);
    const second = cycle.slice(2);
    const round = [...triple,...triple,...triple,...second,...second,...second];
    assert.deepEqual(await log(),round.concat(round));
    await page.click(".drill-config");
    await button("达标").click();
    await button("无限").click();
    await page.evaluate(()=>{window.calls=[]});
    await button("开始练习").click();
    await page.waitForFunction(()=>window.calls.length>=6);
    await button("结束循环").click();
    await page.waitForTimeout(1000);
    assert.deepEqual(await log(),cycle.concat(triple));
    await tab(3);
    await page.click(".exec-link");
    await shot("lab5-catalogue");
    assert.equal(await page.locator(".exec-grid button").count(),10);
    await page.getByText("银行与融资",{exact:true}).click();
    assert.equal(await page.locator(".texts li").count(),6);
    await page.locator(".text-main").first().click();
    assert.equal(await page.locator(".tone-switch button").count(),5);
    await button("坚定").click();
    await page.waitForSelector('.tone-switch [aria-pressed=true]:nth-child(4)');
    await page.click(".phrase-pin");
    await shot("lab5-lesson");
    await page.click(".drill-config");
    await button("1 轮").click();
    await page.click(".drill-config");
    await page.evaluate(()=>{window.wrong=true});
    await page.click(".mic");
    await page.waitForSelector(".grade");
    assert.equal((await saved()).weakLines.length,1);
    await page.reload();
    await tab(3);
    await button("我的跟读").click();
    await page.locator(".library-tabs button").first().click();
    await page.click(".phrase-actions button");
    await page.fill(".custom-folder input","银行报价");
    await page.click(".custom-folder button");
    await shot("lab5-library");
    assert.equal((await saved()).phrases[0].folder,"银行报价");
    await page.click(".library-panel .wide");
    await page.evaluate(()=>{window.calls=[]});
    await page.click(".drill-config");
    await button("3 轮").click();
    await button("开始练习").click();
    await page.waitForSelector(".repeat-auto");
    assert.equal((await log()).length,6);
    assert.equal((await saved()).weakLines.length,0);
    await page.click(".undo-score");
    await page.evaluate(()=>{window.wrong=true;window.calls=[]});
    await page.click(".mic");
    await page.waitForSelector(".grade");
    await tab(3);
    await button("我的跟读").click();
    await page.locator(".library-tabs button").last().click();
    await page.click(".library-panel .wide");
    await page.evaluate(()=>{window.calls=[]});
    await button("自动跟读").click();
    await page.waitForSelector(".repeat-auto");
    assert.equal((await log()).length,6);
    assert.match(await page.locator(".notice").first().innerText(),/关键内容/);
    assert.deepEqual(errors,[]);
    console.log("OK: global search, pins, recent, multi/single replay, undo, cancellation, loop counts, fading, critical stop, phrases and weak sentences");
  } finally {
    await browser.close();
    server.httpServer.close();
  }
})().catch(e => {console.error(e); process.exit(1);});
