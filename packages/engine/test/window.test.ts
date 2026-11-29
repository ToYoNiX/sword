import { describe, expect, it } from 'vitest';
import { windowSchema } from '../src/window.ts';

const asr = {
  start: '2026-11-29T15:47:00+02:00',
  end: '2026-11-29T18:21:00+02:00',
  busy: [{ start: '2026-11-29T15:47:00+02:00', end: '2026-11-29T16:07:00+02:00' }],
};

/** The messages of a failed parse. */
function errors(input: unknown): string[] {
  const result = windowSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('windowSchema', () => {
  it('reads a window into instants', () => {
    const window = windowSchema.parse(asr);
    expect(window.start.equals(Temporal.Instant.from('2026-11-29T13:47:00Z'))).toBe(true);
    expect(window.end.equals(Temporal.Instant.from('2026-11-29T16:21:00Z'))).toBe(true);
    expect(window.busy).toHaveLength(1);
  });

  it('has no busy parts when none are given', () => {
    expect(windowSchema.parse({ start: asr.start, end: asr.end }).busy).toEqual([]);
  });

  it('sorts busy parts by start', () => {
    const window = windowSchema.parse({
      start: '2026-11-29T09:00:00Z',
      end: '2026-11-29T17:00:00Z',
      busy: [
        { start: '2026-11-29T13:00:00Z', end: '2026-11-29T14:00:00Z' },
        { start: '2026-11-29T09:00:00Z', end: '2026-11-29T10:00:00Z' },
      ],
    });
    expect(window.busy.map((part) => part.start.toString())).toEqual(['2026-11-29T09:00:00Z', '2026-11-29T13:00:00Z']);
  });

  it('allows busy parts that touch', () => {
    const touching = {
      start: '2026-11-29T09:00:00Z',
      end: '2026-11-29T17:00:00Z',
      busy: [
        { start: '2026-11-29T09:00:00Z', end: '2026-11-29T10:00:00Z' },
        { start: '2026-11-29T10:00:00Z', end: '2026-11-29T11:00:00Z' },
      ],
    };
    expect(errors(touching)).toEqual([]);
  });

  it('rejects times without an offset', () => {
    expect(errors({ start: '2026-11-29T15:47:00', end: asr.end })).toHaveLength(1);
    expect(errors({ ...asr, busy: [{ start: '2026-11-29T15:47:00', end: asr.end }] })).toHaveLength(1);
  });

  it('rejects a window that ends before it starts, or is empty', () => {
    expect(errors({ start: asr.end, end: asr.start })).toEqual(['a window must end after it starts']);
    expect(errors({ start: asr.start, end: asr.start })).toEqual(['a window must end after it starts']);
  });

  it('rejects an empty busy part', () => {
    expect(errors({ ...asr, busy: [{ start: asr.start, end: asr.start }] })).toEqual(['a busy part must end after it starts']);
  });

  it('rejects a busy part outside its window', () => {
    const outside = { ...asr, busy: [{ start: '2026-11-29T15:00:00+02:00', end: '2026-11-29T16:00:00+02:00' }] };
    expect(errors(outside)).toEqual(['a busy part must be inside its window']);
  });

  it('rejects overlapping busy parts', () => {
    const overlapping = {
      start: '2026-11-29T09:00:00Z',
      end: '2026-11-29T17:00:00Z',
      busy: [
        { start: '2026-11-29T09:00:00Z', end: '2026-11-29T11:00:00Z' },
        { start: '2026-11-29T10:00:00Z', end: '2026-11-29T12:00:00Z' },
      ],
    };
    expect(errors(overlapping)).toEqual(['busy parts must not overlap']);
  });
});
