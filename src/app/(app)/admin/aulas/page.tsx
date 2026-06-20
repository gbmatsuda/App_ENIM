import { createClient } from "@/lib/supabase/server";
import LessonAdminForm from "./LessonAdminForm";
import LessonAdminTable from "./LessonAdminTable";

export default async function AdminAulasPage() {
  const supabase = await createClient();

  const [{ data: lessons }, { data: categories }] = await Promise.all([
    supabase
      .from("lessons")
      .select("*, category:categories(name)")
      .order("order_index"),
    supabase.from("categories").select("*").order("name"),
  ]);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-700">Gerenciar Aulas</h1>
        <p className="text-gray-500 mt-1">{lessons?.length ?? 0} aula(s) cadastrada(s).</p>
      </div>

      <div className="card">
        <h2 className="font-semibold text-navy-700 mb-4">Adicionar aula</h2>
        <LessonAdminForm categories={categories ?? []} />
      </div>

      <div className="card p-0 overflow-hidden">
        <LessonAdminTable lessons={lessons ?? []} />
      </div>
    </div>
  );
}
