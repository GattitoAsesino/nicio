from datetime import datetime
from pydantic import BaseModel, EmailStr, field_validator
from models import UserRole, BookingStatus


# ─── Auth ─────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: UserRole

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("La contraseña debe tener al menos 8 caracteres")
        return v

    @field_validator("name")
    @classmethod
    def name_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("El nombre no puede estar vacío")
        return v.strip()


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    role: UserRole

    model_config = {"from_attributes": True}


# ─── Tutor profiles ───────────────────────────────────────────────────────────

class TutorProfileCreate(BaseModel):
    bio: str | None = None
    materia: str
    precio_por_hora: float
    disponibilidad: str | None = None

    @field_validator("precio_por_hora")
    @classmethod
    def price_positive(cls, v: float) -> float:
        if v <= 0:
            raise ValueError("El precio debe ser mayor a 0")
        return v

    @field_validator("materia")
    @classmethod
    def materia_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("La materia no puede estar vacía")
        return v.strip()


class TutorProfileOut(BaseModel):
    id: int
    bio: str | None
    materia: str
    precio_por_hora: float
    disponibilidad: str | None
    user: UserOut

    model_config = {"from_attributes": True}


# ─── Bookings ─────────────────────────────────────────────────────────────────

class BookingCreate(BaseModel):
    tutor_id: int
    fecha_hora: datetime
    notas: str | None = None

    @field_validator("fecha_hora")
    @classmethod
    def must_be_future(cls, v: datetime) -> datetime:
        if v.replace(tzinfo=None) <= datetime.now():
            raise ValueError("La fecha debe ser en el futuro")
        return v


class BookingStatusUpdate(BaseModel):
    estado: BookingStatus


class BookingOut(BaseModel):
    id: int
    student_id: int
    tutor_id: int
    fecha_hora: datetime
    estado: BookingStatus
    notas: str | None
    student: UserOut
    tutor: UserOut

    model_config = {"from_attributes": True}
