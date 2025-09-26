import connectDB from "../db/connect";
import { getQueueEvents, queue } from "../queue";
import { wireRedisLogs } from "../queue/connection";
import { startWorker } from "../queue/worker";
import connectVectorDB from "../vector-db/connect";

// await connectDB(); // if this worker needs to connect with mongo db
// await connectVectorDB(); // if this worker needs to connect with vector db
wireRedisLogs("bullmq");

const worker = startWorker();
const queueEvents = getQueueEvents();

const shutdown = async () => {
  console.log("[bootstrap] shutting down worker...");

  // close worker first (drains active jobs respecting concurrency)
  await worker.close();

  // close events and queue
  await queueEvents.close();
  await queue.close();

  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
