import type { Booking, CandidateInterval, AvailabilityResult } from '@/lib/types';
import { minutesToLabel } from '@/lib/time';

interface Props {
  bookings: Booking[];
  candidate: CandidateInterval | null;
  result: AvailabilityResult | null;
}

const DAY_START = 7 * 60; // 07:00 — visible window start
const DAY_END = 22 * 60;  // 22:00 — visible window end
const SPAN = DAY_END - DAY_START;

function pct(min: number): string {
  const clamped = Math.max(DAY_START, Math.min(DAY_END, min));
  return `${((clamped - DAY_START) / SPAN) * 100}%`;
}

export function Timeline({ bookings, candidate, result }: Props) {
  const hours: number[] = [];
  for (let h = DAY_START; h <= DAY_END; h += 60) hours.push(h);

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3 text-sm font-semibold text-slate-700">
        Day timeline · {minutesToLabel(DAY_START)}–{minutesToLabel(DAY_END)}
      </div>

      <div className="relative h-12 w-full overflow-hidden rounded-lg bg-slate-100">
        {/* Hour gridlines */}
        {hours.map((h) => (
          <div
            key={h}
            className="absolute top-0 h-full border-l border-slate-200"
            style={{ left: pct(h) }}
          />
        ))}

        {/* Existing bookings */}
        {bookings.map((b) => {
          const left = Math.max(b.start, DAY_START);
          const right = Math.min(b.end, DAY_END);
          if (right <= left) return null;
          const width = ((right - left) / SPAN) * 100;
          return (
            <div
              key={b.id}
              className="absolute top-1 flex h-10 items-center overflow-hidden rounded bg-slate-400 px-1.5 text-[10px] font-medium text-white"
              style={{ left: pct(left), width: `${width}%` }}
              title={`${minutesToLabel(b.start)}–${minutesToLabel(b.end)} · ${b.bookedBy}`}
            >
              {minutesToLabel(b.start)}
            </div>
          );
        })}

        {/* Candidate interval */}
        {candidate && candidate.end > candidate.start && (
          <div
            className={[
              'absolute top-1 h-10 rounded border-2 transition-colors',
              result?.decision === 'available'
                ? 'border-emerald-500 bg-emerald-300/60'
                : result?.decision === 'unavailable'
                  ? 'border-red-500 bg-red-300/60'
                  : 'border-blue-500 bg-blue-300/50',
            ].join(' ')}
            style={{
              left: pct(Math.max(candidate.start, DAY_START)),
              width: `${Math.min(
                (Math.min(candidate.end, DAY_END) - Math.max(candidate.start, DAY_START)) / SPAN,
                1,
              ) * 100}%`,
            }}
          />
        )}
      </div>

      {/* Hour labels */}
      <div className="relative mt-1 h-4 w-full">
        {hours.map((h) => (
          <span
            key={h}
            className="absolute -translate-x-1/2 text-[10px] text-slate-400"
            style={{ left: pct(h) }}
          >
            {minutesToLabel(h)}
          </span>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-slate-400" /> Existing booking
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-blue-500 bg-blue-300/50" /> Your interval
        </span>
      </div>
    </div>
  );
}
