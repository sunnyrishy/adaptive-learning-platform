"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import GradientBlobs from "@/components/GradientBlobs";
import AnimatedCounter from "@/components/AnimatedCounter";

const SKILLS = [
  { name: "Arithmetic", subject: "Math" },
  { name: "Algebra Basics", subject: "Math" },
  { name: "Fractions & Decimals", subject: "Math" },
  { name: "Grammar & Punctuation", subject: "English" },
  { name: "Reading Comprehension", subject: "English" },
];

const STEPS = [
  {
    title: "Answer a question",
    body: "Every question in the bank carries a difficulty score from 1 to 10, right alongside your own mastery score on the same scale.",
  },
  {
    title: "Score adjusts instantly",
    body: "An Elo-style update nudges your mastery based on how surprising the result was. Beating a hard question moves you more than beating an easy one.",
  },
  {
    title: "Next question adapts",
    body: "The engine always aims for a question that gives you roughly a 70% shot at success, challenging enough to grow, easy enough to keep you moving.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

export default function Home() {
  return (
    <main className="flex-1 bg-background">
      <section className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 text-center">
        <GradientBlobs />
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 mb-6 rounded-full border border-border-soft px-4 py-1.5 text-xs uppercase tracking-[0.2em] text-white/60"
        >
          Adaptive Mastery Engine
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="relative z-10 max-w-4xl text-5xl font-bold tracking-tight text-white sm:text-7xl"
        >
          Practice that <span className="gradient-text">levels up</span> with you
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="relative z-10 mt-6 max-w-xl text-lg text-white/60"
        >
          Every answer updates a live mastery score and picks your next question to match it,
          not too easy, not too hard.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="relative z-10 mt-10 flex flex-col gap-4 sm:flex-row"
        >
          <Link
            href="/register"
            className="btn-glow rounded-full bg-gradient-to-r from-accent-violet to-accent-fuchsia px-8 py-3 font-medium text-white"
          >
            Start learning free
          </Link>
          <Link
            href="/login"
            className="rounded-full border border-border-soft px-8 py-3 font-medium text-white/80 transition-colors hover:border-white/30 hover:text-white"
          >
            Log in
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="glass-card relative z-10 mt-16 flex items-center gap-8 rounded-2xl px-8 py-5"
        >
          <div className="text-left">
            <p className="text-xs uppercase tracking-wide text-white/50">Live mastery</p>
            <AnimatedCounter value={8.4} decimals={1} className="text-3xl font-semibold text-white" />
          </div>
          <div className="h-10 w-px bg-border-soft" />
          <div className="text-left">
            <p className="text-xs uppercase tracking-wide text-white/50">Target success rate</p>
            <p className="text-3xl font-semibold text-white">70%</p>
          </div>
        </motion.div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-32">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          transition={{ duration: 0.6 }}
          className="text-center text-3xl font-bold text-white sm:text-4xl"
        >
          How the mastery engine works
        </motion.h2>
        <div className="mt-16 grid gap-6 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              variants={fadeUp}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              whileHover={{ y: -4 }}
              className="glass-card rounded-2xl p-8"
            >
              <div className="mb-4 text-sm font-mono text-accent-violet">0{i + 1}</div>
              <h3 className="text-xl font-semibold text-white">{step.title}</h3>
              <p className="mt-3 text-white/60">{step.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="skills" className="mx-auto max-w-6xl px-6 pb-32">
        <motion.h2
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          transition={{ duration: 0.6 }}
          className="text-center text-3xl font-bold text-white sm:text-4xl"
        >
          Five skills to practice, day one
        </motion.h2>
        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SKILLS.map((skill, i) => (
            <motion.div
              key={skill.name}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              variants={fadeUp}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              whileHover={{ y: -4, boxShadow: "0 0 32px rgba(139,92,246,0.25)" }}
              className="glass-card rounded-2xl p-6"
            >
              <p className="text-xs uppercase tracking-wide text-accent-fuchsia">{skill.subject}</p>
              <h3 className="mt-2 text-lg font-semibold text-white">{skill.name}</h3>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 pb-32 text-center">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Ready to find your <span className="gradient-text">edge</span>?
          </h2>
          <Link
            href="/register"
            className="btn-glow mt-8 inline-block rounded-full bg-gradient-to-r from-accent-violet to-accent-fuchsia px-8 py-3 font-medium text-white"
          >
            Create a free account
          </Link>
        </motion.div>
      </section>

      <footer className="border-t border-border-soft px-6 py-10 text-center text-sm text-white/40">
        Built with FastAPI, PostgreSQL, Redis and Next.js.
      </footer>
    </main>
  );
}
