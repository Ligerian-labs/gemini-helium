import { chromium } from "playwright";
import fs from "node:fs";
import { resolve } from "node:path";
import { spawn, execFileSync as exec } from "node:child_process";
import { once } from "node:events";
import { createHash } from "node:crypto";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
const key = process.argv[2],
  id = Number(key.slice(0, 2));
const root = resolve("comparison"),
  folder = root + "/runs/" + key;
const result = JSON.parse(fs.readFileSync(folder + "/result.json"));
const file = folder + "/" + result.deliverable;
const seconds = id === 4 ? 15 : 10;
const video = root + "/video/" + key + ".mp4";
const frames = root + "/frames/" + key;
const report = { key, seconds, errors: [], external: [] };
fs.mkdirSync("work/bench", { recursive: true });
fs.mkdirSync(root + "/video", { recursive: true });
fs.mkdirSync(frames, { recursive: true });
const hash = (data) => createHash("sha256").update(data).digest("hex");
const save = () =>
  fs.writeFileSync(folder + "/checks.json", JSON.stringify(report, null, 2));
const target = "work/bench/" + key + ".mp4";
const ff = (args) =>
  exec("ffmpeg", ["-hide_banner", "-v", "error", "-y", ...args], {
    stdio: "inherit",
  });
const html = fs.readFileSync(file, "utf8");
if (hash(html) !== result.sha256) throw Error("Different source detected");
if (result.init.model !== result.model) throw Error("Model mismatch");
async function renderReact() {
  if (
    /from\s+["'](?!react["']|remotion["'])|require\s*\(|import\s*\(|fetch\s*\(|XMLHttpRequest/.test(
      html,
    )
  )
    throw Error("Review imports first");
  const entry = folder + "/mount.tsx";
  fs.writeFileSync(
    entry,
    `import React from "react";import {registerRoot,Composition} from "remotion";import {TokenMeter} from "./TokenMeter";
const Root=()=> <Composition id="Test" component={TokenMeter} width={1920} height={1080} fps={30} durationInFrames={300}/>;registerRoot(Root);`,
  );
  try {
    exec(
      "node_modules/.bin/tsc",
      [
        "--ignoreConfig",
        "--noEmit",
        "--strict",
        "--target",
        "ES2022",
        "--module",
        "ESNext",
        "--moduleResolution",
        "bundler",
        "--jsx",
        "react-jsx",
        "--skipLibCheck",
        entry,
      ],
      { encoding: "utf8" },
    );
    report.typecheck = true;
  } catch (e) {
    report.typecheck = false;
    fs.writeFileSync(folder + "/types.txt", String(e.stdout || e.stderr));
  }
  const serveUrl = await bundle({ entryPoint: entry, publicDir: null });
  const exe = resolve(
    process.env.HOME,
    "Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell",
  );
  const cfg = {
    serveUrl,
    browserExecutable: fs.existsSync(exe) ? exe : undefined,
    timeoutInMilliseconds: 90000,
  };
  const composition = await selectComposition({ ...cfg, id: "Test" });
  await renderMedia({
    ...cfg,
    composition,
    concurrency: 3,
    outputLocation: target,
    codec: "h264",
    imageFormat: "png",
    crf: 15,
    colorSpace: "bt709",
  });
}
async function renderPage() {
  const svg = id === 2;
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    args: [
      "--use-angle=metal",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
    ],
  });
  const ctx = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    serviceWorkers: "block",
  });
  const page = await ctx.newPage();
  const url = "https://motion.test/" + result.deliverable;
  await ctx.route("**/*", (route) => {
    if (route.request().url() === url)
      return route.fulfill({
        status: 200,
        body: html,
        contentType: svg ? "image/svg+xml" : "text/html; charset=utf-8",
      });
    if (!route.request().url().endsWith("favicon.ico"))
      report.external.push(route.request().url().slice(0, 150));
    return route.abort();
  });
  page.on("pageerror", (err) => {
    if (report.errors.length < 6) report.errors.push(String(err).slice(0, 500));
  });
  page.on("console", (m) => {
    if (
      m.type() === "error" &&
      report.errors.length < 6 &&
      !m.text().includes("ERR_FAILED")
    )
      report.errors.push(m.text().slice(0, 500));
  });
  try {
    await page.goto(url, { waitUntil: "load", timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    const cdp = await ctx.newCDPSession(page);
    const shot = async (format = "png") =>
      Buffer.from(
        (
          await cdp.send("Page.captureScreenshot", {
            format,
            ...(format === "jpeg" ? { quality: 97 } : {}),
            fromSurface: true,
            captureBeyondViewport: false,
          })
        ).data,
        "base64",
      );
    const at = async (t) => {
      await page.evaluate((t) => {
        if (document.documentElement.tagName.toLowerCase() === "svg") {
          const s = document.documentElement;
          s.pauseAnimations();
          s.setCurrentTime(t);
        } else window.seek(t);
      }, t);
    };
    report.info = await page.evaluate(() => ({
      w: innerWidth,
      h: innerHeight,
      seek: typeof window.seek === "function",
      svg: document.documentElement.tagName === "svg",
      smil: document.querySelectorAll("animate,animateTransform,animateMotion")
        .length,
      groups: document.querySelectorAll("g[id]").length,
      canvases: Array.from(document.querySelectorAll("canvas")).map((c) => [
        c.width,
        c.height,
      ]),
      parseError: document
        .querySelector("parsererror")
        ?.innerText?.slice(0, 100),
    }));
    save();
    const a = await shot();
    await page.waitForTimeout(540);
    const b = await shot();
    report.autoMotion = hash(a) !== hash(b);
    if (!report.info.svg && !report.info.seek) throw Error("No seek function");
    const probe = id === 4 ? 7.4 : 3.74;
    await at(probe);
    await page.waitForTimeout(110);
    const anchor = await shot();
    await page.waitForTimeout(330);
    const paused = await shot();
    await at(0.51);
    await shot();
    await at(probe);
    await page.waitForTimeout(100);
    const repeated = await shot();
    report.frozen = hash(anchor) === hash(paused);
    report.repeatable = hash(anchor) === hash(repeated);
    await at(0);
    const first = await shot();
    await at(seconds);
    const end = await shot();
    report.loopBoundary = hash(first) === hash(end);
    fs.writeFileSync(frames + "/probe.png", anchor);
    fs.writeFileSync(frames + "/first.png", first);
    fs.writeFileSync(frames + "/end.png", end);
    save();
    const encoder = spawn(
      "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        "30",
        "-c:v",
        "mjpeg",
        "-i",
        "-",
        "-vf",
        "scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p",
        "-c:v",
        "libx264",
        "-threads",
        "4",
        "-preset",
        "veryfast",
        "-crf",
        "15",
        "-colorspace",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_trc",
        "bt709",
        "-movflags",
        "+faststart",
        target,
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    const done = once(encoder, "close");
    try {
      for (let f = 0; f < seconds * 30; f++) {
        await at(f / 30);
        const data = await shot("jpeg");
        if (!encoder.stdin.write(data)) await once(encoder.stdin, "drain");
        if (f % 100 === 0) console.log(key, f);
      }
    } finally {
      encoder.stdin.end();
    }
    if ((await done)[0] !== 0) throw Error("FFmpeg failed");
  } finally {
    await browser.close();
  }
}
try {
  if (id === 1) await renderReact();
  else await renderPage();
  fs.renameSync(target, video);
  const sample = [0, 5.2, 3.8, 4.6, 8.2, 6][id];
  ff([
    "-ss",
    String(sample),
    "-i",
    video,
    "-frames:v",
    "1",
    "-vf",
    "scale=960:540",
    "-q:v",
    "2",
    frames + "/poster.jpg",
  ]);
  const select =
    id === 1
      ? "select='eq(n,0)+eq(n,60)+eq(n,150)+eq(n,151)+eq(n,161)+eq(n,162)+eq(n,258)+eq(n,259)+eq(n,299)'"
      : "fps=9/" + seconds;
  ff([
    "-i",
    video,
    "-vf",
    select + ",scale=480:270,tile=3x3",
    "-q:v",
    "2",
    "-frames:v",
    "1",
    frames + "/sheet.jpg",
  ]);
  const info = JSON.parse(
    exec("ffprobe", [
      "-v",
      "error",
      "-select_streams",
      "v",
      "-show_entries",
      "stream=nb_frames,width,height,duration,r_frame_rate",
      "-of",
      "json",
      video,
    ]),
  ).streams[0];
  report.video = info;
  report.ok =
    Number(info.nb_frames) === seconds * 30 &&
    info.width === 1920 &&
    info.height === 1080;
  console.log(JSON.stringify(report));
} catch (e) {
  report.failure = e.message.slice(0, 800);
  console.error(e);
  process.exitCode = 1;
} finally {
  save();
}
