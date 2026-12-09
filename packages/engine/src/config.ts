import { z } from 'zod';

/** The time zone's proper name as Temporal knows it, or undefined if it doesn't know it. */
function timeZoneId(text: string): string | undefined {
  try {
    return new Temporal.ZonedDateTime(0n, text).timeZoneId;
  } catch {
    return undefined;
  }
}

/**
 * A time zone, as an IANA name like "Africa/Cairo" or "UTC". It comes out
 * spelled the standard way, so "africa/cairo" becomes "Africa/Cairo". A fixed
 * offset like "+02:00" isn't allowed: it doesn't follow daylight saving.
 */
const timeZone = z
  .string()
  .refine((text) => timeZoneId(text) !== undefined, 'not a known time zone')
  .refine((text) => !/^[+-]/.test(text), 'a time zone must be a name like "Africa/Cairo", not an offset')
  .transform((text) => timeZoneId(text) ?? text);

/**
 * The engine's settings. The engine doesn't read anything from the system,
 * so whoever runs it passes these in.
 */
export const configSchema = z.object({
  timeZone,
});

export type Config = z.output<typeof configSchema>;
