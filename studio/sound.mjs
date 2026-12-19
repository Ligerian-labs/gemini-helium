import { writeFileSync } from "node:fs";
const rate = 48000,
  tau = Math.PI * 2;
export function toneTrack(id, duration) {
  const audio = new Float32Array(2 * rate * duration);
  let seed = 427;
  const rand = () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * 2 -
    1;
  function note(
    start,
    len,
    hz,
    vol,
    pan = 0,
    glide = 0,
    attack = 0.012,
    decay = 3,
    air = 0,
  ) {
    let low = 0;
    for (let i = 0; i < Math.floor(len * rate); i++) {
      const j = 2 * (Math.round(start * rate) + i);
      if (j >= audio.length) break;
      const t = i / rate,
        k = t / len,
        amp =
          vol *
          Math.min(1, t / attack, (len - t) / 0.03) *
          Math.exp(-k * decay);
      const p = tau * t * (hz + glide * k * 0.5);
      low += 0.115 * (rand() - low);
      const value =
        amp * (Math.sin(p) + 0.14 * Math.sin(p * 2.002) + air * low);
      audio[j] += value * Math.sqrt(1 - pan);
      audio[j + 1] += value * Math.sqrt(1 + pan);
    }
  }
  const pluck = (t, f, v = 0.095, p = 0) => {
    note(t, 1.1, f, v, p, 0, 0.005, 5);
    note(t + 0.18, 0.9, f, v * 0.19, -p);
  };
  const click = (t) => note(t, 0.08, 1320, 0.21, 0.15, -900, 0.0006, 7, 2);
  const swell = (t, len, hz, v = 0.08) => {
    for (const r of [1, 1.004, 1.5, 2])
      note(t, len, hz * r, v / r, (r - 1.4) * 0.7, 0.26, len * 0.44, 0.65, 0.1);
  };
  if (id === "reference") {
    note(0, 10, 110, 0.022, 0, 0, 0.25, 0.5);
    [0, 2, 5.033, 8.633].forEach((t) => {
      click(t);
      pluck(t + 0.06, 330, 0.068);
    });
    note(5.04, 0.135, 880, 0.14, 0.3);
    note(5.2, 0.15, 660, 0.14, 0.3);
  } else if (id === "dive") {
    swell(0, 10, 73.416);
    swell(1.3, 8.5, 110, 0.04);
    for (let n = 0; n < 4; n++) {
      const t = n * 2.5 + 0.32;
      pluck(t, 587.33, 0.115, -0.5);
      pluck(t + 0.54, 880, 0.045, 0.58);
      for (let i = 0; i < 6; i++)
        note(
          t + rand() * 0.21,
          0.18,
          380 + rand() * 245,
          0.04,
          rand() * 0.8,
          630,
          0.022,
        );
    }
  } else if (id === "hush") {
    for (let i = 0; i < 20; i++) {
      const t = i / 2;
      note(t, 0.23, 96, 0.26, 0, -94, 0.004, 3);
      if (i % 2) note(t, 0.13, 196, 0.1, 0, -76, 0.003, 4, 4);
      note(t + 0.25, 0.055, 0, 0.16, 0.45, 0, 0.001, 4, 4);
      if (i % 4 !== 3)
        pluck(
          t,
          [110, 165, 220, 329.63, 98, 146.83, 196, 293.66][i % 8],
          0.125,
          ((i % 3) - 1) * 0.52,
        );
    }
    note(0, 4.3, 0, 0.13, 0, 0, 0.3, 0.2, 2.1);
    click(4.2);
    [440, 554.36, 659.26, 880].forEach((f, i) =>
      pluck(7.53 + i * 0.092, f, 0.09),
    );
  } else if (id === "attention") {
    swell(0, 7.4, 65.41, 0.054);
    swell(6, 8.8, 87.31, 0.064);
    [
      0, 0.16, 0.32, 0.5, 0.75, 2.85, 3.8, 4.04, 4.21, 4.34, 4.45, 7, 7.55,
      8.13, 9.4, 10.5, 11.1, 12, 12.25, 12.55,
    ].forEach((t, i) =>
      pluck(
        t,
        [261.63, 329.63, 392, 523.25, 587.33][i % 5],
        0.1,
        Math.sin(i) * 0.52,
      ),
    );
  } else {
    swell(0, 10, 41.2, 0.112);
    swell(1, 9, 61.74, 0.083);
    swell(3.2, 6.8, 164.81, 0.056);
    swell(5.1, 4.9, 246.94, 0.04);
    note(0, 10, 0, 0.09, 0.13, 0, 4, 0.36, 2.8);
  }
  for (let i = 0; i < audio.length; i++)
    audio[i] =
      Math.tanh(audio[i] * 1.33) *
      Math.min(1, i / 500, (audio.length - i) / 17000);
  writeFileSync("work/" + id + ".pcm", Buffer.from(audio.buffer));
}
