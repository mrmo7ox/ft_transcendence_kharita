from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import get_db

router = APIRouter()

LANGUAGES = ("en", "fr", "ar")


@router.get("/university-types")
def get_university_types(db: Session = Depends(get_db)):
   
    try:
        rows = db.execute(text("SELECT unnest(enum_range(NULL::university_type))")).all()
    except Exception:
        return JSONResponse(status_code=500, content={"success": False, "message": "Failed to fetch university types"})
    types = [row[0] for row in rows]
    return {"success": True, "types": types}


@router.get("/cities")
def get_cities(lang: str = "en", db: Session = Depends(get_db)):
    
    lang = lang.lower()
    if lang not in LANGUAGES:
        lang = "en"
    try:
        rows = db.execute(
            text("SELECT city_id, LOWER(locale::text) AS locale, name FROM city_translations")
        ).mappings().all()
    except Exception:
        return JSONResponse(status_code=500, content={"success": False, "message": "Failed to fetch cities"})

    cities: dict[str, dict[str, str]] = {}
    for row in rows:
        city_id = str(row["city_id"])
        cities.setdefault(city_id, {})[row["locale"]] = row["name"]

    result = [{"id": city_id, "name": names} for city_id, names in cities.items()]


    result.sort(key=lambda city: city["name"].get(lang, ""))
    return {"success": True, "cities": result}