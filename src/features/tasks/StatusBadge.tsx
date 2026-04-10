import { Badge } from "@/components/ui/badge";
import { TaskStatus } from "@/lib/types";

const statusConfig: Record<TaskStatus, { label: string; className: string }> = {
  todo: { label: "Todo", className: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300" },
  in_progress: { label: "In Progress", className: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300" },
  done: { label: "Done", className: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" },
};

export function StatusBadge({ status }: { status: TaskStatus }) {
  const config = statusConfig[status];
  return <Badge variant="secondary" className={config.className}>{config.label}</Badge>;
}
