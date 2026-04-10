import { Task, User } from "@/lib/types";
import { PriorityBadge } from "./PriorityBadge";
import { AlertTriangle, Calendar, UserCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useDraggable } from "@dnd-kit/core";

interface TaskCardProps {
  task: Task;
  users: User[];
  onClick: () => void;
  isDragging?: boolean;
}

export function TaskCard({ task, users, onClick, isDragging }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging: isBeingDragged } = useDraggable({
    id: task.id,
  });
  const assignee = users.find((u) => u.id === task.assignee_id);
  const isOverdue = task.due_date && task.status !== "done" && new Date(task.due_date) < new Date();

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      onClick={onClick}
      className={`rounded-lg border bg-card p-3 shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow ${
        isDragging ? "opacity-80 shadow-lg" : ""
      } ${isBeingDragged ? "opacity-30" : ""}`}
    >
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
