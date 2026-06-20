"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Anchor,
  LayoutDashboard,
  PlayCircle,
  ClipboardList,
  BookOpen,
  Users,
  Settings,
  LogOut,
  ChevronRight,
} from "lucide-react";
import { Profile } from "@/types";
import clsx from "clsx";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Aulas", href: "/aulas", icon: PlayCircle },
  { label: "Simulados", href: "/simulados", icon: ClipboardList },
  { label: "Materiais", href: "/materiais", icon: BookOpen },
  { label: "Gerenciar Alunos", href: "/admin/alunos", icon: Users, adminOnly: true },
  { label: "Gerenciar Aulas", href: "/admin/aulas", icon: Settings, adminOnly: true },
  { label: "Banco de Questões", href: "/admin/questoes", icon: Settings, adminOnly: true },
  { label: "Gerenciar Materiais", href: "/admin/materiais", icon: Settings, adminOnly: true },
];

export default function Sidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || profile.role === "admin"
  );

  return (
    <aside className="w-64 min-h-screen bg-navy-700 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-navy-600">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gold-400 rounded-full flex items-center justify-center flex-shrink-0">
            <Anchor className="w-5 h-5 text-navy-800" />
          </div>
          <div>
            <p className="text-white font-bold text-sm leading-tight">Imperial</p>
            <p className="text-gold-400 text-xs">Marinheiro</p>
          </div>
        </div>
      </div>

      {/* Perfil */}
      <div className="px-4 py-4 border-b border-navy-600">
        <p className="text-white text-sm font-medium truncate">{profile.full_name}</p>
        <span className="text-xs text-navy-200">
          {profile.role === "admin" ? "Administrador" : "Aluno"}
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 space-y-1">
        {profile.role === "admin" && (
          <p className="text-navy-400 text-xs uppercase font-semibold px-3 pt-2 pb-1">
            Aluno
          </p>
        )}
        {visibleItems
          .filter((i) => !i.adminOnly)
          .map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-gold-400 text-navy-800"
                    : "text-navy-200 hover:bg-navy-600 hover:text-white"
                )}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                {item.label}
                {active && <ChevronRight className="w-3 h-3 ml-auto" />}
              </Link>
            );
          })}

        {profile.role === "admin" && (
          <>
            <p className="text-navy-400 text-xs uppercase font-semibold px-3 pt-4 pb-1">
              Administração
            </p>
            {visibleItems
              .filter((i) => i.adminOnly)
              .map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={clsx(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      active
                        ? "bg-gold-400 text-navy-800"
                        : "text-navy-200 hover:bg-navy-600 hover:text-white"
                    )}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {item.label}
                  </Link>
                );
              })}
          </>
        )}
      </nav>

      {/* Logout */}
      <div className="p-3 border-t border-navy-600">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-navy-200 hover:bg-navy-600 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sair
        </button>
      </div>
    </aside>
  );
}
