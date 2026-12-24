"""In-memory data store and demo data seeding."""

from datetime import datetime, timezone
import hashlib
import uuid

from app.nlp import extract_skills, summarize_referral_note


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


class InMemoryStore:
    def __init__(self) -> None:
        self.users_by_id: dict[str, dict] = {}
        self.users_by_email: dict[str, dict] = {}
        self.sessions: dict[str, str] = {}  # token -> user_id
        self.jobs: dict[str, dict] = {}
        self.referrals: dict[str, dict] = {}

    def clear(self) -> None:
        self.users_by_id.clear()
        self.users_by_email.clear()
        self.sessions.clear()
        self.jobs.clear()
        self.referrals.clear()


store = InMemoryStore()


def create_user(
    name: str,
    email: str,
    password: str,
    role: str,
    company_name: str | None = None,
    user_id: str | None = None,
) -> dict:
    email_key = email.strip().lower()
    uid = user_id or f"usr_{uuid.uuid4().hex[:8]}"
    user = {
        "id": uid,
        "name": name.strip(),
        "email": email_key,
        "password_hash": hash_password(password),
        "role": role,
        "company_name": (company_name or name).strip() if role == "company" else None,
        "created_at": _now_iso(),
    }
    store.users_by_id[uid] = user
    store.users_by_email[email_key] = user
    return user


def create_job_record(
    company_user: dict,
    title: str,
    department: str,
    description: str,
    required_skills: list[str],
    location: str,
    application_deadline: str,
    job_id: str | None = None,
) -> dict:
    jid = job_id or f"job_{uuid.uuid4().hex[:8]}"
    now = _now_iso()
    job = {
        "id": jid,
        "company_id": company_user["id"],
        "company_name": company_user.get("company_name") or company_user["name"],
        "title": title.strip(),
        "department": department.strip(),
        "description": description.strip(),
        "required_skills": [s.strip() for s in required_skills if s.strip()],
        "location": location.strip(),
        "application_deadline": application_deadline.strip(),
        "created_at": now,
        "updated_at": now,
    }
    store.jobs[jid] = job
    return job


def create_referral_record(
    job: dict,
    referrer_user: dict,
    candidate_name: str,
    candidate_email: str,
    resume_text: str,
    referral_note: str,
    referral_id: str | None = None,
) -> dict:
    """Create a referral record enriched with local NLP summary and skill extraction."""
    rid = referral_id or f"ref_{uuid.uuid4().hex[:8]}"
    summarized_note = summarize_referral_note(referral_note, max_sentences=2)
    skill_analysis = extract_skills(resume_text, job["required_skills"])

    referral = {
        "id": rid,
        "job_id": job["id"],
        "job_title": job["title"],
        "job_department": job["department"],
        "job_required_skills": job["required_skills"],
        "company_id": job["company_id"],
        "referrer_id": referrer_user["id"],
        "referrer_name": referrer_user["name"],
        "referrer_email": referrer_user["email"],
        "candidate_name": candidate_name.strip(),
        "candidate_email": candidate_email.strip().lower(),
        "resume_text": resume_text.strip(),
        "referral_note": referral_note.strip(),
        "summarized_note": summarized_note,
        "extracted_skills": skill_analysis["extracted_skills"],
        "matched_skills": skill_analysis["matched_skills"],
        "missing_skills": skill_analysis["missing_skills"],
        "match_score": skill_analysis["match_score"],
        "created_at": _now_iso(),
    }
    store.referrals[rid] = referral
    return referral


def seed_demo_data() -> None:
    """Populate initial demo users, jobs, and AI-enriched referrals."""
    store.clear()

    company = create_user(
        name="TechNova Recruiting",
        email="hr@technova.io",
        password="demo123",
        role="company",
        company_name="TechNova AI",
        user_id="usr_company_demo",
    )
    referrer = create_user(
        name="Alex Rivera",
        email="alex@network.dev",
        password="demo123",
        role="referrer",
        user_id="usr_referrer_demo",
    )

    job_fullstack = create_job_record(
        company_user=company,
        title="Senior Full-Stack Engineer",
        department="Platform Engineering",
        description=(
            "Lead architecture and delivery of customer-facing web applications "
            "and scalable backend APIs powering our AI talent platform."
        ),
        required_skills=["React", "TypeScript", "Python", "FastAPI", "PostgreSQL", "Docker"],
        location="Remote (US / India)",
        application_deadline="2027-02-15",
        job_id="job_fullstack_demo",
    )

    job_ml = create_job_record(
        company_user=company,
        title="Applied NLP & ML Engineer",
        department="AI Research & Products",
        description=(
            "Design and productionize NLP pipelines for document summarization, "
            "entity extraction, and semantic candidate matching."
        ),
        required_skills=["Python", "NLP", "PyTorch", "FastAPI", "Docker", "AWS"],
        location="Bengaluru / Hybrid",
        application_deadline="2027-03-01",
        job_id="job_ml_demo",
    )

    create_referral_record(
        job=job_fullstack,
        referrer_user=referrer,
        candidate_name="Priya Sharma",
        candidate_email="priya.sharma@example.com",
        resume_text=(
            "Priya Sharma - Senior Software Engineer (6+ years experience)\n"
            "Summary: Full-stack engineer specializing in React, TypeScript, Tailwind CSS, "
            "Python, and FastAPI microservices.\n"
            "Experience:\n"
            "- Architected a high-throughput recruitment portal using React, TypeScript, "
            "FastAPI, and PostgreSQL serving 150k monthly users.\n"
            "- Containerized services with Docker and automated CI/CD pipelines on AWS.\n"
            "- Mentored 4 junior engineers and led weekly system design reviews."
        ),
        referral_note=(
            "I worked closely with Priya for three years at CloudScale where we built "
            "the core analytics dashboard together. She architected the React and FastAPI "
            "services from scratch and reduced API p95 latency by 45%. On top of her "
            "strong technical ownership, she is an empathetic mentor who elevates the "
            "whole team. I strongly recommend fast-tracking her for the Senior Full-Stack role."
        ),
        referral_id="ref_demo_1",
    )

    create_referral_record(
        job=job_ml,
        referrer_user=referrer,
        candidate_name="Daniel Kim",
        candidate_email="daniel.kim@example.com",
        resume_text=(
            "Daniel Kim - Machine Learning Engineer\n"
            "Core Skills: Python, PyTorch, NLP, spaCy, NLTK, Scikit-learn, Pandas, "
            "FastAPI, Docker, Git, REST APIs.\n"
            "Experience:\n"
            "- Built named-entity recognition and extractive summarization models in Python "
            "and PyTorch for enterprise legal documents.\n"
            "- Deployed inference endpoints via FastAPI and Docker."
        ),
        referral_note=(
            "Daniel was my teammate on the document intelligence team and delivered our "
            "production summarization pipeline ahead of schedule. He has deep hands-on "
            "expertise in NLP, PyTorch, and shipping clean FastAPI services. He adapts "
            "quickly to ambiguous requirements and collaborates seamlessly with product."
        ),
        referral_id="ref_demo_2",
    )
