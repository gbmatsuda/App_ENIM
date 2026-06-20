import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

async function assertAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles").select("role").eq("id", user.id).single();
  return profile?.role === "admin" ? supabase : null;
}

export async function POST(req: Request) {
  const supabase = await assertAdmin();
  if (!supabase) return NextResponse.json({ error: "Não autorizado." }, { status: 403 });

  const body = await req.json();
  const { error, data } = await supabase.from("questions").insert(body).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json(data, { status: 201 });
}

export async function GET() {
  const supabase = await assertAdmin();
  if (!supabase) return NextResponse.json({ error: "Não autorizado." }, { status: 403 });

  const { data } = await supabase
    .from("questions")
    .select("*, category:categories(name)")
    .order("created_at", { ascending: false });
  return NextResponse.json(data);
}
