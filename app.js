/* ============================================================
   OPEN OUTCRY — Trading Academy · application logic
   ============================================================ */
(function () {
  "use strict";

  const COURSE = window.COURSE;
  const STORE_KEY = "oo_progress_v1";
  const PASS = 0.6; // 60% to clear a level

  /* ---------- state ---------- */
  const defaultState = () => ({
    v: 1, completed: {}, best: {}, analyses: 0,
    streak: { count: 0, last: null }, perfect: false
  });

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      return Object.assign(defaultState(), s);
    } catch { return defaultState(); }
  }
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }
  let state = load();

  /* ---------- streak ---------- */
  function todayStr() { return new Date().toISOString().slice(0, 10); }
  function yesterdayStr() { const d = new Date(); d.setDate(d.getDate() - 1); return d.toISOString().slice(0, 10); }
  function touchStreak() {
    const t = todayStr();
    if (state.streak.last === t) return;
    if (state.streak.last === yesterdayStr()) state.streak.count += 1;
    else state.streak.count = 1;
    state.streak.last = t;
    save();
  }

  /* ---------- achievements ---------- */
  const BADGES = [
    { id: "opening_bell", ico: "🔔", name: "Opening Bell", desc: "Clear your first level", has: s => Object.keys(s.completed).length >= 1 },
    { id: "chartist",     ico: "📈", name: "Chartist",     desc: "Clear Reading Charts",   has: s => !!s.completed.l2 },
    { id: "quant",        ico: "🧮", name: "Quant",        desc: "Clear Technical Analysis", has: s => !!s.completed.l3 },
    { id: "analyst",      ico: "🔎", name: "Analyst",      desc: "Run a stock analysis",   has: s => s.analyses >= 1 },
    { id: "fundamentals", ico: "📊", name: "By the Books",  desc: "Clear Fundamental Analysis", has: s => !!s.completed.l4 },
    { id: "psych",        ico: "🧠", name: "Read the Room", desc: "Clear Market Psychology", has: s => !!s.completed.l5 },
    { id: "perfect",      ico: "🎯", name: "Perfect Print", desc: "Ace any quiz 100%",      has: s => s.perfect },
    { id: "streak3",      ico: "🔥", name: "On a Streak",   desc: "3-day study streak",     has: s => s.streak.count >= 3 },
    { id: "graduate",     ico: "🎓", name: "Risk Manager",  desc: "Clear Advanced Trading", has: s => !!s.completed.l6 },
    { id: "full",         ico: "🏛️", name: "Full Outcry",   desc: "Clear all six levels",   has: s => COURSE.every(l => s.completed[l.id]) }
  ];
  const badgeEarned = b => b.has(state);
  const earnedCount = () => BADGES.filter(badgeEarned).length;

  /* ---------- helpers ---------- */
  const $ = sel => document.querySelector(sel);
  const completedCount = () => COURSE.filter(l => state.completed[l.id]).length;
  function isUnlocked(idx) { return idx === 0 || !!state.completed[COURSE[idx - 1].id]; }
  function currentLevelIdx() {
    for (let i = 0; i < COURSE.length; i++) if (!state.completed[COURSE[i].id] && isUnlocked(i)) return i;
    return Math.min(completedCount(), COURSE.length - 1);
  }
  function esc(str) { return String(str).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  const TIERS = [{ name: "Beginner", levels: [1, 2] }, { name: "Intermediate", levels: [3, 4] }, { name: "Advanced", levels: [5, 6] }];

  /* ---------- routing ---------- */
  const views = { dashboard: $("#view-dashboard"), curriculum: $("#view-curriculum"), lesson: $("#view-lesson"), analyze: $("#view-analyze") };
  function show(view) {
    Object.entries(views).forEach(([k, el]) => { el.hidden = k !== view; });
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.view === view || (view === "lesson" && b.dataset.view === "curriculum")));
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  }
  document.querySelectorAll(".nav-btn").forEach(b => b.addEventListener("click", () => {
    const v = b.dataset.view;
    if (v === "dashboard") renderDashboard();
    if (v === "curriculum") renderCurriculum();
    if (v === "analyze") renderAnalyze();
    show(v);
  }));

  /* ---------- ticker tape (academy stats) ---------- */
  function renderTape() {
    const done = completedCount();
    const cur = COURSE[currentLevelIdx()];
    const items = [
      { sym: "PROGRESS", val: done + "/6", cls: done > 0 ? "up" : "" },
      { sym: "STREAK", val: state.streak.count + "D", cls: state.streak.count > 1 ? "up" : "flat" },
      { sym: "BADGES", val: earnedCount() + "/" + BADGES.length, cls: "" },
      { sym: "ANALYSES", val: String(state.analyses), cls: state.analyses > 0 ? "up" : "" },
      { sym: "NOW STUDYING", val: "L" + cur.level + " " + cur.title.toUpperCase(), cls: "flat" },
      { sym: "QUIZZES PASSED", val: String(done), cls: done > 0 ? "up" : "" }
    ];
    const one = items.map(i => `<span class="tape-item"><span class="sym">${esc(i.sym)}</span><span class="val ${i.cls}">${esc(i.val)}${i.cls === "up" ? " ▲" : ""}</span></span>`).join("");
    $("#tapeTrack").innerHTML = one + one; // duplicate for seamless scroll
  }

  /* ---------- DASHBOARD ---------- */
  function renderDashboard() {
    renderTape();
    const done = completedCount();
    const curIdx = currentLevelIdx();
    const cur = COURSE[curIdx];
    const pct = Math.round((done / COURSE.length) * 100);

    // equity candles: completed = green rising; current = amber; locked = dashed
    const heights = [40, 58, 72, 86, 100, 116]; // visual rise
    const candles = COURSE.map((l, i) => {
      let cls = "locked", h = 28;
      if (state.completed[l.id]) { cls = "done"; h = heights[i]; }
      else if (i === curIdx && isUnlocked(i)) { cls = "current"; h = Math.max(34, heights[i] - 24); }
      return `<div class="candle-col"><div class="candle-wrap"><div class="candle ${cls}" style="height:${h}px"></div></div><div class="candle-label">L${l.level}</div></div>`;
    }).join("");

    const badges = BADGES.map(b => `
      <div class="badge ${badgeEarned(b) ? "earned" : ""}">
        <span class="badge-ico">${b.ico}</span>
        <div class="badge-name">${esc(b.name)}</div>
        <div class="badge-desc">${esc(b.desc)}</div>
      </div>`).join("");

    views.dashboard.innerHTML = `
      <p class="eyebrow">Your trading desk</p>
      <h1 class="h1">Welcome to the floor.</h1>
      <p class="lede">A structured path from market fundamentals to professional-grade risk management. You learn by analyzing real companies, not memorizing definitions. Your progress below reads like an equity curve — clear a level, print a green candle.</p>

      <div class="dash-top">
        <div class="panel">
          <div class="panel-label"><span>Progress · equity curve</span><span class="mono">${pct}% complete</span></div>
          <div class="equity">${candles}</div>
        </div>
        <div class="panel">
          <div class="panel-label"><span>Account summary</span></div>
          <div class="stat-grid">
            <div class="stat"><div class="stat-num accent">${done}<span class="unit">/6</span></div><div class="stat-cap">Levels cleared</div></div>
            <div class="stat"><div class="stat-num gain">${state.streak.count}<span class="unit">d</span></div><div class="stat-cap">Study streak</div></div>
            <div class="stat"><div class="stat-num">${earnedCount()}<span class="unit">/${BADGES.length}</span></div><div class="stat-cap">Achievements</div></div>
            <div class="stat"><div class="stat-num">${state.analyses}</div><div class="stat-cap">Stocks analyzed</div></div>
          </div>
        </div>
      </div>

      <div class="panel" style="margin-bottom:24px">
        <div class="continue-row">
          <div>
            <div class="panel-label" style="margin-bottom:6px">${done === COURSE.length ? "Course complete" : "Continue where you left off"}</div>
            <div style="font-size:19px;font-weight:600">L${cur.level} — ${esc(cur.title)}</div>
            <div class="muted" style="font-size:13px;margin-top:2px;font-family:var(--font-read)">${esc(cur.subtitle)}</div>
          </div>
          <div class="row-gap">
            <button class="btn" id="btnContinue">${state.completed[cur.id] ? "Review level" : "Start lesson"} →</button>
            <button class="btn btn-ghost" id="btnAnalyzeJump">Analyze a stock</button>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-label"><span>Achievements</span><span class="mono">${earnedCount()} earned</span></div>
        <div class="badge-grid">${badges}</div>
      </div>
    `;
    $("#btnContinue").addEventListener("click", () => openLesson(cur.id));
    $("#btnAnalyzeJump").addEventListener("click", () => { renderAnalyze(); show("analyze"); });
  }

  /* ---------- CURRICULUM ---------- */
  function renderCurriculum() {
    renderTape();
    let html = `<p class="eyebrow">The pathway</p><div class="section-head"><h1 class="h1">Curriculum</h1><span class="muted mono">${completedCount()}/6 cleared · levels unlock in order</span></div>`;
    TIERS.forEach(tier => {
      html += `<div class="tier-label">${tier.name}</div><div class="levels">`;
      tier.levels.forEach(lv => {
        const i = lv - 1, l = COURSE[i];
        const unlocked = isUnlocked(i);
        const done = !!state.completed[l.id];
        const isCur = !done && i === currentLevelIdx();
        const best = state.best[l.id];
        const tag = done ? `<span class="level-tag done">Cleared${best ? " · " + best.score + "/" + best.total : ""}</span>`
          : !unlocked ? `<span class="level-tag">🔒 Locked</span>`
          : isCur ? `<span class="level-tag current">In progress</span>` : `<span class="level-tag">Open</span>`;
        html += `
          <button class="level-card ${done ? "done" : ""} ${isCur ? "current" : ""} ${!unlocked ? "locked" : ""}" data-level="${l.id}" ${!unlocked ? "disabled" : ""}>
            <div class="level-idx">${done ? "✓" : l.level}</div>
            <div><div class="level-title">${esc(l.title)}</div><div class="level-sub">${esc(l.subtitle)}</div></div>
            <div class="level-meta">${tag}</div>
          </button>`;
      });
      html += `</div>`;
    });
    views.curriculum.innerHTML = html;
    views.curriculum.querySelectorAll(".level-card:not(.locked)").forEach(c =>
      c.addEventListener("click", () => openLesson(c.dataset.level)));
  }

  /* ---------- INTERACTIVE LABS ---------- */
  function labFor(levelId) {
    if (levelId === "l1") return `
      <div class="lab" id="lab"><div class="lab-label">Interactive · Market-cap calculator</div>
        <div class="lab-row">
          <div class="lab-field"><label>Share price ($)</label><input class="lab-input" id="lp" type="number" value="50" min="0" step="0.5"></div>
          <div class="lab-field"><label>Shares outstanding</label><input class="lab-input" id="ls" type="number" value="2000000000" min="0" step="1000000"></div>
        </div>
        <div class="lab-out"><span class="big" id="lcap">—</span></div>
        <div class="lab-note">Market cap is price × shares — try a $5 stock with 10B shares vs. a $500 stock with 10M shares.</div>
      </div>`;
    if (levelId === "l3") return `
      <div class="lab" id="lab"><div class="lab-label">Interactive · RSI momentum gauge</div>
        <div class="lab-field" style="max-width:340px"><label>Drag to set RSI (0–100)</label>
          <input type="range" id="rsi" min="0" max="100" value="55" style="width:100%"></div>
        <div class="gauge-track"><div class="gauge-pin" id="pin" style="left:55%"></div></div>
        <div class="lab-out"><span class="big" id="rsiVal">55</span> <span id="rsiState" class="lab-note" style="display:inline"></span></div>
        <div class="lab-note">Convention: above 70 is overbought, below 30 oversold — but strong trends can stay overbought for weeks.</div>
      </div>`;
    if (levelId === "l6") return `
      <div class="lab" id="lab"><div class="lab-label">Interactive · Position-size &amp; risk/reward lab</div>
        <div class="lab-row">
          <div class="lab-field"><label>Account ($)</label><input class="lab-input" id="acc" type="number" value="50000"></div>
          <div class="lab-field"><label>Risk per trade (%)</label><input class="lab-input" id="rsk" type="number" value="1" step="0.25"></div>
          <div class="lab-field"><label>Entry ($)</label><input class="lab-input" id="ent" type="number" value="100" step="0.5"></div>
          <div class="lab-field"><label>Stop ($)</label><input class="lab-input" id="stp" type="number" value="95" step="0.5"></div>
          <div class="lab-field"><label>Target ($)</label><input class="lab-input" id="tgt" type="number" value="115" step="0.5"></div>
        </div>
        <div class="lab-out" id="riskOut"></div>
        <div class="lab-note">Sizing by a fixed % of risk is what keeps one bad trade from sinking the account.</div>
      </div>`;
    return "";
  }
  function wireLab(levelId) {
    if (levelId === "l1") {
      const calc = () => {
        const p = parseFloat($("#lp").value) || 0, s = parseFloat($("#ls").value) || 0;
        const cap = p * s;
        $("#lcap").textContent = cap >= 1e12 ? "$" + (cap / 1e12).toFixed(2) + "T"
          : cap >= 1e9 ? "$" + (cap / 1e9).toFixed(2) + "B"
          : cap >= 1e6 ? "$" + (cap / 1e6).toFixed(2) + "M" : "$" + cap.toLocaleString();
      };
      ["#lp", "#ls"].forEach(id => $(id).addEventListener("input", calc)); calc();
    }
    if (levelId === "l3") {
      const upd = () => {
        const v = +$("#rsi").value;
        $("#rsiVal").textContent = v;
        $("#pin").style.left = v + "%";
        const st = v >= 70 ? "Overbought — extended, watch for exhaustion" : v <= 30 ? "Oversold — stretched, watch for a bounce" : "Neutral momentum";
        $("#rsiState").textContent = st;
        $("#rsiVal").style.color = v >= 70 ? "var(--red)" : v <= 30 ? "var(--green)" : "var(--amber)";
      };
      $("#rsi").addEventListener("input", upd); upd();
    }
    if (levelId === "l6") {
      const calc = () => {
        const acc = parseFloat($("#acc").value) || 0, rk = parseFloat($("#rsk").value) || 0;
        const ent = parseFloat($("#ent").value) || 0, stp = parseFloat($("#stp").value) || 0, tgt = parseFloat($("#tgt").value) || 0;
        const riskDollars = acc * (rk / 100);
        const perShare = Math.abs(ent - stp);
        const shares = perShare > 0 ? Math.floor(riskDollars / perShare) : 0;
        const reward = Math.abs(tgt - ent);
        const rr = perShare > 0 ? (reward / perShare) : 0;
        $("#riskOut").innerHTML = `
          <div style="display:flex;gap:28px;flex-wrap:wrap">
            <div><div class="big">${shares.toLocaleString()}</div><div class="lab-note">shares to buy</div></div>
            <div><div class="big">$${riskDollars.toLocaleString(undefined,{maximumFractionDigits:0})}</div><div class="lab-note">at risk (${rk}%)</div></div>
            <div><div class="big" style="color:${rr>=2?'var(--green)':rr>=1?'var(--amber)':'var(--red)'}">1 : ${rr.toFixed(2)}</div><div class="lab-note">risk : reward</div></div>
          </div>`;
      };
      ["#acc", "#rsk", "#ent", "#stp", "#tgt"].forEach(id => $(id).addEventListener("input", calc)); calc();
    }
  }

  /* ---------- LESSON READER ---------- */
  let activeLevel = null;
  function openLesson(levelId) {
    const l = COURSE.find(x => x.id === levelId);
    if (!l) return;
    activeLevel = l;
    const concepts = l.concepts.map(c => `
      <div class="concept">
        <div class="concept-term">${esc(c.term)}</div>
        <div class="concept-def">${esc(c.def)}</div>
        <div class="concept-row"><span class="concept-tag tag-why">Why it matters</span><span class="concept-text">${esc(c.why)}</span></div>
        <div class="concept-row"><span class="concept-tag tag-ex">Example</span><span class="concept-text">${esc(c.ex)}</span></div>
      </div>`).join("");
    const gloss = l.vocab.map(v => `<div class="gloss-item"><div class="gloss-term">${esc(v.term)}</div><div class="gloss-def">${esc(v.def)}</div></div>`).join("");

    views.lesson.innerHTML = `
      <button class="back-link" id="backCur">← Back to curriculum</button>
      <div class="reader-wrap">
        <div class="reader-head">
          <div class="reader-kicker">Level ${l.level} · ${TIERS.find(t=>t.levels.includes(l.level)).name}</div>
          <div class="reader-title">${esc(l.title)}</div>
          <div class="reader-intro">${esc(l.intro)}</div>
        </div>
        <div class="reader-body">
          ${concepts}
          ${labFor(l.id)}
          <div class="glossary-h">Vocabulary</div>
          <div class="glossary">${gloss}</div>
        </div>
      </div>
      <div id="quizMount"></div>
    `;
    $("#backCur").addEventListener("click", () => { renderCurriculum(); show("curriculum"); });
    wireLab(l.id);
    mountQuizIntro(l);
    show("lesson");
    renderTape();
  }

  /* ---------- QUIZ ENGINE ---------- */
  function mountQuizIntro(l) {
    $("#quizMount").innerHTML = `
      <div class="quiz-card">
        <div class="panel-label"><span>Checkpoint quiz · ${l.quiz.length} questions</span><span class="mono">Pass: ${Math.ceil(l.quiz.length*PASS)}/${l.quiz.length}</span></div>
        <p class="lede" style="margin-top:0">Answer to clear Level ${l.level} and unlock the next. You'll get an explanation after every question.</p>
        <button class="btn" id="startQuiz" style="margin-top:14px">Take the quiz →</button>
      </div>`;
    $("#startQuiz").addEventListener("click", () => runQuiz(l));
  }

  function runQuiz(l) {
    let qi = 0, score = 0, answered = false;
    const mount = $("#quizMount");
    function renderQ() {
      answered = false;
      const q = l.quiz[qi];
      const keys = ["A", "B", "C", "D"];
      mount.innerHTML = `
        <div class="quiz-card">
          <div class="quiz-progress"><span>QUESTION ${qi + 1} / ${l.quiz.length}</span><span>SCORE ${score}</span></div>
          <div class="quiz-q">${esc(q.q)}</div>
          <div class="quiz-opts" id="opts">
            ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}"><span class="key">${keys[i]}</span><span>${esc(o)}</span></button>`).join("")}
          </div>
          <div class="quiz-exp" id="exp" style="display:none"></div>
          <div class="quiz-foot"><span class="muted mono" style="font-size:11px">SELECT AN ANSWER</span><button class="btn" id="nextQ" style="display:none">${qi + 1 < l.quiz.length ? "Next question →" : "See results →"}</button></div>
        </div>`;
      const opts = mount.querySelectorAll(".quiz-opt");
      opts.forEach(btn => btn.addEventListener("click", () => {
        if (answered) return; answered = true;
        const chosen = +btn.dataset.i;
        const correct = q.answer;
        opts.forEach(b => { b.disabled = true; const bi = +b.dataset.i; if (bi === correct) b.classList.add("correct"); else if (bi === chosen) b.classList.add("wrong"); });
        if (chosen === correct) score++;
        const exp = $("#exp"); exp.style.display = "block";
        exp.innerHTML = `<strong style="color:${chosen===correct?'var(--green)':'var(--red)'}">${chosen===correct?'Correct.':'Not quite.'}</strong> ${esc(q.exp)}`;
        $("#nextQ").style.display = "inline-flex";
        mount.querySelector(".quiz-foot .muted").textContent = chosen === correct ? "CORRECT" : "INCORRECT";
      }));
      $("#nextQ").addEventListener("click", () => { qi++; if (qi < l.quiz.length) renderQ(); else finish(); });
    }
    function finish() {
      const total = l.quiz.length;
      const passed = score / total >= PASS;
      const prevBest = state.best[l.id];
      if (!prevBest || score > prevBest.score) state.best[l.id] = { score, total };
      if (score === total) state.perfect = true;
      if (passed) state.completed[l.id] = true;
      save(); renderTape();
      const newlyEarned = BADGES.filter(b => badgeEarned(b));
      mount.innerHTML = `
        <div class="quiz-card result">
          <div class="result-score ${passed ? "pass" : "fail"}">${score}/${total}</div>
          <div class="result-msg">${passed ? (score===total ? "Flawless. You've mastered this level." : "Level cleared — the next one is unlocked.") : "Not passed yet — review the lesson and run it back."}</div>
          <div class="row-gap" style="justify-content:center">
            ${passed && COURSE[l.level] ? `<button class="btn" id="nextLevel">Next: ${esc(COURSE[l.level].title)} →</button>` : ""}
            <button class="btn ${passed?'btn-ghost':''}" id="retry">${passed ? "Retake quiz" : "Try again"}</button>
            <button class="btn btn-ghost" id="toDash">Dashboard</button>
          </div>
        </div>`;
      if (passed && COURSE[l.level]) $("#nextLevel").addEventListener("click", () => openLesson(COURSE[l.level].id));
      $("#retry").addEventListener("click", () => runQuiz(l));
      $("#toDash").addEventListener("click", () => { renderDashboard(); show("dashboard"); });
    }
    renderQ();
  }

  /* ---------- ANALYZER ---------- */
  function renderAnalyze() {
    renderTape();
    views.analyze.innerHTML = `
      <p class="eyebrow">Live practice</p>
      <h1 class="h1">Analyze a real stock.</h1>
      <p class="lede">Enter any ticker. Instead of a summary, you'll get a teaching breakdown — why a stock like this moves, the bull and bear cases, what to check on the chart and in the financials, and the terms defined as they come up.</p>

      <div class="disclaimer"><strong>Educational only.</strong> This is not investment advice and has no live market data — it teaches a framework for thinking. AI output can be wrong or dated; verify every figure, headline, and price with a real source before acting on anything.</div>

      <div class="chips" id="chips">
        ${["AAPL","NVDA","MSFT","AMZN","GOOGL","TSLA"].map(t => `<button class="chip" data-t="${t}">${t}</button>`).join("")}
      </div>
      <div class="analyzer-search">
        <input class="ticker-input" id="tk" placeholder="Enter ticker — e.g. AAPL" maxlength="8" autocomplete="off" spellcheck="false">
        <button class="btn" id="run">Analyze →</button>
      </div>

      <div id="anResult"></div>
    `;
    const input = $("#tk");
    const go = () => doAnalyze(input.value);
    $("#run").addEventListener("click", go);
    input.addEventListener("keydown", e => { if (e.key === "Enter") go(); });
    document.querySelectorAll("#chips .chip").forEach(c => c.addEventListener("click", () => { input.value = c.dataset.t; go(); }));
  }

  async function doAnalyze(raw) {
    const ticker = String(raw || "").trim().toUpperCase();
    const out = $("#anResult");
    if (!/^[A-Z0-9.\-]{1,8}$/.test(ticker)) {
      out.innerHTML = `<div class="an-error">Enter a valid ticker symbol — letters and numbers only, like <code>AAPL</code> or <code>MSFT</code>.</div>`;
      return;
    }
    out.innerHTML = `<div class="an-loading"><span class="spinner"></span> &nbsp;ANALYZING ${esc(ticker)} — BUILDING TEACHING BREAKDOWN…</div>`;
    try {
      const res = await fetch("/api/analyze", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticker })
      });
      const data = await res.json();
      if (!res.ok) {
        out.innerHTML = `<div class="an-error">${esc(data.error || "The analysis service had a problem.")}${data.detail ? `<br><span class="muted mono" style="font-size:11px">${esc(data.detail)}</span>` : ""}</div>`;
        return;
      }
      state.analyses += 1; save(); renderTape();
      renderAnalysis(out, data);
    } catch (err) {
      out.innerHTML = `<div class="an-error">Couldn't reach the analysis service. If you're running this locally, the <code>/api/analyze</code> function only runs on the deployed site (or via <code>vercel dev</code>).</div>`;
    }
  }

  function renderAnalysis(out, d) {
    const list = (arr, cls) => `<ul class="an-list ${cls}">${(arr || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const terms = (d.terms || []).map(t => `<div><span class="t-term">${esc(t.term)}</span> — <span class="t-def">${esc(t.definition)}</span></div>`).join("");
    out.innerHTML = `
      <div class="analysis show">
        <div class="an-head">
          <span class="an-ticker">${esc(d.ticker || "")}</span>
          <span class="an-company">${esc(d.company || "")}</span>
          ${d.sector ? `<span class="an-sector">${esc(d.sector)}</span>` : ""}
        </div>
        <div class="an-grid">
          <div class="an-block full"><h3>Overview</h3><p>${esc(d.overview || "")}</p></div>
          <div class="an-block full"><h3>Why a stock like this moves</h3><p>${esc(d.whyMoving || "")}</p></div>
          <div class="an-block"><h3>Bullish catalysts</h3>${list(d.bullCatalysts, "bull")}</div>
          <div class="an-block"><h3>Bearish catalysts</h3>${list(d.bearCatalysts, "bear")}</div>
          <div class="an-block"><h3>Technical lens</h3><p>${esc(d.technical || "")}</p></div>
          <div class="an-block"><h3>Fundamental lens</h3><p>${esc(d.fundamental || "")}</p></div>
          <div class="an-block"><h3>Competitors</h3><p>${esc(d.competitors || "")}</p></div>
          <div class="an-block"><h3>Macro backdrop</h3><p>${esc(d.macro || "")}</p></div>
          <div class="an-block full"><h3>Key risks</h3>${list(d.risks, "risk")}</div>
          <div class="an-block full">
            <h3>Bull case vs. bear case</h3>
            <div class="case-grid">
              <div class="case bull"><h4>▲ Bull case</h4><p>${esc(d.bullCase || "")}</p></div>
              <div class="case bear"><h4>▼ Bear case</h4><p>${esc(d.bearCase || "")}</p></div>
            </div>
          </div>
          <div class="an-block full"><h3>How to think about it</h3><p>${esc(d.conclusion || "")}</p></div>
          ${terms ? `<div class="an-block full"><h3>Terms defined</h3><div class="terms-list">${terms}</div></div>` : ""}
        </div>
        <div class="disclaimer" style="margin-top:20px"><strong>Reminder:</strong> a teaching framework, not advice. Verify all current data independently before making any decision.</div>
      </div>`;
  }

  /* ---------- init ---------- */
  touchStreak();
  renderDashboard();
  show("dashboard");
})();
