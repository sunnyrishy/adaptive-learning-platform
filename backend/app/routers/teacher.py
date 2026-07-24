from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.db.session import get_db
from app.models.mastery import Mastery
from app.models.skill import Skill
from app.models.user import User, UserRole
from app.schemas.practice import TeacherOverviewRow

router = APIRouter(prefix="/teacher", tags=["teacher"])


@router.get("/overview", response_model=list[TeacherOverviewRow])
async def teacher_overview(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if current_user.role != UserRole.teacher:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Teacher role required")

    result = await db.execute(
        select(User.email, Skill.name, Mastery.current_score)
        .join(Mastery, Mastery.user_id == User.id)
        .join(Skill, Skill.id == Mastery.skill_id)
        .where(User.role == UserRole.student)
        .order_by(User.email, Skill.name)
    )
    return [
        TeacherOverviewRow(student_email=email, skill_name=skill_name, mastery_score=score)
        for email, skill_name, score in result.all()
    ]
