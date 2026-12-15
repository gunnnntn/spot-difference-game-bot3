// Procedural scene painting. One painter per scene draws BOTH panels;
// `alt` (the right panel) flips exactly the listed differences, so the two
// pictures can never drift apart anywhere else.
import { PANEL_W as W, PANEL_H as H } from './config.js';

// x,y are panel-logical coordinates (800x600); r is the click radius.
export const DIFFS = [
  [ // Dawn Harbor — 7
    { id: 'sun', x: 648, y: 108, r: 58, label: 'the sun changed colour' },
    { id: 'gull', x: 438, y: 92, r: 44, label: 'a gull vanished' },
    { id: 'lamp', x: 112, y: 168, r: 46, label: 'the lighthouse lamp went out' },
    { id: 'flag', x: 268, y: 238, r: 42, label: 'the boat flag changed' },
    { id: 'sail', x: 306, y: 346, r: 56, label: 'the sail stripe changed' },
    { id: 'window', x: 742, y: 342, r: 44, label: 'a harbour window lit up' },
    { id: 'barrel', x: 548, y: 498, r: 48, label: 'a barrel changed colour' },
  ],
  [ // Lantern Night Market — 8
    { id: 'moon', x: 692, y: 84, r: 50, label: 'the moon became a star' },
    { id: 'lantern', x: 168, y: 150, r: 48, label: 'a lantern changed colour' },
    { id: 'awning', x: 408, y: 312, r: 60, label: 'the awning stripes flipped' },
    { id: 'bulb', x: 560, y: 168, r: 40, label: 'a string bulb went dark' },
    { id: 'cat', x: 118, y: 478, r: 50, label: 'the market cat left' },
    { id: 'balloon', x: 640, y: 330, r: 50, label: 'a balloon changed colour' },
    { id: 'bowls', x: 330, y: 452, r: 50, label: 'a bowl disappeared' },
    { id: 'banner', x: 492, y: 96, r: 46, label: 'the banner pattern changed' },
  ],
  [ // Glass Greenhouse — 10
    { id: 'clock', x: 400, y: 104, r: 46, label: 'the clock hands moved' },
    { id: 'butterfly', x: 596, y: 150, r: 42, label: 'a butterfly vanished' },
    { id: 'rose', x: 176, y: 300, r: 48, label: 'the big rose changed colour' },
    { id: 'can', x: 640, y: 452, r: 52, label: 'the watering can changed' },
    { id: 'pot', x: 300, y: 486, r: 50, label: 'a pot lost its dots' },
    { id: 'mushroom', x: 512, y: 512, r: 44, label: 'a mushroom appeared' },
    { id: 'bird', x: 108, y: 140, r: 44, label: 'the little bird turned' },
    { id: 'pane', x: 688, y: 262, r: 46, label: 'a glass pane cracked' },
    { id: 'frog', x: 452, y: 392, r: 44, label: 'the frog hopped away' },
    { id: 'sunflower', x: 716, y: 404, r: 48, label: 'a sunflower lost petals' },
  ],
];

// Deterministic scatter so both panels (and every screenshot) match.
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function circle(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function grad(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [o, col] of stops) g.addColorStop(o, col);
  return g;
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-36, 8, 24], [12, -14, 24]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill();
  }
}
function gull(c, x, y, s, stroke) {
  c.strokeStyle = stroke; c.lineWidth = 4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 16 * s, y, 16 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 16 * s, y, 16 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}

/* ---------------- Scene 1: Dawn Harbor ---------------- */
function harbor(c, alt) {
  rect(c, 0, 0, W, H, grad(c, 0, H, [[0, '#2b3a6e'], [0.42, '#c65d7b'], [0.62, '#ffb454'], [1, '#1d4e5f']]));
  // sun (diff: colour + size)
  circle(c, 648, 108, alt ? 62 : 48, alt ? 'rgba(255,90,140,.35)' : 'rgba(255,190,90,.35)');
  circle(c, 648, 108, alt ? 46 : 36, alt ? '#ff5a8c' : '#ffd166');
  cloud(c, 300, 84, 1, 'rgba(255,214,190,.85)');
  cloud(c, 520, 150, 0.7, 'rgba(255,190,180,.7)');
  cloud(c, 120, 70, 0.6, 'rgba(200,190,240,.6)');
  gull(c, 356, 128, 0.8, '#26304f');
  if (!alt) gull(c, 438, 92, 1, '#26304f'); // diff: gull
  gull(c, 520, 70, 0.65, '#26304f');
  // distant hills + sea
  tri(c, 0, 330, 220, 240, 430, 330, '#4a4a7d');
  tri(c, 380, 330, 620, 252, 800, 330, '#3d4270');
  rect(c, 0, 330, W, 270, grad(c, 330, H, [[0, '#e8836b'], [0.25, '#2e7d8c'], [1, '#14424f']]));
  const r = rng(42);
  for (let i = 0; i < 90; i++) {
    const x = r() * W, y = 345 + r() * 240, w = 14 + r() * 42;
    rect(c, x, y, w, 3, `rgba(255,${190 + (r() * 50) | 0},140,${0.25 + r() * 0.5})`);
  }
  // lighthouse (diff: lamp)
  rect(c, 78, 330, 74, 26, '#5b4a68');
  for (let i = 0; i < 5; i++) rect(c, 92 + i * 3, 196 + i * 27, 46 - i * 6, 27, i % 2 ? '#f4ead8' : '#d64550');
  rect(c, 96, 176, 38, 22, '#26304f');
  circle(c, 115, 187, 9, alt ? '#3a4360' : '#ffe66d');
  if (!alt) { tri(c, 124, 187, 330, 150, 330, 228, 'rgba(255,230,109,.28)'); }
  tri(c, 90, 176, 140, 176, 115, 146, '#26304f');
  rect(c, 106, 300, 18, 30, '#26304f');
  // sailboat (diffs: flag, sail stripe)
  line(c, 268, 428, 268, 232, '#4a3220', 6);
  tri(c, 276, 246, 276, 416, 392, 416, '#fdf6e3');
  tri(c, 260, 262, 260, 416, 178, 416, '#f7e8c9');
  // sail stripe: a band that follows the sail's slanted edge
  c.fillStyle = alt ? '#2ec4b6' : '#e63946';
  c.beginPath(); c.moveTo(276, 328); c.lineTo(338, 328); c.lineTo(356, 356); c.lineTo(276, 356); c.closePath(); c.fill();
  if (alt) tri(c, 268, 232, 268, 262, 306, 247, '#2ec4b6'); else tri(c, 268, 232, 268, 262, 306, 247, '#e63946');
  tri(c, 176, 428, 404, 428, 366, 472, '#8a4b2a');
  rect(c, 176, 428, 228, 12, '#6e3a1f');
  circle(c, 252, 448, 9, '#ffd166'); circle(c, 300, 448, 9, '#ffd166'); circle(c, 348, 448, 9, '#ffd166');
  // small boat right
  tri(c, 596, 452, 712, 452, 684, 482, '#31556e');
  line(c, 654, 452, 654, 372, '#4a3220', 5);
  tri(c, 660, 380, 660, 446, 716, 446, '#ffe8d6');
  // harbour houses right (diff: lit window)
  const houses = [[612, 300, '#7d5ba6'], [668, 282, '#c65d7b'], [724, 306, '#e08e45']];
  for (const [x, y, col] of houses) {
    rect(c, x, y, 62, 96, col);
    tri(c, x - 6, y, x + 68, y, x + 31, y - 34, '#26304f');
    rect(c, x + 10, y + 18, 16, 20, '#ffe66d');
    rect(c, x + 36, y + 18, 16, 20, '#2b3a6e');
    rect(c, x + 22, y + 58, 18, 38, '#26304f');
  }
  rect(c, 734, 332, 16, 20, alt ? '#ffe66d' : '#2b3a6e'); // window diff (right house, lower)
  // dock + barrels (diff: barrel colour)
  rect(c, 0, 520, W, 80, '#5b4030');
  for (let x = 0; x < W; x += 64) rect(c, x, 520, 4, 80, '#4a3220');
  rect(c, 0, 520, W, 8, '#77543c');
  const barrel = (x, col) => { rect(c, x, 466, 44, 56, col); rect(c, x, 480, 44, 6, '#3c2a1a'); rect(c, x, 502, 44, 6, '#3c2a1a'); };
  barrel(452, '#a9713f'); barrel(502, '#8a5a30');
  barrel(548, alt ? '#2ec4b6' : '#a9713f'); // diff
  rect(c, 96, 472, 58, 50, '#b07d4f'); rect(c, 96, 472, 58, 8, '#8a5a30'); line(c, 96, 472, 154, 522, '#8a5a30', 5);
  circle(c, 700, 500, 22, '#e63946'); circle(c, 700, 500, 12, '#fdf6e3'); circle(c, 700, 500, 5, '#e63946');
}

/* ---------------- Scene 2: Lantern Night Market ---------------- */
function lantern(c, x, y, col, s = 1) {
  line(c, x, y - 52 * s, x, y - 26 * s, '#1c1830', 3);
  c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 26 * s, 32 * s, 0, 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2;
  for (const dx of [-14, 0, 14]) { c.beginPath(); c.ellipse(x, y, Math.abs(dx) * s + 4, 32 * s, 0, 0, 7); c.stroke(); }
  rect(c, x - 10 * s, y - 36 * s, 20 * s, 7 * s, '#ffd166');
  rect(c, x - 10 * s, y + 29 * s, 20 * s, 7 * s, '#ffd166');
  line(c, x, y + 36 * s, x, y + 52 * s, '#ffd166', 3);
}
function market(c, alt) {
  rect(c, 0, 0, W, H, grad(c, 0, H, [[0, '#141433'], [0.55, '#33204f'], [1, '#1d1430']]));
  const r = rng(7);
  for (let i = 0; i < 110; i++) circle(c, r() * W, r() * 300, 1 + r() * 2, `rgba(255,255,230,${0.3 + r() * 0.7})`);
  // moon / star (diff)
  if (alt) {
    c.fillStyle = '#ffe66d'; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? 18 : 42;
      const x = 692 + Math.cos(a) * rad, y = 84 + Math.sin(a) * rad;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath(); c.fill();
  } else {
    circle(c, 692, 84, 36, '#fdf0c0'); circle(c, 676, 74, 30, '#1a1a3d');
  }
  // banner (diff: pattern) across the top
  line(c, 360, 40, 624, 40, '#0e0c22', 4);
  for (let i = 0; i < 6; i++) {
    const x = 372 + i * 42;
    tri(c, x, 42, x + 34, 42, x + 17, 92, ['#e63946', '#ffb454', '#2ec4b6'][i % 3]);
    if (alt) circle(c, x + 17, 60, 6, '#fff3d6'); else rect(c, x + 11, 54, 12, 12, '#fff3d6');
  }
  // string lights (diff: one dark bulb at 560,168)
  for (const [y0, sag] of [[120, 46], [196, 38]]) {
    c.strokeStyle = '#0e0c22'; c.lineWidth = 3; c.beginPath();
    c.moveTo(0, y0); c.quadraticCurveTo(400, y0 + sag * 2, 800, y0); c.stroke();
    for (let i = 1; i < 16; i++) {
      const t = i / 16, x = t * 800;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
      const dark = alt && y0 === 120 && i === 11;
      circle(c, x, y + 10, 7, dark ? '#3a3550' : ['#ffd166', '#ff7ab6', '#7fe0a8', '#6ecbff'][i % 4]);
      if (!dark) circle(c, x, y + 10, 13, 'rgba(255,220,140,.18)');
    }
  }
  lantern(c, 92, 170, '#e63946'); lantern(c, 168, 150, alt ? '#2ec4b6' : '#ffb454'); // diff lantern
  lantern(c, 724, 210, '#ff7ab6'); lantern(c, 648, 150, '#6ecbff', 0.85);
  // stalls
  const stall = (x, awnA, awnB, goods) => {
    rect(c, x, 330, 210, 190, '#4a2f45');
    rect(c, x + 14, 360, 182, 120, '#2a1c33');
    for (let i = 0; i < 7; i++) rect(c, x - 8 + i * 33, 286, 33, 52, i % 2 ? awnA : awnB);
    for (let i = 0; i < 7; i++) tri(c, x - 8 + i * 33, 338, x + 25 + i * 33, 338, x + 8 + i * 33, 356, i % 2 ? awnA : awnB);
    rect(c, x - 4, 470, 218, 16, '#6e4a2f');
    goods(x);
  };
  stall(40, '#e63946', '#fdf6e3', (x) => { // fruit stall
    for (let i = 0; i < 12; i++) circle(c, x + 34 + (i % 6) * 28, 452 - ((i / 6) | 0) * 24, 13, ['#ff9f1c', '#e63946', '#ffd166'][i % 3]);
    for (let i = 0; i < 5; i++) circle(c, x + 44 + i * 32, 408, 11, '#7fe0a8');
  });
  // centre stall: awning diff
  stall(300, alt ? '#fdf6e3' : '#2ec4b6', alt ? '#2ec4b6' : '#fdf6e3', (x) => {
    // bowls (diff: one missing) at ~330,452
    const bowl = (bx, by, col) => { c.fillStyle = col; c.beginPath(); c.arc(bx, by, 20, 0, Math.PI); c.fill(); rect(c, bx - 20, by - 4, 40, 5, col); };
    bowl(x + 40, 452, '#6ecbff'); bowl(x + 40, 430, '#ff7ab6');
    if (!alt) bowl(x + 40, 408, '#ffd166');
    for (let i = 0; i < 4; i++) { rect(c, x + 96 + i * 26, 414, 18, 52, ['#e63946', '#ffb454', '#7fe0a8', '#6ecbff'][i]); }
  });
  stall(556, '#7d5ba6', '#ffd166', (x) => { // toy stall + balloons (diff colour)
    for (let i = 0; i < 4; i++) circle(c, x + 36 + i * 44, 440, 17, ['#ff7ab6', '#6ecbff', '#ffd166', '#7fe0a8'][i]);
    line(c, 640, 470, 622, 356, '#d8d2f0', 2); line(c, 640, 470, 664, 348, '#d8d2f0', 2); line(c, 640, 470, 640, 340, '#d8d2f0', 2);
    c.fillStyle = '#6ecbff'; c.beginPath(); c.ellipse(622, 330, 22, 28, 0, 0, 7); c.fill();
    c.fillStyle = alt ? '#7fe0a8' : '#ff5a8c'; c.beginPath(); c.ellipse(664, 322, 22, 28, 0, 0, 7); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(640, 312, 20, 26, 0, 0, 7); c.fill();
  });
  // ground + cat (diff)
  rect(c, 0, 520, W, 80, '#241839');
  for (let x = 20; x < W; x += 90) rect(c, x, 548, 52, 8, 'rgba(255,209,102,.25)');
  if (!alt) {
    c.fillStyle = '#f4a259';
    c.beginPath(); c.ellipse(118, 492, 34, 22, 0, 0, 7); c.fill();
    circle(c, 148, 472, 17, '#f4a259');
    tri(c, 136, 462, 142, 442, 150, 460, '#f4a259'); tri(c, 150, 460, 160, 442, 164, 462, '#f4a259');
    c.strokeStyle = '#f4a259'; c.lineWidth = 8; c.beginPath(); c.arc(84, 478, 22, Math.PI * 0.4, Math.PI * 1.5); c.stroke();
    c.strokeStyle = '#c96f2e'; c.lineWidth = 4;
    line(c, 104, 476, 104, 506, '#c96f2e', 4); line(c, 122, 474, 122, 508, '#c96f2e', 4);
    circle(c, 143, 470, 3, '#26304f'); circle(c, 154, 470, 3, '#26304f');
    circle(c, 149, 478, 3, '#e63946');
  } else {
    rect(c, 84, 486, 68, 34, '#5b4030'); rect(c, 84, 486, 68, 7, '#77543c');
  }
  // paper fans on right ground
  for (let i = 0; i < 3; i++) { c.fillStyle = ['#ff7ab6', '#ffd166', '#2ec4b6'][i]; c.beginPath(); c.arc(560 + i * 56, 512, 24, Math.PI, 0); c.fill(); }
}

/* ---------------- Scene 3: Glass Greenhouse ---------------- */
function leaf(c, x, y, s, ang, col) {
  c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = col;
  c.beginPath(); c.ellipse(0, -22 * s, 11 * s, 26 * s, 0, 0, 7); c.fill(); c.restore();
}
function flower(c, x, y, petal, centre, s = 1, petals = 6) {
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    circle(c, x + Math.cos(a) * 16 * s, y + Math.sin(a) * 16 * s, 13 * s, petal);
  }
  circle(c, x, y, 10 * s, centre);
}
function greenhouse(c, alt) {
  rect(c, 0, 0, W, H, grad(c, 0, H, [[0, '#bfe8d8'], [0.6, '#e8f6df'], [1, '#9ccb8e']]));
  // glass roof panes
  c.strokeStyle = 'rgba(70,120,110,.55)'; c.lineWidth = 5;
  for (let x = 0; x <= W; x += 100) line(c, x, 0, x - 60, 300, 'rgba(70,120,110,.45)', 4);
  for (let y = 60; y < 320; y += 64) line(c, 0, y, W, y, 'rgba(70,120,110,.35)', 4);
  circle(c, 120, 74, 34, 'rgba(255,240,170,.9)');
  cloud(c, 640, 70, 0.65, 'rgba(255,255,255,.75)');
  // cracked pane (diff)
  if (alt) {
    c.strokeStyle = 'rgba(40,70,80,.85)'; c.lineWidth = 3;
    for (const [dx, dy] of [[-34, -26], [30, -30], [38, 22], [-28, 30], [4, -40]]) line(c, 688, 262, 688 + dx, 262 + dy, 'rgba(40,70,80,.85)', 3);
    circle(c, 688, 262, 6, 'rgba(255,255,255,.8)');
  }
  // clock (diff: hands)
  circle(c, 400, 104, 44, '#fdf6e3'); c.strokeStyle = '#4a6b52'; c.lineWidth = 7;
  c.beginPath(); c.arc(400, 104, 44, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; circle(c, 400 + Math.cos(a) * 34, 104 + Math.sin(a) * 34, 3, '#4a6b52'); }
  line(c, 400, 104, 400, 74, '#26304f', 6);
  if (alt) line(c, 400, 104, 374, 122, '#26304f', 6); else line(c, 400, 104, 428, 118, '#26304f', 6);
  circle(c, 400, 104, 6, '#e63946');
  // hanging plants + bird (diff: facing)
  for (const x of [108, 252, 548]) {
    line(c, x, 0, x, 108, '#6e8b5e', 3);
    c.fillStyle = '#c96f4a'; c.beginPath(); c.arc(x, 118, 24, 0, Math.PI); c.fill(); rect(c, x - 24, 110, 48, 9, '#a8552f');
    for (let i = -2; i <= 2; i++) leaf(c, x + i * 14, 112, 0.8, i * 0.5, i % 2 ? '#3e9b5f' : '#57b96e');
  }
  const bx = 108, dir = alt ? -1 : 1;
  c.fillStyle = '#6ecbff'; c.beginPath(); c.ellipse(bx, 140, 20, 14, 0, 0, 7); c.fill();
  circle(c, bx + dir * 18, 130, 11, '#6ecbff');
  tri(c, bx + dir * 27, 130, bx + dir * 40, 135, bx + dir * 27, 140, '#ffb454');
  circle(c, bx + dir * 20, 128, 3, '#26304f');
  tri(c, bx - dir * 16, 138, bx - dir * 36, 128, bx - dir * 34, 148, '#3d8bc2');
  // butterfly (diff: missing)
  if (!alt) {
    c.fillStyle = '#ff7ab6';
    c.beginPath(); c.ellipse(582, 142, 17, 11, -0.6, 0, 7); c.fill();
    c.beginPath(); c.ellipse(612, 142, 17, 11, 0.6, 0, 7); c.fill();
    c.beginPath(); c.ellipse(584, 162, 13, 9, 0.6, 0, 7); c.fill();
    c.beginPath(); c.ellipse(610, 162, 13, 9, -0.6, 0, 7); c.fill();
    rect(c, 594, 134, 6, 34, '#4a2f45');
  }
  // back hedge + path
  rect(c, 0, 330, W, 90, '#57b96e');
  const r = rng(99);
  for (let i = 0; i < 70; i++) circle(c, r() * W, 338 + r() * 74, 12 + r() * 16, ['#3e9b5f', '#6fce82', '#4cab66'][(r() * 3) | 0]);
  tri(c, 330, 600, 470, 600, 428, 420, '#e8d9b0'); tri(c, 330, 600, 372, 420, 428, 420, '#dfc996');
  // rose bush left (diff: big rose colour)
  for (let i = 0; i < 16; i++) leaf(c, 110 + (i % 5) * 34, 350 - ((i / 5) | 0) * 30, 1, (i % 5 - 2) * 0.4, i % 2 ? '#2f7d4a' : '#3e9b5f');
  flower(c, 176, 300, alt ? '#b388ff' : '#e63946', '#ffd166', 1.5);
  flower(c, 108, 348, '#ff7ab6', '#fff3d6', 0.9);
  flower(c, 238, 356, '#ffb454', '#e63946', 0.9);
  flower(c, 150, 398, '#fdf6e3', '#ffb454', 0.8);
  // frog on a lily pad (diff: missing) + pond
  c.fillStyle = '#8fd0e8'; c.beginPath(); c.ellipse(452, 402, 86, 30, 0, 0, 7); c.fill();
  c.fillStyle = '#57b96e'; c.beginPath(); c.ellipse(452, 398, 40, 15, 0, 0, 7); c.fill();
  flower(c, 512, 394, '#ff7ab6', '#ffd166', 0.55);
  if (!alt) {
    c.fillStyle = '#4cab66'; c.beginPath(); c.ellipse(452, 390, 22, 15, 0, 0, 7); c.fill();
    circle(c, 440, 376, 8, '#4cab66'); circle(c, 464, 376, 8, '#4cab66');
    circle(c, 440, 375, 4, '#fff'); circle(c, 464, 375, 4, '#fff');
    circle(c, 440, 375, 2, '#26304f'); circle(c, 464, 375, 2, '#26304f');
  }
  // sunflower right (diff: petals)
  line(c, 716, 520, 716, 424, '#2f7d4a', 7);
  leaf(c, 700, 478, 1, -0.9, '#3e9b5f'); leaf(c, 732, 492, 1, 0.9, '#57b96e');
  flower(c, 716, 404, '#ffd166', '#8a5a30', 1.35, alt ? 5 : 10);
  flower(c, 640, 368, '#ff9f1c', '#8a5a30', 0.8);
  // pots row (diff: dots) + watering can (diff colour) + mushroom (diff appears)
  const pot = (x, col, dots) => {
    tri(c, x - 34, 452, x + 34, 452, x + 24, 520, col); tri(c, x - 34, 452, x - 24, 520, x + 24, 520, col);
    rect(c, x - 38, 440, 76, 16, col);
    if (dots) for (const [dx, dy] of [[-16, 478], [4, 490], [18, 472], [-4, 506]]) circle(c, x + dx, dy, 6, '#fff3d6');
    for (let i = -2; i <= 2; i++) leaf(c, x + i * 13, 442, 0.95, i * 0.45, i % 2 ? '#3e9b5f' : '#57b96e');
  };
  pot(140, '#c96f4a', false);
  pot(300, '#7d5ba6', !alt);
  pot(452, '#2ec4b6', true);
  // watering can
  const canCol = alt ? '#e63946' : '#6ecbff';
  rect(c, 608, 430, 64, 48, canCol);
  tri(c, 608, 440, 566, 410, 578, 402, canCol);
  c.strokeStyle = canCol; c.lineWidth = 9; c.beginPath(); c.arc(640, 428, 26, Math.PI, 0); c.stroke();
  circle(c, 640, 454, 10, 'rgba(255,255,255,.55)');
  if (alt) { // mushroom appears
    rect(c, 504, 508, 16, 26, '#fdf6e3');
    c.fillStyle = '#e63946'; c.beginPath(); c.arc(512, 510, 26, Math.PI, 0); c.fill();
    circle(c, 500, 498, 5, '#fff'); circle(c, 522, 492, 6, '#fff'); circle(c, 514, 504, 4, '#fff');
  } else {
    for (let i = 0; i < 5; i++) leaf(c, 496 + i * 9, 534, 0.55, (i - 2) * 0.4, '#57b96e');
  }
  // foreground grass + small flowers
  rect(c, 0, 540, W, 60, '#6fce82');
  const r2 = rng(5);
  for (let i = 0; i < 26; i++) flower(c, 20 + r2() * 760, 552 + r2() * 38, ['#fff', '#ffd166', '#ff7ab6'][(r2() * 3) | 0], '#ffb454', 0.32, 5);
}

const PAINTERS = [harbor, market, greenhouse];
export function drawScene(ctx, sceneIdx, alt) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  PAINTERS[sceneIdx](ctx, alt);
  ctx.restore();
}
