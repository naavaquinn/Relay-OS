import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from ...core.database import get_db
from ...core.dependencies import get_current_user
from ...core.permissions import require_roles
from ...models.customer import Customer
from ...models.service_request import ServiceRequest
from ...models.user import User
from ...schemas.service_request import (
    ServiceRequestCreate,
    ServiceRequestResponse,
    ServiceRequestUpdate,
)

router = APIRouter(
    prefix="/requests",
    tags=["Requests"],
    dependencies=[Depends(get_current_user)],
)


def validate_links(
    db: Session,
    organization_id: uuid.UUID,
    customer_id: uuid.UUID | None,
    assigned_to_id: uuid.UUID | None,
) -> None:
    if customer_id is not None:
        customer = db.scalar(
            select(Customer).where(
                Customer.id == customer_id,
                Customer.organization_id == organization_id,
                Customer.is_active.is_(True),
            )
        )
        if not customer:
            raise HTTPException(400, "Customer not found in this company.")

    if assigned_to_id is not None:
        employee = db.scalar(
            select(User).where(
                User.id == assigned_to_id,
                User.organization_id == organization_id,
                User.is_active.is_(True),
            )
        )
        if not employee:
            raise HTTPException(400, "Assignee not found in this company.")


@router.post(
    "",
    response_model=ServiceRequestResponse,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_roles("admin", "manager"))],
)
def create_request(
    payload: ServiceRequestCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    validate_links(
        db, current_user.organization_id, payload.customer_id, payload.assigned_to_id
    )
    record = ServiceRequest(
        organization_id=current_user.organization_id,
        created_by_id=current_user.id,
        reference=f"REQ-{uuid.uuid4().hex[:10].upper()}",
        **payload.model_dump(),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.get("", response_model=list[ServiceRequestResponse])
def list_requests(
    request_status: str | None = Query(default=None, alias="status"),
    priority: str | None = None,
    search: str | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = select(ServiceRequest).where(
        ServiceRequest.organization_id == current_user.organization_id
    )

    if current_user.role == "employee":
        query = query.where(ServiceRequest.assigned_to_id == current_user.id)
    if request_status:
        query = query.where(ServiceRequest.status == request_status)
    if priority:
        query = query.where(ServiceRequest.priority == priority)
    if search:
        term = f"%{search.strip()}%"
        query = query.where(
            or_(
                ServiceRequest.title.ilike(term),
                ServiceRequest.reference.ilike(term),
                ServiceRequest.description.ilike(term),
            )
        )

    return db.scalars(query.order_by(ServiceRequest.created_at.desc())).all()


@router.get("/{request_id}", response_model=ServiceRequestResponse)
def get_request(
    request_id: uuid.UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    record = db.scalar(
        select(ServiceRequest).where(
            ServiceRequest.id == request_id,
            ServiceRequest.organization_id == current_user.organization_id,
        )
    )
    if not record or (
        current_user.role == "employee"
        and record.assigned_to_id != current_user.id
    ):
        raise HTTPException(404, "Request not found.")
    return record


@router.patch(
    "/{request_id}",
    response_model=ServiceRequestResponse,
    dependencies=[Depends(require_roles("admin", "manager"))],
)
def update_request(
    request_id: uuid.UUID,
    payload: ServiceRequestUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    record = db.scalar(
        select(ServiceRequest).where(
            ServiceRequest.id == request_id,
            ServiceRequest.organization_id == current_user.organization_id,
        )
    )
    if not record:
        raise HTTPException(404, "Request not found.")

    changes = payload.model_dump(exclude_unset=True)
    validate_links(
        db,
        current_user.organization_id,
        changes.get("customer_id", record.customer_id),
        changes.get("assigned_to_id", record.assigned_to_id),
    )
    for key, value in changes.items():
        setattr(record, key, value)

    db.commit()
    db.refresh(record)
    return record
