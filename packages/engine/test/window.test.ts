import { describe, expect, it } from 'vitest';
import { windowSchema } from '../src/window.ts';

const asr = {
  start: '2026-11-29T15:47:00+02:00',
  end: '2026-11-29T18:21:00+02:00',
  parts: [{ start: '2026-11-29T15:47:00+02:00', end: '2026-11-29T16:07:00+02:00', busy: true }],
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
    expect(window.busy).toBe(false);
    expect(window.parts).toHaveLength(1);
    expect(window.parts[0]?.busy).toBe(true);
  });

  it('is free with no parts when none are given', () => {
    const window = windowSchema.parse({ start: asr.start, end: asr.end });
    expect(window.busy).toBe(false);
    expect(window.parts).toEqual([]);
  });

  it('sorts parts by start', () => {
    const window = windowSchema.parse({
      start: '2026-11-29T09:00:00Z',
      end: '2026-11-29T17:00:00Z',
      parts: [
        { start: '2026-11-29T13:00:00Z', end: '2026-11-29T14:00:00Z' },
        { start: '2026-11-29T09:00:00Z', end: '2026-11-29T10:00:00Z' },
      ],
    });
    expect(window.parts.map((part) => part.start.toString())).toEqual(['2026-11-29T09:00:00Z', '2026-11-29T13:00:00Z']);
  });

  it('allows parts that touch', () => {
    const touching = {
      start: '2026-11-29T09:00:00Z',
      end: '2026-11-29T17:00:00Z',
      parts: [
        { start: '2026-11-29T09:00:00Z', end: '2026-11-29T10:00:00Z' },
        { start: '2026-11-29T10:00:00Z', end: '2026-11-29T11:00:00Z' },
      ],
    };
    expect(errors(touching)).toEqual([]);
  });

  it('nests windows inside windows', () => {
    const day = {
      start: '2026-11-29T05:00:00Z',
      end: '2026-11-29T21:00:00Z',
      parts: [
        {
          start: '2026-11-29T09:00:00Z',
          end: '2026-11-29T17:00:00Z',
          parts: [
            { start: '2026-11-29T09:00:00Z', end: '2026-11-29T12:00:00Z', busy: true },
            { start: '2026-11-29T13:00:00Z', end: '2026-11-29T17:00:00Z', busy: true },
          ],
        },
      ],
    };
    const work = windowSchema.parse(day).parts[0];
    expect(work?.parts.map((part) => part.busy)).toEqual([true, true]);
  });

  it('rejects times without an offset', () => {
    expect(errors({ start: '2026-11-29T15:47:00', end: asr.end })).toHaveLength(1);
    expect(errors({ ...asr, parts: [{ start: '2026-11-29T15:47:00', end: asr.end }] })).toHaveLength(1);
  });

  it('rejects a window that ends before it starts, or is empty', () => {
    expect(errors({ start: asr.end, end: asr.start })).toEqual(['a window must end after it starts']);
    expect(errors({ start: asr.start, end: asr.start })).toEqual(['a window must end after it starts']);
  });

  it('rejects an empty part', () => {
    expect(errors({ ...asr, parts: [{ start: asr.start, end: asr.start }] })).toEqual(['a window must end after it starts']);
  });

  it('rejects a busy window with parts', () => {
    expect(errors({ ...asr, busy: true })).toEqual(['a busy window has no parts']);
  });

  it('rejects a part outside its window', () => {
    const outside = { ...asr, parts: [{ start: '2026-11-29T15:00:00+02:00', end: '2026-11-29T16:00:00+02:00' }] };
    expect(errors(outside)).toEqual(['a part must be inside its window']);
  });

  it('rejects overlapping parts', () => {
    const overlapping = {
      start: '2026-11-29T09:00:00Z',
      end: '2026-11-29T17:00:00Z',
      parts: [
        { start: '2026-11-29T09:00:00Z', end: '2026-11-29T11:00:00Z' },
        { start: '2026-11-29T10:00:00Z', end: '2026-11-29T12:00:00Z' },
      ],
    };
    expect(errors(overlapping)).toEqual(['parts must not overlap']);
  });

  it('keeps a task clear of a window next to it, at any depth', () => {
    const at = (time: string) => `2026-11-29T${time}:00Z`;
    // A day, holding an afternoon, holding a study block with a task next to a free window.
    const day = (task: object) => ({
      start: at('05:00'),
      end: at('21:00'),
      parts: [
        {
          start: at('12:00'),
          end: at('17:00'),
          parts: [
            {
              start: at('13:00'),
              end: at('16:00'),
              parts: [task, { start: at('14:00'), end: at('15:00'), parts: [{ start: at('14:00'), end: at('14:30'), busy: true }] }],
            },
          ],
        },
      ],
    });
    expect(errors(day({ start: at('13:00'), end: at('14:00'), busy: true }))).toEqual([]);
    const result = windowSchema.safeParse(day({ start: at('13:30'), end: at('14:15'), busy: true }));
    expect(result.error?.issues.map(({ message, path }) => ({ message, path }))).toEqual([
      { message: 'parts must not overlap', path: ['parts', 0, 'parts', 0, 'parts'] },
    ]);
  });

  it('checks parts at every depth', () => {
    const deep = {
      start: '2026-11-29T05:00:00Z',
      end: '2026-11-29T21:00:00Z',
      parts: [
        {
          start: '2026-11-29T09:00:00Z',
          end: '2026-11-29T17:00:00Z',
          parts: [
            { start: '2026-11-29T09:00:00Z', end: '2026-11-29T11:00:00Z', busy: true },
            { start: '2026-11-29T10:00:00Z', end: '2026-11-29T12:00:00Z', busy: true },
          ],
        },
      ],
    };
    const result = windowSchema.safeParse(deep);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map(({ message, path }) => ({ message, path }))).toEqual([
      { message: 'parts must not overlap', path: ['parts', 0, 'parts'] },
    ]);
  });
});
