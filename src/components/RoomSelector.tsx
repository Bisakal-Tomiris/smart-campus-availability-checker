import { Users, Ban, Monitor, Tv, Wifi, Projector, PenLine, Mic } from 'lucide-react';
import type { Room, Equipment } from '@/lib/types';

interface Props {
  rooms: Room[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const EQUIPMENT_ICONS: Record<Equipment, typeof Monitor> = {
  Projector: Projector,
  Whiteboard: PenLine,
  WiFi: Wifi,
  TV: Tv,
  'Mic System': Mic,
};

export function RoomSelector({ rooms, selectedId, onSelect }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rooms.map((room) => {
        const active = room.id === selectedId;
        return (
          <button
            key={room.id}
            type="button"
            onClick={() => onSelect(room.id)}
            className={[
              'rounded-xl border p-4 text-left transition-all duration-200',
              active
                ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500/30'
                : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50',
            ].join(' ')}
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-sm font-semibold text-slate-800">{room.name}</span>
              {room.blocked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-medium text-red-700">
                  <Ban size={12} /> Blocked
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Users size={13} /> {room.capacity} seats
              </span>
              <span className="text-slate-400">{room.location}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {room.equipment.map((eq) => {
                const Icon = EQUIPMENT_ICONS[eq];
                return (
                  <span
                    key={eq}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-600"
                  >
                    <Icon size={11} /> {eq}
                  </span>
                );
              })}
            </div>
          </button>
        );
      })}
    </div>
  );
}
