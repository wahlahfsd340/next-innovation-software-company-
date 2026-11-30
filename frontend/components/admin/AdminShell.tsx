"use client";
import { Activity, BookOpen, Briefcase, FileText, HelpCircle, Image as ImageIcon, Inbox, KeyRound, Layers, LayoutDashboard, ListTree, LogOut, MessageSquareQuote, Settings, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { api, setCsrf, type SessionUser } from "@/lib/admin-api";
import { can } from "@/lib/rbac";
import { ThemeToggle } from "../Header";
import { cx, ToastProvider } from "./ui";

const UserCtx = createContext<SessionUser | null>(null);
export const useUser = () => { const u = useContext(UserCtx); if (!u) throw new Error("No session"); return u; };

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard, perm: "dashboard.read" },
  { href: "/admin/content/pages", label: "Pages", icon: FileText, perm: "pages.read" },
  { href: "/admin/content/services", label: "Services", icon: Layers, perm: "services.read" },
  { href: "/admin/content/projects", label: "Projects", icon: Briefcase, perm: "projects.read" },
  { href: "/admin/content/posts", label: "Blog", icon: BookOpen, perm: "posts.read" },
  { href: "/admin/content/team", label: "Team", icon: Users, perm: "team.read" },
  { href: "/admin/content/testimonials", label: "Testimonials", icon: MessageSquareQuote, perm: "testimonials.read" },
  { href: "/admin/content/faqs", label: "FAQs", icon: HelpCircle, perm: "faqs.read" },
  { href: "/admin/leads", label: "Enquiries", icon: Inbox, perm: "leads.read" },
  { href: "/admin/navigation", label: "Navigation", icon: ListTree, perm: "navigation.read" },
  { href: "/admin/media", label: "Media", icon: ImageIcon, perm: "media.read" },
  { href: "/admin/settings", label: "Settings", icon: Settings, perm: "settings.read" },
  { href: "/admin/users", label: "Users", icon: ShieldCheck, perm: "users.manage" },
  { href: "/admin/activity", label: "Activity log", icon: Activity, perm: "activity.read" },
  { href: "/admin/account", label: "My account", icon: KeyRound, perm: "dashboard.read" },
];

export function AdminShell({ user, children }: { user: SessionUser; children: ReactNode }) {
  const path = usePathname(), router = useRouter();
  async function logout() { try { await api.post("/auth/logout"); } finally { setCsrf(null); router.replace("/admin/login"); router.refresh(); } }
  return (
    <UserCtx.Provider value={user}>
      <ToastProvider>
        <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
          <aside className="border-b border-line/20 bg-surface md:border-b-0 md:border-e">
            <div className="flex items-center justify-between px-4 py-3 md:block">
              <p className="font-display font-semibold">Admin panel</p>
              <div className="flex items-center gap-2 md:mt-3"><ThemeToggle /><button onClick={logout} className="flex h-10 items-center gap-2 rounded-xl border border-line/30 px-3 hover:bg-line/10"><LogOut size={16} />Sign out</button></div>
            </div>
            <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col md:px-3">
              {NAV.filter((n) => can(user.role, user.permissions, n.perm)).map((n) => (
                <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? "page" : undefined} className={cx("flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 hover:bg-line/10", path.startsWith(n.href) && "bg-primary/10 font-medium text-primary")}><n.icon size={16} />{n.label}</Link>
              ))}
            </nav>
            <p className="hidden px-4 py-3 text-sm text-muted md:block">{user.name}<br />{user.role.replace("_", " ")}</p>
          </aside>
          <main className="min-w-0 p-4 md:p-8">{children}</main>
        </div>
      </ToastProvider>
    </UserCtx.Provider>
  );
}
