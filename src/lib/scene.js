import { hexToRgba } from './canvasUtils.js';

export function drawPalm(ctx, x, y, scale, flip, sway, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, scale);
  ctx.fillStyle = pal.ink;
  ctx.beginPath();
  ctx.moveTo(-4, 0);
  ctx.quadraticCurveTo(10, -40, 6, -92);
  ctx.lineTo(1, -92);
  ctx.quadraticCurveTo(3, -40, 4, 0);
  ctx.closePath();
  ctx.fill();

  const baseX = 6, baseY = -92;
  const fronds = 6;
  for (let i = 0; i < fronds; i++) {
    const a = (-0.9 + (i / (fronds - 1)) * 1.9) + sway;
    const len = 60 + (i % 2 === 0 ? 8 : 0);
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -10, len, 6);
    ctx.quadraticCurveTo(len * 0.55, 4, 0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

export function drawBird(ctx, x, y, s, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.quadraticCurveTo(-3, -4, 0, 0);
  ctx.quadraticCurveTo(3, -4, 6, 0);
  ctx.stroke();
  ctx.restore();
}

export function circularText(ctx, text, cx, cy, radius, startAngleDeg, dir, font, color, spacing = 1) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.translate(cx, cy);
  ctx.rotate((startAngleDeg * Math.PI) / 180);
  const t = dir === -1 ? text.split('').reverse().join('') : text;
  for (let i = 0; i < t.length; i++) {
    const w = ctx.measureText(t[i]).width * spacing;
    ctx.rotate((w / 2) / radius * dir);
    ctx.save();
    ctx.translate(0, -radius);
    if (dir === -1) ctx.rotate(Math.PI);
    ctx.fillText(t[i], 0, 0);
    ctx.restore();
    ctx.rotate((w / 2) / radius * dir);
  }
  ctx.restore();
}

export function drawScene(ctx, w, h, t, pal) {
  t = t || 0;
  const horizonY = h * 0.6;

  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  sky.addColorStop(0, pal.ink);
  sky.addColorStop(0.42, pal.dusk);
  sky.addColorStop(0.76, pal.coral);
  sky.addColorStop(1, pal.gold);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, horizonY + 2);

  const sea = ctx.createLinearGradient(0, horizonY, 0, h);
  sea.addColorStop(0, pal.seaTop);
  sea.addColorStop(0.18, pal.seaMid);
  sea.addColorStop(0.6, pal.seaDeep);
  sea.addColorStop(1, pal.ink);
  ctx.fillStyle = sea;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  const sunX = w * 0.5 + Math.sin(t * 0.00025) * w * 0.015;
  const sunY = horizonY - h * 0.015;
  const sunR = w * 0.115;

  const glow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR * 3.2);
  glow.addColorStop(0, hexToRgba(pal.gold, 0.55));
  glow.addColorStop(1, hexToRgba(pal.gold, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, w, horizonY);
  ctx.clip();
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunR);
  sunGrad.addColorStop(0, pal.paper);
  sunGrad.addColorStop(0.6, pal.gold);
  sunGrad.addColorStop(1, pal.coral);
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, w, h - horizonY);
  ctx.clip();
  const stripes = 9;
  for (let i = 0; i < stripes; i++) {
    const ry = horizonY + (i / stripes) * (h - horizonY) * 0.95 + 4;
    const rw = sunR * 2 * (1 - i / (stripes * 1.6));
    const jitter = Math.sin(t * 0.002 + i * 1.3) * rw * 0.12;
    const rh = 5 + i * 0.6;
    ctx.globalAlpha = 0.5 - i * 0.045;
    ctx.fillStyle = i % 2 === 0 ? pal.gold : pal.paper;
    ctx.fillRect(sunX - rw / 2 + jitter, ry, rw, rh);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(0, horizonY, w, h - horizonY);
  ctx.clip();
  for (let wv = 0; wv < 5; wv++) {
    const wy = horizonY + 14 + wv * ((h - horizonY) / 5.2);
    ctx.beginPath();
    ctx.strokeStyle = hexToRgba('#FFFFFF', 0.1 - wv * 0.012);
    ctx.lineWidth = 1.4;
    for (let x = 0; x <= w; x += 8) {
      const yy = wy + Math.sin(x * 0.02 + t * 0.0015 + wv) * 3;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.restore();

  drawBird(ctx, w * 0.24, h * 0.18, w * 0.012, pal);
  drawBird(ctx, w * 0.3, h * 0.15, w * 0.009, pal);

  const sway = Math.sin(t * 0.0012) * 0.05;
  drawPalm(ctx, w * 0.04, h * 1.0, (w / 900) * 1.5, false, sway, pal);
  drawPalm(ctx, w * 0.97, h * 1.02, (w / 900) * 1.75, true, -sway, pal);
}
