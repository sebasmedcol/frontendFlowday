import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../services/api";
import BoardKanbanView from "../components/board/BoardKanbanView";
import BoardListView from "../components/board/BoardListView";
import TaskEditModal from "../components/board/TaskEditModal";
import { useSocketConnection } from "../hooks/useSocket";
import { useBoardRealtime } from "../hooks/useBoardRealtime";
import {
  ArrowLeft,
  LayoutGrid,
  List,
  Plus,
  MessageSquare,
  Maximize2,
} from "lucide-react";

function getUserId() {
  const raw = localStorage.getItem("flowday_user");
  try { return raw ? JSON.parse(raw)?.id ?? null : null; }
  catch { return null; }
}

export default function BoardDetailPage() {
  const { boardId } = useParams();
  const [userId] = useState(getUserId);
  const { socket, connected } = useSocketConnection(userId);
  const [board, setBoard] = useState(null);
  const [items, setItems] = useState([]);
  const [viewMode, setViewMode] = useState("list");
  const [itemName, setItemName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [kanbanMoving, setKanbanMoving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const grouped = useMemo(
    () =>
      items.reduce((acc, item) => {
        const key = item.status?.trim() ? item.status : "Sin estado";
        if (!acc[key]) acc[key] = [];
        acc[key].push(item);
        return acc;
      }, {}),
    [items]
  );

  const loadBoard = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      setError("");
      try {
        const r = await api.get(`/boards/${boardId}`);
        setBoard(r.data.board);
        setItems(r.data.items);
      } catch (err) {
        setError(err.response?.data?.message || "No se pudo cargar el board.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [boardId]
  );

  useEffect(() => { loadBoard(false); }, [loadBoard]);
  useBoardRealtime(socket, boardId, () => loadBoard(true));

  useEffect(() => {
    if (board?.type) setViewMode(board.type);
  }, [board?.type, boardId]);

  const handleCreateItem = async (e) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    try {
      await api.post(`/boards/${boardId}/items`, {
        name: itemName.trim(),
        status: viewMode === "kanban" ? "To Do" : "",
      });
      setItemName("");
      loadBoard();
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo crear el ítem.");
    }
  };

  const handleSaveModalItem = async (payload, itemId) => {
    try {
      if (itemId) {
        await api.put(`/items/${itemId}`, payload);
      } else {
        await api.post(`/boards/${boardId}/items`, payload);
      }
      loadBoard();
    } catch (err) {
      setError(err.response?.data?.message || "Error al guardar el ítem avanzado.");
    }
  };

  const openAdvancedCreate = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!items[0] || !commentText.trim()) return;
    try {
      await api.post(`/items/${items[0]._id}/comments`, {
        text: commentText.trim(),
      });
      setCommentText("");
      loadBoard();
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo agregar el comentario.");
    }
  };

  const handleMoveKanbanItem = async (itemId, newStatus) => {
    try {
      setKanbanMoving(true);
      setError("");
      await api.put(`/items/${itemId}`, { status: newStatus });
      loadBoard(true);
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo mover la tarjeta.");
    } finally {
      setKanbanMoving(false);
    }
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-60 gap-3">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-[var(--muted-foreground)]">Cargando board…</p>
      </div>
    );
  }

  /* ── Error ── */
  if (error && !board) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <Link
          to="/"
          className="flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft size={14} /> Volver al Dashboard
        </Link>
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
          {error}
        </div>
      </div>
    );
  }

  if (!board) return null;

  return (
    <div className="space-y-5">
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--muted-foreground)] hover:text-primary transition-colors"
      >
        <ArrowLeft size={14} /> Dashboard
      </Link>

      {/* Board header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--foreground)]">
            {board.name}
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] capitalize mt-0.5">
            {board.type === "kanban" ? "Tablero Kanban" : "Vista Lista"}
          </p>
        </div>

        {/* Connection + view toggle */}
        <div className="flex items-center gap-2">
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

          {/* View toggle */}
          <div className="flex items-center gap-0.5 p-1 bg-[var(--muted)] rounded-xl border border-[var(--border)]">
            {[
              { key: "list", Icon: List, label: "Lista" },
              { key: "kanban", Icon: LayoutGrid, label: "Kanban" },
            ].map(({ key, Icon, label }) => (
              <button
                key={key}
                type="button"
                aria-pressed={viewMode === key}
                onClick={() => setViewMode(key)}
                className={[
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200",
                  viewMode === key
                    ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm border border-[var(--border)]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]",
                ].join(" ")}
              >
                <Icon size={13} />{" "}
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error banner */}
      {error && (
        <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700 flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => setError("")}
            className="text-red-400 hover:text-red-600 transition ml-3"
          >
            ✕
          </button>
        </div>
      )}

      {/* Create item form */}
      <form
        onSubmit={handleCreateItem}
        className="flex flex-wrap items-center gap-2"
      >
        <input
          value={itemName}
          onChange={(e) => setItemName(e.target.value)}
          placeholder="Nombre del nuevo ítem…"
          className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl bg-[var(--input)] border border-[var(--border)] text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
        />
        <button
          type="submit"
          disabled={!itemName.trim()}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-bold hover:opacity-90 transition disabled:opacity-50"
        >
          <Plus size={16} /> Crear ítem
        </button>
        <button
          type="button"
          title="Creación Detallada"
          onClick={openAdvancedCreate}
          className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[var(--muted)] border border-[var(--border)] text-[var(--foreground)] text-sm font-bold hover:bg-[var(--card)] transition"
        >
          <Maximize2 size={16} /> Detallado
        </button>
      </form>

      {/* Comment form (if items exist) */}
      {items.length > 0 && (
        <form
          onSubmit={handleAddComment}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Comentar en el primer ítem (usa @Nombre para mencionar)…"
            className="flex-1 min-w-[200px] px-4 py-2.5 rounded-xl bg-[var(--input)] border border-[var(--border)] text-sm text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none focus:ring-2 focus:ring-primary/30 transition"
          />
          <button
            type="submit"
            disabled={!commentText.trim()}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--muted)] text-sm font-bold text-[var(--foreground)] hover:bg-[var(--card)] transition disabled:opacity-50"
          >
            <MessageSquare size={15} /> Comentar
          </button>
        </form>
      )}

      {/* Board content */}
      {viewMode === "list" ? (
        <BoardListView board={board} items={items} onEditItem={openEditModal} />
      ) : (
        <BoardKanbanView
          grouped={grouped}
          items={items}
          onMoveItem={handleMoveKanbanItem}
          disabled={kanbanMoving}
          onEditItem={openEditModal}
        />
      )}

      {/* Advanced Edit Modal */}
      <TaskEditModal
         isOpen={modalOpen}
         onClose={() => setModalOpen(false)}
         initialItem={editingItem}
         onSave={handleSaveModalItem}
      />
    </div>
  );
}
