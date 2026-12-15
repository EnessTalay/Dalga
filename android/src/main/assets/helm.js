function helm(x, v, target, dt, response=1) {
  const MIN = 35, MAX = 365, MAX_V = 490*response;
  const tgt = Math.max(MIN, Math.min(MAX, target));
  if (!(dt > 0)) return [Math.max(MIN, Math.min(MAX, x)), v];
  const h = Math.min(dt, 0.05);
  const e0 = x - tgt;
  const w = (v * e0 > 0 ? 30 : 23)*response;
  const decay = Math.exp(-w * h);
  const c2 = v + w * e0;
  let nx = tgt + decay * (e0 + c2 * h);
  let nv = decay * (v - w * c2 * h);
  const dv = nv - v;
  const maxDv = (dv * v < 0 ? 14800 : 10100) * h * response;
  let clamped = false;
  if (Math.abs(dv) > maxDv) {
    nv = v + Math.sign(dv) * maxDv;
    clamped = true;
  }
  if (Math.abs(nv) > MAX_V) {
    nv = Math.sign(nv) * MAX_V;
    clamped = true;
  }
  const maxDx = MAX_V * h;
  if (clamped) {
    const dx = 0.5 * (v + nv) * h;
    nx = x + Math.max(-maxDx, Math.min(maxDx, dx));
  } else {
    const dx = nx - x;
    if (Math.abs(dx) > maxDx) nx = x + Math.sign(dx) * maxDx;
  }
  if (nx <= MIN) { nx = MIN; if (nv < 0) nv = 0; }
  else if (nx >= MAX) { nx = MAX; if (nv > 0) nv = 0; }
  if (Math.abs(tgt - nx) < 0.05 && Math.abs(nv) < 0.5) {
    nx = tgt;
    nv = 0;
  }
  return [nx, nv];
}

