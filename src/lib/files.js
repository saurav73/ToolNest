/* File helpers for the image and PDF tools. Everything is local:
   files are read into browser memory and never uploaded anywhere. */

/** Human-friendly byte size, e.g. 1536 -> "1.5 KB". */
export function formatBytes(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${(bytes / 1024 ** i).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

/** Trigger a browser download for a Blob. */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/**
 * Resolve once at least `ms` has elapsed since `start` (a Date.now()
 * timestamp). Client-side processing is often near-instant; this keeps
 * the animated processing state visible for a brief, honest moment so
 * users can actually perceive it. It never adds a fake long delay.
 */
export async function holdAtLeast(start, ms = 600) {
  const remaining = ms - (Date.now() - start);
  if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));
}

/** Replace a file name's extension, e.g. ("photo.jpg", "png") -> "photo.png". */
export function swapExt(name, ext) {
  const base = name.replace(/\.[^.]+$/, '');
  return `${base}.${ext}`;
}

const SVG_UNIT_PX = { px: 1, pt: 96 / 72, pc: 16, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 };

function svgAttr(tag, name) {
  const m = tag.match(new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[1] ?? m[2]) : null;
}

function svgLengthPx(value) {
  if (!value) return null;
  const m = String(value).trim().match(/^(\d*\.?\d+)\s*(px|pt|pc|mm|cm|in)?$/i);
  if (!m) return null; // percentages and em/rem have no fixed pixel size
  const px = parseFloat(m[1]) * (SVG_UNIT_PX[(m[2] || 'px').toLowerCase()] || 1);
  return px > 0 ? px : null;
}

/**
 * Work out the pixel size an SVG should be rasterized at. Many SVGs carry
 * only a viewBox, and browsers then report a tiny default size (often
 * 300x150), which would make a blurry PNG out of a crisp vector. Vectors
 * scale for free, so render at 1024px on the longest side, or the SVG's
 * own size when that is larger, capped at 4096px to bound canvas memory.
 * Returns null when the text has no <svg> root.
 */
export function svgRasterSize(text) {
  const tagMatch = String(text || '').match(/<svg\b[^>]*>/i);
  if (!tagMatch) return null;
  const tag = tagMatch[0];
  let w = svgLengthPx(svgAttr(tag, 'width'));
  let h = svgLengthPx(svgAttr(tag, 'height'));
  const vb = (svgAttr(tag, 'viewBox') || '').trim().split(/[\s,]+/).map(Number);
  const vbW = vb.length === 4 && vb[2] > 0 ? vb[2] : null;
  const vbH = vb.length === 4 && vb[3] > 0 ? vb[3] : null;
  if (w && !h && vbW && vbH) h = (w * vbH) / vbW;
  if (h && !w && vbW && vbH) w = (h * vbW) / vbH;
  if (!w || !h) { w = vbW; h = vbH; }
  if (!w || !h) { w = 1024; h = 1024; }
  const longest = Math.max(w, h);
  const scale = longest < 1024 ? 1024 / longest : longest > 4096 ? 4096 / longest : 1;
  return {
    width: Math.max(1, Math.round(w * scale)),
    height: Math.max(1, Math.round(h * scale)),
    viewBox: vbW && vbH ? `${vb[0]} ${vb[1]} ${vb[2]} ${vb[3]}` : `0 0 ${w} ${h}`,
  };
}

/** True for SVG files (vector logos and icons). */
export function isSvgFile(file) {
  return (file && file.type === 'image/svg+xml') || /\.svg$/i.test((file && file.name) || '');
}

/**
 * Rewrite an SVG's root width/height (adding a viewBox when missing) so the
 * browser rasterizes it at the size from svgRasterSize instead of a tiny
 * default. Loaded through an <img>, SVG scripts never run and external
 * references stay blocked, so this stays safe and fully local.
 */
export async function svgFileToRasterBlob(file) {
  const text = await file.text();
  const size = svgRasterSize(text);
  if (!size) return file;
  const rewritten = text.replace(/<svg\b[^>]*>/i, (tag) => {
    let out = tag
      .replace(/\bwidth\s*=\s*(?:"[^"]*"|'[^']*')/i, '')
      .replace(/\bheight\s*=\s*(?:"[^"]*"|'[^']*')/i, '');
    if (!/\bviewBox\s*=/i.test(out)) out = out.replace(/<svg\b/i, `<svg viewBox="${size.viewBox}"`);
    return out.replace(/<svg\b/i, `<svg width="${size.width}" height="${size.height}"`);
  });
  return new Blob([rewritten], { type: 'image/svg+xml' });
}

/** Load an image file into an HTMLImageElement. Caller should revoke `url` when done. */
export async function loadImageFromFile(file) {
  const source = isSvgFile(file) ? await svgFileToRasterBlob(file).catch(() => file) : file;
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(source);
    const img = new Image();
    img.onload = () => resolve({ img, url });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file could not be read as an image.'));
    };
    img.src = url;
  });
}

/** Draw an image to a canvas at the given size and return the canvas. */
export function imageToCanvas(img, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0, width, height);
  return canvas;
}

/** Canvas to Blob as a promise (quality applies to JPEG and WebP). */
export function canvasToBlob(canvas, type = 'image/png', quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('The image could not be encoded.'))),
      type,
      quality,
    );
  });
}

/** True for HEIC/HEIF photos (the format iPhones save by default). */
export function isHeicFile(file) {
  return /\.hei[cf]$/i.test(file.name || '') || /hei[cf]/i.test(file.type || '');
}

/**
 * Decode a HEIC/HEIF photo to JPEG blobs on the device (libheif via
 * heic2any, lazy-loaded so other pages never pay for it). A HEIC file
 * can hold several images; each one comes back as its own blob.
 */
export async function decodeHeicToJpegBlobs(file) {
  const heic2any = (await import('heic2any')).default;
  const res = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.92 });
  return Array.isArray(res) ? res : [res];
}
