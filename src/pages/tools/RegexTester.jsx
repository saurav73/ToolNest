import React, { useMemo, useRef, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import CopyButton from '../../components/CopyButton.jsx';

const PRESETS = [
  { label: 'Email', pattern: '[\\w.+-]+@[\\w-]+\\.[\\w.]+', flags: 'i' },
  { label: 'URL', pattern: 'https?://[^\\s/$.?#].[^\\s]*', flags: 'i' },
  { label: 'US phone', pattern: '\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}', flags: '' },
  { label: 'Date (YYYY-MM-DD)', pattern: '\\d{4}-\\d{2}-\\d{2}', flags: '' },
  { label: 'Hex color', pattern: '#(?:[0-9a-fA-F]{3}){1,2}\\b', flags: '' },
  { label: 'IPv4', pattern: '\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b', flags: '' },
];

const QUICK_REF = [
  {
    group: 'Characters',
    rows: [
      { token: '.', desc: 'Any character except a line break' },
      { token: '\\d', desc: 'Any digit (0 to 9)' },
      { token: '\\D', desc: 'Any character that is not a digit' },
      { token: '\\w', desc: 'A word character: letter, digit or underscore' },
      { token: '\\W', desc: 'Any character that is not a word character' },
      { token: '\\s', desc: 'A whitespace character: space, tab or line break' },
      { token: '\\S', desc: 'Any character that is not whitespace' },
      { token: '[abc]', desc: 'One of a, b or c' },
      { token: '[^abc]', desc: 'Any character except a, b or c' },
      { token: '[a-z]', desc: 'A lowercase letter from a to z' },
      { token: '\\b', desc: 'A word boundary' },
      { token: '\\B', desc: 'Not a word boundary' },
    ],
  },
  {
    group: 'Quantifiers',
    rows: [
      { token: '*', desc: 'Zero or more of the previous token' },
      { token: '+', desc: 'One or more of the previous token' },
      { token: '?', desc: 'Zero or one of the previous token' },
      { token: '{n}', desc: 'Exactly n of the previous token' },
      { token: '{n,}', desc: 'n or more of the previous token' },
      { token: '{n,m}', desc: 'Between n and m of the previous token' },
      { token: '*?', desc: 'Zero or more, lazy: takes as little as possible' },
      { token: '+?', desc: 'One or more, lazy' },
    ],
  },
  {
    group: 'Anchors and groups',
    rows: [
      { token: '^', desc: 'Start of the string, or of a line with the m flag' },
      { token: '$', desc: 'End of the string, or of a line with the m flag' },
      { token: '(...)', desc: 'Capture group, numbered from 1' },
      { token: '(?:...)', desc: 'Group without capturing' },
      { token: '(?<name>...)', desc: 'Named capture group, use $<name> in the replacement' },
      { token: 'a|b', desc: 'Either a or b' },
      { token: '(?=...)', desc: 'Followed by, without using it up' },
      { token: '(?!...)', desc: 'Not followed by' },
      { token: '(?<=...)', desc: 'Preceded by, without using it up' },
      { token: '(?<!...)', desc: 'Not preceded by' },
    ],
  },
  {
    group: 'Escapes',
    rows: [
      { token: '\\.', desc: 'A literal dot' },
      { token: '\\\\', desc: 'A literal backslash' },
      { token: '\\n', desc: 'A line break' },
      { token: '\\t', desc: 'A tab' },
      { token: '\\p{L}', desc: 'A Unicode letter (needs the u flag)' },
    ],
  },
];

const FAQS = [
  {
    q: 'How do I test a regular expression here?',
    a: 'Type or paste your pattern in the pattern box, pick the flags you need, then paste the text you want to test against. Matches update live: every match is highlighted in the text, listed with its position, and any capture groups are shown underneath. If the pattern is invalid, you get the exact error instead of a silent empty result.',
  },
  {
    q: 'What do the flags mean?',
    a: 'g finds every match instead of stopping at the first. i ignores letter case. m makes ^ and $ match the start and end of each line instead of the whole text. s lets the dot match line breaks. u turns on full Unicode mode, which matters for emoji and characters outside the basic set.',
  },
  {
    q: 'What are capture groups?',
    a: 'Parentheses in a pattern capture part of the match. In (\\d{4})-(\\d{2})-(\\d{2}), group 1 is the year, group 2 the month and group 3 the day. This tool lists the groups for every match, so you can check that each group captures exactly what you intended before using the pattern in code.',
  },
  {
    q: 'Is my test text sent anywhere?',
    a: 'No. The pattern runs in your browser with the built-in JavaScript engine, which is the same engine most websites use. Nothing you type or paste leaves your device, so you can safely test patterns against log lines, private data samples and production-like text.',
  },
  {
    q: 'Is there a quick reference for regex tokens?',
    a: 'Yes. The quick reference below the results lists the tokens this tester supports, grouped into characters, quantifiers, anchors and groups, and escapes. Click any token to insert it into the pattern box at the cursor, so you can build a pattern without typing every backslash by hand.',
  },
  {
    q: 'Can I replace matches, not just find them?',
    a: 'Yes. Type a replacement in the replacement box and the replaced text updates live below it. Use $1, $2 and so on to reuse capture groups, $& for the whole match, and $$ for a literal dollar sign. Every match in the text is replaced, so you can preview a find-and-replace before running it in your editor or script.',
  },
];

const CONTENT = (
  <>
    <h2>Test regex patterns against real text, live</h2>
    <p>
      A regular expression is only as good as its test data. This tester runs your
      pattern against text you paste in and shows every match highlighted in place,
      with its position and capture groups listed below. Change the pattern or the
      flags and the results update immediately, so you can iterate on a tricky
      pattern in seconds instead of switching between your editor and a console.
      When the pattern is right, the replacement box previews a find-and-replace
      on the same text, so you can check the result before running it for real.
      If you are stuck on a token, the quick reference below the results lists
      every token this tester supports, and clicking one inserts it into the
      pattern box at the cursor.
    </p>
    <h2>How to use the regex tester</h2>
    <ul>
      <li><strong>Write the pattern without slashes:</strong> enter the pattern itself, such as \d+ or [A-Z][a-z]+, and choose flags separately. The tool builds the expression for you.</li>
      <li><strong>Watch the highlights:</strong> each match is marked in your sample text, so you can see at a glance whether the pattern grabs too much, too little, or the wrong part entirely.</li>
      <li><strong>Check the groups:</strong> if your pattern uses parentheses, every group is listed per match. A group that is empty or holds the wrong slice is the most common regex bug, and it shows up here first.</li>
      <li><strong>Use the quick reference:</strong> the table below the results lists every token, from \d and \w to lookaheads and named groups. Click a token to insert it into the pattern box at the cursor, then edit the placeholder parts to fit your text.</li>
      <li><strong>Start from a preset:</strong> the buttons above load common patterns for email addresses, URLs, phone numbers, dates, hex colors and IP addresses. Use them as-is or edit them to fit your format.</li>
      <li><strong>Preview a replacement:</strong> type a replacement such as $1-$2 to reorder capture groups, and check the replaced text below. $& inserts the whole match and $$ inserts a literal dollar sign.</li>
    </ul>
    <h2>Common regex mistakes this tester catches</h2>
    <ul>
      <li><strong>Greedy quantifiers:</strong> .* grabs as much as possible. If your match runs past the closing quote or bracket you expected, try the lazy form .*? and watch the highlight shrink to the right span.</li>
      <li><strong>Unescaped dots:</strong> a plain dot matches any character, so a pattern meant for a file extension like .pdf also matches Xpdf. Escape it as \.pdf when you mean a literal dot.</li>
      <li><strong>Missing anchors:</strong> without ^ and $ a pattern matches anywhere inside the text. That is fine for finding things, but for validation you usually want the whole input to match, which means anchoring both ends.</li>
      <li><strong>Forgetting the global flag:</strong> without g, only the first match is found. If your match count looks too low, check that g is on.</li>
    </ul>
    <h2>Regex flavors and compatibility</h2>
    <p>
      This tester uses JavaScript regular expressions, the flavor built into every
      browser and into Node.js. Most everyday patterns work identically in Python,
      PHP, Java and other languages, but a few features differ: lookbehind, named
      groups and Unicode property escapes are supported in modern JavaScript, while
      some older or stricter flavors handle them differently. If a pattern must run
      in another language, test the final version in that language too, and keep an
      eye on the error message here: it is the same message JavaScript itself
      reports, so it tells you exactly what is wrong and where.
    </p>
  </>
);

export default function RegexTester() {
  const [pattern, setPattern] = useState('[\\w.+-]+@[\\w-]+\\.[\\w.]+');
  const [flags, setFlags] = useState({ g: true, i: true, m: false, s: false, u: false });
  const [text, setText] = useState('Contact us at hello@example.com or support@toolnest.example.org for help.');
  const [replacement, setReplacement] = useState('');
  const patternRef = useRef(null);

  const insertToken = (token) => {
    const input = patternRef.current;
    const start = input && input.selectionStart !== null ? input.selectionStart : pattern.length;
    const end = input && input.selectionEnd !== null ? input.selectionEnd : pattern.length;
    setPattern(pattern.slice(0, start) + token + pattern.slice(end));
    requestAnimationFrame(() => {
      if (input) {
        input.focus();
        input.setSelectionRange(start + token.length, start + token.length);
      }
    });
  };

  const toggleFlag = (key) => setFlags((f) => ({ ...f, [key]: !f[key] }));

  const result = useMemo(() => {
    const flagStr = Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join('');
    if (!pattern) return { matches: [], error: null };
    let re;
    try {
      re = new RegExp(pattern, flagStr.includes('g') ? flagStr : flagStr + 'g');
    } catch (e) {
      return { matches: [], error: e.message };
    }
    const matches = [];
    let m;
    try {
      while ((m = re.exec(text)) !== null) {
        matches.push({ full: m[0], index: m.index, groups: m.slice(1) });
        if (m[0] === '') re.lastIndex += 1;
        if (matches.length > 500) break;
      }
    } catch (e) {
      return { matches: [], error: e.message };
    }
    return { matches, error: null };
  }, [pattern, flags, text]);

  const highlighted = useMemo(() => {
    if (result.error || !result.matches.length) return text;
    const parts = [];
    let pos = 0;
    result.matches.forEach((m, i) => {
      if (m.index > pos) parts.push(<span key={`t${i}`}>{text.slice(pos, m.index)}</span>);
      parts.push(<mark key={`m${i}`}>{text.slice(m.index, m.index + m.full.length)}</mark>);
      pos = m.index + m.full.length;
    });
    if (pos < text.length) parts.push(<span key="tail">{text.slice(pos)}</span>);
    return parts;
  }, [result, text]);

  const replaced = useMemo(() => {
    const flagStr = Object.entries(flags).filter(([, v]) => v).map(([k]) => k).join('');
    if (!pattern) return text;
    let re;
    try {
      re = new RegExp(pattern, flagStr.includes('g') ? flagStr : flagStr + 'g');
    } catch (e) {
      return text;
    }
    try {
      return text.replace(re, replacement);
    } catch (e) {
      return text;
    }
  }, [pattern, flags, text, replacement]);

  const applyPreset = (p) => {
    setPattern(p.pattern);
    setFlags({ g: true, i: p.flags.includes('i'), m: false, s: false, u: false });
  };

  return (
    <ToolLayout
      slug="regex-tester"
      path="/regex-tester"
      title="Regex Tester Online: Test Patterns Live Free | ToolNest"
      description="Test regex live with a quick reference: matches, groups, errors and find-and-replace with $1 group refs. Free, private, in your browser."
      h1="Regex Tester"
      intro="Test regular expressions live against your own text, with every match highlighted, capture groups listed, clear errors when a pattern is invalid, a live find-and-replace preview, and a quick reference that inserts tokens into your pattern with one click."
      faqs={FAQS}
      content={CONTENT}
    >
      <div className="field">
        <label htmlFor="rx-pattern">Regular expression (without / slashes)</label>
        <input id="rx-pattern" ref={patternRef} type="text" value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} />
      </div>
      <div className="checks" style={{ marginBottom: 6 }}>
        {Object.keys(flags).map((k) => (
          <label key={k} style={{ marginRight: 12 }}>
            <input type="checkbox" checked={flags[k]} onChange={() => toggleFlag(k)} /> {k}
          </label>
        ))}
      </div>
      <div className="btn-row" style={{ marginBottom: 12 }}>
        {PRESETS.map((p) => (
          <button key={p.label} type="button" className="btn secondary" onClick={() => applyPreset(p)}>{p.label}</button>
        ))}
      </div>
      <div className="field">
        <label htmlFor="rx-text">Test text</label>
        <textarea id="rx-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      </div>
      <div className="field">
        <label htmlFor="rx-replacement">Replacement (optional, $1 for group 1, $&amp; for the whole match, $$ for a dollar sign)</label>
        <input id="rx-replacement" type="text" value={replacement} onChange={(e) => setReplacement(e.target.value)} spellCheck={false} placeholder="$1" />
      </div>
      {!result.error && (
        <div className="field">
          <label htmlFor="rx-replaced">Replaced text (live preview, every match replaced)</label>
          <textarea id="rx-replaced" rows={5} value={replaced} readOnly spellCheck={false} />
          <div className="btn-row" style={{ marginTop: 8 }}>
            <CopyButton text={replaced} label="Copy replaced text" className="btn secondary" />
          </div>
        </div>
      )}
      {result.error && <div className="message err">{result.error}</div>}
      {!result.error && (
        <p className="lede">{result.matches.length} match{result.matches.length === 1 ? '' : 'es'} found{result.matches.length >= 500 ? ' (showing first 500)' : ''}.</p>
      )}
      {!result.error && result.matches.length > 0 && (
        <div className="field">
          <label>Highlighted matches</label>
          <p style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', background: 'var(--card, #f6f6f6)', padding: 12, borderRadius: 8 }}>{highlighted}</p>
        </div>
      )}
      {!result.error && result.matches.length > 0 && (
        <div className="field">
          <label>Match details</label>
          <ul>
            {result.matches.slice(0, 50).map((m, i) => (
              <li key={i}>
                <code>{m.full === '' ? '(empty match)' : m.full}</code> at position {m.index}
                {m.groups.length > 0 && m.groups.some((g) => g !== undefined) && (
                  <> groups: {m.groups.map((g, gi) => (
                    <span key={gi}>[{gi + 1}] {g === undefined ? '(none)' : g === '' ? '(empty)' : g} </span>
                  ))}</>
                )}
              </li>
            ))}
          </ul>
          {result.matches.length > 50 && <p>Showing the first 50 of {result.matches.length} matches.</p>}
        </div>
      )}
      {!result.error && result.matches.length > 0 && (
        <div className="btn-row">
          <CopyButton text={result.matches.map((m) => m.full).join('\n')} label="Copy all matches" className="btn secondary" />
        </div>
      )}
      <div className="field">
        <label>Quick reference (click a token to insert it into the pattern)</label>
        {QUICK_REF.map((section) => (
          <div key={section.group} className="table-wrap">
            <h3 style={{ marginBottom: 4 }}>{section.group}</h3>
            <table>
              <tbody>
                {section.rows.map((row) => (
                  <tr key={row.token}>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button type="button" className="btn secondary" style={{ padding: '4px 10px', minHeight: 0 }} onClick={() => insertToken(row.token)}>
                        <code>{row.token}</code>
                      </button>
                    </td>
                    <td>{row.desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </ToolLayout>
  );
}
