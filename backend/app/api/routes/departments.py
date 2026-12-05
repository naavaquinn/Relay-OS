from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.permissions import require_admin
from app.models import Department, User
from app.schemas.department import (
    DepartmentCreate,
    DepartmentResponse,
    DepartmentUpdate,
)


router = APIRouter(prefix="/departments", tags=["Departments"])


@router.post(
    "",
    response_model=DepartmentResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_department(
    data: DepartmentCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing = db.scalar(
        select(Department).where(
            Department.organization_id == current_user.organization_id,
            Department.name == data.name,
        )
    )

    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="This department already exists.",
        )

    department = Department(
        organization_id=current_user.organization_id,
        name=data.name,
        description=data.description,
    )

    try:
        db.add(department)
        db.commit()
        db.refresh(department)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A department with this name already exists.",
        )

    return department


@router.get(
    "",
    response_model=list[DepartmentResponse],
)
def list_departments(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return db.scalars(
        select(Department)
        .where(
            Department.organization_id == current_user.organization_id
        )
        .order_by(Department.name)
    ).all()


@router.get(
    "/{department_id}",
    response_model=DepartmentResponse,
)
def get_department(
    department_id: UUID,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    department = db.scalar(
        select(Department).where(
            Department.id == department_id,
            Department.organization_id == current_user.organization_id,
        )
    )

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    return department


@router.patch(
    "/{department_id}",
    response_model=DepartmentResponse,
)
def update_department(
    department_id: UUID,
    data: DepartmentUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    department = db.scalar(
        select(Department).where(
            Department.id == department_id,
            Department.organization_id == current_user.organization_id,
        )
    )

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    updates = data.model_dump(exclude_unset=True)

    if "name" in updates and updates["name"] is not None:
        existing = db.scalar(
            select(Department).where(
                Department.organization_id == current_user.organization_id,
                Department.name == updates["name"],
                Department.id != department_id,
            )
        )

        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="A department with this name already exists.",
            )

    for field, value in updates.items():
        setattr(department, field, value)

    try:
        db.commit()
        db.refresh(department)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Department update conflicts with existing data.",
        )

    return department


@router.delete(
    "/{department_id}",
    status_code=status.HTTP_204_NO_CONTENT,
)
def delete_department(
    department_id: UUID,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    department = db.scalar(
        select(Department).where(
            Department.id == department_id,
            Department.organization_id == current_user.organization_id,
        )
    )

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Department not found.",
        )

    db.delete(department)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
