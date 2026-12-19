import { execFileSync as exec } from "node:child_process";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
const items = {
  reference: 10,
  dive: 10,
  hush: 10,
  attention: 15,
  comparison: 10,
  eclipse: 10,
  showreel: 55,
};
for (const [id, duration] of Object.entries(items)) {
  const file = "exports/" + id + ".mp4";
  assert(existsSync(file), file + " must be rendered");
  const streams = JSON.parse(
    exec("ffprobe", ["-v", "error", "-show_streams", "-of", "json", file]),
  ).streams;
  const video = streams.find((s) => s.codec_type === "video");
  assert.deepEqual(
    [video.width, video.height, video.r_frame_rate, +video.nb_frames],
    [1920, 1080, "30/1", 30 * duration],
  );
  assert(
    streams.some((s) => s.codec_type === "audio" && s.sample_rate === "48000"),
  );
  exec("ffmpeg", ["-v", "error", "-xerror", "-i", file, "-f", "null", "-"]);
  console.log(id, video.nb_frames, "frames OK");
}
const svg = readFileSync("02_SVG/dive.svg", "utf8");
assert(!/<script|<image|https:\/\//.test(svg));
assert(
  !/source\.mp4|<Video|<img/.test(
    readFileSync("01_REFERENCE/TokenMeter.tsx", "utf8"),
  ),
);
for (const [file, x, y] of [
  ["01_REFERENCE/source.mp4", 937, 27],
  ["exports/reference.mp4", 1361, 36],
  ["exports/comparison.mp4", 702, 343],
  ["exports/comparison.mp4", 1638, 343],
  ["exports/showreel.mp4", 1361, 36],
]) {
  const pixels = exec("ffmpeg", [
    "-v",
    "error",
    "-i",
    file,
    "-frames:v",
    "300",
    "-vf",
    "crop=100:20:" + x + ":" + y + ",scale=1:1:flags=area,format=rgb24",
    "-f",
    "rawvideo",
    "-",
  ]);
  const red = [];
  for (let i = 0; i < 300; i++)
    if (pixels[i * 3] - pixels[i * 3 + 1] > 85) red.push(i);
  assert.deepEqual(
    red,
    Array.from({ length: 11 }, (_, i) => 151 + i),
    file + " / banner check " + x + " " + red.join(","),
  );
  console.log(file, x, "frames 151–161 verified");
}
exec(process.execPath, [
  "checks/preview.mjs",
  "02_SVG/dive.svg",
  "0",
  "3",
  "10",
]);
assert(
  readFileSync("checks/02-0.png").equals(readFileSync("checks/02-10.png")),
  "The SVG must return to the same image at ten seconds",
);
assert(
  !readFileSync("checks/02-0.png").equals(readFileSync("checks/02-3.png")),
);
console.log("SVG loop and motion verified");
