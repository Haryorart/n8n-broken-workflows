import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export function create() {
  const records = [];
  return {
    handler({ method, path, query, body }) {
      if (path !== '/records') return undefined;
      if (method === 'POST') { records.push(body); return [201, { ok: true }]; }
      return [200, { found: records.some((r) => r.orderId === query.orderId) }];
    },
    async run({ send }) {
      const first = { orderId: randomUUID(), email: 'ada@example.com' };
      const second = { orderId: randomUUID(), email: 'ada@example.com' };
      for (const order of [first, first, second]) {
        const res = await send(order);
        assert.equal(res.status, 200, `webhook answered ${res.status}`);
      }
      const count = (id) => records.filter((r) => r.orderId === id).length;
      assert.equal(count(first.orderId), 1, `the repeated order was saved ${count(first.orderId)} times, expected 1`);
      assert.equal(count(second.orderId), 1, 'a new order from the same customer must still be saved');
    },
  };
}
