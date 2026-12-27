import React, { useEffect, useRef, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import FileDrop from '../../components/FileDrop.jsx';
import { ProcessingNote, SuccessDownload, BusyLabel } from '../../components/ProcessUI.jsx';
import { formatBytes, downloadBlob, holdAtLeast, loadImageFromFile, imageToCanvas, canvasToBlob, swapExt } from '../../lib/files.js';

const PRESETS = [25, 50, 75, 100, 150, 200];

// One-click exact dimensions for the most-used social platforms (iLoveIMG offers
// the same "social media presets" pattern on its resizer).
const SOCIAL_PRESETS = [
  { label: 'Instagram post', w: 1080, h: 1080 },
  { label: 'Instagram story', w: 1080, h: 1920 },
  { label: 'Facebook post', w: 1200, h: 630 },
  { label: 'YouTube thumbnail', w: 1280, h: 720 },
  { label: 'X post', w: 1200, h: 675 },
  { label: 'Pinterest pin', w: 1000, h: 1500 },
];

// Draw an image onto a canvas with a rotation and flips applied at natural
// size. The canvas dimensions swap when the rotation is 90 or 270 degrees,
// so the result can be fed straight into the resize step. iLoveIMG ships
// rotate and flip as a standalone tool; here they run in the same step as
// the resize, in the browser, with no upload and no hourly limit.
function orientedCanvas(img, rotation, flipH, flipV) {
  const swap = rotation === 90 || rotation === 270;
  const w = swap ? img.naturalHeight : img.naturalWidth;
  const h = swap ? img.naturalWidth : img.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.translate(w / 2, h / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  return canvas;
}

function orientedDims(img, rotation) {
  const swap = rotation === 90 || rotation === 270;
  return { w: swap ? img.naturalHeight : img.naturalWidth, h: swap ? img.naturalWidth : img.naturalHeight };
}

// How an image meets exact target dimensions whose shape differs from its
// own. iLoveIMG offers the same three answers on its resizer: stretch,
// crop, or add bars (including a blurred background). Stretch stays the
// default so existing exact-size results do not change silently.
function fittedCanvas(source, width, height, fitMode, barBg) {
  if (fitMode === 'stretch') return imageToCanvas(source, width, height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const sw = source.width;
  const sh = source.height;
  if (fitMode === 'crop') {
    const scale = Math.max(width / sw, height / sh);
    const dw = sw * scale;
    const dh = sh * scale;
    ctx.drawImage(source, (width - dw) / 2, (height - dh) / 2, dw, dh);
    return canvas;
  }
  // bars: whole image visible, empty space filled as chosen.
  if (barBg === 'blur') {
    const cover = Math.max(width / sw, height / sh) * 1.1;
    ctx.filter = `blur(${Math.max(8, Math.round(Math.min(width, height) / 24))}px)`;
    ctx.drawImage(source, (width - sw * cover) / 2, (height - sh * cover) / 2, sw * cover, sh * cover);
    ctx.filter = 'none';
  } else if (barBg !== 'transparent') {
    ctx.fillStyle = barBg === 'black' ? '#000000' : '#ffffff';
    ctx.fillRect(0, 0, width, height);
  }
  const scale = Math.min(width / sw, height / sh);
  const dw = Math.round(sw * scale);
  const dh = Math.round(sh * scale);
  ctx.drawImage(source, Math.round((width - dw) / 2), Math.round((height - dh) / 2), dw, dh);
  return canvas;
}

const FIT_OPTIONS = [
  { value: 'crop', label: 'Crop center to fill (no distortion)' },
  { value: 'bars', label: 'Fit whole image with bars' },
  { value: 'stretch', label: 'Stretch to exact size (may distort)' },
];

const FAQS = [
  {
    q: 'What does "keep aspect ratio" mean?',
    a: 'The aspect ratio is the relationship between width and height. With the lock on, typing a new width adjusts the height automatically by the same proportion, so the picture never looks stretched or squashed. Turn the lock off only when you deliberately need exact dimensions and accept some distortion.',
  },
  {
    q: 'Can I make an image bigger without losing quality?',
    a: 'Not really. Enlarging spreads the existing pixels over a bigger area, so the result looks softer. Browsers do a decent job of smoothing, which is fine for modest increases, but for print-quality enlargements you need dedicated upscaling tools. Resizing down, which is what most people need, loses nothing visible.',
  },
  {
    q: 'What size should I use for websites and social media?',
    a: 'Common targets: 1200 px wide for blog and Open Graph images, 1080 by 1080 for Instagram posts, 1500 px wide for Pinterest pins (with height around 2250), and 1920 px wide for full-width hero images. The social media presets above set the exact recommended dimensions for Instagram, Facebook, YouTube, X and Pinterest in one click, and they switch the aspect ratio lock off because each platform wants a precise shape. Smaller is faster, so avoid shipping images wider than they will ever be displayed.',
  },
  {
    q: 'Does resizing change the file format?',
    a: 'Mostly. JPG stays JPG, PNG stays PNG and WebP stays WebP. GIF, BMP, AVIF and SVG images are accepted too, but browsers cannot write those formats back, so they download as PNG, which keeps transparency and loses nothing. An animated GIF resizes its first frame only, and an SVG logo is rendered crisply at 1024 pixels on its longest side before resizing, so small sizes stay sharp. To pick a different output format, use the Image Converter after resizing.',
  },
  {
    q: 'Can I resize several images at once?',
    a: 'Yes. Drop several JPG, PNG, WebP, GIF, BMP, AVIF or SVG images and they all resize with the same settings: with the aspect ratio lock on, every image is resized to the width you set while keeping its own proportions, and with the lock off, every image gets the exact width and height you set. Each resized image downloads on its own, or all of them together as one ZIP file.',
  },
  {
    q: 'How do I fit a photo into a square or story shape without stretching it?',
    a: 'Pick a social media preset or type exact dimensions, then choose how the image meets that shape under "Fit exact size". Crop center to fill trims the longer edges and keeps faces natural, which suits Instagram posts and stories. Fit whole image with bars keeps every pixel visible and fills the empty space with white, black, transparent or a blurred copy of the photo. Stretch is the old behavior and can distort faces, so use it only when distortion does not matter.',
  },
  {
    q: 'Can I rotate or flip an image while resizing it?',
    a: 'Yes. Use the rotate buttons to turn the image 90 degrees left or right, or flip it horizontally or vertically, before you resize. The turn happens first, so the width and height you set are the dimensions of the finished image. The same controls work in batch mode and turn every image in the batch the same way, so a set of sideways phone photos is fixed in one pass. Rotation and flipping never stretch the picture.',
  },
];

const CONTENT = (
  <>
    <h2>Resize images to exact pixel dimensions</h2>
    <p>
      Whether a platform demands 1080 by 1080 or you just need a smaller file for a
      web page, this resizer changes an image's pixel dimensions in your browser.
      If a photo came out sideways, rotate it 90 degrees or flip it first: the turn
      happens before the resize, so the dimensions you set are the finished ones.
      Lock the aspect ratio to keep proportions perfect, use the percentage presets
      for quick scaling, jump straight to a social media preset (Instagram, Facebook,
      YouTube and more) for exact platform dimensions, choose crop center or bars so an exact shape never stretches a face, and download the result in
      the original format (GIF, BMP, AVIF and SVG download as PNG). Drop several images at once and they resize with the
      same settings, with one ZIP download for the whole batch.
    </p>
    <h2>Resizing versus compressing</h2>
    <p>
      Resizing changes how many pixels the image has; compressing keeps the pixels
      and stores them more efficiently. A 4000 px photo resized to 1200 px and then
      lightly <a href="/image-compressor">compressed</a> can shrink from 8 MB to
      under 300 KB, which is why the two steps pair so well for web work.
    </p>
    <h2>How resizing works under the hood</h2>
    <p>
      Every digital image is a grid of pixels. When you shrink an image from 4000
      pixels wide to 1000, the browser has to decide what each new pixel should
      look like based on the sixteen or so old pixels it replaces. It averages
      their colors, a process called resampling, which keeps the picture looking
      natural while throwing away detail you would never see at the smaller size.
      Enlarging does the opposite. The browser invents new pixels by blending the
      neighbors it has, which is why big enlargements look soft. The aspect ratio
      lock simply ties the two numbers together with the original proportion, so
      entering a width works out the correct height for you. The final image is
      then re-encoded in your original format, ready to download.
    </p>
    <h2>Practical tips for sharper results</h2>
    <ul>
      <li><strong>Size for the slot, not smaller:</strong> find out how wide the image will actually be displayed and resize to that width, or to twice that width if you want it crisp on high resolution phone and laptop screens.</li>
      <li><strong>Keep the lock on for photos:</strong> portraits, products and landscapes all look wrong when stretched. Only unlock the ratio when a platform demands exact dimensions and you plan to crop rather than stretch.</li>
      <li><strong>Fix sideways photos before resizing:</strong> a photo shot with the phone turned comes out rotated, and resizing it first locks in the wrong shape. Turn it 90 degrees with the rotate buttons, then set the dimensions, so the width and height you type are the finished ones.</li>
      <li><strong>Resize in one step:</strong> going from 4000 to 2000 and later to 1000 softens the image twice. Work from the original and resize directly to the final size each time.</li>
      <li><strong>Crop to fill exact shapes:</strong> when a preset shape differs from your photo, pick Crop center to fill so the longer edges trim away instead of the picture stretching. Pick bars when nothing may be cut off, for example a product photo or a screenshot.</li>
      <li><strong>Pair resizing with compression:</strong> resizing cuts the pixel count, and a light pass through the <a href="/image-compressor">Image Compressor</a>{' '} afterwards cuts the storage cost of what remains.</li>
    </ul>
    <h2>A worked example</h2>
    <p>
      Suppose your camera produces a photo that is 6000 by 4000 pixels and 9 MB,
      and you need an image for a blog post where the text column is 800 pixels
      wide. With the aspect ratio locked, you type 1600 as the width, twice the
      display size so it stays sharp on retina screens, and the height fills in
      automatically as 1067. The resized file comes out at roughly 700 KB. A
      gentle compression pass at 80 percent quality then brings it near 250 KB,
      small enough to load quickly on mobile data. The original stays in your
      archive untouched, ready if you ever need a print or a larger banner.
    </p>
    <h2>Common mistakes to avoid</h2>
    <ul>
      <li><strong>Stretching to force a fit:</strong> a face stretched to fill a square slot looks obviously wrong. Use the crop center or bars fit options instead of distorting.</li>
      <li><strong>Uploading the full size original just in case:</strong> browsers scale it down for display anyway, so visitors pay the download cost of pixels they never see.</li>
      <li><strong>Enlarging a small image for print:</strong> a 800 pixel wide image stretched to poster size will look blurry on paper. For print, aim for about 300 pixels per inch of finished size.</li>
      <li><strong>Resizing a copy of a copy:</strong> each generation loses a little sharpness. Keep one master file and make every resized version from it.</li>
      <li><strong>Confusing pixels with file size:</strong> halving the width quarters the pixel count, but the megabyte size also depends on format and quality. Check the download size shown after resizing.</li>
    </ul>
  </>
);

export default function ImageResizer() {
  const [file, setFile] = useState(null);
  const [img, setImg] = useState(null);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [lock, setLock] = useState(true);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [batch, setBatch] = useState([]); // [{ file, img, url }]
  const [outputs, setOutputs] = useState([]); // [{ name, blob, url, sourceName, w, h, origSize, error }]
  const [progress, setProgress] = useState('');
  const [batchWidth, setBatchWidth] = useState(1200);
  const [batchHeight, setBatchHeight] = useState(1200);
  const [batchLock, setBatchLock] = useState(true);
  const [rotation, setRotationState] = useState(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const [batchRotation, setBatchRotationState] = useState(0);
  const [batchFlipH, setBatchFlipH] = useState(false);
  const [batchFlipV, setBatchFlipV] = useState(false);
  const [fitMode, setFitMode] = useState('stretch');
  const [barBg, setBarBg] = useState('white');
  const [batchFitMode, setBatchFitMode] = useState('stretch');
  const [batchBarBg, setBatchBarBg] = useState('white');
  const urlRef = useRef('');
  const batchUrlsRef = useRef([]);

  useEffect(() => () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    if (result && result.url) URL.revokeObjectURL(result.url);
  }, [result]);

  const clearBatch = () => {
    batchUrlsRef.current.forEach((u) => URL.revokeObjectURL(u));
    batchUrlsRef.current = [];
    setBatch([]);
    setOutputs([]);
    setProgress('');
  };

  // Changing the rotation swaps the width and height when the turn moves
  // between a straight and a sideways orientation, so the numbers in the
  // fields always describe the finished image.
  const setRotation = (next) => {
    const wasSwap = rotation === 90 || rotation === 270;
    const isSwap = next === 90 || next === 270;
    if (wasSwap !== isSwap) {
      setWidth(height);
      setHeight(width);
    }
    setRotationState(next);
  };
  const rotateLeft = () => setRotation((rotation + 270) % 360);
  const rotateRight = () => setRotation((rotation + 90) % 360);
  const resetTurn = () => {
    setRotation(0);
    setFlipH(false);
    setFlipV(false);
  };
  const setBatchRotation = (next) => {
    setBatchRotationState(next);
    setOutputs([]);
  };
  const resetBatchTurn = () => {
    setBatchRotationState(0);
    setBatchFlipH(false);
    setBatchFlipV(false);
    setOutputs([]);
  };
  const turnLabel = (rot, h, v) => {
    const parts = [];
    if (rot) parts.push(`rotated ${rot} degrees`);
    if (h) parts.push('flipped horizontally');
    if (v) parts.push('flipped vertically');
    return parts.join(', ');
  };

  const onFiles = async (files) => {
    const list = [...(files || [])];
    setError('');
    setResult(null);
    clearBatch();
    if (list.length > 1) {
      setFile(null);
      setImg(null);
      const accepted = list.filter((f) => ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/x-ms-bmp', 'image/avif', 'image/svg+xml'].includes(f.type)
        || /\.(jpe?g|png|webp|gif|bmp|avif|svg)$/i.test(f.name));
      if (!accepted.length) {
        setError('None of those files are JPG, PNG, WebP, GIF, BMP, AVIF or SVG images. This resizer handles those seven formats.');
        return;
      }
      const loaded = [];
      let skipped = 0;
      for (const f of accepted) {
        try {
          const { img: el, url } = await loadImageFromFile(f);
          batchUrlsRef.current.push(url);
          loaded.push({ file: f, img: el, url });
        } catch (e) {
          skipped += 1;
        }
      }
      if (!loaded.length) {
        setError('None of those files could be read as images.');
        return;
      }
      if (skipped) setError(`${skipped} file${skipped > 1 ? 's' : ''} could not be read as images and were skipped.`);
      setBatch(loaded);
      return;
    }
    const f = list[0];
    if (!f) { setFile(null); setImg(null); return; }
    try {
      const { img: el, url } = await loadImageFromFile(f);
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      urlRef.current = url;
      setFile(f);
      setImg(el);
      setWidth(el.naturalWidth);
      setHeight(el.naturalHeight);
      setRotationState(0);
      setFlipH(false);
      setFlipV(false);
    } catch (e) {
      setError(e.message);
    }
  };

  const onWidth = (v) => {
    const w = Math.max(1, parseInt(v, 10) || 0);
    setWidth(w);
    if (lock && img && w) {
      const eff = orientedDims(img, rotation);
      setHeight(Math.max(1, Math.round((w * eff.h) / eff.w)));
    }
  };
  const onHeight = (v) => {
    const h = Math.max(1, parseInt(v, 10) || 0);
    setHeight(h);
    if (lock && img && h) {
      const eff = orientedDims(img, rotation);
      setWidth(Math.max(1, Math.round((h * eff.w) / eff.h)));
    }
  };
  const applyPreset = (pct) => {
    if (!img) return;
    const eff = orientedDims(img, rotation);
    setWidth(Math.max(1, Math.round((eff.w * pct) / 100)));
    setHeight(Math.max(1, Math.round((eff.h * pct) / 100)));
  };
  const applySocialPreset = (w, h) => {
    if (!img) return;
    // Platforms want exact shapes, so a social preset unlocks the aspect
    // ratio and defaults to cropping rather than stretching the photo.
    setLock(false);
    setFitMode('crop');
    setWidth(w);
    setHeight(h);
  };

  const resize = async () => {
    if (!img || !file || !width || !height) return;
    const started = Date.now();
    setBusy(true);
    setError('');
    try {
      const source = orientedCanvas(img, rotation, flipH, flipV);
      const canvas = fittedCanvas(source, width, height, lock ? 'stretch' : fitMode, barBg);
      const type = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ? file.type : 'image/png';
      const blob = await canvasToBlob(canvas, type, 0.92);
      await holdAtLeast(started);
      if (result && result.url) URL.revokeObjectURL(result.url);
      setResult({ blob, url: URL.createObjectURL(blob), w: width, h: height, ext });
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };

  const resizeAll = async () => {
    if (!batch.length || !batchWidth) return;
    const started = Date.now();
    setBusy(true);
    setError('');
    setOutputs([]);
    const done = [];
    const usedNames = new Set();
    const uniqueName = (name) => {
      if (!usedNames.has(name)) { usedNames.add(name); return name; }
      const base = name.replace(/\.[^.]+$/, '');
      const ext2 = name.split('.').pop();
      let i = 2;
      let candidate = `${base}-${i}.${ext2}`;
      while (usedNames.has(candidate)) { i += 1; candidate = `${base}-${i}.${ext2}`; }
      usedNames.add(candidate);
      return candidate;
    };
    try {
      for (let i = 0; i < batch.length; i += 1) {
        const entry = batch[i];
        setProgress(`Resizing image ${i + 1} of ${batch.length}: ${entry.file.name}`);
        try {
          const source = orientedCanvas(entry.img, batchRotation, batchFlipH, batchFlipV);
          const w = Math.max(1, Math.round(batchWidth));
          const h = batchLock
            ? Math.max(1, Math.round((w * source.height) / source.width))
            : Math.max(1, Math.round(batchHeight));
          const canvas = fittedCanvas(source, w, h, batchLock ? 'stretch' : batchFitMode, batchBarBg);
          const type = ['image/jpeg', 'image/png', 'image/webp'].includes(entry.file.type) ? entry.file.type : 'image/png';
          const blob = await canvasToBlob(canvas, type, 0.92);
          const url = URL.createObjectURL(blob);
          batchUrlsRef.current.push(url);
          done.push({ name: uniqueName(`resized-${swapExt(entry.file.name, type === 'image/jpeg' ? 'jpg' : type === 'image/webp' ? 'webp' : 'png')}`), blob, url, sourceName: entry.file.name, w, h, origSize: entry.file.size });
        } catch (e) {
          done.push({ name: entry.file.name, error: e.message || 'Could not be resized.' });
        }
        setOutputs([...done]);
      }
      await holdAtLeast(started);
      if (done.filter((d) => d.error).length === done.length) setError('None of the images could be resized in this browser.');
    } catch (e) {
      setError(e.message);
    }
    setProgress('');
    setBusy(false);
  };

  const downloadZip = async () => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    outputs.filter((o) => o.blob).forEach((o) => zip.file(o.name, o.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    downloadBlob(blob, 'resized-images.zip');
  };

  const good = outputs.filter((o) => o.blob);

  const ext = file ? (file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/webp' ? 'webp' : 'png') : 'png';

  return (
    <ToolLayout
      slug="image-resizer"
      path="/image-resizer"
      title="Image Resizer: Rotate, Flip and Resize Images | ToolNest"
      description="Resize images to exact pixels or social sizes with crop-to-fill or bars, no stretching. Rotate, flip, batch. In your browser, no upload."
      h1="Image Resizer"
      intro="Resize any image to exact pixel dimensions, rotate it 90 degrees or flip it first if it came out sideways, with an aspect ratio lock plus crop-to-fill or bars so exact social sizes never stretch a face. One-click scale and social media presets included. Drop several images at once and they resize with the same settings, with one ZIP download for the batch. All in your browser, nothing uploaded."
      faqs={FAQS}
      content={CONTENT}
    >
      <FileDrop accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,image/svg+xml,.gif,.bmp,.avif,.svg" multiple onFiles={onFiles} label="Drop images here, or click to choose them (batch supported)" />
      {error && <div className="message err">{error}</div>}

      {file && img && (
        <>
          <p className="hint" style={{ marginTop: 14 }}>
            Original: {img.naturalWidth} × {img.naturalHeight} px, {formatBytes(file.size)}
          </p>
          <div className="row">
            <div className="field">
              <label htmlFor="rs-w">Width (px)</label>
              <input id="rs-w" type="text" inputMode="numeric" value={width} onChange={(e) => onWidth(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="rs-h">Height (px)</label>
              <input id="rs-h" type="text" inputMode="numeric" value={height} onChange={(e) => onHeight(e.target.value)} />
            </div>
            <div className="field">
              <label>Aspect ratio</label>
              <div className="checks">
                <label><input type="checkbox" checked={lock} onChange={(e) => setLock(e.target.checked)} /> Keep aspect ratio</label>
              </div>
            </div>
          </div>
          <div className="field">
            <label>Quick scale</label>
            <div className="btn-row" style={{ marginTop: 0 }}>
              {PRESETS.map((p) => (
                <button key={p} type="button" className="btn ghost" onClick={() => applyPreset(p)}>{p}%</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>Social media presets</label>
            <div className="btn-row" style={{ marginTop: 0 }}>
              {SOCIAL_PRESETS.map((p) => (
                <button key={p.label} type="button" className="btn ghost" onClick={() => applySocialPreset(p.w, p.h)}>
                  {p.label} {p.w}×{p.h}
                </button>
              ))}
            </div>
          </div>
          {!lock && (
            <div className="row">
              <div className="field">
                <label htmlFor="rs-fit">Fit exact size</label>
                <select id="rs-fit" value={fitMode} onChange={(e) => setFitMode(e.target.value)}>
                  {FIT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              {fitMode === 'bars' && (
                <div className="field">
                  <label htmlFor="rs-bar-bg">Bar background</label>
                  <select id="rs-bar-bg" value={barBg} onChange={(e) => setBarBg(e.target.value)}>
                    <option value="white">White bars</option>
                    <option value="black">Black bars</option>
                    <option value="blur">Blurred photo background</option>
                    <option value="transparent">Transparent (PNG or WebP)</option>
                  </select>
                </div>
              )}
            </div>
          )}
          <div className="field">
            <label>Rotate and flip</label>
            <div className="btn-row" style={{ marginTop: 0 }}>
              <button type="button" className="btn ghost" onClick={rotateLeft}>Rotate left 90°</button>
              <button type="button" className="btn ghost" onClick={rotateRight}>Rotate right 90°</button>
              <button type="button" className="btn ghost" onClick={() => setFlipH(!flipH)}>{flipH ? 'Undo horizontal flip' : 'Flip horizontal'}</button>
              <button type="button" className="btn ghost" onClick={() => setFlipV(!flipV)}>{flipV ? 'Undo vertical flip' : 'Flip vertical'}</button>
              {(rotation !== 0 || flipH || flipV) && (
                <button type="button" className="btn ghost" onClick={resetTurn}>Reset rotation</button>
              )}
            </div>
            {(rotation !== 0 || flipH || flipV) && (
              <p className="hint" style={{ marginTop: 6 }}>
                Applied before resizing: {turnLabel(rotation, flipH, flipV)}. The width and height above are the finished dimensions.
              </p>
            )}
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={resize} disabled={busy}>{busy ? <BusyLabel label="Resizing your image..." /> : 'Resize image'}</button>
          </div>
          {busy && <ProcessingNote label="Resizing your image..." />}
          {result && !busy && (
            <SuccessDownload
              message={`Your image has been resized to ${result.w} × ${result.h} pixels (${formatBytes(result.blob.size)})${turnLabel(rotation, flipH, flipV) ? `, ${turnLabel(rotation, flipH, flipV)}` : ''}. Click Download to save it.`}
              buttonLabel="Download resized image"
              onDownload={() => downloadBlob(result.blob, swapExt(file.name, result.ext))}
            />
          )}
          {result && (
            <div className="qr-preview">
              <img src={result.url} alt="Resized preview" style={{ maxWidth: 'min(420px, 100%)' }} />
            </div>
          )}
        </>
      )}

      {batch.length > 0 && (
        <>
          <p className="hint" style={{ marginTop: 14 }}>
            {batch.length} images selected. With the lock on, each image is resized to the width below while keeping its own proportions. With the lock off, every image gets the exact width and height below.
          </p>
          <div className="row">
            <div className="field">
              <label htmlFor="rs-batch-w">Width (px)</label>
              <input id="rs-batch-w" type="text" inputMode="numeric" value={batchWidth} onChange={(e) => { setBatchWidth(Math.max(1, parseInt(e.target.value, 10) || 0)); setOutputs([]); }} />
            </div>
            <div className="field">
              <label htmlFor="rs-batch-h">Height (px)</label>
              <input id="rs-batch-h" type="text" inputMode="numeric" value={batchHeight} disabled={batchLock} onChange={(e) => { setBatchHeight(Math.max(1, parseInt(e.target.value, 10) || 0)); setOutputs([]); }} />
            </div>
            <div className="field">
              <label>Aspect ratio</label>
              <div className="checks">
                <label><input type="checkbox" checked={batchLock} onChange={(e) => { setBatchLock(e.target.checked); setOutputs([]); }} /> Keep aspect ratio</label>
              </div>
            </div>
          </div>
          <div className="field">
            <label>Social media presets</label>
            <div className="btn-row" style={{ marginTop: 0 }}>
              {SOCIAL_PRESETS.map((p) => (
                <button key={p.label} type="button" className="btn ghost" onClick={() => { setBatchLock(false); setBatchFitMode('crop'); setBatchWidth(p.w); setBatchHeight(p.h); setOutputs([]); }}>
                  {p.label} {p.w}×{p.h}
                </button>
              ))}
            </div>
          </div>
          {!batchLock && (
            <div className="row">
              <div className="field">
                <label htmlFor="rs-batch-fit">Fit exact size (every image)</label>
                <select id="rs-batch-fit" value={batchFitMode} onChange={(e) => { setBatchFitMode(e.target.value); setOutputs([]); }}>
                  {FIT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              {batchFitMode === 'bars' && (
                <div className="field">
                  <label htmlFor="rs-batch-bar-bg">Bar background</label>
                  <select id="rs-batch-bar-bg" value={batchBarBg} onChange={(e) => { setBatchBarBg(e.target.value); setOutputs([]); }}>
                    <option value="white">White bars</option>
                    <option value="black">Black bars</option>
                    <option value="blur">Blurred photo background</option>
                    <option value="transparent">Transparent (PNG or WebP)</option>
                  </select>
                </div>
              )}
            </div>
          )}
          <div className="field">
            <label>Rotate and flip (applies to every image)</label>
            <div className="btn-row" style={{ marginTop: 0 }}>
              <button type="button" className="btn ghost" onClick={() => setBatchRotation((batchRotation + 270) % 360)}>Rotate left 90°</button>
              <button type="button" className="btn ghost" onClick={() => setBatchRotation((batchRotation + 90) % 360)}>Rotate right 90°</button>
              <button type="button" className="btn ghost" onClick={() => { setBatchFlipH(!batchFlipH); setOutputs([]); }}>{batchFlipH ? 'Undo horizontal flip' : 'Flip horizontal'}</button>
              <button type="button" className="btn ghost" onClick={() => { setBatchFlipV(!batchFlipV); setOutputs([]); }}>{batchFlipV ? 'Undo vertical flip' : 'Flip vertical'}</button>
              {(batchRotation !== 0 || batchFlipH || batchFlipV) && (
                <button type="button" className="btn ghost" onClick={resetBatchTurn}>Reset rotation</button>
              )}
            </div>
            {(batchRotation !== 0 || batchFlipH || batchFlipV) && (
              <p className="hint" style={{ marginTop: 6 }}>
                Applied to every image before resizing: {turnLabel(batchRotation, batchFlipH, batchFlipV)}.
              </p>
            )}
          </div>
          <div className="btn-row">
            <button type="button" className="btn" onClick={resizeAll} disabled={busy}>{busy ? <BusyLabel label="Resizing your images..." /> : `Resize ${batch.length} images`}</button>
            {good.length > 1 && !busy && (
              <button type="button" className="btn secondary" onClick={downloadZip}>Download all as ZIP</button>
            )}
          </div>
          {busy && <ProcessingNote label={progress || 'Resizing your images...'} />}
          {outputs.length > 0 && (
            <div className="file-results">
              {outputs.map((o, i) => (
                <div className="file-row" key={`${o.name}-${i}`}>
                  {o.blob ? (
                    <>
                      <img src={o.url} alt="" className="file-thumb" />
                      <span className="file-name">{o.name}</span>
                      <span className="file-size">{formatBytes(o.origSize)} to {formatBytes(o.blob.size)} ({o.w} × {o.h} px)</span>
                      <button type="button" className="btn secondary" onClick={() => downloadBlob(o.blob, o.name)}>Download</button>
                    </>
                  ) : (
                    <>
                      <span className="file-name">{o.name}</span>
                      <span className="file-error">{o.error}</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
          {good.length > 0 && !busy && (
            <p className="hint" style={{ marginTop: 12 }}>
              Done: {good.length} image{good.length > 1 ? 's' : ''} resized on your device. Nothing was uploaded.
            </p>
          )}
        </>
      )}
    </ToolLayout>
  );
}
