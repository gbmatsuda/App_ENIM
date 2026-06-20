import { createClient } from "@/lib/supabase/server";
import { BookOpen, Download, FileText } from "lucide-react";
import DownloadButton from "./DownloadButton";

export default async function MateriaisPage() {
  const supabase = await createClient();

  const [{ data: materials }, { data: categories }] = await Promise.all([
    supabase
      .from("materials")
      .select("*, category:categories(id, name)")
      .eq("active", true)
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("name"),
  ]);

  const grouped = (categories ?? []).reduce(
    (acc, cat) => {
      acc[cat.id] = {
        name: cat.name,
        items: (materials ?? []).filter((m) => m.category_id === cat.id),
      };
      return acc;
    },
    {} as Record<string, { name: string; items: typeof materials }>
  );

  const uncategorized = (materials ?? []).filter((m) => !m.category_id);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-700">Materiais Didáticos</h1>
        <p className="text-gray-500 mt-1">Acesse e baixe os materiais de estudo.</p>
      </div>

      {Object.values(grouped)
        .filter((g) => g.items && g.items.length > 0)
        .map((group) => (
          <section key={group.name}>
            <h2 className="text-lg font-semibold text-navy-600 mb-3 flex items-center gap-2">
              <span className="w-1 h-5 bg-gold-400 rounded-full inline-block" />
              {group.name}
            </h2>
            <div className="space-y-3">
              {group.items!.map((m) => (
                <MaterialRow key={m.id} material={m} />
              ))}
            </div>
          </section>
        ))}

      {uncategorized.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-navy-600 mb-3">Geral</h2>
          <div className="space-y-3">
            {uncategorized.map((m) => (
              <MaterialRow key={m.id} material={m} />
            ))}
          </div>
        </section>
      )}

      {(!materials || materials.length === 0) && (
        <div className="text-center py-16 text-gray-400">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>Nenhum material disponível ainda.</p>
        </div>
      )}
    </div>
  );
}

function MaterialRow({ material }: { material: Record<string, unknown> }) {
  const m = material as {
    id: string;
    title: string;
    description: string | null;
    file_name: string;
    file_size_kb: number | null;
    file_path: string;
  };

  return (
    <div className="card flex items-center justify-between gap-4 py-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <FileText className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <p className="font-medium text-navy-700 text-sm">{m.title}</p>
          {m.description && <p className="text-xs text-gray-500">{m.description}</p>}
          <p className="text-xs text-gray-400 mt-0.5">
            {m.file_name}
            {m.file_size_kb && ` · ${Math.round(m.file_size_kb / 1024 * 10) / 10} MB`}
          </p>
        </div>
      </div>
      <DownloadButton filePath={m.file_path} fileName={m.file_name} />
    </div>
  );
}
