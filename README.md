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

**Phase A — Foundation: COMPLETE** ✅ (auth, master profile, resume parse, LinkedIn import)

**Frontend (`web/`) — live-deployable today**
- Landing page with a WebGL 3D hero (React Three Fiber) + scroll animations (Framer Motion)
- **Auth**: `/signup` + `/login` (JWT stored client-side), gated `/dashboard`
- **Master profile editor** (`/dashboard/profile`) — full manual entry: basics, skills,
  experience, education, projects, links
- **Import** (`/dashboard/import`) — upload a resume (PDF/DOCX/TXT) or a LinkedIn export ZIP,
  review the parsed draft + gap questions, apply to your profile
- Public portfolio at `/u/[username]` — live from the backend (animated timeline, education,
  projects, skills) with OpenGraph share cards
- **Resume Tailoring** (`/dashboard/resume`), **AI Agents** overview (`/dashboard/agents`)
- Dark-first design system, glassmorphism, reduced-motion fallbacks (spec §4.3)

**Backend (`api/`) — runs today**
- FastAPI with auto OpenAPI docs at `/docs`
- **Auth**: `POST /api/auth/register|login`, `GET /api/auth/me` — self-contained JWT + bcrypt
- **Profile**: `GET|PUT /api/profile/me`, public `GET /api/profile/{username}`
- **Ingestion**: `POST /api/resume/parse`, `POST /api/linkedin/import` — token-frugal
  (deterministic text extraction + section/keyword detection, then a single cheap-model
  LLM cleanup pass; zero tokens when no key is set)
- **Tailoring**: `POST /api/resume/tailor`
- **Persistence**: SQLAlchemy models (User → MasterProfile). SQLite by default, Postgres via
  `DATABASE_URL`. Tables auto-create on startup; a demo `ada` profile is seeded.
- **LLM gateway** (`app/llm.py`) — single Claude wrapper, Pydantic-validated output, with a
  heuristic fallback so everything works without an API key.

> Demo login (seeded): `ada@example.com` / `demopassword`.

**Next up** (see *Build order*): Phase B resume engine (ATS templates, PDF/DOCX export, cover
letters), then Phase C portfolio polish, Phase D agents (Celery), Phase E launch.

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
  They detect the Dockerfile (or use the Procfile). Set env vars:
  - `JWT_SECRET` — **required**, a long random string (`openssl rand -hex 32`)
  - `CORS_ORIGINS` = your Vercel URL
  - `DATABASE_URL` — **add a Postgres URL** (Neon/Supabase free tier). The default SQLite
    file does **not** survive redeploys on these hosts, so accounts would be wiped.
  - `ANTHROPIC_API_KEY`, `LLM_MODEL`, `LLM_MODEL_CHEAP` — for real AI output (optional to start)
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

- **Phase A — Foundation:** ✅ auth, accounts, master-profile model, manual entry, resume upload + parse, LinkedIn import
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
