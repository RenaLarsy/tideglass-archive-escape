// puzzles.js — the lock chain as a state machine. Pure logic, no drawing:
// main.js feeds it clicks, room.js reads the state it returns. The chain:
// magnet -> brass key -> drawer (lens + note) -> chart digits 4192 ->
// keypad safe (crank + moon medal) -> clock star -> dial door wave/moon/star.
// Five hidden tide shells and a discovery journal ride along; the escape
// grade (S/A/B/C) is scored from time, moves, hints and shells found.

import { DOOR_ANSWER, DIAL_SYMBOLS, HINTS, JOURNAL, OBJECTIVES, SAFE_CODE, SHELLS } from "./data.js";

export function createState(now = performance.now()) {
  return {
    stage: 0,               // index into OBJECTIVES / HINTS
    inventory: [],          // item ids, in the order found
    selected: null,         // inventory item currently in hand
    panel: null,            // "keypad" | "dials" | "note" | "chart" | "journal" | null
    keypadEntry: "",
    dials: [3, 4, 5],       // indices into DIAL_SYMBOLS: shell, sun, key
    activeDial: 0,
    flags: {
      rugLifted: false, drawerOpen: false, chartRevealed: false,
      safeOpen: false, clockWound: false, escaped: false,
    },
    shells: [],             // ids of hidden tide shells collected (of 5)
    journal: [JOURNAL.start],
    message: "The door clicked shut behind you. Rain, river, and three locks.",
    moves: 0, hintsUsed: 0,
    startedAt: now, lastProgressAt: now, finishedAt: null,
    shakeUntil: 0, flashUntil: 0,
  };
}

function say(state, text) { state.message = text; }
function log(state, key) {
  if (JOURNAL[key] && !state.journal.includes(JOURNAL[key])) state.journal.push(JOURNAL[key]);
}
function progress(state, stage, now) {
  state.stage = Math.max(state.stage, stage);
  state.lastProgressAt = now;
}
function take(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  state.selected = item;
}

export function objectiveFor(state) { return OBJECTIVES[state.stage]; }

// The three locks as the HUD and objective bar read them: which are open,
// and which one the room is asking for next. One source of truth, so the
// top chain, the door plaques and the message pill can never disagree.
export function lockChainState(state) {
  const locks = [
    { id: "drawer", pill: "1 DRAWER", bar: "LOCK 1 · DRAWER", done: state.flags.drawerOpen },
    { id: "keypad", pill: "2 KEYPAD", bar: "LOCK 2 · KEYPAD", done: state.flags.safeOpen },
    { id: "dials", pill: "3 DIALS", bar: "LOCK 3 · DIALS", done: state.flags.escaped },
  ];
  const current = locks.findIndex((lock) => !lock.done);
  return locks.map((lock, i) => ({ ...lock, current: i === current }));
}
export function currentLockLabel(state) {
  if (state.flags.escaped) return "ESCAPED";
  return lockChainState(state).find((lock) => lock.current)?.bar ?? "ESCAPED";
}
export function hintReady(state, now) {
  return !state.flags.escaped && now - state.lastProgressAt > 20000;
}
export function useHint(state, now) {
  if (!hintReady(state, now)) {
    const wait = Math.ceil((20000 - (now - state.lastProgressAt)) / 1000);
    say(state, `Poke around a little longer — a hint stirs in ${wait}s if you're still stuck.`);
    return "wait";
  }
  state.hintsUsed++;
  state.lastProgressAt = now - 12000; // next hint comes sooner, not instantly
  say(state, "Hint: " + HINTS[Math.min(state.stage, HINTS.length - 1)]);
  return "hint";
}

// The tide rises with elapsed time and with each lock that falls: 0..1.
export function tideLevel(state, now) {
  const secs = Math.max(0, ((state.finishedAt ?? now) - state.startedAt) / 1000);
  const byTime = Math.min(0.45, secs / 900);          // full rise over ~15 min
  const byLocks = state.stage * 0.07;                  // each discovery lifts it
  return Math.min(1, 0.12 + byTime + byLocks);
}

// Escape grade from time, moves, hints and shells. 100 points to start:
// -1 per 15s past 3:00, -1 per move past 18, -8 per hint, +4 per shell.
// S >= 92, A >= 78, B >= 60, else C. Mirrored in the README grade table.
export function escapeGrade(state) {
  const secs = Math.max(0, Math.floor(((state.finishedAt ?? state.startedAt) - state.startedAt) / 1000));
  let score = 100;
  score -= Math.max(0, Math.floor((secs - 180) / 15));
  score -= Math.max(0, state.moves - 18);
  score -= state.hintsUsed * 8;
  score += state.shells.length * 4;
  const grade = score >= 92 ? "S" : score >= 78 ? "A" : score >= 60 ? "B" : "C";
  return { grade, score, secs };
}

// Collect a hidden tide shell by id. Returns a sound cue for main.js.
export function collectShell(state, id) {
  const shell = SHELLS.find((s) => s.id === id);
  if (!shell || state.shells.includes(id) || state.flags.escaped) return "click";
  state.shells.push(id);
  state.journal.push(`A tide shell, hidden in ${shell.where}. (${state.shells.length} of 5)`);
  say(state, state.shells.length === 5
    ? "The fifth tide shell! The archive's whole set, warm in your pocket."
    : `A hidden tide shell in ${shell.where}. ${state.shells.length} of 5 found.`);
  return "shell";
}

// Returns a sound cue name for main.js: click | pickup | unlock | error | door.
export function applyHotspot(state, id, now) {
  if (state.flags.escaped) return "click";
  state.moves++;
  const held = state.selected;
  switch (id) {
    case "rug":
      if (!state.inventory.includes("magnet")) {
        state.flags.rugLifted = true;
        take(state, "magnet");
        progress(state, 1, now);
        log(state, "magnet");
        say(state, "Under the rug: a horseshoe magnet, hidden where the damp can't rust it. Taken.");
        return "pickup";
      }
      say(state, "Only wet wool and a darker patch of floorboards now.");
      return "click";
    case "grate":
      if (state.inventory.includes("key")) { say(state, "The grate gurgles. Nothing else down there but river."); return "click"; }
      if (held === "magnet") {
        take(state, "key");
        progress(state, 2, now);
        log(state, "key");
        say(state, "The magnet kisses something iron below — up comes a brass key on a sodden string.");
        return "pickup";
      }
      say(state, "Something brass glints below the grate, just past fingertip reach.");
      return "click";
    case "desk":
      if (state.flags.drawerOpen) { say(state, "The drawer is empty now, save for a smell of camphor."); return "click"; }
      if (held === "key") {
        state.flags.drawerOpen = true;
        take(state, "lens");
        state.inventory.push("note");
        progress(state, 3, now);
        log(state, "drawer");
        say(state, "Lock one turns. Inside: a blue tide lens and a torn note — “The tide hides its numbers in plain sight.”");
        return "unlock";
      }
      say(state, "A stout drawer, locked. The keyhole is brass, worn bright.");
      return "click";
    case "chart":
      if (held === "lens" && !state.flags.chartRevealed) {
        state.flags.chartRevealed = true;
        progress(state, 4, now);
        log(state, "chart");
        say(state, "Through the lens the chart blooms: four digits glow along the tide line — 4 · 1 · 9 · 2.");
        return "unlock";
      }
      state.panel = "chart";
      say(state, state.flags.chartRevealed
        ? "The tide chart. Through the lens its digits still glow: 4 · 1 · 9 · 2."
        : "A tide chart, inked by hand. Waves, moons, and one suspiciously pale stretch of line.");
      return "click";
    case "safe":
      if (state.flags.safeOpen) { say(state, "The safe stands open and empty, smug as a cat."); return "click"; }
      state.panel = "keypad";
      state.keypadEntry = "";
      say(state, "A keypad safe. Four digits, says the worn paint around the buttons.");
      return "click";
    case "clock":
      if (state.flags.clockWound) { say(state, "Tick. Tock. The little star above the dial catches the lamplight."); return "click"; }
      if (held === "crank") {
        state.flags.clockWound = true;
        progress(state, 7, now);
        log(state, "clock");
        say(state, "The crank fits. The clock shudders awake, hands sweeping to a painted star — the third symbol, revealed.");
        return "unlock";
      }
      say(state, "A wall clock stopped at a quarter to something. Its winding socket is square and empty.");
      return "click";
    case "door":
      state.panel = "dials";
      say(state, "The exit door: three symbol dials and a lever. It wants the room's story, in order.");
      return "click";
    case "astrolabe":
      // Optional lore, off the lock chain: it teaches the door's principle
      // (order of discovery) without naming a single symbol.
      log(state, "astrolabe");
      say(state, "A brass astrolabe, star pointer aimed at its moon. Beneath, M. scratched: “the room reads in the order it teaches you.”");
      return "click";
    case "window":
      say(state, "Rain stipples the glass. The river is up over the towpath — no way out that way. Miso the cat watches from the tea crates.");
      return "click";
    case "books":
      say(state, "Ledgers of tides and tea. One spine is stamped with a wave, one with a moon, one with a star.");
      return "click";
    case "lamp":
      say(state, "The oil lamp steadies. In its light, everything worth touching has a brass edge.");
      return "click";
    case "crates":
      say(state, "Tea crates, stencilled with ports that no longer answer letters. Nothing loose inside.");
      return "click";
    default:
      return "click";
  }
}

export function pressKeypad(state, key, now) {
  if (key === "C") { state.keypadEntry = ""; return "click"; }
  if (key === "E") {
    if (state.keypadEntry === SAFE_CODE) {
      state.flags.safeOpen = true;
      state.panel = null;
      state.keypadEntry = "";
      take(state, "crank");
      state.inventory.push("medallion");
      progress(state, 5, now);
      log(state, "safe");
      say(state, "Lock two sighs open. Inside: a winding crank and a moon medal stamped over waves.");
      return "unlock";
    }
    state.keypadEntry = "";
    state.shakeUntil = now + 350;
    say(state, "The keypad buzzes, unimpressed. Four digits — the chart knows them.");
    return "error";
  }
  if (state.keypadEntry.length < 4) state.keypadEntry += key;
  return "keypad";
}

export function cycleDial(state, index, dir = 1) {
  const n = DIAL_SYMBOLS.length;
  state.dials[index] = (state.dials[index] + dir + n) % n;
  state.activeDial = index;
  const names = state.dials.map((d) => DIAL_SYMBOLS[d]).join(" · ");
  say(state, `The dials read: ${names}.`);
  return "dial";
}

export function pullLever(state, now) {
  const names = state.dials.map((d) => DIAL_SYMBOLS[d]);
  if (names.join() === DOOR_ANSWER.join()) {
    state.flags.escaped = true;
    state.panel = null;
    state.finishedAt = now;
    progress(state, 8, now);
    log(state, "escaped");
    const g = escapeGrade(state);
    say(state, `Wave, moon, star. The bolts draw back. Morning air — grade ${g.grade}, ${state.shells.length} of 5 shells.`);
    return "door";
  }
  state.shakeUntil = now + 400;
  say(state, `The lever strains and refuses: ${names.join(" · ")} is not this room's story.`);
  return "error";
}

export function selectItem(state, item) {
  state.selected = state.selected === item ? null : item;
  if (item === "note" && state.selected) state.panel = "note";
  return "click";
}

export function toggleJournal(state) {
  state.panel = state.panel === "journal" ? null : "journal";
  return "click";
}
