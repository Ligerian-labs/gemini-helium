import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const original = "comparison/runs/02_SVG__gemini-helium-xhigh/dive.svg";
const svg = readFileSync(original, "utf8");
const malformed = "M1425,1010 C1515,965 1615,930 1720,894 C1820,855 1940,862";
const edge =
  "M1355,1080 C1425,1010 1515,965 1615,930 C1720,894 1820,855 1940,862";
assert.equal(svg.split(malformed).length, 2);
assert(svg.includes(edge + " L1940,1080 Z"));
const copy = "comparison/repairs/helium-xhigh-dive.svg";
writeFileSync(copy, svg.replace(malformed, edge));
const browser = await chromium.launch({ channel: "chrome" });
try {
  const log = [];
  for (const path of [original, copy]) {
    const p = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
    });
    const warnings = [];
    p.on("pageerror", (err) => warnings.push(err.message));
    p.on("console", (m) => {
      if (m.type() === "error") warnings.push(m.text());
    });
    await p.goto(pathToFileURL(resolve(path)).href);
    const info = await p.evaluate(() => {
      const svg = document.documentElement;
      svg.pauseAnimations();
      svg.setCurrentTime(3.8);
      return {
        tracks: svg.querySelectorAll("animate,animateMotion,animateTransform")
          .length,
        groupIds: svg.querySelectorAll("g[id]").length,
      };
    });
    await p.screenshot();
    log.push({ path, ...info, warnings });
    await p.close();
  }
  assert(log[0].warnings.some((w) => w.includes("Expected number")));
  assert.equal(log[0].tracks, log[1].tracks);
  assert.equal(log[0].groupIds, log[1].groupIds);
  assert.deepEqual(log[1].warnings, []);
  writeFileSync(
    "comparison/repairs/checks.json",
    JSON.stringify(log, null, 2) + "\n",
  );
  console.log("Seabed path fixed in separate copy", log[1]);
} finally {
  await browser.close();
}
