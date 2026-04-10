import { useNavigate } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Project } from "@/lib/types";
import { formatDate } from "@/lib/utils";

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate();

  return (
    <Card
      className="cursor-pointer transition-colors hover:bg-accent/50"
      onClick={() => navigate(`/projects/${project.id}`)}
    >
      <CardHeader>
        <CardTitle className="text-base">{project.name}</CardTitle>
        <CardDescription className="line-clamp-2">
          {project.description || "No description"}
        </CardDescription>
        <p className="text-xs text-muted-foreground pt-2">
          Created {formatDate(project.created_at)}
        </p>
      </CardHeader>
    </Card>
  );
}
