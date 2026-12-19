import React from 'react';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';

export type ThemeMode = 'light' | 'dark';
export type ScenarioId = 'small-chat' | 'coding-agent' | 'long-doc';
export type ModelIconKind = 'claude' | 'custom' | 'gpt' | 'gemini';

export interface UsageInputs {
  inputTokens: number;
  cacheHitRate: number;
  outputTokens: number;
  requestsPerDay: number;
}

export interface DemoModelConfig {
  id: string;
  name: string;
  icon: ModelIconKind;
  /** Demo pricing in USD per 1M input tokens */
  inputPerMillion: number;
  /** Demo pricing in USD per 1M cached input tokens */
  cachedInputPerMillion: number;
  /** Demo pricing in USD per 1M output tokens */
  outputPerMillion: number;
  /** Input token threshold above which long-context surcharge rates apply */
  surchargeThreshold?: number;
  surchargeInputPerMillion?: number;
  surchargeOutputPerMillion?: number;
}

export interface ScenarioPreset {
  id: ScenarioId;
  title: string;
  summary: string;
  inputs: UsageInputs;
}

export interface TimelineKeyframe {
  /** Frame index in the 30 fps reference timeline */
  fromFrame: number;
  theme: ThemeMode;
  activeScenario: ScenarioId | null;
  inputs: UsageInputs;
  benchmark: number;
  /** Transient sync-error overlay and stale price override */
  syncError?: {
    message: string;
    staleModelId: string;
    staleDisplayPrice: number;
  };
}

export interface TokenMeterProps {
  /** Editable timeline keyframes (30 fps reference frames). Defaults to the first 10s sequence. */
  timeline?: readonly TimelineKeyframe[];
  /** Editable demo model rate table (demo data only). */
  models?: readonly DemoModelConfig[];
  /** Editable quick-scenario preset definitions. */
  scenarios?: readonly ScenarioPreset[];
}

const REFERENCE_WIDTH = 1280;
const REFERENCE_HEIGHT = 800;
const REFERENCE_FPS = 30;
const HEADER_HEIGHT = 69;
const DAYS_PER_MONTH = 30;

const SANS_FONT =
  "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif";
const MONO_FONT =
  "'JetBrains Mono', 'SFMono-Regular', ui-monospace, Menlo, Monaco, Consolas, monospace";

export const DEMO_MODELS: readonly DemoModelConfig[] = [
  {
    id: 'claude-haiku-5-5',
    name: 'Claude Haiku 5.5',
    icon: 'claude',
    inputPerMillion: 0.1,
    cachedInputPerMillion: 0.01,
    outputPerMillion: 0.5,
    surchargeThreshold: 200_000,
    surchargeInputPerMillion: 0.5,
    surchargeOutputPerMillion: 2.5,
  },
  {
    id: 'custom-model',
    name: 'Custom model',
    icon: 'custom',
    inputPerMillion: 1.0,
    cachedInputPerMillion: 0.1,
    outputPerMillion: 5.0,
  },
  {
    id: 'gpt-6-2-sol',
    name: 'GPT-6.2 Sol',
    icon: 'gpt',
    inputPerMillion: 2.0,
    cachedInputPerMillion: 0.1,
    outputPerMillion: 10.0,
    surchargeThreshold: 200_000,
    surchargeInputPerMillion: 4.0,
    surchargeOutputPerMillion: 15.0,
  },
  {
    id: 'gemini-4-neon',
    name: 'Gemini 4 Neon',
    icon: 'gemini',
    inputPerMillion: 3.0,
    cachedInputPerMillion: 0.15,
    outputPerMillion: 15.0,
  },
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    icon: 'claude',
    inputPerMillion: 4.0,
    cachedInputPerMillion: 0.4,
    outputPerMillion: 20.0,
  },
];

export const SCENARIOS: readonly ScenarioPreset[] = [
  {
    id: 'small-chat',
    title: 'Small chat',
    summary: '5k in',
    inputs: {
      inputTokens: 5000,
      cacheHitRate: 50,
      outputTokens: 500,
      requestsPerDay: 30,
    },
  },
  {
    id: 'coding-agent',
    title: 'Coding agent',
    summary: '80k in, 75% cached',
    inputs: {
      inputTokens: 80000,
      cacheHitRate: 75,
      outputTokens: 2000,
      requestsPerDay: 40,
    },
  },
  {
    id: 'long-doc',
    title: 'Long doc',
    summary: '300k in, 0% cached',
    inputs: {
      inputTokens: 300000,
      cacheHitRate: 0,
      outputTokens: 2000,
      requestsPerDay: 10,
    },
  },
];

const DEFAULT_INPUTS: UsageInputs = {
  inputTokens: 25000,
  cacheHitRate: 50,
  outputTokens: 1500,
  requestsPerDay: 50,
};

const LONG_DOC_INPUTS: UsageInputs = SCENARIOS[2].inputs;
const SMALL_CHAT_INPUTS: UsageInputs = SCENARIOS[0].inputs;

export const DEFAULT_TIMELINE: readonly TimelineKeyframe[] = [
  {
    fromFrame: 0,
    theme: 'light',
    activeScenario: null,
    inputs: DEFAULT_INPUTS,
    benchmark: 20,
  },
  {
    fromFrame: 60,
    theme: 'light',
    activeScenario: 'long-doc',
    inputs: LONG_DOC_INPUTS,
    benchmark: 20,
  },
  {
    fromFrame: 151,
    theme: 'dark',
    activeScenario: 'long-doc',
    inputs: LONG_DOC_INPUTS,
    benchmark: 20,
    syncError: {
      message: 'Sync error 503: rates cache stale',
      staleModelId: 'gpt-6-2-sol',
      staleDisplayPrice: 999,
    },
  },
  {
    fromFrame: 162,
    theme: 'dark',
    activeScenario: 'long-doc',
    inputs: LONG_DOC_INPUTS,
    benchmark: 20,
  },
  {
    fromFrame: 259,
    theme: 'dark',
    activeScenario: 'small-chat',
    inputs: SMALL_CHAT_INPUTS,
    benchmark: 20,
  },
];

const BENCHMARK_OPTIONS = [20, 100, 200] as const;

interface ThemeTokens {
  headerBg: string;
  headerBorder: string;
  pageBg: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  pillBg: string;
  pillBorder: string;
  pillActiveBg: string;
  pillActiveBorder: string;
  inputBg: string;
  inputBorder: string;
  sliderTrack: string;
  sliderFill: string;
  segBg: string;
  segActiveBg: string;
  segActiveText: string;
  segInactiveText: string;
  barTrack: string;
  barCheapest: string;
  barDefault: string;
  cheapestText: string;
  surchargeBg: string;
  surchargeText: string;
  dashedLine: string;
  calloutBg: string;
  calloutTitle: string;
  calloutSub: string;
  calloutIcon: string;
  themeBtnBg: string;
  themeBtnBorder: string;
  themeBtnIcon: string;
  claudeIcon: string;
  geminiIcon: string;
}

const THEMES: Record<ThemeMode, ThemeTokens> = {
  light: {
    headerBg: '#ffffff',
    headerBorder: '#e2e2de',
    pageBg: '#f8f9f4',
    cardBg: '#ffffff',
    cardBorder: '#e2e2de',
    textPrimary: '#161614',
    textSecondary: '#585954',
    textMuted: '#686964',
    accent: '#e86229',
    pillBg: '#ffffff',
    pillBorder: '#e2e2de',
    pillActiveBg: '#fff1e6',
    pillActiveBorder: '#cb693e',
    inputBg: '#f8f9f4',
    inputBorder: '#dfdfd9',
    sliderTrack: '#e1e1dc',
    sliderFill: '#e86229',
    segBg: '#eeeee9',
    segActiveBg: '#1c1c1a',
    segActiveText: '#ffffff',
    segInactiveText: '#5c5d58',
    barTrack: '#eeeee9',
    barCheapest: '#26a475',
    barDefault: '#f8864e',
    cheapestText: '#147451',
    surchargeBg: '#faf0e6',
    surchargeText: '#9c4c1e',
    dashedLine: '#636360',
    calloutBg: '#eef8f2',
    calloutTitle: '#106645',
    calloutSub: '#1b7753',
    calloutIcon: '#106645',
    themeBtnBg: '#ffffff',
    themeBtnBorder: '#e2e2de',
    themeBtnIcon: '#1f1f1d',
    claudeIcon: '#d96b43',
    geminiIcon: '#5b8bf5',
  },
  dark: {
    headerBg: '#22221f',
    headerBorder: '#3c3c38',
    pageBg: '#171715',
    cardBg: '#22221f',
    cardBorder: '#3a3a37',
    textPrimary: '#f6f6f2',
    textSecondary: '#b4b5af',
    textMuted: '#9e9f99',
    accent: '#fb844d',
    pillBg: '#22221f',
    pillBorder: '#3e3e3a',
    pillActiveBg: '#462b1c',
    pillActiveBorder: '#d17854',
    inputBg: '#171715',
    inputBorder: '#3e3e3a',
    sliderTrack: '#3e3e39',
    sliderFill: '#fb844d',
    segBg: '#363631',
    segActiveBg: '#f8f9f4',
    segActiveText: '#171715',
    segInactiveText: '#b1b2ac',
    barTrack: '#373732',
    barCheapest: '#22a576',
    barDefault: '#fb8852',
    cheapestText: '#62cf9f',
    surchargeBg: '#4c301e',
    surchargeText: '#f3aa76',
    dashedLine: '#adadab',
    calloutBg: '#16372c',
    calloutTitle: '#6cdab0',
    calloutSub: '#56c298',
    calloutIcon: '#6cdab0',
    themeBtnBg: '#482d1e',
    themeBtnBorder: '#d47c57',
    themeBtnIcon: '#f6f6f2',
    claudeIcon: '#df7148',
    geminiIcon: '#6391f7',
  },
};

interface ComputedModelRow {
  model: DemoModelConfig;
  monthlyCost: number;
  displayedPrice: number;
  hasSurcharge: boolean;
  isCheapest: boolean;
}

function computeModelRows(
  models: readonly DemoModelConfig[],
  inputs: UsageInputs,
  syncError?: TimelineKeyframe['syncError'],
): ComputedModelRow[] {
  const monthlyRequests = inputs.requestsPerDay * DAYS_PER_MONTH;
  const cacheFraction = Math.min(1, Math.max(0, inputs.cacheHitRate / 100));
  const totalInputM = (inputs.inputTokens * monthlyRequests) / 1_000_000;
  const totalOutputM = (inputs.outputTokens * monthlyRequests) / 1_000_000;

  const calculated = models.map((model) => {
    const hasSurcharge =
      model.surchargeThreshold !== undefined &&
      inputs.inputTokens > model.surchargeThreshold;

    const inputRate =
      hasSurcharge && model.surchargeInputPerMillion !== undefined
        ? model.surchargeInputPerMillion
        : model.inputPerMillion;
    const outputRate =
      hasSurcharge && model.surchargeOutputPerMillion !== undefined
        ? model.surchargeOutputPerMillion
        : model.outputPerMillion;

    const uncachedInputCost = totalInputM * (1 - cacheFraction) * inputRate;
    const cachedInputCost = totalInputM * cacheFraction * model.cachedInputPerMillion;
    const outputCost = totalOutputM * outputRate;
    const monthlyCost = uncachedInputCost + cachedInputCost + outputCost;

    const displayedPrice =
      syncError && syncError.staleModelId === model.id
        ? syncError.staleDisplayPrice
        : monthlyCost;

    return {
      model,
      monthlyCost,
      displayedPrice,
      hasSurcharge,
      isCheapest: false,
    };
  });

  calculated.sort((a, b) => a.monthlyCost - b.monthlyCost);
  if (calculated.length > 0) {
    calculated[0].isCheapest = true;
  }

  return calculated;
}

function resolveKeyframe(
  timeline: readonly TimelineKeyframe[],
  refFrame: number,
): TimelineKeyframe {
  let active = timeline[0];
  for (let i = 0; i < timeline.length; i++) {
    if (refFrame >= timeline[i].fromFrame) {
      active = timeline[i];
    } else {
      break;
    }
  }
  return active;
}

function formatUsd(amount: number): string {
  const rounded = Math.round((amount + 1e-9) * 100) / 100;
  return `$${rounded.toFixed(2)}`;
}

/* ---------- Inline Vector Icons ---------- */

const LogoMark: React.FC<{ color: string }> = ({ color }) => (
  <svg width={26} height={24} viewBox="0 0 26 24" fill="none" aria-hidden="true">
    <line
      x1={3.5}
      y1={20}
      x2={8.5}
      y2={7.5}
      stroke={color}
      strokeWidth={3.1}
      strokeLinecap="round"
    />
    <line
      x1={10.5}
      y1={20}
      x2={17.2}
      y2={3.5}
      stroke={color}
      strokeWidth={3.1}
      strokeLinecap="round"
    />
    <line
      x1={17.8}
      y1={20}
      x2={21.6}
      y2={11}
      stroke={color}
      strokeWidth={3.1}
      strokeLinecap="round"
    />
  </svg>
);

const ResetIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M3 12a9 9 0 1 0 3-6.7L3 8"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M3 3v5h5"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const MoonIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      d="M12 3a6.5 6.5 0 0 0 9 9 9 9 0 1 1-9-9Z"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SunIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx={12} cy={12} r={4} stroke={color} strokeWidth={1.9} />
    <path
      d="M12 2.5v2.2M12 19.3v2.2M4.93 4.93l1.55 1.55M17.52 17.52l1.55 1.55M2.5 12h2.2M19.3 12h2.2M4.93 19.07l1.55-1.55M17.52 6.48l1.55-1.55"
      stroke={color}
      strokeWidth={1.9}
      strokeLinecap="round"
    />
  </svg>
);

const ScenarioIcon: React.FC<{ id: ScenarioId; color: string }> = ({ id, color }) => {
  if (id === 'small-chat') {
    return (
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"
          stroke={color}
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (id === 'coding-agent') {
    return (
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="m7 8-4 4 4 4M17 8l4 4-4 4M13.5 5.5l-3 13"
          stroke={color}
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2Z"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 2v6h6M8 13h8M8 17h6"
        stroke={color}
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const ModelIcon: React.FC<{ kind: ModelIconKind; theme: ThemeTokens }> = ({
  kind,
  theme,
}) => {
  if (kind === 'claude') {
    const rays = Array.from({ length: 12 }, (_, idx) => idx * 30);
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        {rays.map((deg) => (
          <path
            key={deg}
            d="M12 2.2 L12.95 9.8 L11.05 9.8 Z"
            fill={theme.claudeIcon}
            transform={`rotate(${deg} 12 12)`}
          />
        ))}
        <circle cx={12} cy={12} r={2.2} fill={theme.claudeIcon} />
      </svg>
    );
  }

  if (kind === 'custom') {
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"
          stroke={theme.textPrimary}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="m3.3 7 8.7 5 8.7-5M12 22V12"
          stroke={theme.textPrimary}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (kind === 'gemini') {
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2.5C12.9 8.1 15.9 11.1 21.5 12C15.9 12.9 12.9 15.9 12 21.5C11.1 15.9 8.1 12.9 2.5 12C8.1 11.1 11.1 8.1 12 2.5Z"
          fill={theme.geminiIcon}
        />
      </svg>
    );
  }

  // OpenAI-style 6-lobe knot
  const petals = Array.from({ length: 6 }, (_, idx) => idx * 60);
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {petals.map((deg) => (
        <path
          key={deg}
          d="M12 9.4 V4.8 A3.4 3.4 0 0 1 17.8 7.1 L14.5 10.6"
          stroke={theme.textPrimary}
          strokeWidth={1.6}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
    </svg>
  );
};

const CheckCircleIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width={21} height={21} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx={12} cy={12} r={9.2} stroke={color} strokeWidth={1.8} />
    <path
      d="m8.6 12.3 2.3 2.3 4.6-4.9"
      stroke={color}
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/* ---------- Reusable Control Components ---------- */

interface SliderFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  theme: ThemeTokens;
}

const SliderField: React.FC<SliderFieldProps> = ({
  label,
  value,
  min,
  max,
  theme,
}) => {
  const frac = Math.min(1, Math.max(0, (value - min) / (max - min)));
  const thumbRadius = 9;
  const thumbLeftExpr = `calc(${(frac * 100).toFixed(4)}% + ${(
    thumbRadius -
    2 * thumbRadius * frac
  ).toFixed(2)}px)`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span
          style={{
            fontSize: 14,
            fontWeight: 500,
            color: theme.textPrimary,
            letterSpacing: '-0.01em',
          }}
        >
          {label}
        </span>
        <div
          style={{
            width: 96,
            height: 34,
            borderRadius: 7,
            backgroundColor: theme.inputBg,
            border: `1px solid ${theme.inputBorder}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            padding: '0 11px',
            boxSizing: 'border-box',
            fontFamily: MONO_FONT,
            fontSize: 14,
            fontWeight: 500,
            color: theme.textPrimary,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value}
        </div>
      </div>

      {/* Custom range track & dual-ring thumb */}
      <div
        style={{
          position: 'relative',
          height: 18,
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '100%',
            height: 4,
            borderRadius: 999,
            backgroundColor: theme.sliderTrack,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: thumbLeftExpr,
              backgroundColor: theme.sliderFill,
              borderRadius: 999,
            }}
          />
        </div>

        <div
          style={{
            position: 'absolute',
            left: thumbLeftExpr,
            top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 18,
            height: 18,
            borderRadius: '50%',
            backgroundColor: theme.cardBg,
            border: `1.5px solid ${theme.sliderFill}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 11,
              height: 11,
              borderRadius: '50%',
              backgroundColor: theme.sliderFill,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/* ---------- Main Remotion Component ---------- */

export const TokenMeter: React.FC<TokenMeterProps> = ({
  timeline = DEFAULT_TIMELINE,
  models = DEMO_MODELS,
  scenarios = SCENARIOS,
}) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  const refFrame = Math.round((frame * REFERENCE_FPS) / fps);
  const state = resolveKeyframe(timeline, refFrame);
  const theme = THEMES[state.theme];

  const rows = computeModelRows(models, state.inputs, state.syncError);
  const maxActualCost = rows.reduce((acc, r) => Math.max(acc, r.monthlyCost), 0);
  const scaleMax = Math.max(maxActualCost, state.benchmark, 1);
  const benchmarkPct = (state.benchmark / scaleMax) * 100;

  const cheapest = rows[0];
  const savingsDiff = state.benchmark - cheapest.monthlyCost;
  const calloutTitle =
    savingsDiff >= 0
      ? `${cheapest.model.name} saves ${formatUsd(savingsDiff)}/mo`
      : `Subscription saves ${formatUsd(Math.abs(savingsDiff))}/mo`;
  const calloutSubtitle = `${cheapest.model.name} costs ${formatUsd(
    cheapest.monthlyCost,
  )}/mo at ${state.inputs.requestsPerDay} requests per day.`;

  // Preserve the complete 800px reference UI height on a 1920x1080 master (scale = 1.35)
  // and center horizontally (and vertically if a taller aspect ratio is used).
  const scale = Math.min(width / REFERENCE_WIDTH, height / REFERENCE_HEIGHT);
  const scaledWidth = REFERENCE_WIDTH * scale;
  const scaledHeight = REFERENCE_HEIGHT * scale;
  const offsetX = (width - scaledWidth) / 2;
  const offsetY = (height - scaledHeight) / 2;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: theme.pageBg,
        overflow: 'hidden',
        fontFamily: SANS_FONT,
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
      }}
    >
      {/* Full-bleed header backdrop so side margins stay seamless on 16:9 masters */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: offsetY,
          height: HEADER_HEIGHT * scale,
          backgroundColor: theme.headerBg,
          borderBottom: `${scale}px solid ${theme.headerBorder}`,
          boxSizing: 'border-box',
        }}
      />

      {/* Centered 1280 x 800 reference design stage */}
      <div
        style={{
          position: 'absolute',
          left: offsetX,
          top: offsetY,
          width: REFERENCE_WIDTH,
          height: REFERENCE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: 'top left',
          color: theme.textPrimary,
          boxSizing: 'border-box',
        }}
      >
        {/* Top Navigation Bar */}
        <header
          style={{
            height: HEADER_HEIGHT,
            width: '100%',
            backgroundColor: theme.headerBg,
            borderBottom: `1px solid ${theme.headerBorder}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 1120,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            {/* Brand */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <LogoMark color={theme.accent} />
              <span
                style={{
                  fontSize: 19,
                  fontWeight: 700,
                  letterSpacing: '-0.03em',
                  color: theme.textPrimary,
                  lineHeight: 1,
                }}
              >
                TokenMeter
              </span>
            </div>

            {/* Header Controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 7,
                  color: theme.textSecondary,
                  fontSize: 13.5,
                  fontWeight: 500,
                }}
              >
                <ResetIcon color={theme.textSecondary} />
                <span>Reset</span>
              </div>

              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 10,
                  backgroundColor: theme.themeBtnBg,
                  border:
                    state.theme === 'dark'
                      ? `1.5px solid ${theme.themeBtnBorder}`
                      : `1px solid ${theme.themeBtnBorder}`,
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {state.theme === 'light' ? (
                  <MoonIcon color={theme.themeBtnIcon} />
                ) : (
                  <SunIcon color={theme.themeBtnIcon} />
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Transient Sync Error Toast (frames 151..161 in 30fps reference) */}
        {state.syncError ? (
          <div
            style={{
              position: 'absolute',
              top: 18,
              right: 21,
              width: 334,
              height: 46,
              borderRadius: 8,
              backgroundColor: '#de2421',
              boxShadow:
                '0 4px 24px rgba(222, 36, 33, 0.55), 0 0 14px rgba(222, 36, 33, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
            }}
          >
            <span
              style={{
                fontFamily: MONO_FONT,
                fontSize: 13.5,
                fontWeight: 700,
                color: '#ffffff',
                letterSpacing: '-0.015em',
                whiteSpace: 'nowrap',
              }}
            >
              {state.syncError.message}
            </span>
          </div>
        ) : null}

        {/* Main Content Container */}
        <main
          style={{
            width: 1120,
            margin: '0 auto',
            paddingTop: 42,
            boxSizing: 'border-box',
          }}
        >
          {/* Hero Title & Subtitle */}
          <h1
            style={{
              margin: 0,
              fontSize: 48,
              fontWeight: 700,
              letterSpacing: '-0.045em',
              lineHeight: 1.08,
              color: theme.textPrimary,
            }}
          >
            API cost estimator
          </h1>
          <p
            style={{
              margin: '12px 0 0 0',
              fontSize: 16,
              fontWeight: 400,
              lineHeight: 1.4,
              letterSpacing: '-0.01em',
              color: theme.textSecondary,
            }}
          >
            Compare monthly API costs across models and see when a subscription pays
            off.
          </p>

          {/* Quick Scenarios Row */}
          <div
            style={{
              marginTop: 28,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <span
              style={{
                fontSize: 13.5,
                fontWeight: 500,
                color: theme.textSecondary,
                marginRight: 6,
                letterSpacing: '-0.01em',
              }}
            >
              Quick scenarios
            </span>

            {scenarios.map((preset) => {
              const isActive = state.activeScenario === preset.id;
              return (
                <div
                  key={preset.id}
                  style={{
                    height: 40,
                    padding: '0 14px',
                    borderRadius: 8,
                    backgroundColor: isActive ? theme.pillActiveBg : theme.pillBg,
                    border: `1px solid ${
                      isActive ? theme.pillActiveBorder : theme.pillBorder
                    }`,
                    boxSizing: 'border-box',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                  }}
                >
                  <ScenarioIcon id={preset.id} color={theme.textPrimary} />
                  <span
                    style={{
                      fontSize: 13.5,
                      fontWeight: 600,
                      color: theme.textPrimary,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    {preset.title}
                  </span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 400,
                      color: theme.textMuted,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    / {preset.summary}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Two-Column Estimator Cards */}
          <div
            style={{
              marginTop: 24,
              display: 'grid',
              gridTemplateColumns: '392px 1fr',
              gap: 16,
              height: 508,
            }}
          >
            {/* Left Card: Usage settings */}
            <section
              style={{
                backgroundColor: theme.cardBg,
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: 14,
                padding: '28px 26px 26px 26px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: 21,
                  fontWeight: 700,
                  letterSpacing: '-0.025em',
                  lineHeight: 1.2,
                  color: theme.textPrimary,
                }}
              >
                Usage settings
              </h2>

              <div
                style={{
                  marginTop: 23,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 19,
                }}
              >
                <SliderField
                  label="Input tokens per request"
                  value={state.inputs.inputTokens}
                  min={1000}
                  max={400000}
                  theme={theme}
                />
                <SliderField
                  label="Prompt cache hit rate (%)"
                  value={state.inputs.cacheHitRate}
                  min={0}
                  max={95}
                  theme={theme}
                />
                <SliderField
                  label="Output tokens per request"
                  value={state.inputs.outputTokens}
                  min={100}
                  max={20000}
                  theme={theme}
                />
                <SliderField
                  label="Requests per day"
                  value={state.inputs.requestsPerDay}
                  min={1}
                  max={5000}
                  theme={theme}
                />
              </div>

              {/* Subscription Benchmark Segmented Control */}
              <div style={{ marginTop: 'auto' }}>
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: theme.textPrimary,
                    letterSpacing: '-0.01em',
                    marginBottom: 12,
                  }}
                >
                  Subscription benchmark
                </div>
                <div
                  style={{
                    height: 44,
                    borderRadius: 10,
                    backgroundColor: theme.segBg,
                    padding: 4,
                    boxSizing: 'border-box',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 4,
                  }}
                >
                  {BENCHMARK_OPTIONS.map((amount) => {
                    const isSelected = state.benchmark === amount;
                    return (
                      <div
                        key={amount}
                        style={{
                          borderRadius: 7,
                          backgroundColor: isSelected
                            ? theme.segActiveBg
                            : 'transparent',
                          color: isSelected
                            ? theme.segActiveText
                            : theme.segInactiveText,
                          fontSize: 13.5,
                          fontWeight: isSelected ? 600 : 500,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          letterSpacing: '-0.01em',
                        }}
                      >
                        ${amount}/mo
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Right Card: Monthly API cost */}
            <section
              style={{
                backgroundColor: theme.cardBg,
                border: `1px solid ${theme.cardBorder}`,
                borderRadius: 14,
                padding: '28px 28px 26px 28px',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* Card Header & Legend */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <h2
                  style={{
                    margin: 0,
                    fontSize: 21,
                    fontWeight: 700,
                    letterSpacing: '-0.025em',
                    lineHeight: 1.2,
                    color: theme.textPrimary,
                  }}
                >
                  Monthly API cost
                </h2>

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    fontSize: 13.5,
                    fontWeight: 400,
                    color: theme.textSecondary,
                  }}
                >
                  <svg
                    width={22}
                    height={4}
                    viewBox="0 0 22 4"
                    fill="none"
                    aria-hidden="true"
                  >
                    <line
                      x1={0}
                      y1={2}
                      x2={22}
                      y2={2}
                      stroke={theme.dashedLine}
                      strokeWidth={1.6}
                      strokeDasharray="5 3"
                    />
                  </svg>
                  <span>${state.benchmark}/mo subscription</span>
                </div>
              </div>

              {/* Horizontal Bar Chart with Benchmark Reference Line */}
              <div
                style={{
                  marginTop: 26,
                  height: 305,
                  display: 'grid',
                  gridTemplateColumns: '164px 1fr auto',
                  gridTemplateRows: `repeat(${rows.length}, 1fr)`,
                  alignItems: 'center',
                  position: 'relative',
                }}
              >
                {rows.map((row, idx) => {
                  const barPct = Math.min(
                    100,
                    Math.max(0, (row.monthlyCost / scaleMax) * 100),
                  );
                  const gridRow = idx + 1;

                  return (
                    <React.Fragment key={row.model.id}>
                      {/* Column 1: Model Icon, Name & Badges */}
                      <div
                        style={{
                          gridColumn: 1,
                          gridRow,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          paddingRight: 10,
                          boxSizing: 'border-box',
                        }}
                      >
                        <div
                          style={{
                            width: 22,
                            height: 22,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <ModelIcon kind={row.model.icon} theme={theme} />
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                            minWidth: 0,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 14,
                              fontWeight: 600,
                              lineHeight: 1.25,
                              letterSpacing: '-0.01em',
                              color: theme.textPrimary,
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {row.model.name}
                          </span>
                          {row.isCheapest ? (
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                lineHeight: 1.2,
                                color: theme.cheapestText,
                              }}
                            >
                              Cheapest
                            </span>
                          ) : null}
                          {row.hasSurcharge ? (
                            <span
                              style={{
                                alignSelf: 'flex-start',
                                fontSize: 11,
                                fontWeight: 600,
                                lineHeight: 1.2,
                                padding: '2px 6px',
                                borderRadius: 4,
                                backgroundColor: theme.surchargeBg,
                                color: theme.surchargeText,
                                marginTop: 1,
                              }}
                            >
                              Surcharge
                            </span>
                          ) : null}
                        </div>
                      </div>

                      {/* Column 2: Bar Track & Fill */}
                      <div
                        style={{
                          gridColumn: 2,
                          gridRow,
                          height: 23,
                          borderRadius: 5,
                          backgroundColor: theme.barTrack,
                          overflow: 'hidden',
                          position: 'relative',
                        }}
                      >
                        <div
                          style={{
                            height: '100%',
                            width: `${barPct.toFixed(4)}%`,
                            minWidth: 11,
                            borderRadius: 5,
                            backgroundColor: row.isCheapest
                              ? theme.barCheapest
                              : theme.barDefault,
                          }}
                        />
                      </div>

                      {/* Column 3: Monthly Cost Value */}
                      <div
                        style={{
                          gridColumn: 3,
                          gridRow,
                          paddingLeft: 18,
                          textAlign: 'right',
                          fontSize: 15.5,
                          fontWeight: 700,
                          letterSpacing: '-0.015em',
                          fontVariantNumeric: 'tabular-nums',
                          color: row.isCheapest
                            ? theme.cheapestText
                            : theme.textPrimary,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatUsd(row.displayedPrice)}
                      </div>
                    </React.Fragment>
                  );
                })}

                {/* Benchmark Vertical Dashed Reference Line spanning the Bar Track column */}
                <div
                  style={{
                    gridColumn: 2,
                    gridRow: `1 / ${rows.length + 1}`,
                    alignSelf: 'stretch',
                    justifySelf: 'stretch',
                    position: 'relative',
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      left: `${benchmarkPct.toFixed(4)}%`,
                      top: 2,
                      bottom: 2,
                      width: 0,
                      borderLeft: `1.5px dashed ${theme.dashedLine}`,
                      transform: 'translateX(-0.5px)',
                    }}
                  />
                </div>
              </div>

              {/* Savings Callout Banner */}
              <div
                style={{
                  marginTop: 21,
                  height: 76,
                  borderRadius: 10,
                  backgroundColor: theme.calloutBg,
                  padding: '0 20px',
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                  <CheckCircleIcon color={theme.calloutIcon} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      lineHeight: 1.3,
                      letterSpacing: '-0.015em',
                      color: theme.calloutTitle,
                    }}
                  >
                    {calloutTitle}
                  </div>
                  <div
                    style={{
                      fontSize: 13.5,
                      fontWeight: 400,
                      lineHeight: 1.35,
                      letterSpacing: '-0.005em',
                      color: theme.calloutSub,
                    }}
                  >
                    {calloutSubtitle}
                  </div>
                </div>
              </div>
            </section>
          </div>
        </main>
      </div>
    </AbsoluteFill>
  );
};
