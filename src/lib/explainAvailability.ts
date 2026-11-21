/**
 * Mock LLM adapter for the optional "Explain availability" feature.
 *
 * Clearly-labeled stand-in for a real LLM service: no network calls, no
 * secrets. It only rephrases the deterministic checker's decision —
 * `checkAvailability` / `evaluateInterval` remain the single source of
 * truth and this adapter never decides availability or mutates bookings.
 */

export type ReasonCode =
  | 'available'
  | 'overlap'
  | 'roomBlocked'
  | 'tooLong'
  | 'startNotAfterNow'
  | 'invalidInterval'
  | 'unknown';

export interface ExplainAvailabilityInput {
  roomLabel: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
  userQuestion?: string;
}

export interface ExplainAvailabilityOptions {
  /** Simulate an API failure so callers can verify the fallback path. */
  simulateFailure?: boolean;
  /** Artificial latency in ms (default 0 for deterministic tests). */
  delayMs?: number;
}

export interface ExplanationResult {
  explanation: string;
  isFallback: boolean;
  source: 'mock-ai';
}

export const MAX_EXPLANATION_INPUT_LENGTH = 200;

const FALLBACK_EXPLANATION =
  'The explanation service is temporarily unavailable. The confirmed booking status shown above is still authoritative.';

const UNAVAILABLE_REASON_TEXT: Record<Exclude<ReasonCode, 'available'>, string> = {
  overlap: 'it overlaps an existing booking',
  roomBlocked: 'the room is blocked',
  tooLong: 'the interval is longer than the allowed maximum',
  startNotAfterNow: 'the start time is not after the current time',
  invalidInterval: 'the interval is not valid',
  unknown: 'one or more booking rules were not met',
};

/** Classify the checker's first reason string into a stable code. */
export function deriveReasonCode(reasons: string[]): ReasonCode {
  const first = reasons[0];
  if (!first) return 'unknown';
  if (first.startsWith('Overlaps')) return 'overlap';
  if (first.includes('blocked')) return 'roomBlocked';
  if (first.includes('longer than')) return 'tooLong';
  if (first.includes('strictly after')) return 'startNotAfterNow';
  if (first.includes('earlier than the end time') || first.includes('within the same day')) {
    return 'invalidInterval';
  }
  return 'unknown';
}

function sanitize(value: string | undefined): string | null {
  if (value === undefined) return '';
  const trimmed = value.trim();
  return trimmed.length > MAX_EXPLANATION_INPUT_LENGTH ? null : trimmed;
}

function fallback(): ExplanationResult {
  return { explanation: FALLBACK_EXPLANATION, isFallback: true, source: 'mock-ai' };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function explainAvailability(
  input: ExplainAvailabilityInput,
  options: ExplainAvailabilityOptions = {},
): Promise<ExplanationResult> {
  try {
    const { simulateFailure, delayMs = 0 } = options;
    if (delayMs > 0) await delay(delayMs);
    if (simulateFailure) return fallback();

    const roomLabel = sanitize(input.roomLabel);
    const startTime = sanitize(input.startTime);
    const endTime = sanitize(input.endTime);
    const userQuestion = sanitize(input.userQuestion);

    // Over-length input is rejected. An explicitly passed (non-undefined)
    // user note that is empty or whitespace-only violates the input contract
    // and is rejected too — callers pass undefined to omit the note.
    if (
      roomLabel === null ||
      startTime === null ||
      endTime === null ||
      userQuestion === null ||
      (input.userQuestion !== undefined && userQuestion === '')
    ) {
      return fallback();
    }

    const room = roomLabel || 'the selected room';
    const from = startTime || 'the requested start';
    const to = endTime || 'the requested end';
    const reasonText =
      UNAVAILABLE_REASON_TEXT[input.reasonCode as Exclude<ReasonCode, 'available'>] ??
      UNAVAILABLE_REASON_TEXT.unknown;

    const base = input.isAvailable
      ? `${room} is free from ${from} to ${to}, so the slot can be used.`
      : `${room} is not free from ${from} to ${to} because ${reasonText}.`;
    const second = userQuestion
      ? `Regarding your question "${userQuestion}" — the confirmed status above is authoritative.`
      : 'No booking has been created, and the confirmed status above is authoritative.';

    return { explanation: `${base} ${second}`, isFallback: false, source: 'mock-ai' };
  } catch {
    return fallback();
  }
}
