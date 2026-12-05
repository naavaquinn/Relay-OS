from fastapi import Depends, HTTPException, status

from app.core.dependencies import get_current_user
from app.models import User


def require_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    """Allow access only to active organisation administrators."""

    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator permissions required.",
        )

    return current_user
