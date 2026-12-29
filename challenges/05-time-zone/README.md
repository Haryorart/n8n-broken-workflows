# 05: Booked on the wrong day

Clients in New York and Dubai book meetings with a team in Lagos. The workflow keeps whatever date the client's timestamp happens to start with.

**Fix it so that** `date` is the calendar date in `Africa/Lagos` (`YYYY-MM-DD`).

**Mock API** (`http://127.0.0.1:4010`)

| Request | Response |
|---|---|
| `POST /bookings` with `{ name, date }` | `201` |
