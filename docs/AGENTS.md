# Working on Sword

Instructions for AI agents (and anyone else) making changes to this repo.

## Stacked diffs

Every change goes through small pull requests that the maintainer reviews
before anything is merged.

1. **Plan first.** Before writing code for a request, agree with the
   maintainer on how to split it into small steps.
2. **One step, one PR.** Each PR does one thing and leaves the codebase
   working: it builds, tests pass, and nothing depends on code that doesn't
   exist yet.
3. **Keep PRs small.** Aim for under ~200 changed lines and treat ~400 as the
   upper limit. If a step is bigger, split it.
4. **Stack in order.** Each PR builds on the one before it. Base it on the
   previous PR's branch, or on the working branch if it's the first one.
5. **Review loop.** Open the PR, wait for review, apply the comments, and
   repeat until the maintainer approves. Don't start the next PR in the stack
   until the maintainer says to.
6. **Never merge yourself.** The maintainer either merges or tells you to.

### Example

A feature needs a new database table, a new middleware and a new endpoint.
That's three PRs:

1. **Table.** Add the table and its migration. Nothing uses it yet, so the
   app still works.
2. **Middleware.** Add the middleware on top of PR 1. It still works.
3. **Endpoint.** Add the endpoint that uses the table and the middleware.

Each PR is reviewed and fixed before the next one starts.

## Branches

- `rewrite` is the working branch for now. PRs target it, or the PR below
  them in the stack.
- `main` holds the original proof of concept. Don't change it unless asked.
  See [REWRITE.md](REWRITE.md).
