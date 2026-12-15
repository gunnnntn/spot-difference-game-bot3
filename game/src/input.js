// Pure hit-testing (unit-testable in Node) + pointer coordinate mapping.
export function findDiff(diffs, foundIds, x, y) {
  let best = null, bestDist = Infinity;
  for (const d of diffs) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}
export function alreadyFound(diffs, foundIds, x, y) {
  return diffs.some((d) => foundIds.has(d.id) && Math.hypot(x - d.x, y - d.y) <= d.r);
}
// Map a pointer event on a canvas to panel-logical coordinates.
export function toPanel(canvas, clientX, clientY, panelW, panelH) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((clientX - r.left) / r.width) * panelW,
    y: ((clientY - r.top) / r.height) * panelH,
  };
}
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
