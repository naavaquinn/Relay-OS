from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ServiceRequestCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    description: str | None = Field(default=None, max_length=10000)
    customer_id: UUID | None = None
    assigned_to_id: UUID | None = None
    priority: Literal["low", "medium", "high", "urgent"] = "medium"

    @field_validator("title")
    @classmethod
    def clean_title(cls, value: str) -> str:
        return value.strip()


class ServiceRequestUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=180)
    description: str | None = Field(default=None, max_length=10000)
    customer_id: UUID | None = None
    assigned_to_id: UUID | None = None
    priority: Literal["low", "medium", "high", "urgent"] | None = None
    status: Literal["new", "triaged", "in_progress", "resolved", "closed"] | None = None


class ServiceRequestResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    organization_id: UUID
    customer_id: UUID | None
    assigned_to_id: UUID | None
    created_by_id: UUID
    reference: str
    title: str
    description: str | None
    status: str
    priority: str
    created_at: datetime
    updated_at: datetime
