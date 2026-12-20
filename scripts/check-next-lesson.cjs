// Run after npm run build, with Playwright available. Only the Android bridge is simulated.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

(async () => {
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 4197, strictPort: true } });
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
    await page.goto("http://127.0.0.1:4197");
    await page.waitForFunction(() => localStorage.getItem("echo-data-v1"));
    async function prepare(id,pos) {
      await page.evaluate(([id,pos])=>{
        const d=JSON.parse(localStorage.getItem("echo-data-v1"));
        d.currentId=id;
        Object.assign(d.settings,{modelVoice:false,pronunciation:false,autoPlay:false});
        d.texts.find(t=>t.id===id).pos=pos;
        const next=d.texts.find(t=>t.id==="workshop-bank-2");
        next.pos=6;
        next.best[5]="4+";
        localStorage.setItem("echo-data-v1",JSON.stringify(d));
      },[id,pos]);
      await page.reload();
      await tab(1);
      assert.equal(await page.locator(".next-lesson").count(),0);
    }
    await prepare("workshop-bank-1",9);
    await button("自动跟读").click();
    await page.waitForSelector(".repeat-auto");
    await shot("next121");
    const first=(await saved()).texts.find(t=>t.id==="workshop-bank-2").body.split("\n")[0];
    await page.click(".next-lesson");
    await page.waitForFunction(()=>window.calls.length>=4);
    await page.click(".drill-status button");
    const after=await saved();
    assert.equal(after.currentId,"workshop-bank-2");
    assert.equal(after.texts.find(t=>t.id===after.currentId).best[5],"4+");
    assert.equal(after.texts.find(t=>t.id==="workshop-bank-1").best[9],"5");
    assert.deepEqual(await page.evaluate(()=>window.calls.slice(2)),[["play",first],["record",first]]);
    await prepare("exec-funding-spread",9);
    await page.setViewportSize({width:320,height:740});
    await page.click(".mic");
    await page.waitForSelector(".next-lesson");
    await shot("next-manual");
    await page.click(".next-lesson");
    await page.waitForTimeout(700);
    const manual=await saved();
    assert.equal(manual.currentId,"exec-funding-lock");
    assert.equal(manual.texts.find(t=>t.id===manual.currentId).pos,0);
    assert.equal(await page.evaluate(()=>window.calls.length),1);
    await prepare("workshop-bank-tone",11);
    await page.click(".mic");
    await page.waitForSelector(".next-lesson");
    assert.match(await page.innerText(".next-lesson"),/返回专题/);
    await page.click(".next-lesson");
    await page.waitForSelector(".texts li");
    assert.equal(await page.locator(".texts li").count(),4);
    assert.match(await page.locator(".texts").innerText(),/银行贷款议价/);
    assert.deepEqual(errors,[]);
    console.log("OK: automatic continuation, manual next, grades retained and topic boundary");
  } finally {
    await browser.close();
    server.httpServer.close();
  }
})().catch(e => {console.error(e); process.exit(1);});
