import { useMemo } from "react";

const STATUS_BADGE = {
  "To Do": "bg-blue-100 text-blue-700",
  "In Progress": "bg-amber-100 text-amber-700",
  Done: "bg-emerald-100 text-emerald-700",
};

function getBadge(status) {
  return STATUS_BADGE[status] || "bg-gray-100 text-gray-500";
}

function normalizeColumns(board) {
  if (!board?.columns?.length) {
    return [
      { id: "name", name: "Tarea", type: "text" },
      { id: "status", name: "Estado", type: "status" },
      { id: "due", name: "Vence", type: "date" },
    ];
  }
  return [...board.columns].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

function cellValue(item, col) {
  if (col.type === "text" || col.id === "name") return item.name;
  if (col.type === "status") return item.status || "—";
  if (col.type === "date") {
    if (!item.dueDate) return "—";
    try {
      return new Date(item.dueDate).toLocaleDateString("es", {
        day: "numeric",
        month: "short",
      });
    } catch {
      return "—";
    }
  }
  const key = col._id ?? col.id;
  if (key && item.values) {
    const v = item.values[key];
    if (v !== undefined && v !== null && v !== "") return String(v);
  }
  return "—";
}

export default function BoardListView({ board, items, onEditItem }) {
  const columns = useMemo(() => normalizeColumns(board), [board]);

  /* ── Mobile cards (< sm) ── */
  const MobileList = () => (
    <ul className="sm:hidden flex flex-col gap-3 mt-2">
      {items.length === 0 ? (
        <li className="text-center py-8 text-sm text-[var(--muted-foreground)] border border-dashed border-[var(--border)] rounded-xl">
          No hay tareas. Crea la primera arriba.
        </li>
      ) : (
        items.map((item) => (
          <li
            key={item._id}
            onClick={() => onEditItem?.(item)}
            className="bg-[var(--card)] border border-[var(--border)] rounded-2xl p-4 flex flex-col gap-2 shadow-[var(--shadow-card)] cursor-pointer hover:border-primary/40 transition"
          >
            <p className="text-sm font-bold text-[var(--foreground)]">
              {item.name}
            </p>
            <div className="flex flex-wrap gap-2">
              {item.status && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${getBadge(
                    item.status
                  )}`}
                >
                  {item.status}
                </span>
              )}
              {item.dueDate && (
                <span className="text-xs text-[var(--muted-foreground)]">
                  📅{" "}
                  {new Date(item.dueDate).toLocaleDateString("es", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>
          </li>
        ))
      )}
    </ul>
  );

  /* ── Desktop table (≥ sm) ── */
  const DesktopTable = () => (
    <div className="hidden sm:block overflow-x-auto rounded-xl border border-[var(--border)] mt-2">
      <table className="w-full min-w-[520px] text-sm border-collapse">
        <thead>
          <tr className="bg-[var(--muted)]">
            {columns.map((col) => (
              <th
                key={col._id ?? col.id ?? col.name}
                className="px-4 py-3 text-left text-[10px] font-black uppercase tracking-wider text-[var(--muted-foreground)] border-b border-[var(--border)]"
              >
                {col.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-10 text-center text-[var(--muted-foreground)]"
              >
                No hay tareas. Crea la primera arriba.
              </td>
            </tr>
          ) : (
            items.map((item, i) => (
              <tr
                key={item._id}
                onClick={() => onEditItem?.(item)}
                className={`transition-colors cursor-pointer hover:bg-primary/5 ${
                  i % 2 === 0 ? "" : "bg-[var(--muted)]/20"
                }`}
              >
                {columns.map((col) => {
                  const val = cellValue(item, col);
                  const isStatus = col.type === "status";
                  return (
                    <td
                      key={`${item._id}-${col._id ?? col.name}`}
                      className="px-4 py-3 border-b border-[var(--border)] text-[var(--foreground)]"
                    >
                      {isStatus && val !== "—" ? (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${getBadge(
                            val
                          )}`}
                        >
                          {val}
                        </span>
                      ) : (
                        val
                      )}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      <MobileList />
      <DesktopTable />
    </div>
  );
}
