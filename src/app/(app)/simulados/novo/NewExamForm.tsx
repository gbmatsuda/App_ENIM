"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Category, EXAM_TOTAL_QUESTIONS, EXAM_DURATION_MINUTES } from "@/types";
import { Timer, Infinity as InfinityIcon } from "lucide-react";

export default function NewExamForm({
  categories,
  totalAvailable,
}: {
  categories: Category[];
  totalAvailable: number;
}) {
  const router = useRouter();
  const supabase = createClient();

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [timedMode, setTimedMode] = useState<boolean>(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function toggleCategory(id: string) {
    setSelectedCategories((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (totalAvailable < EXAM_TOTAL_QUESTIONS) {
      setError(
        `O banco possui apenas ${totalAvailable} questões. São necessárias ${EXAM_TOTAL_QUESTIONS} para gerar um simulado.`
      );
      return;
    }

    setLoading(true);

    // Busca questões aleatórias filtradas por categoria
    let query = supabase
      .from("questions")
      .select("id")
      .eq("active", true);

    if (selectedCategories.length > 0) {
      query = query.in("category_id", selectedCategories);
    }

    const { data: allIds } = await query;

    if (!allIds || allIds.length < EXAM_TOTAL_QUESTIONS) {
      setError(
        `Não há questões suficientes nos temas selecionados (${allIds?.length ?? 0} disponíveis, mínimo ${EXAM_TOTAL_QUESTIONS}).`
      );
      setLoading(false);
      return;
    }

    // Embaralha e pega 30
    const shuffled = allIds.sort(() => Math.random() - 0.5).slice(0, EXAM_TOTAL_QUESTIONS);

    const { data: { user } } = await supabase.auth.getUser();

    const title =
      selectedCategories.length === 0
        ? "Simulado Aleatório"
        : `Simulado — ${selectedCategories.length} tema(s) selecionado(s)`;

    const { data: exam, error: examError } = await supabase
      .from("exams")
      .insert({
        user_id: user!.id,
        title,
        category_ids: selectedCategories.length > 0 ? selectedCategories : null,
        total_questions: EXAM_TOTAL_QUESTIONS,
        duration_minutes: timedMode ? EXAM_DURATION_MINUTES : null,
        status: "in_progress",
      })
      .select()
      .single();

    if (examError || !exam) {
      setError("Erro ao criar o simulado. Tente novamente.");
      setLoading(false);
      return;
    }

    // Cria as 30 respostas em branco
    await supabase.from("exam_answers").insert(
      shuffled.map((q) => ({
        exam_id: exam.id,
        question_id: q.id,
      }))
    );

    router.push(`/simulados/${exam.id}`);
  }

  return (
    <form onSubmit={handleStart} className="space-y-6">
      {/* Modo de tempo */}
      <div className="card space-y-4">
        <h2 className="font-semibold text-navy-700">Modo de tempo</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTimedMode(true)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors ${
              timedMode
                ? "border-navy-500 bg-navy-50 text-navy-700"
                : "border-gray-200 hover:border-gray-300 text-gray-600"
            }`}
          >
            <Timer className="w-6 h-6" />
            <span className="font-medium text-sm">Com tempo</span>
            <span className="text-xs text-gray-500">2 horas (padrão Marinha)</span>
          </button>

          <button
            type="button"
            onClick={() => setTimedMode(false)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-colors ${
              !timedMode
                ? "border-navy-500 bg-navy-50 text-navy-700"
                : "border-gray-200 hover:border-gray-300 text-gray-600"
            }`}
          >
            <InfinityIcon className="w-6 h-6" />
            <span className="font-medium text-sm">Tempo livre</span>
            <span className="text-xs text-gray-500">Sem limite de tempo</span>
          </button>
        </div>
      </div>

      {/* Filtro por categoria */}
      <div className="card space-y-4">
        <div>
          <h2 className="font-semibold text-navy-700">Temas (opcional)</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Deixe em branco para simulado completamente aleatório.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => toggleCategory(cat.id)}
              className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                selectedCategories.includes(cat.id)
                  ? "bg-navy-500 text-white border-navy-500"
                  : "border-gray-200 text-gray-700 hover:border-navy-300 hover:bg-navy-50"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
        {selectedCategories.length === 0 && (
          <p className="text-xs text-gray-400">Nenhum tema selecionado — simulado aleatório.</p>
        )}
      </div>

      {/* Resumo */}
      <div className="bg-navy-50 border border-navy-200 rounded-xl p-4 text-sm text-navy-700 space-y-1">
        <p>📋 <strong>30 questões</strong> aleatórias</p>
        <p>⏱ {timedMode ? "Tempo limite: 2 horas" : "Sem limite de tempo"}</p>
        <p>✅ Aprovação com <strong>15 acertos (50%)</strong></p>
        {selectedCategories.length > 0 && (
          <p>📚 Temas: {selectedCategories.length} selecionado(s)</p>
        )}
      </div>

      {error && (
        <p className="text-red-600 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {totalAvailable < EXAM_TOTAL_QUESTIONS && (
        <p className="text-amber-600 text-sm bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          ⚠️ Banco de questões insuficiente: {totalAvailable}/{EXAM_TOTAL_QUESTIONS} questões disponíveis.
        </p>
      )}

      <button
        type="submit"
        disabled={loading || totalAvailable < EXAM_TOTAL_QUESTIONS}
        className="btn-primary w-full py-3 text-base"
      >
        {loading ? "Gerando simulado..." : "Iniciar Simulado"}
      </button>
    </form>
  );
}
