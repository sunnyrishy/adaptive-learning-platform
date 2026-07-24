import json
import uuid

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.core.redis import redis_client
from app.db.session import get_db
from app.models.mastery import Mastery
from app.models.user import User
from app.schemas.practice import LeaderboardEntry

router = APIRouter(prefix="/leaderboard", tags=["leaderboard"])

CACHE_TTL_SECONDS = 30
TOP_N = 10


@router.get("/{skill_id}", response_model=list[LeaderboardEntry])
async def get_leaderboard(
    skill_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cache_key = f"leaderboard:{skill_id}"

    cached = await redis_client.get(cache_key)
    if cached is not None:
        return [LeaderboardEntry(**row) for row in json.loads(cached)]

    result = await db.execute(
        select(User.id, User.email, Mastery.current_score)
        .join(Mastery, Mastery.user_id == User.id)
        .where(Mastery.skill_id == skill_id)
        .order_by(Mastery.current_score.desc())
        .limit(TOP_N)
    )
    rows = result.all()

    entries = [
        LeaderboardEntry(user_id=user_id, email=email, score=score, rank=rank)
        for rank, (user_id, email, score) in enumerate(rows, start=1)
    ]

    await redis_client.set(
        cache_key,
        json.dumps([entry.model_dump(mode="json") for entry in entries]),
        ex=CACHE_TTL_SECONDS,
    )
    return entries
