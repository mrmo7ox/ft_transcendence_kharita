from fastapi import APIRouter, Depends, Header
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
import requests
import os

from database import get_db
from services.auth import get_user_id

router = APIRouter(prefix="/programs")

LANGUAGES = ("en", "fr", "ar")
RECOGNITION_STATUSES = ("RECOGNIZED", "NOT_RECOGNIZED", "EVALUATION_REQUIRED")

COMMUNICATION_SERVICE_URL = os.getenv('COMMUNICATION_SERVICE_URL')
BROADCAST_INTERNAL_SECRET = os.getenv('BROADCAST_INTERNAL_SECRET')

MESSAGES = {
    "en": {
        "languageNotSupported": "The selected language is not supported",
        "nameRequired": "The program name cannot be empty",
        "categoryNotFound": "Please select a valid category",
        "outputDiplomaNotFound": "Please select a valid output diploma",
        "universityNotFound": "Please select a valid university",
        "yearsOfStudyInvalid": "Years of study must be at least 1",
        "monthlySubscriptionInvalid": "The monthly subscription must be a positive number",
        "maxAgeInvalid": "The maximum age must be a positive number",
        "recognitionInvalid": "Please select a valid recognition status",
        "requiredDiplomaNotFound": "Please select a valid required diploma",
        "duplicateRequiredDiploma": "The same diploma cannot be required twice",
        "minGradeInvalid": "The minimum grade must be between 10 and 20",
        "maxYearsInvalid": "The maximum years since graduation must be a positive number",
        "createProgramSuccess": "Your program has been sent. An admin will review it.",
        "createProgramError": "An error occurred while creating the program",
    },
    "fr": {
        "languageNotSupported": "La langue sélectionnée n'est pas prise en charge",
        "nameRequired": "Le nom du programme ne peut pas être vide",
        "categoryNotFound": "Veuillez sélectionner une catégorie valide",
        "outputDiplomaNotFound": "Veuillez sélectionner un diplôme obtenu valide",
        "universityNotFound": "Veuillez sélectionner une université valide",
        "yearsOfStudyInvalid": "La durée des études doit être d'au moins 1 an",
        "monthlySubscriptionInvalid": "Le montant mensuel doit être un nombre positif",
        "maxAgeInvalid": "L'âge limite doit être un nombre positif",
        "recognitionInvalid": "Veuillez sélectionner un statut de reconnaissance valide",
        "requiredDiplomaNotFound": "Veuillez sélectionner un diplôme requis valide",
        "duplicateRequiredDiploma": "Le même diplôme ne peut pas être requis deux fois",
        "minGradeInvalid": "La note minimale doit être comprise entre 10 et 20",
        "maxYearsInvalid": "Le nombre d'années depuis l'obtention doit être un nombre positif",
        "createProgramSuccess": "Votre programme a été envoyé. Un admin va le vérifier.",
        "createProgramError": "Une erreur est survenue lors de la création du programme",
    },
    "ar": {
        "languageNotSupported": "اللغة المحددة غير مدعومة",
        "nameRequired": "لا يمكن أن يكون اسم البرنامج فارغًا",
        "categoryNotFound": "يرجى اختيار فئة صالحة",
        "outputDiplomaNotFound": "يرجى اختيار شهادة متحصل عليها صالحة",
        "universityNotFound": "يرجى اختيار جامعة صالحة",
        "yearsOfStudyInvalid": "يجب أن تكون مدة الدراسة سنة واحدة على الأقل",
        "monthlySubscriptionInvalid": "يجب أن يكون المبلغ الشهري رقمًا موجبًا",
        "maxAgeInvalid": "يجب أن يكون السن الأقصى رقمًا موجبًا",
        "recognitionInvalid": "يرجى اختيار حالة اعتراف صالحة",
        "requiredDiplomaNotFound": "يرجى اختيار شهادة مطلوبة صالحة",
        "duplicateRequiredDiploma": "لا يمكن طلب نفس الشهادة مرتين",
        "minGradeInvalid": "يجب أن تكون النقطة الدنيا بين 10 و 20",
        "maxYearsInvalid": "يجب أن يكون عدد السنوات منذ الحصول على الشهادة رقمًا موجبًا",
        "createProgramSuccess": "تم إرسال برنامجك. سيقوم أحد المسؤولين بمراجعته.",
        "createProgramError": "حدث خطأ أثناء إنشاء البرنامج",
    },
}


class RequirementBody(BaseModel):
    requiredDiplomaId: str = ""
    minGrade: float | None = None
    maxYearsSinceGraduation: int | None = None


class CreateProgramBody(BaseModel):
    name: str = ""
    categoryId: str = ""
    outputDiplomaId: str = ""
    universityId: str = ""
    yearsOfStudy: int | None = None
    monthlySubscription: float | None = None
    maxAge: int | None = None
    hasConcours: bool = False
    diplomaRecognitionAbroadStatus: str | None = None
    diplomaRecognitionMoroccoStatus: str | None = None
    requirements: list[RequirementBody] = []


def response(status: int, lang: str, key: str, **extra):
    return JSONResponse(
        status_code=status,
        content={"success": status < 400, "message": MESSAGES[lang][key], **extra},
    )


def exists(db: Session, query: str, value: str) -> bool:
    return db.execute(text(query), {"id": value}).first() is not None


def group_names(rows, id_key: str) -> dict[str, dict]:
    items: dict[str, dict] = {}
    for row in rows:
        item = items.setdefault(str(row[id_key]), {"id": str(row[id_key]), "name": {}})
        if "rank" in row:
            item["rank"] = row["rank"]
        if row["locale"]:
            item["name"][row["locale"]] = row["name"]
    return items


@router.get("/universities")
def get_approved_universities(db: Session = Depends(get_db)):
    try:
        rows = db.execute(
            text(
                "SELECT u.id, LOWER(t.locale::text) AS locale, t.name "
                "FROM universities u "
                "LEFT JOIN university_translations t ON t.university_id = u.id "
                "WHERE u.is_approved = true"
            )
        ).mappings().all()
    except Exception:
        return JSONResponse(status_code=500, content={"success": False, "message": "Failed to fetch universities"})
    return {"success": True, "universities": list(group_names(rows, "id").values())}


@router.get("/diplomas")
def get_diplomas(db: Session = Depends(get_db)):
    try:
        rows = db.execute(
            text(
                "SELECT d.id, d.rank, LOWER(t.locale::text) AS locale, t.name "
                "FROM diplomas d "
                "LEFT JOIN diploma_translations t ON t.diploma_id = d.id "
                "ORDER BY d.rank, d.id"
            )
        ).mappings().all()
    except Exception:
        return JSONResponse(status_code=500, content={"success": False, "message": "Failed to fetch diplomas"})
    return {"success": True, "diplomas": list(group_names(rows, "id").values())}


@router.post("")
async def create_program(
    body: CreateProgramBody,
    lang: str = "en",
    authorization: str | None = Header(default=None),
    db: Session = Depends(get_db),
):
    if lang not in LANGUAGES:
        return response(400, "en", "languageNotSupported")

    name = body.name.strip()
    if not name:
        return response(400, lang, "nameRequired", field="name")
    if not exists(db, "SELECT 1 FROM categories WHERE id::text = :id", body.categoryId):
        return response(400, lang, "categoryNotFound", field="category")
    if not exists(db, "SELECT 1 FROM diplomas WHERE id::text = :id", body.outputDiplomaId):
        return response(400, lang, "outputDiplomaNotFound", field="outputDiploma")
    if not exists(db, "SELECT 1 FROM universities WHERE id::text = :id AND is_approved = true", body.universityId):
        return response(400, lang, "universityNotFound", field="university")
    if body.yearsOfStudy is None or body.yearsOfStudy < 1:
        return response(400, lang, "yearsOfStudyInvalid", field="yearsOfStudy")
    if body.monthlySubscription is None or body.monthlySubscription < 0:
        return response(400, lang, "monthlySubscriptionInvalid", field="monthlySubscription")
    if body.maxAge is not None and body.maxAge <= 0:
        return response(400, lang, "maxAgeInvalid", field="maxAge")
    for status in (body.diplomaRecognitionAbroadStatus, body.diplomaRecognitionMoroccoStatus):
        if status is not None and status not in RECOGNITION_STATUSES:
            return response(400, lang, "recognitionInvalid")

    seen_diplomas = set()
    for index, requirement in enumerate(body.requirements):
        if not exists(db, "SELECT 1 FROM diplomas WHERE id::text = :id", requirement.requiredDiplomaId):
            return response(400, lang, "requiredDiplomaNotFound", field="requiredDiploma", index=index)
        if requirement.requiredDiplomaId in seen_diplomas:
            return response(400, lang, "duplicateRequiredDiploma", field="requiredDiploma", index=index)
        seen_diplomas.add(requirement.requiredDiplomaId)
        if requirement.minGrade is None or not 10 <= requirement.minGrade <= 20:
            return response(400, lang, "minGradeInvalid", field="minGrade", index=index)
        if requirement.maxYearsSinceGraduation is not None and requirement.maxYearsSinceGraduation < 0:
            return response(400, lang, "maxYearsInvalid", field="maxYearsSinceGraduation", index=index)

    submitted_by = await get_user_id(authorization, lang)

    try:
        program = db.execute(
            text(
                "INSERT INTO programs (university_id, category_id, output_diploma_id, years_of_study, "
                "monthly_subscription, max_age, has_concours, diploma_recognition_abroad_status, "
                "diploma_recognition_morocco_status, is_approved, submitted_by) "
                "VALUES (CAST(:university_id AS uuid), CAST(:category_id AS uuid), CAST(:output_diploma_id AS uuid), "
                ":years_of_study, :monthly_subscription, :max_age, :has_concours, "
                "CAST(:abroad AS diploma_recognition_type), CAST(:morocco AS diploma_recognition_type), false, CAST(:submitted_by AS uuid)) "
                "RETURNING id"
            ),
            {
                "university_id": body.universityId,
                "category_id": body.categoryId,
                "output_diploma_id": body.outputDiplomaId,
                "years_of_study": body.yearsOfStudy,
                "monthly_subscription": body.monthlySubscription,
                "max_age": body.maxAge,
                "has_concours": body.hasConcours,
                "abroad": body.diplomaRecognitionAbroadStatus,
                "morocco": body.diplomaRecognitionMoroccoStatus,
                "submitted_by": submitted_by,
            },
        ).mappings().one()

        db.execute(
            text(
                "INSERT INTO program_translations (program_id, locale, name) "
                "VALUES (:program_id, CAST(:locale AS locale_type), :name)"
            ),
            {"program_id": program["id"], "locale": lang.upper(), "name": name},
        )

        for requirement in body.requirements:
            db.execute(
                text(
                    "INSERT INTO program_requirements (program_id, required_diploma_id, min_grade, "
                    "max_years_since_graduation, requirement_group) "
                    "VALUES (:program_id, CAST(:diploma_id AS uuid), :min_grade, :max_years, 1)"
                ),
                {
                    "program_id": program["id"],
                    "diploma_id": requirement.requiredDiplomaId,
                    "min_grade": requirement.minGrade,
                    "max_years": requirement.maxYearsSinceGraduation,
                },
            )
        db.commit()
    except IntegrityError:
        db.rollback()
        return response(409, lang, "duplicateRequiredDiploma")
    except Exception:
        db.rollback()
        return response(500, lang, "createProgramError")
    print(program["id"])
    try:
        requests.post(
            f"{COMMUNICATION_SERVICE_URL}/internal/broadcast",
            headers={
                "x-internal-secret": BROADCAST_INTERNAL_SECRET,
            },
            json={
                "event": "program:new",
                "id": str(program["id"]),
            },
            timeout=10,
        )
    except Exception:
        pass

    return response(201, lang, "createProgramSuccess", program={"id": str(program["id"])})