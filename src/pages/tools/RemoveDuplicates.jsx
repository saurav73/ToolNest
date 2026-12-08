import React, { useMemo, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import CopyButton from '../../components/CopyButton.jsx';

const FAQS = [
  {
    q: 'What counts as a duplicate line?',
    a: 'By default, lines that match exactly after trimming spaces at the start and end. Turn on case-sensitive matching if "Apple" and "apple" should count as different lines; with it off, they are treated as the same and the first version is kept.',
  },
  {
    q: 'What happens to blank lines?',
    a: 'Blank lines are removed by default, since they are rarely wanted in a cleaned list. Untick "Remove empty lines" if you need to keep them; repeated blank lines will still be deduplicated down to one unless duplicates are kept.',
  },
  {
    q: 'Can I see only the lines that repeat?',
    a: 'Yes. Choose Only duplicates in the Output options. It lists each line that appears more than once, once each, in the order it first appeared, so you can spot repeated emails, IDs or SKUs in an export without cleaning the list first.',
  },
  {
    q: 'Can I count how often each line appears?',
    a: 'Yes. Choose Count per line. Every distinct line comes with its count, most frequent first, separated by a tab so the result pastes straight into a spreadsheet. Sort A to Z orders the lines alphabetically instead of by count.',
  },
  {
    q: 'Can I keep the last copy instead of the first?',
    a: 'Yes. Tick "Keep the last copy of each repeated line" in the Options. Each line once then keeps the newest copy of every repeated entry, in the order the last copies appear, so a corrected spelling or a newer address at the bottom of the list wins over the older one at the top.',
  },
  {
    q: 'Can I sort the list at the same time?',
    a: 'Yes. Choose Sort A to Z for an alphabetical list, or Reverse lines to flip the current order without sorting. Both combine with duplicate removal, so you can dedupe and sort in a single pass.',
  },
  {
    q: 'How big a list can this handle?',
    a: 'Because everything runs in your browser, lists of tens of thousands of lines are fine. Very large pasted text (several megabytes) will still work, just a little more slowly.',
  },
];

const CONTENT = (
  <>
    <h2>Clean up messy lists in seconds</h2>
    <p>
      Duplicate lines creep into everything: merged spreadsheets, keyword lists,
      email lists, inventory exports and log files. Paste your list here and this
      tool removes every repeated line, keeping the first or the last copy of
      each one, with options to ignore case, trim stray spaces, drop empty
      lines, sort the result A to Z, or reverse it. The counter
      shows exactly how many duplicates were removed. Switch the output to list
      only the lines that repeat, only the lines that appear once, or a count of
      how often each line appears, so the same list answers whichever question
      you actually have.
    </p>
    <h2>Everyday jobs for this tool</h2>
    <ul>
      <li>Merge two contact or keyword lists without double entries.</li>
      <li>Turn a shuffled export into a clean alphabetical list.</li>
      <li>Find how many unique values a column really contains.</li>
      <li>Prepare lists for import into spreadsheets, CRMs and email tools.</li>
    </ul>
    <h2>How the deduplication works under the hood</h2>
    <p>
      The tool splits your pasted text into separate lines and then walks through
      them from top to bottom, building a count table of every distinct line and
      how often it appears. Each output mode reads that table differently. Each
      line once keeps the first version of every entry and drops the repeats,
      so the first version of a repeated entry is the one that survives by
      default. Tick Keep the last copy and the surviving version is the last
      one instead, with the cleaned list in the order the last copies appear.
      Only duplicates lists just the entries whose count is more than
      one, once each, in the order the surviving copies appear. Only lines that appear once lists just the entries whose
      count is exactly one. Count per line lists every distinct entry with its
      count in front, most frequent first. The options change how the comparison
      key is built. With trimming on, spaces at the start and end are removed
      before comparing, so a line with stray spaces still matches its clean twin,
      and the trimmed version is what appears in the output. With case-sensitive
      matching off, the key is lowercased, so "Apple" and "apple" collide and
      count as one line, though the output keeps the capitalization of whichever
      version survives. Empty lines are dropped before the comparison step when
      that option is on. Sorting and reversing happen only after the mode has
      picked its lines, so they arrange the result and never bring a duplicate
      back. The counters describe the non-empty input lines, the lines produced,
      and the difference between the two.
    </p>
    <h2>A worked example</h2>
    <p>
      Paste this eight line list: apple, banana, Apple, cherry, banana, one blank
      line, date, apple. With the default options, meaning case-insensitive
      matching, trimming on and empty lines removed, the output is four lines:
      apple, banana, cherry, date. The statistics report 7 lines in, because the
      blank line is not counted, 4 unique lines out, and 3 duplicates removed:
      the capital "Apple", the second "banana" and the second "apple". Now tick
      case-sensitive matching and run the same list again. This time "Apple" is
      treated as its own entry, the output grows to five lines, and only 2
      duplicates are removed. That one checkbox is the difference between a clean
      fruit list and a correct list of case-sensitive product codes. The same
      list answers the other questions too. Switch the output to Only duplicates
      and you get two lines, apple and banana, the entries that repeat. Switch
      to Only lines that appear once and you get cherry and date. Switch to
      Count per line and you get 3 apple, 2 banana, 1 cherry, 1 date, most
      frequent first, ready to paste into a spreadsheet. Tick Keep the last
      copy on the same list and the cleaned output changes to cherry, banana,
      date, apple, in the order the last copies appear, with the lowercase apple
      from the bottom of the list surviving instead of the capital Apple near
      the top.
    </p>
    <h2>Tips for getting better results</h2>
    <ul>
      <li><strong>Keep a copy of the original:</strong> deduplication cannot be undone once you paste over your source, so save the raw list first, especially when the removed count turns out larger than you expected.</li>
      <li><strong>Normalize before you dedupe:</strong> if entries differ only in capitalization, run the list through the <a href="/case-converter">Case Converter</a> set to lowercase first, so visually identical entries match even with case-sensitive matching on.</li>
      <li><strong>Merging two lists is just pasting:</strong> paste the second list directly underneath the first and dedupe once; every overlap between the two lists disappears in a single pass.</li>
      <li><strong>Use the removed count as a sanity check:</strong> if you expected about ten overlaps and the tool reports two hundred, your source data probably has a formatting quirk worth investigating before you import the result.</li>
      <li><strong>Audit before you clean:</strong> switch to Only duplicates first to see exactly which entries repeat, then switch back to Each line once for the cleaned list.</li>
      <li><strong>Count per line turns a log into a frequency table:</strong> paste error lines or search terms and the most common entry sits at the top, with its count beside it.</li>
      <li><strong>Keep the newest copy when a list grows by appending:</strong> if corrections are added at the bottom of a list, tick Keep the last copy so the newest spelling, address or price wins over the older one above it.</li>
    </ul>
    <h2>Common mistakes to avoid</h2>
    <ul>
      <li><strong>Expecting near duplicates to match:</strong> lines that differ by an internal extra space, a trailing word or a punctuation mark are different lines to any exact matching tool, so tidy obvious variants in your source or by hand.</li>
      <li><strong>Turning case sensitivity off for codes:</strong> in SKUs, usernames and voucher codes, upper and lower case often identify genuinely different items, and merging them silently loses real entries.</li>
      <li><strong>Forgetting which copy wins:</strong> by default the first version of a line survives, so put your preferred spelling or capitalization first if the list mixes both. Tick Keep the last copy when the newest entry at the bottom is the one you want.</li>
      <li><strong>Assuming A to Z sorting understands numbers:</strong> sorting compares lines as text, so "Item 10" sorts before "Item 2"; pad numbers to the same width, such as "Item 02", if numeric order matters.</li>
      <li><strong>Reading the count output as a cleaned list:</strong> Count per line shows every distinct line with a number in front, so paste it into a spreadsheet, not back into the list you are cleaning.</li>
    </ul>
  </>
);

export default function RemoveDuplicates() {
  const [input, setInput] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [trimLines, setTrimLines] = useState(true);
  const [dropEmpty, setDropEmpty] = useState(true);
  const [order, setOrder] = useState('keep');
  const [mode, setMode] = useState('once');
  const [keepLast, setKeepLast] = useState(false);

  const result = useMemo(() => {
    const rawLines = input === '' ? [] : input.split('\n');
    const counts = new Map();
    let before = 0;
    for (const raw of rawLines) {
      const line = trimLines ? raw.trim() : raw;
      if (dropEmpty && line === '') continue;
      before += 1;
      const key = caseSensitive ? line : line.toLowerCase();
      const entry = counts.get(key);
      if (entry) { entry.count += 1; entry.last = before - 1; entry.lastLine = line; }
      else counts.set(key, { line, lastLine: line, count: 1, first: before - 1, last: before - 1 });
    }
    const entries = [...counts.values()];
    const rows = entries.map((e) => ({ line: keepLast ? e.lastLine : e.line, count: e.count, pos: keepLast ? e.last : e.first }));
    const byPos = (a, b) => a.pos - b.pos;
    let out;
    if (mode === 'dups') out = rows.filter((e) => e.count > 1).sort(byPos);
    else if (mode === 'unique') out = rows.filter((e) => e.count === 1).sort(byPos);
    else if (mode === 'count') out = [...rows].sort((a, b) => b.count - a.count || a.pos - b.pos);
    else out = [...rows].sort(byPos);
    if (order === 'az') out = [...out].sort((a, b) => a.line.localeCompare(b.line, undefined, { sensitivity: 'base' }));
    if (order === 'reverse') out = [...out].reverse();
    const output = mode === 'count'
      ? out.map((e) => `${e.count}\t${e.line}`).join('\n')
      : out.map((e) => e.line).join('\n');
    return {
      output,
      before,
      after: out.length,
      removed: before - out.length,
      repeatOcc: entries.filter((e) => e.count > 1).reduce((s, e) => s + e.count, 0),
    };
  }, [input, caseSensitive, trimLines, dropEmpty, order, mode, keepLast]);

  const modeLabels = {
    once: { out: 'Cleaned list', outPlaceholder: 'Your unique lines will appear here...', stat2: 'Unique lines', stat3: 'Duplicates removed', copy: 'Copy cleaned list' },
    dups: { out: 'Repeated lines', outPlaceholder: 'Lines that appear more than once will appear here...', stat2: 'Repeated lines', stat3: 'Repeat occurrences', copy: 'Copy repeated lines' },
    unique: { out: 'Lines that appear once', outPlaceholder: 'Lines with no duplicate will appear here...', stat2: 'Lines appearing once', stat3: 'Repeated lines removed', copy: 'Copy lines appearing once' },
    count: { out: 'Count per line', outPlaceholder: 'Each line with its count will appear here...', stat2: 'Distinct lines', stat3: 'Total occurrences', copy: 'Copy counts' },
  };
  const labels = modeLabels[mode];
  const stat3Value = mode === 'dups' ? result.repeatOcc : mode === 'count' ? result.before : result.removed;

  return (
    <ToolLayout
      slug="remove-duplicate-lines"
      path="/remove-duplicate-lines"
      title="Remove Duplicate Lines: Clean Lists Instantly | ToolNest"
      description="Remove duplicate lines, keep the first or last copy, list only the repeats or count each line. Free, private, in your browser."
      h1="Remove Duplicate Lines"
      intro="Paste a list and remove every repeated line, keeping the first or the last copy, or switch the output to show only the repeats, only the lines that appear once, or a count of each line. Sort A to Z or reverse it, with options for case sensitivity, trimming and empty lines."
      faqs={FAQS}
      content={CONTENT}
    >
      <div className="split">
        <div className="field">
          <label htmlFor="dup-in">Your list (one item per line)</label>
          <textarea
            id="dup-in"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={'apple\nbanana\napple\ncherry\nbanana'}
            aria-label="List with duplicates"
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="dup-out">{labels.out}</label>
          <textarea
            id="dup-out"
            className="output"
            value={result.output}
            readOnly
            placeholder={labels.outPlaceholder}
            aria-label="Deduplicated list"
          />
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat"><div className="num">{result.before}</div><div className="lbl">Lines in</div></div>
        <div className="stat"><div className="num">{result.after}</div><div className="lbl">{labels.stat2}</div></div>
        <div className="stat"><div className="num">{stat3Value}</div><div className="lbl">{labels.stat3}</div></div>
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <div className="field">
          <label>Options</label>
          <div className="checks">
            <label><input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} /> Case-sensitive matching</label>
            <label><input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} /> Trim spaces</label>
            <label><input type="checkbox" checked={dropEmpty} onChange={(e) => setDropEmpty(e.target.checked)} /> Remove empty lines</label>
            <label><input type="checkbox" checked={keepLast} onChange={(e) => setKeepLast(e.target.checked)} /> Keep the last copy of each repeated line</label>
          </div>
        </div>
        <div className="field">
          <label>Output</label>
          <div className="checks">
            <label><input type="radio" name="dup-mode" checked={mode === 'once'} onChange={() => setMode('once')} /> Each line once</label>
            <label><input type="radio" name="dup-mode" checked={mode === 'dups'} onChange={() => setMode('dups')} /> Only duplicates</label>
            <label><input type="radio" name="dup-mode" checked={mode === 'unique'} onChange={() => setMode('unique')} /> Only lines that appear once</label>
            <label><input type="radio" name="dup-mode" checked={mode === 'count'} onChange={() => setMode('count')} /> Count per line</label>
          </div>
        </div>
        <div className="field">
          <label>Line order</label>
          <div className="checks">
            <label><input type="radio" name="dup-order" checked={order === 'keep'} onChange={() => setOrder('keep')} /> Keep order</label>
            <label><input type="radio" name="dup-order" checked={order === 'az'} onChange={() => setOrder('az')} /> Sort A to Z</label>
            <label><input type="radio" name="dup-order" checked={order === 'reverse'} onChange={() => setOrder('reverse')} /> Reverse lines</label>
          </div>
        </div>
      </div>
      <div className="btn-row">
        <CopyButton text={result.output} label={labels.copy} />
        <button type="button" className="btn ghost" onClick={() => setInput('')} disabled={!input}>Clear</button>
      </div>
    </ToolLayout>
  );
}
