function marineLife(T, world) {
  const root = new T.Group();
  const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const mat = (c, r = 0.45, m = 0.06, o = 1) => new T.MeshStandardMaterial({
    color: c, roughness: r, metalness: m, flatShading: true,
    transparent: o < 1, opacity: o, side: T.DoubleSide
  });
  const lathe = (pts, seg, sx = 1, sy = 1, sz = 1) => {
    const g = new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
    g.rotateX(Math.PI / 2);
    g.scale(sx, sy, sz);
    return g;
  };
  const extrudeXZ = (pts, d) => {
    const sh = new T.Shape();
    sh.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
    sh.closePath();
    const g = new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d / 2);
    g.rotateX(Math.PI / 2);
    return g;
  };
  const makeIM = (geo, material, count) => {
    const im = new T.InstancedMesh(geo, material, count);
    im.frustumCulled = false;
    root.add(im);
    return im;
  };

  // Shared materials
  const dolMat = mat(0x4a7f9e, 0.32, 0.1);
  const whaleMat = mat(0x243b52, 0.42, 0.08);
  const whaleBellyMat = mat(0x8ea9bc, 0.52, 0.04);
  const gullBodyMat = mat(0xf4f7fa, 0.55, 0.02);
  const gullInMat = mat(0xe3ebf2, 0.55, 0.02);
  const gullOutMat = mat(0x364352, 0.5, 0.04);
  const foamMat = mat(0xeaf6ff, 0.85, 0, 0.82);
  const spoutMat = mat(0xf2faff, 0.9, 0, 0.72);

  // Dolphin geometries (6 dolphins in 2 pods)
  const dolBodyGeo = lathe([
    [0.04, -2.0], [0.13, -1.5], [0.26, -0.9], [0.43, -0.2],
    [0.48, 0.45], [0.4, 1.05], [0.25, 1.42], [0.12, 1.62], [0.08, 2.05], [0.02, 2.2]
  ], 10, 0.85, 1.06, 1);

  const finSh = new T.Shape();
  finSh.moveTo(0, 0); finSh.lineTo(0.55, 0); finSh.quadraticCurveTo(0.22, 0.32, -0.18, 0.62);
  finSh.quadraticCurveTo(-0.04, 0.28, 0, 0);
  const dolFinGeo = new T.ExtrudeGeometry(finSh, { depth: 0.07, bevelEnabled: false });
  dolFinGeo.translate(0, 0, -0.035);
  dolFinGeo.rotateY(Math.PI / 2);

  const dolPecGeo = extrudeXZ([[0, 0.1], [0.64, -0.34], [0.45, -0.44], [0, -0.18]], 0.05);
  const flukeGeo = extrudeXZ([
    [0, 0.22], [0.76, -0.16], [0.56, -0.34], [0.07, -0.08], [0, -0.16],
    [-0.07, -0.08], [-0.56, -0.34], [-0.76, -0.16]
  ], 0.07);

  const dolBodyIM = makeIM(dolBodyGeo, dolMat, 6);
  const dolFinIM = makeIM(dolFinGeo, dolMat, 6);
  const dolPecIM = makeIM(dolPecGeo, dolMat, 12);
  const dolFlukeIM = makeIM(flukeGeo, dolMat, 6);

  // Whale (1 majestic whale with articulated flukes & spout)
  const whale = new T.Group();
  whale.rotation.order = 'YXZ';
  const wBodyGeo = lathe([
    [0.16, -8.2], [0.46, -6.2], [0.95, -3.8], [1.55, -1.0],
    [1.92, 2.0], [1.85, 4.8], [1.35, 6.6], [0.65, 7.5], [0.08, 7.8]
  ], 12, 1.06, 0.92, 1);
  const wBellyGeo = new T.SphereGeometry(1, 10, 8);
  wBellyGeo.scale(1.52, 1.1, 5.1);
  const wFlipGeo = extrudeXZ([[0, 0.5], [4.5, -1.6], [4.0, -2.2], [0.8, -0.7], [0, -0.6]], 0.22);

  const wBody = new T.Mesh(wBodyGeo, whaleMat);
  const wBelly = new T.Mesh(wBellyGeo, whaleBellyMat);
  wBelly.position.set(0, -0.42, 1.8);
  const wDorsal = new T.Mesh(dolFinGeo, whaleMat);
  wDorsal.position.set(0, 1.15, -2.4);
  wDorsal.scale.set(1.5, 1.1, 1.6);
  const wFlipR = new T.Mesh(wFlipGeo, whaleMat);
  wFlipR.position.set(1.5, -0.45, 2.3);
  wFlipR.rotation.z = -0.32;
  const wFlipL = new T.Mesh(wFlipGeo, whaleMat);
  wFlipL.position.set(-1.5, -0.45, 2.3);
  wFlipL.rotation.z = Math.PI + 0.32;
  const wTail = new T.Group();
  wTail.position.set(0, 0, -8.0);
  const wFluke = new T.Mesh(flukeGeo, whaleMat);
  wFluke.scale.set(3.5, 2.4, 2.9);
  wTail.add(wFluke);
  whale.add(wBody, wBelly, wDorsal, wFlipR, wFlipL, wTail);
  root.add(whale);

  const puffGeo = new T.IcosahedronGeometry(0.38, 0);
  const spoutIM = makeIM(puffGeo, spoutMat, 28);
  const splashIM = makeIM(puffGeo, foamMat, 56);

  // Gulls (12 overhead flapping/gliding gulls)
  const gullBodyGeo = lathe([
    [0.02, -0.62], [0.09, -0.35], [0.15, 0.05], [0.12, 0.36], [0.08, 0.52], [0.01, 0.68]
  ], 8, 0.9, 0.9, 1);
  const gullInGeo = extrudeXZ([[0, 0.14], [0.88, 0.04], [0.88, -0.22], [0, -0.32]], 0.04);
  const gullOutGeo = extrudeXZ([[0, 0.04], [0.86, -0.24], [0.76, -0.36], [0, -0.22]], 0.03);

  const gullBodyIM = makeIM(gullBodyGeo, gullBodyMat, 12);
  const gullInIM = makeIM(gullInGeo, gullInMat, 24);
  const gullOutIM = makeIM(gullOutGeo, gullOutMat, 24);

  world.add(root);

  // Reusable temporaries (zero per-frame allocations)
  const o = new T.Object3D();
  const mRoot = new T.Matrix4(), mPart = new T.Matrix4(), mOut = new T.Matrix4();
  const mZero = new T.Matrix4().makeScale(0, 0, 0);
  const vBlow = new T.Vector3();
  const setM = (m, px, py, pz, rx, ry, rz, sx = 1, sy = 1, sz = 1) => {
    o.position.set(px, py, pz); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz);
    o.updateMatrix(); m.copy(o.matrix);
  };
  const mDolFin = new T.Matrix4(), mPecR = new T.Matrix4(), mPecL = new T.Matrix4();
  setM(mDolFin, 0, 0.4, 0.12, 0, 0, 0);
  setM(mPecR, 0.31, -0.1, 0.55, 0, 0, -0.45);
  setM(mPecL, -0.31, -0.1, 0.55, 0, 0, Math.PI + 0.45);

  function update(time, travel) {
    // 1. Dolphins (2 pods of 3, abs(x) in 19.5..35.5, z in -87..-22.5)
    for (let i = 0; i < 6; i++) {
      const pod = i < 3 ? 0 : 1, k = i % 3;
      const u = time * 0.28 + travel * 0.0025 + pod * 0.53 + k * 0.055;
      const cyc = Math.floor(u), f = u - cyc;
      const side = pod ? 1 : -1;
      const bx = side * (22 + hash(cyc * 7 + pod * 13) * 11);
      const bz = -28 - hash(cyc * 11 + pod * 19) * 52;
      const dx = (k - 1) * 1.9, dz = k === 1 ? 1.4 : -0.9;
      const H = 5.6 + (k === 1 ? 0.9 : 0);

      if (f < 0.52) {
        const t = f / 0.52;
        const px = bx + dx + side * (t - 0.5) * 1.5;
        const py = -2.4 + 4 * t * (1 - t) * H;
        const pz = bz + dz - (t - 0.5) * 11;
        const vx = (side * 1.5) / 0.52;
        const vy = (4 * (1 - 2 * t) * H) / 0.52;
        const vz = -11 / 0.52;

        o.scale.set(1, 1, 1);
        o.position.set(px, py, pz);
        o.lookAt(px + vx, py + vy, pz + vz);
        o.updateMatrix();
        mRoot.copy(o.matrix);

        dolBodyIM.setMatrixAt(i, mRoot);
        dolFinIM.setMatrixAt(i, mOut.multiplyMatrices(mRoot, mDolFin));
        dolPecIM.setMatrixAt(i * 2, mOut.multiplyMatrices(mRoot, mPecR));
        dolPecIM.setMatrixAt(i * 2 + 1, mOut.multiplyMatrices(mRoot, mPecL));
        setM(mPart, 0, 0, -1.95, Math.sin(time * 10 + i * 2) * 0.25, 0, 0);
        dolFlukeIM.setMatrixAt(i, mOut.multiplyMatrices(mRoot, mPart));
      } else {
        dolBodyIM.setMatrixAt(i, mZero);
        dolFinIM.setMatrixAt(i, mZero);
        dolPecIM.setMatrixAt(i * 2, mZero);
        dolPecIM.setMatrixAt(i * 2 + 1, mZero);
        dolFlukeIM.setMatrixAt(i, mZero);
      }

      // Dolphin exit/entry splashes (6 droplets per dolphin = 36)
      const tExit = (f - 0.055) / 0.14;
      const tEnter = (f - 0.445) / 0.14;
      const sAge = tExit >= 0 && tExit < 1 ? tExit : (tEnter >= 0 && tEnter < 1 ? tEnter : -1);
      const isEnter = tEnter >= 0 && tEnter < 1;
      const tHit = isEnter ? 0.88 : 0.12;
      const sx = bx + dx + side * (tHit - 0.5) * 1.5;
      const sz = bz + dz - (tHit - 0.5) * 11;
      for (let d = 0; d < 6; d++) {
        const idx = i * 6 + d;
        if (sAge >= 0) {
          const ang = d * 1.047 + i;
          const r = 0.4 + sAge * (1.8 + (d & 1) * 0.6);
          const sy = Math.max(0, sAge * 2.4 - sAge * sAge * 2.5);
          const sc = (1 - sAge) * (0.75 + (d % 3) * 0.2);
          setM(mPart, sx + Math.cos(ang) * r, sy, sz + Math.sin(ang) * r, sAge * 3, ang, 0, sc, sc, sc);
          splashIM.setMatrixAt(idx, mPart);
        } else {
          splashIM.setMatrixAt(idx, mZero);
        }
      }
    }

    // 2. Whale surfacing, flukes & spout (abs(x) in 26.5..35, z in -74..-36)
    const wU = time * 0.085 + travel * 0.0007;
    const wCyc = Math.floor(wU), wp = wU - wCyc;
    const wSide = (wCyc & 1) ? 1 : -1;
    const wx = wSide * (26.5 + hash(wCyc * 5 + 3) * 8.5);
    const wz = -36 - hash(wCyc * 7 + 2) * 38;
    const wYaw = wSide * -0.42 + Math.PI;
    const wActive = wp < 0.86;
    whale.visible = wActive;

    let spoutEnv = 0;
    if (wActive) {
      const s = wp / 0.86;
      const rx = -0.55 + s * 1.65;
      const dRise = Math.max(0, 0.25 - s) / 0.25;
      const dDive = Math.max(0, s - 0.68) / 0.32;
      const cy = -0.3 - 5.2 * dRise * dRise - 2.6 * Math.max(0, s - 0.25) - 9.0 * dDive * dDive;
      const fwd = (s - 0.5) * 9;

      whale.position.set(wx + Math.sin(wYaw) * fwd, cy, wz + Math.cos(wYaw) * fwd);
      whale.rotation.set(rx, wYaw, 0);
      wTail.rotation.x = -0.28 * Math.sin(s * Math.PI * 1.6);
      whale.updateMatrixWorld(true);

      vBlow.set(0, 1.75, 4.6).applyMatrix4(whale.matrixWorld);
      if (s > 0.15 && s < 0.43 && vBlow.y > -0.2) {
        spoutEnv = Math.sin(((s - 0.15) / 0.28) * Math.PI);
      }

      // Whale surfacing foam ring (20 droplets: indices 36..55)
      const foamEnv = s > 0.08 && s < 0.92 ? Math.sin(((s - 0.08) / 0.84) * Math.PI) : 0;
      for (let j = 0; j < 20; j++) {
        if (foamEnv > 0.05) {
          const ang = j * 0.314 + time * 0.4;
          const r = 2.6 + Math.sin(time * 2 + j) * 0.7 + (j % 3) * 0.8;
          const sc = foamEnv * (0.9 + (j % 4) * 0.28);
          setM(mPart, whale.position.x + Math.cos(ang) * r, 0.06, whale.position.z + Math.sin(ang) * r, 0, ang, 0, sc, sc * 0.4, sc);
          splashIM.setMatrixAt(36 + j, mPart);
        } else {
          splashIM.setMatrixAt(36 + j, mZero);
        }
      }
    } else {
      for (let j = 0; j < 20; j++) splashIM.setMatrixAt(36 + j, mZero);
    }

    // Whale V-spout mist (28 droplets)
    for (let i = 0; i < 28; i++) {
      if (spoutEnv > 0.02) {
        const age = (time * 1.4 + i / 28) % 1;
        const dir = (i & 1) ? 1 : -1;
        const spread = dir * age * (0.85 + (i % 5) * 0.28);
        const jitter = (hash(i * 13) - 0.5) * age * 1.1;
        const sy = vBlow.y + age * 8.2 - age * age * 3.1;
        const sc = (0.35 + age * 1.45) * (1 - age * 0.65) * spoutEnv;
        setM(mPart, vBlow.x + spread, sy, vBlow.z + jitter, age * 2, i, 0, sc, sc, sc);
        spoutIM.setMatrixAt(i, mPart);
      } else {
        spoutIM.setMatrixAt(i, mZero);
      }
    }

    // 3. Flapping & gliding gulls overhead (12 gulls, y 8.5..18.5, z -12..-64)
    for (let i = 0; i < 12; i++) {
      const h1 = hash(i * 3 + 1), h2 = hash(i * 5 + 2), h3 = hash(i * 7 + 3), h4 = hash(i * 11 + 4);
      const spd = 0.26 + h1 * 0.16;
      const ang = time * spd + i * 1.7 + travel * 0.0012;
      const rx = 15 + h2 * 13, rz = 18 + h3 * 6;
      const cx = (h4 - 0.5) * 10, cz = -38 + (h1 - 0.5) * 10;

      const flapWave = Math.sin(time * 0.45 + i * 2.3);
      const flapMix = Math.max(0, Math.min(1, (flapWave + 0.2) * 2.5));
      const fp = time * (5.2 + h1 * 1.6) + i * 1.9;
      const a1 = 0.22 * (1 - flapMix) + (Math.sin(fp) * 0.52 + 0.08) * flapMix;
      const a2 = -0.32 * (1 - flapMix) + (Math.sin(fp - 0.8) * 0.48 - 0.14) * flapMix;

      const gx = cx + Math.sin(ang) * rx;
      const gz = cz + Math.cos(ang * 0.85) * rz;
      const gy = 9.5 + h4 * 7.5 + Math.sin(ang * 1.7) * 1.2 - Math.sin(fp) * 0.1 * flapMix;

      const vx = Math.cos(ang) * rx * spd;
      const vz = -Math.sin(ang * 0.85) * rz * spd * 0.85;
      const vy = Math.cos(ang * 1.7) * 1.2 * spd * 1.7;

      const sc = 0.9 + h2 * 0.35;
      o.position.set(gx, gy, gz);
      o.scale.set(sc, sc, sc);
      o.lookAt(gx + vx, gy + vy, gz + vz);
      o.rotateZ(-Math.cos(ang) * 0.26);
      o.updateMatrix();
      mRoot.copy(o.matrix);
      gullBodyIM.setMatrixAt(i, mRoot);

      for (let s = 0; s < 2; s++) {
        const side = s ? -1 : 1;
        const r1 = side > 0 ? a1 : Math.PI - a1;
        const r2 = side > 0 ? a1 + a2 : Math.PI - (a1 + a2);
        setM(mPart, 0, 0.05, 0.08, 0, 0, r1);
        gullInIM.setMatrixAt(i * 2 + s, mOut.multiplyMatrices(mRoot, mPart));
        setM(mPart, side * Math.cos(a1) * 0.86, 0.05 + Math.sin(a1) * 0.86, 0.0, 0, 0, r2);
        gullOutIM.setMatrixAt(i * 2 + s, mOut.multiplyMatrices(mRoot, mPart));
      }
    }

    dolBodyIM.instanceMatrix.needsUpdate = true;
    dolFinIM.instanceMatrix.needsUpdate = true;
    dolPecIM.instanceMatrix.needsUpdate = true;
    dolFlukeIM.instanceMatrix.needsUpdate = true;
    spoutIM.instanceMatrix.needsUpdate = true;
    splashIM.instanceMatrix.needsUpdate = true;
    gullBodyIM.instanceMatrix.needsUpdate = true;
    gullInIM.instanceMatrix.needsUpdate = true;
    gullOutIM.instanceMatrix.needsUpdate = true;
  }

  update(0, 0);
  return update;
}
