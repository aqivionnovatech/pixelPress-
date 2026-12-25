import { FORMATS, MAX_FILE_SIZE, MAX_FILES, formatBytes } from './utils.js';

let nextId = 1;

/** Returns an error message, or null when the file is valid. */
export function validateFile(file, currentCount) {
  if (!file) return 'Belum ada file yang dipilih.';
  if (currentCount >= MAX_FILES) {
    return `Paling banyak ${MAX_FILES} file. Hapus beberapa file dulu.`;
  }
  if (!FORMATS[file.type]) {
    return `${file.name} tidak bisa dipakai: format tidak didukung. Gunakan JPG, PNG, atau WebP.`;
  }
  if (file.size === 0) {
    return `${file.name} tidak bisa dipakai: file kosong atau rusak.`;
  }
  if (file.size > MAX_FILE_SIZE) {
    return `${file.name} tidak bisa dipakai: ukuran ${formatBytes(file.size)}, lebih besar dari batas ${formatBytes(MAX_FILE_SIZE)}.`;
  }
  return null;
}

/**
 * Decodes a file into something drawable: ImageBitmap where supported,
 * otherwise an HTMLImageElement.
 */
export async function decodeFile(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch (error) {
      // Fall through to the image element path.
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('decode-failed'));
    };
    img.src = url;
  });
}

export function releaseSource(source) {
  if (!source) return;
  if (typeof source.close === 'function') source.close();
}

export async function createItem(file) {
  let source;
  try {
    source = await decodeFile(file);
  } catch (error) {
    throw new Error(`${file.name}: file tidak bisa dibaca. File mungkin rusak atau formatnya tidak didukung browser ini.`);
  }
  const width = source.width;
  const height = source.height;
  releaseSource(source);

  return {
    id: nextId++,
    file,
    name: file.name,
    size: file.size,
    type: file.type,
    width,
    height,
    url: URL.createObjectURL(file),
    status: 'waiting',
    error: null,
    result: null,
  };
}
