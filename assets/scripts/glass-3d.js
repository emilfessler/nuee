// <glass-3d> — full-section canvas rendering one dichroic glass slab per card
// (recipe from nuee-3d.js: NoToneMapping, black spectral env, in-scene bg, bevel liseré).
// Place absolute inset:0 in a position:relative section; cards marked [data-glass-card].
(function () {
  class Glass3D extends HTMLElement {
    connectedCallback() {
      // remonté dans le DOM après un re-render : la boucle avait été arrêtée,
      // on repart d'une initialisation propre plutôt que de rester figé
      if (this._init && this._stopped) {
        this._init = false;
        this._stopped = false;
        this.innerHTML = '';
      }
      if (this._init) return;
      this._init = true;
      this.style.display = 'block';
      this.style.position = 'absolute';
      if (this.hasAttribute('solo')) {
        this.style.inset = '0';
      } else {
        // extend below the section so rotating/rising slabs are never clipped at the bottom
        this.style.inset = '0 0 -140px 0';
        // soft fade at the canvas bottom so anything reaching the edge dissolves instead of cutting
        this.style.webkitMaskImage = this.style.maskImage = 'linear-gradient(180deg, #000 0%, #000 calc(100% - 130px), transparent 100%)';
      }
      this.style.pointerEvents = 'none';
      init(this).catch((e) => console.warn('[glass-3d]', e));
    }
    disconnectedCallback() {
      setTimeout(() => { if (!this.isConnected && this._stop) this._stop(); }, 0);
    }
  }

  async function init(host) {
    const solo = host.hasAttribute('solo');
    const THREE = await import('https://esm.sh/three@0.169.0');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.appendChild(canvas);
    // measure against the CANVAS, not the host: if the host's imperative styles get
    // wiped by a re-render it collapses to a 0×0 inline box and every panel drifts
    const cbox = () => { const r = canvas.getBoundingClientRect(); return r.width && r.height ? r : host.getBoundingClientRect(); };
    let W = Math.round(cbox().width) || host.clientWidth || 1200, H = Math.round(cbox().height) || host.clientHeight || 700;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? ((navigator.deviceMemory || 8) <= 4 ? 1.25 : 2) : 1.5));
    renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.NoToneMapping;
    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = (() => {
      const cv = document.createElement('canvas');
      cv.width = 1024; cv.height = 512;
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
      sg.addColorStop(0, '#ff4f9d'); sg.addColorStop(0.25, '#ffcf4f');
      sg.addColorStop(0.5, '#4fffc4'); sg.addColorStop(0.75, '#4f96ff'); sg.addColorStop(1, '#b84fff');
      ctx.globalAlpha = 0.9; ctx.save(); ctx.translate(512, 270); ctx.rotate(-0.3);
      ctx.fillStyle = sg; ctx.fillRect(-760, -14, 1520, 28); ctx.restore();
      const sun = (x, y, r) => {
        const g2 = ctx.createRadialGradient(x, y, 0, x, y, r);
        g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.25, 'rgba(255,255,255,0.95)');
        g2.addColorStop(0.6, 'rgba(255,240,255,0.35)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g2; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      sun(240, 96, 130); sun(790, 150, 110); sun(520, 356, 90); sun(60, 300, 80); sun(950, 400, 75);
      ctx.globalAlpha = 1;
      const t = new THREE.CanvasTexture(cv);
      t.mapping = THREE.EquirectangularReflectionMapping;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    pmrem.dispose();

    scene.add(new THREE.HemisphereLight(0xfff4fa, 0xbfcdf2, 0.18));
    const key = new THREE.DirectionalLight(0xfff2e0, 1.4); key.position.set(-420, 680, 260); scene.add(key);
    const fill = new THREE.DirectionalLight(0x9db8ff, 0.35); fill.position.set(460, -180, 340); scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(140, 260, -520); scene.add(rim);
    const kicker = new THREE.DirectionalLight(0xff9ed8, 0.5); kicker.position.set(620, 120, -180); scene.add(kicker);

    const FOV = 26;
    const camera = new THREE.PerspectiveCamera(FOV, W / H, 1, 12000);
    const camZ = () => (H / 2) / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(0, 0, camZ());

    const swirlTex = (() => {
      const s = 512, cv = document.createElement('canvas');
      cv.width = cv.height = s;
      const ctx = cv.getContext('2d');
      ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, s, s);
      const blob = (x, y, r, v) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const c = Math.round(v * 255);
        g.addColorStop(0, 'rgba(' + c + ',' + c + ',' + c + ',1)');
        g.addColorStop(1, 'rgba(' + c + ',' + c + ',' + c + ',0)');
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      blob(120, 140, 260, 0.15); blob(400, 100, 220, 0.95); blob(300, 330, 280, 0.35);
      blob(90, 420, 200, 0.8); blob(460, 400, 240, 0.1); blob(250, 200, 160, 0.6);
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      return t;
    })();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.04,
      transmission: 1, thickness: 44, ior: 1.6, dispersion: 3.0,
      attenuationColor: new THREE.Color('#ffffff'), attenuationDistance: 1e5,
      iridescence: 1, iridescenceIOR: 1.65, iridescenceThicknessRange: [120, 1200],
      envMapIntensity: 2.4, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1.1,
      iridescenceThicknessMap: swirlTex, side: THREE.FrontSide
    });

    // section background painted in-scene (the glass refracts it; canvas owns the whole bg)
    const bgCv = document.createElement('canvas');
    bgCv.width = 1024; bgCv.height = 512;
    const bgCtx = bgCv.getContext('2d');
    if (solo) {
      bgCtx.fillStyle = '#f5f7fc'; bgCtx.fillRect(0, 0, 1024, 512);
    } else {
      const g = bgCtx.createLinearGradient(0, 512, 1024, 0);
      g.addColorStop(0, '#e9effc'); g.addColorStop(0.52, '#f6f2fb'); g.addColorStop(1, '#fbeaf4');
      bgCtx.fillStyle = g; bgCtx.fillRect(0, 0, 1024, 512);
      // fade the top edge into the page background so the section has no hard seam
      const fadeTop = bgCtx.createLinearGradient(0, 0, 0, 512 * 0.22);
      fadeTop.addColorStop(0, 'rgba(245,247,252,1)');
      fadeTop.addColorStop(1, 'rgba(245,247,252,0)');
      bgCtx.fillStyle = fadeTop; bgCtx.fillRect(0, 0, 1024, 512 * 0.22);
      // same progressive fade at the bottom edge
      const fadeBot = bgCtx.createLinearGradient(0, 512, 0, 512 * 0.78);
      fadeBot.addColorStop(0, 'rgba(245,247,252,1)');
      fadeBot.addColorStop(1, 'rgba(245,247,252,0)');
      bgCtx.fillStyle = fadeBot; bgCtx.fillRect(0, 512 * 0.78, 1024, 512 * 0.22);
    }
    const bgTex = new THREE.CanvasTexture(bgCv);
    bgTex.colorSpace = THREE.SRGBColorSpace;
    const bgZ = -320;
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }));
    bgMesh.position.z = bgZ;
    scene.add(bgMesh);
    const fitBg = () => {
      const dist = camZ() - bgZ;
      const vh = 2 * Math.tan((FOV * Math.PI) / 360) * dist;
      bgMesh.scale.set(vh * (W / H) * 1.02, vh * 1.02, 1);
    };
    fitBg();

    const roundedPanel = (w, h, rr, depth, bevel, holes) => {
      const s = new THREE.Shape();
      s.moveTo(-w / 2 + rr, -h / 2);
      s.lineTo(w / 2 - rr, -h / 2);
      s.absarc(w / 2 - rr, -h / 2 + rr, rr, -Math.PI / 2, 0, false);
      s.lineTo(w / 2, h / 2 - rr);
      s.absarc(w / 2 - rr, h / 2 - rr, rr, 0, Math.PI / 2, false);
      s.lineTo(-w / 2 + rr, h / 2);
      s.absarc(-w / 2 + rr, h / 2 - rr, rr, Math.PI / 2, Math.PI, false);
      s.lineTo(-w / 2, -h / 2 + rr);
      s.absarc(-w / 2 + rr, -h / 2 + rr, rr, Math.PI, Math.PI * 1.5, false);
      if (holes) holes.forEach((hp) => s.holes.push(hp));
      const geo = new THREE.ExtrudeGeometry([s], {
        curveSegments: 48, depth,
        bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.85, bevelOffset: 0, bevelSegments: 10
      });
      geo.computeBoundingBox();
      const b = geo.boundingBox;
      geo.translate(0, 0, -(b.min.z + (b.max.z - b.min.z) / 2));
      return geo;
    };

    // hover shine: same additive diagonal band as the hero "nuée", played once per hover
    const sweepMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: { uX: { value: -1e4 }, uW: { value: 60 }, uI: { value: 0 } },
      vertexShader: 'varying vec3 vPos; varying vec3 vNorm; void main(){ vPos = position; vNorm = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float uX; uniform float uW; uniform float uI; varying vec3 vPos; varying vec3 vNorm;\nvoid main(){ float d = abs((vPos.x + vPos.y * 0.55) - uX); float band = smoothstep(uW, 0.0, d); float core = smoothstep(uW*0.35, 0.0, d); float fresnel = 0.55 + 0.45 * pow(1.0 - abs(vNorm.z), 1.5); vec3 col = mix(vec3(1.0,0.92,0.97), vec3(1.0), core); gl_FragColor = vec4(col, (band*0.55 + core*0.45) * uI * fresnel); }'
    });

    let panels = [];
    let needsRebuild = false;
    const docPos = (el) => {
      let x = 0, y = 0, n = el;
      while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
      return { left: x, top: y };
    };
    let soloGroup = null;
    // window-level drag tracking: release ANYWHERE always ends the drag,
    // so a card can never stay stuck mid-rotation
    let activeDrag = null;
    const dragMove = (e) => {
      if (!activeDrag) return;
      const dx = e.clientX - activeDrag.lastX;
      activeDrag.lastX = e.clientX;
      activeDrag.dragRot += dx * 0.012;
      activeDrag.dragVel = dx * 0.006; // release momentum feeds the spring
    };
    const dragEnd = () => {
      if (!activeDrag) return;
      activeDrag.dragging = false;
      activeDrag.el.style.cursor = 'grab';
      activeDrag = null;
    };
    window.addEventListener('pointermove', dragMove, { passive: true });
    window.addEventListener('pointerup', dragEnd, { passive: true });
    window.addEventListener('pointercancel', dragEnd, { passive: true });
    window.addEventListener('blur', dragEnd);
    const pictoShapes = (kind, s) => {
      if (kind === 1) { // diamond
        const sh = new THREE.Shape();
        sh.moveTo(0, s / 2); sh.lineTo(s / 2, 0); sh.lineTo(0, -s / 2); sh.lineTo(-s / 2, 0); sh.closePath();
        return [sh];
      }
      if (kind === 2) { // bars
        const bar = (y, w2) => {
          const h2 = s * 0.3, rr = h2 / 2, sh = new THREE.Shape();
          sh.moveTo(-w2 / 2 + rr, y - h2 / 2);
          sh.lineTo(w2 / 2 - rr, y - h2 / 2);
          sh.absarc(w2 / 2 - rr, y, rr, -Math.PI / 2, Math.PI / 2, false);
          sh.lineTo(-w2 / 2 + rr, y + h2 / 2);
          sh.absarc(-w2 / 2 + rr, y, rr, Math.PI / 2, Math.PI * 1.5, false);
          return sh;
        };
        return [bar(s * 0.36, s), bar(0, s * 0.7), bar(-s * 0.36, s * 0.42)];
      }
      const ring = new THREE.Shape(); // ring
      ring.absarc(0, 0, s / 2, 0, Math.PI * 2, false);
      const hole = new THREE.Path();
      hole.absarc(0, 0, s * 0.22, 0, Math.PI * 2, true);
      ring.holes.push(hole);
      return [ring];
    };
    const build = () => {
      if (solo) {
        if (soloGroup) { scene.remove(soloGroup); soloGroup.traverse((o) => o.geometry && o.geometry.dispose()); }
        const S = 100;
        const ring = new THREE.Shape();
        ring.absarc(0, 0, S * 0.6, 0, Math.PI * 2, false);
        const hole = new THREE.Path();
        hole.absarc(0, 0, S * 0.31, 0, Math.PI * 2, true);
        ring.holes.push(hole);
        const geo = new THREE.ExtrudeGeometry([ring], { curveSegments: 48, depth: S * 0.2, bevelEnabled: true, bevelThickness: S * 0.045, bevelSize: S * 0.038, bevelOffset: 0, bevelSegments: 10 });
        geo.computeBoundingBox();
        const b = geo.boundingBox;
        geo.translate(0, 0, -(b.min.z + (b.max.z - b.min.z) / 2));
        soloGroup = new THREE.Group();
        soloGroup.add(new THREE.Mesh(geo, glassMat));
        soloGroup.scale.setScalar(Math.min(W, H) * 0.55 / (S * 1.2));
        scene.add(soloGroup);
        return;
      }
      panels.forEach((p) => { scene.remove(p.group); p.group.traverse((o) => o.geometry && o.geometry.dispose()); });
      panels = [];
      // self-heal (une seule fois) : un re-render peut effacer les styles impératifs de l'hôte
      if (getComputedStyle(host).position === 'static') {
        host.style.display = 'block';
        host.style.position = 'absolute';
        host.style.inset = solo ? '0' : '0 0 -140px 0';
        host.style.pointerEvents = 'none';
      }
      // toujours resynchroniser la taille du rendu sur le canvas réel : 1 unité monde = 1 px CSS
      const cr = cbox();
      const cw = Math.round(cr.width), ch = Math.round(cr.height);
      if (cw && ch && (cw !== W || ch !== H)) {
        W = cw; H = ch;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.position.z = camZ();
        camera.updateProjectionMatrix();
        fitBg();
      }
      const hostRect = cbox();
      const cards = document.querySelectorAll('[data-glass-card]');
      // les cartes portent encore la transform (perspective/rotation) de la frame précédente :
      // la mesurer ainsi gonfle et décale les dalles à chaque reconstruction
      cards.forEach((el) => { el.style.transform = 'none'; });
      void document.body.offsetHeight;
      cards.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const w = r.width, h = r.height;
        if (!w || !h) return;
        // picto carved through the glass: its outline becomes holes in the slab shape,
        // so the cut edges get the same beveled rainbow liseré
        const ps = 60;
        const pcx = -w * 0.48 + 32 + ps / 2, pcy = h * 0.48 - 32 - ps / 2;
        const holes = pictoShapes(i % 3, ps).map((sh) => {
          const pts = sh.getPoints(48).map((p) => new THREE.Vector2(p.x + pcx, p.y + pcy));
          const path = new THREE.Path(pts);
          // inner contours of a shape (e.g. ring hole) must stay separate holes
          return { path, inner: (sh.holes || []).map((ih) => new THREE.Path(ih.getPoints(48).map((p) => new THREE.Vector2(p.x + pcx, p.y + pcy)))) };
        });
        const holePaths = [];
        holes.forEach((o) => { holePaths.push(o.path); });
        const geo = roundedPanel(w, h, Math.min(w, h) * 0.09, 8, Math.min(w, h) * 0.014, holePaths);
        const group = new THREE.Group();
        group.rotation.order = 'YXZ'; // match the CSS rotateY·rotateX·rotate composition exactly
        const slab = new THREE.Mesh(geo, glassMat);
        group.add(slab);
        const sweep = new THREE.Mesh(geo, sweepMat.clone());
        sweep.renderOrder = 2;
        group.add(sweep);
        // ring center: re-add the island (a hole inside a hole) as its own small slab
        holes.forEach((o) => {
          o.inner.forEach((innerPath) => {
            const isl = new THREE.Shape(innerPath.getPoints(48));
            const ig = new THREE.ExtrudeGeometry([isl], { curveSegments: 32, depth: 8, bevelEnabled: true, bevelThickness: Math.min(w, h) * 0.014, bevelSize: Math.min(w, h) * 0.014 * 0.85, bevelOffset: 0, bevelSegments: 10 });
            ig.computeBoundingBox();
            const bz = ig.boundingBox;
            ig.translate(0, 0, -(bz.min.z + (bz.max.z - bz.min.z) / 2));
            group.add(new THREE.Mesh(ig, glassMat));
          });
        });
        // canvas coords -> world: origin at canvas center, y up
        const cx = (r.left - hostRect.left) + w / 2 - W / 2;
        const cy = H / 2 - ((r.top - hostRect.top) + h / 2);
        group.position.set(cx, cy, 0);
        group.userData.phase = i * 2.1;
        scene.add(group);
        geo.computeBoundingBox();
        const pan = { group, cx, cy, w: el.offsetWidth, h: el.offsetHeight, el, sweep, sweepStart: -1, hovered: false, bb: geo.boundingBox, dragRot: 0, dragVel: 0, dragging: false, lastX: 0, ox: cx, oy: -cy };
        // put the CSS vanishing point at the canvas center so the text projection
        // matches the WebGL camera exactly
        el.style.transformOrigin = (w / 2 - cx) + 'px ' + (h / 2 - (-cy)) + 'px';
        el.addEventListener('pointerenter', () => { if (!pan.hovered) { pan.hovered = true; pan.sweepStart = performance.now(); } });
        el.addEventListener('pointerleave', () => { pan.hovered = false; });
        el.style.cursor = 'grab';
        el.style.touchAction = 'pan-y';
        el.style.userSelect = 'none';
        el.addEventListener('pointerdown', (e) => {
          activeDrag = pan;
          pan.dragging = true; pan.lastX = e.clientX; pan.dragVel = 0;
          el.style.cursor = 'grabbing';
        });
        panels.push(pan);
      });
    };
    // cards may lay out after us
    requestAnimationFrame(() => requestAnimationFrame(build));
    // …and again once webfonts land / the text reflows, otherwise the slabs keep
    // the stale geometry and drift away from the copy they're supposed to hold
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => build());
    const firstCard = document.querySelector('[data-glass-card]');
    if (firstCard && firstCard.parentElement) {
      const grid = firstCard.parentElement;
      let lastCardsKey = '';
      host._cardsWatch = setInterval(() => {
        const r = grid.getBoundingClientRect();
        const key = Math.round(r.width) + 'x' + Math.round(r.height);
        if (key === lastCardsKey) return;
        if (lastCardsKey) build();
        lastCardsKey = key;
      }, 400);
    }

    let px = 0, py = 0, sx = 0, sy = 0;
    const onMove = (e) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let roT = 0;
    const resize = () => {
      const r = cbox();
      const w = Math.round(r.width), h = Math.round(r.height);
      if (!w || !h) return;
      if (w === W && h === H) { clearTimeout(roT); roT = setTimeout(build, 60); return; }
      W = w; H = h;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.position.z = camZ();
      camera.updateProjectionMatrix();
      fitBg();
      build();
    };
    window.addEventListener('resize', resize, { passive: true });
    const ro = { disconnect() { window.removeEventListener('resize', resize); clearInterval(host._cardsWatch); } };

    let raf, t0 = performance.now(), visible = false, introT0 = null;
    const vio = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '120px 0px' });
    vio.observe(host);
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (!visible || document.hidden) return;
      const sr = cbox();
      const sw = Math.round(sr.width), sh = Math.round(sr.height);
      if (sw && sh && (sw !== W || sh !== H)) {
        W = sw; H = sh;
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.position.z = camZ();
        camera.updateProjectionMatrix();
        fitBg();
        build();
      }
      const t = (now - t0) / 1000;
      if (solo) {
        sx += (px - sx) * 0.04;
        sy += (py - sy) * 0.04;
        if (soloGroup) {
          soloGroup.rotation.y = Math.sin(t * 0.4) * 0.55 + sx * 0.14;
          soloGroup.rotation.x = Math.cos(t * 0.31) * 0.2 - sy * 0.09;
          soloGroup.rotation.z = Math.sin(t * 0.22) * 0.08;
          soloGroup.position.y = Math.sin(t * 0.6) * H * 0.02;
        }
        swirlTex.offset.x = t * 0.004;
        renderer.render(scene, camera);
        return;
      }
      if (introT0 === null) introT0 = t; // first visible frame starts the entrance
      sx += (px - sx) * 0.04;
      sy += (py - sy) * 0.04;
      // resynchronisation permanente dalle ↔ carte DOM : la carte peut bouger après le build
      // (révélations au scroll, images chargées, reflow) et la dalle restait figée
      // mesure en coordonnées de mise en page (offset*) : insensible aux transformations
      // CSS que l'on applique nous-mêmes au texte, donc pas de boucle de gonflement
      const hp = docPos(host);
      panels.forEach((p) => {
        const w2 = p.el.offsetWidth, h2 = p.el.offsetHeight;
        if (!w2 || !h2) return;
        if (Math.abs(w2 - p.w) > 1 || Math.abs(h2 - p.h) > 1) { needsRebuild = true; return; }
        const ep = docPos(p.el);
        const ncx = (ep.left - hp.left) + w2 / 2 - W / 2;
        const ncy = H / 2 - ((ep.top - hp.top) + h2 / 2);
        if (Math.abs(ncx - p.cx) > 0.25 || Math.abs(ncy - p.cy) > 0.25) {
          p.cx = ncx; p.cy = ncy;
          p.el.style.transformOrigin = (w2 / 2 - ncx) + 'px ' + (h2 / 2 + ncy) + 'px';
        }
      });
      if (needsRebuild) { needsRebuild = false; build(); return; }
      panels.forEach((p, i) => {
        const ph = p.group.userData.phase;
        // entrance: rise from below + full 360° spin, staggered
        const k = Math.max(0, Math.min(1, (t - introT0 - i * 0.16) / 1.25));
        const e = 1 - Math.pow(1 - k, 3);
        const introRy = (1 - e) * Math.PI * 2;
        const introDy = (1 - e) * H * 0.45;
        // released: soft damped spring back home — slower, with a slight elastic settle
        if (!p.dragging) {
          p.dragVel += (-0.006 * p.dragRot - 0.10 * p.dragVel);
          p.dragRot += p.dragVel;
          if (Math.abs(p.dragRot) < 0.0015 && Math.abs(p.dragVel) < 0.0015) { p.dragRot = 0; p.dragVel = 0; }
        }
        // compensate the off-axis camera: rotate each slab to face its own view ray,
        // so side cards don't get skewed perspective (matches the CSS per-element perspective)
        const yawComp = Math.atan2(-p.cx, camZ());
        const pitchComp = Math.atan2(p.cy, camZ());
        const ry = Math.sin(t * 0.3 + ph) * 0.08 + sx * 0.14 + introRy + p.dragRot;
        const rx = Math.cos(t * 0.24 + ph) * 0.04 - sy * 0.08;
        const rz = Math.sin(t * 0.18 + ph) * 0.012;
        // plus de flottement vertical propre à chaque dalle : c'est lui qui désolidarisait
        // la dalle de son texte (le DOM ne peut pas suivre exactement la projection 3D)
        const bob = 0;
        p.group.rotation.y = ry + yawComp;
        p.group.rotation.x = rx + pitchComp;
        p.group.rotation.z = rz;
        p.group.position.x = p.cx;
        p.group.position.y = p.cy + bob - introDy;
        // le texte partage exactement la transformation de la dalle : même origine
        // (centre du canvas), même perspective que la caméra, signes CSS inversés sur X/Z
        const d = camZ().toFixed(0);
        // point de fuite au centre du canvas (transform-origin), MAIS rotation autour du
        // centre de la dalle comme en 3D : on y va et on en revient par translation
        const tx = p.cx.toFixed(1), ty = (-p.cy).toFixed(1);
        p.el.style.transform = 'translate3d(0,' + introDy.toFixed(1) + 'px,0) perspective(' + d + 'px)'
          + ' translate3d(' + tx + 'px,' + ty + 'px,0)'
          + ' rotateY(' + (ry + yawComp).toFixed(4) + 'rad)'
          + ' rotateX(' + (-(rx + pitchComp)).toFixed(4) + 'rad)'
          + ' rotate(' + (-rz).toFixed(4) + 'rad)'
          + ' translate3d(' + (-p.cx).toFixed(1) + 'px,' + p.cy.toFixed(1) + 'px,0)';
        p.el.style.transformStyle = 'preserve-3d';
        p.el.style.opacity = e < 0.04 ? '0' : '1';
        // one-shot hover sweep (0.7s)
        if (p.sweepStart > 0 && now >= p.sweepStart) {
          const st = (now - p.sweepStart) / 700;
          const u = p.sweep.material.uniforms;
          if (st <= 1) {
            const es = st * st * (3 - 2 * st);
            const span = (p.bb.max.x - p.bb.min.x) * 0.75 + (p.bb.max.y - p.bb.min.y);
            u.uX.value = -span / 2 + es * span;
            u.uW.value = (p.bb.max.y - p.bb.min.y) * 0.5;
            u.uI.value = Math.sin(Math.PI * st) * 0.9;
          } else { u.uI.value = 0; p.sweepStart = -1; }
        }
      });
      swirlTex.offset.x = t * 0.004;
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    host._stop = () => {
      host._stopped = true;
      cancelAnimationFrame(raf);
      vio.disconnect(); ro.disconnect();
      if (host._cardsWatch) { clearInterval(host._cardsWatch); host._cardsWatch = null; }
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointermove', dragMove);
      window.removeEventListener('pointerup', dragEnd);
      window.removeEventListener('pointercancel', dragEnd);
      window.removeEventListener('blur', dragEnd);
      renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {}
    };
  }

  if (!customElements.get('glass-3d')) customElements.define('glass-3d', Glass3D);
})();
