import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Gift, Crown, MessageCircle, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { getTopVisitors } from '../functions/getTopVisitors.functions';
import { whatsappLink } from '../lib/whatsapp';
import { Skeleton } from '@project/components/ui/skeleton';
import ClientProfileDialog from './ClientProfileDialog';

type V = Awaited<ReturnType<typeof getTopVisitors>>[number];
const d = (s: string | null) => (s ? format(new Date(s), 'd MMM yyyy') : '—');

/** Returning clients, most visits first. Tap a client to see everything about them. */
export default function TopVisitorsPage() {
  const { data, isPending } = useQuery({ queryKey: ['bookings', 'top-visitors'], queryFn: () => getTopVisitors() });
  const [open, setOpen] = useState<string | null>(null);
  if (isPending) return <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-xl" />)}</div>;
  if (!data?.length) return <p className="text-center text-muted-foreground py-10">Clients appear here automatically from their 2nd completed visit 👑</p>;
  const top = data[0].visits;
  return (
    <div className="max-w-2xl mx-auto space-y-2.5">
      <p className="text-center font-serif italic text-sm text-muted-foreground">Every 5th session is a free royal gift 🎁</p>
      {data.map((c) => <Row key={c.key} c={c} leader={c.visits === top} open={open === c.key} onToggle={() => setOpen(open === c.key ? null : c.key)} />)}
    </div>
  );
}

function Row({ c, leader, open, onToggle }: { c: V; leader: boolean; open: boolean; onToggle: () => void }) {
  const nextFree = c.visits % 5 === 4;
  const [profile, setProfile] = useState(false);
  return (
    <div className={`rounded-2xl bg-black/70 border-[3px] border-primary ${leader ? 'leader-glow' : ''}`}>
      <button onClick={onToggle} className="w-full px-4 py-3 flex items-center gap-3 text-left">
        <span className="w-11 h-11 rounded-full flex items-center justify-center bg-gradient-to-br from-primary/40 to-black border border-primary/60"><Crown className="w-5 h-5 gold-icon" /></span>
        <div className="flex-1 min-w-0">
          <p className="font-serif font-bold text-white truncate">{c.name}</p>
          {nextFree && <p className="text-[11px] text-primary flex items-center gap-1"><Gift className="w-3 h-3" /> Next session is FREE</p>}
        </div>
        <span className="flex flex-col items-center rounded-xl border-2 border-primary bg-primary/15 px-3 py-1">
          <span className="font-serif text-xl font-bold text-primary leading-none">{c.visits}</span>
          <span className="text-[9px] uppercase text-white/80">visits</span>
        </span>
        <ChevronDown className={`w-4 h-4 text-primary transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 pb-4 grid grid-cols-2 gap-2 text-sm">
          <button onClick={() => setProfile(true)} className="text-left rounded-lg border-2 border-primary bg-primary/15 px-3 py-2"><p className="text-[10px] uppercase text-primary">Total paid · tap for profile 🎁</p><p className="font-bold text-white">€{c.paid.toLocaleString()}</p></button>
          <ClientProfileDialog key={c.name} c={c} open={profile} onOpenChange={setProfile} />
          <Info label="Tips" value={`€${c.tips.toLocaleString()}`} />
          <Info label="First visit" value={d(c.first)} />
          <Info label="Last visit" value={d(c.last)} />
          <Info label="Last service" value={c.service || '—'} />
          <Info label="Visits to free session" value={`${5 - (c.visits % 5)}`} />
          <div className="col-span-2 text-xs text-white/80"><span className="text-primary uppercase text-[10px]">Visit dates</span><br />{c.dates.map((x) => format(new Date(x), 'd MMM yy')).join(' · ')}</div>
          {c.phone && <a href={whatsappLink(c.phone)} target="_blank" rel="noopener noreferrer" className="col-span-2 btn-gold rounded-lg h-10 flex items-center justify-center gap-2 font-bold"><MessageCircle className="w-4 h-4" /> WhatsApp {c.phone}</a>}
        </div>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border border-primary/40 px-3 py-2"><p className="text-[10px] uppercase text-primary">{label}</p><p className="font-bold text-white">{value}</p></div>;
}
