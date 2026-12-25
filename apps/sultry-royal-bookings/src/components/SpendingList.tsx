import { useState } from 'react';
import { Plus, X, Wallet, Pencil, Lock } from 'lucide-react';
import { toast } from 'sonner';
import { format, startOfWeek, addDays } from 'date-fns';

type Item = { desc: string; amount: number; addedAt?: string };
const KEY = 'sr-spending-list';

function load(): Item[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
export const loadSpending = load;

/** An entry can be edited only while its week (Mon–Sun) is still running. */
const editable = (it: Item) => !it.addedAt || addDays(startOfWeek(new Date(it.addedAt), { weekStartsOn: 1 }), 7) > new Date();

function SpendRow({ item, small, onChange, onRemove }: { item: Item; small?: boolean; onChange: (i: Item) => void; onRemove: () => void }) {
  const [editing, setEditing] = useState(false);
  const can = editable(item);
  return (
    <div className={`grid grid-cols-[1fr_5.5rem_auto] items-center px-3 gap-2 ${small ? 'py-1' : 'py-2'}`}>
      <div className="min-w-0">
        {editing && can ? (
          <input autoFocus value={item.desc} onChange={(e) => onChange({ ...item, desc: e.target.value })}
            onBlur={() => setEditing(false)} onKeyDown={(e) => e.key === 'Enter' && setEditing(false)}
            className="w-full bg-transparent border-b border-primary/50 text-sm font-semibold text-white outline-none" />
        ) : (
          <p className={`truncate font-semibold text-white ${small ? 'text-xs' : 'text-sm'}`} onClick={() => can && setEditing(true)}>{item.desc}</p>
        )}
        <p className="text-[10px] text-muted-foreground">{item.addedAt ? format(new Date(item.addedAt), 'EEE d MMM · HH:mm') : '—'}</p>
      </div>
      {can ? (
        <input value={item.amount} inputMode="decimal" onChange={(e) => onChange({ ...item, amount: parseFloat(e.target.value) || 0 })}
          className="bg-transparent text-sm font-bold text-primary outline-none text-right" />
      ) : <span className={`text-right font-bold text-primary ${small ? 'text-xs' : 'text-sm'}`}>€{item.amount}</span>}
      <div className="flex items-center gap-1 w-10 justify-end">
        {can ? (
          <>
            <button onClick={() => setEditing(true)} className="text-muted-foreground hover:text-primary"><Pencil className="w-3.5 h-3.5" /></button>
            <button onClick={onRemove} className="text-muted-foreground hover:text-destructive"><X className="w-4 h-4" /></button>
          </>
        ) : <Lock className="w-3 h-3 text-primary/50" />}
      </div>
    </div>
  );
}

export default function SpendingList() {
  const [items, setItems] = useState<Item[]>(load);
  const [desc, setDesc] = useState('');
  const [amount, setAmount] = useState('');

  const save = (next: Item[]) => { setItems(next); localStorage.setItem(KEY, JSON.stringify(next)); };
  const add = () => {
    const n = parseFloat(amount.replace(',', '.'));
    if (!desc.trim() || !(n > 0)) { toast.error('Enter a description and an amount'); return; }
    save([...items, { desc: desc.trim(), amount: n, addedAt: new Date().toISOString() }]);
    setDesc(''); setAmount('');
  };

  // Group by month, newest first
  const thisMonth = format(new Date(), 'yyyy-MM');
  const groups = new Map<string, { it: Item; i: number }[]>();
  items.forEach((it, i) => {
    const k = it.addedAt ? format(new Date(it.addedAt), 'yyyy-MM') : 'older';
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k)!.push({ it, i });
  });
  const months = [...groups.keys()].sort().reverse();
  if (!months.includes(thisMonth)) months.unshift(thisMonth);

  return (
    <div className="max-w-2xl space-y-4">
      <div className="rounded-lg overflow-hidden">
        <div className="btn-gold px-4 py-2 font-serif text-base flex items-center gap-2"><Wallet className="w-5 h-5" /> Add spending</div>
        <div className="p-3 grid grid-cols-[1fr_6rem_auto] gap-2 bg-black/60">
          <input value={desc} onChange={(e) => setDesc(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder="What did you spend on?" className="rounded-md bg-transparent border border-primary/40 text-white placeholder:text-white/50 px-3 h-10 text-sm font-semibold outline-none" />
          <input value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()}
            inputMode="decimal" placeholder="€" className="rounded-md bg-transparent border border-primary/40 text-white placeholder:text-white/50 px-3 h-10 text-sm font-semibold outline-none text-right" />
          <button onClick={add} className="btn-gold rounded-md px-3"><Plus className="w-5 h-5" /></button>
        </div>
      </div>

      {months.map((m) => {
        const rows = (groups.get(m) ?? []).slice().reverse();
        const current = m === thisMonth;
        const total = rows.reduce((s, r) => s + r.it.amount, 0);
        const label = m === 'older' ? 'Older' : format(new Date(m + '-01T00:00:00'), 'MMMM yyyy');
        return (
          <div key={m} className={`glass-panel rounded-lg overflow-hidden ${current ? '' : 'opacity-85'}`}>
            <div className={`flex justify-between items-center px-3 ${current ? 'py-2.5 bg-primary/20' : 'py-1.5 bg-primary/10'}`}>
              <span className={`font-serif font-extrabold ${current ? 'text-lg text-white' : 'text-sm text-white/80'}`}>{label}</span>
              <span className={`font-serif font-extrabold text-primary ${current ? 'text-lg' : 'text-sm'}`}>€{total.toFixed(2)}</span>
            </div>
            <div className="divide-y divide-primary/20">
              {rows.length === 0 && <p className="px-4 py-4 text-center text-sm text-muted-foreground">Nothing spent this month yet</p>}
              {rows.map(({ it, i }) => (
                <SpendRow key={i} item={it} small={!current}
                  onChange={(v) => save(items.map((x, j) => (j === i ? v : x)))}
                  onRemove={() => save(items.filter((_, j) => j !== i))} />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
