import { Banknote, CreditCard, Candy, HandCoins, Crown } from 'lucide-react';
import { type GetDashboardStatsOutputType } from '../functions/getDashboardStats.functions';

type Stats = GetDashboardStatsOutputType;
const fmt = (n: number) => `€${Math.round(n).toLocaleString('fr-BE')}`;

/** Three period cards. Total = cash + credit + tips (candies are paid inside cash/credit, shown for info). */
export default function RevenueBox({ stats, revealed }: { stats: Stats; revealed: boolean }) {
  const periods = [
    { label: 'Today', cash: stats.today.cash, card: stats.today.card, price: stats.today.total, tips: stats.tips.today, candies: stats.candies.today },
    { label: 'This week', cash: stats.week.cash, card: stats.week.card, price: stats.week.total, tips: stats.tips.week, candies: stats.candies.week },
    { label: 'All time', cash: stats.cashRevenue, card: stats.cardRevenue, price: stats.totalRevenue, tips: stats.tips.all, candies: stats.candies.all },
  ];
  const eur = (n: number) => (revealed ? fmt(n) : '•••');
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {periods.map((p, i) => (
        <div key={p.label} className={`rounded-2xl border-2 border-primary/60 bg-black/75 backdrop-blur p-4 ${i === 2 ? 'sm:order-none order-first leader-glow' : ''}`}>
          <p className="text-[11px] uppercase tracking-[0.3em] text-primary text-center flex items-center justify-center gap-1.5"><Crown className="w-3.5 h-3.5" />{p.label}</p>
          <p className="font-serif text-4xl font-black text-center text-primary revenue-pulse my-2 tabular-nums">{eur(p.price + p.tips)}</p>
          <div className="space-y-1.5 text-sm">
            <Row icon={<Banknote />} label="Cash" v={eur(p.cash)} />
            <Row icon={<CreditCard />} label="Credit" v={eur(p.card)} />
            <Row icon={<HandCoins />} label="Tips" v={eur(p.tips)} />
            <Row icon={<Candy />} label="Candies (in cash/credit)" v={eur(p.candies)} muted />
          </div>
        </div>
      ))}
    </div>
  );
}

function Row({ icon, label, v, muted }: { icon: React.ReactNode; label: string; v: string; muted?: boolean }) {
  return (
    <div className={`flex items-center justify-between border-b border-primary/15 pb-1 ${muted ? 'text-white/60' : 'text-white'}`}>
      <span className="flex items-center gap-2 [&>svg]:w-4 [&>svg]:h-4 [&>svg]:text-primary">{icon}{label}</span>
      <span className="font-serif font-bold tabular-nums">{v}</span>
    </div>
  );
}
