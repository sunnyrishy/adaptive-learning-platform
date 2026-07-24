export type UserRole = "student" | "teacher";

export interface Skill {
  id: string;
  name: string;
  subject: string;
  description: string;
  mastery_score: number;
}

export interface Question {
  id: string;
  skill_id: string;
  question_text: string;
  choices: string[];
  difficulty_score: number;
}

export interface AnswerResult {
  correct: boolean;
  correct_answer: string;
  previous_mastery_score: number;
  new_mastery_score: number;
}

export interface ProgressPoint {
  score: number;
  recorded_at: string;
}

export interface SkillProgress {
  skill_id: string;
  skill_name: string;
  history: ProgressPoint[];
}

export interface LeaderboardEntry {
  user_id: string;
  email: string;
  score: number;
  rank: number;
}

export interface TeacherOverviewRow {
  student_email: string;
  skill_name: string;
  mastery_score: number;
}
