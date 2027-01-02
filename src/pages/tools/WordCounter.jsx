import React, { useEffect, useMemo, useState } from 'react';
import ToolLayout from '../../components/ToolLayout.jsx';
import CopyButton from '../../components/CopyButton.jsx';
import { downloadBlob } from '../../lib/files.js';
import {
  tokenizeWords, countSentences, splitSentences, countParagraphs, topKeywordPhrases, formatDuration,
  totalSyllables, fleschReadingEase, fleschKincaidGrade, readingEaseLabel,
} from '../../lib/text.js';

const FAQS = [
  {
    q: 'How is reading time calculated?',
    a: 'Reading time uses an average silent reading speed of 200 words per minute, which is in the middle of the 180 to 250 range found in reading research. A 1,000 word article therefore takes about 5 minutes to read. Speaking time uses 130 words per minute, a comfortable pace for presentations and narration.',
  },
  {
    q: 'How does the word counter count words?',
    a: 'A word is any run of letters or numbers, with apostrophes kept inside words like "don\'t". Hyphenated words such as "well-known" count as two words, matching how most editors and assignment briefs count them. Numbers count as words too.',
  },
  {
    q: 'What is keyword density and why does it matter?',
    a: 'Keyword density is how often a word or phrase appears as a percentage of the total words. Writers and SEO specialists watch it to make sure an important term appears often enough to be noticed, but not so often that the text reads unnaturally. Use the 1, 2 and 3 word buttons above the table to check single keywords or repeated phrases, and untick Exclude common words if you want filler words like "the" and "and" included.',
  },
  {
    q: 'What do the readability scores mean?',
    a: 'Reading ease runs from 0 to 100, where higher means easier to read. Web writing usually lands between 60 and 70, which this counter labels "Standard". The grade level is the US school grade the text reads at: a grade of 8 means an average eighth grader can read it comfortably. Both are estimated from average sentence length and syllables per word using the Flesch formulas.',
  },
  {
    q: 'Can I upload a text file instead of pasting?',
    a: 'Yes. Use the Upload .txt file button above the text box to load a plain text file from your device. The file is read in your browser only and never uploaded, and the counts update the moment it loads.',
  },
  {
    q: 'Can I download my word count results?',
    a: 'Yes. The Download report button saves a plain text file with every count on the page, including reading and speaking time, both readability scores and the keyword density table for the phrase length you picked, so you can attach it to an assignment or keep it with a draft.',
  },
  {
    q: 'Can I set a word count goal?',
    a: 'Yes. Type your target in the Word goal box, or tap a preset such as 500 or 1,000 words. The progress bar shows how far you have got, how many words are left, and when you go over. The goal is remembered in this browser only, with no account needed.',
  },
  {
    q: 'How does sentence length highlighting work?',
    a: 'Tick Highlight sentence length and each sentence is coloured by how many words it holds: short sentences up to 10 words, medium up to 20, long up to 30, and very long over 30. A good mix of colours usually means varied rhythm. A wall of orange and red means many sentences could be split, since an average sentence for easy reading runs about 15 to 20 words.',
  },
  {
    q: 'Is my text saved or uploaded anywhere?',
    a: 'No. The counter runs entirely in your browser. Your text is never sent to a server, and your draft is stored only in this browser on your own device so you can resume later.',
  },
];

const CONTENT = (
  <>
    <h2>What this word counter does</h2>
    <p>
      Paste or type any text, or upload a .txt file, and this counter instantly
      reports the details writers actually need: total words, characters with and
      without spaces, sentences, paragraphs, estimated reading time and speaking
      time, the average word length, and two readability scores, the Flesch
      reading ease and the Flesch-Kincaid grade level. Below the counts, the
      keyword density table shows your 10 most used meaningful words, and the
      buttons above it switch the table to repeated 2 word or 3 word phrases, so
      you can spot repetition and check that your key terms and key phrases get
      the attention they deserve.
      Set a word goal and watch the progress bar fill as you write, tick Highlight sentence length to see short, medium, long and very long sentences in colour so you can fix the rhythm, then download the full report as a text file when you need to keep the numbers
      with a draft. Your draft is saved automatically in your browser only, so
      closing the tab never loses it.
    </p>
    <h2>Who uses a word counter?</h2>
    <ul>
      <li><strong>Students</strong> checking essay and assignment lengths against a brief.</li>
      <li><strong>Bloggers and SEO writers</strong> balancing article length and keyword use.</li>
      <li><strong>Speakers and presenters</strong> timing a script with the speaking time estimate.</li>
      <li><strong>Authors</strong> tracking daily progress on chapters and manuscripts.</li>
      <li><strong>Job applicants</strong> keeping cover letters and personal statements inside limits.</li>
    </ul>
    <h2>How long should your text be?</h2>
    <p>
      Common reference points: a typical blog post runs 1,000 to 2,000 words, a
      college essay 500 to 650 words, a cover letter 250 to 400 words, and a
      five-minute speech about 650 words. Tweets and posts have character limits
      instead, and our <a href="/character-counter">Character Counter</a> includes
      quick checks for those.
    </p>
    <h2>How the counter works under the hood</h2>
    <p>
      As soon as you type or paste, the counter scans the whole text in your browser
      and rebuilds every statistic from scratch. It splits the text into words by
      looking for runs of letters and numbers, keeping apostrophes inside a word so
      a contraction counts as one item. Sentences are detected from ending
      punctuation such as periods, question marks and exclamation marks, and
      paragraphs come from the blank lines between blocks of text. Reading time and
      speaking time are simple divisions of the word total by an average speed, and
      the keyword table counts how often each meaningful word or phrase occurs,
      then converts that count into a percentage of the whole text. Phrases are
      counted inside sentences only, never across a full stop, and phrases that
      start or end with a common word are left out unless you untick the common
      words option. Because the calculation
      repeats on every keystroke, the numbers always describe the exact text in the
      box, with no button to press and no page to reload. That instant feedback is
      what makes the counter useful while you are still drafting: delete a sentence
      and watch the reading time drop, or paste a new introduction and see straight
      away whether a key term has started to dominate the keyword table.
    </p>
    <h2>A worked example</h2>
    <p>
      Suppose you paste a blog draft of 1,240 words, with 6,830 characters including
      spaces and 5,590 characters once spaces are removed. The counter reports about
      6 minutes of reading time and roughly 9 and a half minutes of speaking time,
      because spoken delivery is slower than silent reading. If the draft contains
      58 sentences, the average sentence holds just over 21 words, which is readable
      but worth scanning for a few long sentences you could split. If your main
      keyword appears 18 times, its density is about 1.5 percent, a natural level
      for a focused article. Numbers like these turn a vague feeling that a draft is
      too long into a specific editing decision.
    </p>
    <h2>Tips for getting better results</h2>
    <ul>
      <li><strong>Count the final version, not the draft:</strong> headings, captions and lists added at the end all count toward a limit, so run the complete text through the counter before you submit or publish anything.</li>
      <li><strong>Watch the average word length:</strong> a rising average often signals that jargon is creeping in, and swapping a few long technical terms for plain words makes the same word count far easier to read.</li>
      <li><strong>Check one section at a time:</strong> paste your introduction, body and conclusion separately to see where the words actually sit, which makes it easier to rebalance a piece that is top heavy or thin at the end.</li>
      <li><strong>Aim for a reading ease of 60 to 70:</strong> most web writing scores "Standard" in that band, and splitting long sentences or swapping a few heavy words for plain ones raises the score without changing your word count.</li>
      <li><strong>Use speaking time early for scripts:</strong> if a talk or video has a fixed slot, draft to the speaking estimate from the start instead of cutting a finished script down under time pressure later on.</li>
    </ul>
    <h2>Common mistakes to avoid</h2>
    <ul>
      <li><strong>Trusting a pasted total blindly:</strong> a document copied from elsewhere can include headers, footers or a reference list that inflates the count, so remove anything the limit does not cover before judging the total.</li>
      <li><strong>Padding to reach a target:</strong> filler sentences weaken writing, and readers notice repetition quickly, especially when the keyword table shows one phrase climbing fast.</li>
      <li><strong>Ignoring sentence length:</strong> two texts with the same word count can feel completely different, and a draft built from very long sentences tires readers even when the total looks perfect.</li>
      <li><strong>Mixing up units:</strong> some briefs limit characters rather than words, so check which unit is being asked for before you start cutting the wrong thing.</li>
    </ul>
  </>
);

export default function WordCounter() {
  const [phraseLength, setPhraseLength] = useState(1);
  const [goal, setGoal] = useState(() => {
    try {
      return localStorage.getItem('toolnest:word-counter-goal') || '';
    } catch {
      return '';
    }
  });
  const [excludeCommon, setExcludeCommon] = useState(true);
  const [showFlow, setShowFlow] = useState(false);
  const [text, setText] = useState(() => {
    try {
      return localStorage.getItem('toolnest:word-counter') || '';
    } catch {
      return '';
    }
  });

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem('toolnest:word-counter', text);
      } catch {
        /* storage full or unavailable; counting still works */
      }
    }, 300);
    return () => clearTimeout(t);
  }, [text]);

  useEffect(() => {
    try {
      if (goal) localStorage.setItem('toolnest:word-counter-goal', goal);
      else localStorage.removeItem('toolnest:word-counter-goal');
    } catch {
      /* storage unavailable; goal still works for this visit */
    }
  }, [goal]);

  const stats = useMemo(() => {
    const words = tokenizeWords(text);
    const wordCount = words.length;
    const sentences = countSentences(text);
    const syllables = totalSyllables(words);
    const ease = fleschReadingEase(wordCount, sentences, syllables);
    const grade = fleschKincaidGrade(wordCount, sentences, syllables);
    return {
      words: wordCount,
      chars: text.length,
      charsNoSpaces: text.replace(/\s/g, '').length,
      sentences,
      paragraphs: countParagraphs(text),
      readingSecs: wordCount ? (wordCount / 200) * 60 : 0,
      speakingSecs: wordCount ? (wordCount / 130) * 60 : 0,
      avgWordLen: wordCount ? (words.join('').length / wordCount).toFixed(1) : '0.0',
      readingEase: ease == null ? 'N/A' : Math.round(ease),
      easeLabel: readingEaseLabel(ease),
      gradeLevel: grade == null ? 'N/A' : grade.toFixed(1),
      keywords: topKeywordPhrases(text, wordCount, 10, { phraseLength, excludeCommon }),
      sentenceList: splitSentences(text),
    };
  }, [text, phraseLength, excludeCommon]);

  const goalNum = parseInt(goal, 10);
  const hasGoal = Number.isFinite(goalNum) && goalNum > 0;
  const goalPct = hasGoal ? Math.min(100, Math.round((stats.words / goalNum) * 100)) : 0;
  const goalLeft = hasGoal ? goalNum - stats.words : 0;
  const flowBands = [
    { label: 'Short (up to 10 words)', max: 10, bg: '#dcfce7' },
    { label: 'Medium (11 to 20 words)', max: 20, bg: '#fef9c3' },
    { label: 'Long (21 to 30 words)', max: 30, bg: '#ffedd5' },
    { label: 'Very long (over 30 words)', max: Infinity, bg: '#fee2e2' },
  ];
  const bandFor = (n) => flowBands.find((b) => n <= b.max);
  const longCount = stats.sentenceList.filter((x) => x.words > 20).length;
  const longest = stats.sentenceList.reduce((m, x) => Math.max(m, x.words), 0);
  const summary = `Words: ${stats.words}\nCharacters: ${stats.chars}\nSentences: ${stats.sentences}\nParagraphs: ${stats.paragraphs}\nReading time: ${formatDuration(stats.readingSecs)}\nSpeaking time: ${formatDuration(stats.speakingSecs)}\nReading ease: ${stats.readingEase}${stats.easeLabel ? ` (${stats.easeLabel})` : ''}\nGrade level: ${stats.gradeLevel}${hasGoal ? `\nWord goal: ${stats.words} of ${goalNum} (${goalPct}%)` : ''}${stats.sentenceList.length ? `\nLong sentences (over 20 words): ${longCount} of ${stats.sentenceList.length}\nLongest sentence: ${longest} words` : ''}`;

  const [uploadError, setUploadError] = useState('');

  const handleUpload = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const loaded = await file.text();
      setUploadError('');
      setText(loaded);
    } catch {
      setUploadError('That file could not be read. Try a plain .txt file.');
    }
  };

  const downloadReport = () => {
    const lines = ['Word count report', '-------------------', summary];
    if (stats.keywords.length > 0) {
      lines.push('', `Keyword density (top 10, ${phraseLength} word${phraseLength > 1 ? ' phrases' : ''})`);
      stats.keywords.forEach((k, i) => {
        lines.push(`${i + 1}. ${k.word} - ${k.count} (${k.density.toFixed(1)}%)`);
      });
    }
    downloadBlob(new Blob([lines.join('\n')], { type: 'text/plain' }), 'word-count-report.txt');
  };

  return (
    <ToolLayout
      slug="word-counter"
      path="/word-counter"
      title="Free Word Counter + Readability Score Online | ToolNest"
      description="Count words free online with a word goal, sentence length highlighting, readability scores and keyword density. Download a full report."
      h1="Word Counter"
      intro="Count words online free as you type, set a word goal, highlight sentence lengths to check your flow, upload a .txt file, or download a full report: characters, sentences, paragraphs, reading and speaking time, readability scores and keyword density. Completely private: your text never leaves your browser."
      faqs={FAQS}
      content={CONTENT}
    >
      <div className="btn-row" style={{ marginBottom: 12 }}>
        <label className="btn ghost" htmlFor="word-counter-upload">Upload .txt file</label>
        <input
          id="word-counter-upload"
          type="file"
          accept=".txt,text/plain"
          onChange={handleUpload}
          style={{ display: 'none' }}
        />
      </div>
      {uploadError && <p role="alert" style={{ color: '#b3261e' }}>{uploadError}</p>}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here..."
        aria-label="Text to count"
        autoFocus
      />
      <div className="stat-grid">
        <div className="stat"><div className="num">{stats.words}</div><div className="lbl">Words</div></div>
        <div className="stat"><div className="num">{stats.chars}</div><div className="lbl">Characters</div></div>
        <div className="stat"><div className="num">{stats.charsNoSpaces}</div><div className="lbl">Characters (no spaces)</div></div>
        <div className="stat"><div className="num">{stats.sentences}</div><div className="lbl">Sentences</div></div>
        <div className="stat"><div className="num">{stats.paragraphs}</div><div className="lbl">Paragraphs</div></div>
        <div className="stat"><div className="num">{formatDuration(stats.readingSecs)}</div><div className="lbl">Reading time</div></div>
        <div className="stat"><div className="num">{formatDuration(stats.speakingSecs)}</div><div className="lbl">Speaking time</div></div>
        <div className="stat"><div className="num">{stats.avgWordLen}</div><div className="lbl">Avg. word length</div></div>
        <div className="stat"><div className="num" title={stats.easeLabel}>{stats.readingEase}</div><div className="lbl">Reading ease</div></div>
        <div className="stat"><div className="num">{stats.gradeLevel}</div><div className="lbl">Grade level</div></div>
      </div>
      <h3 style={{ marginTop: 24 }}>Word goal</h3>
      <div className="btn-row" style={{ alignItems: 'center' }}>
        <label htmlFor="word-goal">Target words</label>
        <input
          id="word-goal"
          type="number"
          min="1"
          inputMode="numeric"
          value={goal}
          onChange={(e) => setGoal(e.target.value.replace(/[^0-9]/g, ''))}
          placeholder="e.g. 1000"
          style={{ width: 110 }}
        />
        {[250, 500, 1000, 1500, 2000].map((n) => (
          <button key={n} type="button" className="btn secondary" onClick={() => setGoal(String(n))}>
            {n.toLocaleString()}
          </button>
        ))}
        {hasGoal && (
          <button type="button" className="btn ghost" onClick={() => setGoal('')}>Clear goal</button>
        )}
      </div>
      {hasGoal && (
        <div style={{ marginTop: 10 }}>
          <div
            role="progressbar"
            aria-valuenow={goalPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progress toward word goal"
            style={{ height: 14, borderRadius: 7, background: '#e5e7eb', overflow: 'hidden' }}
          >
            <div style={{ height: '100%', width: `${goalPct}%`, background: goalLeft < 0 ? '#b3261e' : '#16a34a', transition: 'width 0.2s' }} />
          </div>
          <p style={{ marginTop: 6 }}>
            {stats.words.toLocaleString()} of {goalNum.toLocaleString()} words ({goalPct}%)
            {goalLeft > 0 && ` - ${goalLeft.toLocaleString()} words to go`}
            {goalLeft === 0 && ' - goal reached'}
            {goalLeft < 0 && ` - ${Math.abs(goalLeft).toLocaleString()} words over`}
          </p>
        </div>
      )}
      <div className="btn-row">
        <CopyButton text={summary} label="Copy summary" />
        <button type="button" className="btn secondary" onClick={downloadReport} disabled={!text}>Download report</button>
        <button type="button" className="btn ghost" onClick={() => setText('')} disabled={!text}>Clear text</button>
      </div>

      {stats.words > 0 && (
        <>
          <h3 style={{ marginTop: 24 }}>Sentence flow</h3>
          <div className="checks">
            <label>
              <input
                type="checkbox"
                checked={showFlow}
                onChange={(e) => setShowFlow(e.target.checked)}
              />
              Highlight sentence length
            </label>
          </div>
          {showFlow && (
            <div style={{ marginTop: 10 }}>
              <p>
                {longCount} of {stats.sentenceList.length} sentences run over 20 words.
                Longest sentence: {longest} words. A mix of colours usually means good rhythm.
              </p>
              <div className="btn-row" aria-label="Sentence length legend">
                {flowBands.map((b) => (
                  <span key={b.label} style={{ background: b.bg, padding: '2px 8px', borderRadius: 4 }}>
                    {b.label}: {stats.sentenceList.filter((x) => bandFor(x.words) === b).length}
                  </span>
                ))}
              </div>
              <p style={{ marginTop: 10, lineHeight: 1.9, whiteSpace: 'pre-wrap' }}>
                {stats.sentenceList.map((x, i) => (
                  <span key={i} title={`${x.words} words`} style={{ background: bandFor(x.words).bg, padding: '1px 2px', borderRadius: 3 }}>
                    {x.text}
                  </span>
                ))}
              </p>
            </div>
          )}
          <h3 style={{ marginTop: 24 }}>
            Keyword density: your top 10 {phraseLength === 1 ? 'words' : `${phraseLength} word phrases`}
          </h3>
          <div className="btn-row" role="group" aria-label="Keyword phrase length">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                className="btn secondary"
                aria-pressed={phraseLength === n}
                onClick={() => setPhraseLength(n)}
                style={phraseLength === n ? { outline: '2px solid #111', outlineOffset: 2 } : undefined}
              >
                {n} word{n > 1 ? ' phrases' : ''}
              </button>
            ))}
          </div>
          <div className="checks" style={{ marginTop: 10 }}>
            <label>
              <input
                type="checkbox"
                checked={excludeCommon}
                onChange={(e) => setExcludeCommon(e.target.checked)}
              />
              Exclude common words
            </label>
          </div>
          {stats.keywords.length === 0 && (
            <p>No {phraseLength === 1 ? 'keywords' : 'phrases'} to show yet. Add more text, or untick Exclude common words.</p>
          )}
          {stats.keywords.length > 0 && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr><th>Keyword</th><th className="num">Count</th><th className="num">Density</th></tr>
              </thead>
              <tbody>
                {stats.keywords.map((k) => (
                  <tr key={k.word}>
                    <td>{k.word}</td>
                    <td className="num">{k.count}</td>
                    <td className="num">{k.density.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </>
      )}
    </ToolLayout>
  );
}
