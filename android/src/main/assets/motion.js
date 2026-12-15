function makeMotion(cam) {
  const baseFov = cam.fov;
  let pt = -1, ptr = 0, pv = 0, pf = 0, spd = 20, dSpd = 0;
  let y = 0, rx = .035, ry = 0, rz = 0, dmg = 0, dmgDir = 1, air = 0;
  return function(craft, height, bx, v, flight, altitude, travel, t, menu, steady, nitro, flash) {
    const first = pt < 0 || t < pt || t - pt > .5;
    const dt = first ? 1 / 60 : Math.max(.001, Math.min(.05, t - pt));
    pt = t;
    const hc = height(bx, 0), hf = height(bx, -1.8), ha = height(bx, 1.8);
    const hr = height(bx + 1, 0), hl = height(bx - 1, 0);
    const hAvg = hc * .4 + (hf + ha + hr + hl) * .15;
    const rawSpd = first || travel < ptr ? 20 : Math.max(0, Math.min(60, (travel - ptr) / dt));
    ptr = travel;
    const prevSpd = spd;
    spd += (rawSpd - spd) * (1 - Math.exp(-6 * dt));
    const acc = first ? 0 : Math.max(-40, Math.min(40, (spd - prevSpd) / dt));
    dSpd += (acc - dSpd) * (1 - Math.exp(-8 * dt));
    const dv = first ? 0 : Math.max(-600, Math.min(600, (v - pv) / dt));
    pv = v;
    const fl = flash ? Math.min(1, +flash) : 0;
    if (fl > pf + .05) { dmgDir = v ? (v > 0 ? -1 : 1) : -dmgDir; dmg = Math.max(dmg, fl); }
    pf = fl;
    dmg *= Math.exp(-4.5 * dt);
    const ntr = nitro ? Math.max(0, Math.min(1, +nitro)) : 0;
    const m = steady ? 0 : 1, bob = steady ? .35 : 1;
    const water = altitude > .02 ? Math.max(0, 1 - altitude * .8) : 1;
    const fAir = flight ? (flight - .36) * .8 : 0;
    air = first ? fAir : air + (fAir - air) * (1 - Math.exp(-16 * dt));
    const tPitch = air * (steady ? .5 : 1) + .035 + ((hf - ha) / 3.6) * water * bob + m * (dSpd * .0035 + ntr * .045 - dmg * .06);
    const tYaw = -v * .00072 - m * dv * .00004;
    const tRoll = -v * .00034 + ((hr - hl) * .36) * water * bob + m * (-dv * .00018 + dmg * dmgDir * .28);
    const kPos = 1 - Math.exp(-(steady ? 10 : 14) * dt);
    const kRot = 1 - Math.exp(-(steady ? 8 : 11) * dt);
    if (first) { y = hAvg; rx = tPitch; ry = tYaw; rz = tRoll; }
    else {
      y += (hAvg - y) * kPos;
      rx += (tPitch - rx) * kRot;
      ry += (tYaw - ry) * kRot;
      rz += (tRoll - rz) * kRot;
    }
    craft.position.set(bx, .15 + y + altitude, 0);
    craft.rotation.set(rx, ry, rz);
    const sNorm = Math.max(0, Math.min(1, (spd - 20) / 22));
    const tFov = menu || steady ? baseFov : baseFov + sNorm * 8 + ntr * 6;
    const nFov = cam.fov + (tFov - cam.fov) * (1 - Math.exp(-6 * dt));
    if (Math.abs(nFov - cam.fov) > 1e-4) { cam.fov = nFov; cam.updateProjectionMatrix(); }
  };
}
