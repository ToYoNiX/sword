# The engine

The engine turns tasks and their rules into concrete times. This doc covers
its time model. How tasks are fitted into time comes later.

## Everything is a window

The engine has one way to describe time: a **window**. A window has:

- a **start** and an **end**
- optional **tasks**: the things you do in it (see [TASKS.md](TASKS.md))

A task has a duration and, optionally, an `at` that fixes when it starts.
Every task must fit inside its window, and tasks with an `at` must not
overlap each other. Where a task without an `at` goes inside its window is
up to scheduling, which comes later.

For example, Asr is a window from the adhan until Maghrib, with a 20-minute
task for praying that can go anywhere in it:

```
prayer.asr   15:47 ──────────────────────────── 18:21
  pray       20m, anywhere in the window
```

Work hours are a window with two four-hour shifts, each fixed with an `at`:

```
work         09:00 ──────────────────────────── 17:00
  shift      09:00 ──────────────── 13:00
  shift                             13:00 ───── 17:00
```

The original version called these *anchors*. In the rewrite they're
*windows*.

The original also had separate code for each kind of time: plugin anchors,
the logical day, day parts and fixed times from the settings. In the rewrite
they're all windows, handled by the same code:

| Thing | As a window |
|---|---|
| A prayer | Adhan to the next prayer, with a task for praying |
| A day | Its own start and end, e.g. Fajr until an hour after Isha |
| A day part | A smaller window, e.g. afternoon 12:00–17:00 |
| Work hours | 09:00–17:00 |
| A meeting | Its start to its end |
| A sprint | Its first day to its last day |

Nothing in the engine is special-cased by kind. A day is a window like any
other, with its own start and end, set by the same rules as any window. It
doesn't run until the next day starts, so the time between the end of one
day and the start of the next (when you sleep, say) belongs to neither. A day
part is just a window that happens to sit inside a day. With one model, every
feature built for windows works for all of them, and so does anything a
plugin adds later.

## Config

The engine doesn't read anything from the system, such as the clock or the
time zone, so whoever runs it passes in a config. For now it holds one
setting:

- **`timeZone`**: your time zone, as an IANA name like `Africa/Cairo`. It's
  required. Without it the engine stops with an error instead of guessing.

```json
{ "timeZone": "Africa/Cairo" }
```

## Time zones

You write times as your clock shows them, like `09:00`, with no offset. The
engine reads them in the config's time zone. It needs the zone because it
compares your times with exact moments, such as the current time or prayer
times worked out from the sun.

- **Your times stay local.** Your files keep what you wrote, and nothing is
  stored as UTC. A 9:00 next summer stays 9:00 even if the daylight saving
  rules change before then.
- **The engine works in local time with the zone attached.** Each time
  becomes a Temporal `ZonedDateTime`. It reads as 9:00, but lengths and
  order are measured in real time, so the nights the clocks change come out
  right. In Cairo, 00:00–00:59 on 2026-04-24 never happens, and 23:00–23:59
  on 2026-10-29 happens twice.
- **Times from elsewhere are converted to yours.** Plugins give exact times,
  such as prayer times in UTC. A time written with another zone is checked,
  then converted to the config's zone. Your file still holds the original.
- **The zone must be a name, not an offset.** Cairo is `+02:00` in winter and
  `+03:00` in summer, so a fixed offset would put your times an hour off for
  half the year.

For now, windows and tasks still take exact times with offsets, so nothing
uses the zone yet. Reading local times like `09:00` comes next.
