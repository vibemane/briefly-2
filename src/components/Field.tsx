import React from 'react';

export function SelectField({
  label,
  value,
  onChange,
  options
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label style={{ display: 'grid', gap: 8 }}>
      <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--muted)' }}>{label}</div>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: '10px 12px',
          background: 'rgba(255,255,255,0.75)',
          boxShadow: 'var(--shadow-inset)',
          fontWeight: 700,
          color: 'var(--text)'
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TextArea({
  label,
  value,
  onChange,
  placeholder
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label style={{ display: 'grid', gap: 8 }}>
      <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--muted)' }}>{label}</div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={8}
        style={{
          border: '1px solid var(--border)',
          borderRadius: 14,
          padding: '10px 12px',
          background: 'rgba(255,255,255,0.75)',
          boxShadow: 'var(--shadow-inset)',
          fontWeight: 650,
          color: 'var(--text)',
          resize: 'vertical'
        }}
      />
    </label>
  );
}
