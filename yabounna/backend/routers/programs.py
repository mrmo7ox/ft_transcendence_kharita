from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import get_db

router = APIRouter(prefix="/programs")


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