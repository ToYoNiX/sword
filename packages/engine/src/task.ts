import { z } from 'zod';
import { instant } from './time.ts';

/**
 * How long a task takes: an ISO 8601 duration in hours, minutes and seconds,
 * e.g. "PT20M" or "PT1H30M". Days and longer aren't allowed, since a day
 * isn't always 24 hours and can't be added to an exact time.
 */
const duration = z.iso
  .duration()
  .transform((text) => Temporal.Duration.from(text))
  .refine(
    ({ years, months, weeks, days }) => years === 0 && months === 0 && weeks === 0 && days === 0,
    'a duration must be in hours, minutes and seconds',
  )
  .refine((value) => value.sign > 0, 'a duration must be longer than zero');

/**
 * A task: how long it takes, and optionally when it starts (`at`). Without
 * `at`, it can go anywhere in its window.
 */
export const taskSchema = z.object({
  duration,
  at: instant.optional(),
});

export type Task = z.output<typeof taskSchema>;
