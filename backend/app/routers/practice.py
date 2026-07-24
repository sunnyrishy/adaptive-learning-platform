import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import desc, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import get_current_user
from app.core.redis import redis_client
from app.db.session import get_db
from app.models.attempt import Attempt
from app.models.mastery import Mastery, MasteryHistory
from app.models.question import Question
from app.models.skill import Skill
from app.models.user import User
from app.schemas.practice import AnswerRequest, AnswerResponse, QuestionOut
from app.services.mastery_engine import DEFAULT_MASTERY, pick_next_question, update_mastery

router = APIRouter(prefix="/practice", tags=["practice"])

RECENT_QUESTIONS_TO_AVOID = 3


async def _get_or_create_mastery(db: AsyncSession, user_id: uuid.UUID, skill_id: uuid.UUID) -> Mastery:
    result = await db.execute(
        select(Mastery).where(Mastery.user_id == user_id, Mastery.skill_id == skill_id)
    )
    mastery = result.scalar_one_or_none()
    if mastery is None:
        mastery = Mastery(user_id=user_id, skill_id=skill_id, current_score=DEFAULT_MASTERY)
        db.add(mastery)
        await db.flush()
    return mastery


@router.get("/{skill_id}/next-question", response_model=QuestionOut)
async def next_question(
    skill_id: uuid.UUID,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    skill = await db.get(Skill, skill_id)
    if skill is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found")

    questions_result = await db.execute(select(Question).where(Question.skill_id == skill_id))
    questions = questions_result.scalars().all()
    if not questions:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No questions for this skill yet")

    mastery = await _get_or_create_mastery(db, current_user.id, skill_id)
    await db.commit()

    recent_result = await db.execute(
        select(Attempt.question_id)
        .join(Question, Question.id == Attempt.question_id)
        .where(Attempt.user_id == current_user.id, Question.skill_id == skill_id)
        .order_by(desc(Attempt.answered_at))
        .limit(RECENT_QUESTIONS_TO_AVOID)
    )
    recent_ids = {row[0] for row in recent_result.all()}

    question = pick_next_question(mastery.current_score, questions, exclude_ids=recent_ids)
    return question


@router.post("/answer", response_model=AnswerResponse)
async def submit_answer(
    payload: AnswerRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    question = await db.get(Question, payload.question_id)
    if question is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Question not found")

    mastery = await _get_or_create_mastery(db, current_user.id, question.skill_id)
    previous_score = mastery.current_score
    correct = payload.answer.strip().lower() == question.correct_answer.strip().lower()
    new_score = update_mastery(previous_score, question.difficulty_score, correct)

    mastery.current_score = new_score
    db.add(Attempt(user_id=current_user.id, question_id=question.id, correct=correct))
    db.add(MasteryHistory(user_id=current_user.id, skill_id=question.skill_id, score=new_score))
    await db.commit()

    # mastery changed, so the cached leaderboard for this skill is stale now
    await redis_client.delete(f"leaderboard:{question.skill_id}")

    return AnswerResponse(
        correct=correct,
        correct_answer=question.correct_answer,
        previous_mastery_score=previous_score,
        new_mastery_score=new_score,
    )
