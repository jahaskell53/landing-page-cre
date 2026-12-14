import { createRequire } from "module";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const require = createRequire(
  "/Users/jakobihaskell/Documents/coding/src/cre/app/package.json"
);
const { chromium } = require("playwright");

const ARTIFACT_DIR =
  "/Users/jakobihaskell/.gemini/antigravity/brain/311ca2e8-4164-452b-ac14-5b055520b9d1";
const SCRATCH_DIR = path.join(ARTIFACT_DIR, "scratch");
const OUT_MP4 = path.join(
  ARTIFACT_DIR,
  "openmidmarket-bay-area-rents-expanding-1x1.mp4"
);
const FONT_PATH =
  "/Users/jakobihaskell/Documents/coding/src/cre/landing/.next/static/media/InterVariable-s.p.c757f81b.woff2";

const fontBase64 = fs.readFileSync(FONT_PATH).toString("base64");

// Exact Bezier geometry extracted directly from Figma November 2026 Report (node 133:1763)
const FIGMA_CHART_DATA = {
  g0: 223.95365524291992,
  g35: 14.583024978637695,
  x0: 54.17335891723633,
  xEnd: 702.0764961242676,
  series: [
    {
      key: "SF",
      name: "San Francisco",
      targetFinal: 30.3,
      color: "#3b82f6",
      strokeWidth: 4.0,
      seg1: {
        x: 54.173359870910645,
        y: 32.3951528325083,
        d: "M 0 191.55850219726562 C 11.978916379483532 185.51696121762635 48.01982841876653 164.37157523931418 71.9776611777336 155.20509937297078 C 95.93549393670065 146.14278840020688 119.99748959650012 140.2054023802466 143.9553223554672 137.0804674935425 C 168.01732000204663 133.9555326068384 191.97514282711379 142.60118599206442 215.93297558608086 136.55964501242514 C 239.9949732326603 130.51810403278586 263.9528119519673 112.81015258886652 287.9106447109344 100.83123552316742 C 311.9726423575138 88.74815356388885 335.9304870371608 81.24830904108696 359.9924846837402 64.47782475175221 C 383.9503174427073 47.70734046241746 419.88707254149784 10.728943309695453 431.97015380859375 0",
      },
      dash: {
        x: 486.1087837219238,
        y: 32.42015054449439,
        d: "M 0 0 L 143.978515625 27.232254028320312",
      },
      seg2: {
        x: 630.0988960266113,
        y: 42.39494705200195,
        d: "M 0 17.291303634643555 C 11.978916530640367 14.374697983867929 59.99872171398854 2.9166056507756255 71.9776382446289 0",
      },
    },
    {
      key: "SC",
      name: "Santa Clara",
      targetFinal: 15.3,
      color: "#14b8a6",
      strokeWidth: 3.2,
      seg1: {
        x: 54.173359870910645,
        y: 148.95522689819336,
        d: "M 0 74.9984359741211 C 11.978916379483532 68.331908232638 48.01982841876653 42.91576851745454 71.9776611777336 35.10343143681692 C 95.93549393670065 27.395258751248804 119.99748959650012 28.541074648329687 143.9553223554672 28.436910152369013 C 168.01732000204663 28.33274565640834 191.97514282711379 34.68677346073508 215.93297558608086 34.58260896477441 C 239.9949732326603 34.478444468813734 263.9528119519673 29.478558324971626 287.9106447109344 27.707761870357597 C 311.9726423575138 25.93696541574357 335.9304870371608 28.541071567268425 359.9924846837402 23.957833713955353 C 383.9503174427073 19.37459586064228 419.88707254149784 4.062415381270562 431.97015380859375 0",
      },
      dash: {
        x: 486.1087837219238,
        y: 148.97903060913086,
        d: "M 0 0 L 143.978515625 8.507758140563965",
      },
      seg2: {
        x: 630.0988960266113,
        y: 132.18473434448242,
        d: "M 0 25.311967849731445 C 11.978916530640367 21.041223597884645 59.99872171398854 4.270744251846802 71.9776382446289 0",
      },
    },
    {
      key: "SM",
      name: "San Mateo",
      targetFinal: 12.0,
      color: "#0ea5e9",
      strokeWidth: 3.2,
      seg1: {
        x: 54.173359870910645,
        y: 139.43806054735205,
        d: "M 0 84.51557922363281 C 11.978916379483532 75.86992620570004 48.01982841876653 40.349830131580646 71.9776611777336 32.329164461793376 C 95.93549393670065 24.41266318446535 119.99748959650012 35.76660741814246 143.9553223554672 36.70408781949197 C 168.01732000204663 37.53740376629534 191.97514282711379 43.78726352655094 215.93297558608086 37.84988769272867 C 239.9949732326603 31.912511858906406 263.9528119519673 4.933916455114364 287.9106447109344 0.7673367831843514 C 311.9726423575138 -3.399242888745661 335.9304870371608 10.662963876539383 359.9924846837402 12.746253712504389 C 383.9503174427073 14.829543548469395 419.88707254149784 13.162905322001357 431.97015380859375 13.162905322001357",
      },
      dash: {
        x: 486.1087837219238,
        y: 152.64799118041992,
        d: "M 0 0 L 143.978515625 11.485480308532715",
      },
      seg2: {
        x: 630.0988960266113,
        y: 152.18432235717773,
        d: "M 0 11.978917121887207 C 11.978916530640367 9.999791709192767 59.99872171398854 1.9791254126944395 71.9776382446289 0",
      },
    },
    {
      key: "AL",
      name: "Alameda",
      targetFinal: 5.1,
      color: "#f59e0b",
      strokeWidth: 3.2,
      seg1: {
        x: 54.173359870910645,
        y: 162.4397084965708,
        d: "M 0 61.51395797729492 C 11.978916379483532 53.805785176218016 48.01982841876653 25.681372754556698 71.9776611777336 15.473251950874442 C 95.93549393670065 5.2651311471921876 119.99748959650012 1.4110483632143687 143.9553223554672 0.16107436191169372 C 168.01732000204663 -1.0888996393909813 191.97514282711379 5.265128167022054 215.93297558608086 7.86924056625783 C 239.9949732326603 10.36918856886318 263.9528119519673 14.014949032137158 287.9106447109344 15.473251950874442 C 311.9726423575138 17.035719390415906 335.9304870371608 16.827390395372703 359.9924846837402 17.03571939041591 C 383.9503174427073 17.244048385459116 419.88707254149784 17.03571939041591 431.97015380859375 17.03571939041591",
      },
      dash: {
        x: 486.1087837219238,
        y: 179.47198104858398,
        d: "M 0 0 L 143.978515625 0",
      },
      seg2: {
        x: 630.0988960266113,
        y: 179.47541427612305,
        d: "M 0 0 C 11.978916530640367 2.2916189266454863 59.99872171398854 11.458091156362325 71.9776382446289 13.749710083007812",
      },
    },
  ],
};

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
    background: #0c0e12;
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
const CHART_DATA = ${JSON.stringify(FIGMA_CHART_DATA)};
const MONTHS = ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

// Parse Figma cubic bezier path into segments in (month, pct) coordinates
function buildSampler(seriesSpec) {
  const { g0, g35, x0, xEnd } = CHART_DATA;
  const pxPerMonth = (xEnd - x0) / 9;
  const xToM = x => (x - x0) / pxPerMonth;
  const yToPct = y => ((g0 - y) / (g0 - g35)) * 35;

  function parseCubicSegments(seg) {
    const tokens = seg.d.match(/[A-Za-z]|-?\\d*\\.?\\d+(?:e[-+]?\\d+)?/g);
    const curves = [];
    let i = 0, cx = 0, cy = 0;
    while (i < tokens.length) {
      const cmd = tokens[i++];
      if (cmd === "M") {
        cx = parseFloat(tokens[i++]);
        cy = parseFloat(tokens[i++]);
      } else if (cmd === "L") {
        const nx = parseFloat(tokens[i++]);
        const ny = parseFloat(tokens[i++]);
        curves.push({
          type: "L",
          m0: xToM(seg.x + cx), p0: yToPct(seg.y + cy),
          m1: xToM(seg.x + nx), p1: yToPct(seg.y + ny),
        });
        cx = nx; cy = ny;
      } else if (cmd === "C") {
        const x1 = parseFloat(tokens[i++]), y1 = parseFloat(tokens[i++]);
        const x2 = parseFloat(tokens[i++]), y2 = parseFloat(tokens[i++]);
        const x3 = parseFloat(tokens[i++]), y3 = parseFloat(tokens[i++]);
        curves.push({
          type: "C",
          m0: xToM(seg.x + cx), p0: yToPct(seg.y + cy),
          m1: xToM(seg.x + x1), p1: yToPct(seg.y + y1),
          m2: xToM(seg.x + x2), p2: yToPct(seg.y + y2),
          m3: xToM(seg.x + x3), p3: yToPct(seg.y + y3),
        });
        cx = x3; cy = y3;
      }
    }
    return curves;
  }

  const allCurves = [
    ...parseCubicSegments(seriesSpec.seg1),
    ...parseCubicSegments(seriesSpec.dash),
    ...parseCubicSegments(seriesSpec.seg2),
  ];

  // Dense lookup table (1800 samples across m in [0, 9]) for O(1) exact evaluation
  const N = 1800;
  const table = new Float64Array(N + 1);

  function evalAtMonth(m) {
    if (m <= 0) return 0;
    for (const c of allCurves) {
      const endM = c.type === "L" ? c.m1 : c.m3;
      if (m <= endM + 1e-4) {
        if (c.type === "L") {
          const u = Math.max(0, Math.min(1, (m - c.m0) / (c.m1 - c.m0 || 1)));
          return c.p0 + (c.p1 - c.p0) * u;
        }
        // Binary search parameter u in [0, 1] for cubic x(u) = m
        let lo = 0, hi = 1;
        for (let iter = 0; iter < 18; iter++) {
          const u = (lo + hi) * 0.5;
          const iu = 1 - u;
          const xm = iu*iu*iu*c.m0 + 3*iu*iu*u*c.m1 + 3*iu*u*u*c.m2 + u*u*u*c.m3;
          if (xm < m) lo = u; else hi = u;
        }
        const u = (lo + hi) * 0.5;
        const iu = 1 - u;
        return iu*iu*iu*c.p0 + 3*iu*iu*u*c.p1 + 3*iu*u*u*c.p2 + u*u*u*c.p3;
      }
    }
    const last = allCurves[allCurves.length - 1];
    return last.type === "L" ? last.p1 : last.p3;
  }

  for (let k = 0; k <= N; k++) {
    table[k] = evalAtMonth((k / N) * 9);
  }
  // Calibrate to match exact published Nov report figures (+30.3%, +15.3%, +12.0%, +5.1%)
  const finalRaw = table[N];
  const cal = (seriesSpec.targetFinal && finalRaw) ? (seriesSpec.targetFinal / finalRaw) : 1;
  for (let k = 0; k <= N; k++) {
    table[k] *= cal;
  }

  return function sample(m) {
    const clamped = Math.max(0, Math.min(9, m));
    const idx = (clamped / 9) * N;
    const i0 = Math.floor(idx);
    const i1 = Math.min(N, i0 + 1);
    const frac = idx - i0;
    return table[i0] * (1 - frac) + table[i1] * frac;
  };
}

const SERIES = CHART_DATA.series.map(s => ({
  ...s,
  sample: buildSampler(s),
}));

// Canvas setup (2x supersampled for razor-sharp text and hairlines)
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
ctx.scale(2, 2);

const W = 1080, H = 1080;
const PLOT_LEFT = 108;
const PLOT_RIGHT = 842;
const PLOT_TOP = 188;
const PLOT_BOTTOM = 852;
const PLOT_W = PLOT_RIGHT - PLOT_LEFT;
const PLOT_H = PLOT_BOTTOM - PLOT_TOP;
const Y_MAX = 35;

const pctToY = pct => PLOT_BOTTOM - (pct / Y_MAX) * PLOT_H;

// Persistent smoothed label Y positions so crossovers glide organically without snapping
const labelDisplayY = {};
for (const s of SERIES) labelDisplayY[s.key] = null;

function resolveLabelPositions(currentM, snap = false) {
  const minGap = 48;
  const items = SERIES.map(s => ({
    key: s.key,
    targetY: pctToY(s.sample(currentM)),
  }));
  // Sort top-to-bottom (smaller Y first)
  items.sort((a, b) => a.targetY - b.targetY);

  // Assign ideal Ys with symmetric overlap resolution
  const goal = items.map(it => it.targetY);
  for (let pass = 0; pass < 12; pass++) {
    for (let i = 0; i < goal.length - 1; i++) {
      const diff = goal[i + 1] - goal[i];
      if (diff < minGap) {
        const push = (minGap - diff) * 0.5;
        goal[i] -= push;
        goal[i + 1] += push;
      }
    }
    // Clamp within plot bounds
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
      labelDisplayY[k] += (goal[i] - labelDisplayY[k]) * 0.24;
    }
    out[k] = { targetY: items[i].targetY, y: labelDisplayY[k] };
  }
  return out;
}

// Narrative pacing function: t in [0, 18] seconds -> currentMonth in [0.22, 9.0]
const TOTAL_SEC = 18.0;
const UNFOLD_END = 12.6;
const FADE_START = 17.0;

function timeToMonth(t) {
  if (t >= UNFOLD_END) return 9.0;
  const u = Math.max(0, Math.min(1, t / UNFOLD_END));
  // Mostly steady linear flow with a subtle smooth ease-out landing in the final 15%
  const ease = u < 0.85
    ? u / 0.85 * 0.90
    : 0.90 + 0.10 * (1 - Math.pow(1 - (u - 0.85) / 0.15, 2.2));
  return 0.22 + (9.0 - 0.22) * ease;
}

function fmtPct(v) {
  if (Math.abs(v) < 0.05) return "0.0%";
  return (v > 0 ? "+" : "") + v.toFixed(1) + "%";
}

function drawStrokeSegment(series, mStart, mEnd, currentM, dashed) {
  if (mEnd <= mStart + 1e-4) return;
  const steps = Math.max(8, Math.ceil((mEnd - mStart) * 60));
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const m = mStart + (mEnd - mStart) * (i / steps);
    const x = PLOT_LEFT + (m / currentM) * PLOT_W;
    const y = pctToY(series.sample(m));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = series.color;
  ctx.lineWidth = dashed ? Math.max(2.4, series.strokeWidth - 0.8) : series.strokeWidth;
  ctx.lineCap = dashed ? "butt" : "round";
  ctx.lineJoin = "round";
  if (dashed) {
    ctx.setLineDash([7, 7]);
    ctx.globalAlpha *= 0.85;
  }
  ctx.stroke();
  ctx.restore();
}

window.renderFrame = function(frameIdx, fps) {
  const t = frameIdx / fps;
  const currentM = timeToMonth(t);

  // Clean fade-out in final 1.0s for seamless LinkedIn auto-loop
  const masterAlpha = t < FADE_START
    ? 1.0
    : Math.max(0, 1 - (t - FADE_START) / (TOTAL_SEC - FADE_START));

  // Pure flat OpenMidmarket dark canvas (zero ambient blobs, zero glow slop)
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#0c0e12";
  ctx.fillRect(0, 0, W, H);

  if (masterAlpha <= 0.001) return;
  ctx.save();
  ctx.globalAlpha = masterAlpha;

  // --- 1. Editorial Header (restrained, chart-first) ---
  ctx.fillStyle = "#f8fafc";
  ctx.font = "500 40px Inter";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Bay Area Rent Growth", 64, 90);

  ctx.fillStyle = "#8b949e";
  ctx.font = "400 18px Inter";
  ctx.fillText("1-bedroom median asking rent, YTD % change (5–50u apartments)", 64, 122);

  // Top-right quiet current month indicator
  const monthIdx = Math.min(9, Math.floor(currentM + 0.001));
  ctx.fillStyle = "#94a3b8";
  ctx.font = "500 22px Inter";
  ctx.textAlign = "right";
  ctx.fillText(MONTHS[monthIdx] + " 2026", 1016, 88);

  // --- 2. Y-Axis & Hairline Horizontal Grid ---
  const yTicks = [0, 5, 10, 15, 20, 25, 30, 35];
  for (const tick of yTicks) {
    const y = Math.round(pctToY(tick)) + 0.5;
    ctx.beginPath();
    ctx.moveTo(PLOT_LEFT, y);
    ctx.lineTo(PLOT_RIGHT, y);
    ctx.strokeStyle = tick === 0 ? "#2d3544" : "#181d26";
    ctx.lineWidth = tick === 0 ? 1.5 : 1;
    ctx.stroke();

    ctx.fillStyle = "#7d8590";
    ctx.font = "400 15px Inter";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText(tick === 0 ? "0%" : "+" + tick + "%", PLOT_LEFT - 16, y);
  }

  // Crisp left Y-axis hairline
  ctx.beginPath();
  ctx.moveTo(PLOT_LEFT + 0.5, PLOT_TOP);
  ctx.lineTo(PLOT_LEFT + 0.5, PLOT_BOTTOM);
  ctx.strokeStyle = "#2d3544";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // --- 3. Dynamically Compressing X-Axis Month Ticks (James Eagle mechanic!) ---
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (let m = 0; m <= 9; m++) {
    if (m > currentM + 0.001) continue;
    const x = PLOT_LEFT + (m / currentM) * PLOT_W;
    // Fade tick smoothly as it enters at the right edge; final tick Nov (m=9) is crisp on arrival
    const age = currentM - m;
    const tickAlpha = (m === 0 || m === 9)
      ? (m === 9 ? Math.min(1, Math.max(0, (currentM - 8.75) / 0.25)) : 1)
      : Math.min(1, (age + 0.12) / 0.22);
    if (m > 0 && x - PLOT_LEFT < 36) continue;

    ctx.save();
    ctx.globalAlpha = masterAlpha * tickAlpha;
    // Vertical tick mark on axis
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, PLOT_BOTTOM);
    ctx.lineTo(Math.round(x) + 0.5, PLOT_BOTTOM + 7);
    ctx.strokeStyle = m === 7 ? "#252d3a" : "#3b4454";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    // Month label (Sep subtly muted to match Aug–Oct dashed bridge)
    ctx.fillStyle = m === 7
      ? "#4b5563"
      : ((m === monthIdx && currentM < 9) ? "#cbd5e1" : "#7d8590");
    ctx.font = "500 15px Inter";
    ctx.fillText(MONTHS[m], x, PLOT_BOTTOM + 14);
    ctx.restore();
  }

  // Subtle vertical dashed line at Aug (m=6) once currentM passes 6.15, marking the Sep gap / Q3 peak cleanly
  if (currentM > 6.12) {
    const augX = Math.round(PLOT_LEFT + (6 / currentM) * PLOT_W) + 0.5;
    const markerAlpha = Math.min(1, (currentM - 6.12) / 0.45);
    ctx.save();
    ctx.globalAlpha = masterAlpha * markerAlpha;
    ctx.beginPath();
    ctx.setLineDash([4, 5]);
    ctx.moveTo(augX, PLOT_TOP);
    ctx.lineTo(augX, PLOT_BOTTOM);
    ctx.strokeStyle = "#2b3444";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.setLineDash([]);
    ctx.fillStyle = "#64748b";
    ctx.font = "500 13px Inter";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("Q3 peak", augX, PLOT_TOP - 8);
    ctx.restore();
  }

  // --- 4. Draw the 4 Curves (clip cleanly to plot horizontally, draw AL/SM/SC first, SF on top!) ---
  const drawOrder = ["AL", "SM", "SC", "SF"];
  for (const key of drawOrder) {
    const s = SERIES.find(item => item.key === key);
    // Solid Feb -> Aug (0..6)
    drawStrokeSegment(s, 0, Math.min(currentM, 6), currentM, false);
    // Dashed Aug -> Oct (6..8)
    if (currentM > 6) {
      drawStrokeSegment(s, 6, Math.min(currentM, 8), currentM, true);
    }
    // Solid Oct -> Nov (8..9)
    if (currentM > 8) {
      drawStrokeSegment(s, 8, Math.min(currentM, 9), currentM, false);
    }
  }

  // --- 5. Leading-Edge Dots + Smooth Collision-Free Tracking Labels ---
  const labelPos = resolveLabelPositions(currentM, frameIdx === 0);

  for (const key of drawOrder) {
    const s = SERIES.find(item => item.key === key);
    const val = s.sample(currentM);
    const dotY = pctToY(val);
    const lblY = labelPos[key].y;

    // Subtle leader tick if label was gently nudged away from dot during a tight crossover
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

    // Crisp leading dot at right edge
    ctx.beginPath();
    ctx.arc(PLOT_RIGHT, dotY, key === "SF" ? 5.5 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#0c0e12";
    ctx.stroke();

    // Two-line James Eagle right-edge tracking label (County + live %)
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = key === "SF" ? "#e2e8f0" : "#94a3b8";
    ctx.font = (key === "SF" ? "600" : "500") + " 15px Inter";
    ctx.fillText(s.name, PLOT_RIGHT + 22, lblY - 9);

    ctx.fillStyle = s.color;
    ctx.font = "600 18px Inter";
    ctx.fillText(fmtPct(val), PLOT_RIGHT + 22, lblY + 12);
  }

  // --- 6. Bottom Live-Ticking Legend (James Eagle live readout strip) ---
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
    // Tiny color square
    ctx.fillStyle = s.color;
    ctx.fillRect(col.x, legendY - 5, 10, 10);

    // County name + live tabular value
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "400 16px Inter";
    const nameStr = s.name + "  ";
    ctx.fillText(nameStr, col.x + 18, legendY);
    const nameW = ctx.measureText(nameStr).width;

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "600 16px Inter";
    ctx.fillText(fmtPct(val), col.x + 18 + nameW, legendY);
  }

  // --- 7. Quiet Institutional Footer & OpenMidmarket Mark ---
  const footY = 1020;
  ctx.fillStyle = "#57606a";
  ctx.font = "400 13.5px Inter";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("Source: OpenMidmarket Monthly (Nov 2026) · Crexi + Zillow (unfurnished)", 64, footY);

  // Subtle right-aligned OM brand mark
  ctx.textAlign = "right";
  ctx.fillStyle = "#94a3b8";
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

// Downscale 2160x2160 backing canvas -> crisp 1080x1080 PNG data URL directly (100% immune to OS window height!)
const outCanvas = document.createElement("canvas");
outCanvas.width = 1080;
outCanvas.height = 1080;
const outCtx = outCanvas.getContext("2d");
outCtx.imageSmoothingEnabled = true;
outCtx.imageSmoothingQuality = "high";

window.renderFramePngBase64 = function(frameIdx, fps) {
  window.renderFrame(frameIdx, fps);
  outCtx.drawImage(canvas, 0, 0, 1080, 1080);
  return outCanvas.toDataURL("image/png").slice(22);
};
</script>
</body>
</html>`;

async function main() {
  const fps = 60;
  const totalFrames = Math.round(18.0 * fps); // 1080 frames

  const browser = await chromium.launch({
    executablePath:
      "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    headless: true,
    args: ["--no-sandbox", "--window-size=1200,1200"],
  });

  const page = await browser.newPage({
    viewport: { width: 1080, height: 1080 },
    deviceScaleFactor: 1,
  });

  await page.setContent(HTML, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);

  // Pipe raw PNG frames straight into ffmpeg for broadcast-grade H.264 60fps MP4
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
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "15",
    "-preset",
    "medium",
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
  ff.stdin.on("error", (err) => {
    console.error("ffmpeg stdin error:", err.message, "\nffmpeg stderr:", ffErr);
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
