import { describe, expect, it } from 'vitest';
import { configSchema } from '../src/config.ts';

/** The messages of a failed parse. */
function errors(input: unknown): string[] {
  const result = configSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map((issue) => issue.message);
}

describe('configSchema', () => {
  it('reads a time zone name', () => {
    expect(configSchema.parse({ timeZone: 'Africa/Cairo' }).timeZone).toBe('Africa/Cairo');
    expect(configSchema.parse({ timeZone: 'UTC' }).timeZone).toBe('UTC');
  });

  it('spells the name the standard way', () => {
    expect(configSchema.parse({ timeZone: 'africa/cairo' }).timeZone).toBe('Africa/Cairo');
  });

  it('rejects an unknown time zone', () => {
    expect(errors({ timeZone: 'Mars/Olympus' })).toEqual(['not a known time zone']);
    expect(errors({ timeZone: '' })).toEqual(['not a known time zone']);
  });

  it('rejects a fixed offset', () => {
    expect(errors({ timeZone: '+02:00' })).toEqual(['a time zone must be a name like "Africa/Cairo", not an offset']);
  });

  it('needs a time zone', () => {
    expect(errors({})).toHaveLength(1);
  });
});
