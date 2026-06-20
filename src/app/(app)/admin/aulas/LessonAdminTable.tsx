"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Trash2, Eye, EyeOff } from "lucide-react";

export default function LessonAdminTable({ lessons }: { lessons: Record<string, unknown>[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function toggleActive(id: string, active: boolean) {
    setLoadingId(id);
    await supabase.from("lessons").update({ active: !active }).eq("id", id);
    router.refresh();
    setLoadingId(null);
  }

  async function deleteLesson(id: string) {
    if (!confirm("Excluir esta aula?")) return;
    setLoadingId(id);
    await supabase.from("lessons").delete().eq("id", id);
    router.refresh();
    setLoadingId(null);
  }

  if (lessons.length === 0) {
    return <div className="text-center py-12 text-gray-400">Nenhuma aula cadastrada.</div>;
  }

  return (
    <table className="w-full text-sm">
      <thead className="bg-gray-50 border-b border-gray-200">
        <tr>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Título</th>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Categoria</th>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Tipo</th>
          <th className="text-center px-6 py-3 font-semibold text-gray-600">Ações</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {lessons.map((l) => (
          <tr key={l.id as string} className="hover:bg-gray-50">
            <td className="px-6 py-3 font-medium text-navy-700">{l.title as string}</td>
            <td className="px-6 py-3 text-gray-500">
              {(l.category as { name: string } | null)?.name ?? "—"}
            </td>
            <td className="px-6 py-3">
              <span className="badge bg-gray-100 text-gray-600">
                {l.video_type as string}
              </span>
            </td>
            <td className="px-6 py-3 text-center">
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => toggleActive(l.id as string, l.active as boolean)}
                  disabled={loadingId === l.id}
                  title={l.active ? "Desativar" : "Ativar"}
                  className="p-1.5 rounded hover:bg-gray-200 transition-colors"
                >
                  {l.active ? (
                    <Eye className="w-4 h-4 text-green-500" />
                  ) : (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                <button
                  onClick={() => deleteLesson(l.id as string)}
                  disabled={loadingId === l.id}
                  title="Excluir"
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
