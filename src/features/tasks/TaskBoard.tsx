import { useState } from "react";
import { Task, TaskStatus, User, ProjectWithTasks } from "@/lib/types";
import { TaskColumn } from "./TaskColumn";
import { TaskFilters } from "./TaskFilters";
import { TaskDetailDialog } from "./TaskDetailDialog";
import { CreateTaskDialog } from "./CreateTaskDialog";
import { useUpdateTask } from "./useTasks";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { TaskCardContent } from "./TaskCard";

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
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const updateTask = useUpdateTask(projectId);
  const queryClient = useQueryClient();

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 300, tolerance: 10 } })
  );

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (assigneeFilter !== "all" && t.assignee_id !== assigneeFilter) return false;
    return true;
  });

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id as string;
    const newStatus = over.id as TaskStatus;
    const task = tasks.find((t) => t.id === taskId);

    if (!task || task.status === newStatus) return;

    // Optimistic update: modify cache immediately
    const previousData = queryClient.getQueryData<ProjectWithTasks>(["projects", projectId]);
    queryClient.setQueryData<ProjectWithTasks>(["projects", projectId], (old) => {
      if (!old) return old;
      return {
        ...old,
        tasks: old.tasks.map((t) =>
          t.id === taskId ? { ...t, status: newStatus } : t
        ),
      };
    });

    // Fire the actual request
    updateTask.mutate(
      { taskId, status: newStatus },
      {
        onError: () => {
          // Revert on failure
          queryClient.setQueryData(["projects", projectId], previousData);
          toast.error("Failed to update task status");
        },
      }
    );
  };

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

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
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

        <DragOverlay dropAnimation={null}>
          {activeTask && (
            <TaskCardContent task={activeTask} users={users} className="shadow-xl ring-2 ring-primary/30 scale-105 opacity-95" />
          )}
        </DragOverlay>
      </DndContext>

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
