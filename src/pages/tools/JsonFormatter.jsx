import React, { useMemo, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import CopyButton from '../../components/CopyButton.jsx';
import { downloadBlob } from '../../lib/files.js';

const FAQS = [
  {
    q: 'What does JSON validation check?',
    a: 'The validator parses your text with the same strict rules every JSON parser uses: keys must be in double quotes, strings cannot use single quotes, trailing commas are not allowed, and brackets must match. When something is wrong, the error message points at the position of the problem so you can find it quickly.',
  },
  {
    q: 'What is the difference between formatting and minifying?',
    a: 'Formatting (or pretty-printing) adds line breaks and indentation so humans can read the structure. Minifying removes all unnecessary whitespace so the same data takes the fewest possible bytes, which is how JSON is usually sent between servers.',
  },
  {
    q: 'Is my JSON uploaded anywhere?',
    a: 'No. Parsing and formatting happen in your browser, so it is safe to use with configuration files, API responses and other data you would not paste into a stranger\'s server.',
  },
  {
    q: 'Why does my JSON fail with single quotes?',
    a: 'The JSON standard requires double quotes around keys and string values. Single-quoted text is valid in JavaScript object literals but not in JSON. Replace single quotes with double quotes and escape any double quotes inside the values.',
  },
  {
    q: 'Can I sort the keys alphabetically?',
    a: 'Yes. Turn on "Sort keys A to Z" before you press Format or Minify. Every object in the document is rebuilt with its keys in alphabetical order, at every nesting level, so two documents that hold the same data compare cleanly. Array order is never changed, and with the option off the original key order is kept exactly.',
  },
  {
    q: 'Can I convert JSON to CSV?',
    a: 'Yes. Press Convert to CSV and an array of objects becomes a spreadsheet table: every key found in any record becomes a column header, each object becomes one row, and a row missing a key gets an empty cell. A single object becomes a one-row file, and nested values are written as JSON inside their cell. Copy the CSV or download it as data.csv, ready for Excel or Google Sheets.',
  },
];

const CONTENT = (
  <>
    <h2>Readable JSON in one click</h2>
    <p>
      JSON from an API or log file usually arrives as one dense line. Paste it here
      to format it with clean indentation, or minify readable JSON back into a
      single line for transport. If the JSON is an array of records, you can
      also convert it to CSV, one row per record, ready for a spreadsheet.
      If the JSON is broken, the tool tells you what the parser objected to and where, instead of a vague failure.
    </p>
    <h2>Common JSON mistakes this catches</h2>
    <ul>
      <li>Trailing commas after the last item in an object or array.</li>
      <li>Single quotes or unquoted keys.</li>
      <li>Missing commas between items, and unmatched braces or brackets.</li>
      <li>Comments pasted in from JavaScript, which JSON does not allow.</li>
    </ul>
    <h2>How formatting and validation work under the hood</h2>
    <p>
      When you press Format, the tool hands your text to the strict JSON parser
      built into your browser. The parser reads the text character by character,
      building objects, arrays, strings, numbers, booleans and null values, and
      it stops at the first thing it cannot make sense of. That stopping point
      is what the error message reports, converted here into a line and column
      so you can jump straight to the problem. If the text parses cleanly, the
      tool writes the data back out with your chosen indentation, two spaces,
      four spaces or tabs. Minifying does the same round trip but writes with
      no optional whitespace at all. Because the output is regenerated from the
      parsed data rather than tidied up as raw text, formatting can never
      accidentally change a value, and invalid input can never slip through
      dressed up as valid output. By default the original key order is kept;
      turn on "Sort keys A to Z" and every object is rebuilt with its keys in
      alphabetical order instead, which is handy when you compare two documents
      that hold the same data in a different order. Converting to CSV reads
      the same parsed data: the header lists every key found in any record,
      in the order each key first appears, and each object becomes one row,
      with an empty cell where a record lacks that key. A value that holds a
      comma, a quote or a line break is wrapped in quotes with the inner
      quotes doubled, the escaping rule from RFC 4180, and a nested object or
      array is written into its cell as JSON, so nothing is dropped.
    </p>
    <h2>Open the CSV in a spreadsheet</h2>
    <ul>
      <li><strong>Download data.csv and open it directly:</strong> the file starts with a UTF-8 marker, so Excel reads accented characters correctly instead of mangling them.</li>
      <li><strong>Check the header first:</strong> the first line lists every column. If a record has an extra field the others lack, that column still appears, with empty cells for the records without it.</li>
      <li><strong>Nested data stays readable:</strong> a cell holding a nested object or array shows its JSON text. Flatten it first with a query tool if you need one column per nested field.</li>
    </ul>
    <h2>Practical tips for debugging faster</h2>
    <ul>
      <li><strong>Start at the reported position, then look just before it:</strong> parsers often notice a mistake one token late, so a missing comma usually hides at the end of the previous line.</li>
      <li><strong>Format in stages when editing by hand:</strong> paste, format, make one change, format again. If it suddenly fails, your last change is the culprit and the search area stays small.</li>
      <li><strong>Watch string escapes:</strong> a backslash, a quote or a line break inside a value must be escaped. File paths copied from Windows and text with quotes are the usual troublemakers.</li>
      <li><strong>Check the very end of the document:</strong> truncated copies from logs and terminals often cut the closing brackets. Counting opening and closing braces after formatting is a quick sanity check.</li>
      <li><strong>Minify before measuring:</strong> if you are checking a payload size limit, minified output shows the true transfer size with no pretty printing overhead included.</li>
    </ul>
    <h2>A worked example</h2>
    <p>
      An API returns this in one line: a user object with an id of 42, a name,
      an active flag set to true, and a tags array holding admin and editor.
      Formatted with two space indentation, it becomes about ten short lines
      where the nesting is obvious at a glance, and you can see immediately
      that tags is an array while the other values are plain fields. Now add a
      trailing comma after the last tag, an easy slip when copying from
      JavaScript. Validation fails and the message points to the position
      right after that comma, around line 8 depending on layout. Delete the
      comma, format again, and the same document minifies back to a single
      line of about 90 characters, ready to paste into a request body or a
      configuration field with a strict size limit.
    </p>
    <h2>More mistakes worth knowing</h2>
    <ul>
      <li><strong>Using undefined, NaN or functions:</strong> these exist in JavaScript but have no place in JSON. Convert undefined to null and leave functions out entirely.</li>
      <li><strong>Writing numbers with leading zeros or bare decimal points:</strong> values such as 007 or .5 are rejected. Write 7 and 0.5 instead.</li>
      <li><strong>Mixing up similar looking characters:</strong> smart quotes pasted from a word processor look like double quotes but are not. Retype quotes in a plain text editor if validation keeps failing on a line that looks fine.</li>
      <li><strong>Assuming formatted means correct data:</strong> validation proves the structure is legal, not that the values are right. A price stored as a string will format beautifully and still break code that expects a number.</li>
      <li><strong>Editing the minified version by hand:</strong> one deleted character in a single line document is hard to spot. Keep a formatted copy as your working version and minify only for delivery.</li>
    </ul>
    <p>
      Working with encoded data as well? The{' '}
      <a href="/base64-encoder-decoder">Base64 Encoder and Decoder</a> handles
      the strings that often travel inside JSON payloads.
    </p>
  </>
);

function sortKeysDeep(value) {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value && typeof value === 'object') {
    const sorted = {};
    for (const key of Object.keys(value).sort()) sorted[key] = sortKeysDeep(value[key]);
    return sorted;
  }
  return value;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/** One CSV cell, quoted per RFC 4180 when it holds a comma, quote or newline. */
function csvCell(value) {
  if (value === null || value === undefined) return '';
  const text = typeof value === 'string'
    ? value
    : (typeof value === 'object' ? JSON.stringify(value) : String(value));
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Turn parsed JSON into CSV: an array of objects becomes one row per object
 * with the union of keys as the header, a single object becomes one row,
 * an array of arrays becomes ready-made rows, and an array of plain values
 * becomes a single "value" column. Returns { csv, rows, cols } or { error }.
 */
function jsonToCsv(value) {
  let rows;
  if (isPlainObject(value)) {
    rows = [value];
  } else if (Array.isArray(value)) {
    if (value.length === 0) {
      return { error: 'The array is empty, so there are no rows to write as CSV.' };
    }
    if (value.every(isPlainObject)) {
      rows = value;
    } else if (value.every(Array.isArray)) {
      return {
        csv: value.map((row) => row.map(csvCell).join(',')).join('\n'),
        rows: value.length,
        cols: Math.max(...value.map((row) => row.length)),
      };
    } else if (value.every((item) => item === null || ['string', 'number', 'boolean'].includes(typeof item))) {
      rows = value.map((item) => ({ value: item }));
    } else {
      return { error: 'CSV needs an array of objects, an array of rows, or a single object. Mixed arrays cannot be written as a table.' };
    }
  } else {
    return { error: 'CSV needs an object or an array of objects. A single number, string or true/false value has no rows or columns.' };
  }
  const headers = [];
  for (const row of rows) {
    for (const key of Object.keys(row)) {
      if (!headers.includes(key)) headers.push(key);
    }
  }
  const lines = [headers.map(csvCell).join(',')];
  for (const row of rows) lines.push(headers.map((header) => csvCell(row[header])).join(','));
  return { csv: lines.join('\n'), rows: rows.length, cols: headers.length };
}

function describeError(err, text) {
  const raw = err && err.message ? err.message : 'Invalid JSON.';
  const posMatch = raw.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const upTo = text.slice(0, pos);
    const line = upTo.split('\n').length;
    const col = pos - upTo.lastIndexOf('\n');
    return `${raw} (around line ${line}, column ${col})`;
  }
  return raw;
}

export default function JsonFormatter() {
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState(2);
  const [sortKeys, setSortKeys] = useState(false);
  const [output, setOutput] = useState('');
  const [outputKind, setOutputKind] = useState('json');
  const [status, setStatus] = useState(null);

  const parsed = useMemo(() => {
    if (!input.trim()) return null;
    try {
      return { value: JSON.parse(input), error: null };
    } catch (e) {
      return { value: null, error: e };
    }
  }, [input]);

  const format = (minify) => {
    if (!input.trim()) {
      setStatus({ ok: false, msg: 'Paste some JSON first, then choose Format or Minify.' });
      return;
    }
    if (parsed.error) {
      setOutput('');
      setStatus({ ok: false, msg: `Invalid JSON: ${describeError(parsed.error, input)}` });
      return;
    }
    const value = sortKeys ? sortKeysDeep(parsed.value) : parsed.value;
    const out = minify
      ? JSON.stringify(value)
      : JSON.stringify(value, null, indent === 0 ? '\t' : indent);
    setOutput(out);
    setOutputKind('json');
    setStatus({ ok: true, msg: minify ? 'Valid JSON, minified successfully.' : 'Valid JSON, formatted successfully.' });
  };

  const convertToCsv = () => {
    if (!input.trim()) {
      setStatus({ ok: false, msg: 'Paste some JSON first, then choose Convert to CSV.' });
      return;
    }
    if (parsed.error) {
      setOutput('');
      setOutputKind('json');
      setStatus({ ok: false, msg: `Invalid JSON: ${describeError(parsed.error, input)}` });
      return;
    }
    const value = sortKeys ? sortKeysDeep(parsed.value) : parsed.value;
    const result = jsonToCsv(value);
    if (result.error) {
      setOutput('');
      setOutputKind('json');
      setStatus({ ok: false, msg: result.error });
      return;
    }
    setOutput(result.csv);
    setOutputKind('csv');
    setStatus({ ok: true, msg: `Converted ${result.rows} ${result.rows === 1 ? 'record' : 'records'} and ${result.cols} ${result.cols === 1 ? 'column' : 'columns'} to CSV.` });
  };

  const downloadCsv = () => {
    if (!output || outputKind !== 'csv') return;
    downloadBlob(new Blob(['\uFEFF' + output], { type: 'text/csv;charset=utf-8' }), 'data.csv');
  };

  return (
    <ToolLayout
      slug="json-formatter"
      path="/json-formatter"
      title="JSON Formatter: Format, Minify, Convert to CSV | ToolNest"
      description="Format, minify and validate JSON, or convert an array of objects to CSV for a spreadsheet. Free, private, in your browser."
      h1="JSON Formatter"
      intro="Format messy JSON into readable, indented output, minify it back to one line, convert an array of objects to CSV for a spreadsheet, optionally sort keys A to Z, and validate it with error messages that show the exact line and column of the problem."
      faqs={FAQS}
      content={CONTENT}
    >
      <div className="split">
        <div className="field">
          <label htmlFor="json-in">Your JSON</label>
          <textarea
            id="json-in"
            value={input}
            onChange={(e) => { setInput(e.target.value); setStatus(null); }}
            placeholder='{"name": "example", "items": [1, 2, 3]}'
            aria-label="JSON input"
            autoFocus
          />
        </div>
        <div className="field">
          <label htmlFor="json-out">Result</label>
          <textarea
            id="json-out"
            className="output"
            value={output}
            readOnly
            placeholder="Formatted JSON, minified JSON or CSV will appear here..."
            aria-label="JSON result"
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="json-indent">Indentation</label>
        <select id="json-indent" value={indent} onChange={(e) => setIndent(Number(e.target.value))}>
          <option value={2}>2 spaces</option>
          <option value={4}>4 spaces</option>
          <option value={0}>Tabs</option>
        </select>
      </div>
      <div className="field">
        <label>
          <input type="checkbox" checked={sortKeys} onChange={(e) => setSortKeys(e.target.checked)} />
          {' '}Sort keys A to Z (every object, at every level; array order unchanged)
        </label>
      </div>
      {status && <div className={`message ${status.ok ? 'ok' : 'err'}`}>{status.msg}</div>}
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => format(false)}>Format</button>
        <button type="button" className="btn secondary" onClick={() => format(true)}>Minify</button>
        <button type="button" className="btn secondary" onClick={convertToCsv}>Convert to CSV</button>
        <button type="button" className="btn secondary" onClick={downloadCsv} disabled={!output || outputKind !== 'csv'}>Download CSV</button>
        <CopyButton text={output} className="btn secondary" />
        <button type="button" className="btn ghost" onClick={() => { setInput(''); setOutput(''); setOutputKind('json'); setStatus(null); }} disabled={!input && !output}>Clear</button>
      </div>
    </ToolLayout>
  );
}
