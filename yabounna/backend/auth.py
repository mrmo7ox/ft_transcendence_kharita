import os
import uuid

import httpx
from fastapi import Depends, HTTPException, Query
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel


AUTH_API_URL = os.getenv("PRIVATE_AUTH_API_URL")

bearer_scheme = HTTPBearer(auto_error=False)


class CurrentUser(BaseModel):

    id: uuid.UUID
    role: str


async def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    lang: str = Query(default="en", pattern="^(en|fr|ar)$"),
) -> CurrentUser:

    if credentials is None:
        raise HTTPException(status_code=401, detail="No token provided")

    if not AUTH_API_URL:
        raise HTTPException(status_code=500, detail="PRIVATE_AUTH_API_URL is not configured")

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(
                f"{AUTH_API_URL}/api/auth/validate",
                params={"locale": lang},
                headers={"Authorization": f"Bearer {credentials.credentials}"},
            )
    except httpx.RequestError:
        raise HTTPException(status_code=503, detail="Authentication service unavailable")

    try:
        data = response.json()
    except ValueError:
        data = {}

    if response.status_code != 200 or not data.get("valid"):
        raise HTTPException(
            status_code=401,
            detail=data.get("error") or "Invalid or expired token",
        )

    return CurrentUser(**data["user"])


def require_admin(user: CurrentUser = Depends(get_current_user)) -> CurrentUser:
    if user.role not in ("ADMIN", "SUPERADMIN"):
        raise HTTPException(status_code=403, detail="Admin access required")
    return user


async def get_current_user_optional(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    lang: str = Query(default="en", pattern="^(en|fr|ar)$"),
) -> CurrentUser | None:
    if credentials is None:
        return None
    return await get_current_user(credentials, lang)