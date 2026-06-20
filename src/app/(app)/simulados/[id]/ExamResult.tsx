"use client";

import { useState } from "react";
import Link from "next/link";
import { Exam, ExamAnswer, Option, EXAM_PASSING_SCORE } from "@/types";
import { CheckCircle, XCircle, MinusCircle, Trophy, RotateCcw, ChevronDown, ChevronUp } from "lucide-react";

const OPTION_LABELS: Option[] = ["a", "b", "c", "d"];

export default function ExamResult({ exam, answers }: { exam: Exam; answers: ExamAnswer[] }) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const score = exam.score ?? 0;
  const pct = Math.round((score / exam.total_questions) * 100);
  const passed = score >= EXAM_PASSING_SCORE;

  const duration = exam.finished_at
    ? Math.round((new Date(exam.finished_at).getTime() - new Date(exam.started_at).getTime()) / 60000)
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Resultado principal */}
      <div className={`card text-center py-8 ${passed ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
        <div className="flex justify-center mb-3">
          {passed ? (
            <Trophy className="w-14 h-14 text-gold-500" />
          ) : (
            <XCircle className="w-14 h-14 text-red-400" />
          )}
        </div>
        <h1 className={`text-3xl font-bold ${passed ? "text-green-700" : "text-red-600"}`}>
          {passed ? "Aprovado!" : "Reprovado"}
        </h1>
        <p className="text-5xl font-black mt-2 mb-1 text-navy-700">{pct}%</p>
        <p className="text-gray-600">
          {score} de {exam.total_questions} acertos
        </p>
        {duration !== null && (
          <p className="text-sm text-gray-400 mt-1">Tempo: {duration} min</p>
        )}
        {exam.duration_minutes === null && (
          <p className="text-sm text-gray-400 mt-1">Modo: tempo livre</p>
        )}
      </div>

      {/* Resumo por categoria */}
      <CategorySummary answers={answers} />

      {/* Gabarito detalhado */}
      <div className="card space-y-3">
        <h2 className="font-semibold text-navy-700 text-lg">Gabarito</h2>
        {answers.map((a, i) => {
          const q = a.question as Record<string, unknown> | undefined;
          if (!q) return null;
          const expanded = expandedId === a.id;
          const statusIcon =
            a.is_correct === true ? (
              <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
            ) : a.selected_option === null ? (
              <MinusCircle className="w-5 h-5 text-gray-400 flex-shrink-0" />
            ) : (
              <XCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            );

          return (
            <div key={a.id} className="border border-gray-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setExpandedId(expanded ? null : a.id)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-gray-50 transition-colors"
              >
                {statusIcon}
                <span className="text-xs font-bold text-gray-400 flex-shrink-0">Q{i + 1}</span>
                <span className="text-sm text-gray-700 flex-1 line-clamp-1">
                  {q.statement as string}
                </span>
                {expanded ? (
                  <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                )}
              </button>

              {expanded && (
                <div className="px-4 pb-4 space-y-3 border-t border-gray-100 pt-3">
                  <p className="text-sm font-medium text-navy-700 mb-3">{q.statement as string}</p>
                  {OPTION_LABELS.map((opt) => {
                    const isCorrect = opt === q.correct_option;
                    const isSelected = opt === a.selected_option;
                    return (
                      <div
                        key={opt}
                        className={`flex items-start gap-2 p-3 rounded-lg text-sm ${
                          isCorrect
                            ? "bg-green-50 border border-green-300 text-green-800"
                            : isSelected && !isCorrect
                            ? "bg-red-50 border border-red-300 text-red-700"
                            : "bg-gray-50 text-gray-600"
                        }`}
                      >
                        <span className="font-bold uppercase flex-shrink-0">{opt})</span>
                        <span>{q[`option_${opt}`] as string}</span>
                        {isCorrect && <span className="ml-auto text-green-600 text-xs font-semibold">✓ Correta</span>}
                        {isSelected && !isCorrect && <span className="ml-auto text-red-500 text-xs font-semibold">✗ Sua resposta</span>}
                      </div>
                    );
                  })}
                  {q.explanation && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                      <strong>Explicação:</strong> {q.explanation as string}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ações */}
      <div className="flex gap-3">
        <Link href="/simulados/novo" className="btn-primary flex items-center gap-2 flex-1 justify-center">
          <RotateCcw className="w-4 h-4" /> Novo simulado
        </Link>
        <Link href="/simulados" className="btn-ghost flex-1 text-center">
          Ver histórico
        </Link>
      </div>
    </div>
  );
}

function CategorySummary({ answers }: { answers: ExamAnswer[] }) {
  const byCategory: Record<string, { name: string; correct: number; total: number }> = {};

  for (const a of answers) {
    const q = a.question as Record<string, unknown> | undefined;
    const cat = q?.category as { name: string } | undefined;
    const key = cat?.name ?? "Sem categoria";
    if (!byCategory[key]) byCategory[key] = { name: key, correct: 0, total: 0 };
    byCategory[key].total++;
    if (a.is_correct) byCategory[key].correct++;
  }

  const entries = Object.values(byCategory);
  if (entries.length === 0) return null;

  return (
    <div className="card">
      <h2 className="font-semibold text-navy-700 mb-4">Desempenho por tema</h2>
      <div className="space-y-3">
        {entries.map((c) => {
          const pct = Math.round((c.correct / c.total) * 100);
          return (
            <div key={c.name}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-gray-700">{c.name}</span>
                <span className="font-medium text-navy-700">
                  {c.correct}/{c.total} ({pct}%)
                </span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full ${pct >= 50 ? "bg-green-500" : "bg-red-400"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
