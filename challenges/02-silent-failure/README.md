# 02: The failure nobody hears about

This workflow charges a customer. When the payment API is down, it carries on and reports success.

**Fix it so that** a failed charge sends an alert containing the `orderId`, and a successful charge sends none.

**Mock API** (`http://127.0.0.1:4010`)

| Request | Response |
|---|---|
| `POST /charges` with `{ orderId, amount }` | `201`, or `500` during an outage |
| `POST /alerts` with `{ orderId }` | `201` |
