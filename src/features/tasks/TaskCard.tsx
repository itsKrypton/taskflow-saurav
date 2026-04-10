import { Task, User } from "@/lib/types";
import { PriorityBadge } from "./PriorityBadge";
import { AlertTriangle, Calendar, UserCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useDraggable } from "@dnd-kit/core";

interface TaskCardContentProps {
  task: Task;
  users: User[];
  className?: string;
}

/** Pure visual card — no drag logic. Used by both TaskCard and DragOverlay. */
export function TaskCardContent({ task, users, className = "" }: TaskCardContentProps) {
  const assignee = users.find((u) => u.id === task.assignee_id);
  const isOverdue = task.due_date && task.status !== "done" && new Date(task.due_date) < new Date();

  return (
    <div className={`rounded-lg border bg-card p-3 shadow-sm ${className}`}>
      <p className="font-medium text-sm mb-2">{task.title}</p>
      <div className="flex items-center gap-2 flex-wrap">
        <PriorityBadge priority={task.priority} />
        {assignee && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <UserCircle className="h-3 w-3" /> {assignee.name}
          </span>
        )}
        {task.due_date && (
          <span className={`flex items-center gap-1 text-xs ${isOverdue ? "text-red-500 font-medium" : "text-muted-foreground"}`}>
            {isOverdue ? <AlertTriangle className="h-3 w-3" /> : <Calendar className="h-3 w-3" />}
            {formatDate(task.due_date)}
            {isOverdue && <span className="text-[10px]">Overdue</span>}
          </span>
        )}
      </div>
    </div>
  );
}

interface TaskCardProps {
  task: Task;
  users: User[];
  onClick: () => void;
}

/** Draggable wrapper around TaskCardContent. Used inside TaskColumn. */
export function TaskCard({ task, users, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={isDragging ? undefined : onClick}
      style={isDragging ? { opacity: 0, height: 0, overflow: "hidden", padding: 0, margin: 0, border: "none" } : { touchAction: "none" }}
      className={isDragging ? "" : "cursor-grab active:cursor-grabbing"}
    >
      {!isDragging && <TaskCardContent task={task} users={users} className="hover:shadow-md transition-shadow" />}
    </div>
  );
}
