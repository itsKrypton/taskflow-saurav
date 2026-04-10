import { authHandlers } from "./auth";
import { projectHandlers } from "./projects";
import { taskHandlers } from "./tasks";
import { userHandlers } from "./users";

export const handlers = [...authHandlers, ...projectHandlers, ...taskHandlers, ...userHandlers];
