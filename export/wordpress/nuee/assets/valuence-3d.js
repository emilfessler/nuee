// <valuence-3d> — « Valeur pour l'audience × Pertinence stratégique = Valuence »
// pastilles en verre dichroïque flottant dans un espace 3D (recette : skills/verre-dichroique-3d.md)
(function () {
  const __LOW = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  const __DPR = Math.min(window.devicePixelRatio || 1, (navigator.deviceMemory || 8) <= 4 ? 1.25 : 2);
  const __REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  class Valuence3D extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      this.style.display = 'block';
      this.style.position = 'relative';
      this.style.width = '100%';
      this.style.height = '100%';
      let started = false, io = null;
      const go = () => { if (started) return; started = true; if (io) io.disconnect(); init(this).catch((e) => console.warn('[valuence-3d]', e && e.message, e && e.stack && e.stack.slice(0, 300))); };
      if ('IntersectionObserver' in window) {
        io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) go(); }, { rootMargin: '400px 0px' });
        io.observe(this);
      }
      setTimeout(go, 2500);
    }
    disconnectedCallback() {
      // les re-rendus du DC re-parentent le nœud : on n'arrête que s'il est vraiment retiré
      setTimeout(() => { if (!this.isConnected && this._stop) { this._stop(); this._stopped = true; } }, 0);
    }
  }

  async function init(host) {
    const THREE = await import('https://esm.sh/three@0.169.0');
    console.log('[valuence-3d] init');
    try { await document.fonts.load('400 48px "Bricolage Grotesque"'); } catch (_) {}

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.appendChild(canvas);
    let W = host.clientWidth || 600, H = host.clientHeight || 600;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
    renderer.setPixelRatio(__DPR);
    renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    // environnement noir + éclats spectraux : seulement des reflets, jamais de voile blanc
    const envTex = (() => {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#050507'; ctx.fillRect(0, 0, 1024, 512);
      const flare = (y, h2, rot, stops, al) => {
        const lg = ctx.createLinearGradient(0, y - h2, 0, y + h2);
        stops.forEach(([p, c]) => lg.addColorStop(p, c));
        ctx.globalAlpha = al; ctx.save(); ctx.translate(512, y); ctx.rotate(rot);
        ctx.fillStyle = lg; ctx.fillRect(-760, -h2 / 2, 1520, h2); ctx.restore();
      };
      flare(90, 70, -0.32, [[0, '#ff3fd1'], [0.4, '#ffb347'], [0.7, '#fff6d8'], [1, '#ff8ac2']], 1);
      flare(330, 90, -0.3, [[0, '#38f0ff'], [0.45, '#ffffff'], [0.75, '#b06bff'], [1, '#ff5ecb']], 0.95);
      flare(430, 20, -0.34, [[0, '#ffd76a'], [0.5, '#fff'], [1, '#ff9de0']], 0.85);
      const sg = ctx.createLinearGradient(0, 0, 1024, 0);
      sg.addColorStop(0, '#ff4f9d'); sg.addColorStop(0.25, '#ffcf4f'); sg.addColorStop(0.5, '#4fffc4');
      sg.addColorStop(0.75, '#4f96ff'); sg.addColorStop(1, '#b84fff');
      ctx.globalAlpha = 0.9; ctx.save(); ctx.translate(512, 270); ctx.rotate(-0.3);
      ctx.fillStyle = sg; ctx.fillRect(-760, -14, 1520, 28); ctx.restore();
      const sun = (x, y, r) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.95)');
        g.addColorStop(0.6, 'rgba(255,240,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      sun(240, 96, 130); sun(790, 150, 110); sun(520, 356, 90); sun(60, 300, 80); sun(950, 400, 75);
      const t = new THREE.CanvasTexture(cv);
      t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    const envRT = pmrem.fromEquirectangular(envTex);
    scene.environment = envRT.texture;

    scene.add(new THREE.HemisphereLight(0xfff4fa, 0xbfcdf2, 0.18));
    const Lt = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); };
    Lt(0xfff2e0, 1.4, -420, 680, 260); Lt(0x9db8ff, 0.35, 460, -180, 340);
    Lt(0xffffff, 1.1, 140, 260, -520); Lt(0xff9ed8, 0.5, 620, 120, -180);

    const FOV = 26;
    const camZ = () => (H / 2) / Math.tan((FOV * Math.PI) / 360);
    const camera = new THREE.PerspectiveCamera(FOV, W / H, 1, 8000);
    camera.position.set(0, 0, camZ());

    const swirlTex = (() => {
      const s = 512, cv = document.createElement('canvas'); cv.width = cv.height = s;
      const ctx = cv.getContext('2d'); ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
      const blob = (x, y, r, v) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r), c = Math.round(v * 255);
        g.addColorStop(0, `rgba(${c},${c},${c},1)`); g.addColorStop(1, `rgba(${c},${c},${c},0)`);
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      blob(120, 140, 260, 0.15); blob(400, 100, 220, 0.95); blob(300, 330, 280, 0.35);
      blob(90, 420, 200, 0.8); blob(460, 400, 240, 0.1); blob(250, 200, 160, 0.6);
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
    })();
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.05,
      transmission: 1, thickness: 30, ior: 1.5, dispersion: 2.2,
      attenuationColor: new THREE.Color('#ffffff'), attenuationDistance: 1e5,
      iridescence: 1, iridescenceIOR: 1.65, iridescenceThicknessRange: [120, 1200],
      iridescenceThicknessMap: swirlTex, envMapIntensity: 1.9,
      clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1, side: THREE.FrontSide
    });

    // fond DANS la scène (sinon la réfraction n'a rien à lire) : le dégradé du panneau + halos colorés
    const bgCv = document.createElement('canvas'), bctx = bgCv.getContext('2d');
    const drawBg = (t) => {
      const cw = 512, ch = Math.max(64, Math.round(512 * H / W));
      if (bgCv.width !== cw || bgCv.height !== ch) { bgCv.width = cw; bgCv.height = ch; }
      // moitié droite du dégradé de la section (90deg, #e3ebfc → #edf0fb → #f8eef6) : raccord exact avec la colonne de gauche
      const g = bctx.createLinearGradient(0, 0, cw, 0);
      g.addColorStop(0, '#edf0fb'); g.addColorStop(1, '#f8eef6');
      bctx.fillStyle = g; bctx.fillRect(0, 0, cw, ch);
      const halo = (x, y, r, rgb, al) => { const h = bctx.createRadialGradient(x * cw, y * ch, 0, x * cw, y * ch, r * cw); h.addColorStop(0, `rgba(${rgb},${al})`); h.addColorStop(1, `rgba(${rgb},0)`); bctx.fillStyle = h; bctx.fillRect(0, 0, cw, ch); };
      halo(0.5 + Math.sin(t * 0.21) * 0.08, 0.3 + Math.cos(t * 0.17) * 0.06, 0.4, '178,205,252', 0.6);
      halo(0.72 - Math.sin(t * 0.19) * 0.08, 0.55 + Math.cos(t * 0.23) * 0.06, 0.5, '255,206,232', 0.7);
      halo(0.55, 0.86, 0.35, '214,232,255', 0.5);
      if (bgTex) bgTex.needsUpdate = true;
    };
    let bgTex = null; drawBg(0);
    bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace;
    const bgZ = -360;
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }));
    bgMesh.position.z = bgZ; scene.add(bgMesh);
    const fitBg = () => { const vh = 2 * Math.tan((FOV * Math.PI) / 360) * (camZ() - bgZ); bgMesh.scale.set(vh * (W / H), vh, 1); };
    fitBg();

    // ---------- pastilles
    const ITEMS = [
      { t: "Valeur pour l'audience", w: 0.76, pill: true },
      { t: '×', disc: true },
      { t: 'Pertinence stratégique', w: 0.79, pill: true },
      { t: '=', disc: true },
      { t: 'Valuence', pill: true, fit: true, hero: true },
    ];
    const capsule = (w, h) => {
      const r = h / 2, s = new THREE.Shape();
      s.moveTo(-w / 2 + r, -r); s.lineTo(w / 2 - r, -r); s.absarc(w / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
      s.lineTo(-w / 2 + r, r); s.absarc(-w / 2 + r, 0, r, Math.PI / 2, Math.PI * 1.5, false);
      return s;
    };
    const circle = (r) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; };
    const textTex = (txt, fs, wPx, hPx) => {
      const pr = Math.min(3, __DPR * 1.5), cv = document.createElement('canvas');
      cv.width = Math.ceil(wPx * pr); cv.height = Math.ceil(hPx * pr);
      const c = cv.getContext('2d'); c.scale(pr, pr);
      c.font = `400 ${fs}px "Bricolage Grotesque", Helvetica, Arial, sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      try { c.letterSpacing = (-0.015 * fs) + 'px'; } catch (_) {}
      c.fillStyle = '#4f5564'; c.fillText(txt, wPx / 2, hPx / 2 + fs * 0.04);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
    };
    const measure = (txt, fs) => { const c = document.createElement('canvas').getContext('2d'); c.font = `400 ${fs}px "Bricolage Grotesque", Helvetica, Arial, sans-serif`; return c.measureText(txt).width * (1 - 0.015); };

    // ---------- texte extrudé : contours lus dans la fonte Bricolage Grotesque (TTF/WOFF via opentype)
    let otFont = null;
    try {
      const ot = await import('https://esm.sh/three@0.169.0/examples/jsm/libs/opentype.module.js');
      const opentype = ot.default || ot;
      for (const u of ['https://cdn.jsdelivr.net/fontsource/fonts/bricolage-grotesque@latest/latin-400-normal.ttf', 'https://cdn.jsdelivr.net/fontsource/fonts/bricolage-grotesque@latest/latin-400-normal.woff']) {
        try { const r = await fetch(u); if (!r.ok) continue; otFont = opentype.parse(await r.arrayBuffer()); break; } catch (_) {}
      }
    } catch (e) { console.warn('[valuence-3d] opentype', e); }
    // texte et symboles en verre eux aussi : biseau plus marqué pour que les liserés irisés dessinent les lettres
    const inkMat = glassMat.clone();
    inkMat.thickness = 14; inkMat.attenuationColor = new THREE.Color('#7f88aa'); inkMat.attenuationDistance = 16; inkMat.ior = 1.6; inkMat.envMapIntensity = 2.8; inkMat.specularIntensity = 1.2; inkMat.dispersion = 3; inkMat.iridescenceThicknessMap = swirlTex;
    const polyArea = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i].x * q.y - q.x * p[i].y; } return a / 2; };
    const inPoly = (pt, poly) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a.y > pt.y) !== (b.y > pt.y) && pt.x < (b.x - a.x) * (pt.y - a.y) / (b.y - a.y) + a.x) ins = !ins; } return ins; };
    const textShapes = (txt, fs) => {
      const path = otFont.getPath(txt, 0, 0, fs, { kerning: true, letterSpacing: -0.015 });
      const contours = []; let cur = null, sx = 0, sy = 0;
      for (const c of path.commands) {
        if (c.type === 'M') { cur = new THREE.Path(); cur.moveTo(c.x, -c.y); contours.push(cur); sx = c.x; sy = c.y; }
        else if (c.type === 'L') cur.lineTo(c.x, -c.y);
        else if (c.type === 'Q') cur.quadraticCurveTo(c.x1, -c.y1, c.x, -c.y);
        else if (c.type === 'C') cur.bezierCurveTo(c.x1, -c.y1, c.x2, -c.y2, c.x, -c.y);
        else if (c.type === 'Z' && cur) cur.lineTo(sx, -sy);
      }
      const polys = contours.map((c) => c.getPoints(10));
      // classement plein / contre-forme par containment (fiable quel que soit le sens des contours)
      const depthOf = polys.map((p, i) => polys.reduce((d, q, j) => d + (j !== i && Math.abs(polyArea(q)) > Math.abs(polyArea(p)) && inPoly(p[0], q) ? 1 : 0), 0));
      const solids = [];
      polys.forEach((p, i) => { if (depthOf[i] % 2 === 0) solids.push({ s: new THREE.Shape(polyArea(p) < 0 ? p.slice().reverse() : p), i }); });
      polys.forEach((p, i) => {
        if (depthOf[i] % 2 !== 1) return;
        let best = null, bd = -1;
        solids.forEach((so) => { if (inPoly(p[0], polys[so.i]) && depthOf[so.i] > bd) { bd = depthOf[so.i]; best = so; } });
        if (best) best.s.holes.push(new THREE.Path(polyArea(p) > 0 ? p.slice().reverse() : p));
      });
      return solids.map((s) => s.s);
    };
    const textMesh = (txt, fs) => {
      const td = Math.max(4, fs * 0.26), tb = Math.max(0.9, fs * 0.05);
      const g = new THREE.ExtrudeGeometry(textShapes(txt, fs), { depth: td, curveSegments: 6, bevelEnabled: true, bevelThickness: tb, bevelSize: tb, bevelOffset: -tb, bevelSegments: __LOW ? 3 : 5 });
      g.computeBoundingBox(); const b = g.boundingBox;
      g.translate(-(b.min.x + b.max.x) / 2, -(b.min.y + b.max.y) / 2, -b.min.z);
      return new THREE.Mesh(g, inkMat);
    };

    const root = new THREE.Group(); scene.add(root);
    let nodes = [];
    const build = () => {
      nodes.forEach((n) => { root.remove(n.g); n.g.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material && o.material !== glassMat && o.material !== inkMat) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); });
      nodes = [];
      const fs = Math.max(22, Math.min(48, window.innerWidth * 0.032, W * 0.058));
      const pillH = fs * 1.15 + fs * 1.2, disc = Math.max(48, Math.min(84, fs * 1.75)), gap = 0;
      const depth = Math.max(14, fs * 0.62), bv = Math.max(4, fs * 0.2);
      const total = ITEMS.reduce((n, it) => n + (it.disc ? disc : pillH), 0) + gap * (ITEMS.length - 1);
      const k = Math.min(1, (H * 0.66) / total);
      let y = (total * k) / 2;
      ITEMS.forEach((it, i) => {
        const g = new THREE.Group();
        const h = (it.disc ? disc : pillH) * k;
        const w = it.disc ? h : it.fit ? measure(it.t, fs * k) + fs * k * 2.8 : Math.min(W * 0.94, Math.max(W * it.w, measure(it.t, fs * k) + fs * k * 2));
        const shp = it.disc ? circle(h / 2) : capsule(w, h);
        const geo = new THREE.ExtrudeGeometry(shp, { depth, curveSegments: 48, bevelEnabled: true, bevelThickness: bv, bevelSize: bv * 0.9, bevelOffset: -bv * 0.9, bevelSegments: __LOW ? 4 : 8 });
        geo.translate(0, 0, -depth / 2);
        g.add(new THREE.Mesh(geo, glassMat));
        const tf = it.disc ? fs * k * 1.25 : fs * k;
        if (otFont) {
          const tm = textMesh(it.t, tf);
          tm.position.z = depth / 2 + bv * 0.4;
          g.add(tm);
        } else {
          const pl = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textTex(it.t, tf, w, h), transparent: true, depthWrite: false, toneMapped: false }));
          pl.position.z = depth / 2 + bv + 0.6;
          g.add(pl);
        }
        const cy = y - h / 2;
        y -= h + gap * k;
        root.add(g);
        nodes.push({ g, h, w, y: cy, z: [-18, 26, -6, 34, 14][i] * k, amp: [5.4, 2.2, 4.2, 1.6, 6.2][i], ph: i * 1.3, tilt: [0.16, 0.34, 0.12, 0.38, 0.2][i] });
      });
      // ---- décor en verre : un dôme-socle en bas (la pile repose dessus), un anneau et une sphère qui pendent en haut
      deco.forEach((d) => { scene.remove(d.m); d.m.geometry.dispose(); }); deco = [];
      const S = Math.min(W, H);
      // cylindres en verre aux arêtes arrondies (profil tourné) : un socle en bas, un pendant en haut
      const cyl = (r, hh, rr) => {
        const pts = [new THREE.Vector2(0, -hh / 2)];
        for (let i = 0; i <= 10; i++) { const q = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(r - rr + Math.cos(q) * rr, -hh / 2 + rr + Math.sin(q) * rr)); }
        for (let i = 0; i <= 10; i++) { const q = (i / 10) * (Math.PI / 2); pts.push(new THREE.Vector2(r - rr + Math.cos(q) * rr, hh / 2 - rr + Math.sin(q) * rr)); }
        pts.push(new THREE.Vector2(0, hh / 2));
        return new THREE.LatheGeometry(pts, 96);
      };
      // colonne : un fût en bas sur lequel la pile repose, un fût en haut posé sur la dernière pastille
      const colR = Math.max(18, (nodes[nodes.length - 1].w || 200) * 0.22);
      const botH = H * 0.24, topH = H * 0.3;
      const base = new THREE.Mesh(cyl(colR, botH, Math.min(10, colR * 0.18)), glassMat);
      baseY = -(nodes.reduce((s3, n) => s3 + n.h, 0)) / 2;   // pile centrée verticalement
      base.position.set(0, baseY - botH / 2, 0);
      void base; // pas de fût : la pile tient seule
      const top = new THREE.Mesh(cyl(colR * 0.9, topH, Math.min(10, colR * 0.18)), glassMat);
      void top;
      stackBase = baseY;
    };
    let deco = [], baseY = 0, stackBase = 0;
    build();

    // ---------- interaction
    let px = 0, py = 0, cx = 0, cy = 0;
    const onMove = (e) => { const r = host.getBoundingClientRect(); px = Math.max(-1.5, Math.min(1.5, ((e.clientX - r.left) / r.width - 0.5) * 2)); py = Math.max(-1.5, Math.min(1.5, ((e.clientY - r.top) / r.height - 0.5) * 2)); };
    window.addEventListener('pointermove', onMove, { passive: true });
    // gravité « réelle » : inclinaison du téléphone (gyroscope) ; sur ordinateur, la souris et le défilement bousculent la pile
    let gTilt = 0, gTiltT = 0, pvx = 0, lastPX = null, lastSY = window.scrollY, kick = 0;
    const onOrient = (e) => { if (e.gamma == null) return; gTiltT = Math.max(-0.5, Math.min(0.5, (e.gamma * Math.PI) / 180 * 0.6)); };
    window.addEventListener('deviceorientation', onOrient);
    const askMotion = () => { const D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => {}); window.removeEventListener('touchend', askMotion); };
    window.addEventListener('touchend', askMotion, { passive: true });
    const onPtr = (e) => { const r = host.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left - 80 || e.clientX > r.right + 80) { lastPX = null; return; } if (lastPX !== null) pvx += (e.clientX - lastPX); lastPX = e.clientX; };
    window.addEventListener('pointermove', onPtr, { passive: true });
    const onScroll = () => { const sy = window.scrollY; kick += Math.max(-60, Math.min(60, sy - lastSY)); lastSY = sy; };
    window.addEventListener('scroll', onScroll, { passive: true });
    const ang = [0, 0, 0, 0, 0], vel = [0, 0, 0, 0, 0];
    let physT = null;
    let visible = true, revealAt = null;
    const vio = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (e[0].intersectionRatio > 0.35 && revealAt === null) revealAt = performance.now(); }, { threshold: [0, 0.35] });
    vio.observe(host);
    let lost = false;
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
    canvas.addEventListener('webglcontextrestored', () => { lost = false; });

    let raf, lastDraw = 0, lastBg = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      frame(now);
    };
    const frame = (now, force) => {
      if (!force && __LOW && now - lastDraw < 31) return;
      const bw = host.clientWidth, bh = host.clientHeight;
      if (bw && bh && (bw !== W || bh !== H)) {
        W = bw; H = bh; renderer.setSize(W, H, false);
        camera.aspect = W / H; camera.position.z = camZ(); camera.updateProjectionMatrix(); fitBg(); build();
      }
      if (!force && (!visible || document.hidden || lost)) return;
      lastDraw = now;
      const t = __REDUCED ? 0 : now / 1000;
      if (!__REDUCED && now - lastBg > 120) { drawBg(t); lastBg = now; }
      cx += (px - cx) * 0.05; cy += (py - cy) * 0.05;
      root.rotation.y = -0.18 + cx * 0.12; root.rotation.x = 0.1 + cy * 0.06;
      // ---- pile en équilibre : chaque pastille repose sur celle du dessous et pivote sur son point d'appui
      const N = nodes.length;
      if (physT === null) physT = now;
      let acc = Math.min(0.05, (now - physT) / 1000); physT = now;
      gTilt += (gTiltT - gTilt) * 0.08;
      const push = pvx * 0.00035; pvx *= 0.0; const jolt = kick * 0.00012; kick = 0;
      if (!__REDUCED) {
        const steps = Math.max(1, Math.ceil(acc / 0.008)), dt = acc / steps;
        for (let s = 0; s < steps; s++) {
          let abs = 0;
          for (let j = 0; j < N; j++) {
            const i = N - 1 - j; // du bas vers le haut
            abs += ang[i];
            let above = 0; for (let q = 0; q <= i; q++) above += nodes[q].w * nodes[q].h;
            const m = above / (nodes[0].w * nodes[0].h * 2.4);
            const G = 20 * m;                   // gravité : fait basculer
            const K = 26 + 30 * m;              // appui : redresse (un peu plus fort que la gravité → équilibre instable mais tenu)
            const C = 3.2;
            const wind = Math.sin(t * 0.42 + i * 1.7) * 0.12 + Math.sin(t * 0.17 + i * 0.6) * 0.09;
            const a2 = G * Math.sin(abs + gTilt) - K * ang[i] - C * vel[i] + wind;
            vel[i] += a2 * dt;
          }
          for (let i = 0; i < N; i++) ang[i] += vel[i] * dt;
        }
        for (let i = 0; i < N; i++) { const lv = (N - i) / N; vel[i] += (push * (1.2 - lv) + jolt * (i % 2 ? -1 : 1) * 0.6) ; ang[i] = Math.max(-0.05, Math.min(0.05, ang[i])); }
      }
      // positions : on empile depuis le bas
      const totalH = nodes.reduce((s2, n) => s2 + n.h, 0);
      let pxW = 0, pyW = stackBase, absA = 0;
      void totalH;
      deco.forEach((d, i) => {
        if (d.kind === 'none') { d.m.position.x = d.x + Math.sin(t * 0.21) * 4 + gTilt * 14 + cx * 5; d.m.position.y = d.y + Math.sin(t * 0.27) * 3; d.m.rotation.x = t * 0.08; d.m.rotation.z = Math.PI / 4 + Math.sin(t * 0.2) * 0.015; }
        if (d.kind === 'dome') { d.m.rotation.y = t * 0.04; }
      });
      for (let j = 0; j < N; j++) {
        const i = N - 1 - j, n = nodes[i];
        absA += ang[i];
        const sa = Math.sin(absA), ca = Math.cos(absA);
        const cxW = pxW - sa * n.h / 2, cyW = pyW + ca * n.h / 2;
        // apparition : les pastilles tombent l'une après l'autre sur la pile (rebond amorti)
        const p = revealAt === null ? 0 : Math.min(1, Math.max(0, (now - revealAt - j * 120) / 1400));
        const bounce = (x) => { const n1 = 7.5625, d1 = 2.75; if (x < 1 / d1) return n1 * x * x; if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75; if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375; return n1 * (x -= 2.625 / d1) * x + 0.984375; };
        const e = __REDUCED ? 1 : 1 - Math.pow(1 - p, 4); void bounce;
        n.g.position.set(cxW, cyW + (1 - e) * H * 0.06, n.z * 0.35);
        n.g.rotation.z = absA;
        n.g.rotation.y = cx * n.tilt * 0.35;
        n.g.rotation.x = -cy * n.tilt * 0.18;
        n.g.scale.setScalar(1);
        n.g.visible = p > 0 || __REDUCED; n.g.scale.setScalar(0.96 + 0.04 * e);
        pxW -= sa * n.h; pyW += ca * n.h;
      }
      deco.forEach((d) => { if (d.kind !== 'cap') return; const sa2 = Math.sin(absA), ca2 = Math.cos(absA); d.m.position.set(pxW - sa2 * d.h / 2, pyW + ca2 * d.h / 2, 0); d.m.rotation.set(0, t * 0.04, absA); d.m.visible = revealAt !== null || __REDUCED; });
      swirlTex.offset.x = t * 0.006;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    host._stop = () => {
      cancelAnimationFrame(raf); vio.disconnect();
      window.removeEventListener('pointermove', onMove); window.removeEventListener('pointermove', onPtr); window.removeEventListener('scroll', onScroll); window.removeEventListener('deviceorientation', onOrient); window.removeEventListener('touchend', askMotion);
      envRT.dispose(); pmrem.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {}
      canvas.remove();
    };
    host.__dbg = { font: !!otFont, THREE, scene, renderer, glassMat, camera, frame: (now) => { if (revealAt === null) revealAt = -1e6; frame(now || performance.now(), true); } };
  }

  if (!customElements.get('valuence-3d')) customElements.define('valuence-3d', Valuence3D);
})();
