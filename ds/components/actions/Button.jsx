import React from 'react';

const VARIANTS = {
  solid: { background: 'var(--action-primary)', color: '#fff', border: '1px solid transparent' },
  outline: { background: 'transparent', color: 'var(--text-strong)', border: '1px solid var(--border-strong)' },
  glass: { background: 'var(--nuee-glass)', color: 'var(--nuee-ink-2)', border: '1px solid var(--nuee-glass-border)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)' },
  expert: { background: 'var(--nuee-glass-blue)', color: 'var(--nuee-glass-blue-ink)', border: '1px solid var(--nuee-glass-border)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)', whiteSpace: 'nowrap' },
  link: { background: 'none', color: 'var(--text-body)', border: 'none', borderBottom: '1px solid rgba(91,98,114,0.4)', borderRadius: 0, padding: '0 0 2px' },
};
const HOVERS = {
  solid: { background: 'var(--action-primary-hover)' },
  solidSoft: { background: 'var(--action-primary-hover-soft)' },
  outline: { borderColor: 'var(--text-strong)' },
  glass: { background: '#fff' },
  expert: { color: '#fff', backgroundImage: 'var(--grad-expert)', backgroundSize: '220% 100%', animation: 'gradSlide 3.2s linear infinite', transform: 'scale(1.06)' },
  link: { color: 'var(--text-strong)' },
};
const SIZES = {
  sm: { padding: '9px clamp(13px, 1.6vw, 20px)', fontSize: 'clamp(12px, 1.1vw, 14px)' },
  md: { padding: '12px 22px', fontSize: 15 },
  lg: { padding: '16px 32px', fontSize: 15 },
  block: { padding: 15, fontSize: 15, width: '100%', textAlign: 'center' },
};

export function Button({ variant = 'solid', size = 'md', softHover = false, disabled = false, onClick, children, style }) {
  const [h, setH] = React.useState(false);
  const hk = variant === 'solid' && softHover ? 'solidSoft' : variant;
  const s = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxSizing: 'border-box',
    fontFamily: 'var(--font-sans)', fontWeight: 400, letterSpacing: 0, lineHeight: 1.2,
    borderRadius: 'var(--radius-pill)', cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.5 : 1,
    transition: 'background .25s ease, color .25s ease, border-color .25s ease, transform .3s var(--ease)',
    ...(variant === 'link' ? {} : SIZES[size]), ...VARIANTS[variant], ...(h && !disabled ? HOVERS[hk] : {}), ...style,
  };
  return <button type="button" disabled={disabled} onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={s}>{children}</button>;
}
