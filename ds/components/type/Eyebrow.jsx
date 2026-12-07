import React from 'react';

export function Eyebrow({ index, children, dot = false, tone = 'meta', style }) {
  const s = { display: 'flex', alignItems: 'center', gap: 9, fontFamily: 'var(--font-sans)', fontWeight: 300, fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: tone === 'body' || dot ? 'var(--text-body)' : 'var(--text-meta)', ...style };
  return <div style={s}>{dot && <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--nuee-accent)' }} />}<span>{index ? index + ' — ' : ''}{children}</span></div>;
}

export function Meta({ children, accent = false, style }) {
  return <span style={{ fontFamily: 'var(--font-sans)', fontWeight: 300, fontSize: 12, letterSpacing: accent ? 0 : '0.08em', textTransform: accent ? 'none' : 'uppercase', color: accent ? 'var(--nuee-accent)' : 'var(--text-meta)', ...style }}>{children}</span>;
}
