/* ─── TaskVelocityCard ────────────────────────────────────── */
export function TaskVelocityCard({
  totalTasks = 84,
  todoPercent = 12,
  activePercent = 58,
  donePercent = 30,
}) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const toOffset = (pct, offset = 0) =>
    circ - (circ * pct) / 100 + offset;

  const segments = [
    {
      pct: donePercent,
      rotateOffset: 0,
      color: "text-primary",
      label: "Listo",
      key: "done",
    },
    {
      pct: activePercent,
      rotateOffset: donePercent * 3.6,
      color: "text-secondary",
      label: "Activo",
      key: "active",
    },
    {
      pct: todoPercent,
      rotateOffset: (donePercent + activePercent) * 3.6,
      color: "text-tertiary",
      label: "Por hacer",
      key: "todo",
    },
  ];

  return (
    <div className="bg-[var(--card)] rounded-2xl p-5 shadow-[var(--shadow-card)] border border-[var(--border)]">
      <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] mb-4">
        Velocidad de Tareas
      </p>

      {/* Donut */}
      <div className="relative flex items-center justify-center py-2">
        <svg className="w-44 h-44 -rotate-90" viewBox="0 0 160 160">
          {/* bg ring */}
          <circle
            cx="80" cy="80" r={r}
            fill="transparent"
            stroke="currentColor"
            strokeWidth="12"
            className="text-[var(--muted)]"
          />
          {segments.map((seg) => (
            <circle
              key={seg.key}
              cx="80" cy="80" r={r}
              fill="transparent"
              stroke="currentColor"
              strokeWidth="12"
              strokeDasharray={circ}
              strokeDashoffset={toOffset(seg.pct)}
              strokeLinecap="round"
              className={`${seg.color} transition-all duration-700`}
              style={{
                transform: `rotate(${seg.rotateOffset}deg)`,
                transformOrigin: "center",
              }}
            />
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-[var(--foreground)]">
            {totalTasks}
          </span>
          <span className="text-[10px] font-bold uppercase tracking-tight text-[var(--muted-foreground)]">
            Tareas
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-3 gap-3 mt-4">
        {[
          { label: "Por hacer", pct: todoPercent, color: "bg-tertiary" },
          { label: "Activo", pct: activePercent, color: "bg-secondary" },
          { label: "Listo", pct: donePercent, color: "bg-primary" },
        ].map((l) => (
          <div key={l.label} className="text-center">
            <p className="text-[10px] font-semibold text-[var(--muted-foreground)] mb-1">
              {l.label}
            </p>
            <div className={`h-1 rounded-full mb-1.5 ${l.color} opacity-80`} />
            <span className="text-sm font-black text-[var(--foreground)]">
              {l.pct}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── UpcomingTasksCard ───────────────────────────────────── */
const PRIORITY = {
  urgent: { label: "Urgente", cls: "bg-tertiary/10 text-tertiary" },
  high: { label: "Alta", cls: "bg-secondary/10 text-secondary" },
  medium: { label: "Media", cls: "bg-primary/10 text-primary" },
  low: { label: "Baja", cls: "bg-[var(--muted)] text-[var(--muted-foreground)]" },
};

const DEMO_TASKS = [
  {
    id: "1",
    title: "Revisión de Identidad de Marca",
    priority: "high",
    dueDate: "Hoy, 5PM",
    assignees: [{ id: "1", name: "Juan D." }, { id: "2", name: "Sara M." }],
  },
  {
    id: "2",
    title: "Sync con Ingeniería sobre API",
    priority: "medium",
    dueDate: "Mañana",
    assignees: [{ id: "3", name: "Ana G." }],
  },
  {
    id: "3",
    title: "Actualizar Documentación",
    priority: "low",
    dueDate: "Abr 14",
    assignees: [{ id: "4", name: "Mike W." }],
  },
];

export function UpcomingTasksCard({ tasks = DEMO_TASKS }) {
  return (
    <div className="bg-[var(--card)] rounded-2xl p-5 shadow-[var(--shadow-card)] border border-[var(--border)] flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted-foreground)]">
          Próximamente
        </p>
        <span className="text-xs font-bold text-primary cursor-pointer hover:underline">
          Ver calendario
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {tasks.map((task) => {
          const p = PRIORITY[task.priority] || PRIORITY.low;
          return (
            <div
              key={task.id}
              className="group p-3.5 rounded-xl bg-[var(--muted)]/60 hover:bg-[var(--muted)] transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span
                  className={`px-2 py-0.5 text-[10px] font-black rounded uppercase tracking-wider ${p.cls}`}
                >
                  {p.label}
                </span>
                <span className="text-[11px] font-semibold text-[var(--muted-foreground)] shrink-0">
                  {task.dueDate}
                </span>
              </div>
              <p className="text-sm font-bold text-[var(--foreground)] mb-2 line-clamp-2">
                {task.title}
              </p>
              <div className="flex -space-x-2">
                {task.assignees.slice(0, 3).map((a) => (
                  <div
                    key={a.id}
                    title={a.name}
                    className="w-6 h-6 rounded-full bg-primary/20 text-primary border-2 border-[var(--card)] flex items-center justify-center text-[9px] font-bold"
                  >
                    {a.name
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ─── ActivityFeedCard ───────────────────────────────────── */
function timeAgo(date) {
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return "ahora";
  if (diff < 3600) return `hace ${Math.round(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.round(diff / 3600)} h`;
  return `hace ${Math.round(diff / 86400)} d`;
}

const DEMO_ACTIVITIES = [
  {
    id: "1",
    type: "comment",
    user: { name: "Juan" },
    target: "Marketing Assets",
    content: "La nueva paleta se ve mucho mejor, procedamos.",
    createdAt: new Date(Date.now() - 12 * 60 * 1000),
  },
  {
    id: "2",
    type: "completed",
    user: { name: "Sara M." },
    target: "Entrevistas de Usuario",
    createdAt: new Date(Date.now() - 2 * 3600 * 1000),
  },
  {
    id: "3",
    type: "file_upload",
    user: { name: "David" },
    target: "Proyecto Atelier",
    files: [{ type: "document" }, { type: "image" }],
    createdAt: new Date(Date.now() - 4 * 3600 * 1000),
  },
];

export function ActivityFeedCard({ activities = DEMO_ACTIVITIES }) {
  return (
    <div className="bg-[var(--card)] rounded-2xl p-5 shadow-[var(--shadow-card)] border border-[var(--border)]">
      <div className="flex items-center justify-between mb-5">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[var(--muted-foreground)]">
          Actividad en Vivo
        </p>
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
      </div>

      <div className="relative space-y-6 before:absolute before:left-[18px] before:top-1 before:bottom-1 before:w-0.5 before:bg-[var(--border)]">
        {activities.map((act) => (
          <div key={act.id} className="relative flex items-start gap-3">
            {/* Avatar / icon */}
            <div className="relative z-10 w-9 h-9 rounded-full bg-primary/10 text-primary border-2 border-[var(--card)] flex items-center justify-center text-xs font-bold shrink-0">
              {act.type === "completed" ? "✓" : act.user.name
                .split(" ")
                .map((n) => n[0])
                .slice(0, 2)
                .join("")}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm text-[var(--muted-foreground)] leading-snug">
                <span className="font-bold text-[var(--foreground)]">
                  {act.user.name}
                </span>{" "}
                {act.type === "comment" && "comentó en "}
                {act.type === "completed" && "completó "}
                {act.type === "file_upload" &&
                  `subió ${act.files?.length || 0} archivo(s) a `}
                <span className="font-bold text-primary">{act.target}</span>
              </p>

              {act.type === "comment" && act.content && (
                <p className="mt-1.5 px-2.5 py-1.5 bg-[var(--muted)] rounded-lg text-xs italic text-[var(--muted-foreground)] line-clamp-2">
                  "{act.content}"
                </p>
              )}

              <span className="text-[10px] font-medium text-[var(--muted-foreground)] mt-1 block">
                {timeAgo(act.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── StatsFooter ────────────────────────────────────────── */
export function StatsFooter({
  weeklyGoalProgress = 82,
  focusTimeHours = 14.2,
  automationsSavedMinutes = 45,
}) {
  return (
    <div className="mt-8 p-5 sm:p-6 bg-[var(--muted)] rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-center shrink-0">
          <span className="text-lg">⚡</span>
        </div>
        <div>
          <p className="text-sm font-bold text-[var(--foreground)]">
            Flow Intelligence Activo
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            {automationsSavedMinutes > 0
              ? `Las automatizaciones te ahorraron ${automationsSavedMinutes} min hoy.`
              : "Sin automatizaciones hoy."}
          </p>
        </div>
      </div>

      <div className="flex gap-8 sm:gap-10">
        {[
          { label: "Meta Semanal", value: `${weeklyGoalProgress}%` },
          { label: "Tiempo Enfocado", value: `${focusTimeHours}h` },
        ].map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] mb-0.5">
              {s.label}
            </p>
            <p className="text-xl font-black text-[var(--foreground)]">
              {s.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
