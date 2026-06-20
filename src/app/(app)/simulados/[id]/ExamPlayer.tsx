"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Exam, ExamAnswer, Option, EXAM_PASSING_SCORE } from "@/types";
import { Timer, ChevronLeft, ChevronRight, Send } from "lucide-react";

const OPTION_LABELS: Option[] = ["a", "b", "c", "d"];

export default function ExamPlayer({
  exam,
  answers,
}: {
  exam: Exam;
  answers: ExamAnswer[];
}) {
  const router = useRouter();
  const supabase = createClient();

  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<Record<string, Option | null>>(
    Object.fromEntries(answers.map((a) => [a.id, a.selected_option]))
  );
  const [timeLeft, setTimeLeft] = useState<number | null>(() => {
    if (!exam.duration_minutes) return null;
    const elapsed = Math.floor(
      (Date.now() - new Date(exam.started_at).getTime()) / 1000
    );
    return Math.max(0, exam.duration_minutes * 60 - elapsed);
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(
    async (auto = false) => {
      if (submitting) return;
      if (!auto) {
        const answered = Object.values(selected).filter(Boolean).length;
        if (answered < answers.length) {
          const ok = confirm(
            `Você respondeu ${answered} de ${answers.length} questões. Deseja finalizar mesmo assim?`
          );
          if (!ok) return;
        }
      }

      setSubmitting(true);

      // Salva todas as respostas e calcula score
      let score = 0;
      const updates = answers.map((a) => {
        const q = a.question as Record<string, unknown>;
        const sel = selected[a.id] ?? null;
        const isCorrect = sel !== null && sel === (q?.correct_option as string);
        if (isCorrect) score++;
        return {
          id: a.id,
          exam_id: exam.id,
          question_id: a.question_id,
          selected_option: sel,
          is_correct: sel !== null ? isCorrect : null,
          answered_at: sel ? new Date().toISOString() : null,
        };
      });

      await Promise.all(
        updates.map((u) =>
          supabase.from("exam_answers").update({
            selected_option: u.selected_option,
            is_correct: u.is_correct,
            answered_at: u.answered_at,
          }).eq("id", u.id)
        )
      );

      await supabase
        .from("exams")
        .update({ status: "finished", score, finished_at: new Date().toISOString() })
        .eq("id", exam.id);

      router.refresh();
    },
    [submitting, selected, answers, exam.id, supabase, router]
  );

  // Temporizador
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      handleSubmit(true);
      return;
    }
    const t = setTimeout(() => setTimeLeft((prev) => (prev !== null ? prev - 1 : null)), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, handleSubmit]);

  async function handleSelect(answerId: string, option: Option) {
    setSelected((prev) => ({ ...prev, [answerId]: option }));
    await supabase
      .from("exam_answers")
      .update({ selected_option: option })
      .eq("id", answerId);
  }

  const answer = answers[current];
  const question = answer?.question as Record<string, unknown> | undefined;
  const answeredCount = Object.values(selected).filter(Boolean).length;

  if (!question) return null;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-navy-700">{exam.title}</h1>
          <p className="text-sm text-gray-500">
            {answeredCount}/{answers.length} respondidas
          </p>
        </div>
        {timeLeft !== null && (
          <div
            className={`flex items-center gap-2 font-mono text-lg font-bold px-4 py-2 rounded-xl ${
              timeLeft < 300 ? "bg-red-100 text-red-600" : "bg-navy-100 text-navy-700"
            }`}
          >
            <Timer className="w-5 h-5" />
            {formatTime(timeLeft)}
          </div>
        )}
        {timeLeft === null && (
          <span className="text-sm text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
            Tempo livre
          </span>
        )}
      </div>

      {/* Barra de progresso */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-navy-500 transition-all"
          style={{ width: `${(answeredCount / answers.length) * 100}%` }}
        />
      </div>

      {/* Questão atual */}
      <div className="card space-y-6">
        <div className="flex items-start gap-3">
          <span className="flex-shrink-0 w-8 h-8 bg-navy-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
            {current + 1}
          </span>
          <p className="text-navy-800 font-medium leading-relaxed">{question.statement as string}</p>
        </div>

        <div className="space-y-3">
          {OPTION_LABELS.map((opt) => {
            const label = question[`option_${opt}`] as string;
            const isSelected = selected[answer.id] === opt;
            return (
              <button
                key={opt}
                onClick={() => handleSelect(answer.id, opt)}
                className={`w-full text-left flex items-start gap-3 p-4 rounded-xl border-2 transition-colors ${
                  isSelected
                    ? "border-navy-500 bg-navy-50 text-navy-800"
                    : "border-gray-200 hover:border-navy-300 hover:bg-gray-50 text-gray-700"
                }`}
              >
                <span
                  className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold uppercase ${
                    isSelected ? "bg-navy-500 text-white" : "bg-gray-200 text-gray-600"
                  }`}
                >
                  {opt}
                </span>
                <span className="text-sm leading-relaxed">{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navegação */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={() => setCurrent((c) => Math.max(0, c - 1))}
          disabled={current === 0}
          className="btn-ghost flex items-center gap-2"
        >
          <ChevronLeft className="w-4 h-4" /> Anterior
        </button>

        {/* Grade de questões */}
        <div className="flex flex-wrap gap-1.5 justify-center flex-1">
          {answers.map((a, i) => (
            <button
              key={a.id}
              onClick={() => setCurrent(i)}
              className={`w-7 h-7 rounded-md text-xs font-semibold transition-colors ${
                i === current
                  ? "bg-navy-500 text-white"
                  : selected[a.id]
                  ? "bg-green-500 text-white"
                  : "bg-gray-200 text-gray-600 hover:bg-gray-300"
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {current < answers.length - 1 ? (
          <button
            onClick={() => setCurrent((c) => Math.min(answers.length - 1, c + 1))}
            className="btn-ghost flex items-center gap-2"
          >
            Próxima <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={() => handleSubmit(false)}
            disabled={submitting}
            className="btn-secondary flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            {submitting ? "Finalizando..." : "Finalizar"}
          </button>
        )}
      </div>

      {/* Botão finalizar sempre visível no rodapé */}
      <div className="flex justify-center pt-2 border-t border-gray-200">
        <button
          onClick={() => handleSubmit(false)}
          disabled={submitting}
          className="btn-secondary flex items-center gap-2 text-sm"
        >
          <Send className="w-4 h-4" />
          Finalizar simulado agora
        </button>
      </div>
    </div>
  );
}
