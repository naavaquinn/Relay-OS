import pytest
from pydantic import ValidationError

from app.schemas.auth import LoginRequest, RegisterRequest


def test_registration_normalizes_organization_slug_and_email():
    data = RegisterRequest(
        organization_name="Example Company",
        organization_slug="Example-Company",
        email="ADMIN@EXAMPLE.COM",
        password="SecurePassword123!",
        first_name="Jane",
        last_name="Doe",
    )

    assert data.organization_slug == "example-company"
    assert data.email == "admin@example.com"


def test_registration_rejects_invalid_slug():
    with pytest.raises(ValidationError):
        RegisterRequest(
            organization_name="Example Company",
            organization_slug="example company!",
            email="admin@example.com",
            password="SecurePassword123!",
            first_name="Jane",
            last_name="Doe",
        )


def test_registration_rejects_short_password():
    with pytest.raises(ValidationError):
        RegisterRequest(
            organization_name="Example Company",
            organization_slug="example-company",
            email="admin@example.com",
            password="short",
            first_name="Jane",
            last_name="Doe",
        )


def test_login_normalizes_email_and_slug():
    data = LoginRequest(
        organization_slug="EXAMPLE-COMPANY",
        email="ADMIN@EXAMPLE.COM",
        password="SecurePassword123!",
    )

    assert data.organization_slug == "example-company"
    assert data.email == "admin@example.com"
