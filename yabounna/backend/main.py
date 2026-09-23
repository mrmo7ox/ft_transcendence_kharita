from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from database import ContactMessage, SessionLocal


app = FastAPI(
    title="Kharita Backend",
    version="1.0.0",
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ContactForm(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    message: str = Field(min_length=1, max_length=5000)


@app.get("/")
def read_root():
    return {"message": "Kharita backend is running"}


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.post("/contact", status_code=status.HTTP_201_CREATED)
def create_contact_message(
    form: ContactForm,
    db: Session = Depends(get_db),
):
    new_message = ContactMessage(
        name=form.name.strip(),
        email=form.email,
        message=form.message.strip(),
    )

    try:
        db.add(new_message)
        db.commit()
        db.refresh(new_message)
    except SQLAlchemyError as e:
        db.rollback()
        print(f"[contact] database error: {e}")
        raise HTTPException(
            status_code=500,
            detail="Could not save the message",
        )

    return {
        "success": True,
        "id": str(new_message.id),
    }


@app.get("/contact")
def get_all_messages(db: Session = Depends(get_db)):
    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).all()

