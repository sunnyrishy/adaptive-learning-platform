import uuid
from collections import defaultdict

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.mastery import MasteryHistory
from app.models.skill import Skill
from app.models.user import User, UserRole
from app.schemas.practice import ProgressPoint, SkillProgress

router = APIRouter(prefix="/progress", tags=["progress"])


@router.get("/{user_id}", response_model=list[SkillProgress])
async def get_progress(
    user_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.id != user_id and current_user.role != UserRole.teacher:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not allowed to view this user's progress")

    skills_result = await db.execute(select(Skill))
    skills_by_id = {s.id: s.name for s in skills_result.scalars().all()}

    history_result = await db.execute(
        select(MasteryHistory)
        .where(MasteryHistory.user_id == user_id)
        .order_by(MasteryHistory.recorded_at)
    )
    points_by_skill: dict[uuid.UUID, list[ProgressPoint]] = defaultdict(list)
    for row in history_result.scalars().all():
        points_by_skill[row.skill_id].append(ProgressPoint(score=row.score, recorded_at=row.recorded_at))

    return [
        SkillProgress(skill_id=skill_id, skill_name=skills_by_id.get(skill_id, "Unknown"), history=points)
        for skill_id, points in points_by_skill.items()
    ]
