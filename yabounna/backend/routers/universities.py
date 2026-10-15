import json
import re
import os

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
import requests

from database import get_db
from services.auth import get_user_id
from services.uploader import delete_image, upload_image

router = APIRouter()

LANGUAGES = ("en", "fr", "ar")
UNIVERSITY_TYPES = ("PUBLIC", "SEMI_PUBLIC", "PRIVATE")
URL_REGEX = re.compile(r"^https?://[^\s/$.?#].[^\s]*$", re.IGNORECASE)
MAX_IMAGE_SIZE = 10 * 1024 * 1024

COMMUNICATION_SERVICE_URL = os.getenv('COMMUNICATION_SERVICE_URL')
BROADCAST_INTERNAL_SECRET = os.getenv('BROADCAST_INTERNAL_SECRET')

MESSAGES = {
    "en": {
        "languageNotSupported": "The selected language is not supported",
        "invalidBody": "The submitted form is not valid",
        "nameRequired": "The university name cannot be empty",
        "descriptionRequired": "The university description cannot be empty",
        "abbreviationRequired": "The university abbreviation cannot be empty",
        "typeInvalid": "Please choose a valid university type",
        "campusRequired": "At least one campus is required",
        "universityAlreadyExists": "A university with this abbreviation already exists",
        "cityNotFound": "City not found",
        "duplicateCity": "Two campuses cannot be in the same city",
        "websiteInvalid": "Please provide a valid URL",
        "coordinatesInvalid": "The coordinates are not valid",
        "imageRequired": "The campus image is required",
        "imageSizeError": "The image size cannot exceed 10MB",
        "imageUploadError": "Failed to upload the image",
        "createUniversitySuccess": "Your university has been sent. An admin will review it.",
        "createUniversityError": "An error occurred while creating the university",
    },
    "fr": {
        "languageNotSupported": "La langue sélectionnée n'est pas prise en charge",
        "invalidBody": "Le formulaire envoyé n'est pas valide",
        "nameRequired": "Le nom de l'université ne peut pas être vide",
        "descriptionRequired": "La description de l'université ne peut pas être vide",
        "abbreviationRequired": "L'abréviation de l'université ne peut pas être vide",
        "typeInvalid": "Veuillez choisir un type d'université valide",
        "campusRequired": "Au moins un campus est requis",
        "universityAlreadyExists": "Une université avec cette abréviation existe déjà",
        "cityNotFound": "Ville introuvable",
        "duplicateCity": "Deux campus ne peuvent pas être dans la même ville",
        "websiteInvalid": "Veuillez fournir une URL valide",
        "coordinatesInvalid": "Les coordonnées ne sont pas valides",
        "imageRequired": "L'image du campus est requise",
        "imageSizeError": "La taille de l'image ne peut pas dépasser 10 Mo",
        "imageUploadError": "Échec du téléversement de l'image",
        "createUniversitySuccess": "Votre université a été envoyée. Un admin va la vérifier.",
        "createUniversityError": "Une erreur est survenue lors de la création de l'université",
    },
    "ar": {
        "languageNotSupported": "اللغة المحددة غير مدعومة",
        "invalidBody": "النموذج المرسل غير صالح",
        "nameRequired": "لا يمكن أن يكون اسم الجامعة فارغًا",
        "descriptionRequired": "لا يمكن أن يكون وصف الجامعة فارغًا",
        "abbreviationRequired": "لا يمكن أن يكون اختصار الجامعة فارغًا",
        "typeInvalid": "يرجى اختيار نوع جامعة صالح",
        "campusRequired": "يجب إضافة فرع واحد على الأقل",
        "universityAlreadyExists": "توجد جامعة بهذا الاختصار بالفعل",
        "cityNotFound": "المدينة غير موجودة",
        "duplicateCity": "لا يمكن أن يكون فرعان في نفس المدينة",
        "websiteInvalid": "يرجى إدخال رابط صالح",
        "coordinatesInvalid": "الإحداثيات غير صالحة",
        "imageRequired": "صورة الفرع مطلوبة",
        "imageSizeError": "لا يمكن أن يتجاوز حجم الصورة 10 ميغابايت",
        "imageUploadError": "فشل رفع الصورة",
        "createUniversitySuccess": "تم إرسال جامعتك. سيقوم أحد المسؤولين بمراجعتها.",
        "createUniversityError": "حدث خطأ أثناء إنشاء الجامعة",
    },
}


def response(status: int, lang: str, key: str, **extra):
    return JSONResponse(
        status_code=status,
        content={"success": status < 400, "message": MESSAGES[lang][key], **extra},
    )


def parse_coordinate(value, limit: float) -> str | None:
    try:
        number = float(value)
    except (TypeError, ValueError):
        return None
    if not -limit <= number <= limit:
        return None
    return f"{number:.6f}"


@router.post("/universities")
async def create_university(request: Request, lang: str = "en", db: Session = Depends(get_db)):
    if lang not in LANGUAGES:
        return response(400, "en", "languageNotSupported")

    try:
        form = await request.form()
        campuses = json.loads(str(form.get("campuses") or "[]"))
    except Exception:
        return response(400, lang, "invalidBody")

    name = str(form.get("name") or "").strip()
    description = str(form.get("description") or "").strip()
    abbreviation = str(form.get("abbreviation") or "").strip().upper()
    university_type = str(form.get("type") or "").strip()
    internat = str(form.get("internatAvailable") or "").lower() == "true"
    bourse = str(form.get("bourseAvailable") or "").lower() == "true"

    if not name:
        return response(400, lang, "nameRequired")
    if not description:
        return response(400, lang, "descriptionRequired")
    if not abbreviation:
        return response(400, lang, "abbreviationRequired")
    if university_type not in UNIVERSITY_TYPES:
        return response(400, lang, "typeInvalid")
    if not isinstance(campuses, list) or not campuses:
        return response(400, lang, "campusRequired")

    existing = db.execute(
        text("SELECT 1 FROM universities WHERE abreviation = :abbreviation"),
        {"abbreviation": abbreviation},
    ).first()
    if existing:
        return response(409, lang, "universityAlreadyExists")

    locations = []
    seen_cities = set()
    for index, campus in enumerate(campuses):
        if not isinstance(campus, dict):
            return response(400, lang, "invalidBody")

        city = db.execute(
            text(
                "SELECT city_id FROM city_translations "
                "WHERE name = :name AND locale = CAST(:locale AS locale_type)"
            ),
            {"name": str(campus.get("city") or "").strip(), "locale": lang.upper()},
        ).mappings().first()
        if city is None:
            return response(404, lang, "cityNotFound", index=index)
        if city["city_id"] in seen_cities:
            return response(400, lang, "duplicateCity", index=index)
        seen_cities.add(city["city_id"])

        website = str(campus.get("website") or "").strip()
        if not URL_REGEX.match(website):
            return response(400, lang, "websiteInvalid", index=index)

        latitude = parse_coordinate(campus.get("latitude"), 90)
        longitude = parse_coordinate(campus.get("longitude"), 180)
        if latitude is None or longitude is None:
            return response(400, lang, "coordinatesInvalid", index=index)

        image = form.get(f"image_{index}")
        if image is None or not hasattr(image, "read") or not image.filename:
            return response(400, lang, "imageRequired", index=index)
        if image.size is not None and image.size > MAX_IMAGE_SIZE:
            return response(400, lang, "imageSizeError", index=index)

        locations.append({
            "city_id": city["city_id"],
            "website": website,
            "latitude": latitude,
            "longitude": longitude,
            "image": image,
        })

    submitted_by = await get_user_id(request.headers.get("authorization"), lang)

    uploaded_urls: list[str] = []
    for index, location in enumerate(locations):
        image_url = await upload_image(location["image"], "universities", lang)
        if image_url is None:
            for url in uploaded_urls:
                await delete_image(url, lang)
            return response(500, lang, "imageUploadError", index=index)
        uploaded_urls.append(image_url)
        location["image_url"] = image_url

    try:
        university = db.execute(
            text(
                "INSERT INTO universities (type, internat_available, bourse_available, abreviation, is_approved, submitted_by) "
                "VALUES (CAST(:type AS university_type), :internat, :bourse, :abbreviation, false, CAST(:submitted_by AS uuid)) "
                "RETURNING id"
            ),
            {
                "type": university_type,
                "internat": internat,
                "bourse": bourse,
                "abbreviation": abbreviation,
                "submitted_by": submitted_by,
            },
        ).mappings().one()

        db.execute(
            text(
                "INSERT INTO university_translations (university_id, locale, name, description) "
                "VALUES (:university_id, CAST(:locale AS locale_type), :name, :description)"
            ),
            {"university_id": university["id"], "locale": lang.upper(), "name": name, "description": description},
        )

        for location in locations:
            db.execute(
                text(
                    "INSERT INTO university_locations (university_id, city_id, website, longitude, latitude, image_url) "
                    "VALUES (:university_id, :city_id, :website, :longitude, :latitude, :image_url)"
                ),
                {
                    "university_id": university["id"],
                    "city_id": location["city_id"],
                    "website": location["website"],
                    "longitude": location["longitude"],
                    "latitude": location["latitude"],
                    "image_url": location["image_url"],
                },
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        for url in uploaded_urls:
            await delete_image(url, lang)
        return response(409, lang, "universityAlreadyExists")
    except Exception:
        db.rollback()
        for url in uploaded_urls:
            await delete_image(url, lang)
        return response(500, lang, "createUniversityError")
    try:
        requests.post(
            f"{COMMUNICATION_SERVICE_URL}/internal/broadcast",
            headers={
                "x-internal-secret": BROADCAST_INTERNAL_SECRET,
            },
            json={
                "event": "university:new",
                "id": str(university["id"]),
            },
            timeout=10,
        )
    except Exception:
        pass
    return response(201, lang, "createUniversitySuccess", university={"id": str(university["id"]), "abbreviation": abbreviation})