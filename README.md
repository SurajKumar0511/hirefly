# Hirefly

AI career platform — tailored resumes, an interactive portfolio, and a job-hunting agent team.
Built from [`career-platform-spec.md`](../career-platform-spec.md).

```
hirefly/
├── web/        Next.js 16 frontend (deploys to Vercel)
└── api/        FastAPI backend (deploys to Railway / Render / Fly.io)
```

---

## What's built so far

**Frontend (`web/`) — live-deployable today**
- Landing page with a WebGL 3D hero (React Three Fiber) + scroll animations (Framer Motion)
- Public portfolio page at `/u/[username]` (animated timeline, projects, skills) with OpenGraph share cards
- App shell at `/dashboard` (overview, pipeline) — sleek/fast, no heavy 3D (per spec §4.2)
- **Resume Tailoring** tool (`/dashboard/resume`) — paste a JD, get match score + keyword gaps + bullets
- **AI Agents** overview (`/dashboard/agents`) reflecting the 4-agent design
- Dark-first design system with glassmorphism + reduced-motion fallbacks (spec §4.3)

**Backend (`api/`) — runs today**
- FastAPI app with auto OpenAPI docs at `/docs`
- `GET /api/profile/{username}`, `POST /api/resume/tailor`, `GET /health`
- **LLM gateway** (`app/llm.py`) — single wrapper around Claude with Pydantic-validated
  structured output. Runs in a heuristic fallback when no API key is set, so everything
  works out of the box; set `ANTHROPIC_API_KEY` for real Claude-tailored output.

**Scaffolded / next up** (see *Build order* below): auth, Postgres persistence, resume
file parsing, the discovery/shortlisting/prep agents (Celery), portfolio editor, billing.

---

## Run it locally

You need **Node 18+** and **Python 3.11+**.

**1. Backend** (terminal 1):
```bash
cd api
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # optionally add ANTHROPIC_API_KEY
uvicorn app.main:app --reload  # → http://localhost:8000  (docs at /docs)
```

**2. Frontend** (terminal 2):
```bash
cd web
npm install
cp .env.example .env.local     # already points at localhost:8000
npm run dev                    # → http://localhost:3000
```

Open http://localhost:3000. The resume tool calls the backend; if the backend is down it
falls back to a local estimate so the demo never breaks.

---

## Going live — setup checklist

### A. Git + GitHub (do this first)
The repo is already initialized locally. To push it:
```bash
# create the GitHub repo (install gh: https://cli.github.com) ...
gh repo create hirefly --private --source=. --push
# ...or manually: create an empty repo on github.com, then:
git remote add origin https://github.com/<you>/hirefly.git
git push -u origin main
```

### B. Frontend → Vercel
1. Go to **vercel.com → Add New Project → Import** your GitHub repo.
2. **Important:** set **Root Directory = `web`** (the Next app is in a subfolder).
   Vercel auto-detects Next.js; no other build config needed.
3. Add **Environment Variables**:
   - `NEXT_PUBLIC_SITE_URL` = your Vercel URL (e.g. `https://hirefly.vercel.app`)
   - `NEXT_PUBLIC_API_URL` = your backend URL (from step C)
4. Deploy. Every push to `main` auto-deploys.

### C. Backend → Railway / Render / Fly.io
The frontend can't run Python, so the FastAPI app needs its own host. A `Dockerfile`
and `Procfile` are included.
- **Railway / Render:** New project → deploy from GitHub → set **Root Directory = `api`**.
  They detect the Dockerfile (or use the Procfile). Set env vars: `ANTHROPIC_API_KEY`,
  `LLM_MODEL`, `CORS_ORIGINS` (= your Vercel URL), and later `DATABASE_URL`.
- Copy the resulting public URL into Vercel's `NEXT_PUBLIC_API_URL`, then redeploy the frontend.

### D. Custom domain (optional)
Buy a domain → add it in Vercel → Settings → Domains → follow the DNS instructions.

---

## External accounts you'll need (and when)

| Service | What for | Needed when | Cost |
|---|---|---|---|
| **GitHub** | source + CI trigger | now | free |
| **Vercel** | frontend hosting | now | free tier fine |
| **Railway/Render** | backend hosting | when backend goes live | free–$5/mo |
| **Anthropic API key** | real LLM tailoring/agents | for real AI output | usage-based |
| **Postgres** (Neon/Supabase) | persistence, accounts | Phase A | free tier |
| **Clerk or Auth0** | user auth | Phase A | free tier |
| **Stripe** | subscriptions | Phase E | pay per txn |
| **Affinda** (or similar) | resume file parsing | Phase A item 3 | usage-based |
| **Adzuna / JSearch** | job-board data | Phase D | free–paid tiers |
| **Resend/Postmark** | reminder emails | Phase D | free tier |
| **PostHog** | product analytics | Phase E | free tier |

> You can ship the landing page + portfolio + resume demo **with only GitHub + Vercel +
> a backend host + an Anthropic key**. The rest come online phase by phase.

---

## Build order (from spec §7)

- **Phase A — Foundation:** auth, accounts, master-profile model, resume upload + parse, LinkedIn import
- **Phase B — Resume engine:** ATS templates, PDF/DOCX export, JD tailoring ✅(started), cover letters, versions
- **Phase C — Portfolio:** public pages ✅, themes, 3D surfaces ✅(started), share cards ✅, analytics
- **Phase D — Agents:** discovery, shortlisting, prep, tracking, one-click assisted apply
- **Phase E — Polish & launch:** full 3D landing ✅(started), perf/reduced-motion ✅, onboarding, billing tiers

**Out of scope for v1:** full auto-submit (ToS/maintenance risk — spec §3). Assisted apply only.

## Open questions to resolve (spec §9)
1. Subscription tiers & pricing / free-tier limits
2. Which job-board API(s) + geographic coverage
3. Final brand/domain
4. Launch geography (affects job data + ATS conventions)
5. Number of portfolio templates at launch
