# 01: The order that arrives twice

A shop sends an order webhook. Shops retry, so the same order can arrive more than once. This workflow saves it every time.

**Fix it so that** each `orderId` is saved exactly once, and different orders are still saved.

**Mock API** (`http://127.0.0.1:4010`)

| Request | Response |
|---|---|
| `GET /records?orderId=ID` | `{ "found": true }` or `{ "found": false }` |
| `POST /records` with the order as JSON | `201` |

**Out of scope:** two copies arriving at the same instant. Think about how you would handle that, and mention it in your note.
