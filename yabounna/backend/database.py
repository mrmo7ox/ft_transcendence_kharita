import enum
import os

from dotenv import load_dotenv
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    Numeric,
    String,
    Text,
    create_engine,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ENUM, UUID
from sqlalchemy.orm import declarative_base, relationship, sessionmaker


load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set")


engine = create_engine(DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


class UniversityType(str, enum.Enum):
    PUBLIC = "PUBLIC"
    SEMI_PUBLIC = "SEMI_PUBLIC"
    PRIVATE = "PRIVATE"


class Locale(str, enum.Enum):
    EN = "EN"
    FR = "FR"
    AR = "AR"


class UserRole(str, enum.Enum):
    SUPERADMIN = "SUPERADMIN"
    ADMIN = "ADMIN"
    USER = "USER"


class NotificationCategory(str, enum.Enum):
    USER_ADD_UNIVERSITY = "USER_ADD_UNIVERSITY"
    USER_ADD_PROGRAM = "USER_ADD_PROGRAM"
    USER_REPORT_ISSUE = "USER_REPORT_ISSUE"
    ADMIN_APPROVE_UNIVERSITY = "ADMIN_APPROVE_UNIVERSITY"
    ADMIN_DECLINE_UNIVERSITY = "ADMIN_DECLINE_UNIVERSITY"
    ADMIN_APPROVE_PROGRAM = "ADMIN_APPROVE_PROGRAM"
    ADMIN_DECLINE_PROGRAM = "ADMIN_DECLINE_PROGRAM"


university_type_enum = ENUM(UniversityType, name="university_type", create_type=False)
locale_enum = ENUM(Locale, name="locale_type", create_type=False)
user_role_enum = ENUM(UserRole, name="user_type", create_type=False)
notification_category_enum = ENUM(
    NotificationCategory, name="notification_category", create_type=False
)


class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    message = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class User(Base):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True)
    role = Column(user_role_enum, nullable=False)


class City(Base):
    __tablename__ = "cities"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    translations = relationship("CityTranslation", back_populates="city")


class CityTranslation(Base):
    __tablename__ = "city_translations"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    city_id = Column(UUID(as_uuid=True), ForeignKey("cities.id"), nullable=False)
    locale = Column(locale_enum, nullable=False)
    name = Column(String, nullable=False)
    region = Column(String)

    city = relationship("City", back_populates="translations")


class University(Base):
    __tablename__ = "universities"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    type = Column(university_type_enum, nullable=False)
    is_approved = Column(Boolean, nullable=False, server_default=text("false"))
    internat_available = Column(Boolean, nullable=False, server_default=text("false"))
    bourse_available = Column(Boolean, nullable=False, server_default=text("false"))
    abbreviation = Column("abreviation", Text, unique=True)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    translations = relationship("UniversityTranslation", back_populates="university")
    locations = relationship("UniversityLocation", back_populates="university")


class UniversityTranslation(Base):
    __tablename__ = "university_translations"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    university_id = Column(UUID(as_uuid=True), ForeignKey("universities.id"), nullable=False)
    locale = Column(locale_enum, nullable=False)
    name = Column(String, nullable=False)
    description = Column(Text)

    university = relationship("University", back_populates="translations")


class UniversityLocation(Base):
    __tablename__ = "university_locations"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    university_id = Column(UUID(as_uuid=True), ForeignKey("universities.id"), nullable=False)
    city_id = Column(UUID(as_uuid=True), ForeignKey("cities.id"), nullable=False)
    address = Column(Text)
    website = Column(Text)
    longitude = Column(Numeric(9, 6))
    latitude = Column(Numeric(9, 6))
    image_url = Column(Text)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())
    updated_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())

    university = relationship("University", back_populates="locations")
    city = relationship("City")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(UUID(as_uuid=True), primary_key=True, server_default=text("gen_random_uuid()"))
    receiver_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"))
    category = Column(notification_category_enum, nullable=False)
    title = Column(String, nullable=False)
    message = Column(Text)
    admin_message = Column(Text)
    is_read = Column(Boolean, nullable=False, server_default=text("false"))
    is_actioned = Column(Boolean, nullable=False, server_default=text("false"))
    action_url = Column(Text)
    created_at = Column(DateTime(timezone=True), nullable=False, server_default=func.now())


def get_db():
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()