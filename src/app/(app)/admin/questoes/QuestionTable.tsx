"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Trash2, Eye, EyeOff } from "lucide-react";

export default function QuestionTable({ questions }: { questions: Record<string, unknown>[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function toggleActive(id: string, active: boolean) {
    setLoadingId(id);
    await supabase.from("questions").update({ active: !active }).eq("id", id);
    router.refresh();
    setLoadingId(null);
  }

  async function deleteQuestion(id: string) {
    if (!confirm("Excluir esta questão?")) return;
    setLoadingId(id);
    await supabase.from("questions").delete().eq("id", id);
    router.refresh();
    setLoadingId(null);
  }

  if (questions.length === 0) {
    return <div className="text-center py-12 text-gray-400">Nenhuma questão cadastrada ainda.</div>;
  }

  return (
    <table className="w-full text-sm">
      <thead className="bg-gray-50 border-b border-gray-200">
        <tr>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Enunciado</th>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Categoria</th>
          <th className="text-center px-6 py-3 font-semibold text-gray-600">Correta</th>
          <th className="text-center px-6 py-3 font-semibold text-gray-600">Ações</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {questions.map((q) => (
          <tr key={q.id as string} className={`hover:bg-gray-50 ${!q.active ? "opacity-50" : ""}`}>
            <td className="px-6 py-3 text-gray-700 max-w-xs">
              <p className="line-clamp-2">{q.statement as string}</p>
            </td>
            <td className="px-6 py-3 text-gray-500">
              {(q.category as { name: string } | null)?.name ?? "—"}
            </td>
            <td className="px-6 py-3 text-center">
              <span className="w-7 h-7 rounded-full bg-green-100 text-green-700 font-bold text-xs inline-flex items-center justify-center uppercase">
                {q.correct_option as string}
              </span>
            </td>
            <td className="px-6 py-3 text-center">
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => toggleActive(q.id as string, q.active as boolean)}
                  disabled={loadingId === q.id}
                  className="p-1.5 rounded hover:bg-gray-200 transition-colors"
                >
                  {q.active ? <Eye className="w-4 h-4 text-green-500" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                </button>
                <button
                  onClick={() => deleteQuestion(q.id as string)}
                  disabled={loadingId === q.id}
                  className="p-1.5 rounded hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
