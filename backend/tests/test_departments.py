from uuid import uuid4

import pytest
from pydantic import ValidationError

from app.schemas.department import DepartmentCreate, DepartmentUpdate


def test_department_name_is_normalized():
    department = DepartmentCreate(
        name="  Engineering  ",
        description="Technology department",
    )

    assert department.name == "Engineering"


def test_department_name_must_not_be_too_short():
    with pytest.raises(ValidationError):
        DepartmentCreate(name=" ")


def test_department_update_accepts_partial_data():
    update = DepartmentUpdate(description="Updated description")

    assert update.model_dump(exclude_unset=True) == {
        "description": "Updated description"
    }


def test_department_response_uses_uuid():
    department_id = uuid4()
    organization_id = uuid4()

    from app.schemas.department import DepartmentResponse

    response = DepartmentResponse(
        id=department_id,
        organization_id=organization_id,
        name="Engineering",
        description=None,
    )

    assert response.id == department_id
    assert response.organization_id == organization_id
