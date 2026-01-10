
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from . import auth
from .routers import families, announcements, maintenance, events, bookings, prayers, certificates, meetings, users, sponsorships
from fastapi import Request

# from .routers import files  # S3 upload feature disabled - requires AWS credentials to enable

app = FastAPI(title="Church Community API")

# Ensure static directory exists
os.makedirs("static/uploads", exist_ok=True)
app.mount("/static", StaticFiles(directory="static"), name="static")

# CORS: explicitly allow your frontend dev origin(s)
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://fmc-kohl.vercel.app",
        "http://localhost:5173",     
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(families.router)
# app.include_router(files.router)  # S3 upload feature disabled - requires AWS credentials to enable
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
    return {"message": "Church Community API is running", "docs": "/docs"}

@app.get("/healthz")
async def healthz():
    return {"status": "ok", "cors": "THIS IS NEW"}
    
@app.post("/test-cors")
async def test_cors(request: Request):
    return {"origin": request.headers.get("origin")}
