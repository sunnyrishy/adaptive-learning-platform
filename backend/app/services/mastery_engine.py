"""
Adaptive mastery engine.

Both mastery and question difficulty live on the same 0-10 scale.
After each answer we nudge mastery toward what the result implies about
the student's true skill, using an Elo-style update. Full plain-English
walkthrough is in the root README.
"""
import math
import random

SCALE = 3.0          # controls how sharply success probability drops off as the gap grows
K_BASE = 0.6          # base step size for a mastery update
MIN_SCORE = 0.0
MAX_SCORE = 10.0
DEFAULT_MASTERY = 5.0
TARGET_SUCCESS_RATE = 0.70


def expected_success_probability(mastery: float, difficulty: float, scale: float = SCALE) -> float:
    """Logistic curve: chance the student answers correctly given the gap between
    their mastery and the question's difficulty. Equal footing gives 50%."""
    return 1.0 / (1.0 + 10 ** ((difficulty - mastery) / scale))


def _k_factor(difficulty: float, k_base: float = K_BASE) -> float:
    """Harder questions carry more signal, so they swing mastery more in either
    direction. Ranges from 0.5x at difficulty 0 to 1.5x at difficulty 10."""
    return k_base * (0.5 + difficulty / 10.0)


def update_mastery(mastery: float, difficulty: float, correct: bool) -> float:
    """Elo-style update: move mastery toward the outcome, scaled by how
    surprising that outcome was. A correct answer on a question far above
    your mastery moves you a lot; a correct answer on an easy one barely moves you.
    """
    expected = expected_success_probability(mastery, difficulty)
    actual = 1.0 if correct else 0.0
    k = _k_factor(difficulty)
    new_score = mastery + k * (actual - expected)
    return max(MIN_SCORE, min(MAX_SCORE, new_score))


def target_difficulty(mastery: float, target_rate: float = TARGET_SUCCESS_RATE) -> float:
    """Difficulty that should give the student roughly `target_rate` chance of
    success right now. Solved from the same logistic curve used above.
    """
    odds = (1 - target_rate) / target_rate
    gap = SCALE * math.log10(odds)
    return max(MIN_SCORE, min(MAX_SCORE, mastery + gap))


def pick_next_question(mastery: float, questions: list, exclude_ids: set | None = None):
    """Pick the question whose difficulty sits closest to the target difficulty.
    Ties broken randomly among the closest few so students don't see the same
    question repeatedly at a given mastery level.
    """
    exclude_ids = exclude_ids or set()
    candidates = [q for q in questions if q.id not in exclude_ids] or list(questions)
    if not candidates:
        return None

    target = target_difficulty(mastery)
    candidates.sort(key=lambda q: abs(q.difficulty_score - target))
    closest_gap = abs(candidates[0].difficulty_score - target)
    top_matches = [q for q in candidates if abs(q.difficulty_score - target) <= closest_gap + 0.5]
    return random.choice(top_matches)
