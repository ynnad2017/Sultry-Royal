import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search } from 'lucide-react';
import { bookingsQuery } from '../lib/queries';

export type ClientPick = { clientName: string; phoneNumber: string; nationality?: string; visits: number };

/** Finds past clients by name or phone so their details fill in with one tap. */
export default function ClientSearch({ onPick }: { onPick: (c: ClientPick) => void }) {
  const [q, setQ] = useState('');
  const { data } = useQuery(bookingsQuery('all'));
  const clients = useMemo(() => {
    const map = new Map<string, ClientPick>();
    for (const b of data?.bookings ?? []) {
      const key = (b.phoneNumber ?? '').replace(/[^0-9]/g, '').slice(-9) || b.clientName;
      if (!key || map.has(key)) continue;
      map.set(key, { clientName: b.clientName ?? '', phoneNumber: b.phoneNumber ?? '', nationality: (b as any).nationality ?? '', visits: Number(b.completedVisits ?? 0) });
    }
    return [...map.values()];
  }, [data]);
  const s = q.trim().toLowerCase();
  const digits = s.replace(/[^0-9]/g, '').replace(/^0+/, '');
  const hits = s.length < 2 ? [] : clients.filter((c) => c.clientName.toLowerCase().includes(s) || (digits.length >= 2 && c.phoneNumber.replace(/[^0-9]/g, '').includes(digits))).slice(0, 6);
  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search existing client (name or phone)…" className="w-full h-11 rounded-lg bg-black/70 border-2 border-primary/50 pl-9 pr-3 text-white font-semibold placeholder:text-white/50 placeholder:font-normal outline-none focus:border-primary" />
      </div>
      {hits.map((c) => (
        <button key={c.phoneNumber + c.clientName} type="button" onClick={() => { onPick(c); setQ(''); }} className="w-full flex items-center justify-between rounded-md border border-primary/40 bg-black/50 px-3 py-2 text-left">
          <span className="text-white font-bold text-sm">{c.clientName}<span className="block text-xs text-white/60 font-normal">{c.phoneNumber}</span></span>
          <span className="text-[10px] px-2 py-0.5 rounded-full border border-primary/60 text-primary">{c.visits} visit{c.visits === 1 ? '' : 's'}</span>
        </button>
      ))}
      {s.length >= 2 && hits.length === 0 && <p className="text-xs text-white/60">No client found — fill in the details below.</p>}
    </div>
  );
}
