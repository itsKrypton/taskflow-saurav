import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { User, TaskStatus } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

const STATUS_LABELS: Record<string, string> = {
  all: "All Statuses",
  todo: "Todo",
  in_progress: "In Progress",
  done: "Done",
};

interface TaskFiltersProps {
  users: User[];
  statusFilter: TaskStatus | "all";
  assigneeFilter: string | "all";
  onStatusChange: (value: TaskStatus | "all") => void;
  onAssigneeChange: (value: string | "all") => void;
}

export function TaskFilters({ users, statusFilter, assigneeFilter, onStatusChange, onAssigneeChange }: TaskFiltersProps) {
  const hasFilters = statusFilter !== "all" || assigneeFilter !== "all";
  const assigneeLabel = assigneeFilter === "all"
    ? "All Assignees"
    : users.find((u) => u.id === assigneeFilter)?.name ?? "Unknown";

  return (
    <div className="flex items-center gap-3 flex-wrap">
      <Select value={statusFilter} onValueChange={(v) => onStatusChange((v ?? "all") as TaskStatus | "all")}>
        <SelectTrigger className="w-[150px]">
          <span className="truncate">{STATUS_LABELS[statusFilter]}</span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Statuses</SelectItem>
          <SelectItem value="todo">Todo</SelectItem>
          <SelectItem value="in_progress">In Progress</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>

      <Select value={assigneeFilter} onValueChange={(v) => onAssigneeChange(v ?? "all")}>
        <SelectTrigger className="w-[170px]">
          <span className="truncate">{assigneeLabel}</span>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Assignees</SelectItem>
          {users.map((user) => (
            <SelectItem key={user.id} value={user.id}>{user.name}</SelectItem>
          ))}
        </SelectContent>
      </Select>

      {hasFilters && (
        <Button variant="ghost" size="sm" onClick={() => { onStatusChange("all"); onAssigneeChange("all"); }}>
          <X className="h-4 w-4 mr-1" /> Clear
        </Button>
      )}
    </div>
  );
}
