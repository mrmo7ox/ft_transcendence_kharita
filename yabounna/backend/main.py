import os
from datetime import datetime

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from database import ContactMessage, get_db
from universities import router as universities_router


app = FastAPI(
    title="Kharita Backend",
    version="1.0.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


UPLOAD_DIR = "/usr/src/app/uploads"

os.makedirs(UPLOAD_DIR, exist_ok=True)


class ContactForm(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    message: str = Field(min_length=1, max_length=5000)


class ContactMessageOut(BaseModel):

    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    message: str
    created_at: datetime | None


@app.get("/")
def read_root():
    return {
        "message": "Kharita backend is running"
    }


@app.get("/health")
def health_check():
    return {
        "status": "ok"
    }


@app.post("/contact", status_code=201)
def create_contact_message(
    form: ContactForm,
    db: Session = Depends(get_db),
):
    new_message = ContactMessage(
        name=form.name,
        email=form.email,
        message=form.message,
    )

    try:
        db.add(new_message)
        db.commit()
        db.refresh(new_message)
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(status_code=500, detail="Could not save the message")

    return {
        "success": True,
        "id": new_message.id,
    }


@app.get("/contact", response_model=list[ContactMessageOut])
def get_all_messages(
    db: Session = Depends(get_db),
):
    messages = (
        db.query(ContactMessage)
        .order_by(ContactMessage.created_at.desc())
        .all()
    )

    return messages


app.include_router(universities_router)