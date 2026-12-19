import { chromium } from "playwright";
import { execFileSync as exec } from "node:child_process";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const b = await chromium.launch();
const page = await b.newPage({ viewport: { width: 1920, height: 1080 } });
try {
  await page.goto(pathToFileURL(resolve("studio/base.css")).href);
  await page.setContent(`<style>body{background:#121215;color:#f9f8f1;margin:0;font:500 27px "Helvetica Neue",Arial}h1{font-size:76px;margin:42px 44px 20px;letter-spacing:-4px}.caps{font:23px monospace;letter-spacing:1px;color:#ff7654}section{display:flex;justify-content:space-between;margin:0 44px}hr{border:none;border-top:1px solid #49484c;margin:34px 44px 19px}footer{position:absolute;left:45px;bottom:40px;width:1830px;color:#d0d0d1;display:flex;justify-content:space-between}b{color:#fff;font-size:32px}.right{width:898px}</style>
<h1>Can you catch the 11-frame glitch?</h1>
<section><span>TokenMeter interface study</span><span class="caps">01 &nbsp; / &nbsp; VIDEO TO REMOTION</span></section>
<hr>
<section><b>Original &nbsp; · &nbsp; Flavio Copes</b><b class="right">Rebuilt &nbsp; · &nbsp; React + Remotion</b></section>
<footer><span>Long doc &nbsp; 02.00 s</span><span class="caps">Error &nbsp; 05.03 – 05.40 s</span><span>Small chat &nbsp; 08.63 s</span></footer>`);
  await page.screenshot({ path: "work/comparison.png" });
} finally {
  await b.close();
}
exec(
  "ffmpeg",
  [
    "-v",
    "error",
    "-y",
    "-i",
    "work/comparison.png",
    "-i",
    "01_REFERENCE/source.mp4",
    "-i",
    "exports/reference.mp4",
    "-filter_complex",
    "[0:v]loop=loop=-1:size=1:start=0,fps=30,format=yuv420p[bg];[1:v]scale=896:560,setsar=1[orig];[2:v]crop=1728:1080,scale=896:560,setsar=1[copy];[bg][orig]overlay=44:326[left];[left][copy]overlay=980:326:shortest=1[v]",
    "-map",
    "[v]",
    "-map",
    "2:a",
    "-c:a",
    "copy",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "15",
    "-pix_fmt",
    "yuv420p",
    "-t",
    "10",
    "-movflags",
    "+faststart",
    "exports/comparison.mp4",
  ],
  { stdio: "inherit" },
);
exec("ffmpeg", [
  "-v",
  "error",
  "-y",
  "-ss",
  "5.2",
  "-i",
  "exports/comparison.mp4",
  "-vf",
  "scale=960:540",
  "-frames:v",
  "1",
  "-q:v",
  "2",
  "exports/comparison.jpg",
]);
