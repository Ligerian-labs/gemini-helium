import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const [name, ...times] = process.argv.slice(2);
const b = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
const page = await b.newPage({
  viewport: { width: 1920, height: 1080 },
  reducedMotion: "reduce",
});
page.on("pageerror", console.error);
page.on("console", (m) => {
  if (m.type() === "error") console.error(m.text());
});
try {
  await page.goto(pathToFileURL(resolve(name)).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    if (document.documentElement.tagName === "svg") {
      let s = document.documentElement;
      s.pauseAnimations();
      window.seek = (t) => s.setCurrentTime(t);
    }
  });
  for (const t of times) {
    await page.evaluate(async (t) => {
      window.seek(Number(t));
      // Allow the browser to paint the requested SMIL frame before capture.
      await new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      );
    }, t);
    await page.screenshot({
      path: "checks/" + name.slice(0, 2) + "-" + t + ".png",
    });
  }
} finally {
  await b.close();
}
