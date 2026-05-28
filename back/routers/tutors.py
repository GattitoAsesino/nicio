from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from database import get_db
from deps import require_tutor
from models import User, TutorProfile
from schemas import TutorProfileCreate, TutorProfileOut

router = APIRouter(prefix="/api/tutors", tags=["tutors"])


@router.post(
    "/profile",
    response_model=TutorProfileOut,
    summary="Crear o actualizar perfil de tutor",
)
def upsert_profile(
    profile_data: TutorProfileCreate,
    current_user: User = Depends(require_tutor),
    db: Session = Depends(get_db),
) -> TutorProfile:
    """Crea el perfil si no existe; lo actualiza si ya existe (upsert)."""
    profile = (
        db.query(TutorProfile)
        .filter(TutorProfile.user_id == current_user.id)
        .first()
    )

    if profile:
        for field, value in profile_data.model_dump(exclude_unset=True).items():
            setattr(profile, field, value)
    else:
        profile = TutorProfile(user_id=current_user.id, **profile_data.model_dump())
        db.add(profile)

    db.commit()
    db.refresh(profile)
    return profile


@router.get(
    "/search",
    response_model=list[TutorProfileOut],
    summary="Buscar tutores (público)",
)
def search_tutors(
    materia: str | None = Query(None, description="Filtrar por materia"),
    precio_maximo: float | None = Query(None, description="Precio máximo por hora"),
    db: Session = Depends(get_db),
) -> list[TutorProfile]:
    """Devuelve todos los perfiles de tutor. Opcionalmente filtra por materia y precio."""
    q = db.query(TutorProfile)

    if materia:
        q = q.filter(TutorProfile.materia == materia)
    if precio_maximo is not None:
        q = q.filter(TutorProfile.precio_por_hora <= precio_maximo)

    return q.order_by(TutorProfile.precio_por_hora).all()
