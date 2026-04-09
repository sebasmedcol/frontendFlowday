import { useDroppable } from "@dnd-kit/core";

const COLUMN_STYLES = {
  "To Do": {
    header: "bg-blue-50 border-b-blue-200",
    title: "text-blue-700",
    count: "bg-blue-100 text-blue-700",
    indicator: "bg-blue-400",
  },
  "In Progress": {
    header: "bg-amber-50 border-b-amber-200",
    title: "text-amber-700",
    count: "bg-amber-100 text-amber-700",
    indicator: "bg-amber-400",
  },
  Done: {
    header: "bg-emerald-50 border-b-emerald-200",
    title: "text-emerald-700",
    count: "bg-emerald-100 text-emerald-700",
    indicator: "bg-emerald-400",
  },
  "Sin estado": {
    header: "bg-gray-50 border-b-gray-200",
    title: "text-gray-500",
    count: "bg-gray-100 text-gray-500",
    indicator: "bg-gray-400",
  },
};

function getStyle(column) {
  return (
    COLUMN_STYLES[column] || {
      header: "bg-purple-50 border-b-purple-200",
      title: "text-purple-700",
      count: "bg-purple-100 text-purple-700",
      indicator: "bg-purple-400",
    }
  );
}

export default function KanbanColumn({ columnKey, count, children }) {
  const dropId = `col-${encodeURIComponent(columnKey)}`;
  const { setNodeRef, isOver } = useDroppable({
    id: dropId,
    data: { type: "column", columnKey },
  });

  const s = getStyle(columnKey);

  return (
    <section
      className={[
        "flex-shrink-0 flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] overflow-hidden transition-all duration-200",
        /* Mobile: 85vw snap; Desktop: flex-1 */
        "w-[85vw] sm:w-auto sm:flex-1 min-w-0",
        "scroll-snap-align-start",
        isOver ? "border-primary/50 shadow-lg shadow-primary/10" : "",
      ].join(" ")}
      style={{ maxHeight: "min(72vh, 600px)" }}
    >
      {/* Column header */}
      <header
        className={`flex items-center justify-between px-3 py-2.5 border-b ${s.header}`}
      >
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${s.indicator}`} />
          <h3
            className={`text-[11px] font-black uppercase tracking-wider ${s.title}`}
          >
            {columnKey}
          </h3>
        </div>
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${s.count}`}
        >
          {count}
        </span>
      </header>

      {/* Drop zone */}
      <div
        ref={setNodeRef}
        className={[
          "flex-1 overflow-y-auto p-2 flex flex-col gap-2 min-h-[120px] transition-colors duration-150",
          isOver ? "bg-primary/5" : "",
        ].join(" ")}
      >
        {children || (
          <p className="text-xs text-[var(--muted-foreground)] text-center py-4">
            Arrastra tarjetas aquí
          </p>
        )}
      </div>
    </section>
  );
}
