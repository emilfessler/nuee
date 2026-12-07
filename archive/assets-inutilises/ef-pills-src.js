// Real 3D pills — three.js rendering on top of a Matter.js rigid-body world
import * as THREE from 'three';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const M = window.Matter;
const layer = document.getElementById('chips');
const heroEl = document.querySelector('.lede');
if (layer && heroEl && M) {
  const LABELS = ['Graphic Design', 'Motion Design', 'Webdesign', 'Branding', 'Video Production'];
  const PORTRAIT = 'https://framerusercontent.com/images/AdyMSfKoDefByrl5A00TqMOow1w.png';
  const FONT_URL = 'https://unpkg.com/three@0.160.0/examples/fonts/helvetiker_bold.typeface.json';

  layer.innerHTML = '';
  const canvas = document.createElement('canvas');
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
  layer.appendChild(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  } catch (e) { layer.style.display = 'none'; }

  if (renderer) {
    let W = layer.clientWidth, H = layer.clientHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1 : 1.5));
    renderer.setSize(W, H, false);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    // holographic pastel environment: equirect gradient with warm/cool streaks
    const envTex = (() => {
      // dichroic film environment: rainbow bands everywhere, thin dark separators
      const cv = document.createElement('canvas');
      cv.width = 1024; cv.height = 512;
      const ctx = cv.getContext('2d');
      const bands = ['#ff2f8a', '#ff7a1a', '#ffe14d', '#25b8ff', '#2a4bff', '#8a3dff'];
      const g = ctx.createLinearGradient(0, 0, 0, 512);
      bands.forEach((c, i) => g.addColorStop(i / (bands.length - 1), c));
      ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
      // diagonal white glints + black bands for chrome contrast
      ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff';
      ctx.save(); ctx.translate(512, 256); ctx.rotate(-0.35);
      ctx.fillRect(-700, -180, 1400, 46); ctx.fillRect(-700, 90, 1400, 30);
      ctx.restore();
      ctx.fillStyle = '#05060f';
      ctx.save(); ctx.translate(512, 256); ctx.rotate(-0.35);
      ctx.fillRect(-700, -110, 1400, 34); ctx.fillRect(-700, 10, 1400, 40);
      ctx.restore(); ctx.globalAlpha = 1;
      const t = new THREE.CanvasTexture(cv);
      t.mapping = THREE.EquirectangularReflectionMapping;
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    })();
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    pmrem.dispose();
    const FOV = 26;
    const camera = new THREE.PerspectiveCamera(FOV, W / H, 1, 8000);
    const camZ = () => (H / 2) / Math.tan((FOV * Math.PI) / 360);
    camera.position.set(0, 0, camZ());

    scene.add(new THREE.HemisphereLight(0xfffdf8, 0xd6d9e2, 0.72));
    const key = new THREE.DirectionalLight(0xfff3e4, 0.95);
    key.position.set(0, 760, 90);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.radius = 26;
    key.shadow.bias = -0.0012;
    const sc = key.shadow.camera;
    sc.left = -900; sc.right = 900; sc.top = 700; sc.bottom = -700; sc.near = 1; sc.far = 2600;
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xe4ebff, 0.22);
    fill.position.set(340, -100, 320);
    scene.add(fill);
    const rim = new THREE.DirectionalLight(0xffffff, 0.18);
    rim.position.set(60, 120, -420);
    scene.add(rim);

    const backCatch = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShadowMaterial({ opacity: 0.025 }));
    backCatch.position.z = -110;
    backCatch.receiveShadow = true;
    scene.add(backCatch);
    let floorCatch = null;
    const buildFloor = () => {
      if (floorCatch) { scene.remove(floorCatch); floorCatch.geometry.dispose(); }
      floorCatch = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.4, 900), new THREE.ShadowMaterial({ opacity: 0.09 }));
      floorCatch.rotation.x = -Math.PI / 2;
      floorCatch.position.y = -H / 2 + 0.5;
      floorCatch.receiveShadow = true;
      scene.add(floorCatch);
    };
    buildFloor();

    // ---------- materials ----------
    const THICK = 20;
    const noiseTex = (() => {
      const s = 256, cv = document.createElement('canvas');
      cv.width = cv.height = s;
      const ctx = cv.getContext('2d');
      const img = ctx.createImageData(s, s);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 90 + Math.random() * 55;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(3, 3);
      return t;
    })();
    // smooth blobby gradient texture: drives thin-film thickness -> soft rainbow washes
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
    // candy-glass: saturated tinted glass — deep transmission, glossy skin, colored edges
    const glass = (hex, opts = {}) => {
      // dichroic holographic glass: clear body, intense thin-film rainbow fringes
      const m = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, metalness: 0.85, roughness: opts.rough ?? 0.06,
        transparent: true, opacity: opts.alpha ?? 0.82,
        envMapIntensity: opts.env ?? 2.4,
        clearcoat: 1, clearcoatRoughness: 0.04, specularIntensity: 1.4,
        iridescence: 1, iridescenceIOR: 2.0,
        iridescenceThicknessMap: swirlTex,
        side: THREE.FrontSide
      });
      m.iridescenceThicknessRange = [100, 1600];
      return m;
    };
    const faceMat = new THREE.MeshStandardMaterial({
      color: 0xefeeea, roughness: 0.5, roughnessMap: noiseTex, metalness: 0, envMapIntensity: 0.85
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e1db, roughness: 0.58, roughnessMap: noiseTex, metalness: 0, envMapIntensity: 0.75
    });
    const textMat = new THREE.MeshStandardMaterial({
      color: 0x232327, roughness: 0.42, roughnessMap: noiseTex, metalness: 0, envMapIntensity: 0.9
    });
    const accentEdge = new THREE.MeshStandardMaterial({
      color: 0x31b78f, roughness: 0.48, roughnessMap: noiseTex, metalness: 0, envMapIntensity: 0.85
    });

    const roundedShape = (w, h, r) => {
      const s = new THREE.Shape();
      const x = -w / 2, y = -h / 2;
      s.moveTo(x + r, y);
      s.lineTo(x + w - r, y);
      s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
      s.lineTo(x + w, y + h - r);
      s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
      s.lineTo(x + r, y + h);
      s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
      s.lineTo(x, y + r);
      s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
      return s;
    };
    const extrude = (shape) => {
      const g = new THREE.ExtrudeGeometry(shape, {
        depth: 6, bevelEnabled: true, bevelThickness: 9.5, bevelSize: 8,
        bevelSegments: 26, curveSegments: 48
      });
      g.center();
      return g;
    };

    // ---------- Matter world ----------
    const engine = M.Engine.create();
    engine.gravity.y = 1.35;
    engine.positionIterations = 10;
    engine.velocityIterations = 8;
    const world = engine.world;
    const SOLID = { restitution: 0.18, friction: 0.42, frictionStatic: 0.7, frictionAir: 0.012, density: 0.001 };

    let walls = [];
    const buildWalls = () => {
      walls.forEach((w) => M.Composite.remove(world, w));
      const t = 400;
      walls = [
        M.Bodies.rectangle(W / 2, H + t / 2, W * 4, t, { isStatic: true, friction: 0.6, restitution: 0.1 }),
        M.Bodies.rectangle(-t / 2, H / 2 - 2500, t, 9000, { isStatic: true }),
        M.Bodies.rectangle(W + t / 2, H / 2 - 2500, t, 9000, { isStatic: true })
      ];
      M.Composite.add(world, walls);
    };
    buildWalls();

    const items = [];           // {body, mesh, w, h}
    const byId = new Map();
    let pillCount = 0;

    const register = (body, mesh, w, h) => {
      const it = { body, mesh, w, h, ry: 0, rx: 0 };
      items.push(it);
      byId.set(body.id, it);
      M.Composite.add(world, body);
      scene.add(mesh);
      return it;
    };

    // ---------- solids ----------
    const START = [[0.76], [0.88], [0.74], [0.86], [0.7]];
    const buildPills = (font) => {
      const size = Math.max(15, Math.min(21, W * 0.015));
      LABELS.forEach((label, i) => {
        const tg = new TextGeometry(label, {
          font, size, height: 1.1, curveSegments: 6,
          bevelEnabled: true, bevelThickness: 0.35, bevelSize: 0.25, bevelSegments: 2
        });
        tg.computeBoundingBox();
        const tb = tg.boundingBox;
        const tw = tb.max.x - tb.min.x, th = tb.max.y - tb.min.y;
        tg.translate(-(tb.min.x + tw / 2), -(tb.min.y + th / 2), 0);

        const w = Math.round(tw + size * 3);
        const h = Math.round(size * 2.7);
        const TINTS = [
          ['#ff3d20', '#f0f1f4'], ['#e3d400', '#f0f1f4'], ['#8a2be2', '#f0f1f4']
        ];
        const [tintA, tintB] = TINTS[i % TINTS.length];
        const ca = new THREE.Color(tintA), cb = new THREE.Color(tintB);
        const geo = extrude(roundedShape(w, h, h / 2));
        const pos = geo.attributes.position;
        const vcols = new Float32Array(pos.count * 3);
        for (let vi = 0; vi < pos.count; vi++) {
          const t = Math.min(1, Math.max(0, 0.5 - pos.getY(vi) / h));   // top = tinted, bottom = smoked glass
          const cc = ca.clone().lerp(cb, t * t * (3 - 2 * t));           // smooth vertical fade
          vcols[vi * 3] = cc.r; vcols[vi * 3 + 1] = cc.g; vcols[vi * 3 + 2] = cc.b;
        }
        geo.setAttribute('color', new THREE.BufferAttribute(vcols, 3));
        const pillGlass = glass(0xffffff);
        const body3 = new THREE.Mesh(geo, pillGlass);
        body3.castShadow = true;
        // debossed lettering: carved shade of the pill's own tint + top inner-shadow pass
        const carveMat = new THREE.MeshStandardMaterial({
          color: 0x5c5c66, roughness: 0.55, metalness: 0, envMapIntensity: 0.4
        });
        const text = new THREE.Mesh(tg, carveMat);
        text.position.z = 6;   // embedded inside the glass body — seen through the frosted surface
        body3.add(text);

        const mb = M.Bodies.rectangle(START[i][0] * W, -h - 60 - i * 130, w, h,
          { ...SOLID, chamfer: { radius: h / 2 - 1 } });
        M.Body.setAngularVelocity(mb, (Math.random() - 0.5) * 0.06);
        register(mb, body3, w, h);
      });

      // portrait disc
      {
        const d = Math.max(84, Math.min(110, W * 0.08));
        const geo = new THREE.CylinderGeometry(d / 2, d / 2, THICK, 72, 1, false);
        geo.rotateX(Math.PI / 2);
        const tex = new THREE.TextureLoader().load(PORTRAIT, (t) => { t.colorSpace = THREE.SRGBColorSpace; });
        const disc = new THREE.Mesh(geo, [
          glass(0x21c795, { att: 36, trans: 0.8 }),
          new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, roughnessMap: noiseTex, metalness: 0, envMapIntensity: 0.8 }),
          new THREE.MeshStandardMaterial({ color: 0x27a583, roughness: 0.52, roughnessMap: noiseTex, envMapIntensity: 0.8 })
        ]);
        disc.castShadow = true;
        const mb = M.Bodies.circle(0.8 * W, -d - 60 - 5 * 130, d / 2, { ...SOLID, friction: 0.3 });
        register(mb, disc, d, d);
      }

      // smiley ball: dichroic glass sphere with tubular face features
      {
        const d = Math.max(90, Math.min(120, W * 0.085));
        const r = d / 2;
        const ball = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), glass(0xffffff));
        ball.castShadow = true;
        // face relief in the same dichroic glass as the ball
        const faceGlass = glass(0xffffff, { env: 3.2 });
        // eyes: oval studs (flattened ellipsoids — smooth by construction)
        [-0.36, 0.36].forEach((ex) => {
          const eye = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 24, 18), faceGlass);
          eye.scale.set(0.85, 1.9, 0.45);
          eye.position.set(ex * r, r * 0.32, r * 0.95);
          ball.add(eye);
        });
        // smile: tube along a wide arc + upturned club ends (classic acid smiley)
        const a0 = Math.PI * 1.12, a1 = Math.PI * 1.88;   // lower arc, opening upward
        const SR = r * 0.55, pts = [];
        for (let k = 0; k <= 40; k++) {
          const a = a0 + (a1 - a0) * (k / 40);
          pts.push(new THREE.Vector3(Math.cos(a) * SR, Math.sin(a) * SR + r * 0.1, 0));
        }
        const smile = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, r * 0.085, 12, false), faceGlass);
        smile.position.z = r * 0.95;
        ball.add(smile);
        // club ends: small flattened balls angled outward-up at the arc tips
        [a0, a1].forEach((a) => {
          const tip = new THREE.Mesh(new THREE.SphereGeometry(r * 0.13, 20, 16), faceGlass);
          tip.scale.set(1.25, 0.85, 0.5);
          tip.rotation.z = a + Math.PI / 2;
          tip.position.set(Math.cos(a) * SR * 1.04, Math.sin(a) * SR * 1.04 + r * 0.16, r * 0.95);
          ball.add(tip);
        });
        const mb = M.Bodies.circle(0.35 * W, -d - 60 - 6 * 130, r, { ...SOLID, restitution: 0.35, friction: 0.25 });
        M.Body.setAngularVelocity(mb, (Math.random() - 0.5) * 0.08);
        register(mb, ball, d, d);
      }

      // "esc." keycap: tapered frustum with rounded corners, clear dichroic glass
      {
        const K = Math.max(76, Math.min(100, W * 0.075));
        const kgeo = new THREE.ExtrudeGeometry(roundedShape(K, K, K * 0.16), {
          depth: K * 0.42, bevelEnabled: true, bevelThickness: K * 0.07,
          bevelSize: K * 0.06, bevelSegments: 8, curveSegments: 24
        });
        kgeo.computeBoundingBox();
        const zMin = kgeo.boundingBox.min.z, zMax = kgeo.boundingBox.max.z;
        const kp = kgeo.attributes.position;
        for (let vi = 0; vi < kp.count; vi++) {
          const tz = (kp.getZ(vi) - zMin) / (zMax - zMin);
          const s = 1 - 0.32 * tz;   // keycap taper: top face smaller
          kp.setX(vi, kp.getX(vi) * s);
          kp.setY(vi, kp.getY(vi) * s);
        }
        kgeo.computeVertexNormals();
        kgeo.center();
        const cap = new THREE.Mesh(kgeo, glass(0xffffff));
        cap.castShadow = true;
        // printed white "esc." on the top face
        const eg = new TextGeometry('esc.', {
          font, size: K * 0.17, height: 0.8, curveSegments: 6, bevelEnabled: false
        });
        eg.computeBoundingBox();
        const eb = eg.boundingBox;
        eg.translate(-(eb.min.x + (eb.max.x - eb.min.x) / 2), -(eb.min.y + (eb.max.y - eb.min.y) / 2), 0);
        const esc = new THREE.Mesh(eg, new THREE.MeshBasicMaterial({ color: 0xffffff }));
        esc.position.z = K * 0.42 / 2 + K * 0.07 + 0.6;
        cap.add(esc);
        const mb = M.Bodies.rectangle(0.55 * W, -K - 60 - 7 * 130, K, K,
          { ...SOLID, chamfer: { radius: K * 0.15 } });
        M.Body.setAngularVelocity(mb, (Math.random() - 0.5) * 0.07);
        register(mb, cap, K, K);
      }

      // swiss cross + easing curve symbol
      {
        // Swiss cross: extruded plus shape, signal red
        const A = 70;                        // full arm span (+20%)
        const t3 = A / 3;                    // bar thickness
        const s = new THREE.Shape();
        const h3 = A / 2, q = t3 / 2;
        s.moveTo(-q, -h3); s.lineTo(q, -h3); s.lineTo(q, -q); s.lineTo(h3, -q);
        s.lineTo(h3, q); s.lineTo(q, q); s.lineTo(q, h3); s.lineTo(-q, h3);
        s.lineTo(-q, q); s.lineTo(-h3, q); s.lineTo(-h3, -q); s.lineTo(-q, -q);
        s.closePath();
        const cg = new THREE.ExtrudeGeometry(s, {
          depth: THICK * 0.8, bevelEnabled: true, bevelThickness: 2.2, bevelSize: 2,
          bevelSegments: 5, curveSegments: 4
        });
        cg.center();
        const crossMat = glass(0xe0281a, { att: 40, irid: 0.15 });
        const cross = new THREE.Mesh(cg, crossMat);
        cross.castShadow = true;
        const cw = A + 8;
        const cb2 = M.Body.create({
          parts: [
            M.Bodies.rectangle(0, 0, t3, A, SOLID),
            M.Bodies.rectangle(0, 0, A, t3, SOLID)
          ],
          ...SOLID
        });
        M.Body.setPosition(cb2, { x: 0.55 * W, y: -cw - 60 - 8 * 130 });
        M.Body.setAngularVelocity(cb2, (Math.random() - 0.5) * 0.08);
        register(cb2, cross, cw, cw);

        // easing symbol: a small rounded tile carrying an extruded ease-in-out S-curve
        const TW = 92, TH = 92, TR = 18;
        const tileGeo = extrude(roundedShape(TW, TH, TR));
        const tileGlass = glass(0x2438e6, { att: 60, thick: 30 });
        const tile = new THREE.Mesh(tileGeo, tileGlass);
        tile.castShadow = true;
        // cubic-bezier(.65,0,.35,1) drawn as a tube
        const m2 = 30;
        const p0 = new THREE.Vector2(-m2, -m2), p3 = new THREE.Vector2(m2, m2);
        const c1 = new THREE.Vector2(-m2 + 0.65 * 2 * m2, -m2), c2 = new THREE.Vector2(-m2 + 0.35 * 2 * m2, m2);
        const curvePts = [];
        for (let i2 = 0; i2 <= 32; i2++) {
          const u = i2 / 32, v = 1 - u;
          curvePts.push(new THREE.Vector3(
            v * v * v * p0.x + 3 * v * v * u * c1.x + 3 * v * u * u * c2.x + u * u * u * p3.x,
            v * v * v * p0.y + 3 * v * v * u * c1.y + 3 * v * u * u * c2.y + u * u * u * p3.y,
            0));
        }
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curvePts), 48, 3.2, 12, false),
          glass(0x7ed321, { att: 30, trans: 0.7, thick: 8 }));
        tube.position.z = THICK / 2 + 2.2;
        tube.castShadow = true;
        tile.add(tube);
        const endMat = glass(0xf5d327, { att: 22, trans: 0.7, thick: 10 });
        [[p0.x, p0.y], [p3.x, p3.y]].forEach(([ex, ey]) => {
          const dot = new THREE.Mesh(new THREE.SphereGeometry(5, 16, 12), endMat);
          dot.position.set(ex, ey, THICK / 2 + 2.2);
          dot.castShadow = true;
          tile.add(dot);
        });
        const tb2 = M.Bodies.rectangle(0.68 * W, -TH - 60 - 9 * 130, TW, TH, { ...SOLID, chamfer: { radius: TR } });
        M.Body.setAngularVelocity(tb2, (Math.random() - 0.5) * 0.06);
        register(tb2, tile, TW, TH);
      }

      // pixel cursors
      {
        const MAP = [
          'X...........','XX..........','X.X.........','X..X........','X...X.......',
          'X....X......','X.....X.....','X......X....','X.......X...','X........X..',
          'X.....XXXXX.','X..X..X.....','X.X.X..X....','XX..X..X....','X....X..X...',
          '.....X..X...','......XX....'
        ];
        const PX = 5.5;
        const cols = MAP[0].length, rows = MAP.length;
        [{ mat: glass(0x3a3a46, { att: 34, trans: 0.75 }), sx: 0.62, drop: 6 },
         { mat: glass(0x21c795, { att: 42 }), sx: 0.9, drop: 7 }
        ].forEach(({ mat, sx, drop }) => {
          const parts = [];
          MAP.forEach((row, ry2) => {
            [...row].forEach((c, cx) => {
              if (c !== 'X') return;
              const g = new THREE.BoxGeometry(PX, PX, PX * 2.4);
              g.translate((cx - cols / 2 + 0.5) * PX, (rows / 2 - ry2 - 0.5) * PX, 0);
              parts.push(g);
            });
          });
          const m = new THREE.Mesh(mergeGeometries(parts), mat);
          m.castShadow = true;
          const w = cols * PX, hh = rows * PX;
          // physics silhouette: the arrow's convex hull (y down in Matter space)
          const S2 = PX / (19 / rows) * 0; void S2;
          const k = hh / 19;
          const verts = [[0, 0], [13 * k * (12 / 13), 11.7 * k], [10 * k, 18 * k], [7.5 * k, 19 * k], [0, 16.5 * k]]
            .map(([x, y]) => ({ x: x - w * 0.31, y: y - hh / 2 }));
          const mb = M.Bodies.fromVertices(sx * W, -hh - 60 - drop * 130, [verts],
            { ...SOLID, friction: 0.5 }, true) ||
            M.Bodies.rectangle(sx * W, -hh - 60 - drop * 130, w * 0.62, hh * 0.9, SOLID);
          M.Body.setAngularVelocity(mb, (Math.random() - 0.5) * 0.08);
          register(mb, m, w, hh);
        });
      }

      // retro rocket: glass body + nose cone + fins + porthole
      {
        const RH = 120;                    // body height
        const RW = RH * 0.42;              // body diameter
        const rocket = new THREE.Group();
        // body: lathe capsule-ish profile
        const prof = [];
        for (let i2 = 0; i2 <= 20; i2++) {
          const t = i2 / 20;                       // 0 bottom -> 1 top
          const y = (t - 0.5) * RH * 0.62;
          const rr = (RW / 2) * (0.86 + 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
          prof.push(new THREE.Vector2(Math.max(2, rr), y));
        }
        const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 32), glass(0xffffff));
        body.castShadow = true;
        rocket.add(body);
        // nose cone, signal red
        const noseMat = glass(0xe0281a, { att: 40, irid: 0.15 });
        const nose = new THREE.Mesh(new THREE.ConeGeometry(RW * 0.44, RH * 0.34, 32), noseMat);
        nose.position.y = RH * 0.62 / 2 + RH * 0.34 / 2 - 2;
        nose.castShadow = true;
        rocket.add(nose);
        // 3 fins around the base, same red
        const finShape = new THREE.Shape();
        finShape.moveTo(0, 0); finShape.lineTo(RW * 0.42, -RH * 0.16);
        finShape.quadraticCurveTo(RW * 0.5, -RH * 0.3, RW * 0.3, -RH * 0.32);
        finShape.lineTo(0, -RH * 0.24); finShape.closePath();
        const finGeo = new THREE.ExtrudeGeometry(finShape, {
          depth: 5, bevelEnabled: true, bevelThickness: 1.6, bevelSize: 1.4, bevelSegments: 3
        });
        for (let fi = 0; fi < 3; fi++) {
          const fin = new THREE.Mesh(finGeo, noseMat);
          fin.castShadow = true;
          const fa = (fi / 3) * Math.PI * 2;
          fin.position.set(Math.cos(fa) * RW * 0.4, -RH * 0.62 / 2 + RH * 0.1, Math.sin(fa) * RW * 0.4);
          fin.rotation.y = -fa + Math.PI / 2;
          rocket.add(fin);
        }
        // porthole: blue glass ring + pale window
        const ring = new THREE.Mesh(new THREE.TorusGeometry(RW * 0.2, RW * 0.06, 14, 32),
          glass(0x2438e6, { att: 60, thick: 20 }));
        ring.position.set(0, RH * 0.08, RW * 0.46);
        ring.castShadow = true;
        rocket.add(ring);
        const win = new THREE.Mesh(new THREE.CircleGeometry(RW * 0.17, 24),
          new THREE.MeshBasicMaterial({ color: 0xdfe9ff }));
        win.position.set(0, RH * 0.08, RW * 0.47);
        rocket.add(win);
        const totH = RH * 0.62 + RH * 0.34, totW = RW * 1.6;
        const mb = M.Bodies.rectangle(0.22 * W, -totH - 60 - 10 * 130, totW * 0.7, totH * 0.92,
          { ...SOLID, chamfer: { radius: 12 } });
        M.Body.setAngularVelocity(mb, (Math.random() - 0.5) * 0.07);
        register(mb, rocket, totW, totH);
      }

      pillCount = items.length;
      addGlyphBodies();
      requestAnimationFrame(tick);
    };

    // ---------- headline letters ----------
    document.querySelectorAll('.lede h1 .ln > span').forEach((line) => {
      const text = line.textContent;
      line.textContent = '';
      [...text].forEach((ch) => {
        if (ch === ' ') { line.appendChild(document.createTextNode(' ')); return; }
        const g = document.createElement('span');
        g.className = 'gl';
        g.textContent = ch;
        line.appendChild(g);
      });
    });

    const glyphs = [];          // {el, body, dx, dy, vdx, vdy, squash, vsq}
    const glyphById = new Map();
    const settleAt = performance.now() + 2400;

    const glyphSeat = (el) => {
      const r = el.getBoundingClientRect();
      const b = layer.getBoundingClientRect();
      return { x: r.left - b.left - (glyphById.get(el) ? glyphById.get(el).dx : 0), y: r.top - b.top, w: r.width, h: r.height };
    };

    const addGlyphBodies = () => {
      document.querySelectorAll('.lede h1 .gl').forEach((el) => {
        const g = { el, body: null, w: 1, h: 1, dx: 0, dy: 0, vdx: 0, vdy: 0, squash: 0, vsq: 0 };
        glyphs.push(g);
      });
      syncGlyphBodies(true);
    };

    const syncGlyphBodies = (force) => {
      const b = layer.getBoundingClientRect();
      glyphs.forEach((g) => {
        const el = g.el;
        if (!el.offsetWidth) return;
        // layout seat, independent of the recoil transform
        let ox = 0, oy = 0, n = el;
        while (n && n.offsetParent && n !== layer.offsetParent) { ox += n.offsetLeft; oy += n.offsetTop; n = n.offsetParent; }
        const pb = (layer.offsetParent || document.body).getBoundingClientRect();
        const x = ox + pb.left - b.left + el.offsetWidth / 2;
        const y = oy + pb.top - b.top + el.offsetHeight / 2;
        if (!g.body || force || Math.abs(el.offsetWidth - g.w) > 2) {
          if (g.body) { M.Composite.remove(world, g.body); glyphById.delete(g.body.id); }
          g.w = el.offsetWidth; g.h = el.offsetHeight;
          g.body = M.Bodies.rectangle(x, y, g.w, g.h, { isStatic: true, friction: 0.1, restitution: 0.4 });
          glyphById.set(g.body.id, g);
          M.Composite.add(world, g.body);
        } else if (Math.abs(g.body.position.x - x) > 0.5 || Math.abs(g.body.position.y - y) > 0.5) {
          M.Body.setPosition(g.body, { x, y });
        }
      });
    };

    const relaxGlyph = (g, h) => {
      if (!isFinite(g.dx + g.dy + g.vdx + g.vdy)) { g.dx = g.dy = g.vdx = g.vdy = g.squash = g.vsq = 0; }
      g.dx = Math.max(-34, Math.min(34, g.dx));
      g.dy = Math.max(-34, Math.min(34, g.dy));
      const k = 60, d = 2 * Math.sqrt(k) * 0.38;
      g.vdx += (-g.dx * k - g.vdx * d) * h;
      g.vdy += (-g.dy * k - g.vdy * d) * h;
      g.dx += g.vdx * h; g.dy += g.vdy * h;
      g.vsq += (-g.squash * 150 - g.vsq * 13) * h;
      g.squash += g.vsq * h;
      const moved = Math.abs(g.dx) > 0.05 || Math.abs(g.dy) > 0.05 || Math.abs(g.squash) > 0.002;
      g.el.style.transform = moved
        ? `translate3d(${g.dx.toFixed(2)}px,${g.dy.toFixed(2)}px,0) scale(${(1 + g.squash * 0.12).toFixed(4)},${(1 - g.squash * 0.16).toFixed(4)})`
        : '';
      if (!moved) { g.dx = g.dy = g.vdx = g.vdy = 0; }
    };

    // letters recoil on impact — driven by Matter's own collision reports
    M.Events.on(engine, 'collisionStart', (ev) => {
      if (performance.now() < settleAt) return;
      ev.pairs.forEach((pair) => {
        const ga = glyphById.get(pair.bodyA.id), gb = glyphById.get(pair.bodyB.id);
        const g = ga || gb;
        if (!g || (ga && gb)) return;
        const other = ga ? pair.bodyB : pair.bodyA;
        const n = pair.collision.normal;
        const sign = ga ? -1 : 1;             // normal points from A to B
        const sp = Math.hypot(other.velocity.x, other.velocity.y) * 60;   // px/s
        const p = Math.min(1, sp / 520);
        g.vdx += sign * n.x * p * -130;
        g.vdy += sign * n.y * p * -130;
        g.vsq += p * 6;
      });
    });
    M.Events.on(engine, 'collisionActive', (ev) => {
      if (performance.now() < settleAt) return;
      ev.pairs.forEach((pair) => {
        const ga = glyphById.get(pair.bodyA.id), gb = glyphById.get(pair.bodyB.id);
        const g = ga || gb;
        if (!g || (ga && gb)) return;
        const n = pair.collision.normal;
        const depth = pair.collision.depth || 0;
        const sign = ga ? -1 : 1;
        const fp = Math.min(depth, 14);
        g.dx += sign * n.x * -fp * 0.12;
        g.dy += sign * n.y * -fp * 0.12;
      });
    });

    heroEl.addEventListener('dblclick', () => {
      glyphs.forEach((g) => { g.dx = g.dy = g.vdx = g.vdy = g.squash = g.vsq = 0; g.el.style.transform = ''; });
    });

    // ---------- pointer: grab through a pin constraint (a real pendulum for free) ----------
    const cur = { x: 0, y: 0 };
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let grabbed = null, grabC = null;

    const pick = (ev) => {
      const b = layer.getBoundingClientRect();
      ndc.x = ((ev.clientX - b.left) / b.width) * 2 - 1;
      ndc.y = -((ev.clientY - b.top) / b.height) * 2 + 1;
      ray.setFromCamera(ndc, camera);
      const meshes = items.map((it) => it.mesh);
      const hit = ray.intersectObjects(meshes, true)[0];
      if (!hit) return null;
      let o = hit.object;
      while (o && !items.some((it) => it.mesh === o)) o = o.parent;
      return items.find((it) => it.mesh === o) || null;
    };

    layer.style.pointerEvents = 'none';
    document.addEventListener('pointermove', (ev) => {
      const b = layer.getBoundingClientRect();
      cur.x = ev.clientX - b.left; cur.y = ev.clientY - b.top;
      if (grabbed) { if (grabC) { grabC.pointA.x = cur.x; grabC.pointA.y = cur.y; } return; }
      if (ev.clientX < b.left || ev.clientX > b.right || ev.clientY < b.top || ev.clientY > b.bottom) {
        layer.style.pointerEvents = 'none';
        return;
      }
      layer.style.pointerEvents = 'auto';
      const it = pick(ev);
      if (!it) layer.style.pointerEvents = 'none';
      canvas.style.cursor = it ? 'grab' : 'default';
    }, { passive: true });

    layer.addEventListener('pointerdown', (ev) => {
      const b = layer.getBoundingClientRect();
      cur.x = ev.clientX - b.left; cur.y = ev.clientY - b.top;
      const it = pick(ev);
      if (!it) { layer.style.pointerEvents = 'none'; return; }
      grabbed = it;
      const body = it.body;
      // pin the exact grabbed material point — gravity then swings the body around it
      const dx = cur.x - body.position.x, dy = cur.y - body.position.y;
      const cs = Math.cos(-body.angle), sn = Math.sin(-body.angle);
      grabC = M.Constraint.create({
        bodyB: body,
        pointB: { x: dx * cs - dy * sn, y: dx * sn + dy * cs },
        pointA: { x: cur.x, y: cur.y },
        stiffness: 0.08, damping: 0.12, length: 0
      });
      M.Composite.add(world, grabC);
      layer.setPointerCapture(ev.pointerId);
      canvas.style.cursor = 'grabbing';
      ev.preventDefault();
    });
    const release = () => {
      if (!grabbed) return;
      if (grabC) { M.Composite.remove(world, grabC); grabC = null; }
      grabbed = null;
      canvas.style.cursor = 'default';
      layer.style.pointerEvents = 'none';
    };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);

    // ---------- tilt the phone, tilt the gravity ----------
    const onTilt = (ev) => {
      if (ev.gamma == null || ev.beta == null) return;
      const cl = (v) => Math.max(-1, Math.min(1, v));
      const ax = cl(ev.gamma / 42), ay = cl((ev.beta - 40) / 50);
      engine.gravity.x = ax * 1.2;
      engine.gravity.y = Math.max(0.3, 1.35 * (1 - Math.abs(ax) * 0.4)) + ay * 0.35;
    };
    if (!window.matchMedia('(hover:hover) and (pointer:fine)').matches && 'DeviceOrientationEvent' in window) {
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        window.addEventListener('touchend', function ask() {
          DeviceOrientationEvent.requestPermission()
            .then((r) => { if (r === 'granted') window.addEventListener('deviceorientation', onTilt); })
            .catch(() => {});
        }, { once: true });
      } else window.addEventListener('deviceorientation', onTilt);
    }

    // ---------- resize + parallax ----------
    const resize = () => {
      W = layer.clientWidth; H = layer.clientHeight;
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      camera.position.z = camZ();
      camera.updateProjectionMatrix();
      buildFloor();
      buildWalls();
      syncGlyphBodies(true);
    };
    window.addEventListener('resize', resize);

    const par = { x: 0, y: 0, tx: 0, ty: 0 };
    document.addEventListener('pointermove', (ev) => {
      par.tx = ev.clientX / window.innerWidth - 0.5;
      par.ty = ev.clientY / window.innerHeight - 0.5;
    }, { passive: true });

    // ---------- main loop (capped at ~60 Hz) ----------
    let last = performance.now();
    const tick = (now) => {
      if (now - last < 1000 / 62) { requestAnimationFrame(tick); return; }
      if (document.hidden) { last = now; requestAnimationFrame(tick); return; }
      let dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;

      if (Math.abs(layer.clientWidth - W) > 1 || Math.abs(layer.clientHeight - H) > 1) resize();
      syncGlyphBodies(false);

      M.Engine.update(engine, 1000 / 60);

      par.x += (par.tx - par.x) * 0.045;
      par.y += (par.ty - par.y) * 0.045;
      camera.position.x = par.x * 46;
      camera.position.y = -par.y * 30;
      camera.lookAt(0, 0, 0);

      items.forEach((it) => {
        const b = it.body;
        it.mesh.position.set(b.position.x - W / 2, H / 2 - b.position.y, 0);
        // cosmetic depth tilt from motion; the physics itself is honest 2D
        const tY = Math.max(-58, Math.min(58, b.velocity.x * 3.2));
        const tX = Math.max(-48, Math.min(48, -b.velocity.y * 2.4));
        it.ry += (tY - it.ry) * Math.min(1, 6 * dt);
        it.rx += (tX - it.rx) * Math.min(1, 6 * dt);
        it.mesh.rotation.set(it.rx * Math.PI / 180, it.ry * Math.PI / 180, -b.angle);
      });

      glyphs.forEach((g) => relaxGlyph(g, dt));
      renderer.render(scene, camera);
      window.__p3d = { meshes: scene.children.length, glyphs: glyphs.length, frame: (window.__p3d ? window.__p3d.frame + 1 : 1) };
      requestAnimationFrame(tick);
    };

    new FontLoader().load(FONT_URL, buildPills, undefined, () => { layer.style.display = 'none'; });
  }
}
