from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.api.router import api_router
from app.core.config import settings


@asynccontextmanager
async def lifespan(app: FastAPI):
    print(f"{settings.APP_NAME} is starting...")
    yield
    print(f"{settings.APP_NAME} is shutting down...")


app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Intelligent Business Operations and Workflow Orchestration Platform"
    ),
    version=settings.APP_VERSION,
    debug=settings.DEBUG,
    lifespan=lifespan,
)

app.include_router(api_router)


@app.get("/", tags=["Root"])
async def root():
    return {
        "application": settings.APP_NAME,
        "message": "Welcome to RelayOS API",
        "documentation": "/docs",
        "api_version": settings.APP_VERSION,
    }
