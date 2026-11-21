import { useMemo, useState } from 'react';
import { Building2, Clock3, RotateCcw, Search } from 'lucide-react';
import type { AvailabilityResult, CandidateInterval, Room } from '@/lib/types';
import { MAX_BOOKING_LENGTH, MINUTES_PER_DAY } from '@/lib/types';
import { SAMPLE_ROOMS, SAMPLE_BOOKINGS } from '@/lib/sampleData';
import { checkAvailability } from '@/lib/checkAvailability';
import { buildTimeOptions, minutesToLabel } from '@/lib/time';
import { deriveReasonCode } from '@/lib/explainAvailability';
import { RoomSelector } from '@/components/RoomSelector';
import { RoomFilters, type RoomFiltersState } from '@/components/RoomFilters';
import { EmptyState } from '@/components/EmptyState';
import { ResultBanner } from '@/components/ResultBanner';
import { BookingList } from '@/components/BookingList';
import { Timeline } from '@/components/Timeline';

const START_OPTIONS = buildTimeOptions();
const DEFAULT_CURRENT_TIME = 8 * 60; // 08:00 — fictional "current" time for the demo

const DEFAULT_FILTERS: RoomFiltersState = { minCapacity: 0, requiredEquipment: [] };

function matchesFilters(room: Room, filters: RoomFiltersState): boolean {
  if (room.capacity < filters.minCapacity) return false;
  for (const eq of filters.requiredEquipment) {
    if (!room.equipment.includes(eq)) return false;
  }
  return true;
}

function App() {
  const [rooms] = useState<Room[]>(SAMPLE_ROOMS);
  const [bookings] = useState(SAMPLE_BOOKINGS);

  const [filters, setFilters] = useState<RoomFiltersState>(DEFAULT_FILTERS);

  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [startMin, setStartMin] = useState<number>(9 * 60);   // 09:00
  const [endMin, setEndMin] = useState<number>(10 * 60);      // 10:00
  const [currentTime, setCurrentTime] = useState(DEFAULT_CURRENT_TIME);

  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [candidate, setCandidate] = useState<CandidateInterval | null>(null);

  const filteredRooms = useMemo(
    () => rooms.filter((r) => matchesFilters(r, filters)),
    [rooms, filters],
  );

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? null,
    [rooms, selectedRoomId],
  );

  const roomBookings = useMemo(
    () => (selectedRoomId ? bookings.filter((b) => b.roomId === selectedRoomId) : []),
    [bookings, selectedRoomId],
  );

  const endOptions = useMemo(() => buildTimeOptions(startMin), [startMin]);

  function handleSelectRoom(id: string) {
    setSelectedRoomId(id);
    setResult(null);
    setCandidate(null);
  }

  function handleCheck() {
    if (!selectedRoomId) {
      setResult({ decision: 'unavailable', reasons: ['Please select a room first.'] });
      setCandidate(null);
      return;
    }
    const interval: CandidateInterval = { start: startMin, end: endMin };
    setCandidate(interval);
    setResult(checkAvailability(selectedRoom, bookings, interval, currentTime));
  }

  function handleReset() {
    setFilters(DEFAULT_FILTERS);
    setSelectedRoomId(null);
    setStartMin(9 * 60);
    setEndMin(10 * 60);
    setCurrentTime(DEFAULT_CURRENT_TIME);
    setResult(null);
    setCandidate(null);
  }

  const duration = Math.max(0, endMin - startMin);
  const overMax = duration > MAX_BOOKING_LENGTH;

  const selectedRoomInFiltered = filteredRooms.some((r) => r.id === selectedRoomId);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Building2 size={22} />
            </div>
            <div>
              <h1 className="text-base font-bold leading-tight sm:text-lg">Smart Campus Room Availability</h1>
              <p className="text-xs text-slate-500 sm:text-sm">Check whether a campus room is free for your time slot.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          {/* Left column: filters + room selection + inputs + results */}
          <div className="space-y-6">
            {/* Step 1 — filter and choose room */}
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                1. Choose a room
              </h2>
              <RoomFilters
                filters={filters}
                onChange={setFilters}
                matchCount={filteredRooms.length}
              />
              <div className="mt-3">
                {filteredRooms.length > 0 ? (
                  <RoomSelector
                    rooms={filteredRooms}
                    selectedId={selectedRoomInFiltered ? selectedRoomId : null}
                    onSelect={handleSelectRoom}
                  />
                ) : (
                  <EmptyState message="No rooms match the selected filters. Try reducing the minimum capacity or removing equipment requirements." />
                )}
              </div>
            </section>

            {/* Step 2 — time */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
                2. Pick a time interval
              </h2>

              <div className="grid gap-4 sm:grid-cols-3">
                {/* Start time */}
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Start time</span>
                  <select
                    value={startMin}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setStartMin(v);
                      if (endMin <= v) setEndMin(v + 60 > MINUTES_PER_DAY ? MINUTES_PER_DAY : v + 60);
                    }}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {START_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>

                {/* End time */}
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">End time</span>
                  <select
                    value={endMin}
                    onChange={(e) => setEndMin(Number(e.target.value))}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {endOptions.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                </label>

                {/* Duration */}
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-600">Duration</span>
                  <div
                    className={[
                      'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
                      overMax ? 'bg-red-50 text-red-700' : 'bg-slate-50 text-slate-700',
                    ].join(' ')}
                  >
                    <Clock3 size={15} />
                    {duration} min
                    {overMax && <span className="text-xs">· max {MAX_BOOKING_LENGTH}</span>}
                  </div>
                </div>
              </div>

              {/* Live validation hint */}
              {startMin <= currentTime && (
                <p className="mt-3 text-xs text-amber-600">
                  Start time must be after the current time ({minutesToLabel(currentTime)}).
                </p>
              )}
              {overMax && (
                <p className="mt-2 text-xs text-amber-600">
                  Bookings cannot exceed {MAX_BOOKING_LENGTH} minutes.
                </p>
              )}

              {/* Current-time control — fully editable, for demoing AC1's "after current time" rule */}
              <div className="mt-4 rounded-lg border border-slate-100 bg-slate-50 p-3">
                <label htmlFor="demo-current-time" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                  <Clock3 size={13} /> Demo current time
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="demo-current-time"
                    type="time"
                    value={`${Math.floor(currentTime / 60).toString().padStart(2, '0')}:${(currentTime % 60).toString().padStart(2, '0')}`}
                    onChange={(e) => {
                      const parts = e.target.value.split(':');
                      if (parts.length === 2) {
                        const h = Number(parts[0]);
                        const m = Number(parts[1]);
                        if (!isNaN(h) && !isNaN(m)) {
                          setCurrentTime(h * 60 + m);
                        }
                      }
                    }}
                    className="w-32 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  />
                  <span className="text-xs text-slate-500">
                    Set any time — start must be strictly after this.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheck}
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/20 sm:w-auto"
              >
                <Search size={16} /> Check Availability
              </button>
            </section>

            {/* Step 3 — result */}
            <section>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">3. Result</h2>
              <ResultBanner
                result={result}
                explain={
                  selectedRoom && candidate && result
                    ? {
                        roomLabel: selectedRoom.name,
                        startTime: minutesToLabel(candidate.start),
                        endTime: minutesToLabel(candidate.end),
                        reasonCode:
                          result.decision === 'available'
                            ? 'available'
                            : deriveReasonCode(result.reasons),
                      }
                    : null
                }
              />
            </section>

            {/* Timeline */}
            {selectedRoom && selectedRoomInFiltered && (
              <Timeline bookings={roomBookings} candidate={candidate} result={result} />
            )}
          </div>

          {/* Right sidebar: bookings */}
          <aside className="space-y-4">
            {selectedRoom && selectedRoomInFiltered ? (
              <>
                <BookingList
                  bookings={roomBookings}
                  emptyHint="This room has no existing bookings."
                />
                {selectedRoom.blocked && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    This room is currently blocked and cannot be booked at all.
                  </div>
                )}
              </>
            ) : (
              <BookingList
                bookings={[]}
                emptyHint="Select a room to see its bookings."
              />
            )}
          </aside>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-4 text-center text-xs text-slate-400 sm:px-6">
          Fictional sample data · No real bookings are created · For demonstration only
        </div>
      </footer>
    </div>
  );
}

export default App;
