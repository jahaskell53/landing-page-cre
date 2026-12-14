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
const SHOW_Q3_PEAK = !args.includes("--no-peak") && SMOOTH_PASSES < 2;
const IS_4K = args.includes("--4k");
const OUT_SIZE = IS_4K ? 2160 : 1080;
const CRF = IS_4K ? "10" : "15";
const PRESET = IS_4K ? "slow" : "medium";
const outArg = args.find((a) => !a.startsWith("--"));

const OUT_MP4 =
  outArg ||
  path.resolve(
    __dirname,
    IS_4K ? "openmidmarket-bay-area-rents-yoy-4k-1x1.mp4" : "openmidmarket-bay-area-rents-yoy-1x1.mp4"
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
 */
const MONTHS = [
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

const HEADER_MONTHS = [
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

// Editorial institutional palette — distinct luminance/hue separation on matte obsidian
const RAW_RENT_SERIES = [
  {
    key: "SF",
    name: "San Francisco",
    color: "#3b82f6",
    strokeWidth: 4.2,
    hero: true,
    rents: [3274, 3174, 3331, 3295, 3495, 3595, 3598, 3795, 3995, 4350, 4279, 4200, 4295],
  },
  {
    key: "SC",
    name: "Santa Clara",
    color: "#14b8a6",
    strokeWidth: 2.9,
    hero: false,
    rents: [2317, 2424, 2340, 2250, 2400, 2425, 2402, 2428, 2442, 2532, 2478, 2500, 2595],
  },
  {
    key: "SM",
    name: "San Mateo",
    color: "#7dd3fc",
    strokeWidth: 2.9,
    hero: false,
    rents: [2592, 2545, 2488, 2500, 2718, 2700, 2695, 2850, 2800, 2798, 2769, 2750, 2800],
  },
  {
    key: "AL",
    name: "Alameda",
    color: "#f59e0b",
    strokeWidth: 2.9,
    hero: false,
    rents: [1990, 1990, 2095, 1950, 2100, 2150, 2125, 2100, 2095, 2095, 2048, 2095, 2050],
  },
];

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
  const rawPcts = s.rents.map((r) => ((r - s.rents[0]) / s.rents[0]) * 100);
  return {
    key: s.key,
    name: s.name,
    color: s.color,
    strokeWidth: s.strokeWidth,
    hero: s.hero,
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
    background: #0a0c10;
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
const SERIES_DATA = ${JSON.stringify(SERIES_DATA)};
const SHOW_Q3_PEAK = ${JSON.stringify(SHOW_Q3_PEAK)};
const MAX_M = MONTHS.length - 1; // 12

// Fritsch-Carlson monotone cubic Hermite spline (D3 curveMonotoneX / Recharts monotone)
function buildMonotoneSampler(ys) {
  const n = ys.length;
  const d = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) d[i] = ys[i + 1] - ys[i];
  const m = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m[i] = 0;
    else m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  }
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      m[i] = 0; m[i + 1] = 0;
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
    const t2 = t * t, t3 = t2 * t;
    return (2*t3 - 3*t2 + 1)*ys[i] + (t3 - 2*t2 + t)*m[i] + (-2*t3 + 3*t2)*ys[i + 1] + (t3 - t2)*m[i + 1];
  };
}

const SERIES = SERIES_DATA.map(s => ({ ...s, sample: buildMonotoneSampler(s.pcts) }));

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
ctx.scale(2, 2);

const W = 1080, H = 1080;
const PLOT_LEFT = 106;
const PLOT_RIGHT = 836;
const PLOT_TOP = 192;
const PLOT_BOTTOM = 846;
const PLOT_W = PLOT_RIGHT - PLOT_LEFT;
const PLOT_H = PLOT_BOTTOM - PLOT_TOP;

const Y_MIN = -5;
const Y_MAX = 35;
const pctToY = pct => PLOT_BOTTOM - ((pct - Y_MIN) / (Y_MAX - Y_MIN)) * PLOT_H;
const ZERO_Y = pctToY(0);

// Smooth cubic ease-out helper
const easeOutCubic = x => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);

// Persistent smoothed right-edge label positions
const labelDisplayY = {};
for (const s of SERIES) labelDisplayY[s.key] = null;

function resolveLabelPositions(currentM, snap = false) {
  const minGap = 50;
  const items = SERIES.map(s => ({
    key: s.key,
    targetY: pctToY(s.sample(currentM)),
  }));
  items.sort((a, b) => a.targetY - b.targetY);

  const goal = items.map(it => it.targetY);
  for (let pass = 0; pass < 16; pass++) {
    for (let i = 0; i < goal.length - 1; i++) {
      const diff = goal[i + 1] - goal[i];
      if (diff < minGap) {
        const push = (minGap - diff) * 0.5;
        goal[i] -= push;
        goal[i + 1] += push;
      }
    }
    const topBound = PLOT_TOP + 8;
    const botBound = PLOT_BOTTOM - 18;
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
      labelDisplayY[k] += (goal[i] - labelDisplayY[k]) * 0.28;
    }
    out[k] = { targetY: items[i].targetY, y: labelDisplayY[k] };
  }
  return out;
}

// 13.0s total: crisp 0.45s entrance overlapping unfold (0.1s -> 8.8s) + 3.4s hold + 0.8s fade
const TOTAL_SEC = 13.0;
const UNFOLD_START = 0.08;
const UNFOLD_END = 8.8;
const FADE_START = 12.2;

function timeToMonth(t) {
  if (t <= UNFOLD_START) return 0.32;
  if (t >= UNFOLD_END) return MAX_M;
  const u = (t - UNFOLD_START) / (UNFOLD_END - UNFOLD_START);
  // Subtle S-curve launch + steady editorial flow + precision settle at Nov '26
  const ease = u < 0.08
    ? (u / 0.08) * (u / 0.08) * 0.04
    : u < 0.86
      ? 0.04 + ((u - 0.08) / 0.78) * 0.87
      : 0.91 + 0.09 * (1 - Math.pow(1 - (u - 0.86) / 0.14, 2.3));
  return 0.32 + (MAX_M - 0.32) * ease;
}

function fmtPct(v) {
  if (Math.abs(v) < 0.05) return "0.0%";
  return (v > 0 ? "+" : "") + v.toFixed(1) + "%";
}

function drawHeroAreaWash(series, currentM, alpha) {
  const steps = Math.max(60, Math.ceil(currentM * 55));
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.beginPath();
  let minY = ZERO_Y;
  for (let i = 0; i <= steps; i++) {
    const m = (currentM * i) / steps;
    const x = PLOT_LEFT + (m / currentM) * PLOT_W;
    const y = pctToY(series.sample(m));
    if (y < minY) minY = y;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.lineTo(PLOT_RIGHT, ZERO_Y);
  ctx.lineTo(PLOT_LEFT, ZERO_Y);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, Math.min(minY, PLOT_TOP + 20), 0, ZERO_Y);
  grad.addColorStop(0, "rgba(59, 130, 246, 0.13)");
  grad.addColorStop(0.55, "rgba(59, 130, 246, 0.04)");
  grad.addColorStop(1, "rgba(59, 130, 246, 0.0)");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();
}

function drawContinuousCurve(series, currentM, alpha) {
  const steps = Math.max(48, Math.ceil(currentM * 55));
  ctx.save();
  ctx.globalAlpha *= alpha;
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

  // Subtle opening entrance & clean loop-out fade
  const introHeader = easeOutCubic(t / 0.45);
  const introChart = easeOutCubic((t - 0.05) / 0.40);
  const introCurves = easeOutCubic((t - 0.08) / 0.35);
  const masterAlpha = t < FADE_START
    ? 1.0
    : Math.max(0, 1 - (t - FADE_START) / (TOTAL_SEC - FADE_START));

  // Rich matte obsidian canvas (higher contrast & cleaner editorial depth)
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#0a0c10";
  ctx.fillRect(0, 0, W, H);

  if (masterAlpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = masterAlpha;

  // --- 1. Tight Editorial Header (FT / Bloomberg typography) ---
  const headerDy = (1 - introHeader) * 8;
  ctx.save();
  ctx.globalAlpha = masterAlpha * introHeader;

  ctx.fillStyle = "#f8fafc";
  ctx.font = "500 38px Inter";
  ctx.letterSpacing = "-1.1px";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Multifamily Bay Area Rent Trends", 64, 90 + headerDy);

  ctx.fillStyle = "#848e9c";
  ctx.font = "400 17.5px Inter";
  ctx.letterSpacing = "-0.15px";
  ctx.fillText("1-bedroom median asking rent by county, YoY % change", 64, 122 + headerDy);

  // Top-right current month readout (brightens subtly once Nov 2026 locks in)
  const monthIdx = Math.min(MAX_M, Math.floor(currentM + 0.001));
  const settled = t >= UNFOLD_END ? Math.min(1, (t - UNFOLD_END) / 0.5) : 0;
  ctx.fillStyle = settled > 0.5 ? "#cbd5e1" : "#848e9c";
  ctx.font = "500 21px Inter";
  ctx.letterSpacing = "-0.3px";
  ctx.textAlign = "right";
  ctx.fillText(HEADER_MONTHS[monthIdx], 1016, 89 + headerDy);
  ctx.letterSpacing = "0px";
  ctx.restore();

  // --- 2. Precision Y-Axis & Hairline Grid ---
  ctx.save();
  ctx.globalAlpha = masterAlpha * introChart;

  const yTicks = [-5, 0, 5, 10, 15, 20, 25, 30, 35];
  for (const tick of yTicks) {
    const y = Math.round(pctToY(tick)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(PLOT_LEFT, y);
    ctx.lineTo(PLOT_RIGHT, y);
    if (tick === 0) {
      ctx.strokeStyle = "#333f52";
      ctx.lineWidth = 1.25;
    } else if (tick === -5) {
      ctx.strokeStyle = "#202736";
      ctx.lineWidth = 1;
    } else {
      ctx.strokeStyle = "#151a24";
      ctx.lineWidth = 1;
    }
    ctx.stroke();

    ctx.fillStyle = tick === 0 ? "#94a3b8" : "#647080";
    ctx.font = (tick === 0 ? "500" : "400") + " 14.5px Inter";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    const lbl = tick === 0 ? "0%" : (tick > 0 ? "+" + tick + "%" : tick + "%");
    ctx.fillText(lbl, PLOT_LEFT - 16, y);
  }

  // Crisp left Y-axis hairline
  ctx.beginPath();
  ctx.moveTo(PLOT_LEFT + 0.5, PLOT_TOP);
  ctx.lineTo(PLOT_LEFT + 0.5, PLOT_BOTTOM);
  ctx.strokeStyle = "#262f3f";
  ctx.lineWidth = 1.25;
  ctx.stroke();

  // Whisper-thin right-edge live playhead rail (all 4 leading dots ride on this axis)
  ctx.beginPath();
  ctx.moveTo(PLOT_RIGHT + 0.5, PLOT_TOP);
  ctx.lineTo(PLOT_RIGHT + 0.5, PLOT_BOTTOM);
  ctx.strokeStyle = "#1a212e";
  ctx.lineWidth = 1;
  ctx.stroke();

  // --- 3. Dynamically Compressing X-Axis Month Ticks ---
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

    if (m > 0 && x - PLOT_LEFT < 44) continue;

    ctx.save();
    ctx.globalAlpha = masterAlpha * introChart * tickAlpha;
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, PLOT_BOTTOM);
    ctx.lineTo(Math.round(x) + 0.5, PLOT_BOTTOM + 6);
    ctx.strokeStyle = "#313b4d";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = (m === monthIdx && currentM < MAX_M) ? "#cbd5e1" : "#6b7685";
    ctx.font = "500 13.5px Inter";
    ctx.fillText(MONTHS[m], x, PLOT_BOTTOM + 14);
    ctx.restore();
  }

  // Optional Q3 peak dashed divider (only on unsmoothed / 1-pass cuts)
  if (SHOW_Q3_PEAK) {
    const sfSeries = SERIES.find(item => item.key === "SF");
    let peakM = 9, peakVal = -Infinity;
    for (let m = 7; m <= 10; m += 0.05) {
      const v = sfSeries.sample(m);
      if (v > peakVal) { peakVal = v; peakM = m; }
    }
    if (currentM > peakM + 0.12) {
      const peakX = Math.round(PLOT_LEFT + (peakM / currentM) * PLOT_W) + 0.5;
      const markerAlpha = Math.min(1, (currentM - (peakM + 0.12)) / 0.45);
      ctx.save();
      ctx.globalAlpha = masterAlpha * markerAlpha;
      ctx.beginPath();
      ctx.setLineDash([4, 5]);
      ctx.moveTo(peakX, PLOT_TOP);
      ctx.lineTo(peakX, PLOT_BOTTOM);
      ctx.strokeStyle = "#2b3444";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#64748b";
      ctx.font = "500 13px Inter";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("Q3 peak", peakX, PLOT_TOP - 8);
      ctx.restore();
    }
  }
  ctx.restore();

  // --- 4. Architectural Area Wash (Hero SF only) + 4 Crisp Unbroken Curves ---
  const sfSeries = SERIES.find(item => item.key === "SF");
  drawHeroAreaWash(sfSeries, currentM, introCurves);

  const drawOrder = ["AL", "SM", "SC", "SF"];
  for (const key of drawOrder) {
    const s = SERIES.find(item => item.key === key);
    drawContinuousCurve(s, currentM, introCurves);
  }

  // --- 5. Leading-Edge Dots + Precision Geometric Halo + Editorial Right Labels ---
  const labelPos = resolveLabelPositions(currentM, frameIdx === 0);

  // Identify current #1 leader for subtle visual emphasis
  let leaderKey = "SF", leaderVal = -Infinity;
  for (const s of SERIES) {
    const v = s.sample(currentM);
    if (v > leaderVal) { leaderVal = v; leaderKey = s.key; }
  }

  ctx.save();
  ctx.globalAlpha = masterAlpha * introCurves;
  for (const key of drawOrder) {
    const s = SERIES.find(item => item.key === key);
    const val = s.sample(currentM);
    const dotY = pctToY(val);
    const lblY = labelPos[key].y;

    // Subtle orthogonal/angled leader hair when labels separate during tight crossovers
    if (Math.abs(lblY - dotY) > 3.5) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(PLOT_RIGHT + 8, dotY);
      ctx.lineTo(PLOT_RIGHT + 20, lblY);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = masterAlpha * introCurves * 0.42;
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();
    }

    // Crisp geometric breathing ring on SF hero dot once it breaks out past +15%
    if (key === "SF" && val > 15) {
      const breakout = Math.min(1, (val - 15) / 10);
      const pulse = 0.5 + 0.5 * Math.sin((t - 4.0) * 2.6);
      const ringR = 9.5 + pulse * 3.5;
      ctx.save();
      ctx.beginPath();
      ctx.arc(PLOT_RIGHT, dotY, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = s.color;
      ctx.globalAlpha = masterAlpha * breakout * (0.42 - pulse * 0.22);
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    }

    // Crisp leading dot on the playhead rail
    ctx.beginPath();
    ctx.arc(PLOT_RIGHT, dotY, key === "SF" ? 5.2 : 4.2, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0a0c10";
    ctx.stroke();

    // Two-line editorial right-edge label (crisp contrast hierarchy)
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.letterSpacing = "-0.1px";
    ctx.fillStyle = key === "SF" ? "#e2e8f0" : "#8b95a5";
    ctx.font = (key === "SF" ? "600" : "500") + " 14.5px Inter";
    ctx.fillText(s.name, PLOT_RIGHT + 24, lblY - 10);

    ctx.letterSpacing = "-0.4px";
    ctx.fillStyle = key === "SF" ? "#60a5fa" : s.color;
    ctx.font = (key === "SF" ? "600 20px Inter" : "600 18.5px Inter");
    ctx.fillText(fmtPct(val), PLOT_RIGHT + 24, lblY + 11);
    ctx.letterSpacing = "0px";
  }
  ctx.restore();

  // --- 6. Subtle Hairline Separator + Live-Ticking Bottom Legend ---
  ctx.save();
  ctx.globalAlpha = masterAlpha * introChart;

  const legendY = 942;
  const legendCols = [
    { key: "SF", x: 64 },
    { key: "SC", x: 320 },
    { key: "SM", x: 560 },
    { key: "AL", x: 794 },
  ];
  for (const col of legendCols) {
    const s = SERIES.find(item => item.key === col.key);
    const val = s.sample(currentM);
    const isLeader = col.key === leaderKey;

    // Crisp rounded-2 swatch
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.roundRect(col.x, legendY - 5, 10, 10, 2);
    ctx.fill();

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isLeader ? "#cbd5e1" : "#848e9c";
    ctx.font = "400 15.5px Inter";
    const nameStr = s.name + "  ";
    ctx.fillText(nameStr, col.x + 18, legendY);
    const nameW = ctx.measureText(nameStr).width;

    ctx.fillStyle = isLeader ? "#ffffff" : "#cbd5e1";
    ctx.font = "600 15.5px Inter";
    ctx.fillText(fmtPct(val), col.x + 18 + nameW, legendY);
  }

  // --- 7. Quiet Institutional Footer & OpenMidmarket Mark ---
  const footY = 1018;
  ctx.fillStyle = "#525b68";
  ctx.font = "400 13.5px Inter";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Source: OpenMidmarket (Nov 2026) · 5–50 unit apartments", 64, footY);

  ctx.textAlign = "right";
  ctx.fillStyle = "#8b95a5";
  ctx.font = "600 15px Inter";
  ctx.letterSpacing = "-0.25px";
  const wm = "OpenMidmarket";
  const wmW = ctx.measureText(wm).width;
  ctx.fillText(wm, 1016, footY);
  ctx.letterSpacing = "0px";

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
  const totalFrames = Math.round(13.0 * fps); // 780 frames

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
  await page.evaluate(() => document.fonts.ready);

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
