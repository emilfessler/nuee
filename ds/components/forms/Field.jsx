import React from 'react';

export function Field({ label, required = false, multiline = false, rows = 5, type = 'text', placeholder, value, onChange, invalid = false, name }) {
  const [f, setF] = React.useState(false);
  const s = { padding: '14px 16px', borderRadius: 12, border: '1px solid ' + (invalid ? 'var(--nuee-error)' : f ? 'var(--border-focus)' : 'var(--border-field)'), background: '#fff', fontFamily: 'inherit', fontSize: 15, color: 'var(--text-strong)', outline: 'none', transition: 'border-color .2s ease', resize: multiline ? 'vertical' : undefined };
  const p = { name, placeholder, value, onChange, 'aria-invalid': invalid || undefined, required, onFocus: () => setF(true), onBlur: () => setF(false), style: s };
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 8, fontFamily: 'var(--font-sans)' }}>
      <span style={{ fontSize: 13, fontWeight: 500, letterSpacing: '-0.01em', color: 'var(--text-strong)' }}>{label}{required && <span aria-hidden="true" style={{ color: 'var(--text-body)' }}> *</span>}</span>
      {multiline ? <textarea rows={rows} {...p} /> : <input type={type} {...p} />}
    </label>
  );
}
