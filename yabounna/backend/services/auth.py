import logging
import os

import httpx

logger = logging.getLogger(__name__)


async def get_user_id(authorization: str | None, lang: str) -> str | None:
    if not authorization or not authorization.lower().startswith("bearer "):
        return None

    auth_url = os.getenv("PRIVATE_AUTH_API_URL", "")
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            res = await client.get(
                f"{auth_url}/api/auth/validate",
                params={"locale": lang},
                headers={"Authorization": authorization},
            )
        data = res.json()
    except (httpx.HTTPError, ValueError) as error:
        logger.warning("Auth: validation failed: %s", error)
        return None

    if res.status_code != 200 or not data.get("valid"):
        return None
    return (data.get("user") or {}).get("id")