# The engine

The engine turns tasks and their rules into concrete times. This doc covers
its time model. How tasks are fitted into time comes later.

## Everything is a window

The engine has one way to describe time: a **window**. A window has:

- a **start** and an **end**
- optional **busy** parts: the stretches inside it that occupy your time

For example, Asr is a window from the adhan until Maghrib, with a busy part
for the time you actually spend praying:

```
prayer.asr
  window: 15:47 ──────────────────────────── 18:21
  busy:   15:47 ── 16:07
```

The original version called these *anchors*. In the rewrite they're
*windows*.

The original also had separate code for each kind of time: plugin anchors,
the logical day, day parts and fixed times from the settings. In the rewrite
they're all windows, handled by the same code:

| Thing | As a window |
|---|---|
| A prayer | Adhan to the next prayer, busy while praying |
| A day | From the day's start (midnight, Fajr, …) to the next day's start |
| A day part | A smaller window, e.g. afternoon 12:00–17:00 |
| Work hours | 09:00–17:00, all of it busy |
| A meeting | Its start to its end, all of it busy |
| A sprint | Its first day to its last day |

Nothing in the engine is special-cased by kind. The day's start and end are
just the start and end of the day window. A day part is just a window that
happens to sit inside a day. With one model, every feature built for windows
(rules, busy time, recurrence) works for all of them, and so does anything a
plugin adds later.

## Recurrence

Recurrence is a loop. It takes a frame, such as the planning horizon or a
sprint, steps through it (every day, every Monday, every 3 months, …), and
applies the task's other rules inside each step. A daily task in a 14-day
horizon is the same task, with the same rules, applied once inside each of
the 14 day windows.

## Later: time expressions

The original had a small language for times inside rules: `09:00`,
`prayer.asr`, `work.start - 15m`, `work.start or 12:00`. It was inspired by
natural-language dates in Obsidian. It stays in the plan, but it isn't part
of the first version of the engine.
