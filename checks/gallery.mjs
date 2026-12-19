import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 940 } });
const errors = [];
p.on("pageerror", (e) => errors.push(String(e)));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
try {
  await p.goto(pathToFileURL(resolve("index.html")).href);
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: "checks/gallery.png", fullPage: true });
  for (const button of [
    ".item:nth-child(2)",
    "#compare",
    "#compare",
    ".item:nth-child(3)",
    ".item:nth-child(4)",
    ".item:nth-child(5)",
    ".item:nth-child(6)",
    "#all",
  ]) {
    await p.click(button);
    await p.waitForFunction(
      () =>
        document.querySelector("video").currentTime > 0.08 &&
        !document.querySelector("video").paused,
      null,
      { timeout: 6000 },
    );
    console.log(
      button,
      await p.evaluate(() => document.querySelector("video").duration),
    );
    await p.click("#back");
    await p.click("#next");
    await p.click("#speed");
    if (button === "#compare") {
      await p.click("#jump");
      await p.waitForFunction(
        () =>
          Math.floor(document.querySelector("video").currentTime * 30) === 151,
      );
      await p.click("#next");
      assert.match(await p.innerText("#counter"), /152/);
    }
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await p.click(".item:nth-child(3)");
  await p.screenshot({ path: "checks/phone.png", fullPage: true });
  assert(
    await p.evaluate(() => document.body.scrollWidth <= innerWidth),
    "mobile overflow",
  );
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
