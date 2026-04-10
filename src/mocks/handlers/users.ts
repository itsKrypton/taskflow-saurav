import { http, HttpResponse } from "msw";
import { db, getUserIdFromToken } from "../data";

export const userHandlers = [
  http.get("/api/users", ({ request }) => {
    const userId = getUserIdFromToken(request.headers.get("Authorization"));
    if (!userId) return HttpResponse.json({ error: "unauthorized" }, { status: 401 });
    const users = db.users.map(({ password: _pw, ...u }) => u);
    return HttpResponse.json({ users });
  }),
];
