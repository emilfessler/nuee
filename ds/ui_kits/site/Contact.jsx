import React from 'react';
import { Button } from '../../components/actions/Button.jsx';
import { Eyebrow } from '../../components/type/Eyebrow.jsx';
import { Field } from '../../components/forms/Field.jsx';
import { GlassPanel } from '../../components/content/Stat.jsx';

export function Contact() {
  const [v, setV] = React.useState({ nom: '', email: '', msg: '' });
  const [state, setState] = React.useState('idle');
  const bad = state === 'error';
  const send = () => { if (!/.+@.+\..+/.test(v.email) || !v.msg) return setState('error'); setState('sent'); };
  const set = k => e => setV({ ...v, [k]: e.target.value });
  return (
    <section style={{ position: 'relative', overflow: 'hidden', padding: 'clamp(120px, 15vh, 170px) var(--gutter) clamp(70px, 11vh, 130px)', background: 'var(--grad-contact)' }}>
      <div style={{ position: 'absolute', inset: '-30%', background: 'radial-gradient(40% 40% at 60% 30%, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0) 70%)', animation: 'drift 24s ease-in-out infinite' }} />
      <div style={{ position: 'relative', maxWidth: 1240, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 'clamp(30px, 5vw, 80px)', alignItems: 'start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'clamp(26px, 4vh, 44px)' }}>
          <Eyebrow dot>Contact</Eyebrow>
          <div>
            <h1 style={{ margin: '0 0 18px', fontSize: 'var(--text-h1-contact)', fontWeight: 500, lineHeight: 1.02, letterSpacing: '-0.045em', textWrap: 'pretty' }}>Parlons de votre prochain actif média.</h1>
            <p style={{ margin: 0, maxWidth: '46ch', fontSize: 'var(--text-body-fluid)', lineHeight: 1.6, color: 'var(--text-nav)' }}>Une question, un format à cadrer, un calendrier à tenir ? Dites-nous où vous en êtes — nous revenons vers vous sous 48 h ouvrées avec une première lecture, pas un devis automatique.</p>
          </div>
          <GlassPanel radius={22} padding="clamp(22px, 2.6vw, 30px)">
            <div>
              <div style={{ fontSize: 'clamp(17px, 1.5vw, 21px)', fontWeight: 500, letterSpacing: '-0.03em' }}>Parler à un expert</div>
              <div style={{ marginTop: 8, fontSize: 14, lineHeight: 1.55, color: 'var(--text-body)' }}>Un créneau avec un responsable de production, sans préparation nécessaire.</div>
            </div>
            <Button size="block">Parler à un expert</Button>
          </GlassPanel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 15, color: 'var(--text-nav)' }}>
            <a href="mailto:info@nuee.ch" style={{ alignSelf: 'flex-start', borderBottom: '1px solid rgba(76,82,95,0.35)' }}>info@nuee.ch</a>
            <span>19A chemin de Montolivet, 1006 Lausanne</span>
          </div>
        </div>
        <GlassPanel solid>
          <Field label="Nom" placeholder="Nom" value={v.nom} onChange={set('nom')} />
          <Field label="Entreprise" placeholder="Entreprise" />
          <Field label="Email" type="email" required placeholder="Email" value={v.email} onChange={set('email')} invalid={bad && !/.+@.+\..+/.test(v.email)} />
          <Field label="Message" multiline required placeholder="Votre objectif en deux lignes" value={v.msg} onChange={set('msg')} invalid={bad && !v.msg} />
          <Button size="block" style={{ padding: 17 }} onClick={send}>{state === 'sent' ? 'Message envoyé' : 'Envoyer'}</Button>
          <div role="status" style={{ fontSize: 13, lineHeight: 1.5, textAlign: 'center', color: bad ? 'var(--nuee-error)' : 'var(--text-body)' }}>{bad ? 'Vérifiez l’email et le message.' : state === 'sent' ? 'Merci — nous revenons vers vous sous 48 h ouvrées.' : ''}</div>
        </GlassPanel>
      </div>
    </section>
  );
}
