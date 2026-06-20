import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";

function getYoutubeEmbedUrl(url: string): string {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : url;
}

function getDriveEmbedUrl(url: string): string {
  const match = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  return match ? `https://drive.google.com/file/d/${match[1]}/preview` : url;
}

export default async function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: lesson } = await supabase
    .from("lessons")
    .select("*, category:categories(name)")
    .eq("id", id)
    .eq("active", true)
    .single();

  if (!lesson) notFound();

  const embedUrl =
    lesson.video_type === "youtube"
      ? getYoutubeEmbedUrl(lesson.video_url)
      : getDriveEmbedUrl(lesson.video_url);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/aulas" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-navy-700 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Voltar para aulas
      </Link>

      {/* Player */}
      <div className="bg-black rounded-2xl overflow-hidden shadow-xl aspect-video">
        <iframe
          src={embedUrl}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          className="w-full h-full"
          title={lesson.title}
        />
      </div>

      {/* Info */}
      <div className="card">
        <div className="flex items-start justify-between gap-4">
          <div>
            {lesson.category && (
              <span className="badge bg-navy-100 text-navy-600 mb-2">
                {lesson.category.name}
              </span>
            )}
            <h1 className="text-xl font-bold text-navy-700">{lesson.title}</h1>
            {lesson.description && (
              <p className="text-gray-600 mt-2 text-sm leading-relaxed">{lesson.description}</p>
            )}
          </div>
          {lesson.duration_minutes && (
            <div className="flex items-center gap-1 text-sm text-gray-500 flex-shrink-0">
              <Clock className="w-4 h-4" />
              {lesson.duration_minutes} min
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
