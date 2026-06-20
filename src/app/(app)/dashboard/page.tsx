import { createClient } from "@/lib/supabase/server";
import { PlayCircle, ClipboardList, BookOpen, TrendingUp } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [{ count: lessonCount }, { count: materialCount }, { data: recentExams }] =
    await Promise.all([
      supabase.from("lessons").select("*", { count: "exact", head: true }).eq("active", true),
      supabase.from("materials").select("*", { count: "exact", head: true }).eq("active", true),
      supabase
        .from("exams")
        .select("id, title, score, total_questions, status, finished_at, started_at")
        .eq("user_id", user!.id)
        .eq("status", "finished")
        .order("finished_at", { ascending: false })
        .limit(5),
    ]);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user!.id)
    .single();

  const avgScore =
    recentExams && recentExams.length > 0
      ? Math.round(
          (recentExams.reduce((acc, e) => acc + ((e.score ?? 0) / e.total_questions) * 100, 0) /
            recentExams.length)
        )
      : null;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-700">
          Olá, {profile?.full_name?.split(" ")[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Bem-vindo à plataforma da Escola Náutica Imperial Marinheiro.</p>
      </div>

      {/* Cards de resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link href="/aulas" className="card hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:bg-navy-500 transition-colors">
              <PlayCircle className="w-6 h-6 text-navy-500 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-2xl font-bold text-navy-700">{lessonCount ?? 0}</p>
              <p className="text-sm text-gray-500">Aulas disponíveis</p>
            </div>
          </div>
        </Link>

        <Link href="/simulados" className="card hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center group-hover:bg-navy-500 transition-colors">
              <ClipboardList className="w-6 h-6 text-green-600 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-2xl font-bold text-navy-700">{recentExams?.length ?? 0}</p>
              <p className="text-sm text-gray-500">Simulados realizados</p>
            </div>
          </div>
        </Link>

        <Link href="/materiais" className="card hover:shadow-md transition-shadow group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center group-hover:bg-navy-500 transition-colors">
              <BookOpen className="w-6 h-6 text-amber-600 group-hover:text-white transition-colors" />
            </div>
            <div>
              <p className="text-2xl font-bold text-navy-700">{materialCount ?? 0}</p>
              <p className="text-sm text-gray-500">Materiais disponíveis</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Desempenho e simulados recentes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Desempenho médio */}
        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-navy-500" />
            <h2 className="font-semibold text-navy-700">Desempenho médio</h2>
          </div>
          {avgScore !== null ? (
            <div className="text-center py-4">
              <p className="text-5xl font-bold text-navy-700">{avgScore}%</p>
              <p className="text-sm text-gray-500 mt-2">nos últimos {recentExams!.length} simulados</p>
              <div className="mt-4 h-3 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${avgScore >= 50 ? "bg-green-500" : "bg-red-500"}`}
                  style={{ width: `${avgScore}%` }}
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Mínimo para aprovação: 50%</p>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <ClipboardList className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Nenhum simulado realizado ainda</p>
              <Link href="/simulados/novo" className="mt-3 inline-block btn-primary text-sm">
                Fazer primeiro simulado
              </Link>
            </div>
          )}
        </div>

        {/* Simulados recentes */}
        <div className="card">
          <h2 className="font-semibold text-navy-700 mb-4">Simulados recentes</h2>
          {recentExams && recentExams.length > 0 ? (
            <div className="space-y-3">
              {recentExams.map((exam) => {
                const pct = Math.round(((exam.score ?? 0) / exam.total_questions) * 100);
                const passed = pct >= 50;
                return (
                  <Link
                    key={exam.id}
                    href={`/simulados/${exam.id}`}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-gray-800">{exam.title}</p>
                      <p className="text-xs text-gray-400">
                        {exam.score}/{exam.total_questions} acertos
                      </p>
                    </div>
                    <span
                      className={`badge ${passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                      {pct}% {passed ? "✓" : "✗"}
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              <p className="text-sm">Sem simulados concluídos ainda.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
