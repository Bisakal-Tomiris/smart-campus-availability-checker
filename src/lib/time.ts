import type { TimeField } from './types';

/** Convert minutes-from-midnight to "HH:MM" for display. */
export function minutesToLabel(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

/** Convert a TimeField (from the dropdowns) into minutes-from-midnight. */
export function timeFieldToMinutes(t: TimeField): number {
  return t.hour * 60 + t.minute;
}

/**
 * Build a sorted list of time options in 15-min steps for a <select>.
 * The optional `after` argument excludes any option whose minutes-from-midnight
 * is <= `after` (used for the end-time dropdown so it only offers later slots).
 */
export function buildTimeOptions(after?: number): { value: number; label: string }[] {
  const opts: { value: number; label: string }[] = [];
  for (let m = 0; m <= 1440; m += 15) {
    if (after !== undefined && m <= after) continue;
    opts.push({ value: m, label: minutesToLabel(m) });
  }
  return opts;
}

/** Split minutes-from-midnight into the dropdown { hour, minute } shape. */
export function minutesToTimeField(min: number): TimeField {
  return { hour: Math.floor(min / 60), minute: min % 60 };
}
