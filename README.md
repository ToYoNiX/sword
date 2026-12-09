# Sword

> الوقت كالسيف إن لم تقطعه قطعك
>
> "Time is like a sword: if you don't cut it, it will cut you."

Sword is a local-first calendar and task system where you describe the rules
a task follows, and the schedule is computed from them.

## This branch: the rewrite

You're on `rewrite`, where Sword is being rebuilt from scratch.

The first version, on `main`, was written fast, in large commits. It works
and showed the idea holds up, but most of its code was never reviewed line by
line. The rewrite rebuilds it in small, reviewed steps: one pull request at a
time, each one small and working on its own.

It's mostly a rework of what's on `main`: the same ideas, rebuilt piece by
piece. It isn't a straight copy. Each piece is decided during review, so
things may be kept, changed or dropped along the way. Once the rewrite is
close enough to what's wanted, it's merged into `main`.

Until then, `main` still works and stays as a playground: a place to try
things and look up how the first version did something.

## Where things are

- [docs/REWRITE.md](docs/REWRITE.md): why the rewrite exists and how the
  branches relate.
- [docs/AGENTS.md](docs/AGENTS.md): how changes are made (stacked, reviewed
  pull requests).
- [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md): setting up the dev shell.
- [docs/ENGINE.md](docs/ENGINE.md): the engine's time model, built on windows.
- [docs/TASKS.md](docs/TASKS.md): what a task is so far.
- [docs/TIMEZONE.md](docs/TIMEZONE.md): how the engine handles time zones.
- `packages/engine`: the engine, the first package rebuilt.

## Running the tests

Inside the dev shell (see [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)):

```sh
pnpm install
pnpm test
pnpm typecheck
```
