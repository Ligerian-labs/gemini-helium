import { writeFileSync } from "node:fs";
let seed = 57;
const random = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const round = (n) => +n.toFixed(2),
  range = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("\n");
const tag = (name, attrs, children = "") =>
  "<" +
  name +
  " " +
  Object.entries(attrs)
    .map(([k, v]) => k + '="' + v + '"')
    .join(" ") +
  ">" +
  children +
  "</" +
  name +
  ">";
const group = (id, transform, content) => tag("g", { id, transform }, content);
const move = (kind, values, seconds = 10) =>
  tag("animateTransform", {
    attributeName: "transform",
    type: kind,
    values: values.join(";"),
    dur: seconds + "s",
    repeatCount: "indefinite",
    calcMode: "spline",
    keySplines: values
      .slice(1)
      .map(() => ".42 0 .58 1")
      .join(";"),
  });
const anim = (att, values, dur) =>
  tag("animate", {
    attributeName: att,
    values: values.join(";"),
    dur: dur + "s",
    repeatCount: "indefinite",
  });
const point = (x, y) => round(x) + " " + round(y);
const circle = (x, y, r, fill, opacity = 1, ani = "") =>
  tag(
    "circle",
    { cx: round(x), cy: round(y), r: round(r), fill, opacity: round(opacity) },
    ani,
  );
const path = (d, fill, stroke = "none", w = 1, ani = "") =>
  tag("path", { d, fill, stroke, "stroke-width": w }, ani);
const sea = range(5, (j) => {
  let d = "M-10 1100 ";
  for (let i = 0; i < 55; i++) {
    const x = i * 38 - 40,
      y =
        410 +
        j * 122 +
        310 * Math.sin((Math.PI * x) / 1920) +
        random() * 56 +
        Math.sin(0.016 * x + j) * 39;
    d += "L" + point(x, y);
  }
  return path(
    d + "L1980 1120Z",
    ["#0c617f", "#15486a", "#103155", "#0a2141", "#06142e"][j],
  );
});
const flora = range(33, (i) => {
  const left = i % 2,
    x = left ? random() * 550 : 1920 - random() * 510,
    h =
      (0.19 + Math.pow(Math.abs(x - 960) / 960, 4) * 0.69) *
      (0.38 + random() * 0.7),
    flip = left ? -1 : 1;
  return group(
    "kelp-" + i,
    "translate(" + point(x, 1100) + ") scale(" + point(h * flip, h) + ")",
    "<g>" +
      move(
        "rotate",
        [-8 - (i % 8), 5 + (i % 13), -8 - (i % 8)],
        i % 3 ? 10 : 5,
      ) +
      path(
        "M-6 10 Q-60 -240 14 -390 T12 -730 Q100 -600 50 -420 T17 10Z",
        i % 3 ? "#07182c" : "#06354c",
      ) +
      range(8, (k) => {
        const side = k % 2 ? 1 : -1;
        return (
          '<g transform="translate(' +
          point(Math.sin(k) * 15, -75 - k * 64) +
          ") scale(" +
          side +
          ' 1)">' +
          path(
            "M0 0 Q130 -22 145 -161 Q70 -150 0 0",
            i % 3 ? "#07182c" : "#06354c",
          ) +
          "</g>"
        );
      }) +
      "</g>",
  );
});
const flecks = range(305, (i) => {
  const r = random() * 3 + 0.6;
  return circle(
    random() * 1920,
    random() * 1120,
    r,
    i % 6 ? "#a1fdfb" : "#fcffde",
    random() * 0.53,
    move(
      "translate",
      ["0 0", point(6 + random() * 16, -12 - r * 12), "0 0"],
      i % 4 ? 10 : 5,
    ),
  );
});
const fish = range(32, (i) => {
  const x = i < 20 ? 160 + random() * 660 : 1300 + random() * 630,
    y =
      i < 20
        ? 246 + random() * 119 + 60 * Math.sin(x * 0.006)
        : 658 + random() * 205,
    s = 0.18 + random() * 0.42;
  return group(
    "fish-" + i,
    "translate(" + point(x, y) + ") scale(" + point(i < 20 ? s : -s, s) + ")",
    '<g opacity="' +
      round(0.34 + s * 0.61) +
      '">' +
      move("translate", ["0 0", "120 -45", "45 -80", "-55 33", "0 0"]) +
      path("M0 0 Q40 -27 92 0 Q42 29 0 0Z", "#72d9d4") +
      "<g>" +
      move("scale", ["1 1", ".42 .88", "1 1"], i % 2 ? 0.5 : 1) +
      path("M8 0L-24 -20L-18 2L-24 19Z", "#72d9d4") +
      "</g>" +
      circle(75, -1, 3, "#01374b") +
      "</g>",
  );
});
function stream(i, phase) {
  let d = "M" + point((i - 12) * 14, 0);
  const amp = 18 + (i % 7) * 4,
    len = 275 + ((i * 193) % 250);
  for (let j = 1; j <= 23; j++) {
    const k = j / 23;
    const x =
      (i - 12) * (14 + 4 * k) -
      165 * k * k +
      amp * Math.sin(i + phase - 10 * k) * k +
      39 * k * Math.sin(phase - 6 * k);
    d += "L" + point(x, k * len + 7 * Math.sin(phase - 4 * k) * k);
  }
  return d;
}
const tentacles = range(25, (i) => {
  const ds = Array.from({ length: 25 }, (_, j) =>
    stream(i, ((j % 24) * Math.PI) / 12),
  );
  return path(
    ds[0],
    "none",
    ["#ff7b99", "#fc596e", "#ffcb9c", "#ff9469", "#ff6f8e"][i % 5],
    i % 3 ? 2.3 : 9.5,
    anim("d", ds, i % 2 ? 5 : 2.5),
  );
});
const jelly = group(
  "medusa",
  "translate(1260 426) rotate(-12)",
  "<g>" +
    move("translate", ["0 0", "10 -54", "0 0"], 2.5) +
    '<circle r="540" fill="url(#halo)"/><g opacity=".86" stroke-linejoin="round" stroke-linecap="round">' +
    tentacles +
    "</g>" +
    range(5, (i) =>
      group(
        "ribbon-" + i,
        "translate(" +
          point(i * 57 - 114, 0) +
          ") scale(" +
          point(0.58 + 0.09 * i, [0.78, 1.08, 1.25, 1.12, 0.86][i]) +
          ")",
        "<g>" +
          move("rotate", [3 + i * 2, -6 - i * 2, 3 + i * 2], 2.5) +
          path(
            "M0 -12Q-59 32 -18 88T-20 177T-52 250T-91 340 Q-128 284 -74 233T-52 161T-46 78T-13 -12Z",
            "url(#ribbon)",
          ) +
          "</g>",
      ),
    ) +
    "<g>" +
    move("scale", ["1.05 .94", ".89 1.09", "1.05 .94"], 2.5) +
    '<ellipse rx="254" ry="78" fill="url(#bottom)"/>' +
    path(
      "M-257 1 C-263 -124 -194 -260 0 -261 C164 -263 264 -147 257 1 Q231 38 183 15 Q138 59 92 24 Q50 62 0 26 Q-50 61 -97 24 Q-151 55 -184 14 Q-234 37 -257 1Z",
      "url(#bell)",
      "#ffcc92",
      5,
    ) +
    '<g opacity=".59">' +
    range(9, (i) => {
      let x = (i - 4) * 55;
      return path(
        "M0 -259 C" +
          point(x * 0.72, -250) +
          " " +
          point(x * 1.1, -163) +
          " " +
          point(x, 12 + 12 * Math.cos(x / 168)),
        "none",
        "#ffdeac",
        3,
      );
    }) +
    "</g>" +
    path("M-208 -99 Q-173 -233 -32 -235 Q-145 -186 -208 -99", "#ffefd2") +
    range(170, (i) => {
      let x = random() * 455 - 227;
      return circle(
        x,
        -18 - random() * 186 * Math.sqrt(1 - (x / 234) ** 2),
        random() ** 3 * 6 + 1,
        "#fffada",
        random() * 0.73 + 0.2,
      );
    }) +
    range(47, (i) =>
      circle(
        i * 10.56 - 242,
        9 + 16 * Math.cos((i - 23) * 0.3) ** 2,
        2 + (i % 4),
        "#fff6b8",
      ),
    ) +
    "</g></g>",
);
const hull = group(
  "bathyscaphe",
  "translate(553 596) rotate(-10)",
  `
<g>${move("translate", ["0 0", "37 -36", "93 -5", "40 27", "0 0"])}
<g>${move("rotate", [-3, 3, -3], 5)}
<path d="M145 -19 L839 -219 L845 200 L140 8Z" fill="url(#beam)"/>
<path d="M-78 -81V-133 Q-78 -146 -58 -146H-33" stroke="#09263e" stroke-width="15" fill="none"/>
<rect x="-45" y="-158" width="31" height="24" rx="6" fill="#ff9541"/>
<path d="M-48 -61V-112 H50V-60M-174 -23H-238V25H-126" fill="#e47926" stroke="#091f37" stroke-width="9"/>
<rect x="-238" y="-6" width="76" height="14" rx="6" fill="#91d3c4"/>
<g transform="translate(-238 0)"><g>${move("scale", ["1 1", "1 .1", "1 1"], 0.5)}
<ellipse rx="13" ry="65" fill="#ffbc46"/><ellipse rx="6" ry="55" fill="#ffdb72"/></g></g>
<path d="M-128 62V108 M69 63V108 M-176 110H85Q113 110 126 86" stroke="#071a33" fill="none" stroke-width="14" stroke-linecap="round"/>
<rect x="-193" y="-92" width="365" height="183" rx="91" fill="url(#paint)" stroke="#071a33" stroke-width="7"/>
<path d="M-109 -75H73" stroke="#fff4af" stroke-width="9" stroke-linecap="round"/>
<path d="M-177 44H145M-132 75H107" stroke="#bb4c24" stroke-width="5"/>
${range(3, (i) => '<rect x="' + (-158 + i * 16) + '" y="-24" width="9" height="46" rx="4" fill="#553129"/>')}
<circle cy="-3" cx="51" r="80" fill="#0b243f"/>
<circle cy="-3" cx="51" r="68" fill="url(#glass)" stroke="#76c1c6" stroke-width="5"/>
<path d="M-1 -21Q11 -52 41 -56" stroke="white" opacity=".8" fill="none" stroke-width="10" stroke-linecap="round"/>
<path d="M10 32Q50 49 90 18Q71 60 10 32" fill="#41c8d3" opacity=".55"/>
<g fill="#e76729"><rect x="148" y="-41" width="37" height="62" rx="11" stroke="#0a2141" stroke-width="5"/></g>
<ellipse cx="181" cy="-10" rx="10" ry="27" fill="#ffffcd"/>
${circle(181, -10, 105, "url(#lamp)")}
<text x="-105" y="12" font-family="Helvetica, sans-serif" font-weight="900" font-size="44" fill="#102442">57</text>
${range(18, (i) => {
  const x = -258 - i * 23,
    y = (random() - 0.5) * 53 - i * i * 0.49;
  return tag(
    "circle",
    {
      cx: x,
      cy: round(y),
      r: round(random() * 11 + 2),
      stroke: "#b9ffef",
      fill: "none",
      "stroke-width": 2,
      opacity: 0.6,
    },
    move("translate", ["0 0", "-30 -25", "0 0"], i % 2 ? 2.5 : 5),
  );
})}
</g></g>`,
);
const colors = {
  ocean: ["#2bbac2", "#076387", "#05204a", "#030f25"],
  bell: ["#ffe9a7", "#ff8662", "#fb4668", "#bd3170"],
  bottom: ["#ed2a60", "#701849"],
  ribbon: ["#ffe49e", "#fa6275", "#aa418b"],
  paint: ["#fff084", "#ffc82e", "#ec7728", "#a03d25"],
  glass: ["#b8ffff", "#26c3d8", "#005789", "#0a2852"],
};
const gradients = Object.entries(colors)
  .map(
    ([id, a]) =>
      '<linearGradient id="' +
      id +
      '" x2="0" y2="1">' +
      a
        .map(
          (c, i) =>
            '<stop offset="' +
            round(i / (a.length - 1)) +
            '" stop-color="' +
            c +
            '"/>',
        )
        .join("") +
      "</linearGradient>",
  )
  .join("");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" role="img" aria-labelledby="dive-title">
<title id="dive-title">Soundings — 57 meets a deep sea jellyfish</title>
<defs>${gradients}
<linearGradient id="beam"><stop stop-color="#fffad0" stop-opacity=".81"/><stop offset="1" stop-color="#f8ffc2" stop-opacity="0"/></linearGradient>
<radialGradient id="halo"><stop stop-color="#ff4b78" stop-opacity=".44"/><stop offset="1" stop-color="#fe4470" stop-opacity="0"/></radialGradient>
<radialGradient id="lamp"><stop stop-color="#fffeca"/><stop offset="1" stop-color="#fffcca" stop-opacity="0"/></radialGradient>
<linearGradient id="shaft" x2="0" y2="1"><stop stop-color="#a8fff7" stop-opacity=".19"/><stop offset="1" stop-color="#a8fff7" stop-opacity="0"/></linearGradient></defs>
<rect width="1920" height="1080" fill="url(#ocean)"/>
<g id="rays">${range(14, (i) => {
  const x = random() * 2450;
  return path(
    "M" + point(x, 0) + "h" + round(random() * 162) + "l-790 850h-250Z",
    "url(#shaft)",
  );
})}</g>
<g id="reef">${sea}</g><g id="shoal">${fish}</g>${hull}${jelly}
<g id="plankton">${flecks}</g><g id="forest">${flora}</g>
</svg>`;
writeFileSync(new URL("./dive.svg", import.meta.url), svg);
