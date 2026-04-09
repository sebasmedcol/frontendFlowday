import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutGrid,
  Home,
  Bell,
  Settings,
  HelpCircle,
  Zap,
} from "lucide-react";

const navItems = [
  { to: "/", icon: Home, label: "Dashboard", exact: true },
  { to: "/boards", icon: LayoutGrid, label: "Boards" },
  { to: "/notifications", icon: Bell, label: "Notificaciones" },
  { to: "/settings", icon: Settings, label: "Ajustes" },
];

const bottomItems = [
  { to: "/help", icon: HelpCircle, label: "Ayuda" },
];

function NavIcon({ item }) {
  const location = useLocation();
  const isActive = item.exact
    ? location.pathname === item.to
    : location.pathname.startsWith(item.to);

  const Icon = item.icon;

  return (
    <NavLink
      to={item.to}
      title={item.label}
      aria-label={item.label}
      className={[
        "relative flex items-center justify-center w-11 h-11 rounded-xl transition-all duration-200 group",
        isActive
          ? "bg-primary/10 text-primary before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-[3px] before:h-6 before:bg-primary before:rounded-r-full before:-ml-2"
          : "text-[var(--sidebar-muted)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]",
      ].join(" ")}
    >
      <Icon size={20} strokeWidth={2} />
      {/* Tooltip desktop */}
      <span className="pointer-events-none absolute left-14 px-2 py-1 rounded-md text-xs font-semibold bg-[var(--card)] text-[var(--foreground)] shadow-md border border-[var(--border)] opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50 hidden sm:block">
        {item.label}
      </span>
    </NavLink>
  );
}

/* ─── Desktop Sidebar (80px, fixed left) ─────────────── */
function DesktopSidebar() {
  return (
    <aside className="hidden sm:flex fixed left-0 top-0 h-full w-20 flex-col z-40 bg-[var(--sidebar-bg)] border-r border-[var(--sidebar-border)]">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 shrink-0">
        <NavLink to="/" className="flex items-center justify-center w-10 h-10 rounded-xl bg-primary text-white font-black text-lg select-none">
          <Zap size={20} strokeWidth={2.5} />
        </NavLink>
      </div>

      {/* Main nav */}
      <nav className="flex-1 flex flex-col items-center gap-1 px-2 pt-2">
        {navItems.map((item) => (
          <NavIcon key={item.to} item={item} />
        ))}
      </nav>

      {/* Bottom nav */}
      <div className="flex flex-col items-center gap-1 px-2 pb-5">
        {bottomItems.map((item) => (
          <NavIcon key={item.to} item={item} />
        ))}
      </div>
    </aside>
  );
}

/* ─── Mobile Bottom Navigation ───────────────────────── */
function MobileBottomNav() {
  const location = useLocation();

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--sidebar-bg)] border-t border-[var(--sidebar-border)] flex items-center justify-around px-2 py-2 safe-b">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = item.exact
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to);

        return (
          <NavLink
            key={item.to}
            to={item.to}
            aria-label={item.label}
            className={[
              "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-all duration-200 min-w-[3rem]",
              isActive
                ? "text-primary"
                : "text-[var(--muted-foreground)]",
            ].join(" ")}
          >
            <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
            <span className="text-[10px] font-semibold">{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}

export default function Sidebar() {
  return (
    <>
      <DesktopSidebar />
      <MobileBottomNav />
    </>
  );
}
