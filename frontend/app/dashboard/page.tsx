"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import RequireAuth from "@/components/RequireAuth";
import MasteryRing from "@/components/MasteryRing";
import { api, ApiError } from "@/lib/api";
import type { Skill } from "@/lib/types";

function DashboardContent() {
  const [skills, setSkills] = useState<Skill[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<Skill[]>("/skills")
      .then(setSkills)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load skills."));
  }, []);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-16">
      <h1 className="text-3xl font-bold text-white">Your skills</h1>
      <p className="mt-2 text-white/60">Mastery scores update in real time as you practice.</p>

      {error && (
        <div className="mt-8 glass-card rounded-xl p-6 text-red-400">{error}</div>
      )}

      {!error && skills === null && (
        <div className="mt-8 glass-card rounded-xl p-6 text-white/50">Loading skills...</div>
      )}

      {skills && skills.length === 0 && (
        <div className="mt-8 glass-card rounded-xl p-6 text-white/50">
          No skills available yet. Check back soon.
        </div>
      )}

      {skills && skills.length > 0 && (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {skills.map((skill, i) => (
            <motion.div
              key={skill.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              whileHover={{ y: -4 }}
              className="glass-card flex flex-col items-center gap-4 rounded-2xl p-6 text-center"
            >
              <MasteryRing score={skill.mastery_score} />
              <div>
                <p className="text-xs uppercase tracking-wide text-accent-fuchsia">{skill.subject}</p>
                <h2 className="mt-1 text-lg font-semibold text-white">{skill.name}</h2>
                <p className="mt-1 text-sm text-white/50">{skill.description}</p>
              </div>
              <Link
                href={`/practice/${skill.id}`}
                className="btn-glow mt-2 rounded-full bg-gradient-to-r from-accent-violet to-accent-fuchsia px-6 py-2 text-sm font-medium text-white"
              >
                Practice
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </main>
  );
}

export default function DashboardPage() {
  return (
    <RequireAuth>
      <DashboardContent />
    </RequireAuth>
  );
}
