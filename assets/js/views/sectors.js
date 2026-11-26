/* trAIner — Sector-Adaptive Configuration Layer */
(function () {
  const T = window.T;

  function hlJson(obj) {
    const s = JSON.stringify(obj, null, 2);
    return s.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (m) => {
      let cls = 'jn';
      if (/^"/.test(m)) cls = /:$/.test(m) ? 'jk' : 'js';
      else if (/true|false/.test(m)) cls = 'jb';
      return `<span class="${cls}">${m}</span>`;
    });
  }

  function render(el) {
    const s = T.sector(), cfg = T.cfg();
    const sectors = Object.values(T.data.sectors);

    el.innerHTML = `
      <div class="sector-cards">
        ${sectors.map((sec) => `
          <div class="sc-card ${sec.key === s.key ? 'on' : ''}" data-s="${sec.key}">
            <div class="ic" style="background:${sec.color}22;color:${sec.color}">${T.icon(sec.icon)}</div>
            <b>${sec.name}</b>
            <span>${sec.org}</span>
          </div>`).join('')}
      </div>

      <div class="grid mt">
        <div class="s7 col">
          <div class="card">
            <div class="card-h">${T.icon('sliders')}<h3>Adaptive thresholds & guardrails · ${s.name}</h3>
              <span class="right"><button class="btn sm" id="rst-cfg">${T.icon('reset')}Reset defaults</button></span>
            </div>
            <div class="ctl">
              <div class="ctl-h"><span>Friction Index intervention threshold</span><b id="v-th">${cfg.threshold}</b></div>
              <input type="range" id="r-th" min="35" max="90" value="${cfg.threshold}"/>
              <small>Lower values trigger modality shifts earlier; higher values tolerate more productive struggle.</small>
            </div>
            <div class="ctl">
              <div class="ctl-h"><span>Mastery preservation bar (immutable by default)</span><b id="v-ma">${cfg.mastery}%</b></div>
              <input type="range" id="r-ma" min="80" max="100" value="${cfg.mastery}" disabled/>
              <small>Enforced across all modalities: trAIner shifts the medium of engagement, never the mastery criteria.</small>
            </div>
            <div class="ctl">
              <div class="ctl-h"><span>Telemetry retention window</span><b id="v-ret">${cfg.retention} days</b></div>
              <input type="range" id="r-ret" min="7" max="180" value="${cfg.retention}"/>
              <small>Behavioural event vectors auto-purge after this window under regional data governance.</small>
            </div>
            <div class="trow">
              <div class="tt"><b>Intervention autonomy mode</b><span>How modality shifts are dispatched when FI crosses threshold</span></div>
              <div class="seg" id="aut">
                ${[['auto', 'Auto-shift'], ['suggest', 'Suggest'], ['review', 'Supervisor review']].map(([k, l]) => `<button data-a="${k}" class="${cfg.autonomy === k ? 'on' : ''}">${l}</button>`).join('')}
              </div>
            </div>
            <div class="trow">
              <div class="tt"><b>Pseudonymise learner identities</b><span>Mask names with cohort role tokens on dashboards</span></div>
              <label class="toggle"><input type="checkbox" id="t-ps" ${cfg.pseudo ? 'checked' : ''}/><span></span></label>
            </div>
            <div class="trow">
              <div class="tt"><b>Human-in-the-loop supervisor sign-off</b><span>Require instructor / compliance review on hard-floor locks</span></div>
              <label class="toggle"><input type="checkbox" id="t-ov" ${cfg.oversight ? 'checked' : ''}/><span></span></label>
            </div>
          </div>

          <div class="card">
            <div class="card-h">${T.icon('sparkles')}<h3>Allowed adaptive modalities</h3><span class="sub">toggle per sector compliance</span></div>
            <div class="chips" id="mods">
              ${Object.entries(T.data.modalities).map(([k, m]) => `
                <button class="chip ${cfg.modalities.includes(k) ? 'on' : ''}" data-m="${k}">${T.icon(m.icon)}${m.label}</button>`).join('')}
            </div>
            <div class="card-h mt">${T.icon('activity')}<h3>Multi-signal telemetry weights</h3><span class="sub">relative contribution to Friction Index</span></div>
            <div class="grid" style="grid-template-columns:1fr 1fr;gap:12px">
              ${Object.entries(T.data.signals).map(([k, sig]) => `
                <div class="ctl" style="margin:0">
                  <div class="ctl-h"><span>${sig.label}</span><b id="vw-${k}">${cfg.weights[k]}</b></div>
                  <input type="range" class="rw" data-w="${k}" min="5" max="40" value="${cfg.weights[k]}"/>
                </div>`).join('')}
            </div>
          </div>
        </div>

        <div class="s5 col">
          <div class="card">
            <div class="card-h">${T.icon('code')}<h3>Live sector configuration payload</h3>
              <span class="right"><button class="btn sm primary" id="cp-cfg">${T.icon('save')}Apply & sync</button></span>
            </div>
            <pre class="json" id="jout"></pre>
          </div>
        </div>
      </div>`;

    const updateJson = () => {
      const payload = {
        sector: s.key,
        organization: s.org,
        guardrails: { masteryRequirementPct: cfg.mastery, hardFloorVectors: 3, workloadConservation: true },
        frictionEngine: { threshold: cfg.threshold, autonomy: cfg.autonomy, signalWeights: cfg.weights },
        allowedModalities: cfg.modalities,
        privacy: { pseudonymizeDashboards: cfg.pseudo, humanOversight: cfg.oversight, retentionDays: cfg.retention, sovereignCloud: 'UAE-Core42' }
      };
      T.$('#jout').innerHTML = hlJson(payload);
    };
    updateJson();

    T.$$('.sc-card').forEach((c) => c.onclick = () => T.setSector(c.dataset.s));
    T.$('#r-th').oninput = (e) => { cfg.threshold = +e.target.value; T.$('#v-th').textContent = cfg.threshold; updateJson(); };
    T.$('#r-ret').oninput = (e) => { cfg.retention = +e.target.value; T.$('#v-ret').textContent = cfg.retention + ' days'; updateJson(); };
    T.$$('#aut button').forEach((b) => b.onclick = () => {
      cfg.autonomy = b.dataset.a;
      T.$$('#aut button').forEach((x) => x.classList.toggle('on', x === b));
      updateJson();
    });
    T.$('#t-ps').onchange = (e) => { cfg.pseudo = e.target.checked; updateJson(); };
    T.$('#t-ov').onchange = (e) => { cfg.oversight = e.target.checked; updateJson(); };
    T.$$('#mods .chip').forEach((c) => c.onclick = () => {
      const m = c.dataset.m;
      if (cfg.modalities.includes(m)) {
        if (cfg.modalities.length <= 1) return T.toast('At least one modality must remain enabled.', 'warn', 'alert');
        cfg.modalities = cfg.modalities.filter((x) => x !== m);
      } else cfg.modalities.push(m);
      c.classList.toggle('on', cfg.modalities.includes(m));
      updateJson();
    });
    T.$$('.rw').forEach((r) => r.oninput = () => {
      cfg.weights[r.dataset.w] = +r.value;
      T.$('#vw-' + r.dataset.w).textContent = r.value;
      updateJson();
    });
    T.$('#rst-cfg').onclick = () => {
      T.state.config[s.key] = JSON.parse(JSON.stringify(s.defaults));
      T.state.config[s.key].pseudo = ['corporate', 'government', 'healthcare'].includes(s.key);
      T.toast('Restored default configuration for ' + s.name, '', 'reset');
      render(el);
    };
    T.$('#cp-cfg').onclick = () => T.toast(`Configuration synced to <b>${s.org}</b> middleware nodes.`, 'good', 'check');
  }

  T.views.sectors = { title: 'Sector Configuration', sub: () => 'Sector-Adaptive Configuration Layer · competency rules, telemetry weights & guardrails', render };
})();
