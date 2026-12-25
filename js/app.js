import {
  $, $$, formatBytes, baseName, sanitizeName,
  MAX_FILES, MAX_DIMENSION, FORMATS, nextFrame,
} from './utils.js';
import { validateFile, createItem, decodeFile, releaseSource } from './files.js';
import { rotateSource, cropCanvas, drawToCanvas, resizeSource, encodeCanvas } from './operations.js';
import { CropEditor } from './crop.js';

const TOOL_INFO = {
  compress: { title: 'Compress', desc: 'Perkecil ukuran file. Format asli dipertahankan.' },
  resize: { title: 'Resize', desc: 'Ubah dimensi gambar dalam piksel.' },
  crop: { title: 'Crop', desc: 'Potong bagian gambar yang dipilih.' },
  convert: { title: 'Convert', desc: 'Ubah format ke JPG, PNG, atau WebP.' },
};

const SUFFIX = {
  compress: 'compressed',
  resize: 'resized',
  crop: 'cropped',
  convert: 'converted',
};

const STATUS = {
  waiting: { label: 'Menunggu', icon: '○' },
  processing: { label: 'Memproses', icon: '◌' },
  completed: { label: 'Selesai', icon: '✓' },
  failed: { label: 'Gagal', icon: '!' },
};

const state = {
  tool: 'compress',
  items: [],
  selectedId: null,
  previewMode: 'compare',
  resizeRatio: 1,
  busy: false,
};

let cropItemId = null;
let cropToken = 0;

const els = {
  themeToggle: $('#theme-toggle'),
  themeLabel: $('#theme-label'),
  dropzone: $('#dropzone'),
  pickBtn: $('#pick-btn'),
  fileInput: $('#file-input'),
  alert: $('#alert'),
  workspace: $('#workspace'),
  workspaceTitle: $('#workspace-title'),
  workspaceDesc: $('#workspace-desc'),
  cropWrap: $('#crop-wrap'),
  cropCanvas: $('#crop-canvas'),
  compare: $('#compare'),
  imgBefore: $('#img-before'),
  imgAfter: $('#img-after'),
  compareRange: $('#compare-range'),
  compareDivider: $('#compare-divider'),
  previewBadge: $('#preview-badge'),
  toggleCropView: $('#toggle-crop-view'),
  previewMeta: $('#preview-meta'),
  downloadSelected: $('#download-selected'),
  busy: $('#busy'),
  queueSection: $('#queue-section'),
  queueCount: $('#queue-count'),
  queueList: $('#queue-list'),
  batchApply: $('#batch-apply'),
  downloadAll: $('#download-all'),
  clearAll: $('#clear-all'),
  compressQuality: $('#compress-quality'),
  compressQualityValue: $('#compress-quality-value'),
  compressPresets: $('#compress-presets'),
  compressApply: $('#compress-apply'),
  resizeWidth: $('#resize-width'),
  resizeHeight: $('#resize-height'),
  resizeLock: $('#resize-lock'),
  resizeMethod: $('#resize-method'),
  resizePresets: $('#resize-presets'),
  resizeInfo: $('#resize-info'),
  resizeApply: $('#resize-apply'),
  resizeReset: $('#resize-reset'),
  cropAspects: $('#crop-aspects'),
  cropRotate: $('#crop-rotate'),
  cropReset: $('#crop-reset'),
  cropApply: $('#crop-apply'),
  cropInfo: $('#crop-info'),
  convertFormat: $('#convert-format'),
  convertQuality: $('#convert-quality'),
  convertQualityValue: $('#convert-quality-value'),
  convertQualityRow: $('#convert-quality-row'),
  convertBg: $('#convert-bg'),
  convertBgRow: $('#convert-bg-row'),
  convertNote: $('#convert-note'),
  convertApply: $('#convert-apply'),
  resetSettings: $('#reset-settings'),
};

const crop = new CropEditor(els.cropCanvas, (selection) => {
  if (!selection) {
    els.cropInfo.textContent = '';
    return;
  }
  const rotationText = selection.rotation ? ` · Rotasi ${selection.rotation}°` : '';
  els.cropInfo.textContent = `Area crop: ${selection.rect.w} × ${selection.rect.h} px${rotationText}`;
});

function selectedItem() {
  return state.items.find((item) => item.id === state.selectedId) || null;
}

function showAlert(message, kind = 'info') {
  els.alert.textContent = message;
  els.alert.className = `alert alert-${kind}`;
  els.alert.hidden = false;
}

function hideAlert() {
  els.alert.hidden = true;
  els.alert.textContent = '';
}

/* ---------- Theme ---------- */

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  els.themeLabel.textContent = theme === 'dark' ? 'Mode terang' : 'Mode gelap';
  els.themeToggle.setAttribute('aria-pressed', String(theme === 'dark'));
  try {
    localStorage.setItem('pixelpress-theme', theme);
  } catch (error) {
    /* storage can be unavailable */
  }
}

function initTheme() {
  let stored = null;
  try {
    stored = localStorage.getItem('pixelpress-theme');
  } catch (error) {
    stored = null;
  }
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(stored || (prefersDark ? 'dark' : 'light'));
}

/* ---------- Files ---------- */

async function addFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) {
    showAlert('Tidak ada file yang dipilih. Pilih gambar JPG, PNG, atau WebP.', 'error');
    return;
  }

  const errors = [];
  for (const file of files) {
    if (state.items.length >= MAX_FILES) {
      errors.push(`Batas antrean ${MAX_FILES} file tercapai. Hapus beberapa file dulu.`);
      break;
    }
    const error = validateFile(file, state.items.length);
    if (error) {
      errors.push(error);
      continue;
    }
    const duplicate = state.items.some(
      (item) => item.file.name === file.name
        && item.file.size === file.size
        && item.file.lastModified === file.lastModified,
    );
    if (duplicate) {
      errors.push(`${file.name} sudah ada di antrean.`);
      continue;
    }
    try {
      const item = await createItem(file);
      state.items.push(item);
      if (!state.selectedId) {
        state.selectedId = item.id;
        resetItemControls(item);
      }
    } catch (error) {
      errors.push(error.message);
    }
  }

  if (errors.length) showAlert(errors.join(' '), 'error');
  else hideAlert();

  renderAll();
}

function releaseResult(item) {
  if (item.result) {
    URL.revokeObjectURL(item.result.url);
    item.result = null;
  }
}

function releaseItem(item) {
  URL.revokeObjectURL(item.url);
  releaseResult(item);
}

function removeItem(item) {
  if (state.busy) {
    showAlert('Proses sedang berjalan. Tunggu selesai sebelum menghapus file.', 'error');
    return;
  }
  const wasSelected = state.selectedId === item.id;
  releaseItem(item);
  state.items = state.items.filter((entry) => entry !== item);
  if (cropItemId === item.id) cropItemId = null;
  if (wasSelected) {
    state.selectedId = state.items.length ? state.items[0].id : null;
    const next = selectedItem();
    if (next) resetItemControls(next);
    state.previewMode = 'compare';
  }
  renderAll();
  if (!state.items.length) {
    showAlert('Gambar dihapus dari sesi. Unggah gambar baru untuk mulai lagi.', 'info');
  }
}

function clearAll() {
  if (state.busy) {
    showAlert('Proses sedang berjalan. Tunggu selesai sebelum menghapus.', 'error');
    return;
  }
  if (!state.items.length) return;
  const confirmed = window.confirm('Hapus semua gambar dari sesi ini? Hasil yang belum diunduh akan hilang.');
  if (!confirmed) return;
  for (const item of state.items) releaseItem(item);
  state.items = [];
  state.selectedId = null;
  cropItemId = null;
  state.previewMode = 'compare';
  renderAll();
  showAlert('Semua gambar dihapus dari sesi. Unggah gambar baru untuk mulai lagi.', 'info');
}

function selectItem(id) {
  if (state.selectedId === id) return;
  const item = state.items.find((entry) => entry.id === id);
  if (!item) return;
  state.selectedId = id;
  state.previewMode = state.tool === 'crop' ? 'crop' : 'compare';
  resetItemControls(item);
  renderAll();
}

function resetItemControls(item) {
  if (!item) return;
  els.resizeWidth.value = String(item.width);
  els.resizeHeight.value = String(item.height);
  state.resizeRatio = item.height ? item.width / item.height : 1;
  updateResizeInfo();
}

/* ---------- Crop editor sync ---------- */

function loadCropFor(item) {
  if (!item) return;
  if (cropItemId === item.id) return;
  cropItemId = item.id;
  const token = ++cropToken;
  const image = new Image();
  image.onload = () => {
    if (token !== cropToken || selectedItem() !== item) return;
    crop.setImage(image);
    els.cropInfo.textContent = '';
  };
  image.onerror = () => {
    if (token !== cropToken) return;
    cropItemId = null;
    showAlert('Gambar gagal dimuat untuk crop. Coba pilih gambar lain.', 'error');
  };
  image.src = item.url;
}

/* ---------- Rendering ---------- */

function renderAll() {
  renderWorkspace();
  renderQueue();
  renderPreview();
}

function renderWorkspace() {
  const hasItems = state.items.length > 0;
  els.workspace.hidden = !hasItems;
  const info = TOOL_INFO[state.tool];
  els.workspaceTitle.textContent = info.title;
  els.workspaceDesc.textContent = info.desc;
  els.batchApply.hidden = state.tool === 'crop';
  els.batchApply.textContent = 'Proses semua';

  $$('.tool-card').forEach((card) => {
    card.setAttribute('aria-pressed', String(card.dataset.tool === state.tool));
  });
  $$('.settings-panel').forEach((panel) => {
    panel.hidden = panel.dataset.panel !== state.tool;
  });

  if (hasItems && state.tool === 'crop' && state.previewMode === 'crop') {
    loadCropFor(selectedItem());
  }
}

function renderQueue() {
  els.queueSection.hidden = state.items.length === 0;
  els.queueCount.textContent = String(state.items.length);
  els.queueList.textContent = '';

  for (const item of state.items) {
    const li = document.createElement('li');
    li.className = `queue-item${item.id === state.selectedId ? ' selected' : ''}`;
    li.tabIndex = 0;
    li.dataset.id = String(item.id);
    if (item.id === state.selectedId) li.setAttribute('aria-current', 'true');

    const thumb = document.createElement('img');
    thumb.className = 'thumb';
    thumb.src = item.url;
    thumb.alt = '';
    thumb.loading = 'lazy';

    const info = document.createElement('div');
    info.className = 'queue-info';

    const name = document.createElement('p');
    name.className = 'queue-name';
    name.textContent = item.name;

    const meta = document.createElement('p');
    meta.className = 'queue-meta';
    const original = `${FORMATS[item.type].label} · ${formatBytes(item.size)} · ${item.width} × ${item.height} px`;
    meta.textContent = item.result
      ? `${original} → ${FORMATS[item.result.mime].label} · ${formatBytes(item.result.size)} · ${item.result.width} × ${item.result.height} px`
      : original;

    info.append(name, meta);

    if (item.error) {
      const error = document.createElement('p');
      error.className = 'queue-error';
      error.textContent = item.error;
      info.appendChild(error);
    }

    const statusInfo = STATUS[item.status] || STATUS.waiting;
    const status = document.createElement('span');
    status.className = `status status-${item.status}`;
    status.textContent = `${statusInfo.icon} ${statusInfo.label}`;

    const actions = document.createElement('div');
    actions.className = 'queue-item-actions';

    const downloadBtn = document.createElement('button');
    downloadBtn.type = 'button';
    downloadBtn.className = 'btn';
    downloadBtn.textContent = 'Unduh';
    downloadBtn.disabled = !item.result;
    downloadBtn.setAttribute('aria-label', `Unduh hasil ${item.name}`);
    downloadBtn.addEventListener('click', () => downloadItem(item));

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'btn ghost';
    removeBtn.textContent = 'Hapus';
    removeBtn.setAttribute('aria-label', `Hapus ${item.name} dari antrean`);
    removeBtn.addEventListener('click', () => removeItem(item));

    actions.append(downloadBtn, removeBtn);

    li.append(thumb, info, status, actions);
    li.addEventListener('click', (event) => {
      if (event.target.closest('button')) return;
      selectItem(item.id);
    });
    li.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        selectItem(item.id);
      }
    });
    els.queueList.appendChild(li);
  }

  const completed = state.items.filter((item) => item.result).length;
  els.downloadAll.disabled = completed === 0;
  els.clearAll.disabled = state.busy;
}

function renderPreview() {
  const item = selectedItem();
  const showCrop = Boolean(item) && state.tool === 'crop' && state.previewMode === 'crop';

  els.cropWrap.hidden = !showCrop;
  els.compare.hidden = showCrop || !item;
  if (!item) {
    els.previewMeta.textContent = '';
    els.downloadSelected.hidden = true;
    els.downloadSelected.disabled = true;
    els.toggleCropView.hidden = true;
    els.previewBadge.textContent = 'Asli';
    return;
  }

  if (showCrop) {
    els.previewBadge.textContent = 'Crop';
    requestAnimationFrame(() => crop.render());
  } else {
    els.imgBefore.src = item.url;
    els.imgBefore.alt = `Gambar asli ${item.name}`;
    if (item.result) {
      els.imgAfter.src = item.result.url;
      els.imgAfter.alt = `Gambar hasil ${item.name}`;
      els.compare.classList.remove('single');
      els.previewBadge.textContent = 'Sesudah';
    } else {
      els.imgAfter.removeAttribute('src');
      els.compare.classList.add('single');
      els.previewBadge.textContent = 'Asli';
    }
    syncCompare();
  }

  const canToggle = state.tool === 'crop' && Boolean(item.result);
  els.toggleCropView.hidden = !canToggle;
  els.toggleCropView.textContent = state.previewMode === 'crop' ? 'Lihat hasil' : 'Kembali ke crop';

  renderMeta(item);
}

function renderMeta(item) {
  els.previewMeta.textContent = '';
  const original = document.createElement('p');
  original.textContent = `Asli · ${FORMATS[item.type].label} · ${item.width} × ${item.height} px · ${formatBytes(item.size)}`;
  els.previewMeta.appendChild(original);

  if (item.result) {
    const result = document.createElement('p');
    result.className = 'strong';
    const saved = item.size ? Math.round((1 - item.result.size / item.size) * 100) : 0;
    const change = saved >= 0 ? `${saved}% lebih kecil` : `${Math.abs(saved)}% lebih besar`;
    result.textContent = `Hasil · ${FORMATS[item.result.mime].label} · ${item.result.width} × ${item.result.height} px · ${formatBytes(item.result.size)} · ${change}`;
    els.previewMeta.appendChild(result);

    if (item.result.size >= item.size) {
      const note = document.createElement('p');
      note.className = 'meta-note';
      note.textContent = 'Hasil tidak lebih kecil dari file asli. Coba kualitas lebih rendah, ukuran lebih kecil, atau format lain.';
      els.previewMeta.appendChild(note);
    }
  }

  els.downloadSelected.hidden = !item.result;
  els.downloadSelected.disabled = !item.result;
}

function syncCompare() {
  const value = Number(els.compareRange.value);
  els.imgAfter.style.clipPath = `inset(0 ${100 - value}% 0 0)`;
  els.compareDivider.style.left = `${value}%`;
}

/* ---------- Settings ---------- */

function setTool(tool) {
  if (!TOOL_INFO[tool]) return;
  state.tool = tool;
  state.previewMode = tool === 'crop' ? 'crop' : 'compare';
  if (!state.items.length) {
    showAlert('Unggah gambar dulu untuk memakai alat ini.', 'info');
  }
  renderAll();
}

function updateCompressQuality() {
  const value = Number(els.compressQuality.value);
  els.compressQualityValue.textContent = `${value}%`;
  $$('#compress-presets [data-quality]').forEach((button) => {
    const active = Number(button.dataset.quality) === value;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function updateResizeInfo() {
  const item = selectedItem();
  if (!item) {
    els.resizeInfo.textContent = '';
    return;
  }
  const width = Number(els.resizeWidth.value);
  const height = Number(els.resizeHeight.value);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 1 || height < 1) {
    els.resizeInfo.textContent = 'Masukkan lebar dan tinggi berupa angka positif.';
    return;
  }
  let text = `Hasil: ${Math.round(width)} × ${Math.round(height)} px (asli ${item.width} × ${item.height} px)`;
  if (width > item.width || height > item.height) text += ' · memperbesar gambar';
  els.resizeInfo.textContent = text;
}

function updateConvertControls() {
  const format = els.convertFormat.value;
  els.convertQualityRow.hidden = format === 'image/png';
  els.convertBgRow.hidden = format !== 'image/jpeg';
  els.convertQualityValue.textContent = `${els.convertQuality.value}%`;

  if (format === 'image/jpeg') {
    els.convertNote.textContent = 'JPG tidak mendukung transparansi. Area transparan akan diberi warna latar yang dipilih.';
  } else if (format === 'image/png') {
    els.convertNote.textContent = 'PNG mempertahankan transparansi. Pengaturan kualitas tidak dipakai untuk PNG.';
  } else {
    els.convertNote.textContent = 'WebP mendukung transparansi dan pengaturan kualitas.';
  }
}

function updateCropAspectActive(button) {
  $$('#crop-aspects .chip').forEach((chip) => {
    const active = chip === button;
    chip.classList.toggle('active', active);
    chip.setAttribute('aria-pressed', String(active));
  });
}

function resetSettings() {
  els.compressQuality.value = '70';
  updateCompressQuality();

  const item = selectedItem();
  if (item) {
    els.resizeWidth.value = String(item.width);
    els.resizeHeight.value = String(item.height);
    state.resizeRatio = item.height ? item.width / item.height : 1;
  }
  els.resizeLock.checked = true;
  els.resizeMethod.value = 'smooth';
  updateResizeInfo();

  if (crop.hasImage()) {
    crop.setAspect(null);
    crop.reset();
  }
  const freeButton = $('#crop-aspects [data-ratio="free"]');
  if (freeButton) updateCropAspectActive(freeButton);
  els.cropInfo.textContent = '';

  els.convertFormat.value = 'image/webp';
  els.convertQuality.value = '90';
  els.convertBg.value = '#ffffff';
  updateConvertControls();
  hideAlert();
}

/* ---------- Processing ---------- */

function readSettings() {
  switch (state.tool) {
    case 'compress': {
      const quality = Number(els.compressQuality.value);
      if (!(quality >= 10 && quality <= 100)) {
        throw new Error('Kualitas kompresi harus antara 10% dan 100%.');
      }
      return { type: 'compress', quality: quality / 100 };
    }
    case 'resize': {
      const width = Number(els.resizeWidth.value);
      const height = Number(els.resizeHeight.value);
      if (!Number.isInteger(width) || width < 1) {
        throw new Error('Lebar harus berupa angka bulat positif.');
      }
      if (!Number.isInteger(height) || height < 1) {
        throw new Error('Tinggi harus berupa angka bulat positif.');
      }
      if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
        throw new Error(`Ukuran maksimum ${MAX_DIMENSION} px per sisi.`);
      }
      return { type: 'resize', width, height, method: els.resizeMethod.value };
    }
    case 'crop': {
      const selection = crop.getSelection();
      if (!selection || selection.rect.w < 2 || selection.rect.h < 2) {
        throw new Error('Area crop terlalu kecil atau belum siap. Atur kotak crop di preview.');
      }
      return { type: 'crop', rect: selection.rect, rotation: selection.rotation };
    }
    case 'convert': {
      const mime = els.convertFormat.value;
      if (!FORMATS[mime]) throw new Error('Format output tidak didukung.');
      return {
        type: 'convert',
        mime,
        quality: Number(els.convertQuality.value) / 100,
        bg: els.convertBg.value,
      };
    }
    default:
      throw new Error('Alat tidak dikenal.');
  }
}

async function runOperation(item, settings) {
  const source = await decodeFile(item.file);
  try {
    let canvas;
    let mime = item.type;
    let quality;
    let background = '#ffffff';
    let width;
    let height;

    switch (settings.type) {
      case 'compress':
        canvas = drawToCanvas(source, source.width, source.height);
        quality = settings.quality;
        break;
      case 'resize':
        canvas = resizeSource(source, settings.width, settings.height, settings.method);
        quality = 0.92;
        break;
      case 'crop': {
        const rotated = rotateSource(source, settings.rotation);
        canvas = cropCanvas(rotated, settings.rect);
        quality = 0.92;
        break;
      }
      case 'convert':
        canvas = drawToCanvas(source, source.width, source.height);
        mime = settings.mime;
        quality = settings.quality;
        background = settings.bg;
        break;
      default:
        throw new Error('operation-unknown');
    }

    const encoded = await encodeCanvas(canvas, mime, quality, background);
    width = encoded.canvas.width;
    height = encoded.canvas.height;
    return { blob: encoded.blob, width, height, mime };
  } finally {
    releaseSource(source);
  }
}

function describeError(error) {
  const code = error && error.message;
  if (code === 'unsupported-format') return 'Browser ini tidak dapat mengodekan format tujuan. Coba format lain.';
  if (code === 'decode-failed') return 'File tidak dapat dibaca. File mungkin rusak atau formatnya tidak didukung browser.';
  if (code === 'encode-failed') return 'Encoding hasil gagal. Coba lagi atau ubah pengaturan.';
  return 'Proses gagal. Coba lagi atau gunakan gambar lain.';
}

async function applyTo(item, settings) {
  item.status = 'processing';
  item.error = null;
  renderQueue();

  try {
    const output = await runOperation(item, settings);
    if (!state.items.includes(item)) return;
    releaseResult(item);
    item.result = {
      blob: output.blob,
      url: URL.createObjectURL(output.blob),
      width: output.width,
      height: output.height,
      size: output.blob.size,
      mime: output.mime,
      suffix: SUFFIX[settings.type] || 'hasil',
    };
    item.status = 'completed';
  } catch (error) {
    item.status = 'failed';
    item.error = describeError(error);
    showAlert(`${item.name}: ${item.error}`, 'error');
  } finally {
    renderQueue();
    if (item.id === state.selectedId) {
      renderPreview();
      renderQueue();
    }
    await nextFrame();
  }
}

function setBusy(busy) {
  state.busy = busy;
  els.busy.hidden = !busy;
  $$('.apply-btn').forEach((button) => {
    button.disabled = busy;
  });
  els.batchApply.disabled = busy;
  els.clearAll.disabled = busy;
  els.downloadAll.disabled = busy || state.items.every((item) => !item.result);
}

async function processItems(items) {
  if (state.busy) return;
  if (!items.length) {
    showAlert('Tidak ada gambar untuk diproses. Unggah gambar dulu.', 'error');
    return;
  }

  let settings;
  try {
    settings = readSettings();
  } catch (error) {
    showAlert(error.message, 'error');
    return;
  }

  hideAlert();
  setBusy(true);
  try {
    for (const item of items) {
      if (!state.items.includes(item)) continue;
      await applyTo(item, settings);
    }
  } finally {
    setBusy(false);
    if (settings.type === 'crop') {
      state.previewMode = 'compare';
      renderPreview();
    }
  }
}

function applyCurrent() {
  const item = selectedItem();
  if (!item) {
    showAlert('Pilih gambar di antrean dulu.', 'error');
    return;
  }
  processItems([item]);
}

function processAll() {
  processItems(state.items.slice());
}

/* ---------- Download ---------- */

function resultFileName(item) {
  const ext = FORMATS[item.result.mime] ? FORMATS[item.result.mime].ext : 'png';
  return sanitizeName(`${baseName(item.name)}-${item.result.suffix || 'hasil'}.${ext}`);
}

function downloadItem(item) {
  if (!item || !item.result) {
    showAlert('Belum ada hasil untuk diunduh. Proses gambar dulu.', 'error');
    return;
  }
  const link = document.createElement('a');
  link.href = item.result.url;
  link.download = resultFileName(item);
  document.body.appendChild(link);
  link.click();
  link.remove();
}

async function downloadAll() {
  const done = state.items.filter((item) => item.result);
  if (!done.length) {
    showAlert('Belum ada hasil untuk diunduh. Proses gambar dulu.', 'error');
    return;
  }
  for (const item of done) {
    downloadItem(item);
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
}

/* ---------- Events ---------- */

function bindEvents() {
  els.themeToggle.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
  });

  els.pickBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    els.fileInput.click();
  });

  els.dropzone.addEventListener('click', (event) => {
    if (event.target.closest('button')) return;
    els.fileInput.click();
  });

  els.dropzone.addEventListener('keydown', (event) => {
    if (event.target !== els.dropzone) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      els.fileInput.click();
    }
  });

  els.fileInput.addEventListener('change', () => {
    addFiles(els.fileInput.files);
    els.fileInput.value = '';
  });

  els.dropzone.addEventListener('dragover', (event) => {
    event.preventDefault();
    els.dropzone.classList.add('dragging');
  });
  els.dropzone.addEventListener('dragleave', () => {
    els.dropzone.classList.remove('dragging');
  });
  els.dropzone.addEventListener('drop', (event) => {
    event.preventDefault();
    els.dropzone.classList.remove('dragging');
    addFiles(event.dataTransfer.files);
  });
  window.addEventListener('dragover', (event) => event.preventDefault());
  window.addEventListener('drop', (event) => event.preventDefault());

  $$('.tool-card').forEach((card) => {
    card.addEventListener('click', () => setTool(card.dataset.tool));
  });

  els.compareRange.addEventListener('input', syncCompare);
  els.toggleCropView.addEventListener('click', () => {
    state.previewMode = state.previewMode === 'crop' ? 'compare' : 'crop';
    renderPreview();
  });

  els.downloadSelected.addEventListener('click', () => downloadItem(selectedItem()));

  els.batchApply.addEventListener('click', processAll);
  els.downloadAll.addEventListener('click', downloadAll);
  els.clearAll.addEventListener('click', clearAll);
  els.resetSettings.addEventListener('click', resetSettings);

  /* Compress */
  els.compressQuality.addEventListener('input', updateCompressQuality);
  $$('#compress-presets [data-quality]').forEach((button) => {
    button.addEventListener('click', () => {
      els.compressQuality.value = button.dataset.quality;
      updateCompressQuality();
    });
  });
  els.compressApply.addEventListener('click', applyCurrent);

  /* Resize */
  els.resizeWidth.addEventListener('input', () => {
    if (els.resizeLock.checked) {
      const width = Number(els.resizeWidth.value);
      if (width > 0 && state.resizeRatio > 0) {
        els.resizeHeight.value = String(Math.max(1, Math.round(width / state.resizeRatio)));
      }
    }
    updateResizeInfo();
  });
  els.resizeHeight.addEventListener('input', () => {
    if (els.resizeLock.checked) {
      const height = Number(els.resizeHeight.value);
      if (height > 0 && state.resizeRatio > 0) {
        els.resizeWidth.value = String(Math.max(1, Math.round(height * state.resizeRatio)));
      }
    }
    updateResizeInfo();
  });
  els.resizeLock.addEventListener('change', () => {
    if (els.resizeLock.checked) {
      const width = Number(els.resizeWidth.value);
      const height = Number(els.resizeHeight.value);
      if (width > 0 && height > 0) state.resizeRatio = width / height;
    }
  });
  $$('#resize-presets [data-w]').forEach((button) => {
    button.addEventListener('click', () => {
      els.resizeWidth.value = button.dataset.w;
      els.resizeHeight.value = button.dataset.h;
      updateResizeInfo();
    });
  });
  els.resizeApply.addEventListener('click', applyCurrent);
  els.resizeReset.addEventListener('click', () => {
    const item = selectedItem();
    if (item) resetItemControls(item);
    els.resizeLock.checked = true;
    els.resizeMethod.value = 'smooth';
    updateResizeInfo();
  });

  /* Crop */
  $$('#crop-aspects [data-ratio]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!crop.hasImage()) {
        showAlert('Pilih gambar dulu untuk memakai crop.', 'error');
        return;
      }
      updateCropAspectActive(button);
      const value = button.dataset.ratio;
      crop.setAspect(value === 'free' ? null : Number(value));
    });
  });
  els.cropRotate.addEventListener('click', () => {
    if (!crop.hasImage()) return;
    crop.rotateBy90();
  });
  els.cropReset.addEventListener('click', () => {
    if (!crop.hasImage()) return;
    const freeButton = $('#crop-aspects [data-ratio="free"]');
    if (freeButton) updateCropAspectActive(freeButton);
    crop.setAspect(null);
    crop.reset();
  });
  els.cropApply.addEventListener('click', applyCurrent);

  /* Convert */
  els.convertFormat.addEventListener('change', updateConvertControls);
  els.convertQuality.addEventListener('input', updateConvertControls);
  els.convertApply.addEventListener('click', applyCurrent);
}

function init() {
  initTheme();
  bindEvents();
  updateCompressQuality();
  updateConvertControls();
  updateCropAspectActive($('#crop-aspects [data-ratio="free"]'));
  renderAll();
  if (state.tool === 'crop') loadCropFor(selectedItem());
}

init();
