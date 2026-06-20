"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Category } from "@/types";
import { Upload } from "lucide-react";

export default function MaterialAdminForm({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!file) { setMessage({ type: "error", text: "Selecione um arquivo." }); return; }
    setLoading(true);
    setMessage(null);

    // Upload para Supabase Storage
    const filePath = `${Date.now()}_${file.name.replace(/\s+/g, "_")}`;
    const { error: uploadError } = await supabase.storage
      .from("materials")
      .upload(filePath, file);

    if (uploadError) {
      setMessage({ type: "error", text: "Erro no upload: " + uploadError.message });
      setLoading(false);
      return;
    }

    const res = await fetch("/api/admin/materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        description: description || null,
        category_id: categoryId || null,
        file_path: filePath,
        file_name: file.name,
        file_size_kb: Math.round(file.size / 1024),
        file_type: file.type || "pdf",
      }),
    });

    if (res.ok) {
      setMessage({ type: "success", text: "Material adicionado com sucesso!" });
      setTitle(""); setDescription(""); setCategoryId(""); setFile(null);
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
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Descrição</label>
        <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div>
        <label className="label">Categoria</label>
        <select className="input" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Sem categoria</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className="label">Arquivo *</label>
        <input
          type="file"
          accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt"
          className="input py-1.5"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          required
        />
      </div>

      {message && (
        <div className={`sm:col-span-2 text-sm px-3 py-2 rounded-lg border ${
          message.type === "success" ? "bg-green-50 border-green-200 text-green-700" : "bg-red-50 border-red-200 text-red-600"
        }`}>{message.text}</div>
      )}

      <div className="sm:col-span-2">
        <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
          <Upload className="w-4 h-4" />
          {loading ? "Enviando..." : "Fazer upload e salvar"}
        </button>
      </div>
    </form>
  );
}
