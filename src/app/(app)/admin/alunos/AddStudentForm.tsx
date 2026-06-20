"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";

export default function AddStudentForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const res = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ full_name: name, email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      setMessage({ type: "error", text: data.error ?? "Erro ao cadastrar aluno." });
    } else {
      setMessage({ type: "success", text: `Aluno "${name}" cadastrado com sucesso!` });
      setName("");
      setEmail("");
      setPassword("");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <label className="label">Nome completo</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required placeholder="João da Silva" />
      </div>
      <div>
        <label className="label">E-mail</label>
        <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="joao@email.com" />
      </div>
      <div>
        <label className="label">Senha inicial</label>
        <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} placeholder="Mínimo 6 caracteres" />
      </div>

      {message && (
        <div className={`sm:col-span-3 text-sm px-3 py-2 rounded-lg border ${
          message.type === "success"
            ? "bg-green-50 border-green-200 text-green-700"
            : "bg-red-50 border-red-200 text-red-600"
        }`}>
          {message.text}
        </div>
      )}

      <div className="sm:col-span-3">
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          <UserPlus className="w-4 h-4" />
          {loading ? "Cadastrando..." : "Cadastrar aluno"}
        </button>
      </div>
    </form>
  );
}
