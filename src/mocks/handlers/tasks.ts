import { http, HttpResponse } from "msw";
import { db, getUserIdFromToken } from "../data";

export const taskHandlers = [
  http.get("/api/projects/:id/tasks", ({ request, params }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const project = db.projects.find((p) => p.id === params.id);
    if (!project) return HttpResponse.json({ error: "not found" }, { status: 404 });
    const url = new URL(request.url);
    const statusFilter = url.searchParams.get("status");
    const assigneeFilter = url.searchParams.get("assignee");
    let tasks = db.tasks.filter((t) => t.project_id === params.id);
    if (statusFilter) tasks = tasks.filter((t) => t.status === statusFilter);
    if (assigneeFilter) tasks = tasks.filter((t) => t.assignee_id === assigneeFilter);
    return HttpResponse.json({ tasks });
  }),

  http.post("/api/projects/:id/tasks", async ({ request, params }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const project = db.projects.find((p) => p.id === params.id);
    if (!project) return HttpResponse.json({ error: "not found" }, { status: 404 });
    const body = (await request.json()) as { title?: string; description?: string; priority?: string; assignee_id?: string; due_date?: string };
    if (!body.title) return HttpResponse.json({ error: "validation failed", fields: { title: "is required" } }, { status: 400 });
    const now = new Date().toISOString();
    const task = { id: crypto.randomUUID(), title: body.title, description: body.description || "", status: "todo" as const, priority: (body.priority || "medium") as "low" | "medium" | "high", project_id: params.id as string, assignee_id: body.assignee_id || null, due_date: body.due_date || null, created_at: now, updated_at: now };
    db.tasks.push(task);
    return HttpResponse.json(task, { status: 201 });
  }),

  http.patch("/api/tasks/:id", async ({ request, params }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const task = db.tasks.find((t) => t.id === params.id);
    if (!task) return HttpResponse.json({ error: "not found" }, { status: 404 });

    // Only project owner or task assignee can update
    const project = db.projects.find((p) => p.id === task.project_id);
    if (project?.owner_id !== userId && task.assignee_id !== userId) {
      return HttpResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const body = (await request.json()) as Record<string, unknown>;
    const updatable = ["title", "description", "status", "priority", "assignee_id", "due_date"];
    for (const key of updatable) { if (key in body) (task as unknown as Record<string, unknown>)[key] = body[key]; }
    task.updated_at = new Date().toISOString();
    return HttpResponse.json(task);
  }),

  http.delete("/api/tasks/:id", ({ request, params }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const idx = db.tasks.findIndex((t) => t.id === params.id);
    if (idx === -1) return HttpResponse.json({ error: "not found" }, { status: 404 });

    // Only project owner can delete tasks (per spec: "project owner or task creator")
    const task = db.tasks[idx];
    const project = db.projects.find((p) => p.id === task.project_id);
    if (project?.owner_id !== userId) {
      return HttpResponse.json({ error: "forbidden" }, { status: 403 });
    }

    db.tasks.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];
