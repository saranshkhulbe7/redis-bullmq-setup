import { handleTask1 } from "./handlers/task1";
import { TaskType, type TaskType as TTask } from "./types";

type Ctx = { traceId?: string; jobId?: string }; // ← add jobId
type HandlerFn = (payload: unknown, ctx: Ctx) => Promise<any>;

export const handlerMap: Record<TTask, HandlerFn> = {
  [TaskType["queue.task1"]]: (p, ctx) => handleTask1(p as any, ctx),
};
