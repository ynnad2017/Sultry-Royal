import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { format } from 'date-fns';
import { updateBooking } from '../functions/updateBooking.functions';
import { Input } from '@project/components/ui/input';
import { Label } from '@project/components/ui/label';
import { Button } from '@project/components/ui/button';
import { Textarea } from '@project/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@project/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@project/components/ui/alert-dialog';
import { toast } from 'sonner';
import { ArrowLeft, MessageCircle, Calendar, FileText, Euro, Hash, Trash2, Pencil, X, Send, Copy, Repeat } from 'lucide-react';
import { confirmationText } from '../lib/services';
import { serviceName, bookedPrice, paymentLabel, firstName, getSettings } from '../lib/services';
import PhoneLink from './PhoneLink';
import { MapPin } from 'lucide-react';
import WhatsAppConfirm from './WhatsAppConfirm';
import ClientReminder from './ClientReminder';
import { whatsappLink as wa } from '../lib/whatsapp';
import { Image as ImageIcon, BellRing, Heart } from 'lucide-react';
import { ImportantNote, CompletedTick } from './BookingBits';
import { SRLogo } from './SRLogo';
import RatingStars from './RatingStars';
import SpaPassDialog from './SpaPassDialog';
import FreeSessionDialog from './FreeSessionDialog';

interface Props {
  booking: Record<string, any>;
  onBack: () => void;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
}

const n = (s: string) => parseFloat(String(s).replace(',', '.')) || 0;

export default function BookingDetail({ booking, onBack, onDelete, onStatusChange }: Props) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [passFor, setPassFor] = useState<Record<string, any> | null>(null);
  const extra = booking.extraService ?? 0, candies = booking.candiesPrice ?? 0;
  const [f, setF] = useState({
    clientName: booking.clientName ?? '', phoneNumber: booking.phoneNumber ?? '', massageType: booking.massageType ?? '',
    customName: booking.customServiceName || (booking.massageType !== 'Custom' ? booking.massageType ?? '' : ''), base: String((booking.price ?? 0) - extra - candies), extra: String(extra), candies: String(candies),
    sessionStart: booking.sessionStart ? toLocal(booking.sessionStart) : '', paymentMethod: booking.paymentMethod ?? '',
    tips: String(booking.tips ?? ''), nationality: booking.nationality ?? '', candiesName: booking.candiesName ?? '',
    cash: String(booking.cashAmount ?? ''), card: String(booking.cardAmount ?? ''), notes: booking.notes ?? '', important: booking.importantNotes ?? '', location: booking.location ?? '',
    ...durParts(booking),
  });

  const handleSave = async (then?: 'card' | 'thanks') => {
    setSaving(true);
    try {
      await updateBooking({ data: {
        id: booking.id, clientName: f.clientName, phoneNumber: f.phoneNumber, massageType: 'Custom',
        customServiceName: f.customName,
        basePrice: n(f.base), extraService: n(f.extra), candiesPrice: n(f.candies),
        sessionStart: f.sessionStart ? new Date(f.sessionStart).toISOString() : undefined,
        paymentMethod: f.paymentMethod || undefined,
        cashAmount: f.paymentMethod === 'Split' ? n(f.cash) : undefined,
        cardAmount: f.paymentMethod === 'Split' ? n(f.card) : undefined,
        notes: f.notes, importantNotes: f.important, location: f.location,
        tips: n(f.tips), candiesName: f.candiesName,
        durationMinutes: n(f.durH) * 60 + n(f.durM) || undefined,
      } });
      toast.success('Booking updated');
      const updated = { ...booking, clientName: f.clientName, phoneNumber: f.phoneNumber, massageType: 'Custom', customServiceName: f.customName,
        price: n(f.base) + n(f.extra) + n(f.candies), bookedPrice: n(f.base) + n(f.extra) + n(f.candies), sessionStart: f.sessionStart ? new Date(f.sessionStart).toISOString() : booking.sessionStart, location: f.location, tips: n(f.tips), nationality: f.nationality, sessionEnd: f.sessionStart ? new Date(new Date(f.sessionStart).getTime() + (n(f.durH) * 60 + n(f.durM)) * 60000).toISOString() : booking.sessionEnd };
      if (then === 'card') setPassFor(updated);
      if (then === 'thanks') window.dispatchEvent(new CustomEvent('sr-thankyou', { detail: updated }));
      if (!then) onBack(); else setEditing(false);
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  return (
    <div className="max-w-2xl space-y-4">
      <button onClick={onBack} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="w-4 h-4" /> Back</button>
      <ImportantNote text={booking.importantNotes} />
      {Number(booking.completedVisits ?? 0) >= 3 && (
        <div className="vip-loyal rounded-lg px-4 py-2 text-sm text-white">👑 Loyal client — <b>{booking.completedVisits} visits</b>. Give {firstName(booking.clientName)} a special thank-you!</div>
      )}
      <div className="grid grid-cols-2 gap-2">
        <Button className="btn-gold gap-1.5" onClick={() => window.dispatchEvent(new CustomEvent('sr-rebook', { detail: booking }))}><Repeat className="w-4 h-4" /> Book again</Button>
        <SpaPassDialog booking={booking} />
        <FreeSessionDialog booking={booking} />
        <ClientReminder booking={booking} />
        <Button className="btn-gold gap-1.5" onClick={() => navigator.clipboard.writeText(confirmationText(booking)).then(() => toast.success('Details copied'), () => toast.error('Could not copy'))}><Copy className="w-4 h-4" /> Copy details</Button>
        <Button className="btn-gold gap-1.5 col-span-2" onClick={() => window.dispatchEvent(new CustomEvent('sr-thankyou', { detail: booking }))}><Heart className="w-4 h-4" /> VIP Gratitude Card</Button>
      </div>
      <div className="theme-fade rounded-lg p-5 space-y-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-shrink-0"><SRLogo size="sm" animated /></div>
          <div className="min-w-0 flex-1">
            {editing ? <Input value={f.clientName} onChange={(e) => setF({ ...f, clientName: e.target.value })} className="font-serif text-xl font-bold h-9" />
              : <h2 className="font-serif text-xl font-bold flex items-center gap-2">{booking.clientName}{booking.status === 'Completed' && <CompletedTick size="md" />}</h2>}
            <p className="text-sm text-muted-foreground mt-0.5">{serviceName(booking)}</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <p className="text-[10px] uppercase text-muted-foreground">Booked</p>
              <span className="font-serif font-bold text-primary text-xl">€{bookedPrice(booking)}</span>
              <p className="text-[10px] uppercase text-muted-foreground mt-1">Total paid</p>
              <span className="font-serif font-bold text-white text-base">€{Number(booking.totalPaid ?? 0).toLocaleString('fr-BE')}</span>
            </div>
            {editing ? <Button size="sm" variant="ghost" className="h-7 w-7 p-0" onClick={() => setEditing(false)}><X className="w-4 h-4" /></Button>
              : <Button size="sm" variant="outline" className="text-xs gap-1 h-7" onClick={() => setEditing(true)}><Pencil className="w-3 h-3" /> Edit all</Button>}
          </div>
        </div>

        {editing ? <EditForm f={f} setF={setF} current={booking.massageType} /> : <ReadOnly booking={booking} onStatusChange={onStatusChange} />}

        <div className="flex justify-between gap-2 pt-2 border-t border-border">
          {editing ? <div className="flex flex-wrap gap-1.5">
              <Button onClick={() => handleSave()} disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
              <Button className="btn-gold gap-1" disabled={saving} onClick={() => handleSave('card')}><ImageIcon className="w-4 h-4" /> Save & send card</Button>
              <Button className="btn-gold gap-1" disabled={saving} onClick={() => handleSave('thanks')}><Heart className="w-4 h-4" /> Save & thank you</Button>
            </div>
            : <Button variant="outline" className="gap-1.5 text-emerald-400" onClick={() => setSendOpen(true)}><Send className="w-4 h-4" /> Send to my WhatsApp</Button>}
          <AlertDialog>
            <AlertDialogTrigger asChild><Button variant="ghost" className="text-destructive gap-1.5"><Trash2 className="w-4 h-4" /> Delete</Button></AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader><AlertDialogTitle>Delete this booking?</AlertDialogTitle><AlertDialogDescription>This will permanently remove {booking.clientName}'s appointment.</AlertDialogDescription></AlertDialogHeader>
              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => onDelete(booking.id)}>Delete</AlertDialogAction></AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
      {passFor && <SpaPassDialog booking={passFor} open onOpenChange={(o) => !o && setPassFor(null)} />}
      <WhatsAppConfirm booking={booking} open={sendOpen} onClose={() => setSendOpen(false)} />
    </div>
  );
}

function ReadOnly({ booking, onStatusChange }: { booking: Record<string, any>; onStatusChange: (id: string, s: string) => void }) {
  const start = booking.sessionStart ? format(new Date(booking.sessionStart), 'EEEE, MMMM d, yyyy · HH:mm') : '—';
  const extra = booking.extraService ?? 0, candies = booking.candiesPrice ?? 0;
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
        <Row icon={<Calendar className="w-4 h-4" />} label="Session" value={start} />
        <Row icon={<MessageCircle className="w-4 h-4 text-emerald-400" />} label="WhatsApp">
          {booking.phoneNumber ? <PhoneLink phone={booking.phoneNumber} className="font-medium text-emerald-400" /> : '—'}
        </Row>
        <Row icon={<Hash className="w-4 h-4" />} label="Completed Visits" value={booking.completedVisits ?? 0} />
        {<Row icon={<Euro className="w-4 h-4" />} label="Total paid by client (all visits)" value={`€${Number(booking.totalPaid ?? 0).toLocaleString('fr-BE')}`} />}
        <div className="sm:col-span-2"><RatingStars booking={booking} /></div>
        <TipsRow booking={booking} />
        <Row icon={<Euro className="w-4 h-4" />} label="Payment" value={paymentLabel(booking)} />
        <Row icon={<MapPin className="w-4 h-4" />} label="Address" value={booking.location || getSettings().address} />
        <div className="sm:col-span-2 bg-primary/10 border border-primary/30 rounded-md p-3 space-y-1 text-xs text-muted-foreground">
          <div className="flex justify-between"><span>Service</span><span>€{(booking.price ?? 0) - extra - candies}</span></div>
                    {candies > 0 && <div className="flex justify-between"><span>{booking.candiesName || 'Candies'}</span><span>+€{candies}</span></div>}
          {Number(booking.price ?? 0) !== bookedPrice(booking) && <div className="flex justify-between"><span>Current total</span><span>€{booking.price}</span></div>}
          <div className="flex justify-between pt-1 border-t border-primary/20"><span className="uppercase tracking-wider text-foreground">Booked price</span><span className="font-serif font-bold text-primary text-lg">€{bookedPrice(booking)}</span></div>
        </div>
        <Row icon={<Euro className="w-4 h-4" />} label="Status">
          <Select value={booking.status ?? 'Upcoming'} onValueChange={(v) => { onStatusChange(booking.id, v); if (v === 'Completed') window.dispatchEvent(new CustomEvent('sr-completed', { detail: booking })); }}>
            <SelectTrigger className="h-8 text-xs w-32"><SelectValue /></SelectTrigger>
            <SelectContent>{['Upcoming', 'Completed', 'Cancelled', 'No Show'].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Row>
      </div>
      {booking.notes && (
        <div>
          <div className="flex items-center gap-2 text-muted-foreground mb-1"><FileText className="w-4 h-4 text-primary" /><span className="text-xs uppercase tracking-wider">Notes</span></div>
          <p className="text-sm bg-muted/50 p-3 rounded-md whitespace-pre-wrap">{booking.notes}</p>
        </div>
      )}
    </>
  );
}

function EditForm({ f, setF, current }: { f: Record<string, string>; setF: (v: any) => void; current: string }) {
  const field = (k: string, label: string, type = 'text') => (
    <div><Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      <Input type={type} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} className="mt-1" /></div>
  );
  return (
    <div className="space-y-3">
      {field('phoneNumber', 'Phone Number', 'tel')}
      {field('customName', 'Service name')}
      <div className="grid grid-cols-2 gap-2">{field('base', 'Price €', 'number')}{field('tips', 'Tips €', 'number')}</div>
      <div className="grid grid-cols-2 gap-2">{field('candiesName', 'Candies name')}{field('candies', 'Candies €', 'number')}</div>
      {field('sessionStart', 'Session Start', 'datetime-local')}
      <div className="grid grid-cols-2 gap-2">{field('durH', 'Duration hours', 'number')}{field('durM', 'Duration minutes', 'number')}</div>
      {field('location', 'Address (leave empty for usual)')}
      <div><Label className="text-xs uppercase tracking-wider text-muted-foreground">Payment</Label>
        <div className="grid grid-cols-3 gap-2 mt-1">
          {['Cash', 'Credit Card', 'Split'].map((p) => (
            <button key={p} type="button" onClick={() => setF({ ...f, paymentMethod: p })}
              className={`py-2 rounded-md border text-xs font-medium ${f.paymentMethod === p ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{p === 'Split' ? 'Half / Half' : p}</button>
          ))}
        </div>
      </div>
      {f.paymentMethod === 'Split' && <div className="grid grid-cols-2 gap-2">{field('cash', 'Cash €', 'number')}{field('card', 'Credit €', 'number')}</div>}
      <div><Label className="text-xs uppercase tracking-wider text-red-400">Important</Label>
        <Textarea value={f.important} onChange={(e) => setF({ ...f, important: e.target.value })} rows={2} className="mt-1 border-red-500/50 resize-none" /></div>
      <div><Label className="text-xs uppercase tracking-wider text-muted-foreground">Notes</Label>
        <Textarea value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} rows={3} className="mt-1 resize-none" /></div>
    </div>
  );
}

function Row({ icon, label, value, children }: { icon: React.ReactNode; label: string; value?: string | number; children?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-primary mt-0.5">{icon}</span>
      <div><p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>{children ?? <p className="font-medium mt-0.5">{value}</p>}</div>
    </div>
  );
}

function toLocal(iso: string) {
  const d = new Date(iso);
  const p = (x: number) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function TipsRow({ booking }: { booking: Record<string, any> }) {
  const qc = useQueryClient();
  const [v, setV] = useState(String(booking.tips ?? ''));
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    try { await updateBooking({ data: { id: booking.id, tips: n(v) } }); booking.tips = n(v); toast.success('Tips saved'); void qc.invalidateQueries({ queryKey: ['bookings'] }); }
    catch { toast.error('Could not save tips'); } finally { setBusy(false); }
  };
  return (
    <Row icon={<Euro className="w-4 h-4 text-pink-400" />} label="Tips">
      <div className="flex gap-1.5 mt-0.5">
        <Input type="number" inputMode="decimal" value={v} onChange={(e) => setV(e.target.value)} placeholder="€0" className="h-8 w-24" />
        <Button size="sm" className="h-8 btn-gold" disabled={busy} onClick={save}>{busy ? '…' : 'Save'}</Button>
      </div>
    </Row>
  );
}

function durParts(b: Record<string, any>) {
  let mins = 80;
  if (b.sessionStart && b.sessionEnd) mins = Math.round((new Date(b.sessionEnd).getTime() - new Date(b.sessionStart).getTime()) / 60000);
  else if (b.durationHours) mins = Math.round(Number(b.durationHours) * 60);
  if (mins <= 0) mins = 80;
  return { durH: String(Math.floor(mins / 60)), durM: String(mins % 60) };
}
