import { z } from "zod";
import { err, ok, type Result } from "./utils/result";
import { PayloadValidationError } from "./utils/errors";

export const TaskType = {
  // need to modify with every new task
  "queue.task1": "queue.task1",
} as const;

export const JobEnvelope = z.object({
  type: z.enum(Object.keys(TaskType) as [TaskType, ...TaskType[]]),
  payload: z.unknown(),
  meta: z
    .object({
      requestedBy: z.string().optional(),
      traceId: z.string().optional(),
      createdAt: z.string().datetime().optional(),
      jobId: z.string().optional(), // ← add this
    })
    .default({}),
});
export type JobEnvelope = z.infer<typeof JobEnvelope>;

/** Safe validator: never throws; returns Result<JobEnvelope> */
export function validateEnvelope(input: unknown): Result<JobEnvelope> {
  const base = JobEnvelope.safeParse(input);
  if (!base.success) return err(new PayloadValidationError(base.error.message));

  const schema = payloadSchemas[base.data.type as TaskType];
  if (!schema)
    return err(new PayloadValidationError(`No schema for ${base.data.type}`));

  const pay = schema.safeParse(base.data.payload);
  if (!pay.success) return err(new PayloadValidationError(pay.error.message));

  return ok({ ...base.data, payload: pay.data });
}

// ------------------------------------- Do not touch above -----------------------------------

export type TaskType = keyof typeof TaskType;

export const Task1Payload = z.object({
  // payload zod
});

export const payloadSchemas: Record<TaskType, z.ZodTypeAny> = {
  [TaskType["queue.task1"]]: Task1Payload,
};
