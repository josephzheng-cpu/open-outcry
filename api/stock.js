/* ============================================================
   /api/stock  —  price history for the interactive chart
   - If STOCK_API_KEY is set, fetches real candles from Twelve Data.
   - Otherwise (or on any failure) returns deterministic SAMPLE data
     so the chart, indicators, and interactive terms work immediately.
   Returns: { symbol, range, source: "twelvedata"|"sample", candles: [{time,open,high,low,close,volume}] }
   time is a UNIX timestamp in SECONDS (UTC).
   ============================================================ */

const RANGE_MAP = {
  "1D":  { interval: "5min",  outputsize: 78,   days: 1 },
  "5D":  { interval: "15min", outputsize: 130,  days: 5 },
  "1M":  { interval: "1day",  outputsize: 22,   days: 30 },
  "3M":  { interval: "1day",  outputsize: 66,   days: 92 },
  "6M":  { interval: "1day",  outputsize: 130,  days: 183 },
  "YTD": { interval: "1day",  outputsize: 260,  days: 365 },
  "1Y":  { interval: "1day",  outputsize: 260,  days: 365 },
  "5Y":  { interval: "1week", outputsize: 260,  days: 1825 },
  "Max": { interval: "1month",outputsize: 240,  days: 7300 }
};

export default async function handler(req, res) {
  const symbol = String((req.query && req.query.symbol) || "").toUpperCase().trim();
  let range = String((req.query && req.query.range) || "6M").toUpperCase();
  if (!RANGE_MAP[range]) range = "6M";
  if (!/^[A-Z0-9.\-]{1,8}$/.test(symbol)) {
    res.status(400).json({ error: "Invalid ticker symbol." });
    return;
  }

  const key = process.env.STOCK_API_KEY;
  if (key) {
    try {
      const real = await fetchTwelveData(symbol, range, key);
      if (real && real.length > 5) {
        res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
        res.status(200).json({ symbol, range, source: "twelvedata", candles: real });
        return;
      }
    } catch (e) {
      // fall through to sample
    }
  }

  res.setHeader("Cache-Control", "s-maxage=86400");
  res.status(200).json({ symbol, range, source: "sample", candles: sampleSeries(symbol, range) });
}

async function fetchTwelveData(symbol, range, key) {
  const cfg = RANGE_MAP[range];
  const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=${cfg.interval}&outputsize=${cfg.outputsize}&order=ASC&apikey=${encodeURIComponent(key)}`;
  const r = await fetch(url);
  const j = await r.json();
  if (!j || j.status === "error" || !Array.isArray(j.values)) return null;
  return j.values.map(v => ({
    time: Math.floor(new Date(v.datetime.replace(" ", "T") + "Z").getTime() / 1000),
    open: +v.open, high: +v.high, low: +v.low, close: +v.close, volume: +(v.volume || 0)
  })).filter(c => isFinite(c.close) && c.time);
}

/* ---------- deterministic sample generator ----------
   Same ticker + range always produces the same series, so the chart
   is stable across reloads. Clearly flagged source:"sample" upstream. */
function sampleSeries(symbol, range) {
  const cfg = RANGE_MAP[range];
  let seed = 0;
  for (let i = 0; i < symbol.length; i++) seed = (seed * 31 + symbol.charCodeAt(i)) >>> 0;
  const rng = mulberry32(seed || 1);

  // base price derived from the symbol so different tickers look different
  const base = 20 + (seed % 380) + rng() * 40;
  const annualVol = 0.22 + rng() * 0.5;
  const drift = (rng() - 0.42) * 0.18; // mild up/down bias

  const intraday = range === "1D" || range === "5D";
  const n = cfg.outputsize;
  const stepSec = intraday
    ? (cfg.interval === "5min" ? 300 : 900)
    : (cfg.interval === "1day" ? 86400 : cfg.interval === "1week" ? 604800 : 2629800);
  const perStepVol = annualVol / Math.sqrt(intraday ? 252 * 78 : 252);
  const perStepDrift = drift / (intraday ? 252 * 78 : 252);

  const nowSec = Math.floor(Date.now() / 1000);
  let t0 = nowSec - n * stepSec;
  // align daily-ish series to midnight UTC for clean dates
  if (!intraday) t0 = Math.floor(t0 / 86400) * 86400;

  const out = [];
  let price = base;
  const baseVol = 5e5 + (seed % 50) * 4e5;
  for (let i = 0; i < n; i++) {
    const shock = gaussian(rng) * perStepVol;
    const ret = perStepDrift + shock;
    const open = price;
    const close = Math.max(0.5, open * (1 + ret));
    const span = Math.abs(close - open) + open * perStepVol * (0.4 + rng() * 1.1);
    const high = Math.max(open, close) + span * rng();
    const low = Math.min(open, close) - span * rng();
    const volMult = 0.6 + rng() * 1.2 + (Math.abs(ret) > perStepVol * 1.6 ? 1.4 : 0);
    out.push({
      time: t0 + i * stepSec,
      open: round2(open), high: round2(high), low: round2(Math.max(0.4, low)),
      close: round2(close), volume: Math.round(baseVol * volMult)
    });
    price = close;
  }
  return out;
}

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gaussian(rng) {
  let u = 0, v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}
function round2(n) { return Math.round(n * 100) / 100; }
