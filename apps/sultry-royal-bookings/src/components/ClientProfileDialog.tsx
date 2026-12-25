import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Gift, MessageCircle, RefreshCw, Save } from 'lucide-react';
import { toast } from 'sonner';
import { renameClient } from '../functions/renameClient.functions';
import { whatsappLink } from '../lib/whatsapp';

const GIFTS = [
  'A free 20-minute head & neck massage added to the next session',
  'A small box of premium chocolates at the end of the visit',
  'A luxury scented candle wrapped in gold paper',
  'Hot stones upgrade on the next massage, free of charge',
  'A bottle of relaxing massage oil to take home',
  '10% off the next session as a VIP thank-you',
  'A free foot & scalp ritual on the next visit',
  'A personalised VIP voucher for a friend',
  'A warm towel & aromatherapy upgrade, on the house',
];

type C = { key: string; name: string; phone: string | null; visits: number; paid: number };

/** Client profile: name (editable), number, visits, total paid, plus a gift idea to offer. */
export default function ClientProfileDialog({ c, open, onOpenChange }: { c: C; open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useQueryClient();
  const [name, setName] = useState(c.name);
  const [g, setG] = useState(() => (c.visits * 7) % GIFTS.length);
  const save = useMutation({
    mutationFn: () => renameClient({ data: { phoneKey: c.key, name } }),
    onSuccess: () => { toast.success('Name updated on all bookings'); return qc.invalidateQueries({ queryKey: ['bookings'] }); },
    onError: () => toast.error('Could not rename'),
  });
  const gift = GIFTS[g];
  const msg = `Dear ${name.split(' ')[0]}, thank you for your loyalty 👑 As a little VIP gift from Sultry Royal: ${gift}. — Malik`;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-black border-[3px] border-primary max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-serif text-primary">Client profile</DialogTitle>
          <DialogDescription className="text-white/70">Edit the name and pick a little gift.</DialogDescription>
        </DialogHeader>
        <label className="text-xs text-primary uppercase">Name
          <div className="flex gap-2 mt-1">
            <input value={name} onChange={(e) => setName(e.target.value)} className="flex-1 h-11 rounded-lg bg-black/70 border-2 border-primary/50 px-3 text-white font-semibold outline-none focus:border-primary" />
            <Button className="btn-gold h-11" disabled={save.isPending || !name.trim() || name === c.name || !/^[0-9]{6,9}$/.test(c.key)} onClick={() => save.mutate()}><Save className="w-4 h-4" /></Button>
          </div>
        </label>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Number" v={c.phone || '—'} />
          <Stat label="Visits" v={String(c.visits)} />
          <Stat label="Total paid" v={`€${c.paid.toLocaleString('fr-BE')}`} />
        </div>
        <div className="rounded-xl border-2 border-primary/60 bg-primary/10 p-3 space-y-2">
          <p className="text-xs uppercase text-primary font-bold flex items-center gap-1.5"><Gift className="w-4 h-4" /> Gift idea</p>
          <p className="text-white font-semibold">{gift}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="gap-1.5" onClick={() => setG((g + 1) % GIFTS.length)}><RefreshCw className="w-4 h-4" /> Another idea</Button>
            {c.phone && <Button asChild className="btn-gold gap-1.5"><a href={whatsappLink(c.phone, msg)} target="_blank" rel="noopener noreferrer"><MessageCircle className="w-4 h-4" /> Offer it</a></Button>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Stat({ label, v }: { label: string; v: string }) {
  return <div className="rounded-lg border border-primary/40 px-2 py-2 min-w-0"><p className="text-[9px] uppercase text-primary">{label}</p><p className="font-bold text-white text-sm truncate">{v}</p></div>;
}
