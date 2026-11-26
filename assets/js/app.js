/* trAIner — app shell, router, sector switching */
(function () {
  const T = window.T;

  const NAV = [
    { group: 'Monitor', items: [
      { id: 'overview', label: 'Command Center', icon: 'grid' },
      { id: 'live', label: 'Live Session', icon: 'activity', live: true },
      { id: 'ops', label: 'Operational Track', icon: 'branch' },
      { id: 'learners', label: 'Cohort & Learners', icon: 'users' }
    ] },
    { group: 'Engine', items: [
      { id: 'tokenizer', label: 'Knowledge Tokenizer', icon: 'layers' },
      { id: 'sectors', label: 'Sector Configuration', icon: 'sliders' },
      { id: 'integrations', label: 'Integrations', icon: 'plug' }
    ] },
    { group: 'Governance', items: [
      { id: 'responsible', label: 'Responsible AI', icon: 'shield' },
      { id: 'research', label: 'Research & Roadmap', icon: 'flask' }
    ] }
  ];
  const ORDER = NAV.flatMap((g) => g.items.map((i) => i.id));

  function shell() {
    let k = 0;
    const nav = NAV.map((g) => `<div class="nav-label">${g.group}</div>` + g.items.map((it) => {
      k++;
      return `<a href="#${it.id}" data-route="${it.id}">${T.icon(it.icon)}<span>${it.label}</span>${it.live ? '<i class="ldot"></i>' : ''}<span class="kbd">${k}</span></a>`;
    }).join('')).join('');

    const sectorItems = Object.values(T.data.sectors).map((s) => `
      <div class="sp-item" data-sector="${s.key}"><div class="ic" style="background:${s.color}22;color:${s.color}">${T.icon(s.icon)}</div>
      <div><b>${s.name}</b><span>${s.org}</span></div></div>`).join('');

    T.$('#app').innerHTML = `
      <aside class="sidebar">
        <div class="brand"><div class="logo">tA</div><div><b>tr<span class="grad">AI</span>ner</b><small>Adaptive Intelligence Middleware</small></div></div>
        <nav class="nav">${nav}</nav>
        <div class="side-foot">
          <div class="side-card"><div class="row">${T.icon('server')} Middleware online</div>
            <div class="muted">Region: UAE sovereign cloud<br/>LTI 1.3 · Webhooks · p95 latency <span class="mono" id="lat">84ms</span></div></div>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div class="page-title"><h1 id="pt">Command Center</h1><p id="ps"></p></div>
          <div class="spacer"></div>
          <div class="search">${T.icon('search')}<input placeholder="Search learners, tickets, tokens…"/><span class="kbd">/</span></div>
          <div class="sector-pick" id="sp">
            <button class="sp-btn" id="spb"></button>
            <div class="sp-menu"><div class="nav-label" style="margin:6px 10px">Sector profile</div>${sectorItems}</div>
          </div>
          <button class="icon-btn" title="Notifications">${T.icon('bell')}<i class="dot"></i></button>
          ${T.avatar('Admin User')}
        </header>
        <section class="content" id="content"></section>
      </div>`;

    T.$('#spb').addEventListener('click', (e) => { e.stopPropagation(); T.$('#sp').classList.toggle('open'); });
    document.addEventListener('click', () => T.$('#sp').classList.remove('open'));
    T.$$('.sp-item').forEach((el) => el.addEventListener('click', () => setSector(el.dataset.sector)));
    T.every(() => { const l = T.$('#lat'); if (l) l.textContent = T.ri(62, 118) + 'ms'; }, 2500);
    T._timers = []; // keep latency ticker global (not cleared on route change)
  }

  function paintSector() {
    const s = T.sector();
    T.$('#spb').innerHTML = `<span style="color:${s.color};display:flex">${T.icon(s.icon)}</span>${s.name}${T.icon('chev', 'chev')}`;
    T.$$('.sp-item').forEach((el) => el.classList.toggle('on', el.dataset.sector === s.key));
  }

  function setSector(key, silent) {
    T.state.sector = key;
    paintSector();
    T.$('#sp').classList.remove('open');
    if (!silent) T.toast(`Sector profile → <b>${T.sector().name}</b>. Thresholds, modalities and guardrails applied.`, '', T.sector().icon);
    render();
  }
  T.setSector = setSector;

  function render() {
    const route = ORDER.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview';
    T.state.route = route;
    const v = T.views[route];
    T.clearTimers();
    T.$$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.route === route));
    T.$('#pt').textContent = v.title;
    T.$('#ps').textContent = typeof v.sub === 'function' ? v.sub() : v.sub;
    const c = T.$('#content');
    c.classList.remove('fade'); void c.offsetWidth; c.classList.add('fade');
    c.innerHTML = '';
    v.render(c);
    window.scrollTo(0, 0);
  }
  T.render = render;
  T.go = (r) => { if (location.hash === '#' + r) render(); else location.hash = r; };

  document.addEventListener('keydown', (e) => {
    if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= ORDER.length) T.go(ORDER[n - 1]);
    if (e.key === '/') { e.preventDefault(); T.$('.search input').focus(); }
  });

  window.addEventListener('hashchange', render);
  shell();
  paintSector();
  render();
})();
