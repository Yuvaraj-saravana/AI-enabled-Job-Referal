"""FastAPI application entrypoint for the AI-Enabled Job Referral Platform."""

from datetime import datetime, timezone
from typing import Optional
import uuid

from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware

from app.auth import _public_user, get_current_user, require_company, require_referrer
from app.models import (
    AuthResponse,
    JobCreate,
    JobResponse,
    JobUpdate,
    LoginRequest,
    ReferralResponse,
    RegisterRequest,
    UserPublic,
)
from app.store import (
    create_job_record,
    create_referral_record,
    create_user,
    hash_password,
    seed_demo_data,
    store,
)

app = FastAPI(
    title="AI-Enabled Job Referral & Candidate Network API",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Seed demo users, jobs, and AI-enriched referrals on startup
seed_demo_data()


@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "users": len(store.users_by_id),
        "jobs": len(store.jobs),
        "referrals": len(store.referrals),
    }


@app.post("/api/demo/reset")
def reset_demo() -> dict:
    seed_demo_data()
    return {"message": "Demo data reset successfully"}


# --- Authentication ---


@app.post("/api/auth/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest) -> dict:
    email_key = payload.email.strip().lower()
    if email_key in store.users_by_email:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists",
        )
    user = create_user(
        name=payload.name,
        email=email_key,
        password=payload.password,
        role=payload.role,
        company_name=payload.company_name,
    )
    token = f"tok_{uuid.uuid4().hex}"
    store.sessions[token] = user["id"]
    return {"token": token, "user": _public_user(user)}


@app.post("/api/auth/login", response_model=AuthResponse)
def login(payload: LoginRequest) -> dict:
    email_key = payload.email.strip().lower()
    user = store.users_by_email.get(email_key)
    if not user or user["password_hash"] != hash_password(payload.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = f"tok_{uuid.uuid4().hex}"
    store.sessions[token] = user["id"]
    return {"token": token, "user": _public_user(user)}


@app.get("/api/auth/me", response_model=UserPublic)
def me(current_user: dict = Depends(get_current_user)) -> dict:
    return _public_user(current_user)


# --- Jobs ---


@app.get("/api/jobs", response_model=list[JobResponse])
def list_jobs(mine: bool = False, current_user: dict = Depends(get_current_user)) -> list[dict]:
    jobs = list(store.jobs.values())
    if mine and current_user["role"] == "company":
        jobs = [j for j in jobs if j["company_id"] == current_user["id"]]
    return sorted(jobs, key=lambda j: j["created_at"], reverse=True)


@app.post("/api/jobs", response_model=JobResponse, status_code=status.HTTP_201_CREATED)
def create_job(
    payload: JobCreate, company_user: dict = Depends(require_company)
) -> dict:
    return create_job_record(
        company_user=company_user,
        title=payload.title,
        department=payload.department,
        description=payload.description,
        required_skills=payload.required_skills,
        location=payload.location,
        application_deadline=payload.application_deadline,
    )


@app.put("/api/jobs/{job_id}", response_model=JobResponse)
def update_job(
    job_id: str,
    payload: JobUpdate,
    company_user: dict = Depends(require_company),
) -> dict:
    job = store.jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")
    if job["company_id"] != company_user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only update your own job postings",
        )

    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        if field == "required_skills" and value is not None:
            job[field] = [s.strip() for s in value if s.strip()]
        elif isinstance(value, str):
            job[field] = value.strip()
    job["updated_at"] = datetime.now(timezone.utc).isoformat()
    return job


# --- Referrals ---


@app.post("/api/referrals", response_model=ReferralResponse, status_code=status.HTTP_201_CREATED)
async def submit_referral(
    job_id: str = Form(...),
    candidate_name: str = Form(...),
    candidate_email: str = Form(...),
    referral_note: str = Form(...),
    resume_text: Optional[str] = Form(default=None),
    resume_file: Optional[UploadFile] = File(default=None),
    referrer_user: dict = Depends(require_referrer),
) -> dict:
    job = store.jobs.get(job_id)
    if not job:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Job not found")

    final_resume_text = (resume_text or "").strip()
    if resume_file is not None and resume_file.filename:
        raw_bytes = await resume_file.read()
        try:
            uploaded_text = raw_bytes.decode("utf-8").strip()
        except UnicodeDecodeError as exc:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Resume file must be a UTF-8 plain text (.txt) file",
            ) from exc
        if uploaded_text:
            final_resume_text = uploaded_text

    if len(final_resume_text) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide resume text or upload a non-empty .txt resume file",
        )
    if len(referral_note.strip()) < 10:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Referral note must be at least 10 characters",
        )

    return create_referral_record(
        job=job,
        referrer_user=referrer_user,
        candidate_name=candidate_name,
        candidate_email=candidate_email,
        resume_text=final_resume_text,
        referral_note=referral_note,
    )


@app.get("/api/referrals", response_model=list[ReferralResponse])
def list_referrals(
    job_id: Optional[str] = None,
    current_user: dict = Depends(get_current_user),
) -> list[dict]:
    referrals = list(store.referrals.values())
    if current_user["role"] == "company":
        referrals = [r for r in referrals if r["company_id"] == current_user["id"]]
    else:
        referrals = [r for r in referrals if r["referrer_id"] == current_user["id"]]

    if job_id:
        referrals = [r for r in referrals if r["job_id"] == job_id]

    return sorted(referrals, key=lambda r: r["created_at"], reverse=True)
