/* trAIner — Live Session: real-time friction detection → classification → modality shift → mastery + debt repayment */
(function () {
  const T = window.T;
  const YIELD = { simplified: 0.4, visual: 0.35, micro: 0.6, example: 0.5, video: 0.3 }; // share of step workload executed by each modality
  const STEP_WU = 10, TASK_WU = 40;
  const TRANSFER = {
    code: { out: '$ pytest test_transfer.py::first_occurrence\n1 passed ✓  (transfer task, same mastery rubric)', name: 'Transfer task: first_occurrence(arr, x)' },
    corporate: { out: '✓ Follow-up case KYC-22818 (HIGH risk, AED 72,000) completed with EDD on first attempt', name: 'Follow-up case KYC-22818' },
    government: { out: '✓ Follow-up application TL-90433 (activity 5610) routed to Municipality + Civil Defence first time', name: 'Follow-up application TL-90433' },
    healthcare: { out: '✓ Follow-up order: paracetamol for 18 kg patient validated first time (no alert)', name: 'Follow-up order: paracetamol 18 kg' }
  };

  let S, el;

  function hlPy(code) {
    const s = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return s.replace(/(#.*$)|("""[^"]*"""|"[^"]*")|\b(def|return|while|if|elif|else|for|in|and|or|not|None|True|False)\b|\b(\d+)\b|\b([a-zA-Z_]\w*)(?=\()/g,
      (m, c, st, kw, n, fn) => c ? `<span class="cm">${c}</span>` : st ? `<span class="str">${st}</span>` : kw ? `<span class="kw">${kw}</span>` : n ? `<span class="num">${n}</span>` : `<span class="fn">${fn}</span>`);
  }

  function init() {
    const sc = T.data.scenarios[T.state.sector];
    const cfg = T.cfg();
    const allowed = Object.keys(sc.content).filter((m) => cfg.modalities.includes(m));
    S = {
      sc, cfg, allowed, rec: allowed.includes(sc.recommended) ? sc.recommended : allowed[0],
      phase: 'ready', paused: true, speed: 2, auto: true, t: 0, rt: 0, lastSample: -1, lastAction: 0,
      sig: { fail: 0, repeat: 0, stall: 0, churn: 0, switch: 0, time: 0 }, fi: 0, hist: [], prog: [], progress: 6,
      si: 0, ri: 0, idle: false, marks: [], vline: null, vline2: null, modality: null, shifts: 0, attempts: 0,
      debt: 0, exec: 0, repaid: false, postShiftFails: 0, excuses: 1, hardFloor: false, chartTick: 0
    };
  }

  /* ---------------- Render skeleton ---------------- */
  function render(container) {
    el = container; init();
    const sc = S.sc, sec = T.sector();
    el.innerHTML = `
      <div class="card live-head">
        <div class="lh-left">${T.avatar(sc.learner, 'lg')}
          <div><div class="lh-name">${sc.learner} <span class="badge" style="color:${sec.color};border-color:${sec.color}55">${T.icon(sec.icon)}${sec.name}</span></div>
          <div class="muted sm">${sc.role} · ${sc.org}</div></div></div>
        <div class="lh-task"><div class="xs dim">CURRENT TASK · UPSKILLING TRACK (LMS OVERLAY)</div><div class="lh-title">${sc.task}</div>
          <div class="muted sm">${T.icon('plug')} via ${sc.host} · baseline TTC ${sc.expected}</div></div>
        <div class="lh-ctrl">
          <div class="clock"><span class="xs dim">SESSION</span><b id="clk">00:00</b></div>
          <span id="lp"></span>
          <div class="seg" id="spd"><button data-s="1">1×</button><button data-s="2" class="on">2×</button><button data-s="4">4×</button></div>
          <label class="row sm muted" title="Autopilot picks the recommended modality & resumes automatically">
            <span class="toggle"><input type="checkbox" id="auto" checked/><span></span></span>Autopilot</label>
          <button class="btn" id="rst">${T.icon('reset')}Reset</button>
          <button class="btn primary" id="go">${T.icon('play')}Start demo</button>
        </div>
      </div>

      <div class="grid mt">
        <div class="s8 col">
          <div class="env" id="env">
            <div class="env-bar"><span class="dots"><i style="background:#ff5f57"></i><i style="background:#febc2e"></i><i style="background:#28c840"></i></span>
              <span class="env-host">${T.icon(sc.env === 'code' ? 'code' : 'database')}${sc.host}</span><span class="env-file">${sc.file}</span>
              <span class="spacer"></span><span class="badge accent">${T.icon('sparkles')}trAIner overlay active</span></div>
            <div class="env-body"><div id="env-main"></div><div class="console" id="con"><div class="ch">${sc.env === 'code' ? 'TERMINAL' : 'SYSTEM MESSAGES'}</div><div id="con-out" class="dim">Waiting for first attempt…</div></div></div>
          </div>
          <div class="card">
            <div class="card-h">${T.icon('activity')}<h3>Friction Index & task progress</h3><span class="sub">live multi-signal telemetry</span>
              <div class="right legend"><span><i style="background:#f43f5e"></i>Friction Index</span><span><i style="background:#22d3ee"></i>Task progress</span><span><i style="background:#7c5cff"></i>Modality shift</span></div></div>
            <div id="chart"></div>
          </div>
        </div>
        <div class="s4 col">
          <div class="card" id="gcard">
            <div class="card-h">${T.icon('gauge')}<h3>Friction Index</h3><span class="right" id="gstate"><span class="badge good">Nominal</span></span></div>
            <div class="gauge-wrap" id="gauge"></div>
            <div class="formula">FI = 1 − e<sup>−k·Σ wᵢ·sᵢ(t)</sup></div><div class="muted">6 behavioural signals · weights from ${sec.name} profile</div>
          </div>
          <div class="card"><div class="card-h">${T.icon('eye')}<h3>Telemetry signals</h3><span class="sub">privacy-filtered</span></div><div id="sigs"></div></div>
          <div class="card"><div class="card-h">${T.icon('brain')}<h3>NLP difficulty classification</h3></div><div id="cls"><div class="empty">Runs when the Friction Index crosses the threshold</div></div></div>
        </div>
      </div>

      <div class="grid mt">
        <div class="s4 card"><div class="card-h">${T.icon('database')}<h3>Cognitive Debt balance</h3><span class="sub">work is conserved</span></div><div id="ledger"></div></div>
        <div class="s4 card"><div class="card-h">${T.icon('shield')}<h3>Velocity & safeguard matrix</h3></div><div id="safe"></div><button id="hf" style="width:100%;justify-content:center"></button></div>
        <div class="s4 card"><div class="card-h">${T.icon('terminal')}<h3>Engine event log</h3><span class="right"><span class="badge">${T.icon('lock')}no raw content stored</span></span></div><div class="log" id="log"></div></div>
      </div>`;

    renderEnv();
    bind();
    paint(true);
    T.every(tick, 100);
  }

  function renderEnv() {
    const m = T.$('#env-main');
    if (S.sc.env === 'code') {
      m.innerHTML = `<div class="editor">${S.sc.code.map((c, i) => `<div class="ln" id="ln-${i + 1}"><span class="no">${i + 1}</span><span class="tx">${hlPy(c)}</span></div>`).join('')}</div>`;
    } else {
      m.innerHTML = `<div class="form-env"><div class="pt-banner">${T.icon('info')}${S.sc.banner}</div>
        ${S.sc.fields.map((f, i) => `<div class="fld ${f.ro ? 'ro' : ''}" id="ln-${i + 1}"><label>${f.label}</label><div class="in">${f.value || '<span class="dim">Select…</span>'}</div></div>`).join('')}
        <div class="form-actions"><button class="btn sm ghost">Save draft</button><button class="btn sm primary" id="fsub">Submit</button></div></div>`;
    }
  }

  function bind() {
    T.$('#go').onclick = () => {
      if (S.phase === 'done') return;
      if (S.phase === 'ready') { S.phase = 'struggle'; log('info', `Friction monitor armed · threshold ${S.cfg.threshold} · autonomy “${S.cfg.autonomy}”`); }
      S.paused = !S.paused; paintCtl();
    };
    T.$('#rst').onclick = () => { T.clearTimers(); render(el); };
    T.$$('#spd button').forEach((b) => b.onclick = () => { S.speed = +b.dataset.s; T.$$('#spd button').forEach((x) => x.classList.toggle('on', x === b)); });
    T.$('#auto').onchange = (e) => { S.auto = e.target.checked; };
    T.$('#hf').onclick = toggleHardFloor;
  }

  function paintCtl() {
    const go = T.$('#go');
    if (S.phase === 'done') { go.innerHTML = T.icon('check') + 'Completed'; go.className = 'btn good'; }
    else go.innerHTML = S.paused ? T.icon('play') + (S.phase === 'ready' ? 'Start demo' : 'Resume') : T.icon('pause') + 'Pause';
    T.$('#lp').innerHTML = !S.paused && S.phase !== 'done' ? '<span class="live-pill"><i></i>LIVE</span>' : '';
  }

  /* ---------------- Simulation ---------------- */
  function log(tone, msg) {
    const l = T.$('#log'); if (!l) return;
    const d = document.createElement('div');
    d.innerHTML = `<time>${fmtT(S.t)}</time><span class="${tone}">${msg}</span>`;
    l.prepend(d);
  }
  const fmtT = (t) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  function setLine(n, val, fix) {
    const sc = S.sc, row = T.$('#ln-' + n); if (!row) return;
    const tx = sc.env === 'code' ? row.querySelector('.tx') : row.querySelector('.in');
    tx.innerHTML = sc.env === 'code' ? hlPy(val) : val;
    row.classList.remove('changed'); void row.offsetWidth; row.classList.add('changed');
    if (fix) { row.classList.remove('hl'); row.classList.add('fix'); }
  }

  function apply(a, recovery) {
    S.lastAction = S.t;
    if (a.sig) Object.entries(a.sig).forEach(([k, v]) => { S.sig[k] = Math.min(1, S.sig[k] + v); });
    if (a.a === 'edit') { setLine(a.line, a.code, a.fix); S.idle = false; S.progress = recovery ? Math.min(92, S.progress + 13) : Math.min(46, S.progress + 2); }
    if (a.a === 'run') {
      S.attempts++;
      const out = T.$('#con-out'); out.className = '';
      out.innerHTML = `<span class="${a.cls}">${T.esc(a.out)}</span>`;
      const fb = T.$('#fsub'); if (fb) { fb.classList.add('changed'); }
      if (a.ok) { S.progress = 100; T.$('#env').classList.add('solved'); }
      else { S.progress = Math.min(46, S.progress + 6); S.marks.push({ i: S.hist.length, color: '#f43f5e' }); if (S.modality) S.postShiftFails++; }
    }
    if (a.a === 'idle') S.idle = true;
    if (a.msg) log(a.tone || (a.a === 'run' ? (a.ok ? 'good' : 'warn') : a.a === 'idle' ? 'muted' : 'info'), a.msg);
  }

  function computeFI(dt) {
    const w = S.cfg.weights, tot = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    const sum = Object.keys(S.sig).reduce((a, k) => a + (w[k] / tot) * S.sig[k], 0);
    const target = 100 * (1 - Math.exp(-2.2 * sum));
    S.fi += (target - S.fi) * (1 - Math.exp(-dt / 2.2));
  }

  function decay(dt, tau, all) {
    ['fail', 'repeat', 'churn', 'switch'].concat(all ? ['stall', 'time'] : []).forEach((k) => { S.sig[k] *= Math.exp(-dt / tau); });
  }

  function tick() {
    if (S.paused || S.phase === 'ready' || S.phase === 'done' && S.repaid) { if (S.phase === 'done') paint(); return; }
    const dt = 0.1 * S.speed; S.t += dt;
    const sc = S.sc;
    if (S.phase === 'struggle') {
      S.sig.time = Math.min(1, S.sig.time + dt / 95);
      if (S.idle) S.sig.stall = Math.min(1, S.sig.stall + dt / 26);
      while (S.si < sc.struggle.length && sc.struggle[S.si].at <= S.t) apply(sc.struggle[S.si++]);
      decay(dt, 90);
      if (S.fi >= S.cfg.threshold) trigger();
      else if (S.si >= sc.struggle.length && S.t - S.lastAction > 45) { log('warn', 'Stall-timeout safeguard: prolonged inactivity, raising friction event'); trigger(); }
    } else if (S.phase === 'recovery') {
      S.rt += dt;
      while (S.ri < sc.recovery.length && sc.recovery[S.ri].at <= S.rt) apply(sc.recovery[S.ri++], true);
      decay(dt, 5, true);
      if (S.ri >= sc.recovery.length && S.progress === 100) startRepay();
    } else {
      decay(dt, 20); S.sig.stall *= Math.exp(-dt / 12);
    }
    computeFI(dt);
    if (S.t - S.lastSample >= 1) {
      S.lastSample = S.t; S.hist.push(+S.fi.toFixed(1)); S.prog.push(S.progress);
      if (S.hist.length > 140) { S.hist.shift(); S.prog.shift(); S.marks.forEach((m) => m.i--); if (S.vline != null) S.vline--; if (S.vline2 != null) S.vline2--; }
    }
    paint();
  }

  function trigger() {
    S.phase = 'classify'; S.vline = S.hist.length;
    const th = S.cfg.threshold;
    log('bad', `Friction event FE-${T.ri(4000, 9999)} · FI ${Math.round(S.fi)} ≥ ${th}`);
    T.$('#gcard').classList.add('alarm');
    const fl = T.$('#ln-' + S.sc.focusLine); if (fl) fl.classList.add('hl');
    T.$('#cls').innerHTML = `<div class="empty">${T.icon('brain')} Classifying difficulty source from attempt traces & error text…</div>`;
    T.later(() => { showClassification(); S.phase = 'intervene'; showAssist(); }, 1700);
  }

  function showClassification() {
    const c = S.sc.classification, cats = T.data.categories;
    const top = Object.keys(c).sort((a, b) => c[b] - c[a]);
    T.$('#cls').innerHTML = `<div class="cls-head">${cats[top[0]].label}: ${S.sc.diagnosis}</div>
      ${top.map((k, i) => `<div class="cls-row ${i === 0 ? 'top' : ''}"><span>${cats[k].label}</span><b class="mono">${Math.round(c[k] * 100)}%</b><div class="bar"><i style="width:0;background:${i ? cats[k].color : ''}" data-w="${c[k] * 100}"></i></div></div>`).join('')}
      <ul class="evidence">${S.sc.evidence.map((e) => `<li>${T.icon('check')}${e}</li>`).join('')}</ul>`;
    requestAnimationFrame(() => T.$$('#cls .bar > i').forEach((i) => { i.style.width = i.dataset.w + '%'; }));
    log('accent', `Classified → ${cats[top[0]].label} (${Math.round(c[top[0]] * 100)}%) · “${S.sc.diagnosis}”`);
  }

  function showAssist() {
    const mods = T.data.modalities;
    let a = T.$('#assist'); if (a) a.remove();
    a = document.createElement('div'); a.className = 'assist'; a.id = 'assist';
    a.innerHTML = `<div class="as-h">${T.icon('sparkles')}<b>trAIner</b><span class="badge accent">Modality shift</span><button class="icon-btn sm" id="as-min" title="Minimise">${T.icon('chev')}</button></div>
      <div class="as-diag">${S.sc.assistIntro}</div>
      <div class="mod-grid">${S.allowed.map((m) => `<button class="mod ${m === S.rec ? 'rec' : ''}" data-m="${m}">${T.icon(mods[m].icon)}${mods[m].label}${m === S.rec ? '<em>RECOMMENDED</em>' : ''}</button>`).join('')}</div>
      <div id="as-body"></div>
      <div class="as-foot">${T.icon('lock')}<span>Mastery bar unchanged: ${S.sc.mastery}. trAIner changes the <b>medium</b>, not the amount of work.</span></div>`;
    T.$('#env').appendChild(a);
    a.querySelectorAll('.mod').forEach((b) => b.onclick = () => pick(b.dataset.m));
    T.$('#as-min').onclick = (e) => { e.stopPropagation(); minimise(); };
    log('accent', `Intervention offered in-workflow · ${S.allowed.length} modalities allowed by ${T.sector().name} profile`);
    if (S.auto) autoStep(() => !S.modality && pick(S.rec), 3200);
  }

  function autoStep(fn, ms) { T.later(() => { if (S.paused) return autoStep(fn, 600); if (S.auto) fn(); }, ms / Math.max(1, S.speed / 2)); }

  function minimise() {
    const a = T.$('#assist'); if (!a) return;
    if (a.classList.contains('mini')) return;
    a.dataset.full = a.innerHTML;
    a.classList.add('mini');
    a.innerHTML = `<div class="row sm">${T.icon('sparkles')}<b>trAIner</b><span class="muted">tip available · ${T.data.modalities[S.modality || S.rec].label}</span></div>`;
    a.onclick = () => { a.classList.remove('mini'); a.innerHTML = a.dataset.full; a.onclick = null;
      a.querySelectorAll('.mod').forEach((b) => b.onclick = () => pick(b.dataset.m));
      T.$('#as-min').onclick = (e) => { e.stopPropagation(); minimise(); };
      const rb = T.$('#as-resume'); if (rb) rb.onclick = resume; };
  }

  function pick(m) {
    const first = !S.modality;
    S.modality = m;
    T.$$('#assist .mod').forEach((b) => b.classList.toggle('on', b.dataset.m === m));
    const c = S.sc.content[m];
    const body = Array.isArray(c) ? `<ol class="micro">${c.map((x, i) => `<li style="animation-delay:${i * 0.25}s"><b>${x}</b></li>`).join('')}</ol>` : `<div class="as-content">${c}</div>`;
    T.$('#as-body').innerHTML = body + `<div class="row mt"><span class="muted sm">${T.icon('layers')} Tokens: ${S.sc.tokens.map((t) => `<code class="mono">${t}</code>`).join(' ')}</span><span class="spacer"></span>${S.phase === 'intervene' || S.phase === 'learning' ? `<button class="btn sm primary" id="as-resume">${T.icon('arrow')}Back to task</button>` : ''}</div>`;
    const rb = T.$('#as-resume'); if (rb) rb.onclick = resume;
    if (first) {
      S.shifts++; S.vline2 = S.hist.length;
      S.debt = +(STEP_WU * (1 - YIELD[m])).toFixed(1);
      S.phase = 'learning';
      log('accent', `Modality shift → ${T.data.modalities[m].label} · JIT tokens injected: ${S.sc.tokens.join(', ')}`);
      log('warn', `Cognitive Debt logged: ${STEP_WU} WU target − ${(STEP_WU - S.debt).toFixed(1)} WU executed = ${S.debt} WU`);
      if (S.auto) autoStep(() => S.phase === 'learning' && resume(), 7000);
    } else {
      log('muted', `Learner switched modality → ${T.data.modalities[m].label}`);
    }
  }

  function resume() {
    if (S.phase !== 'learning') return;
    S.phase = 'recovery'; S.rt = 0; S.idle = false;
    minimise();
    log('info', 'Learner returned to task · execution resumed with work state preserved');
  }

  function startRepay() {
    if (S.phase !== 'recovery') return;
    S.phase = 'repay';
    log('good', `Mastery check passed · ${S.sc.mastery}`);
    log('info', 'Velocity engine: high-velocity window detected (step TTC below baseline)');
    T.later(() => {
      const tr = TRANSFER[S.sc.env === 'code' ? 'code' : T.state.sector];
      log('accent', `Debt repayment: +${S.debt} WU added to next window → ${tr.name}`);
      T.later(() => {
        const out = T.$('#con-out'); out.innerHTML += `\n<span class="ok">${T.esc(tr.out)}</span>`;
        S.repaid = true; S.phase = 'done';
        log('good', `Cognitive Debt cleared · ${TASK_WU}/${TASK_WU} WU executed · work conserved`);
        T.toast(`<b>${S.sc.learner.split(' ')[0]}</b> completed the task. Mastery bar held, Cognitive Debt repaid.`, 'good', 'check');
        paint(true); paintCtl();
      }, 1800);
    }, 1500);
  }

  /* ---------------- Paint ---------------- */
  function paint(force) {
    const th = S.cfg.threshold;
    T.$('#clk').textContent = fmtT(S.t);
    T.$('#gauge').innerHTML = T.gauge(S.fi, th);
    const st = S.phase === 'ready' ? ['', 'Standby'] : S.fi >= th || ['classify', 'intervene', 'learning'].includes(S.phase) ? ['bad', 'Friction detected'] : S.fi >= th * 0.7 ? ['warn', 'Elevated'] : ['good', 'Nominal'];
    T.$('#gstate').innerHTML = `<span class="badge ${st[0]}">${st[1]}</span>`;

    const w = S.cfg.weights, tot = Object.values(w).reduce((a, b) => a + b, 0) || 1;
    T.$('#sigs').innerHTML = Object.entries(T.data.signals).map(([k, d]) => {
      const v = S.sig[k] * 100;
      return `<div class="sig">${T.icon(d.icon)}<span>${d.label}</span><span><span class="w">w=${(w[k] / tot).toFixed(2)}</span><b>${Math.round(v)}</b></span><div class="bar"><i style="width:${v}%;background:${T.cdColor(v, 70)}"></i></div></div>`;
    }).join('');

    S.chartTick++;
    if (force || S.chartTick % 3 === 0) {
      const n = Math.max(60, S.hist.length);
      const vl = [];
      if (S.vline != null) vl.push({ i: S.vline, color: '#f43f5e', label: 'friction event' });
      if (S.vline2 != null) vl.push({ i: S.vline2, color: '#7c5cff', label: 'modality shift' });
      T.$('#chart').innerHTML = T.lineChart([
        { data: S.hist.length ? S.hist : [0], color: '#f43f5e', area: true, endDot: S.phase !== 'ready' },
        { data: S.prog.length ? S.prog : [S.progress], color: '#22d3ee', width: 1.8, dash: true }
      ], { w: 760, h: 200, min: 0, max: 100, n, threshold: th, thresholdLabel: 'intervention threshold ' + th, markers: S.marks, vlines: vl, labels: Array.from({ length: n }, (_, i) => i % 10 === 0 ? i + 's' : '') , maxLabels: 60 });
    }

    // ledger
    const executed = S.phase === 'done' ? TASK_WU : Math.min(TASK_WU - S.debt, (S.progress / 100) * TASK_WU);
    const pctE = (executed / TASK_WU) * 100, pctD = (S.debt && !S.repaid ? S.debt / TASK_WU : 0) * 100;
    T.$('#ledger').innerHTML = `
      <div class="formula" style="margin-bottom:12px">Cognitive Debt = WorkloadTarget − WorkloadExecuted</div>
      <div class="mini-stats" style="grid-template-columns:repeat(3,1fr)">
        <div><span>Target</span><b>${TASK_WU} <small class="muted">WU</small></b></div>
        <div><span>Executed</span><b style="color:#22d3ee">${executed.toFixed(1)}</b></div>
        <div><span>Debt</span><b style="color:${S.debt && !S.repaid ? '#fbbf24' : '#4ade80'}">${S.repaid ? '0.0' : S.debt.toFixed(1)}</b></div>
      </div>
      <div class="stack mt"><i style="width:${pctE}%;background:linear-gradient(90deg,#22d3ee,#7c5cff)"></i><i style="width:${pctD}%;background:repeating-linear-gradient(45deg,#f59e0b,#f59e0b 4px,#b45309 4px,#b45309 8px)"></i></div>
      <div class="sm muted mt">${S.repaid ? `${T.icon('check')} <span style="color:#4ade80">Debt repaid in high-velocity window · total workload constant</span>`
        : S.debt ? `Modality shift to <b>${T.data.modalities[S.modality].label}</b> executed ${(STEP_WU - S.debt).toFixed(1)}/${STEP_WU} WU. Remaining <b>${S.debt} WU</b> will be added to the next high-velocity window, not forgiven.`
        : 'No modality shifts yet. Any shift logs the unexecuted workload as debt.'}</div>`;

    // velocity & safeguards
    const base = parseFloat(S.sc.expected) * 60, ratio = S.t / base;
    const mode = S.phase === 'done' ? ['good', 'Acceleration', 'next step complexity +1'] : ['recovery', 'repay'].includes(S.phase) ? ['info', 'Steady', 'momentum restored'] : S.phase === 'ready' ? ['', 'Baseline', '—'] : ['warn', 'Remediation', 'scaffolding active'];
    const pf = S.hardFloor ? 3 : Math.min(3, S.postShiftFails);
    T.$('#safe').innerHTML = `
      <div class="mini-stats" style="grid-template-columns:1fr 1fr">
        <div><span>TTC vs baseline</span><b>${Math.round(ratio * 100)}%</b></div>
        <div><span>Velocity mode</span><b><span class="badge ${mode[0]}" style="font-size:12px">${mode[1]}</span></b></div>
      </div>
      <div class="trow"><div class="tt"><b>Post-shift failure vectors</b><span>Hard floor engages at 3 in a row</span></div><div class="row">${[0, 1, 2].map((i) => `<i style="width:16px;height:6px;border-radius:3px;background:${i < pf ? '#f43f5e' : 'rgba(255,255,255,.1)'}"></i>`).join('')}</div><b class="mono">${pf}/3</b></div>
      <div class="trow"><div class="tt"><b>Roadblocks / skips logged (7 days)</b><span>Chronic-excuse detector</span></div><b class="mono">${S.hardFloor ? 3 : S.excuses}/3</b></div>
      <div class="trow"><div class="tt"><b>Modality shifting</b><span>${S.hardFloor ? 'Locked → mandatory diagnostic path' : 'Available · ' + S.shifts + ' used this session'}</span></div>${S.hardFloor ? '<span class="badge bad">' + T.icon('lock') + 'Locked</span>' : '<span class="badge good">Armed</span>'}</div>`;
    const hf = T.$('#hf');
    hf.className = `btn sm ${S.hardFloor ? '' : 'bad'} mt`;
    hf.innerHTML = `${T.icon(S.hardFloor ? 'reset' : 'alert')}${S.hardFloor ? 'Release hard floor (demo)' : 'Simulate hard-floor condition'}`;
  }

  function toggleHardFloor() {
    S.hardFloor = !S.hardFloor;
    let o = T.$('#hfo');
    if (S.hardFloor) {
      o = document.createElement('div'); o.id = 'hfo'; o.className = 'assist'; o.style.borderColor = 'rgba(244,63,94,.6)'; o.style.boxShadow = '0 24px 70px rgba(0,0,0,.65), 0 0 0 4px rgba(244,63,94,.15)';
      o.innerHTML = `<div class="as-h">${T.icon('alert')}<b>Hard floor engaged</b><span class="badge bad">Safeguard</span></div>
        <div class="as-diag">3 consecutive progress-failure vectors detected. To prevent gaming via repeated shifts or excuses:</div>
        <ul class="evidence"><li>${T.icon('lock')}Further modality shifting is <b>locked</b></li><li>${T.icon('check')}Mandatory low-friction diagnostic path started (5-question probe)</li><li>${T.icon('users')}Persistence bottleneck flagged on <b>cohort dashboard</b>: aggregated, no individual data exposed</li></ul>`;
      T.$('#env').appendChild(o);
      log('bad', 'HARD FLOOR · modality shifts locked · diagnostic path · cohort flag (k-anonymised)');
      T.toast('Hard floor engaged. Cohort-level flag raised, no individual data shared.', 'bad', 'shield');
    } else { if (o) o.remove(); log('muted', 'Hard floor released by supervisor (demo)'); }
    paint(true);
  }

  T.views.live = { title: 'Live Session', sub: () => 'Real-time friction detection & mastery-preserving modality shifts · ' + T.sector().name, render };
})();
