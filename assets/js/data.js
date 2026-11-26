/* trAIner — demo data model (all data is simulated for demonstration) */
(function () {
  const T = window.T;

  const signals = {
    fail: { label: 'Failed attempts', icon: 'x' },
    repeat: { label: 'Error repetition', icon: 'repeat' },
    stall: { label: 'Stall / idle time', icon: 'hourglass' },
    churn: { label: 'Edit churn (undo/delete)', icon: 'undo' },
    switch: { label: 'Context switching', icon: 'external' },
    time: { label: 'Time-on-step vs expected', icon: 'clock' }
  };

  const categories = {
    conceptual: { label: 'Conceptual', color: '#7c5cff' },
    procedural: { label: 'Procedural', color: '#22d3ee' },
    syntax: { label: 'Syntax / Format', color: '#f59e0b' },
    tool: { label: 'Tool / Interface', color: '#ec4899' },
    environment: { label: 'Environmental', color: '#64748b' }
  };

  const modalities = {
    simplified: { label: 'Simplified explanation', icon: 'file' },
    visual: { label: 'Visual diagram', icon: 'image' },
    micro: { label: 'Micro-learning steps', icon: 'list' },
    example: { label: 'Worked analogue', icon: 'code' },
    video: { label: 'Short video', icon: 'video' }
  };

  /* ---------- Visual helpers for interventions ---------- */
  function flowSvg(steps, badIdx, note) {
    const w = 400, bw = 70, gap = (w - steps.length * bw) / (steps.length - 1);
    let s = `<svg class="vis-svg" viewBox="0 0 ${w} 150">`;
    steps.forEach((st, i) => {
      const x = i * (bw + gap);
      const bad = i === badIdx, done = i < badIdx;
      const stroke = bad ? '#f43f5e' : done ? '#22c55e' : 'rgba(124,92,255,.6)';
      const fill = bad ? 'rgba(244,63,94,.12)' : done ? 'rgba(34,197,94,.1)' : 'rgba(124,92,255,.12)';
      s += `<rect x="${x}" y="30" width="${bw}" height="56" rx="10" fill="${fill}" stroke="${stroke}" ${bad ? 'stroke-dasharray="5 4"' : ''}/>`;
      st.split('\n').forEach((ln, j, a) => {
        s += `<text x="${x + bw / 2}" y="${58 + (j - (a.length - 1) / 2) * 13}" text-anchor="middle" class="v-strong" style="font-size:10.5px">${ln}</text>`;
      });
      if (i < steps.length - 1) s += `<path d="M${x + bw + 3} 58h${gap - 8}" stroke="rgba(255,255,255,.35)" stroke-width="1.5" marker-end="url(#ar)"/>`;
      if (bad) s += `<text x="${x + bw / 2}" y="104" text-anchor="middle" class="v-badt">you skipped this</text>`;
      if (done) s += `<text x="${x + bw / 2}" y="104" text-anchor="middle" class="v-okt">✓ done</text>`;
    });
    s += `<defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 8 4 0 8z" fill="rgba(255,255,255,.45)"/></marker></defs>`;
    s += `<text x="${w / 2}" y="134" text-anchor="middle" class="v-t">${note}</text></svg>`;
    return s;
  }

  const binarySvg = (() => {
    const arr = [1, 3, 5, 7, 9];
    let s = '<svg class="vis-svg" viewBox="0 0 400 200">';
    arr.forEach((v, i) => {
      const x = 22 + i * 74, last = i === 4;
      s += `<text x="${x + 30}" y="22" text-anchor="middle" class="v-i">[${i}]</text>`;
      s += `<rect x="${x}" y="30" width="60" height="42" rx="9" class="v-box" ${last ? 'style="stroke:#f43f5e;fill:rgba(244,63,94,.14);stroke-dasharray:5 4"' : ''}/>`;
      s += `<text x="${x + 30}" y="57" text-anchor="middle" class="v-n">${v}</text>`;
    });
    s += `<path d="M348 92 l0 -14" stroke="#fbbf24" stroke-width="2"/><text x="352" y="104" text-anchor="middle" class="v-strong" style="fill:#fbbf24">low = high = 4</text>`;
    s += `<text x="20" y="130" class="v-t">iter 1 · mid=2 → 5 &lt; 9 → low = 3</text>`;
    s += `<text x="20" y="148" class="v-t">iter 2 · mid=3 → 7 &lt; 9 → low = 4</text>`;
    s += `<text x="20" y="166" class="v-badt" style="font-size:11.5px">iter 3 · check (4 &lt; 4) → False → loop exits → return -1 ✗</text>`;
    s += `<text x="20" y="188" class="v-strong">❓ When low == high, is there still one element left to check?</text>`;
    return s + '</svg>';
  })();

  const doseSvg = (() => {
    let s = '<svg class="vis-svg" viewBox="0 0 400 170">';
    s += `<text x="10" y="20" class="v-t">Daily total, mg/kg/day (patient 21 kg)</text>`;
    s += `<rect x="10" y="32" width="380" height="26" rx="6" fill="rgba(255,255,255,.05)"/>`;
    s += `<rect x="10" y="32" width="${(71 / 100) * 380}" height="26" rx="6" fill="rgba(244,63,94,.35)" stroke="#f43f5e"/>`;
    s += `<text x="16" y="50" class="v-strong">Your order: 500 mg × 3 = 1,500 mg/day → 71 mg/kg/day</text>`;
    s += `<line x1="${10 + 0.5 * 380}" y1="26" x2="${10 + 0.5 * 380}" y2="66" stroke="#22c55e" stroke-width="2.5"/>`;
    s += `<text x="${10 + 0.5 * 380}" y="80" text-anchor="middle" class="v-okt">protocol ceiling 50 mg/kg/day</text>`;
    s += `<rect x="40" y="100" width="320" height="44" rx="10" class="v-box"/>`;
    s += `<text x="200" y="118" text-anchor="middle" class="v-t">dose per administration =</text>`;
    s += `<text x="200" y="136" text-anchor="middle" class="v-strong">( ___ mg/kg/day × ___ kg ) ÷ ___ doses/day</text>`;
    s += `<text x="200" y="164" text-anchor="middle" class="v-t">Fill the blanks yourself; trAIner will not enter the dose for you.</text>`;
    return s + '</svg>';
  })();

  /* ---------- Live scenarios ---------- */
  const codeScenario = (learner, role, org) => ({
    env: 'code', learner, role, org,
    task: 'Assignment 4 · Implement binary_search(arr, target)',
    host: 'VS Code · Lab connector', file: 'search.py', expected: '6 min',
    code: [
      'def binary_search(arr, target):',
      '    """Return index of target in sorted arr, or -1."""',
      '    low, high = 0, len(arr) - 1',
      '    while low < high',
      '        mid = (low + high) // 2',
      '        if arr[mid] == target:',
      '            return mid',
      '        elif arr[mid] < target:',
      '            low = mid + 1',
      '        else:',
      '            high = mid - 1',
      '    return -1'
    ],
    focusLine: 4,
    struggle: [
      { at: 1, a: 'log', tone: 'info', msg: 'Session attached · VS Code connector streaming edit, run & test events' },
      { at: 4, a: 'run', cls: 'err', out: '$ pytest test_search.py\n  File "search.py", line 4\n    while low < high\n                    ^\nSyntaxError: expected \':\'', sig: { fail: 0.2 }, msg: 'Attempt #1 failed · SyntaxError (line 4)' },
      { at: 9, a: 'edit', line: 4, code: '    while low < high:', sig: { churn: 0.05 } },
      { at: 12, a: 'run', cls: 'err', out: '$ pytest test_search.py\n3 passed, 2 failed\nFAILED test_last_element   assert -1 == 4\nFAILED test_single_item    assert -1 == 0', sig: { fail: 0.22 }, msg: 'Attempt #2 · 2 tests failing (test_last_element, test_single_item)' },
      { at: 17, a: 'edit', line: 11, code: '            high = mid', sig: { churn: 0.14 }, msg: 'Edit burst on line 11 · 14 keystrokes, 9 deletions', tone: 'muted' },
      { at: 21, a: 'run', cls: 'err', out: '$ pytest test_search.py\n3 passed, 2 failed\nFAILED test_last_element   assert -1 == 4\nFAILED test_single_item    assert -1 == 0', sig: { fail: 0.16, repeat: 0.32 }, msg: 'Same failure signature repeated ×2 (test_last_element)' },
      { at: 26, a: 'log', tone: 'warn', msg: 'Context switch → browser tab (title only: "binary search off by one python")', sig: { switch: 0.3 } },
      { at: 32, a: 'edit', line: 9, code: '            low = mid', sig: { churn: 0.16 } },
      { at: 35, a: 'run', cls: 'err', out: '$ pytest test_search.py\nFAILED test_last_element   Timeout >2.0s (possible infinite loop)', sig: { fail: 0.2, repeat: 0.18 }, msg: 'Attempt #4 · Timeout (non-terminating loop)' },
      { at: 39, a: 'idle', msg: 'No keystrokes · cursor parked on line 4 (loop condition)' }
    ],
    recovery: [
      { at: 2, a: 'edit', line: 9, code: '            low = mid + 1', fix: true },
      { at: 4, a: 'edit', line: 11, code: '            high = mid - 1', fix: true },
      { at: 7, a: 'edit', line: 4, code: '    while low <= high:', fix: true, msg: 'Learner edited loop condition (line 4)', tone: 'info' },
      { at: 10, a: 'run', cls: 'ok', out: '$ pytest test_search.py\n5 passed in 0.04s ✓', ok: true, msg: 'All 5 tests pass' }
    ],
    classification: { conceptual: 0.78, procedural: 0.11, syntax: 0.07, tool: 0.02, environment: 0.02 },
    diagnosis: 'Loop boundary / termination condition',
    evidence: ['Syntax fixed on first retry, so this is not a syntax gap', 'Same assertion failed 3× on boundary tests', 'Edits alternate between pointer updates (lines 9 & 11)', 'Cursor dwell on the loop condition line'],
    tokens: ['loop-invariant', 'boundary-condition', 'search-space', 'off-by-one'],
    recommended: 'visual',
    assistIntro: 'You seem stuck on <b>when the loop should stop</b>, not on Python syntax. Your pointer logic is right. Pick a format that helps you see it:',
    content: {
      simplified: '<p>Binary search keeps a <b>search space</b> between <code>low</code> and <code>high</code>. Each loop removes half of it.</p><p>Ask yourself: when <code>low</code> and <code>high</code> point to the <i>same</i> index, is that element already checked, or still waiting to be checked? Your loop condition decides that.</p>',
      visual: binarySvg,
      micro: ['Trace the code by hand with <code>arr=[1,3,5,7,9]</code>, <code>target=9</code>', 'Write down low, high and mid for every iteration', 'Stop when the loop exits. Which indices were <b>never</b> compared?', 'Decide if the loop condition should allow <code>low == high</code>', 'Restore your original pointer updates and re-run the tests'],
      example: '<p>Same idea, different problem: counting down seats in a row.</p><pre class="as-code">seats = 5\nwhile seats > 1:     # stops with 1 seat left!\n    seats -= 1\n# vs\nwhile seats > 0:     # handles the last seat\n    seats -= 1</pre><p>Compare this with your condition on line 4.</p>',
      video: '<div class="vid">' + '<svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg>' + '<div><b>Binary search: the last element problem</b><span>Micro-lesson · 1:40 · auto-captioned</span></div></div>'
    },
    checkpoint: 'Mini-check: "For [4], how many loop iterations should run?"',
    mastery: 'Same 5 hidden tests + 1 transfer task (first_occurrence) still required'
  });

  const formScenario = (o) => Object.assign({ env: 'form' }, o);

  const scenarios = {
    university: codeScenario('Yousef Al Mansoori', 'BSc Computer Science · Year 2', 'Al Noor University'),
    individual: Object.assign(codeScenario('Priya Nair', 'Self-paced · Python Foundations', 'Independent'), {
      task: 'Module 6 Challenge · Implement binary_search(arr, target)', host: 'Browser IDE · LMS embed'
    }),
    corporate: formScenario({
      learner: 'Sara Al Hashimi', role: 'Compliance Analyst · 3 weeks tenure', org: 'Emirates Capital Bank',
      task: 'Live case · KYC review of outward wire transfer', host: 'Core Banking · Case Manager', file: 'Case KYC-22817', expected: '8 min',
      banner: 'Training mode: real workflow UI, synthetic customer data',
      fields: [
        { label: 'Customer', value: 'Omar H. · CIF 00482193', ro: true },
        { label: 'Transaction', value: 'AED 58,400 · Outward SWIFT → Cyprus', ro: true },
        { label: 'Customer risk rating', value: 'HIGH (PEP-linked)', ro: true },
        { label: 'Source of funds', value: '' },
        { label: 'Enhanced Due Diligence', value: 'Not required' },
        { label: 'Reviewer decision', value: '' }
      ],
      focusLine: 5,
      struggle: [
        { at: 1, a: 'log', tone: 'info', msg: 'Session attached · Case Manager connector streaming form & validation events' },
        { at: 4, a: 'edit', line: 4, code: 'Salary' },
        { at: 6, a: 'edit', line: 6, code: 'Approve' },
        { at: 8, a: 'run', cls: 'err', out: '✕ Submission rejected\nRule CDD-4: HIGH-risk customer with transaction ≥ AED 55,000 requires EDD.', sig: { fail: 0.22 }, msg: 'Submit #1 rejected · Rule CDD-4' },
        { at: 13, a: 'edit', line: 6, code: 'Escalate to supervisor', sig: { churn: 0.12 } },
        { at: 16, a: 'run', cls: 'err', out: '✕ Submission rejected\nRule CDD-4: HIGH-risk customer with transaction ≥ AED 55,000 requires EDD.', sig: { fail: 0.18, repeat: 0.3 }, msg: 'Same rule violation repeated ×2' },
        { at: 21, a: 'log', tone: 'warn', msg: 'Context switch → Policy Library (opened 3 documents in 40s)', sig: { switch: 0.32 } },
        { at: 28, a: 'edit', line: 4, code: 'Salary + savings', sig: { churn: 0.14 } },
        { at: 31, a: 'run', cls: 'err', out: '✕ Submission rejected\nRule CDD-4: HIGH-risk customer with transaction ≥ AED 55,000 requires EDD.', sig: { fail: 0.2, repeat: 0.22 }, msg: 'Submit #3 rejected · unchanged root cause' },
        { at: 35, a: 'idle', msg: 'No interaction · pointer hovering over the "Enhanced Due Diligence" field' }
      ],
      recovery: [
        { at: 2, a: 'edit', line: 5, code: 'Required · EDD checklist completed', fix: true, msg: 'Learner initiated the EDD workflow', tone: 'info' },
        { at: 5, a: 'edit', line: 4, code: 'Salary + property sale · 2 documents attached', fix: true },
        { at: 7, a: 'edit', line: 6, code: 'Approve after EDD → route to Compliance', fix: true },
        { at: 10, a: 'run', cls: 'ok', out: '✓ Case KYC-22817 submitted\nEDD complete · routed to compliance officer for 4-eyes sign-off', ok: true, msg: 'Case submitted & routed for sign-off' }
      ],
      classification: { procedural: 0.71, conceptual: 0.17, tool: 0.08, syntax: 0.02, environment: 0.02 },
      diagnosis: 'Risk-based EDD trigger (Rule CDD-4) not applied',
      evidence: ['3 rejections with identical rule code', 'Edits target decision/source fields, never the EDD field', 'Long dwell over EDD field = recognition without procedure', 'Policy docs opened, but not the EDD section'],
      tokens: ['risk-based-approach', 'EDD-trigger', 'source-of-wealth', 'four-eyes'],
      recommended: 'visual',
      assistIntro: 'The rejection is about <b>a required step in the process</b>, not your decision. Pick a format:',
      content: {
        simplified: '<p>For <b>high-risk</b> customers, the bank must do <b>Enhanced Due Diligence (EDD)</b> before any decision on large transfers. EDD is a required step, not a choice you can skip.</p><p>Check this customer’s risk rating and the amount. Which step must happen before you can choose “Approve” or “Escalate”?</p>',
        visual: flowSvg(['Risk\nrating', 'Amount\n≥ 55k?', 'EDD', 'Evidence', 'Decision'], 2, 'Rule CDD-4 sequence: decision is locked until EDD is complete'),
        micro: ['Read the customer risk rating: HIGH', 'Compare the amount against the AED 55,000 threshold', 'Open <b>Enhanced Due Diligence</b> and start its checklist', 'Attach evidence for source of funds / wealth', 'Only then record your decision'],
        example: '<p><b>Worked case:</b> Medium-risk client, AED 20k transfer → standard CDD is enough. High-risk client, AED 60k → EDD is triggered before review, even if the client is long-standing.</p><p>Which category does case KYC-22817 fall into?</p>',
        video: '<div class="vid"><svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg><div><b>CDD vs EDD in 90 seconds</b><span>Internal compliance micro-lesson · 1:30</span></div></div>'
      },
      checkpoint: 'Mini-check: "Which 2 conditions trigger EDD?"',
      mastery: 'Rule CDD-4 not relaxed · supervisor 4-eyes sign-off still required'
    }),
    government: formScenario({
      learner: 'Ahmed Al Ketbi', role: 'Licensing Officer · Jahiz cohort 4', org: 'Federal Digital Services',
      task: 'Process trade-licence renewal · Application TL-90412', host: 'Gov Services Portal', file: 'TL-90412', expected: '7 min',
      banner: 'Upskilling sandbox: portal clone with anonymised applications',
      fields: [
        { label: 'Applicant entity', value: 'Al Waha Trading LLC', ro: true },
        { label: 'Activity code', value: '4719 · General trading (incl. food)', ro: true },
        { label: 'Licence expiry', value: '30 Nov 2026', ro: true },
        { label: 'External approvals', value: 'None' },
        { label: 'Fee assessment', value: 'AED 1,200' },
        { label: 'Officer action', value: '' }
      ],
      focusLine: 4,
      struggle: [
        { at: 1, a: 'log', tone: 'info', msg: 'Session attached · Portal connector streaming workflow events (xAPI)' },
        { at: 4, a: 'edit', line: 6, code: 'Issue renewal' },
        { at: 6, a: 'run', cls: 'err', out: '✕ Workflow blocked\nRule TL-12: Activity 4719 requires Municipality food-safety approval before issuance.', sig: { fail: 0.22 }, msg: 'Issue attempt #1 blocked · Rule TL-12' },
        { at: 11, a: 'edit', line: 5, code: 'AED 1,450 (recalculated)', sig: { churn: 0.14 } },
        { at: 14, a: 'run', cls: 'err', out: '✕ Workflow blocked\nRule TL-12: Activity 4719 requires Municipality food-safety approval before issuance.', sig: { fail: 0.18, repeat: 0.3 }, msg: 'Same block repeated · fee change unrelated to cause' },
        { at: 19, a: 'log', tone: 'warn', msg: 'Context switch → Teams chat with colleague (metadata only)', sig: { switch: 0.3 } },
        { at: 26, a: 'edit', line: 5, code: 'AED 1,200', sig: { churn: 0.14 } },
        { at: 29, a: 'run', cls: 'err', out: '✕ Workflow blocked\nRule TL-12: Activity 4719 requires Municipality food-safety approval before issuance.', sig: { fail: 0.2, repeat: 0.22 }, msg: 'Issue attempt #3 blocked' },
        { at: 33, a: 'idle', msg: 'No interaction · 3 open tabs, none for inter-agency requests' }
      ],
      recovery: [
        { at: 2, a: 'edit', line: 4, code: 'Municipality food safety · request sent', fix: true, msg: 'Officer raised inter-agency approval request', tone: 'info' },
        { at: 6, a: 'edit', line: 4, code: 'Municipality food safety · ✓ approved (ref MUN-5521)', fix: true },
        { at: 8, a: 'edit', line: 6, code: 'Issue renewal', fix: true },
        { at: 10, a: 'run', cls: 'ok', out: '✓ Licence TL-90412 renewed until 30 Nov 2027\nApproval chain recorded in audit trail', ok: true, msg: 'Renewal issued with complete approval chain' }
      ],
      classification: { procedural: 0.68, tool: 0.16, conceptual: 0.12, syntax: 0.02, environment: 0.02 },
      diagnosis: 'Inter-agency approval dependency not recognised',
      evidence: ['Blocking rule TL-12 hit 3×', 'Edits targeted the fee, which is unrelated to the block', 'Never opened “External approvals” panel', 'Sought peer help (chat metadata)'],
      tokens: ['activity-classification', 'inter-agency-approval', 'issuance-preconditions'],
      recommended: 'micro',
      assistIntro: 'The portal is waiting on <b>another authority’s approval</b>, not your fee. Pick a format:',
      content: {
        simplified: '<p>Some business activities are <b>regulated by more than one authority</b>. Activity 4719 includes food, so the Municipality must approve it before you can issue the licence.</p><p>Where in the portal do you request an approval from another agency?</p>',
        visual: flowSvg(['Verify\napplicant', 'Activity\ncode', 'External\napproval', 'Fee', 'Issue'], 2, 'Issuance is locked until every required approval is recorded'),
        micro: ['Look up which authorities regulate activity code 4719', 'Open the <b>External approvals</b> panel', 'Raise a request to the Municipality (food safety)', 'Wait for the approval reference to appear', 'Issue the renewal; the fee does not need to change'],
        example: '<p><b>Similar case:</b> Activity 4791 (online retail, no food) → no external approval needed. Activity 5610 (restaurant) → Municipality + Civil Defence.</p><p>Which agencies apply to 4719?</p>',
        video: '<div class="vid"><svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg><div><b>Inter-agency approvals on the portal</b><span>Jahiz micro-lesson · 2:05</span></div></div>'
      },
      checkpoint: 'Mini-check: "Name the approving authority for activity 4719"',
      mastery: 'Issuance preconditions unchanged · audit trail retained'
    }),
    healthcare: formScenario({
      learner: 'Dr. Maryam Khalil', role: 'PGY-1 Paediatrics · Simulation lab', org: 'Clinical Skills Academy',
      task: 'Simulated order · Amoxicillin for paediatric patient', host: 'EHR Training Sandbox', file: 'Order Entry', expected: '4 min',
      banner: 'Simulated patient: training sandbox, no real patient data',
      fields: [
        { label: 'Patient', value: 'Lina A. · 6 y · 21 kg', ro: true },
        { label: 'Indication', value: 'Acute otitis media', ro: true },
        { label: 'Drug', value: 'Amoxicillin oral suspension', ro: true },
        { label: 'Dose', value: '' },
        { label: 'Frequency', value: 'Every 8 hours' },
        { label: 'Duration', value: '7 days' }
      ],
      focusLine: 4,
      struggle: [
        { at: 1, a: 'log', tone: 'info', msg: 'Session attached · EHR sandbox connector streaming order events' },
        { at: 4, a: 'edit', line: 4, code: '500 mg' },
        { at: 6, a: 'run', cls: 'err', out: '✕ Dose alert\n1,500 mg/day = 71 mg/kg/day exceeds training protocol ceiling (50 mg/kg/day).', sig: { fail: 0.22 }, msg: 'Order #1 rejected · dose-range alert' },
        { at: 11, a: 'edit', line: 4, code: '400 mg', sig: { churn: 0.12 } },
        { at: 14, a: 'run', cls: 'err', out: '✕ Dose alert\n1,200 mg/day = 57 mg/kg/day exceeds training protocol ceiling (50 mg/kg/day).', sig: { fail: 0.18, repeat: 0.3 }, msg: 'Same alert class repeated' },
        { at: 18, a: 'edit', line: 5, code: 'Every 6 hours', sig: { churn: 0.16 } },
        { at: 21, a: 'run', cls: 'err', out: '✕ Dose alert\n1,600 mg/day = 76 mg/kg/day exceeds training protocol ceiling (50 mg/kg/day).', sig: { fail: 0.2, repeat: 0.25 }, msg: 'Order #3 rejected · total daily dose increased' },
        { at: 25, a: 'log', tone: 'warn', msg: 'Context switch → drug formulary (2 lookups)', sig: { switch: 0.3 } },
        { at: 30, a: 'idle', msg: 'No interaction · dose field focused' }
      ],
      recovery: [
        { at: 2, a: 'edit', line: 5, code: 'Every 8 hours', fix: true },
        { at: 5, a: 'edit', line: 4, code: '350 mg', fix: true, msg: 'Clinician computed and entered the dose', tone: 'info' },
        { at: 9, a: 'run', cls: 'ok', out: '✓ Order validated · 1,050 mg/day = 50 mg/kg/day\nPharmacist verification queued', ok: true, msg: 'Order validated within protocol' }
      ],
      classification: { conceptual: 0.74, procedural: 0.14, tool: 0.06, syntax: 0.04, environment: 0.02 },
      diagnosis: 'Per-dose vs per-day (mg/kg/day) calculation',
      evidence: ['Dose changes are ~100 mg guesses with no calculation step', 'Frequency change raised the daily total', 'Alert text repeated 3× with the same unit (mg/kg/day)', 'Formulary lookups without calculator use'],
      tokens: ['mg/kg/day', 'divided-dosing', 'dose-ceiling'],
      recommended: 'visual',
      assistIntro: 'The alerts are about the <b>total daily dose per kg</b>, not a single dose. Pick a format:',
      content: {
        simplified: '<p>Paediatric limits are usually set as <b>mg per kg per day</b>. This total is split across the doses in a day.</p><p>Changing the frequency changes the daily total too. Start from the daily ceiling, then divide it.</p>',
        visual: doseSvg,
        micro: ['Find the protocol ceiling in mg/kg/day', 'Multiply by the patient’s weight to get the max mg/day', 'Divide by the number of doses per day (q8h = 3)', 'Round to a measurable volume of the suspension', 'Enter the dose and re-validate'],
        example: '<p><b>Analogue:</b> Paracetamol 60 mg/kg/day for a 15 kg child, given q6h → 900 mg/day ÷ 4 = 225 mg per dose.</p><p>Apply the same steps to your patient.</p>',
        video: '<div class="vid"><svg viewBox="0 0 24 24"><polygon points="6 3 20 12 6 21 6 3"/></svg><div><b>Weight-based dosing made simple</b><span>Clinical micro-lesson · 1:55</span></div></div>'
      },
      checkpoint: 'Mini-check: "q6h means how many doses per day?"',
      mastery: 'Dose never auto-filled · pharmacist verification retained'
    })
  };

  /* ---------- Sectors ---------- */
  const sectors = {
    university: {
      key: 'university', name: 'University', icon: 'cap', color: '#7c5cff', org: 'Al Noor University · College of Computing',
      people: 'Students', person: 'student', unit: 'assignments',
      concepts: ['Recursion', 'Loop boundaries', 'Pointers & references', 'Big-O analysis', 'SQL joins', 'Integration by parts', 'Matrix inverse'],
      competencies: ['Decomposition', 'Syntax fluency', 'Algorithmic logic', 'Debugging', 'Testing'],
      roles: ['CS · Year 1', 'CS · Year 2', 'Software Eng · Y3', 'Data Science · Y2', 'Math · Y1'],
      kpi: { active: 1284, friction: 342, velocity: 18.6, completion: 87.4, ttc: 31, retention: 82 },
      defaults: { threshold: 65, mastery: 100, autonomy: 'auto', modalities: ['simplified', 'visual', 'micro', 'example', 'video'], weights: { fail: 24, repeat: 18, stall: 20, churn: 14, switch: 10, time: 14 }, retention: 90, oversight: false }
    },
    individual: {
      key: 'individual', name: 'Independent Learner', icon: 'compass', color: '#14b8a6', org: 'Self-directed · Python & Data track',
      people: 'Learners', person: 'learner', unit: 'modules',
      concepts: ['pandas groupby', 'List comprehensions', 'SQL window functions', 'Regex', 'Git branching', 'Probability', 'REST APIs'],
      competencies: ['Concepts', 'Hands-on coding', 'Data wrangling', 'Debugging', 'Consistency'],
      roles: ['Career switcher', 'Hobbyist', 'Upskilling', 'Bootcamp alum', 'High-school'],
      kpi: { active: 3920, friction: 811, velocity: 15.2, completion: 74.9, ttc: 27, retention: 76 },
      defaults: { threshold: 60, mastery: 100, autonomy: 'auto', modalities: ['simplified', 'visual', 'micro', 'example', 'video'], weights: { fail: 22, repeat: 16, stall: 24, churn: 12, switch: 12, time: 14 }, retention: 30, oversight: false }
    },
    corporate: {
      key: 'corporate', name: 'Corporate', icon: 'briefcase', color: '#0ea5e9', org: 'Emirates Capital Bank · Learning & Development',
      people: 'Employees', person: 'employee', unit: 'tasks',
      concepts: ['KYC / EDD rules', 'AML alert triage', 'Core banking ledger', 'Credit risk scoring', 'Excel pivot tables', 'SAP journal entries', 'Power BI DAX'],
      competencies: ['Regulatory knowledge', 'System navigation', 'Data analysis', 'Risk judgement', 'Documentation'],
      roles: ['Compliance Analyst', 'Relationship Mgr', 'Ops Associate', 'Risk Analyst', 'Teller'],
      kpi: { active: 642, friction: 157, velocity: 21.3, completion: 91.2, ttc: 36, retention: 85 },
      defaults: { threshold: 70, mastery: 100, autonomy: 'review', modalities: ['simplified', 'visual', 'micro', 'example'], weights: { fail: 26, repeat: 20, stall: 16, churn: 12, switch: 12, time: 14 }, retention: 60, oversight: true }
    },
    government: {
      key: 'government', name: 'Government', icon: 'landmark', color: '#f59e0b', org: 'Federal Digital Services · Jahiz programme',
      people: 'Officers', person: 'officer', unit: 'cases',
      concepts: ['Licence workflows', 'Inter-agency approvals', 'Document mgmt system', 'Gen-AI drafting tools', 'Data protection law', 'e-Payments', 'Procurement portal'],
      competencies: ['Process knowledge', 'Digital tools', 'AI literacy', 'Policy compliance', 'Service quality'],
      roles: ['Licensing Officer', 'Customer Happiness', 'Policy Analyst', 'Admin Officer', 'Procurement'],
      kpi: { active: 2150, friction: 498, velocity: 16.9, completion: 88.1, ttc: 29, retention: 80 },
      defaults: { threshold: 65, mastery: 100, autonomy: 'review', modalities: ['simplified', 'visual', 'micro', 'example', 'video'], weights: { fail: 22, repeat: 20, stall: 18, churn: 12, switch: 12, time: 16 }, retention: 45, oversight: true }
    },
    healthcare: {
      key: 'healthcare', name: 'Healthcare', icon: 'heart', color: '#ec4899', org: 'Clinical Skills Academy · Simulation Centre',
      people: 'Clinicians', person: 'clinician', unit: 'scenarios',
      concepts: ['Weight-based dosing', 'EHR order entry', 'Sepsis bundle', 'ECG interpretation', 'Infusion pump setup', 'Discharge summaries', 'Lab result triage'],
      competencies: ['Clinical reasoning', 'Pharmacology', 'EHR proficiency', 'Protocol adherence', 'Communication'],
      roles: ['PGY-1', 'PGY-2', 'Nurse · ICU', 'Pharmacist', 'Nurse · Ward'],
      kpi: { active: 418, friction: 96, velocity: 19.8, completion: 93.5, ttc: 24, retention: 88 },
      defaults: { threshold: 60, mastery: 100, autonomy: 'suggest', modalities: ['simplified', 'visual', 'micro', 'example'], weights: { fail: 26, repeat: 22, stall: 14, churn: 14, switch: 10, time: 14 }, retention: 30, oversight: true }
    }
  };

  // Deep-copy defaults into editable config
  Object.keys(sectors).forEach((k) => { T.state.config[k] = JSON.parse(JSON.stringify(sectors[k].defaults)); T.state.config[k].pseudo = ['corporate', 'government', 'healthcare'].includes(k); });

  T.who = (l) => (T.cfg().pseudo ? T.sector().person[0].toUpperCase() + '-' + l.id.slice(1) : l.name);

  /* ---------- Learner generator ---------- */
  const NAMES = ['Aisha Rahman', 'Omar Siddiqui', 'Fatima Al Zaabi', 'Rohan Mehta', 'Layla Haddad', 'Daniel Okafor', 'Noura Al Suwaidi', 'Hassan Qureshi', 'Mariam Youssef', 'Arjun Pillai', 'Sofia Petrova', 'Khalid Al Nuaimi', 'Hiba Karim', 'Lucas Ferreira', 'Reem Al Falasi', 'Zain Malik', 'Elena Rossi', 'Saif Al Mazrouei', 'Ananya Iyer', 'Tariq Bashir'];
  const STATUS = [
    { k: 'friction', label: 'Friction', tone: 'bad' },
    { k: 'recovering', label: 'Recovering', tone: 'warn' },
    { k: 'ontrack', label: 'On track', tone: 'good' },
    { k: 'review', label: 'Needs review', tone: 'accent' }
  ];

  function learners(sectorKey) {
    const s = sectors[sectorKey], r = T.rng(sectorKey + 'learners'), th = T.state.config[sectorKey].threshold;
    const mods = Object.keys(modalities);
    return NAMES.slice(0, 16).map((n, i) => {
      const cd = Math.round(r() < 0.28 ? th + r() * (100 - th) : r() * th * 0.95);
      const status = cd >= th ? STATUS[0] : cd >= th * 0.7 ? (r() < 0.6 ? STATUS[1] : STATUS[3]) : STATUS[2];
      const hist = []; let v = cd * 0.6 + r() * 20;
      for (let j = 0; j < 20; j++) { v = T.clamp(v + (r() - 0.48) * 14, 2, 98); hist.push(v); }
      hist.push(cd);
      return {
        id: 'L' + (1040 + i * 7), name: n, role: s.roles[i % s.roles.length], cd, status,
        gap: s.concepts[Math.floor(r() * s.concepts.length)],
        gap2: s.concepts[Math.floor(r() * s.concepts.length)],
        last: Math.floor(r() * 180) + 1,
        completion: Math.round(55 + r() * 45),
        modality: mods[Math.floor(r() * mods.length)],
        interventions: Math.floor(r() * 14) + 1,
        recovery: Math.round(8 + r() * 26),
        comp: s.competencies.map(() => Math.round(35 + r() * 60)),
        hist
      };
    });
  }

  T.data = { signals, categories, modalities, scenarios, sectors, learners };
})();
