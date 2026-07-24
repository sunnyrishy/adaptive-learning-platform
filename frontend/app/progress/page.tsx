"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import RequireAuth from "@/components/RequireAuth";
import { useAuth } from "@/lib/auth";
import { api, ApiError } from "@/lib/api";
import type { SkillProgress } from "@/lib/types";

function ProgressContent() {
  const { userId } = useAuth();
  const [progress, setProgress] = useState<SkillProgress[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    api
      .get<SkillProgress[]>(`/progress/${userId}`)
      .then(setProgress)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load progress."));
  }, [userId]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <h1 className="text-3xl font-bold text-white">Progress over time</h1>
      <p className="mt-2 text-white/60">Mastery score after each attempt, per skill.</p>

      {error && <div className="mt-8 glass-card rounded-xl p-6 text-red-400">{error}</div>}

      {!error && progress === null && (
        <div className="mt-8 glass-card rounded-xl p-6 text-white/50">Loading progress...</div>
      )}

      {progress && progress.length === 0 && (
        <div className="mt-8 glass-card rounded-xl p-6 text-white/50">
          No attempts yet. Head to the dashboard and practice a skill to see your progress here.
        </div>
      )}

      {progress && progress.length > 0 && (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {progress.map((skill, i) => (
            <motion.div
              key={skill.skill_id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="glass-card rounded-2xl p-6"
            >
              <h2 className="text-lg font-semibold text-white">{skill.skill_name}</h2>
              {skill.history.length === 0 ? (
                <p className="mt-6 text-sm text-white/40">No attempts yet.</p>
              ) : (
                <div className="mt-4 h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={skill.history.map((point, idx) => ({
                        attempt: idx + 1,
                        score: Number(point.score.toFixed(2)),
                      }))}
                    >
                      <defs>
                        <linearGradient id={`fill-${skill.skill_id}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.5} />
                          <stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis
                        dataKey="attempt"
                        stroke="rgba(255,255,255,0.4)"
                        tick={{ fontSize: 12 }}
                        label={{ value: "Attempt #", position: "insideBottom", offset: -4, fill: "rgba(255,255,255,0.4)", fontSize: 12 }}
                      />
                      <YAxis domain={[0, 10]} stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{ background: "#1a1622", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }}
                        labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                      />
                      <Area
                        type="monotone"
                        dataKey="score"
                        stroke="#d946ef"
                        strokeWidth={2}
                        fill={`url(#fill-${skill.skill_id})`}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function ProgressPage() {
  return (
    <RequireAuth>
      <ProgressContent />
    </RequireAuth>
  );
}
