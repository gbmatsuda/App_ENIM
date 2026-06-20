import { createClient } from "@/lib/supabase/server";
import { ClipboardList, Plus, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";
import { EXAM_PASSING_SCORE } from "@/types";

export default async function SimuladosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: exams } = await supabase
    .from("exams")
    .select("*")
    .eq("user_id", user!.id)
    .order("started_at", { ascending: false });

  const finished = exams?.filter((e) => e.status === "finished") ?? [];
  const inProgress = exams?.filter((e) => e.status === "in_progress") ?? [];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-navy-700">Simulados</h1>
          <p className="text-gray-500 mt-1">30 questões · Aprovação com 50% (15 acertos)</p>
        </div>
        <Link href="/simulados/novo" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Novo Simulado
        </Link>
      </div>

      {inProgress.length > 0 && (
        <section>
          <h2 className="font-semibold text-amber-600 mb-3">Em andamento</h2>
          <div className="space-y-3">
            {inProgress.map((exam) => (
              <Link
                key={exam.id}
                href={`/simulados/${exam.id}`}
                className="card flex items-center justify-between hover:shadow-md transition-shadow"
              >
                <div>
                  <p className="font-medium text-navy-700">{exam.title}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Iniciado em {new Date(exam.started_at).toLocaleString("pt-BR")}
                  </p>
                </div>
                <span className="badge bg-amber-100 text-amber-700">Continuar →</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {finished.length > 0 && (
        <section>
          <h2 className="font-semibold text-navy-600 mb-3">Histórico</h2>
          <div className="space-y-3">
            {finished.map((exam) => {
              const pct = Math.round(((exam.score ?? 0) / exam.total_questions) * 100);
              const passed = (exam.score ?? 0) >= EXAM_PASSING_SCORE;
              return (
                <Link
                  key={exam.id}
                  href={`/simulados/${exam.id}`}
                  className="card flex items-center justify-between hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center gap-3">
                    {passed ? (
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
                    )}
                    <div>
                      <p className="font-medium text-navy-700">{exam.title}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(exam.finished_at!).toLocaleString("pt-BR")}
                        {exam.duration_minutes === null && " · Tempo livre"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-lg ${passed ? "text-green-600" : "text-red-500"}`}>
                      {pct}%
                    </p>
                    <p className="text-xs text-gray-400">
                      {exam.score}/{exam.total_questions} acertos
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {(!exams || exams.length === 0) && (
        <div className="text-center py-16 text-gray-400">
          <ClipboardList className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p className="mb-4">Você ainda não realizou nenhum simulado.</p>
          <Link href="/simulados/novo" className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Fazer primeiro simulado
          </Link>
        </div>
      )}
    </div>
  );
}
