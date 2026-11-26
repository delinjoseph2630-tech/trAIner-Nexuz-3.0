/* trAIner — Cohort & Learners */
(function () {
  const T = window.T;

  function render(el) {
    const s = T.sector(), cfg = T.cfg(), L = T.data.learners(s.key);
    let filter = 'all', q = '', sel = L.slice().sort((a, b) => b.cd - a.cd)[0];
    const counts = L.reduce((a, l) => ((a[l.status.k] = (a[l.status.k] || 0) + 1), a), {});

    el.innerHTML = `
      <div class="grid">
        ${[['users', 'Total ' + s.people.toLowerCase(), L.length, ''], ['zap', 'In friction now', counts.friction || 0, 'bad'], ['repeat', 'Recovering', counts.recovering || 0, 'warn'], ['check', 'On track', counts.ontrack || 0, 'good']].map(([i, l, v, t]) =>
          `<div class="card kpi s3"><div class="label">${T.icon(i)}${l}</div><div class="val" ${t ? `style="color:var(--${t})"` : ''}>${v}</div></div>`).join('')}
      </div>
      <div class="grid mt">
        <div class="card s8">
          <div class="card-h">${T.icon('users')}<h3>${s.people}</h3>
            <div class="right"><div class="search" style="width:200px">${T.icon('search')}<input id="lq" placeholder="Filter…"/></div></div></div>
          <div class="chips" id="lf" style="margin-bottom:10px">${[['all', 'All'], ['friction', 'Friction'], ['recovering', 'Recovering'], ['review', 'Needs review'], ['ontrack', 'On track']].map(([k, l]) => `<button class="chip ${k === 'all' ? 'on' : ''}" data-f="${k}">${l}</button>`).join('')}</div>
          ${cfg.pseudo ? `<div class="sm dim" style="margin-bottom:8px">${T.icon('lock')} Pseudonymised view (${s.name} profile). Identities are visible only to authorised supervisors.</div>` : ''}
          <table class="table"><thead><tr><th>${s.person}</th><th>Friction Index</th><th>Status</th><th>Top skill gap</th><th>Completion</th><th>Debt repaid</th><th>Last friction</th></tr></thead><tbody id="lt"></tbody></table>
        </div>
        <div class="s4 col" id="prof"></div>
      </div>`;

    const rows = () => {
      const list = L.filter((l) => (filter === 'all' || l.status.k === filter) && (T.who(l) + l.gap + l.role).toLowerCase().includes(q));
      T.$('#lt').innerHTML = list.map((l) => `<tr class="click ${l === sel ? 'sel' : ''}" data-id="${l.id}">
        <td><div class="who">${cfg.pseudo ? `<div class="avatar" style="background:#334155">${T.icon('user')}</div>` : T.avatar(l.name)}<div><b>${T.who(l)}</b><span>${l.role}</span></div></div></td>
        <td><div class="cdcell"><div class="bar"><i style="width:${l.cd}%;background:${T.cdColor(l.cd, cfg.threshold)}"></i></div><b>${l.cd}</b></div></td>
        <td><span class="badge ${l.status.tone}">${l.status.label}</span></td>
        <td class="muted">${l.gap}</td><td>${l.completion}%</td><td class="mono">${Math.min(100, 80 + (l.completion % 21))}%</td><td class="dim">${l.last}m ago</td></tr>`).join('') || '<tr><td colspan="7" class="empty">No matches</td></tr>';
      T.$$('#lt tr.click').forEach((tr) => tr.onclick = () => { sel = L.find((l) => l.id === tr.dataset.id); rows(); prof(); });
    };

    const prof = () => {
      const l = sel, avg = s.competencies.map((_, i) => Math.round(L.reduce((a, x) => a + x.comp[i], 0) / L.length));
      T.$('#prof').innerHTML = `
        <div class="card">
          <div class="row">${cfg.pseudo ? `<div class="avatar lg" style="background:#334155">${T.icon('user')}</div>` : T.avatar(l.name, 'lg')}
            <div><b style="font-size:15px">${T.who(l)}</b><div class="muted sm">${l.role} · ${l.id}</div></div><span class="spacer"></span><span class="badge ${l.status.tone}">${l.status.label}</span></div>
          <div class="mini-stats mt"><div><span>Friction Index</span><b style="color:${T.cdColor(l.cd, cfg.threshold)}">${l.cd}</b></div><div><span>Interventions</span><b>${l.interventions}</b></div><div><span>Avg recovery</span><b>${l.recovery}m</b></div><div><span>Completion</span><b>${l.completion}%</b></div></div>
        </div>
        <div class="card"><div class="card-h">${T.icon('target')}<h3>Competency profile</h3><span class="right legend"><span><i style="background:${s.color}"></i>${s.person}</span><span><i style="background:#64748b"></i>cohort</span></span></div>
          ${T.radar(s.competencies, [{ values: avg, color: '#64748b', fill: 0.05, dash: true }, { values: l.comp, color: s.color }], { size: 250 })}</div>
        <div class="card"><div class="card-h">${T.icon('activity')}<h3>Friction Index · last 21 sessions</h3></div>
          ${T.lineChart([{ data: l.hist, color: '#f43f5e', area: true, endDot: true }], { w: 360, h: 120, min: 0, max: 100, threshold: cfg.threshold, ticks: 2 })}
          <div class="sm muted mt">Recurring gaps: <span class="badge accent">${l.gap}</span> <span class="badge accent">${l.gap2}</span></div>
          <div class="sm muted mt">Most effective modality: <b style="color:#fff">${T.data.modalities[l.modality].label}</b></div>
          <button class="btn primary sm mt" onclick="T.go('live')">${T.icon('play')}Watch a live session</button></div>`;
    };

    T.$$('#lf .chip').forEach((c) => c.onclick = () => { filter = c.dataset.f; T.$$('#lf .chip').forEach((x) => x.classList.toggle('on', x === c)); rows(); });
    T.$('#lq').oninput = (e) => { q = e.target.value.toLowerCase(); rows(); };
    rows(); prof();
  }

  T.views.learners = { title: 'Cohort & Learners', sub: () => 'Persistent difficulty tracking, skill gaps & modality preferences · ' + T.sector().people, render };
})();
