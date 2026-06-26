/* ============================================================
   OPEN OUTCRY — Interactive chart engine
   Wraps TradingView Lightweight Charts (loaded from CDN).
   - Candles + volume, timeframe switching, zoom/pan, crosshair OHLCV tooltip
   - Indicators computed here: SMA, EMA, VWAP, Bollinger, RSI, MACD
   - annotate(type): lets an interactive term draw itself on the chart
   Event markers (earnings/news/analyst/insider) are stubbed behind
   addEventMarkers() — wired in once a market-data key is connected.
   ============================================================ */
(function () {
  "use strict";

  const RANGES = ["1D", "5D", "1M", "3M", "6M", "YTD", "1Y", "5Y", "Max"];

  // Client-side fallback used only if /api/stock is unreachable (e.g. opened as a local file).
  window.OO_SAMPLE = function (symbol, range) {
    const cfgN = { "1D": 78, "5D": 130, "1M": 22, "3M": 66, "6M": 130, "YTD": 260, "1Y": 260, "5Y": 260, "Max": 240 }[range] || 130;
    const intraday = range === "1D" || range === "5D";
    const step = intraday ? 900 : 86400;
    let seed = 0; for (let i = 0; i < symbol.length; i++) seed = (seed * 31 + symbol.charCodeAt(i)) >>> 0;
    let a = seed || 1; const rnd = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    let price = 20 + (seed % 380) + rnd() * 40;
    const v = 0.02 + rnd() * 0.02;
    const out = []; let t0 = Math.floor(Date.now() / 1000) - cfgN * step;
    for (let i = 0; i < cfgN; i++) {
      const ret = (rnd() - 0.49) * v * 4;
      const open = price, close = Math.max(0.5, open * (1 + ret));
      const span = Math.abs(close - open) + open * v;
      out.push({ time: t0 + i * step, open: r2(open), high: r2(Math.max(open, close) + span * rnd()), low: r2(Math.min(open, close) - span * rnd()), close: r2(close), volume: Math.round(1e6 * (0.6 + rnd())) });
      price = close;
    }
    function r2(x) { return Math.round(x * 100) / 100; }
    return out;
  };


  /* ---------- indicator math (pure functions over candle arrays) ---------- */
  function sma(vals, p) {
    const out = new Array(vals.length).fill(null);
    let sum = 0;
    for (let i = 0; i < vals.length; i++) {
      sum += vals[i];
      if (i >= p) sum -= vals[i - p];
      if (i >= p - 1) out[i] = sum / p;
    }
    return out;
  }
  function ema(vals, p) {
    const out = new Array(vals.length).fill(null);
    const k = 2 / (p + 1);
    let prev = null;
    for (let i = 0; i < vals.length; i++) {
      const v = vals[i];
      if (prev === null) { prev = v; } else { prev = v * k + prev * (1 - k); }
      if (i >= p - 1) out[i] = prev;
    }
    return out;
  }
  function rsi(closes, p) {
    const out = new Array(closes.length).fill(null);
    let gain = 0, loss = 0;
    for (let i = 1; i < closes.length; i++) {
      const ch = closes[i] - closes[i - 1];
      const g = Math.max(ch, 0), l = Math.max(-ch, 0);
      if (i <= p) { gain += g; loss += l; if (i === p) { gain /= p; loss /= p; out[i] = 100 - 100 / (1 + (loss === 0 ? 100 : gain / loss)); } }
      else { gain = (gain * (p - 1) + g) / p; loss = (loss * (p - 1) + l) / p; out[i] = 100 - 100 / (1 + (loss === 0 ? 100 : gain / loss)); }
    }
    return out;
  }
  function macd(closes, fast, slow, signal) {
    const ef = ema(closes, fast), es = ema(closes, slow);
    const line = closes.map((_, i) => (ef[i] == null || es[i] == null) ? null : ef[i] - es[i]);
    const valid = line.map(v => v == null ? 0 : v);
    const sig = ema(valid, signal).map((v, i) => line[i] == null ? null : v);
    const hist = line.map((v, i) => (v == null || sig[i] == null) ? null : v - sig[i]);
    return { line, sig, hist };
  }
  function bollinger(closes, p, mult) {
    const mid = sma(closes, p);
    const upper = new Array(closes.length).fill(null);
    const lower = new Array(closes.length).fill(null);
    for (let i = p - 1; i < closes.length; i++) {
      let s = 0; for (let j = i - p + 1; j <= i; j++) s += Math.pow(closes[j] - mid[i], 2);
      const sd = Math.sqrt(s / p);
      upper[i] = mid[i] + mult * sd; lower[i] = mid[i] - mult * sd;
    }
    return { mid, upper, lower };
  }
  function vwap(candles) {
    // resets at each calendar day
    const out = new Array(candles.length).fill(null);
    let cumPV = 0, cumV = 0, day = null;
    for (let i = 0; i < candles.length; i++) {
      const c = candles[i];
      const d = new Date(c.time * 1000).toISOString().slice(0, 10);
      if (d !== day) { day = d; cumPV = 0; cumV = 0; }
      const typ = (c.high + c.low + c.close) / 3;
      cumPV += typ * (c.volume || 0); cumV += (c.volume || 0);
      out[i] = cumV ? cumPV / cumV : c.close;
    }
    return out;
  }
  // swing-based support/resistance levels
  function swingLevels(candles) {
    const highs = [], lows = [];
    const w = Math.max(2, Math.round(candles.length / 60));
    for (let i = w; i < candles.length - w; i++) {
      let isH = true, isL = true;
      for (let j = i - w; j <= i + w; j++) {
        if (candles[j].high > candles[i].high) isH = false;
        if (candles[j].low < candles[i].low) isL = false;
      }
      if (isH) highs.push(candles[i].high);
      if (isL) lows.push(candles[i].low);
    }
    const last = candles[candles.length - 1].close;
    const res = highs.filter(h => h >= last).sort((a, b) => a - b)[0] || (last * 1.06);
    const sup = lows.filter(l => l <= last).sort((a, b) => b - a)[0] || (last * 0.94);
    return { support: sup, resistance: res };
  }

  function lineData(candles, arr) {
    const out = [];
    for (let i = 0; i < candles.length; i++) if (arr[i] != null && isFinite(arr[i])) out.push({ time: candles[i].time, value: arr[i] });
    return out;
  }

  /* ---------- the chart controller ---------- */
  function OOChart(host, symbol) {
    this.host = host;
    this.symbol = symbol;
    this.range = "6M";
    this.candles = [];
    this.source = "sample";
    this.indicators = { ma: false, ema: false, vwap: false, boll: false, vol: true, rsi: false, macd: false };
    this.series = {};
    this.charts = [];
    this.priceLines = [];
    this.activeAnnotations = {};
    this._build();
  }

  OOChart.prototype._build = function () {
    const LC = window.LightweightCharts;
    this.host.innerHTML = `
      <div class="chart-toolbar">
        <div class="tf-row" role="tablist" aria-label="Timeframe">
          ${RANGES.map(r => `<button class="tf ${r === this.range ? "on" : ""}" data-r="${r}">${r}</button>`).join("")}
        </div>
        <div class="ind-row" aria-label="Indicators">
          ${[["ma", "MA"], ["ema", "EMA"], ["vwap", "VWAP"], ["boll", "Bollinger"], ["vol", "Volume"], ["rsi", "RSI"], ["macd", "MACD"]]
            .map(([k, lbl]) => `<button class="ind ${this.indicators[k] ? "on" : ""}" data-i="${k}">${lbl}</button>`).join("")}
        </div>
      </div>
      <div class="chart-legend" id="oo-legend"><span class="muted">Loading ${esc(this.symbol)}…</span></div>
      <div class="chart-stack">
        <div class="chart-pane main" id="oo-main"></div>
        <div class="chart-pane sub" id="oo-rsi" hidden></div>
        <div class="chart-pane sub" id="oo-macd" hidden></div>
      </div>
      <div class="chart-foot"><span class="src-badge" id="oo-src"></span><span class="muted chart-hint">Scroll to zoom · drag to pan · hover for OHLC</span></div>
    `;
    if (!LC || !LC.createChart) {
      document.getElementById("oo-legend").innerHTML = `<span class="an-error-inline">Chart library failed to load (needs an internet connection on the deployed site).</span>`;
      return;
    }
    this._wireToolbar();
    this.load();
  };

  OOChart.prototype._chartOpts = function (h) {
    const css = getComputedStyle(document.documentElement);
    const g = n => css.getPropertyValue(n).trim();
    return {
      height: h, autoSize: true,
      layout: { background: { type: "solid", color: "transparent" }, textColor: g("--fg-dim") || "#9AA6B2", fontFamily: "JetBrains Mono, monospace", fontSize: 11 },
      grid: { vertLines: { color: "rgba(255,255,255,.04)" }, horzLines: { color: "rgba(255,255,255,.04)" } },
      crosshair: { mode: 0 },
      rightPriceScale: { borderColor: "rgba(255,255,255,.08)" },
      timeScale: { borderColor: "rgba(255,255,255,.08)", timeVisible: this.range === "1D" || this.range === "5D", secondsVisible: false },
      handleScroll: true, handleScale: true
    };
  };

  OOChart.prototype._wireToolbar = function () {
    this.host.querySelectorAll(".tf").forEach(b => b.addEventListener("click", () => {
      this.host.querySelectorAll(".tf").forEach(x => x.classList.remove("on"));
      b.classList.add("on"); this.range = b.dataset.r; this.load();
    }));
    this.host.querySelectorAll(".ind").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.i; this.indicators[k] = !this.indicators[k];
      b.classList.toggle("on", this.indicators[k]); this.render();
    }));
  };

  OOChart.prototype.load = async function () {
    const legend = document.getElementById("oo-legend");
    if (legend) legend.innerHTML = `<span class="muted">Loading ${esc(this.symbol)} · ${this.range}…</span>`;
    try {
      const res = await fetch(`/api/stock?symbol=${encodeURIComponent(this.symbol)}&range=${this.range}`);
      const data = await res.json();
      this.candles = (data.candles || []).filter(c => c && isFinite(c.close));
      this.source = data.source || "sample";
    } catch (e) {
      this.candles = window.OO_SAMPLE ? window.OO_SAMPLE(this.symbol, this.range) : [];
      this.source = "sample";
    }
    this.render();
  };

  OOChart.prototype._disposeCharts = function () {
    this.charts.forEach(c => { try { c.remove(); } catch (e) {} });
    this.charts = []; this.series = {}; this.priceLines = []; this.activeAnnotations = {};
  };

  OOChart.prototype.render = function () {
    const LC = window.LightweightCharts;
    if (!LC || !this.candles.length) return;
    this._disposeCharts();
    const C = this.candles;
    const closes = C.map(c => c.close);

    // src badge
    const src = document.getElementById("oo-src");
    if (src) src.innerHTML = this.source === "sample"
      ? `<span class="badge-sample" title="Illustrative price data. Connect a market-data key for live prices.">SAMPLE DATA</span>`
      : `<span class="badge-live">LIVE · ${esc(this.source.toUpperCase())}</span>`;

    /* ----- main price pane ----- */
    const mainEl = document.getElementById("oo-main");
    mainEl.innerHTML = "";
    const main = LC.createChart(mainEl, this._chartOpts(360));
    this.charts.push(main);
    const candle = main.addCandlestickSeries({
      upColor: "#3FB950", downColor: "#F0566D", borderUpColor: "#3FB950", borderDownColor: "#F0566D",
      wickUpColor: "#3FB950", wickDownColor: "#F0566D"
    });
    candle.setData(C.map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close })));
    this.series.candle = candle;
    this.candleSeries = candle;

    // volume overlay
    if (this.indicators.vol) {
      const vol = main.addHistogramSeries({ priceFormat: { type: "volume" }, priceScaleId: "", color: "rgba(120,140,160,.4)" });
      vol.priceScale().applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
      vol.setData(C.map(c => ({ time: c.time, value: c.volume || 0, color: c.close >= c.open ? "rgba(63,185,80,.45)" : "rgba(240,86,109,.45)" })));
      this.series.vol = vol;
    }
    // overlays
    if (this.indicators.ma) {
      this._addLine(main, "ma20", lineData(C, sma(closes, 20)), "#E8B339", 1.5);
      this._addLine(main, "ma50", lineData(C, sma(closes, 50)), "#6aa6ff", 1.5);
    }
    if (this.indicators.ema) {
      this._addLine(main, "ema9", lineData(C, ema(closes, 9)), "#d98cff", 1.5);
      this._addLine(main, "ema21", lineData(C, ema(closes, 21)), "#ff9d6a", 1.5);
    }
    if (this.indicators.vwap) this._addLine(main, "vwap", lineData(C, vwap(C)), "#46d3c8", 1.5);
    if (this.indicators.boll) {
      const b = bollinger(closes, 20, 2);
      this._addLine(main, "bbU", lineData(C, b.upper), "rgba(180,180,200,.6)", 1);
      this._addLine(main, "bbM", lineData(C, b.mid), "rgba(180,180,200,.35)", 1);
      this._addLine(main, "bbL", lineData(C, b.lower), "rgba(180,180,200,.6)", 1);
    }

    /* ----- RSI sub-pane ----- */
    const rsiEl = document.getElementById("oo-rsi");
    rsiEl.hidden = !this.indicators.rsi;
    if (this.indicators.rsi) {
      rsiEl.innerHTML = "";
      const rc = LC.createChart(rsiEl, this._chartOpts(110));
      this.charts.push(rc);
      const rl = rc.addLineSeries({ color: "#E8B339", lineWidth: 1.5 });
      rl.setData(lineData(C, rsi(closes, 14)));
      rl.createPriceLine({ price: 70, color: "rgba(240,86,109,.5)", lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: "70" });
      rl.createPriceLine({ price: 30, color: "rgba(63,185,80,.5)", lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: "30" });
      this.series.rsi = rl; this._syncTime(main, rc);
    }
    /* ----- MACD sub-pane ----- */
    const macdEl = document.getElementById("oo-macd");
    macdEl.hidden = !this.indicators.macd;
    if (this.indicators.macd) {
      macdEl.innerHTML = "";
      const mc = LC.createChart(macdEl, this._chartOpts(110));
      this.charts.push(mc);
      const m = macd(closes, 12, 26, 9);
      const hist = mc.addHistogramSeries({ priceScaleId: "right" });
      const histData = [];
      for (let i = 0; i < C.length; i++) {
        if (m.hist[i] == null) continue;
        histData.push({ time: C[i].time, value: m.hist[i], color: m.hist[i] >= 0 ? "rgba(63,185,80,.55)" : "rgba(240,86,109,.55)" });
      }
      hist.setData(histData);
      const ml = mc.addLineSeries({ color: "#6aa6ff", lineWidth: 1.5 });
      ml.setData(lineData(C, m.line));
      const sl = mc.addLineSeries({ color: "#E8B339", lineWidth: 1.5 });
      sl.setData(lineData(C, m.sig));
      this.series.macd = ml; this._syncTime(main, mc);
    }

    main.timeScale().fitContent();
    this._wireCrosshair(main);
    this._reapplyAnnotations();
  };

  OOChart.prototype._addLine = function (chart, key, data, color, w) {
    const s = chart.addLineSeries({ color, lineWidth: w, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
    s.setData(data); this.series[key] = s; return s;
  };

  OOChart.prototype._syncTime = function (a, b) {
    const sync = (from, to) => from.timeScale().subscribeVisibleLogicalRangeChange(r => { if (r) try { to.timeScale().setVisibleLogicalRange(r); } catch (e) {} });
    sync(a, b); sync(b, a);
  };

  OOChart.prototype._wireCrosshair = function (main) {
    const legend = document.getElementById("oo-legend");
    const candle = this.series.candle, vol = this.series.vol;
    main.subscribeCrosshairMove(param => {
      if (!param || !param.time || !param.seriesData) {
        const last = this.candles[this.candles.length - 1];
        if (last) legend.innerHTML = this._legendHTML(last);
        return;
      }
      const c = param.seriesData.get(candle);
      if (!c) return;
      const v = vol ? param.seriesData.get(vol) : null;
      const d = new Date(param.time * 1000);
      legend.innerHTML = this._legendHTML({
        time: param.time, open: c.open, high: c.high, low: c.low, close: c.close,
        volume: v ? v.value : null
      }, d);
    });
    const last = this.candles[this.candles.length - 1];
    if (last) legend.innerHTML = this._legendHTML(last);
  };

  OOChart.prototype._legendHTML = function (c, d) {
    const date = d || new Date(c.time * 1000);
    const intraday = this.range === "1D" || this.range === "5D";
    const dstr = intraday ? date.toLocaleString(undefined, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    const up = c.close >= c.open;
    const f = n => n == null ? "—" : Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const vol = c.volume == null ? "—" : abbrev(c.volume);
    return `<span class="lg-sym">${esc(this.symbol)}</span>
      <span class="lg-date">${esc(dstr)}</span>
      <span class="lg-pair">O <b>${f(c.open)}</b></span>
      <span class="lg-pair">H <b>${f(c.high)}</b></span>
      <span class="lg-pair">L <b>${f(c.low)}</b></span>
      <span class="lg-pair">C <b class="${up ? "lg-up" : "lg-dn"}">${f(c.close)}</b></span>
      <span class="lg-pair">Vol <b>${vol}</b></span>`;
  };

  /* ---------- term → chart annotation API ---------- */
  // Called when a user clicks an interactive term that has a `chart` hook.
  OOChart.prototype.annotate = function (type) {
    if (!this.candleSeries || !this.candles.length) return;
    // toggle off if same annotation re-clicked
    if (this.activeAnnotations[type]) { this.clearAnnotations(); this.render(); return; }
    this.clearAnnotations();
    this.activeAnnotations[type] = true;
    this._applyAnnotation(type);
  };

  OOChart.prototype.clearAnnotations = function () {
    (this.priceLines || []).forEach(pl => { try { this.candleSeries.removePriceLine(pl); } catch (e) {} });
    this.priceLines = [];
    try { this.candleSeries.setMarkers([]); } catch (e) {}
    this.activeAnnotations = {};
  };

  OOChart.prototype._reapplyAnnotations = function () {
    const active = Object.keys(this.activeAnnotations);
    this.priceLines = [];
    active.forEach(t => this._applyAnnotation(t, true));
  };

  OOChart.prototype._applyAnnotation = function (type, keep) {
    const C = this.candles;
    const ensure = (key, on) => { if (!this.indicators[key]) { this.indicators[key] = true; const btn = this.host.querySelector(`.ind[data-i="${key}"]`); if (btn) btn.classList.add("on"); if (!keep) this.render(); } };
    switch (type) {
      case "support": {
        const { support } = swingLevels(C);
        this.priceLines.push(this.candleSeries.createPriceLine({ price: support, color: "#3FB950", lineWidth: 2, lineStyle: 2, axisLabelVisible: true, title: "SUPPORT" }));
        break;
      }
      case "resistance": {
        const { resistance } = swingLevels(C);
        this.priceLines.push(this.candleSeries.createPriceLine({ price: resistance, color: "#F0566D", lineWidth: 2, lineStyle: 2, axisLabelVisible: true, title: "RESISTANCE" }));
        break;
      }
      case "trend": {
        const { support, resistance } = swingLevels(C);
        this.priceLines.push(this.candleSeries.createPriceLine({ price: support, color: "rgba(63,185,80,.7)", lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: "TREND ▲" }));
        this.priceLines.push(this.candleSeries.createPriceLine({ price: resistance, color: "rgba(240,86,109,.7)", lineWidth: 1, lineStyle: 2, axisLabelVisible: true, title: "TREND ▼" }));
        break;
      }
      case "gap": {
        const marks = [];
        for (let i = 1; i < C.length; i++) {
          const g = (C[i].open - C[i - 1].close) / C[i - 1].close;
          if (Math.abs(g) > 0.03) marks.push({ time: C[i].time, position: g > 0 ? "belowBar" : "aboveBar", color: g > 0 ? "#3FB950" : "#F0566D", shape: g > 0 ? "arrowUp" : "arrowDown", text: (g > 0 ? "GAP +" : "GAP ") + (g * 100).toFixed(1) + "%" });
        }
        try { this.candleSeries.setMarkers(marks.slice(-12)); } catch (e) {}
        break;
      }
      case "ma": ensure("ma"); break;
      case "vwap": ensure("vwap"); break;
      case "bollinger": ensure("boll"); break;
      case "rsi": ensure("rsi"); break;
      case "macd": ensure("macd"); break;
      case "volume": ensure("vol"); break;
      default: break;
    }
  };

  // Stub for the deferred event-marker layer (earnings/news/analyst/insider).
  // Once a data key supplies events, pass [{time, type, label}] here.
  OOChart.prototype.addEventMarkers = function (events) {
    if (!this.candleSeries || !events || !events.length) return;
    const map = { earnings: { shape: "circle", color: "#E8B339" }, news: { shape: "square", color: "#6aa6ff" }, analyst: { shape: "arrowUp", color: "#3FB950" }, insider: { shape: "arrowDown", color: "#d98cff" } };
    const marks = events.map(e => ({ time: e.time, position: "aboveBar", color: (map[e.type] || {}).color || "#888", shape: (map[e.type] || {}).shape || "circle", text: e.label || "" }));
    try { this.candleSeries.setMarkers(marks); } catch (e) {}
  };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
  function abbrev(n) {
    n = Number(n) || 0;
    if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
    if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
    if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
    return String(Math.round(n));
  }

  window.OOChart = OOChart;
})();
