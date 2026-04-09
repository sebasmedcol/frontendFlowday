import { useLocation } from "react-router-dom";
import { Search, Wifi, WifiOff } from "lucide-react";

const PAGE_TITLES = {
  "/": "Dashboard",
  "/boards": "Boards",
  "/notifications": "Notificaciones",
  "/settings": "Ajustes",
  "/help": "Ayuda",
};

function getTitle(pathname) {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];
  if (pathname.startsWith("/boards/")) return "Detalle del Board";
  const seg = pathname.split("/").filter(Boolean)[0];
  return seg ? seg.charAt(0).toUpperCase() + seg.slice(1) : "FlowDay";
}

export default function Header({ connected = false, userName = null }) {
  const location = useLocation();
  const title = getTitle(location.pathname);

  return (
    <header className="sticky top-0 right-0 z-30 flex items-center justify-between px-4 sm:px-6 h-14 bg-[var(--background)]/80 backdrop-blur-xl border-b border-[var(--border)]">
      {/* Left: title */}
      <div className="flex items-center gap-3 min-w-0">
        <h1 className="text-base sm:text-lg font-bold text-[var(--foreground)] tracking-tight truncate">
          {title}
        </h1>
      </div>

      {/* Right: search + live badge */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search — desktop only */}
        <div className="hidden sm:flex items-center gap-2 bg-[var(--muted)] rounded-full px-3 py-1.5 text-sm text-[var(--muted-foreground)] w-48 border border-[var(--border)]">
          <Search size={14} strokeWidth={2} />
          <span>Buscar…</span>
        </div>

        {/* Live badge */}
        <span
          className={[
            "flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border transition-colors",
            connected
              ? "text-emerald-600 bg-emerald-50 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-950/40 dark:border-emerald-900"
              : "text-[var(--muted-foreground)] bg-[var(--muted)] border-[var(--border)]",
          ].join(" ")}
        >
          {connected ? (
            <Wifi size={12} strokeWidth={2.5} />
          ) : (
            <WifiOff size={12} strokeWidth={2.5} />
          )}
          <span className="hidden sm:inline">
            {connected ? "En vivo" : "Sin conexión"}
          </span>
        </span>

        {/* User avatar */}
        {userName && (
          <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-xs font-bold shrink-0">
            {userName
              .split(" ")
              .map((n) => n[0])
              .slice(0, 2)
              .join("")
              .toUpperCase()}
          </div>
        )}
      </div>
    </header>
  );
}
