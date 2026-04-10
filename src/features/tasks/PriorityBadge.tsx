import { Badge } from "@/components/ui/badge";
import { TaskPriority } from "@/lib/types";

const priorityConfig: Record<TaskPriority, { label: string; className: string }> = {
  low: { label: "Low", className: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" },
  medium: { label: "Medium", className: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300" },
  high: { label: "High", className: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300" },
};

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const config = priorityConfig[priority];
  return <Badge variant="secondary" className={config.className}>{config.label}</Badge>;
}
