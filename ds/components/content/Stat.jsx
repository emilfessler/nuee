import React from 'react';

export function Stat({ value, title, children, source }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', paddingTop: 18, borderTop: '1px solid var(--border-default)', fontFamily: 'var(--font-sans)' }}>
      <div style={{ fontSize: 'var(--text-stat)', fontWeight: 600, lineHeight: 1, letterSpacing: '-0.045em', color: 'var(--text-strong)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{value}</div>
      {title && <div style={{ fontSize: 17, fontWeight: 500, letterSpacing: '-0.02em', color: 'var(--text-strong)', marginTop: 8 }}>{title}</div>}
      <div style={{ fontSize: 14, lineHeight: 1.5, color: 'var(--text-body)', marginTop: title ? 4 : 10 }}>{children}</div>
      {source && <div style={{ fontWeight: 300, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-meta)', marginTop: 'auto', paddingTop: 14 }}>Source : {source}</div>}
    </div>
  );
}

export function GlassPanel({ children, radius = 26, padding = 'clamp(24px, 3vw, 40px)', solid = false, style }) {
  const glass = { background: 'var(--nuee-glass)', border: '1px solid var(--nuee-glass-border)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)' };
  const white = { background: '#fff', boxShadow: 'var(--shadow-panel)' };
  return <div style={{ display: 'flex', flexDirection: 'column', gap: 18, padding, borderRadius: radius, boxSizing: 'border-box', ...(solid ? white : glass), ...style }}>{children}</div>;
}
