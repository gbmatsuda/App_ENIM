-- =============================================
-- Escola Náutica Imperial Marinheiro — Schema
-- Execute este arquivo no SQL Editor do Supabase
-- =============================================

create extension if not exists "uuid-ossp";

-- =============================================
-- PERFIS DE USUÁRIO
-- =============================================
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null,
  full_name text not null,
  role text not null default 'student' check (role in ('student', 'admin')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Usuários veem seu próprio perfil" on public.profiles
  for select using (auth.uid() = id);

create policy "Admins veem todos os perfis" on public.profiles
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins editam perfis" on public.profiles
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    coalesce(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- =============================================
-- CATEGORIAS
-- =============================================
create table public.categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null unique,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Todos leem categorias" on public.categories
  for select using (true);

create policy "Admins gerenciam categorias" on public.categories
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

insert into public.categories (name) values
  ('Navegação'),
  ('Meteorologia'),
  ('Segurança'),
  ('Legislação'),
  ('Máquinas'),
  ('Comunicações'),
  ('Geral');

-- =============================================
-- AULAS
-- =============================================
create table public.lessons (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  category_id uuid references public.categories(id),
  video_url text not null,
  video_type text not null default 'youtube' check (video_type in ('youtube', 'drive')),
  thumbnail_url text,
  duration_minutes int,
  order_index int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.lessons enable row level security;

create policy "Alunos ativos veem aulas" on public.lessons
  for select using (
    active = true and
    exists (select 1 from public.profiles where id = auth.uid() and active = true)
  );

create policy "Admins gerenciam aulas" on public.lessons
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =============================================
-- MATERIAIS DIDÁTICOS
-- =============================================
create table public.materials (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  category_id uuid references public.categories(id),
  file_path text not null,
  file_name text not null,
  file_size_kb int,
  file_type text not null default 'pdf',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.materials enable row level security;

create policy "Alunos ativos veem materiais" on public.materials
  for select using (
    active = true and
    exists (select 1 from public.profiles where id = auth.uid() and active = true)
  );

create policy "Admins gerenciam materiais" on public.materials
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =============================================
-- QUESTÕES (alternativas A a D)
-- =============================================
create table public.questions (
  id uuid primary key default uuid_generate_v4(),
  statement text not null,
  option_a text not null,
  option_b text not null,
  option_c text not null,
  option_d text not null,
  correct_option text not null check (correct_option in ('a', 'b', 'c', 'd')),
  explanation text,
  category_id uuid references public.categories(id),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.questions enable row level security;

create policy "Alunos ativos veem questões" on public.questions
  for select using (
    active = true and
    exists (select 1 from public.profiles where id = auth.uid() and active = true)
  );

create policy "Admins gerenciam questões" on public.questions
  for all using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =============================================
-- SIMULADOS
-- 30 questões fixas | aprovação >= 50% (15 acertos)
-- duration_minutes NULL = tempo livre
-- =============================================
create table public.exams (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  category_ids uuid[],
  total_questions int not null default 30,
  duration_minutes int,            -- NULL = sem limite de tempo
  score int,                       -- número de acertos (0-30)
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'in_progress' check (status in ('in_progress', 'finished'))
);

alter table public.exams enable row level security;

create policy "Alunos veem seus simulados" on public.exams
  for select using (auth.uid() = user_id);

create policy "Alunos criam simulados" on public.exams
  for insert with check (auth.uid() = user_id);

create policy "Alunos atualizam seus simulados" on public.exams
  for update using (auth.uid() = user_id);

create policy "Admins veem todos os simulados" on public.exams
  for select using (
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

-- =============================================
-- RESPOSTAS DOS SIMULADOS
-- =============================================
create table public.exam_answers (
  id uuid primary key default uuid_generate_v4(),
  exam_id uuid references public.exams(id) on delete cascade not null,
  question_id uuid references public.questions(id) not null,
  selected_option text check (selected_option in ('a', 'b', 'c', 'd')),
  is_correct boolean,
  answered_at timestamptz
);

alter table public.exam_answers enable row level security;

create policy "Alunos veem suas respostas" on public.exam_answers
  for select using (
    exists (select 1 from public.exams where id = exam_id and user_id = auth.uid())
  );

create policy "Alunos inserem respostas" on public.exam_answers
  for insert with check (
    exists (select 1 from public.exams where id = exam_id and user_id = auth.uid())
  );

create policy "Alunos atualizam respostas" on public.exam_answers
  for update using (
    exists (select 1 from public.exams where id = exam_id and user_id = auth.uid())
  );

-- =============================================
-- STORAGE BUCKET — materiais didáticos
-- =============================================
insert into storage.buckets (id, name, public) values ('materials', 'materials', false);

create policy "Alunos ativos baixam materiais" on storage.objects
  for select using (
    bucket_id = 'materials' and
    exists (select 1 from public.profiles where id = auth.uid() and active = true)
  );

create policy "Admins fazem upload de materiais" on storage.objects
  for insert with check (
    bucket_id = 'materials' and
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );

create policy "Admins deletam materiais" on storage.objects
  for delete using (
    bucket_id = 'materials' and
    exists (select 1 from public.profiles where id = auth.uid() and role = 'admin')
  );
