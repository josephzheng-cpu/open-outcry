/* ============================================================
   OPEN OUTCRY — Interactive learning layer
   Turns any financial term in analysis/lesson text into a clickable
   chip that opens a side panel: definition · why it matters ·
   example on the current stock · highlight on chart · lesson link.
   Also tracks the user's personal vocabulary ("new" until lesson done).
   Depends on: window.DICTIONARY / DICT_BY_KEY / DICT_MATCH_KEYS
   ============================================================ */
(function () {
  "use strict";

  const byKey = window.DICT_BY_KEY || {};
  const matchKeys = window.DICT_MATCH_KEYS || [];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function escAttr(s) { return esc(s).replace(/'/g, "&#39;"); }

  // Build one regex of all terms+aliases, longest first, word-bounded.
  let RE = null;
  function buildRegex() {
    if (RE || !matchKeys.length) return;
    const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const alt = matchKeys.map(esc).join("|");
    RE = new RegExp("\\b(" + alt + ")\\b", "gi");
  }

  // Wrap dictionary terms in a string of PLAIN text (already escaped) with chips.
  // Skips re-wrapping inside an existing chip by operating on text nodes only.
  function linkText(root, opts) {
    buildRegex();
    if (!RE) return;
    const ticker = (opts && opts.ticker) || "";
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        if (p.closest(".term-chip, h1, h2, h3, h4, .tf, .ind, button, a, code, .chart-legend, .lg-pair, .concept-term, .gloss-term, .reader-title, .reader-kicker, .an-ticker, .an-company, .tp-term, .dict-term")) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const targets = [];
    let n; while ((n = walker.nextNode())) targets.push(n);
    const seen = {}; // only first occurrence per term becomes a chip (keeps text readable)
    targets.forEach(node => {
      const text = node.nodeValue;
      RE.lastIndex = 0;
      if (!RE.test(text)) return;
      RE.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let last = 0, m;
      while ((m = RE.exec(text))) {
        const entry = byKey[m[1].toLowerCase()];
        if (!entry) continue;
        if (seen[entry.term]) continue;
        seen[entry.term] = true;
        if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
        const chip = document.createElement("span");
        chip.className = "term-chip" + (isNewVocab(entry) ? " is-new" : "");
        chip.textContent = m[0];
        chip.tabIndex = 0;
        chip.setAttribute("role", "button");
        chip.dataset.term = entry.term;
        chip.dataset.ticker = ticker;
        frag.appendChild(chip);
        last = m.index + m[0].length;
      }
      if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
      if (last > 0) node.parentNode.replaceChild(frag, node);
    });
  }

  /* ---------- vocabulary tracking (delegated to app via callbacks) ---------- */
  let hooks = {
    isLessonDone: () => false,        // (lessonId) => bool
    recordVocab: () => {},            // (term, lessonId) => void
    gotoLesson: () => {},             // (lessonId) => void
    getChart: () => null              // () => OOChart instance or null
  };
  function setHooks(h) { hooks = Object.assign(hooks, h); }
  function isNewVocab(entry) { return entry.lesson && !hooks.isLessonDone(entry.lesson); }

  /* ---------- side panel ---------- */
  let panelEl = null;
  function ensurePanel() {
    if (panelEl) return panelEl;
    panelEl = document.createElement("aside");
    panelEl.className = "term-panel";
    panelEl.setAttribute("aria-live", "polite");
    panelEl.innerHTML = `<div class="tp-inner"></div>`;
    document.body.appendChild(panelEl);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closePanel(); });
    return panelEl;
  }
  function closePanel() { if (panelEl) panelEl.classList.remove("open"); }

  const LESSON_NAMES = { l1: "Stock Market Fundamentals", l2: "Reading Charts", l3: "Technical Analysis", l4: "Fundamental Analysis", l5: "Market Psychology", l6: "Advanced Trading" };
  const DIFF = { 1: "Beginner", 2: "Intermediate", 3: "Advanced" };

  function openPanel(term, ticker) {
    const e = byKey[String(term).toLowerCase()];
    if (!e) return;
    ensurePanel();
    const isNew = isNewVocab(e);
    if (isNew) hooks.recordVocab(e.term, e.lesson);
    const ex = (e.ex || "").replace(/\$TICK/g, ticker ? "$" + ticker : "this stock");
    const related = (e.related || []).filter(r => byKey[r.toLowerCase()]);
    const chart = hooks.getChart();
    const canChart = !!(e.chart && chart);
    panelEl.querySelector(".tp-inner").innerHTML = `
      <button class="tp-close" aria-label="Close">×</button>
      <div class="tp-head">
        <span class="tp-diff d${e.diff}">${DIFF[e.diff] || ""}</span>
        ${isNew ? `<span class="tp-new">NEW · added to your vocab</span>` : `<span class="tp-known">In your vocabulary</span>`}
      </div>
      <h3 class="tp-term">${esc(e.term)}</h3>
      <div class="tp-sec"><span class="tp-label">Definition</span><p>${esc(e.def)}</p></div>
      <div class="tp-sec"><span class="tp-label">Why it matters</span><p>${esc(e.why)}</p></div>
      <div class="tp-sec"><span class="tp-label">Example${ticker ? " · $" + esc(ticker) : ""}</span><p>${esc(ex)}</p></div>
      ${canChart ? `<button class="tp-chart-btn" data-chart="${escAttr(e.chart)}">◧ Show on the chart</button>` : ""}
      ${related.length ? `<div class="tp-sec"><span class="tp-label">Related</span><div class="tp-related">${related.map(r => `<span class="tp-rel" data-term="${escAttr(byKey[r.toLowerCase()].term)}">${esc(r)}</span>`).join("")}</div></div>` : ""}
      <div class="tp-lesson">
        <span class="tp-label">Taught in</span>
        <button class="tp-lesson-btn" data-lesson="${escAttr(e.lesson)}">${esc(LESSON_NAMES[e.lesson] || "the course")} →</button>
      </div>
    `;
    panelEl.classList.add("open");
    panelEl.querySelector(".tp-close").addEventListener("click", closePanel);
    const cbtn = panelEl.querySelector(".tp-chart-btn");
    if (cbtn) cbtn.addEventListener("click", () => { const c = hooks.getChart(); if (c) c.annotate(cbtn.dataset.chart); });
    panelEl.querySelectorAll(".tp-rel").forEach(r => r.addEventListener("click", () => openPanel(r.dataset.term, ticker)));
    const lb = panelEl.querySelector(".tp-lesson-btn");
    if (lb) lb.addEventListener("click", () => { closePanel(); hooks.gotoLesson(lb.dataset.lesson); });
  }

  // global click/keyboard handling for chips
  document.addEventListener("click", e => {
    const chip = e.target.closest && e.target.closest(".term-chip");
    if (chip) { openPanel(chip.dataset.term, chip.dataset.ticker); return; }
    // click outside panel closes it
    if (panelEl && panelEl.classList.contains("open") && !e.target.closest(".term-panel") && !e.target.closest(".term-chip")) closePanel();
  });
  document.addEventListener("keydown", e => {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("term-chip")) {
      e.preventDefault(); openPanel(e.target.dataset.term, e.target.dataset.ticker);
    }
  });

  window.OOTerms = { linkText, openPanel, setHooks, closePanel };
})();
