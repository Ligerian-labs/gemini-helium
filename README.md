# Gemini Helium vs Neon

Five motion design briefs, three Gemini settings, 15 independent Antigravity sessions. Compare the same frame across models, play each trio in sync, or inspect the original code and exact prompts.

**[Open the player](https://ligerian-labs.github.io/gemini-helium/comparison/)** · [Screenshot gallery](https://ligerian-labs.github.io/gemini-helium/screenshots/) · [55-second reel](https://ligerian-labs.github.io/gemini-helium/comparison/comparison.mp4) · [Full report](comparison/report.md) · [Scorecard](briefs/scorecard.csv)

[![Three underwater scenes with a submersible and luminous jellyfish, side by side](comparison/frames/02_SVG.jpg)](https://ligerian-labs.github.io/gemini-helium/comparison/#02_SVG)

## Results

Each pair gives **visual quality / timing**, both out of five. These are editorial ratings from one attempt per setting on 19 December 2026. The picks also consider editability and how well the code meets the brief. Select a brief to open its player.

| Brief | Helium High | Helium XHigh | Neon High | Pick |
|---|:---:|:---:|:---:|---|
| [01 · Video to Remotion](https://ligerian-labs.github.io/gemini-helium/comparison/#01_REFERENCE) | 5 / 5 | 4 / 5 | 4 / 5 | **Helium High** |
| [02 · Animated SVG](https://ligerian-labs.github.io/gemini-helium/comparison/#02_SVG) | 5 / 5 | 5 / 5 | 4 / 4 | **Helium High** |
| [03 · Product launch](https://ligerian-labs.github.io/gemini-helium/comparison/#03_PRODUCT) | 4 / 4 | 5 / 4 | 5 / 5 | **Neon High** |
| [04 · Self-attention](https://ligerian-labs.github.io/gemini-helium/comparison/#04_ATTENTION) | 4 / 4 | 4 / 5 | 5 / 5 | **Helium XHigh** |
| [05 · WebGL eclipse](https://ligerian-labs.github.io/gemini-helium/comparison/#05_WEBGL) | 5 / 5 | 5 / 5 | 3 / 4 | **Helium XHigh** |

**All 15 files rendered.** Fourteen sessions finished normally. Neon High hit the 20-minute limit on WebGL, but its saved HTML produced the full shot. Nine sessions resumed after an interruption. Only the SVG and product runs have uninterrupted timings.

[Five briefs](https://ligerian-labs.github.io/gemini-helium/briefs/) · [Method and interruptions](comparison/METHOD.md) · [All run files](comparison/runs/) · [Research notes](https://ligerian-labs.github.io/gemini-helium/research.html) · [All screenshots on GitHub](screenshots/README.md)

## What to look for

### 01 · Can you catch the 11-frame price spike?

[![Three cost calculators showing the red error banner at frame 151](comparison/frames/01_REFERENCE.jpg)](https://ligerian-labs.github.io/gemini-helium/comparison/#01_REFERENCE)

Select **+ Source** and **151 · Error** in the player. Step forward to frame 162 with the arrow keys. All three builds reproduce the $999 price and red banner for exactly 11 frames. Helium High came closest to the source across 300 frames, with mean structural similarity of 0.913. The agents could extract frames with local tools, so this measures a tool-assisted workflow.

[Exact prompt](comparison/runs/01_REFERENCE__gemini-helium-high/prompt.txt) · [Original recording](01_REFERENCE/source.mp4) · [Frame sheets](screenshots/README.md#01--video-to-remotion--tokenmeter)

### 02 · Does the jellyfish loop close?

The [opening comparison](https://ligerian-labs.github.io/gemini-helium/comparison/#02_SVG) shows the same moment in each ten-second SVG. Helium High closes all 870 animation tracks. Chrome drops part of a seabed stroke in XHigh. The [corrected SVG](comparison/repairs/helium-xhigh-dive.svg) is separate from the scored original.

[Exact prompt](comparison/runs/02_SVG__gemini-helium-high/prompt.txt) · [View full-size image](comparison/frames/02_SVG.jpg) · [Loop checks](comparison/METHOD.md#time-limit-and-checks)

### 03 · Hush product launch

[![Three before-and-after waveform wipes in a fictional noise removal tool](comparison/frames/03_PRODUCT.jpg)](https://ligerian-labs.github.io/gemini-helium/comparison/#03_PRODUCT)

Neon High gives hum, hiss and static distinct shapes. Watch the orange noise recede as the wipe crosses the waveform. Helium High finished in 221 seconds, XHigh in 409 and Neon High in 571.

[Exact prompt](comparison/runs/03_PRODUCT__gemini-helium-high/prompt.txt) · [Player screenshot](screenshots/pages/03_PRODUCT.jpg)

### 04 · How context changes a word

[![Three animated diagrams showing attention weights and a weighted sum](comparison/frames/04_ATTENTION.jpg)](https://ligerian-labs.github.io/gemini-helium/comparison/#04_ATTENTION)

Watch how “boat” changes the meaning of “bank” in XHigh. Both Helium builds compute the scores, weights and output from their example vectors. Neon uses supplied scores and weights, so editing its query and key bars will leave those scores unchanged.

[Exact prompt](comparison/runs/04_ATTENTION__gemini-helium-high/prompt.txt) · [Player screenshot](screenshots/pages/04_ATTENTION.jpg)

### 05 · WebGL eclipse

[![Three eclipses over moving water and silhouetted mountains](comparison/frames/05_WEBGL.jpg)](https://ligerian-labs.github.io/gemini-helium/comparison/#05_WEBGL)

Compare the motion of the nearest rocks against the horizon. XHigh makes the camera movement easiest to see. Neon’s saved render shows small gaps above the peaks.

[Exact prompt](comparison/runs/05_WEBGL__gemini-helium-high/prompt.txt) · [Player screenshot](screenshots/pages/05_WEBGL.jpg)

## Inspect the benchmark offline

[Download the repository ZIP](https://github.com/Ligerian-labs/gemini-helium/archive/refs/heads/main.zip), extract it, and open `comparison/index.html`. The films, fonts, report and controls work locally without a server or API key. The benchmark clips are silent. Select **Restart** to play from frame zero, **Live** to open an HTML or SVG scene, or **Code** to save the original source. The React components have rendered MP4s for immediate playback.

Each [run directory](comparison/runs/) includes the exact prompt, untouched deliverable, execution status, browser checks, usage counters and measurements. Original conversation IDs have public aliases. Private transcripts and machine logs are excluded.

[![Desktop comparison with the playback controls, scores and source links](screenshots/pages/desktop.jpg)](https://ligerian-labs.github.io/gemini-helium/comparison/)

[Mobile player](screenshots/pages/mobile.jpg) · [Source overlay](screenshots/pages/reference.jpg) · [Full report screenshot](screenshots/pages/report-full.jpg) · [Prompts](screenshots/pages/briefs.jpg) · [Research](screenshots/pages/research.jpg)

## Separate reference films

The [Codex player](https://ligerian-labs.github.io/gemini-helium/) and [55-second stereo reel](https://ligerian-labs.github.io/gemini-helium/exports/showreel.mp4) contain five independently made reference films. They are excluded from the Gemini scores. Open `index.html` for the offline player.

[![Contact sheet for the five reference films](checks/reel.jpg)](https://ligerian-labs.github.io/gemini-helium/)

| Reel | Study | Editable source | Film |
|---|---|---|---|
| 00–10 s | TokenMeter | [Remotion](01_REFERENCE/TokenMeter.tsx) | [Reconstruction](exports/reference.mp4) · [Side by side](exports/comparison.mp4) |
| 10–20 s | Soundings | [SVG](02_SVG/dive.svg) · [Generator](02_SVG/draw.mjs) | [Loop](exports/dive.mp4) |
| 20–30 s | Hush | [Product launch](03_PRODUCT/index.html) | [Film](exports/hush.mp4) |
| 30–45 s | Riverbank | [Single-head attention](04_ATTENTION/index.html) | [Explainer](exports/attention.mp4) |
| 45–55 s | Umbra | [WebGL 2 shader](05_WEBGL/index.html) | [Shot](exports/eclipse.mp4) |

The [soundtrack](studio/sound.mjs) is synthesized. The [motion cues](briefs/timeline.md) describe the timing of the reference films. The raw scenes are silent. Use the MP4s if WebGL 2 is unavailable.

## Recheck the archive

Viewing requires only a browser. To verify the renders, use Python 3.9+, Node 24, pnpm 10, Chrome, FFmpeg and ffprobe. The lockfile pins the JavaScript packages.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm typecheck
python3 -B comparison/measure.py
python3 -B comparison/audit.py
python3 -B checks/archive.py
node comparison/check.mjs
pnpm test
```

These checks run locally without model calls. They recompute video measurements and token totals, verify source and prompt hashes, decode the films and exercise both players. See the [full rebuild sequence](comparison/report.md#rechecking-the-evidence) to regenerate the comparison. Run `pnpm build` to rebuild the separate reference films. Rebuilding writes new renders and captures, so use a separate checkout if you want to keep the archived files intact.

The original Antigravity [runner](comparison/run.py) and [continuation script](comparison/recover.py) document the collection process. They require a configured account, can consume quota and are unnecessary for verification. [usage.py](comparison/usage.py) extracts the public counters from local logs.

## Credits

The first brief uses the opening ten seconds of [Flavio Copes’ screen recording](https://images.flaviocopes.com/gpt-6-3-astra/bug-report.mp4) from [his review](https://flaviocopes.com/gemini-helium/). The prices are demonstration data. Hush is fictional and the attention examples use illustrative vectors. Font licenses are included with the [local fonts](assets/). The [research captures](screenshots/research/) show external sources and are separate from the scored runs.
