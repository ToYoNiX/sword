# Tasks

A task is something you want to do. In the engine it's a busy window: the
same window as everything else (see [ENGINE.md](ENGINE.md)), with `busy`
set to `true`. There's no separate task type.

```json
{
  "start": "2026-11-29T05:25:00+02:00",
  "end": "2026-11-29T05:45:00+02:00",
  "busy": true
}
```

Since a task is busy, it has no parts. It can be a part of a free window,
like a day:

```
day               05:00 ──────────────────────────── 21:00
  reading (busy)  05:25 ── 05:45
```

## Not yet

For now a task's start and end are written out directly. Working them out
from rules, such as how long a task takes or when it should happen, comes
later. Recurrence has its own doc, [RECURRENCE.md](RECURRENCE.md).
