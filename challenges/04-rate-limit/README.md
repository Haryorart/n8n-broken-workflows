# 04: Too many requests

The messaging API rejects the first two calls with `429`. This workflow gives up on the first one.

**Fix it so that** the message is delivered exactly once, waiting at least 1 second between attempts.

**Mock API** (`http://127.0.0.1:4010`)

| Request | Response |
|---|---|
| `POST /messages` with `{ id, text }` | `429` twice, then `201` |
