import { z } from "zod";
import { enqueue } from "./enqueue";
import { TaskType } from "./types";
import { validatedArgs } from "../utils/validate-args";

type EnqueueOpts = { idempotencyKey?: string; traceId?: string };

export const enqueueTask1 = validatedArgs(
  z.object({
    //  payload
  }),
  z.any().optional()
)(async (payload, opts?: EnqueueOpts) => {
  const key = "123"; // use something like genkey
  return enqueue(
    {
      type: TaskType["queue.task1"],
      payload,
      meta: { traceId: opts?.traceId },
    },
    { idempotencyKey: opts?.idempotencyKey ?? key }
  );
});
