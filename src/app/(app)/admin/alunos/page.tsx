import { createClient } from "@/lib/supabase/server";
import AddStudentForm from "./AddStudentForm";
import StudentTable from "./StudentTable";

export default async function AdminAlunosPage() {
  const supabase = await createClient();

  const { data: students } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "student")
    .order("full_name");

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-navy-700">Gerenciar Alunos</h1>
        <p className="text-gray-500 mt-1">{students?.length ?? 0} aluno(s) cadastrado(s).</p>
      </div>

      <div className="card">
        <h2 className="font-semibold text-navy-700 mb-4">Cadastrar novo aluno</h2>
        <AddStudentForm />
      </div>

      <div className="card p-0 overflow-hidden">
        <StudentTable students={students ?? []} />
      </div>
    </div>
  );
}
