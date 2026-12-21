// puzzles.js — the lock chain as a state machine. Pure logic, no drawing:
// main.js feeds it clicks, room.js reads the state it returns.

import { DOOR_ANSWER, DIAL_SYMBOLS, HINTS, OBJECTIVES, SAFE_CODE } from "./data.js";

export function createState(now = performance.now()) {
  return {
    stage: 0,               // index into OBJECTIVES / HINTS
    inventory: [],          // item ids, in the order found
    selected: null,         // inventory item currently in hand
    panel: null,            // "keypad" | "dials" | "note" | "chart" | null
    keypadEntry: "",
    dials: [3, 4, 5],       // indices into DIAL_SYMBOLS: shell, sun, key
    activeDial: 0,
    flags: {
      rugLifted: false, drawerOpen: false, chartRevealed: false,
      safeOpen: false, clockWound: false, escaped: false,
    },
    message: "The door clicked shut behind you. Rain, river, and three locks.",
    moves: 0, hintsUsed: 0,
    startedAt: now, lastProgressAt: now, finishedAt: null,
    shakeUntil: 0, flashUntil: 0,
  };
}

function say(state, text) { state.message = text; }
function progress(state, stage, now) {
  state.stage = Math.max(state.stage, stage);
  state.lastProgressAt = now;
}
function take(state, item) {
  if (!state.inventory.includes(item)) state.inventory.push(item);
  state.selected = item;
}

export function objectiveFor(state) { return OBJECTIVES[state.stage]; }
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
        say(state, "Lock one turns. Inside: a blue tide lens and a torn note — “The tide hides its numbers in plain sight.”");
        return "unlock";
      }
      say(state, "A stout drawer, locked. The keyhole is brass, worn bright.");
      return "click";
    case "chart":
      if (held === "lens" && !state.flags.chartRevealed) {
        state.flags.chartRevealed = true;
        progress(state, 4, now);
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
        say(state, "The crank fits. The clock shudders awake, hands sweeping to a painted star — the third symbol, revealed.");
        return "unlock";
      }
      say(state, "A wall clock stopped at a quarter to something. Its winding socket is square and empty.");
      return "click";
    case "door":
      state.panel = "dials";
      say(state, "The exit door: three symbol dials and a lever. It wants the room's story, in order.");
      return "click";
    case "window":
      say(state, "Rain stipples the glass. The river is up over the towpath — no way out that way.");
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
    say(state, "Wave, moon, star. The bolts draw back like a held breath let go. Morning air!");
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
