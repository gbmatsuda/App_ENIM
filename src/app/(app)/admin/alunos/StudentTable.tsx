"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Profile } from "@/types";
import { ToggleLeft, ToggleRight } from "lucide-react";

export default function StudentTable({ students }: { students: Profile[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);

  async function toggleActive(student: Profile) {
    setLoadingId(student.id);
    await fetch(`/api/admin/students/${student.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !student.active }),
    });
    router.refresh();
    setLoadingId(null);
  }

  if (students.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p>Nenhum aluno cadastrado ainda.</p>
      </div>
    );
  }

  return (
    <table className="w-full text-sm">
      <thead className="bg-gray-50 border-b border-gray-200">
        <tr>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Nome</th>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">E-mail</th>
          <th className="text-left px-6 py-3 font-semibold text-gray-600">Cadastro</th>
          <th className="text-center px-6 py-3 font-semibold text-gray-600">Status</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-gray-100">
        {students.map((s) => (
          <tr key={s.id} className="hover:bg-gray-50">
            <td className="px-6 py-4 font-medium text-navy-700">{s.full_name}</td>
            <td className="px-6 py-4 text-gray-600">{s.email}</td>
            <td className="px-6 py-4 text-gray-400">
              {new Date(s.created_at).toLocaleDateString("pt-BR")}
            </td>
            <td className="px-6 py-4 text-center">
              <button
                onClick={() => toggleActive(s)}
                disabled={loadingId === s.id}
                className="inline-flex items-center gap-1.5 text-xs font-medium"
              >
                {s.active ? (
                  <>
                    <ToggleRight className="w-5 h-5 text-green-500" />
                    <span className="text-green-600">Ativo</span>
                  </>
                ) : (
                  <>
                    <ToggleLeft className="w-5 h-5 text-gray-400" />
                    <span className="text-gray-400">Inativo</span>
                  </>
                )}
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
