// room.js — draws the whole archive in one frame: walls with trim, a rain-
// streaked window spilling moonlight, the tide chart, clock, labelled
// shelves, a brass astrolabe, the keeper's cat asleep on the tea crates, the
// three locks, rising flood water foaming over the floorboards, five hidden
// shell glints, and the inventory shelf along the bottom, all under a soft
// vignette. All vector shapes; no image files.

import { DIAL_SYMBOLS, HOTSPOTS, ITEMS, SHELLS } from "./data.js";
import { currentLockLabel, hintReady, lockChainState, objectiveFor, tideLevel } from "./puzzles.js";

const INK = "#e8dcc0", DIM = "#9db3ad", BRASS = "#d9a441";

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function box(c, x, y, w, h, fill, stroke) {
  c.fillStyle = fill; c.fillRect(x, y, w, h);
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2; c.strokeRect(x, y, w, h); }
}
function text(c, s, x, y, size, color = INK, align = "left", weight = "600") {
  c.fillStyle = color;
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = "middle";
  c.fillText(s, x, y);
}
// Brass name-plaques label every lock and clue. They sit ABOVE their prop,
// never at floor level: the rising water and message bar used to swallow
// the safe and door plaques whole, so a shrunk cover lost two of its locks.
function plaque(c, s, x, y, w) {
  rr(c, x, y, w, 26, 6); c.fillStyle = "rgba(8,20,24,.88)"; c.fill();
  c.strokeStyle = "rgba(255,215,106,.75)"; c.lineWidth = 1.4; c.stroke();
  text(c, s, x + w / 2, y + 14, 13.5, "#ffe9b0", "center", "800");
}

export function drawSymbol(c, name, x, y, s, color = BRASS) {
  c.strokeStyle = color; c.fillStyle = color; c.lineWidth = Math.max(2, s / 9);
  c.lineCap = "round";
  if (name === "wave") {
    for (const dy of [-s * 0.22, s * 0.22]) {
      c.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - s / 2 + (i / 24) * s;
        const py = y + dy + Math.sin((i / 24) * Math.PI * 2) * s * 0.14;
        i ? c.lineTo(px, py) : c.moveTo(px, py);
      }
      c.stroke();
    }
  } else if (name === "moon") {
    c.beginPath(); c.arc(x, y, s * 0.42, Math.PI * 0.35, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(x + s * 0.22, y, s * 0.34, Math.PI * 1.5, Math.PI * 0.5, true); c.stroke();
  } else if (name === "star") {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 ? s * 0.2 : s * 0.48;
      const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
      i ? c.lineTo(px, py) : c.moveTo(px, py);
    }
    c.closePath(); c.fill();
  } else if (name === "sun") {
    c.beginPath(); c.arc(x, y, s * 0.26, 0, Math.PI * 2); c.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * s * 0.36, y + Math.sin(a) * s * 0.36);
      c.lineTo(x + Math.cos(a) * s * 0.52, y + Math.sin(a) * s * 0.52);
      c.stroke();
    }
  } else if (name === "shell") {
    c.beginPath(); c.arc(x, y + s * 0.2, s * 0.42, Math.PI, 0); c.stroke();
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      c.beginPath(); c.moveTo(x, y + s * 0.2);
      c.lineTo(x + Math.sin(a) * s * 0.42, y + s * 0.2 - Math.cos(a) * s * 0.42); c.stroke();
    }
    c.beginPath(); // the shell's hinge line, so it reads as a shell, not a fan
    c.moveTo(x - s * 0.42, y + s * 0.2); c.lineTo(x + s * 0.42, y + s * 0.2); c.stroke();
    c.beginPath(); c.arc(x, y + s * 0.2, s * 0.1, 0, Math.PI); c.stroke();
  } else { // key
    c.beginPath(); c.arc(x - s * 0.24, y, s * 0.24, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.48, y);
    c.moveTo(x + s * 0.34, y); c.lineTo(x + s * 0.34, y + s * 0.24);
    c.moveTo(x + s * 0.48, y); c.lineTo(x + s * 0.48, y + s * 0.3); c.stroke();
  }
}

function drawWallsAndFloor(c, t) {
  const g = c.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, "#0d2229"); g.addColorStop(1, "#071418");
  c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  // back wall with wallpaper diamonds, crown trim and wainscot panels
  box(c, 150, 58, 980, 472, "#1d3a3a");
  c.save(); c.beginPath(); c.rect(150, 58, 980, 330); c.clip();
  c.strokeStyle = "rgba(232,220,192,.07)"; c.lineWidth = 1;
  for (let x = 120; x < 1180; x += 46) for (let y = 40; y < 400; y += 46) {
    c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x + 14, y); c.lineTo(x + 28, y + 14); c.lineTo(x + 14, y + 28); c.closePath(); c.stroke();
  }
  c.restore();
  box(c, 150, 58, 980, 10, "#2c4a42");            // crown trim
  box(c, 150, 70, 980, 4, "rgba(217,164,65,.35)");
  box(c, 150, 388, 980, 142, "#14302f");
  box(c, 150, 384, 980, 8, "#2c4a42");            // chair rail
  c.strokeStyle = "rgba(232,220,192,.10)"; c.lineWidth = 2;
  for (let i = 0; i < 6; i++) c.strokeRect(172 + i * 162, 406, 138, 104); // wainscot panels
  box(c, 150, 516, 980, 14, "#0e2422");           // skirting board
  // side walls in perspective
  c.fillStyle = "#122b2e";
  c.beginPath(); c.moveTo(0, 58); c.lineTo(150, 58); c.lineTo(150, 530); c.lineTo(0, 636); c.closePath(); c.fill();
  c.fillStyle = "#0f262a";
  c.beginPath(); c.moveTo(1280, 58); c.lineTo(1130, 58); c.lineTo(1130, 530); c.lineTo(1280, 636); c.closePath(); c.fill();
  // floorboards converging, with grain knots
  c.fillStyle = "#3a2a1c";
  c.beginPath(); c.moveTo(0, 636); c.lineTo(150, 530); c.lineTo(1130, 530); c.lineTo(1280, 636); c.closePath(); c.fill();
  c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 2;
  for (let i = 0; i <= 12; i++) {
    const bx = 150 + i * (980 / 12), fx = i * (1280 / 12);
    c.beginPath(); c.moveTo(bx, 530); c.lineTo(fx, 636); c.stroke();
  }
  for (const y of [556, 586, 614]) { c.beginPath(); c.moveTo(0, y + 14); c.lineTo(1280, y + 14); c.stroke(); }
  c.strokeStyle = "rgba(120,86,50,.5)"; c.lineWidth = 1.4;
  for (let i = 0; i < 14; i++) {
    const x = 120 + i * 82, y = 566 + (i % 3) * 26;
    c.beginPath(); c.ellipse(x, y, 9, 3, 0, 0, Math.PI * 2); c.stroke();
  }
  // lamplight pool, warm core fading out, plus drifting dust
  const lamp = c.createRadialGradient(782, 340, 24, 782, 340, 480);
  lamp.addColorStop(0, "rgba(255,196,96,.30)");
  lamp.addColorStop(0.45, "rgba(255,190,90,.13)");
  lamp.addColorStop(1, "rgba(255,190,90,0)");
  c.fillStyle = lamp; c.fillRect(280, 58, 1000, 578);
  c.fillStyle = "rgba(240,220,170,.35)";
  for (let i = 0; i < 26; i++) {
    const x = 220 + ((i * 173 + t * 0.008 * (1 + (i % 5))) % 880);
    const y = 110 + ((i * 97 + Math.sin(t / 900 + i) * 14) % 420);
    c.fillRect(x, y, 2, 2);
  }
}

// Moonlight falls through the rain window in two pale shafts and pools on
// the floorboards; the shafts breathe very slowly as clouds cross the moon.
export function drawMoonlight(c, t) {
  const breathe = 0.75 + Math.sin(t / 2600) * 0.25;
  c.save();
  c.globalCompositeOperation = "screen";
  for (const [x0, x1, lean] of [[252, 318, 150], [338, 404, 196]]) {
    const g = c.createLinearGradient(x0, 120, x0 + lean, 620);
    g.addColorStop(0, `rgba(174,216,235,${0.16 * breathe})`);
    g.addColorStop(1, "rgba(174,216,235,0)");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x0, 122); c.lineTo(x1, 122);
    c.lineTo(x1 + lean, 624); c.lineTo(x0 + lean - 34, 624);
    c.closePath(); c.fill();
  }
  const pool = c.createRadialGradient(520, 606, 10, 520, 606, 210);
  pool.addColorStop(0, `rgba(190,224,240,${0.13 * breathe})`);
  pool.addColorStop(1, "rgba(190,224,240,0)");
  c.fillStyle = pool;
  c.beginPath(); c.ellipse(520, 606, 220, 34, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

// A soft vignette darkens the corners so the lit room holds the eye.
export function drawVignette(c) {
  const g = c.createRadialGradient(640, 340, 360, 640, 340, 860);
  g.addColorStop(0, "rgba(2,8,10,0)");
  g.addColorStop(1, "rgba(2,8,10,.52)");
  c.fillStyle = g;
  c.fillRect(0, 58, 1280, 578);
}

// Rising flood water: a translucent sheet over the floor whose wavy surface
// climbs as the tide meter fills, with shimmering reflections streaked in it.
export function drawRisingWater(c, state, t) {
  const level = tideLevel(state, t);
  const surfaceY = 634 - level * 112;            // climbs past the message bar
  const g = c.createLinearGradient(0, surfaceY, 0, 640);
  g.addColorStop(0, "rgba(64,150,168,.42)");
  g.addColorStop(1, "rgba(24,80,102,.62)");
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(0, 640);
  for (let x = 0; x <= 1280; x += 32) {
    c.lineTo(x, surfaceY + Math.sin(x / 46 + t / 420) * 3.2);
  }
  c.lineTo(1280, 640); c.closePath(); c.fill();
  c.strokeStyle = "rgba(174,242,232,.65)"; c.lineWidth = 2;
  c.beginPath();
  for (let x = 0; x <= 1280; x += 32) {
    const y = surfaceY + Math.sin(x / 46 + t / 420) * 3.2;
    x ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.stroke();
  // reflections: lamp gold, moon silver, chart teal, shimmering sideways
  const streaks = [[782, "rgba(255,196,96,"], [330, "rgba(233,226,200,"], [606, "rgba(87,230,217,"], [1134, "rgba(240,212,146,"]];
  for (const [cx, col] of streaks) {
    for (let i = 0; i < 5; i++) {
      const y = surfaceY + 8 + i * 11;
      if (y > 634) break;
      const w = 26 + i * 14 + Math.sin(t / 300 + i * 2 + cx) * 8;
      c.fillStyle = col + (0.30 - i * 0.045) + ")";
      c.fillRect(cx - w / 2, y, w, 3);
    }
  }
  // foam: bubbles ride the surface line, drifting with the current and
  // popping in and out of sight, denser where the water meets the props
  for (let i = 0; i < 42; i++) {
    const x = (i * 97 + t * 0.02 * (1 + (i % 4) * 0.3)) % 1280;
    const y = surfaceY + Math.sin(x / 46 + t / 420) * 3.2 + 3 + (i % 3) * 4;
    const pop = 0.5 + Math.sin(t / 480 + i * 1.7) * 0.5;
    c.strokeStyle = `rgba(220,248,242,${0.25 + pop * 0.45})`;
    c.lineWidth = 1.3;
    c.beginPath(); c.arc(x, y, 2 + (i % 3) * 1.4, 0, Math.PI * 2); c.stroke();
  }
}

function drawWindow(c, t) {
  box(c, 228, 104, 196, 232, "#0b1e2e", "#5a4326");
  const sky = c.createLinearGradient(0, 104, 0, 336);
  sky.addColorStop(0, "#12314a"); sky.addColorStop(1, "#1d4a5a");
  c.fillStyle = sky; c.fillRect(238, 114, 176, 212);
  c.fillStyle = "#e9e2c8"; c.beginPath(); c.arc(372, 152, 24, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#12314a"; c.beginPath(); c.arc(386, 144, 21, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#0a2432";
  c.beginPath(); c.moveTo(238, 300);
  for (let x = 238; x <= 414; x += 22) c.lineTo(x, 292 + Math.sin(x / 18 + t / 500) * 7);
  c.lineTo(414, 326); c.lineTo(238, 326); c.closePath(); c.fill();
  // falling rain outside the glass
  c.strokeStyle = "rgba(190,220,235,.55)"; c.lineWidth = 1.4;
  for (let i = 0; i < 34; i++) {
    const x = 244 + ((i * 53) % 164);
    const y = 118 + ((i * 71 + t * 0.22) % 200);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 4, y + 13); c.stroke();
  }
  // rain streaks crawling down the inside of the pane, droplets beading
  c.strokeStyle = "rgba(205,235,245,.40)"; c.lineWidth = 2; c.lineCap = "round";
  for (let i = 0; i < 9; i++) {
    const x = 252 + i * 19 + (i % 3) * 4;
    const head = 128 + ((i * 89 + t * 0.045 * (1 + (i % 3) * 0.4)) % 180);
    c.beginPath(); c.moveTo(x, head - 34); c.lineTo(x + 2, head); c.stroke();
    c.fillStyle = "rgba(220,242,250,.75)";
    c.beginPath(); c.arc(x + 2, head + 3, 2.6, 0, Math.PI * 2); c.fill();
  }
  box(c, 320, 104, 10, 232, "#5a4326"); box(c, 228, 212, 196, 10, "#5a4326");
  box(c, 218, 330, 216, 14, "#6b4f2c");
}

function drawChart(c, state, t) {
  box(c, 500, 96, 212, 218, "#e6d9b8", "#7a5c30");
  box(c, 510, 106, 192, 198, "#efe3c2");
  text(c, "TIDE CHART", 606, 128, 21, "#274b4a", "center", "800");
  text(c, "the river, hour by hour", 606, 150, 12, "#6b6248", "center", "400");
  c.strokeStyle = "#2e6f73"; c.lineWidth = 3; c.beginPath();
  for (let i = 0; i <= 40; i++) {
    const x = 524 + i * 4.1;
    const y = 216 + Math.sin(i / 5.2) * 34;
    i ? c.lineTo(x, y) : c.moveTo(x, y);
  }
  c.stroke();
  drawSymbol(c, "wave", 540, 282, 26, "#2e6f73");
  drawSymbol(c, "moon", 656, 180, 30, "#8a6d2f");
  if (state.flags.chartRevealed) {
    const glow = 0.75 + Math.sin(t / 300) * 0.25;
    c.save(); c.shadowColor = "#57e6d9"; c.shadowBlur = 16;
    text(c, "4 · 1 · 9 · 2", 624, 282, 30, `rgba(10,120,115,${glow})`, "center", "800");
    c.restore();
    plaque(c, "CLUE IN PLAIN SIGHT", 516, 322, 180);
  } else {
    text(c, "· · · ·", 606, 282, 24, "rgba(107,98,72,.5)", "center", "800");
  }
}

function drawClockAndShelves(c, state, t) {
  // clock
  c.fillStyle = "#4a3420"; c.beginPath(); c.arc(784, 150, 50, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#efe3c2"; c.beginPath(); c.arc(784, 150, 42, 0, Math.PI * 2); c.fill();
  drawSymbol(c, "star", 784, 122, 20, state.flags.clockWound ? "#c9862b" : "#b8a67e");
  const wob = state.flags.clockWound ? Math.sin(t / 500) * 0.5 : 0;
  c.strokeStyle = "#274b4a"; c.lineWidth = 4; c.lineCap = "round";
  const ha = state.flags.clockWound ? -Math.PI / 2 : 2.4;
  c.beginPath(); c.moveTo(784, 150); c.lineTo(784 + Math.cos(ha) * 26, 150 + Math.sin(ha) * 26); c.stroke();
  c.lineWidth = 3;
  const ma = state.flags.clockWound ? -Math.PI / 2 + wob * 0.1 : 0.7;
  c.beginPath(); c.moveTo(784, 150); c.lineTo(784 + Math.cos(ma) * 36, 150 + Math.sin(ma) * 36); c.stroke();
  box(c, 772, 196, 24, 24, "#2c2c2c", BRASS); // square winding socket
  plaque(c, state.flags.clockWound ? "CLOCK WOUND ★" : "STOPPED CLOCK", 716, 226, 136);
  // shelves of labelled ledgers; three spines carry the door's symbols
  box(c, 856, 104, 168, 268, "#3d2b18", "#241708");
  const spineCols = ["#7a3b2e", "#2e5a6b", "#6b5a2e", "#44583a", "#5a3a5e", "#7a5c30", "#31456b", "#6e2f3a"];
  const spineWords = ["TIDES", "TEA", "1891", "RIVER", "MOON", "SALT", "1892", "STARS"];
  for (let shelf = 0; shelf < 3; shelf++) {
    const y = 122 + shelf * 84;
    box(c, 864, y + 62, 152, 8, "#5a4326");
    for (let i = 0; i < 8; i++) {
      const bw = 14 + ((i * 7 + shelf * 3) % 6);
      const bh = 46 + ((i + shelf) % 3) * 6;
      const bx = 868 + i * 18, by = y + 62 - bh;
      box(c, bx, by, bw, bh, spineCols[(i + shelf * 3) % 8]);
      box(c, bx + 2, by + 6, bw - 4, 2, "rgba(232,220,192,.55)");   // gilt band
      box(c, bx + 2, by + bh - 9, bw - 4, 2, "rgba(232,220,192,.4)");
      c.save();                                                        // spine label
      c.translate(bx + bw / 2, by + bh / 2 + 4); c.rotate(-Math.PI / 2);
      text(c, spineWords[(i + shelf * 3) % 8], 0, 0, 8.5, "rgba(240,232,208,.85)", "center", "700");
      c.restore();
    }
  }
  drawSymbol(c, "wave", 892, 150, 20, "#e8dcc0");
  drawSymbol(c, "moon", 946, 234, 20, "#e8dcc0");
  drawSymbol(c, "star", 892, 318, 20, "#e8dcc0");
}

function drawSafe(c, state) {
  box(c, 196, 392, 176, 162, "#26343a", "#0d161a");
  box(c, 208, 404, 152, 138, state.flags.safeOpen ? "#101c20" : "#2f424a", "#57666c");
  if (state.flags.safeOpen) {
    // open safe keeps its story: the code that opened it, and the pale
    // outlines where the crank and moon medal sat before you took them
    text(c, "OPEN ✓", 284, 434, 25, "#7fd8c9", "center", "800");
    text(c, "code 4 · 1 · 9 · 2", 284, 462, 15, "#aef2e8", "center", "800");
    c.strokeStyle = "rgba(157,179,173,.45)"; c.lineWidth = 1.6; c.setLineDash([5, 4]);
    c.strokeRect(232, 482, 44, 40); c.strokeRect(292, 482, 44, 40); c.setLineDash([]);
    text(c, "crank", 254, 503, 11, DIM, "center", "700");
    text(c, "medal", 314, 503, 11, DIM, "center", "700");
    text(c, "both taken → inventory", 284, 534, 11.5, DIM, "center", "400");
  } else {
    // keypad grid on the safe door
    for (let r = 0; r < 4; r++) for (let col = 0; col < 3; col++) {
      const x = 238 + col * 34, y = 420 + r * 26;
      rr(c, x, y, 26, 20, 4); c.fillStyle = "#16242a"; c.fill();
      c.strokeStyle = "rgba(217,164,65,.6)"; c.stroke();
      text(c, String(r * 3 + col + 1 > 9 ? (col === 1 ? "0" : "·") : r * 3 + col + 1), x + 13, y + 11, 12, INK, "center", "700");
    }
    c.fillStyle = "#57e6d9"; c.beginPath(); c.arc(226, 420, 5, 0, Math.PI * 2); c.fill();
  }
  plaque(c, state.flags.safeOpen ? "LOCK 2 · SAFE OPEN ✓" : "LOCK 2 · KEYPAD SAFE", 188, 358, 192);
}

function drawDesk(c, state, t) {
  box(c, 452, 452, 330, 18, "#6b4f2c");
  box(c, 466, 470, 302, 86, "#4a3420");
  box(c, 480, 556, 22, 40, "#33240f"); box(c, 732, 556, 22, 40, "#33240f");
  // drawer, sliding out once unlocked
  const out = state.flags.drawerOpen ? 34 : 0;
  box(c, 520, 482 + out * 0.4, 200, 58, state.flags.drawerOpen ? "#7a5c30" : "#5a4326", "#2c1e0c");
  if (state.flags.drawerOpen) {
    box(c, 532, 474 + out * 0.4, 176, 20, "#efe3c2");
    text(c, "lens + note taken", 620, 485 + out * 0.4, 13, "#6b6248", "center", "700");
  }
  c.fillStyle = BRASS; c.beginPath(); c.arc(620, 512 + out * 0.4, 9, 0, Math.PI * 2); c.fill();
  box(c, 616, 512 + out * 0.4, 8, 14, "#8a6d2f");
  plaque(c, state.flags.drawerOpen ? "LOCK 1 · DRAWER OPEN" : "LOCK 1 · LOCKED DRAWER", 566, 416, 224);
  // papers, inkwell, lamp with a halo
  box(c, 486, 430, 74, 24, "#e6d9b8"); box(c, 492, 424, 74, 24, "#efe3c2");
  text(c, "tides…", 529, 437, 12, "#6b6248", "center", "400");
  const flick = Math.sin(t / 90) * 2 + Math.sin(t / 37) * 1.2;
  const halo = c.createRadialGradient(777, 372, 6, 777, 372, 86);
  halo.addColorStop(0, "rgba(255,205,110,.5)"); halo.addColorStop(1, "rgba(255,205,110,0)");
  c.fillStyle = halo; c.fillRect(685, 280, 184, 184);
  box(c, 772, 392, 10, 60, "#2c2c2c");
  c.fillStyle = "#ffb84d";
  c.beginPath(); c.ellipse(777, 372 + flick * 0.3, 13, 22 + flick, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#fff0c0";
  c.beginPath(); c.ellipse(777, 378, 6, 12, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(217,164,65,.8)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(752, 396); c.lineTo(762, 348); c.lineTo(792, 348); c.lineTo(802, 396); c.stroke();
}

function drawDoor(c, state, t) {
  const open = state.flags.escaped;
  box(c, 1046, 96, 176, 452, "#241708");
  if (open) {
    const g = c.createLinearGradient(1056, 106, 1212, 548);
    g.addColorStop(0, "#ffe9b0"); g.addColorStop(1, "#ffb84d");
    c.fillStyle = g; c.fillRect(1056, 106, 156, 442);
    text(c, "MORNING", 1134, 250, 26, "#7a4a12", "center", "800");
    c.fillStyle = "#5a4326";
    c.beginPath(); c.moveTo(1056, 106); c.lineTo(1006, 140); c.lineTo(1006, 548); c.lineTo(1056, 548); c.closePath(); c.fill();
  } else {
    box(c, 1056, 106, 156, 442, "#4a3420", "#241708");
    for (const x of [1082, 1118, 1154, 1190]) box(c, x, 106, 4, 442, "rgba(0,0,0,.35)");
    box(c, 1056, 196, 156, 16, "#33240f"); box(c, 1056, 428, 156, 16, "#33240f");
    // Three symbol dials on the door itself, numbered in teaching order.
    // The header names where each symbol is learned — chart, medal, clock —
    // never the symbols themselves: the door must not spoil its own answer.
    rr(c, 1040, 238, 188, 27, 7); c.fillStyle = "rgba(8,20,24,.85)"; c.fill();
    c.strokeStyle = "rgba(255,215,106,.6)"; c.lineWidth = 1.3; c.stroke();
    text(c, "CHART → MEDAL → CLOCK", 1134, 252, 14, "#ffe9b0", "center", "800");
    state.dials.forEach((d, i) => {
      const x = 1090 + i * 44, y = 306;
      c.fillStyle = "#101c22"; c.beginPath(); c.arc(x, y, 23, 0, Math.PI * 2); c.fill();
      c.strokeStyle = "#ffd76a"; c.lineWidth = 3; c.stroke();
      drawSymbol(c, DIAL_SYMBOLS[d], x, y, 32);
      c.fillStyle = "#26343a"; c.beginPath(); c.arc(x, y - 36, 11, 0, Math.PI * 2); c.fill();
      c.strokeStyle = BRASS; c.lineWidth = 1.6; c.stroke();
      text(c, String(i + 1), x, y - 35, 12, "#f0d492", "center", "800");
    });
    // lever, labelled so its job reads at a glance
    c.strokeStyle = BRASS; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(1134, 400); c.lineTo(1166, 360); c.stroke();
    c.fillStyle = "#c8452c"; c.beginPath(); c.arc(1168, 358, 12, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#ffe9b0"; c.lineWidth = 1.6; c.stroke();
    text(c, "LEVER", 1108, 392, 12.5, "rgba(255,233,176,.9)", "center", "800");
  }
  plaque(c, open ? "ESCAPED!" : "LOCK 3 · DIAL DOOR", 1046, 64, 176);
}

// The keeper's brass astrolabe hangs between window and chart, its inner
// ring turning almost imperceptibly, star pointer aimed at the moon. Pure
// lore: clicking it reads the keeper's margin note (see puzzles.js).
export function drawAstrolabe(c, t) {
  const cx = 462, cy = 262;
  c.strokeStyle = "rgba(217,164,65,.85)"; c.lineWidth = 2.5;
  c.beginPath(); c.moveTo(cx, 196); c.lineTo(cx, cy - 34); c.stroke();
  c.beginPath(); c.arc(cx, 202, 7, 0, Math.PI * 2); c.stroke();
  const halo = c.createRadialGradient(cx, cy, 4, cx, cy, 52);
  halo.addColorStop(0, "rgba(255,205,110,.20)"); halo.addColorStop(1, "rgba(255,205,110,0)");
  c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, 52, 0, Math.PI * 2); c.fill();
  c.strokeStyle = BRASS; c.lineWidth = 4;
  c.beginPath(); c.arc(cx, cy, 32, 0, Math.PI * 2); c.stroke();
  c.save(); c.translate(cx, cy); c.rotate(Math.sin(t / 5200) * 0.35);
  c.lineWidth = 2.4; c.strokeStyle = "#b8c4c9";
  c.beginPath(); c.ellipse(0, 0, 24, 10, 0.6, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.moveTo(-28, 0); c.lineTo(28, 0); c.stroke();
  c.restore();
  drawSymbol(c, "star", cx + 14, cy - 16, 15, "#ffd76a");
  drawSymbol(c, "moon", cx - 15, cy + 15, 14, "#e8dcc0");
  c.fillStyle = BRASS; c.beginPath(); c.arc(cx, cy, 4, 0, Math.PI * 2); c.fill();
  plaque(c, "ASTROLABE", 417, 308, 90);
}

// Miso, the keeper's cat, sits out the flood on the tea crates: a dark
// silhouette with lamplight on one edge, tail swaying, eyes blinking slow.
// She is decoration and company, never a lock — the room is kinder for her.
export function drawKeeperCat(c, t) {
  const x = 1004, base = 416;
  const sway = Math.sin(t / 640) * 9;
  c.fillStyle = "#10181c";
  c.strokeStyle = "#10181c"; c.lineCap = "round";
  // tail, curling round her paws and flicking at the tip
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(x + 16, base - 6);
  c.quadraticCurveTo(x + 44, base - 2, x + 40 + sway, base - 26);
  c.stroke();
  // haunches and chest
  c.beginPath(); c.ellipse(x, base - 26, 24, 28, 0, 0, Math.PI * 2); c.fill();
  c.beginPath(); c.ellipse(x - 4, base - 52, 16, 24, 0, 0, Math.PI * 2); c.fill();
  // front legs, straight as table legs
  box(c, x - 14, base - 34, 7, 34, "#10181c");
  box(c, x - 2, base - 34, 7, 34, "#10181c");
  // head with two tall ears
  c.beginPath(); c.arc(x - 4, base - 84, 16, 0, Math.PI * 2); c.fill();
  for (const dx of [-14, 4]) {
    c.beginPath();
    c.moveTo(x + dx, base - 94); c.lineTo(x + dx + 4, base - 114); c.lineTo(x + dx + 11, base - 95);
    c.closePath(); c.fill();
  }
  // lamplight rim on her left side, the side the desk lamp sees
  c.strokeStyle = "rgba(255,196,96,.75)"; c.lineWidth = 2.2;
  c.beginPath(); c.arc(x - 4, base - 84, 16, Math.PI * 0.65, Math.PI * 1.35); c.stroke();
  c.beginPath(); c.ellipse(x, base - 26, 24, 28, 0, Math.PI * 0.7, Math.PI * 1.25); c.stroke();
  // slow blink: eyes are slits most of the time, round when she watches you
  const open = (t % 5200) > 700 ? 0.35 : 1;
  c.fillStyle = "#ffd76a";
  for (const dx of [-11, 2]) {
    c.beginPath(); c.ellipse(x + dx, base - 86, 2.6, 3.4 * open, 0, 0, Math.PI * 2); c.fill();
  }
  // whiskers catching the light
  c.strokeStyle = "rgba(232,220,192,.55)"; c.lineWidth = 1.1;
  for (const dy of [-3, 1]) {
    c.beginPath(); c.moveTo(x - 16, base - 80 + dy); c.lineTo(x - 30, base - 82 + dy * 2); c.stroke();
    c.beginPath(); c.moveTo(x + 8, base - 80 + dy); c.lineTo(x + 21, base - 82 + dy * 2); c.stroke();
  }
}

function drawFloorProps(c, state, t) {
  // rug, corner lifted once the magnet is found
  c.fillStyle = "#5e2f35";
  c.beginPath(); c.moveTo(540, 548); c.lineTo(856, 548); c.lineTo(896, 628); c.lineTo(500, 628); c.closePath(); c.fill();
  c.strokeStyle = "#d9a441"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(556, 560); c.lineTo(842, 560); c.lineTo(872, 616); c.lineTo(528, 616); c.closePath(); c.stroke();
  drawSymbol(c, "wave", 698, 588, 64, "rgba(232,220,192,.5)");
  if (state.flags.rugLifted) {
    c.fillStyle = "#7a4048";
    c.beginPath(); c.moveTo(500, 628); c.lineTo(586, 628); c.lineTo(540, 566); c.closePath(); c.fill();
  }
  // floor grate with a brass glint
  box(c, 372, 548, 104, 72, "#141e22", "#3d4a4f");
  for (let i = 0; i < 5; i++) box(c, 384 + i * 18, 556, 8, 56, "#2c3a40");
  if (!state.inventory.includes("key")) {
    const glint = 0.5 + Math.sin(t / 280) * 0.5;
    c.fillStyle = `rgba(255,210,90,${0.35 + glint * 0.6})`;
    c.beginPath(); c.arc(424, 592, 6, 0, Math.PI * 2); c.fill();
    plaque(c, "SOMETHING GLINTS", 356, 518, 136);
  }
  // tea crates
  box(c, 884, 452, 140, 108, "#5a4326", "#33240f");
  box(c, 900, 416, 108, 44, "#6b4f2c", "#33240f");
  text(c, "TEA", 954, 494, 22, "rgba(232,220,192,.65)", "center", "800");
  text(c, "EST. 1891", 954, 522, 12, "rgba(232,220,192,.5)", "center", "700");
  // puddle with a moon reflection
  c.fillStyle = "rgba(90,160,180,.20)";
  c.beginPath(); c.ellipse(300, 606, 86, 16, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "rgba(233,226,200,.5)";
  c.beginPath(); c.ellipse(330, 604, 16, 4, 0, 0, Math.PI * 2); c.fill();
}

// Uncollected shells glint softly in their props; collected ones are gone.
export function drawShellGlints(c, state, t) {
  for (const shell of SHELLS) {
    if (state.shells.includes(shell.id)) continue;
    const pulse = 0.55 + Math.sin(t / 340 + shell.x) * 0.45;
    const halo = c.createRadialGradient(shell.x, shell.y, 1, shell.x, shell.y, 20);
    halo.addColorStop(0, `rgba(255,224,150,${0.5 * pulse})`);
    halo.addColorStop(1, "rgba(255,224,150,0)");
    c.fillStyle = halo;
    c.beginPath(); c.arc(shell.x, shell.y, 20, 0, Math.PI * 2); c.fill();
    drawSymbol(c, "shell", shell.x, shell.y, 22, "#f4d9a0");
    c.strokeStyle = `rgba(255,240,200,${pulse})`; c.lineWidth = 1.6;
    for (const [dx, dy] of [[-14, -10], [14, -12], [12, 10]]) {
      c.beginPath();
      c.moveTo(shell.x + dx - 4, shell.y + dy); c.lineTo(shell.x + dx + 4, shell.y + dy);
      c.moveTo(shell.x + dx, shell.y + dy - 4); c.lineTo(shell.x + dx, shell.y + dy + 4);
      c.stroke();
    }
  }
}

export function drawItemIcon(c, item, x, y, s) {
  if (item === "magnet") {
    c.strokeStyle = "#c8452c"; c.lineWidth = s * 0.24; c.lineCap = "butt";
    c.beginPath(); c.arc(x, y - s * 0.05, s * 0.34, Math.PI, 0); c.stroke();
    c.strokeStyle = "#e8dcc0";
    c.beginPath(); c.moveTo(x - s * 0.34, y - s * 0.05); c.lineTo(x - s * 0.34, y + s * 0.34);
    c.moveTo(x + s * 0.34, y - s * 0.05); c.lineTo(x + s * 0.34, y + s * 0.34); c.stroke();
  } else if (item === "key") {
    drawSymbol(c, "key", x, y, s * 1.15, BRASS);
  } else if (item === "lens") {
    c.strokeStyle = BRASS; c.lineWidth = 4;
    c.beginPath(); c.arc(x - s * 0.12, y - s * 0.12, s * 0.34, 0, Math.PI * 2); c.stroke();
    c.fillStyle = "rgba(87,230,217,.30)";
    c.beginPath(); c.arc(x - s * 0.12, y - s * 0.12, s * 0.32, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.moveTo(x + s * 0.14, y + s * 0.14); c.lineTo(x + s * 0.42, y + s * 0.42); c.stroke();
  } else if (item === "note") {
    box(c, x - s * 0.3, y - s * 0.4, s * 0.6, s * 0.8, "#efe3c2", "#b8a67e");
    c.strokeStyle = "#6b6248"; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x - s * 0.2, y - s * 0.18 + i * s * 0.2); c.lineTo(x + s * 0.2, y - s * 0.18 + i * s * 0.2); c.stroke(); }
  } else if (item === "crank") {
    c.strokeStyle = "#b8c4c9"; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - s * 0.36, y + s * 0.3); c.lineTo(x - s * 0.36, y - s * 0.2);
    c.lineTo(x + s * 0.2, y - s * 0.2); c.lineTo(x + s * 0.2, y + s * 0.18); c.stroke();
    box(c, x + s * 0.08, y + s * 0.14, s * 0.24, s * 0.24, "#8a6d2f");
  } else if (item === "medallion") {
    c.fillStyle = "#c9862b"; c.beginPath(); c.arc(x, y, s * 0.42, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#7a4a12"; c.lineWidth = 2; c.stroke();
    drawSymbol(c, "moon", x, y - s * 0.08, s * 0.5, "#5a3408");
    drawSymbol(c, "wave", x, y + s * 0.26, s * 0.44, "#5a3408");
  }
}

// Top bar: title, the lock chain with the CURRENT lock lit gold (open ones
// green, later ones dim), shell count, tide threat as meter + percent, clock.
export function drawLockChainHud(c, state, now) {
  box(c, 0, 0, 1280, 58, "rgba(6,16,20,.94)");
  // Title block: subtitle sits UNDER the title, never beside it.
  text(c, "THE TIDEGLASS ARCHIVE", 20, 20, 22, "#f0d492", "left", "800");
  text(c, "one room · three chained locks · five hidden shells", 21, 43, 12.5, DIM, "left", "400");
  // The lock chain, arrows explicit: 1 drawer -> 2 keypad -> 3 dials.
  lockChainState(state).forEach((lock, i) => {
    const x = 392 + i * 132;
    rr(c, x, 11, 112, 36, 8);
    c.fillStyle = lock.done ? "rgba(46,125,90,.9)"
      : lock.current ? "rgba(122,92,48,.98)" : "rgba(38,52,58,.9)"; c.fill();
    c.strokeStyle = lock.done ? "#7fd8a9" : lock.current ? "#ffd76a" : "rgba(217,164,65,.45)";
    c.lineWidth = lock.current ? 2.6 : 1.5; c.stroke();
    text(c, (lock.done ? "✓ " : lock.current ? "▶ " : "▣ ") + lock.pill,
      x + 56, 30, 14.5, lock.current ? "#fff3d0" : INK, "center", "800");
    if (i < 2) text(c, "➜", x + 122, 30, 15, "#f0d492", "center", "800");
  });
  // Shell counter, tide-rises meter, clock.
  drawSymbol(c, "shell", 800, 28, 24, "#f4d9a0");
  text(c, `${state.shells.length}/5 shells`, 818, 30, 14.5, INK, "left", "800");
  text(c, `TIDE RISES ↑ ${Math.round(tideLevel(state, now) * 100)}%`, 928, 18, 11.5, "#aef2e8", "left", "800");
  rr(c, 928, 28, 150, 13, 6);
  c.fillStyle = "rgba(28,44,50,.95)"; c.fill();
  c.strokeStyle = "rgba(87,230,217,.55)"; c.lineWidth = 1.2; c.stroke();
  const level = tideLevel(state, now);
  if (level > 0.02) {
    rr(c, 930, 30, Math.max(8, 146 * level), 9, 4);
    const g = c.createLinearGradient(930, 0, 1078, 0);
    g.addColorStop(0, "#2e8f9e"); g.addColorStop(1, "#57e6d9");
    c.fillStyle = g; c.fill();
  }
  const secs = Math.floor(((state.finishedAt ?? now) - state.startedAt) / 1000);
  const clock = `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
  text(c, clock, 1258, 30, 20, INK, "right", "800");
}

function drawInventory(c, state, now) {
  box(c, 0, 636, 1280, 84, "rgba(6,16,20,.94)");
  box(c, 0, 636, 1280, 2, "rgba(217,164,65,.5)");
  text(c, "INVENTORY", 22, 654, 13, BRASS, "left", "800");
  text(c, state.selected ? `in hand: ${ITEMS[state.selected].name}` : "click an item to hold it · keys 1–6",
    22, 674, 12.5, DIM, "left", "400");
  // shell row in the inventory area: five shell slots, filled as found
  for (let i = 0; i < 5; i++) {
    const found = i < state.shells.length;
    drawSymbol(c, "shell", 34 + i * 30, 692, 22, found ? "#f4d9a0" : "rgba(157,179,173,.30)");
  }
  text(c, "tide shells", 196, 693, 11.5, DIM, "left", "400");
  const slots = 6;
  for (let i = 0; i < slots; i++) {
    const x = 330 + i * 92, y = 646;
    const item = state.inventory[i];
    rr(c, x, y, 80, 64, 10);
    c.fillStyle = item && state.selected === item ? "rgba(122,92,48,.95)" : "rgba(28,44,50,.95)";
    c.fill();
    c.strokeStyle = item && state.selected === item ? "#ffd76a" : "rgba(157,179,173,.4)";
    c.lineWidth = item && state.selected === item ? 3 : 1.5; c.stroke();
    if (item) {
      drawItemIcon(c, item, x + 40, y + 25, 38);
      text(c, ITEMS[item].name, x + 40, y + 54, 12.5, INK, "center", "800");
      // number badge: keys 1-6 hold this item, said on the slot itself
      c.fillStyle = state.selected === item ? "#ffd76a" : "rgba(38,52,58,.95)";
      c.beginPath(); c.arc(x + 13, y + 13, 10, 0, Math.PI * 2); c.fill();
      text(c, String(i + 1), x + 13, y + 14, 11, state.selected === item ? "#3a2a08" : "#f0d492", "center", "800");
      if (state.selected === item) text(c, "IN HAND", x + 58, y + 13, 9.5, "#ffd76a", "center", "800");
    } else {
      text(c, "·", x + 40, y + 32, 20, "rgba(157,179,173,.35)", "center", "400");
    }
  }
  // hint button: only wakes once the room has stalled
  const ready = hintReady(state, now);
  rr(c, 890, 646, 112, 64, 10);
  c.fillStyle = ready ? "rgba(46,111,115,.95)" : "rgba(28,44,50,.8)"; c.fill();
  c.strokeStyle = ready ? "#57e6d9" : "rgba(157,179,173,.35)"; c.lineWidth = 2; c.stroke();
  text(c, ready ? "HINT (H)" : "HINT …", 946, 670, 15, ready ? "#eafffb" : DIM, "center", "800");
  text(c, ready ? "the room offers one" : "after a stall", 946, 694, 10.5, ready ? "#bfe8e2" : DIM, "center", "400");
  // journal button (J)
  rr(c, 1012, 646, 112, 64, 10);
  c.fillStyle = state.panel === "journal" ? "rgba(122,92,48,.95)" : "rgba(28,44,50,.95)"; c.fill();
  c.strokeStyle = state.panel === "journal" ? "#ffd76a" : "rgba(157,179,173,.4)"; c.stroke();
  text(c, "JOURNAL (J)", 1068, 670, 14, INK, "center", "800");
  text(c, `${state.journal.length} discoveries`, 1068, 694, 10.5, DIM, "center", "400");
  rr(c, 1134, 646, 124, 64, 10);
  c.fillStyle = "rgba(28,44,50,.95)"; c.fill();
  c.strokeStyle = "rgba(157,179,173,.4)"; c.stroke();
  text(c, `moves ${state.moves} · hints ${state.hintsUsed}`, 1196, 670, 13, INK, "center", "700");
  text(c, "R restart · Esc close", 1196, 694, 10.5, DIM, "center", "400");
}

// Objective bar: a brass pill names the current lock, the objective line
// says the next job, and the message reports what just happened. Text
// shrinks to fit rather than spilling past the bar on long discoveries.
export function drawObjectiveBar(c, state) {
  rr(c, 150, 582, 980, 48, 10);
  c.fillStyle = "rgba(6,16,20,.92)"; c.fill();
  c.strokeStyle = "rgba(255,215,106,.55)"; c.lineWidth = 1.6; c.stroke();
  rr(c, 162, 592, 156, 29, 14);
  c.fillStyle = state.flags.escaped ? "rgba(46,125,90,.92)" : "rgba(122,92,48,.95)"; c.fill();
  c.strokeStyle = "#ffd76a"; c.lineWidth = 1.4; c.stroke();
  text(c, currentLockLabel(state), 240, 607, 13, "#fff3d0", "center", "800");
  const fit = (s, y, size, color, weight) => {
    let px = size;
    c.font = `${weight} ${px}px Georgia, 'Times New Roman', serif`;
    while (c.measureText(s).width > 792 && px > 11) {
      px -= 0.5;
      c.font = `${weight} ${px}px Georgia, 'Times New Roman', serif`;
    }
    text(c, s, 330, y, px, color, "left", weight);
  };
  fit("▸ " + objectiveFor(state), 598, 16, "#ffe9b0", "800");
  fit(state.message, 619, 15, INK, "600");
}

export function drawRoom(c, state, now, hoverId) {
  c.save();
  if (now < state.shakeUntil) c.translate(Math.sin(now / 18) * 5, 0);
  drawWallsAndFloor(c, now);
  drawMoonlight(c, now);
  drawWindow(c, now);
  drawChart(c, state, now);
  drawAstrolabe(c, now);
  drawClockAndShelves(c, state, now);
  drawSafe(c, state);
  drawDesk(c, state, now);
  drawDoor(c, state, now);
  drawFloorProps(c, state, now);
  drawKeeperCat(c, now);
  drawShellGlints(c, state, now);
  drawRisingWater(c, state, now);
  drawVignette(c);
  if (hoverId && !state.panel) {
    const h = HOTSPOTS.find((s) => s.id === hoverId);
    if (h) {
      c.strokeStyle = "rgba(255,215,106,.9)"; c.lineWidth = 2.5;
      c.setLineDash([8, 6]); c.strokeRect(h.x, h.y, h.w, h.h); c.setLineDash([]);
      plaque(c, h.label.toUpperCase(), Math.max(8, Math.min(1120, h.x)), Math.max(64, h.y - 30), Math.min(240, Math.max(130, h.label.length * 9)));
    }
  }
  c.restore();
  drawLockChainHud(c, state, now);
  drawObjectiveBar(c, state);
  drawInventory(c, state, now);
}
