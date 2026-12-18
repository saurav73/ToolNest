import React, { useEffect, useRef, useState } from 'react';

/**
 * File picker styled as a drop zone. Calls onFiles(File[]) on selection,
 * drop, or paste (Ctrl+V / Cmd+V anywhere on the page, so a screenshot
 * can go straight into an image tool without saving it first).
 * Processing always stays in the browser.
 */
export default function FileDrop({ accept, multiple = false, onFiles, label }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  // Keep the latest handler without re-binding the paste listener.
  const handleRef = useRef(null);
  handleRef.current = (list) => {
    const files = [...(list || [])];
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
  };
  const handle = (list) => handleRef.current(list);

  useEffect(() => {
    const onPaste = (e) => {
      // Never steal a paste meant for a text field.
      const t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
      const files = [...((e.clipboardData && e.clipboardData.files) || [])];
      if (!files.length) return;
      e.preventDefault();
      // Screenshots arrive with a generic name like "image.png"; give
      // them a clear one so downloads are easy to tell apart.
      const named = files.map((f, i) => {
        if (f.name && !/^image\.\w+$/i.test(f.name)) return f;
        const ext = (f.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
        const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
        return new File([f], `pasted-${stamp}${files.length > 1 ? `-${i + 1}` : ''}.${ext}`, { type: f.type });
      });
      handleRef.current(named);
    };
    document.addEventListener('paste', onPaste);
    return () => document.removeEventListener('paste', onPaste);
  }, []);

  return (
    <div
      className={`dropzone${dragging ? ' dragging' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={label || 'Choose a file'}
      onClick={() => inputRef.current && inputRef.current.click()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          inputRef.current && inputRef.current.click();
        }
      }}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        handle(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => { handle(e.target.files); e.target.value = ''; }}
      />
      <p className="dz-title">{label || 'Drop a file here, or click to choose one'}</p>
      <p className="dz-sub">You can also paste with Ctrl+V (Cmd+V on a Mac). Your file never leaves this browser tab. Nothing is uploaded.</p>
    </div>
  );
}
