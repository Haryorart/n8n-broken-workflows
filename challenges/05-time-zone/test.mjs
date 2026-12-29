import assert from 'node:assert/strict';

// Each case: what the client sends, and the date it falls on in Lagos (UTC+1).
const CASES = [
  ['2026-12-29T23:30:00Z', '2026-12-30'],
  ['2026-12-29T20:00:00-05:00', '2026-12-30'],
  ['2027-01-01T02:00:00+04:00', '2026-12-31'],
  ['2027-03-10T12:00:00+01:00', '2027-03-10'],
];

export function create() {
  const bookings = [];
  return {
    handler({ method, path, body }) {
      if (method !== 'POST' || path !== '/bookings') return undefined;
      bookings.push(body);
      return [201, { ok: true }];
    },
    async run({ send }) {
      for (const [i, [startsAt, date]] of CASES.entries()) {
        const name = `guest-${i}`;
        await send({ name, startsAt });
        const got = bookings.find((b) => b.name === name)?.date;
        assert.equal(got, date, `${startsAt} was booked on ${got}, expected ${date} in Africa/Lagos`);
      }
    },
  };
}
