"""Authentication & RBAC User Management Router."""

from datetime import datetime, timezone
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.security import ROLES, create_access_token, get_current_user, hash_password, require_roles, verify_password
from app.db.database import get_db, log_audit

router = APIRouter(prefix="/api/auth", tags=["Authentication & RBAC"])


class RegisterRequest(BaseModel):
    email: str = Field(..., min_length=4)
    full_name: str = Field(..., min_length=2)
    password: str = Field(..., min_length=6)
    role: str = Field(default="analyst")
    department: str = Field(default="Supply Chain")


class LoginRequest(BaseModel):
    email: str
    password: str


class RoleUpdateRequest(BaseModel):
    role: str


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(req: RegisterRequest):
    if req.role not in ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of {ROLES}")
    now = datetime.now(timezone.utc).isoformat()
    with get_db() as conn:
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (req.email.lower(),)).fetchone()
        if existing:
            raise HTTPException(status_code=409, detail="Email already registered")
        conn.execute(
            "INSERT INTO users (email, full_name, password_hash, role, department, created_at) VALUES (?, ?, ?, ?, ?, ?)",
            (req.email.lower(), req.full_name, hash_password(req.password), req.role, req.department, now),
        )
    log_audit(req.email.lower(), req.role, "USER_REGISTER", "auth/users", {"department": req.department})
    token = create_access_token({"sub": req.email.lower(), "name": req.full_name, "role": req.role, "department": req.department})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {"email": req.email.lower(), "full_name": req.full_name, "role": req.role, "department": req.department},
    }


@router.post("/login")
def login(req: LoginRequest):
    with get_db() as conn:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (req.email.lower(),)).fetchone()
    if not user or not verify_password(req.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    log_audit(user["email"], user["role"], "USER_LOGIN", "auth/login")
    token = create_access_token(
        {"sub": user["email"], "name": user["full_name"], "role": user["role"], "department": user["department"]}
    )
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user["role"],
            "department": user["department"],
        },
    }


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return user


@router.get("/users")
def list_users(user: dict = Depends(require_roles("admin", "executive"))):
    with get_db() as conn:
        rows = conn.execute("SELECT id, email, full_name, role, department, created_at FROM users ORDER BY id").fetchall()
    return [dict(r) for r in rows]


@router.patch("/users/{email}/role")
def update_user_role(email: str, req: RoleUpdateRequest, user: dict = Depends(require_roles("admin"))):
    if req.role not in ROLES:
        raise HTTPException(status_code=400, detail=f"Invalid role. Must be one of {ROLES}")
    with get_db() as conn:
        cur = conn.execute("UPDATE users SET role = ? WHERE email = ?", (req.role, email.lower()))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="User not found")
    log_audit(user["sub"], user["role"], "ROLE_UPDATE", f"users/{email}", {"new_role": req.role})
    return {"status": "updated", "email": email.lower(), "role": req.role}
