import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import ToolLayout from '../../components/ToolLayout.jsx';
import FileDrop from '../../components/FileDrop.jsx';
import { ProcessingNote, SuccessDownload, BusyLabel } from '../../components/ProcessUI.jsx';
import { formatBytes, downloadBlob, holdAtLeast } from '../../lib/files.js';

const FAQS = [
  {
    q: 'How do page ranges work?',
    a: 'Type the first and last page you want, counting from 1. Extracting pages 3 to 5 from a 10-page document creates a new 3-page PDF with the original quality and formatting. Leave the range at the full document and you simply get a copy.',
  },
  {
    q: 'Can I extract pages that are not next to each other?',
    a: 'Yes. Type the pages you want in the Pages to extract box, for example 1-3, 7, 10-12, and the tool builds one PDF with those pages in the order you typed them. Ranges and single pages can be mixed, spaces are fine, and a page listed twice is included only once. Leave the box empty to use the From page and To page range instead.',
  },
  {
    q: 'Can I split a PDF into equal chunks?',
    a: 'Yes. Set the pages per file, for example 2, and the tool cuts the document into equal parts: a 10-page PDF becomes 5 files of 2 pages each. The parts are packed into a single ZIP download, so you save one file instead of many separate downloads. The last part is shorter when the page count does not divide evenly.',
  },
  {
    q: 'Can I extract only the odd or even pages?',
    a: 'Yes. Use Extract odd pages or Extract even pages and the tool builds one PDF with pages 1, 3, 5 and so on, or pages 2, 4, 6 and so on. This is handy after scanning a double sided document in two passes, or when you only need the front or back sides of a pack. A one page PDF has an odd page but no even pages, so the even option reports that instead of making an empty file.',
  },
  {
    q: 'What does "every page separately" do?',
    a: 'It creates one single-page PDF per page, named with its page number, and packs them all into a single ZIP download. That avoids a flood of separate downloads and the browser permission prompt that comes with them. For big documents the range or custom pages option is still better when you only need a few pages.',
  },
  {
    q: 'Are my files uploaded anywhere?',
    a: 'No. The PDF is opened and split in your browser\'s memory. The file never leaves your device, so it is safe for personal and confidential documents.',
  },
  {
    q: 'Can I split a password-protected PDF?',
    a: 'No. Encrypted PDFs must be unlocked first with their password in a PDF reader that can remove protection. This tool reads standard, unencrypted PDFs.',
  },
];

const CONTENT = (
  <>
    <h2>Extract pages from a PDF</h2>
    <p>
      Sometimes you need one chapter, one signed page or one section of a long
      document, not the whole thing. Add a PDF, choose a page range or a custom
      list such as 1-3, 7, 10-12 to extract as a new file, cut it into equal
      chunks of a set number of pages, extract only the odd or even pages, or split every page into its own PDF
      delivered in one ZIP. Splitting copies pages
      exactly, so text, images and formatting are untouched, and it all happens in
      your browser with no upload.
    </p>
    <h2>Common reasons to split a PDF</h2>
    <ul>
      <li>Send only the relevant pages of a report or contract.</li>
      <li>Separate a scanned bundle into individual documents.</li>
      <li>Pull a single form out of a long pack.</li>
      <li>Share one chapter of an ebook or manual.</li>
    </ul>
    <p>
      Going the other way? <a href="/merge-pdf">Merge PDF</a> joins files together.
    </p>
    <h2>How splitting works under the hood</h2>
    <p>
      When you select a file, your browser reads it into memory and opens it with pdf-lib, an open source JavaScript library that runs on your device. The tool counts the pages, then copies only the pages you asked for into a brand new PDF document. That copy process matters for quality. The text, images, and layout for each selected page are carried across unchanged, so a page that was sharp and searchable in the original stays that way in the extract. Nothing is rendered as a picture and nothing is uploaded. For a custom page list, each listed page or range is copied in the order you typed it, so sections that sit far apart in the original end up side by side in the extract. For the every page separately option, the same step is repeated once per page and the single page files are packed into one ZIP download. A 20 page report splits in a moment, while a 300 page scanned book will take longer and use more memory, especially on a phone. For the equal chunks option, the same step is repeated once per chunk and the parts are packed into a single ZIP download, so you save one file instead of many separate downloads. The odd and even options copy every second page into one PDF, which suits double sided scans made in two passes.
    </p>
    <h2>Practical tips for accurate splits</h2>
    <ul>
      <li><strong>Find the real page numbers first.</strong> PDF page numbers and printed page numbers often differ. A book chapter that says page 45 in its footer might be the 52nd page of the PDF file once covers and introductions are counted. Open the document, scroll to the content you want, and note the position your reader shows before you type a range.</li>
      <li><strong>Extract in blocks for large jobs.</strong> If you need three separate sections from one long manual, run the tool three times with three ranges instead of splitting every page and deleting the files you do not need. You will end up with exactly the files you want and a cleaner downloads folder.</li>
      <li><strong>Rename results right away.</strong> Files named by range, such as pages 12 to 18, are hard to identify a week later. Rename each extract to describe its content, for example chapter 4 or signed agreement.</li>
      <li><strong>Keep the original untouched.</strong> Splitting never modifies your source file. Store the original safely so you can extract a different range later without having to rebuild anything with <a href="/merge-pdf">Merge PDF</a>.</li>
    </ul>
    <h2>A worked example</h2>
    <p>
      Imagine a 96 page tenancy pack that a landlord sent as a single file. You only need to forward the inventory section to a contractor. You open the pack, find the inventory starts on PDF page 71 and ends on page 78, and enter 71 as the first page and 78 as the last page. The tool returns an 8 page PDF that keeps the original formatting, check boxes, and photos at full quality. Instead of sending a 14 MB file and asking the contractor to hunt through it, you send a file of roughly 1.5 MB that opens directly on the relevant section. If you also need the signed agreement on pages 88 to 91 for a different person, a second quick extraction gives you that as its own 4 page file, with no need to share the rest of the pack.
    </p>
    <h2>Common mistakes to avoid</h2>
    <ul>
      <li><strong>Using off by one ranges.</strong> Ranges here are inclusive. Asking for pages 5 to 10 gives you six pages, not five, because both the starting and ending pages are included. Counting inclusively before you start prevents missing a final page or including an extra one.</li>
      <li><strong>Splitting every page when you only need a few.</strong> Choosing the separate pages option on a 150 page document creates a ZIP holding 150 files. Use a range or a custom page list whenever you know which pages you need.</li>
      <li><strong>Typing a custom list the tool cannot read.</strong> Separate entries with commas and write ranges with a hyphen, for example 1-3, 7, 10-12. A page number past the end of the document stops the extraction with a message naming the problem, so nothing is silently left out.</li>
      <li><strong>Trying to split an encrypted file.</strong> A file that needs a password to open cannot be read by the browser tool. Unlock it first in a reader that supports removing protection with the correct password, save an unprotected copy, and then split that copy.</li>
    </ul>
    <p>
      After extracting, open the new file and scroll through it once. A ten second check confirms the first and last pages are the ones you intended.
    </p>
  </>
);

export function parsePageList(text, pageCount) {
  const indices = [];
  const seen = new Set();
  const tokens = text.split(',').map((t) => t.trim()).filter(Boolean);
  if (!tokens.length) return { error: 'Type at least one page, for example 1-3, 7, 10-12.' };
  for (const token of tokens) {
    const m = token.match(/^(\d+)\s*(?:-\s*(\d+))?$/);
    if (!m) return { error: `Could not read "${token}". Use page numbers and ranges separated by commas, for example 1-3, 7, 10-12.` };
    const start = parseInt(m[1], 10);
    const end = m[2] ? parseInt(m[2], 10) : start;
    if (start < 1 || end < start) return { error: `"${token}" is not a valid range. The first page must come before the last.` };
    if (end > pageCount) return { error: `Page ${end} is past the end of this ${pageCount}-page PDF.` };
    for (let i = start; i <= end; i += 1) {
      if (!seen.has(i)) { seen.add(i); indices.push(i - 1); }
    }
  }
  return { indices };
}

export function parityIndices(pageCount, parity) {
  const indices = [];
  for (let i = 0; i < pageCount; i += 1) {
    if ((i + 1) % 2 === (parity === 'odd' ? 1 : 0)) indices.push(i);
  }
  return indices;
}

export default function SplitPdf() {
  const [file, setFile] = useState(null);
  const [pageCount, setPageCount] = useState(0);
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(1);
  const [chunkSize, setChunkSize] = useState(2);
  const [busy, setBusy] = useState(false);
  const [action, setAction] = useState('');
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [chunkResult, setChunkResult] = useState(null);
  const [everyResult, setEveryResult] = useState(null);
  const [customPages, setCustomPages] = useState('');

  const onFiles = async (files) => {
    const f = files[0];
    setStatus(null);
    setResult(null);
    setChunkResult(null);
    setEveryResult(null);
    setFile(null);
    setPageCount(0);
    try {
      const bytes = await f.arrayBuffer();
      const doc = await PDFDocument.load(bytes, { ignoreEncryption: true });
      setFile(f);
      setPageCount(doc.getPageCount());
      setFrom(1);
      setTo(doc.getPageCount());
    } catch (e) {
      setStatus({ ok: false, msg: 'That file could not be read as a PDF. It may be damaged or encrypted.' });
    }
  };

  const loadSource = async () => {
    const bytes = await file.arrayBuffer();
    return PDFDocument.load(bytes, { ignoreEncryption: true });
  };

  const extractRange = async () => {
    if (!file) return;
    const start = Math.max(1, Math.min(from, pageCount));
    const end = Math.max(start, Math.min(to, pageCount));
    let custom = null;
    if (customPages.trim()) {
      custom = parsePageList(customPages, pageCount);
      if (custom.error) {
        setStatus({ ok: false, msg: custom.error });
        setResult(null);
        return;
      }
    }
    const started = Date.now();
    setBusy(true);
    setAction('range');
    setStatus(null);
    setResult(null);
    setChunkResult(null);
    setEveryResult(null);
    try {
      const src = await loadSource();
      const out = await PDFDocument.create();
      const indices = custom ? custom.indices : [];
      if (!custom) for (let i = start - 1; i <= end - 1; i += 1) indices.push(i);
      const pages = await out.copyPages(src, indices);
      pages.forEach((p) => out.addPage(p));
      const saved = await out.save();
      await holdAtLeast(started);
      setResult({
        blob: new Blob([saved], { type: 'application/pdf' }),
        name: custom ? 'extracted-pages.pdf' : `pages-${start}-to-${end}.pdf`,
        pages: indices.length,
        size: saved.length,
      });
    } catch (e) {
      setStatus({ ok: false, msg: 'Splitting failed. The file may be damaged or encrypted.' });
    }
    setBusy(false);
    setAction('');
  };

  const extractParity = async (parity) => {
    if (!file) return;
    const indices = parityIndices(pageCount, parity);
    if (!indices.length) {
      setStatus({ ok: false, msg: `This PDF has no ${parity} pages to extract.` });
      setResult(null);
      return;
    }
    const started = Date.now();
    setBusy(true);
    setAction(parity);
    setStatus(null);
    setResult(null);
    setChunkResult(null);
    setEveryResult(null);
    try {
      const src = await loadSource();
      const out = await PDFDocument.create();
      const pages = await out.copyPages(src, indices);
      pages.forEach((p) => out.addPage(p));
      const saved = await out.save();
      await holdAtLeast(started);
      const base = file.name.replace(/\.pdf$/i, '');
      setResult({
        blob: new Blob([saved], { type: 'application/pdf' }),
        name: `${base}-${parity}-pages.pdf`,
        pages: indices.length,
        size: saved.length,
      });
    } catch (e) {
      setStatus({ ok: false, msg: 'Splitting failed. The file may be damaged or encrypted.' });
    }
    setBusy(false);
    setAction('');
  };

  const splitEvery = async () => {
    if (!file) return;
    const started = Date.now();
    setBusy(true);
    setAction('every');
    setStatus(null);
    setResult(null);
    setChunkResult(null);
    setEveryResult(null);
    try {
      const src = await loadSource();
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const base = file.name.replace(/\.pdf$/i, '');
      const width = String(pageCount).length;
      for (let i = 0; i < pageCount; i += 1) {
        const out = await PDFDocument.create();
        const [page] = await out.copyPages(src, [i]);
        out.addPage(page);
        const saved = await out.save();
        zip.file(`${base}-page-${String(i + 1).padStart(width, '0')}.pdf`, saved);
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      await holdAtLeast(started);
      setEveryResult({ blob, name: `${base}-pages.zip`, count: pageCount, size: blob.size });
    } catch (e) {
      setStatus({ ok: false, msg: 'Splitting failed. The file may be damaged or encrypted.' });
    }
    setBusy(false);
    setAction('');
  };

  const splitEveryN = async () => {
    if (!file) return;
    const n = Math.max(1, Math.min(chunkSize || 2, pageCount));
    const started = Date.now();
    setBusy(true);
    setAction('chunks');
    setStatus(null);
    setResult(null);
    setChunkResult(null);
    setEveryResult(null);
    try {
      const src = await loadSource();
      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const base = file.name.replace(/\.pdf$/i, '');
      let count = 0;
      for (let s = 0; s < pageCount; s += n) {
        const e = Math.min(s + n - 1, pageCount - 1);
        const out = await PDFDocument.create();
        const indices = [];
        for (let i = s; i <= e; i += 1) indices.push(i);
        const pages = await out.copyPages(src, indices);
        pages.forEach((p) => out.addPage(p));
        const saved = await out.save();
        zip.file(`${base}-pages-${s + 1}-to-${e + 1}.pdf`, saved);
        count += 1;
      }
      const blob = await zip.generateAsync({ type: 'blob' });
      await holdAtLeast(started);
      setChunkResult({
        blob,
        name: 'split-pdfs.zip',
        count,
        perFile: n,
        pages: pageCount,
        size: blob.size,
      });
    } catch (e) {
      setStatus({ ok: false, msg: 'Splitting failed. The file may be damaged or encrypted.' });
    }
    setBusy(false);
    setAction('');
  };

  return (
    <ToolLayout
      slug="split-pdf"
      path="/split-pdf"
      title="Split PDF: Extract Pages from Any PDF File | ToolNest"
      description="Split a PDF, extract pages like 1-3, 7, 10-12, odd or even pages, or save every page in one ZIP. Free, private, in your browser."
      h1="Split PDF"
      intro="Extract a page range or a custom list like 1-3, 7, 10-12 from a PDF, take only the odd or even pages, split it into equal chunks, or save every page in one ZIP. Your file is processed in your browser and never uploaded."
      faqs={FAQS}
      content={CONTENT}
    >
      <FileDrop accept="application/pdf,.pdf" onFiles={onFiles} label="Drop a PDF here, or click to choose one" />

      {file && pageCount > 0 && (
        <>
          <p className="hint" style={{ marginTop: 14 }}>
            {file.name}: {pageCount} pages, {formatBytes(file.size)}
          </p>
          <div className="row">
            <div className="field">
              <label htmlFor="split-from">From page</label>
              <input id="split-from" type="text" inputMode="numeric" value={from} onChange={(e) => setFrom(parseInt(e.target.value, 10) || 1)} />
            </div>
            <div className="field">
              <label htmlFor="split-to">To page</label>
              <input id="split-to" type="text" inputMode="numeric" value={to} onChange={(e) => setTo(parseInt(e.target.value, 10) || 1)} />
            </div>
            <div className="field">
              <label htmlFor="split-chunk">Pages per file</label>
              <input id="split-chunk" type="text" inputMode="numeric" value={chunkSize} onChange={(e) => setChunkSize(parseInt(e.target.value, 10) || 2)} />
            </div>
          </div>
          <div className="field" style={{ marginTop: 12 }}>
            <label htmlFor="split-custom">Pages to extract (optional, overrides the range)</label>
            <input id="split-custom" type="text" value={customPages} onChange={(e) => setCustomPages(e.target.value)} placeholder="For example 1-3, 7, 10-12" />
            <p className="hint">Mix ranges and single pages. Pages are copied in the order you type them. Leave empty to use the From page and To page range.</p>
          </div>
        </>
      )}

      {status && <div className={`message ${status.ok ? 'ok' : 'err'}`}>{status.msg}</div>}
      {busy && <ProcessingNote label={action === 'every' ? 'Splitting every page...' : action === 'chunks' ? 'Splitting into equal parts...' : action === 'odd' || action === 'even' ? `Extracting ${action} pages...` : 'Extracting your pages...'} />}
      {result && !busy && (
        <SuccessDownload
          message={`Your pages have been extracted into a new PDF (${result.pages} page${result.pages === 1 ? '' : 's'}, ${formatBytes(result.size)}). Click Download to save it.`}
          buttonLabel="Download extracted PDF"
          onDownload={() => downloadBlob(result.blob, result.name)}
        />
      )}
      {chunkResult && !busy && (
        <SuccessDownload
          message={`Your PDF has been split into ${chunkResult.count} files of up to ${chunkResult.perFile} pages each (${chunkResult.pages} pages total, ${formatBytes(chunkResult.size)} as a ZIP). Click Download to save them all in one file.`}
          buttonLabel="Download split PDFs as ZIP"
          onDownload={() => downloadBlob(chunkResult.blob, chunkResult.name)}
        />
      )}
      {everyResult && !busy && (
        <SuccessDownload
          message={`Your PDF has been split into ${everyResult.count} single-page PDFs (${formatBytes(everyResult.size)} as a ZIP). Click Download to save them all in one file.`}
          buttonLabel="Download all pages as ZIP"
          onDownload={() => downloadBlob(everyResult.blob, everyResult.name)}
        />
      )}
      <div className="btn-row">
        <button type="button" className="btn" onClick={extractRange} disabled={busy || !file}>
          {busy && action === 'range' ? <BusyLabel label="Extracting your pages..." /> : customPages.trim() ? 'Extract listed pages' : 'Extract page range'}
        </button>
        <button type="button" className="btn secondary" onClick={splitEveryN} disabled={busy || !file}>
          {busy && action === 'chunks' ? <BusyLabel accent label="Splitting into equal parts..." /> : 'Split every N pages'}
        </button>
        <button type="button" className="btn secondary" onClick={() => extractParity('odd')} disabled={busy || !file}>
          {busy && action === 'odd' ? <BusyLabel accent label="Extracting odd pages..." /> : 'Extract odd pages'}
        </button>
        <button type="button" className="btn secondary" onClick={() => extractParity('even')} disabled={busy || !file}>
          {busy && action === 'even' ? <BusyLabel accent label="Extracting even pages..." /> : 'Extract even pages'}
        </button>
        <button type="button" className="btn secondary" onClick={splitEvery} disabled={busy || !file}>
          {busy && action === 'every' ? <BusyLabel accent label="Splitting every page..." /> : 'Split every page separately'}
        </button>
      </div>
    </ToolLayout>
  );
}
