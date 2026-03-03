import React, { useCallback, useRef, useState } from 'react';

export function Dropzone({
  onFile,
  accept = '.pdf,.docx,.txt',
  hint
}: {
  onFile: (file: File) => void;
  accept?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isOver, setIsOver] = useState(false);

  const openPicker = useCallback(() => inputRef.current?.click(), []);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsOver(false);
        const f = e.dataTransfer.files?.[0];
        if (f) onFile(f);
      }}
      style={{
        border: '1px dashed rgba(17,24,39,0.18)',
        borderRadius: 18,
        padding: 18,
        background: isOver ? 'rgba(59,130,246,0.10)' : 'rgba(255,255,255,0.55)',
        boxShadow: isOver ? 'var(--shadow-inset)' : 'var(--shadow-2)',
        transition: 'all 120ms ease'
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.currentTarget.value = '';
        }}
      />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontWeight: 900, letterSpacing: '-0.02em' }}>Drop a file here</div>
          <div style={{ color: 'var(--muted)', fontWeight: 650, fontSize: 13, marginTop: 4 }}>
            {hint ?? 'PDF / DOCX / TXT — or click to choose'}
          </div>
        </div>
        <button
          onClick={openPicker}
          style={{
            border: '1px solid var(--border)',
            borderRadius: 999,
            padding: '10px 12px',
            background: 'rgba(255,255,255,0.75)',
            boxShadow: 'var(--shadow-2)',
            cursor: 'pointer',
            fontWeight: 800
          }}
        >
          Choose file
        </button>
      </div>
    </div>
  );
}
