import { createCanvas, canvasToBlob } from './utils.js';

export function drawToCanvas(source, width, height, smoothing = 'high') {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = smoothing;
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Returns a canvas that holds the source rotated by 0/90/180/270 degrees. */
export function rotateSource(source, rotation = 0) {
  const deg = ((rotation % 360) + 360) % 360;
  if (deg === 0) return drawToCanvas(source, source.width, source.height);

  const swap = deg === 90 || deg === 270;
  const canvas = createCanvas(swap ? source.height : source.width, swap ? source.width : source.height);
  const ctx = canvas.getContext('2d');
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((deg * Math.PI) / 180);
  ctx.drawImage(source, -source.width / 2, -source.height / 2);
  return canvas;
}

export function cropCanvas(source, rect) {
  const x = Math.round(rect.x);
  const y = Math.round(rect.y);
  const w = Math.max(1, Math.round(rect.w));
  const h = Math.max(1, Math.round(rect.h));
  const canvas = createCanvas(w, h);
  canvas.getContext('2d').drawImage(source, x, y, w, h, 0, 0, w, h);
  return canvas;
}

export function resizeSource(source, width, height, method = 'smooth') {
  return drawToCanvas(source, width, height, method === 'sharp' ? 'low' : 'high');
}

function flatten(canvas, background) {
  const flat = createCanvas(canvas.width, canvas.height);
  const ctx = flat.getContext('2d');
  ctx.fillStyle = background || '#ffffff';
  ctx.fillRect(0, 0, flat.width, flat.height);
  ctx.drawImage(canvas, 0, 0);
  return flat;
}

/**
 * Encodes a canvas into a real file of the requested format.
 * Throws 'unsupported-format' when the browser cannot encode that format.
 */
export async function encodeCanvas(canvas, mime, quality, background) {
  const output = mime === 'image/jpeg' ? flatten(canvas, background) : canvas;
  const blob = await canvasToBlob(output, mime, quality);
  if (!blob || blob.type !== mime) throw new Error('unsupported-format');
  return { blob, canvas: output };
}
