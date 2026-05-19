from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
import os

from . import auth
from .routers import (
    families, announcements, maintenance, events, bookings,
    prayers, certificates, meetings, users, sponsorships
)

app = FastAPI(title="Church Community API")
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://fmc-kohl.vercel.app",   # production
        "http://localhost:3000",         # local dev
        "http://localhost:5173",         # Vite dev
        "http://127.0.0.1:5173",         # Vite dev local
        "http://localhost:5174",         # Vite dev alternative
        "http://127.0.0.1:5174",         # Vite dev alternative local
    ],
    allow_origin_regex=r"^https://.*\.vercel\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



# Static files
os.makedirs("static/uploads", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# Routers
app.include_router(auth.router, prefix="/api/auth")
app.include_router(families.router)
app.include_router(announcements.router)
app.include_router(maintenance.router)
app.include_router(events.router)
app.include_router(bookings.router)
app.include_router(prayers.router)
app.include_router(certificates.router)
app.include_router(meetings.router)
app.include_router(users.router)
app.include_router(sponsorships.router)

@app.get("/")
async def root():
    return {"message": "Church Community API is running"}

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}
