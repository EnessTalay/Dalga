const career = (() => {
  const KEY = 'dalgaCareer8';
  const RANKS = [[0, 'Miço'], [150, 'Tayfa'], [450, 'Serdümen'], [1000, 'Reis'], [2000, 'Kaptan'], [3600, 'Amiral']];
  const QUESTS = [['Kapı Geç', 25, 40], ['Altın Topla', 30, 50], ['Kıl Payı', 10, 60]];
  const UPG = [
    ['Motor', [60, 130, 240], l => `+${l * 3}% hız`],
    ['Dümen', [60, 130, 240], l => `+${l * 4}% tepki`],
    ['Zırh', [80, 160, 280], l => l ? `${40 - l * 10} kapıda 1 kalkan` : 'Kalkan yok']
  ];
  const def = () => ({ xp: 0, d: '', p: [0, 0, 0], c: [0, 0, 0], u: {} });
  const load = () => {
    try {
      const r = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!r || typeof r !== 'object') return def();
      return {
        xp: +r.xp > 0 ? Math.floor(+r.xp) : 0, d: typeof r.d === 'string' ? r.d : '',
        p: Array.isArray(r.p) && r.p.length === 3 ? r.p.map(v => Math.max(0, v | 0)) : [0, 0, 0],
        c: Array.isArray(r.c) && r.c.length === 3 ? r.c.map(v => v ? 1 : 0) : [0, 0, 0],
        u: r.u && typeof r.u === 'object' ? r.u : {}
      };
    } catch (e) { return def(); }
  };
  const s = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
  const syncDay = d => {
    const k = String(d || (typeof dailyKey === 'function' ? dailyKey() : ''));
    if (k && s.d !== k) { s.d = k; s.p = [0, 0, 0]; s.c = [0, 0, 0]; save(); }
  };
  const rankIdx = xp => { let i = RANKS.length - 1; while (i > 0 && xp < RANKS[i][0]) i--; return i; };
  const upOf = () => {
    const k = String(typeof ship !== 'undefined' ? ship : 0);
    if (!Array.isArray(s.u[k]) || s.u[k].length < 3) s.u[k] = [0, 0, 0];
    return s.u[k];
  };
  const finish = (hit, loot, nearCount) => {
    syncDay(typeof raceDay !== 'undefined' && raceDay ? raceDay : (typeof dailyKey === 'function' ? dailyKey() : ''));
    const vals = [Math.max(0, hit | 0), Math.max(0, loot | 0), Math.max(0, nearCount | 0)];
    const prev = rankIdx(s.xp), dxp = vals[0] * 4 + vals[1] * 2 + vals[2] * 6;
    s.xp += dxp;
    const now = rankIdx(s.xp);
    let bonus = 0, done = 0;
    for (let i = 0; i < 3; i++) {
      s.p[i] += vals[i];
      if (!s.c[i] && s.p[i] >= QUESTS[i][1]) { s.c[i] = 1; bonus += QUESTS[i][2]; done++; }
    }
    if (bonus > 0) { gold += bonus; if (typeof bank === 'function') bank(); }
    save();
    const out = [`+${dxp} XP`];
    if (now > prev) out.push(`Rütbe · ${RANKS[now][1]}`);
    if (bonus > 0) out.push(`${done} Görev +${bonus} Altın`);
    return out.join(' · ');
  };
  const level = i => (typeof daily !== 'undefined' && daily) ? 0 : Math.min(3, Math.max(0, upOf()[i] | 0));
  const buy = i => {
    const u = upOf(), lv = Math.min(3, Math.max(0, u[i] | 0));
    if (lv >= 3 || gold < UPG[i][1][lv]) return;
    gold -= UPG[i][1][lv]; u[i] = lv + 1; save();
    if (typeof bank === 'function') bank();
    if (typeof refreshPort === 'function') refreshPort();
    else render();
  };
  const el = (t, css, txt) => { const n = document.createElement(t); if (css) n.style.cssText = css; if (txt != null) n.textContent = txt; return n; };
  const bar = (pct, col) => {
    const o = el('div', 'height:6px;background:#04111b;border-radius:4px;overflow:hidden;margin:3px 0 6px;border:1px solid #16445c');
    o.appendChild(el('div', `height:100%;width:${Math.max(0, Math.min(100, pct))}%;background:${col}`));
    return o;
  };
  const render = () => {
    const root = typeof $ === 'function' ? $('#career') : document.querySelector('#career');
    if (!root) return;
    syncDay(typeof dailyKey === 'function' ? dailyKey() : (typeof raceDay !== 'undefined' ? raceDay : ''));
    root.textContent = '';
    root.style.cssText = 'margin:10px auto;width:100%;max-width:100%;box-sizing:border-box;background:linear-gradient(180deg,#061826,#0b2a3d);border:1px solid #1e5b78;border-radius:12px;padding:10px;color:#f0f9ff;font:12px/1.35 system-ui,sans-serif;text-align:left';
    const r = rankIdx(s.xp), cur = RANKS[r], nxt = RANKS[r + 1], row = 'display:flex;justify-content:space-between;align-items:center;gap:6px';
    const top = el('div', row);
    top.appendChild(el('b', 'color:#5eead4;font-size:13px', `${cur[1]} · ${s.xp} XP`));
    top.appendChild(el('span', 'color:#fde047;font-size:11px', nxt ? `Sonraki · ${nxt[1]} (${nxt[0]})` : 'Azami Rütbe'));
    root.appendChild(top);
    root.appendChild(bar(nxt ? ((s.xp - cur[0]) / (nxt[0] - cur[0])) * 100 : 100, '#5eead4'));
    root.appendChild(el('div', 'color:#5eead4;font-weight:700;margin:6px 0 3px;font-size:11px;letter-spacing:.4px', 'GÜNLÜK GÖREVLER'));
    QUESTS.forEach((q, i) => {
      const v = Math.min(s.p[i], q[1]), ok = !!s.c[i], rw = el('div', row);
      rw.appendChild(el('span', 'color:#f0f9ff', `${q[0]} (${v}/${q[1]})`));
      rw.appendChild(el('span', `color:${ok ? '#5eead4' : '#fde047'};font-weight:700`, ok ? `✓ +${q[2]} Altın` : `+${q[2]} Altın`));
      root.appendChild(rw); root.appendChild(bar((v / q[1]) * 100, ok ? '#5eead4' : '#fde047'));
    });
    const u = upOf(), uh = el('div', `${row};margin:6px 0 4px`);
    uh.appendChild(el('span', 'color:#5eead4;font-weight:700;font-size:11px;letter-spacing:.4px', fleet[ship][0]+' · YÜKSELTMELER'));
    if (typeof daily !== 'undefined' && daily) uh.appendChild(el('span', 'color:#fde047;font-size:10px', 'Günlükte kapalı'));
    root.appendChild(uh);
    UPG.forEach((it, i) => {
      const lv = Math.min(3, Math.max(0, u[i] | 0)), max = lv >= 3, cost = max ? 0 : it[1][lv], can = !max && gold >= cost;
      const box = el('div', `${row};background:#072030;border:1px solid #16445c;border-radius:8px;padding:6px 7px;margin-top:5px`), info = el('div', 'min-width:0');
      info.appendChild(el('div', 'font-weight:700;color:#f0f9ff', `${it[0]} Sv. ${lv}/3`));
      info.appendChild(el('div', 'font-size:11px;color:#b8e6f5', max ? it[2](lv) : `${it[2](lv)} → ${it[2](lv + 1)}`));
      const btn = el('button', `flex:0 0 auto;border:0;border-radius:6px;min-height:44px;padding:5px 8px;font:700 11px system-ui,sans-serif;cursor:${can ? 'pointer' : 'default'};background:${max ? '#13374c' : (can ? '#fde047' : '#1b3d52')};color:${max ? '#5eead4' : (can ? '#061826' : '#8ab4c9')}`, max ? 'MAX' : `${cost} Altın`);
      btn.type = 'button'; btn.disabled = !can; btn.addEventListener('click', () => buy(i));
      box.appendChild(info); box.appendChild(btn); root.appendChild(box);
    });
  };
  return { finish, level, render };
})();
