# DhiKosh — Exam Prep Platform & Automated Current Affairs Gazette

![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-Frontend-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-Automated-2088FF?style=flat-square&logo=githubactions&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)

**DhiKosh** is a full-stack competitive exam preparation platform for Indian aspirants (IT Officer — SEBI IT / IBPS SO / NIC, Banking & Regulatory — RBI / NABARD, SSC & Railways, and UPSC / State PSC). It pairs a CBT-style mock test studio and cloud-synced study desk with an automated, broadsheet-style daily Current Affairs Gazette powered by official feeds.

🔗 **Live Application:** [(https://exampulse-iota.vercel.app)]((https://exampulse-iota.vercel.app))

---

## Key Features

### 1. Daily Broadsheet Gazette (`/current-affairs`)
* **Newspaper-Style Reading Layout:** Full-width lead story with a tight 2-column masonry grid designed for focused, distraction-free revision.
* **Recall Blur:** Masks key figures, percentages, years, and rupee amounts on demand; click any blurred metric to reveal and test active recall.
* **Cross-Day Deduplication:** Checks normalized titles and URLs across historical Firestore editions so repeated headlines are filtered out of both the live feed and exported PDFs.
* **Structured Study Blocks:** Each brief includes Core Fact, Exam Significance, Static GK DNA linkages, sanitized Mermaid.js cause-to-impact flowcharts, and 1-click inline drill MCQs.
* **Monthly PDF Compendiums:** Client-side `jsPDF` generator builds clean, deduplicated monthly revision PDFs filtered by exam track.

### 2. CBT-Style Mock Test Studio (`/test-series`)
* Timed exam interface with a live countdown clock and clickable Question Palette.
* Optional `-0.25` negative marking toggle and instant post-submit scorecard (Net Score, Accuracy %, topic breakdown).
* **Mistake Vault:** Automatically captures missed questions from both Mock Tests and inline Gazette MCQs for targeted re-testing.

### 3. Aspirant Desk & Exam Directory (`/dashboard`, `/exams`)
* **Firebase Authentication:** Email/Password and Google Sign-In.
* **Cloud Sync:** Tracks daily IST reading streaks and customizable study targets in Firestore.
* **Exam Directory:** Structured syllabus and track overview for IT Officer, Banking/RBI, SSC/Railways, and Civil Services exams.

### 4. Hybrid Automated Ingestion Pipeline (`pipeline/` + GitHub Actions)
* **Deterministic Core:** Scrapes official RSS feeds (PIB India, RBI Press Releases, RBI Notifications, SEBI Press Releases, The Hindu), extracts full article text using `trafilatura`, scores exam relevance, deduplicates against historical Firestore documents, maps Static GK DNA, and generates baseline MCQs.
* **Non-Blocking AI Enrichment:** Optional Gemini API pass (`google-genai` + Pydantic structured output) enriches top daily briefs with exam significance, sanitized Mermaid flowcharts, and additional MCQs. If the API is unavailable or rate-limited, the deterministic edition still publishes on schedule.

---

## Architecture

```mermaid
flowchart LR
    A["Official RSS Feeds<br/>(PIB, RBI, SEBI, The Hindu)"] --> B["GitHub Actions Cron<br/>(fetch_ca.py)"]
    B --> C["Deterministic Pipeline<br/>(trafilatura + Relevance + Dedup)"]
    C --> D["Optional Gemini Enrichment<br/>(Non-blocking Pydantic Schema)"]
    D --> E["Cloud Firestore<br/>(daily_ca/{YYYY-MM-DD})"]
    E --> F["React 19 + Vite App<br/>(Hosted on Vercel)"]
    G["Firebase Auth"] --> F
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, Vite, Tailwind CSS v4, Lucide React, Mermaid.js, jsPDF |
| **Backend & Storage** | Firebase Authentication, Cloud Firestore |
| **Ingestion Pipeline** | Python 3.11+, `feedparser`, `requests`, `trafilatura`, `pydantic`, `firebase-admin`, `google-genai` |
| **Automation & Hosting** | GitHub Actions (Daily Cron + Manual Dispatch), Vercel |

---

## Project Structure

```text
exampulse/
├── .github/workflows/       # Scheduled daily ingestion workflow
├── pipeline/                # Modular Python RSS, scraping, dedup & AI enrichment
│   ├── config.py            # Feeds, category rules, relevance keywords
│   ├── scraper.py           # RSS parsing & trafilatura full-text extraction
│   ├── processor.py         # Scoring, cross-day dedup, Static GK & MCQ builder
│   └── ai_enricher.py       # Optional Gemini enrichment & Mermaid sanitization
├── tests/                   # Pipeline test suite
├── web/                     # React 19 + Vite frontend
│   ├── public/              # Static assets, icons, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── components/      # Navbar, Footer, layout & landing sections
│   │   ├── pages/           # CurrentAffairsPage, TestSeries, Dashboard, Auth
│   │   ├── utils/           # Monthly PDF generator & helpers
│   │   └── MermaidChart.jsx # Safe, error-suppressed Mermaid v12 renderer
│   ├── index.html           # SEO & Open Graph metadata
│   └── vercel.json          # SPA rewrite rules for Vercel
├── fetch_ca.py              # Pipeline entrypoint
├── firestore.rules          # Firestore security rules
└── requirements.txt         # Python dependencies
```

---

## Local Development

### Prerequisites
* Node.js 18+ and npm
* Python 3.11+
* A Firebase project with Authentication (Email/Password + Google) and Cloud Firestore enabled

### 1. Clone the Repository

```bash
git clone [https://github.com/anikettawade13/exampulse.git](https://github.com/anikettawade13/exampulse.git)
cd exampulse
```

### 2. Run the Frontend (`web/`)

```bash
cd web
npm install
```

Create `web/.env` with your Firebase web app configuration:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Start the dev server:

```bash
npm run dev
```

### 3. Run the Python Ingestion Pipeline (Root)

```bash
python -m venv .venv
# Windows (PowerShell):
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Place your Firebase Admin SDK key at the repo root as `serviceAccountKey.json` (git-ignored), optionally set `GEMINI_API_KEY` in your environment, and run:

```bash
python fetch_ca.py
```

---

## Automated Daily Updates (GitHub Actions)

The workflow in `.github/workflows/` runs daily on a UTC cron schedule and supports manual triggers via **Actions → Daily Current Affairs Update → Run workflow**.

Configure the following repository secrets under **Settings → Secrets and variables → Actions**:

| Secret | Required | Purpose |
| :--- | :---: | :--- |
| `FIREBASE_SERVICE_ACCOUNT` | Yes | Full JSON contents of your Firebase Admin service account key |
| `GEMINI_API_KEY` | Optional | Enables non-blocking Gemini enrichment for top daily briefs |

---

## Screenshots

<!-- Replace with actual screenshots inside a docs/screenshots/ folder -->
| Daily Broadsheet Gazette | CBT Mock Test Studio |
| :---: | :---: |
| ![Broadsheet Gazette](docs/screenshots/gazette.png) | ![Mock Test Studio](docs/screenshots/test-studio.png) |

---

## Author

**Aniket Tawade** — [GitHub](https://github.com/anikettawade13)
