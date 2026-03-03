import React from 'react';

export function Card({
  children,
  className = '',
  as: As = 'div'
}: {
  children: React.ReactNode;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
}) {
  return (
    <As
      className={className}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-1)',
        backdropFilter: 'blur(12px)'
      }}
    >
      {children}
    </As>
  );
}
