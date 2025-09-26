import { Queue, Job } from 'bullmq';
import { redis } from './connection';
import { DLQ_NAME } from './index';

let dlq: Queue | null = null;
const getDLQ = () => (dlq ??= new Queue(DLQ_NAME, { connection: redis }));

export function pushToDLQ(job: Job) {
  getDLQ()
    .add(job.name, { original: job.data, failedReason: job.failedReason }, { removeOnComplete: false })
    .catch((err) => console.error('[dlq] push failed', err));
}
