import { Task, TaskStatus, User } from "@/lib/types";
import { TaskCard } from "./TaskCard";
import { useDroppable } from "@dnd-kit/core";

const columnTitles: Record<TaskStatus, string> = {
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};

interface TaskColumnProps {
  status: TaskStatus;
  tasks: Task[];
  users: User[];
  onTaskClick: (task: Task) => void;
}

export function TaskColumn({ status, tasks, users, onTaskClick }: TaskColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col rounded-lg bg-muted/50 p-3 min-h-[200px] transition-colors ${
        isOver ? "ring-2 ring-primary/50" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <h3 className="font-semibold text-sm">{columnTitles[status]}</h3>
        <span className="text-xs text-muted-foreground bg-muted rounded-full px-2 py-0.5">
          {tasks.length}
        </span>
      </div>
      <div className="flex flex-col gap-2 flex-1">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} users={users} onClick={() => onTaskClick(task)} />
        ))}
        {tasks.length === 0 && (
          <p className="text-xs text-muted-foreground text-center py-4">No tasks</p>
        )}
      </div>
    </div>
  );
}
