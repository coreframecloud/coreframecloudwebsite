/**
 * A short "party paper" burst for a payment that went through (owner, 1 Dec
 * 2026). Dependency-free: one fixed canvas, ~90 paper bits in the brand
 * colours, ~1.2 s, then the canvas is removed. Nothing at all under
 * prefers-reduced-motion. Never blocks a click (pointer-events: none).
 */

const COLOURS = ["#101113", "#ffd43b", "#2f6be0", "#2a9d93", "#8fd3cb"];

export function confettiBurst(origin?: { x: number; y: number }): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = window.innerWidth;
  const h = window.innerHeight;
  c.width = w * dpr;
  c.height = h * dpr;
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = `position:fixed;inset:0;width:${w}px;height:${h}px;pointer-events:none;z-index:2147483000`;
  document.body.appendChild(c);
  const ctx = c.getContext("2d");
  if (!ctx) return void c.remove();
  ctx.scale(dpr, dpr);
  const ox = origin?.x ?? w / 2;
  const oy = origin?.y ?? h * 0.38;
  const bits = Array.from({ length: 90 }, () => {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.15;
    const v = 9 + Math.random() * 9;
    return {
      x: ox, y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
      r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.4,
      s: 5 + Math.random() * 5, col: COLOURS[(Math.random() * COLOURS.length) | 0],
    };
  });
  const DUR = 1200;
  const t0 = performance.now();
  // Positions are worked out from the elapsed time, not stepped per frame, so
  // a slow or busy tab drops frames without slowing the paper down.
  const frame = (t: number) => {
    const ms = t - t0;
    const k = ms / DUR;
    ctx.clearRect(0, 0, w, h);
    if (k >= 1) return void c.remove();
    const f = ms / 16.7; // in 60 fps frames
    const drag = (1 - Math.pow(0.97, f)) / 0.03; // distance factor with 3% air drag a frame
    ctx.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
    for (const b of bits) {
      const x = b.x + b.vx * drag;
      const y = b.y + b.vy * drag + 0.16 * f * f * 0.6;
      const r = b.r + b.vr * f;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      ctx.fillStyle = b.col;
      ctx.fillRect(-b.s / 2, -b.s / 4, b.s, (b.s / 2) * Math.abs(Math.cos(r * 2)) + 1);
      ctx.restore();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
