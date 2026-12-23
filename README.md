# ShineCity OS v3.1 — deploy guide for irungugeorge548-tech

Stack: GitHub (code) → Vercel (frontend + backend API) → TiDB Cloud (database).
Render + GitHub Pages run the frontend too. Credentials (Till, Daraja keys, Africa's Talking)
are pasted **inside the app** (Settings → Payments & SMS setup), encrypted in TiDB.

## 0 · Push to YOUR GitHub
Create the repo first: github.com/new → owner **irungugeorge548-tech** → name **shinecity-os** → Public → Create (no README).
Then on your PC, inside the project folder:

    git init -b main
    git add .
    git commit -m "ShineCity OS v3.1 — smart pricing, staff logins, self-booking, M-Pesa, SMS"
    git remote add origin https://github.com/irungugeorge548-tech/shinecity-os.git
    git push -u origin main

(If you have GitHub CLI: `gh repo create shinecity-os --public --source=. --push`.)
Every later push auto-redeploys Vercel and GitHub Pages.

## 1 · Database — TiDB Cloud (free Serverless)
1. tidbcloud.com → Sign up → Create Cluster → **Serverless** → region closest (e.g. AWS eu-central-1 / ap-southeast-1) → Create.
2. Cluster → **Connect** → note: Host, Port (4000), User, Password. Allow public access (default for serverless).
3. Open **SQL Editor** (or Chat2Query) and paste `tidb-schema.sql` → Run. (The API also auto-creates tables on first call.)
4. Database name: `shinecity`.

## 2 · Backend + Frontend — Vercel (the main deployment)
1. vercel.com → Log in with GitHub → **Add New → Project** → import **irungugeorge548-tech/shinecity-os**.
2. Framework Preset: **Other**. Build Command: leave empty. Output Directory: leave empty. Root: `./`.
3. Environment Variables (Production + Preview):
       TIDB_HOST      = your cluster host
       TIDB_PORT      = 4000
       TIDB_USER      = your user
       TIDB_PASSWORD  = your password
       TIDB_DATABASE  = shinecity
4. Deploy. You get `https://shinecity-os-xxxx.vercel.app`.
   Frontend = the PWA. Backend = /api/* serverless functions. No other server needed.
5. Open the app → sign in Owner PIN **1234** → Settings → **Cloud sync & team login**:
       API URL = https://YOUR-APP.vercel.app/api/sync
       Workspace ID = shinecity-kisii-001
       Passphrase = a long private phrase (write it down; it also encrypts credentials)
   Enable → Save → Push.
6. Settings → **Payments & SMS setup**: paste her Till/shortcode, Consumer Key/Secret, Passkey,
   AT username/API key/Sender ID → Save → Test KES 1 STK / Test SMS.
7. Settings → Public booking page: copy link + QR → her TikTok bio & flyers.
   Link format: https://YOUR-APP.vercel.app/book?w=shinecity-kisii-001

## 3 · Frontend mirror — Render (free static)
Render Dashboard → **New → Blueprint** → pick the repo → it reads `render.yaml` → Apply.
You get `https://shinecity-os.onrender.com`. Static frontend only; point its Cloud sync API URL
at the Vercel URL from step 2 (APIs live on Vercel).

## 4 · Frontend mirror — GitHub Pages
Repo → Settings → Pages → **Source: GitHub Actions**. The included workflow deploys on every push.
You get `https://irungugeorge548-tech.github.io/shinecity-os/`.
Static only — same note: set Cloud sync API URL to the Vercel URL. PWA + offline work here too.

## 5 · Her devices
Android Chrome: menu → Install app / Add to Home screen. iPhone Safari: Share → Add to Home Screen.
Staff: Team & access → Access → set role + PIN; they sign in with Workspace ID + name + PIN and
see only their own jobs. Change all demo PINs (1234/2222/3333/4444) before real use.

## 6 · M-Pesa live checklist
- She must have a Till (Buy Goods, free) or Paybill — personal numbers cannot receive STK.
- developer.safaricom.co.ke → her app → Consumer Key/Secret. Sandbox = instant test money.
- Go Live with her Till/Paybill → Safaricom issues the production Passkey → paste in-app →
  Environment = Production → Test KES 1 → then real prompts.
- Africa's Talking: username (sandbox for tests), API key, optional Sender ID. ≈ KES 0.80/SMS.

## 7 · Safety
- Backup weekly: Settings → Data → Backup (JSON).
- The workspace passphrase encrypts credentials; if you change it, re-save credentials once.
- TiDB free tier is generous; Vercel hobby is free; Render static free; Pages free.