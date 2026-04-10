import { useProjects } from "./useProjects";
import { ProjectCard } from "./ProjectCard";
import { CreateProjectDialog } from "./CreateProjectDialog";
import { FolderOpen } from "lucide-react";

export function ProjectListPage() {
  const { data, isLoading, error } = useProjects();

  if (isLoading) {
    return <div className="flex justify-center py-12 text-muted-foreground">Loading projects...</div>;
  }

  if (error) {
    return <div className="flex justify-center py-12 text-destructive">Failed to load projects</div>;
  }

  const projects = data?.projects ?? [];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Projects</h1>
        <CreateProjectDialog />
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <FolderOpen className="h-12 w-12 mb-4" />
          <p className="text-lg font-medium">No projects yet</p>
          <p className="text-sm">Create your first project to get started</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
