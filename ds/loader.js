/* Charge les composants .jsx du design system sans bundler (aperçus, kits). */
(function () {
  window.Nuee = window.Nuee || {};
  window.NUEE_ROOT = window.NUEE_ROOT || '';
  window.NUEE_ASSETS = window.NUEE_ASSETS || (window.NUEE_ROOT + 'assets/');
  async function load(paths) {
    for (const p of paths) {
      let src = await (await fetch(window.NUEE_ROOT + p)).text();
      const names = [];
      src = src
        .replace(/^import\s+React[^\n]*\n/gm, '')
        .replace(/^import\s*\{([^}]*)\}\s*from[^\n]*\n/gm, (m, g) => 'const {' + g + '} = window.Nuee;\n')
        .replace(/export\s+function\s+(\w+)/g, (m, n) => { names.push(n); return 'function ' + n; });
      src += '\n' + names.map(n => 'window.Nuee.' + n + ' = ' + n + ';').join('\n');
      new Function('React', Babel.transform(src, { presets: ['react'] }).code)(window.React);
    }
    return window.Nuee;
  }
  window.nueeLoad = load;
  window.nueeDemo = async function (paths) {
    const N = await load(paths);
    document.querySelectorAll('script[type="text/x-demo"]').forEach(s => {
      const code = Babel.transform(s.textContent, { presets: ['react'] }).code;
      new Function('N', 'React', 'ReactDOM', 'const {' + Object.keys(N).join(',') + '} = N;\n' + code)(N, React, ReactDOM);
    });
  };
})();
