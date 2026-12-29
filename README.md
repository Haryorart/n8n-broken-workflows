# n8n Broken Workflows

Workflows that look fine and fail in production. Fix one, and a real n8n instance checks your answer.

| # | Challenge | What goes wrong |
|---|---|---|
| 01 | [The order that arrives twice](challenges/01-duplicate-webhook) | Webhook retries create duplicates |
| 02 | [The failure nobody hears about](challenges/02-silent-failure) | Errors are swallowed |
| 03 | [The list that stops at ten](challenges/03-pagination) | Only page one is read |
| 04 | [Too many requests](challenges/04-rate-limit) | No retry on `429` |
| 05 | [Booked on the wrong day](challenges/05-time-zone) | Time zones shift the date |

## Solve one

1. Pick a challenge and read its `README.md`.
2. Import its `broken.json` into n8n.
3. Fix it, then download the workflow as JSON.
4. Save it as `solutions/<challenge>/<your-github-username>.json` and open a pull request.

The check runs on your pull request, so you don't need to set anything up. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Run the check locally

Needs Node 24 or later.

```bash
npm ci
npm run check -- 01-duplicate-webhook path/to/your.json
```

Local checks use ports 4010, 5690 and 5691. Read someone else's workflow before you run it: it can make HTTP requests from your machine.

## License

MIT
