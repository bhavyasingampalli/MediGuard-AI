import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings

# Import routers
from app.routers import auth, users, medicines, reminders, family, emergency, chat, food_guidance, reports, notifications

app = FastAPI(
    title="MediGuard AI Backend",
    description="Intelligent Health & Medication Companion API",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount uploads static folder to serve files
UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# Include routers
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(medicines.router)
app.include_router(reminders.router)
app.include_router(family.router)
app.include_router(emergency.router)
app.include_router(chat.router)
app.include_router(food_guidance.router)
app.include_router(reports.router)
app.include_router(notifications.router)

@app.get("/")
def read_root():
    return {
        "status": "active",
        "message": "MediGuard AI FastAPI Backend is running.",
        "docs": "/docs"
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "OK",
        "service": "MediGuard AI Backend",
        "version": "1.0.0"
    }
