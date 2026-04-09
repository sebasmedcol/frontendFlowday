import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  closestCorners,
  pointerWithin,
  useDraggable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import ItemCard from "./ItemCard";
import KanbanColumn from "./KanbanColumn";

const DEFAULT_COLUMNS = ["To Do", "In Progress", "Done", "Sin estado"];

function mergeColumnKeys(grouped) {
  const keys = new Set([...DEFAULT_COLUMNS, ...Object.keys(grouped)]);
  const ordered = [];
  for (const label of DEFAULT_COLUMNS) {
    if (keys.has(label)) ordered.push(label);
  }
  for (const k of [...keys].sort()) {
    if (!ordered.includes(k)) ordered.push(k);
  }
  return ordered;
}

function normalizeStatus(item) {
  return item.status?.trim() ? item.status : "Sin estado";
}

function resolveTargetStatus(overId, items) {
  const s = String(overId);
  if (s.startsWith("col-")) {
    try {
      return decodeURIComponent(s.slice(4));
    } catch {
      return null;
    }
  }
  if (s.startsWith("item-")) {
    const overItemId = s.slice(5);
    const overItem = items.find((i) => String(i._id) === overItemId);
    return overItem ? normalizeStatus(overItem) : null;
  }
  return null;
}

function DraggableCard({ item, disabled, onEditItem }) {
  const id = `item-${String(item._id)}`;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id,
    disabled,
    data: { item },
  });

  const subtitle = item.dueDate
    ? new Date(item.dueDate).toLocaleDateString("es")
    : null;

  return (
    <div
      ref={setNodeRef}
      className={`kanban-drag-wrap${isDragging ? " kanban-drag-wrap--dragging" : ""}`}
      {...listeners}
      {...attributes}
    >
      <ItemCard item={item} subtitle={subtitle} onClick={() => onEditItem?.(item)} />
    </div>
  );
}

export default function BoardKanbanView({
  grouped,
  items,
  onMoveItem,
  onEditItem,
  disabled = false,
}) {
  const [activeItem, setActiveItem] = useState(null);
  const columnKeys = useMemo(() => mergeColumnKeys(grouped), [grouped]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 12 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } })
  );

  const collisionDetection = useMemo(
    () => (args) => {
      const byPointer = pointerWithin(args);
      if (byPointer.length) return byPointer;
      return closestCorners(args);
    },
    []
  );

  const handleDragStart = (e) => {
    const id = String(e.active.id);
    if (!id.startsWith("item-")) return;
    setActiveItem(items.find((i) => String(i._id) === id.slice(5)) ?? null);
  };

  const handleDragEnd = async ({ active, over }) => {
    setActiveItem(null);
    if (!over || disabled) return;
    const activeStr = String(active.id);
    const overStr = String(over.id);
    if (activeStr === overStr || !activeStr.startsWith("item-")) return;

    const activeId = activeStr.slice(5);
    const dragged = items.find((i) => String(i._id) === activeId);
    if (!dragged) return;

    const targetStatus = resolveTargetStatus(overStr, items);
    if (!targetStatus || targetStatus === normalizeStatus(dragged)) return;

    await onMoveItem(activeId, targetStatus);
  };

  if (columnKeys.length === 0) {
    return (
      <div className="flex items-center justify-center py-12 text-[var(--muted-foreground)] text-sm">
        No hay columnas. Crea ítems para ver el tablero.
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveItem(null)}
    >
      <div role="region" aria-label="Tablero Kanban">
        <p className="text-xs text-[var(--muted-foreground)] mb-3">
          Mantén pulsada una tarjeta y arrástrala a otra columna. En móvil, desplaza horizontalmente.
        </p>

        {/* Track: horizontal scroll on mobile, flex-wrap on desktop */}
        <div className="flex gap-3 overflow-x-auto pb-3 snap-x snap-proximity [-webkit-overflow-scrolling:touch] sm:overflow-x-visible sm:flex-wrap lg:flex-nowrap">
          {columnKeys.map((col) => {
            const colItems = grouped[col] ?? [];
            return (
              <KanbanColumn key={col} columnKey={col} count={colItems.length}>
                {colItems.length === 0 ? null : colItems.map((item) => (
                  <DraggableCard
                    key={item._id}
                    item={item}
                    disabled={disabled}
                    onEditItem={onEditItem}
                  />
                ))}
              </KanbanColumn>
            );
          })}
        </div>
      </div>

      <DragOverlay
        dropAnimation={{ duration: 180, easing: "cubic-bezier(0.25, 1, 0.5, 1)" }}
      >
        {activeItem ? (
          <div className="kanban-drag-overlay">
            <ItemCard
              item={activeItem}
              subtitle={
                activeItem.dueDate
                  ? new Date(activeItem.dueDate).toLocaleDateString("es")
                  : null
              }
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
