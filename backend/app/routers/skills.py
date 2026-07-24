from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.mastery import Mastery
from app.models.skill import Skill
from app.models.user import User
from app.schemas.practice import SkillResponse
from app.services.mastery_engine import DEFAULT_MASTERY

router = APIRouter(prefix="/skills", tags=["skills"])


@router.get("", response_model=list[SkillResponse])
async def list_skills(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skills_result = await db.execute(select(Skill))
    skills = skills_result.scalars().all()

    mastery_result = await db.execute(select(Mastery).where(Mastery.user_id == current_user.id))
    mastery_by_skill = {m.skill_id: m.current_score for m in mastery_result.scalars().all()}

    return [
        SkillResponse(
            id=skill.id,
            name=skill.name,
            subject=skill.subject,
            description=skill.description,
            mastery_score=mastery_by_skill.get(skill.id, DEFAULT_MASTERY),
        )
        for skill in skills
    ]
