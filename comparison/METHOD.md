# Five paired creative-coding tests

On 19 December 2026, Antigravity CLI 1.6.1 started a fresh conversation per task and model setting. The same UTF-8 prompt is used within each trio. Only study 01 includes a file, Flavio Copes’ source.mp4. The runner requests a single deliverable and allows local self-checks in that turn. There were no creative follow-ups. All reviewed files are the original deliverables. The render harness and review notes are separate.

## Review criteria

Rate each dimension from 1 to 5. Report technical failures even if the remaining visual looks good. Do not rank using speed alone.

- **Visual quality** — 5 for exceptional composition and finish appropriate to the brief, 4 for a strong result with minor blemishes, 3 for a usable draft with visible problems, 2 for a major visual defect, 1 for an unusable result. For the reference task, judge visual fidelity.
- **Timing** — 5 for complete and clearly timed action, 4 for minor pacing or motion issues, 3 for one important timing miss, 2 for several missed events or broken motion, 1 for a static or unusable result. For TokenMeter check the scenario switch at frame 60, dark mode and error at 151, recovery at 162 and reset to Small chat at 259. For the SVG check exact loop closure and motion. For the HTML films check automatic motion, seek, freeze and repeatability.
- **Editability and runtime** — inspect source, imports, file independence, type checking where applicable, browser errors and renderability. Distinguish tool trouble inside a session from a defect in the delivered file.
- **Time and usage** — elapsed wall time from process start until exit includes tool calls and queueing. Concurrent runs share resources. Record raw session usage and the overall account meter. Never assign changes in the shared meter to individual sessions. Leave missing measurements blank.

These are single observations of particular prompts and model settings, not estimates of a general success rate. The reference tests measure what an agent can extract using local tools. They do not measure raw API video perception in isolation. An authored time line can look convincing even if the underlying mechanism is wrong, so inspect code too.

## Interruption and recovery

The nine conversations for 01, 04 and 05 were interrupted. Each continued under its original conversation ID, model and temporary directory. Four already had an interim file. A neutral continuation asked each agent to preserve completed work and finish its original brief. The exact continuation and any interim hash appear in the run’s result.json. The reference, explainer and shader runs are excluded from time comparisons. The SVG and product runs completed without this interruption. Revision count records evaluator feedback rounds. A model could edit its own draft or run checks during its session.

## Evidence

- Each runs/ directory holds the exact prompt, start and result records, original source, checks and measurements. The three copies of each prompt have identical SHA-256 hashes. The clip was the same for all three reference sessions. Source hashes are checked before capture. The CLI reports a model name and a distinct conversation ID for each session. In this archive, conversation_id is a public alias made from the first 16 hexadecimal characters of the SHA-256 digest of the original ID. Each usage.json stores only the final update per step index, with tool name, state, token counts and the timeout message where applicable. These records let readers recompute totals without private transcripts.
- The reference is [Flavio Copes’ recording](https://flaviocopes.com/gemini-helium/#would-i-use-helium-for-video). Only the first 300 frames are scored. A shared Remotion mount renders each named component, with TypeScript checked separately. For FFmpeg SSIM, center-crop 1920 × 1080 to 1728 × 1080, resize to 1280 × 800 with Lanczos, convert to YUV 4:2:0 and average the 300 frame scores. The original against itself scores 1.000. Review the price, text, controls and transition frames separately. SSIM is sensitive to small shifts and leaves room for tiny but meaningful errors.
- Chrome captures SVG and HTML at 1920 × 1080. The harness blocks external resources, checks automatic movement, seeks to a sample time, waits and seeks away and back. It records errors, paused and repeated frame hashes, and an endpoint comparison. SVG timing is further checked against the declared SMIL tracks and decoded RGB values. An HTML loop may cut on purpose. The SVG brief requires seamless motion.
- Outputs are silent H.264 at 30 fps. The reel scales each to 1248 × 702 and preserves the full frame. The individual renders retain 1080p detail. During playback the player corrects drift over 55 ms. Paused stepping seeks every clip to the same frame. Use the rendered montage for a single locked timeline.
- CLI usage is recorded as reported. Output counts include reasoning where the CLI includes it. Cache reads and plan percentages are separate. Treat reported counts as diagnostics. They do not establish an API bill or throughput.

## Time limit and checks

Fourteen CLI sessions returned SUCCESS. The Neon High WebGL continuation returned ERROR after hitting the 20-minute print timeout. The 39,401-byte HTML file saved before the limit is the one measured and rendered. It completed all 300 frames with no Chrome errors. No extra turn was granted. The CSV separates CLI status and render success.

For SVG loops, the XML check counts identical first and last values. Three Neon fish layers instead translate by 640, −960 and 1,920 pixels. To test visual continuity, seam.mjs samples 0, 1/30, 299/30 and 9.9999 seconds. It compares the average absolute RGB channel changes for the first step and the step across the cut. The 0-to-10-second comparison in svg-checks.json comes from separate native-size PNGs. It complements the animation definitions and the near-boundary test. Only the XHigh SVG has a browser path error. The separate repaired file is excluded from every review and comparison video.
