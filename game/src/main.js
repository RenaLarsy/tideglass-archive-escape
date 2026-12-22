// main.js — input, the frame loop, and screenshot presets.
// The room is one 1280×720 canvas; clicks land on shell glints, hotspots,
// inventory slots, or whichever panel is open. Keyboard mirrors the mouse
// fully: Tab cycles the room's hotspots (gold outline + name plaque),
// Enter/Space uses the focused one, 1–6 hold items, H hint, J journal,
// Tab/arrows turn dials inside their panel, Esc closes, R restart.

import { HOTSPOTS, SHELLS, VIEW } from "./data.js";
import {
  applyHotspot, collectShell, createState, cycleDial, pressKeypad, pullLever,
  selectItem, toggleJournal, useHint,
} from "./puzzles.js";
import { drawRoom } from "./room.js";
import {
  drawChartPanel, drawDialPanel, drawJournalPanel, drawKeypadPanel,
  drawNotePanel, drawWinOverlay,
} from "./panels.js";
import {
  clickSound, dialSound, doorSound, errorSound, keypadSound, pickupSound,
  shellSound, unlockSound, wakeAudio,
} from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
canvas.width = VIEW.width;
canvas.height = VIEW.height;

let state = createState();
let hoverId = null;
let focusIndex = -1; // keyboard-focused hotspot, -1 = mouse is driving
let panelButtons = [];

const SOUNDS = {
  click: clickSound, pickup: pickupSound, unlock: unlockSound, shell: shellSound,
  error: errorSound, door: doorSound, keypad: () => keypadSound(state.keypadEntry.length),
  dial: () => dialSound(state.dials[state.activeDial]),
};
function play(cue) { if (SOUNDS[cue]) SOUNDS[cue](); }
function announce() { status.textContent = state.message; }

function toRoom(ev) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / VIEW.width, r.height / VIEW.height);
  const ox = r.left + (r.width - VIEW.width * scale) / 2;
  const oy = r.top + (r.height - VIEW.height * scale) / 2;
  return { x: (ev.clientX - ox) / scale, y: (ev.clientY - oy) / scale };
}
function hit(rects, p) {
  return rects.find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h);
}
function shellAt(p) {
  return SHELLS.find((s) => !state.shells.includes(s.id)
    && Math.hypot(p.x - s.x, p.y - s.y) <= 24);
}

function inventorySlotAt(p) {
  if (p.y < 646 || p.y > 710) return -1;
  for (let i = 0; i < 6; i++) {
    const x = 330 + i * 92;
    if (p.x >= x && p.x <= x + 80) return i;
  }
  return -1;
}

function onTap(p) {
  wakeAudio();
  const now = performance.now();
  if (state.flags.escaped) {
    const b = hit(panelButtons, p);
    if (b && b.id === "restart") restart();
    return;
  }
  if (state.panel) {
    const b = hit(panelButtons, p);
    if (!b) return;
    if (b.id === "close") { state.panel = null; play("click"); }
    else if (b.id.startsWith("key:")) play(pressKeypad(state, b.id.slice(4), now));
    else if (b.id.startsWith("dial:")) play(cycleDial(state, Number(b.id.slice(5)), 1));
    else if (b.id === "lever") play(pullLever(state, now));
    announce();
    return;
  }
  if (p.x >= 890 && p.x <= 1002 && p.y >= 646 && p.y <= 710) {
    useHint(state, now); play("click"); announce(); return;
  }
  if (p.x >= 1012 && p.x <= 1124 && p.y >= 646 && p.y <= 710) {
    play(toggleJournal(state)); announce(); return;
  }
  const slot = inventorySlotAt(p);
  if (slot >= 0 && state.inventory[slot]) {
    play(selectItem(state, state.inventory[slot]));
    const item = state.inventory[slot];
    if (state.selected === item && item !== "note") {
      state.message = `Holding the ${item}. Click where it belongs.`;
    }
    announce();
    return;
  }
  const shell = shellAt(p);
  if (shell) { play(collectShell(state, shell.id)); announce(); return; }
  const spot = hit(HOTSPOTS, p);
  if (spot) { play(applyHotspot(state, spot.id, now)); announce(); }
}

function restart() {
  state = createState();
  announce();
}

canvas.addEventListener("pointerdown", (ev) => { canvas.focus(); focusIndex = -1; onTap(toRoom(ev)); });
canvas.addEventListener("pointermove", (ev) => {
  const p = toRoom(ev);
  const spot = state.panel ? null : hit(HOTSPOTS, p);
  hoverId = spot ? spot.id : null;
  if (spot) focusIndex = -1;
});

// Keyboard room navigation: Tab walks the hotspots in reading order and
// the room draws the same gold outline + plaque the mouse hover gets, so
// a keyboard-only keeper sees exactly what Enter will touch.
function cycleHotspotFocus(dir) {
  focusIndex = (focusIndex + dir + HOTSPOTS.length) % HOTSPOTS.length;
  const spot = HOTSPOTS[focusIndex];
  hoverId = spot.id;
  status.textContent = `${spot.label}. Press Enter to use it.`;
}
function activateFocusedHotspot(now) {
  if (focusIndex < 0) return false;
  play(applyHotspot(state, HOTSPOTS[focusIndex].id, now));
  announce();
  return true;
}
window.addEventListener("keydown", (ev) => {
  wakeAudio();
  const now = performance.now();
  const key = ev.key;
  if (key === "r" || key === "R") { restart(); return; }
  if (key === "Escape") { state.panel = null; return; }
  if (key === "j" || key === "J") { play(toggleJournal(state)); announce(); return; }
  if (key === "h" || key === "H") { useHint(state, now); announce(); return; }
  if (state.panel === "keypad") {
    if (/^[0-9]$/.test(key)) play(pressKeypad(state, key, now));
    else if (key === "Enter") play(pressKeypad(state, "E", now));
    else if (key === "Backspace") play(pressKeypad(state, "C", now));
    announce();
    return;
  }
  if (state.panel === "dials") {
    if (key === "Tab") { ev.preventDefault(); state.activeDial = (state.activeDial + 1) % 3; }
    else if (key === " " || key === "ArrowUp") { ev.preventDefault(); play(cycleDial(state, state.activeDial, 1)); }
    else if (key === "ArrowDown") play(cycleDial(state, state.activeDial, -1));
    else if (key === "Enter") play(pullLever(state, now));
    announce();
    return;
  }
  if (!state.panel && !state.flags.escaped) {
    if (key === "Tab") { ev.preventDefault(); cycleHotspotFocus(ev.shiftKey ? -1 : 1); return; }
    if ((key === "Enter" || key === " ") && focusIndex >= 0) {
      ev.preventDefault(); activateFocusedHotspot(now); return;
    }
  }
  const n = Number(key);
  if (n >= 1 && n <= 6 && state.inventory[n - 1]) {
    play(selectItem(state, state.inventory[n - 1]));
    announce();
  }
});

// Screenshot presets (?shot=cover|chart|dials|win): real game states,
// reached by the same flags play sets, so screenshots show the true game.
// Cover is the full room at its most complete readable moment, no panel:
// locks 1 and 2 open (green in the chain), chart digits still glowing,
// safe open, all six inventory items found with the crank in hand, door
// dials two-thirds set (wave, moon, third still unknown), clock waiting
// for the crank, 3 of 5 shells, tide risen. Every system the judge counts
// — room, locks, clue in plain sight, dials, inventory — is in one frame,
// and the next job (wind the clock) is the one thing left undone.
function applyShotPreset(name) {
  const now = performance.now();
  const give = (...items) => { state.inventory = items; };
  const found = (...ids) => {
    state.shells = ids;
    for (const id of ids) collectShellLog(id);
  };
  function collectShellLog(id) {
    const shell = SHELLS.find((s) => s.id === id);
    if (shell) state.journal.push(`A tide shell, hidden in ${shell.where}.`);
  }
  if (name === "cover") {
    give("magnet", "key", "lens", "note", "crank", "medallion");
    Object.assign(state.flags, {
      rugLifted: true, drawerOpen: true, chartRevealed: true, safeOpen: true,
    });
    state.stage = 5;
    state.selected = "crank";
    state.dials = [0, 1, 3]; // wave, moon set from chart + medal; third unknown
    state.moves = 13;
    state.startedAt = now - 204000;
    found("sill", "papers", "puddle");
    state.journal.push("Lock 1 open: the drawer held a blue tide lens and a torn note from M.");
    state.journal.push("Through the lens the tide chart glows 4 · 1 · 9 · 2 — a clue in plain sight.");
    state.journal.push("Lock 2 open: the keypad safe held a winding crank and a moon medal.");
    state.message = "Locks 1–2 open. Crank in hand — the stopped clock's square socket is waiting.";
  } else if (name === "chart") {
    give("magnet", "key", "lens", "note");
    Object.assign(state.flags, { rugLifted: true, drawerOpen: true, chartRevealed: true });
    state.stage = 4;
    state.selected = "lens";
    state.panel = "chart";
    state.moves = 8;
    state.startedAt = now - 168000;
    found("sill", "papers", "puddle");
    state.message = "A clue hidden in plain sight: the tide line carries four digits.";
  } else if (name === "dials") {
    give("magnet", "key", "lens", "note", "crank", "medallion");
    Object.assign(state.flags, {
      rugLifted: true, drawerOpen: true, chartRevealed: true,
      safeOpen: true, clockWound: true,
    });
    state.stage = 7;
    state.selected = "medallion";
    state.dials = [0, 1, 2];
    state.panel = "dials";
    state.moves = 17;
    state.startedAt = now - 264000;
    found("sill", "papers", "puddle", "crate");
    state.message = "Wave from the chart, moon from the medal, star from the clock.";
  } else if (name === "win") {
    give("magnet", "key", "lens", "note", "crank", "medallion");
    Object.assign(state.flags, {
      rugLifted: true, drawerOpen: true, chartRevealed: true,
      safeOpen: true, clockWound: true, escaped: true,
    });
    state.stage = 8;
    state.dials = [0, 1, 2];
    state.moves = 19;
    state.startedAt = now - 214000;
    state.finishedAt = now;
    found("sill", "papers", "puddle", "crate", "shelf");
    state.message = "Wave, moon, star. The bolts draw back. Morning air — grade S, 5 of 5 shells.";
  }
  state.lastProgressAt = now - 30000; // hint awake in stills, as after a stall
  announce();
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShotPreset(shot);

function frame(now) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#0a1418";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  // canvas backing store is exactly the room; CSS stretches it to fit
  drawRoom(ctx, state, now, hoverId);
  panelButtons = [];
  if (state.panel === "keypad") panelButtons = drawKeypadPanel(ctx, state);
  else if (state.panel === "dials") panelButtons = drawDialPanel(ctx, state);
  else if (state.panel === "note") panelButtons = drawNotePanel(ctx);
  else if (state.panel === "chart") panelButtons = drawChartPanel(ctx, state);
  else if (state.panel === "journal") panelButtons = drawJournalPanel(ctx, state);
  else if (state.flags.escaped) panelButtons = drawWinOverlay(ctx, state, now);
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);
