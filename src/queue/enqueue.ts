import crypto from 'crypto';
import { queue } from './index';
import { validateEnvelope, type JobEnvelope } from './types';

export async function enqueue(raw: JobEnvelope, opts?: { jobId?: string; idempotencyKey?: string }) {
  let env: JobEnvelope;

  try {
    const v = validateEnvelope(raw);
    if (!v.ok) {
      const e: any = v.error;
      e.name = 'PayloadValidationError';
      throw e;
    }
    env = v.value;
    if (!env.meta) env.meta = {};
    if (!env.meta.createdAt) env.meta.createdAt = new Date().toISOString();
  } catch (e: any) {
    e.name = e.name || 'PayloadValidationError';
    throw e;
  }

  const generatedId = crypto.randomUUID();
  const jobId = opts?.jobId ?? (opts?.idempotencyKey ? stableIdFromKey(env.type, opts.idempotencyKey) : generatedId);
  env.meta.jobId = jobId;

  try {
    const job = await queue.add(env.type, env, {
      jobId,
      ...(env.type.startsWith('poll.embed.') ? { attempts: 3 } : {}),
    });
    return job;
  } catch (e: any) {
    e.name = 'QueueAddError';
    throw e;
  }
}

function stableIdFromKey(type: string, key: string) {
  const h = crypto.createHash('sha1');
  h.update(`${type}:${key}`);
  return h.digest('hex');
}
