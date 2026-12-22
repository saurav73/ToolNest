import React, { useMemo, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import CopyButton from '../../components/CopyButton.jsx';
import { downloadBlob } from '../../lib/files.js';

function slugify(text, { separator, lower, removeStopwords }) {
  const cleaned = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  // Split into words first so the stop word filter can work on whole words.
  const words = cleaned.split(/[^a-zA-Z0-9]+/).filter(Boolean);
  const kept = removeStopwords
    ? words.filter((w) => !STOPWORDS.has(w.toLowerCase()))
    : words;
  let out = kept.join(separator);
  if (lower) out = out.toLowerCase();
  return out;
}

// Filler words that add length without meaning in a URL. Only pure filler
// is listed: words that change meaning, like "under" or "over", stay put.
const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'of', 'to', 'in', 'on', 'for', 'with',
  'by', 'at', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been',
  'it', 'its', 'this', 'that', 'these', 'those', 'but', 'so', 'if',
  'then', 'than', 'when',
]);

const FAQS = [
  {
    q: 'What is a URL slug?',
    a: 'A slug is the readable part at the end of a URL, such as the "how-to-bake-bread" in example.com/blog/how-to-bake-bread. Slugs identify a page in words people and search engines can understand, instead of numbers or random IDs.',
  },
  {
    q: 'What makes a good slug?',
    a: 'Short, descriptive and keyword-rich, in lowercase, with words separated by hyphens. Leave out filler words like "a" and "the" when the slug gets long: tick the "Remove common words" box above and they are dropped for you. Avoid dates unless the content is time-specific, and never change a slug after publishing without setting up a redirect.',
  },
  {
    q: 'Can I remove filler words automatically?',
    a: 'Yes. Tick "Remove common words" and the generator drops a, an, the, and, or, of, to, in, on, for, with, by and similar filler words from the slug, while keeping words that change meaning, such as "under" in "under 300 dollars". Numbers and your keywords are always kept.',
  },
  {
    q: 'Can I make slugs for a whole list of titles at once?',
    a: 'Yes. Paste one title per line and every line gets its own slug in the same order. Copy them all at once, or download a CSV with the title and slug side by side for a spreadsheet or CMS import. If two titles would produce the same slug, the later ones get a -2, -3 suffix so no two pages clash, unless you untick "Make duplicate slugs unique".',
  },
  {
    q: 'Hyphens or underscores?',
    a: 'Hyphens. Google treats hyphens as word separators in URLs, while underscores are treated as joiners, so "fresh-bread-recipe" reads as three words and "fresh_bread_recipe" reads as one long word. This tool offers underscores only for systems that require them.',
  },
  {
    q: 'What happens to accents and special characters?',
    a: 'Accents are converted to their plain letter (é becomes e), and anything that is not a letter or digit becomes a separator. That keeps slugs safe in every browser, server and CMS, including WordPress, which applies the same rules to post titles automatically.',
  },
];

const CONTENT = (
  <>
    <h2>Clean, readable URLs from any title</h2>
    <p>
      Type a headline, product name or phrase and this generator produces the URL
      slug for it: lowercase letters and numbers joined by your choice of separator,
      with punctuation, accents and extra spaces handled automatically, and an
      option to drop filler words like a, an and the. Paste a whole list, one title per line, and it makes a slug for every line at once, numbering duplicates so they stay unique, ready to copy or download as CSV. It mirrors
      the rules WordPress and most other content systems use, so the slug you copy
      here is the slug your page will actually get.
    </p>
    <h2>Where slugs matter</h2>
    <ul>
      <li><strong>Blog posts and articles:</strong> a slug with your main keyword supports the page title in search results.</li>
      <li><strong>Product pages:</strong> product-name slugs keep store URLs tidy and shareable.</li>
      <li><strong>Documentation and help centers:</strong> predictable slugs make pages easy to link and remember.</li>
    </ul>
    <h2>How this slug generator works</h2>
    <p>
      The conversion happens in your browser in a few clear stages. First, the text is normalized so accented letters are split into a base letter plus a separate accent mark. The tool then removes those accent marks, which is why a word with an accent ends up as plain, URL safe letters instead of percent encoded characters. Next, every run of characters that is not a letter or a number, including spaces, punctuation, symbols and emoji, is replaced with a single separator. If two separators would land next to each other, they are collapsed into one, and any separator at the very start or end is trimmed away. Finally, if lowercase is enabled, the whole result is folded to lowercase. Nothing is sent to a server, so you can safely test working titles, unreleased product names and draft headlines.
    </p>
    <h2>A worked example, step by step</h2>
    <p>
      Suppose your draft title is Cafe Review: 10 Best Espresso Machines Under 300 Dollars for 2026. With hyphens and lowercase selected, the accent is stripped from the first word, the colon and the exclamation style punctuation disappear, and each gap becomes one hyphen. The result is cafe-review-10-best-espresso-machines-under-300-dollars-for-2026, which is 64 characters long. That is clear, but a little long for sharing. Tick "Remove common words" and the same title becomes cafe-review-10-best-espresso-machines-under-300-dollars-2026 at 60 characters, dropping only the filler word "for". A tighter edit before you generate, such as Best Espresso Machines Under 300 Dollars, gives best-espresso-machines-under-300-dollars at 40 characters, keeping the keyword, the price point and the benefit while dropping the year, which you can update in the article without changing the URL later. Try both versions in the tool and compare length before you publish.
    </p>
    <h2>Practical tips for better slugs</h2>
    <ul>
      <li><strong>Put the main keyword early:</strong> the first three to five words carry the most weight for readers scanning search results, browser tabs and shared links, so lead with the topic rather than a series name or episode number.</li>
      <li><strong>Aim for three to six words:</strong> that range is long enough to describe the page and short enough to stay readable when the link is pasted into social posts, emails and chat messages without wrapping or truncation.</li>
      <li><strong>Match the slug to the page promise:</strong> if the title changes during editing, regenerate the slug from the final title so the URL, the heading and the content all describe the same thing.</li>
      <li><strong>Keep a consistent pattern across a section:</strong> if product pages use brand plus model, or guides use topic plus format, use the same pattern every time so visitors can predict URLs and find related pages by editing the address bar.</li>
      <li><strong>Check length with a counter:</strong> paste a long slug into the <a href="/word-counter">Word Counter</a> or <a href="/character-counter">Character Counter</a> if you need an exact character count for a CMS field with a strict limit.</li>
    </ul>
    <h2>Common slug mistakes to avoid</h2>
    <ul>
      <li><strong>Changing a live slug without a redirect:</strong> every bookmark, backlink and search listing still points at the old address, so an unredirected change creates a 404 page and loses the traffic you already earned.</li>
      <li><strong>Stuffing in every keyword variant:</strong> a slug that repeats the same idea three ways looks spammy to readers and adds length with no benefit. Pick the clearest phrasing once and stop.</li>
      <li><strong>Including dates, prices or stock numbers that will change:</strong> a slug that says 2025, a launch price, or a temporary discount ages badly. Keep changeable details in the page body, not in the permanent address.</li>
      <li><strong>Leaving in stop words until the slug balloons:</strong> words such as a, and, the and for are harmless in short slugs, but in a long title they waste characters. Tick "Remove common words" above and the generator drops them for you instead of leaving the trimming to you.</li>
      <li><strong>Mixing separators and case in one site:</strong> using hyphens on one page, underscores on the next and capitals on a third confuses visitors and can create duplicate looking URLs on case sensitive servers. Set one house style and stick to it.</li>
    </ul>
  </>
);

export default function SlugGenerator() {
  const [text, setText] = useState('');
  const [separator, setSeparator] = useState('-');
  const [lower, setLower] = useState(true);
  const [removeStopwords, setRemoveStopwords] = useState(false);
  const [unique, setUnique] = useState(true);

  const lines = useMemo(() => text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean), [text]);
  const rows = useMemo(() => {
    const seen = new Map();
    return lines.map((title) => {
      let slug = slugify(title, { separator, lower, removeStopwords });
      if (unique && slug) {
        const n = (seen.get(slug) || 0) + 1;
        seen.set(slug, n);
        if (n > 1) slug = `${slug}${separator}${n}`;
      }
      return { title, slug };
    });
  }, [lines, separator, lower, removeStopwords, unique]);
  const slug = rows.length === 1 ? rows[0].slug : '';
  const allSlugs = rows.map((r) => r.slug).join('\n');
  const downloadCsv = () => {
    const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = ['title,slug', ...rows.map((r) => `${esc(r.title)},${esc(r.slug)}`)].join('\n');
    downloadBlob(new Blob([csv], { type: 'text/csv' }), 'slugs.csv');
  };

  return (
    <ToolLayout
      slug="slug-generator"
      path="/slug-generator"
      title="Slug Generator: Turn Titles into Clean URLs | ToolNest"
      description="Turn titles into clean URL slugs, one or a whole list at once, with stop word removal and CSV download. Free, private, in your browser."
      h1="Slug Generator"
      intro="Turn any title or phrase into a clean, URL-friendly slug, or paste a whole list, one title per line, and get a slug for every line. Choose hyphens or underscores, remove common filler words in one click, then copy the result or download it as CSV."
      faqs={FAQS}
      content={CONTENT}
    >
      <div className="field">
        <label htmlFor="slug-in">Title or phrase, or a list (one title per line)</label>
        <textarea
          id="slug-in"
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={'e.g. 10 Easy Ways to Bake Better Bread at Home!\nPaste more titles, one per line, for bulk slugs.'}
          autoFocus
        />
      </div>
      <div className="row">
        <div className="field">
          <label>Separator</label>
          <div className="checks">
            <label><input type="radio" name="slug-sep" checked={separator === '-'} onChange={() => setSeparator('-')} /> Hyphen (-)</label>
            <label><input type="radio" name="slug-sep" checked={separator === '_'} onChange={() => setSeparator('_')} /> Underscore (_)</label>
          </div>
        </div>
        <div className="field">
          <label>Letter case</label>
          <div className="checks">
            <label><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> Lowercase the slug</label>
            <label><input type="checkbox" checked={removeStopwords} onChange={(e) => setRemoveStopwords(e.target.checked)} /> Remove common words (a, an, the, and, of, for...)</label>
            <label><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /> Make duplicate slugs unique (-2, -3)</label>
          </div>
        </div>
      </div>
      {rows.length > 1 ? (
        <div className="field">
          <label htmlFor="slug-out">Your slugs ({rows.length})</label>
          <textarea id="slug-out" rows={Math.min(12, rows.length)} className="mono" value={allSlugs} readOnly aria-label="Generated slugs" />
        </div>
      ) : (
        <div className="field">
          <label htmlFor="slug-out">Your slug</label>
          <input id="slug-out" type="text" className="mono" value={slug} readOnly placeholder="your-slug-will-appear-here" aria-label="Generated slug" />
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={rows.length > 1 ? allSlugs : slug} label={rows.length > 1 ? 'Copy all slugs' : 'Copy slug'} />
        {rows.length > 1 && <button type="button" className="btn secondary" onClick={downloadCsv}>Download CSV (title, slug)</button>}
        <button type="button" className="btn ghost" onClick={() => setText('')} disabled={!text}>Clear</button>
      </div>
    </ToolLayout>
  );
}
