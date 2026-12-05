import pytest
from pydantic import ValidationError

from app.schemas.employee import EmployeeCreate, EmployeeUpdate


def test_employee_creation_normalizes_data():
    employee = EmployeeCreate(
        email="EMPLOYEE@EXAMPLE.COM",
        password="SecurePassword2026!",
        first_name=" Jane ",
        last_name=" Doe ",
        skills=["Python", " NLP ", "Python"],
    )

    assert employee.email == "employee@example.com"
    assert employee.first_name == "Jane"
    assert employee.last_name == "Doe"
    assert employee.skills == ["python", "nlp"]


def test_employee_cannot_be_created_as_admin():
    with pytest.raises(ValidationError):
        EmployeeCreate(
            email="admin@example.com",
            password="SecurePassword2026!",
            first_name="Jane",
            last_name="Doe",
            role="admin",
        )


def test_employee_password_must_be_long_enough():
    with pytest.raises(ValidationError):
        EmployeeCreate(
            email="employee@example.com",
            password="short",
            first_name="Jane",
            last_name="Doe",
        )


def test_employee_task_capacity_must_be_positive():
    with pytest.raises(ValidationError):
        EmployeeCreate(
            email="employee@example.com",
            password="SecurePassword2026!",
            first_name="Jane",
            last_name="Doe",
            max_active_tasks=0,
        )


def test_employee_update_supports_partial_changes():
    update = EmployeeUpdate(
        skills=["Python", "Machine Learning"]
    )

    assert update.model_dump(exclude_unset=True) == {
        "skills": ["python", "machine learning"]
    }


def test_employee_update_cannot_promote_to_admin():
    with pytest.raises(ValidationError):
        EmployeeUpdate(role="admin")
