import { useEffect, useState } from 'react';
import { format, isToday, isTomorrow } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { BellRing, Share2, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { firstName } from '../lib/services';
import { shareBlob } from '../lib/card';
import { REMINDER_DESIGNS, renderReminderCard, APARTMENT_NOTE } from '../lib/reminderCard';
import { Switch } from '@project/components/ui/switch';
import { whatsappLink } from '../lib/whatsapp';

const whenDefault = (b: Record<string, any>) => {
  const d = b.sessionStart ? new Date(b.sessionStart) : null;
  if (!d) return 'tomorrow at 17:00.';
  return `${isToday(d) ? 'today' : isTomorrow(d) ? 'tomorrow' : format(d, 'EEEE')} at ${format(d, 'HH:mm')}.`;
};

/** Reminder flyer in your designs: client's name and your own words, preview, send, edit and send again. */
export default function ClientReminder({ booking }: { booking: Record<string, any> }) {
  const [open, setOpen] = useState(false);
  const [design, setDesign] = useState(REMINDER_DESIGNS[0].key);
  const [name, setName] = useState(firstName(booking.clientName));
  const [when, setWhen] = useState(() => whenDefault(booking));
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  const [withPic, setWithPic] = useState(true);
  const d0 = booking.sessionStart ? new Date(booking.sessionStart) : null;
  const timeLine = d0 ? `Your appointment: ${format(d0, 'EEEE d MMMM')} at ${format(d0, 'HH:mm')}` : '';
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);
  useEffect(() => { setPreview(null); }, [design, name, when]);

  const make = async () => {
    setBusy(true);
    try { const blob = await renderReminderCard(design, name, when, timeLine); setPreview({ url: URL.createObjectURL(blob), blob }); return blob; }
    catch { toast.error('Could not create the reminder'); return null; } finally { setBusy(false); }
  };
  const send = async () => {
    if (!withPic) {
      const text = `Hello Mr ${name},\nA gentle reminder of your appointment with Malik ${when}\n\n*${timeLine}*\n*${APARTMENT_NOTE}*\n\nLooking forward to seeing you 👑\n— Sultry Royal`;
      window.open(whatsappLink(booking.phoneNumber ?? '', text), '_blank');
      return;
    }
    if (!preview) { await make(); toast('Check the preview, then tap Send'); return; }
    const b = preview.blob; await shareBlob(b, `SR-reminder-${name || 'client'}.jpg`, 'Reminder');
  };
  const cls = 'w-full h-11 rounded-lg bg-black/70 border-2 border-primary/50 px-3 text-white font-semibold outline-none focus:border-primary';

  return (
    <>
      <Button className="btn-gold gap-1.5" onClick={() => setOpen(true)}><BellRing className="w-4 h-4" /> Remind client</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-black border-[3px] border-primary max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-serif text-primary flex items-center gap-2"><BellRing className="w-5 h-5" /> Reminder flyer</DialogTitle></DialogHeader>
          <div className="grid grid-cols-3 gap-2">
            {REMINDER_DESIGNS.map((d) => (
              <button key={d.key} onClick={() => setDesign(d.key)} className={`rounded-md border-2 py-2 text-xs font-bold ${design === d.key ? 'border-primary bg-primary/20 text-primary' : 'border-primary/30 text-white/70'}`}>{d.label}</button>
            ))}
          </div>
          <label className="text-xs text-white/70">Name after "Hello Mr"<input value={name} onChange={(e) => setName(e.target.value)} className={cls + ' mt-1'} /></label>
          <label className="text-xs text-white/70">Ribbon words (today, tomorrow, anything)<input value={when} onChange={(e) => setWhen(e.target.value)} className={cls + ' mt-1'} /></label>
          <label className="flex items-center justify-between rounded-lg border border-primary/40 px-3 py-2 text-sm text-white font-semibold">Send the picture<Switch checked={withPic} onCheckedChange={setWithPic} /></label>
          {!withPic && <p className="text-xs text-white/70">Sends a WhatsApp text only, with the time and <b>{APARTMENT_NOTE}</b></p>}
          {withPic && preview && <img src={preview.url} alt="Reminder preview" className="w-full rounded-lg border-2 border-primary" />}
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" className="gap-1.5" disabled={busy} onClick={make}><Eye className="w-4 h-4" />{busy ? '…' : 'Preview'}</Button>
            <Button className="btn-gold gap-1.5" disabled={busy} onClick={send}><Share2 className="w-4 h-4" /> Send</Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
