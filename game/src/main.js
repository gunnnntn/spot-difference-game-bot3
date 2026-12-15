// Twinlight Atelier — game state, loop, HUD, keyboard, screenshot poses.
import { PANEL_W, PANEL_H, SCENE_META, WRONG_PENALTY_SEC, HINTS_PER_SCENE, BASE_POINTS } from './config.js';
import { DIFFS } from './scenes.js';
import { drawPanel } from './render.js';
import { findDiff, alreadyFound, toPanel, clamp } from './input.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const cvL = $('cvL'), cvR = $('cvR');

const state = {
  sceneIdx: 0, diffs: DIFFS[0], found: new Set(), foundAt: new Map(),
  score: 0, streak: 0, bestStreak: 0, hints: HINTS_PER_SCENE, mistakes: 0,
  timeLeft: SCENE_META[0].timeSec, playing: true, won: false,
  hint: null, wrong: null, crosshair: { x: 400, y: 300, alt: false }, frozen: false,
};
let lastTickSec = -1;

function fmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  return `${(sec / 60) | 0}:${String(sec % 60).padStart(2, '0')}`;
}
function message(text, cls = '') {
  const m = $('message'); m.textContent = text; m.className = cls;
}
function syncHud() {
  const meta = SCENE_META[state.sceneIdx];
  $('sceneName').textContent = meta.name;
  $('sceneSub').textContent = meta.sub;
  $('remain').textContent = state.diffs.length - state.found.size;
  $('score').textContent = state.score;
  $('streak').textContent = '×' + state.streak;
  $('hintBtn').textContent = `💡 Hint (${state.hints})`;
  $('hintBtn').disabled = state.hints <= 0 || !state.playing;
  $('timerText').textContent = fmt(state.timeLeft);
  const bar = $('timerBar');
  bar.style.width = clamp((state.timeLeft / meta.timeSec) * 100, 0, 100) + '%';
  bar.className = state.timeLeft <= 20 ? 'low' : '';
  bar.id = 'timerBar';
}

function startScene(idx, keepScore = true) {
  state.sceneIdx = idx;
  state.diffs = DIFFS[idx];
  state.found = new Set(); state.foundAt = new Map();
  state.hints = HINTS_PER_SCENE; state.mistakes = 0; state.streak = 0;
  state.timeLeft = SCENE_META[idx].timeSec;
  state.playing = true; state.won = false;
  state.hint = null; state.wrong = null;
  if (!keepScore) state.score = 0;
  $('overlay').style.display = 'none';
  $('nextBtn').style.display = 'none';
  message(`Find ${state.diffs.length} differences. Click either painting.`);
  syncHud();
}

function starsFor() {
  if (state.mistakes === 0 && state.timeLeft > SCENE_META[state.sceneIdx].timeSec * 0.35) return 3;
  if (state.mistakes <= 2) return 2;
  return 1;
}
function winScene() {
  state.playing = false; state.won = true;
  const bonus = Math.round(state.timeLeft) * 2;
  state.score += bonus;
  const stars = starsFor();
  const last = state.sceneIdx === SCENE_META.length - 1;
  $('overlayTitle').textContent = last ? '🏆 Atelier mastered!' : 'Scene complete!';
  $('stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('overlayText').innerHTML =
    `All ${state.diffs.length} differences found · time bonus +${bonus}<br>` +
    `Score ${state.score} · best streak ×${state.bestStreak} · mistakes ${state.mistakes}`;
  $('overlayBtn').textContent = last ? 'Play again from Scene 1' : 'Next scene →';
  $('overlay').style.display = 'flex';
  $('nextBtn').style.display = last ? 'none' : 'inline-block';
  message('Every difference found. Beautiful eyes!', 'good');
  sfx.win(); syncHud();
}
function loseScene() {
  state.playing = false;
  const left = state.diffs.length - state.found.size;
  $('overlayTitle').textContent = '⏰ Time up!';
  $('stars').textContent = '☆☆☆';
  $('overlayText').innerHTML = `${left} difference${left === 1 ? '' : 's'} still hiding in ${SCENE_META[state.sceneIdx].name}.<br>Score ${state.score}`;
  $('overlayBtn').textContent = 'Try this scene again';
  $('overlay').style.display = 'flex';
  message('The twin kept its secrets this time.', 'bad');
  sfx.lose(); syncHud();
}

function guess(x, y, alt) {
  if (!state.playing) return 'idle';
  const hit = findDiff(state.diffs, state.found, x, y);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt.set(hit.id, performance.now());
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const pts = BASE_POINTS + (state.streak - 1) * 25;
    state.score += pts;
    if (state.hint && Math.hypot(state.hint.x - hit.x, state.hint.y - hit.y) < 90) state.hint = null;
    const left = state.diffs.length - state.found.size;
    message(`Found: ${hit.label}! +${pts}${left ? ` · ${left} to go` : ''}`, 'good');
    sfx.found(state.streak);
    syncHud();
    if (left === 0) winScene();
    return 'found';
  }
  if (alreadyFound(state.diffs, state.found, x, y)) {
    message('That one is already marked.', '');
    return 'already';
  }
  state.mistakes += 1; state.streak = 0;
  state.timeLeft = Math.max(0, state.timeLeft - WRONG_PENALTY_SEC);
  state.wrong = { x, y, alt, until: performance.now() + 650 };
  const wrap = alt ? $('wrapR') : $('wrapL');
  wrap.classList.remove('shake'); void wrap.offsetWidth; wrap.classList.add('shake');
  message(`Not there — −${WRONG_PENALTY_SEC}s. Trust the twin less.`, 'bad');
  sfx.wrong(); syncHud();
  if (state.timeLeft <= 0) loseScene();
  return 'wrong';
}

function useHint() {
  if (!state.playing || state.hints <= 0) return;
  const left = state.diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const d = left[(Math.random() * left.length) | 0];
  state.hints -= 1;
  state.hint = { x: d.x, y: d.y, until: performance.now() + 2600 };
  message('A golden ring hums near something…', '');
  sfx.hint(); syncHud();
}

for (const [cv, alt] of [[cvL, false], [cvR, true]]) {
  cv.addEventListener('pointerdown', (e) => {
    const p = toPanel(cv, e.clientX, e.clientY, PANEL_W, PANEL_H);
    state.crosshair = { x: p.x, y: p.y, alt };
    guess(p.x, p.y, alt);
  });
}
$('hintBtn').addEventListener('click', useHint);
$('restartBtn').addEventListener('click', () => startScene(state.sceneIdx));
$('nextBtn').addEventListener('click', () => startScene(Math.min(state.sceneIdx + 1, SCENE_META.length - 1)));
$('overlayBtn').addEventListener('click', () => {
  if (state.won && state.sceneIdx < SCENE_META.length - 1) startScene(state.sceneIdx + 1);
  else if (state.won) startScene(0, false);
  else startScene(state.sceneIdx);
});

window.addEventListener('keydown', (e) => {
  const step = e.shiftKey ? 42 : 18;
  const ch = state.crosshair;
  if (e.key === 'ArrowLeft') ch.x = clamp(ch.x - step, 0, PANEL_W);
  else if (e.key === 'ArrowRight') ch.x = clamp(ch.x + step, 0, PANEL_W);
  else if (e.key === 'ArrowUp') ch.y = clamp(ch.y - step, 0, PANEL_H);
  else if (e.key === 'ArrowDown') ch.y = clamp(ch.y + step, 0, PANEL_H);
  else if (e.key === 'Tab') { ch.alt = !ch.alt; e.preventDefault(); }
  else if (e.key === 'Enter' || e.key === ' ') { guess(ch.x, ch.y, ch.alt); e.preventDefault(); }
  else if (e.key === 'h' || e.key === 'H') useHint();
  else return;
  if (e.key.startsWith('Arrow')) e.preventDefault();
});

// Deterministic screenshot poses: ?shot=1 cover (market mid-game), 2 harbor,
// 3 greenhouse, 4 greenhouse victory. Timer frozen, markers settled.
function applyShot(n) {
  const poses = {
    1: { scene: 1, found: ['lantern', 'cat', 'balloon'], time: 104, score: 875, streak: 3, hints: 2, hintId: 'awning' },
    2: { scene: 0, found: ['sun', 'sail'], time: 96, score: 225, streak: 2, hints: 3 },
    3: { scene: 2, found: ['clock', 'rose', 'frog', 'pot'], time: 132, score: 1450, streak: 4, hints: 1 },
    4: { scene: 2, found: 'all', time: 87, score: 2380, streak: 10, hints: 1 },
  };
  const p = poses[n]; if (!p) return;
  startScene(p.scene, false);
  state.frozen = true;
  const ids = p.found === 'all' ? state.diffs.map((d) => d.id) : p.found;
  for (const id of ids) { state.found.add(id); state.foundAt.set(id, performance.now() - 5000); }
  state.timeLeft = p.time; state.score = p.score; state.streak = p.streak;
  state.bestStreak = p.streak; state.hints = p.hints;
  state.crosshair = { x: 400, y: 300, alt: false };
  if (p.hintId) {
    const d = state.diffs.find((x) => x.id === p.hintId);
    state.hint = { x: d.x, y: d.y, until: performance.now() + 60000 };
  }
  const left = state.diffs.length - state.found.size;
  if (p.found === 'all') { state.mistakes = 0; state.score = p.score - Math.round(p.time) * 2; winScene(); }
  else message(`Found so far ${state.found.size} — ${left} still hiding. Keep looking!`, 'good');
  syncHud();
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShot(Number(shot)); else startScene(0, false);

let prev = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
  if (state.playing && !state.frozen) {
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec !== lastTickSec) { lastTickSec = sec; if (sec <= 10 && sec > 0) sfx.tick(); syncHud(); }
    if (state.timeLeft <= 0) { state.timeLeft = 0; loseScene(); }
  }
  drawPanel(cvL, state, false, now);
  drawPanel(cvR, state, true, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hooks (also handy for curious players in devtools).
window.__twinlight = { state, guess, startScene, useHint, DIFFS };
