import React from 'react';

export function ProjectCard({ num, client, kind, desc, metric, ratio = '16 / 9', img, tint = '#e4e8f2', initial, slot, onClick, style }) {
  const [h, setH] = React.useState(false);
  return (
    <div role="button" tabIndex={0} onClick={onClick} onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={{ cursor: 'pointer', fontFamily: 'var(--font-sans)', ...style }}>
      <div style={{ position: 'relative', aspectRatio: ratio, borderRadius: 22, overflow: 'hidden', background: tint, transition: 'transform .5s var(--ease)', transform: h ? 'scale(0.985)' : 'none' }}>
        {img && <img src={img} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        {!img && initial && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 'clamp(48px, 6vw, 92px)', fontWeight: 600, letterSpacing: '-0.04em', color: 'rgba(44,49,61,0.14)' }}>{initial}</div>}
        {slot && <div style={{ position: 'absolute', left: 18, bottom: 16, fontWeight: 300, fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: img ? 'rgba(255,255,255,0.8)' : 'rgba(44,49,61,0.45)' }}>{slot}</div>}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, marginTop: 18, paddingTop: 14, borderTop: '1px solid var(--border-default)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          <span style={{ fontWeight: 300, fontSize: 12, color: 'var(--text-faint)' }}>{num}</span>
          <span style={{ fontSize: 'var(--text-card-title)', fontWeight: 500, letterSpacing: '-0.025em', color: 'var(--text-strong)' }}>{client}</span>
        </div>
        <span style={{ fontWeight: 300, fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-meta)', textAlign: 'right' }}>{kind}</span>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginTop: 8 }}>
        <div style={{ fontSize: 15, lineHeight: 1.5, color: 'var(--text-body)', maxWidth: '44ch' }}>{desc}</div>
        {metric && <div style={{ fontWeight: 300, fontSize: 12, color: 'var(--nuee-accent)', whiteSpace: 'nowrap' }}>{metric}</div>}
      </div>
    </div>
  );
}

const TINTS = { play: 'var(--tint-play)', social: 'var(--tint-social)', chat: 'var(--tint-chat)' };

export function ServiceCard({ index, title, text, tags, tint = 'play', visual, revealed }) {
  const [h, setH] = React.useState(false);
  const show = revealed != null ? revealed : h;
  return (
    <div onMouseEnter={() => setH(true)} onMouseLeave={() => setH(false)} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', minHeight: 'clamp(480px, 46vw, 620px)', padding: 'clamp(30px, 3.4vw, 48px) clamp(22px, 2.4vw, 34px) clamp(30px, 3vw, 42px)', boxSizing: 'border-box', borderRadius: 'var(--radius-service)', background: TINTS[tint] || tint, overflow: 'hidden', fontFamily: 'var(--font-sans)', transition: 'transform .5s var(--ease)', transform: h ? 'translateY(-6px)' : 'none' }}>
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'filter .5s var(--ease), opacity .5s var(--ease)', filter: show ? 'blur(16px)' : 'none', opacity: show ? 0.45 : 1 }}>
        <div style={{ fontWeight: 300, fontSize: 11, letterSpacing: '0.14em', color: 'rgba(44,49,61,0.45)', marginBottom: 14 }}>{index}</div>
        <h3 style={{ margin: 0, maxWidth: '16ch', fontSize: 'var(--text-h3)', fontWeight: 500, lineHeight: 1.12, letterSpacing: '-0.03em', color: 'var(--text-strong)', textWrap: 'balance' }}>{title}</h3>
      </div>
      {visual && <div style={{ position: 'absolute', inset: 0, zIndex: 0, transition: 'filter .5s var(--ease), opacity .5s var(--ease)', filter: show ? 'blur(16px)' : 'none', opacity: show ? 0.45 : 1 }}>{visual}</div>}
      <div style={{ position: 'absolute', inset: 0, zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'clamp(28px, 3vw, 44px)', opacity: show ? 1 : 0, transition: 'opacity .45s var(--ease)', pointerEvents: show ? 'auto' : 'none' }}>
        <p style={{ margin: 0, maxWidth: '30ch', fontSize: 'var(--text-body-fluid)', lineHeight: 1.55, color: 'var(--text-nav)', textWrap: 'pretty' }}>{text}</p>
        {tags && <div style={{ marginTop: 14, maxWidth: '34ch', fontSize: 12.5, lineHeight: 1.6, color: 'rgba(44,49,61,0.45)' }}>{tags}</div>}
      </div>
    </div>
  );
}
