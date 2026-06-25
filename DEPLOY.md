# Deploying Open Outcry to Vercel

The app is built, tested, and ready. It just needs to be pushed to Vercel from your
machine (this sandbox can't reach Vercel's servers, so the final command runs on your end).

## Fastest path — Vercel CLI (about 60 seconds)

```bash
# 1. unzip, then cd into the folder
cd open-outcry

# 2. install the CLI if you don't have it
npm i -g vercel

# 3. deploy (it will ask you to log in / link a project the first time)
vercel deploy --prod
```

That returns your live URL.

## Turn on the AI stock analyzer (one env var)

The "Analyze a stock" feature calls Groq from a serverless function. Until you set the
key, that page shows a friendly "not configured yet" message — the rest of the academy
works regardless.

```bash
# paste your key when prompted, choose Production (and Preview if you like)
vercel env add GROQ_API_KEY

# re-deploy so the function picks it up
vercel deploy --prod
```

Or do it in the dashboard: **Project → Settings → Environment Variables → Add**
`GROQ_API_KEY`, then redeploy.

## Alternative — drag & drop / Git import

- **Git:** push this folder to a GitHub repo, then "Import Project" at vercel.com/new.
  Add `GROQ_API_KEY` under Environment Variables during setup.
- The static drag-and-drop uploader at vercel.com/new also works, but the CLI is the
  most reliable way to include the `/api` serverless function.

## Important about the key

Use a **fresh** Groq key, not the one you pasted into chat — that one is now in the
conversation history and should be treated as compromised. Revoke it at
console.groq.com. Also note the `/api/analyze` endpoint is public once deployed, so
anyone who finds the URL could trigger Groq usage on your key; a key with usage limits
is wise.
