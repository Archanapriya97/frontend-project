import { Bell, ClipboardCheck, LayoutDashboard, LogOut, Users } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navByRole = {
  ADMIN: [
    { to: "/app/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/app/admin", label: "Assignments", icon: ClipboardCheck },
  ],
  STUDENT: [
    { to: "/app/student", label: "Workspace", icon: Users },
    { to: "/app/student", label: "Reviews", icon: ClipboardCheck },
  ],
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const items = navByRole[user?.role] || [];

  return (
    <div className="relative min-h-screen overflow-hidden bg-brand-paper">
      <div className="pointer-events-none absolute inset-0 bg-mesh opacity-80" />
      <div className="relative mx-auto grid min-h-screen max-w-7xl grid-cols-1 gap-6 px-4 py-6 md:grid-cols-[240px_1fr] md:px-6">
        <aside className="rounded-3xl border border-brand-ink/10 bg-white/80 p-4 shadow-soft backdrop-blur">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.15em] text-brand-ink/50">Peer Review OS</p>
            <h1 className="mt-2 text-2xl font-bold text-brand-ink">Collab Classroom</h1>
          </div>

          <nav className="space-y-2">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={`${item.to}-${item.label}`}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                      isActive
                        ? "bg-brand-sea text-brand-ink"
                        : "text-brand-ink/70 hover:bg-brand-ink/5"
                    }`
                  }
                >
                  <Icon size={16} />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <button
            onClick={logout}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-ink/20 px-3 py-2 text-sm text-brand-ink hover:bg-brand-ink/5"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </aside>

        <main className="rounded-3xl border border-brand-ink/10 bg-white/85 p-5 shadow-soft backdrop-blur md:p-8">
          <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.12em] text-brand-ink/50">Signed in as</p>
              <h2 className="text-xl font-semibold text-brand-ink">{user?.fullName}</h2>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-ink/15 bg-white px-3 py-1 text-sm text-brand-ink/80">
              <Bell size={14} />
              {user?.role}
            </div>
          </header>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
