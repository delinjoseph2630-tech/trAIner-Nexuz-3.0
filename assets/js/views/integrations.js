/* trAIner — Integrations & API-First Middleware Overlay */
(function () {
  const T = window.T;

  const CONNECTORS = [
    { name: 'Canvas LMS', kind: 'LTI 1.3 + xAPI', track: 'Upskilling', color: '#e11d48', lg: 'CA', ev: '1,420/min', lat: '68ms', ok: true },
    { name: 'Moodle / Blackboard', kind: 'LTI 1.3 Advantage', track: 'Upskilling', color: '#f59e0b', lg: 'MD', ev: '890/min', lat: '74ms', ok: true },
    { name: 'VS Code / JetBrains IDE', kind: 'Telemetry Extension', track: 'Both', color: '#0ea5e9', lg: 'VS', ev: '3,110/min', lat: '41ms', ok: true },
    { name: 'Jira Enterprise', kind: 'Universal Webhook', track: 'Operational', color: '#2563eb', lg: 'JR', ev: '640/min', lat: '82ms', ok: true },
    { name: 'Linear', kind: 'GraphQL Webhook', track: 'Operational', color: '#7c5cff', lg: 'LN', ev: '510/min', lat: '53ms', ok: true },
    { name: 'GitHub Enterprise', kind: 'Git / PR App Hook', track: 'Operational', color: '#14b8a6', lg: 'GH', ev: '1,280/min', lat: '61ms', ok: true },
    { name: 'SAP SuccessFactors', kind: 'OData / SCORM Bridge', track: 'Upskilling', color: '#0284c7', lg: 'SF', ev: '430/min', lat: '95ms', ok: true },
    { name: 'EHR Training Sandbox', kind: 'HL7 FHIR Event Hook', track: 'Upskilling', color: '#ec4899', lg: 'FH', ev: '295/min', lat: '77ms', ok: true },
    { name: 'WhatsApp / Telegram Bot', kind: 'Ambient B2C Endpoint', track: 'Consumer Pro', color: '#22c55e', lg: 'WA', ev: '1,950/min', lat: '88ms', ok: true }
  ];

  function render(el) {
    const s = T.sector();
    el.innerHTML = `
      <div class="grid">
        <div class="s7 col">
          <div class="card">
            <div class="card-h">${T.icon('layers')}<h3>Non-invasive middleware architecture</h3><span class="sub">zero platform migration · single config key</span></div>
            <svg class="arch chart" viewBox="0 0 680 210">
              <rect x="14" y="22" width="175" height="76" rx="12" fill="rgba(14,165,233,.1)" stroke="#0ea5e9"/>
              <text x="101" y="50" text-anchor="middle" fill="#fff" font-weight="700" font-size="12.5">Upskilling Track</text>
              <text x="101" y="68" text-anchor="middle" fill="#8b93a7" font-size="10.5">Canvas · Moodle · SAP · EHR</text>
              <text x="101" y="84" text-anchor="middle" fill="#7dd3fc" font-size="10">LTI 1.3 · xAPI · SCORM</text>

              <rect x="14" y="114" width="175" height="76" rx="12" fill="rgba(245,158,11,.1)" stroke="#f59e0b"/>
              <text x="101" y="142" text-anchor="middle" fill="#fff" font-weight="700" font-size="12.5">Operational Track</text>
              <text x="101" y="160" text-anchor="middle" fill="#8b93a7" font-size="10.5">Jira · Linear · GitHub · IDE</text>
              <text x="101" y="176" text-anchor="middle" fill="#fcd34d" font-size="10">Universal Webhooks</text>

              <path class="flow" d="M190 60 L255 92" stroke="#0ea5e9" stroke-width="2"/>
              <path class="flow" d="M190 152 L255 120" stroke="#f59e0b" stroke-width="2"/>

              <rect x="255" y="34" width="190" height="142" rx="14" fill="rgba(124,92,255,.16)" stroke="#7c5cff" stroke-width="2"/>
              <text x="350" y="62" text-anchor="middle" fill="#fff" font-weight="800" font-size="14">trAIner Middleware</text>
              <text x="350" y="82" text-anchor="middle" fill="#c4b5fd" font-size="10.5">• Multi-signal Friction Index</text>
              <text x="350" y="99" text-anchor="middle" fill="#c4b5fd" font-size="10.5">• NLP Difficulty Classifier</text>
              <text x="350" y="116" text-anchor="middle" fill="#c4b5fd" font-size="10.5">• JIT Atomic Tokenizer</text>
              <text x="350" y="133" text-anchor="middle" fill="#c4b5fd" font-size="10.5">• Cognitive Debt Balance</text>
              <text x="350" y="150" text-anchor="middle" fill="#4ade80" font-size="10">UAE Sovereign Cloud (Core42)</text>

              <path class="flow" d="M446 105 L505 105" stroke="#22c55e" stroke-width="2"/>

              <rect x="505" y="42" width="160" height="126" rx="12" fill="rgba(34,197,94,.1)" stroke="#22c55e"/>
              <text x="585" y="72" text-anchor="middle" fill="#fff" font-weight="700" font-size="12.5">In-Workflow Overlay</text>
              <text x="585" y="92" text-anchor="middle" fill="#8b93a7" font-size="10.5">• Modality Shift Widget</text>
              <text x="585" y="109" text-anchor="middle" fill="#8b93a7" font-size="10.5">• Task Micro-Sequencer</text>
              <text x="585" y="126" text-anchor="middle" fill="#8b93a7" font-size="10.5">• Ambient WhatsApp/TG</text>
              <text x="585" y="146" text-anchor="middle" fill="#86efac" font-size="10">Mastery & SLAs preserved</text>
            </svg>
          </div>

          <div class="card">
            <div class="card-h">${T.icon('plug')}<h3>Active connectors</h3><span class="sub">plug-and-play adapters</span></div>
            <div class="conn-grid">
              ${CONNECTORS.map((c) => `
                <div class="conn">
                  <div class="row"><div class="lg" style="background:${c.color}">${c.lg}</div>
                    <div><b>${c.name}</b><div class="xs muted">${c.kind}</div></div>
                  </div>
                  <div class="meta"><span>Track: <b>${c.track}</b></span><span><b>${c.lat}</b> · ${c.ev}</span></div>
                </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="s5 col">
          <div class="card">
            <div class="card-h">${T.icon('terminal')}<h3>Live xAPI & webhook event stream</h3>
              <span class="right"><button class="btn sm primary" id="sim-ev">${T.icon('zap')}Send test event</button></span>
            </div>
            <div class="stream" id="estr"></div>
          </div>
        </div>
      </div>`;

    const box = T.$('#estr');
    const pushEv = (custom) => {
      const conn = T.pick(CONNECTORS);
      const sample = custom || {
        event: T.pick(['xapi.attempt.failed', 'webhook.ticket.stagnant', 'lti.modality.shifted', 'debt.ledger.repaid']),
        connector: conn.name,
        sector: s.key,
        actorHash: 'sha256:' + Math.random().toString(16).slice(2, 12),
        frictionIndex: T.ri(42, 88),
        cognitiveDebtDeltaWU: +(T.rand(0, 4.5)).toFixed(1),
        timestamp: new Date().toISOString()
      };
      const pre = document.createElement('pre');
      pre.textContent = JSON.stringify(sample, null, 2);
      box.prepend(pre);
      while (box.children.length > 5) box.lastChild.remove();
    };
    for (let i = 0; i < 3; i++) pushEv();
    T.every(() => pushEv(), 2800);
    T.$('#sim-ev').onclick = () => {
      pushEv({ event: 'manual.judge.probe', connector: 'Live Demo Trigger', sector: s.key, status: '200 OK · intervention dispatched in 64ms', timestamp: new Date().toISOString() });
      T.toast('Synthetic webhook dispatched & processed in 64ms.', 'good', 'zap');
    };
  }

  T.views.integrations = { title: 'Integrations & Middleware', sub: 'API-first LTI 1.3, xAPI & universal webhook connectors across LMS and project tools', render };
})();
