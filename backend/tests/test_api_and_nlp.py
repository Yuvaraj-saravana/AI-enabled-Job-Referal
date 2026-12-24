"""Tests for local NLP module and FastAPI referral platform endpoints."""

from fastapi.testclient import TestClient

from app.main import app
from app.nlp import extract_skills, summarize_referral_note
from app.store import seed_demo_data

client = TestClient(app)


def setup_function() -> None:
    seed_demo_data()


def test_summarize_referral_note_condenses_to_two_sentences() -> None:
    note = (
        "I worked with Maya for four years on the payments infrastructure team. "
        "She led the migration from a monolith to FastAPI microservices and cut latency by 40%. "
        "She also organized weekly tech talks for the engineering org. "
        "I strongly recommend hiring her for any senior backend role."
    )
    summary = summarize_referral_note(note, max_sentences=2)
    assert summary
    assert len(summary) < len(note)
    # Should contain at most 2 sentences
    assert summary.count(".") <= 2


def test_extract_skills_matches_canonical_and_job_skills() -> None:
    resume = (
        "Senior Engineer skilled in React.js, TS, Python, FastAPI, Postgres, "
        "Docker, and AWS. Familiar with CI/CD and GraphQL."
    )
    result = extract_skills(
        resume, required_skills=["React", "TypeScript", "Python", "Kubernetes"]
    )
    assert "React" in result["extracted_skills"]
    assert "TypeScript" in result["extracted_skills"]
    assert "Python" in result["extracted_skills"]
    assert "PostgreSQL" in result["extracted_skills"]
    assert set(result["matched_skills"]) == {"React", "TypeScript", "Python"}
    assert result["missing_skills"] == ["Kubernetes"]
    assert result["match_score"] == 75


def test_demo_login_and_company_dashboard_flow() -> None:
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "hr@technova.io", "password": "demo123"},
    )
    assert login_resp.status_code == 200
    token = login_resp.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    jobs_resp = client.get("/api/jobs?mine=true", headers=headers)
    assert jobs_resp.status_code == 200
    assert len(jobs_resp.json()) >= 2

    referrals_resp = client.get("/api/referrals", headers=headers)
    assert referrals_resp.status_code == 200
    referrals = referrals_resp.json()
    assert len(referrals) >= 2
    assert referrals[0]["summarized_note"]
    assert len(referrals[0]["extracted_skills"]) > 0


def test_referrer_can_submit_referral_with_txt_upload() -> None:
    login_resp = client.post(
        "/api/auth/login",
        json={"email": "alex@network.dev", "password": "demo123"},
    )
    assert login_resp.status_code == 200
    token = login_resp.json()["token"]
    headers = {"Authorization": f"Bearer {token}"}

    jobs_resp = client.get("/api/jobs", headers=headers)
    job_id = jobs_resp.json()[0]["id"]

    resume_bytes = (
        b"Elena Vance - Software Engineer\n"
        b"Skills: React, TypeScript, Python, FastAPI, PostgreSQL, Docker, AWS.\n"
        b"Built scalable SaaS APIs and frontend dashboards."
    )
    submit_resp = client.post(
        "/api/referrals",
        headers=headers,
        data={
            "job_id": job_id,
            "candidate_name": "Elena Vance",
            "candidate_email": "elena.vance@example.com",
            "referral_note": (
                "Elena is an exceptional engineer who delivered our billing portal. "
                "She has 5 years of production experience with React and FastAPI. "
                "I highly recommend her for this role."
            ),
        },
        files={"resume_file": ("elena_resume.txt", resume_bytes, "text/plain")},
    )
    assert submit_resp.status_code == 201
    body = submit_resp.json()
    assert body["candidate_name"] == "Elena Vance"
    assert body["summarized_note"]
    assert "React" in body["extracted_skills"]
    assert "FastAPI" in body["extracted_skills"]
