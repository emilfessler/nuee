// <process-bands> — 4 bracelets imprimés entrelacés (Diagnostiquer → Concevoir → Mesurer → Augmenter la Valuence)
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

  const BANDS = [
    { n: '01', t: 'Diagnostiquer', bg: '#b4c8f4', ink: '#232733', acc: '#4f6aa8' },
    { n: '02', t: 'Concevoir', bg: '#343a47', ink: '#ffffff', acc: '#c9b8ff' },
    { n: '03', t: 'Mesurer', bg: '#cdbff3', ink: '#232733', acc: '#6c58ad' },
    { n: '04', t: 'Augmenter la Valuence', bg: '#f3c3df', ink: '#232733', acc: '#b0568c', iri: true },
  ];

  class ProcessBands extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      this.style.display = 'block'; this.style.position = 'relative'; this.style.width = '100%'; this.style.height = '100%';
      init(this).catch((e) => console.warn('[process-bands]', e));
    }
    disconnectedCallback() {
      setTimeout(() => { if (!this.isConnected && this._stop) { this._stop(); this._init = false; } }, 0);
    }
  }

  function bandTexture(THREE, b, W, H) {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    // masque de gravure : fond noir, lettres blanches (sert de roughness / bump / emissive du verre)
    x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    x.textBaseline = 'middle'; x.textAlign = 'center';
    x.font = "700 " + Math.round(H * 0.62) + "px 'Bricolage Grotesque', sans-serif";
    x.fillStyle = '#999'; // 0.6 → roughness des lettres
    (b.t.length > 14 ? [0.25, 0.75] : [1 / 6, 0.5, 5 / 6]).forEach((u) => x.fillText(b.t, W * u, H / 2 + 3));
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.NoColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
    return t;
  }

  async function init(host) {
    const THREE = await import('https://esm.sh/three@0.169.0');
    try { await Promise.all([document.fonts.load("700 60px 'Bricolage Grotesque'"), document.fonts.load("300 30px 'Bricolage Grotesque'"), document.fonts.load("400 30px 'Bricolage Grotesque'")]); } catch (e) {}
    for (let w = 0; !host.isConnected && w < 200; w++) await new Promise((r) => setTimeout(r, 50));
    if (!host.isConnected) { host._init = false; return; }

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.appendChild(canvas);
    let W = host.clientWidth || 400, H = host.clientHeight || 400;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    // contexte perdu et non restauré : reconstruction complète quand l'élément est visible
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setTimeout(() => { if (host.isConnected && renderer.getContext().isContextLost() && host._stop) { host._stop(); host._init = false; host.connectedCallback(); } }, 1200); });
    renderer.setPixelRatio(DPR); renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    // env noir + flares spectraux (recette verre dichroïque nuée)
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
    const L = (col, i, x0, y0, z0) => { const l = new THREE.DirectionalLight(col, i); l.position.set(x0, y0, z0); scene.add(l); };
    L(0xfff2e0, 1.4, -4, 7, 3); L(0x9db8ff, 0.35, 5, -2, 3); L(0xffffff, 1.1, 1.5, 3, -5); L(0xff9ed8, 0.5, 6, 1, -2);
    // fond DANS la scène (la transmission ne voit que la scène)
    const bgCv = document.createElement('canvas'); bgCv.width = bgCv.height = 512;
    { const c = bgCv.getContext('2d'); const g = c.createLinearGradient(0, 0, 512, 512); g.addColorStop(0, '#e9eaf8'); g.addColorStop(1, '#efe7f2'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
      [[256, 256, 210, '240,206,232', 0.8], [150, 170, 140, '150,180,250', 0.55], [370, 360, 150, '205,180,250', 0.55], [330, 140, 90, '255,215,200', 0.45], [140, 380, 100, '190,225,245', 0.5]].forEach(([x0, y0, rr, rgb, al]) => { const rg = c.createRadialGradient(x0, y0, 0, x0, y0, rr); rg.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); rg.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = rg; c.fillRect(0, 0, 512, 512); }); }
    const bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace;
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }));
    scene.add(bgMesh);

    const camera = new THREE.PerspectiveCamera(28, W / H, 0.1, 100);

    const R = 1, BH = 0.4;
    const TW = 4096, TH = Math.round(TW / (2 * Math.PI * R / BH));
    const T = 0.1, cr = 0.045;
    const prof = [];
    const corner = (cx0, cy0, a0) => { for (let k = 0; k <= 6; k++) { const a = a0 + (k / 6) * Math.PI / 2; prof.push(new THREE.Vector2(cx0 + Math.cos(a) * cr, cy0 + Math.sin(a) * cr)); } };
    corner(R + T / 2 - cr, -BH / 2 + cr, -Math.PI / 2); corner(R + T / 2 - cr, BH / 2 - cr, 0);
    corner(R - T / 2 + cr, BH / 2 - cr, Math.PI / 2); corner(R - T / 2 + cr, -BH / 2 + cr, Math.PI);
    prof.push(prof[0].clone());
    const geo = new THREE.LatheGeometry(prof, 220);
    // UV v recalculé : la face extérieure porte la gravure (v = hauteur), le reste pointe sur la ligne noire du masque
    { const p = geo.attributes.position, uv = geo.attributes.uv, rOut = R + T / 2 - cr * 0.35;
      for (let k = 0; k < p.count; k++) { const rx = Math.hypot(p.getX(k), p.getZ(k)); uv.setY(k, rx > rOut ? (p.getY(k) + BH / 2) / BH : 0.0); }
      uv.needsUpdate = true; }
    const decalGeo = new THREE.CylinderGeometry(R + T / 2 + 0.003, R + T / 2 + 0.003, BH * 0.86, 220, 1, true);
    const chain = new THREE.Group();
    const maps = [], holders = [], inks = [], spinners = [], pickables = []; // encres transparentes → exclues de la transmission (pas de copie réfractée qui double le texte)
    // vraie chaîne le long de X : chaque maillon accroche la bande du précédent par son bord
    const S = 1.32;
    BANDS.forEach((bd, i) => {
      const map = bandTexture(THREE, bd, TW, TH); maps.push(map);
      const tint = new THREE.Color('#ffffff');
      // gravure : lettres dépolies (roughness), creusées (bump négatif) et légèrement givrées (emissive blanc faible)
      const rough = new THREE.Color(1, 1, 1);
      const mat = new THREE.MeshPhysicalMaterial({
        color: tint, metalness: 0, roughness: 1, roughnessMap: map,
        bumpMap: map, bumpScale: -2.2, emissive: rough, emissiveMap: map, emissiveIntensity: 0.3,
        transmission: 1, thickness: 0.35, ior: 1.52, dispersion: 2.5,
        attenuationColor: new THREE.Color('#ffffff'), attenuationDistance: 1e5,
        iridescence: 0, iridescenceIOR: 1.6, iridescenceThicknessRange: [140, 900],
        envMapIntensity: 0.9, clearcoat: 0.5, clearcoatRoughness: 0.04, specularIntensity: 0.7, side: THREE.DoubleSide,
      });
      const m = new THREE.Group();
      const sp = new THREE.Group(); m.add(sp); spinners.push(sp);   // rotation propre autour de l'axe de l'anneau
      const glass = new THREE.Mesh(geo, mat); glass.userData.ring = i; sp.add(glass); pickables.push(glass);
      const holder = new THREE.Group();
      holder.position.x = i * S;
      if (i % 2) m.rotation.x = Math.PI / 2;          // maillon debout (plan XY)
      holder.userData.rx0 = [0.06, 0.12, -0.06, -0.12][i]; holder.rotation.x = holder.userData.rx0; // variation autour de l'axe de la chaîne
      holder.userData.mat = mat; holder.add(m); chain.add(holder); holders.push(holder);
    });
    chain.position.x = -1.5 * S;
    const roll = new THREE.Group(); roll.add(chain); roll.rotation.x = 0.78;
    const tiltG = new THREE.Group(); tiltG.add(roll);
    tiltG.rotation.set(0, 0, -1.2);
    const dragG = new THREE.Group(); dragG.add(tiltG);
    const rig = new THREE.Group(); rig.add(dragG); scene.add(rig);

    const fit = () => {
      // mobile : chaîne en diagonale, du bas-gauche vers le haut-droite ; desktop : orientation d'origine
      tiltG.userData.z0 = innerWidth <= 760 ? 0.82 : -1.2;
      camera.aspect = W / H;
      const rad = innerWidth <= 760 ? 2.3 / 1.5 : 2.3, f = Math.tan((camera.fov * Math.PI) / 360);   // mobile : +20 %, les anneaux débordent du cadre
      const d = rad / (f * Math.min(1, camera.aspect));
      camera.position.set(0, 0, d); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
      const bz = -4, vh = 2 * f * (d - bz); bgMesh.position.z = bz; bgMesh.scale.set(vh * camera.aspect, vh, 1);
    };
    fit();

    // ——— pipeline d'image : HDR linéaire → mesure → exposition adaptée → tone map → LUT 32³ → sRGB (une seule fois)
    // Propriétaire unique du tone mapping : la passe finale. renderer.toneMapping reste NoToneMapping (rendu en RT = linéaire).
    const KEY = 0.58, // calé sur la luminance mesurée de référence (≈0.50) → exposition ≈1 sur desktop
     _k = 0, EV_MIN = -0.5, EV_MAX = 0.5, K_DARKEN = 2.6, K_BRIGHTEN = 0.9; // s⁻¹ : plus vif vers la lumière
    const MW = 64, MH = 36;
    const pxW = () => Math.max(1, Math.round(W * renderer.getPixelRatio())), pxH = () => Math.max(1, Math.round(H * renderer.getPixelRatio()));
    const hdrRT = new THREE.WebGLRenderTarget(pxW(), pxH(), { type: THREE.HalfFloatType, samples: WEAK ? 0 : 2 });
    // pré-passe : la transmission ne voit pas les autres verres → on rend d'abord la scène complète,
    // puis elle sert de fond (plan bgMesh) à la vraie passe : l'anneau de devant laisse voir celui de derrière
    const preRT = new THREE.WebGLRenderTarget(pxW(), pxH(), { type: THREE.HalfFloatType });
    const maskRT = new THREE.WebGLRenderTarget(pxW(), pxH(), { samples: WEAK ? 0 : 2, depthBuffer: true });
    const meterRT = new THREE.WebGLRenderTarget(MW, MH, { depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const maskMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
    const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
    // compteur 64×36 : log2 luminance pondéré par la couverture des bracelets, encodé sur 2 octets (R,G), poids centre (B), couverture (A)
    const meterMat = new THREE.ShaderMaterial({ uniforms: { tHdr: { value: hdrRT.texture }, tMask: { value: maskRT.texture } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tHdr, tMask; varying vec2 vUv;
      void main(){ vec2 px = vec2(1./${MW}., 1./${MH}.); float s = 0., m = 0.;
        for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) { vec2 uv = vUv + (vec2(float(i), float(j)) - 1.) * px / 3.;
          float k = texture2D(tMask, uv).r; float l = dot(texture2D(tHdr, uv).rgb, vec3(.2126, .7152, .0722)); s += k * log2(l + 1e-4); m += k; }
        float e = clamp(((m > 0. ? s / m : 0.) + 10.) / 16., 0., 1.); float hi = floor(e * 255.) / 255.; float lo = fract(e * 255.);
        vec2 d = (vUv - .5) * vec2(1.4, 1.); gl_FragColor = vec4(hi, lo, exp(-dot(d, d) * 5.), m / 9.); }` });
    const meterScene = new THREE.Scene(); meterScene.add(new THREE.Mesh(fsGeo, meterMat));
    // LUT 32³ générée : domaine = linéaire display-referred [0,1] APRÈS tone map, sortie linéaire (l'encodage sRGB suit)
    const LN = 32, lutData = new Uint8Array(LN * LN * LN * 4);
    const toP = (v) => Math.pow(Math.max(v, 0), 1 / 2.2), toL = (v) => Math.pow(Math.min(Math.max(v, 0), 1), 2.2);
    for (let b = 0; b < LN; b++) for (let g = 0; g < LN; g++) for (let rr = 0; rr < LN; rr++) {
      let c = [rr / (LN - 1), g / (LN - 1), b / (LN - 1)];
      const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
      c = c.map((v) => y + (v - y) * 1.05);                                       // saturation +5 %
      c = c.map((v) => { const p = toP(v); return toL(p + 0.045 * (p - 0.5) * (1 - Math.abs(2 * p - 1))); }); // S douce en perceptuel
      const sh = Math.pow(1 - y, 3) * 0.05, hl = Math.pow(y, 3) * 0.025;
      c = [c[0] + (0.17 - c[0]) * sh + (1.0 - c[0]) * hl * 0.3, c[1] + (0.19 - c[1]) * sh, c[2] + (0.25 - c[2]) * sh + (0.99 - c[2]) * hl * 0.2]; // ombres ardoise, hautes lumières rosées
      const o = ((g * LN * LN) + b * LN + rr) * 4;
      lutData[o] = Math.round(Math.min(1, Math.max(0, c[0])) * 255); lutData[o + 1] = Math.round(Math.min(1, Math.max(0, c[1])) * 255); lutData[o + 2] = Math.round(Math.min(1, Math.max(0, c[2])) * 255); lutData[o + 3] = 255;
    }
    const lutTex = new THREE.DataTexture(lutData, LN * LN, LN); lutTex.colorSpace = THREE.NoColorSpace;
    lutTex.magFilter = lutTex.minFilter = THREE.LinearFilter; lutTex.generateMipmaps = false; lutTex.needsUpdate = true;
    // ——— bloom HDR : seuil doux sur le signal EXPOSÉ (avant tone map), pyramide dual-filter, réinjecté avant le tone map
    const BLOOM = { threshold: 1.25, knee: 0.25, strength: 0.32, glow: 0.55 }; // glow : part du halo qui déborde hors des anneaux (additif sur la page)
    const NB = LOW ? 3 : 5;
    const bw0 = () => Math.max(1, pxW() >> 1), bh0 = () => Math.max(1, pxH() >> 1);
    const bloomRTs = [];
    if (false) for (let i = 0; i < NB; i++) bloomRTs.push(new THREE.WebGLRenderTarget(Math.max(1, bw0() >> i), Math.max(1, bh0() >> i), { type: THREE.HalfFloatType, depthBuffer: false }));
    const upRTs = [];
    if (false) for (let i = 0; i < NB - 1; i++) upRTs.push(new THREE.WebGLRenderTarget(Math.max(1, bw0() >> i), Math.max(1, bh0() >> i), { type: THREE.HalfFloatType, depthBuffer: false }));
    const resizeBloom = () => { bloomRTs.forEach((t, i) => t.setSize(Math.max(1, bw0() >> i), Math.max(1, bh0() >> i))); upRTs.forEach((t, i) => t.setSize(Math.max(1, bw0() >> i), Math.max(1, bh0() >> i))); };
    const prefMat = new THREE.ShaderMaterial({ uniforms: { tHdr: { value: hdrRT.texture }, tMask: { value: maskRT.texture }, uExp: { value: 1 }, uTh: { value: BLOOM.threshold }, uKnee: { value: BLOOM.knee } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tHdr, tMask; uniform float uExp, uTh, uKnee; varying vec2 vUv;
      void main(){ vec3 c = texture2D(tHdr, vUv).rgb * uExp; float br = max(c.r, max(c.g, c.b));
        float rq = clamp(br - uTh + uKnee, 0., 2. * uKnee); rq = rq * rq / (4. * uKnee + 1e-4);
        float w = max(rq, br - uTh) / max(br, 1e-4); gl_FragColor = vec4(min(c * w, vec3(16.)) * texture2D(tMask, vUv).r, 1.); }` });
    const downMat = new THREE.ShaderMaterial({ uniforms: { tSrc: { value: null }, uTexel: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
      void main(){ vec2 o = uTexel; vec3 c = texture2D(tSrc, vUv).rgb * 4.;
        c += texture2D(tSrc, vUv + vec2(-o.x, -o.y)).rgb + texture2D(tSrc, vUv + vec2(o.x, -o.y)).rgb + texture2D(tSrc, vUv + vec2(-o.x, o.y)).rgb + texture2D(tSrc, vUv + vec2(o.x, o.y)).rgb;
        gl_FragColor = vec4(c / 8., 1.); }` });
    const upMat = new THREE.ShaderMaterial({ uniforms: { tSrc: { value: null }, tAdd: { value: null }, uTexel: { value: new THREE.Vector2() } }, vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tSrc, tAdd; uniform vec2 uTexel; varying vec2 vUv;
      void main(){ vec2 o = uTexel; vec3 c = vec3(0.);
        c += texture2D(tSrc, vUv + vec2(-o.x * 2., 0.)).rgb + texture2D(tSrc, vUv + vec2(o.x * 2., 0.)).rgb + texture2D(tSrc, vUv + vec2(0., -o.y * 2.)).rgb + texture2D(tSrc, vUv + vec2(0., o.y * 2.)).rgb;
        c += (texture2D(tSrc, vUv + vec2(-o.x, o.y)).rgb + texture2D(tSrc, vUv + vec2(o.x, o.y)).rgb + texture2D(tSrc, vUv + vec2(-o.x, -o.y)).rgb + texture2D(tSrc, vUv + vec2(o.x, -o.y)).rgb) * 2.;
        gl_FragColor = vec4(c / 12. + texture2D(tAdd, vUv).rgb, 1.); }` });
    const fsMesh = new THREE.Mesh(fsGeo, prefMat), passScene = new THREE.Scene(); passScene.add(fsMesh);
    const pass = (mat, rt) => { fsMesh.material = mat; renderer.setRenderTarget(rt); renderer.render(passScene, fsCam); };
    const runBloom = (exp) => {
      prefMat.uniforms.uExp.value = exp; pass(prefMat, bloomRTs[0]);
      for (let i = 1; i < NB; i++) { const src = bloomRTs[i - 1]; downMat.uniforms.tSrc.value = src.texture; downMat.uniforms.uTexel.value.set(1 / src.width, 1 / src.height); pass(downMat, bloomRTs[i]); }
      let cur = bloomRTs[NB - 1];
      for (let i = NB - 2; i >= 0; i--) { upMat.uniforms.tSrc.value = cur.texture; upMat.uniforms.tAdd.value = bloomRTs[i].texture; upMat.uniforms.uTexel.value.set(1 / cur.width, 1 / cur.height); pass(upMat, upRTs[i]); cur = upRTs[i]; }
      return cur.texture;
    };
    const finalMat = new THREE.ShaderMaterial({ uniforms: { tHdr: { value: hdrRT.texture }, tMask: { value: maskRT.texture }, tBg: { value: bgTex }, tLut: { value: lutTex }, uExp: { value: 1 }, uPx: { value: new THREE.Vector2(1 / pxW(), 1 / pxH()) }, uEdge: { value: 0.24 }, uBlurR: { value: DPR }, tBloom: { value: null }, uBloom: { value: BLOOM.strength }, uGlow: { value: BLOOM.glow } },
      vertexShader: VS, depthTest: false, depthWrite: false,
      fragmentShader: `uniform sampler2D tHdr, tMask, tBg, tLut, tBloom; uniform float uExp, uBloom, uGlow; varying vec2 vUv;
      vec3 neutral(vec3 c){ const float sc = .76, d = .15; float x = min(c.r, min(c.g, c.b)); c -= x < .08 ? x - 6.25 * x * x : .04;
        float p = max(c.r, max(c.g, c.b)); if (p < sc) return c; float d2 = 1. - sc; float np = 1. - d2 * d2 / (p + d2 - sc); c *= np / p; return mix(c, vec3(np), 1. - 1. / (d * (p - np) + 1.)); }
      vec3 lut(vec3 c){ c = clamp(c, 0., 1.); float b = c.b * 31.; float b0 = floor(b), b1 = min(b0 + 1., 31.);
        float y = (c.g * 31. + .5) / 32.; vec2 u0 = vec2((b0 * 32. + c.r * 31. + .5) / 1024., y), u1 = vec2((b1 * 32. + c.r * 31. + .5) / 1024., y);
        return mix(texture2D(tLut, u0).rgb, texture2D(tLut, u1).rgb, b - b0); }
      vec3 enc(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)); }
      // flou de bord haut/bas intégré à la passe finale (remplace 6 calques CSS backdrop-filter) :
      // rayon nul au centre → aucun échantillon supplémentaire hors des bandes de bord
      uniform vec2 uPx; uniform float uEdge, uBlurR;
      void main(){
        // même profil que les 3 calques CSS (2px sur 24 %, 5px sur 16 %, 10px sur 9 %), combinés en quadrature
        float dE = min(vUv.y, 1. - vUv.y);
        float w1 = clamp(1. - dE / .24, 0., 1.), w2 = clamp(1. - dE / .16, 0., 1.), w3 = clamp(1. - dE / .09, 0., 1.);
        float sig = sqrt(pow(2. * w1, 2.) + pow(5. * w2, 2.) + pow(10. * w3, 2.));
        float rad = sig * 2. * uBlurR;                          // rayon du disque ≈ 2σ, en pixels canvas
        vec3 h; float m;
        if (rad < 0.5) { h = texture2D(tHdr, vUv).rgb; m = texture2D(tMask, vUv).r; }
        else {
          h = vec3(0.); m = 0.; float wsum = 0.;
          for (int i = 0; i < 24; i++) {
            float fi = float(i) + .5; float rr = sqrt(fi / 24.); float a = fi * 2.39996;
            vec2 o = vec2(cos(a), sin(a)) * rr * rad * uPx; float w = exp(-rr * rr * 2.);
            vec2 uv = clamp(vUv + o, vec2(0.), vec2(1.));
            h += texture2D(tHdr, uv).rgb * w; m += texture2D(tMask, uv).r * w; wsum += w;
          }
          h /= wsum; m /= wsum;
        }
        vec3 g = lut(neutral(h * uExp));
        gl_FragColor = vec4(enc(g) * m, m); }` });
    // NB : tBg (sRGB) est décodé par le GPU à l'échantillonnage → linéaire ; le fond hors bracelets n'est ni exposé ni étalonné → raccord exact avec la page.
    const finalScene = new THREE.Scene(); finalScene.add(new THREE.Mesh(fsGeo, finalMat));
    const meterBuf = new Uint8Array(MW * MH * 4);
    let exposure = 1, target = 1, metering = false, lastMeter = 0, metered = false;
    const readMeter = () => {
      let sw = 0, sl = 0;
      for (let i = 0; i < MW * MH; i++) { const o = i * 4, w = (meterBuf[o + 2] / 255) * (meterBuf[o + 3] / 255); if (w < 0.01) continue;
        sl += w * (((meterBuf[o] + meterBuf[o + 1] / 255) / 255) * 16 - 10); sw += w; }
      if (sw < 0.5) return;
      const avg = Math.pow(2, sl / sw); host.__lum = avg;
      target = Math.min(Math.pow(2, EV_MAX), Math.max(Math.pow(2, EV_MIN), KEY / avg));
      if (!metered) { exposure = target; metered = true; }
    };
    const meter = (now) => {
      if (metering || now - lastMeter < 220) return; lastMeter = now;
      renderer.setRenderTarget(meterRT); renderer.render(meterScene, fsCam);
      if (renderer.readRenderTargetPixelsAsync) { metering = true; renderer.readRenderTargetPixelsAsync(meterRT, 0, 0, MW, MH, meterBuf).then(readMeter).catch(() => {}).finally(() => { metering = false; }); }
      else { renderer.readRenderTargetPixels(meterRT, 0, 0, MW, MH, meterBuf); readMeter(); }
    };
    const renderFrame = (now, dt) => {
      if (!LOW) { inks.forEach((k) => { k.visible = false; }); renderer.setRenderTarget(preRT); renderer.render(scene, camera); bgMesh.material.map = preRT.texture; inks.forEach((k) => { k.visible = true; }); }
      renderer.setRenderTarget(hdrRT); renderer.render(scene, camera);
      bgMesh.material.map = bgTex;
      bgMesh.visible = false; scene.overrideMaterial = maskMat; const env = scene.environment; scene.environment = null;
      renderer.setClearColor(0x000000, 1); renderer.setRenderTarget(maskRT); renderer.render(scene, camera);
      scene.overrideMaterial = null; scene.environment = env; bgMesh.visible = true;
      if (!LOW && !REDUCED) meter(now);
      const k = target < exposure ? K_DARKEN : K_BRIGHTEN; exposure += (target - exposure) * (1 - Math.exp(-dt * k));
      finalMat.uniforms.uExp.value = exposure;
      renderer.setRenderTarget(null); renderer.render(finalScene, fsCam);
    };
    host.__dbg = { BLOOM, finalMat, get exposure() { return exposure; }, get target() { return target; }, get lum() { return host.__lum; } };

    // glisser : rotation libre avec inertie, puis retour doux à la composition
    canvas.style.pointerEvents = 'auto'; canvas.style.cursor = 'grab'; canvas.style.touchAction = 'pan-y';
    // chaque anneau se saisit seul : glisser = il tourne sur son axe (horizontal) et bascule autour de la chaîne (vertical) — les maillons restent accrochés
    const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
    const ringSt = BANDS.map(() => ({ spin: 0, vs: 0, sw: 0, vw: 0 }));
    let dragging = false, active = -1, lx = 0, ly = 0, lastDrag = 0;
    const pick = (e) => { const rc = canvas.getBoundingClientRect(); ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1); ray.setFromCamera(ndc, camera); const hit = ray.intersectObjects(pickables, false)[0]; return hit ? hit.object.userData.ring : -1; };
    const onDown = (e) => { const k = pick(e); if (k < 0) return; dragging = true; active = k; lx = e.clientX; ly = e.clientY; ringSt[k].vs = ringSt[k].vw = 0; canvas.style.cursor = 'grabbing'; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} };
    const onDrag = (e) => {
      if (!dragging) { canvas.style.cursor = pick(e) >= 0 ? 'grab' : 'default'; return; }
      const st = ringSt[active], mx = e.clientX - lx, my = e.pointerType === 'touch' ? 0 : e.clientY - ly; lx = e.clientX; ly = e.clientY;
      st.vs = mx * 0.012; st.vw = my * 0.006; st.spin += st.vs; st.sw += st.vw; lastDrag = performance.now();
    };
    const onUp = () => { dragging = false; active = -1; canvas.style.cursor = 'grab'; };
    canvas.addEventListener('pointerdown', onDown); canvas.addEventListener('pointermove', onDrag);
    canvas.addEventListener('pointerup', onUp); canvas.addEventListener('pointercancel', onUp);

    let px = 0, py = 0, cx = 0, cy = 0;
    const onMove = (e) => { px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2; };
    addEventListener('pointermove', onMove, { passive: true });
    let visible = true;
    const io = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '100px 0px' });
    io.observe(host);
    // apparition : les maillons s'assemblent un par un (rejoue quand la section revient)
    let appearT = REDUCED ? -1e9 : null;
    const io2 = new IntersectionObserver((e) => { const it = e[0]; if (it.intersectionRatio > 0.3) { if (appearT === null) appearT = performance.now(); } else if (it.intersectionRatio === 0 && !REDUCED) appearT = null; }, { threshold: [0, 0.3] });
    io2.observe(host);
    const easeOutBack = (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

    let raf, last = performance.now(), spin = 0, drawn = false;
    let scP = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const bw = host.clientWidth, bh = host.clientHeight;
      if (bw && bh && (bw !== W || bh !== H)) { W = bw; H = bh; renderer.setSize(W, H, false); fit(); hdrRT.setSize(pxW(), pxH()); finalMat.uniforms.uPx.value.set(1 / pxW(), 1 / pxH()); preRT.setSize(pxW(), pxH()); maskRT.setSize(pxW(), pxH()); resizeBloom(); drawn = false; }
      if (!visible && now - (host.__vchk || 0) > 250) { host.__vchk = now; visible = __inView(host); }
      if (!visible || document.hidden) { last = now; return; }
      if (REDUCED && drawn && !dragging && ringSt.every((st) => Math.abs(st.vs) + Math.abs(st.vw) < 1e-4)) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      cx += (px - cx) * 0.04; cy += (py - cy) * 0.04;
      if (!REDUCED) spin += dt * 0.35;
      // scroll : progression de la section (entrée → sortie), lissée ; la chaîne tourne sur son axe et chaque anneau roule
      { const sec = host.closest('section') || host, vh = innerHeight, top = __natTop(sec), span = __span(sec);
        // −1 : section qui arrive par le bas · 0 : épinglée en haut · +1 : fin du maintien
        const tgt = REDUCED ? 0 : Math.min(1, Math.max(-1, top > 0 ? -top / vh : -top / Math.max(1, span)));
        scP += (tgt - scP) * 0.08; }
      chain.rotation.x = Math.sin(spin * 0.5) * 0.12 + scP * 1.6;
      // apparition sans collision : uniquement des rotations autour de l'axe de la chaîne et de l'axe propre de chaque anneau
      // (mouvements qui gardent les maillons accrochés) + fondu d'opacité ; jamais d'échelle ni de translation par anneau
      holders.forEach((hd, i) => {
        const p = appearT === null ? 0 : Math.min(1, Math.max(0, (now - appearT) / 1000 / 0.9 - i * 0.22));
        const e = 1 - Math.pow(1 - p, 3);
        const mt = hd.userData.mat, on = p < 1;
        if (mt.transparent !== on) { mt.transparent = on; mt.needsUpdate = true; }
        mt.opacity = e; hd.visible = p > 0;
        hd.userData.appSw = (1 - e) * 1.3 * (i % 2 ? 1 : -1);
        hd.userData.appSp = (1 - e) * 2.4;
      });
      maps.forEach((m, i) => { if (!REDUCED) m.offset.x += dt * (i % 2 ? -0.012 : 0.012); });
      rig.rotation.y = cx * 0.12; rig.rotation.x = cy * 0.14;
      ringSt.forEach((st, k) => {
        if (k !== active) { st.spin += st.vs; st.sw += st.vw; st.vs *= 0.95; st.vw *= 0.92; if (now - lastDrag > 1400) st.sw *= 0.97; }
        st.sw = Math.max(-0.9, Math.min(0.9, st.sw));
        spinners[k].rotation.y = st.spin + (holders[k].userData.appSp || 0) + scP * (k % 2 ? -2.2 : 2.2);
        holders[k].rotation.x = holders[k].userData.rx0 + st.sw + (holders[k].userData.appSw || 0);
      });
      rig.position.y = Math.sin(now / 1600) * 0.06;
      tiltG.rotation.z = (tiltG.userData.z0 ?? (tiltG.userData.z0 = tiltG.rotation.z)) + scP * 0.18;
      renderFrame(now, dt); drawn = true;
    };
    raf = requestAnimationFrame(tick);

    host._stop = () => {
      cancelAnimationFrame(raf); io.disconnect(); io2.disconnect(); removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown); canvas.removeEventListener('pointermove', onDrag); canvas.removeEventListener('pointerup', onUp); canvas.removeEventListener('pointercancel', onUp);
      maps.forEach((m) => m.dispose()); geo.dispose(); decalGeo.dispose(); hdrRT.dispose(); preRT.dispose(); bloomRTs.concat(upRTs).forEach((t) => t.dispose()); prefMat.dispose(); downMat.dispose(); upMat.dispose(); maskRT.dispose(); meterRT.dispose(); lutTex.dispose(); maskMat.dispose(); meterMat.dispose(); finalMat.dispose(); fsGeo.dispose(); envRT.dispose(); envTex.dispose(); bgTex.dispose(); pmrem.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {} canvas.remove();
    };
  }

  if (!customElements.get('process-bands')) customElements.define('process-bands', ProcessBands);
})();
