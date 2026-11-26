/* trAIner — Just-In-Time Knowledge Tokenizer */
(function () {
  const T = window.T;
  const ASSETS = {
    university: [['file', 'CS201_Lecture_Notes_Week4.pdf', '86 pages'], ['video', 'Algorithms_Lecture_09.mp4', '74 min'], ['file', 'Lab_Manual_Python.docx', '32 pages']],
    individual: [['video', 'Python_Bootcamp_Day3.mp4', '112 min'], ['file', 'Pandas_Cheatsheet_and_Guide.pdf', '41 pages'], ['file', 'SQL_Course_Notes.md', '18k words']],
    corporate: [['file', 'AML_KYC_Policy_Manual_v7.pdf', '142 pages'], ['video', 'Compliance_Onboarding_Webinar.mp4', '58 min'], ['file', 'Core_Banking_SOP_Payments.docx', '64 pages']],
    government: [['file', 'Trade_Licensing_Procedures_2026.pdf', '120 pages'], ['video', 'Jahiz_AI_Literacy_Session_2.mp4', '66 min'], ['file', 'Digital_Services_Portal_Guide.pptx', '48 slides']],
    healthcare: [['file', 'Paediatric_Dosing_Protocol.pdf', '58 pages'], ['video', 'EHR_Order_Entry_Training.mp4', '45 min'], ['file', 'Sepsis_Bundle_Guideline.docx', '22 pages']]
  };
  const STAGES = [['download', 'Ingest'], ['eye', 'Extract (OCR / ASR)'], ['layers', 'Segment'], ['brain', 'Concept tagging'], ['sparkles', 'Atomic tokens'], ['repeat', 'Modality variants']];
  const KINDS = ['Core idea', 'Worked example', 'Common mistakes', 'Self-check'];

  function render(el) {
    const s = T.sector(), assets = ASSETS[s.key];
    let cur = 0, running = false;
    el.innerHTML = `
      <div class="grid">
        <div class="s4 col">
          <div class="card"><div class="card-h">${T.icon('database')}<h3>Legacy content library</h3><span class="sub">unchanged source assets</span></div>
            <div id="assets">${assets.map((a, i) => `<div class="asset ${i === 0 ? 'on' : ''}" data-i="${i}"><div class="fi tone-${a[0] === 'video' ? 'info' : 'accent'}">${T.icon(a[0])}</div><div><b>${a[1]}</b><span>${a[2]}</span></div></div>`).join('')}</div>
            <button class="btn primary mt" id="tok" style="width:100%;justify-content:center">${T.icon('sparkles')}Tokenize selected asset</button>
            <div class="sm dim mt">Software-only and content-agnostic: no re-authoring and no instructional design backlog.</div></div>
          <div class="card"><div class="card-h">${T.icon('activity')}<h3>Pipeline</h3></div><div id="pipe">${STAGES.map((st, i) => `<div class="pstage" id="ps${i}">${T.icon(st[0])}<span>${st[1]}</span><b class="mono"></b></div>`).join('')}</div></div>
        </div>
        <div class="s8 col">
          <div class="grid" style="grid-template-columns:repeat(4,1fr)">
            ${[['Source size', 'st1', '—'], ['Knowledge tokens', 'st2', '0'], ['Avg token length', 'st3', '—'], ['Authoring hours', 'st4', '0 h']].map(([l, id, v]) => `<div class="card kpi"><div class="label">${l}</div><div class="val" id="${id}">${v}</div></div>`).join('')}
          </div>
          <div class="card" style="flex:1"><div class="card-h">${T.icon('layers')}<h3>Atomic Knowledge Tokens</h3><span class="sub">served just-in-time when friction is detected</span><span class="right" id="tcount"></span></div>
            <div class="tok-grid" id="tgrid"><div class="empty" style="grid-column:1/-1">Select an asset and tokenize it to break linear content into atomic, independently servable units.</div></div></div>
        </div>
      </div>`;

    T.$$('.asset').forEach((a) => a.onclick = () => { if (running) return; cur = +a.dataset.i; T.$$('.asset').forEach((x) => x.classList.toggle('on', x === a)); });

    T.$('#tok').onclick = () => {
      if (running) return; running = true;
      const a = assets[cur], grid = T.$('#tgrid');
      grid.innerHTML = '';
      T.$$('.pstage').forEach((p) => { p.className = 'pstage'; p.querySelector('b').textContent = ''; });
      T.$('#st1').textContent = a[2]; T.$('#st2').textContent = '0';
      const info = ['✓', a[0] === 'video' ? 'transcript 11.2k words' : 'text 38k words', '64 segments', s.concepts.length + ' concepts', '', '4 per token'];
      STAGES.forEach((_, i) => T.later(() => {
        if (i) { T.$('#ps' + (i - 1)).className = 'pstage done'; }
        T.$('#ps' + i).className = 'pstage on'; T.$('#ps' + i).querySelector('b').textContent = info[i];
        if (i === 4) emitTokens(a);
      }, i * 700));
    };

    function emitTokens(a) {
      const tokens = [];
      s.concepts.forEach((c) => KINDS.forEach((k) => tokens.push({ c, k })));
      let n = 0;
      const total = tokens.length, grid = T.$('#tgrid');
      const iv = T.every(() => {
        const t = tokens[n];
        const d = document.createElement('div'); d.className = 'tok';
        const id = 'KT-' + (1000 + n * 13);
        d.innerHTML = `<div class="row"><span class="mono xs dim">${id}</span><span class="spacer"></span><span class="xs dim">${T.ri(1, 4)}.${T.ri(0, 9)} min</span></div>
          <b>${t.c}</b><span>${t.k}</span>
          <div class="row tok-m">${['file', 'image', 'list', 'video'].map((ic) => T.icon(ic)).join('')}<span class="spacer"></span>${n % 4 ? `<span class="xs dim">← KT-${1000 + (n - 1) * 13}</span>` : '<span class="xs" style="color:#4ade80">entry</span>'}</div>`;
        grid.appendChild(d);
        n++;
        T.$('#st2').textContent = n; T.$('#tcount').innerHTML = `<span class="badge accent">${n} tokens</span>`;
        if (n >= total) {
          clearInterval(iv);
          T.$('#ps4').querySelector('b').textContent = total + ' tokens';
          T.$('#ps4').className = 'pstage done'; T.$('#ps5').className = 'pstage done';
          T.$('#st3').textContent = '2.6 min'; T.$('#st4').textContent = '0 h';
          running = false;
          T.toast(`<b>${a[1]}</b> → ${total} atomic Knowledge Tokens with 4 modality variants each.`, 'good', 'layers');
        }
      }, 90);
    }
  }

  T.views.tokenizer = { title: 'Knowledge Tokenizer', sub: 'Just-In-Time Atomic Knowledge Tokenization of existing PDFs, videos & docs', render };
})();
