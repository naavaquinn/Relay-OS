from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.core.permissions import require_roles
from app.models import Task, User
from app.schemas.task import TaskCreate, TaskResponse, TaskStatusUpdate


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"],
    dependencies=[Depends(get_current_user)],
)


def get_company_task(
    task_id: UUID,
    organization_id: UUID,
    db: Session,
) -> Task:
    task = db.scalar(
        select(Task).where(
            Task.id == task_id,
            Task.organization_id == organization_id,
        )
    )

    if task is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Task not found.",
        )

    return task


@router.post(
    "",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_task(
    data: TaskCreate,
    current_user: User = Depends(require_roles("admin", "manager")),
    db: Session = Depends(get_db),
):
    assignee = db.scalar(
        select(User).where(
            User.id == data.assigned_to_id,
            User.organization_id == current_user.organization_id,
            User.is_active.is_(True),
            User.role.in_(["employee", "manager"]),
        )
    )

    if assignee is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Assignee must be an active employee or manager in your company.",
        )

    task = Task(
        organization_id=current_user.organization_id,
        assigned_to_id=assignee.id,
        created_by_id=current_user.id,
        title=data.title,
        description=data.description,
        priority=data.priority,
        due_at=data.due_at,
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    return task


@router.get("", response_model=list[TaskResponse])
def list_tasks(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = select(Task).where(
        Task.organization_id == current_user.organization_id
    )

    if current_user.role not in ("admin", "manager"):
        query = query.where(Task.assigned_to_id == current_user.id)

    return db.scalars(query.order_by(Task.created_at.desc())).all()


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(
    task_id: UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = get_company_task(task_id, current_user.organization_id, db)

    if current_user.role not in ("admin", "manager"):
        if task.assigned_to_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found.",
            )

    return task


@router.patch("/{task_id}/status", response_model=TaskResponse)
def update_task_status(
    task_id: UUID,
    data: TaskStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    task = get_company_task(task_id, current_user.organization_id, db)

    if current_user.role not in ("admin", "manager"):
        if task.assigned_to_id != current_user.id:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Task not found.",
            )

    task.status = data.status
    db.commit()
    db.refresh(task)

    return task
