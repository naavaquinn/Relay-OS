from typing import Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    field_validator,
)

from app.schemas.auth import UserResponse


class EmployeeCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    first_name: str = Field(min_length=1, max_length=100)
    last_name: str = Field(min_length=1, max_length=100)

    role: Literal["employee", "manager"] = "employee"

    department_id: UUID | None = None
    job_title: str | None = Field(default=None, max_length=120)

    skills: list[str] = Field(default_factory=list)
    max_active_tasks: int = Field(default=10, ge=1, le=100)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("first_name", "last_name")
    @classmethod
    def normalize_names(cls, value: str) -> str:
        value = value.strip()

        if not value:
            raise ValueError("Name cannot be empty.")

        return value

    @field_validator("job_title")
    @classmethod
    def normalize_job_title(cls, value: str | None) -> str | None:
        return value.strip() if value else value

    @field_validator("skills")
    @classmethod
    def normalize_skills(cls, value: list[str]) -> list[str]:
        return list(dict.fromkeys(
            skill.strip().lower()
            for skill in value
            if skill.strip()
        ))


class EmployeeUpdate(BaseModel):
    first_name: str | None = Field(default=None, max_length=100)
    last_name: str | None = Field(default=None, max_length=100)

    role: Literal["employee", "manager"] | None = None

    department_id: UUID | None = None
    job_title: str | None = Field(default=None, max_length=120)

    skills: list[str] | None = None
    max_active_tasks: int | None = Field(default=None, ge=1, le=100)

    @field_validator("first_name", "last_name")
    @classmethod
    def normalize_names(cls, value: str | None) -> str | None:
        if value is None:
            return value

        value = value.strip()

        if not value:
            raise ValueError("Name cannot be empty.")

        return value

    @field_validator("job_title")
    @classmethod
    def normalize_job_title(cls, value: str | None) -> str | None:
        return value.strip() if value else value

    @field_validator("skills")
    @classmethod
    def normalize_skills(
        cls,
        value: list[str] | None,
    ) -> list[str] | None:
        if value is None:
            return value

        return list(dict.fromkeys(
            skill.strip().lower()
            for skill in value
            if skill.strip()
        ))


class EmployeeProfileResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    department_id: UUID | None
    job_title: str | None
    skills: list[str]
    max_active_tasks: int


class EmployeeResponse(UserResponse):
    employee_profile: EmployeeProfileResponse | None = None
