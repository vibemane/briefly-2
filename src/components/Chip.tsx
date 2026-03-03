import React from 'react';

export function Chip({
  label,
  active,
  onClick
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        border: '1px solid var(--border)',
        borderRadius: 999,
        padding: '8px 12px',
        fontWeight: 700,
        fontSize: 13,
        cursor: 'pointer',
        background: active ? 'rgba(59,130,246,0.16)' : 'rgba(255,255,255,0.65)',
        boxShadow: active ? 'var(--shadow-inset)' : 'var(--shadow-2)',
        color: active ? 'var(--text)' : 'var(--muted)'
      }}
    >
      {label}
    </button>
  );
}
