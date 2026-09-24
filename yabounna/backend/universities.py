import os
import re
import uuid
from decimal import Decimal
from urllib.parse import unquote, urlparse

import httpx
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.exceptions import RequestValidationError
from pydantic import (
    BaseModel, ConfigDict, Field, HttpUrl, ValidationError, field_validator, model_validator,
)
from sqlalchemy.exc import IntegrityError, SQLAlchemyError
from sqlalchemy.orm import Session
from starlette.datastructures import UploadFile

from auth import CurrentUser, get_current_user_optional
from database import (
    City, CityTranslation, Locale, Notification, NotificationCategory,
    University, UniversityLocation, UniversityTranslation, UniversityType,
    User, UserRole, get_db,
)


router = APIRouter(tags=["universities"])

UPLOADER_API_URL = os.getenv("PRIVATE_UPLOADER_API_URL")

UNIVERSITY_IMAGES_DIR = "universities"

LANG_PATTERN = "^(en|fr|ar)$"


MESSAGES = {
    "en": {
        "invalidData": "The form data is missing or invalid",
        "abbreviationExists": "A university with this abbreviation already exists",
        "cityNotFound": "One of the selected cities does not exist",
        "imageUploadError": "The campus image could not be uploaded",
        "createError": "An error occurred while saving your proposal",
        "success": "Your proposal has been sent and is waiting for an admin's approval",
    },
    "fr": {
        "invalidData": "Les données du formulaire sont absentes ou invalides",
        "abbreviationExists": "Une université avec cette abréviation existe déjà",
        "cityNotFound": "Une des villes sélectionnées n'existe pas",
        "imageUploadError": "L'image du campus n'a pas pu être téléversée",
        "createError": "Une erreur est survenue lors de l'enregistrement de votre proposition",
        "success": "Votre proposition a été envoyée et attend la validation d'un administrateur",
    },
    "ar": {
        "invalidData": "بيانات النموذج مفقودة أو غير صالحة",
        "abbreviationExists": "توجد جامعة بهذا الاختصار بالفعل",
        "cityNotFound": "إحدى المدن المختارة غير موجودة",
        "imageUploadError": "تعذر رفع صورة الحرم الجامعي",
        "createError": "حدث خطأ أثناء حفظ اقتراحك",
        "success": "تم إرسال اقتراحك وهو في انتظار موافقة المسؤول",
    },
}


def to_locale(lang: str) -> Locale:
    return Locale(lang.upper())


SHORT_MAPS_HOSTS = {"maps.app.goo.gl", "goo.gl"}


def is_google_maps_host(host: str) -> bool:
    return host in SHORT_MAPS_HOSTS or host == "google.com" or host.endswith(".google.com")


class TranslationIn(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    name: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=2000)

    @field_validator("description", mode="after")
    @classmethod
    def empty_description_to_none(cls, value):
        return value or None


class CampusIn(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    cityId: uuid.UUID
    website: HttpUrl | None = None
    mapsLink: HttpUrl | None = None

    @field_validator("website", "mapsLink", mode="before")
    @classmethod
    def empty_to_none(cls, value):
        if isinstance(value, str) and value.strip() == "":
            return None
        return value

    @field_validator("mapsLink", mode="after")
    @classmethod
    def only_google_maps(cls, value):
        if value is not None and not is_google_maps_host(value.host or ""):
            raise ValueError("Only Google Maps links are accepted")
        return value


class UniversityProposal(BaseModel):

    model_config = ConfigDict(str_strip_whitespace=True)

    abbreviation: str = Field(min_length=2, max_length=20, pattern=r"^[A-Za-z0-9-]+$")
    type: UniversityType
    internatAvailable: bool = False
    bourseAvailable: bool = False
    translations: dict[Locale, TranslationIn]
    campuses: list[CampusIn] = Field(min_length=1, max_length=10)

    @field_validator("abbreviation")
    @classmethod
    def abbreviation_upper(cls, value: str) -> str:
        return value.upper()

    @model_validator(mode="after")
    def check_rules(self):
        missing = [locale.value for locale in Locale if locale not in self.translations]
        if missing:
            raise ValueError(f"Missing translations for: {', '.join(missing)}")

        city_ids = [c.cityId for c in self.campuses]
        if len(city_ids) != len(set(city_ids)):
            raise ValueError("Two campuses cannot be in the same city")

        return self


class CityOut(BaseModel):
    id: uuid.UUID
    name: str


@router.get("/cities", response_model=list[CityOut])
def list_cities(
    lang: str = Query(default="en", pattern=LANG_PATTERN),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(CityTranslation.city_id, CityTranslation.name)
        .filter(CityTranslation.locale == to_locale(lang))
        .order_by(CityTranslation.name)
        .all()
    )
    return [{"id": city_id, "name": name} for city_id, name in rows]


class ImageUploadError(Exception):

    def __init__(self, status_code: int, message: str | None):
        self.status_code = status_code
        self.message = message


async def upload_campus_image(file: UploadFile, lang: str) -> str:
    if not UPLOADER_API_URL:
        raise ImageUploadError(500, "PRIVATE_UPLOADER_API_URL is not configured")

    content = await file.read()
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(
                f"{UPLOADER_API_URL}/uploader",
                params={"lang": lang},
                data={"upload_dir": UNIVERSITY_IMAGES_DIR},
                files={"image": (file.filename, content, file.content_type)},
            )
    except httpx.RequestError:
        raise ImageUploadError(503, None)

    try:
        data = response.json()
    except ValueError:
        data = {}

    if response.status_code != 201 or not data.get("success"):
        status = 400 if response.status_code == 400 else 502
        raise ImageUploadError(status, data.get("message"))

    return data["path"]


async def delete_uploaded_images(urls: list[str], lang: str) -> None:
    if not UPLOADER_API_URL:
        return
    async with httpx.AsyncClient(timeout=10.0) as client:
        for url in urls:
            try:
                await client.request(
                    "DELETE", f"{UPLOADER_API_URL}/uploader",
                    params={"lang": lang}, json={"image_url": url},
                )
            except httpx.RequestError:
                pass


COORDINATE_PATTERNS = [
    r"!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)",
    r"@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)",
    r"[?&](?:q|query|ll)=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)",
]


def parse_coordinates(url: str) -> tuple[Decimal, Decimal] | None:
    text = unquote(url)
    for pattern in COORDINATE_PATTERNS:
        match = re.search(pattern, text)
        if match:
            lat, lng = Decimal(match.group(1)), Decimal(match.group(2))
            if -90 <= lat <= 90 and -180 <= lng <= 180:
                q = Decimal("0.000001")
                return lat.quantize(q), lng.quantize(q)
    return None


async def resolve_coordinates(maps_link: HttpUrl | None) -> tuple[Decimal | None, Decimal | None]:
    if maps_link is None:
        return None, None

    url = str(maps_link)
    coords = parse_coordinates(url)

    if coords is None and urlparse(url).hostname in SHORT_MAPS_HOSTS:
        try:
            async with httpx.AsyncClient(timeout=5.0, follow_redirects=True, max_redirects=5) as client:
                response = await client.get(url)
            coords = parse_coordinates(str(response.url))
        except httpx.HTTPError:
            coords = None

    return coords if coords else (None, None)


@router.post("/universities/propose", status_code=201)
async def propose_university(
    request: Request,
    lang: str = Query(default="en", pattern=LANG_PATTERN),
    user: CurrentUser | None = Depends(get_current_user_optional),
    db: Session = Depends(get_db),
):
    msg = MESSAGES[lang]

    form = await request.form()
    raw_data = form.get("data")
    if not isinstance(raw_data, str):
        raise HTTPException(status_code=422, detail=msg["invalidData"])

    try:
        proposal = UniversityProposal.model_validate_json(raw_data)
    except ValidationError as error:
        raise RequestValidationError(error.errors(include_url=False))

    already_exists = (
        db.query(University.id)
        .filter(University.abbreviation == proposal.abbreviation)
        .first()
    )
    if already_exists:
        raise HTTPException(status_code=409, detail=msg["abbreviationExists"])

    wanted_city_ids = {campus.cityId for campus in proposal.campuses}
    found_city_ids = {row[0] for row in db.query(City.id).filter(City.id.in_(wanted_city_ids)).all()}
    if found_city_ids != wanted_city_ids:
        raise HTTPException(status_code=404, detail=msg["cityNotFound"])

    uploaded_urls: list[str] = []
    image_urls: list[str | None] = []
    try:
        for index in range(len(proposal.campuses)):
            file = form.get(f"campus_image_{index}")
            if isinstance(file, UploadFile) and file.filename:
                url = await upload_campus_image(file, lang)
                uploaded_urls.append(url)
                image_urls.append(url)
            else:
                image_urls.append(None)
    except ImageUploadError as error:
        await delete_uploaded_images(uploaded_urls, lang)
        raise HTTPException(status_code=error.status_code, detail=error.message or msg["imageUploadError"])

    coordinates = [await resolve_coordinates(campus.mapsLink) for campus in proposal.campuses]

    try:
        university = University(
            type=proposal.type,
            is_approved=False,
            internat_available=proposal.internatAvailable,
            bourse_available=proposal.bourseAvailable,
            abbreviation=proposal.abbreviation,
        )
        db.add(university)
        db.flush()

        for locale, translation in proposal.translations.items():
            db.add(UniversityTranslation(
                university_id=university.id,
                locale=locale,
                name=translation.name,
                description=translation.description,
            ))

        for campus, image_url, (latitude, longitude) in zip(proposal.campuses, image_urls, coordinates):
            db.add(UniversityLocation(
                university_id=university.id,
                city_id=campus.cityId,
                website=str(campus.website) if campus.website else None,
                latitude=latitude,
                longitude=longitude,
                image_url=image_url,
            ))

        admin_ids = [
            row[0] for row in
            db.query(User.id).filter(User.role.in_([UserRole.ADMIN, UserRole.SUPERADMIN])).all()
        ]
        english_name = proposal.translations[Locale.EN].name
        for admin_id in admin_ids:
            db.add(Notification(
                receiver_id=admin_id,
                sender_id=user.id if user else None,
                category=NotificationCategory.USER_ADD_UNIVERSITY,
                title="New university proposal",
                message=f"{english_name} ({proposal.abbreviation}) is waiting for approval.",
            ))

        db.commit()

    except IntegrityError:
        db.rollback()
        await delete_uploaded_images(uploaded_urls, lang)
        raise HTTPException(status_code=409, detail=msg["abbreviationExists"])
    except SQLAlchemyError:
        db.rollback()
        await delete_uploaded_images(uploaded_urls, lang)
        raise HTTPException(status_code=500, detail=msg["createError"])

    return {
        "success": True,
        "message": msg["success"],
        "universityId": str(university.id),
        "status": "PENDING",
    }