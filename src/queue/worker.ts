import { Worker, Job } from 'bullmq';
import { redis } from './connection';
import { QUEUE_NAME } from './index';
import { handlerMap } from './registry';
import { validateEnvelope } from './types';
import { pushToDLQ } from './dlq';

export function startWorker() {
  const concurrency = Number(process.env.WORKER_CONCURRENCY ?? 8);
  const worker = new Worker(QUEUE_NAME, jobHandler, { connection: redis, concurrency });
  worker.on('active', (job) => console.log(`[worker] ▶️ active ${job.name} #${job.id}`));
  worker.on('completed', (job) => console.log(`[worker] ✅ ${job.name} #${job.id}`));
  worker.on('failed', (job, err) => {
    console.error(`[worker] ❌ ${job?.name} #${job?.id}`, err);
    if (job && job.attemptsMade >= (job.opts.attempts ?? 1)) pushToDLQ(job);
  });
  process.on('unhandledRejection', (r) => console.error('[worker] unhandledRejection', r));
  process.on('uncaughtException', (e) => console.error('[worker] uncaughtException', e));

  return worker;
}

async function jobHandler(job: Job) {
  const v = validateEnvelope(job.data);
  if (!v.ok) return Promise.reject(v.error);

  const handler = handlerMap[v.value.type];
  if (!handler) return Promise.reject(new Error(`No handler for ${v.value.type}`));

  // pass both traceId and jobId to handlers
  return handler(v.value.payload, { traceId: v.value.meta.traceId, jobId: job.id });
}
