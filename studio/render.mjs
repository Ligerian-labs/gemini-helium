import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { chromium } from "playwright";
import { mkdirSync, existsSync, renameSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { toneTrack } from "./sound.mjs";

const targets = {
  reference: ["01_REFERENCE/entry.tsx", 10],
  dive: ["02_SVG/dive.svg", 10],
  hush: ["03_PRODUCT/index.html", 10],
  attention: ["04_ATTENTION/index.html", 15],
  eclipse: ["05_WEBGL/index.html", 10],
};
const flags = process.argv.slice(2);
const want = (id) => !flags.length || flags.includes(id);
for (const folder of ["work", "exports", "checks"])
  mkdirSync(folder, { recursive: true });
const ff = (args) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const enc = [
  "-c:v",
  "libx264",
  "-preset",
  "fast",
  "-crf",
  "15",
  "-pix_fmt",
  "yuv420p",
  "-colorspace",
  "bt709",
  "-color_primaries",
  "bt709",
  "-color_trc",
  "bt709",
];
async function capture(id, file, duration, out) {
  if (id === "reference") {
    const serveUrl = await bundle({ entryPoint: file });
    const exe = resolve(
      process.env.HOME,
      "Library/Caches/ms-playwright/chromium_headless_shell-1248/chrome-headless-shell-mac-arm64/chrome-headless-shell",
    );
    const cfg = {
      serveUrl,
      browserExecutable: existsSync(exe) ? exe : undefined,
      timeoutInMilliseconds: 90000,
    };
    const composition = await selectComposition({ ...cfg, id: "TokenMeter" });
    await renderMedia({
      ...cfg,
      composition,
      concurrency: 4,
      outputLocation: out,
      codec: "h264",
      imageFormat: "png",
      crf: 15,
      colorSpace: "bt709",
    });
    return;
  }
  const browser = await chromium.launch({
    args: [
      "--enable-unsafe-swiftshader",
      "--disable-background-timer-throttling",
    ],
  });
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  try {
    await page.goto(pathToFileURL(resolve(file)).href);
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (document.documentElement.tagName === "svg") {
        const svg = document.documentElement;
        svg.pauseAnimations();
        window.seek = (t) => svg.setCurrentTime(t);
      }
    });
    if (errors.length) throw Error(errors.join("\n"));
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
        "png",
        "-i",
        "-",
        "-vf",
        "scale=out_color_matrix=bt709",
        ...enc,
        out,
      ],
      { stdio: ["pipe", "ignore", "inherit"] },
    );
    const done = once(encoder, "close");
    try {
      for (let f = 0; f < duration * 30; f++) {
        const png = await page.evaluate((t) => {
          window.seek(t);
          const c = document.querySelector("canvas[data-capture]");
          return c ? c.toDataURL("image/png").split(",")[1] : null;
        }, f / 30);
        const frame = png
          ? Buffer.from(png, "base64")
          : await page.screenshot({ type: "png", timeout: 45000 });
        if (!encoder.stdin.write(frame)) await once(encoder.stdin, "drain");
        if (f % 60 === 0) console.log(id, f);
        if (errors.length) throw Error(errors.join("\n"));
      }
    } finally {
      encoder.stdin.end();
    }
    if ((await done)[0] !== 0) throw Error("Encoder failed on " + id);
  } finally {
    await browser.close();
  }
}
for (const [id, [file, duration]] of Object.entries(targets)) {
  if (!want(id)) continue;
  const clip = "work/" + id + ".mp4";
  if (!flags.includes("mix")) {
    await capture(id, file, duration, "work/" + id + "-render.mp4");
    renameSync("work/" + id + "-render.mp4", clip);
  }
  toneTrack(id, duration);
  ff([
    "-i",
    clip,
    "-f",
    "f32le",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-i",
    "work/" + id + ".pcm",
    "-c:v",
    "copy",
    "-c:a",
    "aac",
    "-b:a",
    "256k",
    "-movflags",
    "+faststart",
    "work/" + id + "-mix.mp4",
  ]);
  renameSync("work/" + id + "-mix.mp4", "exports/" + id + ".mp4");
  ff([
    "-ss",
    String(
      { dive: 3, reference: 5.2, hush: 4.7, attention: 10, eclipse: 6 }[id],
    ),
    "-i",
    clip,
    "-frames:v",
    "1",
    "-vf",
    "scale=960:540",
    "-q:v",
    "2",
    "exports/" + id + ".jpg",
  ]);
  console.log("Ready", id);
}
if (want("reel")) {
  const list = Object.keys(targets);
  const inputs = list.flatMap((k) => [
    "-i",
    "work/" + k + ".mp4",
    "-f",
    "f32le",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-i",
    "work/" + k + ".pcm",
  ]);
  const chain =
    list.map((_, i) => "[" + i * 2 + ":v][" + (i * 2 + 1) + ":a]").join("") +
    "concat=n=5:v=1:a=1[v][a]";
  ff([
    ...inputs,
    "-filter_complex",
    chain,
    "-map",
    "[v]",
    "-map",
    "[a]",
    ...enc,
    "-c:a",
    "aac",
    "-b:a",
    "256k",
    "-movflags",
    "+faststart",
    "work/showreel.mp4",
  ]);
  renameSync("work/showreel.mp4", "exports/showreel.mp4");
}
