import uuid
from datetime import datetime

from pydantic import BaseModel


class SkillResponse(BaseModel):
    id: uuid.UUID
    name: str
    subject: str
    description: str
    mastery_score: float

    model_config = {"from_attributes": True}


class QuestionOut(BaseModel):
    """Never includes correct_answer, this is what the client sees."""

    id: uuid.UUID
    skill_id: uuid.UUID
    question_text: str
    choices: list[str]
    difficulty_score: float

    model_config = {"from_attributes": True}


class AnswerRequest(BaseModel):
    question_id: uuid.UUID
    answer: str


class AnswerResponse(BaseModel):
    correct: bool
    correct_answer: str
    previous_mastery_score: float
    new_mastery_score: float


class ProgressPoint(BaseModel):
    score: float
    recorded_at: datetime


class SkillProgress(BaseModel):
    skill_id: uuid.UUID
    skill_name: str
    history: list[ProgressPoint]


class LeaderboardEntry(BaseModel):
    user_id: uuid.UUID
    email: str
    score: float
    rank: int


class TeacherOverviewRow(BaseModel):
    student_email: str
    skill_name: str
    mastery_score: float
