import { useState } from 'react';
import { createBooking } from '../functions/createBooking.functions';
import { Textarea } from '@project/components/ui/textarea';
import { Button } from '@project/components/ui/button';
import { toast } from 'sonner';
import { Check, Sparkles, Banknote, CreditCard, User, Phone, CalendarClock, Euro, FileText, AlertTriangle, Candy, SplitSquareHorizontal, Pencil, Timer, MapPin } from 'lucide-react';
import { getSettings } from '../lib/services';
import WhatsAppConfirm from './WhatsAppConfirm';
import ClientSearch from './ClientSearch';
import { HandCoins } from 'lucide-react';

export const inputCls = 'w-full h-12 rounded-lg bg-black/70 border-2 border-primary/50 px-4 text-[17px] font-semibold text-white placeholder:text-white/50 placeholder:font-normal outline-none focus:border-primary focus:ring-1 focus:ring-primary [color-scheme:dark]';

export function Field({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-center gap-2 text-sm font-bold text-white mb-2 [&>svg]:text-primary [&>svg]:w-4 [&>svg]:h-4">{icon}{label}</span>
      {children}
    </label>
  );
}

function Section({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-lg overflow-hidden">
      <div className="btn-gold px-4 py-3 flex items-center gap-3 font-serif text-lg">
        <span className="w-7 h-7 rounded-full bg-black/40 text-white text-sm font-sans flex items-center justify-center">{step}</span>{title}
      </div>
      <div className="bg-black/75 backdrop-blur-md border border-primary/30 border-t-0 rounded-b-lg p-4 space-y-4">{children}</div>
    </div>
  );
}

const num = (s: string) => parseFloat(s.replace(',', '.')) || 0;

export default function BookingForm({ onSuccess, prefill }: { onSuccess: () => void; prefill?: Record<string, any> | null }) {
  const p0 = prefill ?? {};
  const base0 = prefill ? (p0.price ?? 0) - (p0.extraService ?? 0) - (p0.candiesPrice ?? 0) : '';
  const known = ['Family Pure Massage', 'Custom', 'Candies'].includes(p0.massageType);
  const [f, setF] = useState({
    clientName: p0.clientName ?? '', phoneNumber: p0.phoneNumber ?? '',
    massageType: 'Custom',
    customName: p0.customServiceName ?? (prefill && !known ? p0.massageType ?? '' : 'Sultry Royal '),
    candiesName: p0.candiesName ?? '', withCandies: !!p0.candiesPrice, tips: '',
    sessionStart: '', notes: p0.notes ?? '', important: p0.importantNotes ?? '', paymentMethod: p0.paymentMethod ?? '',
    price: base0 === '' ? '' : String(base0), candies: p0.candiesPrice ? String(p0.candiesPrice) : '',
    durH: '1', durM: '20', location: p0.location ?? '',
    cash: p0.cashAmount != null ? String(p0.cashAmount) : '', card: p0.cardAmount != null ? String(p0.cardAmount) : '',
  });
  const set = (k: Exclude<keyof typeof f, 'withCandies'>) => (e: { target: { value: string } }) => setF((p) => ({ ...p, [k]: e.target.value }));
  const [saving, setSaving] = useState(false);
  const [created, setCreated] = useState<Record<string, any> | null>(null);

  const [mode, setMode] = useState<'service' | 'candies'>(p0.massageType === 'Candies' ? 'candies' : 'service');
  const onlyCandies = mode === 'candies';
  const isCustom = !onlyCandies;
  const candies = onlyCandies ? 0 : f.withCandies ? num(f.candies) : 0;
  const total = onlyCandies ? num(f.candies) : num(f.price) + candies;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.clientName || !f.phoneNumber || !f.massageType || !f.sessionStart) return toast.error('Please fill in all required fields');
    if (isCustom && (!f.customName.trim() || f.customName.trim() === 'Sultry Royal')) return toast.error('Please enter the service name');
    if (onlyCandies ? !(num(f.candies) > 0) : !(num(f.price) > 0)) return toast.error('Please enter the price');
    if (f.paymentMethod === 'Split' && Math.abs(num(f.cash) + num(f.card) - total) > 0.01) return toast.error(`Cash + card must equal €${total}`);
    setSaving(true);
    try {
      const { booking } = await createBooking({ data: {
        clientName: f.clientName, phoneNumber: f.phoneNumber, massageType: onlyCandies ? 'Candies' : f.massageType,
        customServiceName: isCustom ? f.customName.trim() : f.candiesName.trim() || 'Candies',
        sessionStart: new Date(f.sessionStart).toISOString(),
        notes: f.notes || undefined, importantNotes: f.important || undefined,
        paymentMethod: f.paymentMethod || undefined,
        cashAmount: f.paymentMethod === 'Split' ? num(f.cash) : undefined,
        cardAmount: f.paymentMethod === 'Split' ? num(f.card) : undefined,
        customPrice: onlyCandies ? num(f.candies) : num(f.price),
        location: f.location.trim() || undefined,
        tips: num(f.tips) || undefined,
        candiesPrice: candies || undefined,
        candiesName: onlyCandies || f.withCandies ? f.candiesName.trim() || undefined : undefined,
        durationMinutes: (num(f.durH) * 60 + num(f.durM)) || undefined,
      } });
      toast.success('Booking created');
      setCreated(booking);
    } catch { toast.error('Failed to create booking'); }
    finally { setSaving(false); }
  };

  const chip = (on: boolean) => `flex items-center justify-center gap-2 h-11 rounded-md border text-sm font-extrabold transition-all ${on ? 'border-primary bg-primary/20 text-primary' : 'border-primary/30 bg-black/30 text-white/80'}`;

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-5">
      {prefill && <p className="rounded-lg bg-primary/20 border border-primary/50 px-4 py-2 text-sm text-white">Copied from <b>{p0.clientName}</b>'s previous appointment — just pick the new date & time.</p>}
      <div className="glass-panel theme-fade rounded-lg p-3">
        <ClientSearch onPick={(c) => setF((p) => ({ ...p, clientName: c.clientName, phoneNumber: c.phoneNumber }))} />
      </div>
      <Section step={1} title="Service or candies">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setMode('service')} className={chip(!onlyCandies)}><Sparkles className="w-4 h-4" />Service</button>
          <button type="button" onClick={() => setMode('candies')} className={chip(onlyCandies)}><Candy className="w-4 h-4" />Candies only</button>
        </div>
        {onlyCandies ? (
          <div className="grid grid-cols-2 gap-2">
            <Field icon={<Candy className="w-3.5 h-3.5" />} label="Candies name"><input value={f.candiesName} onChange={set('candiesName')} placeholder="e.g. Chocolates" className={inputCls} /></Field>
            <Field icon={<Euro className="w-3.5 h-3.5" />} label="Candies € *"><input type="number" min={0} inputMode="decimal" value={f.candies} onChange={set('candies')} placeholder="e.g. 50" className={inputCls} /></Field>
          </div>
        ) : (<>
        <Field icon={<Pencil className="w-3.5 h-3.5" />} label="Service name *">
          <input value={f.customName} onChange={set('customName')} placeholder="e.g. Sultry Royal Massage" className={inputCls} />
        </Field>
        <Field icon={<Euro className="w-3.5 h-3.5" />} label="Service price *">
          <input type="number" min={0} inputMode="decimal" value={f.price} onChange={set('price')} placeholder="e.g. 100" className={inputCls} />
        </Field>
        <button type="button" onClick={() => setF((p) => ({ ...p, withCandies: !p.withCandies }))} className={chip(f.withCandies) + ' w-full'}>
          <Candy className="w-4 h-4" />{f.withCandies ? 'Candies added' : '+ Add candies too (optional)'}
        </button>
        {f.withCandies && (
          <div className="grid grid-cols-2 gap-2">
            <Field icon={<Candy className="w-3.5 h-3.5" />} label="Candies name"><input value={f.candiesName} onChange={set('candiesName')} placeholder="e.g. Chocolates" className={inputCls} /></Field>
            <Field icon={<Euro className="w-3.5 h-3.5" />} label="Candies €"><input type="number" min={0} inputMode="decimal" value={f.candies} onChange={set('candies')} placeholder="e.g. 50" className={inputCls} /></Field>
          </div>
        )}
        </>)}
      </Section>

      <Section step={2} title="Client details">
        <Field icon={<User className="w-3.5 h-3.5" />} label="Client name *"><input value={f.clientName} onChange={set('clientName')} placeholder="Full name" className={inputCls} /></Field>
        <Field icon={<Phone className="w-3.5 h-3.5" />} label="Phone number *"><input type="tel" value={f.phoneNumber} onChange={set('phoneNumber')} placeholder="+32 ..." className={inputCls} /></Field>
        <Field icon={<CalendarClock className="w-3.5 h-3.5" />} label="Date & time *"><input type="datetime-local" value={f.sessionStart} onChange={set('sessionStart')} className={inputCls} /></Field>
        <Field icon={<MapPin className="w-3.5 h-3.5" />} label="Address (optional — leave empty for your usual address)">
          <input value={f.location} onChange={set('location')} placeholder={getSettings().address} className={inputCls} />
        </Field>
        <Field icon={<Timer className="w-3.5 h-3.5" />} label="Duration (shows on the confirmation card)">
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={0} inputMode="numeric" value={f.durH} onChange={set('durH')} placeholder="Hours e.g. 1" className={inputCls} />
            <input type="number" min={0} max={59} inputMode="numeric" value={f.durM} onChange={set('durM')} placeholder="Minutes e.g. 20" className={inputCls} />
          </div>
        </Field>
      </Section>

      <Section step={3} title="Payment & notes">
        <div className="grid grid-cols-3 gap-2">
          {[{ v: 'Cash', i: <Banknote className="w-5 h-5" /> }, { v: 'Credit Card', i: <CreditCard className="w-5 h-5" /> }, { v: 'Split', i: <SplitSquareHorizontal className="w-5 h-5" /> }].map((pm) => (
            <button key={pm.v} type="button" onClick={() => setF((p) => ({ ...p, paymentMethod: pm.v, ...(pm.v === 'Split' && !p.cash && !p.card ? { cash: String(total / 2), card: String(total / 2) } : {}) }))} className={chip(f.paymentMethod === pm.v)}>
              {pm.i}<span className="hidden min-[400px]:inline">{pm.v === 'Credit Card' ? 'Card' : pm.v === 'Split' ? 'Half/Half' : pm.v}</span>
            </button>
          ))}
        </div>
        {f.paymentMethod === 'Split' && (
          <div className="grid grid-cols-2 gap-2">
            <Field icon={<Banknote className="w-3.5 h-3.5" />} label="Cash €"><input type="number" inputMode="decimal" value={f.cash} onChange={set('cash')} className={inputCls} /></Field>
            <Field icon={<CreditCard className="w-3.5 h-3.5" />} label="Credit €"><input type="number" inputMode="decimal" value={f.card} onChange={set('card')} className={inputCls} /></Field>
          </div>
        )}
        <Field icon={<HandCoins className="w-3.5 h-3.5" />} label="Tips from client (optional, can be added later)">
          <input type="number" min={0} inputMode="decimal" value={f.tips} onChange={set('tips')} placeholder="€0" className={inputCls} />
        </Field>
        <Field icon={<AlertTriangle className="w-3.5 h-3.5 text-primary" />} label="Important">
          <Textarea value={f.important} onChange={set('important')} placeholder="Allergies, medical, must-know..." rows={2} className="theme-sweep border-2 border-primary/70 text-white text-base font-semibold placeholder:text-white/60 placeholder:font-normal resize-none" />
        </Field>
        <Field icon={<FileText className="w-3.5 h-3.5" />} label="Notes">
          <Textarea value={f.notes} onChange={set('notes')} placeholder="Special requests..." rows={2} className="bg-black/70 border-2 border-primary/50 text-white text-base font-semibold placeholder:text-white/50 placeholder:font-normal resize-none" />
        </Field>
      </Section>

      {f.massageType && (
        <div className="glass-panel rounded-lg px-4 py-3 flex items-center justify-between">
          <span className="flex items-center gap-2 text-white font-extrabold"><Sparkles className="w-4 h-4 text-primary" />Total</span>
          <span className="font-serif font-extrabold text-primary text-2xl">€{total}</span>
        </div>
      )}

      <Button type="submit" disabled={saving} className="w-full h-12 text-base font-extrabold btn-gold">{saving ? 'Creating...' : 'Create Booking'}</Button>
      <WhatsAppConfirm booking={created} open={!!created} onClose={() => { setCreated(null); onSuccess(); }} />
    </form>
  );
}
