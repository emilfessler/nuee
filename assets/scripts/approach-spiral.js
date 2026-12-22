// <approach-spiral> — colonnes de verre empilées en pyramide (illustration « Approche & méthodes »)
(function () {
  // position « naturelle » d'une section sticky (son rect reste figé à top:0 pendant l'épinglage) : parent + frères précédents
  const __natTop = (sec) => { const p = sec.parentElement; if (!p) return sec.getBoundingClientRect().top; let y = p.getBoundingClientRect().top + (parseFloat(getComputedStyle(p).paddingTop) || 0);
    for (let e = p.firstElementChild; e && e !== sec; e = e.nextElementSibling) { const cs = getComputedStyle(e); if (cs.position === 'absolute' || cs.position === 'fixed' || cs.display === 'none') continue; y += e.offsetHeight + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0); }
    return y + (parseFloat(getComputedStyle(sec).marginTop) || 0); };
  const __span = (sec) => sec.offsetHeight + (parseFloat(getComputedStyle(sec).marginBottom) || 0);

  const __inView = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > -100 && r.top < innerHeight + 100; };
  const LOW = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  // téléphones : l'écran est en 3×, rendre en 1× sans MSAA se voyait en gros escaliers. 2× partout, 1,5× sur les appareils faibles
  const WEAK = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 4;
  const DPR = Math.min(window.devicePixelRatio || 1, WEAK ? 1.25 : LOW ? 2 : 1.5);
  const REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  class ApproachSpiral extends HTMLElement {
    connectedCallback() {
      if (this._init) return; this._init = true;
      this.style.display = 'block'; this.style.position = 'relative'; this.style.width = '100%'; this.style.height = '100%';
      init(this).catch((e) => { console.warn('[approach-spiral]', e); this._init = false; });
      // garde-fou : si le montage a été interrompu (re-parentage, contexte refusé), on relance une fois
      clearTimeout(this._wd);
      this._wd = setTimeout(() => { if (this.isConnected && !this.querySelector('canvas') && !this._retried) { this._retried = true; this._init = false; this.connectedCallback(); } }, 3000);
    }
    disconnectedCallback() { setTimeout(() => { if (!this.isConnected && this._stop) { this._stop(); this._init = false; } }, 0); }
  }

  async function init(host) {
    const THREE = await import('https://esm.sh/three@0.169.0');
    const { RoomEnvironment } = await Promise.resolve({});
    const { RoundedBoxGeometry } = await import('https://esm.sh/three@0.169.0/examples/jsm/geometries/RoundedBoxGeometry.js');
    for (let w = 0; !host.isConnected && w < 200; w++) await new Promise((r) => setTimeout(r, 50));
    if (!host.isConnected) { host._init = false; return; }
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.appendChild(canvas);
    let W = host.clientWidth || 600, H = host.clientHeight || 600;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    // contexte perdu et non restauré : reconstruction complète quand l'élément est visible
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setTimeout(() => { if (host.isConnected && renderer.getContext().isContextLost() && host._stop) { host._stop(); host._init = false; host.connectedCallback(); } }, 1200); });
    renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = (() => {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
      const c = cv.getContext('2d'); c.fillStyle = '#050507'; c.fillRect(0, 0, 1024, 512);
      const flare = (y, h2, rot, stops, al) => { const lg = c.createLinearGradient(0, y - h2, 0, y + h2); stops.forEach(([p, col]) => lg.addColorStop(p, col)); c.globalAlpha = al; c.save(); c.translate(512, y); c.rotate(rot); c.fillStyle = lg; c.fillRect(-760, -h2 / 2, 1520, h2); c.restore(); };
      flare(90, 70, -0.32, [[0, '#ff3fd1'], [0.4, '#ffb347'], [0.7, '#fff6d8'], [1, '#ff8ac2']], 1);
      flare(330, 90, -0.3, [[0, '#38f0ff'], [0.45, '#ffffff'], [0.75, '#b06bff'], [1, '#ff5ecb']], 0.95);
      flare(430, 20, -0.34, [[0, '#ffd76a'], [0.5, '#fff'], [1, '#ff9de0']], 0.85);
      const sun = (x0, y0, rr) => { const g = c.createRadialGradient(x0, y0, 0, x0, y0, rr); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x0 - rr, y0 - rr, rr * 2, rr * 2); };
      sun(240, 96, 130); sun(790, 150, 110); sun(520, 356, 90); sun(950, 400, 75);
      const t = new THREE.CanvasTexture(cv); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
    })();
    const envRT = pmrem.fromEquirectangular(envTex);
    scene.environment = envRT.texture;
    scene.add(new THREE.HemisphereLight(0xfff4fa, 0xbfcdf2, 0.18));
    const lights = new THREE.Group(); scene.add(lights);
    const L = (col, i, x0, y0, z0) => { const l = new THREE.DirectionalLight(col, i); l.position.set(x0, y0, z0); lights.add(l); };
    L(0xfff2e0, 1.4, -4, 7, 3); L(0x9db8ff, 0.35, 5, -2, 3); L(0xffffff, 1.1, 1.5, 3, -5); L(0xff9ed8, 0.5, 6, 1, -2);

    // caméra isométrique vraie : orthographique, élévation arctan(1/√2) ≈ 35,26°, l'objet tourné à 45°
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
    scene.add(camera);
    // fond DANS la scène, collé à la caméra (la transmission ne voit que la scène)
    const bgCv = document.createElement('canvas'); bgCv.width = bgCv.height = 512;
    { const c = bgCv.getContext('2d'), S = 512, a = 125 * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a), L = S * (Math.abs(dx) + Math.abs(dy));
      const g = c.createLinearGradient(S / 2 - dx * L / 2, S / 2 - dy * L / 2, S / 2 + dx * L / 2, S / 2 + dy * L / 2);
      g.addColorStop(0, '#dfe8fb'); g.addColorStop(0.5, '#f3f2fc'); g.addColorStop(1, '#fbe6f3'); c.fillStyle = g; c.fillRect(0, 0, S, S);
      [[256, 256, 210, '240,206,232', 0.8], [150, 170, 140, '150,180,250', 0.55], [370, 360, 150, '205,180,250', 0.55], [330, 140, 90, '255,215,200', 0.45], [140, 380, 100, '190,225,245', 0.5]].forEach(([x0, y0, rr, rgb, al]) => { const rg = c.createRadialGradient(x0, y0, 0, x0, y0, rr); rg.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); rg.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = rg; c.fillRect(0, 0, 512, 512); }); }
    const bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace;
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false, depthWrite: false }));
    bgMesh.position.z = -60; camera.add(bgMesh);


    // 3×3 colonnes sur une grille tournée à 45° : la plus haute au fond, les plus basses devant (pyramide de la référence)
    const tints = ['#f4c6e6', '#e6c0f0', '#f7c3d4', '#d9c4f6', '#f2bfdf', '#cdd0f8', '#f6cfc9', '#e4c7f2', '#cbc6f6'];
    const heights = [3.3, 2.65, 2.7, 2.05, 2.15, 2.0, 1.45, 1.4, 1.6];
    const cells = [[0, 0], [1, 0], [0, 1], [2, 0], [1, 1], [0, 2], [2, 1], [1, 2], [2, 2]];
    const geo = new THREE.BoxGeometry(1, 1, 1);   // angles vifs (l'arrondi était étiré par l'échelle verticale)
    // carte d'épaisseur du film : taches douces → l'irisation varie d'une face à l'autre (magenta / or / cyan)
    const swirl = (() => { const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.fillStyle = '#808080'; c.fillRect(0, 0, S, S);
      [[60, 70, 130, 30], [200, 50, 110, 240], [150, 170, 140, 90], [40, 210, 100, 210], [230, 200, 120, 20]].forEach(([x, y, r, v]) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + v + ',' + v + ',' + v + ',1)'); g.addColorStop(1, 'rgba(' + v + ',' + v + ',' + v + ',0)'); c.fillStyle = g; c.fillRect(0, 0, S, S); });
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
    // colonne la plus haute : section en forme de « n » (arche + deux jambages), extrudée à la verticale
    const nGeo = (() => {
      // « n » gras façon caractère : fût gauche droit, cran en haut, épaule arrondie à droite, contre-forme en arche
      const sh = new THREE.Shape();
      sh.moveTo(-0.5, -0.5); sh.lineTo(-0.5, 0.5); sh.lineTo(-0.2, 0.5); sh.lineTo(-0.2, 0.4);
      sh.bezierCurveTo(-0.12, 0.48, -0.02, 0.5, 0.08, 0.5);
      sh.bezierCurveTo(0.36, 0.5, 0.5, 0.36, 0.5, 0.1);
      sh.lineTo(0.5, -0.5); sh.lineTo(0.2, -0.5); sh.lineTo(0.2, 0.04);
      sh.bezierCurveTo(0.2, 0.17, 0.12, 0.23, 0.0, 0.23);
      sh.bezierCurveTo(-0.12, 0.23, -0.2, 0.15, -0.2, 0.04);
      sh.lineTo(-0.2, -0.5); sh.closePath();
      const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 32 });
      g.translate(0, 0, -0.5); g.rotateX(-Math.PI / 2);   // emprise 1×1 alignée sur la grille, comme les autres colonnes
      return g;
    })();
    const cols = [];
    const stack = new THREE.Group();
    cells.forEach(([i, j], k) => {
      if (i - j + 2 === 0) return;                 // colonne la plus en avant retirée
      const mat = new THREE.MeshPhysicalMaterial({   // recette identique aux bracelets du process
        color: 0xffffff, metalness: 0, roughness: 0.04,
        // contraste renforcé (21.12) : reflets plus francs, réfraction plus marquée, léger voile lavande dans l'épaisseur
        transmission: 1, thickness: 0.6, ior: 1.52, dispersion: 2.5,
        attenuationColor: new THREE.Color('#d8d6f4'), attenuationDistance: 14,
        polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2, /* faces légèrement en retrait : l'arête blanche ne clignote plus en pointillé */ iridescence: 0, envMapIntensity: 1.3, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1, side: THREE.DoubleSide,
      });
      const isTop = i - j + 2 === 4;
      const m = new THREE.Mesh(isTop ? nGeo : geo, mat); m.userData.isN = isTop;
      m.position.set(i * 1.04 - 1.04, 0, j * 1.04 - 1.04);
      // après rotation de 45°, « profondeur » = i − j : la plus haute au fond, au centre ; décroît vers l'avant
      const back = i - j + 2;                                   // 0 (devant) → 4 (fond)
      // hauteurs plus contrastées et moins régulières : pente générale vers le fond + écarts aléatoires figés par colonne
      const jitter = [0, 0.95, -0.7, 1.25, -0.4, 0.6, -0.95, 0.35, 1.1][k];
      const hh = isTop ? 4.6 : Math.max(0.5, 0.7 + back * 0.85 + jitter);   // le « n » culmine sans sortir du cadre
      m.renderOrder = back * 2;
      stack.add(m); cols.push({ m, h: hh, d: (4 - back) / 4 });
    });
    // colonnes satellites, plus basses, qui prolongent la pyramide vers la gauche (sous le texte) et la droite
    const extra = [[-1, 0, 0.75], [-1, -1, 1.05], [-2, -1, 0.35], [-2, -2, 0.55], [-3, -2, 0.15], [-3, -3, 0.3], [3, 1, 1.6], [3, 2, 1.05]];   // à gauche : sous la ligne du texte
    extra.forEach(([i, j, hh], n) => {
      const mat = cols[0].m.material.clone();
      const m = new THREE.Mesh(geo, mat);
      m.position.set(i * 1.04 - 1.04, 0, j * 1.04 - 1.04);
      m.renderOrder = (i - j + 2) * 2;
      stack.add(m); cols.push({ m, h: hh, d: 0.55 + Math.abs(i + j - 2) * 0.12 + n * 0.03 });
    });
    const edgeGeo = new THREE.EdgesGeometry(geo), edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });   // arêtes plus lisibles
    const nEdge = new THREE.EdgesGeometry(nGeo, 40);
    cols.forEach(({ m }) => { const e = new THREE.LineSegments(m.userData.isN ? nEdge : edgeGeo, edgeMat); e.renderOrder = 50; m.add(e); });
    const tilt = new THREE.Group(); tilt.add(stack);
    tilt.rotation.y = Math.PI / 4;                 // vue en diamant
    tilt.position.y = -2.75;
    const rig = new THREE.Group(); rig.add(tilt); scene.add(rig);

    const fit = () => {
      const half = 3.7, asp = W / H;
      const hw = asp >= 1 ? half * asp : half, hh = asp >= 1 ? half : half / asp;
      camera.left = -hw; camera.right = hw; camera.top = hh; camera.bottom = -hh;
      const el = 0.4, d = 20;   // ≈23° : vue plus basse et plus frontale que l'isométrie pure (35°)
      camera.position.set(0, Math.sin(el) * d, Math.cos(el) * d); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
      bgMesh.scale.set(hw * 2.2, hh * 2.2, 1);
      rig.position.x = hw * 0.4;            // la pyramide reste à droite, les satellites s'étendent vers la gauche
      if (hdrRT) { const pr = renderer.getPixelRatio(); [hdrRT, preRT, maskRT].forEach((t) => t.setSize(Math.round(W * pr), Math.round(H * pr))); }
    };
    // pipeline : pré-passe (le verre voit le verre derrière), passe principale, masque → seuls les objets sortent (fond de page conservé)
    let hdrRT = null, preRT = null, maskRT = null;
    { const pr = renderer.getPixelRatio(), w = Math.round(W * pr), h = Math.round(H * pr);
      hdrRT = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: WEAK ? 0 : 2 });
      preRT = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType });
      maskRT = new THREE.WebGLRenderTarget(w, h, { samples: WEAK ? 0 : 2 }); }
    const maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
    const finalMat = new THREE.ShaderMaterial({ uniforms: { tHdr: { value: hdrRT.texture }, tMask: { value: maskRT.texture } }, depthTest: false, depthWrite: false,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
      fragmentShader: 'uniform sampler2D tHdr, tMask; varying vec2 vUv; vec3 neutral(vec3 c){ float x = min(c.r, min(c.g, c.b)); float o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float pk = max(c.r, max(c.g, c.b)); if (pk < .8) return c; float d = .2; float nP = 1. - d * d / (pk + d - .8); float g = 1. / (.15 * (pk - nP) + 1.); return mix(vec3(nP), c * (nP / pk), g); } vec3 enc(vec3 c){ c = clamp(neutral(c), 0., 1.); return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); } void main(){ float m = texture2D(tMask, vUv).r; gl_FragColor = vec4(enc(texture2D(tHdr, vUv).rgb) * m, m); }' });
    const finalScene = new THREE.Scene(); finalScene.add(new THREE.Mesh(fsGeo, finalMat));
    const renderFrame = () => {
      renderer.setRenderTarget(preRT); renderer.render(scene, camera);
      bgMesh.material.map = preRT.texture; renderer.setRenderTarget(hdrRT); renderer.render(scene, camera); bgMesh.material.map = bgTex;
      bgMesh.visible = false; scene.overrideMaterial = maskMat; const env = scene.environment; scene.environment = null;
      renderer.setClearColor(0x000000, 1); renderer.setRenderTarget(maskRT); renderer.render(scene, camera);
      scene.overrideMaterial = null; scene.environment = env; bgMesh.visible = true; renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(null); renderer.render(finalScene, fsCam);
    };
    fit();

    let px = 0, py = 0, cx = 0, cy = 0;
    // desktop : la souris soulève les colonnes proches (position projetée à l'écran, relative au canvas)
    const FINE = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches) && !REDUCED;
    let mx = 9, my = 9, mIn = 0;
    const onMove = (e) => { px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2;
      const rc = host.getBoundingClientRect(); mx = ((e.clientX - rc.left) / rc.width) * 2 - 1; my = -(((e.clientY - rc.top) / rc.height) * 2 - 1);
      mIn = (mx > -1.2 && mx < 1.2 && my > -1.2 && my < 1.2) ? 1 : 0; };
    const proj = new THREE.Vector3();
    addEventListener('pointermove', onMove, { passive: true });
    let visible = true;
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '100px 0px' });
    io.observe(host);

    const t0 = performance.now();
    let raf, last = t0, drawn = false, scS = 0;
    let errd = false;
    const tick = (now) => { try { tick0(now); } catch (e) { if (!errd) { errd = true; console.log('[approach-spiral] TICK', e && e.message); } } };
    const tick0 = (now) => {
      raf = requestAnimationFrame(tick);
      const bw = host.clientWidth, bh = host.clientHeight;
      if (bw && bh && (bw !== W || bh !== H)) { W = bw; H = bh; renderer.setSize(W, H, false); fit(); drawn = false; }
      if (!visible && now - (host.__vchk || 0) > 250) { host.__vchk = now; visible = __inView(host); }
      if (!visible || renderer.getContext().isContextLost()) { last = now; return; }
      if (REDUCED && drawn) return;
      last = now;
      // apparition : les colonnes montent du sol, de l'arrière vers l'avant
      const g = REDUCED ? 99 : (now - t0) / 1000;
      // progression de scroll de la section (0 en haut → 1 quand elle est sortie), lissée
      { const sec = host.closest('section') || host; const tgt = Math.min(1, Math.max(0, -__natTop(sec) / Math.max(1, __span(sec))));
        scS = (scS || 0) + (tgt - (scS || 0)) * 0.1; }
      const sc = REDUCED ? 0 : scS;
      cols.forEach((c, k) => {
        const { m, d } = c;
        // soulèvement lissé : gaussienne autour du curseur, sur la position écran du sommet de la colonne
        let target = 0;
        if (FINE && mIn) { proj.set(0, 0.5, 0); m.localToWorld(proj); proj.project(camera);
          const dx = (proj.x - mx) * (W / H), dy = proj.y - my; target = 1.4 * Math.exp(-(dx * dx + dy * dy) / 0.09); }
        c.lift = (c.lift || 0) + (target - (c.lift || 0)) * 0.08;
        // scroll : chaque colonne monte ou descend selon sa propre phase → la pyramide « respire » et se réorganise
        if (c.sPh === undefined) c.sPh = Math.sin(k * 2.3 + 0.7) * 1.6;
        const h = Math.max(0.3, c.h + c.lift + sc * c.sPh);
        const p = Math.min(1, Math.max(0, (g - 0.2 - d * 0.9 - (k % 2) * 0.08) / 1.1));
        const e = p < 1 ? 1 - Math.pow(2, -10 * p) : 1;
        // colonnes prolongées vers le bas (EXT) : elles plongent hors du cadre, seule la tête de la pyramide est cadrée
        const EXT = 4.2, L = Math.max(0.001, (h + EXT) * e);
        m.scale.set(1, L, 1); m.position.y = -EXT + L / 2;
        m.visible = p > 0;
      });
      cx += (px - cx) * 0.04; cy += (py - cy) * 0.04;
      tilt.rotation.y = Math.PI / 4 + (REDUCED ? 0 : Math.sin(now / 6000) * 0.12) + sc * 0.55;   // pivote en scrollant   // pas de suivi de la souris
      rig.rotation.x = 0.42;
      // l'éclairage (reflets + lampes) tourne avec les colonnes : la rotation au scroll ne les assombrit plus
      scene.environmentRotation.y = sc * 0.55; lights.rotation.y = sc * 0.55;
      rig.position.y = Math.sin(now / 2400) * 0.04 + sc * 1.2;
      renderFrame(); drawn = true;
    };
    raf = requestAnimationFrame(tick);

    host._stop = () => {
      cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', onMove);
      geo.dispose(); nGeo.dispose(); nEdge.dispose(); edgeGeo.dispose(); edgeMat.dispose(); [hdrRT, preRT, maskRT].forEach((t) => t.dispose()); maskMat.dispose(); finalMat.dispose(); fsGeo.dispose(); envTex.dispose(); bgTex.dispose(); cols.forEach((c) => c.m.material.dispose()); envRT.dispose(); pmrem.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {} canvas.remove();
    };
  }

  if (!customElements.get('approach-spiral')) customElements.define('approach-spiral', ApproachSpiral);
})();
