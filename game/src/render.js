// Frame rendering: scene picture + found markers + hint pulse + crosshair.
import { drawScene } from './scenes.js';

function marker(c, d, now, foundAt) {
  const age = Math.min(1, (now - foundAt) / 380);
  const pop = 1 + Math.sin(age * Math.PI) * 0.45 * (1 - age);
  const r = Math.max(30, d.r * 0.82) * pop;
  c.save();
  c.strokeStyle = '#22e07a'; c.lineWidth = 7;
  c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 6;
  c.beginPath(); c.arc(d.x, d.y, r, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.5;
  c.beginPath(); c.arc(d.x, d.y, r + 6, 0, 7); c.stroke();
  // check badge
  c.fillStyle = '#22e07a';
  c.beginPath(); c.arc(d.x + r * 0.72, d.y - r * 0.72, 15, 0, 7); c.fill();
  c.strokeStyle = '#07331a'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(d.x + r * 0.72 - 7, d.y - r * 0.72);
  c.lineTo(d.x + r * 0.72 - 2, d.y - r * 0.72 + 6);
  c.lineTo(d.x + r * 0.72 + 8, d.y - r * 0.72 - 6);
  c.stroke();
  c.restore();
}

export function drawPanel(canvas, state, alt, now) {
  const c = canvas.getContext('2d');
  drawScene(c, state.sceneIdx, alt);
  for (const d of state.diffs) {
    if (state.found.has(d.id)) marker(c, d, now, state.foundAt.get(d.id) || 0);
  }
  if (state.hint && now < state.hint.until) {
    const t = (now % 900) / 900;
    const r = 46 + Math.sin(t * Math.PI * 2) * 12;
    c.save();
    c.strokeStyle = '#ffd166'; c.lineWidth = 6; c.setLineDash([14, 10]);
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 8;
    c.beginPath(); c.arc(state.hint.x, state.hint.y, r + 26, 0, 7); c.stroke();
    c.restore();
  }
  if (state.wrong && now < state.wrong.until && state.wrong.alt === alt) {
    const { x, y } = state.wrong;
    c.save();
    c.strokeStyle = '#ff4757'; c.lineWidth = 8; c.lineCap = 'round';
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6;
    c.beginPath();
    c.moveTo(x - 18, y - 18); c.lineTo(x + 18, y + 18);
    c.moveTo(x + 18, y - 18); c.lineTo(x - 18, y + 18);
    c.stroke(); c.restore();
  }
  if (state.crosshair && state.crosshair.alt === alt && state.playing) {
    const { x, y } = state.crosshair;
    c.save();
    c.strokeStyle = '#ffffff'; c.lineWidth = 3;
    c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 4;
    c.beginPath(); c.arc(x, y, 24, 0, 7); c.stroke();
    c.beginPath();
    c.moveTo(x - 34, y); c.lineTo(x - 12, y); c.moveTo(x + 12, y); c.lineTo(x + 34, y);
    c.moveTo(x, y - 34); c.lineTo(x, y - 12); c.moveTo(x, y + 12); c.lineTo(x, y + 34);
    c.stroke(); c.restore();
  }
}
