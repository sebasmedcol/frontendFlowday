import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { setAuthToken } from "../services/api";
import { useSocketConnection } from "../hooks/useSocket";
import AuthCard from "../components/auth/AuthCard";
import {
  TaskVelocityCard,
  UpcomingTasksCard,
  ActivityFeedCard,
  StatsFooter,
} from "../components/dashboard/DashboardCards";
import { Plus, PlusCircle, ChevronRight, LayoutGrid, List } from "lucide-react";

export default function DashboardPage() {
  const [authUser, setAuthUser] = useState(null);
  const [workspaceName, setWorkspaceName] = useState("");
  const [boardName, setBoardName] = useState("");
  const [boardType, setBoardType] = useState("list");
  const [activeWorkspace, setActiveWorkspace] = useState("");
  const [workspaces, setWorkspaces] = useState([]);
  const [boards, setBoards] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showCreateWs, setShowCreateWs] = useState(false);
  const [showCreateBoard, setShowCreateBoard] = useState(false);
  const { socket, connected } = useSocketConnection(authUser?.id);

  /* ── Hydrate auth from localStorage ── */
  useEffect(() => {
    const raw = localStorage.getItem("flowday_user");
    if (raw) {
      try { setAuthUser(JSON.parse(raw)); }
      catch { localStorage.removeItem("flowday_user"); }
    }
  }, []);

  const loadWorkspaces = async () => {
    const r = await api.get("/workspaces");
    const ws = r.data;
    setWorkspaces(ws);
    if (!activeWorkspace && ws.length > 0) setActiveWorkspace(ws[0]._id);
  };

  const loadBoards = async (wsId) => {
    if (!wsId) return;
    const r = await api.get(`/workspaces/${wsId}/boards`);
    setBoards(r.data);
  };

  const loadNotifications = async () => {
    const r = await api.get("/notifications");
    setNotifications(r.data.slice(0, 5));
  };

  useEffect(() => {
    if (!authUser) return;
    loadWorkspaces();
    loadNotifications();
  }, [authUser]);

  useEffect(() => {
    if (!activeWorkspace) return;
    loadBoards(activeWorkspace);
  }, [activeWorkspace]);

  useEffect(() => {
    if (!socket || !authUser?.id) return;
    const onNotif = (p) => setNotifications((prev) => [p, ...prev].slice(0, 5));
    socket.on("notification:new", onNotif);
    return () => socket.off("notification:new", onNotif);
  }, [socket, authUser?.id]);

  const handleLogout = () => {
    setAuthToken(null);
    setAuthUser(null);
    localStorage.removeItem("flowday_user");
  };

  /* ── Auth handler for AuthCard ── */
  const handleAuth = async (mode, form) => {
    const defaultAuth = { name: "", email: "", password: "" };
    const payload =
      mode === "register"
        ? { name: form.name.trim(), email: form.email.trim(), password: form.password }
        : { email: form.email.trim(), password: form.password };
    const route = mode === "register" ? "/auth/register" : "/auth/login";
    const r = await api.post(route, payload);
    setAuthToken(r.data.token);
    setAuthUser(r.data.user);
    localStorage.setItem("flowday_user", JSON.stringify(r.data.user));
  };

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    if (!workspaceName.trim()) return;
    await api.post("/workspaces", { name: workspaceName.trim() });
    setWorkspaceName("");
    setShowCreateWs(false);
    await loadWorkspaces();
  };

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!boardName.trim() || !activeWorkspace) return;
    await api.post(`/workspaces/${activeWorkspace}/boards`, {
      name: boardName.trim(),
      type: boardType,
    });
    setBoardName("");
    setShowCreateBoard(false);
    await loadBoards(activeWorkspace);
  };

  /* ── Not authenticated ── */
  if (!authUser) {
    return <AuthCard onAuth={handleAuth} />;
  }

  const activeWs = workspaces.find((w) => w._id === activeWorkspace);

  return (
    <div className="space-y-8">
      {/* Welcome header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--foreground)] mb-1">
            {activeWs?.name || "Mi Workspace"}
          </h2>
          <p className="text-sm text-[var(--muted-foreground)] font-medium">
            Bienvenido, {authUser.name?.split(" ")[0]}. Tu flujo creativo está al máximo hoy.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Socket badge */}
          <span
            className={[
              "text-xs font-semibold px-2.5 py-1 rounded-full border",
              connected
                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                : "bg-[var(--muted)] text-[var(--muted-foreground)] border-[var(--border)]",
            ].join(" ")}
          >
            {connected ? "🟢 En vivo" : "⚫ Sin conexión"}
          </span>

          <button
            onClick={handleLogout}
            className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-[var(--muted)] text-[var(--muted-foreground)] hover:bg-[var(--border)] transition"
          >
            Salir
          </button>
        </div>
      </div>

      {/* Workspace selector */}
      <div className="flex items-center gap-2 flex-wrap">
        {workspaces.map((ws) => (
          <button
            key={ws._id}
            onClick={() => setActiveWorkspace(ws._id)}
            className={[
              "px-3 py-1.5 rounded-xl text-sm font-bold border transition-all duration-200",
              activeWorkspace === ws._id
                ? "bg-primary text-white border-primary shadow-md"
                : "bg-[var(--muted)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-primary/40",
            ].join(" ")}
          >
            {ws.name}
          </button>
        ))}

        {showCreateWs ? (
          <form onSubmit={handleCreateWorkspace} className="flex items-center gap-1.5">
            <input
              autoFocus
              placeholder="Nombre del workspace"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              className="px-3 py-1.5 rounded-xl text-sm bg-[var(--input)] border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition"
            >
              Crear
            </button>
            <button
              type="button"
              onClick={() => setShowCreateWs(false)}
              className="px-2 py-1.5 rounded-xl text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition"
            >
              ✕
            </button>
          </form>
        ) : (
          <button
            onClick={() => setShowCreateWs(true)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-sm font-bold text-[var(--muted-foreground)] border border-dashed border-[var(--border)] hover:border-primary/40 hover:text-primary transition"
          >
            <Plus size={14} /> Workspace
          </button>
        )}
      </div>

      {/* Bento grid: dashboard cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <TaskVelocityCard
          totalTasks={boards.length * 8 || 24}
          todoPercent={22}
          activePercent={48}
          donePercent={30}
        />
        <UpcomingTasksCard />
        <ActivityFeedCard />
      </div>

      {/* Boards section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold text-[var(--foreground)]">
            Boards del workspace
          </h3>
          <button
            onClick={() => setShowCreateBoard(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition shadow-sm"
          >
            <PlusCircle size={14} /> Nuevo board
          </button>
        </div>

        {/* Create board inline form */}
        {showCreateBoard && (
          <form
            onSubmit={handleCreateBoard}
            className="flex flex-wrap items-center gap-2 mb-4 p-4 bg-[var(--muted)] rounded-2xl border border-[var(--border)]"
          >
            <input
              autoFocus
              placeholder="Nombre del board"
              value={boardName}
              onChange={(e) => setBoardName(e.target.value)}
              className="flex-1 min-w-[160px] px-3 py-2 rounded-xl text-sm bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <select
              value={boardType}
              onChange={(e) => setBoardType(e.target.value)}
              className="px-3 py-2 rounded-xl text-sm bg-[var(--card)] border border-[var(--border)] text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              <option value="list">Lista</option>
              <option value="kanban">Kanban</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition"
            >
              Crear
            </button>
            <button
              type="button"
              onClick={() => setShowCreateBoard(false)}
              className="px-3 py-2 rounded-xl text-sm text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition"
            >
              Cancelar
            </button>
          </form>
        )}

        {/* Board cards grid */}
        {boards.length === 0 ? (
          <div className="text-center py-12 border border-dashed border-[var(--border)] rounded-2xl text-[var(--muted-foreground)]">
            <p className="mb-3 text-sm">No hay boards en este workspace.</p>
            <button
              onClick={() => setShowCreateBoard(true)}
              className="px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition"
            >
              Crear primer board
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {boards.map((board) => {
              const colors = [
                "#0073ea", "#00c875", "#fdab3d", "#e2445c",
                "#9e37d0", "#037f4c", "#ff7575",
              ];
              const color = board.color || colors[boards.indexOf(board) % colors.length];
              return (
                <Link
                  key={board._id}
                  to={`/boards/${board._id}`}
                  className="group block bg-[var(--card)] border border-[var(--border)] rounded-2xl p-5 hover:shadow-lg hover:border-primary/30 transition-all duration-200 active:scale-[0.98]"
                >
                  <div className="flex items-start justify-between mb-3">
                    <span
                      className="w-3 h-3 rounded-full mt-0.5 shrink-0"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                  <p className="text-sm font-bold text-[var(--foreground)] mb-1 leading-snug">
                    {board.name}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
                    {board.type === "kanban" ? (
                      <LayoutGrid size={11} />
                    ) : (
                      <List size={11} />
                    )}
                    <span className="capitalize">{board.type}</span>
                  </div>
                  <ChevronRight
                    size={14}
                    className="mt-3 text-[var(--muted-foreground)] group-hover:text-primary transition-colors"
                  />
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Notifications panel */}
      {notifications.length > 0 && (
        <div>
          <h3 className="text-base font-bold text-[var(--foreground)] mb-3">
            Notificaciones recientes
          </h3>
          <div className="flex flex-col gap-2">
            {notifications.map((n) => (
              <div
                key={n._id}
                className="flex items-start gap-3 p-3 rounded-xl bg-[var(--muted)] border border-[var(--border)]"
              >
                <span className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-[var(--foreground)] capitalize">
                    {n.type?.replace("_", " ")}
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {n.data?.message || "Sin detalle"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <StatsFooter />
    </div>
  );
}
