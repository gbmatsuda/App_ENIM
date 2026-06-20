"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Category } from "@/types";

export default function LessonAdminForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    title: "",
    description: "",
    category_id: "",
    video_url: "",
    video_type: "youtube" as "youtube" | "drive",
    duration_minutes: "",
    order_index: "0",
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

    const res = await fetch("/api/admin/lessons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description || null,
        category_id: form.category_id || null,
        video_url: form.video_url,
        video_type: form.video_type,
        duration_minutes: form.duration_minutes ? parseInt(form.duration_minutes) : null,
        order_index: parseInt(form.order_index),
      }),
    });

    if (res.ok) {
      setMessage({ type: "success", text: "Aula cadastrada com sucesso!" });
      setForm({ title: "", description: "", category_id: "", video_url: "", video_type: "youtube", duration_minutes: "", order_index: "0" });
      router.refresh();
    } else {
      const d = await res.json();
      setMessage({ type: "error", text: d.error ?? "Erro ao salvar." });
    }
    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label className="label">Título *</label>
        <input className="input" value={form.title} onChange={(e) => set("title", e.target.value)} required />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Descrição</label>
        <textarea className="input resize-none" rows={2} value={form.description} onChange={(e) => set("description", e.target.value)} />
      </div>
      <div>
        <label className="label">Categoria</label>
        <select className="input" value={form.category_id} onChange={(e) => set("category_id", e.target.value)}>
          <option value="">Sem categoria</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Tipo de vídeo</label>
        <select className="input" value={form.video_type} onChange={(e) => set("video_type", e.target.value)}>
          <option value="youtube">YouTube</option>
          <option value="drive">Google Drive</option>
        </select>
      </div>
      <div className="sm:col-span-2">
        <label className="label">URL do vídeo *</label>
        <input className="input" value={form.video_url} onChange={(e) => set("video_url", e.target.value)} required
          placeholder={form.video_type === "youtube" ? "https://www.youtube.com/watch?v=..." : "https://drive.google.com/file/d/.../view"} />
      </div>
      <div>
        <label className="label">Duração (minutos)</label>
        <input className="input" type="number" min="1" value={form.duration_minutes} onChange={(e) => set("duration_minutes", e.target.value)} />
      </div>
      <div>
        <label className="label">Ordem de exibição</label>
        <input className="input" type="number" min="0" value={form.order_index} onChange={(e) => set("order_index", e.target.value)} />
      </div>

      {message && (
        <div className={`sm:col-span-2 text-sm px-3 py-2 rounded-lg border ${
          message.type === "success" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-600"
        }`}>{message.text}</div>
      )}

      <div className="sm:col-span-2">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Salvando..." : "Adicionar aula"}
        </button>
      </div>
    </form>
  );
}
