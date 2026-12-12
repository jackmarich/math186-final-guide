// app.js — router, sidebar, step pages, checks, progress.
(function () {
  const { UNITS, STEPS } = window.GUIDE;
  const REVIEW = 'https://jackmarich.github.io/math186-final-review/#/topic/';
  const KEY = 'm186g:';
  const store = {
    get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) {} },
  };
  const done = () => store.get('done', {});
  const markDone = (id, v = true) => { const d = done(); if (v) d[id] = 1; else delete d[id]; store.set('done', d); };

  const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (html) e.innerHTML = html; return e; };
  const math = (node) => { if (window.renderMathInElement) renderMathInElement(node, { delimiters: [{ left: '\\[', right: '\\]', display: true }, { left: '\\(', right: '\\)', display: false }], throwOnError: false }); };

  const app = document.getElementById('app');
  const side = document.getElementById('side');

  function renderSide(activeId) {
    const d = done();
    side.innerHTML = `<a class="side-home ${activeId ? '' : 'active'}" href="#/">Start here</a>` + UNITS.map((u, ui) => {
      const steps = STEPS.filter((s) => s.unit === u.id);
      const n = steps.filter((s) => d[s.id]).length;
      return `<div class="side-unit"><div class="side-unit-h"><span>${ui + 1}. ${u.name}</span><span class="side-count">${n}/${steps.length}</span></div>
      ${steps.map((s) => `<a href="#/s/${s.id}" class="${s.id === activeId ? 'active' : ''} ${d[s.id] ? 'done' : ''}"><span class="tick">${d[s.id] ? '✓' : ''}</span>${s.short}</a>`).join('')}</div>`;
    }).join('') + `<a class="side-home ${activeId === 'checklist' ? 'active' : ''}" href="#/checklist">Exam-day checklist</a>`;
    const total = STEPS.length, got = STEPS.filter((s) => d[s.id]).length;
    document.getElementById('prog').style.width = `${(100 * got) / total}%`;
    document.getElementById('progText').textContent = `${got} of ${total} steps done`;
  }

  function home() {
    const d = done();
    const next = STEPS.find((s) => !d[s.id]) || STEPS[0];
    const v = el('div', { class: 'page' });
    v.innerHTML = `
      <p class="eyebrow">MATH 186 · Final exam · Dec 12, 8:00 am · Pardee 28</p>
      <h1>The study guide, one step at a time</h1>
      <p class="lede">This walks through <b>only</b> what the final exam study guide lists: ${STEPS.length} bullet points across 4 topics, in order. Each step quotes the bullet, explains it in plain words, shows the matching homework or lab, and ends with a quick check.</p>
      <div class="box paper"><div class="box-h">✏️ Built for a paper exam</div>
      <p>No R and no calculator on the exam, so every check here works with pen and paper: multiple choice, short hand arithmetic, or reading printed R output. When a number needs R (<code>pnorm</code>, <code>qnorm</code>, <code>pt</code>, <code>qt</code>), it's given to you, the way the exam will show it.</p></div>
      <a class="btn primary big" href="#/s/${next.id}">${Object.keys(d).length ? 'Continue' : 'Start'}: ${next.short} →</a>
      <div class="unit-grid">${UNITS.map((u, i) => {
        const steps = STEPS.filter((s) => s.unit === u.id);
        return `<div class="unit-card"><div class="unit-num">${i + 1}</div><h3>${u.name}</h3><p class="muted">${u.src}</p>
        <ol>${steps.map((s) => `<li class="${d[s.id] ? 'done' : ''}"><a href="#/s/${s.id}">${s.short}</a></li>`).join('')}</ol></div>`;
      }).join('')}</div>
      <p class="muted small">Want more problems on a topic? Each step links to the matching section of the <a href="https://jackmarich.github.io/math186-final-review/">full review site</a>. Progress is saved in this browser only.</p>`;
    return v;
  }

  function checkNum(input, ans, tol) {
    const raw = input.trim();
    if (!raw) return { blank: true };
    let v;
    try { v = window.evalAnswer(raw); } catch (e) { return { error: e.message }; }
    if (!isFinite(v)) return { error: 'Could not read that number' };
    const t = tol != null ? tol : Math.max(1e-3, 0.005 * Math.abs(ans));
    return { ok: Math.abs(v - ans) <= t + 1e-12 };
  }

  function checkCard(c, i, onSolved) {
    const card = el('div', { class: 'check' });
    let tries = 0, solved = false;
    card.innerHTML = `<div class="check-q"><span class="qn">${i + 1}</span><div>${c.q}</div></div>`;
    const body = el('div', { class: 'check-body' });
    const fb = el('div', { class: 'fb' });
    const why = el('div', { class: 'why', hidden: '' }, `<b>Why:</b> ${c.why}`);
    let getVal;
    if (c.type === 'mc') {
      const name = 'q' + Math.random().toString(36).slice(2);
      body.innerHTML = c.choices.map((ch, j) => `<label class="choice"><input type="radio" name="${name}" value="${j}"><span>${ch}</span></label>`).join('');
      getVal = () => { const r = body.querySelector('input:checked'); return r ? +r.value : null; };
    } else {
      body.innerHTML = `<input class="ans" type="text" inputmode="decimal" autocomplete="off" placeholder="number or fraction, e.g. 0.8 or 26/7">`;
      getVal = () => body.querySelector('input').value;
      body.querySelector('input').addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
    }
    const row = el('div', { class: 'check-row' });
    const btn = el('button', { class: 'btn' }, 'Check');
    const reveal = el('button', { class: 'btn ghost', hidden: '' }, 'Show answer');
    row.append(btn, reveal, fb);
    card.append(body, row, why);

    function finish(ok) {
      solved = true;
      card.classList.add(ok ? 'right' : 'shown');
      why.hidden = false; reveal.hidden = true;
      if (c.type === 'mc') body.querySelectorAll('label').forEach((l, j) => { if (j === c.answer) l.classList.add('correct'); });
      else if (!ok) fb.innerHTML += ` Answer: <b>${c.answer}</b>`;
      math(card);
      onSolved();
    }
    function go() {
      if (solved) return;
      const v = getVal();
      let ok;
      if (c.type === 'mc') {
        if (v == null) { fb.className = 'fb warn'; fb.textContent = 'Pick an answer first.'; return; }
        ok = v === c.answer;
      } else {
        const r = checkNum(v, c.answer, c.tol);
        if (r.blank) { fb.className = 'fb warn'; fb.textContent = 'Enter an answer first.'; return; }
        if (r.error) { fb.className = 'fb warn'; fb.textContent = r.error; return; }
        ok = r.ok;
      }
      tries++;
      if (ok) { fb.className = 'fb good'; fb.textContent = '✓ Correct'; finish(true); return; }
      fb.className = 'fb bad'; fb.textContent = tries === 1 ? 'Not quite. Try again.' : 'Not quite.';
      if (tries >= 2) reveal.hidden = false;
    }
    btn.addEventListener('click', go);
    reveal.addEventListener('click', () => { fb.className = 'fb'; fb.textContent = ''; finish(false); });
    return card;
  }

  function step(id) {
    const i = STEPS.findIndex((s) => s.id === id);
    if (i < 0) return home();
    const s = STEPS[i], u = UNITS.find((x) => x.id === s.unit);
    const inUnit = STEPS.filter((x) => x.unit === s.unit);
    const k = inUnit.indexOf(s) + 1;
    const prev = STEPS[i - 1], next = STEPS[i + 1];
    const v = el('div', { class: 'page' });
    v.innerHTML = `
      <p class="eyebrow">${UNITS.indexOf(u) + 1}. ${u.name} · step ${k} of ${inUnit.length} · ${u.src}</p>
      <h1>${s.short}</h1>
      <blockquote class="guide"><span>Study guide says</span>${s.guide}</blockquote>
      <div class="content">${s.body}</div>
      <h2 class="checks-h">Quick check <span class="muted small">(pen-and-paper friendly)</span></h2>`;
    const list = el('div', { class: 'checks' });
    let solved = 0;
    const status = el('div', { class: 'step-status' });
    const update = () => {
      if (done()[s.id]) status.innerHTML = '<span class="pill good">✓ Step done</span>';
      else status.innerHTML = `<span class="muted">${solved} of ${s.checks.length} answered</span> <button class="btn ghost small" id="markBtn">Mark step done</button>`;
      const mb = status.querySelector('#markBtn');
      if (mb) mb.onclick = () => { markDone(s.id); renderSide(s.id); update(); };
    };
    s.checks.forEach((c, j) => list.append(checkCard(c, j, () => { solved++; if (solved === s.checks.length) { markDone(s.id); renderSide(s.id); } update(); })));
    v.append(list, status);
    update();
    const nav = el('div', { class: 'stepnav' });
    nav.innerHTML = `${prev ? `<a class="btn ghost" href="#/s/${prev.id}">← ${prev.short}</a>` : '<a class="btn ghost" href="#/">← Start</a>'}
      <a class="more" href="${REVIEW}${s.practice}" target="_blank" rel="noopener">More practice on this →</a>
      ${next ? `<a class="btn primary" href="#/s/${next.id}">${next.short} →</a>` : '<a class="btn primary" href="#/checklist">Exam-day checklist →</a>'}`;
    v.append(nav);
    return v;
  }

  function checklist() {
    const v = el('div', { class: 'page' });
    v.innerHTML = `
      <p class="eyebrow">Last look before the exam</p>
      <h1>Exam-day checklist</h1>
      <div class="box key"><div class="box-h">Hypothesis tests: write all five steps</div>
      <ol class="steps5"><li>H₀ (with =) and Hₐ (≠, &lt;, &gt;), parameter defined</li><li>Assumptions listed</li><li>Test statistic: formula, numbers, value</li><li>p-value: tail from Hₐ, plus the R code</li><li>"Since α [&gt;/&lt;] p-value, [reject / do not reject] H₀. At the α% level of significance, there [is / is not] sufficient evidence to conclude that [Hₐ in context]."</li></ol></div>
      <div class="grid2">
        <div class="box"><div class="box-h">Pick the procedure</div><ul>
          <li>Mean, σ known → z</li><li>Mean, only s or data → t, df = n − 1</li><li>Proportion → z (check counts ≥ 10)</li>
          <li>Two independent groups, means → Welch t</li><li>Same subjects twice → paired t on the differences</li><li>Two groups, proportions → two-proportion z with pooled p_c</li>
          <li>Slope or correlation → t, df = n − 2</li></ul></div>
        <div class="box"><div class="box-h">p-values</div><ul>
          <li>Hₐ &gt; → <code>1 - pnorm(z)</code> / <code>1 - pt(t, df)</code></li>
          <li>Hₐ &lt; → <code>pnorm(z)</code> / <code>pt(t, df)</code></li>
          <li>Hₐ ≠ → <code>2 * (1 - pnorm(abs(z)))</code></li>
          <li>p &lt; α → reject. Never "accept H₀".</li></ul></div>
        <div class="box"><div class="box-h">Confidence intervals</div><ul>
          <li>estimate ± critical value × SE</li><li>critical value: <code>qnorm(p = 1 - alpha/2)</code> or <code>qt(p = 1 - alpha/2, df = n - 1)</code></li>
          <li>"We are __% confident that the true [parameter in context] lies between L and U."</li>
          <li>Wider with: more confidence, bigger σ, smaller n. Sample size: round <b>up</b>.</li></ul></div>
        <div class="box"><div class="box-h">CLT</div><ul>
          <li>X̄ ~ N(μ, σ/√n); p̂ ~ N(p, √(p(1−p)/n))</li><li>The reference sheet writes σ²/n (variance): take the square root for R's sd</li>
          <li>z = (x̄ − μ)/(σ/√n) = how many standard errors</li><li>Skewed population → needs bigger n</li></ul></div>
        <div class="box"><div class="box-h">Regression</div><ul>
          <li><code>lm(y ~ x)</code>: response first</li><li>β̂₁ = Sxy/Sxx, β̂₀ = ȳ − β̂₁x̄</li>
          <li>Slope: change in expected y per 1-unit increase in x</li><li>R² = r²; r has the slope's sign</li>
          <li>Outlier: |residual| &gt; 2s. Don't extrapolate.</li></ul></div>
        <div class="box"><div class="box-h">Critical values worth knowing</div><ul>
          <li>90% → z = 1.645</li><li>95% → z = 1.960</li><li>98% → z = 2.326</li><li>99% → z = 2.576</li><li>t values depend on df, so expect them to be given</li></ul></div>
      </div>
      <p class="lede">Get some sleep if you can, eat something, and bring a pencil. You've got this.</p>`;
    return v;
  }

  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/');
    let view, active = '';
    if (parts[0] === 's') { view = step(parts[1]); active = parts[1]; }
    else if (parts[0] === 'checklist') { view = checklist(); active = 'checklist'; }
    else view = home();
    app.innerHTML = '';
    app.append(view);
    math(app);
    renderSide(active);
    document.body.classList.remove('side-open');
    window.scrollTo(0, 0);
  }

  document.getElementById('menuBtn').addEventListener('click', () => document.body.classList.toggle('side-open'));
  const tt = document.getElementById('themeToggle');
  const saved = store.get('theme', null);
  if (saved) document.documentElement.dataset.theme = saved;
  tt.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    store.set('theme', document.documentElement.dataset.theme);
  });
  window.addEventListener('hashchange', route);
  route();
})();
