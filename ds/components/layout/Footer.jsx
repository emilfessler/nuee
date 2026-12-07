import React from 'react';
import { Wordmark } from '../brand/Wordmark.jsx';
import { IconButton } from '../actions/IconButton.jsx';

const LINKS = [['services', 'Services'], ['approche', 'Approche'], ['travaux', 'Réalisations'], ['studio', 'Who'], ['jobs', 'Jobs'], ['contact', 'Contact']];

export function Footer({ email = 'info@nuee.ch', onNavigate }) {
  const link = { cursor: 'pointer', color: 'rgba(255,255,255,0.7)' };
  return (
    <footer style={{ padding: 'clamp(50px, 8vh, 90px) clamp(20px, 5vw, 64px) 40px', background: 'var(--surface-footer)', color: 'rgba(255,255,255,0.7)', fontFamily: 'var(--font-sans)' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, alignItems: 'start' }}>
        <div>
          <Wordmark variant="white" height={34} style={{ marginBottom: 20 }} />
          <div style={{ fontSize: 14, lineHeight: 1.6 }}>Petits écrans, grandes idées.<br />Lausanne, Suisse.</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
          {LINKS.map(([id, l]) => <div key={id} style={link} onClick={() => onNavigate && onNavigate(id)}>{l}</div>)}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
          <a href={'mailto:' + email} style={link}>{email}</a>
          <span>19A chemin de Montolivet<br />1006 Lausanne</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <IconButton icon="instagram" tone="dark" /><IconButton icon="linkedin" tone="dark" /><IconButton icon="tiktok" tone="dark" />
          </div>
          <a href="https://nuee.ch/mentions-legales" style={{ ...link, marginTop: 6 }}>Mentions légales</a>
        </div>
      </div>
      <div style={{ maxWidth: 1240, margin: '48px auto 0', paddingTop: 22, borderTop: '1px solid var(--nuee-line-white)', fontSize: 12, color: 'rgba(255,255,255,0.45)' }}>© 2026 nuée. Tous droits réservés.</div>
    </footer>
  );
}
