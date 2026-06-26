# Deploying Open Outcry to Vercel

The app is built and tested. It needs to be pushed to Vercel from your side.
Easiest path is the GitHub import you're already set up for — no Terminal required.

## Deploy (GitHub import — no Terminal)

1. Unzip `open-outcry.zip`.
2. github.com -> + -> New repository -> name it `open-outcry` -> Create.
3. Upload the top-level files (index.html, app.js, content.js, dictionary.js,
   chart.js, terms.js, styles.css, package.json, vercel.json) -> Commit.
4. Add file -> Create new file, type `api/analyze.js` as the name, paste the
   contents of that file, commit. Repeat for `api/stock.js`.
   (The `/` in the filename makes GitHub create the `api` folder.)
5. Vercel -> Add New... -> Project -> import the repo -> Deploy.

## Environment variables (both optional — the app works without them)

The app is fully usable with NO keys: the chart shows clearly-labeled SAMPLE data,
and the dictionary + interactive terms all work. Add keys to unlock live data and AI.

- GROQ_API_KEY  -> the written AI stock breakdown. Get a NEW key at console.groq.com
- STOCK_API_KEY -> live candles on the chart (Twelve Data). Free tier at twelvedata.com

Add them under Project -> Settings -> Environment Variables, then redeploy.
Without GROQ_API_KEY the Analyze page still shows the live chart and a note.
Without STOCK_API_KEY the chart shows sample data marked "SAMPLE DATA".

## What's in this version

- Interactive candlestick chart: 1D-Max timeframes, zoom/pan, hover OHLC+volume
  tooltip, toggles for MA, EMA, VWAP, Bollinger, Volume, RSI, MACD.
- Every financial term in the AI breakdown and the lessons is clickable - a side
  panel gives the definition, why it matters, an example on the current stock, a
  "show on chart" button where it applies, and a link to the lesson that teaches it.
- A searchable 144-term vocabulary dictionary (filter by difficulty or your own
  vocab), each term mapped to its lesson.
- Personal vocabulary tracking: terms you meet before learning them are marked
  "new" and saved to your vocab list.

## Deferred until a data key is connected

Event markers on the chart - earnings dates, news, analyst upgrades/downgrades,
insider/institutional activity. The hook is built (addEventMarkers); it needs a
data source that supplies those events. Once STOCK_API_KEY is in, that's a small
add, not a rebuild.

## Security reminder

Use a FRESH Groq key - the one pasted in chat earlier is compromised; revoke it at
console.groq.com. Both API endpoints are public once deployed, so keys with usage
limits protect you from someone else burning your credits.
