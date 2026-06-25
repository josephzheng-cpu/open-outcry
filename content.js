/* OPEN OUTCRY — Trading Academy
 * Course content. Each level: concepts (term/def/why/example), vocab (term/def), quiz.
 * Educational only — nothing here is investment advice.
 */
window.COURSE = [
/* ───────────────────────── LEVEL 1 ───────────────────────── */
{
  id: "l1",
  level: 1,
  title: "Stock Market Fundamentals",
  subtitle: "What you actually own, and the machinery that lets you trade it.",
  intro: "Before charts or strategy, you need the vocabulary of ownership and order flow. This level builds the foundation every later idea sits on: what a share is, how it gets priced, and how an order travels from your screen to a fill.",
  concepts: [
    { term: "Stock", def: "A stock is a unit of ownership in a company, called a share.", why: "Owning a share makes you a part-owner entitled to a slice of profits and, usually, a vote — your gains rise and fall with the business, not a fixed interest rate.", ex: "If a company issues 1,000,000 shares and you own 10,000, you own 1% of the company and 1% of its future earnings." },
    { term: "IPO (Going Public)", def: "An IPO (Initial Public Offering) is the first time a private company sells shares to the public on an exchange.", why: "It converts private ownership into freely tradable stock and sets the company's first public price — the moment retail investors can buy in.", ex: "When a startup IPOs at $20 with 50M shares offered, it raises about $1B and begins trading under a new ticker the next morning." },
    { term: "Stock Exchange", def: "An exchange is a regulated marketplace (like the NYSE or Nasdaq) that matches buyers and sellers of securities.", why: "It provides the rules, transparency, and central order book that let millions of strangers trade the same share at a fair, visible price.", ex: "Apple trades on the Nasdaq; every buy and sell order routes through that exchange's matching engine." },
    { term: "Market Capitalization", def: "Market cap is the total value of a company's shares: share price × shares outstanding.", why: "It tells you the company's size far better than share price alone — a $5 stock can be worth more than a $500 stock.", ex: "A $50 stock with 2B shares has a $100B market cap; a $500 stock with 10M shares is worth only $5B." },
    { term: "Shares Outstanding", def: "Shares outstanding is the total number of a company's shares currently held by all investors.", why: "It's the denominator for per-share math like EPS and market cap — and it changes when companies issue or buy back stock.", ex: "Net income of $1B across 500M shares outstanding equals $2.00 of earnings per share." },
    { term: "Float", def: "Float is the number of shares actually available for public trading, excluding shares locked up by insiders and the company.", why: "A small float means fewer shares to go around, so prices can swing violently on normal volume.", ex: "A company with 100M shares outstanding but a 12M float can spike hard when demand surges, because there's little supply to absorb it." },
    { term: "Free Float", def: "Free float is the portion of the float that is genuinely tradable, stripping out large strategic or restricted holdings.", why: "Index providers weight companies by free float, so it affects how much index funds must buy of a given stock.", ex: "If a founder holds 40% of shares long-term, those are excluded from free float even if technically public." },
    { term: "ETF", def: "An ETF (Exchange-Traded Fund) is a basket of assets that trades on an exchange like a single stock.", why: "It gives instant diversification in one ticker and trades all day at market prices, unlike mutual funds.", ex: "Buying SPY gives you fractional exposure to all 500 S&P companies in one trade instead of buying 500 stocks." },
    { term: "Mutual Fund", def: "A mutual fund pools investor money into a managed portfolio, priced once per day after the close.", why: "It offers professional management and diversification, but you can only buy or sell at the day's closing NAV, not intraday.", ex: "You place a mutual fund order at 11am, but you receive that day's 4pm closing price, not the price when you ordered." },
    { term: "Index", def: "An index is a standardized basket that measures the performance of a slice of the market.", why: "Indexes are the benchmarks everyone is compared against — beating 'the market' usually means beating an index.", ex: "The S&P 500 tracks 500 large U.S. firms; the Nasdaq leans tech-heavy; the Dow tracks 30 blue-chips by price." },
    { term: "Dividend", def: "A dividend is a cash payment a company distributes to shareholders out of its profits.", why: "It's a direct return that doesn't require selling, and steady dividends often signal a mature, cash-generating business.", ex: "A stock paying $0.50 per quarter ($2/yr) at a $40 price yields 5% annually just in cash payments." },
    { term: "Stock Split & Reverse Split", def: "A split divides each share into more shares at a proportionally lower price; a reverse split does the opposite.", why: "Splits change the share count and price but not the company's value — they mainly affect accessibility and optics.", ex: "A 4-for-1 split turns one $400 share into four $100 shares; a 1-for-10 reverse split turns ten $2 shares into one $20 share." },
    { term: "Fractional Shares", def: "A fractional share is a portion of a single share, letting you invest a dollar amount rather than whole shares.", why: "It lets small accounts own expensive stocks and invest exact dollar amounts.", ex: "With $100 you can buy 0.1 shares of a $1,000 stock instead of being locked out entirely." },
    { term: "Liquidity", def: "Liquidity is how easily an asset can be bought or sold without moving its price.", why: "High liquidity means tight spreads and fast fills; low liquidity means slippage and getting stuck in positions.", ex: "A mega-cap trades millions of shares a minute, so a 1,000-share order fills instantly; a micro-cap may take minutes and move the price." },
    { term: "Volatility", def: "Volatility is the degree to which a price swings up and down over time.", why: "It defines both opportunity and risk — more volatility means more profit potential and more chance of being stopped out.", ex: "A stock moving ±1% daily is calm; one moving ±8% daily can double a position or halve it in a week." },
    { term: "Market Hours", def: "Market hours are the regular session when an exchange is open — 9:30am to 4:00pm ET for U.S. stocks — plus pre-market and after-hours.", why: "Liquidity and spreads are best during regular hours; extended hours can gap prices on thin volume.", ex: "An earnings report at 4:30pm can move a stock 10% in after-hours before most traders even see it." },
    { term: "Bid & Ask", def: "The bid is the highest price a buyer will pay; the ask is the lowest price a seller will accept.", why: "Every trade happens between these two numbers — the bid/ask is the live negotiation of price.", ex: "If the bid is $10.00 and the ask is $10.05, a market buy fills near $10.05 and a market sell fills near $10.00." },
    { term: "Bid-Ask Spread", def: "The spread is the gap between the bid and the ask price.", why: "It's a hidden cost of trading — wider spreads mean you lose more crossing in and out of a position.", ex: "A $0.01 spread on a liquid stock is cheap to trade; a $0.30 spread on a thin stock costs you on every round trip." },
    { term: "Order Types", def: "A market order fills immediately at the best available price; a limit order only fills at a price you set or better; a stop order becomes active once a trigger price is hit.", why: "Choosing the right order type controls the trade-off between certainty of execution and certainty of price.", ex: "A market order guarantees you get in but not at what price; a $50 limit guarantees you pay ≤$50 but might never fill." },
    { term: "Stop-Loss & Take-Profit", def: "A stop-loss automatically exits a losing trade at a set price; a take-profit automatically exits a winning trade at a target.", why: "They enforce your plan mechanically so emotion doesn't override risk control.", ex: "Buy at $100 with a stop at $95 and a target at $110 — you've pre-defined a $5 risk for a $10 reward." },
    { term: "Margin", def: "Margin is borrowed money from your broker used to buy more securities than your cash allows.", why: "It amplifies both gains and losses, and a sharp move against you can trigger a forced sale (margin call).", ex: "With 2x margin, $10,000 controls $20,000 of stock — a 10% gain becomes 20%, but a 10% drop becomes a 20% loss." },
    { term: "Short Selling", def: "Short selling is borrowing shares to sell now, hoping to buy them back cheaper later and keep the difference.", why: "It lets you profit from falling prices, but losses are theoretically unlimited because a price can rise forever.", ex: "Short at $50 and cover at $40 to make $10/share; but if it runs to $80, you've lost $30/share with no cap." },
    { term: "Borrow Fees", def: "Borrow fees are the cost of borrowing shares to short, set by supply and demand for those shares.", why: "Hard-to-borrow stocks can charge enormous annual rates, quietly eroding a short position even if the price doesn't move.", ex: "Shorting a stock with a 50% annual borrow fee costs about 0.14% per day just to hold the position." }
  ],
  vocab: [
    { term: "Bull Market", def: "A sustained period of rising prices and optimism." },
    { term: "Bear Market", def: "A sustained decline, conventionally 20%+ off the highs, with pessimism." },
    { term: "Rally", def: "A strong upward move over a short period." },
    { term: "Correction", def: "A drop of roughly 10% from a recent high — a pullback, not yet a bear market." },
    { term: "Crash", def: "A sudden, severe drop in prices over a very short time." },
    { term: "Gap Up / Gap Down", def: "When a stock opens significantly above or below its previous close, leaving a gap on the chart." },
    { term: "Float Rotation", def: "When a number of shares equal to the entire float trades in a session — a sign of intense activity." },
    { term: "Average Daily Volume", def: "The typical number of shares traded per day, used to gauge normal activity." },
    { term: "Relative Volume (RVOL)", def: "Today's volume versus the average — RVOL of 3 means three times normal interest." },
    { term: "Market Maker", def: "A firm that continuously quotes both a bid and ask to provide liquidity and earn the spread." },
    { term: "Dark Pool", def: "A private venue where large institutional orders trade off the public exchange to avoid moving the price." },
    { term: "Slippage", def: "The difference between the price you expected and the price you actually got filled at." }
  ],
  quiz: [
    { q: "A $30 stock has 4 billion shares outstanding. What is its market cap?", options: ["$30 billion", "$120 billion", "$12 billion", "$1.2 trillion"], answer: 1, exp: "Market cap = price × shares = $30 × 4B = $120B." },
    { q: "You place a market buy order. What are you prioritizing?", options: ["Getting the lowest possible price", "Certainty that the order fills now", "Avoiding the spread", "Paying no commission"], answer: 1, exp: "A market order guarantees execution but not price — you take the best available ask." },
    { q: "Why can a low-float stock move so violently?", options: ["It pays high dividends", "Few shares are available, so demand outstrips supply quickly", "It's always in a bull market", "Market makers can't quote it"], answer: 1, exp: "With little tradable supply, ordinary demand can spike the price hard." },
    { q: "What is the maximum theoretical loss when short selling?", options: ["Your initial capital", "50% of the position", "Unlimited, because price can rise forever", "The borrow fee"], answer: 2, exp: "A stock can rise without limit, so a short's loss is theoretically unbounded." },
    { q: "The bid is $20.00 and the ask is $20.40. What does this wide spread suggest?", options: ["High liquidity", "Low liquidity and higher trading cost", "A dividend is coming", "A stock split"], answer: 1, exp: "A wide spread signals thin liquidity and a higher cost to enter and exit." }
  ]
},
/* ───────────────────────── LEVEL 2 ───────────────────────── */
{
  id: "l2",
  level: 2,
  title: "Reading Charts",
  subtitle: "Price is a story told in candles. Learn to read the plot.",
  intro: "Charts are how the market records every decision. This level teaches the grammar of price action — candles, structure, and the recurring patterns that traders watch — so a chart stops looking like noise and starts reading like a narrative of supply and demand.",
  concepts: [
    { term: "Candlestick", def: "A candlestick shows the open, high, low, and close for one time period as a body with wicks.", why: "It packs four data points into one shape, so you can read a period's battle between buyers and sellers at a glance.", ex: "A green candle with a tiny upper wick means buyers pushed price up and held it into the close with little resistance." },
    { term: "OHLC", def: "OHLC stands for the Open, High, Low, and Close prices of a period.", why: "These four numbers are the raw material of every chart and indicator you'll ever use.", ex: "A candle that opens at $10, hits $11, dips to $9.50, and closes at $10.80 has OHLC of 10 / 11 / 9.5 / 10.8." },
    { term: "Timeframes", def: "A timeframe is the duration each candle represents — 1-minute, daily, weekly, and so on.", why: "The same stock can look bullish on the daily and bearish on the 5-minute; your timeframe must match your strategy.", ex: "A day trader watches 1- and 5-minute candles; a long-term investor barely glances below the weekly." },
    { term: "Support", def: "Support is a price level where buying has repeatedly stepped in to halt declines.", why: "It marks where demand tends to appear, offering logical spots to enter or place stops.", ex: "If a stock bounces off $50 three times, $50 is support — and a clean break below it is meaningful." },
    { term: "Resistance", def: "Resistance is a price level where selling has repeatedly capped advances.", why: "It marks where supply appears; breaking through it often signals strength.", ex: "A stock rejected at $75 twice faces resistance there — clearing $75 on volume can open the path higher." },
    { term: "Trendlines", def: "A trendline connects a series of highs or lows to visualize the direction of price.", why: "It turns scattered candles into a clear slope, helping you trade with the trend instead of against it.", ex: "Drawing a line under rising lows shows an uptrend; price dipping to that line is a potential bounce zone." },
    { term: "Channels", def: "A channel is a pair of parallel trendlines that contains price between a support and resistance slope.", why: "It frames where price is likely to oscillate, giving repeatable buy-low/sell-high zones within the trend.", ex: "In a rising channel, traders buy near the lower line and trim near the upper line until it breaks." },
    { term: "Breakouts & Breakdowns", def: "A breakout is price pushing decisively above resistance; a breakdown is price falling below support.", why: "They often mark the start of a new move as the prior balance of buyers and sellers tips.", ex: "A stock coiling under $100 for weeks that surges to $108 on heavy volume has broken out." },
    { term: "Pullbacks & Retests", def: "A pullback is a temporary counter-move within a trend; a retest is price returning to a broken level to confirm it.", why: "They offer lower-risk entries — joining a trend on a dip rather than chasing the extension.", ex: "After breaking $100, a stock often falls back to retest $100 as new support before continuing up." },
    { term: "Consolidation", def: "Consolidation is a period where price moves sideways in a tight range, pausing a trend.", why: "It represents a build-up of energy — the tighter the range, the more explosive the eventual breakout can be.", ex: "A stock chopping between $48 and $52 for two weeks is consolidating before its next directional move." },
    { term: "Accumulation & Distribution", def: "Accumulation is large buyers quietly building positions; distribution is them quietly selling.", why: "These phases often precede major moves, so spotting them early can put you ahead of the crowd.", ex: "Sideways price on rising volume with higher lows can signal accumulation before a markup phase." }
  ],
  vocab: [
    { term: "Higher High / Higher Low", def: "Successive peaks and troughs that each top the last — the signature of an uptrend." },
    { term: "Lower High / Lower Low", def: "Successive peaks and troughs that each undercut the last — the signature of a downtrend." },
    { term: "Double Top", def: "A bearish reversal where price fails twice at the same high, forming an 'M'." },
    { term: "Double Bottom", def: "A bullish reversal where price holds twice at the same low, forming a 'W'." },
    { term: "Head & Shoulders", def: "A reversal pattern with a tall central peak between two smaller ones, signaling a top." },
    { term: "Cup & Handle", def: "A bullish continuation shaped like a rounded bottom followed by a small dip before breakout." },
    { term: "Bull Flag", def: "A brief downward-sloping pause after a sharp rally — often a continuation higher." },
    { term: "Bear Flag", def: "A brief upward-sloping pause after a sharp drop — often a continuation lower." },
    { term: "Ascending Triangle", def: "Flat resistance with rising lows, often resolving upward." },
    { term: "Descending Triangle", def: "Flat support with falling highs, often resolving downward." },
    { term: "Wedge", def: "Converging trendlines both sloping the same way, hinting at a reversal." },
    { term: "Pennant", def: "A small symmetrical triangle after a strong move, usually a continuation." },
    { term: "Fakeout / False Breakout", def: "Price breaks a level then quickly reverses back, trapping traders who chased it." }
  ],
  quiz: [
    { q: "A stock makes a series of higher highs and higher lows. What does this indicate?", options: ["A downtrend", "An uptrend", "Consolidation", "A reversal"], answer: 1, exp: "Higher highs and higher lows are the textbook definition of an uptrend." },
    { q: "Price has bounced off $40 four separate times. What is $40?", options: ["Resistance", "A moving average", "Support", "A gap"], answer: 2, exp: "A level where buyers repeatedly halt declines is support." },
    { q: "What does a 'retest' typically refer to?", options: ["Re-running a backtest", "Price returning to a broken level to confirm it", "Doubling position size", "Checking earnings again"], answer: 1, exp: "After a breakout, price often returns to the broken level, which can flip from resistance to support." },
    { q: "A stock breaks above $30, then within an hour collapses back to $27. This is best described as a:", options: ["Bull flag", "False breakout (fakeout)", "Cup and handle", "Accumulation"], answer: 1, exp: "A quick reversal back through a broken level traps breakout buyers — a fakeout." },
    { q: "Tight sideways price action after a trend is called:", options: ["A crash", "Consolidation", "A gap down", "Distribution"], answer: 1, exp: "Sideways, range-bound price pausing a trend is consolidation." }
  ]
},
/* ───────────────────────── LEVEL 3 ───────────────────────── */
{
  id: "l3",
  level: 3,
  title: "Technical Analysis",
  subtitle: "Indicators turn raw price into signals — if you know their limits.",
  intro: "Indicators are math applied to price and volume. They don't predict the future; they summarize the present so you can act with discipline. This level covers the core toolkit and, just as importantly, how each tool misleads when used alone.",
  concepts: [
    { term: "Moving Averages (SMA & EMA)", def: "A moving average smooths price into a line; an SMA weights all periods equally, while an EMA weights recent prices more heavily.", why: "They define trend direction and act as dynamic support/resistance — the EMA reacts faster, the SMA is steadier.", ex: "When the 50-day SMA crosses above the 200-day SMA (a 'golden cross'), many read it as a long-term bullish shift." },
    { term: "VWAP", def: "VWAP (Volume-Weighted Average Price) is the average price weighted by volume over the session.", why: "Institutions benchmark fills against it, so price above VWAP is broadly bullish intraday and below is bearish.", ex: "A day trader who only buys when price reclaims VWAP is siding with the session's net buyers." },
    { term: "RSI", def: "RSI (Relative Strength Index) is a 0–100 momentum gauge of recent gains versus losses.", why: "It flags when a move may be overextended, though strong trends can stay 'overbought' far longer than expected.", ex: "RSI above 70 is conventionally overbought and below 30 oversold — but in a roaring uptrend, 70+ can persist for weeks." },
    { term: "MACD", def: "MACD measures momentum as the gap between two EMAs, plus a signal line and histogram.", why: "It helps confirm trend shifts and momentum strength, especially when the histogram changes direction.", ex: "When the MACD line crosses above its signal line, momentum is turning up; a shrinking histogram warns it's fading." },
    { term: "Bollinger Bands", def: "Bollinger Bands plot a moving average with an upper and lower band set by standard deviation.", why: "They visualize volatility — bands widen in turbulent markets and squeeze tight before big moves.", ex: "A 'squeeze' where the bands pinch together often precedes a sharp expansion in either direction." },
    { term: "ATR", def: "ATR (Average True Range) measures average price movement per period in dollar terms.", why: "It sizes stops and targets to actual volatility instead of arbitrary round numbers.", ex: "If ATR is $2, placing a stop only $0.30 away is too tight — normal noise would knock you out." },
    { term: "OBV", def: "OBV (On-Balance Volume) is a running total that adds volume on up days and subtracts it on down days.", why: "It hints whether volume is confirming price — rising OBV under rising price supports the move.", ex: "If price grinds higher but OBV flattens, buying conviction may be weaker than the chart suggests." },
    { term: "Volume Profile", def: "Volume Profile shows how much volume traded at each price level rather than over time.", why: "It reveals the prices the market cares most about — high-volume nodes act as magnets and support/resistance.", ex: "A thick volume shelf at $45 means lots of shares changed hands there, so price often reacts strongly around it." }
  ],
  vocab: [
    { term: "Overbought", def: "A condition where price has risen quickly and may be due for a pause or pullback." },
    { term: "Oversold", def: "A condition where price has fallen quickly and may be due for a bounce." },
    { term: "Momentum", def: "The speed and strength of a price move." },
    { term: "Divergence", def: "When price and an indicator disagree (e.g. price makes a new high but RSI doesn't), hinting at weakening." },
    { term: "Confluence", def: "Multiple independent signals pointing to the same level, strengthening a setup." },
    { term: "Confirmation", def: "A second signal that validates the first before you act." },
    { term: "Trend Reversal", def: "A change in the prevailing direction of price." },
    { term: "Continuation Pattern", def: "A pattern suggesting the existing trend will resume after a pause." },
    { term: "Mean Reversion", def: "The tendency of price to return toward its average after stretching too far." },
    { term: "Volatility Expansion / Contraction", def: "Periods where price ranges widen out or pinch in, often alternating." }
  ],
  quiz: [
    { q: "RSI reads 78. What does this conventionally signal — and the key caveat?", options: ["Oversold; buy immediately", "Overbought; but strong trends can stay overbought", "A guaranteed reversal", "Low volume"], answer: 1, exp: "70+ is overbought, but it is not a sell signal on its own — trends can stay overbought a long time." },
    { q: "Why is ATR useful for setting a stop-loss?", options: ["It predicts earnings", "It sizes the stop to the stock's actual volatility", "It measures dividends", "It shows insider buying"], answer: 1, exp: "ATR gives the typical movement, so stops aren't placed inside normal noise." },
    { q: "Price makes a higher high but RSI makes a lower high. This is called:", options: ["Confluence", "Bearish divergence", "A golden cross", "Mean reversion"], answer: 1, exp: "Price and momentum disagreeing to the downside is bearish divergence." },
    { q: "An EMA differs from an SMA mainly because it:", options: ["Ignores volume", "Weights recent prices more heavily, reacting faster", "Only works on daily charts", "Is always above price"], answer: 1, exp: "The EMA emphasizes recent data, so it turns quicker than the equally-weighted SMA." },
    { q: "A Bollinger Band 'squeeze' often precedes:", options: ["A dividend cut", "A sharp expansion in volatility", "An IPO", "Lower volume forever"], answer: 1, exp: "Tight bands signal low volatility that frequently resolves into a big directional move." }
  ]
},
];
/* Levels 4-6 appended to window.COURSE */
window.COURSE.push(
/* ───────────────────────── LEVEL 4 ───────────────────────── */
{
  id: "l4",
  level: 4,
  title: "Fundamental Analysis",
  subtitle: "Underneath every ticker is a business. Learn to read its books.",
  intro: "Technicals tell you how price is moving; fundamentals tell you what you're actually buying. This level teaches you to read the three core financial statements and the ratios that let you judge whether a business is healthy, growing, and reasonably priced.",
  concepts: [
    { term: "Income Statement", def: "The income statement reports revenue, costs, and profit over a period.", why: "It answers the most basic question — is the company making money, and is that profit growing?", ex: "Revenue of $10B minus all costs leaving $2B of net income tells you the company keeps 20 cents of every sales dollar." },
    { term: "Balance Sheet", def: "The balance sheet is a snapshot of what a company owns (assets), owes (liabilities), and the leftover (equity) at a point in time.", why: "It reveals financial strength — too much debt versus assets is a warning even when profits look fine.", ex: "A firm with $5B in cash and $1B in debt is fortress-strong; one with $1B cash and $9B debt is fragile." },
    { term: "Cash Flow Statement", def: "The cash flow statement tracks actual cash moving in and out across operations, investing, and financing.", why: "Profit can be an accounting illusion; cash is real — a company can report earnings yet run out of cash.", ex: "Strong reported net income but negative operating cash flow is a red flag that profits aren't turning into money." },
    { term: "Earnings Reports", def: "An earnings report is a company's quarterly disclosure of its financial results.", why: "These are the market's biggest scheduled catalysts — stocks routinely move double digits on the numbers and the call.", ex: "A company can beat on revenue and EPS yet still drop 15% if it disappoints on the next quarter's outlook." },
    { term: "Guidance", def: "Guidance is management's own forecast for future revenue and earnings.", why: "Stocks are priced on the future, not the past — so guidance often moves a stock more than the reported quarter.", ex: "If a company beats this quarter but cuts next quarter's guidance, the stock frequently falls anyway." },
    { term: "Analyst Estimates", def: "Analyst estimates are Wall Street's consensus projections for a company's results.", why: "Stocks move relative to expectations — beating a low bar can pop a stock, while a 'good' number that misses estimates can sink it.", ex: "Earnings of $2.00 sound great, but if analysts expected $2.20, that's a miss and the stock may fall." },
    { term: "Revenue & EPS", def: "Revenue is total sales; EPS (Earnings Per Share) is net profit divided by shares outstanding.", why: "Revenue shows demand and scale; EPS shows per-share profitability — together they frame growth quality.", ex: "Rising revenue with flat EPS can mean growth is being funded by dilution or shrinking margins." },
    { term: "Margins", def: "Gross margin is profit after direct costs; operating margin is after running the business; net margin is the final bottom line.", why: "Margins reveal pricing power and efficiency — expanding margins often matter more than raw growth.", ex: "A software firm with 80% gross margins keeps far more of each sale than a retailer with 25%." },
    { term: "Free Cash Flow", def: "Free cash flow (FCF) is operating cash flow minus the capital spending needed to maintain the business.", why: "It's the cash truly available for dividends, buybacks, and debt paydown — a key sign of durable strength.", ex: "A company generating $3B of FCF can return capital to shareholders without borrowing." },
    { term: "Debt", def: "Debt is money the company has borrowed and must repay with interest.", why: "Reasonable debt fuels growth, but heavy debt becomes dangerous when rates rise or revenue stumbles.", ex: "A highly indebted firm can be crushed by rising interest rates even if its core business is fine." },
    { term: "Share Buybacks & Dilution", def: "A buyback reduces shares outstanding by repurchasing stock; dilution increases them by issuing new shares.", why: "Buybacks boost per-share metrics and signal confidence; dilution can quietly shrink your ownership and EPS.", ex: "Buying back 5% of shares lifts EPS even with flat profit; issuing 10% new shares dilutes your slice of the company." }
  ],
  vocab: [
    { term: "P/E Ratio", def: "Price divided by earnings per share — how much you pay for $1 of current profit." },
    { term: "Forward P/E", def: "P/E based on expected future earnings rather than past results." },
    { term: "PEG Ratio", def: "P/E divided by growth rate — contextualizes a high P/E against fast growth." },
    { term: "EV/EBITDA", def: "Enterprise value over earnings before interest, taxes, depreciation and amortization — a capital-structure-neutral valuation." },
    { term: "Price-to-Sales", def: "Market cap divided by revenue — useful for companies not yet profitable." },
    { term: "Price-to-Book", def: "Price relative to net asset value on the balance sheet." },
    { term: "ROE", def: "Return on equity — profit generated per dollar of shareholder equity." },
    { term: "ROIC", def: "Return on invested capital — profit per dollar of all capital put to work." },
    { term: "CAGR", def: "Compound annual growth rate — the smoothed yearly growth rate over a period." },
    { term: "Multiple Expansion / Compression", def: "When the market pays a higher (or lower) valuation multiple for the same earnings." },
    { term: "TAM", def: "Total addressable market — the full revenue opportunity if a company captured all demand." },
    { term: "Moat", def: "A durable competitive advantage that protects profits from competitors." }
  ],
  quiz: [
    { q: "A company reports record net income but negative operating cash flow. What's the concern?", options: ["Nothing, profit is profit", "Reported profit isn't turning into actual cash", "It paid too high a dividend", "Its P/E is too low"], answer: 1, exp: "Cash flow is real money; a gap between profit and cash can signal accounting risk." },
    { q: "Earnings come in at $1.50 vs. a $1.70 estimate. Why might the stock fall despite being 'profitable'?", options: ["Buybacks", "It missed analyst expectations", "Margins expanded", "It split"], answer: 1, exp: "Stocks trade on expectations; beating profitability but missing estimates is still a miss." },
    { q: "Which metric is most useful for valuing a fast-growing company that isn't yet profitable?", options: ["P/E ratio", "Price-to-Sales", "Dividend yield", "ROE"], answer: 1, exp: "With no earnings, P/E is meaningless; Price-to-Sales values it on revenue." },
    { q: "A share buyback, all else equal, tends to:", options: ["Dilute existing shareholders", "Increase EPS by reducing share count", "Lower revenue", "Raise debt automatically"], answer: 1, exp: "Fewer shares means the same profit is divided across a smaller base, lifting EPS." },
    { q: "What does a 'moat' protect?", options: ["The dividend schedule", "A company's profits from competitors", "The stock from volatility", "The CEO's salary"], answer: 1, exp: "A moat is a durable competitive advantage that defends long-term profitability." }
  ]
},
/* ───────────────────────── LEVEL 5 ───────────────────────── */
{
  id: "l5",
  level: 5,
  title: "Market Psychology",
  subtitle: "Prices are set by people. Understand the crowd and you understand the move.",
  intro: "Behind every candle is a human emotion — fear, greed, hope, capitulation. This level covers the psychology and positioning forces that drive markets, including how big money and options dealers can shape price in ways pure fundamentals can't explain.",
  concepts: [
    { term: "Fear vs. Greed", def: "Fear and greed are the two emotions that swing markets between panic selling and euphoric buying.", why: "Extremes in sentiment often mark turning points — peak greed near tops, peak fear near bottoms.", ex: "When headlines scream that a stock can only go up, greed is usually near its peak and risk is highest." },
    { term: "Market Cycles", def: "Market cycles are the repeating phases of accumulation, markup, distribution, and decline.", why: "Knowing where you are in the cycle keeps you from buying euphoria or selling despair at the worst time.", ex: "Late-cycle markets feel unstoppable right before distribution quietly hands shares from smart to dumb money." },
    { term: "Institutional vs. Retail", def: "Institutions are large professional investors (funds, banks); retail are individual investors.", why: "Institutions move the most capital, so tracking their behavior matters more than following the crowd.", ex: "A stock can rise on retail enthusiasm but stall if institutions are quietly distributing into the strength." },
    { term: "Insider Buying & Selling", def: "Insider activity is buying or selling by a company's own executives and directors, which must be disclosed.", why: "Insiders know their business best — cluster buying can be a strong vote of confidence.", ex: "Several executives buying shares with their own money after a selloff is a notable bullish signal." },
    { term: "Hedge Funds & Short Interest", def: "Hedge funds are aggressive professional investors; short interest is the percentage of float sold short.", why: "Heavy short interest can fuel violent squeezes when a stock rises and shorts are forced to cover.", ex: "A stock with 30% of its float shorted can rocket higher if good news forces a rush to buy back shares." },
    { term: "Options Flow", def: "Options flow is the real-time activity in call and put contracts, revealing where traders are positioning.", why: "Large, aggressive options bets can foreshadow expected moves and force dealers to hedge in the stock.", ex: "A surge of out-of-the-money call buying before a catalyst shows traders betting on an upside move." }
  ],
  vocab: [
    { term: "FOMO", def: "Fear of missing out — chasing a rising price emotionally rather than rationally." },
    { term: "Panic Selling", def: "Mass emotional selling that overshoots fundamentals to the downside." },
    { term: "Capitulation", def: "A final wave of forced, exhausted selling that often marks a bottom." },
    { term: "Smart Money", def: "Informed institutional capital assumed to be on the right side of moves." },
    { term: "Dumb Money", def: "A blunt term for late, emotional retail flows that often arrive at extremes." },
    { term: "Gamma Squeeze", def: "When heavy call buying forces dealers to buy stock to hedge, accelerating a rally." },
    { term: "Short Squeeze", def: "When rising prices force short sellers to buy back, fueling a sharper rise." },
    { term: "Long Squeeze", def: "When falling prices force leveraged longs to sell, accelerating a drop." },
    { term: "Max Pain", def: "The price at which the most options expire worthless, a magnet some watch near expiry." },
    { term: "IV Crush", def: "A rapid drop in option implied volatility after an event, deflating option prices." },
    { term: "Open Interest", def: "The number of outstanding options contracts at a strike, showing where positioning sits." },
    { term: "Dealer Hedging", def: "Market makers buying or selling stock to offset the options risk they've taken on." },
    { term: "Risk-On / Risk-Off", def: "Market moods where investors embrace risk assets or flee to safety." }
  ],
  quiz: [
    { q: "A stock has 35% of its float sold short and just released strong news. What's the risk for shorts?", options: ["A dividend cut", "A short squeeze forcing them to buy back higher", "An IPO", "Lower volume"], answer: 1, exp: "Good news can force heavily-shorted stocks higher as shorts rush to cover." },
    { q: "Capitulation typically occurs:", options: ["At the top of a rally", "During quiet consolidation", "As exhausted, forced selling near a bottom", "Right after an IPO"], answer: 2, exp: "Capitulation is a final flush of selling that often coincides with a low." },
    { q: "Why do traders watch insider cluster buying?", options: ["Insiders never lose", "It's a confidence signal from those who know the business best", "It guarantees a dividend", "It triggers a stock split"], answer: 1, exp: "Several insiders buying with their own money is a meaningful, though not infallible, bullish signal." },
    { q: "A gamma squeeze is driven by:", options: ["Dividends", "Dealers buying stock to hedge heavy call buying", "Insider selling", "Share dilution"], answer: 1, exp: "Concentrated call buying forces dealer hedging that can accelerate a rally." },
    { q: "What does 'IV crush' describe?", options: ["A stock crash", "A collapse in option implied volatility after an event", "A short squeeze", "A margin call"], answer: 1, exp: "After a known catalyst passes, implied volatility deflates, cutting option premiums fast." }
  ]
},
/* ───────────────────────── LEVEL 6 ───────────────────────── */
{
  id: "l6",
  level: 6,
  title: "Advanced Trading",
  subtitle: "Survival is a skill. Master risk, sizing, and the macro tide.",
  intro: "Professionals are defined less by their wins than by how they manage risk and read the macro environment. This final level covers position sizing, portfolio construction, the statistics of an edge, and the economic forces that move entire markets at once.",
  concepts: [
    { term: "Position Sizing", def: "Position sizing is deciding how much capital to put into a single trade, usually as a fixed percentage of risk.", why: "It's the single biggest determinant of survival — even a great strategy fails if one bad trade can ruin you.", ex: "Risking 1% of a $50,000 account means a losing trade costs $500, so no single trade can sink you." },
    { term: "Portfolio Management", def: "Portfolio management is assembling and balancing positions to meet a goal within a risk tolerance.", why: "Returns come from the whole book, not one trade — balance and rebalancing keep risk intentional.", ex: "Trimming a position that grew to 40% of your portfolio controls the damage if that one stock reverses." },
    { term: "Risk Management", def: "Risk management is the set of rules — stops, sizing, limits — that cap losses before they compound.", why: "Protecting capital is what lets you stay in the game long enough for your edge to play out.", ex: "A rule of 'no more than 5% of the portfolio at risk at once' prevents a bad week from becoming a blown account." },
    { term: "Correlation", def: "Correlation measures how much two assets move together.", why: "Holding highly correlated positions feels diversified but isn't — they can all fall at once.", ex: "Owning five tech stocks isn't diversification; in a tech selloff they tend to drop together." },
    { term: "Sector Rotation", def: "Sector rotation is capital shifting between industry groups as the economic cycle turns.", why: "Different sectors lead at different cycle stages, so rotation explains why leadership changes.", ex: "Defensive sectors like utilities often outperform when investors turn cautious about the economy." },
    { term: "Macroeconomics & Interest Rates", def: "Macro is the study of economy-wide forces; interest rates are the price of money set largely by central banks.", why: "Rates are gravity for asset prices — higher rates generally pressure stock valuations, especially growth.", ex: "When the Fed raises rates, future profits are discounted more steeply, often hitting high-growth stocks hardest." },
    { term: "Inflation, CPI & PPI", def: "Inflation is rising prices; CPI measures it at the consumer level and PPI at the producer level.", why: "Inflation drives central-bank policy, and surprise readings can swing the whole market in minutes.", ex: "A hotter-than-expected CPI print can sink stocks instantly on fears the Fed will keep rates higher." },
    { term: "FOMC", def: "The FOMC is the Federal Reserve committee that sets U.S. interest-rate policy.", why: "Its decisions and the chair's tone are among the most market-moving events on the calendar.", ex: "Even with no rate change, a hawkish FOMC statement can trigger a sharp sell-off." },
    { term: "GDP, Yield Curve & Treasury Yields", def: "GDP measures economic output; Treasury yields are returns on government bonds; the yield curve plots yields across maturities.", why: "These gauge economic health — an inverted yield curve has historically warned of recessions.", ex: "When short-term yields exceed long-term yields (an inversion), markets often grow nervous about a slowdown." }
  ],
  vocab: [
    { term: "Beta", def: "How much a stock moves relative to the overall market (1.0 = moves with it)." },
    { term: "Alpha", def: "Return earned above what the market or a benchmark would explain." },
    { term: "Sharpe Ratio", def: "Return earned per unit of risk taken — higher is better." },
    { term: "Drawdown", def: "The peak-to-trough decline in an account or asset." },
    { term: "Win Rate", def: "The percentage of trades that are profitable." },
    { term: "Risk-to-Reward Ratio", def: "The size of potential loss versus potential gain on a trade." },
    { term: "Expectancy", def: "The average profit or loss expected per trade given win rate and R:R." },
    { term: "Volatility Index (VIX)", def: "The market's expected 30-day volatility — the 'fear gauge.'" },
    { term: "Hedging", def: "Taking an offsetting position to reduce risk." },
    { term: "Diversification", def: "Spreading capital across uncorrelated assets to lower portfolio risk." },
    { term: "Conviction", def: "The strength of belief in a thesis, often guiding position size." },
    { term: "Catalyst", def: "A specific event expected to move a stock." },
    { term: "Narrative", def: "The story the market tells about a stock that can drive price beyond fundamentals." },
    { term: "Relative Strength / Weakness", def: "How a stock performs versus the market or its peers." }
  ],
  quiz: [
    { q: "You risk 1% per trade on a $50,000 account. How much is at risk on one trade?", options: ["$5,000", "$500", "$50", "$1,000"], answer: 1, exp: "1% of $50,000 is $500 — the most a single trade should cost you." },
    { q: "Owning five large tech stocks is NOT true diversification because they are:", options: ["Too cheap", "Highly correlated and tend to fall together", "All paying dividends", "On different exchanges"], answer: 1, exp: "Correlated holdings move together, so they don't reduce risk the way diversification should." },
    { q: "A trade risks $100 to make $300. What is the risk-to-reward ratio?", options: ["3:1", "1:3 (risk:reward)", "1:1", "300:1"], answer: 1, exp: "Risking 1 to make 3 is a 1:3 risk-to-reward — a favorable ratio." },
    { q: "An inverted yield curve has historically been watched as a warning of:", options: ["A bull market", "A potential recession", "A stock split", "Rising dividends"], answer: 1, exp: "When short yields exceed long yields, markets often fear an economic slowdown." },
    { q: "The VIX is commonly called the:", options: ["Growth gauge", "Fear gauge", "Dividend index", "Liquidity ratio"], answer: 1, exp: "The VIX measures expected volatility and rises when fear spikes." }
  ]
});
