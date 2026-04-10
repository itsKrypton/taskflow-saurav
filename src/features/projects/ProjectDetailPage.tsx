import { useParams, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useProject, useDeleteProject } from "./useProjects";
import { EditProjectDialog } from "./EditProjectDialog";
import { useAuth } from "@/features/auth/AuthContext";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { TaskBoard } from "@/features/tasks/TaskBoard";
import { useUsers } from "@/features/tasks/useTasks";

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: project, isLoading, error } = useProject(id!);
  const deleteProject = useDeleteProject();
  const [editOpen, setEditOpen] = useState(false);
  const { data: usersData } = useUsers();

  if (isLoading) {
    return <div className="flex justify-center py-12 text-muted-foreground">Loading project...</div>;
  }

  if (error || !project) {
    return <div className="flex justify-center py-12 text-destructive">Project not found</div>;
  }

  const isOwner = project.owner_id === user?.id;

  const handleDelete = async () => {
    if (!confirm("Delete this project and all its tasks?")) return;
    try {
      await deleteProject.mutateAsync(project.id);
      toast.success("Project deleted");
      navigate("/projects");
    } catch {
      toast.error("Failed to delete project");
    }
  };

  return (
    <div>
      <button onClick={() => navigate("/projects")} className="flex items-center gap-1 text-sm text-muted-foreground mb-4 hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to projects
      </button>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          {project.description && <p className="text-muted-foreground mt-1">{project.description}</p>}
        </div>
        {isOwner && (
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Pencil className="h-4 w-4 mr-1" /> Edit
            </Button>
            <Button variant="destructive" size="sm" onClick={handleDelete} disabled={deleteProject.isPending}>
              <Trash2 className="h-4 w-4 mr-1" /> Delete
            </Button>
          </div>
        )}
      </div>

      <TaskBoard tasks={project.tasks || []} users={usersData?.users ?? []} projectId={project.id} />

      {isOwner && (
        <EditProjectDialog project={project} open={editOpen} onOpenChange={setEditOpen} />
      )}
    </div>
  );
}
