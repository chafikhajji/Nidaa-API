from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

# Import routers
from app.routers import mosques, adhan, intangible, auth, reports, tours, contributions, analytics, annotations, external

app = FastAPI(
    title="Nidaa API",
    description="RESTful API for preserving and exposing Tunisia's Islamic intangible heritage.",
    version="1.0.0",
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(mosques.router, prefix="/v1")
app.include_router(adhan.router, prefix="/v1")
app.include_router(intangible.router, prefix="/v1")
app.include_router(auth.router, prefix="/v1")
app.include_router(reports.router, prefix="/v1")
app.include_router(tours.router, prefix="/v1")
app.include_router(contributions.router, prefix="/v1")
app.include_router(analytics.router, prefix="/v1")
app.include_router(annotations.router, prefix="/v1")
app.include_router(external.router, prefix="/v1")

# Mount Static Frontend
# We check if the frontend directory exists to avoid errors during development
frontend_path = Path(__file__).parent.parent / "frontend"
if frontend_path.exists():
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="frontend")

@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "message": "Nidaa API (Python) is running",
        "docs": "/docs"
    }
