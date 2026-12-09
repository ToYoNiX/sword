# Time zones

You write times as your clock shows them, like `09:00`. The engine reads
them in the config's `timeZone` (see [ENGINE.md](ENGINE.md#config)), an IANA
name like `Africa/Cairo`. Without one, the engine doesn't run.

- **Files stay local.** Times are kept as you wrote them, never stored as UTC.
- **The engine works in `Temporal.ZonedDateTime`** in the config's zone. It
  shows local time but measures lengths and order in real time, so the
  nights the clocks change come out right.
- **Other times are converted to the config's zone**, such as plugin times
  (in UTC) or times written with another zone.
- **The zone is a name, not an offset.** Cairo is `+02:00` in winter and
  `+03:00` in summer.

## In the code

Times are parsed by the zod schemas in `packages/engine/src/time.ts`.
`instant` checks the text with zod and turns it into a Temporal object.
Parse every time through there and use Temporal's types. Don't add another
time type or parser.

Today `instant` takes exact times with an offset, like
`2026-11-29T15:47:00+02:00`, and gives a `Temporal.Instant`. Reading local
times will change it to give a `ZonedDateTime` in the config's zone.
