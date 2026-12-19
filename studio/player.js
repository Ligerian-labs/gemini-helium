(() => {
  const stage = document.getElementById("stage");
  const duration = Number(stage.dataset.seconds);
  let handle = 0,
    t0 = 0,
    position = 0;
  function fit() {
    stage.style.transform =
      "translate(-50%, -50%) scale(" +
      Math.min(innerWidth / 1920, innerHeight / 1080) +
      ")";
  }
  function tick(t) {
    position = ((t - t0) / 1000) % duration;
    window.draw(position);
    handle = requestAnimationFrame(tick);
  }
  window.seek = (t) => {
    cancelAnimationFrame(handle);
    handle = 0;
    position = Math.max(0, Math.min(duration, t));
    window.draw(position);
  };
  function play() {
    t0 = performance.now() - position * 1000;
    handle = requestAnimationFrame(tick);
  }
  addEventListener("keydown", (e) => {
    if (e.code === "Space") {
      e.preventDefault();
      if (handle) window.seek(position);
      else play();
    }
  });
  addEventListener("resize", fit);
  fit();
  window.seek(0);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) play();
})();
