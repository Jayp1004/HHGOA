import { roundRectPath, hexToRgba, wrapText } from './canvasUtils.js';
import { drawScene, circularText } from './scene.js';
import { getCropSourceRect, coverCropDraw, drawQR } from './imageLoad.js';

function drawSquareCrop(ctx, img, crop, dx, dy, size, rounded) {
  const r = getCropSourceRect(crop);
  ctx.save();
  if (rounded) {
    roundRectPath(ctx, dx, dy, size, size, rounded);
    ctx.clip();
  }
  ctx.drawImage(img, r.sx, r.sy, r.sSize, r.sSize, dx, dy, size, size);
  ctx.restore();
}

/** Renders the PFP frame onto ctx.canvas (resized to 1200x1200). */
export function renderPFP(ctx, pal, img, crop) {
  const size = 1200;
  ctx.canvas.width = size;
  ctx.canvas.height = size;
  drawScene(ctx, size, size, 0, pal);

  const cx = size / 2, cy = size * 0.5, R = size * 0.355;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 46, 0, Math.PI * 2);
  ctx.arc(cx, cy, R + 8, 0, Math.PI * 2, true);
  ctx.closePath();
  const ringGrad = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
  ringGrad.addColorStop(0, pal.gold);
  ringGrad.addColorStop(1, pal.coral);
  ctx.fillStyle = ringGrad;
  ctx.fill('evenodd');
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 8, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = hexToRgba(pal.ink, 0.55);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R + 46, 0, Math.PI * 2);
  ctx.lineWidth = 3;
  ctx.strokeStyle = hexToRgba(pal.ink, 0.55);
  ctx.stroke();
  ctx.restore();

  circularText(ctx, 'HH GOA 2026 \u2022 HH GOA 2026 \u2022', cx, cy, R + 27, -90, 1, '700 30px Space Mono, monospace', pal.ink, 1.15);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.clip();
  drawSquareCrop(ctx, img, crop, cx - R, cy - R, R * 2, 0);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.lineWidth = 6;
  ctx.strokeStyle = pal.paper;
  ctx.stroke();
  ctx.restore();

  const plateY = size * 0.905;
  ctx.save();
  roundRectPath(ctx, cx - 190, plateY - 24, 380, 48, 24);
  ctx.fillStyle = hexToRgba(pal.ink, 0.72);
  ctx.fill();
  ctx.font = '700 22px Space Mono, monospace';
  ctx.fillStyle = pal.gold;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('28\u201331 OCT \u2022 GOA, INDIA', cx, plateY + 2);
  ctx.restore();
}

/** Renders the Builder ID card onto ctx.canvas (resized to 1080x1350). */
export function renderCard(ctx, pal, img, crop, fields) {
  const { name, role, fact, title, idCode } = fields;
  const W = 1080, H = 1350;
  ctx.canvas.width = W;
  ctx.canvas.height = H;

  ctx.save();
  roundRectPath(ctx, 0, 0, W, H, 40);
  ctx.clip();
  ctx.fillStyle = pal.paper;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  roundRectPath(ctx, 0, 0, W, H * 0.58, 0);
  ctx.clip();
  const sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = W;
  sceneCanvas.height = H * 0.7;
  drawScene(sceneCanvas.getContext('2d'), W, H * 0.7, 0, pal);
  ctx.drawImage(sceneCanvas, 0, 0);
  ctx.restore();

  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let nx = 30; nx < W; nx += 46) {
    ctx.beginPath();
    ctx.arc(nx, H * 0.58, 9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.globalCompositeOperation = 'source-over';

  ctx.font = '800 34px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = pal.paper;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('HH GOA', 46, 74);
  ctx.font = '700 34px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = pal.gold;
  ctx.fillText('2026', 46 + ctx.measureText('HH GOA ').width, 74);
  ctx.font = '700 18px Space Mono, monospace';
  ctx.fillStyle = hexToRgba(pal.paper, 0.85);
  ctx.textAlign = 'right';
  ctx.fillText('BUILDER PASS', W - 46, 60);
  ctx.fillText('28\u201331 OCT', W - 46, 84);

  const pSize = 380, px = W / 2 - pSize / 2, py = H * 0.58 - pSize * 0.62;
  ctx.save();
  ctx.translate(px + pSize / 2, py + pSize / 2);
  ctx.rotate((-2 * Math.PI) / 180);
  ctx.translate(-(px + pSize / 2), -(py + pSize / 2));
  roundRectPath(ctx, px - 10, py - 10, pSize + 20, pSize + 20, 22);
  ctx.fillStyle = pal.paper;
  ctx.shadowColor = 'rgba(0,0,0,.35)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 14;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  drawSquareCrop(ctx, img, crop, px, py, pSize, 14);
  roundRectPath(ctx, px, py, pSize, pSize, 14);
  ctx.lineWidth = 3;
  ctx.strokeStyle = hexToRgba(pal.ink, 0.25);
  ctx.stroke();
  ctx.restore();

  const displayName = (name || 'Builder').toUpperCase();
  const infoTop = py + pSize + 44;
  ctx.textAlign = 'center';
  ctx.font = '800 52px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = pal.ink;
  ctx.fillText(displayName, W / 2, infoTop, W - 100);

  if (role) {
    ctx.font = '700 20px Space Mono, monospace';
    const pillW = Math.min(W - 100, ctx.measureText(role.toUpperCase()).width + 56);
    roundRectPath(ctx, W / 2 - pillW / 2, infoTop + 22, pillW, 40, 20);
    ctx.fillStyle = pal.teal;
    ctx.fill();
    ctx.fillStyle = pal.paper;
    ctx.fillText(role.toUpperCase(), W / 2, infoTop + 48);
  }

  let y2 = infoTop + (role ? 100 : 50);
  if (fact) {
    ctx.font = 'italic 500 24px Sora, sans-serif';
    ctx.fillStyle = '#5b4a6b';
    y2 += wrapText(ctx, '\u201C' + fact + '\u201D', W / 2, y2, W - 160, 32, 'center') * 32;
    y2 += 14;
  } else {
    y2 += 10;
  }

  const badgeText = (title || 'Code Castaway').toUpperCase();
  ctx.font = '800 26px "Bricolage Grotesque", sans-serif';
  const tw = Math.min(W - 100, ctx.measureText(badgeText).width + 70);
  roundRectPath(ctx, W / 2 - tw / 2, y2, tw, 58, 29);
  const bGrad = ctx.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0);
  bGrad.addColorStop(0, pal.coral);
  bGrad.addColorStop(1, pal.gold);
  ctx.fillStyle = bGrad;
  ctx.fill();
  ctx.fillStyle = pal.ink;
  ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
  ctx.fillText(badgeText, W / 2, y2 + 38, tw - 40);

  ctx.font = '700 16px Space Mono, monospace';
  ctx.fillStyle = '#8a7a99';
  ctx.fillText('ID ' + (idCode || 'HHG26-0000'), W / 2, y2 + 92);

  drawQR(ctx, window.location.href, W - 118, H - 142, 96);

  ctx.textAlign = 'center';
  ctx.font = '700 15px Space Mono, monospace';
  ctx.fillStyle = '#8a7a99';
  ctx.fillText('GOA, INDIA \u2022 #FrameInGoa', W * 0.38, H - 58);
  ctx.fillText('SCAN TO MAKE YOURS', W * 0.38, H - 40);

  ctx.restore();
}

/** Renders the combined Squad frame onto ctx.canvas (resized to 1600x1000). */
export function renderSquad(ctx, pal, squadPhotos, team, squadTitle) {
  const W = 1600, H = 1000;
  ctx.canvas.width = W;
  ctx.canvas.height = H;
  drawScene(ctx, W, H, 0, pal);

  const n = squadPhotos.length;
  const d = n <= 2 ? 460 : n === 3 ? 400 : 340;
  const gap = d * 0.72;
  const totalWidth = d + (n - 1) * gap;
  const startX = W / 2 - totalWidth / 2 + d / 2;
  const centerY = H * 0.46;
  const yOff = [0, -14, 10, -12];

  for (let i = 0; i < n; i++) {
    const cx = startX + i * gap;
    const cy = centerY + yOff[i % yOff.length] * (d / 400);
    const R = d / 2;
    const p = squadPhotos[i];

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R + 7, 0, Math.PI * 2);
    ctx.fillStyle = pal.paper;
    ctx.shadowColor = 'rgba(0,0,0,.4)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();
    coverCropDraw(ctx, p.source, p.natW, p.natH, cx - R, cy - R, R * 2);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.lineWidth = 5;
    ctx.strokeStyle = pal.gold;
    ctx.stroke();
    ctx.restore();
  }

  const teamName = team || 'HH GOA 2026 CREW';
  const plateY = centerY + d * 0.62 + 60;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '800 44px "Bricolage Grotesque", sans-serif';
  ctx.fillStyle = pal.paper;
  ctx.fillText(teamName.toUpperCase(), W / 2, plateY, W - 160);

  const badgeText = (squadTitle || 'Beach Crew').toUpperCase();
  ctx.font = '800 24px "Bricolage Grotesque", sans-serif';
  const tw = Math.min(W - 140, ctx.measureText(badgeText).width + 66);
  roundRectPath(ctx, W / 2 - tw / 2, plateY + 30, tw, 52, 26);
  const bGrad = ctx.createLinearGradient(W / 2 - tw / 2, 0, W / 2 + tw / 2, 0);
  bGrad.addColorStop(0, pal.coral);
  bGrad.addColorStop(1, pal.gold);
  ctx.fillStyle = bGrad;
  ctx.fill();
  ctx.fillStyle = pal.ink;
  ctx.font = '800 22px "Bricolage Grotesque", sans-serif';
  ctx.fillText(badgeText, W / 2, plateY + 56, tw - 40);

  drawQR(ctx, window.location.href, W - 140, H - 150, 100);

  ctx.textAlign = 'left';
  ctx.font = '700 16px Space Mono, monospace';
  ctx.fillStyle = hexToRgba(pal.paper, 0.75);
  ctx.fillText('GOA, INDIA \u2022 28\u201331 OCT 2026', 40, H - 50);
  ctx.fillText('#FrameInGoa \u2022 SCAN TO MAKE YOURS', 40, H - 26);
}
