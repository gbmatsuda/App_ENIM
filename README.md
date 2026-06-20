# Escola Náutica Imperial Marinheiro — Plataforma de Ensino

App web responsivo para ensino náutico: aulas gravadas, simulados e materiais didáticos.

## Stack

- **Next.js 15** (App Router, TypeScript)
- **Supabase** (PostgreSQL + Auth + Storage)
- **Tailwind CSS**
- **Vercel** (deploy gratuito)

## Configuração inicial

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (plano Free)
2. No **SQL Editor**, execute o conteúdo de `supabase/schema.sql`
3. Em **Project Settings → API**, copie:
   - `Project URL`
   - `anon public key`
   - `service_role key`

### 2. Variáveis de ambiente

Crie um arquivo `.env.local` na raiz:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

### 3. Criar o primeiro admin

Após executar o schema, crie um usuário via **Supabase → Authentication → Users → Add user**,
depois execute no SQL Editor:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'seu@email.com';
```

### 4. Rodar localmente

```bash
npm install
npm run dev
```

Acesse http://localhost:3000

## Deploy na Vercel

1. Importe o repositório em [vercel.com](https://vercel.com)
2. Adicione as variáveis de ambiente em **Settings → Environment Variables**
3. Configure o domínio `imperialmarinheiro.com` em **Settings → Domains**
4. Deploy automático a cada push na branch `main`

## Funcionalidades

| Módulo | Descrição |
|---|---|
| Login | Autenticação por e-mail e senha |
| Dashboard | Resumo de aulas, simulados e desempenho |
| Aulas | Player de vídeo (YouTube ou Google Drive), organizado por categoria |
| Simulados | 30 questões, tempo de 2h ou livre, correção automática, gabarito com explicação |
| Materiais | Download de PDFs e outros arquivos didáticos |
| Admin — Alunos | Cadastrar, ativar/desativar alunos |
| Admin — Aulas | Adicionar e remover aulas |
| Admin — Questões | Banco de questões (A–D), cadastro individual |
| Admin — Materiais | Upload de arquivos didáticos |

## Regras do simulado

- **30 questões** (padrão prova teórica da Marinha)
- **Aprovação com 50% (≥ 15 acertos)**
- **Tempo padrão: 2 horas** — ou modo tempo livre
- Questões selecionadas aleatoriamente do banco, com filtro opcional por tema
- Gabarito completo com alternativa correta e explicação ao finalizar
