import React from 'react';
import { FilterChips } from '../../components/navigation/Header.jsx';
import { ProjectCard } from '../../components/content/ProjectCard.jsx';

const PROJECTS = [
  { client: 'Fedpol', kind: "Campagne d'impact", desc: 'Dans la tête des complotistes — avec Les Infiltrés.', metric: 'Plusieurs centaines de milliers de vues', img: window.NUEE_ASSETS + 'projets/fedpol-duo.jpg', ratio: '16 / 9', span: '1 / span 7', tag: 'Marques' },
  { client: 'Migros', kind: 'Social vertical', desc: 'Série native pensée pour les usages de la plateforme.', metric: '+38% de complétion', ratio: '9 / 13', span: 'span 5', slot: 'still 9:16', tint: '#e9effb', tag: 'Marques' },
  { client: 'BCV', kind: 'Contenu de marque', desc: 'Vulgarisation financière sans jargon ni publicité.', metric: 'Coût par vue −41%', ratio: '16 / 9', span: '1 / span 7', slot: 'still 16:9', tint: '#efedfd', tag: 'Marques' },
  { client: 'Ville de Genève', kind: 'Institutionnel', desc: 'Information publique traduite en formats mobiles.', metric: '12 langues de sous-titres', ratio: '9 / 13', span: 'span 5', slot: 'still 9:16', tint: '#f8e6f4', tag: 'Marques' },
  { client: '20 Minutes', kind: 'Éditorial', desc: 'Rubrique vidéo quotidienne produite en mutualisé.', metric: '220 pièces / an', ratio: '16 / 9', span: '1 / span 7', slot: 'still 16:9', tint: '#eceef3', tag: 'Productions originales' },
  { client: 'Groupe Mutuel', kind: 'Influence', desc: "Campagne créateurs calibrée sur des données d'audience.", metric: '14 créateurs · 1.1M reach', ratio: '9 / 13', span: 'span 5', slot: 'still 9:16', tint: '#dee6f6', tag: 'Marques' },
];

export function Realisations() {
  const [f, setF] = React.useState('Tout');
  const list = PROJECTS.filter(p => f === 'Tout' || p.tag === f);
  return (
    <div style={{ background: 'var(--grad-page)' }}>
      <section style={{ position: 'relative', overflow: 'hidden', padding: 'clamp(120px, 16vh, 180px) var(--gutter) 0' }}>
        <div style={{ position: 'absolute', inset: '-30%', background: 'var(--halo-white)', animation: 'drift 26s ease-in-out infinite' }} />
        <div style={{ position: 'relative', maxWidth: 1240, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '20px 48px' }}>
            <h1 style={{ margin: 0, fontSize: 'var(--text-display)', fontWeight: 500, lineHeight: 0.96, letterSpacing: '-0.05em', animation: 'riseBig 1s .1s var(--ease) both' }}>Réalisations<sup style={{ fontWeight: 300, fontSize: 'clamp(14px, 1.4vw, 20px)', letterSpacing: '0.06em', color: 'var(--text-meta)', verticalAlign: 'super', marginLeft: 10 }}>({list.length})</sup></h1>
            <p style={{ margin: '0 0 clamp(6px, 1vh, 14px)', maxWidth: '34ch', fontSize: 'clamp(15px, 1.2vw, 18px)', lineHeight: 1.55, color: 'var(--text-body)' }}>Des contenus produits pour des marques, des médias et des institutions — et regardés par choix.</p>
          </div>
          <div style={{ marginTop: 'clamp(30px, 5vh, 56px)', padding: '18px 0', borderTop: '1px solid var(--nuee-line-3)' }}><FilterChips value={f} onChange={setF} /></div>
        </div>
      </section>
      <section style={{ padding: 'clamp(40px, 7vh, 80px) var(--gutter) clamp(70px, 11vh, 140px)' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 'clamp(40px, 6vh, 72px) clamp(20px, 2.6vw, 40px)', alignItems: 'end' }}>
          {list.map((p, i) => <ProjectCard key={p.client} {...p} num={String(i + 1).padStart(2, '0')} initial={p.client[0]} style={{ gridColumn: p.span }} />)}
        </div>
      </section>
    </div>
  );
}
