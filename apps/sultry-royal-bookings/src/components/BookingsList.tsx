import { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { bookingsQuery } from '../lib/queries';
import PhoneLink from './PhoneLink';
import { format, isToday } from 'date-fns';
import { type GetBookingsOutputType } from '../functions/getBookings.functions';
import { updateBooking } from '../functions/updateBooking.functions';
import { deleteBooking } from '../functions/deleteBooking.functions';
import { Input } from '@project/components/ui/input';
import { Button } from '@project/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@project/components/ui/alert-dialog';
import { toast } from 'sonner';
import { Search, FileText, Trash2, CheckCircle, XCircle, Clock, AlertTriangle, Zap } from 'lucide-react';
import BookingDetail from './BookingDetail';
import { CompletedTick, ImportantNote } from './BookingBits';
import { serviceName, bookedPrice } from '../lib/services';

type Booking = GetBookingsOutputType['bookings'][0];

const STATUS_CONFIG: Record<string, { icon: React.ReactNode; color: string }> = {
  Upcoming: { icon: <Clock className="w-3.5 h-3.5" />, color: 'text-blue-400 bg-blue-400/10' },
  Completed: { icon: <CheckCircle className="w-3.5 h-3.5" />, color: 'text-primary bg-primary/10' },
  Cancelled: { icon: <XCircle className="w-3.5 h-3.5" />, color: 'text-red-400 bg-red-400/10' },
  'No Show': { icon: <AlertTriangle className="w-3.5 h-3.5" />, color: 'text-orange-400 bg-orange-400/10' },
};

export default function BookingsList({ initialFilter = 'Upcoming' }: { initialFilter?: string }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialFilter);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  useEffect(() => { setStatusFilter(initialFilter); }, [initialFilter]);
  const queryClient = useQueryClient();
  const bookingsRead = useQuery(bookingsQuery(statusFilter));
  const bookings: Booking[] = bookingsRead.data?.bookings ?? [];
  const loading = bookingsRead.isPending;
  useEffect(() => { if (bookingsRead.isError) toast.error('Failed to load bookings'); }, [bookingsRead.isError]);

  useEffect(() => {
    if (!selectedBooking) return;
    const h = (e: Event) => { e.preventDefault(); setSelectedBooking(null); fetchBookings(); };
    window.addEventListener('sr-back', h);
    return () => window.removeEventListener('sr-back', h);
  }, [selectedBooking]);

  const fetchBookings = () => { void queryClient.invalidateQueries({ queryKey: ['bookings'] }); };

  const filtered = useMemo(() => {
    if (!search) return bookings;
    const s = search.toLowerCase().trim();
    const digits = s.replace(/[^0-9]/g, '').replace(/^0+/, '');
    return bookings.filter((b) => b.clientName?.toLowerCase().includes(s) || (digits.length >= 2 && (b.phoneNumber ?? '').replace(/[^0-9]/g, '').includes(digits)));
  }, [bookings, search]);

  const nearestId = useMemo(() => {
    const now = Date.now();
    let best: Booking | null = null;
    for (const b of filtered) {
      if (b.status !== 'Upcoming' || !b.sessionStart) continue;
      const t = new Date(b.sessionStart).getTime();
      if (t < now) continue;
      if (!best || t < new Date(best.sessionStart!).getTime()) best = b;
    }
    return best?.id;
  }, [filtered]);

  useEffect(() => {
    if (nearestId && !loading) document.getElementById(`booking-${nearestId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [nearestId, loading]);

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateBooking({ data: { id, status } });
      toast.success(`Status updated to ${status}`);
      fetchBookings();
    } catch { toast.error('Failed to update'); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteBooking({ data: { id } });
      toast.success('Booking deleted');
      setSelectedBooking(null);
      fetchBookings();
    } catch { toast.error('Failed to delete'); }
  };

  if (selectedBooking) {
    return (
      <BookingDetail
        booking={selectedBooking}
        onBack={() => { setSelectedBooking(null); fetchBookings(); }}
        onDelete={handleDelete}
        onStatusChange={handleStatusChange}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input value={search} onChange={(e) => { setSearch(e.target.value); if (e.target.value && statusFilter !== 'all') setStatusFilter('all'); }} placeholder="Search client by name or mobile…" className="pl-9 h-11 bg-black/70 border-primary text-white font-semibold" />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40 bg-muted border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Upcoming">Upcoming</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="Cancelled">Cancelled</SelectItem>
            <SelectItem value="No Show">No Show</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => <div key={i} className="h-20 bg-card rounded-lg animate-pulse border-gold-glow" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p>No bookings found</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((b) => (
            <BookingRow key={b.id} booking={b} nearest={b.id === nearestId} onClick={() => setSelectedBooking(b)} onStatusChange={handleStatusChange} onDelete={handleDelete} />
          ))}
        </div>
      )}
    </div>
  );
}

function BookingRow({ booking, nearest, onClick, onStatusChange, onDelete }: { booking: Booking; nearest?: boolean; onClick: () => void; onStatusChange: (id: string, s: string) => void; onDelete: (id: string) => void }) {
  const cfg = STATUS_CONFIG[booking.status ?? ''] ?? STATUS_CONFIG.Upcoming;
  const sessionDate = booking.sessionStart ? new Date(booking.sessionStart) : null;
  const dateStr = sessionDate ? format(sessionDate, 'd MMM yy') : '—';
  const timeStr = sessionDate ? format(sessionDate, 'HH:mm') : '';

  const isTodayBooking = sessionDate && isToday(sessionDate);
  const minsUntil = sessionDate ? (sessionDate.getTime() - Date.now()) / 60000 : Infinity;
  const isImminent = booking.status === 'Upcoming' && minsUntil >= 0 && minsUntil <= 120;
  const isTodayUpcoming = booking.status === 'Upcoming' && isTodayBooking;

  return (
    <div
      id={`booking-${booking.id}`}
      onClick={onClick}
      className={`rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer transition-colors ${
        nearest
          ? 'nearest-spotlight'
          : isImminent
          ? 'bg-card gold-flash hover:bg-muted/60'
          : isTodayUpcoming
          ? 'bg-card border border-primary/30 hover:bg-muted/60 border-gold-glow'
          : 'bg-card border-gold-glow hover:bg-muted/60'
      }`}
    >
      {nearest && (
        <span className="absolute -top-2.5 left-3 btn-gold text-[10px] px-2 py-0.5 rounded-full">★ NEXT UP</span>
      )}
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          {isImminent && <Zap className="w-4 h-4 text-primary animate-pulse flex-shrink-0" />}
          <p className="font-serif font-bold text-base text-white truncate">{booking.clientName}</p>
          {booking.status === 'Completed' && <CompletedTick />}
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-bold">{booking.completedVisits ?? 0} visit{booking.completedVisits === 1 ? '' : 's'}</span>
          {Number(booking.clientRating ?? 0) !== 0 && <span className={`text-sm ${Number(booking.clientRating) > 0 ? 'text-primary' : 'text-red-500'}`}>{'★'.repeat(Math.abs(Number(booking.clientRating)))}</span>}
          <span className={`ml-auto inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full flex-shrink-0 ${cfg.color}`}>{cfg.icon} {booking.status}</span>
          {isTodayUpcoming && !isImminent && <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/15 text-primary font-semibold">TODAY</span>}
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <span><span className="block text-[9px] uppercase text-muted-foreground">Price</span><b className="text-primary">€{bookedPrice(booking)}</b></span>
          <span><span className="block text-[9px] uppercase text-muted-foreground">Total paid</span><b className="text-white">€{Number(booking.totalPaid ?? 0).toLocaleString('fr-BE')}</b></span>
          <span><span className="block text-[9px] uppercase text-muted-foreground">Date</span><b className={isImminent || isTodayUpcoming ? 'text-primary' : 'text-white'}>{dateStr} · {timeStr}</b></span>
        </div>
        <div className="grid grid-cols-3 gap-2 text-xs">
          <span className="min-w-0"><span className="block text-[9px] uppercase text-muted-foreground">Contact</span>{booking.phoneNumber ? <PhoneLink phone={booking.phoneNumber} icon className="text-emerald-400" /> : '—'}</span>
          <span className="col-span-2 min-w-0"><span className="block text-[9px] uppercase text-muted-foreground">Service</span><span className="text-white truncate block">{serviceName(booking)}</span></span>
        </div>
        <ImportantNote text={booking.importantNotes} compact />
      </div>
      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        {booking.status === 'Upcoming' && (
          <Button size="sm" variant="outline" className="text-xs h-7" onClick={() => { onStatusChange(booking.id, 'Completed'); window.dispatchEvent(new CustomEvent('sr-completed', { detail: booking })); }}>
            Complete
          </Button>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button size="sm" variant="ghost" className="text-destructive h-7 w-7 p-0">
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Booking</AlertDialogTitle>
              <AlertDialogDescription>This will permanently delete {booking.clientName}'s booking.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDelete(booking.id)}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
