import { z } from 'zod';

/**
 * A window: a start, an end, whether it's busy, and the smaller windows
 * inside it (see docs/ENGINE.md). A busy window has no parts. A free
 * window's parts lie inside it, don't overlap each other, and come out
 * sorted by start. Parts can have parts of their own.
 */
export interface Window {
  start: Temporal.Instant;
  end: Temporal.Instant;
  busy: boolean;
  parts: Window[];
}

/** A window as written down, before it's parsed. */
export interface WindowInput {
  start: string;
  end: string;
  busy?: boolean | undefined;
  parts?: WindowInput[] | undefined;
}

/**
 * An exact point in time, written as an ISO date and time with an offset,
 * e.g. "2026-11-29T15:47:00+02:00" or "2026-11-29T13:47:00Z".
 */
const instant = z.iso.datetime({ offset: true }).transform((text) => Temporal.Instant.from(text));

const isBefore = (a: Temporal.Instant, b: Temporal.Instant) => Temporal.Instant.compare(a, b) < 0;

/** zod still runs an object's checks when a field failed; skip them then, since the times aren't instants. */
const whenFieldsParsed = { when: (payload: { issues: readonly unknown[] }) => payload.issues.length === 0 };

// The schema refers to itself for its parts, so TypeScript needs its type spelled out.
export const windowSchema: z.ZodType<Window, WindowInput> = z
  .object({
    start: instant,
    end: instant,
    busy: z.boolean().default(false),
    parts: z.array(z.lazy(() => windowSchema)).default([]),
  })
  .refine(({ start, end }) => isBefore(start, end), {
    message: 'a window must end after it starts',
    path: ['end'],
    ...whenFieldsParsed,
  })
  .transform((window) => ({
    ...window,
    parts: window.parts.toSorted((a, b) => Temporal.Instant.compare(a.start, b.start)),
  }))
  .superRefine(({ start, end, busy, parts }, context) => {
    if (busy && parts.length > 0) {
      context.addIssue({ code: 'custom', message: 'a busy window has no parts', path: ['parts'] });
    }
    parts.forEach((part, i) => {
      if (isBefore(part.start, start) || isBefore(end, part.end)) {
        context.addIssue({ code: 'custom', message: 'a part must be inside its window', path: ['parts'] });
      }
      const previous = parts[i - 1];
      if (previous && isBefore(part.start, previous.end)) {
        context.addIssue({ code: 'custom', message: 'parts must not overlap', path: ['parts'] });
      }
    });
  });
