from app.api.routes import requests
from fastapi import APIRouter

from app.api.routes import (
    auth,
    customers,
    departments,
    employees,
    health,
    users,
    tasks,
)


api_router = APIRouter(prefix="/api/v1")

api_router.include_router(health.router)
api_router.include_router(auth.router)
api_router.include_router(users.router)
api_router.include_router(departments.router)
api_router.include_router(employees.router)
api_router.include_router(customers.router)

api_router.include_router(tasks.router)

api_router.include_router(requests.router)
