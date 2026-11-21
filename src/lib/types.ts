export type Equipment = 'Projector' | 'Whiteboard' | 'WiFi' | 'TV' | 'Mic System';

export const ALL_EQUIPMENT: Equipment[] = ['Projector', 'Whiteboard', 'WiFi', 'TV', 'Mic System'];

export interface Room {
  id: string;
  name: string;
  capacity: number;
  /** Equipment available in the room. */
  equipment: Equipment[];
  /** Room-level block flag — when true the room cannot be booked at all (AC3). */
  blocked: boolean;
  /** Building/area label for display. */
  location: string;
}

export interface Booking {
  id: string;
  roomId: string;
  start: number; // minutes from 00:00
  end: number;   // minutes from 00:00
  bookedBy: string;
}

/** Interval the user is checking. */
export interface CandidateInterval {
  start: number;
  end: number;
}

export type Decision = 'available' | 'unavailable';

export interface AvailabilityResult {
  decision: Decision;
  /** Human-readable list of rules that failed (empty when available). */
  reasons: string[];
}

export interface TimeField {
  hour: number;
  minute: number;
}

export const MAX_BOOKING_LENGTH = 120; // minutes (AC2)
export const MINUTES_PER_DAY = 1440;   // AC1 upper bound
