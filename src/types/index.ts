export type Role = "student" | "admin";
export type Option = "a" | "b" | "c" | "d";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  created_at: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  video_url: string;
  video_type: "youtube" | "drive";
  thumbnail_url: string | null;
  duration_minutes: number | null;
  order_index: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  category?: Category;
}

export interface Material {
  id: string;
  title: string;
  description: string | null;
  category_id: string | null;
  file_path: string;
  file_name: string;
  file_size_kb: number | null;
  file_type: string;
  active: boolean;
  created_at: string;
  category?: Category;
}

export interface Question {
  id: string;
  statement: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: Option;
  explanation: string | null;
  category_id: string | null;
  active: boolean;
  created_at: string;
  category?: Category;
}

export interface Exam {
  id: string;
  user_id: string;
  title: string;
  category_ids: string[] | null;
  total_questions: number;
  duration_minutes: number | null; // null = tempo livre
  score: number | null;
  started_at: string;
  finished_at: string | null;
  status: "in_progress" | "finished";
}

export interface ExamAnswer {
  id: string;
  exam_id: string;
  question_id: string;
  selected_option: Option | null;
  is_correct: boolean | null;
  answered_at: string | null;
  question?: Question;
}

export const EXAM_TOTAL_QUESTIONS = 30;
export const EXAM_PASSING_SCORE = 15; // 50% de 30
export const EXAM_DURATION_MINUTES = 120; // 2h padrão
