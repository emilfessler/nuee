// <glass-obj shape="torus|stack|cluster" bg="#hex"> — un objet abstrait en verre dichroïque
// (recette skills/verre-dichroique-3d.md : NoToneMapping, env noir à flares, fond DANS la scène)
(function () {
  const __inView = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > -100 && r.top < innerHeight + 100; };
  const __LOW = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  // téléphones : l'écran est en 3×, rendre en 1× sans MSAA se voyait en gros escaliers. 2× partout, 1,5× sur les appareils faibles
  const __WEAK = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 4;
  const __DPR = Math.min(window.devicePixelRatio || 1, __WEAK ? 1.5 : __LOW ? 2 : 1.5);
  const __REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const __lazy = (el, fn) => {
    let done = false, io = null, to = 0;
    const near = () => { const r = el.getBoundingClientRect(); return r.bottom > -600 && r.top < innerHeight + 600; };
    const go = () => {
      if (done) return; done = true;
      if (io) io.disconnect(); clearTimeout(to);
      removeEventListener('scroll', chk); removeEventListener('resize', chk);
      fn();
    };
    const chk = () => { if (near()) go(); };
    requestAnimationFrame(chk);
    addEventListener('scroll', chk, { passive: true }); addEventListener('resize', chk);
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) go(); }, { rootMargin: '600px 0px' });
      io.observe(el);
    }
    to = setTimeout(go, 4000);
  };
  class GlassObj extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      this.style.display = 'block';
      this.style.position = 'relative';
      this.style.width = '100%';
      this.style.height = '100%';
      __lazy(this, () => init(this).catch((e) => console.warn('[glass-obj]', e)));
    }
    disconnectedCallback() {
      setTimeout(() => { if (!this.isConnected && this._stop) { this._stop(); this._init = false; } }, 0);
    }
  }

  async function init(host) {
    const THREE = await import('https://esm.sh/three@0.169.0');
    const { RoundedBoxGeometry } = await import('https://esm.sh/three@0.169.0/examples/jsm/geometries/RoundedBoxGeometry.js');
    const shape = host.getAttribute('shape') || 'play';
    const bg = host.getAttribute('bg') || '#eceef3';
    const ICON = ['heart', 'people', 'path', 'lines', 'bulb'].includes(shape) || shape.startsWith('coin-') || shape.startsWith('icon-');

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.appendChild(canvas);
    let W = host.clientWidth || 300, H = host.clientHeight || 300;
    // petits objets (pièces-icônes ~100-130 px) : le MSAA ne lisse que les arêtes, pas les reflets
    // fins du verre → crénelage en escalier. On calcule 2× plus fin que l'écran (max 4) et le
    // navigateur réduit : coût négligeable sur un canvas de cette taille.
    let quality = 1, slowMs = 33, slowN = 0; // baisse seule si l'appareil ne suit pas (voir tick)
    const prFor = (w, h) => (w * h <= 300 * 300 ? Math.min(4, Math.max(2, (window.devicePixelRatio || 1) * 2)) : !__WEAK && w * h <= 800 * 800 ? 2 : __DPR) * quality; // objets moyens (cartes services) : toujours 2×, même sur écran non Retina
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(prFor(W, H));
    renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.NoToneMapping;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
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
    const L = (c, i, x, y, z) => { const l = new THREE.DirectionalLight(c, i); l.position.set(x, y, z); scene.add(l); };
    L(0xfff2e0, 1.4, -420, 680, 260); L(0x9db8ff, 0.35, 460, -180, 340);
    L(0xffffff, 1.1, 140, 260, -520); L(0xff9ed8, 0.5, 620, 120, -180);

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
      color: 0xffffff, metalness: 0, roughness: 0.3,
      transmission: 1, thickness: 34, ior: 1.45, dispersion: 1.2,
      attenuationColor: new THREE.Color('#ffffff'), attenuationDistance: 1e5,
      iridescence: 1, iridescenceIOR: 1.65, iridescenceThicknessRange: [120, 1200],
      iridescenceThicknessMap: swirlTex, envMapIntensity: 1.4,
      clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 0.8, side: THREE.FrontSide
    });

    // Crénelage de shading : au ras du contour, le Fresnel passe à 1 et le verre reflète le noir de l'env sur
    // moins d'un pixel → liseré pointillé que le MSAA ne lisse pas. On redresse la normale vers l'œil
    // d'autant plus qu'elle tourne vite à l'échelle du pixel (fwidth), avec un plancher pour les tranches très fines.
    if (!ICON && shape !== 'ring') glassMat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
        {
          vec3 vdAA = normalize( vViewPosition );
          float nvAA = dot( normal, vdAA );
          float minAA = clamp( 0.18 + 1.2 * fwidth( nvAA ), 0.18, 0.75 );
          normal = normalize( normal + vdAA * max( 0.0, minAA - nvAA ) );
          clearcoatNormal = normal;
        }`);
    };

    if (ICON) {
      // petites icônes : verre plus contrasté (bords plus sombres, reflets plus vifs, cœur légèrement teinté)
      // verre laiteux clair comme les icônes sociales de la home : corps blanc dépoli, liserés irisés sur les biseaux
      if (shape.startsWith('icon-')) { glassMat.roughness = 0.42; glassMat.envMapIntensity = 1.9; }
      if (shape.startsWith('icon-')) glassMat.sheen = 0.6; glassMat.sheenColor = new THREE.Color('#ffffff'); glassMat.sheenRoughness = 0.5;
    }
    // fond de la carte DANS la scène, avec un halo doux pour que la réfraction ait de la matière
    // le canvas couvre toute la carte : il redessine le dégradé CSS de la carte (165deg) à l'identique
    const stops = bg.split(',').map((c) => c.trim());
    const col = new THREE.Color(stops[Math.floor(stops.length / 2)]);
    const dark = (col.r + col.g + col.b) / 3 < 0.4;
    const bgCv = document.createElement('canvas');
    const bctx = bgCv.getContext('2d');
    const drawBg = () => {
      const cw = 512, ch = Math.max(64, Math.round(512 * H / W));
      bgCv.width = cw; bgCv.height = ch;
      const a = 165 * Math.PI / 180, dx = Math.sin(a), dy = -Math.cos(a);
      const len = Math.abs(cw * dx) + Math.abs(ch * dy);
      const g = bctx.createLinearGradient(cw / 2 - dx * len / 2, ch / 2 - dy * len / 2, cw / 2 + dx * len / 2, ch / 2 + dy * len / 2);
      stops.forEach((c, i) => g.addColorStop(stops.length > 1 ? i / (stops.length - 1) : 0, c));
      bctx.fillStyle = g; bctx.fillRect(0, 0, cw, ch);
      // taches irisées très douces derrière l'objet : la réfraction les déforme
      const oy = ch * 0.5, r0 = cw * 0.24;
      [[cw * 0.38, oy - r0 * 0.2, r0, '150,190,255', ICON ? 0.22 : 0.3], [cw * 0.62, oy, r0 * 1.05, '255,170,220', ICON ? 0.28 : 0.3], [cw * 0.5, oy + r0 * 0.6, r0 * 0.9, '255,225,170', ICON ? 0.16 : 0.26]].forEach(([x, y, r, rgb, al]) => {
        const rg = bctx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); rg.addColorStop(1, 'rgba(' + rgb + ',0)');
        bctx.fillStyle = rg; bctx.fillRect(x - r, y - r, r * 2, r * 2);
      });
      if (bgTex) bgTex.needsUpdate = true;
    };
    let bgTex = null;
    drawBg();
    bgTex = new THREE.CanvasTexture(bgCv); bgTex.colorSpace = THREE.SRGBColorSpace;
    const bgZ = -300;
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }));
    bgMesh.position.z = bgZ; scene.add(bgMesh);
    const fitBg = () => {
      const vh = 2 * Math.tan((FOV * Math.PI) / 360) * (camZ() - bgZ);
      bgMesh.scale.set(vh * (W / H), vh, 1);
    };
    fitBg();

    // géométries à l'unité (~100 de diamètre)
    const group = new THREE.Group();
    const add = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
      const m = new THREE.Mesh(g, glassMat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); group.add(m); return m;
    };
    let sceneB = null, groupB = null, rtA = null, planeB = null;
    const fitB = () => { if (!planeB) return; const vh = 2 * Math.tan((FOV * Math.PI) / 360) * (camZ() - bgZ); planeB.scale.set(vh * (W / H), vh, 1); };
    const ext = (shp, depth, bs = 4.2, bt = 5) => {
      const g = new THREE.ExtrudeGeometry(shp, { depth, curveSegments: 32, bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelSegments: 8 });
      g.computeBoundingBox(); const bb = g.boundingBox;
      g.translate(-(bb.min.x + bb.max.x) / 2, -(bb.min.y + bb.max.y) / 2, -(bb.min.z + bb.max.z) / 2);
      return g;
    };
    // ExtrudeGeometry sort des normales par facette : biseaux en escalier et liserés pointillés dans le verre.
    // On relisse : moyenne pondérée par l'aire des faces voisines à moins de ~40°, les deux faces planes restent planes.
    const smooth = (g0) => {
      const g = g0.index ? g0.toNonIndexed() : g0, p = g.attributes.position, n = p.count, N = new Float32Array(n * 3);
      const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), faces = [], at = new Map(), keys = [];
      for (let i = 0; i < n; i += 3) {
        a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
        const w = b.clone().sub(a).cross(c.clone().sub(a)), area = w.length(), u = area > 1e-9 ? w.clone().divideScalar(area) : null;
        faces.push({ w, u, cap: !!u && Math.abs(u.z) > 0.9999 });
        [a, b, c].forEach((v, k) => { const key = Math.round(v.x * 1e3) + '_' + Math.round(v.y * 1e3) + '_' + Math.round(v.z * 1e3); keys[i + k] = key; if (!at.has(key)) at.set(key, []); if (u) at.get(key).push(faces.length - 1); });
      }
      const sum = new THREE.Vector3();
      for (let i = 0; i < n; i++) {
        const f = faces[(i / 3) | 0]; sum.set(0, 0, 1);
        if (f.u) {
          sum.set(0, 0, 0); let cap = f.cap ? f.u : null;
          if (!cap) for (const j of at.get(keys[i])) { const h = faces[j]; if (h.u.dot(f.u) < 0.766) continue; if (h.cap) { cap = h.u; break; } sum.add(h.w); }
          if (cap) sum.copy(cap); else sum.normalize();
        }
        N[i * 3] = sum.x; N[i * 3 + 1] = sum.y; N[i * 3 + 2] = sum.z;
      }
      g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return g;
    };
    // extrusion à biseau rond et lissé ; la silhouette grossit de `grow` autour du tracé
    const softExt = (shp, depth, bv = 2.8, grow = 1.6) => {
      const g = new THREE.ExtrudeGeometry(shp, { depth, curveSegments: 40, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelOffset: grow - bv, bevelSegments: 10 });
      g.center(); return smooth(g);
    };
    // contour à congés tangents, un rayon par sommet [x, y, r]
    const filletShape = (pts, P) => {
      const s = P || new THREE.Shape(), n = pts.length, K = 0.5523;
      pts.forEach(([x, y, r], i) => {
        const [ax, ay] = pts[(i - 1 + n) % n], [bx, by] = pts[(i + 1) % n];
        const da = Math.hypot(ax - x, ay - y), db = Math.hypot(bx - x, by - y);
        const ux = (ax - x) / da, uy = (ay - y) / da, vx = (bx - x) / db, vy = (by - y) / db, k = r * (1 - K);
        if (i === 0) s.moveTo(x + ux * r, y + uy * r); else s.lineTo(x + ux * r, y + uy * r);
        s.bezierCurveTo(x + ux * k, y + uy * k, x + vx * k, y + vy * k, x + vx * r, y + vy * r);
      });
      s.closePath(); return s;
    };
    // polygone à coins arrondis
    const roundPoly = (pts, r) => {
      const s = new THREE.Shape(), n = pts.length;
      for (let i = 0; i < n; i++) {
        const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
        const d1 = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]), d2 = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
        const a = [p1[0] + (p0[0] - p1[0]) * r / d1, p1[1] + (p0[1] - p1[1]) * r / d1];
        const c = [p1[0] + (p2[0] - p1[0]) * r / d2, p1[1] + (p2[1] - p1[1]) * r / d2];
        if (i === 0) s.moveTo(a[0], a[1]); else s.lineTo(a[0], a[1]);
        s.quadraticCurveTo(p1[0], p1[1], c[0], c[1]);
      }
      s.closePath(); return s;
    };
    let ringInner = null;
    if (shape === 'ring') {
      // process : anneau de verre + 4 jalons (diagnostiquer, concevoir, mesurer, augmenter)
      ringInner = new THREE.Group(); group.add(ringInner);
      const tor = new THREE.Mesh(new THREE.TorusGeometry(30, 4.2, 48, 220), glassMat); ringInner.add(tor);
      const bead = new THREE.SphereGeometry(6.4, 48, 32);
      [0, 1, 2, 3].forEach((i) => { const a = i * Math.PI / 2 + Math.PI / 4; const m = new THREE.Mesh(bead, glassMat); m.position.set(Math.cos(a) * 30, Math.sin(a) * 30, 0); ringInner.add(m); });
    } else if (shape.startsWith('icon-')) {
      // icône au trait extrudée en verre : chaque tracé SVG (grille 32) devient un tube arrondi, extrémités en demi-sphères
      const { SVGLoader } = await import('https://esm.sh/three@0.169.0/examples/jsm/loaders/SVGLoader.js');
      const ICONS = {
        heart: ['M16 27s-10-6.3-10-13a5.6 5.6 0 0 1 10-3.4A5.6 5.6 0 0 1 26 14c0 1.5-.5 2.9-1.3 4.2', 'M19 21.6l2.4 2.4 4.6-4.8'],
        people: ['M15.9 12a3.4 3.4 0 1 1-6.8 0a3.4 3.4 0 1 1 6.8 0', 'M6 24c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6', 'M24.6 13.5a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0', 'M21 19.2c3 .3 5 2.5 5 4.8'],
        path: ['M14.4 8a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 1 1 4.8 0', 'M23.4 24a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 1 1 4.8 0', 'M12 10.6c0 5.4 9 5.6 9 11'],
        lines: ['M7 12h18', 'M7 17h18', 'M10 22h12'],
        bulb: ['M4.5 16c3-5.2 7-7.8 11.5-7.8S24.5 10.8 27.5 16c-3 5.2-7 7.8-11.5 7.8S7.5 21.2 4.5 16z', 'M20 16a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
      };
      const K = 3.0, TR = 2.3 * K; // trait épais : volumes ronds et lisibles comme les icônes sociales de la home
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' + (ICONS[shape.slice(5)] || ICONS.heart).map((d) => '<path d="' + d + '"/>').join('') + '</svg>';
      const data = new SVGLoader().parse(svg);
      const capG = new THREE.SphereGeometry(TR, 32, 20);
      data.paths.forEach((sp) => sp.subPaths.forEach((sub) => {
        const pts = sub.getSpacedPoints(Math.max(8, Math.round(sub.getLength() * 6))).map((p) => new THREE.Vector3((p.x - 16) * K, -(p.y - 16) * K, 0));
        const dedup = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.05);
        if (dedup.length < 2) return;
        const closed = dedup[0].distanceTo(dedup[dedup.length - 1]) < 0.5;
        if (closed) dedup.pop();
        const curve = new THREE.CatmullRomCurve3(dedup, closed, 'centripetal', 0.2);
        add(new THREE.TubeGeometry(curve, Math.max(32, dedup.length * 2), TR, 28, closed));
        if (!closed) { const a = dedup[0], b = dedup[dedup.length - 1]; add(capG, a.x, a.y, a.z); add(capG, b.x, b.y, b.z); }
      }));
    } else if (shape.startsWith('coin-')) {
      // pièce de verre épaisse, icône gravée (dépolie + creusée) sur les deux faces
      const ICONS = {
        heart: ['M16 27s-10-6.3-10-13a5.6 5.6 0 0 1 10-3.4A5.6 5.6 0 0 1 26 14c0 1.5-.5 2.9-1.3 4.2', 'M19 21.6l2.4 2.4 4.6-4.8'],
        people: ['M15.9 12a3.4 3.4 0 1 1-6.8 0a3.4 3.4 0 1 1 6.8 0', 'M6 24c0-3.3 2.9-6 6.5-6s6.5 2.7 6.5 6', 'M24.6 13.5a2.6 2.6 0 1 1-5.2 0a2.6 2.6 0 1 1 5.2 0', 'M21 19.2c3 .3 5 2.5 5 4.8'],
        path: ['M14.4 8a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 1 1 4.8 0', 'M23.4 24a2.4 2.4 0 1 1-4.8 0a2.4 2.4 0 1 1 4.8 0', 'M12 10.6c0 5.4 9 5.6 9 11'],
        lines: ['M7 12h18', 'M7 17h18', 'M10 22h12'],
        bulb: ['M4.5 16c3-5.2 7-7.8 11.5-7.8S24.5 10.8 27.5 16c-3 5.2-7 7.8-11.5 7.8S7.5 21.2 4.5 16z', 'M20 16a4 4 0 1 1-8 0a4 4 0 1 1 8 0'],
      };
      const key = shape.slice(5), paths = ICONS[key] || ICONS.heart;
      const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S;
      const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, S, S);
      c.save(); c.translate(S / 2, S / 2); c.scale(S / 52, S / 52); c.translate(-16, -16);
      c.strokeStyle = '#a0a0a0'; c.lineWidth = 2.1; c.lineCap = 'round'; c.lineJoin = 'round';
      paths.forEach((d) => c.stroke(new Path2D(d))); c.restore();
      const mask = new THREE.CanvasTexture(cv); mask.colorSpace = THREE.NoColorSpace; mask.anisotropy = 8;
      const CR = 42, CT = 13, er = 5.5, prof = [];
      prof.push(new THREE.Vector2(0, -CT / 2));
      for (let k = 0; k <= 10; k++) { const a = -Math.PI / 2 + (k / 10) * Math.PI; prof.push(new THREE.Vector2(CR - er + Math.cos(a) * er, Math.sin(a) * (CT / 2))); }
      prof.push(new THREE.Vector2(0, CT / 2));
      const cg = new THREE.LatheGeometry(prof, 128); cg.rotateX(Math.PI / 2);
      const p = cg.attributes.position, uv = cg.attributes.uv;
      for (let k = 0; k < p.count; k++) uv.setXY(k, p.getX(k) / (2 * CR) + 0.5, p.getY(k) / (2 * CR) + 0.5);
      uv.needsUpdate = true; cg.computeVertexNormals();
      const cm = glassMat.clone();
      cm.roughness = 1; cm.roughnessMap = mask; cm.bumpMap = mask; cm.bumpScale = -3;
      cm.emissive = new THREE.Color('#ffffff'); cm.emissiveMap = mask; cm.emissiveIntensity = 0.35;
      cm.iridescenceThicknessMap = null;
      const coin = new THREE.Mesh(cg, cm); group.add(coin);
    } else if (shape === 'heart') {
      // icônes de l'Indice de Valuence (≈100 unités)
      const hs = new THREE.Shape();
      hs.moveTo(0, -34); hs.bezierCurveTo(-10, -24, -44, -4, -44, 16); hs.bezierCurveTo(-44, 32, -30, 40, -20, 40);
      hs.bezierCurveTo(-10, 40, -3, 34, 0, 26); hs.bezierCurveTo(3, 34, 10, 40, 20, 40); hs.bezierCurveTo(30, 40, 44, 32, 44, 16);
      hs.bezierCurveTo(44, -4, 10, -24, 0, -34);
      add(ext(hs, 16, 6, 7));
    } else if (shape === 'people') {
      add(new THREE.SphereGeometry(13, 48, 32), -15, 20, 0);
      add(new THREE.SphereGeometry(10.5, 48, 32), 20, 14, -6);
      const b1 = new THREE.CapsuleGeometry(17, 10, 12, 40); b1.scale(1, 1, 0.62); add(b1, -15, -22, 0);
      const b2 = new THREE.CapsuleGeometry(13.5, 8, 12, 40); b2.scale(1, 1, 0.62); add(b2, 20, -20, -6);
    } else if (shape === 'path') {
      const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(-26, 34, 0), new THREE.Vector3(-22, 4, 6), new THREE.Vector3(22, -2, -6), new THREE.Vector3(26, -32, 0)]);
      add(new THREE.TubeGeometry(curve, 96, 5.5, 24, false));
      add(new THREE.SphereGeometry(11, 48, 32), -26, 36, 0);
      add(new THREE.SphereGeometry(11, 48, 32), 26, -34, 0);
    } else if (shape === 'lines') {
      add(new RoundedBoxGeometry(84, 15, 16, 5, 7.4), 0, 24, 0);
      add(new RoundedBoxGeometry(84, 15, 16, 5, 7.4), 0, 0, 0);
      add(new RoundedBoxGeometry(56, 15, 16, 5, 7.4), -14, -24, 0);
    } else if (shape === 'bulb') {
      add(new THREE.SphereGeometry(30, 64, 40), 0, 12, 0);
      add(new THREE.CylinderGeometry(13, 15, 16, 40), 0, -24, 0);
      add(new THREE.TorusGeometry(13.5, 2.6, 16, 48), 0, -30, 0, Math.PI / 2);
      add(new THREE.SphereGeometry(7, 32, 20), 0, -38, 0);
    } else if (shape === 'play') {
      // production audiovisuelle : objets détaillés, pièces fusionnées en un mesh par objet
      const { mergeGeometries } = await import('https://esm.sh/three@0.169.0/examples/jsm/utils/BufferGeometryUtils.js');
      const RB = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 8, r);
      const P = (list, g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
        let gg = g.index ? g.toNonIndexed() : g.clone();
        for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k);
        if (!gg.attributes.uv) gg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 2), 2));
        gg.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
        list.push(gg);
      };
      const merged = (list) => mergeGeometries(list, false);
      const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
      // disque à bords ronds, axe Y (les points serrés près des arrondis gardent les faces bien planes)
      const puck = (r, h, e, seg = 72) => {
        const pts = [[0, -h / 2], [r - e - 0.05, -h / 2]];
        for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * Math.PI / 2; pts.push([r - e + Math.cos(a) * e, -h / 2 + e + Math.sin(a) * e]); }
        for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI / 2; pts.push([r - e + Math.cos(a) * e, h / 2 - e + Math.sin(a) * e]); }
        pts.push([r - e - 0.05, h / 2], [0, h / 2]);
        return lathe(pts, seg);
      };
      const puckZ = (r, h, e, seg) => { const g = puck(r, h, e, seg); g.rotateX(Math.PI / 2); return g; };

      // style « icône 3D » : volumes généreux, très arrondis (d'après les références client)
      const soft = (s, d, bv = 2.2) => smooth(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 8, curveSegments: 32 }));

      // ── clap (fidèle à la réf. client) : ardoise 0.7:1 nue + gros play, barre posée avec joint,
      // bras ouvert ~22°, 4 bandes obliques en léger relief, contenues dans la baguette (sens inverse sur le bras), charnière en bout à gauche
      const C = [];
      const clean = (g) => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g.index ? g.toNonIndexed() : g; };
      P(C, RB(62, 43, 12, 4.5), 0, -13.5, 0);
      P(C, softExt(filletShape([[-10, -13, 4], [14, 0, 4.6], [-10, 13, 4]]), 6, 4, 2), 1, -12.5, 5.6);
      const stick = (k) => {
        const L = [clean((() => { const g = RB(64, 12, 9.4, 3); g.translate(32, 6, 0); return g; })())];
        for (let i = 0; i < 4; i++) {
          const x0 = 5.6 + i * 14 + (k < 0 ? -k : 0), w = 8, y0 = 1.7, y1 = 10.3;
          const g = softExt(filletShape([[x0, y0, 1.5], [x0 + w, y0, 1.5], [x0 + w + k, y1, 1.5], [x0 + k, y1, 1.5]]), 9.6, 0.9, 0.4);
          // softExt centre la pièce : on la remet à sa place le long de la baguette
          g.translate(x0 + (w + k) / 2, 6, 0); L.push(clean(g));
        }
        return merged(L);
      };
      const barG = stick(4.6); barG.translate(-32, 9.6, 0); C.push(barG);
      const armG = stick(-4.6); armG.applyMatrix4(new THREE.Matrix4().makeRotationZ(0.38)); armG.translate(-32, 22.4, 0); C.push(armG);
      // charnière : disque en bout de bras, à cheval sur la jonction, axe bombé
      P(C, puckZ(5.8, 5, 1.4), -32, 22.2, 4.4);
            const cap = new THREE.SphereGeometry(2.7, 40, 20); cap.scale(1, 1, 0.6); P(C, cap, -32, 22.2, 6.9);
      const clap = new THREE.Mesh(merged(C), glassMat);
      clap.position.set(-44, 22, -12); clap.rotation.set(0.28, -0.3, -0.12); group.add(clap);

      // ── appareil photo (réf. client) : corps large très arrondi, bosse trapèze, molette, flash, poignée, gros objectif
      const K = [];
      P(K, RB(66, 40, 26, 10), 0, 0, 0);
      const hump = soft(roundPoly([[-17, 0], [17, 0], [11, 12], [-11, 12]], 4), 16, 3); hump.translate(0, 0, -8); P(K, hump, 6, 16, -1);
      P(K, puck(6.4, 6, 1.6), -20, 21.4, -1);
      P(K, RB(13, 4.4, 2, 1.6), 6, 23, 10.2);
      P(K, RB(12, 30, 4, 3), -25, -3, 12.8);
      P(K, RB(14, 3, 3, 1.2), -25, 11.5, 13.4);
      P(K, RB(8, 2.2, 2, 1), 25, 9, 13.4); P(K, RB(8, 2.2, 2, 1), 25, 5, 13.4);
      P(K, puckZ(17.2, 8, 2, 96), 6, -4, 14.4);
      P(K, new THREE.TorusGeometry(14.6, 3, 32, 120), 6, -4, 19);
      const glassLens = new THREE.SphereGeometry(12.4, 72, 32, 0, Math.PI * 2, 0, Math.PI / 2); glassLens.rotateX(Math.PI / 2); glassLens.scale(1, 1, 0.35);
      P(K, glassLens, 6, -4, 17);
      const cam = new THREE.Mesh(merged(K), glassMat);
      cam.position.set(42, 16, -10); cam.rotation.set(0.1, 0.42, -0.02); group.add(cam);

      // ── micro (réf. client) : gélule debout + bague médiane, étrier en U sous la gélule, tige fine, socle disque
      const Q = [];
      P(Q, new THREE.CapsuleGeometry(12, 18, 24, 72), 0, 20, 0);
      P(Q, new THREE.TorusGeometry(12.5, 1.9, 24, 96), 0, 20, 0, Math.PI / 2);
      const yoke = new THREE.TorusGeometry(17, 2.4, 28, 80, Math.PI); yoke.rotateZ(Math.PI); P(Q, yoke, 0, 11, 0);
      [-17, 17].forEach((x) => {
        P(Q, new THREE.CylinderGeometry(2.4, 2.4, 9, 28), x, 15.5, 0);
        P(Q, new THREE.SphereGeometry(2.4, 28, 20), x, 20, 0);
        const pin = new THREE.CylinderGeometry(1.6, 1.6, 5, 16); pin.rotateZ(Math.PI / 2); P(Q, pin, x * 0.85, 20, 0);
      });
      P(Q, new THREE.CylinderGeometry(2.4, 2.8, 17, 36), 0, -14, 0);
      P(Q, puck(5.4, 4, 1.8), 0, -21.4, 0);
      P(Q, puck(16, 5, 2.4, 96), 0, -24.6, 0);
      const mic = new THREE.Mesh(merged(Q), glassMat);
      mic.position.set(0, -22, 16); mic.rotation.set(0.12, 0.2, 0.34); group.add(mic);
    } else if (shape === 'social') {
      const rr = (x, y, w, h, r, P) => filletShape([[x, y, r], [x + w, y, r], [x + w, y + h, r], [x, y + h, r]], P);
      // cercle en 4 courbes fermées pile sur le départ (absarc laissait une entaille au raccord)
      const circ = (r, P, d = 1) => { const s = P || new THREE.Shape(), k = r * 0.5523; s.moveTo(r, 0);
        s.bezierCurveTo(r, d * k, k, d * r, 0, d * r); s.bezierCurveTo(-k, d * r, -r, d * k, -r, 0);
        s.bezierCurveTo(-r, -d * k, -k, -d * r, 0, -d * r); s.bezierCurveTo(k, -d * r, r, -d * k, r, 0); return s; };
      const disc = (r, hole) => { const s = circ(r); if (hole) s.holes.push(circ(hole, new THREE.Path(), -1)); return s; };
      // Instagram : carré arrondi évidé + objectif + flash
      const ig = rr(-30, -30, 60, 60, 18); ig.holes.push(rr(-23, -23, 46, 46, 12, new THREE.Path()));
      const igG = new THREE.Group();
      [softExt(ig, 8.2), softExt(disc(12.6, 7.4), 8.2), softExt(disc(3), 8.2, 2.2, 1.4)].forEach((g, i) => {
        const m = new THREE.Mesh(g, glassMat); if (i === 2) m.position.set(14.6, 14.6, 0); igG.add(m); });
      igG.position.set(-40, 25, -6); igG.rotation.set(0, 0.42, 0.08); group.add(igG);
      // mini-parseur de chemin SVG absolu (M L Q C Z), y inversé, mis à l'échelle
      const svgShape = (d, s) => {
        const sh = new THREE.Shape(), t = d.match(/[MLQCZ]|-?[\d.]+/g); let i = 0, c;
        const n = () => parseFloat(t[i++]) * s, m = () => -parseFloat(t[i++]) * s;
        while (i < t.length) {
          if (/[MLQCZ]/.test(t[i])) c = t[i++];
          if (c === 'M') sh.moveTo(n(), m());
          else if (c === 'L') sh.lineTo(n(), m());
          else if (c === 'Q') { const x1 = n(), y1 = m(), x = n(), y = m(); sh.quadraticCurveTo(x1, y1, x, y); }
          else if (c === 'C') { const x1 = n(), y1 = m(), x2 = n(), y2 = m(), x = n(), y = m(); sh.bezierCurveTo(x1, y1, x2, y2, x, y); }
          else if (c === 'Z') { sh.closePath(); }
        }
        return sh;
      };
      // Facebook : le f seul
      const fs = 64 / 860;
      const fb = filletShape([[325, 860, 40], [325, 470, 50], [195, 470, 40], [195, 300, 40], [325, 300, 50], [325, 5, 205], [640, 5, 40], [640, 145, 40], [495, 145, 62], [495, 300, 50], [645, 300, 40], [625, 470, 40], [495, 470, 50], [495, 860, 40]].map(([x, y, r]) => [x * fs, -y * fs, r * fs]));
      add(softExt(fb, 9.2), 41, 27, -6, 0, -0.42, -0.08);
      // TikTok : note d'un seul tenant
      const note = svgShape('M 274 0 L 354 0 Q 370 0 370 16 C 372 70 410 112 462 112 Q 478 112 478 128 L 478 206 Q 478 222 462 222 C 438 222 416 217 398 209 Q 370 197 370 226 L 370 340 C 370 435 292 512 197 512 C 102 512 25 435 25 340 C 25 250 98 180 192 177 Q 213 177 213 198 L 213 268 Q 213 286 196 288 C 165 292 143 316 143 345 C 143 377 168 402 200 402 C 232 402 258 377 258 345 L 258 16 Q 258 0 274 0 Z', 62 / 512);
      const tt = new THREE.Group();
      tt.add(new THREE.Mesh(softExt(note, 9.2), glassMat));
      tt.position.set(-3, -42, 8); group.add(tt);
    } else {
      // collaborations : deux bulles de conversation superposées
      const back = roundPoly([[-40, -26], [-20, -26], [-28, -40], [-6, -26], [40, -26], [40, 30], [-40, 30]], 8);
      const bm = new THREE.Mesh(ext(back, 14), glassMat); bm.position.set(-16, 12, -22); group.add(bm);
      // verre à travers verre : la transmission ne voit que l'opaque. Passe 1 = fond + bulle
      // arrière rendus dans une texture ; passe 2 = cette texture en fond plein écran + bulle avant.
      const pr = renderer.getPixelRatio();
      rtA = new THREE.WebGLRenderTarget(Math.round(W * pr), Math.round(H * pr), { depthBuffer: true, samples: 4 }); // MSAA aussi dans la texture, sinon la bulle arrière crénelle
      sceneB = new THREE.Scene(); sceneB.environment = envRT.texture;
      scene.children.filter((o) => o.isLight).forEach((l) => sceneB.add(l.clone()));
      planeB = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: rtA.texture, toneMapped: false }));
      planeB.position.z = bgZ; sceneB.add(planeB);
      groupB = new THREE.Group(); sceneB.add(groupB);
      const front = roundPoly([[-42, -28], [2, -28], [16, -50], [18, -28], [42, -28], [42, 30], [-42, 30]], 10);
      // la transmission ne voit pas les autres objets transmissifs : la bulle avant passe en
      // verre « alpha » pour laisser voir la bulle arrière à travers, irisé + reflets conservés
      const fm = new THREE.Mesh(ext(front, 14), glassMat); fm.position.set(8, -6, 6); groupB.add(fm);
      const dg = new THREE.CylinderGeometry(6.5, 6.5, 5, 48); dg.rotateX(Math.PI / 2);
      [-18, 0, 18].forEach((x) => { const d = new THREE.Mesh(dg, glassMat); d.position.set(8 + x, -4, 6 + 7 + 5 + 2); groupB.add(d); });
    }
    scene.add(group);
    fitB();
    // perte de contexte : on retombe sur une seule passe (bulle avant dans la scène principale)
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); host.__lost = true; });
    canvas.addEventListener('webglcontextrestored', () => {
      host.__lost = false;
      if (sceneB) { [...groupB.children].forEach((m) => group.add(m)); sceneB = null; if (rtA) { rtA.dispose(); rtA = null; } }
    });
    let baseScale = 1;
    const fit = () => { baseScale = shape === 'ring' ? Math.min(W, H) * 0.0092 : ICON ? Math.min(W, H) * 0.0086 : Math.min(W, H * 0.62) * (shape === 'social' || shape === 'play' ? 0.72 / 150 : 0.6 / 100); group.scale.setScalar(baseScale); };
    fit();

    let px = 0, py = 0, cx = 0, cy = 0, hover = 0, hv = 0;
    const onMove = (e) => { px = (e.clientX / window.innerWidth - 0.5) * 2; py = (e.clientY / window.innerHeight - 0.5) * 2; };
    window.addEventListener('pointermove', onMove, { passive: true });
    const card = host.closest('[data-svc-card]') || host;
    const onEnter = () => { hover = 1; }, onLeave = () => { hover = 0; };
    card.addEventListener('pointerenter', onEnter); card.addEventListener('pointerleave', onLeave);

    let visible = true;
    // pièces : retournement d'entrée quand elles deviennent visibles (rejoue au retour)
    let flipT = null;
    const vio = new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (shape.startsWith('coin-')) { if (e[0].intersectionRatio > 0.5) { if (flipT === null) flipT = performance.now() + 450 + (parseFloat(host.dataset.delay) || 0) * 1000; } else if (!e[0].isIntersecting) flipT = null; } }, { rootMargin: '80px 0px', threshold: [0, 0.5] });
    vio.observe(host);
    const seed = shape === 'play' ? 0 : shape === 'social' ? 2 : 4;
    let raf, last = performance.now(), spin = 0, lastDraw = 0, still = 0;
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (__LOW && now - lastDraw < 31) return;
      const bw = host.clientWidth, bh = host.clientHeight;
      if (bw && bh && (bw !== W || bh !== H)) {
        W = bw; H = bh; renderer.setPixelRatio(prFor(W, H)); renderer.setSize(W, H, false);
        camera.aspect = W / H; camera.position.z = camZ(); camera.updateProjectionMatrix(); drawBg(); fitBg(); fit(); fitB();
        if (rtA) { const pr = renderer.getPixelRatio(); rtA.setSize(Math.round(W * pr), Math.round(H * pr)); }
      }
      if (!visible && now - (host.__vchk || 0) > 250) { host.__vchk = now; visible = __inView(host); }
      if (!visible || document.hidden || host.__lost) { last = now; return; }
      if (__REDUCED) { if (still > 3 && Math.abs(hover - hv) < 0.01) { last = now; return; } still++; }
      if (__LOW && lastDraw && now - lastDraw < 250) {
        slowMs += (now - lastDraw - slowMs) * 0.05;
        if (++slowN > 60 && slowMs > 55 && quality > 0.6) {
          quality -= 0.2; slowN = 0; slowMs = 33;
          renderer.setPixelRatio(prFor(W, H));
          if (rtA) { const pr = renderer.getPixelRatio(); rtA.setSize(Math.round(W * pr), Math.round(H * pr)); }
        }
      }
      lastDraw = now;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = __REDUCED ? seed : now / 1000 + seed;
      cx += (px - cx) * 0.04; cy += (py - cy) * 0.04; hv += (hover - hv) * 0.06;
      if (!__REDUCED) spin += dt * (0.22 + hv * 0.9);
      // les icônes plates oscillent face caméra (lisibles), les anneaux tournent
      group.rotation.y = Math.sin(spin * 1.4) * (shape === 'chat' ? 0.4 : 0.55) + cx * 0.25;
      group.rotation.x = 0 + Math.sin(t * 0.4) * 0.08 + cy * 0.15;
      group.position.y = -H * 0.03 + Math.sin(t * 0.6) * H * 0.012;
      group.scale.setScalar(baseScale * (1 + hv * 0.06));
      if (shape.startsWith('coin-') && !__REDUCED) {
        const p = flipT === null ? 0 : Math.min(1, Math.max(0, (now - flipT) / 1900));
        const e = p < 1 ? 1 - Math.pow(2, -10 * p) : 1;                 // easeOutExpo : départ vif, arrivée très douce
        group.rotation.y += (1 - e) * Math.PI;                          // un demi-tour suffit
        group.scale.setScalar(baseScale * (0.8 + 0.2 * e) * (1 + hv * 0.06));
      }
      if (ringInner) {
        group.rotation.x = -1.02 + Math.sin(t * 0.3) * 0.06 + cy * 0.12;
        group.rotation.y = Math.sin(t * 0.22) * 0.12 + cx * 0.18;
        group.position.y = Math.sin(t * 0.5) * H * 0.008;
        if (!__REDUCED) ringInner.rotation.z += dt * 0.16;
      }
      swirlTex.offset.x = t * 0.006;
      if (sceneB) {
        groupB.position.copy(group.position); groupB.rotation.copy(group.rotation); groupB.scale.copy(group.scale);
        renderer.setRenderTarget(rtA); renderer.render(scene, camera);
        renderer.setRenderTarget(null); renderer.render(sceneB, camera);
      } else renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);

    host._stop = () => {
      cancelAnimationFrame(raf); vio.disconnect();
      window.removeEventListener('pointermove', onMove);
      card.removeEventListener('pointerenter', onEnter); card.removeEventListener('pointerleave', onLeave);
      envRT.dispose(); pmrem.dispose(); if (rtA) rtA.dispose(); renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {}
      canvas.remove();
    };
  }

  if (!customElements.get('glass-obj')) customElements.define('glass-obj', GlassObj);
})();
