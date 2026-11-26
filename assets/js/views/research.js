/* trAIner — Research Evaluation, Platform Comparison, 3-Phase Roadmap & Regional Alignment */
(function () {
  const T = window.T;

  const COMPARE = [
    ['Structured learning & curriculum', 'Yes', 'Sometimes', 'Limited', 'Yes (via LMS overlay)'],
    ['Personalized explanations', 'Limited', 'Yes', 'Sometimes', 'Yes (multi-modal)'],
    ['Real-time behavioral friction detection', 'Generally limited', 'Varies', 'Varies', 'Core engine (6 signals)'],
    ['Live task & ticket execution monitoring', 'Platform-dependent', 'Limited', 'Yes', 'Dual-Track (LMS + Jira/Git)'],
    ['Cross-sector configuration layer', 'Not universal', 'Varies', 'Varies', '5 sector profiles + JSON API'],
    ['Modality adaptation without task reduction', 'Platform-dependent', 'Yes', 'Varies', 'Core function'],
    ['Mastery-preserving Cognitive Debt balance', 'No', 'No', 'No', 'WorkloadTarget − Executed'],
    ['Non-invasive integration with existing workflows', 'Often', 'Sometimes', 'Yes', 'LTI 1.3, xAPI & webhooks']
  ];

  function render(el) {
    const s = T.sector(), k = s.kpi;
    el.innerHTML = `
      <div class="grid">
        <div class="s7 card">
          <div class="card-h">${T.icon('flask')}<h3>Controlled evaluation benchmark · ${s.name}</h3><span class="sub">Baseline LMS/workflow vs trAIner overlay</span>
            <div class="right legend"><span><i style="background:rgba(100,116,139,.65)"></i>Baseline</span><span><i style="background:${s.color}"></i>With trAIner</span></div>
          </div>
          ${T.bars([
            { label: 'Task completion', values: [Math.round(k.completion - 21), Math.round(k.completion)] },
            { label: 'Mastery retention', values: [Math.round(k.retention - 17), k.retention] },
            { label: 'Debt recovery vel.', values: [54, 92] },
            { label: 'Intervention fidelity', values: [60, 95] },
            { label: '1st-try transfer', values: [58, 86] }
          ], { w: 620, h: 215, max: 100, colors: ['rgba(100,116,139,.65)', s.color], unit: '%', showVals: true })}
        </div>

        <div class="s5 card">
          <div class="card-h">${T.icon('landmark')}<h3>UAE & Hub71 strategic alignment</h3></div>
          <div class="trow"><div class="fi tone-accent" style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center">${T.icon('landmark')}</div>
            <div class="tt"><b>Jahiz · Future Government Talents</b><span>Bridges federal upskilling modules to live portal execution</span></div><span class="badge accent">Federal</span></div>
          <div class="trow"><div class="fi tone-info" style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center">${T.icon('sparkles')}</div>
            <div class="tt"><b>Dubai AI+ Workforce Transformation (50,000 staff)</b><span>Detects friction as employees apply new AI skills in real workflows</span></div><span class="badge info">50k cohort</span></div>
          <div class="trow"><div class="fi tone-good" style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center">${T.icon('server')}</div>
            <div class="tt"><b>Abu Dhabi Hub71 & Core42 Sovereign Cloud</b><span>Zero public data leaks, talent localization metrics & enterprise privacy</span></div><span class="badge good">Sovereign</span></div>
          <div class="trow"><div class="fi tone-warn" style="width:32px;height:32px;border-radius:9px;display:grid;place-items:center">${T.icon('briefcase')}</div>
            <div class="tt"><b>Commercial model: B2B SaaS + B2C Ambient Pro</b><span>Per-seat enterprise API license + WhatsApp/Telegram Pro ($9–$15/mo)</span></div><span class="badge warn">Dual GTM</span></div>
        </div>
      </div>

      <div class="card mt">
        <div class="card-h">${T.icon('layers')}<h3>What makes trAIner different from existing platforms?</h3><span class="sub">organising support around live task difficulty rather than static courses</span></div>
        <table class="table">
          <thead><tr><th>Capability</th><th>Traditional LMS</th><th>Individual AI Tutor</th><th>Workflow Assistance Tools</th><th>trAIner Middleware</th></tr></thead>
          <tbody>
            ${COMPARE.map((r) => `<tr><td><b>${r[0]}</b></td><td class="muted">${r[1]}</td><td class="muted">${r[2]}</td><td class="muted">${r[3]}</td><td><span class="badge good">${T.icon('check')}${r[4]}</span></td></tr>`).join('')}
          </tbody>
        </table>
      </div>

      <div class="grid mt">
        <div class="s4 card">
          <div class="card-h"><span class="badge accent">PHASE 1 · MONTHS 0–12</span><h3>Institutional Core</h3></div>
          <p class="sm muted">Establish high-margin B2B enterprise baseline and controlled cohort pilots.</p>
          <ul class="evidence">
            <li>${T.icon('check')}LTI 1.3 compliant middleware engine</li>
            <li>${T.icon('check')}Automated JIT Knowledge Token ingestion</li>
            <li>${T.icon('check')}Regional sovereign cloud deployment (Core42)</li>
          </ul>
        </div>
        <div class="s4 card">
          <div class="card-h"><span class="badge info">PHASE 2 · MONTHS 12–24</span><h3>Enterprise Workspace Expansion</h3></div>
          <p class="sm muted">Expand beyond LMS modules into active day-to-day engineering & operations.</p>
          <ul class="evidence">
            <li>${T.icon('check')}Universal webhooks for Jira, Linear & GitHub Enterprise</li>
            <li>${T.icon('check')}Task Micro-Sequencing for stagnant tickets</li>
            <li>${T.icon('check')}Macroscopic release deadlines & SLAs kept immutable</li>
          </ul>
        </div>
        <div class="s4 card">
          <div class="card-h"><span class="badge good">PHASE 3 · MONTHS 24+</span><h3>Ubiquitous Consumer B2C Track</h3></div>
          <p class="sm muted">Ambient consumer agent inside WhatsApp & Telegram to eliminate app drop-off.</p>
          <ul class="evidence">
            <li>${T.icon('check')}Free tier: text realignments (max 3/week)</li>
            <li>${T.icon('check')}Pro tier ($9–$15/mo): unlimited multi-modal flowcharts & IDE sync</li>
            <li>${T.icon('check')}Validates behavioural datasets at scale</li>
          </ul>
        </div>
      </div>`;
  }

  T.views.research = { title: 'Research, Benchmarks & Roadmap', sub: 'Controlled evaluation metrics, platform differentiation, 3-phase roadmap & UAE Hub71 alignment', render };
})();
