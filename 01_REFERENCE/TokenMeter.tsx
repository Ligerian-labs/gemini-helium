import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

const settings = [
  "Input tokens per request",
  "Prompt cache hit rate (%)",
  "Output tokens per request",
  "Requests per day",
];
const models = [
  "Claude Haiku 5.5",
  "Custom model",
  "GPT-6.2 Sol",
  "Gemini 4 Neon",
  "Claude Opus 5.5",
];
const presets = [
  {
    fields: [25000, 50, 1500, 50],
    sliders: [0.01, 0.5, 0.02, 0.004],
    prices: [3.19, 31.88, 61.88, 92.81, 127.5],
    scale: 127.5,
  },
  {
    fields: [300000, 0, 2000, 10],
    sliders: [0.75, 0, 0.097, 0],
    prices: [46.5, 93, 369, 279, 372],
    scale: 372,
  },
  {
    fields: [5000, 50, 500, 30],
    sliders: [0, 0.5, 0.03, 0],
    prices: [0.47, 4.73, 9.23, 13.84, 18.9],
    scale: 18.9,
  },
];

function SymbolMark({ id }: { id: number }) {
  return (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      {id === 3 ? (
        <path
          fill="#5483ff"
          stroke="none"
          d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0"
        />
      ) : id === 1 ? (
        <path d="M12 1L21 6V18L12 23 3 18V6ZM3 6L12 11 21 6M12 11V23" />
      ) : id === 2 ? (
        Array.from({ length: 6 }, (_, n) => (
          <path
            key={n}
            transform={"rotate(" + n * 60 + " 12 12)"}
            d="M12 18L6 15V8C6 1 16 -1 18 5"
          />
        ))
      ) : (
        Array.from({ length: 17 }, (_, n) => (
          <path
            key={n}
            transform={"rotate(" + (n * 360) / 17 + " 12 12)"}
            stroke="#ef794e"
            strokeWidth="2"
            d="M12 1V12"
          />
        ))
      )}
    </svg>
  );
}

export function TokenMeter() {
  const f = useCurrentFrame();
  const dark = f >= 151,
    error = dark && f < 162,
    mode = f < 60 ? 0 : f < 259 ? 1 : 2;
  const { fields, sliders, prices, scale } = presets[mode];
  const paper = dark ? "#181817" : "#f7f7f4",
    bg = dark ? "#222220" : "#fff",
    ink = dark ? "#fcfcf6" : "#20201e",
    muted = dark ? "#c5c4ba" : "#666760",
    line = dark ? "#444440" : "#deded8",
    track = dark ? "#363632" : "#edede8",
    green = dark ? "#6fdabb" : "#087b5c",
    accent = dark ? "#fc8857" : "#ff5513";
  const border = "1px solid " + line,
    card = { background: bg, border, borderRadius: 17, padding: 26 };
  const row = { display: "flex", alignItems: "center" };
  return (
    <AbsoluteFill
      style={{
        background: paper,
        justifyContent: "center",
        alignItems: "center",
        color: ink,
        fontFamily: "-apple-system, BlinkMacSystemFont, Arial",
        fontSize: 14,
      }}
    >
      <div
        style={{ width: 1280, height: 800, position: "relative", scale: 1.35 }}
      >
        <header
          style={{
            ...row,
            padding: "0 152px",
            margin: "0 -72px",
            height: 68,
            borderBottom: border,
            background: bg,
          }}
        >
          <div
            style={{
              ...row,
              gap: 5,
              transform: "skewX(-24deg)",
              marginLeft: 5,
              marginRight: 14,
            }}
          >
            {[16, 24, 16].map((h, i) => (
              <div
                key={i}
                style={{
                  width: 4,
                  height: h,
                  borderRadius: 5,
                  background: accent,
                  alignSelf: "flex-end",
                }}
              />
            ))}
          </div>
          <strong style={{ fontSize: 21, letterSpacing: -1 }}>
            TokenMeter
          </strong>
          <span style={{ marginLeft: "auto", marginRight: 23 }}>↶　Reset</span>
          <div
            style={{
              ...row,
              justifyContent: "center",
              border,
              borderRadius: 7,
              width: 36,
              height: 36,
              fontSize: 21,
              color: dark ? accent : ink,
              background: dark ? "#462c1c" : paper,
            }}
          >
            {dark ? "☼" : "☾"}
          </div>
        </header>
        <main style={{ padding: "38px 80px 0" }}>
          <div
            style={{
              fontSize: 47,
              fontWeight: 750,
              letterSpacing: -2.7,
              lineHeight: "58px",
            }}
          >
            API cost estimator
          </div>
          <div
            style={{
              color: muted,
              fontSize: 16,
              lineHeight: "22px",
              marginTop: 6,
            }}
          >
            Compare monthly API costs across models and see when a subscription
            pays off.
          </div>
          <div
            style={{
              ...row,
              gap: 10,
              height: 42,
              marginTop: 24,
              color: muted,
              fontWeight: 550,
            }}
          >
            <span style={{ width: 104, fontSize: 13, whiteSpace: "nowrap" }}>
              Quick scenarios
            </span>
            {["Small chat", "Coding agent", "Long doc"].map((name, i) => {
              const active = (i === 0 && mode === 2) || (i === 2 && mode === 1);
              return (
                <div
                  key={name}
                  style={{
                    ...row,
                    boxSizing: "border-box",
                    border: active ? "1px solid " + accent : border,
                    borderRadius: 8,
                    height: 41,
                    background: active ? (dark ? "#44291b" : "#fff1e9") : bg,
                    padding: "0 13px",
                    gap: 9,
                    color: ink,
                  }}
                >
                  <span style={{ fontSize: 17 }}>{["◯", "‹/›", "▤"][i]}</span>
                  {name}
                  <span style={{ fontSize: 13, color: muted }}>
                    / {["5k in", "80k in, 75% cached", "300k in, 0% cached"][i]}
                  </span>
                </div>
              );
            })}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "392px 708px",
              gap: 20,
              marginTop: 22,
              height: 508,
            }}
          >
            <div style={card}>
              <div
                style={{
                  fontSize: 21,
                  fontWeight: 680,
                  letterSpacing: -0.85,
                  lineHeight: "30px",
                  marginBottom: 20,
                }}
              >
                Usage settings
              </div>
              {fields.map((v, i) => (
                <div key={i} style={{ height: 77.5 }}>
                  <div
                    style={{
                      ...row,
                      justifyContent: "space-between",
                      fontWeight: 600,
                    }}
                  >
                    {settings[i]}
                    <span
                      style={{
                        fontFamily: "monospace",
                        width: 75,
                        textAlign: "right",
                        background: paper,
                        border,
                        borderRadius: 7,
                        padding: "8px 10px",
                      }}
                    >
                      {v}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 5,
                      marginTop: 13,
                      background: line,
                      padding: "0 8px",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        height: 5,
                        width: sliders[i] * 322 + 8,
                        marginLeft: -8,
                        background: accent,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        top: -5,
                        left: sliders[i] * 322,
                        height: 12,
                        width: 12,
                        background: accent,
                        border: "2px solid " + paper,
                        outline: "1px solid " + accent,
                        borderRadius: 20,
                      }}
                    />
                  </div>
                </div>
              ))}
              <div
                style={{ paddingTop: 20, borderTop: border, fontWeight: 600 }}
              >
                Subscription benchmark
              </div>
              <div
                style={{
                  ...row,
                  borderRadius: 10,
                  marginTop: 13,
                  background: track,
                  padding: 4,
                }}
              >
                {[20, 100, 200].map((n, i) => (
                  <span
                    key={n}
                    style={{
                      background: i ? "transparent" : ink,
                      color: i ? muted : paper,
                      textAlign: "center",
                      borderRadius: 8,
                      padding: "9px 0",
                      flex: 1,
                      fontWeight: 600,
                    }}
                  >
                    {"$" + n + "/mo"}
                  </span>
                ))}
              </div>
            </div>
            <div style={card}>
              <div style={{ ...row, height: 30, marginBottom: 21 }}>
                <b style={{ fontSize: 21, letterSpacing: -0.85 }}>
                  Monthly API cost
                </b>
                <span
                  style={{ marginLeft: "auto", color: muted, fontSize: 13 }}
                >
                  ­­– – –  $20/mo subscription
                </span>
              </div>
              <div style={{ position: "relative" }}>
                {[0, 1, ...(mode === 1 ? [3, 2] : [2, 3]), 4].map((i) => {
                  const cost = error && i === 2 ? 999 : prices[i];
                  return (
                    <div key={i} style={{ ...row, height: 61 }}>
                      <SymbolMark id={i} />
                      <div
                        style={{ marginLeft: 9, width: 132, fontWeight: 600 }}
                      >
                        {models[i]}
                        {i === 0 && (
                          <div
                            style={{ fontSize: 11, color: green, marginTop: 3 }}
                          >
                            Cheapest
                          </div>
                        )}
                        {mode === 1 && (i === 0 || i === 2) ? (
                          <span
                            style={{
                              display: "inline-block",
                              marginTop: 2,
                              padding: "2px 6px",
                              borderRadius: 4,
                              fontSize: 11,
                              background: dark ? "#543520" : "#fff0dd",
                              color: dark ? "#ffbf90" : "#a34f05",
                            }}
                          >
                            Surcharge
                          </span>
                        ) : null}
                      </div>
                      <div
                        style={{
                          background: track,
                          borderRadius: 4,
                          width: 410,
                          height: 23,
                        }}
                      >
                        <div
                          style={{
                            height: 23,
                            background: i ? "#fc8755" : "#24a37b",
                            width: 410 * Math.min(1, cost / scale),
                            borderRadius: 4,
                          }}
                        />
                      </div>
                      <b
                        style={{
                          marginLeft: "auto",
                          fontSize: 16,
                          color: i ? ink : green,
                        }}
                      >
                        {"$" + cost.toFixed(2)}
                      </b>
                    </div>
                  );
                })}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    bottom: 0,
                    left: 162 + 410 * Math.min(1, 20 / scale),
                    borderLeft: "1px dashed " + muted,
                  }}
                />
              </div>
              <div
                style={{
                  ...row,
                  background: dark ? "#17362d" : "#ebf8f2",
                  gap: 13,
                  padding: "17px 16px",
                  borderRadius: 10,
                  marginTop: 21,
                  color: green,
                }}
              >
                <div
                  style={{
                    border: "2px solid",
                    width: 18,
                    height: 18,
                    borderRadius: 100,
                    textAlign: "center",
                  }}
                >
                  ✓
                </div>
                <div>
                  <b style={{ fontSize: 16 }}>
                    {mode === 1 ? "Subscription" : "Claude Haiku 5.5"} saves $
                    {Math.abs(20 - prices[0]).toFixed(2)}/mo
                  </b>
                  <div style={{ marginTop: 5 }}>
                    Claude Haiku 5.5 costs ${prices[0].toFixed(2)} at{" "}
                    {fields[3]} requests per day.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
        {error && (
          <div
            style={{
              position: "absolute",
              top: 18,
              right: 20,
              color: "white",
              font: "bold 15px monospace",
              background: "#dc2626",
              padding: "14px 18px",
              borderRadius: 9,
              boxShadow: "0 12px 30px #dc262677",
            }}
          >
            Sync error 503: rates cache stale
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
}
