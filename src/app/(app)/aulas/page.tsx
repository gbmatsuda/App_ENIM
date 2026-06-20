import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { PlayCircle, Clock } from "lucide-react";

export default async function AulasPage() {
  const supabase = await createClient();

  const [{ data: lessons }, { data: categories }] = await Promise.all([
    supabase
      .from("lessons")
      .select("*, category:categories(id, name)")
      .eq("active", true)
      .order("order_index"),
    supabase.from("categories").select("*").order("name"),
  ]);

  const grouped = (categories ?? []).reduce(
    (acc, cat) => {
      acc[cat.id] = {
        name: cat.name,
        lessons: (lessons ?? []).filter((l) => l.category_id === cat.id),
      };
      return acc;
    },
    {} as Record<string, { name: string; lessons: typeof lessons }>
  );

  const uncategorized = (lessons ?? []).filter((l) => !l.category_id);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-700">Aulas</h1>
        <p className="text-gray-500 mt-1">Assista às aulas gravadas por categoria.</p>
      </div>

      {Object.values(grouped)
        .filter((g) => g.lessons && g.lessons.length > 0)
        .map((group) => (
          <section key={group.name}>
            <h2 className="text-lg font-semibold text-navy-600 mb-3 flex items-center gap-2">
              <span className="w-1 h-5 bg-gold-400 rounded-full inline-block" />
              {group.name}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.lessons!.map((lesson) => (
                <LessonCard key={lesson.id} lesson={lesson} />
              ))}
            </div>
          </section>
        ))}

      {uncategorized.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-navy-600 mb-3">Geral</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {uncategorized.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))}
          </div>
        </section>
      )}

      {(!lessons || lessons.length === 0) && (
        <div className="text-center py-16 text-gray-400">
          <PlayCircle className="w-12 h-12 mx-auto mb-3 opacity-40" />
          <p>Nenhuma aula disponível ainda.</p>
        </div>
      )}
    </div>
  );
}

function LessonCard({ lesson }: { lesson: Record<string, unknown> }) {
  const l = lesson as {
    id: string;
    title: string;
    description: string | null;
    duration_minutes: number | null;
    thumbnail_url: string | null;
    video_type: string;
  };

  return (
    <Link
      href={`/aulas/${l.id}`}
      className="card p-0 overflow-hidden hover:shadow-md transition-shadow group"
    >
      <div className="relative bg-navy-700 h-36 flex items-center justify-center">
        {l.thumbnail_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={l.thumbnail_url} alt={l.title} className="w-full h-full object-cover" />
        ) : (
          <PlayCircle className="w-12 h-12 text-gold-400 opacity-80 group-hover:scale-110 transition-transform" />
        )}
        <span className="absolute top-2 right-2 badge bg-navy-800 text-white text-xs">
          {l.video_type === "youtube" ? "YouTube" : "Drive"}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-navy-700 line-clamp-2 text-sm">{l.title}</h3>
        {l.description && (
          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{l.description}</p>
        )}
        {l.duration_minutes && (
          <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
            <Clock className="w-3 h-3" />
            {l.duration_minutes} min
          </div>
        )}
      </div>
    </Link>
  );
}
