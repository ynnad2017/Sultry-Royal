import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { toast } from 'sonner';
import { updateBooking } from '../functions/updateBooking.functions';

/** Client experience: 1 to 5 gold stars for good, 0 to -5 red stars for bad. */
export default function RatingStars({ booking }: { booking: Record<string, any> }) {
  const qc = useQueryClient();
  const [value, setValue] = useState<number>(Number(booking.clientRating ?? 0));
  const save = async (v: number) => {
    const next = v === value ? 0 : v;
    const prev = value;
    setValue(next);
    try {
      await updateBooking({ data: { id: booking.id, clientRating: next } });
      booking.clientRating = next;
      void qc.invalidateQueries({ queryKey: ['bookings'] });
    } catch { setValue(prev); toast.error('Could not save the rating'); }
  };
  const star = (v: number) => {
    const on = v > 0 ? value >= v : value <= v;
    return (
      <button key={v} type="button" onClick={() => save(v)} aria-label={`Rate ${v}`} className="p-0.5">
        <Star className={`w-5 h-5 transition-transform ${on ? (v > 0 ? 'fill-primary text-primary scale-110' : 'fill-red-500 text-red-500 scale-110') : v > 0 ? 'text-primary/40' : 'text-red-500/40'}`} />
      </button>
    );
  };
  return (
    <div>
      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">Client experience <span className={value > 0 ? 'text-primary' : value < 0 ? 'text-red-400' : ''}>({value > 0 ? `+${value}` : value})</span></p>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center" title="Bad experience">{[-5, -4, -3, -2, -1].map(star)}</div>
        <span className="text-white/30">|</span>
        <div className="flex items-center" title="Good experience">{[1, 2, 3, 4, 5].map(star)}</div>
      </div>
    </div>
  );
}
