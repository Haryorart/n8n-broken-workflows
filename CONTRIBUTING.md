# Contributing

## Submit a solution

Without installing anything: open `solutions/<challenge>/` on GitHub (create the folder if it is missing), choose **Add file**, name it `<your-username>.json`, paste your workflow and open a pull request.

In the pull request, explain in two or three sentences why it broke and why your fix works. Copies of existing solutions are not merged.

Rules:
- One Webhook node. The check sets its path and method.
- Keep the mock API address, `http://127.0.0.1:4010`.
- Only common built-in nodes are allowed; the list is in `lib/runner.mjs`.
- Remove any real data or credentials before you upload.

## Write a new challenge

Add `challenges/NN-short-name/` with:
- `broken.json`: a workflow with one realistic fault
- `README.md`: the story, the goal and the mock API
- `test.mjs`: exports `create()`, returning a mock `handler` and a `run` function with assertions

Copy an existing challenge to start. The broken workflow must fail on an assertion, and you should confirm that a fixed version passes without committing it.

## For maintainers

The pull request check runs the files in the pull request. Before merging a solution, confirm it changes nothing outside `solutions/`.
