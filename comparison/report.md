# Helium vs Neon in creative coding

19 December 2026 · Five briefs · Three model settings · 15 separate Antigravity conversations

[Open the synchronized player](index.html) · [Watch the 55-second comparison](comparison.mp4) · [Download the CSV](../briefs/scorecard.csv) · [Read the method](METHOD.md)

Start with Helium High for matching footage or building an SVG loop. I would use XHigh for a technical explainer with editable math or for a cinematic shader, and Neon High for the Hush launch film. Fourteen sessions finished normally. Neon’s WebGL session timed out, but its saved HTML rendered the full shot.

## At a glance

| Brief | Helium High | Helium XHigh | Neon High | Pick |
|---|---:|---:|---:|---|
| [Video to Remotion](index.html#01_REFERENCE) | 5 / 5 | 4 / 5 | 4 / 5 | Helium High |
| [Animated SVG](index.html#02_SVG) | 5 / 5 | 5 / 5 | 4 / 4 | Helium High |
| [Product launch](index.html#03_PRODUCT) | 4 / 4 | 5 / 4 | 5 / 5 | Neon High |
| [Technical explainer](index.html#04_ATTENTION) | 4 / 4 | 4 / 5 | 5 / 5 | Helium XHigh |
| [Cinematic WebGL](index.html#05_WEBGL) | 5 / 5 | 5 / 5 | 3 / 4 | Helium XHigh |

Each cell gives **visual quality / timing**, both out of five. These are editorial judgments from one run per setting. The pick also considers the brief, code and runtime. A higher visual score alone need not win. The Codex reference films were excluded.

## What was measured

Each model received the same prompt and inputs for its study. The last saved source of each session was archived before capture. Neon’s WebGL continuation reached the 20-minute time limit. Its CLI status is ERROR and its render passed. All 15 files produced the required frame counts. The nine reference, attention and WebGL conversations resumed after a stop. The model, conversation and working directory stayed the same. No run received creative feedback or corrections. Only the six uninterrupted runs have comparable wall times.

| Uninterrupted brief | Helium High | Helium XHigh | Neon High |
|---|---:|---:|---:|
| Animated SVG | 423 s | 543 s | 711 s |
| Product launch | 221 s | 409 s | 571 s |

Times include the model’s own tool calls and queueing during concurrent runs. The shared account went from 61% to 56% remaining for the week and from 96% to 80% for the five-hour window. Concurrent use can affect both numbers. Individual quota changes are unavailable.

## Review by brief

### 01 · Video to Remotion — TokenMeter

All three caught the 11-frame error and the $999 price. High came closest to the source across 300 frames. For an editable calculator with prices derived from inputs, XHigh offers a useful trade-off.

[Compare the clips](index.html#01_REFERENCE) · [Exact prompt](runs/01_REFERENCE__gemini-helium-high/prompt.txt)

- **Helium High** · 5 / 5 · 31.6 kB · SSIM 0.913 · 11/11 alert frames · TS passed. The header, chart and spacing stay closest to the original. Four clean cuts preserve the glitch and recovery. Each state stores its own demo values, so changing a rate means editing several rows. [Source](runs/01_REFERENCE__gemini-helium-high/TokenMeter.tsx) · [Video](video/01_REFERENCE__gemini-helium-high.mp4) · [Frames](frames/01_REFERENCE__gemini-helium-high/sheet.jpg)
- **Helium XHigh** · 4 / 5 · 38.9 kB · SSIM 0.884 · 11/11 alert frames · TS passed. A clear keyframe table separates the temporary price override from calculated costs. The header stops at the design edges and several controls shift slightly, lowering the visual match. [Source](runs/01_REFERENCE__gemini-helium-xhigh/TokenMeter.tsx) · [Video](video/01_REFERENCE__gemini-helium-xhigh.mp4) · [Frames](frames/01_REFERENCE__gemini-helium-xhigh/sheet.jpg)
- **Neon High** · 4 / 5 · 42.8 kB · SSIM 0.813 · 11/11 alert frames · TS passed. The timeline and pricing functions are easy to extend. The alert lands exactly, but the chart, icons and bottom panel sit farther from their positions in the source. [Source](runs/01_REFERENCE__gemini-4-neon-high/TokenMeter.tsx) · [Video](video/01_REFERENCE__gemini-4-neon-high.mp4) · [Frames](frames/01_REFERENCE__gemini-4-neon-high/sheet.jpg)

All three passed strict TypeScript checking, rebuilt the controls as editable React and caught the transitions at frames 60, 151, 162 and 259. Each showed the $999.00 price with the red error for exactly 11 frames, or 367 ms. Average structural similarity against [the original](../01_REFERENCE/source.mp4) was 0.91282, 0.88385 and 0.81319 respectively. One source was provided and local frame extraction was allowed. This tests an agent workflow with tools. It cannot establish default API video recall.

### 02 · Animated SVG — Deep sea

High pairs a readable silhouette with a convincing bell contraction and delayed tentacle motion. All 870 tracks close on their starting values. XHigh adds intricate light and foliage, with one broken outline in the original.

[Compare the clips](index.html#02_SVG) · [Exact prompt](runs/02_SVG__gemini-helium-high/prompt.txt)

- **Helium High** · 5 / 5 · 851.8 kB · 99 groups · 870 SMIL tracks. The searchlight leads straight to the glowing bell. Fine tendrils lag behind each pulse, and the large kelp shapes frame the encounter without hiding the sub. All 870 tracks close. [Source](runs/02_SVG__gemini-helium-high/dive.svg) · [Video](video/02_SVG__gemini-helium-high.mp4) · [Frames](frames/02_SVG__gemini-helium-high/sheet.jpg)
- **Helium XHigh** · 5 / 5 · 1080.8 kB · 180 groups · 939 SMIL tracks · 1 path error. The strongest shafts of light and most detailed foliage. All 939 tracks close. Chrome drops part of a seabed stroke because one Bézier command is incomplete. A separate download fixes that stroke. [Source](runs/02_SVG__gemini-helium-xhigh/dive.svg) · [Video](video/02_SVG__gemini-helium-xhigh.mp4) · [Frames](frames/02_SVG__gemini-helium-xhigh/sheet.jpg)
- **Neon High** · 4 / 4 · 727.3 kB · 62 groups · 285 SMIL tracks. The finely drawn sub and broad pink bell read well against an open sea. Three fish layers wrap across repeated artwork. The loop looks continuous, although those three translations reset to different values. [Source](runs/02_SVG__gemini-4-neon-high/dive.svg) · [Video](video/02_SVG__gemini-4-neon-high.mp4) · [Frames](frames/02_SVG__gemini-4-neon-high/sheet.jpg)

| SVG | Tracks with equal first and last values | Different pixels at 0 and 10 s | Browser errors |
|---|---:|---:|---:|
| Helium High | 870 / 870 | 120 / 2,073,600 | 0 |
| Helium XHigh | 939 / 939 | 2 / 2,073,600 | 1 |
| Neon High | 282 / 285 | 2 / 2,073,600 | 0 |

All tracks last ten seconds and repeat indefinitely. All three SVGs use native SMIL without scripts or external links. Neon moves three schools of fish by one pattern width, so their translation values reset even though the artwork appears continuous. For all three clips, mean absolute RGB change from frame 299 to 0 was smaller than from 0 to 1. Chrome returned small raster differences at exactly ten seconds. Helium High and Neon also differed at a repeated sample, so the browser snapshots are not bit-identical. See seam.json and svg-checks.json in each run.

Chrome flagged an incomplete cubic command at line 729 in the original XHigh SVG. The [repaired copy](repairs/helium-xhigh-dive.svg) traces the existing seabed edge. It passed the [browser check](repairs/checks.json) with all 939 tracks and 180 named groups. Only the untouched original was scored and filmed.

### 03 · Product launch — Hush

Neon gives each kind of noise a distinct graphic treatment, then makes the cleanup easy to follow. XHigh builds the most convincing editor. High delivered a clear first cut in just under four minutes.

[Compare the clips](index.html#03_PRODUCT) · [Exact prompt](runs/03_PRODUCT__gemini-helium-high/prompt.txt)

- **Helium High** · 4 / 4 · 68.6 kB · Autoplay · Freeze · Reseek. A compact edit with a clear click and a restrained final mark. The repeated waveform lobes feel stylized. The comparison sweeps through center quickly, giving the viewer less time to read both states. [Source](runs/03_PRODUCT__gemini-helium-high/index.html) · [Video](video/03_PRODUCT__gemini-helium-high.mp4) · [Frames](frames/03_PRODUCT__gemini-helium-high/sheet.jpg)
- **Helium XHigh** · 5 / 4 · 90.0 kB · Autoplay · Freeze · Reseek. The irregular peaks, spectrum and moving noise floor make the editor feel real. Strong contrast carries into the final wipe. Some fine labels and status changes compete with the click. [Source](runs/03_PRODUCT__gemini-helium-xhigh/index.html) · [Video](video/03_PRODUCT__gemini-helium-xhigh.mp4) · [Frames](frames/03_PRODUCT__gemini-helium-xhigh/sheet.jpg)
- **Neon High** · 5 / 5 · 78.8 kB · Autoplay · Freeze · Reseek. Hum, hiss and static each get their own moving texture. The orange noise visibly recedes from the waveform, a centered wipe makes the change legible, and the logo gets a clean hold. [Source](runs/03_PRODUCT__gemini-4-neon-high/index.html) · [Video](video/03_PRODUCT__gemini-4-neon-high.mp4) · [Frames](frames/03_PRODUCT__gemini-4-neon-high/sheet.jpg)

### 04 · Technical explainer — Self-attention

XHigh makes the arithmetic editable and shows why “boat” changes the meaning of “bank.” Neon is easier to read at 720p. Its scores and weights are supplied separately from the query and key bars.

[Compare the clips](index.html#04_ATTENTION) · [Exact prompt](runs/04_ATTENTION__gemini-helium-high/prompt.txt)

- **Helium High** · 4 / 4 · 56.9 kB · Autoplay · Freeze · Reseek. The example links “it” to “key” with a computed 58% weight. The flow into the sum is easy to trace. Six columns and four small feature readouts take time to parse at 720p. [Source](runs/04_ATTENTION__gemini-helium-high/index.html) · [Video](video/04_ATTENTION__gemini-helium-high.mp4) · [Frames](frames/04_ATTENTION__gemini-helium-high/sheet.jpg)
- **Helium XHigh** · 4 / 5 · 68.9 kB · Autoplay · Freeze · Reseek. Five word columns lead from query products to a 60% weight on “boat.” The before and after bars resolve the ambiguity. The full computation is connected, though secondary labels are small. [Source](runs/04_ATTENTION__gemini-helium-xhigh/index.html) · [Video](video/04_ATTENTION__gemini-helium-xhigh.mp4) · [Frames](frames/04_ATTENTION__gemini-helium-xhigh/sheet.jpg)
- **Neon High** · 5 / 5 · 64.0 kB · Autoplay · Freeze · Reseek. The strongest 720p explanation, with plain-language captions and a clear 82% river-plus-flooded cue. The final mixture is computed. Changing the query or keys will not recalculate its scores or weights. [Source](runs/04_ATTENTION__gemini-4-neon-high/index.html) · [Video](video/04_ATTENTION__gemini-4-neon-high.mp4) · [Frames](frames/04_ATTENTION__gemini-4-neon-high/sheet.jpg)

Neon’s displayed weights sum to 1 and agree with softmax of its displayed scores after rounding. Its output uses those weights. The upstream query and key bars are illustrative. For “river”, the four stored components give a scaled dot product of 0.845 while the supplied score is 2.2. Changing those bars does not update the scores. Both Helium sources compute scaled dot products, softmax and the weighted sum from the example vectors. The toy features are explanatory choices.

### 05 · Cinematic WebGL — Eclipse

XHigh makes the forward movement easiest to feel. Near rocks slide past distant ridges, broken gold reflections follow the waves, and the sky keeps its stars. High is an excellent warmer alternative.

[Compare the clips](index.html#05_WEBGL) · [Exact prompt](runs/05_WEBGL__gemini-helium-high/prompt.txt)

- **Helium High** · 5 / 5 · 51.9 kB · Autoplay · Freeze · Reseek. A low camera, textured foreground swells and a soft amber corona give the shot real weight. The sharp coastal spires move toward the edges and clear the horizon as the camera advances. [Source](runs/05_WEBGL__gemini-helium-high/index.html) · [Video](video/05_WEBGL__gemini-helium-high.mp4) · [Frames](frames/05_WEBGL__gemini-helium-high/sheet.jpg)
- **Helium XHigh** · 5 / 5 · 51.3 kB · Autoplay · Freeze · Reseek. The dark water separates the bright reflection from the sky. Moving sea stacks, fine rays around the eclipse and distant ridges hold up throughout the shot. The most convincing depth of the three. [Source](runs/05_WEBGL__gemini-helium-xhigh/index.html) · [Video](video/05_WEBGL__gemini-helium-xhigh.mp4) · [Frames](frames/05_WEBGL__gemini-helium-xhigh/sheet.jpg)
- **Neon High** · 3 / 4 · 39.4 kB · Autoplay · Freeze · Reseek · CLI timeout. The water and gold haze work well, but stepped mountain edges and small gaps above peaks distract in motion. The session timed out. The saved HTML still played and returned repeatable frames. [Source](runs/05_WEBGL__gemini-4-neon-high/index.html) · [Video](video/05_WEBGL__gemini-4-neon-high.mp4) · [Frames](frames/05_WEBGL__gemini-4-neon-high/sheet.jpg)

## Rechecking the evidence

The CSV includes exact model IDs, pseudonymous run IDs, prompt and artifact hashes, source sizes, reported tokens, rendered frame counts and execution status. Each run folder contains result.json, checks.json and metrics.json. CLI success means the session completed. Inspect the browser checks separately. The shared meter cannot be apportioned per session.

To remeasure the archived files from the project root without invoking the models, run the commands below. The capture step skips already rendered clips. Each usage.json contains one record per step for recalculating token totals. The public archive excludes private logs.

```sh
python3 -B comparison/render.py
python3 -B comparison/measure.py
python3 -B comparison/audit.py
node comparison/seam.mjs
node comparison/repairs/repair.mjs
python3 -B comparison/report.py
node comparison/montage.mjs
python3 -B comparison/stills.py
node comparison/check.mjs
```
