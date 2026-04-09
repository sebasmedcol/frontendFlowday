import { Calendar, User } from "lucide-react";

const STATUS_COLORS = {
  "To Do": "bg-blue-100 text-blue-700",
  "In Progress": "bg-amber-100 text-amber-700",
  "Done": "bg-emerald-100 text-emerald-700",
  "Sin estado": "bg-gray-100 text-gray-500",
};

function getStatusColor(status) {
  return STATUS_COLORS[status] || "bg-purple-100 text-purple-700";
}

export default function ItemCard({ item, subtitle, onClick }) {
  const Tag = onClick ? "button" : "div";
  const statusColor = getStatusColor(item.status);

  return (
    <Tag
      {...(Tag === "button" ? { type: "button" } : {})}
      onClick={onClick}
      className={[
        "group w-full text-left flex flex-col gap-2 p-3 rounded-xl border border-[var(--border)] bg-[var(--card)] transition-all duration-200",
        onClick
          ? "cursor-pointer hover:border-primary/40 hover:shadow-md active:scale-[0.98]"
          : "",
      ].join(" ")}
    >
      {/* Title */}
      <span className="text-sm font-semibold text-[var(--foreground)] leading-snug">
        {item.name}
      </span>

      {/* Status badge */}
      {item.status && (
        <span
          className={`self-start px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide ${statusColor}`}
        >
          {item.status}
        </span>
      )}

      {/* Meta row */}
      <div className="flex items-center gap-3 flex-wrap">
        {(subtitle || item.dueDate) && (
          <span className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
            <Calendar size={11} strokeWidth={2} />
            {subtitle ||
              new Date(item.dueDate).toLocaleDateString("es", {
                day: "numeric",
                month: "short",
              })}
          </span>
        )}
        {item.assignees?.length > 0 && (
          <span className="flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
            <User size={11} strokeWidth={2} />
            {item.assignees.length}
          </span>
        )}
      </div>
    </Tag>
  );
}
