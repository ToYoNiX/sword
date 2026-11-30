# Tasks

A task is something you want to do inside a window (see
[ENGINE.md](ENGINE.md)). For now it has:

- **`duration`**: how long it takes, as an ISO 8601 duration in hours,
  minutes and seconds, e.g. `PT20M` or `PT4H`. Days and longer aren't
  allowed, since a day isn't always 24 hours.
- **`at`** (optional): an exact time it starts, with an offset, like a
  window's start and end. Without it, the task can go anywhere in its window.

```json
{ "duration": "PT20M" }
{ "duration": "PT4H", "at": "2026-11-30T09:00:00+02:00" }
```

## Not yet

This is the smallest task the window needs. The task's real form comes next.
Recurrence has its own doc, [RECURRENCE.md](RECURRENCE.md).
