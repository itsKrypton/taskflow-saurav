import { Task, User } from "@/lib/types";
import { PriorityBadge } from "./PriorityBadge";
import { Calendar, UserCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

interface TaskCardProps {
  task: Task;
  users: User[];
  onClick: () => void;
}

export function TaskCard({ task, users, onClick }: TaskCardProps) {
  const assignee = users.find((u) => u.id === task.assignee_id);

  return (
    <div
      onClick={onClick}
      className="rounded-lg border bg-card p-3 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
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
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Calendar className="h-3 w-3" /> {formatDate(task.due_date)}
          </span>
        )}
      </div>
    </div>
  );
}
