import React from "react";
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from "remotion";

const REFERENCE_WIDTH = 1280;
const REFERENCE_HEIGHT = 800;
const REFERENCE_FPS = 30;
const DAYS_PER_MONTH = 30;

const FONT_SANS =
  'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const FONT_MONO =
  '"JetBrains Mono", "SF Mono", "Geist Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

type ThemeMode = "light" | "dark";
type PresetId = "small-chat" | "coding-agent" | "long-doc";
type ModelId = "haiku" | "custom" | "gpt" | "gemini" | "opus";
type Benchmark = 20 | 100 | 200;

interface UsageSettings {
  inputTokens: number;
  cacheHitRate: number;
  outputTokens: number;
  requestsPerDay: number;
  benchmark: Benchmark;
}

interface PresetDefinition {
  id: PresetId;
  label: string;
  detail: string;
  settings: Omit<UsageSettings, "benchmark">;
}

interface ModelDefinition {
  id: ModelId;
  name: string;
  inputPerM: number;
  cacheReadPerM: number;
  outputPerM: number;
  surchargeThreshold?: number;
  surchargeInputPerM?: number;
  surchargeCacheReadPerM?: number;
  surchargeOutputPerM?: number;
}

interface TimelineKeyframe {
  fromFrame: number;
  theme: ThemeMode;
  preset: PresetId | null;
  settings: UsageSettings;
  syncError: boolean;
  errorToastText?: string;
  priceOverrides?: Partial<Record<ModelId, number>>;
}

interface ThemePalette {
  pageBg: string;
  headerBg: string;
  headerBorder: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  inputBg: string;
  inputBorder: string;
  sliderTrack: string;
  sliderFill: string;
  pillBg: string;
  pillBorder: string;
  pillActiveBg: string;
  pillActiveBorder: string;
  segBg: string;
  segActiveBg: string;
  segActiveText: string;
  segInactiveText: string;
  barTrack: string;
  barGreen: string;
  barOrange: string;
  greenText: string;
  calloutBg: string;
  calloutBorder: string;
  calloutTitle: string;
  calloutSub: string;
  surchargeBg: string;
  surchargeText: string;
  dashLine: string;
  logoColor: string;
  claudeColor: string;
  customColor: string;
  gptColor: string;
  geminiColor: string;
  themeBtnBg: string;
  themeBtnBorder: string;
  themeBtnIcon: string;
}

const THEMES: Record<ThemeMode, ThemePalette> = {
  light: {
    pageBg: "#f8f9f4",
    headerBg: "#ffffff",
    headerBorder: "#e0e0dd",
    cardBg: "#ffffff",
    cardBorder: "#e0e0db",
    textPrimary: "#181814",
    textSecondary: "#565752",
    textMuted: "#5e5f5a",
    inputBg: "#f8f9f4",
    inputBorder: "#dedfda",
    sliderTrack: "#e0e0db",
    sliderFill: "#ed5f2b",
    pillBg: "#ffffff",
    pillBorder: "#ddddda",
    pillActiveBg: "#fff1e6",
    pillActiveBorder: "#c4714b",
    segBg: "#eeeee7",
    segActiveBg: "#22221e",
    segActiveText: "#f8f9f4",
    segInactiveText: "#474843",
    barTrack: "#eeefe7",
    barGreen: "#24a475",
    barOrange: "#f88552",
    greenText: "#066646",
    calloutBg: "#edf7f1",
    calloutBorder: "#dfeee5",
    calloutTitle: "#065f3f",
    calloutSub: "#1c6a4d",
    surchargeBg: "#ffece0",
    surchargeText: "#8a4219",
    dashLine: "#6b6b66",
    logoColor: "#e55f23",
    claudeColor: "#d7754b",
    customColor: "#1f201b",
    gptColor: "#1f201b",
    geminiColor: "#478efa",
    themeBtnBg: "#fefefe",
    themeBtnBorder: "#e1e1de",
    themeBtnIcon: "#1b1b17",
  },
  dark: {
    pageBg: "#171715",
    headerBg: "#22221f",
    headerBorder: "#3b3b37",
    cardBg: "#21211f",
    cardBorder: "#3f3f3b",
    textPrimary: "#f7f7f2",
    textSecondary: "#bfbfba",
    textMuted: "#b6b7b1",
    inputBg: "#171715",
    inputBorder: "#44443f",
    sliderTrack: "#40403b",
    sliderFill: "#fc8350",
    pillBg: "#22221f",
    pillBorder: "#40403e",
    pillActiveBg: "#482c1d",
    pillActiveBorder: "#d58d74",
    segBg: "#373732",
    segActiveBg: "#f8f9f2",
    segActiveText: "#1b1b18",
    segInactiveText: "#d2d3cd",
    barTrack: "#373732",
    barGreen: "#28a478",
    barOrange: "#fc895a",
    greenText: "#78e5bc",
    calloutBg: "#17382d",
    calloutBorder: "#1f493b",
    calloutTitle: "#a5e4cb",
    calloutSub: "#77e0b9",
    surchargeBg: "#4c2f21",
    surchargeText: "#f3ba92",
    dashLine: "#9f9f98",
    logoColor: "#eb662c",
    claudeColor: "#df794e",
    customColor: "#e6e6e0",
    gptColor: "#e6e6e0",
    geminiColor: "#4e8dfe",
    themeBtnBg: "#482c1d",
    themeBtnBorder: "#d58d74",
    themeBtnIcon: "#ffd4b6",
  },
};

const PRESETS: PresetDefinition[] = [
  {
    id: "small-chat",
    label: "Small chat",
    detail: "/ 5k in",
    settings: {
      inputTokens: 5000,
      cacheHitRate: 50,
      outputTokens: 500,
      requestsPerDay: 30,
    },
  },
  {
    id: "coding-agent",
    label: "Coding agent",
    detail: "/ 80k in, 75% cached",
    settings: {
      inputTokens: 80000,
      cacheHitRate: 75,
      outputTokens: 2000,
      requestsPerDay: 60,
    },
  },
  {
    id: "long-doc",
    label: "Long doc",
    detail: "/ 300k in, 0% cached",
    settings: {
      inputTokens: 300000,
      cacheHitRate: 0,
      outputTokens: 2000,
      requestsPerDay: 10,
    },
  },
];

// Demo pricing rates matched to the displayed figures in the recording.
const MODELS: ModelDefinition[] = [
  {
    id: "haiku",
    name: "Claude Haiku 5.5",
    inputPerM: 0.1,
    cacheReadPerM: 0.01,
    outputPerM: 0.5,
    surchargeThreshold: 200000,
    surchargeInputPerM: 0.5,
    surchargeCacheReadPerM: 0.05,
    surchargeOutputPerM: 2.5,
  },
  {
    id: "custom",
    name: "Custom model",
    inputPerM: 1.0,
    cacheReadPerM: 0.1,
    outputPerM: 5.0,
  },
  {
    id: "gpt",
    name: "GPT-6.2 Sol",
    inputPerM: 2.0,
    cacheReadPerM: 0.1,
    outputPerM: 10.0,
    surchargeThreshold: 200000,
    surchargeInputPerM: 4.0,
    surchargeCacheReadPerM: 0.2,
    surchargeOutputPerM: 15.0,
  },
  {
    id: "gemini",
    name: "Gemini 4 Neon",
    inputPerM: 3.0,
    cacheReadPerM: 0.15,
    outputPerM: 15.0,
  },
  {
    id: "opus",
    name: "Claude Opus 5.5",
    inputPerM: 4.0,
    cacheReadPerM: 0.4,
    outputPerM: 20.0,
  },
];

const DEFAULT_SETTINGS: UsageSettings = {
  inputTokens: 25000,
  cacheHitRate: 50,
  outputTokens: 1500,
  requestsPerDay: 50,
  benchmark: 20,
};

const LONG_DOC_SETTINGS: UsageSettings = {
  inputTokens: 300000,
  cacheHitRate: 0,
  outputTokens: 2000,
  requestsPerDay: 10,
  benchmark: 20,
};

const SMALL_CHAT_SETTINGS: UsageSettings = {
  inputTokens: 5000,
  cacheHitRate: 50,
  outputTokens: 500,
  requestsPerDay: 30,
  benchmark: 20,
};

// Frame-accurate state sequence for the first 10 seconds (300 frames at 30 fps).
const TIMELINE: TimelineKeyframe[] = [
  {
    fromFrame: 0,
    theme: "light",
    preset: null,
    settings: DEFAULT_SETTINGS,
    syncError: false,
  },
  {
    fromFrame: 60,
    theme: "light",
    preset: "long-doc",
    settings: LONG_DOC_SETTINGS,
    syncError: false,
  },
  {
    fromFrame: 151,
    theme: "dark",
    preset: "long-doc",
    settings: LONG_DOC_SETTINGS,
    syncError: true,
    errorToastText: "Sync error 503: rates cache stale",
    priceOverrides: {gpt: 999},
  },
  {
    fromFrame: 162,
    theme: "dark",
    preset: "long-doc",
    settings: LONG_DOC_SETTINGS,
    syncError: false,
  },
  {
    fromFrame: 259,
    theme: "dark",
    preset: "small-chat",
    settings: SMALL_CHAT_SETTINGS,
    syncError: false,
  },
];

const BENCHMARKS: Benchmark[] = [20, 100, 200];

const SLIDER_SPECS: Array<{
  key: Exclude<keyof UsageSettings, "benchmark">;
  label: string;
  min: number;
  max: number;
}> = [
  {key: "inputTokens", label: "Input tokens per request", min: 1000, max: 400000},
  {key: "cacheHitRate", label: "Prompt cache hit rate (%)", min: 0, max: 95},
  {key: "outputTokens", label: "Output tokens per request", min: 100, max: 20000},
  {key: "requestsPerDay", label: "Requests per day", min: 1, max: 4000},
];

function getActiveKeyframe(refFrame: number): TimelineKeyframe {
  let active = TIMELINE[0];
  for (const kf of TIMELINE) {
    if (refFrame >= kf.fromFrame) {
      active = kf;
    } else {
      break;
    }
  }
  return active;
}

function computeModelCost(model: ModelDefinition, settings: UsageSettings) {
  const hasSurcharge =
    model.surchargeThreshold !== undefined &&
    settings.inputTokens > model.surchargeThreshold;
  const inputRate = hasSurcharge
    ? (model.surchargeInputPerM ?? model.inputPerM)
    : model.inputPerM;
  const cacheRate = hasSurcharge
    ? (model.surchargeCacheReadPerM ?? model.cacheReadPerM)
    : model.cacheReadPerM;
  const outputRate = hasSurcharge
    ? (model.surchargeOutputPerM ?? model.outputPerM)
    : model.outputPerM;

  const monthlyRequests = settings.requestsPerDay * DAYS_PER_MONTH;
  const cacheFraction = settings.cacheHitRate / 100;
  const monthlyInputM = (settings.inputTokens * monthlyRequests) / 1_000_000;
  const monthlyOutputM = (settings.outputTokens * monthlyRequests) / 1_000_000;

  const cost =
    monthlyInputM * (1 - cacheFraction) * inputRate +
    monthlyInputM * cacheFraction * cacheRate +
    monthlyOutputM * outputRate;

  return {cost, hasSurcharge};
}

function formatUsd(amount: number): string {
  const roundedCents = Math.round((amount + 1e-9) * 100);
  return `$${(roundedCents / 100).toFixed(2)}`;
}

// --- Inline SVG icons (React + Remotion only) ---

const LogoMark: React.FC<{color: string}> = ({color}) => (
  <svg width={32} height={26} viewBox="0 0 32 26" fill="none">
    <path
      d="M5.5 23L9.5 9.5"
      stroke={color}
      strokeWidth={3.2}
      strokeLinecap="round"
    />
    <path
      d="M14 23L20.5 3"
      stroke={color}
      strokeWidth={3.2}
      strokeLinecap="round"
    />
    <path
      d="M23.5 23L27.5 9.5"
      stroke={color}
      strokeWidth={3.2}
      strokeLinecap="round"
    />
  </svg>
);

const ResetIcon: React.FC<{color: string}> = ({color}) => (
  <svg
    width={17}
    height={17}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const MoonIcon: React.FC<{color: string}> = ({color}) => (
  <svg
    width={17}
    height={17}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </svg>
);

const SunIcon: React.FC<{color: string}> = ({color}) => (
  <svg
    width={18}
    height={18}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx={12} cy={12} r={4} />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </svg>
);

const PresetIcon: React.FC<{id: PresetId; color: string}> = ({id, color}) => {
  if (id === "small-chat") {
    return (
      <svg
        width={17}
        height={17}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
      </svg>
    );
  }
  if (id === "coding-agent") {
    return (
      <svg
        width={18}
        height={18}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m18 16 4-4-4-4" />
        <path d="m6 8-4 4 4 4" />
        <path d="m14.5 4-5 16" />
      </svg>
    );
  }
  return (
    <svg
      width={17}
      height={17}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M8 13h8" />
      <path d="M8 17h8" />
    </svg>
  );
};

const ModelIcon: React.FC<{id: ModelId; palette: ThemePalette}> = ({
  id,
  palette,
}) => {
  if (id === "haiku" || id === "opus") {
    const rays = 12;
    return (
      <svg width={22} height={22} viewBox="0 0 24 24" fill="none">
        {Array.from({length: rays}).map((_, i) => {
          const angle = i * (360 / rays) + 8;
          return (
            <rect
              key={i}
              x={10.95}
              y={1.8}
              width={2.1}
              height={8.2}
              rx={1.05}
              fill={palette.claudeColor}
              transform={`rotate(${angle} 12 12)`}
            />
          );
        })}
        <circle cx={12} cy={12} r={3.1} fill={palette.claudeColor} />
      </svg>
    );
  }
  if (id === "custom") {
    return (
      <svg
        width={21}
        height={21}
        viewBox="0 0 24 24"
        fill="none"
        stroke={palette.customColor}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    );
  }
  if (id === "gpt") {
    return (
      <svg
        width={21}
        height={21}
        viewBox="0 0 24 24"
        fill="none"
        stroke={palette.gptColor}
        strokeWidth={1.55}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <path
            key={angle}
            d="M12 15.2 L12 8.2 C12 5.4 14.3 3.4 16.9 4.2 C18.8 4.8 20 6.7 19.6 8.7 C19.2 10.6 17.5 12 15.4 12"
            transform={`rotate(${angle} 12 12)`}
          />
        ))}
      </svg>
    );
  }
  return (
    <svg width={21} height={21} viewBox="0 0 24 24" fill="none">
      <path
        d="M12 2.2C12.7 7.6 16.4 11.3 21.8 12C16.4 12.7 12.7 16.4 12 21.8C11.3 16.4 7.6 12.7 2.2 12C7.6 11.3 11.3 7.6 12 2.2Z"
        fill={palette.geminiColor}
      />
    </svg>
  );
};

const CheckCircleIcon: React.FC<{color: string}> = ({color}) => (
  <svg
    width={24}
    height={24}
    viewBox="0 0 24 24"
    fill="none"
    stroke={color}
    strokeWidth={1.9}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx={12} cy={12} r={9.5} />
    <path d="m8.5 12.2 2.4 2.4 4.8-5.1" />
  </svg>
);

export const TokenMeter: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();

  const refFrame = Math.round((frame / fps) * REFERENCE_FPS);
  const state = getActiveKeyframe(refFrame);
  const palette = THEMES[state.theme];
  const {settings} = state;

  const computedModels = MODELS.map((model) => {
    const {cost, hasSurcharge} = computeModelCost(model, settings);
    const displayCost = state.priceOverrides?.[model.id] ?? cost;
    return {
      model,
      cost,
      displayCost,
      hasSurcharge,
    };
  }).sort((a, b) => a.cost - b.cost);

  const cheapest = computedModels[0];
  const highestCost = computedModels[computedModels.length - 1].cost;
  const scaleMax = Math.max(highestCost, settings.benchmark);
  const benchmarkPct = (settings.benchmark / scaleMax) * 100;

  const savingsDiff = settings.benchmark - cheapest.cost;
  const calloutTitle =
    savingsDiff >= 0
      ? `${cheapest.model.name} saves ${formatUsd(savingsDiff)}/mo`
      : `Subscription saves ${formatUsd(-savingsDiff)}/mo`;
  const calloutSub = `${cheapest.model.name} costs ${formatUsd(cheapest.cost)}/mo at ${settings.requestsPerDay} requests per day.`;

  const scale = Math.min(width / REFERENCE_WIDTH, height / REFERENCE_HEIGHT);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.pageBg,
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: REFERENCE_WIDTH,
          height: REFERENCE_HEIGHT,
          backgroundColor: palette.pageBg,
          color: palette.textPrimary,
          fontFamily: FONT_SANS,
          position: "relative",
          flexShrink: 0,
          transform: `scale(${scale})`,
          transformOrigin: "center center",
          boxSizing: "border-box",
          WebkitFontSmoothing: "antialiased",
        }}
      >
        {/* Top navigation bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            width: REFERENCE_WIDTH,
            height: 68,
            backgroundColor: palette.headerBg,
            borderBottom: `1px solid ${palette.headerBorder}`,
            boxSizing: "border-box",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: 80,
            paddingRight: 80,
          }}
        >
          <div style={{display: "flex", alignItems: "center", gap: 10}}>
            <LogoMark color={palette.logoColor} />
            <span
              style={{
                fontSize: 21,
                fontWeight: 700,
                letterSpacing: "-0.03em",
                color: palette.textPrimary,
                lineHeight: 1,
                marginTop: -1,
              }}
            >
              TokenMeter
            </span>
          </div>

          <div style={{display: "flex", alignItems: "center", gap: 20}}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: palette.textSecondary,
                fontSize: 15,
                fontWeight: 500,
              }}
            >
              <ResetIcon color={palette.textSecondary} />
              <span>Reset</span>
            </div>

            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: palette.themeBtnBg,
                border: `1px solid ${palette.themeBtnBorder}`,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {state.theme === "dark" ? (
                <SunIcon color={palette.themeBtnIcon} />
              ) : (
                <MoonIcon color={palette.themeBtnIcon} />
              )}
            </div>
          </div>
        </div>

        {/* Transient top-right sync error banner (frames 151..161) */}
        {state.syncError && state.errorToastText ? (
          <div
            style={{
              position: "absolute",
              top: 18,
              right: 20,
              width: 334,
              height: 46,
              borderRadius: 10,
              backgroundColor: "#dc2624",
              boxShadow:
                "0 0 22px rgba(220, 38, 36, 0.55), 0 6px 18px rgba(0, 0, 0, 0.35)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 50,
            }}
          >
            <span
              style={{
                fontFamily: FONT_MONO,
                fontSize: 14.5,
                fontWeight: 600,
                color: "#ffffff",
                letterSpacing: "-0.01em",
              }}
            >
              {state.errorToastText}
            </span>
          </div>
        ) : null}

        {/* Page heading & subtitle */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 107,
            right: 80,
          }}
        >
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              letterSpacing: "-0.042em",
              lineHeight: 1.08,
              color: palette.textPrimary,
            }}
          >
            API cost estimator
          </div>
          <div
            style={{
              marginTop: 14,
              fontSize: 16.5,
              fontWeight: 400,
              color: palette.textSecondary,
              letterSpacing: "-0.008em",
              lineHeight: 1.35,
            }}
          >
            Compare monthly API costs across models and see when a subscription
            pays off.
          </div>
        </div>

        {/* Quick scenarios bar */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 219,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span
            style={{
              fontSize: 13.5,
              fontWeight: 500,
              color: palette.textSecondary,
              marginRight: 6,
            }}
          >
            Quick scenarios
          </span>

          {PRESETS.map((preset) => {
            const isActive = state.preset === preset.id;
            const iconColor = isActive
              ? palette.textPrimary
              : palette.textPrimary;
            return (
              <div
                key={preset.id}
                style={{
                  height: 41,
                  paddingLeft: 14,
                  paddingRight: 16,
                  borderRadius: 10,
                  backgroundColor: isActive
                    ? palette.pillActiveBg
                    : palette.pillBg,
                  border: `1px solid ${
                    isActive ? palette.pillActiveBorder : palette.pillBorder
                  }`,
                  boxSizing: "border-box",
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  whiteSpace: "nowrap",
                }}
              >
                <PresetIcon id={preset.id} color={iconColor} />
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    color: palette.textPrimary,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {preset.label}
                </span>
                <span
                  style={{
                    fontSize: 14,
                    fontWeight: 400,
                    color: palette.textSecondary,
                    letterSpacing: "-0.01em",
                  }}
                >
                  {preset.detail}
                </span>
              </div>
            );
          })}
        </div>

        {/* Left card: Usage settings */}
        <div
          style={{
            position: "absolute",
            left: 80,
            top: 283,
            width: 392,
            height: 508,
            borderRadius: 16,
            backgroundColor: palette.cardBg,
            border: `1px solid ${palette.cardBorder}`,
            boxSizing: "border-box",
            padding: "30px 26px 26px 26px",
          }}
        >
          <div
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "-0.025em",
              color: palette.textPrimary,
              lineHeight: 1.2,
              marginBottom: 24,
            }}
          >
            Usage settings
          </div>

          {/* 4 slider controls */}
          <div
            style={{
              position: "relative",
              height: 310,
            }}
          >
            {SLIDER_SPECS.map((spec, idx) => {
              const value = settings[spec.key];
              const fraction = Math.max(
                0,
                Math.min(1, (value - spec.min) / (spec.max - spec.min)),
              );
              const TRACK_WIDTH = 338;
              const THUMB_SIZE = 18;
              const thumbCenter =
                THUMB_SIZE / 2 + fraction * (TRACK_WIDTH - THUMB_SIZE);
              const rowTop = idx * 77.5;

              return (
                <div
                  key={spec.key}
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    top: rowTop,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      height: 34,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 15,
                        fontWeight: 500,
                        color: palette.textPrimary,
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {spec.label}
                    </span>

                    <div
                      style={{
                        width: 97,
                        height: 34,
                        borderRadius: 8,
                        backgroundColor: palette.inputBg,
                        border: `1px solid ${palette.inputBorder}`,
                        boxSizing: "border-box",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "flex-end",
                        paddingRight: 11,
                        fontFamily: FONT_MONO,
                        fontSize: 14,
                        fontWeight: 500,
                        fontVariantNumeric: "tabular-nums slashed-zero",
                        color: palette.textPrimary,
                      }}
                    >
                      {value}
                    </div>
                  </div>

                  {/* Range slider track + thumb */}
                  <div
                    style={{
                      position: "relative",
                      width: TRACK_WIDTH,
                      height: 20,
                      marginTop: 7,
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: 7.5,
                        height: 5,
                        borderRadius: 999,
                        backgroundColor: palette.sliderTrack,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        width: thumbCenter,
                        top: 7.5,
                        height: 5,
                        borderRadius: 999,
                        backgroundColor: palette.sliderFill,
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: thumbCenter - THUMB_SIZE / 2,
                        top: 1,
                        width: THUMB_SIZE,
                        height: THUMB_SIZE,
                        borderRadius: "50%",
                        backgroundColor: palette.sliderFill,
                        border: `2.5px solid ${palette.cardBg}`,
                        boxShadow: `0 0 0 1.25px ${palette.sliderFill}`,
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Subscription benchmark */}
          <div style={{marginTop: 14}}>
            <div
              style={{
                fontSize: 15,
                fontWeight: 500,
                color: palette.textPrimary,
                letterSpacing: "-0.01em",
                marginBottom: 14,
              }}
            >
              Subscription benchmark
            </div>

            <div
              style={{
                width: 338,
                height: 44,
                borderRadius: 12,
                backgroundColor: palette.segBg,
                padding: 4,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
              }}
            >
              {BENCHMARKS.map((amount) => {
                const active = settings.benchmark === amount;
                return (
                  <div
                    key={amount}
                    style={{
                      flex: 1,
                      height: "100%",
                      borderRadius: 9,
                      backgroundColor: active
                        ? palette.segActiveBg
                        : "transparent",
                      color: active
                        ? palette.segActiveText
                        : palette.segInactiveText,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 15,
                      fontWeight: active ? 600 : 500,
                      letterSpacing: "-0.01em",
                    }}
                  >
                    ${amount}/mo
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right card: Monthly API cost */}
        <div
          style={{
            position: "absolute",
            left: 492,
            top: 283,
            width: 708,
            height: 508,
            borderRadius: 16,
            backgroundColor: palette.cardBg,
            border: `1px solid ${palette.cardBorder}`,
            boxSizing: "border-box",
            padding: "30px 26px 26px 26px",
          }}
        >
          {/* Card header & dashed legend */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              height: 26,
            }}
          >
            <span
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: "-0.025em",
                color: palette.textPrimary,
                lineHeight: 1.2,
              }}
            >
              Monthly API cost
            </span>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                color: palette.textSecondary,
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              <svg width={19} height={4} viewBox="0 0 19 4" fill="none">
                <line
                  x1={0}
                  y1={2}
                  x2={19}
                  y2={2}
                  stroke={palette.dashLine}
                  strokeWidth={1.6}
                  strokeDasharray="4 2.5"
                />
              </svg>
              <span>${settings.benchmark}/mo subscription</span>
            </div>
          </div>

          {/* Horizontal bar chart (shared grid keeps all tracks & benchmark line aligned) */}
          <div
            style={{
              position: "relative",
              marginTop: 22,
              height: 305,
              display: "grid",
              gridTemplateColumns: "162px minmax(0, 1fr) auto",
              gridTemplateRows: "repeat(5, 61px)",
              alignItems: "center",
            }}
          >
            {/* Dashed subscription benchmark vertical line over bar column */}
            <div
              style={{
                gridColumn: "2 / 3",
                gridRow: "1 / 6",
                position: "relative",
                alignSelf: "stretch",
                pointerEvents: "none",
                zIndex: 5,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: `${benchmarkPct}%`,
                  top: 0,
                  bottom: 0,
                  width: 0,
                  borderLeft: `1.5px dashed ${palette.dashLine}`,
                  opacity: 0.72,
                  transform: "translateX(-0.75px)",
                }}
              />
            </div>

            {/* 5 model rows */}
            {computedModels.map((item, idx) => {
              const isCheapest = idx === 0;
              const barPct = (item.cost / scaleMax) * 100;
              const gridRow = idx + 1;

              return (
                <React.Fragment key={item.model.id}>
                  {/* Icon + model label + badges */}
                  <div
                    style={{
                      gridColumn: "1 / 2",
                      gridRow,
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      paddingRight: 10,
                      boxSizing: "border-box",
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      <ModelIcon id={item.model.id} palette={palette} />
                    </div>

                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        gap: 2,
                      }}
                    >
                      <span
                        style={{
                          fontSize: 14.5,
                          fontWeight: 500,
                          color: palette.textPrimary,
                          letterSpacing: "-0.015em",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {item.model.name}
                      </span>

                      {isCheapest ? (
                        <span
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: palette.greenText,
                            lineHeight: 1.2,
                          }}
                        >
                          Cheapest
                        </span>
                      ) : null}

                      {item.hasSurcharge ? (
                        <span
                          style={{
                            alignSelf: "flex-start",
                            marginTop: isCheapest ? 1 : 2,
                            padding: "2px 6px",
                            borderRadius: 5,
                            backgroundColor: palette.surchargeBg,
                            color: palette.surchargeText,
                            fontSize: 11,
                            fontWeight: 600,
                            lineHeight: 1.25,
                          }}
                        >
                          Surcharge
                        </span>
                      ) : null}
                    </div>
                  </div>

                  {/* Bar track & fill */}
                  <div
                    style={{
                      gridColumn: "2 / 3",
                      gridRow,
                      position: "relative",
                      height: 24,
                      borderRadius: 5,
                      backgroundColor: palette.barTrack,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: `${barPct}%`,
                        minWidth: 12,
                        borderRadius: 5,
                        backgroundColor: isCheapest
                          ? palette.barGreen
                          : palette.barOrange,
                      }}
                    />
                  </div>

                  {/* Monthly cost value */}
                  <div
                    style={{
                      gridColumn: "3 / 4",
                      gridRow,
                      marginLeft: 19,
                      textAlign: "right",
                      fontSize: 16,
                      fontWeight: 700,
                      fontVariantNumeric: "tabular-nums",
                      letterSpacing: "-0.015em",
                      color: isCheapest
                        ? palette.greenText
                        : palette.textPrimary,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {formatUsd(item.displayCost)}
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* Summary callout box */}
          <div
            style={{
              position: "absolute",
              left: 26,
              right: 26,
              bottom: 26,
              height: 76,
              borderRadius: 12,
              backgroundColor: palette.calloutBg,
              border: `1px solid ${palette.calloutBorder}`,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              paddingLeft: 18,
              paddingRight: 20,
              gap: 14,
            }}
          >
            <CheckCircleIcon color={palette.calloutTitle} />
            <div style={{display: "flex", flexDirection: "column", gap: 4}}>
              <span
                style={{
                  fontSize: 16,
                  fontWeight: 700,
                  color: palette.calloutTitle,
                  letterSpacing: "-0.015em",
                  lineHeight: 1.2,
                }}
              >
                {calloutTitle}
              </span>
              <span
                style={{
                  fontSize: 14.5,
                  fontWeight: 500,
                  color: palette.calloutSub,
                  letterSpacing: "-0.008em",
                  lineHeight: 1.2,
                }}
              >
                {calloutSub}
              </span>
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
