"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import RequireAuth from "@/components/RequireAuth";
import MasteryRing from "@/components/MasteryRing";
import { api, ApiError } from "@/lib/api";
import type { AnswerResult, Question, Skill } from "@/lib/types";

function PracticeContent() {
  const params = useParams<{ skillId: string }>();
  const router = useRouter();
  const skillId = params.skillId;

  const [skill, setSkill] = useState<Skill | null>(null);
  const [question, setQuestion] = useState<Question | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<AnswerResult | null>(null);
  const [displayScore, setDisplayScore] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // guards against out-of-order responses (e.g. React Strict Mode firing this
  // effect twice in dev): only the most recently started request may apply its result
  const requestIdRef = useRef(0);

  const loadQuestion = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    setIsLoading(true);
    setError(null);
    setSelected(null);
    setFeedback(null);
    try {
      const q = await api.get<Question>(`/practice/${skillId}/next-question`);
      if (requestIdRef.current !== requestId) return;
      setQuestion(q);
    } catch (err) {
      if (requestIdRef.current !== requestId) return;
      setError(err instanceof ApiError ? err.message : "Could not load a question.");
    } finally {
      if (requestIdRef.current === requestId) setIsLoading(false);
    }
  }, [skillId]);

  useEffect(() => {
    api
      .get<Skill[]>("/skills")
      .then((skills) => {
        const match = skills.find((s) => s.id === skillId);
        if (match) {
          setSkill(match);
          setDisplayScore(match.mastery_score);
        }
      })
      .catch(() => {
        // non-fatal, header just won't show skill name
      });
    // standard fetch-on-mount-or-param-change pattern; loadQuestion sets state internally
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadQuestion();
  }, [skillId, loadQuestion]);

  async function handleSubmit() {
    if (!question || !selected) return;
    setIsSubmitting(true);
    setError(null);
    try {
      const result = await api.post<AnswerResult>("/practice/answer", {
        question_id: question.id,
        answer: selected,
      });
      setFeedback(result);
      setDisplayScore(result.new_mastery_score);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit answer.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-6 py-16">
      <button
        onClick={() => router.push("/dashboard")}
        className="mb-6 self-start text-sm text-white/50 hover:text-white transition-colors"
      >
        ← Back to dashboard
      </button>

      <div className="glass-card flex items-center justify-between rounded-2xl p-6">
        <div>
          <p className="text-xs uppercase tracking-wide text-accent-fuchsia">
            {skill?.subject ?? "Skill"}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-white">{skill?.name ?? "Practice"}</h1>
        </div>
        {displayScore !== null && <MasteryRing score={displayScore} size={72} />}
      </div>

      {error && <div className="mt-6 glass-card rounded-xl p-6 text-red-400">{error}</div>}

      {isLoading && !error && (
        <div className="mt-6 glass-card rounded-xl p-6 text-white/50">Loading question...</div>
      )}

      <AnimatePresence mode="sync">
        {question && !isLoading && (
          <motion.div
            key={question.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="glass-card mt-6 rounded-2xl p-8"
          >
            <p className="text-xs text-white/40">Difficulty {question.difficulty_score.toFixed(0)} / 10</p>
            <h2 className="mt-2 text-xl font-medium text-white">{question.question_text}</h2>

            <div className="mt-6 flex flex-col gap-3">
              {question.choices.map((choice) => {
                const isPicked = selected === choice;
                const isCorrectChoice = feedback && choice === feedback.correct_answer;
                const isWrongPick = feedback && isPicked && !feedback.correct;

                let stateClasses = "border-border-soft text-white/70 hover:border-white/30";
                if (!feedback && isPicked) stateClasses = "border-accent-violet bg-accent-violet/10 text-white";
                if (feedback && isCorrectChoice) stateClasses = "border-green-400 bg-green-400/10 text-white";
                if (feedback && isWrongPick) stateClasses = "border-red-400 bg-red-400/10 text-white";

                return (
                  <button
                    key={choice}
                    disabled={!!feedback}
                    onClick={() => setSelected(choice)}
                    className={`rounded-xl border px-5 py-3 text-left transition-colors disabled:cursor-not-allowed ${stateClasses}`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>

            {!feedback ? (
              <button
                onClick={handleSubmit}
                disabled={!selected || isSubmitting}
                className="btn-glow mt-6 w-full rounded-full bg-gradient-to-r from-accent-violet to-accent-fuchsia px-6 py-2.5 font-medium text-white disabled:opacity-40"
              >
                {isSubmitting ? "Checking..." : "Submit answer"}
              </button>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-6 flex flex-col gap-4"
              >
                <p className={feedback.correct ? "text-green-400" : "text-red-400"}>
                  {feedback.correct
                    ? "Correct!"
                    : `Not quite. The correct answer was "${feedback.correct_answer}".`}
                </p>
                <button
                  onClick={loadQuestion}
                  className="btn-glow w-full rounded-full bg-gradient-to-r from-accent-violet to-accent-fuchsia px-6 py-2.5 font-medium text-white"
                >
                  Next question
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

export default function PracticePage() {
  return (
    <RequireAuth>
      <PracticeContent />
    </RequireAuth>
  );
}
