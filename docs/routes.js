(function (root) {
  'use strict';

  const X_MIN = 85;
  const X_MAX = 315;
  const DX_MIN = 48;
  const DX_EARLY_MAX = 100;
  const DX_LATE_MAX = 132;
  const STEP_D = 300;
  
  const ROCK_MIN = 35;
  const ROCK_MAX = 365;
  const SAFE_SHIP = 106;
  const SAFE_OTHER = 95;
  const COIN_ALL = [0.28, 0.52, 0.76];
  const COIN_EVENT = [0.28, 0.76];
  const KINDS = ['Gemi', 'Girdap', 'Kaya', 'Kütük'];
  const EVENTS = ['nitro', 'nitro', 'tunnel', 'ramp', 'ramp'];

  let fallbackSeq = 0;

  function mix32(x) {
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return (x ^ (x >>> 16)) >>> 0;
  }

  function makeRng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x9e3779b9) >>> 0;
      return mix32(s) / 4294967296;
    };
  }

  function shuffle(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function pickFromIntervals(rng, aMin, aMax, bMin, bMax) {
    const aLen = aMin <= aMax ? aMax - aMin + 1 : 0;
    const bLen = bMin <= bMax ? bMax - bMin + 1 : 0;
    const total = aLen + bLen;
    if (total <= 0) return null;
    const idx = Math.floor(rng() * total);
    return idx < aLen ? aMin + idx : bMin + (idx - aLen);
  }

  function baseStagePerm(streamSeed, cycle, count) {
    const rng = makeRng(mix32((streamSeed ^ Math.imul(cycle + 1, 0x9e3779b1)) >>> 0));
    return shuffle(Array.from({length:count},(_,i)=>i), rng);
  }

  function stageValue(streamSeed, index, count=6) {
    const cycle = Math.floor(index / count);
    const pos = index % count;
    const perm = baseStagePerm(streamSeed, cycle,count);
    if (cycle > 0) {
      const prevLast = baseStagePerm(streamSeed, cycle - 1,count)[count-1];
      if (perm[0] === prevLast) {
        const swapIdx = 1 + (mix32((streamSeed ^ Math.imul(cycle + 1, 0x85ebca6b)) >>> 0) % 4);
        const tmp = perm[0];
        perm[0] = perm[swapIdx];
        perm[swapIdx] = tmp;
      }
    }
    return perm[pos];
  }

  function buildEventBag(rng, prevEndedWithEvent) {
    const bag = new Array(12).fill('');
    const start = prevEndedWithEvent ? 1 : 0;
    const slack = (12 - start) - 9;
    const gaps = [0, 1, 1, 1, 1, 0];
    const order = shuffle([0, 1, 2, 3, 4, 5], rng);
    for (let i = 0; i < slack; i++) {
      gaps[order[i]] += 1;
    }
    const events = shuffle(EVENTS.slice(), rng);
    let slot = start + gaps[0];
    for (let i = 0; i < events.length; i++) {
      bag[slot] = events[i];
      slot += 1 + gaps[i + 1];
    }
    return bag;
  }

  function makeVoyage(seed) {
    const baseSeed = seed >>> 0;
    const gateRng = makeRng(mix32((baseSeed ^ 0x243f6a88) >>> 0));
    const stageSeed = mix32((baseSeed ^ 0xb7e15162) >>> 0);
    const regionSeed = mix32((stageSeed ^ 0x13579bdf) >>> 0);
    const weatherSeed = mix32((stageSeed ^ 0x2468ace1) >>> 0);

    let gateNum = 0;
    let bandBag = [];
    let kindBag = [];
    let omitBag = [];
    let eventBag = [];
    let prevEndedWithEvent = false;
    let prevOmitted = false;

    function nextBand() {
      if (bandBag.length === 0) {
        bandBag = shuffle([0, 0, 1, 1, 2, 2], gateRng);
      }
      return bandBag.pop();
    }

    function nextKind() {
      if (kindBag.length === 0) {
        kindBag = shuffle(KINDS.concat(KINDS), gateRng);
      }
      return kindBag.pop();
    }

    function nextOmit() {
      if (omitBag.length === 0) {
        omitBag = shuffle([true, false, false, false, false, false, false, false], gateRng);
        if (prevOmitted && omitBag[omitBag.length - 1]) {
          const swapIdx = Math.floor(gateRng() * (omitBag.length - 1));
          omitBag[omitBag.length - 1] = false;
          omitBag[swapIdx] = true;
        }
      }
      const omitted = omitBag.pop();
      prevOmitted = omitted;
      return omitted;
    }

    function nextEvent() {
      if (eventBag.length === 0) {
        const fresh = buildEventBag(gateRng, prevEndedWithEvent);
        prevEndedWithEvent = fresh[11] !== '';
        eventBag = fresh.reverse();
      }
      return eventBag.pop();
    }

    function next(prev) {
      gateNum += 1;
      const prevX = prev && typeof prev.x === 'number' ? prev.x : 200;
      const prevD = prev && typeof prev.d === 'number' ? prev.d : 540;
      const d = prevD + STEP_D;
      

      const t = gateNum <= 10 ? 0 : Math.min(1, (gateNum - 10) / 50);
      const maxDx = Math.round(DX_EARLY_MAX + (DX_LATE_MAX - DX_EARLY_MAX) * t);
      const band = nextBand();
      const span = maxDx - DX_MIN;
      const bandMin = band === 0 ? DX_MIN : DX_MIN + Math.floor((span * band) / 3) + 1;
      const bandMax = band === 2 ? maxDx : DX_MIN + Math.floor((span * (band + 1)) / 3);

      let x = pickFromIntervals(
        gateRng,
        Math.max(X_MIN, prevX - bandMax),
        Math.min(X_MAX, prevX - bandMin),
        Math.max(X_MIN, prevX + bandMin),
        Math.min(X_MAX, prevX + bandMax)
      );
      if (x === null) {
        x = pickFromIntervals(
          gateRng,
          Math.max(X_MIN, prevX - maxDx),
          Math.min(X_MAX, prevX - DX_MIN),
          Math.max(X_MIN, prevX + DX_MIN),
          Math.min(X_MAX, prevX + maxDx)
        );
      }
      if (x === null) {
        x = 200;
      }

      const place = (prevX + x) / 2; const event = nextEvent();
      const fracs = event ? COIN_EVENT : COIN_ALL;
      const coins = [];
      for (let i = 0; i < fracs.length; i++) {
        const f = fracs[i];
        coins.push({
          x: Math.round(prevX + (x - prevX) * f),
          d: Math.round(prevD + STEP_D * f)
        });
      }

      const kind = nextKind();
      let rock = null;
      if (!nextOmit()) {
        const midX = (prevX + x) * 0.5;
        const safe = kind === 'Gemi' ? SAFE_SHIP : SAFE_OTHER;
        rock = pickFromIntervals(
          gateRng,
          ROCK_MIN,
          Math.min(ROCK_MAX, Math.floor(midX - safe)),
          Math.max(ROCK_MIN, Math.ceil(midX + safe)),
          ROCK_MAX
        );
      }

      return { x, d, place, coins, event, kind, rock };
    }

    function stage(index) {
      const idx = Math.max(0, Math.floor(Number(index) || 0));
      return {
        region: stageValue(regionSeed, idx,9),
        weather: stageValue(weatherSeed, idx)
      };
    }

    return { next, stage };
  }

  function dailyKey(now = new Date()) {
    const ms = (now instanceof Date ? now.getTime() : Number(now)) + 10800000;
    const d = new Date(ms);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return '' + y + m + day;
  }

  function dailySeed(key) {
    const str = String(key);
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return mix32(h >>> 0);
  }

  function freshSeed() {
    if (typeof crypto !== 'undefined' && crypto && typeof crypto.getRandomValues === 'function') {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      return buf[0] >>> 0;
    }
    fallbackSeq = (fallbackSeq + 1) >>> 0;
    const t = Date.now() >>> 0;
    const r = (Math.random() * 0x100000000) >>> 0;
    return mix32((t ^ r ^ Math.imul(fallbackSeq, 0x9e3779b1)) >>> 0);
  }

  function newFreeVoyage(lastRegion) {
    let seed = freshSeed();
    let route = makeVoyage(seed);
    if (lastRegion === undefined || lastRegion === null) {
      return { seed, route };
    }
    for (let i = 0; i < 32 && route.stage(0).region === lastRegion; i++) {
      seed = i < 16 ? freshSeed() : mix32((seed + i + 1) >>> 0);
      route = makeVoyage(seed);
    }
    return { seed, route };
  }

  root.makeVoyage = makeVoyage;
  root.dailyKey = dailyKey;
  root.dailySeed = dailySeed;
  root.freshSeed = freshSeed;
  root.newFreeVoyage = newFreeVoyage;
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));

