import { useState } from 'react';
import { format, differenceInCalendarDays, setYear, addYears, parse, getDaysInMonth } from 'date-fns';
import { Cake, Plus, X } from 'lucide-react';

type B = { id: string; name: string; description: string; dob: string };
const KEY = 'sr-birthdays';
const load = (): B[] => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; } };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const nextIn = (dob: string) => {
  const d = parse(dob, 'yyyy-MM-dd', new Date()), today = new Date(); today.setHours(0, 0, 0, 0);
  let next = setYear(d, today.getFullYear());
  if (next < today) next = addYears(next, 1);
  const turns = next.getFullYear() - d.getFullYear();
  return { days: differenceInCalendarDays(next, today), turns, now: differenceInCalendarDays(next, today) === 0 ? turns : turns - 1 };
};

/** Friends' birthdays, soonest first: age now, countdown, and a candle when it's within a week. */
export default function BirthdaysPage() {
  const [rows, setRows] = useState<B[]>(load);
  const [name, setName] = useState(''); const [desc, setDesc] = useState('');
  const [y, setY] = useState(''); const [m, setM] = useState(''); const [d, setD] = useState('');
  const save = (n: B[]) => { setRows(n); localStorage.setItem(KEY, JSON.stringify(n)); };
  const thisYear = new Date().getFullYear();
  const maxDay = y && m ? getDaysInMonth(new Date(+y, +m - 1)) : 31;
  const add = () => {
    if (!name.trim() || !y || !m || !d) return;
    save([...rows, { id: crypto.randomUUID(), name: name.trim(), description: desc.trim(), dob: `${y}-${m.padStart(2, '0')}-${String(Math.min(+d, maxDay)).padStart(2, '0')}` }]);
    setName(''); setDesc(''); setY(''); setM(''); setD('');
  };
  const sorted = [...rows].sort((a, b) => nextIn(a.dob).days - nextIn(b.dob).days);
  const cls = 'w-full rounded-md bg-black/70 border-2 border-primary/50 px-2 h-10 text-white font-semibold outline-none focus:border-primary placeholder:text-white/50 placeholder:font-normal';
  return (
    <div className="max-w-2xl space-y-4">
      <div className="glass-panel rounded-xl p-3 bg-black/60 space-y-2">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Friend's name" className={cls} />
        <input value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Description (e.g. loves perfume)" className={cls} />
        <div className="grid grid-cols-[1fr_1.4fr_0.9fr_auto] gap-2">
          <select value={y} onChange={(e) => setY(e.target.value)} className={cls}><option value="">Year</option>{Array.from({ length: 100 }, (_, i) => thisYear - i).map((v) => <option key={v} value={v}>{v}</option>)}</select>
          <select value={m} onChange={(e) => setM(e.target.value)} disabled={!y} className={cls}><option value="">Month</option>{MONTHS.map((v, i) => <option key={v} value={i + 1}>{v}</option>)}</select>
          <select value={d} onChange={(e) => setD(e.target.value)} disabled={!m} className={cls}><option value="">Day</option>{Array.from({ length: maxDay }, (_, i) => i + 1).map((v) => <option key={v} value={v}>{v}</option>)}</select>
          <button onClick={add} className="btn-gold rounded-md px-3"><Plus className="w-5 h-5" /></button>
        </div>
        {y && m && d && <p className="text-xs text-primary text-center">Age now: <b>{nextIn(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`).now}</b></p>}
      </div>
      {sorted.length === 0 && <p className="text-center text-primary py-6">No birthdays yet 🎂</p>}
      {sorted.map((b) => {
        const { days, turns, now } = nextIn(b.dob);
        const soon = days <= 7;
        return (
          <div key={b.id} className={`rounded-2xl bg-black/75 border-2 p-3 flex items-center gap-3 ${soon ? 'bday-soon' : 'border-primary/60'}`}>
            <span className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-primary/40 to-black border border-primary text-2xl flex-shrink-0">
              {soon ? <span className="candle-flame">🕯️</span> : <Cake className="w-5 h-5 gold-icon" />}
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-serif font-bold text-white">{b.name} <span className="text-primary text-sm font-sans">· {now} yrs</span></p>
              {b.description && <p className="text-xs text-white/75">{b.description}</p>}
              <p className="text-[11px] text-primary">{format(parse(b.dob, 'yyyy-MM-dd', new Date()), 'd MMMM yyyy')} · turns {turns}</p>
            </div>
            <span className="text-center rounded-xl border-2 border-primary bg-primary/15 px-2 py-1">
              <span className="block font-serif text-lg font-bold text-primary leading-none">{days === 0 ? '🎉' : days}</span>
              <span className="text-[9px] uppercase text-white/80">{days === 0 ? 'today' : days === 1 ? 'day' : 'days'}</span>
            </span>
            <button onClick={() => save(rows.filter((x) => x.id !== b.id))} className="text-red-400"><X className="w-4 h-4" /></button>
          </div>
        );
      })}
    </div>
  );
}
