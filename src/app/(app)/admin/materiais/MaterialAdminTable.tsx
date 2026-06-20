"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Trash2, Eye, EyeOff } from "lucide-react";

export default function MaterialAdminTable({ materials }: { materials: Record<string, unknown>[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function toggleActive(id: string, active: boolean) {
    setLoadingId(id);
    await supabase.from("materials").update({ active: !active }).eq("id", id);
    router.refresh();
    setLoadingId(null);
  }

  async function deleteMaterial(id: string, filePath: string) {
    if (!confirm("Excluir este material? O arquivo também será removido.")) return;
    setLoadingId(id);
    await supabase.storage.from("materials").remove([filePath]);
    await supabase.from("materials").delete().eq("id", id);
    router.refresh();
    setLoadingId(null);
  }

  if (materials.length === 0) {
    return <div className="text-center py-12 text-gray-400">Nenhum material cadastrado.</div>;
  }

  return (
    <table className="w-full text-sm">
      <thead className="bg-gray-50 border-b border-gray-200">
        <tr>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Título</th>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Categoria</th>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Arquivo</th>
          <th className="text-center px-6 py-3 font-semibold text-gray-600">Ações</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {materials.map((m) => (
          <tr key={m.id as string} className={`hover:bg-gray-50 ${!m.active ? "opacity-50" : ""}`}>
            <td className="px-6 py-3 font-medium text-navy-700">{m.title as string}</td>
            <td className="px-6 py-3 text-gray-500">
              {(m.category as { name: string } | null)?.name ?? "—"}
            </td>
            <td className="px-6 py-3 text-gray-400 text-xs">{m.file_name as string}</td>
            <td className="px-6 py-3 text-center">
              <div className="flex items-center justify-center gap-2">
                <button
                  onClick={() => toggleActive(m.id as string, m.active as boolean)}
                  disabled={loadingId === m.id}
                  className="p-1.5 rounded hover:bg-gray-200 transition-colors"
                >
                  {m.active ? <Eye className="w-4 h-4 text-green-500" /> : <EyeOff className="w-4 h-4 text-gray-400" />}
                </button>
                <button
                  onClick={() => deleteMaterial(m.id as string, m.file_path as string)}
                  disabled={loadingId === m.id}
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
