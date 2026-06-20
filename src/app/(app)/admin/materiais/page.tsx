import { createClient } from "@/lib/supabase/server";
import MaterialAdminForm from "./MaterialAdminForm";
import MaterialAdminTable from "./MaterialAdminTable";

export default async function AdminMateriaisPage() {
  const supabase = await createClient();

  const [{ data: materials }, { data: categories }] = await Promise.all([
    supabase
      .from("materials")
      .select("*, category:categories(name)")
      .order("created_at", { ascending: false }),
    supabase.from("categories").select("*").order("name"),
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-700">Gerenciar Materiais</h1>
        <p className="text-gray-500 mt-1">{materials?.length ?? 0} material(is) cadastrado(s).</p>
      </div>

      <div className="card">
        <h2 className="font-semibold text-navy-700 mb-4">Adicionar material</h2>
        <MaterialAdminForm categories={categories ?? []} />
      </div>

      <div className="card p-0 overflow-hidden">
        <MaterialAdminTable materials={materials ?? []} />
      </div>
    </div>
  );
}
