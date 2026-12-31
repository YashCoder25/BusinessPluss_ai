import re

from pydantic import BaseModel, EmailStr, Field, field_validator

USERNAME_RE = re.compile(r"^[A-Za-z0-9_.-]{3,30}$")


class RegisterIn(BaseModel):
    company_name: str = Field(min_length=2, max_length=60)
    username: str
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)

    @field_validator("company_name")
    @classmethod
    def clean_company(cls, v: str) -> str:
        v = v.strip()
        if not re.search(r"[A-Za-z0-9]", v):
            raise ValueError("Company name must contain letters or numbers")
        return v

    @field_validator("username")
    @classmethod
    def clean_username(cls, v: str) -> str:
        v = v.strip()
        if not USERNAME_RE.match(v):
            raise ValueError("Username: 3-30 chars, letters, numbers, . _ - only")
        return v


class LoginIn(BaseModel):
    username: str = Field(min_length=1)
    password: str = Field(min_length=1)


class CompanyOut(BaseModel):
    company_name: str
    table_name: str
    username: str
    email: EmailStr
    created_at: str


class AuthOut(BaseModel):
    token: str
    company: CompanyOut


class UploadOut(BaseModel):
    dataset_id: str | None = None
    template_id: str | None = None
    template_warnings: list[str] = []
    id: int
    original_filename: str
    stored_filename: str
    file_path: str
    size_bytes: int
    uploaded_at: str
