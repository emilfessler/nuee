import React from 'react';
import { Button } from '../../components/actions/Button.jsx';
import { Eyebrow } from '../../components/type/Eyebrow.jsx';
import { Stat } from '../../components/content/Stat.jsx';
import { ServiceCard } from '../../components/content/ProjectCard.jsx';

export function Accueil({ go }) {
  return (
    <div>
      <section style={{ position: 'relative', height: '100svh', minHeight: 600, overflow: 'hidden', background: 'var(--grad-hero)' }}>
        <div style={{ position: 'absolute', inset: '-20%', background: 'var(--halo-blue)' }} />
        <div style={{ position: 'absolute', inset: '-20%', background: 'var(--halo-pink)' }} />
        <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(42% 30% at 50% 52%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 70%)' }} />
          <nuee-3d assets={window.NUEE_ASSETS} style={{ display: 'block', width: '100%', height: '100%' }}></nuee-3d>
        </div>
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', alignItems: 'center', gap: 'clamp(10px, 2vw, 22px)', padding: 'clamp(124px, 16vh, 170px) clamp(18px, 5vw, 64px) clamp(8px, 2vh, 22px)', color: 'var(--nuee-ink-3)', fontSize: 'clamp(13px, 1.5vw, 24px)', letterSpacing: '-0.01em' }}>
          <span>Petits écrans</span><span style={{ flex: 1, height: 1, background: 'rgba(52,58,71,0.26)' }} /><span>Grandes idées</span>
        </div>
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 'clamp(18px, 3vh, 26px)', padding: 'clamp(18px, 5vh, 70px) 20px 0' }}>
          <h1 style={{ margin: 0, maxWidth: 'min(92vw, 21ch)', fontSize: 'var(--text-hero)', fontWeight: 500, lineHeight: 1.06, letterSpacing: '-0.04em', color: '#fff', textWrap: 'balance' }}>Les audiences digitales sont exigeantes. Elles méritent du contenu à la hauteur.</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Button variant="glass" onClick={() => go('services')}>Nos services</Button>
            <Button variant="outline" onClick={() => go('contact')}>Parler à un expert</Button>
          </div>
        </div>
      </section>
      <section style={{ padding: 'var(--space-section-y) var(--gutter)' }}>
        <div style={{ maxWidth: 1760, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, max(340px, 40%)), 1fr))', gap: 'var(--gap-cols)', alignItems: 'start' }}>
          <div>
            <Eyebrow index="01" style={{ marginBottom: 18 }}>Le studio</Eyebrow>
            <h2 style={{ margin: 0, fontSize: 'var(--text-h2)', fontWeight: 500, lineHeight: 1.05, letterSpacing: '-0.035em' }}>Un actif médiatique,<br />pas une vidéo de plus.</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, fontSize: 'var(--text-lead)', lineHeight: 1.6, color: 'var(--text-body)' }}>
            <p style={{ margin: 0 }}>À mi-chemin entre la société de production et l’agence marketing, nuée est un écosystème créatif et stratégique social media first.</p>
            <p style={{ margin: 0 }}>Remplir des feeds sans but ne nous intéresse pas. Chaque projet part d'une analyse stratégique et se juge sur sa capacité à mériter l'attention.</p>
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 260px), 1fr))', gap: 'var(--gap-grid)' }}>
            <Stat value="+30 %">de probabilité de vente à court terme via des vidéos qui respectent les principes créatifs propres aux plateformes.</Stat>
            <Stat value="−50 %" source="McKinsey">de coût d’acquisition pour le marketing fondé sur la pertinence et la personnalisation.</Stat>
            <Stat value="25 à 100 %" title="plus rentables" source="Harvard Business Review">Les clients émotionnellement connectés à une marque.</Stat>
          </div>
        </div>
      </section>
      <section id="services" style={{ padding: 'clamp(60px, 9vh, 120px) var(--gutter) clamp(80px, 12vh, 150px)' }}>
        <div style={{ maxWidth: 1760, margin: '0 auto' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, marginBottom: 'clamp(32px, 5vh, 62px)' }}>
            <h2 style={{ margin: 0, fontSize: 'var(--text-h2-section)', fontWeight: 500, letterSpacing: '-0.035em' }}>Services</h2>
            <Button variant="link">Notre approche →</Button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 250px), 1fr))', gap: 'var(--gap-cards)' }}>
            <ServiceCard index="01" tint="play" title="Production de contenu audiovisuel social-first" text="Chaque production combine valeur pour le public, exigence créative et pertinence stratégique pour générer attention, engagement et mémorisation." tags="Information · Divertissement · Vulgarisation" />
            <ServiceCard index="02" tint="social" title="Stratégie et social media management" text="Nous transformons les objectifs de marque en écosystèmes éditoriaux clairs, cohérents et performants." tags="Stratégie éditoriale · Planification · Publication · Communautés · Analyse" />
            <ServiceCard index="03" tint="chat" title="Collaborations créateurs·trices" text="Nous réunissons les marques et les talents autour de collaborations crédibles et créativement fortes." tags="Sélection des profils · Dispositif · Négociation · Suivi des résultats" />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '16px 24px', marginTop: 'clamp(28px, 4vh, 44px)' }}>
            <p style={{ margin: 0, fontSize: 'clamp(16px, 1.3vw, 19px)', letterSpacing: '-0.01em' }}>Un projet en tête ? On en parle.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <Button softHover onClick={() => go('contact')}>Parler à un expert</Button>
              <Button variant="outline" onClick={() => go('travaux')}>Voir les réalisations</Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
