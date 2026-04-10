import { User, Project, Task } from "@/lib/types";

interface Store {
  users: (User & { password: string })[];
  projects: Project[];
  tasks: Task[];
}

const USER_1_ID = "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d";
const USER_2_ID = "b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e";
const USER_3_ID = "c3d4e5f6-a7b8-4c9d-0e1f-2a3b4c5d6e7f";
const PROJECT_1_ID = "d4e5f6a7-b8c9-4d0e-1f2a-3b4c5d6e7f8a";
const PROJECT_2_ID = "e5f6a7b8-c9d0-4e1f-2a3b-4c5d6e7f8a9b";

export const db: Store = {
  users: [
    { id: USER_1_ID, name: "Test User", email: "test@example.com", password: "password123", created_at: "2026-04-01T10:00:00Z" },
    { id: USER_2_ID, name: "Alice Johnson", email: "alice@example.com", password: "password123", created_at: "2026-04-02T10:00:00Z" },
    { id: USER_3_ID, name: "Bob Smith", email: "bob@example.com", password: "password123", created_at: "2026-04-03T10:00:00Z" },
  ],
  projects: [
    { id: PROJECT_1_ID, name: "Website Redesign", description: "Q2 redesign of the company website", owner_id: USER_1_ID, created_at: "2026-04-01T10:00:00Z" },
    { id: PROJECT_2_ID, name: "Mobile App", description: "Cross-platform mobile application", owner_id: USER_2_ID, created_at: "2026-04-02T10:00:00Z" },
  ],
  tasks: [
    { id: "f6a7b8c9-d0e1-4f2a-3b4c-5d6e7f8a9b0c", title: "Design homepage", description: "Create mockups for the new homepage layout", status: "in_progress", priority: "high", project_id: PROJECT_1_ID, assignee_id: USER_1_ID, due_date: "2026-04-15", created_at: "2026-04-03T10:00:00Z", updated_at: "2026-04-03T10:00:00Z" },
    { id: "a7b8c9d0-e1f2-4a3b-4c5d-6e7f8a9b0c1d", title: "Set up CI/CD", description: "Configure GitHub Actions for automated deployment", status: "todo", priority: "medium", project_id: PROJECT_1_ID, assignee_id: USER_2_ID, due_date: "2026-04-20", created_at: "2026-04-04T10:00:00Z", updated_at: "2026-04-04T10:00:00Z" },
    { id: "b8c9d0e1-f2a3-4b4c-5d6e-7f8a9b0c1d2e", title: "Write landing copy", description: "Draft marketing copy for the landing page", status: "done", priority: "low", project_id: PROJECT_1_ID, assignee_id: null, due_date: null, created_at: "2026-04-05T10:00:00Z", updated_at: "2026-04-08T10:00:00Z" },
    { id: "c9d0e1f2-a3b4-4c5d-6e7f-8a9b0c1d2e3f", title: "Build onboarding flow", description: "Design and implement the user onboarding experience", status: "todo", priority: "high", project_id: PROJECT_2_ID, assignee_id: USER_3_ID, due_date: "2026-04-25", created_at: "2026-04-06T10:00:00Z", updated_at: "2026-04-06T10:00:00Z" },
    { id: "d0e1f2a3-b4c5-4d6e-7f8a-9b0c1d2e3f4a", title: "API integration", description: "Connect mobile app to the backend REST API", status: "in_progress", priority: "medium", project_id: PROJECT_2_ID, assignee_id: USER_1_ID, due_date: "2026-04-18", created_at: "2026-04-07T10:00:00Z", updated_at: "2026-04-07T10:00:00Z" },
  ],
};

export function getUserIdFromToken(authHeader: string | null): string | null {
  if (!authHeader?.startsWith("Bearer ")) return null;
  try {
    const payload = JSON.parse(atob(authHeader.slice(7)));
    if (payload.exp && payload.exp < Date.now()) return null;
    return payload.user_id;
  } catch {
    return null;
  }
}

export function generateToken(userId: string, email: string): string {
  return btoa(JSON.stringify({ user_id: userId, email, exp: Date.now() + 24 * 60 * 60 * 1000 }));
}
