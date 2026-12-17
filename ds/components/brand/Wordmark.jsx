import React from 'react';

export function Wordmark({ variant = 'iridescent', height = 22, onClick, style }) {
  const base = (window.NUEE_ASSETS || 'assets/');
  const common = { display: 'block', height: height, cursor: onClick ? 'pointer' : 'default', ...style };
  if (variant === 'iridescent') {
    const mask = 'url(' + base + 'marque/nuee-wordmark-dark.png) center / contain no-repeat';
    return <span role="img" aria-label="nuée" onClick={onClick} style={{ ...common, aspectRatio: '1934 / 538', background: 'var(--grad-iris)', backgroundSize: '200% 100%', animation: 'gradSlide 7s linear infinite', WebkitMask: mask, mask: mask }} />;
  }
  const src = base + (variant === 'white' ? 'marque/nuee-wordmark-white.png' : 'marque/nuee-wordmark-dark.png');
  return <img src={src} alt="nuée" onClick={onClick} style={{ ...common, width: 'auto' }} />;
}
