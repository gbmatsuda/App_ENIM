"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Download } from "lucide-react";

export default function DownloadButton({ filePath, fileName }: { filePath: string; fileName: string }) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase.storage
      .from("materials")
      .download(filePath);

    if (!error && data) {
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    }
    setLoading(false);
  }

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="btn-primary flex items-center gap-2 text-sm py-2 flex-shrink-0"
    >
      <Download className="w-4 h-4" />
      {loading ? "Baixando..." : "Baixar"}
    </button>
  );
}
