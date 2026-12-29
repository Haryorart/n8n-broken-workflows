import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';

export function create() {
  const charges = [];
  const alerts = [];
  let down = false;
  return {
    handler({ method, path, body }) {
      if (method !== 'POST') return undefined;
      if (path === '/charges') {
        if (down) return [500, { error: 'payment provider unavailable' }];
        charges.push(body);
        return [201, { ok: true }];
      }
      if (path === '/alerts') { alerts.push(body); return [201, { ok: true }]; }
      return undefined;
    },
    async run({ send }) {
      const good = randomUUID();
      await send({ orderId: good, amount: 5000 });
      assert.ok(charges.some((c) => c.orderId === good), 'a normal order must be charged');
      assert.equal(alerts.length, 0, 'no alert should be sent when the charge succeeds');

      down = true;
      const bad = randomUUID();
      await send({ orderId: bad, amount: 7500 });
      assert.ok(alerts.some((a) => a?.orderId === bad), 'the charge failed and nobody was told: no alert with this orderId');
    },
  };
}
