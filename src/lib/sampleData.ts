import type { Room, Booking } from './types';

export const SAMPLE_ROOMS: Room[] = [
  {
    id: 'r1',
    name: 'Room 101',
    capacity: 60,
    equipment: ['Projector', 'Whiteboard', 'WiFi', 'Mic System'],
    blocked: false,
    location: 'North Wing · Floor 1',
  },
  {
    id: 'r2',
    name: 'Room 102',
    capacity: 30,
    equipment: ['Whiteboard', 'WiFi', 'TV'],
    blocked: false,
    location: 'North Wing · Floor 2',
  },
  {
    id: 'r3',
    name: 'Room 103',
    capacity: 20,
    equipment: ['WiFi', 'TV'],
    blocked: false,
    location: 'South Wing · Floor 1',
  },
  {
    id: 'r4',
    name: 'Room 104',
    capacity: 40,
    equipment: ['Projector', 'Whiteboard', 'WiFi', 'TV', 'Mic System'],
    blocked: true,
    location: 'South Wing · Floor 2',
  },
];

export const SAMPLE_BOOKINGS: Booking[] = [
  // Room 101
  { id: 'b1', roomId: 'r1', start: 540, end: 600, bookedBy: 'Prof. Hale' },     // 09:00–10:00
  { id: 'b2', roomId: 'r1', start: 780, end: 870, bookedBy: 'Dept. Meeting' },   // 13:00–14:30
  // Room 102
  { id: 'b3', roomId: 'r2', start: 600, end: 660, bookedBy: 'Study Group' },     // 10:00–11:00
  { id: 'b4', roomId: 'r2', start: 900, end: 960, bookedBy: 'TA Office Hours' }, // 15:00–16:00
  // Room 103
  { id: 'b5', roomId: 'r3', start: 660, end: 720, bookedBy: 'Coding Club' },     // 11:00–12:00
  // Room 104 (blocked — still has fixture bookings for display)
  { id: 'b6', roomId: 'r4', start: 960, end: 1020, bookedBy: 'Tutoring' },       // 16:00–17:00
];
