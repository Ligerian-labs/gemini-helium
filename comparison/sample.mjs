import { chromium } from "playwright";
import fs from "node:fs";
import { resolve, join } from "node:path";
const keys = process.argv.slice(2);
const b = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=metal"],
});
try {
  for (const key of keys) {
    const page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    const file = join(
      fs.readFileSync("work/bench/" + key + ".cwd", "utf8"),
      "index.html",
    );
    if (!fs.existsSync(file)) {
      await page.close();
      continue;
    }
    await page.route("**/*", (route) =>
      route.request().url() === "https://motion.test/index.html"
        ? route.fulfill({
            contentType: "text/html; charset=utf-8",
            body: fs.readFileSync(file, "utf8"),
          })
        : route.abort(),
    );
    page.on("pageerror", (err) => console.log(key, err.message.slice(0, 170)));
    await page.goto("https://motion.test/index.html");
    await page.evaluate(() => document.fonts.ready);
    for (const time of [2.4, 6.1, 9.3]) {
      await page.evaluate((t) => window.seek(t), time);
      await page.waitForTimeout(100);
      await page.screenshot({
        path: "work/bench/" + key + "-" + time + ".jpg",
        quality: 94,
      });
    }
    await page.close();
  }
} finally {
  await b.close();
}
