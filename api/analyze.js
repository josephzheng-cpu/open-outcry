// Vercel serverless function — POST /api/analyze
// The Groq API key is read from process.env.GROQ_API_KEY and never sent to the browser.
// This produces an EDUCATIONAL framework analysis. It is not investment advice and does
// not have access to live market data — it teaches a way of thinking about a stock.

const SYSTEM_PROMPT = `You are a finance teacher inside a stock-trading academy. A student gives you a ticker. Your job is to TEACH them how to analyze it like a professional, not to tell them what to do.

Hard rules:
- You are EDUCATIONAL. Never tell the user to buy, sell, or hold. Never give price targets as advice.
- You do NOT have live market data. Frame everything as "how to think about this" and the kinds of factors that matter, using what you generally know about the company and its industry. When you state something that depends on current data (price, today's news, exact figures), explicitly hedge that the student must verify it with a live source.
- Whenever you use a financial term that a beginner might not know, briefly define it.
- Be specific to THIS company and industry, not generic.

Respond with ONLY a valid JSON object, no markdown, no backticks, in exactly this shape:
{
  "company": "best guess at full company name",
  "sector": "industry / sector",
  "overview": "2-3 sentence plain-English summary of what the company does and where it sits in its market",
  "whyMoving": "what KINDS of factors typically drive this stock, and how to figure out today's specific driver",
  "news": "how to read recent news/headlines for this name and which kinds of stories move it most (hedge that the student must check current headlines)",
  "earnings": "what to watch in this company's earnings reports — the specific metrics, segments, and guidance that matter for THIS business",
  "analystActivity": "how analyst upgrades/downgrades and price-target changes tend to affect this name, and how to interpret them",
  "insiderActivity": "how to read insider buying/selling and institutional ownership for this company, and what would be a meaningful signal",
  "bullCatalysts": ["3-5 concrete bullish factors specific to this company"],
  "bearCatalysts": ["3-5 concrete bearish factors / headwinds specific to this company"],
  "technical": "how a trader would approach this chart: what levels, indicators, and volume behavior to watch, with terms defined",
  "fundamental": "the key fundamental metrics that matter MOST for this type of company and why, with terms defined",
  "competitors": "main competitors and how to compare them",
  "macro": "the macroeconomic forces (rates, cycle, sector trends) most relevant to this name",
  "risks": ["3-5 key risks the student should weigh"],
  "bullCase": "the strongest version of the optimistic thesis, clearly labeled as one side",
  "bearCase": "the strongest version of the pessimistic thesis, clearly labeled as the other side",
  "conclusion": "a balanced wrap-up that teaches HOW to decide, without making the decision for them",
  "terms": [{"term": "a term you used", "definition": "one-sentence beginner definition"}]
}`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Use POST." });
    return;
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: "AI analysis isn't configured yet. Set the GROQ_API_KEY environment variable in your Vercel project settings, then redeploy."
    });
    return;
  }

  // Parse body (Vercel usually parses JSON automatically, but guard for raw bodies)
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch { body = {}; }
  }
  const rawTicker = (body && body.ticker ? String(body.ticker) : "").trim().toUpperCase();

  // Validate: tickers are short and alphanumeric (allow . and - for class shares)
  if (!rawTicker || !/^[A-Z0-9.\-]{1,8}$/.test(rawTicker)) {
    res.status(400).json({ error: "Enter a valid ticker symbol (e.g. AAPL, MSFT, NVDA)." });
    return;
  }

  try {
    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.5,
        max_tokens: 3000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: `Teach me how to analyze the stock with ticker ${rawTicker}. Return the JSON object only.` }
        ]
      })
    });

    if (!groqRes.ok) {
      const detail = await groqRes.text();
      res.status(502).json({ error: "The analysis service returned an error.", detail: detail.slice(0, 300) });
      return;
    }

    const data = await groqRes.json();
    const content = data?.choices?.[0]?.message?.content || "";

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      // Try to salvage JSON if the model wrapped it
      const match = content.match(/\{[\s\S]*\}/);
      if (match) {
        try { parsed = JSON.parse(match[0]); } catch { parsed = null; }
      }
    }

    if (!parsed) {
      res.status(502).json({ error: "Couldn't parse the analysis. Try again." });
      return;
    }

    parsed.ticker = rawTicker;
    res.status(200).json(parsed);
  } catch (err) {
    res.status(500).json({ error: "Something went wrong reaching the analysis service.", detail: String(err).slice(0, 200) });
  }
}
