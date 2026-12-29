# 03: The list that stops at ten

This workflow counts your contacts. The API returns them 10 per page, and the workflow only reads the first.

**Fix it so that** the webhook responds with `{ "total": N }` for every contact. `N` changes on each run.

**Mock API** (`http://127.0.0.1:4010`)

| Request | Response |
|---|---|
| `GET /contacts?page=1` | `{ "data": [...], "nextPage": 2 }`; `nextPage` is `null` on the last page |
