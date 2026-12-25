import React, { useMemo, useRef, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import CopyButton from '../../components/CopyButton.jsx';
import FileDrop from '../../components/FileDrop.jsx';
import { loadImageFromFile } from '../../lib/files.js';

const FAQS = [
  {
    q: 'What is the difference between HEX, RGB and HSL?',
    a: 'They are three ways to write the same color. HEX is a six-digit code like #3B82F6 used in CSS and design tools. RGB gives the red, green and blue channels as numbers from 0 to 255. HSL describes the color as hue (an angle on the color wheel), saturation and lightness, which is often easier to adjust by hand.',
  },
  {
    q: 'How do shades and tints work?',
    a: 'A shade mixes the color with black and a tint mixes it with white. This tool shows ten steps of each, so you can pick a darker variant for hover states and text, or a lighter one for backgrounds, without guessing hex values.',
  },
  {
    q: 'How is the suggested text color chosen?',
    a: 'By relative luminance, the standard measure of how bright a color appears to the human eye. If the background is bright, dark text is suggested; if it is dark, light text is suggested. The pair shown always meets the common readability bar for large text, and most pairs meet it for normal text too.',
  },
  {
    q: 'How do I find colors that go with this one?',
    a: 'Pick a harmony below the shades and tints. Complementary pairs your color with its opposite on the wheel, analogous stays with its neighbors for a calm set, triadic spaces three colors evenly, split complementary softens the contrast, tetradic uses two complementary pairs, and monochromatic varies only lightness. Click any swatch to make it the picked color, or copy the whole palette at once.',
  },
  {
    q: 'Can I pick a color from an image?',
    a: 'Yes. Drop, choose or paste an image (JPG, PNG, WebP, GIF, BMP or AVIF) in the image section and click any spot on it: that pixel becomes the picked color, with its HEX, RGB and HSL values above. The tool also extracts the eight dominant colors of the image as a ready-made palette, each with its share of the picture. The image is read in your browser only and never uploaded.',
  },
  {
    q: 'What are the HSV and CMYK values for?',
    a: 'HSV (also called HSB) describes a color by hue, saturation and value, the same model most design tools use in their color panels, so it is the value to type into Photoshop, Figma or Canva. CMYK is the print model: cyan, magenta, yellow and black ink percentages for flyers, packaging and other printed work. Both are shown with copy buttons next to HEX, RGB and HSL.',
  },
  {
    q: 'What contrast ratio do I need for readable text?',
    a: 'The contrast panel shows your color against white and against black, graded to the WCAG accessibility standard. Normal text needs at least 4.5 to 1 for AA and 7 to 1 for AAA. Large text (about 18pt, or 14pt bold) needs 3 to 1 for AA and 4.5 to 1 for AAA. If your color fails with both white and black text, use a darker shade of it for text instead.',
  },
  {
    q: 'Can I use the colors in my own design?',
    a: 'Yes. Every value shown is a plain color code with no license attached: HEX, RGB, HSL, HSV and CMYK values are facts, not creative work. Copy any of them straight into CSS, a design tool or a slide deck.',
  },
];

const CONTENT = (
  <>
    <h2>Pick a color, get every format at once</h2>
    <p>
      Choose a color with the picker or type a hex code, and this tool instantly
      shows the matching HEX, RGB, HSL, HSV and CMYK values, a WCAG contrast check against white and black, a set of shades and tints,
      matching color harmonies, and the text color that stays readable on top
      of it. Everything runs in your browser, so you can experiment freely while
      working on a site, a slide deck, a brand palette or a social post. You can
      also drop in a photo or screenshot, click any pixel to pick its exact
      color, and get the eight dominant colors of the image as a palette.
    </p>
    <h2>How to use the color picker</h2>
    <ul>
      <li><strong>Pick visually:</strong> use the color swatch to explore, then fine-tune with the hex box or the RGB sliders. All three formats stay in sync.</li>
      <li><strong>Copy any format:</strong> each value has a copy button, so you can drop #3B82F6, rgb(59, 130, 246) or hsl(217, 91%, 60%) straight into your CSS.</li>
      <li><strong>Build a palette:</strong> the shades row darkens your color toward black and the tints row lightens it toward white, giving you ready-made variants for backgrounds, borders and hover states. The harmony picker below builds a matching set from the color wheel, so you can pick an accent that actually goes with your brand color.</li>
      <li><strong>Pick from an image:</strong> drop, choose or paste a photo or screenshot, then click any spot to sample that pixel. The dominant-color palette under the image lists the main colors with their share of the picture, so a brand palette can come straight from a photo you like. Click a palette swatch to use it as the picked color.</li>
      <li><strong>Check readability:</strong> the preview shows your color with the suggested text color on top, and the contrast panel grades it against white and black text to the WCAG AA and AAA bars, so you know before shipping a button or banner whether the text will pass.</li>
    </ul>
    <h2>Choosing colors that work together</h2>
    <ul>
      <li><strong>One dominant color:</strong> pick a single brand color and use its shades and tints for everything else. A page built from one hue always looks more coherent than one built from five unrelated colors.</li>
      <li><strong>Use a harmony for accents:</strong> complementary gives the strongest contrast for a call to action, analogous keeps things calm, and triadic gives three evenly spaced colors for charts or playful brands. Let one color dominate and use the others sparingly.</li>
      <li><strong>Contrast for text:</strong> body text needs a contrast ratio of at least 4.5 to 1 (WCAG AA). Check the contrast panel: if your brand color fails against both white and black, use a dark shade of it for text rather than the color itself.</li>
      <li><strong>Restraint with brights:</strong> fully saturated colors demand attention, so reserve them for the one action you want people to take, and keep backgrounds muted.</li>
      <li><strong>Test in grayscale:</strong> if your design still reads clearly with the color removed, its structure is sound. Color should reinforce hierarchy, not carry it alone.</li>
    </ul>
    <h2>HEX, RGB, HSL, HSV and CMYK conversions, explained</h2>
    <p>
      Converting between formats is pure arithmetic. HEX splits into three pairs
      of digits, each pair being one channel in base 16: #3B82F6 means red 59,
      green 130 and blue 246. HSL instead measures hue as an angle around the
      color wheel (0 is red, 120 is green, 240 is blue), saturation as the
      distance from gray, and lightness as the distance from black to white.
      That is why HSL is the easiest format for adjustments: raise lightness for
      a tint, lower it for a shade, and shift hue to move around the wheel, all
      without touching three separate channels. HSV keeps the same hue but
      measures value, the brightness of the strongest channel, which is the
      model design tool color panels use. CMYK flips the idea for print: it
      gives the cyan, magenta, yellow and black ink percentages a printer
      lays down, so a screen color can be matched on paper. The contrast
      panel uses relative luminance, how bright a color appears to the eye,
      to grade white and black text on your color against the WCAG bars:
      4.5 to 1 for normal text at AA, 7 to 1 at AAA, and 3 to 1 or 4.5 to 1
      for large text.
    </p>
  </>
);

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const n = parseInt(full, 16);
  if (Number.isNaN(n) || full.length !== 6) return null;
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function rgbToHex({ r, g, b }) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('').toUpperCase();
}

function rgbToHsl({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l: Math.round(l * 100) };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
  else if (max === gn) h = ((bn - rn) / d + 2) * 60;
  else h = ((rn - gn) / d + 4) * 60;
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
  const sn = s / 100, ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
}

/* Hue offsets from the base color for each harmony rule, plus a short
   note on what each one is for. Monochromatic varies lightness instead. */
const HARMONIES = {
  complementary: { label: 'Complementary', offsets: [0, 180], note: 'Your color plus its opposite on the wheel, for the strongest contrast.' },
  analogous: { label: 'Analogous', offsets: [-30, 0, 30], note: 'Your color with its two neighbors on the wheel, for a calm, natural set.' },
  triadic: { label: 'Triadic', offsets: [0, 120, 240], note: 'Three colors spaced evenly around the wheel, for a lively but balanced set.' },
  'split-complementary': { label: 'Split complementary', offsets: [0, 150, 210], note: 'Your color plus the two neighbors of its opposite, for contrast that is easier to balance.' },
  tetradic: { label: 'Tetradic', offsets: [0, 90, 180, 270], note: 'Two complementary pairs, for a rich set where one color should dominate.' },
  monochromatic: { label: 'Monochromatic', lightness: [-30, -15, 0, 15, 30], note: 'One hue in five lightness steps, for an elegant, minimal set.' },
};

function mix(rgb, target, t) {
  return {
    r: Math.round(rgb.r + (target.r - rgb.r) * t),
    g: Math.round(rgb.g + (target.g - rgb.g) * t),
    b: Math.round(rgb.b + (target.b - rgb.b) * t),
  };
}

function luminance({ r, g, b }) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function rgbToHsv({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
    else if (max === gn) h = ((bn - rn) / d + 2) * 60;
    else h = ((rn - gn) / d + 4) * 60;
  }
  return { h: Math.round(h), s: Math.round(max ? (d / max) * 100 : 0), v: Math.round(max * 100) };
}

function rgbToCmyk({ r, g, b }) {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const k = 1 - Math.max(rn, gn, bn);
  if (k === 1) return { c: 0, m: 0, y: 0, k: 100 };
  return {
    c: Math.round(((1 - rn - k) / (1 - k)) * 100),
    m: Math.round(((1 - gn - k) / (1 - k)) * 100),
    y: Math.round(((1 - bn - k) / (1 - k)) * 100),
    k: Math.round(k * 100),
  };
}

/* WCAG contrast ratio between two colors, 1 (same) to 21 (black on white). */
function contrastRatio(rgbA, rgbB) {
  const la = luminance(rgbA), lb = luminance(rgbB);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

const wcagGrade = (ratio) => (ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA large text only' : 'Fails AA');

/* Dominant colors of an image: sample pixels, group them into coarse
   color buckets, then keep the biggest groups that are visually
   distinct from each other, so the palette is not eight near-identical
   shades of the background. Returns up to 8 { hex, share } entries. */
function extractPalette(imageData, count = 8) {
  const { data, width, height } = imageData;
  const total = width * height;
  const step = Math.max(1, Math.floor(total / 20000));
  const buckets = new Map();
  let sampled = 0;
  for (let i = 0; i < total; i += step) {
    const o = i * 4;
    if (data[o + 3] < 128) continue; // skip transparent pixels
    const key = ((data[o] >> 5) << 6) | ((data[o + 1] >> 5) << 3) | (data[o + 2] >> 5);
    const bucket = buckets.get(key) || { r: 0, g: 0, b: 0, n: 0 };
    bucket.r += data[o]; bucket.g += data[o + 1]; bucket.b += data[o + 2]; bucket.n += 1;
    buckets.set(key, bucket);
    sampled += 1;
  }
  if (!sampled) return [];
  const groups = [...buckets.values()]
    .map((b) => ({ r: b.r / b.n, g: b.g / b.n, b: b.b / b.n, n: b.n }))
    .sort((a, b) => b.n - a.n);
  const picked = [];
  for (const group of groups) {
    if (picked.length >= count) break;
    const distinct = picked.every((p) => {
      const dr = p.r - group.r, dg = p.g - group.g, db = p.b - group.b;
      return dr * dr + dg * dg + db * db > 48 * 48;
    });
    if (distinct) picked.push(group);
  }
  for (const group of groups) { // top up if the image has few distinct colors
    if (picked.length >= count) break;
    if (!picked.includes(group)) picked.push(group);
  }
  return picked.map((g) => ({
    hex: rgbToHex({ r: g.r, g: g.g, b: g.b }),
    share: Math.round((g.n / sampled) * 1000) / 10,
  }));
}

export default function ColorPicker() {
  const [hex, setHex] = useState('#3B82F6');
  const [hexInput, setHexInput] = useState('#3B82F6');
  const [harmony, setHarmony] = useState('complementary');
  const [image, setImage] = useState(null); // { url, name }
  const [imagePalette, setImagePalette] = useState([]);
  const [imageError, setImageError] = useState('');
  const sampleCanvasRef = useRef(null);

  const rgb = useMemo(() => hexToRgb(hex) || { r: 59, g: 130, b: 246 }, [hex]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const textColor = luminance(rgb) > 0.179 ? '#111111' : '#FFFFFF';
  const shades = useMemo(() => [0.2, 0.4, 0.6, 0.8].map((t) => rgbToHex(mix(rgb, { r: 0, g: 0, b: 0 }, t))), [rgb]);
  const tints = useMemo(() => [0.2, 0.4, 0.6, 0.8].map((t) => rgbToHex(mix(rgb, { r: 255, g: 255, b: 255 }, t))), [rgb]);
  const palette = useMemo(() => {
    const rule = HARMONIES[harmony];
    if (rule.lightness) {
      return rule.lightness.map((dl) => rgbToHex(hslToRgb(hsl.h, hsl.s, Math.max(5, Math.min(95, hsl.l + dl)))));
    }
    return rule.offsets.map((dh) => rgbToHex(hslToRgb((hsl.h + dh + 360) % 360, hsl.s, hsl.l)));
  }, [hsl, harmony]);

  const applyHex = (value) => {
    setHexInput(value);
    const cleaned = value.startsWith('#') ? value : '#' + value;
    if (/^#[0-9a-fA-F]{6}$/.test(cleaned) || /^#[0-9a-fA-F]{3}$/.test(cleaned)) {
      const full = cleaned.length === 4
        ? '#' + cleaned.slice(1).split('').map((c) => c + c).join('')
        : cleaned;
      setHex(full.toUpperCase());
    }
  };

  const setChannel = (key, value) => {
    const n = Math.max(0, Math.min(255, parseInt(value, 10) || 0));
    setHex(rgbToHex({ ...rgb, [key]: n }));
    setHexInput(rgbToHex({ ...rgb, [key]: n }));
  };

  const onImageFiles = async (files) => {
    const file = files && files[0];
    if (!file) return;
    setImageError('');
    try {
      const { img, url } = await loadImageFromFile(file);
      // Cap the sampling canvas at 1600px: plenty for pixel picking and
      // palette extraction, and it keeps huge photos fast.
      const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      sampleCanvasRef.current = canvas;
      setImagePalette(extractPalette(ctx.getImageData(0, 0, canvas.width, canvas.height)));
      setImage((prev) => {
        if (prev) URL.revokeObjectURL(prev.url);
        return { url, name: file.name };
      });
    } catch (err) {
      setImageError(err.message || 'That file could not be read as an image.');
    }
  };

  const pickFromImage = (e) => {
    const canvas = sampleCanvasRef.current;
    if (!canvas) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)));
    const [r, g, b] = canvas.getContext('2d', { willReadFrequently: true }).getImageData(x, y, 1, 1).data;
    applyHex(rgbToHex({ r, g, b }));
  };

  const hsv = rgbToHsv(rgb);
  const cmyk = rgbToCmyk(rgb);
  const rgbStr = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  const hslStr = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  const hsvStr = `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)`;
  const cmykStr = `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`;
  const contrastWhite = contrastRatio(rgb, { r: 255, g: 255, b: 255 });
  const contrastBlack = contrastRatio(rgb, { r: 0, g: 0, b: 0 });

  return (
    <ToolLayout
      slug="color-picker"
      path="/color-picker"
      title="Color Picker From Image: HEX, RGB, CMYK Free | ToolNest"
      description="Pick a color from any image or by hand and get HEX, RGB, HSL, HSV and CMYK values, a WCAG contrast check and harmonies. Free, in your browser."
      h1="Color Picker"
      intro="Pick any color by hand or click a pixel in your own image, and get its HEX, RGB, HSL, HSV and CMYK values instantly, plus a WCAG contrast check, the image palette, shades, tints and matching color harmonies."
      faqs={FAQS}
      content={CONTENT}
    >
      <div className="row">
        <div className="field">
          <label htmlFor="cp-swatch">Pick a color</label>
          <input id="cp-swatch" type="color" value={hex} onChange={(e) => applyHex(e.target.value)} style={{ height: 48, width: '100%' }} />
        </div>
        <div className="field">
          <label htmlFor="cp-hex">HEX</label>
          <input id="cp-hex" type="text" value={hexInput} onChange={(e) => applyHex(e.target.value)} spellCheck={false} />
        </div>
      </div>
      <div className="row">
        {(['r', 'g', 'b']).map((k) => (
          <div className="field" key={k}>
            <label htmlFor={`cp-${k}`}>{k.toUpperCase()} (0-255)</label>
            <input id={`cp-${k}`} type="text" inputMode="numeric" value={rgb[k]} onChange={(e) => setChannel(k, e.target.value)} />
          </div>
        ))}
      </div>
      <div className="field">
        <label>Values (click Copy to use in your CSS)</label>
        <div className="row">
          <div className="field"><label>HEX</label><input type="text" readOnly value={hex} /></div>
          <CopyButton text={hex} label="Copy HEX" className="btn secondary" />
        </div>
        <div className="row">
          <div className="field"><label>RGB</label><input type="text" readOnly value={rgbStr} /></div>
          <CopyButton text={rgbStr} label="Copy RGB" className="btn secondary" />
        </div>
        <div className="row">
          <div className="field"><label>HSL</label><input type="text" readOnly value={hslStr} /></div>
          <CopyButton text={hslStr} label="Copy HSL" className="btn secondary" />
        </div>
        <div className="row">
          <div className="field"><label>HSV (HSB, for design tools)</label><input type="text" readOnly value={hsvStr} /></div>
          <CopyButton text={hsvStr} label="Copy HSV" className="btn secondary" />
        </div>
        <div className="row">
          <div className="field"><label>CMYK (for print)</label><input type="text" readOnly value={cmykStr} /></div>
          <CopyButton text={cmykStr} label="Copy CMYK" className="btn secondary" />
        </div>
      </div>
      <div className="field">
        <label>Text contrast on this color (WCAG)</label>
        <p>
          White text: <strong>{contrastWhite.toFixed(2)} to 1</strong> ({wcagGrade(contrastWhite)}).
          Black text: <strong>{contrastBlack.toFixed(2)} to 1</strong> ({wcagGrade(contrastBlack)}).
          Normal text needs 4.5 to 1 for AA and 7 to 1 for AAA; large text needs 3 to 1 for AA.
        </p>
      </div>
      <div className="field">
        <label>Preview with suggested text color</label>
        <p style={{ background: hex, color: textColor, padding: 20, borderRadius: 8, fontWeight: 600 }}>
          Sample text on {hex}, suggested text color {textColor}
        </p>
      </div>
      <div className="field">
        <label>Shades (darker)</label>
        <div className="btn-row">
          {shades.map((s) => (
            <button key={s} type="button" className="btn secondary" onClick={() => applyHex(s)} style={{ background: s, color: luminance(hexToRgb(s)) > 0.179 ? '#111' : '#fff' }}>{s}</button>
          ))}
        </div>
      </div>
      <div className="field">
        <label>Tints (lighter)</label>
        <div className="btn-row">
          {tints.map((t) => (
            <button key={t} type="button" className="btn secondary" onClick={() => applyHex(t)} style={{ background: t, color: luminance(hexToRgb(t)) > 0.179 ? '#111' : '#fff' }}>{t}</button>
          ))}
        </div>
      </div>
      <div className="field">
        <label>Pick a color from an image</label>
        <FileDrop
          accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/x-ms-bmp,image/avif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.avif"
          onFiles={onImageFiles}
          label="Drop an image here to pick colors from it, or click to choose one"
        />
        {imageError && <p className="hint">{imageError}</p>}
        {image && (
          <>
            <p>Click any spot on {image.name} to pick that pixel color.</p>
            <img
              src={image.url}
              alt="Your image, click to pick a color"
              onClick={pickFromImage}
              style={{ maxWidth: '100%', maxHeight: 420, cursor: 'crosshair', borderRadius: 8 }}
            />
            {imagePalette.length > 0 && (
              <>
                <label>Dominant colors in this image</label>
                <div className="btn-row">
                  {imagePalette.map((c, i) => (
                    <button key={c.hex + i} type="button" className="btn secondary" onClick={() => applyHex(c.hex)} title="Use this color" style={{ background: c.hex, color: luminance(hexToRgb(c.hex)) > 0.179 ? '#111' : '#fff' }}>
                      {c.hex} {c.share}%
                    </button>
                  ))}
                </div>
                <p>Click a swatch to make it the picked color. The percentage is its share of the image.</p>
                <CopyButton text={imagePalette.map((c) => c.hex).join(', ')} label="Copy image palette" className="btn secondary" />
              </>
            )}
          </>
        )}
      </div>
      <div className="field">
        <label>Color harmony</label>
        <div className="btn-row">
          {Object.entries(HARMONIES).map(([key, rule]) => (
            <button key={key} type="button" className="btn secondary" aria-pressed={harmony === key} onClick={() => setHarmony(key)} style={harmony === key ? { outline: '2px solid #111', outlineOffset: 2 } : undefined}>{rule.label}</button>
          ))}
        </div>
        <p>{HARMONIES[harmony].note}</p>
        <div className="btn-row">
          {palette.map((c, i) => (
            <button key={c + i} type="button" className="btn secondary" onClick={() => applyHex(c)} title="Use this color" style={{ background: c, color: luminance(hexToRgb(c)) > 0.179 ? '#111' : '#fff' }}>{c}</button>
          ))}
        </div>
        <p>Click a swatch to make it the picked color.</p>
        <CopyButton text={palette.join(', ')} label="Copy palette" className="btn secondary" />
      </div>
    </ToolLayout>
  );
}
