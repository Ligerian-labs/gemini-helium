import { existsSync, readFileSync, writeFileSync } from "node:fs";
const tasks = [
  "01_REFERENCE",
  "02_SVG",
  "03_PRODUCT",
  "04_ATTENTION",
  "05_WEBGL",
];
const titles = [
  "Video to Remotion",
  "Animated SVG",
  "Product film",
  "Technical explainer",
  "Cinematic WebGL",
];
const prompts = tasks.map((id) =>
  readFileSync("briefs/" + id + ".md", "utf8").trim(),
);
const rows = tasks.flatMap((id) =>
  ["gemini-helium-high", "gemini-helium-xhigh", "gemini-4-neon-high"].map(
    (model) => [id, model, "unrun", "", "", "", "", "", "", ""].join(","),
  ),
);
if (!existsSync("briefs/scorecard.csv"))
  writeFileSync(
    "briefs/scorecard.csv",
    [
      "study,model,status,seconds,quota_delta,visual_quality_1_to_5,timing_1_to_5,revision_count,artifact,notes",
      ...rows,
    ].join("\n") + "\n",
  );
writeFileSync(
  "briefs/index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>57 • Creative test prompts</title><link rel="stylesheet" href="../assets/notes.css">
<nav><a href="../index.html">← Studies</a><a href="../comparison/index.html">Compare runs ↗</a><a href="../research.html">Research ↗</a></nav>
<h1>Five briefs</h1><p class="lead">Copy the same brief for Helium High, Helium XHigh and Neon High. Use a fresh session per run and keep the reference builds out of view. Attach only the source clip for the first task.</p>
<p>Save each first attempt before requesting corrections. Rate visual quality and timing from 1 to 5. Record elapsed time and feedback rounds. Note any interruption. Leave missing measurements blank. Shared quota changes cannot be attributed to individual concurrent runs.</p>
<a href="scorecard.csv" download>Download the 15-run scorecard ↓</a>
${tasks.map((id, i) => `<section id="${id}"><small>0${i + 1} / 05</small><h2>${titles[i]}</h2>${i === 0 ? '<a href="../01_REFERENCE/source.mp4" download>Source recording by Flavio Copes ↓</a>' : ""}<pre>${prompts[i]}</pre><button>Copy prompt</button></section>`).join("")}
<script>
document.querySelectorAll('button').forEach(button=>button.onclick=async()=>{const brief=button.previousElementSibling;try{await navigator.clipboard.writeText(brief.innerText);button.textContent='Copied'}catch{const range=document.createRange();range.selectNodeContents(brief);getSelection().removeAllRanges();getSelection().addRange(range);button.textContent='Selected for copying'}setTimeout(()=>button.textContent='Copy prompt',2000)});
</script></html>`,
);
