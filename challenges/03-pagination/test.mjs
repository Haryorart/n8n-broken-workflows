import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';

export function create() {
  const size = 10;
  const total = randomInt(31, 60);
  const contacts = Array.from({ length: total }, (_, i) => ({ id: i + 1 }));
  return {
    handler({ method, path, query }) {
      if (method !== 'GET' || path !== '/contacts') return undefined;
      const page = Number(query.page ?? 1);
      const data = contacts.slice((page - 1) * size, page * size);
      return [200, { data, nextPage: page * size < total ? page + 1 : null }];
    },
    async run({ send }) {
      const res = await send({});
      assert.equal(res.status, 200, `webhook answered ${res.status}`);
      const out = Array.isArray(res.body) ? res.body[0] : res.body;
      assert.equal(out?.total, total, `counted ${out?.total} contacts, expected ${total}`);
    },
  };
}
