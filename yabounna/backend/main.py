import os

import httpx
from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import ContactMessage, engine, get_db
from routers.programs import router as programs_router
from routers.universities import router as universities_router
from schemas import ContactForm, ContactMessageOut
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

limiter = Limiter(key_func=get_remote_address)
app = FastAPI()
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "")],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
    allow_credentials=True,
)

app.include_router(universities_router)
app.include_router(programs_router)


@app.get("/")
def read_root():
    return {"message": "Kharita backend is running"}


@app.get("/health/db")
def check_db():
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
    return {"database": "connected"}


@app.post("/contact", status_code=201)
@limiter.limit("10/hour")
def create_contact(request: Request, form: ContactForm, db: Session = Depends(get_db)):
    new_message = ContactMessage(
        name=form.name,
        email=form.email,
        message=form.message,
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    return {"id": new_message.id, "status": "received"}


@app.get("/contact", response_model=list[ContactMessageOut])
async def list_contacts(authorization: str | None = Header(default=None), db: Session = Depends(get_db)):
    async with httpx.AsyncClient() as client:
        res = await client.get(f"{os.getenv('PRIVATE_AUTH_API_URL')}/api/auth/validate",
                               headers={"Authorization": authorization or ""})
    user = res.json().get("user") or {}

    if user.get("role") not in ("ADMIN", "SUPERADMIN"):
        raise HTTPException(status_code=403, detail="Admins only")

    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()