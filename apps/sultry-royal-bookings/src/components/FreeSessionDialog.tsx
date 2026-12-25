import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Gift, Eye, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { shareBlob } from '../lib/card';
import { renderFreePass, type FreePass } from '../lib/freePass';
import { firstName } from '../lib/services';

export function FreePassEditor({ initial }: { initial?: Partial<FreePass> }) {
  const [p, setP] = useState<FreePass>({ name: '', service: '', duration: '1 hour', message: 'Thank you for your loyalty — this session is on me. 👑', ...initial });
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof FreePass) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => { setP({ ...p, [key]: e.target.value }); setPreview(null); };
  const make = async () => {
    setBusy(true);
    try { const blob = await renderFreePass(p); setPreview({ url: URL.createObjectURL(blob), blob }); } catch { toast.error('Could not create the pass'); } finally { setBusy(false); }
  };
  const cls = 'w-full h-11 rounded-lg bg-black/70 border-2 border-primary/50 px-3 text-white font-semibold outline-none focus:border-primary';
  return (
    <div className="space-y-2">
      <input value={p.name} onChange={set('name')} placeholder="Client name" className={cls} />
      <div className="grid grid-cols-[1fr_110px] gap-2">
        <input value={p.service} onChange={set('service')} placeholder="Service" className={cls} />
        <input value={p.duration} onChange={set('duration')} placeholder="Duration" className={cls} />
      </div>
      <textarea value={p.message} onChange={set('message')} rows={2} placeholder="Thank-you message" className={cls + ' h-auto py-2'} />
      <Button onClick={make} disabled={busy} className="w-full btn-gold h-11 gap-2"><Eye className="w-4 h-4" />{busy ? 'Creating…' : 'Preview pass'}</Button>
      {preview && (
        <>
          <img src={preview.url} alt="Free session pass" className="w-full rounded-xl border-[3px] border-primary" />
          <Button onClick={() => shareBlob(preview.blob, `SR-free-session-${p.name.replace(/\W+/g, '-') || 'client'}.png`, 'Free VIP session')} className="w-full btn-gold h-11 gap-2"><Share2 className="w-4 h-4" /> Send / save</Button>
        </>
      )}
    </div>
  );
}

/** Free session pass for loyal clients (5th / 10th visit). */
export default function FreeSessionDialog({ booking }: { booking: Record<string, any> }) {
  const [open, setOpen] = useState(false);
  const visits = Number(booking.completedVisits ?? 0);
  const milestone = visits > 0 && visits % 5 === 0;
  const mins = Number(booking.durationMinutes) || Math.round(Number(booking.durationHours ?? 0) * 60);
  const duration = mins ? (mins % 60 ? `${Math.floor(mins / 60)}h${String(mins % 60).padStart(2, '0')}` : `${mins / 60} hour${mins > 60 ? 's' : ''}`) : '1 hour';
  return (
    <>
      <Button className={`btn-gold gap-1.5 col-span-2 ${milestone ? 'theme-fade' : ''}`} onClick={() => setOpen(true)}><Gift className="w-4 h-4" /> Free Session VIP Pass{milestone ? ` · ${visits}th visit!` : ''}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-black border-[3px] border-primary max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-primary">Free Session VIP Pass</DialogTitle>
            <DialogDescription className="text-white">A gift for {firstName(booking.clientName)} — {visits} visits so far.</DialogDescription>
          </DialogHeader>
          <FreePassEditor initial={{ name: firstName(booking.clientName), service: booking.service ?? '', duration }} />
        </DialogContent>
      </Dialog>
    </>
  );
}
