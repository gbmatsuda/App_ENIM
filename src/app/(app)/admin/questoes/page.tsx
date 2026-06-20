import { createClient } from "@/lib/supabase/server";
import QuestionForm from "./QuestionForm";
import QuestionTable from "./QuestionTable";

export default async function AdminQuestoesPage() {
  const supabase = await createClient();

  const [{ data: questions }, { data: categories }, { count }] = await Promise.all([
    supabase
      .from("questions")
      .select("*, category:categories(name)")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("categories").select("*").order("name"),
    supabase.from("questions").select("*", { count: "exact", head: true }).eq("active", true),
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-700">Banco de Questões</h1>
        <p className="text-gray-500 mt-1">{count ?? 0} questão(ões) ativa(s) no banco.</p>
      </div>

      <div className="card">
        <h2 className="font-semibold text-navy-700 mb-4">Adicionar questão</h2>
        <QuestionForm categories={categories ?? []} />
      </div>

      <div className="card p-0 overflow-hidden">
        <QuestionTable questions={questions ?? []} />
      </div>
    </div>
  );
}
