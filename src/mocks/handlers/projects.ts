import { http, HttpResponse } from "msw";
import { db, getUserIdFromToken } from "../data";

export const projectHandlers = [
  http.get("/api/projects", ({ request }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const projectsWithTasks = new Set(db.tasks.filter((t) => t.assignee_id === userId).map((t) => t.project_id));
    const projects = db.projects.filter((p) => p.owner_id === userId || projectsWithTasks.has(p.id));
    return HttpResponse.json({ projects });
  }),

  http.post("/api/projects", async ({ request }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const body = (await request.json()) as { name?: string; description?: string };
    if (!body.name) return HttpResponse.json({ error: "validation failed", fields: { name: "is required" } }, { status: 400 });
    const project = { id: crypto.randomUUID(), name: body.name, description: body.description || "", owner_id: userId, created_at: new Date().toISOString() };
    db.projects.push(project);
    return HttpResponse.json(project, { status: 201 });
  }),

  http.get("/api/projects/:id", ({ request, params }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const project = db.projects.find((p) => p.id === params.id);
    if (!project) return HttpResponse.json({ error: "not found" }, { status: 404 });

    // Enforce access: user must own the project or have tasks assigned in it
    const hasTasksInProject = db.tasks.some((t) => t.project_id === project.id && t.assignee_id === userId);
    if (project.owner_id !== userId && !hasTasksInProject) {
      return HttpResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const tasks = db.tasks.filter((t) => t.project_id === project.id);
    return HttpResponse.json({ ...project, tasks });
  }),

  http.patch("/api/projects/:id", async ({ request, params }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const project = db.projects.find((p) => p.id === params.id);
    if (!project) return HttpResponse.json({ error: "not found" }, { status: 404 });
    if (project.owner_id !== userId) return HttpResponse.json({ error: "forbidden" }, { status: 403 });
    const body = (await request.json()) as { name?: string; description?: string };
    if (body.name !== undefined) project.name = body.name;
    if (body.description !== undefined) project.description = body.description;
    return HttpResponse.json(project);
  }),

  http.delete("/api/projects/:id", ({ request, params }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const idx = db.projects.findIndex((p) => p.id === params.id);
    if (idx === -1) return HttpResponse.json({ error: "not found" }, { status: 404 });
    if (db.projects[idx].owner_id !== userId) return HttpResponse.json({ error: "forbidden" }, { status: 403 });
    db.projects.splice(idx, 1);
    const taskIds = db.tasks.filter((t) => t.project_id === params.id).map((t) => t.id);
    taskIds.forEach((id) => { const ti = db.tasks.findIndex((t) => t.id === id); if (ti !== -1) db.tasks.splice(ti, 1); });
    return new HttpResponse(null, { status: 204 });
  }),
];
