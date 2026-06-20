import { createClient } from "@/lib/supabase/server";
import NewExamForm from "./NewExamForm";

export default async function NovoSimuladoPage() {
  const supabase = await createClient();

  const [{ data: categories }, { count: totalQuestions }] = await Promise.all([
    supabase.from("categories").select("*").order("name"),
    supabase.from("questions").select("*", { count: "exact", head: true }).eq("active", true),
  ]);

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-navy-700 mb-2">Novo Simulado</h1>
      <p className="text-gray-500 mb-8">
        30 questões · Tempo padrão: 2h · Aprovação: 50% (15 acertos)
      </p>
      <NewExamForm categories={categories ?? []} totalAvailable={totalQuestions ?? 0} />
    </div>
  );
}
