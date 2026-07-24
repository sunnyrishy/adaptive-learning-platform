from dataclasses import dataclass

from app.services.mastery_engine import (
    expected_success_probability,
    pick_next_question,
    target_difficulty,
    update_mastery,
)


def test_expected_probability_is_50_percent_at_equal_level():
    assert abs(expected_success_probability(mastery=5, difficulty=5) - 0.5) < 1e-9


def test_expected_probability_drops_as_question_gets_harder():
    easy = expected_success_probability(mastery=5, difficulty=3)
    hard = expected_success_probability(mastery=5, difficulty=8)
    assert easy > 0.5 > hard


def test_correct_on_hard_question_raises_mastery_more_than_correct_on_easy():
    gain_hard = update_mastery(mastery=5, difficulty=9, correct=True) - 5
    gain_easy = update_mastery(mastery=5, difficulty=2, correct=True) - 5
    assert gain_hard > gain_easy > 0


def test_wrong_answer_lowers_mastery():
    new_score = update_mastery(mastery=5, difficulty=5, correct=False)
    assert new_score < 5


def test_wrong_on_easy_question_hurts_more_than_wrong_on_hard():
    drop_easy = 5 - update_mastery(mastery=5, difficulty=1, correct=False)
    drop_hard = 5 - update_mastery(mastery=5, difficulty=9, correct=False)
    assert drop_easy > drop_hard > 0


def test_mastery_stays_within_bounds():
    maxed = update_mastery(mastery=9.9, difficulty=10, correct=True)
    mined = update_mastery(mastery=0.1, difficulty=0, correct=False)
    assert 0 <= maxed <= 10
    assert 0 <= mined <= 10


def test_target_difficulty_is_below_mastery_for_70_percent_success():
    target = target_difficulty(mastery=5)
    assert target < 5
    assert abs(expected_success_probability(mastery=5, difficulty=target) - 0.7) < 1e-6


@dataclass
class FakeQuestion:
    id: int
    difficulty_score: float


def test_pick_next_question_picks_closest_to_target():
    # function allows a small tolerance band around the closest match for variety,
    # so just check it never reaches past that band
    questions = [FakeQuestion(id=i, difficulty_score=d) for i, d in enumerate([1, 3, 5, 7, 9])]
    chosen = pick_next_question(mastery=5, questions=questions)
    target = target_difficulty(mastery=5)
    best_gap = min(abs(q.difficulty_score - target) for q in questions)
    assert abs(chosen.difficulty_score - target) <= best_gap + 0.5


def test_pick_next_question_avoids_excluded_when_alternatives_exist():
    questions = [FakeQuestion(id=1, difficulty_score=5), FakeQuestion(id=2, difficulty_score=5)]
    chosen = pick_next_question(mastery=5, questions=questions, exclude_ids={1})
    assert chosen.id == 2


def test_pick_next_question_falls_back_when_all_excluded():
    questions = [FakeQuestion(id=1, difficulty_score=5)]
    chosen = pick_next_question(mastery=5, questions=questions, exclude_ids={1})
    assert chosen.id == 1
