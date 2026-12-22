// <nuee-3d> — the word "nuée" as extruded 3D letters in dichroic holographic glass
// (same material recipe as the reference site: iridescent MeshPhysicalMaterial,
// rainbow-band environment, swirl thin-film thickness map)
(function () {
  const __LOW = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
  // téléphones : l'écran est en 3×, rendre en 1× sans MSAA se voyait en gros escaliers. 2× partout, 1,5× sur les appareils faibles
  const __WEAK = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 4;
  let __DPR = Math.min(window.devicePixelRatio || 1, __WEAK ? 1.5 : __LOW ? 2 : 1.5);
  const __REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const __lazy = (el, fn) => {
    let done = false, io = null, to = 0;
    const near = () => { const r = el.getBoundingClientRect(); return r.bottom > -600 && r.top < innerHeight + 600; };
    const go = () => {
      if (done) return; done = true;
      if (io) io.disconnect(); clearTimeout(to);
      removeEventListener('scroll', chk); removeEventListener('resize', chk);
      let ran = false; const run = () => { if (ran) return; ran = true; (window.requestIdleCallback ? (f) => requestIdleCallback(f, { timeout: 800 }) : (f) => setTimeout(f, 60))(fn); };
      const ev = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown', 'wheel'];
      const kick = () => { ev.forEach((t) => removeEventListener(t, kick)); run(); };
      ev.forEach((t) => addEventListener(t, kick, { once: true, passive: true }));
      const later = () => setTimeout(kick, 4000);
      if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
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
  class Nuee3D extends HTMLElement {
    connectedCallback() {
      if (this._init) return;
      this._init = true;
      this.style.display = 'block';
      this.style.position = 'relative';
      this.style.width = '100%';
      this.style.height = '100%';
      (this.hasAttribute('spin') ? (f) => f() : (f) => __lazy(this, f))(() => init(this).catch((e) => console.warn('[nuee-3d]', e)));
    }
    disconnectedCallback() {
      // DC re-renders transiently reparent the node; only stop if truly removed
      setTimeout(() => {
        if (!this.isConnected && this._stop) { this._stop(); this._stopped = true; }
      }, 0);
    }
  }

  async function init(host) {
    const THREE = await import('https://esm.sh/three@0.169.0');
    const { FontLoader } = await import('https://esm.sh/three@0.169.0/examples/jsm/loaders/FontLoader.js');
    const { TextGeometry } = await import('https://esm.sh/three@0.169.0/examples/jsm/geometries/TextGeometry.js');

    console.log('[nuee-3d] init', (window.__nueeInits = (window.__nueeInits || 0) + 1));
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.appendChild(canvas);

    let W = host.clientWidth || 800, H = host.clientHeight || 300;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(__DPR);
    renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.toneMappingExposure = 1.0;

    const scene = new THREE.Scene();

    // high-contrast crystal environment: near-black with hard white streaks (VOID look)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = (() => {
      const cv = document.createElement('canvas');
      cv.width = 1024; cv.height = 512;
      const ctx = cv.getContext('2d');
      // studio noir DOMINÉ PAR LA COULEUR : le liseré du chanfrein reflète l'éclat le plus
      // lumineux de l'env — s'il existe du blanc brûlé, le liseré vire argent. Donc ici les
      // bandes spectrales SONT le contenu le plus lumineux ; aucun blanc pur, aucun sun blanc.
      // near-black studio: spectral flare bands + blown-white suns (dichroic + glare)
      ctx.fillStyle = '#050507'; ctx.fillRect(0, 0, 1024, 512);
      const streak = (y, h2, rot, al, col) => {
        ctx.globalAlpha = al; ctx.fillStyle = col || '#ffffff';
        ctx.save(); ctx.translate(512, y); ctx.rotate(rot);
        ctx.fillRect(-760, -h2 / 2, 1520, h2); ctx.restore();
      };
      const flare = (y, h2, rot, stops, al) => {
        const lg = ctx.createLinearGradient(0, y - h2, 0, y + h2);
        stops.forEach(([p, c]) => lg.addColorStop(p, c));
        ctx.globalAlpha = al; ctx.save(); ctx.translate(512, y); ctx.rotate(rot);
        ctx.fillStyle = lg; ctx.fillRect(-760, -h2 / 2, 1520, h2); ctx.restore();
      };
      flare(90, 70, -0.32, [[0, '#ff3fd1'], [0.4, '#ffb347'], [0.7, '#fff6d8'], [1, '#ff8ac2']], 1);
      streak(210, 22, -0.32, 1);
      flare(330, 90, -0.3, [[0, '#38f0ff'], [0.45, '#ffffff'], [0.75, '#b06bff'], [1, '#ff5ecb']], 0.95);
      flare(430, 20, -0.34, [[0, '#ffd76a'], [0.5, '#fff'], [1, '#ff9de0']], 0.85);
      const sg = ctx.createLinearGradient(0, 0, 1024, 0);
      sg.addColorStop(0, '#ff4f9d'); sg.addColorStop(0.25, '#ffcf4f');
      sg.addColorStop(0.5, '#4fffc4'); sg.addColorStop(0.75, '#4f96ff');
      sg.addColorStop(1, '#b84fff');
      ctx.globalAlpha = 0.9;
      ctx.save(); ctx.translate(512, 270); ctx.rotate(-0.3);
      ctx.fillStyle = sg; ctx.fillRect(-760, -14, 1520, 28); ctx.restore();
      const sun = (x, y, r) => {
        const g2 = ctx.createRadialGradient(x, y, 0, x, y, r);
        g2.addColorStop(0, 'rgba(255,255,255,1)');
        g2.addColorStop(0.25, 'rgba(255,255,255,0.95)');
        g2.addColorStop(0.6, 'rgba(255,240,255,0.35)');
        g2.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 1; ctx.fillStyle = g2;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      sun(240, 96, 130); sun(790, 150, 110); sun(520, 356, 90);
      sun(60, 300, 80); sun(950, 400, 75); sun(400, 460, 65);
      const blaze = ctx.createLinearGradient(0, 200, 0, 320);
      blaze.addColorStop(0, 'rgba(255,255,255,0)');
      blaze.addColorStop(0.5, 'rgba(255,255,255,0.75)');
      blaze.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = blaze; ctx.fillRect(0, 200, 1024, 120);
      ctx.globalAlpha = 1;
      const t = new THREE.CanvasTexture(cv);
      t.mapping = THREE.EquirectangularReflectionMapping;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    // NE PAS disposer le générateur ici : il libère la render target qui porte la texture
    // PMREM, et scene.environment devient un handle vide (contribution env nulle, invariante
    // à envMapIntensity). Le générateur reste vivant pour toute la durée du composant.
    const envRT = pmrem.fromEquirectangular(envTex);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1;
    host.__dbg = { THREE, scene, renderer, camera: null, envTex, envRT, pmrem };

    // studio lighting: warm key raking from top-left for crisp bevel sparks,
    // cool low fill echoing the blue side, strong back rim to detach the edges
    scene.add(new THREE.HemisphereLight(0xfff4fa, 0xbfcdf2, 0.18));
    const key = new THREE.DirectionalLight(0xfff2e0, 1.4);
    key.position.set(-420, 680, 260);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0x9db8ff, 0.35);
    fill.position.set(460, -180, 340);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 1.1);
    rim.position.set(140, 260, -520);
    scene.add(rim);
    const kicker = new THREE.DirectionalLight(0xff9ed8, 0.5);
    kicker.position.set(620, 120, -180);
    scene.add(kicker);

    const FOV = 26;
    const camera = new THREE.PerspectiveCamera(FOV, W / H, 1, 8000);
    const camZ = () => (H / 2) / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(0, 0, camZ());
    host.__dbg.camera = camera;

    // swirl thin-film thickness map -> soft rainbow washes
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
      iridescence: 1, iridescenceIOR: 1.65,
      iridescenceThicknessRange: [120, 1200],
      envMapIntensity: 2.4,
      clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 1.1,
      iridescenceThicknessMap: swirlTex,
      side: THREE.FrontSide
    });

    // même correctif que glass-obj : le liseré noir au ras du contour fait moins d'un pixel et crénelait
    glassMat.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <clearcoat_normal_fragment_maps>', `#include <clearcoat_normal_fragment_maps>
        {
          vec3 vdAA = normalize( vViewPosition );
          float nvAA = dot( normal, vdAA );
          float minAA = clamp( 0.2 + 1.2 * fwidth( nvAA ), 0.2, 0.75 );
          normal = normalize( normal + vdAA * max( 0.0, minAA - nvAA ) );
          clearcoatNormal = normal;
        }`);
    };

    // gradient backdrop INSIDE the scene so the glass refracts it
    const bgCv = document.createElement('canvas');
    bgCv.width = 1024; bgCv.height = 512;
    const bgCtx = bgCv.getContext('2d');
    const bgTex = new THREE.CanvasTexture(bgCv);
    bgTex.colorSpace = THREE.SRGBColorSpace;
    const drawBg = (t) => {
      const w = 1024, h = 512;
      const g = bgCtx.createLinearGradient(0, h, w, 0);
      g.addColorStop(0, '#cbdcfb'); g.addColorStop(0.34, '#eef1fd');
      g.addColorStop(0.62, '#f8e6f4'); g.addColorStop(1, '#fbd4e9');
      bgCtx.fillStyle = g; bgCtx.fillRect(0, 0, w, h);
      const halo = (nx, ny, r, rgb, al) => {
        const x = nx * w, y = ny * h;
        const rg = bgCtx.createRadialGradient(x, y, 0, x, y, r);
        rg.addColorStop(0, 'rgba(' + rgb + ',' + al + ')');
        rg.addColorStop(1, 'rgba(' + rgb + ',0)');
        bgCtx.fillStyle = rg; bgCtx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      halo(0.26 + Math.sin(t * 0.28) * 0.15, 0.3 + Math.cos(t * 0.22) * 0.12, 430, '178,205,252', 0.85);
      halo(0.78 - Math.sin(t * 0.24) * 0.14, 0.24 + Math.cos(t * 0.3) * 0.1, 410, '255,214,236', 0.85);
      halo(0.5 + Math.sin(t * 0.19) * 0.1, 0.82, 360, '255,255,255', 0.75);
      bgTex.needsUpdate = true;
    };
    drawBg(0);
    const bgZ = -260;
    const bgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: bgTex, toneMapped: false }));
    bgMesh.position.z = bgZ;
    scene.add(bgMesh);
    host.__dbg.bgMesh = bgMesh; host.__dbg.glassMat = glassMat;
    const fitBg = () => {
      const dist = camZ() - bgZ;
      const vh = 2 * Math.tan((FOV * Math.PI) / 360) * dist;
      bgMesh.scale.set(vh * (W / H) * 1.05, vh * 1.05, 1);
    };
    fitBg();

    let font;
    const AB = host.getAttribute('assets') || './assets/';
    const TTF_URLS = [
      AB + 'polices/gt-flexa-extended-bold.otf',
      AB + 'polices/manrope-extrabold.ttf'
    ];
    try {
      const { TTFLoader } = await import('https://esm.sh/three@0.169.0/examples/jsm/loaders/TTFLoader.js');
      let ttf = null, lastErr = null;
      for (const url of TTF_URLS) {
        try {
          ttf = await new Promise((res, rej) =>
            new TTFLoader().load(url, res, undefined, rej));
          window.__nueeFontUsed = url;
          break;
        } catch (e) { lastErr = e; }
      }
      if (!ttf) throw lastErr || new Error('all ttf sources failed');
      font = new FontLoader().parse(ttf);
    } catch (e) {
      console.warn('[nuee-3d] Manrope TTF failed, falling back', e);
      font = await new Promise((res, rej) =>
        new FontLoader().load('https://unpkg.com/three@0.169.0/examples/fonts/helvetiker_bold.typeface.json', res, undefined, rej));
    }
    let word = (font.data.glyphs && font.data.glyphs['\u00e9']) ? 'nu\u00e9e' : 'nuee';
    // mode « lettre seule », utilisé par l'écran de chargement
    const solo = host.getAttribute('word');
    const spinOnce = host.hasAttribute('spin');
    if (solo) word = solo;
    window.__nueeWord = word; window.__nueeGlyphCount = font.data.glyphs ? Object.keys(font.data.glyphs).length : 0;
    window.__nueeFontObj = font; window.__nueeTHREE = THREE;

    // CFF (OTF) contours often come with winding three.js misreads: reclassify by containment
    // parse glyph outlines ourselves (three's toShapes drops the é accent on this CFF font)
    const textContours = (text, size) => {
      const scale = size / font.data.resolution;
      const raise = size * 0.07; // lift accent contours: bevel expansion otherwise fuses them with the letter body
      let x = 0; const paths = [];
      for (const ch of text) {
        const g = font.data.glyphs[ch] || font.data.glyphs['?'];
        if (g && g.o) {
          const o = g.o.split(' ');
          let p = null, yOff = 0;
          for (let i = 0; i < o.length;) {
            switch (o[i++]) {
              case 'm': { const mx = x + o[i++] * scale, my = o[i++] * scale; yOff = my > size * 0.7 ? raise : 0; p = new THREE.Path(); paths.push(p); p.moveTo(mx, my + yOff); break; }
              case 'l': p.lineTo(x + o[i++] * scale, o[i++] * scale + yOff); break;
              case 'q': { const tx = x + o[i++] * scale, ty = o[i++] * scale + yOff; p.quadraticCurveTo(x + o[i++] * scale, o[i++] * scale + yOff, tx, ty); break; }
              case 'b': { const tx = x + o[i++] * scale, ty = o[i++] * scale + yOff; p.bezierCurveTo(x + o[i++] * scale, o[i++] * scale + yOff, x + o[i++] * scale, o[i++] * scale + yOff, tx, ty); break; }
            }
          }
        }
        if (g) x += g.ha * scale;
      }
      return paths;
    };
    const fixShapes = (contours) => {
      const dedupe = (pts) => {
        const out = [];
        pts.forEach((p) => { const l = out[out.length - 1]; if (!l || Math.hypot(l.x - p.x, l.y - p.y) > 1e-4) out.push(p); });
        if (out.length > 2 && Math.hypot(out[0].x - out[out.length - 1].x, out[0].y - out[out.length - 1].y) < 1e-4) out.pop();
        return out;
      };
      const polyArea = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i].x * q.y - q.x * p[i].y; } return a / 2; };
      const segInt = (a, b, c, d) => {
        const rx = b.x - a.x, ry = b.y - a.y, sx = d.x - c.x, sy = d.y - c.y;
        const den = rx * sy - ry * sx; if (!den) return null;
        const t = ((c.x - a.x) * sy - (c.y - a.y) * sx) / den, u = ((c.x - a.x) * ry - (c.y - a.y) * rx) / den;
        if (t <= 1e-6 || t >= 1 - 1e-6 || u <= 1e-6 || u >= 1 - 1e-6) return null;
        return { x: a.x + t * rx, y: a.y + t * ry };
      };
      // fonts draw joints as overlapping strokes in one contour; earcut carves those overlaps out.
      // resolve each self-intersection by keeping the larger loop.
      const resolveOverlaps = (pts) => {
        let guard = 0, changed = true;
        while (changed && guard++ < 24) {
          changed = false;
          const n = pts.length;
          outer:
          for (let i = 0; i < n; i++) {
            for (let j = i + 2; j < n; j++) {
              if (i === 0 && j === n - 1) continue;
              const P = segInt(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n]);
              if (P) {
                const loop = pts.slice(i + 1, j + 1).concat([P]);
                const keep = pts.slice(0, i + 1).concat([P], pts.slice(j + 1));
                pts = Math.abs(polyArea(loop)) > Math.abs(polyArea(keep)) ? loop : keep;
                changed = true; break outer;
              }
            }
          }
        }
        return pts;
      };
      const polys = contours.map((c) => resolveOverlaps(dedupe(c.getPoints(32))));
      const inPoly = (p, poly) => {
        let inside = false;
        for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          const a = poly[i], b = poly[j];
          if ((a.y > p.y) !== (b.y > p.y) && p.x < (b.x - a.x) * (p.y - a.y) / (b.y - a.y) + a.x) inside = !inside;
        }
        return inside;
      };
      const depthOf = contours.map((c, i) => {
        let d = 0;
        contours.forEach((o, j) => { if (j !== i && inPoly(polys[i][0], polys[j])) d++; });
        return d;
      });
      const solids = [];
      contours.forEach((c, i) => {
        if (depthOf[i] % 2 === 0) { const s = new THREE.Shape(polys[i]); solids.push({ s, i }); }
      });
      contours.forEach((c, i) => {
        if (depthOf[i] % 2 === 1) {
          let best = null, bestD = -1;
          solids.forEach((sol) => { if (inPoly(polys[i][0], polys[sol.i]) && depthOf[sol.i] > bestD) { bestD = depthOf[sol.i]; best = sol; } });
          if (best) { best.s.holes.push(new THREE.Path(polys[i])); }
        }
      });
      return solids.map((o) => o.s);
    };

    // logo fourni en OBJ (attribut obj="…") : géométrie d'origine telle quelle (faces triangulées, normales à arêtes vives)
    const objToGeometry = async (txt) => {
      const { toCreasedNormals } = await import('https://esm.sh/three@0.169.0/examples/jsm/utils/BufferGeometryUtils.js');
      const V = [], pos = [];
      for (const line of txt.split('\n')) {
        const t = line.trim().split(/\s+/);
        if (t[0] === 'v') V.push(new THREE.Vector3(+t[1], +t[2], +t[3]));
        else if (t[0] === 'f') {
          const f = t.slice(1).map((x) => parseInt(x, 10)).map((i) => V[i < 0 ? V.length + i : i - 1]);
          let tris;
          if (f.length <= 4) tris = f.length === 3 ? [[0, 1, 2]] : [[0, 1, 2], [0, 2, 3]];
          else {
            // n-gone plan : projection sur son plan dominant puis earcut
            const n = new THREE.Vector3();
            for (let i = 0; i < f.length; i++) { const p = f[i], q = f[(i + 1) % f.length]; n.x += (p.y - q.y) * (p.z + q.z); n.y += (p.z - q.z) * (p.x + q.x); n.z += (p.x - q.x) * (p.y + q.y); }
            const ax = Math.abs(n.x), ay = Math.abs(n.y), az = Math.abs(n.z);
            const pr = az >= ax && az >= ay ? (p) => new THREE.Vector2(p.x, p.y) : ax >= ay ? (p) => new THREE.Vector2(p.y, p.z) : (p) => new THREE.Vector2(p.z, p.x);
            const pts = f.map(pr);
            const flip = THREE.ShapeUtils.isClockWise(pts) !== ((az >= ax && az >= ay ? n.z : ax >= ay ? n.x : n.y) < 0);
            tris = THREE.ShapeUtils.triangulateShape(pts, []).map((tr) => (flip ? [tr[0], tr[2], tr[1]] : tr));
          }
          tris.forEach((tr) => tr.forEach((k) => pos.push(f[k].x, f[k].y, f[k].z)));
        }
      }
      let g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g = toCreasedNormals(g, Math.PI / 6);
      return g;
    };
    // contour de la face avant de l'OBJ (arêtes de bord des faces à z max) + profondeur d'origine
    const objToContours = (txt) => {
      const V = [], faces = [];
      for (const line of txt.split('\n')) {
        const t = line.trim().split(/\s+/);
        if (t[0] === 'v') V.push([+t[1], +t[2], +t[3]]);
        else if (t[0] === 'f') faces.push(t.slice(1).map((x) => parseInt(x, 10)).map((i) => (i < 0 ? V.length + i : i - 1)));
      }
      let zMax = -Infinity, zMin = Infinity; V.forEach((v) => { zMax = Math.max(zMax, v[2]); zMin = Math.min(zMin, v[2]); });
      const key = (i) => V[i][0].toFixed(4) + ',' + V[i][1].toFixed(4);
      const edges = new Map();
      faces.forEach((f) => {
        if (!f.every((i) => Math.abs(V[i][2] - zMax) < 1e-4)) return;
        for (let k = 0; k < f.length; k++) {
          const a = key(f[k]), b = key(f[(k + 1) % f.length]);
          if (a === b) continue;
          const id = a < b ? a + '|' + b : b + '|' + a;
          const e = edges.get(id); if (e) e.n++; else edges.set(id, { a, b, n: 1 });
        }
      });
      const adj = new Map();
      edges.forEach((e) => { if (e.n !== 1) return; (adj.get(e.a) || adj.set(e.a, []).get(e.a)).push(e.b); (adj.get(e.b) || adj.set(e.b, []).get(e.b)).push(e.a); });
      const used = new Set(), loops = [];
      adj.forEach((_, start) => {
        if (used.has(start)) return;
        const loop = []; let prev = null, cur = start;
        while (cur && !used.has(cur)) { used.add(cur); loop.push(cur); const nx = (adj.get(cur) || []).find((n) => n !== prev && !used.has(n)); prev = cur; cur = nx; }
        if (loop.length > 2) loops.push(loop.map((k) => { const [x, y] = k.split(',').map(Number); return new THREE.Vector2(x, y); }));
      });
      return loops.length ? { loops, depth: zMax - zMin } : null;
    };
    let objGeom = null, objC = null;
    const objUrl = host.getAttribute('obj');
    if (objUrl) {
      try { const txt = await (await fetch(objUrl)).text(); objC = objToContours(txt); if (!objC) objGeom = await objToGeometry(txt); }
      catch (e) { console.warn('[nuee-3d] OBJ failed, using font', e); objGeom = null; objC = null; }
    }
    window.__nueeObj = !!(objGeom || objC);

    let sweepMesh = null;
    let group = null, baseY = 0, baseScale = 1;    const build = () => {
      if (group) { scene.remove(group); group.traverse((o) => o.geometry && o.geometry.dispose()); }
      group = new THREE.Group();
      const size = 100;
      let tg;
      if (objC) {
        // forme d'origine (contour + épaisseur du fichier) avec un léger biseau
        let ty0 = Infinity, ty1 = -Infinity;
        textContours(word, size).forEach((c) => c.getPoints(8).forEach((p) => { ty0 = Math.min(ty0, p.y); ty1 = Math.max(ty1, p.y); }));
        let x0 = Infinity, y0 = Infinity, y1 = -Infinity;
        objC.loops.forEach((l) => l.forEach((p) => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }));
        const k = (ty1 - ty0) / (y1 - y0);
        const bs = size * 0.018, bt = size * 0.022;
        // subdivision : les tronçons courbes entre deux angles vifs sont lissés en spline, les angles restent nets
        const smooth = (pts) => {
          const n = pts.length, corner = pts.map((p, i) => {
            const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
            const u = new THREE.Vector2().subVectors(p, a).normalize(), w = new THREE.Vector2().subVectors(b, p).normalize();
            return Math.acos(Math.max(-1, Math.min(1, u.dot(w)))) > 0.6;
          });
          let s0 = corner.indexOf(true); if (s0 < 0) s0 = 0;
          const out = [], ring = pts.slice(s0).concat(pts.slice(0, s0)), cr = corner.slice(s0).concat(corner.slice(0, s0));
          let run = [ring[0]];
          const flush = () => {
            if (run.length > 2) { const sc = new THREE.SplineCurve(run); out.push(...sc.getPoints((run.length - 1) * 4).slice(0, -1)); }
            else out.push(...run.slice(0, -1));
          };
          for (let i = 1; i <= n; i++) { const p = ring[i % n]; run.push(p); if (i === n || cr[i % n]) { flush(); run = [p]; } }
          return out;
        };
        const paths = objC.loops.map((l) => { const pts = smooth(l.map((v) => new THREE.Vector2((v.x - x0) * k, (v.y - y0) * k + ty0))); const p = new THREE.Path(); pts.forEach((v, i) => (i ? p.lineTo(v.x, v.y) : p.moveTo(v.x, v.y))); p.closePath(); return p; });
        tg = new THREE.ExtrudeGeometry(fixShapes(paths), {
          curveSegments: 1, depth: Math.max(size * 0.04, objC.depth * k - 2 * bt),
          bevelEnabled: true, bevelThickness: bt, bevelSize: bs, bevelOffset: -bs, bevelSegments: 8
        });
      } else if (objGeom) {
        // même hauteur que le mot dessiné avec la fonte → cadrage inchangé
        let ty0 = Infinity, ty1 = -Infinity;
        textContours(word, size).forEach((c) => c.getPoints(8).forEach((p) => { ty0 = Math.min(ty0, p.y); ty1 = Math.max(ty1, p.y); }));
        tg = objGeom.clone(); tg.computeBoundingBox();
        const k = (ty1 - ty0) / (tg.boundingBox.max.y - tg.boundingBox.min.y);
        tg.scale(k, k, k);
      } else {
        tg = new THREE.ExtrudeGeometry(fixShapes(textContours(word, size)), {
          curveSegments: 24, depth: size * 0.16,
          bevelEnabled: true, bevelThickness: size * 0.045, bevelSize: size * 0.038,
          bevelOffset: 0, bevelSegments: 10
        });
      }
      tg.computeBoundingBox();
      const b = tg.boundingBox;
      const tw = b.max.x - b.min.x, th = b.max.y - b.min.y, td = b.max.z - b.min.z;
      tg.translate(-(b.min.x + tw / 2), -(b.min.y + th / 2), -(b.min.z + td / 2));
      const mesh = new THREE.Mesh(tg, glassMat);
      const scale = solo ? Math.min((W * 0.28) / tw, (H * 0.28) / th) : Math.min((W * 1.0) / tw, (H * 0.52) / th);
      group.add(mesh);
      baseScale = scale;
      if (!solo) document.documentElement.style.setProperty('--nuee-3d-w', Math.round(tw * scale) + 'px');
      group.scale.setScalar(scale);
      if (solo) {
        group.position.y = baseY = 0;
      } else {
        // écrans hauts/étroits : le mot remonte pour ne pas rester collé au bas
        const tallK = W < 760 ? 0 : Math.max(0, Math.min(1, (H / W - 0.9) / 1.2));
        group.position.y = baseY = -H / 2 + (th * scale) * 0.34 + tallK * H * 0.2;
      }
      sweepMesh = null;
      scene.add(group);
    };
    build();

    // pointer tilt + gentle idle sway
    let px = 0, py = 0, cx = 0, cy = 0;
    const onMove = (e) => {
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const ro = new ResizeObserver(() => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h || (w === W && h === H)) return;
      W = w; H = h;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.position.z = camZ();
      camera.updateProjectionMatrix();
      fitBg();
      build();
    });
    ro.observe(host);

    // intro shine: additive diagonal band swept across the letters themselves
    const sweepMat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
      uniforms: { uX: { value: -1e4 }, uW: { value: 60 }, uI: { value: 0 } },
      vertexShader: 'varying vec3 vPos; varying vec3 vNorm; void main(){ vPos = position; vNorm = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform float uX; uniform float uW; uniform float uI; varying vec3 vPos; varying vec3 vNorm;\nvoid main(){ float d = abs((vPos.x + vPos.y * 0.55) - uX); float band = smoothstep(uW, 0.0, d); float core = smoothstep(uW*0.35, 0.0, d); float fresnel = 0.55 + 0.45 * pow(1.0 - abs(vNorm.z), 1.5); vec3 col = mix(vec3(1.0,0.92,0.97), vec3(1.0), core); gl_FragColor = vec4(col, (band*0.55 + core*0.45) * uI * fresnel); }'
    });


    let slowMs = 33, slowN = 0, raf, t0 = performance.now(), lastBg = -1, lastDraw = 0, lastSig = '';
    let visible = true;
    const vio = new IntersectionObserver((e) => { visible = e[0].isIntersecting; }, { rootMargin: '80px 0px' });
    vio.observe(host);
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      const bw = host.clientWidth, bh = host.clientHeight;
      if (bw && bh && (bw !== W || bh !== H)) {
        W = bw; H = bh;
        renderer.setPixelRatio(__DPR);
        renderer.setSize(W, H, false);
        camera.aspect = W / H;
        camera.position.z = camZ();
        camera.updateProjectionMatrix();
        fitBg();
        build();
      }
      if (!visible || document.hidden) return;
      if (__LOW && !spinOnce && now - lastDraw < 31) return;
      if (__LOW && !spinOnce && lastDraw && now - lastDraw < 250) {
        slowMs += (now - lastDraw - slowMs) * 0.05;
        if (++slowN > 60 && slowMs > 55 && __DPR > 1.2) { __DPR *= 0.8; slowN = 0; slowMs = 33; renderer.setPixelRatio(__DPR); }
      }
      lastDraw = now;
      const tReal = (now - t0) / 1000;
      const t = (__REDUCED && !spinOnce) ? Math.min(tReal, 0.01) : tReal;
      cx += (px - cx) * 0.04;
      cy += (py - cy) * 0.04;
      if (spinOnce && !host.__ready) {
        host.__ready = true;
        host.dispatchEvent(new CustomEvent('nuee-ready', { bubbles: true }));
      }
      if (group && spinOnce) {
        // un tour complet sur l'axe Y, puis arrêt face caméra
        const k = Math.max(0, Math.min(1, t / 1.2));

        const e2 = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        group.rotation.y = e2 * Math.PI * 2;
        group.rotation.x = 0;
        group.position.y = baseY;
        group.scale.setScalar(baseScale);
      } else if (group) {
        group.rotation.y = Math.sin(t * 0.25) * 0.035 + cx * 0.08;
        group.rotation.x = Math.cos(t * 0.2) * 0.02 - cy * 0.05;
        // scroll-driven zoom: the word pushes toward the viewer as the hero leaves
        const heroEl2 = document.querySelector('[data-hero]');
        const hh = (heroEl2 && heroEl2.clientHeight) || window.innerHeight;
        const sp = Math.max(0, Math.min(1, (window.scrollY || 0) / hh));
        group.scale.setScalar(baseScale * (1 + sp * 0.55));
        group.position.y = baseY + Math.sin(t * 0.35) * H * 0.005 - sp * H * 0.12;
      }
      swirlTex.offset.x = t * 0.004;
      // sweep runs from t=0.5s to 1.3s
      const st = (t - 0.5) / 0.8;
      if (st >= 0 && st <= 1 && group) {
        if (!sweepMesh) {
          const m = group.children[0];
          sweepMesh = new THREE.Mesh(m.geometry, sweepMat);
          sweepMesh.renderOrder = 2;
          group.add(sweepMesh);
        }
        const ease = st * st * (3 - 2 * st);
        const b = sweepMesh.geometry.boundingBox;
        const span = (b.max.x - b.min.x) * 0.75 + (b.max.y - b.min.y);
        sweepMat.uniforms.uX.value = -span / 2 + ease * span;
        sweepMat.uniforms.uW.value = (b.max.y - b.min.y) * 0.85;
        sweepMat.uniforms.uI.value = Math.sin(Math.PI * st);
      } else if (sweepMesh) { sweepMat.uniforms.uI.value = 0; }
      if (t - lastBg > 0.066) { drawBg(t * 0.9); lastBg = t; }
      if (__REDUCED && !spinOnce) {
        const sig = [group && group.scale.x.toFixed(3), cx.toFixed(3), cy.toFixed(3), W, H].join('|');
        if (sig === lastSig) return; lastSig = sig;
      }
      renderer.render(scene, camera);
    };
    raf = requestAnimationFrame(tick);
    host.__sweepAt = (s) => { t0 = performance.now() - (0.5 + s * 0.8) * 1000; };

    host._stop = () => {
      cancelAnimationFrame(raf);
      vio.disconnect();
      ro.disconnect();
      envRT.dispose(); pmrem.dispose();
      window.removeEventListener('pointermove', onMove);
      renderer.dispose(); try { renderer.forceContextLoss(); } catch (_) {}
    };
  }

  if (!customElements.get('nuee-3d')) customElements.define('nuee-3d', Nuee3D);
})();
