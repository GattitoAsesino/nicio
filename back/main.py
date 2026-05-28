from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from database import Base, engine
from routers import auth, tutors, bookings

# Crea las tablas en SQLite al arrancar (idempotente)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TutorMatch API",
    description="Backend para la plataforma de tutores TutorMatch",
    version="0.1.0",
)

# ─── CORS ─────────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Puerto de Next.js en desarrollo
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ──────────────────────────────────────────────────────────────────
app.include_router(auth.router)
app.include_router(tutors.router)
app.include_router(bookings.router)


@app.get("/", tags=["health"])
def health_check() -> dict:
    return {"status": "ok", "app": "TutorMatch API"}
