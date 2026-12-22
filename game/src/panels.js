// panels.js — close-up overlays that sit over the room without hiding it:
// the keypad safe, the door's three symbol dials, the note, the chart, the
// discovery journal (J), and the win panel with its S/A/B/C escape grade.
// Each panel exports its button rectangles so main.js can route clicks.

import { DIAL_SYMBOLS } from "./data.js";
import { escapeGrade } from "./puzzles.js";
import { drawSymbol } from "./room.js";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function text(c, s, x, y, size, color = "#e8dcc0", align = "center", weight = "700") {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = "middle";
  c.fillText(s, x, y);
}
function panelShell(c, x, y, w, h, title) {
  c.fillStyle = "rgba(4,10,13,.26)"; c.fillRect(0, 58, 1280, 578);
  rr(c, x, y, w, h, 16);
  c.fillStyle = "#14262c"; c.fill();
  c.strokeStyle = "#d9a441"; c.lineWidth = 2.5; c.stroke();
  text(c, title, x + w / 2, y + 32, 22, "#f0d492", "center", "800");
  rr(c, x + w - 52, y + 12, 40, 36, 8);
  c.fillStyle = "#26343a"; c.fill(); c.strokeStyle = "rgba(157,179,173,.5)"; c.lineWidth = 1.5; c.stroke();
  text(c, "✕", x + w - 32, y + 31, 17, "#e8dcc0");
  return { id: "close", x: x + w - 52, y: y + 12, w: 40, h: 36 };
}

export const KEYPAD_KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "E"];

export function drawKeypadPanel(c, state) {
  const x = 790, y = 120, w = 330, h = 440;
  const buttons = [panelShell(c, x, y, w, h, "KEYPAD SAFE")];
  text(c, "four digits — the chart knows them", x + w / 2, y + 66, 14, "#9db3ad", "center", "400");
  rr(c, x + 45, y + 88, w - 90, 56, 10);
  c.fillStyle = "#08141a"; c.fill(); c.strokeStyle = "#57e6d9"; c.lineWidth = 2; c.stroke();
  const shown = state.keypadEntry.padEnd(4, "·").split("").join("  ");
  text(c, shown, x + w / 2, y + 117, 34, "#aef2e8", "center", "800");
  KEYPAD_KEYS.forEach((key, i) => {
    const bx = x + 45 + (i % 3) * 84, by = y + 162 + Math.floor(i / 3) * 62;
    rr(c, bx, by, 72, 50, 10);
    c.fillStyle = key === "E" ? "#2e6f4e" : key === "C" ? "#6e2f3a" : "#26343a";
    c.fill(); c.strokeStyle = "rgba(217,164,65,.65)"; c.lineWidth = 1.5; c.stroke();
    text(c, key === "E" ? "OPEN" : key, bx + 36, by + 26, key === "E" ? 16 : 22, "#f4ead2");
    buttons.push({ id: "key:" + key, x: bx, y: by, w: 72, h: 50 });
  });
  return buttons;
}

export function drawDialPanel(c, state) {
  const x = 250, y = 118, w = 780, h = 446;
  const buttons = [panelShell(c, x, y, w, h, "THE DIAL DOOR — LOCK 3")];
  text(c, "three symbols, in the order the room taught them",
    x + w / 2, y + 62, 16, "#e8dcc0", "center", "700");
  text(c, "click a dial to turn it · Tab chooses · ↑↓ turns · Enter pulls the lever",
    x + w / 2, y + 84, 13, "#9db3ad", "center", "400");
  state.dials.forEach((d, i) => {
    const cx = x + 170 + i * 220, cy = y + 208;
    c.fillStyle = "#0d1c22"; c.beginPath(); c.arc(cx, cy, 86, 0, Math.PI * 2); c.fill();
    c.strokeStyle = state.activeDial === i ? "#ffd76a" : "#d9a441";
    c.lineWidth = state.activeDial === i ? 4 : 2.5; c.stroke();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      c.strokeStyle = "rgba(217,164,65,.5)"; c.lineWidth = 2;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * 74, cy + Math.sin(a) * 74);
      c.lineTo(cx + Math.cos(a) * 82, cy + Math.sin(a) * 82);
      c.stroke();
    }
    drawSymbol(c, DIAL_SYMBOLS[d], cx, cy - 8, 78);
    text(c, DIAL_SYMBOLS[d].toUpperCase(), cx, cy + 56, 17, "#f0d492");
    text(c, ["first", "second", "third"][i], cx, cy + 112, 13, "#9db3ad", "center", "400");
    // order medallion above each dial: the room reads 1, then 2, then 3
    c.fillStyle = state.activeDial === i ? "#ffd76a" : "#26343a";
    c.beginPath(); c.arc(cx, cy - 104, 15, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#d9a441"; c.lineWidth = 2; c.stroke();
    text(c, String(i + 1), cx, cy - 103, 16, state.activeDial === i ? "#3a2a08" : "#f0d492", "center", "800");
    if (i < 2) text(c, "➜", cx + 110, cy - 104, 18, "#f0d492", "center", "800");
    buttons.push({ id: "dial:" + i, x: cx - 86, y: cy - 86, w: 172, h: 172 });
  });
  const clues = [
    ["chart", state.flags.chartRevealed, "the tide chart's wave"],
    ["medal", state.inventory.includes("medallion"), "the medal's moon"],
    ["clock", state.flags.clockWound, "the clock's star"],
  ];
  clues.forEach(([label, known, what], i) => {
    const bx = x + 70 + i * 230;
    rr(c, bx, y + 342, 210, 34, 8);
    c.fillStyle = known ? "rgba(46,125,90,.8)" : "rgba(38,52,58,.9)"; c.fill();
    text(c, known ? "✓ " + what : "? " + label + " not yet read", bx + 105, y + 360, 13.5, "#e8dcc0");
  });
  rr(c, x + w / 2 - 130, y + h - 58, 260, 44, 10);
  c.fillStyle = "#7a3b1e"; c.fill(); c.strokeStyle = "#ffb84d"; c.lineWidth = 2; c.stroke();
  text(c, "PULL THE LEVER", x + w / 2, y + h - 35, 18, "#ffe9b0", "center", "800");
  buttons.push({ id: "lever", x: x + w / 2 - 130, y: y + h - 58, w: 260, h: 44 });
  return buttons;
}

export function drawNotePanel(c) {
  const x = 420, y = 150, w = 440, h = 330;
  const buttons = [panelShell(c, x, y, w, h, "THE TORN NOTE")];
  rr(c, x + 40, y + 80, w - 80, 180, 6);
  c.fillStyle = "#efe3c2"; c.fill();
  text(c, "“The tide hides its numbers", x + w / 2, y + 140, 21, "#3a3428", "center", "600");
  text(c, "in plain sight. Hold the lens", x + w / 2, y + 174, 21, "#3a3428", "center", "600");
  text(c, "to the chart and read.”", x + w / 2, y + 208, 21, "#3a3428", "center", "600");
  text(c, "— M., keeper", x + w / 2 + 90, y + 244, 16, "#6b6248", "center", "400");
  return buttons;
}

export function drawChartPanel(c, state) {
  const x = 350, y = 110, w = 580, h = 430;
  const buttons = [panelShell(c, x, y, w, h, "TIDE CHART")];
  rr(c, x + 36, y + 76, w - 72, 280, 8);
  c.fillStyle = "#efe3c2"; c.fill();
  // hour grid behind the tide line, labelled like a keeper would ink it
  c.strokeStyle = "rgba(46,111,115,.18)"; c.lineWidth = 1;
  for (let i = 0; i <= 6; i++) {
    const gx = x + 66 + i * 76;
    c.beginPath(); c.moveTo(gx, y + 92); c.lineTo(gx, y + 340); c.stroke();
    text(c, `${String(i * 4).padStart(2, "0")}:00`, gx, y + 104, 11, "rgba(107,98,72,.8)", "center", "700");
  }
  text(c, "high water", x + 120, y + 132, 12.5, "#2e6f73", "center", "700");
  text(c, "low water — the grate gurgles", x + 330, y + 278, 12.5, "#2e6f73", "center", "700");
  c.strokeStyle = "#2e6f73"; c.lineWidth = 4; c.beginPath();
  for (let i = 0; i <= 60; i++) {
    const px = x + 66 + i * 7.6;
    const py = y + 210 + Math.sin(i / 7) * 62;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.stroke();
  drawSymbol(c, "wave", x + 120, y + 316, 52, "#2e6f73");
  drawSymbol(c, "moon", x + w - 110, y + 130, 44, "#8a6d2f");
  if (state.flags.chartRevealed) {
    c.save(); c.shadowColor = "#57e6d9"; c.shadowBlur = 18;
    text(c, "4 · 1 · 9 · 2", x + w / 2, y + 318, 44, "#0a7873", "center", "800");
    c.restore();
  } else {
    text(c, "a pale stretch of line begs for blue glass…", x + w / 2, y + 318, 16, "#6b6248", "center", "400");
  }
  // the chain this clue feeds, named under the chart so the panel alone
  // tells the story: lens reveals digits, digits open the keypad safe
  text(c, state.flags.chartRevealed
    ? "lens → digits 4·1·9·2 → LOCK 2 keypad safe"
    : "hold the tide lens to this chart to read what the tide hid",
    x + w / 2, y + h - 40, 15, "#ffe9b0", "center", "800");
  text(c, `tide shells found: ${state.shells.length} of 5 · journal: press J · Esc closes`,
    x + w / 2, y + h - 18, 12.5, "#9db3ad", "center", "400");
  return buttons;
}

// The discovery journal: every find logged in order, shells included.
export function drawJournalPanel(c, state) {
  const x = 330, y = 92, w = 620, h = 472;
  const buttons = [panelShell(c, x, y, w, h, "KEEPER'S JOURNAL")];
  rr(c, x + 34, y + 66, w - 68, h - 118, 8);
  c.fillStyle = "#efe3c2"; c.fill();
  c.strokeStyle = "rgba(107,98,72,.35)"; c.lineWidth = 1;
  const lines = state.journal.slice(-11);
  lines.forEach((line, i) => {
    const ly = y + 96 + i * 31;
    text(c, `${i + 1}.`, x + 58, ly, 13.5, "#8a6d2f", "left", "800");
    // wrap long entries onto a second line by hand at ~62 chars
    if (line.length > 62) {
      const cut = line.lastIndexOf(" ", 62);
      text(c, line.slice(0, cut), x + 84, ly - 8, 13.5, "#3a3428", "left", "600");
      text(c, line.slice(cut + 1), x + 84, ly + 9, 13.5, "#3a3428", "left", "600");
    } else {
      text(c, line, x + 84, ly, 13.5, "#3a3428", "left", "600");
    }
    c.beginPath(); c.moveTo(x + 48, ly + 15); c.lineTo(x + w - 48, ly + 15); c.stroke();
  });
  text(c, `shells ${state.shells.length}/5 · moves ${state.moves} · hints ${state.hintsUsed} · J or ✕ to close`,
    x + w / 2, y + h - 26, 13.5, "#9db3ad", "center", "400");
  return buttons;
}

// Dawn through the opened door: a sunrise band across the win panel — sun
// climbing over the river hills, rays fanning, birds up, light on the water.
// The three dial symbols ride in the sky like the story that opened it.
export function drawSunriseBand(c, now) {
  const x = 324, y = 168, w = 632, h = 116;
  c.save();
  rr(c, x, y, w, h, 12); c.clip();
  const sky = c.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#2e5a7a"); sky.addColorStop(0.55, "#e8906a");
  sky.addColorStop(1, "#ffd76a");
  c.fillStyle = sky; c.fillRect(x, y, w, h);
  const sx = x + w / 2, sy = y + h - 26 + Math.sin(now / 1600) * 2;
  c.save(); c.translate(sx, sy);
  c.fillStyle = "rgba(255,233,176,.35)";
  for (let i = 0; i < 12; i++) {
    c.rotate(Math.PI / 6);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(190, -9); c.lineTo(190, 9); c.closePath(); c.fill();
  }
  c.restore();
  const sun = c.createRadialGradient(sx, sy, 4, sx, sy, 44);
  sun.addColorStop(0, "#fff6d8"); sun.addColorStop(1, "#ffb84d");
  c.fillStyle = sun; c.beginPath(); c.arc(sx, sy, 40, 0, Math.PI * 2); c.fill();
  // river hills, two depths, then the bright water in front
  c.fillStyle = "#3a5a5e";
  c.beginPath(); c.moveTo(x, y + h - 34);
  for (let i = 0; i <= 16; i++) c.lineTo(x + (i / 16) * w, y + h - 40 - Math.sin(i * 1.3) * 12);
  c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.fillStyle = "#1d3a3a";
  c.beginPath(); c.moveTo(x, y + h - 14);
  for (let i = 0; i <= 16; i++) c.lineTo(x + (i / 16) * w, y + h - 16 - Math.sin(i * 2.1 + 2) * 6);
  c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fill();
  c.fillStyle = "rgba(255,233,176,.8)";
  for (let i = 0; i < 7; i++) c.fillRect(sx - 34 + (i % 3) * 22, y + h - 12 + i * 1.6, 26 - i * 2, 2);
  // birds, up with the light
  c.strokeStyle = "rgba(20,36,44,.85)"; c.lineWidth = 2; c.lineCap = "round";
  for (const [bx, by, s] of [[x + 62, y + 30, 11], [x + 102, y + 50, 8], [x + w - 62, y + 28, 10], [x + w - 104, y + 50, 7]]) {
    const flap = Math.sin(now / 260 + bx) * 3;
    c.beginPath();
    c.moveTo(bx - s, by + flap); c.quadraticCurveTo(bx - s / 2, by - 4, bx, by);
    c.quadraticCurveTo(bx + s / 2, by - 4, bx + s, by + flap);
    c.stroke();
  }
  c.restore();
  rr(c, x, y, w, h, 12);
  c.strokeStyle = "rgba(255,215,106,.8)"; c.lineWidth = 2; c.stroke();
}

export function drawWinOverlay(c, state, now = 0) {
  const { grade, score, secs } = escapeGrade(state);
  const clock = `${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, "0")}s`;
  rr(c, 300, 150, 680, 384, 18);
  c.fillStyle = "rgba(10,26,24,.96)"; c.fill();
  c.strokeStyle = "#ffd76a"; c.lineWidth = 3; c.stroke();
  drawSunriseBand(c, now);
  drawSymbol(c, "wave", 452, 214, 40, "#0a4a52");
  drawSymbol(c, "moon", 640, 196, 38, "#7a4a12");
  drawSymbol(c, "star", 828, 214, 40, "#7a4a12");
  text(c, "YOU ESCAPED THE ARCHIVE", 640, 310, 30, "#ffe9b0", "center", "800");
  text(c, "wave · moon · star — the room read in the order it taught you", 640, 334, 14, "#9db3ad", "center", "400");
  // the whole chain, closed: three green chips recap how the room fell
  ["✓ 1 DRAWER", "✓ 2 KEYPAD", "✓ 3 DIALS"].forEach((label, i) => {
    const cx = 640 + (i - 1) * 172;
    rr(c, cx - 78, 348, 156, 28, 8);
    c.fillStyle = "rgba(46,125,90,.9)"; c.fill();
    c.strokeStyle = "#7fd8a9"; c.lineWidth = 1.6; c.stroke();
    text(c, label, cx, 363, 14, "#eafff2", "center", "800");
    if (i < 2) text(c, "➜", cx + 86, 363, 14, "#f0d492", "center", "800");
  });
  // the grade, big: S/A/B/C from time, moves, hints and shells
  c.fillStyle = grade === "S" ? "#ffd76a" : grade === "A" ? "#7fd8a9" : "#e8dcc0";
  c.beginPath(); c.arc(452, 418, 38, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#7a4a12"; c.lineWidth = 3; c.stroke();
  text(c, grade, 452, 422, 48, "#3a2a08", "center", "800");
  text(c, "ESCAPE GRADE", 452, 466, 12.5, "#9db3ad", "center", "800");
  text(c, `time ${clock} · moves ${state.moves} · hints ${state.hintsUsed}`, 712, 394, 18, "#e8dcc0", "center", "600");
  text(c, `score ${score} — fast, clean, shell-rich escapes grade S`, 712, 418, 14.5, "#9db3ad", "center", "400");
  for (let i = 0; i < 5; i++) {
    drawSymbol(c, "shell", 608 + i * 52, 444, 34, i < state.shells.length ? "#f4d9a0" : "rgba(157,179,173,.30)");
  }
  text(c, `tide shells ${state.shells.length} of 5`, 712, 466, 14, "#f0d492", "center", "700");
  rr(c, 520, 478, 240, 44, 10);
  c.fillStyle = "#2e6f4e"; c.fill(); c.strokeStyle = "#7fd8a9"; c.lineWidth = 2; c.stroke();
  text(c, "PLAY AGAIN (R)", 640, 501, 17, "#eafff2", "center", "800");
  return [{ id: "restart", x: 520, y: 478, w: 240, h: 44 }];
}
