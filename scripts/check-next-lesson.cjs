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
        PluginHeaders: [{ name:"EchoDisplay", methods:[{name:"keepScreenOn",rtype:"promise"}] }, ...["App","EchoSpeech"].map(name => ({ name, methods:
          "addListener removeListener available stopSpeaking listen speak cancel stop prefetch playRecording".split(" ").map(name => ({ name, rtype:name==="addListener"?"callback":"promise" })) }))],
        nativeCallback: (_,method,opts,cb)=>{
          if(method==="addListener" && opts.eventName==="state")window.stateChanged=cb;
          return "test-id";
        },
        nativePromise: async (_, method, opts) => {
          if (method === "keepScreenOn") window.screenSetting = opts.enabled;
          if (method === "speak") {
            window.calls.push(["play", opts.text]);
            window.lastModel=[opts.volume,opts.rate];
          }
          if(method==="playRecording")window.calls.push(["take",opts.volume]);
          if(method==="stop")window.finishShadow?.();
          if (method === "listen") {
            window.calls.push(["record", opts.prompt]);
            if(opts.shadow){
              if(window.rejectShadow)throw new Error("请连接耳机");
              window.stateChanged({state:"ready"});
              await new Promise(resolve=>window.finishShadow=resolve);
              window.stateChanged({state:"processing"});
            }
            return {duration:window.sampleSeconds, matches:[window.transcript || (window.wrong ? "No deal." : opts.prompt)], route:"builtin", lang:"en-US", takeId:String(window.calls.length)};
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
    // Recreate the actual score states. Checking only unscored text misses the layout collision.
    const layoutFailures=[];
    const verifyFlow=async sel=>{
      const result=await page.locator(sel).evaluate(p=>{
        const bounds=p.getBoundingClientRect();
        const words=[...p.querySelectorAll(".w")].map(w=>w.getBoundingClientRect());
        const ordered=words.every((w,i)=>!i || w.top>=words[i-1].bottom-3 ||
          (Math.abs(w.top-words[i-1].top)<4 && w.left>=words[i-1].right-2));
        return {width:p.clientWidth,total:p.scrollWidth,display:getComputedStyle(p).display,
          fits:words.every(w=>w.left>=bounds.left-1 && w.right<=bounds.right+1),ordered};
      });
      if (!result.fits || !result.ordered || result.total>result.width+1 || result.display==="flex") layoutFailures.push([sel,result]);
    };
    for(const [pos,said] of [[5,"Sucks for your patience."],[9,"Will make up for the delay."]]){
      await prepare("w1-sorry",pos);
      await page.evaluate(s=>{window.transcript=s;window.sampleSeconds=2;},said);
      await page.click(".mic");
      await page.waitForSelector(".sentence .w small");
      for (const width of [320,360,390,430]) {
        await page.setViewportSize({width,height:width*2});
        await verifyFlow(".sentence");
        if(width===360)await shot("guide-scored-"+pos);
      }
    }
    await prepare("w1-closing",0);
    await button("整篇连读").click();
    await page.evaluate(()=>{window.transcript=document.querySelector(".readall .guide-text").textContent;window.sampleSeconds=22});
    await button("开始整篇连读").click();
    await page.waitForSelector(".readall .readall-result");
    assert.equal(await page.locator(".readall-text .w").count(),48);
    for (const width of [320,360,390,430]) {
      await page.setViewportSize({width,height:width*2});
      await verifyFlow(".readall-text p");
      if(width===360)await shot("guide-scored-passage");
    }
    await button("返回逐句").click();
    console.log("Scored layout issues:",JSON.stringify(layoutFailures));
    assert.deepEqual(layoutFailures,[]);
    console.log("PASS both apology lines and 48-word closing at four widths");
    await prepare("w1-money",0);
    const select = async (scope, name) => {
      await page.click(scope+" .guide-picker");
      await page.locator("dialog[open] .guide-option").filter({hasText:name}).click();
    };
    const fits = async (selector) => {
      const widths=await page.locator(selector).evaluateAll(els=>els.map(el=>[el.clientWidth,el.scrollWidth]));
      assert.ok(widths.length && widths.every(([w,s])=>w>0 && s<=w+1),selector+JSON.stringify(widths));
    };
    await select(".ph","精读");
    await page.locator(".sentence .syllable").first().waitFor();
    const hints = root => page.locator(root+" .stress,"+root+" .syllable").allTextContents();
    const one = await hints(".sentence");
    assert.ok(one.includes("thou") && one.includes("ten"));
    await page.locator(".sentence .w").filter({hasText:"thousand"}).click();
    await page.locator(".sheet .ipa").waitFor();
    await page.keyboard.press("Escape");
    await page.reload();
    await page.locator(".sentence.detail").waitFor();
    // Intrinsic flex sizing must never break "comes" or "to" inside a chunk.
    for (const width of [320,360,390,430]) {
      await page.setViewportSize({width,height:width*2});
      await fits(".sentence-card,.sentence,.sentence .w");
      assert.equal(await page.locator(".sentence .w>span").evaluateAll(spans=>
        spans.every(s=>s.getBoundingClientRect().height < 1.2*parseFloat(getComputedStyle(s).lineHeight))),true);
      if (width===390) await shot("guide-single");
    }
    await button("整篇连读").click();
    assert.deepEqual(await hints(".guide-line:first-child"),one);
    assert.equal(await page.locator(".readall [aria-label='听示范']").count(),1);
    assert.equal(await page.locator(".readall .guide-line").count(),10);
    for (const width of [320,360,390,430]) {
      await page.setViewportSize({width,height:width*2});
      await fits(".readall,.readall-text,.readall-text p,.readall .dock,.readall .screen-head");
      await shot("guide-"+width);
      assert.ok(await page.locator(".readall .mic").evaluate(el=>{
        const box=el.getBoundingClientRect();
        return box.bottom<=innerHeight && box.top>=0 && el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2));
      }));
    }
    await page.setViewportSize({width:320,height:640});
    await page.locator(".readall-text p").evaluate(el=>el.style.fontSize="23px");
    await fits(".readall,.readall-text,.readall-text p,.readall .dock");
    await page.locator(".readall-text p").evaluate(el=>el.style.removeProperty("font-size"));
    await page.setViewportSize({width:390,height:844});
    await page.click(".readall .guide-picker");
    await shot("guide-modes");
    await page.keyboard.press("Escape");
    await page.locator(".readall .guide-picker").waitFor();
    await select(".readall","自然");
    assert.equal(await page.locator(".readall .stress,.readall .syllable,.readall i").count(),0);
    const passage=await page.locator(".readall-text p").textContent();
    assert.equal(passage.split(/\s+/).length,53);
    await shot("guide-plain");
    await select(".readall","跟读");
    assert.equal(await page.locator(".readall .syllable").count(),0);
    assert.ok(await page.locator(".readall .stress").count()>0);
    await shot("guide-rhythm");
    await page.evaluate(()=>window.calls=[]);
    await button("听示范").click();
    await page.waitForFunction(()=>window.calls.length===10 && !document.querySelector(".readall .go"));
    assert.equal(await page.evaluate(()=>window.calls.every(([kind])=>kind==="play")),true);
    await page.evaluate(()=>{ window.wrong=true; window.sampleSeconds=12; });
    await button("开始整篇连读").click();
    await page.locator(".readall-text .missed").first().waitFor();
    await select(".readall","精读");
    assert.equal(await page.locator(".readall .missed").count(),0);
    await select(".readall","评分");
    assert.ok(await page.locator(".readall .missed").count()>0);
    await button("返回逐句").click();
    await page.locator(".sentence.detail").waitFor();
    await page.evaluate(()=>{window.wrong=false; window.sampleSeconds=undefined;});
    console.log("PASS word lookup, persisted cues, 320-430px layouts, whole playback, isolated score and back");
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
    // Start just below the daily threshold, then add one take and a whole-text reading.
    await prepare("workshop-bank-1",0);
    await page.setViewportSize({ width:320, height:740 });
    const day = await page.evaluate(() => {
      const d=JSON.parse(localStorage.getItem("echo-data-v1"));
      const key = new Date().toLocaleDateString("sv-SE");
      d.readingMs = {[key]:599000};
      localStorage.setItem("echo-data-v1",JSON.stringify(d));
      return key;
    });
    await page.reload();
    await page.locator(".reading-clock").filter({hasText:"09:59"}).waitFor();
    await page.evaluate(() => window.sampleSeconds = 1.25);
    await page.click(".mic");
    await page.locator(".reading-clock").filter({hasText:"基本"}).waitFor();
    assert.equal((await saved()).readingMs[day],600250);
    await button("整篇连读").click();
    await page.evaluate(() => window.sampleSeconds = 31.75);
    await button("开始整篇连读").click();
    const bar = page.locator(".readall .reading-clock");
    await bar.filter({hasText:"10:32"}).waitFor();
    await bar.click();
    await page.locator(".reading-sheet").waitFor();
    assert.equal(await page.locator(".reading-sheet li").count(),7);
    assert.equal(await page.locator(".reading-sheet li[aria-current=date] b").innerText(),"10:32");
    assert.equal(await page.locator(".reading-sheet").evaluate(el => el.scrollWidth <= el.clientWidth),true);
    await button("关闭时长统计").click();
    await button("返回逐句").click();
    await page.reload();
    await page.locator(".reading-clock").filter({hasText:"10:32"}).waitFor();
    assert.equal((await saved()).readingMs[day],632000);
    console.log("PASS daily threshold, whole-text addition, seven rows, small viewport and reload");
    assert.equal(await page.evaluate(() => window.screenSetting), true);
    await tab(5);
    const display = page.getByRole("switch", {name:/屏幕常亮/});
    await display.click();
    await page.waitForFunction(() => window.screenSetting === false &&
      JSON.parse(localStorage.getItem("echo-data-v1")).settings.keepScreenOn === false);
    await page.reload();
    await page.waitForFunction(() => window.screenSetting === false);
    await tab(5);
    await display.click();
    await page.waitForFunction(() => window.screenSetting === true);
    console.log("PASS screen-on default, opt-out, persistence and re-enable");
    await page.getByRole("slider",{name:"示范音量"}).press("ArrowRight");
    await page.getByRole("slider",{name:"录音回放音量"}).press("ArrowLeft");
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem("echo-data-v1")).settings.replayVolume===95);
    assert.ok(await page.locator(".level-setting input").first().evaluate(el=>el.clientWidth>210));
    await shot("guide-volume");
    await prepare("exec-funding-fee",1);
    await button("商务重音练习").click();
    const practice=page.locator(".focus-practice");
    await practice.getByText("waive",{exact:true}).first().click();
    assert.equal(await page.locator(".contrast-word").innerText(),"waive");
    await practice.getByText("prepayment",{exact:true}).first().click();
    assert.match(await practice.innerText(),/明确指提前还款/);
    await fits(".sentence,.focus-practice,.tone-switch,.sentence-card");
    await shot("guide-business");
    await page.locator(".tone-switch button").first().click();
    assert.equal(await page.locator(".contrast-word").count(),0);
    await page.evaluate(()=>window.sampleSeconds=3);
    await page.click(".mic");
    await button("原声对比").click();
    await page.waitForSelector(".compare-take:not(.active)");
    const seq=await page.evaluate(()=>window.calls);
    assert.deepEqual(seq.slice(-3).map(t=>t[0]),["play","take","play"]);
    assert.equal(seq.at(-2)[1],95);
    assert.equal(seq.at(-3)[1],seq.at(-1)[1]);
    assert.equal(await page.evaluate(()=>window.lastModel[0]),105);
    console.log("PASS independent persistent volume, selectable business focus, tone change, model/take/model");
    await prepare("w1-closing",0);
    await button("整篇连读").click();
    const totalBefore=(await saved()).readingMs[day];
    await button("循环听").click();
    await page.selectOption(".passage-tools select","0.75");
    await page.setViewportSize({width:320,height:540});
    await page.locator(".readall-text p").evaluate(el=>el.style.fontSize="22px");
    // Enter on the final line, loop to the top and allow playback to advance without any user scrolling.
    await page.locator(".guide-line").last().press("Enter");
    await page.waitForFunction(()=>window.calls.length>=2);
    assert.equal(await page.evaluate(()=>window.lastModel[1]),.75);
    assert.match((await page.evaluate(()=>window.calls[1]))[1],/Anyway/i);
    await page.waitForFunction(()=>window.calls.length>=4 && document.querySelector(".readall").scrollTop>0 &&
      document.querySelector(".current-line").getBoundingClientRect().bottom <= document.querySelector(".readall .dock").getBoundingClientRect().top+1);
    await shot("guide-highlight");
    await button("听示范").click();
    const paused=await page.evaluate(()=>window.calls.slice(-1)[0][1]);
    await button("听示范").click();
    assert.equal(await page.evaluate(()=>window.calls.slice(-1)[0][1]),paused);
    await button("听示范").click();
    await page.setViewportSize({width:320,height:740});
    await page.locator(".readall-text p").evaluate(el=>el.style.removeProperty("font-size"));
    await button("循环听").click();
    await button("影子跟读").click();
    await button("听示范").click();
    await page.waitForSelector(".current-line");
    await button("听示范").click();
    await page.waitForTimeout(500);
    assert.equal(await page.locator(".current-line").count(),0);
    assert.equal((await saved()).readingMs[day],totalBefore);
    await page.evaluate(()=>{window.rejectShadow=true;window.sampleSeconds=8;window.transcript="Anyway, I'd better get going."});
    await button("开始整篇连读").click();
    await page.locator(".readall .error").filter({hasText:"请连接耳机"}).waitFor();
    assert.equal((await saved()).readingMs[day],totalBefore);
    await page.evaluate(()=>window.rejectShadow=false);
    await button("开始整篇连读").click();
    await page.waitForSelector(".current-line,.readall .error");
    assert.equal(await page.locator(".readall .error").allTextContents().then(t=>t.join("")),"");
    assert.equal(await page.evaluate(()=>window.lastModel[1]),.85);
    await page.waitForSelector(".readall-result");
    await page.waitForFunction(([day,total])=>JSON.parse(localStorage.getItem("echo-data-v1")).readingMs[day]===total+8000,[day,totalBefore]);
    const d=(await saved()).readingDetail[day];
    assert.equal(d.shadows,1);assert.equal(d.shadow,8000);
    await page.locator(".readall .compare-take").click();
    await page.locator(".readall .compare-take.active").click();
    const stopped=await page.evaluate(()=>window.calls.length);
    await page.waitForTimeout(550);
    assert.equal(await page.evaluate(()=>window.calls.length),stopped);
    await page.locator(".readall .reading-clock").click();
    await page.waitForSelector(".time-breakdown");
    await fits(".time-breakdown,.reading-sheet");
    await shot("guide-week");
    await button("关闭时长统计").click();
    await button("返回逐句").click();
    console.log("PASS seek, speed, loop, scroll, resume, shadow rejection and recording, stop comparison, mode totals");
    await tab(5);
    await button("恢复默认音量").click();
    await page.waitForFunction(()=>[...document.querySelectorAll(".level-setting input")].every(el=>el.value==="100"));
    assert.deepEqual(errors,[]);
    console.log("OK: automatic continuation, manual next, grades retained and topic boundary");
  } finally {
    await browser.close();
    server.httpServer.close();
  }
})().catch(e => {console.error(e); process.exit(1);});
