import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export function create() {
  const attempts = [];
  const delivered = [];
  return {
    handler({ method, path, body }) {
      if (method !== 'POST' || path !== '/messages') return undefined;
      attempts.push(Date.now());
      if (attempts.length <= 2) return [429, { error: 'rate limited, wait 1 second' }];
      delivered.push(body);
      return [201, { ok: true }];
    },
    async run({ send }) {
      const id = randomUUID();
      await send({ id, text: 'Your booking is confirmed' });
      assert.equal(delivered.filter((m) => m.id === id).length, 1, `message delivered ${delivered.length} times after ${attempts.length} attempt(s), expected 1`);
      const gaps = attempts.slice(1).map((t, i) => t - attempts[i]);
      assert.ok(gaps.every((g) => g >= 900), `retried too fast (gaps in ms: ${gaps.join(', ')}); wait at least 1 second`);
    },
  };
}
