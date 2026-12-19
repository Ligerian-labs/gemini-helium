"use strict";
const $ = (s) => document.querySelector(s);
const { tasks, quota } = window.bench;
const scrub = $("#scrub"),
  source = $("#source video"),
  play = $("#play");
const group = (s) => Array.from(document.querySelectorAll(s));
let cue = false,
  index,
  frame = 0,
  playing = false,
  rate = 1,
  request = 0,
  epoch = 0,
  videos = [];
const maxFrame = () => tasks[index].seconds * 30 - 1;
function display(newFrame) {
  frame = Math.min(maxFrame(), Math.max(0, Math.round(newFrame)));
  scrub.value = frame;
  $("#time").value = "F " + String(frame).padStart(3, "0") + " / " + maxFrame();
}
function pause() {
  playing = false;
  epoch++;
  cancelAnimationFrame(request);
  videos.forEach((v) => v.pause());
  play.textContent = "▶ Play all";
}
function jump(n) {
  cue = false;
  pause();
  display(n);
  for (const v of videos) v.currentTime = (frame + 0.15) / 30;
}
function tick() {
  if (!playing) return;
  const [master, ...rest] = videos;
  if (master.ended) {
    jump(maxFrame());
    return;
  }
  const t = master.currentTime;
  display(Math.floor(t * 30));
  for (const v of rest)
    if (!v.seeking && Math.abs(v.currentTime - t) > 0.055) v.currentTime = t;
  request = requestAnimationFrame(tick);
}
async function togglePlay() {
  if (playing) {
    jump(frame);
    return;
  }
  if (cue || frame >= maxFrame()) jump(0);
  const local = ++epoch;
  playing = true;
  play.textContent = "Ⅱ Pause";
  try {
    await Promise.all(
      videos.map((v) => {
        v.playbackRate = rate;
        return v.play();
      }),
    );
    if (local === epoch) tick();
  } catch (e) {
    if (local !== epoch) return;
    pause();
    $("#time").value = "Check video file";
    console.warn(e.message);
  }
}
function select(i) {
  pause();
  index = i;
  const task = tasks[i];
  const wasFirst = !location.hash;
  if (!wasFirst || i !== 1) location.hash = task.id;
  group("#tabs button").forEach((b, j) => {
    if (j === i) b.setAttribute("aria-current", "true");
    else b.removeAttribute("aria-current");
  });
  $("#events").hidden = i !== 0;
  $("#toggle").setAttribute("aria-pressed", "false");
  $("#toggle").textContent = "+ Source";
  $("#source").hidden = true;
  $("#panels").innerHTML = task.runs
    .map(
      (r) =>
        '<div><div class="panel-head">' +
        r.label +
        '<a href="' +
        r.video +
        '" target="_blank" rel="noopener" aria-label="Open ' +
        r.label +
        ' video">HD ↗</a></div>' +
        '<video muted playsinline preload="auto" aria-label="' +
        r.label +
        " " +
        task.title +
        '" src="' +
        r.video +
        '" poster="' +
        r.poster +
        '"></video></div>',
    )
    .join("");
  videos = group("#panels video");
  videos.forEach((v) => (v.onclick = togglePlay));
  $("#reviews").innerHTML = task.runs
    .map(
      (r, j) =>
        "<article><h2>" +
        r.label +
        "</h2><dl><div><dt>Visual</dt><dd>" +
        r.visual +
        "/5</dd></div><div><dt>Timing</dt><dd>" +
        r.timing +
        "/5</dd></div></dl>" +
        "<p>" +
        r.note +
        '</p><div class="meta">' +
        r.checks +
        "<br>" +
        r.size +
        " · " +
        (r.seconds ? Math.round(r.seconds) + " s elapsed" : "Resumed session") +
        "</div>" +
        '<div class="links"><a download href="' +
        r.source +
        '">Code ↓</a><a href="' +
        r.video +
        '" download>MP4 ↓</a><a href="' +
        r.sheet +
        '" target="_blank" rel="noopener">Frames ↗</a>' +
        (i
          ? '<a href="' +
            r.source +
            '" target="_blank" rel="noopener">Live ↗</a>'
          : "") +
        "</div></article>",
    )
    .join("");
  $("#winner").textContent = "Pick · " + task.verdict;
  $("#decision").textContent = task.why;
  $("#fix").hidden = i !== 1;
  $("#prompt p").textContent = task.brief;
  $("#exact").href = "runs/" + task.runs[0].key + "/prompt.txt";
  $("#prompt").open = false;
  scrub.max = maxFrame();
  jump(task.at);
  cue = true;
}
function route() {
  const match = tasks.findIndex((t) => t.id === location.hash.slice(1));
  const next = match < 0 ? 1 : match;
  if (index !== next) select(next);
}
tasks.forEach((task, i) => {
  const b = document.createElement("button");
  b.innerHTML = '<span class="count">0' + (i + 1) + "</span>" + task.short;
  b.onclick = () => select(i);
  $("#tabs").append(b);
  const row = document.createElement("tr");
  row.innerHTML =
    "<td><button>" +
    task.title +
    "</button></td>" +
    task.runs
      .map(
        (r, j) =>
          '<td class="' +
          (task.picks.includes(j) ? "picked" : "") +
          '">' +
          r.visual +
          " / " +
          r.timing +
          "</td>",
      )
      .join("");
  row.querySelector("button").onclick = () => {
    select(i);
    $("#tabs").scrollIntoView();
  };
  $("tbody").append(row);
});
$("#quota").textContent = quota;
$("#summary").textContent = window.bench.summary;
scrub.oninput = () => jump(Number(scrub.value));
play.onclick = togglePlay;
$("#prev").onclick = () => jump(frame - 1);
$("#next").onclick = () => jump(frame + 1);
$("#sync").onclick = () => {
  jump(0);
  togglePlay();
};
$("#rate").onclick = () => {
  rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1;
  videos.forEach((v) => (v.playbackRate = rate));
  $("#rate").textContent = rate + "×";
};
group("[data-frame]").forEach(
  (b) => (b.onclick = () => jump(Number(b.dataset.frame))),
);
$("#toggle").onclick = () => {
  pause();
  const on = $("#source").hidden;
  $("#source").hidden = !on;
  videos = group("#panels video");
  if (on) videos.push(source);
  $("#toggle").setAttribute("aria-pressed", String(on));
  $("#toggle").textContent = on ? "− Source" : "+ Source";
  jump(frame);
};
addEventListener("hashchange", route);
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target.matches("input")) return;
  if (e.code === "Space" && !e.target.matches("button,summary,a")) {
    e.preventDefault();
    togglePlay();
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
    e.preventDefault();
    jump(frame + (e.key === "ArrowLeft" ? -1 : 1));
  }
});
route();
