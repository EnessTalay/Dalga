function buildHull(T, id, color) {
  const g = new T.Group();
  const cat = id === 1 || id === 3;
  const lux = id === 2;
  const race = id === 3;
  const accHex = color || '#e63946';

  const mat = (c, r, m, ex) => new T.MeshStandardMaterial(Object.assign({
    color: c, roughness: r, metalness: m, side: T.DoubleSide
  }, ex));

  const teakTex = () => {
    if (typeof document === 'undefined') return null;
    const cv = document.createElement('canvas');
    cv.width = 128; cv.height = 256;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#9e6834'; ctx.fillRect(0, 0, 128, 256);
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#a8713b' : '#945f2d';
      ctx.fillRect(i * 16, 0, 14, 256);
      ctx.fillStyle = '#24180c';
      ctx.fillRect(i * 16 + 14, 0, 2, 256);
    }
    const tx = new T.CanvasTexture(cv);
    tx.wrapS = tx.wrapT = T.RepeatWrapping;
    tx.repeat.set(3, 5);
    return tx;
  };

  const mHull = mat(race ? '#16191f' : lux ? '#f7f3eb' : '#f4f7fa', race ? 0.28 : 0.16, race ? 0.35 : 0.12);
  const mAcc = mat(accHex, 0.22, 0.35);
  const mDark = mat('#171a20', 0.35, 0.45);
  const mChrome = mat('#dfe6ee', 0.1, 0.96);
  const mGlass = mat('#0a1520', 0.05, 0.85, { transparent: true, opacity: 0.72 });
  const mTeak = mat('#9e6834', 0.62, 0.05, { map: teakTex() });
  const mSeat = mat(race || id === 1 ? '#232830' : '#ece7de', 0.68, 0.04);

  const loft = (rings, m, closeStart, closeEnd) => {
    const pos = [], uv = [], idx = [], n = rings[0].length;
    for (let i = 0; i < rings.length; i++) {
      const v = i / (rings.length - 1);
      for (let j = 0; j < n; j++) {
        const p = rings[i][j];
        pos.push(p[0], p[1], p[2]);
        uv.push(j / (n - 1), v);
      }
    }
    for (let i = 0; i < rings.length - 1; i++) {
      for (let j = 0; j < n - 1; j++) {
        const a = i * n + j, b = a + 1, c = a + n, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    const cap = (ring, flip) => {
      const ci = pos.length / 3;
      let cx = 0, cy = 0, cz = 0;
      for (const p of ring) { cx += p[0]; cy += p[1]; cz += p[2]; }
      pos.push(cx / n, cy / n, cz / n); uv.push(0.5, 0.5);
      const base = flip ? (rings.length - 1) * n : 0;
      for (let j = 0; j < n - 1; j++) {
        idx.push(ci, flip ? base + j + 1 : base + j, flip ? base + j : base + j + 1);
      }
    };
    if (closeStart) cap(rings[0], false);
    if (closeEnd) cap(rings[rings.length - 1], true);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, m);
    g.add(mesh);
    return mesh;
  };

  const add = (geo, m, x, y, z, rx, ry, rz) => {
    const o = new T.Mesh(geo, m);
    o.position.set(x || 0, y || 0, z || 0);
    if (rx || ry || rz) o.rotation.set(rx || 0, ry || 0, rz || 0);
    g.add(o);
    return o;
  };

  // Hull profile helper: z in [3.1 stern .. -3.1 bow], length 6.2, width 3.0
  const beamAt = (t) => {
    // t=0 stern (+3.1), t=1 bow (-3.1)
    if (cat) return 1.5 * Math.pow(1 - Math.pow(t, 2.2), 0.55) * (t > 0.92 ? 1 - (t - 0.92) * 8.5 : 1);
    return 1.5 * Math.sin(Math.pow(1 - t, 0.68) * Math.PI * 0.54) / Math.sin(Math.PI * 0.54);
  };
  const sheerAt = (t) => (lux ? 0.68 : race ? 0.48 : 0.54) + 0.24 * Math.pow(t, 1.8) + (lux ? 0.06 * Math.sin(t * Math.PI) : 0);

  const hullRings = [], stripeRings = [], deckRings = [];
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const z = 3.1 - t * 6.2;
    const w = Math.max(0.015, beamAt(t));
    const topY = sheerAt(t);
    const chineY = -0.02 + 0.28 * Math.pow(t, 2.4);
    const keelY = (cat ? -0.34 : -0.38) + 0.56 * Math.pow(t, 2.7);
    const midY = cat ? (0.09 + 0.14 * t) : keelY;
    const sx = cat ? w * 0.64 : w * 0.42;
    const skY = cat ? keelY : (chineY * 0.45 + keelY * 0.55);

    hullRings.push([
      [-w, topY, z], [-w * 0.93, chineY, z], [-sx, skY, z],
      [0, midY, z],
      [sx, skY, z], [w * 0.93, chineY, z], [w, topY, z]
    ]);
    if (i < N) {
      const sy1 = topY - 0.08, sy2 = topY - 0.22;
      stripeRings.push([
        [-w * 1.006, sy1, z], [-w * 0.992, sy2, z]
      ]);
    }
    if (z <= -0.55) {
      const cam = 0.07 * (1 - t * 0.4);
      deckRings.push([
        [-w * 0.97, topY, z], [-w * 0.48, topY + cam * 0.85, z],
        [0, topY + cam, z],
        [w * 0.48, topY + cam * 0.85, z], [w * 0.97, topY, z]
      ]);
    }
  }
  loft(hullRings, mHull, true, true);
  loft(deckRings, lux || id === 0 ? mTeak : mHull, false, false);

  // Port & Starboard accent hull stripes
  const stR = stripeRings.map(r => r.map(p => [-p[0], p[1], p[2]]));
  loft(stripeRings, mAcc);
  loft(stR, mAcc);

  // Side gunwales & recessed cockpit floor
  for (const s of [-1, 1]) {
    const gun = [];
    for (let i = 0; i <= 8; i++) {
      const z = 2.85 - (i / 8) * 3.4;
      const t = (3.1 - z) / 6.2;
      const w = beamAt(t), y = sheerAt(t);
      gun.push([
        [s * w, y, z], [s * (w - 0.22), y + 0.02, z], [s * (w - 0.25), 0.08, z]
      ]);
    }
    loft(gun, mHull);
  }
  add(new T.BoxGeometry(2.45, 0.06, 2.75), mTeak, 0, 0.07, 0.82); // Cockpit teak floor
  add(new T.BoxGeometry(2.72, 0.14, 0.85), mSeat, 0, 0.48, 2.48); // Aft sunpad
  add(new T.BoxGeometry(2.74, 0.08, 0.45), mTeak, 0, 0.12, 3.12); // Swim platform

  // Raked wraparound dark glass windscreen + chrome top frame
  const wsRings = [], framePts = [];
  const wsN = 10;
  for (let i = 0; i <= wsN; i++) {
    const u = (i / wsN) * 2 - 1; // -1 port .. +1 stbd
    const a = u * Math.PI * 0.5;
    const bx = Math.sin(a) * 1.24;
    const bz = -0.68 + (1 - Math.cos(a)) * 1.38;
    const by = sheerAt((3.1 - bz) / 6.2) - 0.01;
    const rake = race ? 0.58 : 0.48;
    const h = race ? 0.28 : lux ? 0.44 : 0.36;
    const tx = bx * 0.91, ty = by + h * (1 - 0.28 * u * u), tz = bz + rake;
    wsRings.push([[bx, by, bz], [tx, ty, tz]]);
    framePts.push(new T.Vector3(tx, ty, tz));
  }
  loft(wsRings, mGlass);
  add(new T.TubeGeometry(new T.CatmullRomCurve3(framePts), 24, 0.022, 6, false), race ? mDark : mChrome);

  // Helm console, steering wheel & cockpit seats
  add(new T.BoxGeometry(2.3, 0.38, 0.55), mDark, 0, 0.36, -0.35);
  add(new T.BoxGeometry(0.65, 0.22, 0.08), mAcc, 0.48, 0.52, -0.15, -0.35, 0, 0);
  add(new T.TorusGeometry(0.16, 0.022, 8, 18), mChrome, 0.48, 0.56, 0.02, -0.45, 0, 0);

  const seat = (x, z) => {
    add(new T.BoxGeometry(0.56, 0.14, 0.52), mSeat, x, 0.24, z);
    add(new T.BoxGeometry(0.56, 0.54, 0.12), mSeat, x, 0.52, z + 0.22, 0.18, 0, 0);
    add(new T.BoxGeometry(0.58, 0.1, 0.14), mAcc, x, 0.72, z + 0.26, 0.18, 0, 0);
  };
  seat(-0.52, 0.48); seat(0.52, 0.48);
  // Rear U-bench
  add(new T.BoxGeometry(2.26, 0.22, 0.52), mSeat, 0, 0.22, 1.72);
  add(new T.BoxGeometry(2.26, 0.36, 0.14), mSeat, 0, 0.48, 1.96, 0.12, 0, 0);
  add(new T.BoxGeometry(2.28, 0.08, 0.15), mAcc, 0, 0.62, 1.98, 0.12, 0, 0);

  // Chrome bow rails & stanchions
  for (const s of [-1, 1]) {
    const pts = [];
    for (let i = 0; i <= 5; i++) {
      const z = -2.75 + i * 0.42;
      const t = (3.1 - z) / 6.2;
      const x = s * Math.max(0.14, beamAt(t) - 0.12);
      const y = sheerAt(t) + 0.14;
      pts.push(new T.Vector3(x, y, z));
      if (i % 2 === 0) add(new T.CylinderGeometry(0.014, 0.014, 0.16, 6), mChrome, x, y - 0.08, z);
    }
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 16, 0.018, 6, false), mChrome);
    add(new T.BoxGeometry(0.04, 0.03, 0.14), mChrome, s * 1.38, sheerAt(0.08) + 0.02, 2.6); // Stern cleat
  }

  // Twin rear outboards
  const obX = cat ? 0.72 : 0.48;
  for (const s of [-1, 1]) {
    const ox = s * obX;
    add(new T.BoxGeometry(0.28, 0.44, 0.46), mDark, ox, 0.48, 3.28); // Cowling
    add(new T.BoxGeometry(0.3, 0.09, 0.42), mAcc, ox, 0.58, 3.27);   // Accent band
    add(new T.BoxGeometry(0.12, 0.46, 0.22), mDark, ox, 0.08, 3.26); // Midsection
    add(new T.CylinderGeometry(0.07, 0.05, 0.34, 8), mDark, ox, -0.18, 3.28, Math.PI / 2, 0, 0); // Gearcase
    add(new T.BoxGeometry(0.03, 0.18, 0.14), mDark, ox, -0.28, 3.26); // Skeg
    add(new T.CylinderGeometry(0.03, 0.03, 0.08, 8), mChrome, ox, -0.18, 3.47, Math.PI / 2, 0, 0); // Prop hub
    for (let b = 0; b < 3; b++) {
      const ang = (b * Math.PI * 2) / 3;
      add(new T.BoxGeometry(0.09, 0.02, 0.04), mChrome,
        ox + Math.cos(ang) * 0.07, -0.18 + Math.sin(ang) * 0.07, 3.48, 0.4, 0, ang);
    }
  }

  // Variant signature features
  if (lux) {
    // Luxury yacht swept targa radar arch
    const archPts = [
      new T.Vector3(-1.32, 0.66, 1.35), new T.Vector3(-1.18, 1.48, 1.72),
      new T.Vector3(0, 1.62, 1.82),
      new T.Vector3(1.18, 1.48, 1.72), new T.Vector3(1.32, 0.66, 1.35)
    ];
    add(new T.TubeGeometry(new T.CatmullRomCurve3(archPts), 24, 0.075, 8, false), mHull);
    add(new T.SphereGeometry(0.04, 8, 8), mat('#ffffff', 0.2, 0.2, { emissive: '#ffffff' }), 0, 1.72, 1.82);
  }
  if (race) {
    // Black racing catamaran rear wing spoiler
    for (const s of [-1, 1]) {
      add(new T.BoxGeometry(0.06, 0.72, 0.26), mDark, s * 0.86, 0.88, 2.58, -0.22, 0, 0);
      add(new T.BoxGeometry(0.04, 0.24, 0.44), mAcc, s * 1.34, 1.24, 2.68, 0.08, 0, 0);
    }
    add(new T.BoxGeometry(2.72, 0.06, 0.36), mDark, 0, 1.24, 2.68, 0.14, 0, 0);
    add(new T.BoxGeometry(2.68, 0.025, 0.08), mAcc, 0, 1.26, 2.86, 0.14, 0, 0);
  }

  return g;
}
