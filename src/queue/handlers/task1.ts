import type { z } from "zod";
import { Task1Payload, TaskType } from "../types";

export async function handleTask1(
  payload: z.infer<typeof Task1Payload>,
  ctx: { traceId?: string; jobId?: string }
) {
  // handler core logic
  console.log("⏳ Waiting... handleTask1", ctx?.jobId, { payload });
  console.log("✅ Done! handleTask1");
  console.log(`[${TaskType["queue.task1"]}] len:`, { traceId: ctx.traceId });
}
