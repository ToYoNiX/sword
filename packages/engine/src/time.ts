import { z } from 'zod';

/**
 * An exact point in time, written as an ISO date and time with an offset,
 * e.g. "2026-11-29T15:47:00+02:00" or "2026-11-29T13:47:00Z".
 */
export const instant = z.iso.datetime({ offset: true }).transform((text) => Temporal.Instant.from(text));

export const isBefore = (a: Temporal.Instant, b: Temporal.Instant) => Temporal.Instant.compare(a, b) < 0;

/** zod still runs an object's checks when a field failed; skip them then, since the times aren't instants. */
export const whenFieldsParsed = { when: (payload: { issues: readonly unknown[] }) => payload.issues.length === 0 };
