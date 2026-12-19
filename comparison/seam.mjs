import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const { models } = JSON.parse(readFileSync("comparison/studies.json"));
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--use-angle=metal"],
});
const decode = (data) =>
  execFileSync(
    "ffmpeg",
    [
      "-nostdin",
      "-v",
      "error",
      "-i",
      "pipe:0",
      "-frames:v",
      "1",
      "-pix_fmt",
      "rgb24",
      "-f",
      "rawvideo",
      "-",
    ],
    { input: data, maxBuffer: 8e6 },
  );
function diff(a, b) {
  let sum = 0,
    pixel = 0;
  for (let i = 0; i < a.length; i += 3) {
    const value =
      Math.abs(a[i] - b[i]) +
      Math.abs(a[i + 1] - b[i + 1]) +
      Math.abs(a[i + 2] - b[i + 2]);
    sum += value;
    if (value) pixel++;
  }
  return { pixels: pixel, mae: sum / a.length };
}
try {
  for (const [model] of models) {
    const folder = "comparison/runs/02_SVG__" + model;
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
    });
    await page.goto(pathToFileURL(resolve(folder, "dive.svg")).href);
    const frame = async (t) => {
      await page.evaluate((t) => {
        const svg = document.documentElement;
        svg.pauseAnimations();
        svg.setCurrentTime(t);
      }, t);
      return decode(await page.screenshot());
    };
    const f0 = await frame(0),
      f1 = await frame(1 / 30),
      f299 = await frame(299 / 30),
      last = await frame(9.9999);
    const stats = {
      firstStep: diff(f0, f1),
      seamStep: diff(f299, f0),
      justBeforeLoop: diff(last, f0),
    };
    writeFileSync(folder + "/seam.json", JSON.stringify(stats, null, 2) + "\n");
    console.log(model, stats);
    await page.close();
  }
} finally {
  await browser.close();
}
