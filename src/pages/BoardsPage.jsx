import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import {
  LayoutGrid,
  List,
  Plus,
  Search,
  MoreHorizontal,
  Trash2,
  Pencil,
} from "lucide-react";

const BOARD_COLORS = [
  "#0073ea", "#00c875", "#fdab3d", "#e2445c",
  "#9e37d0", "#037f4c", "#ff7575", "#579bfc",
];

function getBoardColor(board, index) {
  return board.color || BOARD_COLORS[index % BOARD_COLORS.length];
}

export default function BoardsPage() {
  const [boards, setBoards] = useState([]);
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWs, setActiveWs] = useState("");
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [showCreate, setShowCreate] = useState(false);
  const [boardName, setBoardName] = useState("");
  const [boardDesc, setBoardDesc] = useState("");
  const [boardType, setBoardType] = useState("kanban");

  const loadWorkspaces = async () => {
    try {
      const r = await api.get("/workspaces");
      setWorkspaces(r.data);
      if (r.data.length > 0) setActiveWs(r.data[0]._id);
    } catch { /* ignore */ }
  };

  const loadBoards = async (wsId) => {
    if (!wsId) return;
    try {
      const r = await api.get(`/workspaces/${wsId}/boards`);
      setBoards(r.data);
    } catch { setBoards([]); }
  };

  useEffect(() => { loadWorkspaces(); }, []);
  useEffect(() => { loadBoards(activeWs); }, [activeWs]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!boardName.trim() || !activeWs) return;
    await api.post(`/workspaces/${activeWs}/boards`, {
      name: boardName.trim(),
      description: boardDesc.trim(),
      type: boardType,
    });
    setBoardName("");
    setBoardDesc("");
    setShowCreate(false);
    loadBoards(activeWs);
  };

  const handleDelete = async (boardId) => {
    if (!confirm("¿Eliminar este board?")) return;
    try {
      await api.delete(`/boards/${boardId}`);
      loadBoards(activeWs);
    } catch { /* ignore */ }
  };

  const filtered = boards.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-[var(--foreground)]">
            Boards
          </h1>
          <p className="text-sm text-[var(--muted-foreground)]">
            Gestiona tus proyectos y tareas
          </p>
        </div>

        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition shadow-md active:scale-[0.98]"
        >
          <Plus size={16} />
          Nuevo Board
        </button>
      </div>

      {/* Workspace tabs */}
      {workspaces.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {workspaces.map((ws) => (
            <button
              key={ws._id}
              onClick={() => setActiveWs(ws._id)}
              className={[
                "px-3 py-1.5 rounded-xl text-sm font-bold border transition-all duration-200",
                activeWs === ws._id
                  ? "bg-primary text-white border-primary"
                  : "bg-[var(--muted)] text-[var(--muted-foreground)] border-[var(--border)] hover:border-primary/40",
              ].join(" ")}
            >
              {ws.name}
            </button>
          ))}
        </div>
      )}

      {/* Filters + view toggle */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-72">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
          />
          <input
            placeholder="Buscar boards…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl text-sm bg-[var(--input)] border border-[var(--border)] text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
          />
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-1 p-1 bg-[var(--muted)] rounded-xl border border-[var(--border)]">
          {[
            { key: "grid", Icon: LayoutGrid },
            { key: "list", Icon: List },
          ].map(({ key, Icon }) => (
            <button
              key={key}
              onClick={() => setViewMode(key)}
              aria-pressed={viewMode === key}
              className={[
                "p-2 rounded-lg transition-all duration-200",
                viewMode === key
                  ? "bg-[var(--card)] shadow-sm text-[var(--foreground)] border border-[var(--border)]"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
              ].join(" ")}
            >
              <Icon size={16} />
            </button>
          ))}
        </div>
      </div>

      {/* Create board modal-like panel */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/30 backdrop-blur-sm p-4"
          onClick={(e) => e.target === e.currentTarget && setShowCreate(false)}
        >
          <div className="w-full max-w-md bg-[var(--card)] rounded-3xl border border-[var(--border)] shadow-[var(--shadow-modal)] p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-[var(--foreground)]">
                Nuevo Board
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">
                  Nombre *
                </label>
                <input
                  autoFocus
                  placeholder="p. ej. Campaña de Marketing"
                  value={boardName}
                  onChange={(e) => setBoardName(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--input)] border border-[var(--border)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">
                  Descripción
                </label>
                <input
                  placeholder="Descripción breve (opcional)"
                  value={boardDesc}
                  onChange={(e) => setBoardDesc(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[var(--input)] border border-[var(--border)] text-sm text-[var(--foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)]">
                  Tipo de vista
                </label>
                <div className="flex gap-3">
                  {[
                    { value: "kanban", label: "Kanban", Icon: LayoutGrid },
                    { value: "list", label: "Lista", Icon: List },
                  ].map(({ value, label, Icon }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setBoardType(value)}
                      className={[
                        "flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-bold transition-all duration-200",
                        boardType === value
                          ? "bg-primary/10 border-primary text-primary"
                          : "border-[var(--border)] text-[var(--muted-foreground)] hover:border-primary/30",
                      ].join(" ")}
                    >
                      <Icon size={16} />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="flex-1 py-2.5 rounded-xl border border-[var(--border)] text-sm font-bold text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!boardName.trim()}
                  className="flex-1 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition disabled:opacity-50"
                >
                  Crear Board
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Empty state */}
      {filtered.length === 0 && !showCreate && (
        <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-[var(--border)] rounded-3xl">
          <div className="w-14 h-14 rounded-2xl bg-[var(--muted)] flex items-center justify-center mb-4">
            <LayoutGrid size={24} className="text-[var(--muted-foreground)]" />
          </div>
          <p className="text-sm font-semibold text-[var(--muted-foreground)] mb-4">
            {search ? "No se encontraron boards." : "Aún no hay boards."}
          </p>
          {!search && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition"
            >
              <Plus size={16} /> Crear tu primer board
            </button>
          )}
        </div>
      )}

      {/* Grid view */}
      {filtered.length > 0 && viewMode === "grid" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((board, i) => {
            const color = getBoardColor(board, i);
            return (
              <div
                key={board._id}
                className="group relative bg-[var(--card)] border border-[var(--border)] rounded-2xl overflow-hidden hover:shadow-lg hover:border-primary/30 transition-all duration-200"
              >
                {/* Color bar */}
                <div
                  className="h-1.5 w-full"
                  style={{ backgroundColor: color }}
                />
                <Link to={`/boards/${board._id}`} className="block p-5">
                  <div className="flex items-start gap-2 mb-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full mt-0.5 shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <h3 className="text-sm font-bold text-[var(--foreground)] leading-snug">
                      {board.name}
                    </h3>
                  </div>
                  {board.description && (
                    <p className="text-xs text-[var(--muted-foreground)] mb-3 line-clamp-2">
                      {board.description}
                    </p>
                  )}
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]">
                    {board.type === "kanban" ? (
                      <LayoutGrid size={11} />
                    ) : (
                      <List size={11} />
                    )}
                    <span className="capitalize">{board.type} view</span>
                  </div>
                </Link>

                {/* Actions menu */}
                <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleDelete(board._id)}
                    className="w-7 h-7 rounded-lg bg-[var(--muted)] border border-[var(--border)] flex items-center justify-center text-[var(--muted-foreground)] hover:text-red-500 hover:border-red-200 transition"
                    title="Eliminar"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* List view */}
      {filtered.length > 0 && viewMode === "list" && (
        <div className="flex flex-col gap-2">
          {filtered.map((board, i) => {
            const color = getBoardColor(board, i);
            return (
              <Link
                key={board._id}
                to={`/boards/${board._id}`}
                className="group flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] hover:bg-[var(--muted)]/50 hover:border-primary/30 transition-all duration-200"
              >
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[var(--foreground)] truncate">
                    {board.name}
                  </p>
                  {board.description && (
                    <p className="text-xs text-[var(--muted-foreground)] truncate">
                      {board.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-xs text-[var(--muted-foreground)] shrink-0">
                  {board.type === "kanban" ? (
                    <LayoutGrid size={13} />
                  ) : (
                    <List size={13} />
                  )}
                  <span className="capitalize hidden sm:inline">{board.type}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
