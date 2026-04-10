import { User, Project, ProjectWithTasks, Task } from "./types";

const API_BASE = "/api";

class ApiClient {
  private getToken(): string | null {
    return localStorage.getItem("taskflow-token");
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const token = this.getToken();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...((options.headers as Record<string, string>) || {}),
    };

    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (response.status === 204) {
      return undefined as T;
    }

    const data = await response.json();

    if (!response.ok) {
      throw { status: response.status, ...data };
    }

    return data;
  }

  // Auth
  register(body: { name: string; email: string; password: string }) {
    return this.request<{ token: string; user: User }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  login(body: { email: string; password: string }) {
    return this.request<{ token: string; user: User }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  // Users
  getUsers() {
    return this.request<{ users: User[] }>("/users");
  }

  // Projects
  getProjects() {
    return this.request<{ projects: Project[] }>("/projects");
  }

  getProject(id: string) {
    return this.request<ProjectWithTasks>(`/projects/${id}`);
  }

  createProject(body: { name: string; description?: string }) {
    return this.request<Project>("/projects", {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  updateProject(id: string, body: { name?: string; description?: string }) {
    return this.request<Project>(`/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  deleteProject(id: string) {
    return this.request<void>(`/projects/${id}`, { method: "DELETE" });
  }

  // Tasks
  getTasks(projectId: string, filters?: { status?: string; assignee?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.assignee) params.set("assignee", filters.assignee);
    const query = params.toString();
    return this.request<{ tasks: Task[] }>(
      `/projects/${projectId}/tasks${query ? `?${query}` : ""}`
    );
  }

  createTask(projectId: string, body: {
    title: string;
    description?: string;
    priority?: string;
    assignee_id?: string;
    due_date?: string;
  }) {
    return this.request<Task>(`/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  updateTask(taskId: string, body: Partial<{
    title: string;
    description: string;
    status: string;
    priority: string;
    assignee_id: string | null;
    due_date: string | null;
  }>) {
    return this.request<Task>(`/tasks/${taskId}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    });
  }

  deleteTask(taskId: string) {
    return this.request<void>(`/tasks/${taskId}`, { method: "DELETE" });
  }
}

export const api = new ApiClient();
