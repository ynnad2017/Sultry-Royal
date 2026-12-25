import { format } from 'date-fns';
import { whatsappLink } from '../lib/whatsapp';
import { CalendarClock, MessageCircle } from 'lucide-react';
import { serviceName, bookedPrice } from '../lib/services';
import { ImportantNote } from './BookingBits';

type Item = Record<string, any> & { id: string; clientName: string | null; massageType: string | null; sessionStart: string | null; phoneNumber: string | null; price: number | null };

export default function UpcomingList({ bookings, onViewAll, onSelect }: { bookings: Item[]; onViewAll: () => void; onSelect: (b: Item) => void }) {
  return (
    <div className="rounded-lg overflow-hidden">
      <div className="btn-gold flex items-center justify-between px-4 py-2">
        <h3 className="font-serif text-base flex items-center gap-2">
          <CalendarClock className="w-5 h-5" /> Upcoming Appointments
        </h3>
        <button onClick={onViewAll} className="text-xs underline-offset-2 hover:underline">View all</button>
      </div>
      <div className="p-3 bg-transparent">
        {bookings.length === 0 ? (
          <p className="text-muted-foreground text-sm py-4 text-center !font-normal">No upcoming appointments</p>
        ) : (
          <div className="space-y-2">
            {bookings.map((b) => {
              const d = b.sessionStart ? new Date(b.sessionStart) : null;
              return (
                <div key={b.id} onClick={() => onSelect(b)} className="upcoming-card flex items-center justify-between p-3 rounded-xl cursor-pointer active:scale-[0.98] transition-all">
                  <div className="min-w-0">
                    <p className="!font-extrabold text-sm text-white truncate drop-shadow flex items-center gap-1.5">{b.clientName}<span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/20 border border-primary/60 text-primary">{Number(b.completedVisits ?? 0)} visit{Number(b.completedVisits) === 1 ? '' : 's'}</span></p>
                    <p className="!font-extrabold text-xs text-primary truncate drop-shadow">{serviceName(b)} · €{bookedPrice(b)} · <span className="text-white">Total €{Number(b.totalPaid ?? 0).toLocaleString()}</span></p>
                    <ImportantNote text={b.importantNotes} compact />
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {b.phoneNumber && (
                      <a href={whatsappLink(b.phoneNumber)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-emerald-400"><MessageCircle className="w-4 h-4" /></a>
                    )}
                    <div className="text-right">
                      <p className="!font-extrabold text-xs text-primary drop-shadow">{d ? format(d, 'EEE d MMM') : '—'}</p>
                      <p className="!font-extrabold text-xs text-white drop-shadow">{d ? format(d, 'h:mm a') : ''}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
