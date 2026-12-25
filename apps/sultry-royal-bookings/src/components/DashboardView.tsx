import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { dashboardQuery } from '../lib/queries';
import { whatsappLink } from '../lib/whatsapp';
import { format, isPast } from 'date-fns';
import { type GetDashboardStatsOutputType } from '../functions/getDashboardStats.functions';
import { updateBooking } from '../functions/updateBooking.functions';
import { deleteBooking } from '../functions/deleteBooking.functions';
import { toast } from 'sonner';
import BookingDetail from './BookingDetail';
import { motion } from 'framer-motion';
import { Calendar, Users, Clock, Zap, MessageCircle , Crown } from 'lucide-react';
import UpcomingList from './UpcomingList';
import { UrgentSoon } from './RemindersPage';
import { CompletedTick, ImportantNote } from './BookingBits';
import { serviceName, bookedPrice } from '../lib/services';

type Stats = GetDashboardStatsOutputType;
type TodayBooking = Record<string, any>;

export default function DashboardView({ onNavigate }: { onNavigate: (view: string) => void }) {
  const queryClient = useQueryClient();
  const { data: stats, isPending: loading } = useQuery(dashboardQuery);
  const [selected, setSelected] = useState<Record<string, any> | null>(null);

  const refresh = () => { void queryClient.invalidateQueries({ queryKey: ['bookings'] }); };

  useEffect(() => {
    if (!selected) return;
    const h = (e: Event) => { e.preventDefault(); setSelected(null); refresh(); };
    window.addEventListener('sr-back', h);
    return () => window.removeEventListener('sr-back', h);
  }, [selected]);

  if (selected) {
    return (
      <BookingDetail
        booking={selected}
        onBack={() => { setSelected(null); refresh(); }}
        onDelete={async (id) => {
          try { await deleteBooking({ data: { id } }); toast.success('Booking deleted'); setSelected(null); refresh(); }
          catch { toast.error('Failed to delete'); }
        }}
        onStatusChange={async (id, status) => {
          try { await updateBooking({ data: { id, status } }); toast.success(`Status updated to ${status}`); setSelected({ ...selected, status }); }
          catch { toast.error('Failed to update'); }
        }}
      />
    );
  }

  if (loading || !stats) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 bg-card rounded-lg animate-pulse border-gold-glow" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3 font-bold [&_*]:font-bold">
      <UrgentSoon onOpen={() => onNavigate('reminders')} />
      {/* Today's Bookings */}
      <div className="rounded-lg overflow-hidden">
        <div className="btn-gold px-4 py-2">
          <h3 className="font-serif text-base flex items-center gap-2">
            <Crown className="w-5 h-5" />
            Today's Appointments ✨
          </h3>
        </div>
        <div className="p-3 bg-transparent">
        {(() => {
          const failed = stats.todayBookings.filter((b: TodayBooking) => b.status === 'Cancelled' || b.status === 'No Show');
          const list = stats.todayBookings
            .filter((b: TodayBooking) => !failed.includes(b))
            .slice()
            .sort((a: TodayBooking, b: TodayBooking) => {
              const da = a.status === 'Completed' ? 1 : 0, db = b.status === 'Completed' ? 1 : 0;
              if (da !== db) return da - db;
              return (a.sessionStart ? new Date(a.sessionStart).getTime() : 0) - (b.sessionStart ? new Date(b.sessionStart).getTime() : 0);
            });
          return (
            <>
              {list.length === 0 ? (
                <p className="text-muted-foreground text-sm py-4 text-center">No appointments today</p>
              ) : (
                <div className="space-y-3">
                  {list.map((b: TodayBooking) => (
                    <div key={b.id} onClick={() => setSelected(b)} className="cursor-pointer"><TodayBookingRow booking={b} /></div>
                  ))}
                </div>
              )}
              {failed.length > 0 && (
                <button onClick={() => onNavigate('bookings:all')} className="failed-card mt-3 w-full rounded-md px-3 py-2 text-xs text-rose-200 text-left">
                  ✕ {failed.length} cancelled / no-show today ({failed.map((b: TodayBooking) => b.clientName?.split(' ')[0]).join(', ')}) — moved to All Bookings
                </button>
              )}
            </>
          );
        })()}
        </div>
      </div>

      <LoyalClients list={[...stats.todayBookings, ...stats.upcomingBookings].filter((b: TodayBooking) => b.status === 'Upcoming' && Number(b.completedVisits ?? 0) >= 3)} onSelect={setSelected} />

      <UpcomingList bookings={stats.upcomingBookings as any} onViewAll={() => onNavigate('bookings:Upcoming')} onSelect={(b) => setSelected(b as any)} />



      {/* Totals — one line */}
      <div className="grid grid-cols-3 gap-2">
        <ClickableStatCard icon={<Calendar />} label="Total" value={stats.totalBookings} onClick={() => onNavigate('bookings:all')} />
        <ClickableStatCard icon={<Clock />} label="Upcoming" value={stats.upcomingCount} onClick={() => onNavigate('bookings:Upcoming')} />
        <ClickableStatCard icon={<Users />} label="Completed" value={stats.completedCount} onClick={() => onNavigate('bookings:Completed')} />
      </div>

    </div>
  );
}

function ClickableStatCard({ icon, label, value, onClick }: { icon: React.ReactNode; label: string; value: string | number; onClick: () => void }) {
  return (
    <button onClick={onClick} className="glass-panel rounded-lg px-2 py-2 flex flex-col items-center gap-0.5 hover:ring-1 hover:ring-primary/30 transition-all">
      <span className="gold-icon [&>svg]:w-4 [&>svg]:h-4">{icon}</span>
      <span className="text-lg font-serif text-white leading-none">{value}</span>
      <span className="text-[9px] uppercase tracking-wide text-muted-foreground">{label}</span>
    </button>
  );
}

function TodayBookingRow({ booking }: { booking: TodayBooking }) {
  const sessionDate = booking.sessionStart ? new Date(booking.sessionStart) : null;
  const time = sessionDate ? format(sessionDate, 'h:mm a') : '—';
  const done = booking.status === 'Completed';
  const isUpcoming = booking.status === 'Upcoming';
  const minsUntil = sessionDate ? (sessionDate.getTime() - Date.now()) / 60000 : Infinity;
  const isImminent = isUpcoming && minsUntil >= 0 && minsUntil <= 120;
  const pastDue = isUpcoming && sessionDate && isPast(sessionDate);

  return (
    <motion.div
      initial={done ? false : { opacity: 0, scale: 0.9, y: 10 }}
      animate={done ? undefined : { opacity: 1, scale: 1, y: 0 }}
      whileHover={done ? undefined : { scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className={`flex items-center justify-between p-3 rounded-md transition-colors ${
      done
        ? 'done-blink'
        : isImminent
        ? 'gold-card gold-flash'
        : pastDue
        ? 'bg-destructive/10 border border-destructive/20'
        : 'gold-card'
    }`}>
      <div className="flex items-center gap-3">
        {isImminent && <Zap className="w-4 h-4 text-primary animate-pulse" />}
        {pastDue && !isImminent && <Clock className="w-4 h-4 text-destructive" />}
        <div>
          <motion.p
            animate={isUpcoming ? { scale: [1, 1.06, 1] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 0.8 }}
            className="font-bold text-sm origin-left"
          ><span className="inline-flex items-center gap-1.5">{booking.clientName}{booking.status === 'Completed' && <CompletedTick />}</span></motion.p>
          <motion.p
            animate={isUpcoming ? { opacity: [0.6, 1, 0.6], y: [0, -2, 0] } : {}}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.4, repeatDelay: 0.8 }}
            className="text-xs text-primary"
          >{serviceName(booking)} · €{bookedPrice(booking)} · <span className="text-white">Total €{Number(booking.totalPaid ?? 0).toLocaleString()}</span></motion.p>
          <ImportantNote text={booking.importantNotes} compact faded={done} />
        </div>
      </div>
      <div className="flex items-center gap-3">
        {booking.phoneNumber && (
          <a href={whatsappLink(booking.phoneNumber)} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-primary hover:text-primary/80 transition-colors">
            <MessageCircle className="w-4 h-4 text-emerald-400" />
          </a>
        )}
        <motion.p
          animate={done ? {} : { scale: [1, 1.15, 1], rotateX: [0, 360, 360] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
          className={`font-medium ${isImminent ? 'text-primary text-base font-extrabold' : 'text-primary text-sm'}`}
        >{time}</motion.p>
      </div>
    </motion.div>
  );
}

function LoyalClients({ list, onSelect }: { list: TodayBooking[]; onSelect: (b: TodayBooking) => void }) {
  if (list.length === 0) return null;
  return (
    <div className="vip-loyal rounded-lg p-3 space-y-1.5">
      <p className="text-xs uppercase tracking-widest text-primary">👑 Loyal clients coming — 3+ visits</p>
      {list.map((b) => (
        <button key={b.id} onClick={() => onSelect(b)} className="w-full flex justify-between text-sm text-white text-left">
          <span>{b.clientName} · <span className="text-pink-200">{b.completedVisits} visits</span></span>
          <span className="text-primary text-xs">{b.sessionStart ? format(new Date(b.sessionStart), 'EEE d MMM HH:mm') : ''}</span>
        </button>
      ))}
      <p className="text-[11px] text-white/70">Remember a special thank-you or a little gift for them ✨</p>
    </div>
  );
}
