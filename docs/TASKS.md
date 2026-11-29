# Tasks

A task is something you want to do. In the engine it's a window (see
[ENGINE.md](ENGINE.md)) that is busy for its whole length.

For now a task has exactly two things:

- **`duration`**: how long it takes, e.g. `45m` or `1h30m`.
- **`at`**: when it happens. For now that's an exact starting point, e.g.
  `prayer.fajr.busy.end + 5m`, just enough to get the engine going.

The engine parses `at` and checks it's valid. If it is, the task's window
runs from that start for `duration`. Since the whole task window is busy,
other things placed later keep clear of it.

```yaml
duration: 20m
at: prayer.fajr.busy.end + 5m
```

## One way to place a task

The original version had two ways: `at` (a formula) and `after` / `before` /
`within` (searching a region for a free slot). The rewrite keeps only `at`.
An expression can say anything the other rules could, so there's no need for
a second system. The same parser grows into natural language later: in the
end, `at` is a string that's parsed and checked.

Where `at` is headed: with natural language, it describes when a task may
start, not only one exact time. `at: "after prayer.fajr"` means the task can
start at any point after Fajr where its busy window is clear.

## Not yet

Everything else from the original task is left out until it's needed.
Recurrence has its own doc, [RECURRENCE.md](RECURRENCE.md).
