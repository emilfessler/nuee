import React from 'react';

const ICONS = {
  instagram: (s) => <svg viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>,
  linkedin: (s) => <svg viewBox="0 0 24 24" width={s} height={s} fill="currentColor"><path d="M4.9 3.5a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2zM3.2 9.3h3.4V21H3.2V9.3zm5.6 0h3.3v1.6h.05c.46-.83 1.6-1.7 3.28-1.7 3.5 0 4.15 2.2 4.15 5.05V21h-3.45v-5.1c0-1.22-.02-2.78-1.75-2.78-1.76 0-2.03 1.32-2.03 2.7V21H8.8V9.3z" /></svg>,
  tiktok: (s) => <svg viewBox="0 0 24 24" width={s} height={s} fill="currentColor"><path d="M14.1 3h2.6c.18 1.5.98 2.83 2.16 3.66.75.53 1.65.85 2.62.9v2.63a7.9 7.9 0 0 1-4.62-1.6v6.34a5.94 5.94 0 1 1-5.94-5.94c.3 0 .6.02.89.07v2.72a3.28 3.28 0 1 0 2.29 3.13V3z" /></svg>,
};

export function IconButton({ icon = 'instagram', tone = 'light', href, label }) {
  const [h, setH] = React.useState(false);
  const dark = tone === 'dark';
  const size = dark ? 38 : 30;
  const s = {
    display: 'flex', alignItems: 'center', justifyContent: 'center', width: size, height: size, borderRadius: '50%', boxSizing: 'border-box',
    border: '1px solid ' + (dark ? 'rgba(255,255,255,0.22)' : 'rgba(44,49,61,0.16)'),
    color: dark ? 'rgba(255,255,255,0.72)' : 'var(--text-nav)',
    transition: 'background .25s ease, color .25s ease, border-color .25s ease',
    ...(h ? (dark ? { background: '#fff', color: 'var(--nuee-ink)', borderColor: '#fff' } : { background: 'var(--nuee-ink)', color: '#fff', borderColor: 'var(--nuee-ink)' }) : {}),
  };
  return <a href={href || '#'} aria-label={label || icon} target="_blank" rel="noopener" onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={s}>{ICONS[icon](dark ? 17 : 15)}</a>;
}
