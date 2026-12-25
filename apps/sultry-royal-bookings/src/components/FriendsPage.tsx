import { useState } from 'react';
import { format } from 'date-fns';
import { ArrowUpToLine, Plus, X, Pencil, Check, HandCoins } from 'lucide-react';

type Row = { id: string; name: string; description: string; price: number; createdAt: string };
const KEY = 'sr-friends-borrowing';
const clean = (s: string) => (s ?? '').replace(/€/g, '');
const load = (): Row[] => { try { return (JSON.parse(localStorage.getItem(KEY) || '[]') as Row[]).map((r) => ({ ...r, description: clean(r.description) })); } catch { return []; } };
const eur = (n: number) => `€${n.toLocaleString('fr-BE')}`;
const cls = 'w-full rounded-md bg-black/70 border-2 border-primary/50 px-3 h-10 text-white font-semibold outline-none focus:border-primary placeholder:text-white/50 placeholder:font-normal';

function Entry({ r, onSave, onTop, onRemove }: { r: Row; onSave: (r: Row) => void; onTop: () => void; onRemove: () => void }) {
  const [edit, setEdit] = useState(false);
  const [d, setD] = useState({ name: r.name, description: r.description, price: String(r.price) });
  const done = () => { onSave({ ...r, name: d.name.trim() || r.name, description: clean(d.description).trim(), price: parseFloat(d.price.replace(',', '.')) || 0 }); setEdit(false); };
  if (edit) return (
    <div className="rounded-xl border-2 border-primary bg-black/80 p-3 space-y-2">
      <div className="grid grid-cols-[1fr_100px] gap-2">
        <input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} className={cls} />
        <input value={d.price} onChange={(e) => setD({ ...d, price: e.target.value })} inputMode="decimal" className={cls} />
      </div>
      <textarea value={d.description} onChange={(e) => setD({ ...d, description: e.target.value })} rows={3} placeholder="What for?" className={cls + ' h-auto py-2'} />
      <button onClick={done} className="btn-gold rounded-md h-9 px-4 text-sm font-bold flex items-center gap-1"><Check className="w-4 h-4" /> Save</button>
    </div>
  );
  return (
    <div className="rounded-xl border border-primary/50 bg-black/75 p-3">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/50 to-black border border-primary flex items-center justify-center font-serif font-black text-primary flex-shrink-0">{r.name.charAt(0).toUpperCase()}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-serif font-bold text-white text-base break-words">{r.name}</p>
            <p className="font-serif font-black text-primary text-lg whitespace-nowrap">{eur(r.price)}</p>
          </div>
          {r.description && <p className="text-sm text-white/85 whitespace-pre-wrap break-words mt-0.5">{r.description}</p>}
          <div className="flex items-center justify-between mt-2">
            <span className="text-[11px] text-white/50">{format(new Date(r.createdAt), 'd MMM yyyy')}</span>
            <div className="flex items-center gap-3 text-primary">
              <button onClick={onTop} title="Move to top"><ArrowUpToLine className="w-4 h-4" /></button>
              <button onClick={() => setEdit(true)} title="Edit"><Pencil className="w-4 h-4" /></button>
              <button onClick={onRemove} className="text-red-400" title="Remove"><X className="w-4 h-4" /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Money lent to friends: a clean card per loan, editable anytime. */
export default function FriendsPage() {
  const [rows, setRows] = useState<Row[]>(load);
  const [name, setName] = useState(''); const [desc, setDesc] = useState(''); const [price, setPrice] = useState('');
  const save = (n: Row[]) => { setRows(n); localStorage.setItem(KEY, JSON.stringify(n)); };
  const add = () => {
    if (!name.trim()) return;
    save([{ id: crypto.randomUUID(), name: name.trim(), description: clean(desc).trim(), price: parseFloat(price.replace(',', '.')) || 0, createdAt: new Date().toISOString() }, ...rows]);
    setName(''); setDesc(''); setPrice('');
  };
  const total = rows.reduce((a, r) => a + r.price, 0);
  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="rounded-2xl border-2 border-primary bg-gradient-to-br from-primary/25 to-black/80 p-4 text-center theme-fade">
        <p className="text-[11px] uppercase tracking-[0.3em] text-white/80 flex items-center justify-center gap-1"><HandCoins className="w-4 h-4 text-primary" /> Friends owe me</p>
        <p className="font-serif text-4xl font-black text-primary mt-1">{eur(total)}</p>
        <p className="text-xs text-white/60">{rows.length} {rows.length === 1 ? 'loan' : 'loans'}</p>
      </div>
      <div className="glass-panel rounded-xl p-3 bg-black/60 space-y-2">
        <div className="grid grid-cols-[1fr_100px] gap-2">
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Friend's name" className={cls} />
          <input value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" placeholder="Amount €" className={cls} />
        </div>
        <div className="flex gap-2">
          <input value={desc} onChange={(e) => setDesc(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder="What for? (e.g. internet payment)" className={cls + ' flex-1'} />
          <button onClick={add} className="btn-gold rounded-md px-4"><Plus className="w-5 h-5" /></button>
        </div>
      </div>
      {rows.length === 0 && <p className="text-center text-primary py-6">Nothing lent yet</p>}
      <div className="space-y-2">
        {rows.map((r, i) => (
          <Entry key={r.id} r={r} onSave={(v) => save(rows.map((x) => (x.id === r.id ? v : x)))} onRemove={() => save(rows.filter((x) => x.id !== r.id))}
            onTop={() => { const n = [...rows]; n.splice(i, 1); save([r, ...n]); }} />
        ))}
      </div>
    </div>
  );
}
