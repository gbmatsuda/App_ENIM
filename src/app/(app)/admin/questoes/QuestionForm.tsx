"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Category, Option } from "@/types";

const OPTIONS: Option[] = ["a", "b", "c", "d"];

export default function QuestionForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    statement: "",
    option_a: "",
    option_b: "",
    option_c: "",
    option_d: "",
    correct_option: "a" as Option,
    explanation: "",
    category_id: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const res = await fetch("/api/admin/questions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        statement: form.statement,
        option_a: form.option_a,
        option_b: form.option_b,
        option_c: form.option_c,
        option_d: form.option_d,
        correct_option: form.correct_option,
        explanation: form.explanation || null,
        category_id: form.category_id || null,
      }),
    });

    if (res.ok) {
      setMessage({ type: "success", text: "Questão adicionada!" });
      setForm({ statement: "", option_a: "", option_b: "", option_c: "", option_d: "", correct_option: "a", explanation: "", category_id: "" });
      router.refresh();
    } else {
      const d = await res.json();
      setMessage({ type: "error", text: d.error ?? "Erro ao salvar." });
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Enunciado *</label>
        <textarea className="input resize-none" rows={3} value={form.statement} onChange={(e) => set("statement", e.target.value)} required />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {OPTIONS.map((opt) => (
          <div key={opt}>
            <label className="label flex items-center gap-2">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold uppercase ${
                form.correct_option === opt ? "bg-green-500 text-white" : "bg-gray-200 text-gray-600"
              }`}>{opt}</span>
              Alternativa {opt.toUpperCase()} {form.correct_option === opt && "(correta)"}
            </label>
            <input
              className="input"
              value={form[`option_${opt}` as keyof typeof form]}
              onChange={(e) => set(`option_${opt}`, e.target.value)}
              required
            />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="label">Alternativa correta *</label>
          <select className="input" value={form.correct_option} onChange={(e) => set("correct_option", e.target.value)}>
            {OPTIONS.map((opt) => (
              <option key={opt} value={opt}>Alternativa {opt.toUpperCase()}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Categoria</label>
          <select className="input" value={form.category_id} onChange={(e) => set("category_id", e.target.value)}>
            <option value="">Sem categoria</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      <div>
        <label className="label">Explicação (opcional)</label>
        <textarea className="input resize-none" rows={2} value={form.explanation} onChange={(e) => set("explanation", e.target.value)} placeholder="Será exibida no gabarito após o simulado." />
      </div>

      {message && (
        <div className={`text-sm px-3 py-2 rounded-lg border ${
          message.type === "success" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-600"
        }`}>{message.text}</div>
      )}

      <button type="submit" disabled={loading} className="btn-primary">
        {loading ? "Salvando..." : "Adicionar questão"}
      </button>
    </form>
  );
}
