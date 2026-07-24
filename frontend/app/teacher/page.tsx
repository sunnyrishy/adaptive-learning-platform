"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import RequireAuth from "@/components/RequireAuth";
import { api, ApiError } from "@/lib/api";
import type { TeacherOverviewRow } from "@/lib/types";

function TeacherContent() {
  const [rows, setRows] = useState<TeacherOverviewRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<TeacherOverviewRow[]>("/teacher/overview")
      .then(setRows)
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load overview."));
  }, []);

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-16">
      <h1 className="text-3xl font-bold text-white">Class overview</h1>
      <p className="mt-2 text-white/60">Every student&apos;s mastery score, per skill.</p>

      {error && <div className="mt-8 glass-card rounded-xl p-6 text-red-400">{error}</div>}

      {!error && rows === null && (
        <div className="mt-8 glass-card rounded-xl p-6 text-white/50">Loading overview...</div>
      )}

      {rows && rows.length === 0 && (
        <div className="mt-8 glass-card rounded-xl p-6 text-white/50">
          No student activity yet.
        </div>
      )}

      {rows && rows.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="glass-card mt-8 overflow-hidden rounded-2xl"
        >
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border-soft text-white/50">
              <tr>
                <th className="px-6 py-3 font-medium">Student</th>
                <th className="px-6 py-3 font-medium">Skill</th>
                <th className="px-6 py-3 font-medium">Mastery</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr
                  key={`${row.student_email}-${row.skill_name}`}
                  className={i % 2 === 0 ? "bg-white/[0.02]" : ""}
                >
                  <td className="px-6 py-3 text-white">{row.student_email}</td>
                  <td className="px-6 py-3 text-white/70">{row.skill_name}</td>
                  <td className="px-6 py-3 text-white/70">{row.mastery_score.toFixed(2)} / 10</td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </main>
  );
}

export default function TeacherPage() {
  return (
    <RequireAuth role="teacher">
      <TeacherContent />
    </RequireAuth>
  );
}
