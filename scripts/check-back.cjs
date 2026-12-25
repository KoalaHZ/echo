// Test the web back handler on synthetic progress. No Android bridge or production user data.
const { chromium } = require("playwright");
const assert = require("node:assert/strict");

async function main() {
  const { preview } = await import("vite");
  const server = await preview({ preview: { host: "127.0.0.1", port: 4198, strictPort: true } });
  let browser;
  try {
    browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || "/usr/bin/chromium" });
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.setDefaultTimeout(8000);
    await page.goto("http://127.0.0.1:4198");
    await page.waitForFunction(() => localStorage.getItem("echo-data-v1"));
    const back = () => page.keyboard.press("Escape");
    for (const id of ["workshop-bank-2", "exec-funding-lock"]) {
      await page.evaluate(id => {
        const d = JSON.parse(localStorage.getItem("echo-data-v1"));
        d.currentId = id;
        Object.assign(d.settings, { autoPlay: false, modelVoice: false });
        Object.assign(d.texts.find(t => t.id === id), { pos: 4, best: { 2: "4+" } });
        localStorage.setItem("echo-data-v1", JSON.stringify(d));
      }, id);
      await page.reload();
      await page.locator(".tab.on").filter({ hasText: "跟读" }).waitFor();
      await back();
      const current = page.locator("#course-" + id + ".cur");
      await current.waitFor();
      assert.equal(await page.locator(".texts li.cur").count(), 1);
      const box = await current.boundingBox();
      assert.ok(box && box.y >= 0 && box.y < 844, "current lesson should be on screen");
      await current.locator(".text-main").click();
      await page.locator(".tab.on").filter({ hasText: "跟读" }).waitFor();
      await back();
      await current.waitFor();
      await back();
      if (id.startsWith("exec-")) {
        await page.locator(".exec-grid").waitFor();
        await back();
      }
      await page.locator(".exec-link").waitFor();
      const progress = await page.evaluate(() => {
        const d = JSON.parse(localStorage.getItem("echo-data-v1"));
        const t = d.texts.find(t => t.id === d.currentId);
        return [d.currentId, t.pos, t.best[2]];
      });
      assert.deepEqual(progress, [id, 4, "4+"]);
      console.log("PASS course back, reopen, topic list, saved position and score", id);
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser?.close();
    server.httpServer.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
