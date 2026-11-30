import { describe, expect, it } from 'vitest';
import { taskSchema } from '../src/task.ts';

/** The messages of a failed parse. */
function errors(input: unknown): string[] {
  const result = taskSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('taskSchema', () => {
  it('reads a duration and an optional at', () => {
    const task = taskSchema.parse({ duration: 'PT1H30M', at: '2026-11-30T09:00:00+02:00' });
    expect(task.duration.total('minutes')).toBe(90);
    expect(task.at?.equals(Temporal.Instant.from('2026-11-30T07:00:00Z'))).toBe(true);
    expect(taskSchema.parse({ duration: 'PT20M' }).at).toBeUndefined();
  });

  it('rejects a duration that is not ISO 8601', () => {
    expect(errors({ duration: '20m' })).toHaveLength(1);
  });

  it('rejects a duration of zero', () => {
    expect(errors({ duration: 'PT0S' })).toEqual(['a duration must be longer than zero']);
  });

  it('rejects days and longer', () => {
    expect(errors({ duration: 'P1D' })).toEqual(['a duration must be in hours, minutes and seconds']);
    expect(errors({ duration: 'P1W' })).toEqual(['a duration must be in hours, minutes and seconds']);
  });
});
