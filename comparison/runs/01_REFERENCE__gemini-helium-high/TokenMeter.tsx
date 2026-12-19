import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';

type ThemeMode = 'light' | 'dark';
type ScenarioId = 'small' | 'coding' | 'long';
type ModelId = 'haiku' | 'custom' | 'gpt' | 'gemini' | 'opus';

interface ThemePalette {
  pageBg: string;
  surfaceBg: string;
  border: string;
  borderSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
  accentBar: string;
  accentStrong: string;
  accentSoftBg: string;
  accentSoftBorder: string;
  accentSoftText: string;
  trackBg: string;
  sliderTrackBg: string;
  inputBg: string;
  inputBorder: string;
  cheapestBar: string;
  cheapestText: string;
  calloutBg: string;
  calloutBorder: string;
  calloutText: string;
  calloutTitle: string;
  benchmarkTrackBg: string;
  benchmarkActiveBg: string;
  benchmarkActiveText: string;
  surchargeBg: string;
  surchargeText: string;
  dashedLine: string;
  thumbOuterBorder: string;
  errorBg: string;
  errorText: string;
  errorGlow: string;
}

const THEMES: Record<ThemeMode, ThemePalette> = {
  light: {
    pageBg: '#f8f9f4',
    surfaceBg: '#ffffff',
    border: '#e0e0db',
    borderSubtle: '#e5e5e0',
    textPrimary: '#151510',
    textSecondary: '#555651',
    textMuted: '#696a65',
    accent: '#ee5d2f',
    accentBar: '#f98653',
    accentStrong: '#ea6029',
    accentSoftBg: '#fef2e6',
    accentSoftBorder: '#cf7d59',
    accentSoftText: '#151510',
    trackBg: '#eeefe7',
    sliderTrackBg: '#e0e0db',
    inputBg: '#f8f9f4',
    inputBorder: '#dfdfda',
    cheapestBar: '#1fa372',
    cheapestText: '#087f57',
    calloutBg: '#edf7f2',
    calloutBorder: '#dceee5',
    calloutText: '#087f57',
    calloutTitle: '#066d4a',
    benchmarkTrackBg: '#eeefe7',
    benchmarkActiveBg: '#191916',
    benchmarkActiveText: '#ffffff',
    surchargeBg: '#fff0e8',
    surchargeText: '#94370b',
    dashedLine: '#63645e',
    thumbOuterBorder: '#9b9b95',
    errorBg: '#db2525',
    errorText: '#ffffff',
    errorGlow: '0 6px 24px rgba(219, 37, 37, 0.55)',
  },
  dark: {
    pageBg: '#171715',
    surfaceBg: '#22221f',
    border: '#3e3e3a',
    borderSubtle: '#353531',
    textPrimary: '#ffffff',
    textSecondary: '#c2c3be',
    textMuted: '#a2a39e',
    accent: '#ff8357',
    accentBar: '#fc8858',
    accentStrong: '#ea6a38',
    accentSoftBg: '#462b1d',
    accentSoftBorder: '#d98869',
    accentSoftText: '#ffffff',
    trackBg: '#373732',
    sliderTrackBg: '#3f3f3a',
    inputBg: '#171715',
    inputBorder: '#42423f',
    cheapestBar: '#26a377',
    cheapestText: '#55d8a5',
    calloutBg: '#15362b',
    calloutBorder: '#1f4b3c',
    calloutText: '#55d8a5',
    calloutTitle: '#66e2b2',
    benchmarkTrackBg: '#373732',
    benchmarkActiveBg: '#f9faf3',
    benchmarkActiveText: '#171715',
    surchargeBg: '#472c1e',
    surchargeText: '#f5c7ab',
    dashedLine: '#9b9c96',
    thumbOuterBorder: '#8d8c85',
    errorBg: '#db2525',
    errorText: '#ffffff',
    errorGlow: '0 6px 26px rgba(219, 37, 37, 0.62)',
  },
};

interface ModelRow {
  id: ModelId;
  name: string;
  cost: number;
  displayPrice?: string;
  cheapest?: boolean;
  surcharge?: boolean;
}

interface EstimatorState {
  theme: ThemeMode;
  activeScenario: ScenarioId | null;
  inputs: {
    inputTokens: number;
    cacheHitRate: number;
    outputTokens: number;
    requestsPerDay: number;
  };
  benchmark: 20 | 100 | 200;
  trackWidth: number;
  scaleMax: number;
  models: ModelRow[];
  calloutTitle: string;
  calloutSubtitle: string;
  showSyncError: boolean;
}

const SLIDER_SPECS = [
  {key: 'inputTokens' as const, label: 'Input tokens per request', min: 0, max: 400000},
  {key: 'cacheHitRate' as const, label: 'Prompt cache hit rate (%)', min: 0, max: 100},
  {key: 'outputTokens' as const, label: 'Output tokens per request', min: 0, max: 19000},
  {key: 'requestsPerDay' as const, label: 'Requests per day', min: 1, max: 5000},
];

const SCENARIOS: Array<{
  id: ScenarioId;
  title: string;
  detail: string;
  width: number;
}> = [
  {id: 'small', title: 'Small chat', detail: '5k in', width: 160},
  {id: 'coding', title: 'Coding agent', detail: '80k in, 75% cached', width: 272},
  {id: 'long', title: 'Long doc', detail: '300k in, 0% cached', width: 245},
];

const DEFAULT_LIGHT: EstimatorState = {
  theme: 'light',
  activeScenario: null,
  inputs: {
    inputTokens: 25000,
    cacheHitRate: 50,
    outputTokens: 1500,
    requestsPerDay: 50,
  },
  benchmark: 20,
  trackWidth: 410,
  scaleMax: 127.5,
  models: [
    {id: 'haiku', name: 'Claude Haiku 5.5', cost: 3.19, cheapest: true},
    {id: 'custom', name: 'Custom model', cost: 31.88},
    {id: 'gpt', name: 'GPT-6.2 Sol', cost: 61.88},
    {id: 'gemini', name: 'Gemini 4 Neon', cost: 92.81},
    {id: 'opus', name: 'Claude Opus 5.5', cost: 127.5},
  ],
  calloutTitle: 'Claude Haiku 5.5 saves $16.81/mo',
  calloutSubtitle: 'Claude Haiku 5.5 costs $3.19/mo at 50 requests per day.',
  showSyncError: false,
};

const LONG_DOC_LIGHT: EstimatorState = {
  theme: 'light',
  activeScenario: 'long',
  inputs: {
    inputTokens: 300000,
    cacheHitRate: 0,
    outputTokens: 2000,
    requestsPerDay: 10,
  },
  benchmark: 20,
  trackWidth: 410,
  scaleMax: 372,
  models: [
    {id: 'haiku', name: 'Claude Haiku 5.5', cost: 46.5, cheapest: true, surcharge: true},
    {id: 'custom', name: 'Custom model', cost: 93},
    {id: 'gemini', name: 'Gemini 4 Neon', cost: 279},
    {id: 'gpt', name: 'GPT-6.2 Sol', cost: 369, surcharge: true},
    {id: 'opus', name: 'Claude Opus 5.5', cost: 372},
  ],
  calloutTitle: 'Subscription saves $26.50/mo',
  calloutSubtitle: 'Claude Haiku 5.5 costs $46.50/mo at 10 requests per day.',
  showSyncError: false,
};

const LONG_DOC_DARK_ERROR: EstimatorState = {
  ...LONG_DOC_LIGHT,
  theme: 'dark',
  showSyncError: true,
  models: LONG_DOC_LIGHT.models.map((m) =>
    m.id === 'gpt' ? {...m, displayPrice: '$999.00'} : m,
  ),
};

const LONG_DOC_DARK: EstimatorState = {
  ...LONG_DOC_LIGHT,
  theme: 'dark',
  showSyncError: false,
};

const SMALL_CHAT_DARK: EstimatorState = {
  theme: 'dark',
  activeScenario: 'small',
  inputs: {
    inputTokens: 5000,
    cacheHitRate: 50,
    outputTokens: 500,
    requestsPerDay: 30,
  },
  benchmark: 20,
  trackWidth: 420,
  scaleMax: 20,
  models: [
    {id: 'haiku', name: 'Claude Haiku 5.5', cost: 0.47, cheapest: true},
    {id: 'custom', name: 'Custom model', cost: 4.73},
    {id: 'gpt', name: 'GPT-6.2 Sol', cost: 9.23},
    {id: 'gemini', name: 'Gemini 4 Neon', cost: 13.84},
    {id: 'opus', name: 'Claude Opus 5.5', cost: 18.9},
  ],
  calloutTitle: 'Claude Haiku 5.5 saves $19.53/mo',
  calloutSubtitle: 'Claude Haiku 5.5 costs $0.47/mo at 30 requests per day.',
  showSyncError: false,
};

const getStateForFrame = (frame: number): EstimatorState => {
  if (frame < 60) {
    return DEFAULT_LIGHT;
  }
  if (frame < 151) {
    return LONG_DOC_LIGHT;
  }
  if (frame < 162) {
    return LONG_DOC_DARK_ERROR;
  }
  if (frame < 259) {
    return LONG_DOC_DARK;
  }
  return SMALL_CHAT_DARK;
};

const formatUsd = (value: number): string => `$${value.toFixed(2)}`;

const LogoMark: React.FC = () => (
  <svg width={28} height={24} viewBox="0 0 28 24" fill="none">
    <line x1="3.5" y1="20.5" x2="7.5" y2="10.5" stroke="#ed6d29" strokeWidth="3.6" strokeLinecap="round" />
    <line x1="11.2" y1="20.5" x2="17.8" y2="3.5" stroke="#ed6d29" strokeWidth="3.6" strokeLinecap="round" />
    <line x1="19.5" y1="20.5" x2="24.2" y2="8.5" stroke="#ed6d29" strokeWidth="3.6" strokeLinecap="round" />
  </svg>
);

const ResetIcon: React.FC<{color: string}> = ({color}) => (
  <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const MoonIcon: React.FC<{color: string}> = ({color}) => (
  <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

const SunIcon: React.FC<{color: string}> = ({color}) => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2.5v2" />
    <path d="M12 19.5v2" />
    <path d="m5.3 5.3 1.4 1.4" />
    <path d="m17.3 17.3 1.4 1.4" />
    <path d="M2.5 12h2" />
    <path d="M19.5 12h2" />
    <path d="m5.3 18.7 1.4-1.4" />
    <path d="m17.3 6.7 1.4-1.4" />
  </svg>
);

const ScenarioIcon: React.FC<{id: ScenarioId; color: string}> = ({id, color}) => {
  if (id === 'small') {
    return (
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
      </svg>
    );
  }
  if (id === 'coding') {
    return (
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="8 7 3 12 8 17" />
        <polyline points="16 7 21 12 16 17" />
        <line x1="14" y1="4" x2="10" y2="20" />
      </svg>
    );
  }
  return (
    <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="8" y1="13" x2="16" y2="13" />
      <line x1="8" y1="17" x2="14" y2="17" />
    </svg>
  );
};

const ModelIcon: React.FC<{id: ModelId; textColor: string; isDark: boolean}> = ({
  id,
  textColor,
  isDark,
}) => {
  if (id === 'haiku' || id === 'opus') {
    const rays = Array.from({length: 12}, (_, i) => i * 30);
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        {rays.map((deg) => (
          <line
            key={deg}
            x1="12"
            y1="12"
            x2="12"
            y2="3"
            stroke="#e06b42"
            strokeWidth="2.1"
            strokeLinecap="round"
            transform={`rotate(${deg} 12 12)`}
          />
        ))}
        <circle cx="12" cy="12" r="2.2" fill="#e06b42" />
      </svg>
    );
  }
  if (id === 'custom') {
    return (
      <svg width={19} height={19} viewBox="0 0 24 24" fill="none" stroke={textColor} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
        <path d="m3.3 7 8.7 5 8.7-5" />
        <path d="M12 22V12" />
      </svg>
    );
  }
  if (id === 'gemini') {
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none">
        <path
          d="M12 2C12.5 8.2 15.8 11.5 22 12C15.8 12.5 12.5 15.8 12 22C11.5 15.8 8.2 12.5 2 12C8.2 11.5 11.5 8.2 12 2Z"
          fill={isDark ? '#5492ff' : '#4a8cf7'}
        />
      </svg>
    );
  }
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke={textColor} strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3.4" />
      {[0, 60, 120, 180, 240, 300].map((deg) => (
        <path
          key={deg}
          d="M12 8.6V5a3.5 3.5 0 0 1 6.1-2.3"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
    </svg>
  );
};

const CheckCircleIcon: React.FC<{color: string}> = ({color}) => (
  <svg width={21} height={21} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9.5" />
    <path d="m8.2 12.3 2.6 2.6 5.2-5.4" />
  </svg>
);

const DESIGN_W = 1280;
const DESIGN_H = 800;
const BAR_CENTERS = [392, 453, 514, 574, 635];
const BAR_LEFT = 681;
const BAR_HEIGHT = 23;
const SLIDER_LEFT = 107;
const SLIDER_WIDTH = 337;
const SLIDER_TRACK_YS = [406, 484, 561, 639];
const SLIDER_INPUT_TOPS = [359, 437, 514, 592];
const SLIDER_LABEL_YS = [370, 448, 525, 603];

const SANS_FONT =
  '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const MONO_FONT =
  '"JetBrains Mono", "SFMono-Regular", Menlo, Monaco, Consolas, "Liberation Mono", monospace';

export const TokenMeter: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();

  const state = getStateForFrame(frame);
  const t = THEMES[state.theme];
  const isDark = state.theme === 'dark';

  const scale = Math.min(width / DESIGN_W, height / DESIGN_H);
  const offsetX = (width - DESIGN_W * scale) / 2;
  const offsetY = (height - DESIGN_H * scale) / 2;

  const dashedX =
    BAR_LEFT + Math.min(1, state.benchmark / state.scaleMax) * state.trackWidth;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: t.pageBg,
        overflow: 'hidden',
        fontFamily: SANS_FONT,
      }}
    >
      {/* Full-width header background strip so widescreen masters blend cleanly */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: offsetY,
          height: 68 * scale,
          backgroundColor: t.surfaceBg,
          borderBottom: `${Math.max(1, scale)}px solid ${t.border}`,
        }}
      />

      {/* Centered 1280×800 design stage */}
      <div
        style={{
          position: 'absolute',
          left: offsetX,
          top: offsetY,
          width: DESIGN_W,
          height: DESIGN_H,
          transformOrigin: 'top left',
          transform: `scale(${scale})`,
          backgroundColor: 'transparent',
          color: t.textPrimary,
          WebkitFontSmoothing: 'antialiased',
        }}
      >
        {/* Header bar */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: DESIGN_W,
            height: 68,
            backgroundColor: t.surfaceBg,
            borderBottom: `1px solid ${t.border}`,
          }}
        >
          {/* Logo */}
          <div
            style={{
              position: 'absolute',
              left: 80,
              top: 21,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <LogoMark />
            <span
              style={{
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: '-0.03em',
                color: t.textPrimary,
                lineHeight: 1,
              }}
            >
              TokenMeter
            </span>
          </div>

          {/* Header actions */}
          <div
            style={{
              position: 'absolute',
              right: 80,
              top: 15,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                fontSize: 15,
                fontWeight: 500,
                color: t.textSecondary,
              }}
            >
              <ResetIcon color={t.textSecondary} />
              <span>Reset</span>
            </div>

            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: isDark ? t.accentSoftBg : t.surfaceBg,
                border: `1px solid ${isDark ? t.accentSoftBorder : t.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
              }}
            >
              {isDark ? (
                <SunIcon color="#f2c4a2" />
              ) : (
                <MoonIcon color={t.textPrimary} />
              )}
            </div>
          </div>
        </div>

        {/* Transient red sync error toast (frames 151..161) */}
        {state.showSyncError ? (
          <div
            style={{
              position: 'absolute',
              left: 926,
              top: 18,
              width: 334,
              height: 46,
              borderRadius: 12,
              backgroundColor: t.errorBg,
              boxShadow: t.errorGlow,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 20,
              color: t.errorText,
              fontFamily: MONO_FONT,
              fontSize: 14.5,
              fontWeight: 700,
              letterSpacing: '0.01em',
            }}
          >
            Sync error 503: rates cache stale
          </div>
        ) : null}

        {/* Hero title & subtitle */}
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 109,
            fontSize: 47,
            fontWeight: 700,
            letterSpacing: '-0.04em',
            lineHeight: 1.05,
            color: t.textPrimary,
          }}
        >
          API cost estimator
        </div>

        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 173,
            fontSize: 16.5,
            fontWeight: 400,
            letterSpacing: '-0.01em',
            color: t.textSecondary,
          }}
        >
          Compare monthly API costs across models and see when a subscription pays off.
        </div>

        {/* Quick scenarios row */}
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 230,
            fontSize: 14,
            fontWeight: 500,
            color: t.textSecondary,
          }}
        >
          Quick scenarios
        </div>

        {SCENARIOS.map((sc, i) => {
          const leftPositions = [200, 380, 672];
          const isActive = state.activeScenario === sc.id;
          return (
            <div
              key={sc.id}
              style={{
                position: 'absolute',
                left: leftPositions[i],
                top: 219,
                width: sc.width,
                height: 41,
                borderRadius: 8,
                backgroundColor: isActive ? t.accentSoftBg : t.surfaceBg,
                border: `1px solid ${isActive ? t.accentSoftBorder : t.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 7,
                boxSizing: 'border-box',
                fontSize: 14,
                whiteSpace: 'nowrap',
              }}
            >
              <ScenarioIcon
                id={sc.id}
                color={isActive ? (isDark ? '#fff' : t.textPrimary) : t.textPrimary}
              />
              <span
                style={{
                  fontWeight: 600,
                  color: isActive ? t.accentSoftText : t.textPrimary,
                }}
              >
                {sc.title}
              </span>
              <span style={{color: isDark ? '#767772' : '#c0c1bb'}}>/</span>
              <span
                style={{
                  fontWeight: 400,
                  color: isActive
                    ? isDark
                      ? '#e5d4c9'
                      : '#4c3e36'
                    : t.textSecondary,
                }}
              >
                {sc.detail}
              </span>
            </div>
          );
        })}

        {/* Left Card: Usage settings */}
        <div
          style={{
            position: 'absolute',
            left: 80,
            top: 283,
            width: 392,
            height: 508,
            borderRadius: 14,
            backgroundColor: t.surfaceBg,
            border: `1px solid ${t.border}`,
            boxSizing: 'border-box',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 107,
            top: 315,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            color: t.textPrimary,
          }}
        >
          Usage settings
        </div>

        {/* Sliders & numeric inputs */}
        {SLIDER_SPECS.map((spec, idx) => {
          const val = state.inputs[spec.key];
          const pct = Math.max(0, Math.min(1, (val - spec.min) / (spec.max - spec.min)));
          const usableW = SLIDER_WIDTH - 16;
          const thumbCenterX = SLIDER_LEFT + 8 + pct * usableW;
          const fillW = Math.max(0, thumbCenterX - SLIDER_LEFT);
          const trackY = SLIDER_TRACK_YS[idx];

          return (
            <React.Fragment key={spec.key}>
              <div
                style={{
                  position: 'absolute',
                  left: 107,
                  top: SLIDER_LABEL_YS[idx],
                  fontSize: 14.5,
                  fontWeight: 500,
                  color: t.textPrimary,
                }}
              >
                {spec.label}
              </div>

              <div
                style={{
                  position: 'absolute',
                  left: 349,
                  top: SLIDER_INPUT_TOPS[idx],
                  width: 96,
                  height: 34,
                  borderRadius: 6,
                  backgroundColor: t.inputBg,
                  border: `1px solid ${t.inputBorder}`,
                  boxSizing: 'border-box',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: 10,
                  fontFamily: MONO_FONT,
                  fontSize: 13.5,
                  fontWeight: 500,
                  color: t.textPrimary,
                }}
              >
                {val}
              </div>

              {/* Track */}
              <div
                style={{
                  position: 'absolute',
                  left: SLIDER_LEFT,
                  top: trackY - 2,
                  width: SLIDER_WIDTH,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: t.sliderTrackBg,
                }}
              />
              {/* Filled Track */}
              <div
                style={{
                  position: 'absolute',
                  left: SLIDER_LEFT,
                  top: trackY - 2,
                  width: fillW,
                  height: 4,
                  borderRadius: 2,
                  backgroundColor: t.accent,
                }}
              />
              {/* Thumb */}
              <div
                style={{
                  position: 'absolute',
                  left: thumbCenterX - 8,
                  top: trackY - 8,
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  backgroundColor: t.accent,
                  border: `2.5px solid ${t.surfaceBg}`,
                  boxShadow: `0 0 0 1px ${t.thumbOuterBorder}`,
                  boxSizing: 'border-box',
                }}
              />
            </React.Fragment>
          );
        })}

        {/* Subscription benchmark */}
        <div
          style={{
            position: 'absolute',
            left: 107,
            top: 691,
            fontSize: 14.5,
            fontWeight: 500,
            color: t.textPrimary,
          }}
        >
          Subscription benchmark
        </div>

        <div
          style={{
            position: 'absolute',
            left: 107,
            top: 720,
            width: 338,
            height: 44,
            borderRadius: 10,
            backgroundColor: t.benchmarkTrackBg,
            padding: 4,
            display: 'flex',
            alignItems: 'stretch',
            boxSizing: 'border-box',
          }}
        >
          {([20, 100, 200] as const).map((tier) => {
            const active = state.benchmark === tier;
            return (
              <div
                key={tier}
                style={{
                  flex: 1,
                  borderRadius: 7,
                  backgroundColor: active ? t.benchmarkActiveBg : 'transparent',
                  color: active ? t.benchmarkActiveText : t.textSecondary,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 14.5,
                  fontWeight: active ? 600 : 500,
                }}
              >
                ${tier}/mo
              </div>
            );
          })}
        </div>

        {/* Right Card: Monthly API cost */}
        <div
          style={{
            position: 'absolute',
            left: 492,
            top: 283,
            width: 708,
            height: 508,
            borderRadius: 14,
            backgroundColor: t.surfaceBg,
            border: `1px solid ${t.border}`,
            boxSizing: 'border-box',
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 519,
            top: 315,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            color: t.textPrimary,
          }}
        >
          Monthly API cost
        </div>

        {/* Legend */}
        <div
          style={{
            position: 'absolute',
            right: 108,
            top: 319,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 14,
            color: t.textSecondary,
          }}
        >
          <span
            style={{
              display: 'inline-block',
              width: 18,
              borderTop: `1.5px dashed ${t.dashedLine}`,
            }}
          />
          <span>${state.benchmark}/mo subscription</span>
        </div>

        {/* Model rows */}
        {state.models.map((model, i) => {
          const cy = BAR_CENTERS[i];
          const barTop = cy - Math.floor(BAR_HEIGHT / 2);
          const barW = Math.max(
            6,
            (model.cost / state.scaleMax) * state.trackWidth,
          );
          const priceLabel = model.displayPrice ?? formatUsd(model.cost);

          return (
            <React.Fragment key={model.id}>
              {/* Icon */}
              <div
                style={{
                  position: 'absolute',
                  left: 520,
                  top: cy - 10,
                  width: 20,
                  height: 20,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ModelIcon id={model.id} textColor={t.textPrimary} isDark={isDark} />
              </div>

              {/* Label + badges */}
              <div
                style={{
                  position: 'absolute',
                  left: 550,
                  top: cy,
                  transform: 'translateY(-50%)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  gap: 2,
                }}
              >
                <div
                  style={{
                    fontSize: 14.5,
                    fontWeight: model.cheapest ? 600 : 500,
                    color: t.textPrimary,
                    lineHeight: 1.2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {model.name}
                </div>
                {model.cheapest ? (
                  <div
                    style={{
                      fontSize: 11.5,
                      fontWeight: 500,
                      color: t.cheapestText,
                      lineHeight: 1.15,
                    }}
                  >
                    Cheapest
                  </div>
                ) : null}
                {model.surcharge ? (
                  <div
                    style={{
                      marginTop: 2,
                      padding: '2px 7px',
                      borderRadius: 4,
                      backgroundColor: t.surchargeBg,
                      color: t.surchargeText,
                      fontSize: 11,
                      fontWeight: 600,
                      lineHeight: 1.25,
                    }}
                  >
                    Surcharge
                  </div>
                ) : null}
              </div>

              {/* Bar track */}
              <div
                style={{
                  position: 'absolute',
                  left: BAR_LEFT,
                  top: barTop,
                  width: state.trackWidth,
                  height: BAR_HEIGHT,
                  borderRadius: 4,
                  backgroundColor: t.trackBg,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: barW,
                    height: '100%',
                    borderRadius: 4,
                    backgroundColor: model.cheapest ? t.cheapestBar : t.accentBar,
                  }}
                />
              </div>

              {/* Price label */}
              <div
                style={{
                  position: 'absolute',
                  right: 108,
                  top: cy,
                  transform: 'translateY(-50%)',
                  fontSize: 15.5,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: model.cheapest ? t.cheapestText : t.textPrimary,
                  letterSpacing: '-0.01em',
                }}
              >
                {priceLabel}
              </div>
            </React.Fragment>
          );
        })}

        {/* Vertical dashed subscription benchmark line */}
        <div
          style={{
            position: 'absolute',
            left: dashedX,
            top: 362,
            height: 304,
            borderLeft: `1.5px dashed ${t.dashedLine}`,
            pointerEvents: 'none',
          }}
        />

        {/* Bottom savings callout */}
        <div
          style={{
            position: 'absolute',
            left: 519,
            top: 689,
            width: 653,
            height: 75,
            borderRadius: 10,
            backgroundColor: t.calloutBg,
            border: `1px solid ${t.calloutBorder}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            paddingLeft: 18,
            gap: 14,
          }}
        >
          <CheckCircleIcon color={t.calloutText} />
          <div style={{display: 'flex', flexDirection: 'column', gap: 3}}>
            <div
              style={{
                fontSize: 15.5,
                fontWeight: 700,
                color: t.calloutTitle,
                letterSpacing: '-0.01em',
                lineHeight: 1.2,
              }}
            >
              {state.calloutTitle}
            </div>
            <div
              style={{
                fontSize: 14.5,
                fontWeight: 400,
                color: t.calloutText,
                lineHeight: 1.2,
              }}
            >
              {state.calloutSubtitle}
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
