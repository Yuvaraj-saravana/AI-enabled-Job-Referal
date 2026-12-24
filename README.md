# TalentBridge AI — Job Referral & Candidate Network Platform

An AI-enabled job referral platform where referrers can browse open roles and submit candidate referrals, and companies can manage job postings and review AI-enriched referrals in a unified dashboard.

## Features

- **Role-Based Authentication:** Simple email/password registration and login with in-memory session tokens for **Referrer** and **Company** users, plus one-click **Demo Login** buttons.
- **Job Posting Management (Company):** Create, update, and list job postings with `Title`, `Department`, `Description`, `Required Skills`, `Location`, and `Application Deadline`.
- **Candidate Referral Submission (Referrer):** Browse/search open roles and refer candidates via multi-line resume text or `.txt` file upload alongside a free-form referral note.
- **Local AI/NLP Enrichment:**
  - **1–2 Sentence Summarization:** Extractive sentence-scoring summarizer (term frequency + recommendation/impact signal words + positional weighting) condenses referral notes into 1–2 concise sentences.
  - **Skill Extraction & Job Matching:** Boundary-aware taxonomy extractor detects canonical technical/domain skills from resume text and computes match % against the job's required skills.
- **Company Referral Dashboard:** Filterable view displaying candidate details, AI summary (with toggleable original note), extracted/matched/missing skills, target job, and expandable resume text.
- **Pre-Seeded Demo Data & Reset:** Starts with demo accounts, jobs, and AI-enriched referrals, plus a **Reset Demo** button (`POST /api/demo/reset`).

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Python 3.13, FastAPI, Pydantic, Uvicorn (in-memory store)
- **NLP:** Self-contained local Python NLP module (`backend/app/nlp.py`)
- **Tests:** Pytest + FastAPI TestClient

## Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Company** (`TechNova AI`) | `hr@technova.io` | `demo123` |
| **Referrer** (`Alex Rivera`) | `alex@network.dev` | `demo123` |

## Quick Start (Local)

### Option 1: One-Command Bootstrap (Windows PowerShell)
```powershell
.\start-demo.ps1
```
This launches the FastAPI backend on `http://127.0.0.1:8000` and the Vite React frontend on `http://localhost:5173`.

### Option 2: Manual Setup

1. **Backend**
   ```powershell
   cd backend
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
   ```
   *(If setting up `.venv` from scratch: `python -m venv .venv && .\.venv\Scripts\pip install -r requirements.txt`)*

2. **Frontend** (in a second terminal)
   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

3. Open `http://localhost:5173` in your browser.

## Running Tests

```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

Frontend production build check:
```powershell
cd frontend
npm run build
```
