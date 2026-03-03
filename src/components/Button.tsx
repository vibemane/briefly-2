import React from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

export function Button({
  children,
  onClick,
  variant = 'secondary',
  type = 'button',
  disabled,
  style,
  title
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: Variant;
  type?: 'button' | 'submit';
  disabled?: boolean;
  style?: React.CSSProperties;
  title?: string;
}) {
  const base: React.CSSProperties = {
    border: '1px solid var(--border)',
    borderRadius: 999,
    padding: '10px 14px',
    fontWeight: 700,
    fontSize: 14,
    cursor: disabled ? 'not-allowed' : 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    boxShadow: 'var(--shadow-2)',
    background: 'rgba(255,255,255,0.75)'
  };

  const variants: Record<Variant, React.CSSProperties> = {
    primary: {
      borderColor: 'rgba(59,130,246,0.35)',
      background: 'linear-gradient(135deg, rgba(59,130,246,0.95), rgba(59,130,246,0.75))',
      color: 'white'
    },
    secondary: {
      background: 'rgba(255,255,255,0.75)',
      color: 'var(--text)'
    },
    ghost: {
      background: 'transparent',
      boxShadow: 'none'
    },
    danger: {
      borderColor: 'rgba(239,68,68,0.35)',
      background: 'linear-gradient(135deg, rgba(239,68,68,0.95), rgba(239,68,68,0.75))',
      color: 'white'
    }
  };

  return (
    <button
      title={title}
      type={type}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{ ...base, ...variants[variant], opacity: disabled ? 0.6 : 1, ...style }}
    >
      {children}
    </button>
  );
}
