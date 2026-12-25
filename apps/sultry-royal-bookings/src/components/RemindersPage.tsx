import { useState } from 'react';
import { Bell, Plus, X, Pencil, Check, Siren, CalendarClock } from 'lucide-react';
import { format } from 'date-fns';

export type R = { id: string; text: string; at: string; done?: boolean; urgent?: boolean; due?: string };
const KEY = 'sr-reminders';
export const loadReminders = (): R[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };

function Item({ r, onChange, onRemove }: { r: R; onChange: (r: R) => void; onRemove: () => void }) {
  const [edit, setEdit] = useState(false);
  // Urgent looks like normal until the last 4 days before its date, then it glows gold with a slow heartbeat.
  const daysLeft = r.due ? (new Date(r.due).getTime() - Date.now()) / 86400000 : Infinity;
  const cls = r.done ? 'border-primary/20 opacity-60' : r.urgent && daysLeft <= 4 ? 'urgent-heart' : 'border-primary/50';
  return (
    <div className={`rounded-lg border-2 p-3 bg-black/60 ${cls}`}>
      <div className="flex items-start gap-2">
        <button onClick={() => onChange({ ...r, done: !r.done })} className={`mt-0.5 w-6 h-6 rounded-full border-2 border-primary flex items-center justify-center flex-shrink-0 ${r.done ? 'bg-primary' : ''}`}>
          {r.done && <Check className="w-4 h-4 text-primary-foreground" strokeWidth={3} />}
        </button>
        {edit ? (
          <div className="flex-1 space-y-2">
            <textarea autoFocus value={r.text} onChange={(e) => onChange({ ...r, text: e.target.value })} rows={2}
              className="w-full bg-transparent border-b border-primary text-white font-semibold outline-none resize-none" />
            <input type="datetime-local" value={r.due ? format(new Date(r.due), "yyyy-MM-dd'T'HH:mm") : ''} onChange={(e) => onChange({ ...r, due: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
              className="w-full rounded-md bg-transparent border-2 border-primary/50 text-white px-2 h-10 font-semibold outline-none [color-scheme:dark]" />
            <button onClick={() => setEdit(false)} className="btn-gold rounded-md px-3 h-8 text-xs font-bold">Done</button>
          </div>
        ) : (
          <p onClick={() => setEdit(true)} className={`flex-1 text-white font-semibold whitespace-pre-wrap ${r.done ? 'line-through' : ''}`}>{r.text}</p>
        )}
        <button onClick={() => onChange({ ...r, urgent: !r.urgent })} className={`text-[10px] px-2 py-0.5 rounded-full border ${r.urgent ? 'border-primary bg-primary/20 text-primary font-bold' : 'border-primary/50 text-primary'}`}>{r.urgent ? 'URGENT' : 'Normal'}</button>
        <button onClick={() => setEdit(true)} className="text-primary p-1"><Pencil className="w-4 h-4" /></button>
        <button onClick={onRemove} className="text-red-400 p-1"><X className="w-4 h-4" /></button>
      </div>
      <p className="text-[11px] text-primary/90 mt-1 pl-8 flex items-center gap-1">
        {r.due ? <><CalendarClock className="w-3 h-3" /> {format(new Date(r.due), 'EEE d MMM yyyy · HH:mm')}</> : <span className="text-primary/60">Added {format(new Date(r.at), 'd MMM · HH:mm')}</span>}
      </p>
    </div>
  );
}

export default function RemindersPage() {
  const [items, setItems] = useState<R[]>(loadReminders);
  const [draft, setDraft] = useState('');
  const [urgent, setUrgent] = useState(false);
  const [due, setDue] = useState('');
  const save = (n: R[]) => { setItems(n); localStorage.setItem(KEY, JSON.stringify(n)); };
  const add = () => {
    if (!draft.trim()) return;
    save([{ id: crypto.randomUUID(), text: draft.trim(), at: new Date().toISOString(), urgent, due: due ? new Date(due).toISOString() : undefined }, ...items]);
    setDraft(''); setDue(''); setUrgent(false);
  };
  const sorted = [...items].sort((a, b) => Number(!!a.done) - Number(!!b.done) || Number(!!b.urgent) - Number(!!a.urgent) || (a.due ?? '9').localeCompare(b.due ?? '9'));

  return (
    <div className="max-w-2xl space-y-4">
      <div className="rounded-lg overflow-hidden">
        <div className="btn-gold px-4 py-2 font-serif text-base flex items-center gap-2"><Bell className="w-5 h-5" /> New reminder</div>
        <div className="bg-black/70 p-3 space-y-2">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="Write what you want to be reminded…"
            className="w-full rounded-md bg-transparent border-2 border-primary/50 text-white placeholder:text-white/60 px-3 h-11 font-semibold outline-none" />
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setUrgent(false)} className={`h-10 rounded-md border-2 text-sm font-bold ${!urgent ? 'border-primary bg-primary/20 text-primary' : 'border-primary/30 text-white/70'}`}>Normal</button>
            <button onClick={() => setUrgent(true)} className={`h-10 rounded-md border-2 text-sm font-bold flex items-center justify-center gap-1 ${urgent ? 'border-primary bg-primary/25 text-primary' : 'border-primary/30 text-white/70'}`}><Siren className="w-4 h-4" /> Urgent</button>
          </div>
          <div className="flex gap-2">
            <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} className="flex-1 rounded-md bg-transparent border-2 border-primary/50 text-white px-3 h-11 font-semibold outline-none [color-scheme:dark]" />
            <button onClick={add} className="btn-gold rounded-md px-4"><Plus className="w-5 h-5" /></button>
          </div>
          <p className="text-[11px] text-white/50">Date & time are optional.</p>
        </div>
      </div>
      {items.length === 0 && <p className="text-center text-primary py-6">No reminders yet</p>}
      <div className="space-y-2">
        {sorted.map((r) => <Item key={r.id} r={r} onChange={(v) => save(items.map((x) => (x.id === r.id ? v : x)))} onRemove={() => save(items.filter((x) => x.id !== r.id))} />)}
      </div>
    </div>
  );
}

/** Urgent reminders due within the next day (or overdue), shown on the dashboard. */
export function UrgentSoon({ onOpen }: { onOpen: () => void }) {
  const list = loadReminders().filter((r) => r.urgent && !r.done && r.due && new Date(r.due).getTime() - Date.now() <= 86400000);
  if (!list.length) return null;
  return (
    <button onClick={onOpen} className="w-full text-left rounded-lg border-2 urgent-heart bg-black/60 p-3 space-y-1">
      <p className="text-xs uppercase tracking-widest text-primary flex items-center gap-1"><Siren className="w-4 h-4" /> Urgent reminders</p>
      {list.map((r) => (
        <div key={r.id} className="flex justify-between gap-2 text-sm text-white">
          <span className="truncate">{r.text}</span>
          <span className="text-primary text-xs flex-shrink-0">{format(new Date(r.due!), 'EEE d MMM HH:mm')}</span>
        </div>
      ))}
    </button>
  );
}
