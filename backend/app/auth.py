"""In-memory session token authentication helpers."""

from fastapi import Header, HTTPException, status

from app.store import store


def _public_user(user: dict) -> dict:
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "company_name": user.get("company_name"),
    }


def get_current_user(authorization: str | None = Header(default=None)) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or invalid Authorization header",
        )
    token = authorization.removeprefix("Bearer ").strip()
    user_id = store.sessions.get(token)
    if not user_id or user_id not in store.users_by_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token",
        )
    return store.users_by_id[user_id]


def require_company(authorization: str | None = Header(default=None)) -> dict:
    user = get_current_user(authorization)
    if user["role"] != "company":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Company role required for this action",
        )
    return user


def require_referrer(authorization: str | None = Header(default=None)) -> dict:
    user = get_current_user(authorization)
    if user["role"] != "referrer":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Referrer role required for this action",
        )
    return user
