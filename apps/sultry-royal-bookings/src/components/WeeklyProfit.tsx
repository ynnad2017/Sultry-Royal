import { useState } from 'react';
import { format, addDays } from 'date-fns';
import { Crown } from 'lucide-react';

type Week = { weekStart: string; total: number; cash?: number; card?: number; tips?: number };

export default function WeeklyProfit({ weeks }: { weeks: Week[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? weeks : weeks.slice(0, 8);
  const eur = (v: number) => `€${Math.round(v).toLocaleString('fr-BE')}`;
  const total = weeks.reduce((a, w) => a + w.total + (w.tips ?? 0), 0);

  return (
    <div className="vip-table rounded-xl overflow-hidden border-2 border-primary/60">
      <div className="px-4 py-5 text-center bg-gradient-to-b from-primary/25 to-transparent border-b-2 border-primary/60">
        <Crown className="w-9 h-9 mx-auto text-primary" strokeWidth={2.5} fill="currentColor" />
        <p className="font-serif italic text-xl font-black tracking-[0.2em] text-gold-gradient mt-1">TOTAL PROFIT</p>
        <p className="profit-pink font-serif text-5xl font-black mt-2">{eur(total)}</p>
        <p className="text-xs text-primary mt-2">1% to give to those in need: <b>{eur(total * 0.01)}</b></p>
      </div>
      <table className="w-full text-sm table-fixed">
        <thead>
          <tr className="text-[9px] uppercase tracking-wider text-primary bg-black/70">
            <th className="w-[24%] text-left px-2 py-2.5 font-bold border-r border-primary/20">Week</th>
            <th className="text-right px-2 py-2.5 font-bold border-r border-primary/20">Cash</th>
            <th className="text-right px-2 py-2.5 font-bold border-r border-primary/20">Credit</th>
            <th className="text-right px-2 py-2.5 font-bold border-r border-primary/20">Tips</th>
            <th className="text-right px-2 py-2.5 font-bold border-r border-primary/20">Total</th>
            <th className="text-right px-2 py-2.5 font-bold text-primary">Sadaqa</th>
          </tr>
        </thead>
        <tbody>
          {shown.length === 0 && <tr><td colSpan={6} className="text-center text-primary py-6">No completed appointments yet</td></tr>}
          {shown.map((r, i) => {
            const d = new Date(r.weekStart + 'T00:00:00');
            return (
              <tr key={r.weekStart} className={`border-t border-primary/25 ${i % 2 ? 'bg-black/50' : 'bg-primary/10'}`}>
                <td className="px-2 py-3 text-white text-[11px] leading-tight border-r border-primary/15">{format(d, 'd MMM')}<br />{format(addDays(d, 6), 'd MMM')}</td>
                <td className="px-2 py-3 text-right text-white border-r border-primary/15">{eur(r.cash ?? 0)}</td>
                <td className="px-2 py-3 text-right text-white border-r border-primary/15">{eur(r.card ?? 0)}</td>
                <td className="px-2 py-3 text-right text-primary border-r border-primary/15">{eur(r.tips ?? 0)}</td>
                <td className="px-2 py-3 text-right font-serif font-bold text-primary border-r border-primary/15">{eur(r.total + (r.tips ?? 0))}</td>
                <td className="px-2 py-3 text-right font-serif text-primary">{eur((r.total + (r.tips ?? 0)) * 0.01)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {weeks.length > 8 && <button onClick={() => setAll(!all)} className="w-full py-2 text-xs text-primary border-t border-primary/30">{all ? 'Show less' : `Show all ${weeks.length} weeks`}</button>}
    </div>
  );
}
