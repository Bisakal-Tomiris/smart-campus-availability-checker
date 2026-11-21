import type { Booking } from '@/lib/types';
import { minutesToLabel } from '@/lib/time';
import { Calendar } from 'lucide-react';

interface Props {
  bookings: Booking[];
  emptyHint?: string;
}

export function BookingList({ bookings, emptyHint }: Props) {
  const sorted = [...bookings].sort((a, b) => a.start - b.start);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Calendar size={16} /> Existing bookings
      </div>
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-400">{emptyHint ?? 'No bookings for this room.'}</p>
      ) : (
        <ul className="space-y-2">
          {sorted.map((b) => (
            <li
              key={b.id}
              className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm"
            >
              <span className="font-medium text-slate-700">
                {minutesToLabel(b.start)} – {minutesToLabel(b.end)}
              </span>
              <span className="text-slate-500">{b.bookedBy}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
