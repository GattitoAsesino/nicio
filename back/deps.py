from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from sqlalchemy.orm import Session

from config import SECRET_KEY, ALGORITHM
from database import get_db
from models import User, UserRole

_bearer = HTTPBearer()

_credentials_exception = HTTPException(
    status_code=status.HTTP_401_UNAUTHORIZED,
    detail="Token inválido o expirado",
    headers={"WWW-Authenticate": "Bearer"},
)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: Session = Depends(get_db),
) -> User:
    """Extrae y valida el JWT; devuelve el User autenticado."""
    try:
        payload = jwt.decode(credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str | None = payload.get("sub")
        if user_id is None:
            raise _credentials_exception
    except JWTError:
        raise _credentials_exception

    user = db.query(User).filter(User.id == int(user_id)).first()
    if user is None:
        raise _credentials_exception
    return user


def require_tutor(current_user: User = Depends(get_current_user)) -> User:
    """Igual que get_current_user pero exige role == tutor."""
    if current_user.role != UserRole.tutor:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los tutores pueden realizar esta acción",
        )
    return current_user


def require_student(current_user: User = Depends(get_current_user)) -> User:
    """Igual que get_current_user pero exige role == student."""
    if current_user.role != UserRole.student:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo los estudiantes pueden realizar esta acción",
        )
    return current_user
