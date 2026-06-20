import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import ExamPlayer from "./ExamPlayer";
import ExamResult from "./ExamResult";

export default async function ExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: exam } = await supabase
    .from("exams")
    .select("*")
    .eq("id", id)
    .eq("user_id", user!.id)
    .single();

  if (!exam) notFound();

  const { data: answers } = await supabase
    .from("exam_answers")
    .select("*, question:questions(id, statement, option_a, option_b, option_c, option_d, correct_option, explanation, category:categories(name))")
    .eq("exam_id", id)
    .order("id");

  if (!answers) notFound();

  if (exam.status === "finished") {
    return <ExamResult exam={exam} answers={answers} />;
  }

  return <ExamPlayer exam={exam} answers={answers} />;
}
