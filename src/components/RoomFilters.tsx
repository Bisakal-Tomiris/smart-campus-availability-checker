import { Users, Filter, X } from 'lucide-react';
import { ALL_EQUIPMENT, type Equipment } from '@/lib/types';

export interface RoomFiltersState {
  minCapacity: number;
  requiredEquipment: Equipment[];
}

interface Props {
  filters: RoomFiltersState;
  onChange: (filters: RoomFiltersState) => void;
  matchCount: number;
}

export function RoomFilters({ filters, onChange, matchCount }: Props) {
  function toggleEquipment(eq: Equipment) {
    const next = filters.requiredEquipment.includes(eq)
      ? filters.requiredEquipment.filter((e) => e !== eq)
      : [...filters.requiredEquipment, eq];
    onChange({ ...filters, requiredEquipment: next });
  }

  function clearAll() {
    onChange({ minCapacity: 0, requiredEquipment: [] });
  }

  const hasActiveFilters = filters.minCapacity > 0 || filters.requiredEquipment.length > 0;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-slate-500" />
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Filter Rooms
          </h2>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition hover:text-slate-700"
          >
            <X size={13} /> Clear
          </button>
        )}
      </div>

      <div className="space-y-4">
        <label className="block">
          <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <Users size={13} /> Minimum capacity (attendees)
          </span>
          <input
            type="number"
            min={0}
            max={999}
            value={filters.minCapacity || ''}
            onChange={(e) => {
              const v = Number(e.target.value);
              onChange({ ...filters, minCapacity: isNaN(v) || v < 0 ? 0 : Math.floor(v) });
            }}
            placeholder="0"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </label>

        <div>
          <span className="mb-2 block text-xs font-medium text-slate-600">Required equipment</span>
          <div className="flex flex-wrap gap-2">
            {ALL_EQUIPMENT.map((eq) => {
              const active = filters.requiredEquipment.includes(eq);
              return (
                <button
                  key={eq}
                  type="button"
                  onClick={() => toggleEquipment(eq)}
                  className={[
                    'rounded-lg border px-3 py-1.5 text-xs font-medium transition-all duration-150',
                    active
                      ? 'border-blue-500 bg-blue-50 text-blue-700 ring-1 ring-blue-500/30'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50',
                  ].join(' ')}
                >
                  {eq}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-slate-400">
          {matchCount} {matchCount === 1 ? 'room' : 'rooms'} match
        </p>
      </div>
    </div>
  );
}
