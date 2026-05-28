import enum
from sqlalchemy import Column, Integer, String, Float, Text, ForeignKey, DateTime, Enum as SAEnum
from sqlalchemy.orm import relationship
from database import Base


class UserRole(str, enum.Enum):
    student = "student"
    tutor = "tutor"


class BookingStatus(str, enum.Enum):
    pendiente = "pendiente"
    aceptada = "aceptada"
    cancelada = "cancelada"


class User(Base):
    __tablename__ = "users"

    id: int = Column(Integer, primary_key=True, index=True)
    name: str = Column(String(100), nullable=False)
    email: str = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password: str = Column(String(255), nullable=False)
    role: UserRole = Column(SAEnum(UserRole), nullable=False)

    tutor_profile = relationship("TutorProfile", back_populates="user", uselist=False)


class TutorProfile(Base):
    __tablename__ = "tutor_profiles"

    id: int = Column(Integer, primary_key=True, index=True)
    user_id: int = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    bio: str | None = Column(Text, nullable=True)
    materia: str = Column(String(100), nullable=False, index=True)
    precio_por_hora: float = Column(Float, nullable=False)
    disponibilidad: str | None = Column(String(255), nullable=True)

    user = relationship("User", back_populates="tutor_profile")


class Booking(Base):
    __tablename__ = "bookings"

    id: int = Column(Integer, primary_key=True, index=True)
    student_id: int = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    tutor_id: int = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    fecha_hora = Column(DateTime, nullable=False)
    estado: BookingStatus = Column(
        SAEnum(BookingStatus), default=BookingStatus.pendiente, nullable=False
    )
    notas: str | None = Column(Text, nullable=True)

    student = relationship("User", foreign_keys=[student_id])
    tutor = relationship("User", foreign_keys=[tutor_id])
