import React from 'react';
import { Wordmark } from '../brand/Wordmark.jsx';
import { Button } from '../actions/Button.jsx';
import { IconButton } from '../actions/IconButton.jsx';

const DEFAULT_ITEMS = [
  { id: 'home', label: 'Accueil' }, { id: 'services', label: 'Services' }, { id: 'approche', label: 'Approche' },
  { id: 'travaux', label: 'Réalisations' }, { id: 'studio', label: 'Who' }, { id: 'jobs', label: 'Jobs' },
];

export function Header({ items = DEFAULT_ITEMS, active, onNavigate, ctaLabel = 'Parler à un expert', onCta, fixed = false, social = true }) {
  const wrap = React.useRef(null);
  const [pill, setPill] = React.useState({ x: 0, w: 0, o: 0 });
  const [hov, setHov] = React.useState(null);
  const hover = (e, id) => { setHov(id); const r = e.currentTarget; setPill({ x: r.offsetLeft, w: r.offsetWidth, o: 1 }); };
  const leave = () => { setHov(null); setPill(p => ({ ...p, o: 0 })); };
  return (
    <header style={{ position: fixed ? 'fixed' : 'relative', top: fixed ? 14 : undefined, left: 0, right: 0, zIndex: 90, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, width: 'min(1240px, calc(100% - clamp(20px, 4vw, 48px)))', margin: '0 auto', padding: '10px 10px 10px clamp(16px, 3vw, 26px)', boxSizing: 'border-box', borderRadius: 999, flexWrap: 'wrap', rowGap: 8, backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)', background: 'var(--nuee-glass)', border: '1px solid var(--nuee-glass-border)', fontFamily: 'var(--font-sans)' }}>
      <Wordmark variant="iridescent" height="clamp(17px, 2vw, 22px)" onClick={() => onNavigate && onNavigate('home')} />
      <nav style={{ display: 'flex', alignItems: 'center', gap: 'clamp(14px, 2.2vw, 34px)', fontSize: 'clamp(13px, 1.15vw, 15px)', letterSpacing: '-0.01em' }}>
        <div ref={wrap} onMouseLeave={leave} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 'clamp(6px, 1.2vw, 18px)' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, height: '100%', width: pill.w, transform: 'translateX(' + pill.x + 'px)', borderRadius: 999, background: 'var(--grad-navpill)', border: '1px solid #fff', boxSizing: 'border-box', boxShadow: 'var(--shadow-navpill)', opacity: pill.o, pointerEvents: 'none', transition: 'transform .42s var(--ease-nav), width .42s var(--ease-nav), opacity .3s ease' }} />
          {items.map(it => {
            const on = it.id === active;
            return <div key={it.id} role="link" tabIndex={0} onClick={() => onNavigate && onNavigate(it.id)} onMouseEnter={e => hover(e, it.id)} style={{ position: 'relative', zIndex: 1, cursor: 'pointer', padding: '9px 17px', borderRadius: 999, fontWeight: on ? 500 : 450, color: on || hov === it.id ? 'var(--text-strong)' : 'var(--text-nav)', transition: 'color .3s ease', whiteSpace: 'nowrap' }}>{it.label}</div>;
          })}
        </div>
        {social && <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 4, borderLeft: '1px solid var(--border-default)', marginLeft: 2 }}>
          <IconButton icon="instagram" href="https://www.instagram.com/" />
          <IconButton icon="linkedin" href="https://www.linkedin.com/" />
          <IconButton icon="tiktok" href="https://www.tiktok.com/" />
        </div>}
        <Button variant="expert" size="sm" onClick={onCta}>{ctaLabel}</Button>
      </nav>
    </header>
  );
}

export function FilterChips({ options = ['Tout', 'Marques', 'Productions originales'], value, onChange }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, fontFamily: 'var(--font-sans)' }}>
      {options.map(o => {
        const on = o === value;
        return <div key={o} role="button" tabIndex={0} onClick={() => onChange && onChange(o)} style={{ cursor: 'pointer', padding: '10px 20px', borderRadius: 999, fontSize: 14, background: on ? 'var(--nuee-ink)' : 'var(--nuee-glass-soft)', color: on ? '#fff' : 'var(--text-nav)', border: '1px solid var(--nuee-glass-border)', backdropFilter: 'var(--glass-blur)', WebkitBackdropFilter: 'var(--glass-blur)', transition: 'background .25s ease, color .25s ease' }}>{o}</div>;
      })}
    </div>
  );
}
