// // no await; no risk of unhandled rejection because enqueue() never throws
// enqueue({
//   type: TaskType["queue.task1"],
//   v: 1,
//   payload: { ... },
//   meta: { requestedBy: adminId, traceId },
// });

// const r = await enqueue({
//   type: TaskType["queue.task1"],
//   v: 1,
//   payload: { ... },
//   meta: { requestedBy: adminId, traceId },
// });

// if (!r.ok) {
//   // map r.error.name/message → your API response
//   return c.json({ ok: false, code: r.error.name, message: r.error.message }, 400);
// }

// return c.json({ ok: true, jobId: r.value.id, existed: r.value.existed }, 202);

// enqueueTask1({...});

// const r = await enqueueTask1({ ... });
