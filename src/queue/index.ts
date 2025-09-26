import { Queue, QueueEvents } from "bullmq";
import { redis } from "./connection";

const sec = (n: number) => n;

// ✅ no colons
const ENV = process.env.NODE_ENV ?? "dev";

const COMPLETED_AGE =
  ENV === "production"
    ? sec(600) // 10 min
    : ENV === "development"
    ? sec(900) // 15 min
    : sec(300); // 5 min (dev)

const COMPLETED_COUNT =
  ENV === "production" ? 5000 : ENV === "development" ? 2000 : 500;

const FAILED_AGE =
  ENV === "production"
    ? sec(259200) // 3 days
    : ENV === "development"
    ? sec(86400) // 24 hr
    : sec(3600); // 1 hr (dev)

const FAILED_COUNT =
  ENV === "production" ? 20000 : ENV === "development" ? 5000 : 1000;

export const QUEUE_NAME_PREFIX = `core-tasks`;
export const QUEUE_NAME = `${QUEUE_NAME_PREFIX}-${ENV}`;
export const DLQ_NAME = `${QUEUE_NAME_PREFIX}-dlq-${ENV}`;

export const queue = new Queue(QUEUE_NAME, {
  connection: redis,
  defaultJobOptions: {
    attempts: 5,
    backoff: { type: "exponential", delay: 1000 },
    removeOnComplete: { age: COMPLETED_AGE, count: COMPLETED_COUNT },
    removeOnFail: { age: FAILED_AGE, count: FAILED_COUNT },
  },
});

let queueEvents: QueueEvents | null = null;
export function getQueueEvents() {
  return (queueEvents ??= new QueueEvents(QUEUE_NAME, { connection: redis }));
}
