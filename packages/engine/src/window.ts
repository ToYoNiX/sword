import { z } from 'zod';

/**
 * An exact point in time, written as an ISO date and time with an offset,
 * e.g. "2026-11-29T15:47:00+02:00" or "2026-11-29T13:47:00Z".
 */
const instant = z.iso.datetime({ offset: true }).transform((text) => Temporal.Instant.from(text));

const isBefore = (a: Temporal.Instant, b: Temporal.Instant) => Temporal.Instant.compare(a, b) < 0;

/** zod still runs an object's checks when a field failed; skip them then, since the times aren't instants. */
const whenFieldsParsed = { when: (payload: { issues: readonly unknown[] }) => payload.issues.length === 0 };

/** A stretch of a window that occupies your time. */
const busySchema = z
  .object({ start: instant, end: instant })
  .refine(({ start, end }) => isBefore(start, end), {
    message: 'a busy part must end after it starts',
    path: ['end'],
    ...whenFieldsParsed,
  });

/**
 * A window: a start, an end, and optional busy parts (see docs/ENGINE.md).
 * Busy parts must lie inside the window and not overlap each other; they
 * come out sorted by start.
 */
export const windowSchema = z
  .object({
    start: instant,
    end: instant,
    busy: z.array(busySchema).default([]),
  })
  .refine(({ start, end }) => isBefore(start, end), {
    message: 'a window must end after it starts',
    path: ['end'],
    ...whenFieldsParsed,
  })
  .transform((window) => ({
    ...window,
    busy: window.busy.toSorted((a, b) => Temporal.Instant.compare(a.start, b.start)),
  }))
  .superRefine(({ start, end, busy }, context) => {
    busy.forEach((part, i) => {
      if (isBefore(part.start, start) || isBefore(end, part.end)) {
        context.addIssue({ code: 'custom', message: 'a busy part must be inside its window', path: ['busy'] });
      }
      const previous = busy[i - 1];
      if (previous && isBefore(part.start, previous.end)) {
        context.addIssue({ code: 'custom', message: 'busy parts must not overlap', path: ['busy'] });
      }
    });
  });

export type Window = z.output<typeof windowSchema>;
export type Busy = Window['busy'][number];
