// data.js — the room's facts: items, hotspots, dial symbols, hints and story text.
// One flooded archive, three locks in a chain: a keyed drawer, a keypad safe,
// and a symbol-dial door whose answer is assembled from everything before it.

export const VIEW = { width: 1280, height: 720 };

export const ITEMS = {
  magnet:   { name: "Magnet",   blurb: "A horseshoe magnet, still warm from under the rug." },
  key:      { name: "Brass key", blurb: "Fished from the floor grate. It smells of river mud." },
  lens:     { name: "Tide lens", blurb: "Blue glass. Held to paper, it makes pale ink glow." },
  note:     { name: "Torn note", blurb: "“The tide hides its numbers in plain sight. — M.”" },
  crank:    { name: "Crank",    blurb: "A heavy winding crank with a square socket." },
  medallion:{ name: "Moon medal", blurb: "A crescent stamped over three small waves." },
};

export const DIAL_SYMBOLS = ["wave", "moon", "star", "shell", "sun", "key"];
export const DOOR_ANSWER = ["wave", "moon", "star"];
export const SAFE_CODE = "4192";

// Clickable rectangles in room coordinates. Panels add their own buttons in main.js.
export const HOTSPOTS = [
  { id: "window",  x: 228, y: 104, w: 196, h: 232, label: "Rain window" },
  { id: "chart",   x: 500, y: 96,  w: 212, h: 218, label: "Tide chart" },
  { id: "clock",   x: 736, y: 92,  w: 96,  h: 118, label: "Stopped clock" },
  { id: "books",   x: 856, y: 104, w: 168, h: 268, label: "Archive shelves" },
  { id: "door",    x: 1046, y: 96, w: 176, h: 452, label: "Exit door — 3 dials" },
  { id: "safe",    x: 196, y: 392, w: 176, h: 162, label: "Keypad safe" },
  { id: "desk",    x: 452, y: 384, w: 330, h: 176, label: "Locked desk drawer" },
  { id: "grate",   x: 372, y: 548, w: 104, h: 72,  label: "Floor grate" },
  { id: "rug",     x: 512, y: 540, w: 368, h: 92,  label: "Sodden rug" },
  { id: "lamp",    x: 742, y: 300, w: 84,  h: 96,  label: "Oil lamp" },
  { id: "crates",  x: 884, y: 452, w: 140, h: 108, label: "Tea crates" },
];

export const HINTS = [
  "Something flat and heavy is making one corner of the rug sit proud.",
  "A magnet reaches where fingers cannot — try the floor grate.",
  "Select the brass key in your inventory, then click the desk drawer.",
  "Select the tide lens, then look at the tide chart on the wall.",
  "The chart's glowing digits are the safe's keypad code, left to right.",
  "The crank fits the stopped clock. Wind it and watch what it reveals.",
  "The door wants the room in order: what the chart showed, what the medal carries, what the clock revealed.",
  "Set the three door dials, then pull the lever.",
];

export const OBJECTIVES = [
  "Search the room. Three locks stand between you and the stairs.",
  "The magnet wants something iron, somewhere low.",
  "A brass key. Somewhere in this room is its lock.",
  "The drawer held a lens and a note. The note mentions the tide.",
  "Numbers glow on the chart. A keypad in this room is listening.",
  "The safe gave up a crank and a moon medal.",
  "The clock is ticking again — and it pointed at something.",
  "You know the door's three symbols now. Set them and pull.",
  "Out. The archive keeps its secrets; you keep the morning.",
];
