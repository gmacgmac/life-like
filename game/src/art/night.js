// Evening and night outside (D110): the sky and everything under it darkens, and lamps make
// pools of warm light. Drawn over a scene and under its words and panels.

export function drawNight(ctx, view, dark, lamps = [], lampY = 0) {
  if (dark <= 0) return;
  ctx.save();
  ctx.fillStyle = `rgba(14, 20, 52, ${dark})`;
  ctx.fillRect(0, 0, view.width, view.height);
  // Light adds back where a lamp shines, so its pool is brightest when it is darkest.
  ctx.globalCompositeOperation = 'lighter';
  for (const x of lamps) {
    const glow = ctx.createRadialGradient(x, lampY, 6, x, lampY + 60, 190);
    glow.addColorStop(0, `rgba(255, 214, 140, ${dark * 0.55})`);
    glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, lampY + 60, 190, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
