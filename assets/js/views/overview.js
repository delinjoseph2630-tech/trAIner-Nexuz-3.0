/* trAIner — Command Center */
(function () {
  const T = window.T;

  function render(el) {
    const s = T.sector(), cfg = T.cfg(), r = T.rng(s.key + 'ov'), k = s.kpi;
    const L = T.data.learners(s.key);
    const days = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 29 + i); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }); });
    const base = [], withT = [];
    let b = k.completion - 22, w = k.completion - 20;
    for (let i = 0; i < 30; i++) { b = T.clamp(b + (r() - 0.5) * 2.2, 50, 75); w = T.clamp(w + (r() - 0.25) * 2, 55, k.completion + 3); base.push(+b.toFixed(1)); withT.push(+(i > 6 ? w : b + r()).toFixed(1)); }
    const spark = (seed, up = true) => { const rr = T.rng(seed); let v = 50; return Array.from({ length: 16 }, () => (v = T.clamp(v + (rr() - (up ? 0.38 : 0.62)) * 12, 5, 95))); };

    const kpis = [
      { id: 'k1', label: `Active ${s.people.toLowerCase()} now`, icon: 'users', val: k.active, d: '+6.2%', up: true },
      { id: 'k2', label: 'Friction events today', icon: 'zap', val: k.friction, d: '−11.4%', up: true },
      { id: 'k3', label: 'Modality shifts today', icon: 'repeat', val: Math.round(k.friction * 0.82), d: '82% of events', up: true },
      { id: 'k4', label: 'Cognitive Debt repaid', icon: 'database', val: 96.8, unit: '%', dec: 1, d: 'work conserved', up: true },
      { id: 'k5', label: 'Task completion', icon: 'target', val: k.completion, unit: '%', dec: 1, d: '+19.6 pts vs baseline', up: true },
      { id: 'k6', label: 'TTC vs baseline', icon: 'clock', val: -k.ttc, unit: '%', d: 'faster resolution', up: true }
    ];

    const heatRows = s.concepts;
    const hours = ['08', '10', '12', '14', '16', '18', '20'];
    const heat = heatRows.map(() => hours.map(() => r()));
    heat[1][3] = 0.97; heat[0][4] = 0.88; heat[3][2] = 0.8;

    const cls = { conceptual: 38 + r() * 8, procedural: 22 + r() * 8, syntax: 12 + r() * 6, tool: 10 + r() * 6, environment: 4 + r() * 3 };
    const clsTot = Object.values(cls).reduce((a, b) => a + b, 0);
    const modEff = Object.entries(T.data.modalities).filter(([m]) => cfg.modalities.includes(m)).map(([m, d]) => ({ label: d.label, value: Math.round(62 + r() * 30) })).sort((a, b) => b.value - a.value);
    const atRisk = L.filter((l) => l.status.k !== 'ontrack').sort((a, b) => b.cd - a.cd).slice(0, 5);

    el.innerHTML = `
      <div class="hero">
        <div class="ic" style="width:46px;height:46px;border-radius:13px;display:grid;place-items:center;background:${s.color}22;color:${s.color}">${T.icon(s.icon)}</div>
        <div><h2>${s.org}</h2><p>trAIner is running as a middleware overlay on existing systems: no migration, no re-authored content, deadlines unchanged.</p></div>
        <span class="spacer"></span>
        <span class="live-pill"><i></i>LIVE</span>
        <button class="btn primary" onclick="T.go('live')">${T.icon('play')}Open live session demo</button>
      </div>
      <div class="grid">
        ${kpis.map((x, i) => `<div class="card kpi s2"><div class="label">${T.icon(x.icon)}${x.label}</div>
          <div class="val" id="${x.id}" data-v="${x.val}">${T.fmt(x.val, x.dec || 0)}<small>${x.unit || ''}</small></div>
          <div class="foot"><span class="delta ${x.up ? 'up' : 'down'}">${x.d}</span><div class="spark">${T.spark(spark(s.key + i), s.color)}</div></div></div>`).join('')}
      </div>

      <div class="grid mt">
        <div class="card s8"><div class="card-h">${T.icon('trend')}<h3>Task completion rate · last 30 days</h3><span class="sub">trAIner overlay vs pre-deployment baseline</span>
          <div class="right legend"><span><i style="background:${s.color}"></i>With trAIner</span><span><i style="background:#64748b"></i>Baseline</span></div></div>
          ${T.lineChart([{ data: base, color: '#64748b', dash: true, width: 1.6 }, { data: withT, color: s.color, area: true, endDot: true }], { w: 780, h: 240, min: 40, max: 100, labels: days, vlines: [{ i: 7, color: '#22d3ee', label: 'trAIner enabled' }], yFmt: (v) => Math.round(v) + '%' })}
        </div>
        <div class="card s4"><div class="card-h">${T.icon('activity')}<h3>Live friction feed</h3><span class="right"><span class="live-pill"><i></i>STREAM</span></span></div>
          <div class="feed" id="feed" style="height:252px;overflow:hidden"></div></div>
      </div>

      <div class="grid mt">
        <div class="card s6"><div class="card-h">${T.icon('grid')}<h3>Friction heatmap</h3><span class="sub">concept × time of day</span></div>
          <div class="heat" style="grid-template-columns:150px repeat(${hours.length},1fr)">
            ${heat.map((row, i) => `<div class="hl">${heatRows[i]}</div>` + row.map((v) => `<div class="cell" title="${Math.round(v * 100)} friction events" style="background:rgba(${v > 0.75 ? '244,63,94' : v > 0.45 ? '245,158,11' : '124,92,255'},${0.12 + v * 0.75})"></div>`).join('')).join('')}
            <div></div>${hours.map((h) => `<div class="hx">${h}:00</div>`).join('')}
          </div></div>
        <div class="card s3"><div class="card-h">${T.icon('brain')}<h3>Difficulty sources</h3><span class="sub">NLP classifier</span></div>
          <div class="row" style="gap:14px">${T.donut(Object.entries(cls).map(([c, v]) => ({ value: v, color: T.data.categories[c].color })), { size: 130, center: k.friction, sub: 'events' })}
          <div class="legend" style="flex-direction:column;gap:6px">${Object.entries(cls).map(([c, v]) => `<span><i style="background:${T.data.categories[c].color}"></i>${T.data.categories[c].label} <b style="color:#fff">${Math.round((v / clsTot) * 100)}%</b></span>`).join('')}</div></div></div>
        <div class="card s3"><div class="card-h">${T.icon('sparkles')}<h3>Modality effectiveness</h3><span class="sub">resolved ≤ 5 min</span></div>${T.hbars(modEff, { unit: '%' })}</div>
      </div>

      <div class="grid mt">
        <div class="card s4"><div class="card-h">${T.icon('branch')}<h3>Dual-Track engine</h3></div>
          <div class="lane"><div class="lane-h">${T.icon('book')}Upskilling track · LMS overlay</div>
            <div class="mini-stats" style="grid-template-columns:repeat(3,1fr)"><div><span>Modules</span><b>${T.fmt(Math.round(k.active * 3.4))}</b></div><div><span>Shifts</span><b>${Math.round(k.friction * 0.6)}</b></div><div><span>Final exams</span><b style="color:#4ade80">Fixed</b></div></div></div>
          <div class="lane" style="margin-bottom:0"><div class="lane-h">${T.icon('branch')}Operational track · execution overlay</div>
            <div class="mini-stats" style="grid-template-columns:repeat(3,1fr)"><div><span>Tickets</span><b>${Math.round(k.active * 0.4)}</b></div><div><span>Stagnant</span><b style="color:#fbbf24">${Math.round(k.friction * 0.12)}</b></div><div><span>Deadlines</span><b style="color:#4ade80">Immutable</b></div></div></div>
          <button class="btn sm mt" onclick="T.go('ops')">${T.icon('arrow')}Open operational track</button></div>
        <div class="card s4"><div class="card-h">${T.icon('shield')}<h3>Cohort persistence flags</h3><span class="sub">hard-floor, aggregated</span></div>
          ${[[s.concepts[1], 'Cohort B', 7], [s.concepts[0], 'Cohort A', 5], [s.concepts[4], 'Cohort D', 6]].map(([c, co, n], i) => `
            <div class="trow"><div class="fi tone-${i ? 'warn' : 'bad'}" style="width:30px;height:30px;border-radius:9px;display:grid;place-items:center">${T.icon('alert')}</div>
            <div class="tt"><b>${c}</b><span>${co} · ${n} ${s.people.toLowerCase()} hit the hard floor · k-anonymity ≥ 5</span></div>
            <span class="badge ${i ? 'warn' : 'bad'}">${i ? 'Watch' : 'Act'}</span></div>`).join('')}
          <div class="sm dim mt">${T.icon('lock')} Individual identities are never shown in cohort flags.</div></div>
        <div class="card s4"><div class="card-h">${T.icon('alert')}<h3>Highest Friction Index now</h3><span class="right"><button class="btn sm ghost" onclick="T.go('learners')">View all</button></span></div>
          ${atRisk.map((l) => `<div class="trow" style="cursor:pointer" onclick="T.go('learners')">${cfg.pseudo ? `<div class="avatar" style="background:#334155">${T.icon('user')}</div>` : T.avatar(l.name)}
            <div class="tt"><b>${T.who(l)}</b><span>${l.gap} · ${l.last}m ago</span></div>
            <div class="cdcell" style="min-width:90px"><div class="bar"><i style="width:${l.cd}%;background:${T.cdColor(l.cd, cfg.threshold)}"></i></div><b>${l.cd}</b></div></div>`).join('')}
        </div>
      </div>`;

    // live feed
    const feed = T.$('#feed');
    const mods = Object.values(T.data.modalities).filter((_, i) => cfg.modalities.includes(Object.keys(T.data.modalities)[i]));
    const ev = () => {
      const l = T.pick(L), c = T.pick(s.concepts), roll = Math.random();
      const e = roll < 0.3 ? ['bad', 'zap', `<b>${T.who(l)}</b> · friction on <b>${c}</b> · FI ${T.ri(cfg.threshold, 92)}`]
        : roll < 0.58 ? ['accent', 'sparkles', `<b>${T.who(l)}</b> → ${T.pick(mods).label} for <b>${c}</b>`]
        : roll < 0.85 ? ['good', 'check', `<b>${T.who(l)}</b> recovered · ${T.rand(2, 7).toFixed(1)} WU debt repaid`]
        : ['warn', 'branch', `Ticket <b>${T.pick(['PAY', 'OPS', 'DATA', 'CORE'])}-${T.ri(100, 480)}</b> stagnant ${T.ri(30, 70)}h → micro-sequenced into 3 steps`];
      const d = document.createElement('div'); d.className = 'feed-item';
      d.innerHTML = `<div class="fi tone-${e[0]}">${T.icon(e[1])}</div><div><div class="ft">${e[2]}</div><div class="fm">${T.now()} · ${T.pick(s.roles)}</div></div>`;
      feed.prepend(d); while (feed.children.length > 7) feed.lastChild.remove();
    };
    for (let i = 0; i < 6; i++) ev();
    T.every(ev, 2600);
    T.every(() => {
      ['k1', 'k2', 'k3'].forEach((id) => { const n = T.$('#' + id); if (!n) return; const v = +n.dataset.v + (id === 'k1' ? T.ri(-4, 6) : T.ri(0, 2)); n.dataset.v = v; n.firstChild.textContent = T.fmt(v); });
    }, 3000);
  }

  T.views.overview = { title: 'Command Center', sub: () => 'Cross-sector adaptive intelligence · ' + T.sector().name + ' profile', render };
})();
