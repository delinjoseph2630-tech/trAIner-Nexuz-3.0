/* trAIner — Operational Track: execution overlay on Jira / Linear / GitHub with Task Micro-Sequencing */
(function () {
  const T = window.T;
  const TEAM = {
    university: ['Capstone Team 7', 'GitHub Classroom'], individual: ['Personal portfolio', 'GitHub'],
    corporate: ['Digital Banking Squad', 'Jira Cloud'], government: ['GovTech Delivery Unit', 'Linear'], healthcare: ['Clinical Informatics', 'Jira Cloud']
  };
  const COLS = ['To Do', 'In Progress', 'Review', 'Done'];
  const TICKETS = [
    { key: 'PAY-231', title: 'Idempotent webhook handler for payment gateway', col: 1, who: 'Rohan Mehta', pts: 8, pri: 'High', stale: 52, hot: true },
    { key: 'PAY-219', title: 'Refactor auth middleware to OAuth 2.1', col: 1, who: 'Layla Haddad', pts: 5, pri: 'High', stale: 6 },
    { key: 'DATA-88', title: 'Migrate legacy records to new schema', col: 1, who: 'Daniel Okafor', pts: 5, pri: 'Med', stale: 31, warm: true },
    { key: 'PAY-240', title: 'PDF export for monthly statements', col: 0, who: 'Hiba Karim', pts: 3, pri: 'Med', stale: 0 },
    { key: 'OPS-17', title: 'Fix flaky CI integration suite', col: 0, who: 'Zain Malik', pts: 2, pri: 'Low', stale: 0 },
    { key: 'UX-52', title: 'Accessibility audit fixes (WCAG 2.2)', col: 2, who: 'Sofia Petrova', pts: 3, pri: 'Med', stale: 4 },
    { key: 'PAY-201', title: 'Rate limiter for public API', col: 3, who: 'Arjun Pillai', pts: 5, pri: 'High', stale: 0 },
    { key: 'DATA-80', title: 'Nightly reconciliation report', col: 3, who: 'Mariam Youssef', pts: 3, pri: 'Med', stale: 0 }
  ];
  const STEPS = [
    { t: 'Write a failing test: same event ID delivered twice → one charge', est: '25 min', pts: 3, tok: 'idempotency-key' },
    { t: 'Persist processed event IDs (unique index) before side-effects', est: '35 min', pts: 3, tok: 'exactly-once-semantics' },
    { t: 'Return 200 on duplicate delivery & add retry logging', est: '20 min', pts: 2, tok: 'at-least-once-delivery' }
  ];

  function render(el) {
    const s = T.sector(), team = TEAM[s.key];
    let sequenced = false, done = [false, false, false];
    el.innerHTML = `
      <div class="notice">${T.icon('lock')}<span><b>Corporate guardrail · Immutable deadlines:</b> release <b>v3.4 · 12 Dec 2026</b> and client SLAs are never moved by trAIner. Only the <i>shape</i> of the work changes.</span></div>
      <div class="grid">
        <div class="s8 card">
          <div class="card-h">${T.icon('branch')}<h3>${team[0]}</h3><span class="badge info">${T.icon('plug')}${team[1]} · webhook sync</span><span class="sub">Sprint 14 · 6 days left</span>
            <div class="right legend"><span><i style="background:#f43f5e"></i>Behavioural stall</span><span><i style="background:#f59e0b"></i>Slowing</span></div></div>
          <div class="kanban">${COLS.map((c, ci) => `<div class="kcol"><div class="kcol-h">${c}<span>${TICKETS.filter((t) => t.col === ci).length}</span></div>
            ${TICKETS.filter((t) => t.col === ci).map((t) => `<div class="kcard ${t.hot ? 'hot' : t.warm ? 'warm' : ''}" data-k="${t.key}">
              <div class="row"><span class="mono xs dim">${t.key}</span><span class="spacer"></span><span class="badge ${t.pri === 'High' ? 'bad' : t.pri === 'Med' ? 'warn' : ''}">${t.pri}</span></div>
              <div class="kt">${t.title}</div>
              <div class="row">${T.avatar(t.who)}<span class="xs dim">${t.pts} pts</span><span class="spacer"></span>${t.stale > 24 ? `<span class="badge ${t.hot ? 'bad' : 'warn'}">${T.icon('hourglass')}${t.stale}h</span>` : ''}</div>
              ${t.hot ? '<div class="kflag">' + T.icon('zap') + 'trAIner: execution stall detected</div>' : ''}</div>`).join('')}</div>`).join('')}</div>
        </div>
        <div class="s4 col">
          <div class="card" id="tdetail">
            <div class="card-h">${T.icon('zap')}<h3>PAY-231 · stall analysis</h3><span class="right"><span class="badge bad">Stagnant 52h</span></span></div>
            <div class="sm" style="margin-bottom:10px"><b>Idempotent webhook handler for payment gateway</b><div class="muted">Assignee: ${T.cfg().pseudo ? 'E-1061 (pseudonymised)' : 'Rohan Mehta'} · 8 story points · status “In Progress” for 4 days</div></div>
            ${[['hourglass', 'No commits on feat/webhook-idem', '52h'], ['undo', 'Local reverts on branch', '3'], ['repeat', 'Ticket re-opened', '2×'], ['msg', 'Comment: “not sure how to handle retries…”', 'NLP']].map(([i, t, v]) => `<div class="sig" style="grid-template-columns:20px 1fr auto;margin-bottom:8px">${T.icon(i)}<span>${t}</span><b class="mono">${v}</b></div>`).join('')}
            <div class="cls-row top" style="margin-top:6px"><span><b>Conceptual:</b> at-least-once delivery / idempotency</span><b class="mono">81%</b><div class="bar"><i style="width:81%"></i></div></div>
            <button class="btn primary mt" id="seq" style="width:100%;justify-content:center">${T.icon('sparkles')}Run Task Micro-Sequencing</button>
          </div>
          <div class="card" id="steps"><div class="card-h">${T.icon('list')}<h3>Micro-sequence</h3><span class="sub">3 immediate, low-overhead steps</span></div>
            <div class="empty">The 8-point ticket is split into 3 small steps. Total scope and deadline stay the same.</div></div>
        </div>
      </div>
      <div class="grid mt">
        <div class="card s6"><div class="card-h">${T.icon('clock')}<h3>Dynamic Velocity Engine</h3><span class="sub">Time-to-Completion vs baseline, per ticket</span></div>
          ${T.bars(['PAY-201', 'DATA-80', 'UX-52', 'PAY-219', 'DATA-88', 'PAY-231'].map((k, i) => ({ label: k, values: [[14, 9, 7, 11, 13, 16][i], [11, 8, 8, 10, 19, 31][i]] })), { w: 600, h: 210, colors: ['rgba(100,116,139,.6)', s.color], unit: 'h' })}
          <div class="legend"><span><i style="background:rgba(100,116,139,.6)"></i>Baseline TTC</span><span><i style="background:${s.color}"></i>Actual so far</span></div></div>
        <div class="card s6"><div class="card-h">${T.icon('shield')}<h3>Operational guardrails</h3></div>
          <div class="trow"><div class="fi tone-good" style="width:30px;height:30px;border-radius:9px;display:grid;place-items:center">${T.icon('lock')}</div><div class="tt"><b>Release milestones immutable</b><span>Macroscopic deadlines & SLAs are read-only to trAIner</span></div><span class="badge good">Enforced</span></div>
          <div class="trow"><div class="fi tone-good" style="width:30px;height:30px;border-radius:9px;display:grid;place-items:center">${T.icon('database')}</div><div class="tt"><b>Scope conserved</b><span>Σ micro-step points = original estimate (8 = 3 + 3 + 2)</span></div><span class="badge good">Enforced</span></div>
          <div class="trow"><div class="fi tone-accent" style="width:30px;height:30px;border-radius:9px;display:grid;place-items:center">${T.icon('eye')}</div><div class="tt"><b>Metadata-only telemetry</b><span>Commit timing & ticket state, never source code content</span></div><span class="badge accent">Privacy</span></div>
          <div class="trow"><div class="fi tone-info" style="width:30px;height:30px;border-radius:9px;display:grid;place-items:center">${T.icon('usercheck')}</div><div class="tt"><b>Lead approval for sub-task creation</b><span>Writes back to ${team[1]} only after confirmation</span></div><span class="badge info">Human-in-loop</span></div>
        </div>
      </div>`;

    const paintSteps = () => {
      const n = done.filter(Boolean).length;
      T.$('#steps').innerHTML = `<div class="card-h">${T.icon('list')}<h3>Micro-sequence</h3><span class="right"><span class="badge ${n === 3 ? 'good' : 'accent'}">${n}/3 done</span></span></div>
        ${STEPS.map((st, i) => `<div class="q-item ${done[i] ? 'done' : ''}" style="animation:fadeUp .4s ease ${i * 0.15}s both">
          <label class="toggle"><input type="checkbox" data-i="${i}" ${done[i] ? 'checked' : ''}/><span></span></label>
          <div class="qt"><b>${i + 1}. ${st.t}</b><span>${T.icon('clock')} ${st.est} · ${st.pts} pts · token <code class="mono">${st.tok}</code></span></div></div>`).join('')}
        <div class="bar mt"><i style="width:${(n / 3) * 100}%"></i></div>
        <div class="row mt sm"><span class="muted">Scope 8/8 pts · deadline v3.4 unchanged</span><span class="spacer"></span><button class="btn sm" id="push">${T.icon('plug')}Sync sub-tasks</button></div>`;
      T.$$('#steps input').forEach((c) => c.onchange = () => {
        done[+c.dataset.i] = c.checked; paintSteps();
        if (done.every(Boolean)) {
          T.toast('PAY-231 moved to <b>Review</b>. Stall resolved in 1h 20m, scope and deadline unchanged.', 'good', 'check');
          const card = T.$('.kcard[data-k="PAY-231"]'); const rev = T.$$('.kcol')[2];
          if (card && rev) { card.classList.remove('hot'); card.querySelector('.kflag').outerHTML = '<div class="kflag ok">' + T.icon('check') + 'Unblocked via micro-sequencing</div>'; rev.appendChild(card); }
        }
      });
      T.$('#push').onclick = () => T.toast(`3 sub-tasks synced to <b>${team[1]}</b> under PAY-231 (lead approved).`, '', 'plug');
    };

    T.$('#seq').onclick = () => {
      if (sequenced) return; sequenced = true;
      const b = T.$('#seq'); b.innerHTML = T.icon('brain') + 'Tokenizing ticket…'; b.disabled = true;
      T.later(() => { b.innerHTML = T.icon('check') + 'Micro-sequenced'; b.className = 'btn good mt'; paintSteps(); }, 1300);
    };
  }

  T.views.ops = { title: 'Operational Track', sub: 'Execution overlay · stall detection & Task Micro-Sequencing on live project tickets', render };
})();
