import assert from "node:assert/strict";
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const { tasks, models } = JSON.parse(readFileSync("comparison/studies.json"));
const mp4 = "comparison/comparison.mp4";
const probe = JSON.parse(
  execFileSync("ffprobe", [
    "-v",
    "error",
    "-show_streams",
    "-show_chapters",
    "-of",
    "json",
    mp4,
  ]),
);
const stream = probe.streams.find((s) => s.codec_type === "video");
assert.equal(stream.nb_frames, "1650");
assert.equal(stream.r_frame_rate, "30/1");
assert.equal(stream.width, 3840);
assert.equal(stream.height, 1080);
assert.equal(+stream.duration, 55);
assert.deepEqual(
  probe.chapters.map((c) => Number(c.start_time)),
  [0, 10, 20, 30, 45],
);
console.log(
  "Montage",
  stream.width,
  stream.height,
  stream.nb_frames,
  "frames",
  stream.duration,
  "s",
  probe.chapters.length,
  "chapters",
);
for (const f of [
  mp4,
  ...tasks.flatMap((t) =>
    models.map(([m]) => "comparison/video/" + t.id + "__" + m + ".mp4"),
  ),
]) {
  execFileSync("ffmpeg", [
    "-xerror",
    "-v",
    "error",
    "-i",
    f,
    "-map",
    "0:v",
    "-f",
    "null",
    "-",
  ]);
}
console.log("16 films fully decoded");
const b = await chromium.launch({ channel: "chrome", headless: true });
const p = await b.newPage({ viewport: { width: 1440, height: 980 } });
const errors = [];
const issues = [];
const out = "screenshots/pages";
mkdirSync(out, { recursive: true });
p.on("pageerror", (e) => errors.push(e.message));
p.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text().slice(0, 155));
});
p.on("request", (r) => {
  if (/^https?:/.test(r.url())) errors.push("External request " + r.url());
});
const fileUrl = (f) => pathToFileURL(resolve(f)).href;
async function verifyPage() {
  await p.evaluate(() => document.fonts.ready);
  const links = await p.evaluate(() =>
    [
      ...document.querySelectorAll(
        "a[href],script[src],link[href],video[src],img[src]",
      ),
    ].map((n) => n.href || n.src),
  );
  for (const href of links)
    if (href.startsWith("file:") && !existsSync(fileURLToPath(href)))
      issues.push(href);
  assert(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    "horizontal overflow " + p.url(),
  );
}
async function aligned(n, size = 3) {
  await p.waitForFunction(
    ({ n, size }) => {
      const vs = [...document.querySelectorAll("#panels video")];
      if (!document.querySelector("#source").hidden)
        vs.push(document.querySelector("#source video"));
      return (
        vs.length === size &&
        vs.every(
          (v) =>
            v.readyState >= 2 &&
            !v.seeking &&
            v.paused &&
            Math.floor(v.currentTime * 30) === n,
        )
      );
    },
    { n, size },
    { timeout: 10000 },
  );
}
try {
  await p.goto(fileUrl("comparison/index.html"));
  await aligned(tasks[1].at);
  await p.screenshot({
    path: out + "/desktop.jpg",
    quality: 93,
    fullPage: true,
  });
  for (const [i, t] of tasks.entries()) {
    await p.locator("#tabs button").nth(i).click();
    await aligned(t.at);
    await verifyPage();
    if (i !== 1) {
      await p.screenshot({
        path: out + "/" + t.id + ".jpg",
        quality: 93,
        fullPage: true,
      });
    }
    assert.equal(await p.locator("#reviews article").count(), 3);
    assert.deepEqual(
      await p
        .locator("#panels video")
        .evaluateAll((v) => v.map((n) => n.duration)),
      [t.seconds, t.seconds, t.seconds],
    );
    await p.click("#play");
    await p.waitForFunction(
      () =>
        [...document.querySelectorAll("#panels video")].every(
          (v) => !v.paused && v.currentTime > 0.36,
        ),
      null,
      { timeout: 6500 },
    );
    await p.click("#play");
    const pos = +(await p.inputValue("#scrub"));
    await aligned(pos);
    await p.click("#next");
    await aligned(pos + 1);
    await p.click("#prev");
    await aligned(pos);
    if (!i) {
      await p.click("#toggle");
      for (const f of [60, 151, 162, 259]) {
        await p.click('[data-frame="' + f + '"]');
        await aligned(f, 4);
      }
      await p.click('[data-frame="151"]');
      await aligned(151, 4);
      await p.screenshot({
        path: out + "/reference.jpg",
        quality: 91,
        fullPage: true,
      });
      await p.click("#toggle");
    }
    console.log(t.id, "3 synchronized tracks, playback, seek, stepping OK");
  }
  await p.click("#rate");
  await p.click("#sync");
  await p.waitForFunction(() =>
    [...document.querySelectorAll("#panels video")].every(
      (v) => v.playbackRate === 0.5 && !v.paused && v.currentTime > 0.1,
    ),
  );
  await p.click("#play");
  await p.click("#all summary");
  await p.locator("tbody button").nth(1).click();
  await aligned(tasks[1].at);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.evaluate(() => window.scrollTo(0, 0));
  await verifyPage();
  await p.screenshot({
    path: out + "/mobile.jpg",
    quality: 93,
    fullPage: true,
  });
  assert(
    await p.evaluate(
      () =>
        document.querySelector(".wrap").scrollWidth <=
        document.querySelector(".wrap").clientWidth,
    ),
  );
  await p.goto(fileUrl("comparison/report.html"));
  await verifyPage();
  assert.equal(await p.locator("img").count(), 5);
  assert(
    await p.evaluate(() =>
      [...document.querySelectorAll(".wrap")].every(
        (w) => w.scrollWidth <= w.clientWidth,
      ),
    ),
  );
  await p.screenshot({ path: out + "/report-mobile.jpg", quality: 90 });
  await p.setViewportSize({ width: 1400, height: 960 });
  await verifyPage();
  await p.screenshot({ path: out + "/report.jpg", quality: 93 });
  await p.screenshot({
    path: out + "/report-full.jpg",
    quality: 90,
    fullPage: true,
  });
  for (const [page, name] of [
    ["index.html", "references"],
    ["briefs/index.html", "briefs"],
    ["research.html", "research"],
  ]) {
    await p.goto(fileUrl(page));
    await verifyPage();
    await p.screenshot({
      path: out + "/" + name + ".jpg",
      quality: 90,
      fullPage: true,
    });
  }
  assert.deepEqual(issues, []);
  assert.deepEqual(errors, []);
  console.log(
    "Source clip, speed, restart, report, local links and offline playback passed. No page errors.",
  );
} finally {
  await b.close();
}
