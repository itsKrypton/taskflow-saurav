import { useState } from "react";
import { Task, TaskStatus, User } from "@/lib/types";
import { TaskColumn } from "./TaskColumn";
import { TaskFilters } from "./TaskFilters";
import { TaskDetailDialog } from "./TaskDetailDialog";
import { CreateTaskDialog } from "./CreateTaskDialog";

const STATUSES: TaskStatus[] = ["todo", "in_progress", "done"];

interface TaskBoardProps {
  tasks: Task[];
  users: User[];
  projectId: string;
}

export function TaskBoard({ tasks, users, projectId }: TaskBoardProps) {
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | "all">("all");
  const [assigneeFilter, setAssigneeFilter] = useState<string | "all">("all");

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (assigneeFilter !== "all" && t.assignee_id !== assigneeFilter) return false;
    return true;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <TaskFilters
          users={users}
          statusFilter={statusFilter}
          assigneeFilter={assigneeFilter}
          onStatusChange={setStatusFilter}
          onAssigneeChange={setAssigneeFilter}
        />
        <CreateTaskDialog projectId={projectId} users={users} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {STATUSES.map((status) => (
          <TaskColumn
            key={status}
            status={status}
            tasks={filteredTasks.filter((t) => t.status === status)}
            users={users}
            onTaskClick={setSelectedTask}
          />
        ))}
      </div>

      <TaskDetailDialog
        task={selectedTask}
        users={users}
        projectId={projectId}
        open={!!selectedTask}
        onOpenChange={(open) => { if (!open) setSelectedTask(null); }}
      />
    </div>
  );
}
