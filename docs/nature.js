function voyageNature(T, world) {
  var SPAN = 220, Z0 = -190, i, j, k;
  var o = new T.Object3D(), col = new T.Color();
  var lam = new T.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  var fMat = lam;
  function sr(s) { var x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function mk(g, m, n) {
    var im = new T.InstancedMesh(g, m, n);
    im.frustumCulled = false; im.activeSlots=new Uint8Array(n).fill(1);
    world.add(im);
    return im;
  }
  function put(m, idx, x, y, z, rx, ry, rz, sx, sy, sz) {
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.scale.set(sx, sy, sz);
    o.updateMatrix();
    m.setMatrixAt(idx, o.matrix); m.dirty8=true;m.activeSlots[idx]=1;
  }
  function hide(m,idx){if(!m.activeSlots[idx])return; put(m,idx,0,-99,0,0,0,0,0,0,0);m.activeSlots[idx]=0}
  function setC(m, idx, hex) { col.setHex(hex); m.setColorAt(idx, col); }
  function wrapZ(base, tr) { return (((base + tr) % SPAN) + SPAN) % SPAN + Z0; }

  var mPeak = mk(new T.ConeGeometry(1, 1, 5), lam, 96);
  var mDome = mk(new T.DodecahedronGeometry(1, 0), lam, 32);
  var mBox = mk(new T.BoxGeometry(1, 1, 1), lam, 54);
  var mCyl = mk(new T.CylinderGeometry(0.28, 0.52, 1, 5), lam, 76);
  var mFrond = mk(new T.OctahedronGeometry(1, 0), lam, 107);
  var mArch = mk(new T.TorusGeometry(1, 0.08, 5, 14, Math.PI), lam, 9);
  // Keep the course visible when passing beneath an arch.
  mArch.material=lam.clone();
  mArch.material.transparent=true;
  mArch.material.depthWrite=false;
  mArch.material.onBeforeCompile=function(shader){
    shader.fragmentShader=shader.fragmentShader.replace('#include <dithering_fragment>', 'gl_FragColor.a *= smoothstep(24.0,42.0,1.0/gl_FragCoord.w);\n#include <dithering_fragment>');
  };
  var mFish = mk(new T.OctahedronGeometry(0.42, 0), fMat, 42);

  var fj = [], trp = [], ven = [], br = [], schools = [];
  var palVen = [0xd96b52, 0xe8b04b, 0xdd8574, 0x5ca4a9, 0xecd9b0, 0xc85a47, 0xd4a359, 0x79a7a8];
  var palRoof = [0xa84832, 0xb8563a, 0x913c2a];

  for (i = 0; i < 16; i++) {
    var sd = (i & 1) ? 1 : -1, r = 6.5 + sr(i + 1) * 4.5, h = 16 + sr(i + 20) * 14;
    var x = sd * (25.5 + r * 0.55 + sr(i + 40) * 5);
    fj.push({ s: sd, x: x, z: i * (SPAN / 16), r: r, h: h, ry: sr(i + 60) * 6.28, p1: sr(i + 80), p2: sr(i + 99) });
    setC(mPeak, i * 4, i & 2 ? 0x3b4856 : 0x475666);
    setC(mPeak, i * 4 + 1, 0xf2f7fb);
    setC(mPeak, i * 4 + 2, 0x244a38);
    setC(mPeak, i * 4 + 3, 0x2d5a42);
  }
  for (i = 0; i < 10; i++) {
    var sd2 = (i & 1) ? 1 : -1, rx = 7.5 + sr(i + 110) * 3.5;
    var x2 = sd2 * (28.5 + sr(i + 130) * 4);
    trp.push({ s: sd2, x: x2, z: i * (SPAN / 10) + 5, rx: rx, rz: rx * 1.15, h: 2 + sr(i + 150) * 1.2, ph: sr(i + 170) * 6.28 });
    setC(mDome, i * 2, 0xe6cb8a);
    setC(mDome, i * 2 + 1, 0x4f9446);
    for (j = 0; j < 2; j++) {
      var ti = (i * 2 + j) * 3, fi = (i * 2 + j) * 5;
      for (k = 0; k < 3; k++) setC(mCyl, ti + k, k === 2 ? 0x8f6742 : 0x7c5636);
      for (k = 0; k < 5; k++) setC(mFrond, fi + k, (k & 1) ? 0x3d8b37 : 0x52a842);
    }
  }
  for (i = 0; i < 16; i++) {
    var sd3 = (i & 1) ? 1 : -1, h1 = 6 + sr(i + 200) * 5.5, h2 = 5 + sr(i + 220) * 8;
    var w1 = 4.2 + sr(i + 240) * 1.8, w2 = 3.8 + sr(i + 260) * 2;
    ven.push({ s: sd3, z: i * (SPAN / 16) + 3, h1: h1, h2: h2, w1: w1, w2: w2, d1: 4.5 + sr(i + 280) * 2 });
    setC(mBox, i * 3, 0xbab3a4);
    setC(mBox, i * 3 + 1, palVen[i % palVen.length]);
    setC(mBox, i * 3 + 2, palVen[(i + 3) % palVen.length]);
    setC(mPeak, 64 + i * 2, palRoof[i % 3]);
    setC(mPeak, 64 + i * 2 + 1, palRoof[(i + 1) % 3]);
    setC(mCyl, 60 + i, (i & 1) ? 0x9b302a : 0x2e5b88);
  }
  for (i = 0; i < 3; i++) {
    br.push({ z: i * (SPAN / 3) + 28 });
    setC(mArch, i * 3, 0xd8d0c0);
    setC(mArch, i * 3 + 1, 0xebe4d6);
    setC(mArch, i * 3 + 2, 0xebe4d6);
    setC(mBox, 48 + i * 2, 0xb8b0a0);
    setC(mBox, 48 + i * 2 + 1, 0xb8b0a0);
  }
  for (i = 0; i < 2; i++) {
    setC(mDome, 20 + i, 0x4c7da6);
    setC(mFrond, 100 + i * 2, 0x3b668c);
    setC(mFrond, 101 + i * 2, 0x3b668c);
  }
  setC(mDome, 22, 0x263d54); setC(mDome, 23, 0x6b8299);
  for (i = 0; i < 8; i++) setC(mDome, 24 + i, 0xeef7ff);
  setC(mFrond, 104, 0x1f3347); setC(mFrond, 105, 0x263d54); setC(mFrond, 106, 0x263d54);
  for (i = 0; i < 42; i++) setC(mFish, i, (i % 3) ? 0xcce4f8 : 0xeef8ff);
  for (i = 0; i < 3; i++) schools.push({ per: 9.5 + i * 2.3, off: i * 3.1, side: (i & 1) ? 1 : -1 });

  [mPeak, mDome, mBox, mCyl, mFrond, mArch, mFish].forEach(function (m) {
    m.instanceColor.needsUpdate = true;
    for (var n = 0; n < m.count; n++) hide(m, n);
    m.instanceMatrix.needsUpdate = true;
  });

  var w6 = 0, w7 = 0, w8 = 0, lastTr = 0, lastT = 0, init = false;
  function stepW(w, tgt, st) { return w < tgt ? Math.min(tgt, w + st) : Math.max(tgt, w - st); }

  const offsets=Array.from({length:42},(_,n)=>[(sr(n+5)-.5)*3.4,(sr(n+55)-.5)*5.2,.75+sr(n+90)*.45])
  function upload(mesh){if(mesh.visible&&mesh.dirty8){mesh.instanceMatrix.needsUpdate=true;mesh.dirty8=false}}
  return function update(t, travel, region, menu) {
    t = t || 0; travel = travel || 0;
    if (!init || travel<lastTr || menu) {
      w6 = region === 6 ? 1 : 0; w7 = region === 7 ? 1 : 0; w8 = region === 8 ? 1 : 0;
      lastTr = travel; lastT = t; init = true;
    }
    var dt = Math.min(0.1, Math.max(0, t - lastT)), dTr = Math.abs(travel - lastTr);
    lastT = t; lastTr = travel;
    var st = dTr * 0.016 + (dTr < 0.001 ? dt * 0.55 : 0);
    w6 = stepW(w6, region === 6 ? 1 : 0, st);
    w7 = stepW(w7, region === 7 ? 1 : 0, st);
    w8 = stepW(w8, region === 8 ? 1 : 0, st);
    var e6 = w6 * w6 * (3 - 2 * w6), e7 = w7 * w7 * (3 - 2 * w7), e8 = w8 * w8 * (3 - 2 * w8);

    for (i = 0; i < 16; i++) {
      var f = fj[i], pi = i * 4;
      if (e6 > 0.01) {
        var z = wrapZ(f.z, travel), sink = (1 - e6) * 20, sc = 0.25 + 0.75 * e6;
        put(mPeak, pi, f.x, f.h * 0.45 * sc - sink, z, 0, f.ry, 0, f.r * sc, f.h * sc, f.r * sc);
        put(mPeak, pi + 1, f.x, f.h * 0.79 * sc - sink, z, 0, f.ry, 0, f.r * 0.45 * sc, f.h * 0.34 * sc, f.r * 0.45 * sc);
        var px = f.s * (21.5 + f.p1 * 3.5);
        put(mPeak, pi + 2, px, 2.2 * sc - sink, z - 3, 0, f.p1 * 6, 0, 1.3 * sc, 4.4 * sc, 1.3 * sc);
        put(mPeak, pi + 3, px + f.s * 1.8, 1.8 * sc - sink, z + 3.5, 0, f.p2 * 6, 0, 1.1 * sc, 3.6 * sc, 1.1 * sc);
      } else { hide(mPeak, pi); hide(mPeak, pi + 1); hide(mPeak, pi + 2); hide(mPeak, pi + 3); }
    }

    for (i = 0; i < 10; i++) {
      var g = trp[i], di = i * 2;
      if (e7 > 0.01) {
        var z2 = wrapZ(g.z, travel), sk2 = (1 - e7) * 9, sc2 = 0.2 + 0.8 * e7;
        put(mDome, di, g.x, -0.35 - sk2, z2, 0, g.ph, 0, g.rx * sc2, g.h * sc2, g.rz * sc2);
        put(mDome, di + 1, g.x + g.s * 1.4, 0.55 * sc2 - sk2, z2 - 0.8, 0, g.ph + 1, 0, g.rx * 0.62 * sc2, g.h * 0.85 * sc2, g.rz * 0.62 * sc2);
        for (j = 0; j < 2; j++) {
          var ti = (i * 2 + j) * 3, fi = (i * 2 + j) * 5;
          var tx = g.x - g.s * (2.6 + j * 1.4), ty = 0.5 * sc2 - sk2, tz = z2 + (j ? 2.4 : -2.2);
          for (k = 0; k < 3; k++) {
            var rz = g.s * (0.14 + k * 0.17) + Math.sin(t * 1.6 + g.ph + j) * 0.03;
            var seg = 2.05 * sc2, dx = -Math.sin(rz) * seg, dy = Math.cos(rz) * seg;
            put(mCyl, ti + k, tx + dx * 0.5, ty + dy * 0.5, tz, 0, 0, rz, 0.68 * sc2, seg * 1.06, 0.68 * sc2);
            tx += dx; ty += dy;
          }
          for (k = 0; k < 5; k++) {
            var ay = k * 1.256 + g.ph + j, sw = Math.sin(t * 2.1 + ay) * 0.1;
            put(mFrond, fi + k, tx + Math.sin(ay) * 1.15 * sc2, ty - 0.12 * sc2, tz + Math.cos(ay) * 1.15 * sc2, 0.42 + sw, ay, 0, 0.44 * sc2, 0.09 * sc2, 1.55 * sc2);
          }
        }
      } else {
        hide(mDome, di); hide(mDome, di + 1);
        for (k = 0; k < 6; k++) hide(mCyl, i * 6 + k);
        for (k = 0; k < 10; k++) hide(mFrond, i * 10 + k);
      }
    }

    for (i = 0; i < 16; i++) {
      var v = ven[i], bi = i * 3, ri = 64 + i * 2;
      if (e8 > 0.01) {
        var z3 = wrapZ(v.z, travel), sk3 = (1 - e8) * 14, sc3 = 0.25 + 0.75 * e8;
        put(mBox, bi, v.s * 22.8, 0.55 * sc3 - sk3, z3, 0, 0, 0, 6.2, 1.4 * sc3, 13.8);
        put(mBox, bi + 1, v.s * 23.6, (1.1 + v.h1 * 0.5) * sc3 - sk3, z3 - 2.6, 0, 0, 0, v.w1 * sc3, v.h1 * sc3, v.d1 * sc3);
        put(mBox, bi + 2, v.s * 24.4, (1.1 + v.h2 * 0.5) * sc3 - sk3, z3 + 3.0, 0, 0, 0, v.w2 * sc3, v.h2 * sc3, 5.2 * sc3);
        put(mPeak, ri, v.s * 23.6, (1.1 + v.h1 + 0.95) * sc3 - sk3, z3 - 2.6, 0, 0.785, 0, v.w1 * 0.78 * sc3, 2.0 * sc3, v.d1 * 0.78 * sc3);
        put(mPeak, ri + 1, v.s * 24.4, (1.1 + v.h2 + 0.95) * sc3 - sk3, z3 + 3.0, 0, 0.785, 0, v.w2 * 0.78 * sc3, 2.0 * sc3, 4.0 * sc3);
        put(mCyl, 60 + i, v.s * 18.8, 1.3 * sc3 - sk3, z3 + 0.4, 0, 0, 0, 0.42 * sc3, 3.2 * sc3, 0.42 * sc3);
      } else {
        hide(mBox, bi); hide(mBox, bi + 1); hide(mBox, bi + 2);
        hide(mPeak, ri); hide(mPeak, ri + 1); hide(mCyl, 60 + i);
      }
    }
    for (i = 0; i < 3; i++) {
      var ai = i * 3, pbi = 48 + i * 2;
      if (e8 > 0.01) {
        var zb = wrapZ(br[i].z, travel), skb = (1 - e8) * 12, scb = 0.3 + 0.7 * e8;
        put(mArch, ai, 0, -skb, zb, 0, 0, 0, 20.6, 8.0 * scb, 26);
        put(mArch, ai + 1, 0, 0.55 * scb - skb, zb - 1.85, 0, 0, 0, 20.6, 8.4 * scb, 3.5);
        put(mArch, ai + 2, 0, 0.55 * scb - skb, zb + 1.85, 0, 0, 0, 20.6, 8.4 * scb, 3.5);
        put(mBox, pbi, -20.8, 1.6 * scb - skb, zb, 0, 0, 0, 2.6, 3.6 * scb, 5.2);
        put(mBox, pbi + 1, 20.8, 1.6 * scb - skb, zb, 0, 0, 0, 2.6, 3.6 * scb, 5.2);
      } else {
        hide(mArch, ai); hide(mArch, ai + 1); hide(mArch, ai + 2);
        hide(mBox, pbi); hide(mBox, pbi + 1);
      }
    }

    var dPer = 11.5, dCyc = Math.floor(t / dPer), dLoc = t - dCyc * dPer;
    var dSide = (dCyc & 1) ? 1 : -1, dBaseX = dSide * (9.6 + (dCyc % 3) * 1.1);
    for (i = 0; i < 2; i++) {
      var dl = dLoc - i * 0.24;
      if (dl > 0 && dl < 4.0) {
        var u = dl / 2.0, lp = u - Math.floor(u);
        var dx = dBaseX + dSide * (i ? 1.5 : 0), dz = -44 + dl * 12.5;
        var dy = Math.sin(lp * Math.PI) * 3.4 - 0.65;
        var vy = Math.cos(lp * Math.PI) * 3.4 * Math.PI * 0.5, pitch = Math.atan2(vy, 12.5);
        var cp = Math.cos(pitch), sp = Math.sin(pitch);
        put(mDome, 20 + i, dx, dy, dz, -pitch, 0, 0, 0.52, 0.56, 2.05);
        put(mFrond, 100 + i * 2, dx, dy + 0.55 * cp, dz - 0.55 * sp, -pitch - 0.3, 0, 0, 0.12, 0.62, 0.55);
        put(mFrond, 101 + i * 2, dx, dy - 1.9 * sp, dz - 1.9 * cp, -pitch + Math.sin(t * 15 + i) * 0.3, 0, 0, 1.05, 0.1, 0.62);
      } else { hide(mDome, 20 + i); hide(mFrond, 100 + i * 2); hide(mFrond, 101 + i * 2); }
    }

    var wPer = 17.5, wCyc = Math.floor((t + 5) / wPer), wLoc = (t + 5) - wCyc * wPer;
    if (wLoc > 0 && wLoc < 6.4) {
      var wp = wLoc / 6.4, wSide = (wCyc & 1) ? -1 : 1, wx = wSide * (10.6 + (wCyc % 2) * 1.8);
      var wz = -42 + wp * 26, wy = Math.sin(wp * Math.PI) * 5.0 - 1.3;
      var wvy = Math.cos(wp * Math.PI) * 5.0 * Math.PI / 6.4, wpitch = Math.atan2(wvy, 4.1);
      var wroll = Math.sin(wp * Math.PI) * 0.45 * wSide, wcp = Math.cos(wpitch), wsp = Math.sin(wpitch);
      put(mDome, 22, wx, wy, wz, -wpitch, 0, wroll, 1.65, 1.45, 4.3);
      put(mDome, 23, wx, wy - 0.45 * wcp + 1.1 * wsp, wz + 0.45 * wsp + 1.1 * wcp, -wpitch, 0, wroll, 1.2, 0.85, 2.4);
      put(mFrond, 104, wx, wy - 4.1 * wsp, wz - 4.1 * wcp, -wpitch + Math.sin(t * 5) * 0.18, 0, wroll, 2.8, 0.16, 1.35);
      put(mFrond, 105, wx + 1.5, wy - 0.2, wz + 0.5, -wpitch, 0.4, wroll - 0.4, 1.7, 0.14, 0.65);
      put(mFrond, 106, wx - 1.5, wy - 0.2, wz + 0.5, -wpitch, -0.4, wroll + 0.4, 1.7, 0.14, 0.65);
      for (k = 0; k < 8; k++) {
        var spU = (wLoc - 0.8 - k * 0.16) / 2.2;
        if (spU > 0 && spU < 1) {
          var sRad = 0.25 + spU * 0.75, spAng = k * 0.8;
          var sx = wx + Math.cos(spAng) * spU * 1.4, sz = wz + 1.6 * wcp + Math.sin(spAng) * spU * 0.9;
          var sy = Math.max(0.2, wy + 1.1 * wcp + 1.6 * wsp) + (spU * 6.5 - spU * spU * 4.2);
          put(mDome, 24 + k, sx, sy, sz, 0, spAng, 0, sRad, sRad * 1.1, sRad);
        } else hide(mDome, 24 + k);
      }
    } else {
      hide(mDome, 22); hide(mDome, 23); hide(mFrond, 104); hide(mFrond, 105); hide(mFrond, 106);
      for (k = 0; k < 8; k++) hide(mDome, 24 + k);
    }

    for (i = 0; i < 3; i++) {
      var sc = schools[i], cyc = Math.floor((t + sc.off) / sc.per), loc = (t + sc.off) - cyc * sc.per;
      var p = loc / sc.per, sd4 = (cyc & 1) ? sc.side : -sc.side;
      var sx0 = sd4 * (10.5 + Math.sin(p * 6.28 + i) * 1.6), sz0 = -54 + p * 68;
      var vis = Math.sin(p * Math.PI);
      for (j = 0; j < 14; j++) {
        var idx = i * 14 + j;
        if (vis > 0.08) {
          var ox = offsets[idx][0], oz = offsets[idx][1];
          var hop = Math.sin(t * 5.5 + idx * 0.9);
          var fx = sx0 + ox, fy = hop * 0.38 + 0.05, fz = sz0 + oz;
          var s = offsets[idx][2] * Math.min(1, vis * 3);
          put(mFish, idx, fx, fy, fz, -hop * 0.25, Math.sin(t * 9 + idx) * 0.25, 0, 0.28 * s, 0.42 * s, 1.35 * s);
        } else hide(mFish, idx);
      }
    }

    mPeak.visible=!!(e6||e8);mBox.visible=mArch.visible=!!e8;mCyl.visible=!!(e7||e8)
    upload(mPeak);
    upload(mDome);
    upload(mBox);
    upload(mCyl);
    upload(mFrond);
    upload(mArch);
    upload(mFish);
  };
}
