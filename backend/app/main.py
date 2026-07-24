from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, leaderboard, practice, progress, skills, teacher

app = FastAPI(title="Adaptive Learning Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(skills.router)
app.include_router(practice.router)
app.include_router(progress.router)
app.include_router(leaderboard.router)
app.include_router(teacher.router)


@app.get("/health")
async def health():
    return {"status": "ok"}
