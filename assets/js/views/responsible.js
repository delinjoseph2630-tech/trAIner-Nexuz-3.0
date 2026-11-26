/* trAIner — Responsible AI, Explainability, Human Oversight & Sovereign Privacy */
(function () {
  const T = window.T;

  const EXPLAIN = [
    { id: 'INT-9041', who: 'Yousef Al Mansoori', task: 'binary_search(arr, target)', mod: 'Visual diagram', fi: 74,
      weights: [['Failed attempts', 34, '#f43f5e'], ['Error repetition', 28, '#f59e0b'], ['Stall time', 22, '#7c5cff'], ['Edit churn', 16, '#22d3ee']],
      why: '3 identical boundary assertion failures + 14s dwell on line 4 while syntax passed on retry #1 → classified as Conceptual (78%) rather than Syntax.' },
    { id: 'INT-9038', who: 'Sara Al Hashimi', task: 'Case KYC-22817 (Outward SWIFT)', mod: 'Visual process flow', fi: 79,
      weights: [['Rule CDD-4 repeats', 40, '#f43f5e'], ['Context switch', 26, '#f59e0b'], ['Field hover stall', 20, '#7c5cff'], ['Field churn', 14, '#22d3ee']],
      why: 'Repeated Rule CDD-4 rejection while editing decision fields instead of initiating Enhanced Due Diligence → classified as Procedural (71%).' },
    { id: 'INT-9032', who: 'Rohan Mehta', task: 'Jira PAY-231 · Idempotent webhook', mod: 'Task Micro-Sequencing', fi: 83,
      weights: [['Branch stagnation (52h)', 44, '#f43f5e'], ['Local reverts', 24, '#f59e0b'], ['Ticket re-opens', 18, '#7c5cff'], ['Comment NLP signal', 14, '#22d3ee']],
      why: '52h without commits on high-priority ticket + 3 local reverts → tokenized 8-pt story into 3 atomic steps while keeping v3.4 release date immutable.' }
  ];

  const QUEUE = [
    { id: 'OV-311', title: 'Cohort B · Hard-floor lock triggered (7 learners on Loop boundaries)', desc: 'Approve mandatory 5-question diagnostic path & notify lab instructor (k-anonymised, k=7).', status: 'pending' },
    { id: 'OV-309', title: 'Case KYC-22817 · Compliance 4-eyes sign-off after EDD modality shift', desc: 'Confirm trainee completed full EDD checklist without threshold relaxation.', status: 'pending' },
    { id: 'OV-304', title: 'Jira PAY-231 · Write 3 micro-sequenced sub-tasks to sprint board', desc: 'Confirm 3+3+2 story point split preserves sprint commitment & SLA.', status: 'done' }
  ];

  function render(el) {
    const cfg = T.cfg(), s = T.sector();
    el.innerHTML = `
      <div class="grid">
        <div class="s7 col">
          <div class="card">
            <div class="card-h">${T.icon('eye')}<h3>Explainable interventions (XAI audit trail)</h3><span class="sub">every modality shift is decomposed & inspectable</span></div>
            ${EXPLAIN.map((x) => `
              <div class="xp-card">
                <div class="row"><span class="mono xs dim">${x.id}</span><b>${cfg.pseudo ? s.person[0].toUpperCase() + '-anon' : x.who}</b>
                  <span class="muted sm">· ${x.task}</span><span class="spacer"></span>
                  <span class="badge bad">FI ${x.fi}</span><span class="badge accent">${x.mod}</span>
                </div>
                <div class="contrib">${x.weights.map((w) => `<i style="width:${w[1]}%;background:${w[2]}" title="${w[0]}: ${w[1]}%"></i>`).join('')}</div>
                <div class="legend" style="margin-bottom:6px">${x.weights.map((w) => `<span><i style="background:${w[2]}"></i>${w[0]} ${w[1]}%</span>`).join('')}</div>
                <div class="sm muted">${x.why}</div>
              </div>`).join('')}
          </div>

          <div class="card">
            <div class="card-h">${T.icon('shield')}<h3>Bounded accountability & safeguard matrix</h3></div>
            <div class="bounds">
              <div><h4 style="color:#4ade80">${T.icon('check')}What trAIner does</h4>
                <ul><li>Detects cognitive friction from timing & attempt metadata</li><li>Adapts instructional modality (visual, micro-steps, analogue)</li><li>Conserves total workload via Cognitive Debt ledger</li><li>Flags cohort-level bottlenecks with k-anonymity (k ≥ 5)</li></ul>
              </div>
              <div><h4 style="color:#fb7185">${T.icon('x')}What trAIner never does</h4>
                <ul><li>Never lowers exams, mastery rubrics or clinical ceilings</li><li>Never alters external project deadlines or client SLAs</li><li>Never auto-fills answers, doses or compliance decisions</li><li>Never exposes individual friction scores for HR punitive scoring</li></ul>
              </div>
              <div><h4 style="color:#7dd3fc">${T.icon('lock')}Sovereign privacy</h4>
                <ul><li>Deployed on UAE regional cloud (Core42 alignment)</li><li>Zero raw keystroke content or webcam surveillance</li><li>SHA-256 actor hashing & ${cfg.retention}-day auto-purge</li><li>Full audit log exportable for institutional review</li></ul>
              </div>
            </div>
          </div>
        </div>

        <div class="s5 col">
          <div class="card">
            <div class="card-h">${T.icon('usercheck')}<h3>Human-in-the-loop oversight queue</h3><span class="sub">supervisor sign-off</span></div>
            <div id="oq">
              ${QUEUE.map((q, i) => `
                <div class="q-item ${q.status === 'done' ? 'done' : ''}" data-i="${i}">
                  <div class="qt"><b>${q.id} · ${q.title}</b><span>${q.desc}</span></div>
                  ${q.status === 'done' ? '<span class="badge good">Approved</span>' : `<button class="btn sm good q-ap" data-i="${i}">${T.icon('check')}Approve</button>`}
                </div>`).join('')}
            </div>
          </div>

          <div class="card">
            <div class="card-h">${T.icon('lock')}<h3>Telemetry privacy filter</h3><span class="sub">captured vs dropped at the edge</span></div>
            <div class="trow"><div class="tt"><b>Attempt outcome & error class</b><span>e.g., SyntaxError vs AssertionError</span></div><span class="badge good">Captured</span></div>
            <div class="trow"><div class="tt"><b>Inter-event latency & stall duration</b><span>Used for Friction Index decay</span></div><span class="badge good">Captured</span></div>
            <div class="trow"><div class="tt"><b>Private messages, clipboard & raw documents</b><span>Filtered at connector boundary</span></div><span class="badge bad">Dropped</span></div>
            <div class="trow"><div class="tt"><b>Webcam / microphone / biometric feeds</b><span>Not collected by design</span></div><span class="badge bad">Never collected</span></div>
          </div>
        </div>
      </div>`;

    T.$$('.q-ap').forEach((b) => b.onclick = () => {
      QUEUE[+b.dataset.i].status = 'done';
      T.toast(`Supervisor approved <b>${QUEUE[+b.dataset.i].id}</b>.`, 'good', 'check');
      render(el);
    });
  }

  T.views.responsible = { title: 'Responsible AI & Privacy', sub: 'Explainable interventions, human oversight, bounded accountability & UAE sovereign cloud safeguards', render };
})();
