import { createRequire } from "module";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LANDING_ROOT = path.resolve(__dirname, "../..");
const require = createRequire(path.resolve(LANDING_ROOT, "../app/package.json"));
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const smoothArg = args.find((a) => a.startsWith("--smooth="));
const SMOOTH_PASSES = smoothArg ? Math.max(0, parseInt(smoothArg.split("=")[1], 10) || 0) : 2;
const IS_YTD = args.includes("--ytd");
const SHOW_PEAK = !args.includes("--no-peak");
const DYNAMIC_Y = args.includes("--dynamic-y");
const IS_LIGHT = args.includes("--light");
const IS_4K = args.includes("--4k");
const OUT_SIZE = IS_4K ? 2160 : 1080;
const CRF = IS_4K ? "10" : "15";
const PRESET = IS_4K ? "slow" : "medium";
const outArg = args.find((a) => !a.startsWith("--"));

const OUT_MP4 =
  outArg ||
  path.resolve(
    __dirname,
    `openmidmarket-bay-area-rents-${IS_YTD ? "ytd" : "yoy"}${IS_4K ? "-4k" : ""}-1x1.mp4`
  );

// Find OpenMidmarket's bundled InterVariable woff2 in landing/.next
function findInterFont() {
  const candidates = [
    path.join(LANDING_ROOT, ".next/static/media/InterVariable-s.p.c757f81b.woff2"),
    path.join(LANDING_ROOT, ".next/dev/static/media/InterVariable-s.p.c757f81b.woff2"),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  const mediaDir = path.join(LANDING_ROOT, ".next/static/media");
  if (fs.existsSync(mediaDir)) {
    const match = fs
      .readdirSync(mediaDir)
      .find((f) => f.startsWith("InterVariable-") && !f.includes("Italic") && f.endsWith(".woff2"));
    if (match) return path.join(mediaDir, match);
  }
  throw new Error("Could not find InterVariable woff2 font in landing/.next");
}

const fontBase64 = fs.readFileSync(findInterFont()).toString("base64");

/**
 * Combined Crexi + Zillow deduplicated monthly median asking rents (Nov '25 – Nov '26)
 * for 5–50 unit mid-market 1-bedroom apartments (unfurnished).
 * Source: OpenMidmarket Monthly November 2026 dataset (median overlap ratio splice,
 * continuous 13-month series with no September gap).
 */
const ALL_MONTHS = [
  "Nov ’25",
  "Dec",
  "Jan ’26",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
];

const ALL_HEADER_MONTHS = [
  "Nov 2025",
  "Dec 2025",
  "Jan 2026",
  "Feb 2026",
  "Mar 2026",
  "Apr 2026",
  "May 2026",
  "Jun 2026",
  "Jul 2026",
  "Aug 2026",
  "Sep 2026",
  "Oct 2026",
  "Nov 2026",
];

const START_IDX = IS_YTD ? 3 : 0;
const MONTHS = IS_YTD
  ? ["Feb ’26", ...ALL_MONTHS.slice(4)]
  : ALL_MONTHS;
const HEADER_MONTHS = ALL_HEADER_MONTHS.slice(START_IDX);
const SUBTITLE = IS_YTD
  ? "1-bedroom median asking rent, YTD % change"
  : "1-bedroom median asking rent, YoY % change";

// 5–50u 1BR median asking rents, Nov '25 – Nov '26.
// Feb–Nov '26: MERGED_RENT_SERIES["5_50"][1] from src/lib/research/monthly-november-2026.ts
// (pooled Crexi + Zillow, Sep '26 anchored bridge).
// Nov '25 – Jan '26: CREXI_RENT_SERIES["5_50"][1] scaled by each county's median
// pool/Crexi ratio over pooled months (Sep excluded). Note: the report itself
// only publishes Feb–Nov '26; these three lead-in months are video-only.
const RAW_RENT_SERIES = [
  {
    key: "SF",
    name: "San Francisco",
    color: IS_LIGHT ? "#0f1f4b" : "#3b82f6",
    strokeWidth: 4.0,
    rents: [3268, 3169, 3325, 3300, 3300, 3495, 3600, 3795, 3995, 4295, 4249, 4200, 4095],
  },
  {
    key: "SC",
    name: "Santa Clara",
    color: IS_LIGHT ? "#0d9488" : "#14b8a6",
    strokeWidth: 3.2,
    rents: [2219, 2322, 2241, 2262, 2295, 2295, 2295, 2300, 2370, 2395, 2447, 2495, 2450],
  },
  {
    key: "SM",
    name: "San Mateo",
    color: IS_LIGHT ? "#0284c7" : "#0ea5e9",
    strokeWidth: 3.2,
    rents: [2495, 2450, 2395, 2500, 2548, 2525, 2550, 2595, 2712, 2750, 2732, 2700, 2695],
  },
  {
    key: "AL",
    name: "Alameda",
    color: IS_LIGHT ? "#d97706" : "#f59e0b",
    strokeWidth: 3.2,
    rents: [1919, 1919, 2021, 1945, 1975, 1975, 1999, 2000, 2000, 2050, 2031, 2095, 2075],
  },
];

const THEME = IS_LIGHT
  ? {
      bg: "#ffffff",
      title: "#0f172a",
      subtitle: "#475569",
      monthHeader: "#475569",
      gridZero: "#94a3b8",
      gridBottom: "#cbd5e1",
      gridMajor: "#e2e8f0",
      axisLine: "#cbd5e1",
      tickMark: "#94a3b8",
      yLabelZero: "#334155",
      yLabel: "#64748b",
      xLabelActive: "#0f172a",
      xLabel: "#64748b",
      peakDash: "#cbd5e1",
      peakLabel: "#64748b",
      dotStroke: "#ffffff",
      labelHero: "#0f172a",
      labelSecondary: "#475569",
      legendName: "#475569",
      legendVal: "#0f172a",
      source: "#64748b",
      wordmark: "#0f172a",
    }
  : {
      bg: "#0c0e12",
      title: "#f8fafc",
      subtitle: "#8b949e",
      monthHeader: "#94a3b8",
      gridZero: "#364154",
      gridBottom: "#262e3d",
      gridMajor: "#181d26",
      axisLine: "#2d3544",
      tickMark: "#3b4454",
      yLabelZero: "#94a3b8",
      yLabel: "#7d8590",
      xLabelActive: "#cbd5e1",
      xLabel: "#7d8590",
      peakDash: "#2b3444",
      peakLabel: "#64748b",
      dotStroke: "#0c0e12",
      labelHero: "#e2e8f0",
      labelSecondary: "#94a3b8",
      legendName: "#94a3b8",
      legendVal: "#f1f5f9",
      source: "#57606a",
      wordmark: "#94a3b8",
    };

function smoothInterior(arr, passes) {
  let cur = [...arr];
  for (let p = 0; p < passes; p++) {
    const next = [...cur];
    for (let i = 1; i < cur.length - 1; i++) {
      next[i] = 0.25 * cur[i - 1] + 0.5 * cur[i] + 0.25 * cur[i + 1];
    }
    cur = next;
  }
  return cur;
}

const SERIES_DATA = RAW_RENT_SERIES.map((s) => {
  const sliced = s.rents.slice(START_IDX);
  const rawPcts = sliced.map((r) => ((r - sliced[0]) / sliced[0]) * 100);
  return {
    key: s.key,
    name: s.name,
    color: s.color,
    strokeWidth: s.strokeWidth,
    pcts: smoothInterior(rawPcts, SMOOTH_PASSES),
  };
});

const HTML = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Inter';
    src: url('data:font/woff2;base64,${fontBase64}') format('woff2');
    font-weight: 100 900;
    font-style: normal;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body {
    width: 1080px;
    height: 1080px;
    overflow: hidden;
    background: ${THEME.bg};
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }
  canvas {
    display: block;
    width: 1080px;
    height: 1080px;
    font-variant-numeric: tabular-nums;
    font-feature-settings: "tnum" 1;
  }
</style>
</head>
<body>
<canvas id="c" width="2160" height="2160"></canvas>
<script>
const MONTHS = ${JSON.stringify(MONTHS)};
const HEADER_MONTHS = ${JSON.stringify(HEADER_MONTHS)};
const SUBTITLE = ${JSON.stringify(SUBTITLE)};
const SERIES_DATA = ${JSON.stringify(SERIES_DATA)};
const THEME = ${JSON.stringify(THEME)};
const IS_YTD = ${JSON.stringify(IS_YTD)};
const SHOW_PEAK = ${JSON.stringify(SHOW_PEAK)};
const DYNAMIC_Y = ${JSON.stringify(DYNAMIC_Y)};
const MAX_M = MONTHS.length - 1;

// Fritsch-Carlson monotone cubic Hermite spline (matches D3 curveMonotoneX / Recharts monotone)
// Guarantees smooth, natural curves through every monthly point with zero artificial overshoot.
function buildMonotoneSampler(ys) {
  const n = ys.length;
  const d = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    d[i] = ys[i + 1] - ys[i];
  }
  const m = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      // Harmonic mean of adjacent slopes
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }
  // Fritsch-Carlson monotonicity clamp
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const h = Math.hypot(a, b);
      if (h > 3) {
        const tau = 3 / h;
        m[i] = tau * a * d[i];
        m[i + 1] = tau * b * d[i];
      }
    }
  }

  return function sample(x) {
    const cx = Math.max(0, Math.min(n - 1, x));
    const i = Math.min(n - 2, Math.floor(cx));
    const t = cx - i;
    const t2 = t * t;
    const t3 = t2 * t;
    const h00 = 2 * t3 - 3 * t2 + 1;
    const h10 = t3 - 2 * t2 + t;
    const h01 = -2 * t3 + 3 * t2;
    const h11 = t3 - t2;
    return h00 * ys[i] + h10 * m[i] + h01 * ys[i + 1] + h11 * m[i + 1];
  };
}

const SERIES = SERIES_DATA.map(s => ({
  ...s,
  sample: buildMonotoneSampler(s.pcts),
}));

// Canvas setup (2x supersampled for razor-sharp text & curves)
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
ctx.scale(2, 2);

const W = 1080, H = 1080;
const PLOT_LEFT = 108;
const PLOT_RIGHT = 842;
const PLOT_TOP = 186;
const PLOT_BOTTOM = 852;
const PLOT_W = PLOT_RIGHT - PLOT_LEFT;
const PLOT_H = PLOT_BOTTOM - PLOT_TOP;

const Y_MIN = IS_YTD ? 0 : -5;
const Y_MAX_FINAL = 35;
let currentYMax = DYNAMIC_Y ? 10 : Y_MAX_FINAL;
const pctToY = pct => PLOT_BOTTOM - ((pct - Y_MIN) / (currentYMax - Y_MIN)) * PLOT_H;

function updateDynamicYMax(currentM, snap = false) {
  if (!DYNAMIC_Y) {
    currentYMax = Y_MAX_FINAL;
    return;
  }
  let maxSeen = 0;
  const steps = Math.max(24, Math.ceil(currentM * 24));
  for (let i = 0; i <= steps; i++) {
    const m = (currentM * i) / steps;
    for (const s of SERIES) {
      const v = s.sample(m);
      if (v > maxSeen) maxSeen = v;
    }
  }
  const goal = Math.max(10, Math.min(Y_MAX_FINAL, maxSeen * 1.18 + 2.0));
  if (snap) {
    currentYMax = goal;
  } else {
    // Monotonic smooth zoom-out only (never shrinks back)
    const nextGoal = Math.max(currentYMax, goal);
    currentYMax += (nextGoal - currentYMax) * 0.14;
    if (Y_MAX_FINAL - currentYMax < 0.05 && nextGoal >= Y_MAX_FINAL) {
      currentYMax = Y_MAX_FINAL;
    }
  }
}

// Persistent smoothed label Y positions so crossovers glide organically without snapping
const labelDisplayY = {};
for (const s of SERIES) labelDisplayY[s.key] = null;

function resolveLabelPositions(currentM, snap = false) {
  const minGap = 48;
  const items = SERIES.map(s => ({
    key: s.key,
    targetY: pctToY(s.sample(currentM)),
  }));
  items.sort((a, b) => a.targetY - b.targetY);

  const goal = items.map(it => it.targetY);
  for (let pass = 0; pass < 14; pass++) {
    for (let i = 0; i < goal.length - 1; i++) {
      const diff = goal[i + 1] - goal[i];
      if (diff < minGap) {
        const push = (minGap - diff) * 0.5;
        goal[i] -= push;
        goal[i + 1] += push;
      }
    }
    const topBound = PLOT_TOP + 6;
    const botBound = PLOT_BOTTOM - 16;
    if (goal[0] < topBound) {
      const shift = topBound - goal[0];
      for (let i = 0; i < goal.length; i++) goal[i] += shift;
    }
    if (goal[goal.length - 1] > botBound) {
      const shift = goal[goal.length - 1] - botBound;
      for (let i = 0; i < goal.length; i++) goal[i] -= shift;
    }
  }

  const out = {};
  for (let i = 0; i < items.length; i++) {
    const k = items[i].key;
    if (snap || labelDisplayY[k] === null) {
      labelDisplayY[k] = goal[i];
    } else {
      labelDisplayY[k] += (goal[i] - labelDisplayY[k]) * 0.42;
    }
    out[k] = { targetY: items[i].targetY, y: labelDisplayY[k] };
  }
  return out;
}

// Balanced editorial pacing: 11.0s active unfold (~0.92s/mo) + 4.0s hold + 1.0s fade = 16.0s total
const TOTAL_SEC = 16.0;
const UNFOLD_END = 11.0;
const FADE_START = 15.0;

function timeToMonth(t) {
  if (t >= UNFOLD_END) return MAX_M;
  const u = Math.max(0, Math.min(1, t / UNFOLD_END));
  // Brisk continuous flow with a subtle smooth settle into Nov '26
  const ease = u < 0.86
    ? (u / 0.86) * 0.91
    : 0.91 + 0.09 * (1 - Math.pow(1 - (u - 0.86) / 0.14, 2.2));
  return 0.35 + (MAX_M - 0.35) * ease;
}

function fmtPct(v) {
  if (Math.abs(v) < 0.05) return "0.0%";
  return (v > 0 ? "+" : "") + v.toFixed(1) + "%";
}

function drawContinuousCurve(series, currentM) {
  const steps = Math.max(48, Math.ceil(currentM * 55));
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const m = (currentM * i) / steps;
    const x = PLOT_LEFT + (m / currentM) * PLOT_W;
    const y = pctToY(series.sample(m));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = series.color;
  ctx.lineWidth = series.strokeWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

window.renderFrame = function(frameIdx, fps) {
  const t = frameIdx / fps;
  const currentM = timeToMonth(t);
  updateDynamicYMax(currentM, frameIdx === 0);

  const masterAlpha = t < FADE_START
    ? 1.0
    : Math.max(0, 1 - (t - FADE_START) / (TOTAL_SEC - FADE_START));

  // Pure flat canvas
  ctx.globalAlpha = 1;
  ctx.fillStyle = THEME.bg;
  ctx.fillRect(0, 0, W, H);

  if (masterAlpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = masterAlpha;

  // --- 1. Minimal Editorial Header ---
  ctx.fillStyle = THEME.title;
  ctx.font = "500 34px Inter";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Multifamily Bay Area Rent Trends by County", 64, 90);

  ctx.fillStyle = THEME.subtitle;
  ctx.font = "400 18px Inter";
  ctx.fillText(SUBTITLE, 64, 122);

  // Top-right quiet current month indicator
  const monthIdx = Math.min(MAX_M, Math.floor(currentM + 0.001));
  ctx.fillStyle = THEME.monthHeader;
  ctx.font = "500 22px Inter";
  ctx.textAlign = "right";
  ctx.fillText(HEADER_MONTHS[monthIdx], 1016, 88);

  // --- 2. Y-Axis (Y_MIN to dynamic/fixed top) & Hairline Horizontal Grid ---
  const yTicks = IS_YTD ? [0, 5, 10, 15, 20, 25, 30, 35] : [-5, 0, 5, 10, 15, 20, 25, 30, 35];
  for (const tick of yTicks) {
    if (tick > currentYMax + 0.05) continue;
    const y = Math.round(pctToY(tick)) + 0.5;
    const tickAlpha = !DYNAMIC_Y || tick <= 10
      ? 1
      : tick === 35
        ? Math.min(1, Math.max(0, (currentYMax - 33.5) / 1.5))
        : Math.min(1, Math.max(0, (currentYMax - tick) / 1.6));
    if (tickAlpha <= 0.005) continue;

    ctx.save();
    ctx.globalAlpha = masterAlpha * tickAlpha;
    ctx.beginPath();
    ctx.moveTo(PLOT_LEFT, y);
    ctx.lineTo(PLOT_RIGHT, y);
    if (tick === 0) {
      ctx.strokeStyle = THEME.gridZero;
      ctx.lineWidth = 1.5;
    } else if (tick === -5) {
      ctx.strokeStyle = THEME.gridBottom;
      ctx.lineWidth = 1.25;
    } else {
      ctx.strokeStyle = THEME.gridMajor;
      ctx.lineWidth = 1;
    }
    ctx.stroke();

    ctx.fillStyle = tick === 0 ? THEME.yLabelZero : THEME.yLabel;
    ctx.font = (tick === 0 ? "500" : "400") + " 15px Inter";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const lbl = tick === 0 ? "0%" : (tick > 0 ? "+" + tick + "%" : tick + "%");
    ctx.fillText(lbl, PLOT_LEFT - 16, y);
    ctx.restore();
  }

  // Left Y-axis hairline
  ctx.beginPath();
  ctx.moveTo(PLOT_LEFT + 0.5, PLOT_TOP);
  ctx.lineTo(PLOT_LEFT + 0.5, PLOT_BOTTOM);
  ctx.strokeStyle = THEME.axisLine;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // --- 3. Dynamically Compressing X-Axis Month Ticks (Nov '25 -> Nov '26, no gaps!) ---
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let m = 0; m <= MAX_M; m++) {
    if (m > currentM + 0.001) continue;
    const x = PLOT_LEFT + (m / currentM) * PLOT_W;
    const age = currentM - m;
    const tickAlpha = m === 0
      ? 1
      : m === MAX_M
        ? Math.min(1, Math.max(0, (currentM - (MAX_M - 0.3)) / 0.3))
        : Math.min(1, (age + 0.14) / 0.24);

    if (m > 0 && x - PLOT_LEFT < 42) continue;

    ctx.save();
    ctx.globalAlpha = masterAlpha * tickAlpha;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, PLOT_BOTTOM);
    ctx.lineTo(Math.round(x) + 0.5, PLOT_BOTTOM + 7);
    ctx.strokeStyle = THEME.tickMark;
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.fillStyle = (m === monthIdx && currentM < MAX_M) ? THEME.xLabelActive : THEME.xLabel;
    ctx.font = "500 14px Inter";
    ctx.fillText(MONTHS[m], x, PLOT_BOTTOM + 14);
    ctx.restore();
  }

  // --- 3b. Subtle vertical dashed "2026 peak" marker (when SF has a real interior peak before Nov) ---
  if (SHOW_PEAK) {
    const sfSeries = SERIES.find(item => item.key === "SF");
    const finalVal = sfSeries.sample(MAX_M);
    let peakM = 0;
    let peakVal = -Infinity;
    for (let m = 1; m <= MAX_M - 0.5; m += 0.05) {
      const v = sfSeries.sample(m);
      if (v > peakVal) {
        peakVal = v;
        peakM = m;
      }
    }
    if (peakVal > finalVal + 0.5 && currentM > peakM + 0.12) {
      const peakX = Math.round(PLOT_LEFT + (peakM / currentM) * PLOT_W) + 0.5;
      const markerAlpha = Math.min(1, (currentM - (peakM + 0.12)) / 0.45);
      ctx.save();
      ctx.globalAlpha = masterAlpha * markerAlpha;
      ctx.beginPath();
      ctx.setLineDash([4, 5]);
      ctx.moveTo(peakX, PLOT_TOP);
      ctx.lineTo(peakX, PLOT_BOTTOM);
      ctx.strokeStyle = THEME.peakDash;
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.fillStyle = THEME.peakLabel;
      ctx.font = "500 13px Inter";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("2026 peak", peakX, PLOT_TOP - 8);
      ctx.restore();
    }
  }

  // --- 4. Draw All 4 Unbroken Continuous Curves (AL/SM/SC first, SF on top) ---
  const drawOrder = ["AL", "SM", "SC", "SF"];
  for (const key of drawOrder) {
    const s = SERIES.find(item => item.key === key);
    drawContinuousCurve(s, currentM);
  }

  // --- 5. Leading-Edge Dots + Smooth Collision-Free Right-Edge Labels ---
  const labelPos = resolveLabelPositions(currentM, frameIdx === 0);

  for (const key of drawOrder) {
    const s = SERIES.find(item => item.key === key);
    const val = s.sample(currentM);
    const dotY = pctToY(val);
    const lblY = labelPos[key].y;

    if (Math.abs(lblY - dotY) > 3.5) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(PLOT_RIGHT + 8, dotY);
      ctx.lineTo(PLOT_RIGHT + 18, lblY);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = masterAlpha * 0.45;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(PLOT_RIGHT, dotY, key === "SF" ? 5.5 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = THEME.dotStroke;
    ctx.stroke();

    // Clean opaque canvas-matched backing so fast 4-frame rank swaps never produce garbled double-text
    ctx.fillStyle = THEME.bg;
    ctx.fillRect(PLOT_RIGHT + 19, lblY - 21, 148, 43);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = key === "SF" ? THEME.labelHero : THEME.labelSecondary;
    ctx.font = (key === "SF" ? "600" : "500") + " 15px Inter";
    ctx.fillText(s.name, PLOT_RIGHT + 22, lblY - 9);

    ctx.fillStyle = s.color;
    ctx.font = "600 18px Inter";
    ctx.fillText(fmtPct(val), PLOT_RIGHT + 22, lblY + 12);
  }

  // --- 6. Bottom Live-Ticking Legend ---
  const legendY = 944;
  const legendCols = [
    { key: "SF", x: 64 },
    { key: "SC", x: 320 },
    { key: "SM", x: 560 },
    { key: "AL", x: 794 },
  ];
  for (const col of legendCols) {
    const s = SERIES.find(item => item.key === col.key);
    const val = s.sample(currentM);
    ctx.fillStyle = s.color;
    ctx.fillRect(col.x, legendY - 5, 10, 10);

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = THEME.legendName;
    ctx.font = "400 16px Inter";
    const nameStr = s.name + "  ";
    ctx.fillText(nameStr, col.x + 18, legendY);
    const nameW = ctx.measureText(nameStr).width;

    ctx.fillStyle = THEME.legendVal;
    ctx.font = "600 16px Inter";
    ctx.fillText(fmtPct(val), col.x + 18 + nameW, legendY);
  }

  // --- 7. Quiet Institutional Footer & OpenMidmarket Mark ---
  const footY = 1020;
  ctx.fillStyle = THEME.source;
  ctx.font = "400 13.5px Inter";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Source: OpenMidmarket (Nov 2026) · 5–50 unit apartments", 64, footY);

  ctx.textAlign = "right";
  ctx.fillStyle = THEME.wordmark;
  ctx.font = "600 15px Inter";
  const wm = "OpenMidmarket";
  const wmW = ctx.measureText(wm).width;
  ctx.fillText(wm, 1016, footY);

  const badgeX = 1016 - wmW - 28;
  const badgeY = footY - 10;
  ctx.fillStyle = "#1570ef";
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, 20, 20, 4);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "700 9.5px Inter";
  ctx.textAlign = "center";
  ctx.fillText("OM", badgeX + 10, footY + 0.5);

  ctx.restore();
};

const OUT_SIZE = ${OUT_SIZE};
const outCanvas = document.createElement("canvas");
outCanvas.width = OUT_SIZE;
outCanvas.height = OUT_SIZE;
const outCtx = outCanvas.getContext("2d");
outCtx.imageSmoothingEnabled = true;
outCtx.imageSmoothingQuality = "high";

window.renderFramePngBase64 = function(frameIdx, fps) {
  window.renderFrame(frameIdx, fps);
  if (OUT_SIZE === 2160) {
    return canvas.toDataURL("image/png").slice(22);
  }
  outCtx.drawImage(canvas, 0, 0, OUT_SIZE, OUT_SIZE);
  return outCanvas.toDataURL("image/png").slice(22);
};
</script>
</body>
</html>`;

async function main() {
  const fps = 60;
  const totalFrames = Math.round(16.0 * fps); // 960 frames

  const browser = await chromium.launch({
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
    args: ["--no-sandbox"],
  });

  const page = await browser.newPage({
    viewport: { width: 1080, height: 1080 },
    deviceScaleFactor: 1,
  });

  await page.setContent(HTML, { waitUntil: "load" });
  // Explicitly force-load InterVariable across all weights before frame 0
  // (canvas-only pages do not trigger lazy @font-face decoding until first fillText)
  await page.evaluate(async () => {
    await Promise.all([
      document.fonts.load("400 18px Inter"),
      document.fonts.load("500 38px Inter"),
      document.fonts.load("600 18px Inter"),
      document.fonts.load("700 10px Inter"),
    ]);
    await document.fonts.ready;
  });

  const ff = spawn("ffmpeg", [
    "-y",
    "-loglevel",
    "warning",
    "-f",
    "image2pipe",
    "-framerate",
    String(fps),
    "-c:v",
    "png",
    "-i",
    "-",
    "-c:v",
    "libx264",
    "-profile:v",
    "high",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    CRF,
    "-preset",
    PRESET,
    "-movflags",
    "+faststart",
    OUT_MP4,
  ]);

  let ffErr = "";
  ff.stderr.on("data", (d) => {
    const s = d.toString();
    ffErr += s;
    process.stderr.write(s);
  });

  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    const b64 = await page.evaluate(
      ({ frame, rate }) => window.renderFramePngBase64(frame, rate),
      { frame: f, rate: fps }
    );
    const buf = Buffer.from(b64, "base64");
    const ok = ff.stdin.write(buf);
    if (!ok) {
      await new Promise((res) => ff.stdin.once("drain", res));
    }
    if (f % 180 === 0) {
      console.log(`Rendered frame ${f}/${totalFrames}`);
    }
  }

  ff.stdin.end();
  await new Promise((resolve, reject) => {
    ff.on("close", (code) =>
      code === 0 ? resolve() : reject(new Error(`ffmpeg exit ${code}: ${ffErr}`))
    );
  });

  await browser.close();
  const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
  console.log(`DONE: ${OUT_MP4} (${totalFrames} frames @ ${fps}fps in ${elapsed}s)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
