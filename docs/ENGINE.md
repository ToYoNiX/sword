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
| A day | Its own start and end, e.g. Fajr until an hour after Isha |
| A day part | A smaller window, e.g. afternoon 12:00–17:00 |
| Work hours | 09:00–17:00, all of it busy |
| A meeting | Its start to its end, all of it busy |
| A sprint | Its first day to its last day |

Nothing in the engine is special-cased by kind. A day is a window like any
other, with its own start and end, set by the same rules as any window. It
doesn't run until the next day starts, so the time between the end of one
day and the start of the next (when you sleep, say) belongs to neither. A day
part is just a window that happens to sit inside a day. With one model, every
feature built for windows works for all of them, and so does anything a
plugin adds later.
