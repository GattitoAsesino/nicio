from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload

from database import get_db
from deps import get_current_user, require_student
from models import Booking, BookingStatus, User, UserRole
from schemas import BookingCreate, BookingStatusUpdate, BookingOut

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


def _get_booking_or_404(booking_id: int, db: Session) -> Booking:
    booking = (
        db.query(Booking)
        .options(joinedload(Booking.student), joinedload(Booking.tutor))
        .filter(Booking.id == booking_id)
        .first()
    )
    if not booking:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Reserva no encontrada")
    return booking


@router.post(
    "/",
    response_model=BookingOut,
    status_code=status.HTTP_201_CREATED,
    summary="Crear reserva de tutoría",
)
def create_booking(
    data: BookingCreate,
    current_user: User = Depends(require_student),
    db: Session = Depends(get_db),
) -> Booking:
    """Solo estudiantes. Crea una reserva en estado 'pendiente'."""
    tutor = db.query(User).filter(
        User.id == data.tutor_id, User.role == UserRole.tutor
    ).first()
    if not tutor:
        raise HTTPException(status_code=404, detail="Tutor no encontrado")

    booking = Booking(
        student_id=current_user.id,
        tutor_id=data.tutor_id,
        fecha_hora=data.fecha_hora,
        notas=data.notas,
    )
    db.add(booking)
    db.commit()

    return _get_booking_or_404(booking.id, db)


@router.get(
    "/my-tutorias",
    response_model=list[BookingOut],
    summary="Mis tutorías",
)
def my_bookings(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Booking]:
    """Devuelve las reservas del usuario. Filtra por rol automáticamente."""
    q = db.query(Booking).options(
        joinedload(Booking.student), joinedload(Booking.tutor)
    )

    if current_user.role == UserRole.student:
        q = q.filter(Booking.student_id == current_user.id)
    else:
        q = q.filter(Booking.tutor_id == current_user.id)

    return q.order_by(Booking.fecha_hora.asc()).all()


@router.patch(
    "/{booking_id}/status",
    response_model=BookingOut,
    summary="Actualizar estado de una tutoría",
)
def update_status(
    booking_id: int,
    data: BookingStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Booking:
    """
    Tutor: puede aceptar o cancelar.
    Estudiante: solo puede cancelar.
    Nadie puede modificar una reserva ya cancelada.
    """
    booking = _get_booking_or_404(booking_id, db)

    is_student = current_user.id == booking.student_id
    is_tutor = current_user.id == booking.tutor_id

    if not is_student and not is_tutor:
        raise HTTPException(status_code=403, detail="Sin permiso para modificar esta reserva")

    if booking.estado == BookingStatus.cancelada:
        raise HTTPException(status_code=400, detail="No se puede modificar una reserva ya cancelada")

    if is_student and data.estado == BookingStatus.aceptada:
        raise HTTPException(status_code=403, detail="Solo el tutor puede aceptar una reserva")

    booking.estado = data.estado
    db.commit()
    db.refresh(booking)

    return _get_booking_or_404(booking_id, db)
