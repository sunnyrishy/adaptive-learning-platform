"""Seeds the database with 5 skills and 15 questions each, plus one demo login.

Run after migrations are applied:
    python seed.py
"""
import asyncio

from sqlalchemy import select

from app.core.security import hash_password
from app.db.session import AsyncSessionLocal
from app.models.question import Question
from app.models.skill import Skill
from app.models.user import User, UserRole

# (difficulty, question_text, choices, correct_answer)
SKILL_QUESTIONS: dict[str, tuple[str, str, list[tuple[float, str, list[str], str]]]] = {
    "Arithmetic": ("Math", "Addition, subtraction, multiplication and division with whole numbers.", [
        (1, "What is 2 + 3?", ["4", "5", "6", "7"], "5"),
        (1, "What is 9 - 4?", ["3", "4", "5", "6"], "5"),
        (2, "What is 7 + 6?", ["12", "13", "14", "15"], "13"),
        (2, "What is 15 - 8?", ["6", "7", "8", "9"], "7"),
        (3, "What is 6 x 4?", ["20", "22", "24", "26"], "24"),
        (3, "What is 36 / 6?", ["5", "6", "7", "8"], "6"),
        (4, "What is 23 + 48?", ["61", "70", "71", "72"], "71"),
        (4, "What is 82 - 37?", ["43", "44", "45", "55"], "45"),
        (5, "What is 12 x 11?", ["121", "122", "132", "133"], "132"),
        (5, "What is 144 / 12?", ["10", "11", "12", "13"], "12"),
        (6, "What is 9 x 13?", ["107", "117", "127", "108"], "117"),
        (7, "What is 234 + 489?", ["712", "713", "723", "733"], "723"),
        (8, "What is 27 x 14?", ["368", "378", "388", "398"], "378"),
        (9, "What is 512 / 16?", ["30", "31", "32", "34"], "32"),
        (10, "What is 17 x 23?", ["381", "391", "401", "411"], "391"),
    ]),
    "Algebra Basics": ("Math", "Solving simple linear equations and expressions.", [
        (1, "Solve for x: x + 2 = 5", ["1", "2", "3", "4"], "3"),
        (1, "Solve for x: x - 1 = 4", ["3", "4", "5", "6"], "5"),
        (2, "Solve for x: 2x = 10", ["4", "5", "6", "8"], "5"),
        (2, "Solve for x: x + 7 = 12", ["3", "4", "5", "6"], "5"),
        (3, "Solve for x: 3x - 2 = 10", ["3", "4", "5", "6"], "4"),
        (3, "Solve for x: x/2 = 9", ["16", "17", "18", "19"], "18"),
        (4, "Solve for x: 4x + 5 = 21", ["3", "4", "5", "6"], "4"),
        (4, "Solve for x: 2(x + 3) = 16", ["4", "5", "6", "7"], "5"),
        (5, "Solve for x: 5x - 3 = 2x + 9", ["3", "4", "5", "6"], "4"),
        (5, "Simplify: 3x + 2x - x", ["3x", "4x", "5x", "6x"], "4x"),
        (6, "Solve for x: 7x + 4 = 3x + 24", ["4", "5", "6", "7"], "5"),
        (7, "Solve for x: (x - 4)/3 = 5", ["17", "18", "19", "20"], "19"),
        (8, "Solve for x: 2x^2 = 32 (x > 0)", ["2", "3", "4", "5"], "4"),
        (9, "Solve for x: 3(2x - 1) = 4(x + 2)", ["4.5", "5", "5.5", "6"], "5.5"),
        (10, "Solve for x: x^2 - 5x + 6 = 0 (larger root)", ["1", "2", "3", "4"], "3"),
    ]),
    "Fractions & Decimals": ("Math", "Comparing, converting and operating on fractions and decimals.", [
        (1, "What is 1/2 + 1/2?", ["1/4", "1", "3/2", "2"], "1"),
        (1, "What is 0.5 as a fraction?", ["1/2", "1/4", "1/5", "2/5"], "1/2"),
        (2, "What is 1/4 + 1/4?", ["1/8", "1/2", "3/4", "1"], "1/2"),
        (2, "What is 3/10 as a decimal?", ["0.3", "0.03", "3.0", "0.13"], "0.3"),
        (3, "What is 2/3 + 1/3?", ["1/3", "2/3", "1", "4/3"], "1"),
        (3, "What is 0.75 as a fraction?", ["3/4", "1/4", "7/5", "3/5"], "3/4"),
        (4, "What is 1/2 x 1/3?", ["1/6", "1/5", "2/3", "1/3"], "1/6"),
        (4, "What is 1.25 + 0.5?", ["1.55", "1.65", "1.75", "1.85"], "1.75"),
        (5, "What is 3/4 - 1/4?", ["1/4", "1/2", "3/4", "1"], "1/2"),
        (5, "What is 2/5 as a decimal?", ["0.2", "0.4", "0.25", "0.5"], "0.4"),
        (6, "What is 5/6 - 1/3?", ["1/2", "1/3", "2/3", "1/6"], "1/2"),
        (7, "What is 2/3 x 3/4?", ["1/2", "2/3", "3/4", "5/12"], "1/2"),
        (8, "What is 7/8 divided by 1/4?", ["3.5", "7/32", "7", "8/28"], "3.5"),
        (9, "Order from smallest to largest: 5/8, 0.6, 2/3", ["0.6, 5/8, 2/3", "5/8, 0.6, 2/3", "2/3, 0.6, 5/8", "5/8, 2/3, 0.6"], "5/8, 0.6, 2/3"),
        (10, "What is 3 5/6 - 1 2/3?", ["2 1/6", "2 1/2", "2 1/3", "1 5/6"], "2 1/6"),
    ]),
    "Grammar & Punctuation": ("English", "Parts of speech, punctuation rules and sentence correction.", [
        (1, "Choose the correct word: 'She ___ to school every day.'", ["go", "goes", "going", "gone"], "goes"),
        (1, "Which word is a noun?", ["run", "quickly", "happiness", "blue"], "happiness"),
        (2, "Choose the correct plural of 'child'.", ["childs", "childes", "children", "childrens"], "children"),
        (2, "Which sentence is punctuated correctly?", ["Lets eat grandma.", "Let's eat, Grandma.", "Lets eat, grandma", "Let's eat grandma"], "Let's eat, Grandma."),
        (3, "Identify the verb: 'The cat sleeps on the mat.'", ["cat", "sleeps", "mat", "the"], "sleeps"),
        (3, "Choose the correct form: 'They ___ finished their homework.'", ["has", "have", "having", "had have"], "have"),
        (4, "Which word is an adverb?", ["quick", "quickly", "quickness", "quicken"], "quickly"),
        (4, "Choose the correctly capitalized sentence.", ["i live in paris.", "I live in Paris.", "I Live in paris.", "i Live in Paris."], "I live in Paris."),
        (5, "Identify the type of sentence: 'Close the door!'", ["Declarative", "Interrogative", "Imperative", "Exclamatory"], "Imperative"),
        (5, "Choose the correct word: '___ raining outside.'", ["Its", "It's", "Its'", "It is'"], "It's"),
        (6, "Which sentence uses correct subject-verb agreement?", ["The team are winning.", "The team is winning.", "The team am winning.", "The team be winning."], "The team is winning."),
        (6, "Choose the correctly punctuated sentence.", ["I bought apples oranges and bananas.", "I bought apples, oranges, and bananas.", "I bought apples, oranges and, bananas.", "I bought, apples oranges and bananas."], "I bought apples, oranges, and bananas."),
        (7, "Fix the dangling modifier: 'Running down the street, the tree blocked her path.'", ["Running down the street, her path was blocked by the tree.", "Running down the street, she found the tree blocking her path.", "The tree, running down the street, blocked her path.", "No error."], "Running down the street, she found the tree blocking her path."),
        (8, "Choose the correct sentence using a semicolon.", ["I have a test tomorrow; I can't go out tonight.", "I have a test tomorrow, I can't go out tonight.", "I have a test tomorrow; and I can't go out tonight.", "I have a test tomorrow: I can't go out tonight."], "I have a test tomorrow; I can't go out tonight."),
        (9, "Which sentence correctly uses the subjunctive mood?", ["If I was you, I would go.", "If I were you, I would go.", "If I am you, I would go.", "If I be you, I would go."], "If I were you, I would go."),
    ]),
    "Reading Comprehension": ("English", "Understanding short passages and answering inference questions.", [
        (1, "Passage: 'Tom has a red ball. He plays with it every day.' What color is Tom's ball?", ["Blue", "Green", "Red", "Yellow"], "Red"),
        (1, "Passage: 'The sun rises in the east.' Where does the sun rise?", ["North", "South", "East", "West"], "East"),
        (2, "Passage: 'Maria packed her bag before school because it was raining.' Why did Maria pack her bag?", ["She was going on vacation.", "It was raining.", "She forgot her books.", "She was moving houses."], "It was raining."),
        (2, "Passage: 'The dog barked loudly when the mail carrier arrived.' What made the dog bark?", ["A cat", "The mail carrier", "Thunder", "Another dog"], "The mail carrier"),
        (3, "Passage: 'After studying hard all week, Ana felt confident about her exam.' How did Ana feel?", ["Nervous", "Confident", "Bored", "Angry"], "Confident"),
        (3, "Passage: 'Even though it was cold, the children played outside happily.' What is the main idea?", ["The children were unhappy.", "The cold stopped the children from playing.", "The children enjoyed playing despite the cold.", "It was a warm day."], "The children enjoyed playing despite the cold."),
        (4, "Passage: 'The factory closed early because the machines broke down.' What caused the early closing?", ["A holiday", "Machine failure", "Low sales", "Staff shortage"], "Machine failure"),
        (4, "Passage: 'Jake was exhausted after running the marathon, but he felt proud.' What is Jake's overall feeling?", ["Regret", "Pride despite tiredness", "Anger", "Confusion"], "Pride despite tiredness"),
        (5, "Passage: 'The report was long, but easy to understand because of its clear headings.' Why was it easy to understand?", ["It was short.", "It had clear headings.", "It had pictures.", "It was in another language."], "It had clear headings."),
        (6, "Passage: 'Despite warnings, the hikers continued up the mountain as the storm approached.' What does this suggest?", ["They were cautious.", "They ignored the danger.", "They turned back immediately.", "They were unaware of the storm."], "They ignored the danger."),
        (7, "Passage: 'The company's profits fell for the third year in a row, prompting the board to replace the CEO.' Most likely reason?", ["Retirement", "Ongoing poor performance", "A scandal", "Promotion"], "Ongoing poor performance"),
        (8, "Passage: 'The novel is set in a dystopian future, but its themes of hope and resilience feel timeless.' Author's main point?", ["It is outdated.", "Its themes remain relevant despite the setting.", "It is only about the future.", "It lacks meaningful themes."], "Its themes remain relevant despite the setting."),
        (9, "Passage: 'Critics praised the cinematography but criticized the pacing, calling the first half slow.' Balanced summary?", ["Praised in every aspect.", "Criticized in every aspect.", "Strong visuals but pacing issues.", "No visual style."], "Strong visuals but pacing issues."),
        (10, "Passage: 'The policy failed because it ignored regional differences in infrastructure.' Main reason it failed?", ["It was poorly intentioned.", "It ignored regional infrastructure differences.", "It was too expensive.", "It lacked funding."], "It ignored regional infrastructure differences."),
        (10, "Passage: 'While sales rose, customer complaints tripled, raising doubts about long-term growth.' What tension does this reveal?", ["Sales and complaints both fell.", "Short-term growth may hide long-term problems.", "Complaints caused the sales rise.", "There is no tension."], "Short-term growth may hide long-term problems."),
    ]),
}

DEMO_USER_EMAIL = "demo@example.com"
DEMO_USER_PASSWORD = "password123"


async def seed() -> None:
    async with AsyncSessionLocal() as db:
        for skill_name, (subject, description, questions) in SKILL_QUESTIONS.items():
            result = await db.execute(select(Skill).where(Skill.name == skill_name))
            skill = result.scalar_one_or_none()
            if skill is None:
                skill = Skill(name=skill_name, subject=subject, description=description)
                db.add(skill)
                await db.flush()
                print(f"created skill: {skill_name}")

            existing = await db.execute(select(Question.question_text).where(Question.skill_id == skill.id))
            existing_texts = {row[0] for row in existing.all()}

            for difficulty, text, choices, answer in questions:
                if text in existing_texts:
                    continue
                db.add(Question(
                    skill_id=skill.id,
                    difficulty_score=difficulty,
                    question_text=text,
                    choices=choices,
                    correct_answer=answer,
                ))
            print(f"seeded {len(questions)} questions for {skill_name}")

        existing_user = await db.execute(select(User).where(User.email == DEMO_USER_EMAIL))
        if existing_user.scalar_one_or_none() is None:
            db.add(User(
                email=DEMO_USER_EMAIL,
                password_hash=hash_password(DEMO_USER_PASSWORD),
                role=UserRole.student,
            ))
            print(f"created demo user: {DEMO_USER_EMAIL} / {DEMO_USER_PASSWORD}")

        await db.commit()


if __name__ == "__main__":
    asyncio.run(seed())
