import { http, HttpResponse } from "msw";
import { db, generateToken } from "../data";

export const authHandlers = [
  http.post("/api/auth/register", async ({ request }) => {
    const body = (await request.json()) as { name?: string; email?: string; password?: string };
    const fields: Record<string, string> = {};
    if (!body.name) fields.name = "is required";
    if (!body.email) fields.email = "is required";
    if (!body.password) fields.password = "is required";
    if (Object.keys(fields).length > 0) return HttpResponse.json({ error: "validation failed", fields }, { status: 400 });
    if (db.users.some((u) => u.email === body.email)) return HttpResponse.json({ error: "validation failed", fields: { email: "already taken" } }, { status: 400 });

    const user = { id: crypto.randomUUID(), name: body.name!, email: body.email!, password: body.password!, created_at: new Date().toISOString() };
    db.users.push(user);
    const token = generateToken(user.id, user.email);
    const { password: _pw, ...safeUser } = user;
    return HttpResponse.json({ token, user: safeUser }, { status: 201 });
  }),

  http.post("/api/auth/login", async ({ request }) => {
    const body = (await request.json()) as { email?: string; password?: string };
    const fields: Record<string, string> = {};
    if (!body.email) fields.email = "is required";
    if (!body.password) fields.password = "is required";
    if (Object.keys(fields).length > 0) return HttpResponse.json({ error: "validation failed", fields }, { status: 400 });

    const user = db.users.find((u) => u.email === body.email && u.password === body.password);
    if (!user) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });

    const token = generateToken(user.id, user.email);
    const { password: _pw, ...safeUser } = user;
    return HttpResponse.json({ token, user: safeUser }, { status: 200 });
  }),
];
