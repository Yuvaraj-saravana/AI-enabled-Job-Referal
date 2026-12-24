from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field


UserRole = Literal["referrer", "company"]


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=4, max_length=100)
    role: UserRole
    company_name: Optional[str] = Field(default=None, max_length=100)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserPublic(BaseModel):
    id: str
    name: str
    email: str
    role: UserRole
    company_name: Optional[str] = None


class AuthResponse(BaseModel):
    token: str
    user: UserPublic


class JobCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=150)
    department: str = Field(..., min_length=2, max_length=100)
    description: str = Field(..., min_length=10)
    required_skills: list[str] = Field(..., min_length=1)
    location: str = Field(..., min_length=2, max_length=120)
    application_deadline: str = Field(..., min_length=4, max_length=40)


class JobUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=150)
    department: Optional[str] = Field(default=None, min_length=2, max_length=100)
    description: Optional[str] = Field(default=None, min_length=10)
    required_skills: Optional[list[str]] = None
    location: Optional[str] = Field(default=None, min_length=2, max_length=120)
    application_deadline: Optional[str] = Field(default=None, min_length=4, max_length=40)


class JobResponse(BaseModel):
    id: str
    company_id: str
    company_name: str
    title: str
    department: str
    description: str
    required_skills: list[str]
    location: str
    application_deadline: str
    created_at: str
    updated_at: str


class ReferralCreate(BaseModel):
    job_id: str
    candidate_name: str = Field(..., min_length=2, max_length=120)
    candidate_email: EmailStr
    resume_text: str = Field(..., min_length=10)
    referral_note: str = Field(..., min_length=10)


class ReferralResponse(BaseModel):
    id: str
    job_id: str
    job_title: str
    job_department: str
    job_required_skills: list[str]
    company_id: str
    referrer_id: str
    referrer_name: str
    referrer_email: str
    candidate_name: str
    candidate_email: str
    resume_text: str
    referral_note: str
    summarized_note: str
    extracted_skills: list[str]
    matched_skills: list[str]
    missing_skills: list[str]
    match_score: int
    created_at: str
