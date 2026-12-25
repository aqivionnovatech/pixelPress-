import { clamp } from './utils.js';
import { rotateSource } from './operations.js';

const HANDLE = 7; // half size of a drawn handle, CSS px
const HIT = 16; // hit radius for a corner, CSS px
const MIN_SIZE = 16; // minimum crop size, image px
const PAD = 14; // space around the image, CSS px

export class CropEditor {
  constructor(canvas, onChange) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onChange = onChange || (() => {});
    this.source = null;
    this.rotated = null;
    this.rotation = 0;
    this.aspect = null;
    this.rect = null;
    this.layout = { scale: 1, ox: 0, oy: 0, dpr: 1, cssW: 1, cssH: 1 };
    this.drag = null;

    canvas.addEventListener('pointerdown', (event) => this.onDown(event));
    canvas.addEventListener('pointermove', (event) => this.onMove(event));
    canvas.addEventListener('pointerup', (event) => this.onUp(event));
    canvas.addEventListener('pointercancel', (event) => this.onUp(event));

    this.resizeObserver = new ResizeObserver(() => this.render());
    this.resizeObserver.observe(canvas);
  }

  setImage(source) {
    this.source = source;
    this.rotation = 0;
    this.aspect = null;
    this.rotated = null;
    this.rect = null;
    this.resetRect();
  }

  hasImage() {
    return Boolean(this.source);
  }

  rotatedDimensions() {
    const source = this.ensureRotated();
    return { width: source.width, height: source.height };
  }

  ensureRotated() {
    if (!this.rotated) {
      this.rotated = rotateSource(this.source, this.rotation);
    }
    return this.rotated;
  }

  setRotation(degrees) {
    if (!this.source) return;
    this.rotation = ((degrees % 360) + 360) % 360;
    this.rotated = null;
    this.rect = null;
    this.resetRect();
  }

  rotateBy90() {
    this.setRotation(this.rotation + 90);
  }

  setAspect(aspect) {
    this.aspect = aspect || null;
    if (!this.source) return;
    const { width: imgW, height: imgH } = this.rotatedDimensions();
    if (!this.aspect) {
      this.render();
      this.notify();
      return;
    }
    const old = this.rect || { x: 0, y: 0, w: imgW, h: imgH };
    const centerX = old.x + old.w / 2;
    const centerY = old.y + old.h / 2;
    let w = Math.max(MIN_SIZE, old.w);
    let h = w / this.aspect;
    if (h > imgH) {
      h = imgH;
      w = h * this.aspect;
    }
    if (w > imgW) {
      w = imgW;
      h = w / this.aspect;
    }
    this.rect = {
      x: clamp(centerX - w / 2, 0, imgW - w),
      y: clamp(centerY - h / 2, 0, imgH - h),
      w,
      h,
    };
    this.render();
    this.notify();
  }

  reset() {
    if (!this.source) return;
    this.rotation = 0;
    this.rotated = null;
    this.rect = null;
    this.resetRect();
  }

  resetRect() {
    if (!this.source) return;
    const { width, height } = this.rotatedDimensions();
    this.rect = { x: 0, y: 0, w: width, h: height };
    if (this.aspect) this.applyAspectFull();
    this.render();
    this.notify();
  }

  applyAspectFull() {
    const { width: imgW, height: imgH } = this.rotatedDimensions();
    let w = imgW;
    let h = w / this.aspect;
    if (h > imgH) {
      h = imgH;
      w = h * this.aspect;
    }
    this.rect = { x: (imgW - w) / 2, y: (imgH - h) / 2, w, h };
  }

  getSelection() {
    if (!this.rect) return null;
    return {
      rect: {
        x: Math.round(this.rect.x),
        y: Math.round(this.rect.y),
        w: Math.max(1, Math.round(this.rect.w)),
        h: Math.max(1, Math.round(this.rect.h)),
      },
      rotation: this.rotation,
    };
  }

  notify() {
    this.onChange(this.getSelection());
  }

  toImagePoint(event) {
    const bounds = this.canvas.getBoundingClientRect();
    const { scale, ox, oy } = this.layout;
    return {
      x: (event.clientX - bounds.left - ox) / scale,
      y: (event.clientY - bounds.top - oy) / scale,
    };
  }

  toDisplayRect(rect) {
    const { scale, ox, oy } = this.layout;
    return {
      x: ox + rect.x * scale,
      y: oy + rect.y * scale,
      w: rect.w * scale,
      h: rect.h * scale,
    };
  }

  handlePoints(displayRect) {
    const { x, y, w, h } = displayRect;
    return [
      [x, y],
      [x + w, y],
      [x, y + h],
      [x + w, y + h],
    ];
  }

  clampRect() {
    if (!this.rect) return;
    const { width: imgW, height: imgH } = this.rotatedDimensions();
    const rect = this.rect;
    rect.w = clamp(rect.w, MIN_SIZE, imgW);
    rect.h = clamp(rect.h, MIN_SIZE, imgH);
    rect.x = clamp(rect.x, 0, imgW - rect.w);
    rect.y = clamp(rect.y, 0, imgH - rect.h);
  }

  onDown(event) {
    if (!this.source || !this.rect) return;
    event.preventDefault();
    this.canvas.setPointerCapture(event.pointerId);
    const point = this.toImagePoint(event);
    const rect = this.rect;
    const tolerance = HIT / this.layout.scale;
    const corners = [
      { name: 'nw', x: rect.x, y: rect.y },
      { name: 'ne', x: rect.x + rect.w, y: rect.y },
      { name: 'sw', x: rect.x, y: rect.y + rect.h },
      { name: 'se', x: rect.x + rect.w, y: rect.y + rect.h },
    ];
    const corner = corners.find(
      (item) => Math.abs(item.x - point.x) <= tolerance && Math.abs(item.y - point.y) <= tolerance,
    );
    if (corner) {
      this.drag = { mode: 'resize', corner: corner.name };
    } else if (
      point.x >= rect.x && point.x <= rect.x + rect.w &&
      point.y >= rect.y && point.y <= rect.y + rect.h
    ) {
      this.drag = {
        mode: 'move',
        start: point,
        rect: { x: rect.x, y: rect.y, w: rect.w, h: rect.h },
      };
    } else {
      this.drag = null;
    }
  }

  onMove(event) {
    if (!this.source) return;
    if (!this.drag) {
      this.updateCursor(event);
      return;
    }
    event.preventDefault();
    const point = this.toImagePoint(event);

    if (this.drag.mode === 'move') {
      this.rect = {
        x: this.drag.rect.x + (point.x - this.drag.start.x),
        y: this.drag.rect.y + (point.y - this.drag.start.y),
        w: this.drag.rect.w,
        h: this.drag.rect.h,
      };
    } else {
      this.resizeFromCorner(this.drag.corner, point);
    }

    this.clampRect();
    this.render();
    this.notify();
  }

  onUp(event) {
    if (this.drag) {
      this.drag = null;
      this.render();
    }
    if (this.canvas.hasPointerCapture?.(event.pointerId)) {
      this.canvas.releasePointerCapture(event.pointerId);
    }
  }

  updateCursor(event) {
    if (!this.rect) return;
    const point = this.toImagePoint(event);
    const tolerance = HIT / this.layout.scale;
    const rect = this.rect;
    const near = (x, y) => Math.abs(point.x - x) <= tolerance && Math.abs(point.y - y) <= tolerance;
    let cursor = 'crosshair';
    if (near(rect.x, rect.y)) cursor = 'nwse-resize';
    else if (near(rect.x + rect.w, rect.y)) cursor = 'nesw-resize';
    else if (near(rect.x, rect.y + rect.h)) cursor = 'nesw-resize';
    else if (near(rect.x + rect.w, rect.y + rect.h)) cursor = 'nwse-resize';
    else if (
      point.x >= rect.x && point.x <= rect.x + rect.w &&
      point.y >= rect.y && point.y <= rect.y + rect.h
    ) cursor = 'move';
    this.canvas.style.cursor = cursor;
  }

  resizeFromCorner(corner, point) {
    const { width: imgW, height: imgH } = this.rotatedDimensions();
    const x0 = this.rect ? this.rect.x : 0;
    const y0 = this.rect ? this.rect.y : 0;
    const w0 = this.rect ? this.rect.w : imgW;
    const h0 = this.rect ? this.rect.h : imgH;

    // Anchor is the corner opposite to the one being dragged.
    const anchorX = corner.includes('w') ? x0 + w0 : x0;
    const anchorY = corner.includes('n') ? y0 + h0 : y0;
    const dirX = corner.includes('w') ? -1 : 1;
    const dirY = corner.includes('n') ? -1 : 1;
    const maxW = dirX > 0 ? imgW - anchorX : anchorX;
    const maxH = dirY > 0 ? imgH - anchorY : anchorY;

    let w = clamp(Math.abs(point.x - anchorX), MIN_SIZE, maxW);
    let h = clamp(Math.abs(point.y - anchorY), MIN_SIZE, maxH);

    if (this.aspect) {
      if (w / h > this.aspect) w = h * this.aspect;
      else h = w / this.aspect;
      if (w > maxW) {
        w = maxW;
        h = w / this.aspect;
      }
      if (h > maxH) {
        h = maxH;
        w = h * this.aspect;
      }
      if (w < MIN_SIZE) {
        w = MIN_SIZE;
        h = w / this.aspect;
      }
      if (h < MIN_SIZE) {
        h = MIN_SIZE;
        w = h * this.aspect;
      }
    }

    this.rect = {
      x: dirX > 0 ? anchorX : anchorX - w,
      y: dirY > 0 ? anchorY : anchorY - h,
      w,
      h,
    };
  }

  render() {
    const canvas = this.canvas;
    const dpr = window.devicePixelRatio || 1;
    const cssW = Math.max(1, Math.round(canvas.clientWidth));
    const cssH = Math.max(1, Math.round(canvas.clientHeight));
    const pixelW = Math.max(1, Math.round(cssW * dpr));
    const pixelH = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== pixelW || canvas.height !== pixelH) {
      canvas.width = pixelW;
      canvas.height = pixelH;
    }

    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!this.source) return;

    const rotated = this.ensureRotated();
    const scale = Math.min(
      (cssW - PAD * 2) / rotated.width,
      (cssH - PAD * 2) / rotated.height,
    );
    const ox = (cssW - rotated.width * scale) / 2;
    const oy = (cssH - rotated.height * scale) / 2;
    this.layout = { scale, ox, oy, dpr, cssW, cssH };

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.drawImage(rotated, ox, oy, rotated.width * scale, rotated.height * scale);

    if (!this.rect) return;
    const r = this.toDisplayRect(this.rect);

    // Dim the area outside the crop selection.
    ctx.save();
    ctx.fillStyle = 'rgba(8, 10, 18, 0.55)';
    ctx.beginPath();
    ctx.rect(ox, oy, rotated.width * scale, rotated.height * scale);
    ctx.rect(r.x, r.y, r.w, r.h);
    ctx.fill('evenodd');
    ctx.restore();

    ctx.strokeStyle = '#8b7dff';
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 3; i += 1) {
      const gx = r.x + (r.w * i) / 3;
      const gy = r.y + (r.h * i) / 3;
      ctx.beginPath();
      ctx.moveTo(gx, r.y);
      ctx.lineTo(gx, r.y + r.h);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(r.x, gy);
      ctx.lineTo(r.x + r.w, gy);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#5b4bdb';
    for (const [hx, hy] of this.handlePoints(r)) {
      ctx.beginPath();
      ctx.rect(hx - HANDLE, hy - HANDLE, HANDLE * 2, HANDLE * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}
