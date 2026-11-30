import { describe, expect, it } from 'vitest';
import { windowSchema } from '../src/window.ts';

const asr = {
  start: '2026-11-29T15:47:00+02:00',
  end: '2026-11-29T18:21:00+02:00',
  tasks: [{ duration: 'PT20M' }],
};

const at = (time: string) => `2026-11-30T${time}:00Z`;

/** Work from 09:00 to 17:00 with the given tasks. */
const work = (...tasks: object[]) => ({ start: at('09:00'), end: at('17:00'), tasks });

/** The messages and paths of a failed parse. */
function errors(input: unknown) {
  const result = windowSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map(({ message, path }) => ({ message, path }));
}

describe('windowSchema', () => {
  it('reads a window into instants', () => {
    const window = windowSchema.parse(asr);
    expect(window.start.equals(Temporal.Instant.from('2026-11-29T13:47:00Z'))).toBe(true);
    expect(window.end.equals(Temporal.Instant.from('2026-11-29T16:21:00Z'))).toBe(true);
    expect(window.tasks[0]?.duration.toString()).toBe('PT20M');
  });

  it('has no tasks when none are given', () => {
    expect(windowSchema.parse({ start: asr.start, end: asr.end }).tasks).toEqual([]);
  });

  it('allows tasks with at that touch', () => {
    // Two four-hour shifts, one after the other.
    expect(errors(work({ duration: 'PT4H', at: at('09:00') }, { duration: 'PT4H', at: at('13:00') }))).toEqual([]);
  });

  it('allows a task without at as long as the window', () => {
    expect(errors(work({ duration: 'PT8H' }))).toEqual([]);
  });

  it('rejects times without an offset', () => {
    expect(errors({ start: '2026-11-29T15:47:00', end: asr.end })).toHaveLength(1);
    expect(errors(work({ duration: 'PT1H', at: '2026-11-30T09:00:00' }))).toHaveLength(1);
  });

  it('rejects a window that ends before it starts, or is empty', () => {
    const message = 'a window must end after it starts';
    expect(errors({ start: asr.end, end: asr.start })).toEqual([{ message, path: ['end'] }]);
    expect(errors({ start: asr.start, end: asr.start })).toEqual([{ message, path: ['end'] }]);
  });

  it('rejects a task with at outside its window', () => {
    const message = 'a task must fit inside its window';
    expect(errors(work({ duration: 'PT1H', at: at('08:30') }))).toEqual([{ message, path: ['tasks', 0] }]);
    expect(errors(work({ duration: 'PT1H', at: at('16:30') }))).toEqual([{ message, path: ['tasks', 0] }]);
  });

  it('rejects a task without at longer than its window', () => {
    expect(errors(work({ duration: 'PT9H' }))).toEqual([{ message: 'a task must fit inside its window', path: ['tasks', 0] }]);
  });

  it('rejects overlapping tasks with at, pointing at the later one', () => {
    const overlapping = work({ duration: 'PT2H', at: at('12:00') }, { duration: 'PT2H', at: at('09:00') }, { duration: 'PT2H', at: at('10:00') });
    expect(errors(overlapping)).toEqual([{ message: 'tasks must not overlap', path: ['tasks', 2] }]);
  });

  it("reports a task's own error at its place", () => {
    expect(errors(work({ duration: 'PT0M' }))).toEqual([{ message: 'a duration must be longer than zero', path: ['tasks', 0, 'duration'] }]);
  });
});
