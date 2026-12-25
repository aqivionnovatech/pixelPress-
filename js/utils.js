export const MAX_FILE_SIZE = 25 * 1024 * 1024;
export const MAX_FILES = 20;
export const MAX_DIMENSION = 8192;

export const FORMATS = {
  'image/jpeg': { label: 'JPG', ext: 'jpg' },
  'image/png': { label: 'PNG', ext: 'png' },
  'image/webp': { label: 'WebP', ext: 'webp' },
};

export function $(selector, root = document) {
  return root.querySelector(selector);
}

export function $$(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function baseName(name) {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(0, dot) : name;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function createCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

export function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('encode-failed'));
    }, type, quality);
  });
}

export function sanitizeName(name) {
  return name.replace(/[\\/:*?"<>|]+/g, '-').trim() || 'gambar';
}

export function nextFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => setTimeout(resolve, 0));
  });
}
