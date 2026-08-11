import { roundRectPath } from './canvasUtils.js';

export const MAX_DIM = 2200;
export const MAX_SQUAD = 4;

const scriptPromises = {};
function loadScript(src) {
  if (scriptPromises[src]) return scriptPromises[src];
  scriptPromises[src] = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
  return scriptPromises[src];
}

let heicPromise = null;
export function loadHeic2Any() {
  if (typeof window !== 'undefined' && window.heic2any) return Promise.resolve();
  if (!heicPromise) {
    heicPromise = loadScript('https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js');
  }
  return heicPromise;
}

let qrPromise = null;
export function loadQrLib() {
  if (typeof window !== 'undefined' && window.qrcode) return Promise.resolve();
  if (!qrPromise) {
    qrPromise = loadScript('https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js').catch(() => {});
  }
  return qrPromise;
}

export function isHeic(file) {
  const t = (file.type || '').toLowerCase();
  const n = (file.name || '').toLowerCase();
  return t === 'image/heic' || t === 'image/heif' || n.endsWith('.heic') || n.endsWith('.heif');
}

function finishFromBitmap(bitmap) {
  const w = bitmap.width, h = bitmap.height;
  const scale = Math.min(1, MAX_DIM / Math.max(w, h));
  const cw = Math.max(1, Math.round(w * scale));
  const ch = Math.max(1, Math.round(h * scale));
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  canvas.getContext('2d').drawImage(bitmap, 0, 0, cw, ch);
  if (bitmap.close) bitmap.close();
  return { source: canvas, natW: cw, natH: ch, previewUrl: canvas.toDataURL('image/jpeg', 0.9) };
}

function finishFromImageEl(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const im = new Image();
    im.onload = () => {
      const w = im.naturalWidth, h = im.naturalHeight;
      const scale = Math.min(1, MAX_DIM / Math.max(w, h));
      const cw = Math.max(1, Math.round(w * scale));
      const ch = Math.max(1, Math.round(h * scale));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      canvas.getContext('2d').drawImage(im, 0, 0, cw, ch);
      resolve({ source: canvas, natW: cw, natH: ch, previewUrl: canvas.toDataURL('image/jpeg', 0.9) });
    };
    im.onerror = reject;
    im.src = url;
  });
}

/**
 * Load an image file (JPG/PNG/HEIC/HEIF) into a downscaled, orientation-correct
 * canvas source ready for cropping and canvas rendering.
 * Resolves to { source: HTMLCanvasElement, natW, natH, previewUrl }.
 */
export function loadImageFile(file) {
  const convert = isHeic(file)
    ? loadHeic2Any().then(() =>
        window.heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 }).then((res) =>
          Array.isArray(res) ? res[0] : res
        )
      )
    : Promise.resolve(file);

  return convert.then((blob) => {
    if (typeof window !== 'undefined' && window.createImageBitmap) {
      return createImageBitmap(blob, { imageOrientation: 'from-image' })
        .catch(() => createImageBitmap(blob))
        .then((bitmap) => finishFromBitmap(bitmap));
    }
    return finishFromImageEl(blob);
  });
}

/** Draw `source` into a `size`x`size` square using object-fit: cover, centered. */
export function coverCropDraw(ctx, source, natW, natH, dx, dy, size) {
  const s = Math.max(size / natW, size / natH);
  const dw = natW * s, dh = natH * s;
  const sx = (dw - size) / 2 / s;
  const sy = (dh - size) / 2 / s;
  const sSize = size / s;
  ctx.drawImage(source, sx, sy, sSize, sSize, dx, dy, size, size);
}

/** Given a manual crop state {zoom,left,top,s0,frame}, return the source-pixel crop window. */
export function getCropSourceRect(crop) {
  const s = crop.s0 * crop.zoom;
  const sx = (0 - crop.left) / s;
  const sy = (0 - crop.top) / s;
  const sSize = crop.frame / s;
  return { sx, sy, sSize };
}

export function drawQR(ctx, text, x, y, size) {
  if (typeof window === 'undefined' || !window.qrcode) return;
  try {
    const qr = window.qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    const cell = size / count;
    ctx.save();
    roundRectPath(ctx, x - 10, y - 10, size + 20, size + 20, 12);
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,.25)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#111111';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) ctx.fillRect(x + c * cell, y + r * cell, cell + 0.6, cell + 0.6);
      }
    }
    ctx.restore();
  } catch (e) {
    /* decorative — safe to skip on failure */
  }
}
