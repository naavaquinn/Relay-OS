from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, selectinload

from app.core.database import get_db
from app.core.permissions import require_admin
from app.core.security import hash_password
from app.models import Department, EmployeeProfile, User
from app.schemas.employee import EmployeeCreate, EmployeeResponse, EmployeeUpdate


router = APIRouter(prefix="/employees", tags=["Employees"])


def get_organization_employee(
    employee_id: UUID,
    organization_id: UUID,
    db: Session,
) -> User:
    employee = db.scalar(
        select(User)
        .options(selectinload(User.employee_profile))
        .where(
            User.id == employee_id,
            User.organization_id == organization_id,
            User.role.in_(["employee", "manager"]),
        )
    )

    if employee is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Employee not found.",
        )

    return employee


def validate_department(
    department_id: UUID | None,
    organization_id: UUID,
    db: Session,
) -> None:
    if department_id is None:
        return

    department = db.scalar(
        select(Department).where(
            Department.id == department_id,
            Department.organization_id == organization_id,
        )
    )

    if department is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Department does not belong to this organization.",
        )


@router.post(
    "",
    response_model=EmployeeResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_employee(
    data: EmployeeCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    existing_user = db.scalar(
        select(User).where(
            User.organization_id == current_user.organization_id,
            User.email == data.email,
        )
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    validate_department(
        data.department_id,
        current_user.organization_id,
        db,
    )

    employee = User(
        organization_id=current_user.organization_id,
        email=data.email,
        hashed_password=hash_password(data.password),
        first_name=data.first_name,
        last_name=data.last_name,
        role=data.role,
    )

    try:
        db.add(employee)
        db.flush()

        profile = EmployeeProfile(
            user_id=employee.id,
            department_id=data.department_id,
            job_title=data.job_title,
            skills=data.skills,
            max_active_tasks=data.max_active_tasks,
        )

        db.add(profile)
        db.commit()

        db.refresh(employee)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Employee could not be created because of a data conflict.",
        )

    return get_organization_employee(
        employee.id,
        current_user.organization_id,
        db,
    )


@router.get(
    "",
    response_model=list[EmployeeResponse],
)
def list_employees(
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    employees = db.scalars(
        select(User)
        .options(selectinload(User.employee_profile))
        .where(
            User.organization_id == current_user.organization_id,
            User.role.in_(["employee", "manager"]),
        )
        .order_by(User.last_name, User.first_name)
    ).all()

    return employees


@router.get(
    "/{employee_id}",
    response_model=EmployeeResponse,
)
def get_employee(
    employee_id: UUID,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_organization_employee(
        employee_id,
        current_user.organization_id,
        db,
    )


@router.patch(
    "/{employee_id}",
    response_model=EmployeeResponse,
)
def update_employee(
    employee_id: UUID,
    data: EmployeeUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    employee = get_organization_employee(
        employee_id,
        current_user.organization_id,
        db,
    )

    updates = data.model_dump(exclude_unset=True)

    if "department_id" in updates:
        validate_department(
            updates["department_id"],
            current_user.organization_id,
            db,
        )

    profile_fields = {
        "department_id",
        "job_title",
        "skills",
        "max_active_tasks",
    }

    try:
        for field, value in updates.items():
            if field in profile_fields:
                if employee.employee_profile is None:
                    employee.employee_profile = EmployeeProfile(
                        user_id=employee.id
                    )

                setattr(employee.employee_profile, field, value)
            else:
                setattr(employee, field, value)

        db.commit()

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Employee update conflicts with existing data.",
        )

    return get_organization_employee(
        employee.id,
        current_user.organization_id,
        db,
    )


@router.post(
    "/{employee_id}/deactivate",
    status_code=status.HTTP_204_NO_CONTENT,
)
def deactivate_employee(
    employee_id: UUID,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    employee = get_organization_employee(
        employee_id,
        current_user.organization_id,
        db,
    )

    employee.is_active = False
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)
