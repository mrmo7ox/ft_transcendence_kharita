import os

import httpx
from fastapi import UploadFile

UPLOADER_API_URL = (os.getenv("PRIVATE_UPLOADER_API_URL") or "").rstrip("/")
UPLOADER_KEY = os.getenv("PRIVATE_UPLOADER_KEY", "")


async def upload_image(image: UploadFile, upload_dir: str, lang: str) -> str | None:
    content = await image.read()
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{UPLOADER_API_URL}/uploader",
                params={"lang": lang},
                headers={"x-uploader-key": UPLOADER_KEY},
                data={"upload_dir": upload_dir},
                files={"image": (image.filename or "image", content, image.content_type or "application/octet-stream")},
            )
        data = response.json()
    except (httpx.HTTPError, ValueError):
        return None
    return data.get("path") if data.get("success") else None


async def delete_image(image_url: str, lang: str) -> None:
    try:
        async with httpx.AsyncClient(timeout=15) as client:
            await client.request(
                "DELETE",
                f"{UPLOADER_API_URL}/uploader",
                params={"lang": lang},
                headers={"x-uploader-key": UPLOADER_KEY},
                json={"image_url": image_url},
            )
    except httpx.HTTPError:
        pass