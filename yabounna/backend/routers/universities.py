import re

from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from services.uploader import delete_image, upload_image

router = APIRouter()

LANGUAGES = ("en", "fr", "ar")
UNIVERSITY_TYPES = ("PUBLIC", "SEMI_PUBLIC", "PRIVATE")
URL_REGEX = re.compile(r"^https?://[^\s/$.?#].[^\s]*$", re.IGNORECASE)
MAX_IMAGE_SIZE = 10 * 1024 * 1024

MESSAGES = {
    "en": {
        "languageNotSupported": "The selected language is not supported",
        "nameRequired": "The university name cannot be empty",
        "descriptionRequired": "The university description cannot be empty",
        "abbreviationRequired": "The university abbreviation cannot be empty",
        "typeInvalid": "Please choose a valid university type",
        "universityAlreadyExists": "A university with this abbreviation already exists",
        "createUniversitySuccess": "Your university has been sent. An admin will review it.",
        "createUniversityError": "An error occurred while creating the university",
        "universityByIdNotFound": "University not found",
        "universityNotEditable": "This university can no longer be modified",
        "cityNotFound": "City not found",
        "websiteInvalid": "Please provide a valid URL",
        "coordinatesInvalid": "The coordinates are not valid",
        "imageRequired": "The campus image is required",
        "imageSizeError": "The image size cannot exceed 10MB",
        "imageUploadError": "Failed to upload the image",
        "locationAlreadyExists": "This university already has a campus in this city",
        "createLocationSuccess": "The campus has been added",
        "createLocationError": "An error occurred while adding the campus",
    },
    "fr": {
        "languageNotSupported": "La langue sélectionnée n'est pas prise en charge",
        "nameRequired": "Le nom de l'université ne peut pas être vide",
        "descriptionRequired": "La description de l'université ne peut pas être vide",
        "abbreviationRequired": "L'abréviation de l'université ne peut pas être vide",
        "typeInvalid": "Veuillez choisir un type d'université valide",
        "universityAlreadyExists": "Une université avec cette abréviation existe déjà",
        "createUniversitySuccess": "Votre université a été envoyée. Un admin va la vérifier.",
        "createUniversityError": "Une erreur est survenue lors de la création de l'université",
        "universityByIdNotFound": "Université introuvable",
        "universityNotEditable": "Cette université ne peut plus être modifiée",
        "cityNotFound": "Ville introuvable",
        "websiteInvalid": "Veuillez fournir une URL valide",
        "coordinatesInvalid": "Les coordonnées ne sont pas valides",
        "imageRequired": "L'image du campus est requise",
        "imageSizeError": "La taille de l'image ne peut pas dépasser 10 Mo",
        "imageUploadError": "Échec du téléversement de l'image",
        "locationAlreadyExists": "Cette université a déjà un campus dans cette ville",
        "createLocationSuccess": "Le campus a été ajouté",
        "createLocationError": "Une erreur est survenue lors de l'ajout du campus",
    },
    "ar": {
        "languageNotSupported": "اللغة المحددة غير مدعومة",
        "nameRequired": "لا يمكن أن يكون اسم الجامعة فارغًا",
        "descriptionRequired": "لا يمكن أن يكون وصف الجامعة فارغًا",
        "abbreviationRequired": "لا يمكن أن يكون اختصار الجامعة فارغًا",
        "typeInvalid": "يرجى اختيار نوع جامعة صالح",
        "universityAlreadyExists": "توجد جامعة بهذا الاختصار بالفعل",
        "createUniversitySuccess": "تم إرسال جامعتك. سيقوم أحد المسؤولين بمراجعتها.",
        "createUniversityError": "حدث خطأ أثناء إنشاء الجامعة",
        "universityByIdNotFound": "الجامعة غير موجودة",
        "universityNotEditable": "لا يمكن تعديل هذه الجامعة بعد الآن",
        "cityNotFound": "المدينة غير موجودة",
        "websiteInvalid": "يرجى إدخال رابط صالح",
        "coordinatesInvalid": "الإحداثيات غير صالحة",
        "imageRequired": "صورة الفرع مطلوبة",
        "imageSizeError": "لا يمكن أن يتجاوز حجم الصورة 10 ميغابايت",
        "imageUploadError": "فشل رفع الصورة",
        "locationAlreadyExists": "هذه الجامعة لديها فرع في هذه المدينة بالفعل",
        "createLocationSuccess": "تمت إضافة الفرع",
        "createLocationError": "حدث خطأ أثناء إضافة الفرع",
    },
}


class CreateUniversity(BaseModel):
    type: str = ""
    abbreviation: str = ""
    internatAvailable: bool = False
    bourseAvailable: bool = False
    name: str = ""
    description: str = ""


def response(status: int, lang: str, key: str, **extra):
    return JSONResponse(
        status_code=status,
        content={"success": status < 400, "message": MESSAGES[lang][key], **extra},
    )


def parse_coordinate(value: str, limit: float) -> str | None:
    try:
        number = float(value)
    except ValueError:
        return None
    if not -limit <= number <= limit:
        return None
    return f"{number:.6f}"


@router.post("/universities")
async def create_university(body: CreateUniversity, lang: str = "en", db: Session = Depends(get_db)):
    if lang not in LANGUAGES:
        return response(400, "en", "languageNotSupported")

    name = body.name.strip()
    description = body.description.strip()
    abbreviation = body.abbreviation.strip().upper()

    if not name:
        return response(400, lang, "nameRequired")
    if not description:
        return response(400, lang, "descriptionRequired")
    if not abbreviation:
        return response(400, lang, "abbreviationRequired")
    if body.type not in UNIVERSITY_TYPES:
        return response(400, lang, "typeInvalid")

    existing = db.execute(
        text("SELECT 1 FROM universities WHERE abreviation = :abbreviation"),
        {"abbreviation": abbreviation},
    ).first()
    if existing:
        return response(409, lang, "universityAlreadyExists")

    try:
        university = db.execute(
            text(
                "INSERT INTO universities (type, internat_available, bourse_available, abreviation, is_approved) "
                "VALUES (CAST(:type AS university_type), :internat, :bourse, :abbreviation, false) "
                "RETURNING id, type, internat_available, bourse_available, abreviation, is_approved"
            ),
            {
                "type": body.type,
                "internat": body.internatAvailable,
                "bourse": body.bourseAvailable,
                "abbreviation": abbreviation,
            },
        ).mappings().one()
        db.execute(
            text(
                "INSERT INTO university_translations (university_id, locale, name, description) "
                "VALUES (:university_id, CAST(:locale AS locale_type), :name, :description)"
            ),
            {"university_id": university["id"], "locale": lang.upper(), "name": name, "description": description},
        )
        db.commit()
    except IntegrityError:
        db.rollback()
        return response(409, lang, "universityAlreadyExists")
    except Exception:
        db.rollback()
        return response(500, lang, "createUniversityError")

    return response(201, lang, "createUniversitySuccess", university={**university, "id": str(university["id"])})


@router.post("/universities/{university_id}/add-location")
async def add_location(
    university_id: str,
    lang: str = "en",
    city: str = Form(""),
    website: str = Form(""),
    longitude: str = Form(""),
    latitude: str = Form(""),
    image: UploadFile | None = File(None),
    db: Session = Depends(get_db),
):
    if lang not in LANGUAGES:
        return response(400, "en", "languageNotSupported")

    university = db.execute(
        text("SELECT id, is_approved FROM universities WHERE id::text = :id"),
        {"id": university_id},
    ).mappings().first()
    if university is None:
        return response(404, lang, "universityByIdNotFound")
    if university["is_approved"]:
        return response(403, lang, "universityNotEditable")

    city_translation = db.execute(
        text(
            "SELECT city_id FROM city_translations "
            "WHERE name = :name AND locale = CAST(:locale AS locale_type)"
        ),
        {"name": city.strip(), "locale": lang.upper()},
    ).mappings().first()
    if city_translation is None:
        return response(404, lang, "cityNotFound")

    website = website.strip()
    if not URL_REGEX.match(website):
        return response(400, lang, "websiteInvalid")

    parsed_latitude = parse_coordinate(latitude, 90)
    parsed_longitude = parse_coordinate(longitude, 180)
    if parsed_latitude is None or parsed_longitude is None:
        return response(400, lang, "coordinatesInvalid")

    if image is None or not image.filename:
        return response(400, lang, "imageRequired")
    if image.size is not None and image.size > MAX_IMAGE_SIZE:
        return response(400, lang, "imageSizeError")

    image_url = await upload_image(image, "universities", lang)
    if image_url is None:
        return response(500, lang, "imageUploadError")

    try:
        location = db.execute(
            text(
                "INSERT INTO university_locations (university_id, city_id, website, longitude, latitude, image_url) "
                "VALUES (:university_id, :city_id, :website, :longitude, :latitude, :image_url) "
                "RETURNING id, website, longitude, latitude, image_url"
            ),
            {
                "university_id": university["id"],
                "city_id": city_translation["city_id"],
                "website": website,
                "longitude": parsed_longitude,
                "latitude": parsed_latitude,
                "image_url": image_url,
            },
        ).mappings().one()
        db.commit()
    except IntegrityError:
        db.rollback()
        await delete_image(image_url, lang)
        return response(409, lang, "locationAlreadyExists")
    except Exception:
        db.rollback()
        await delete_image(image_url, lang)
        return response(500, lang, "createLocationError")

    return response(
        201,
        lang,
        "createLocationSuccess",
        location={
            "id": str(location["id"]),
            "website": location["website"],
            "longitude": str(location["longitude"]),
            "latitude": str(location["latitude"]),
            "image_url": location["image_url"],
        },
    )