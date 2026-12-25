import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { ImageIcon, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { CARD_THEMES, renderConfirmationCard, shareBlob } from '../lib/card';
import { firstName, getSettings } from '../lib/services';

const isXmas = () => { const d = new Date(); return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6); };
const initialTheme = () => { const t = isXmas() ? 'xmas-gold' : getSettings().theme; return CARD_THEMES.some((c) => c.key === t) ? t : CARD_THEMES[0].key; };

/** Royal Confirmation Pass: pick a design, see it, then send or save. Pass open/onOpenChange to control it without the button. */
export default function SpaPassDialog({ booking, open: openProp, onOpenChange, className }: { booking: Record<string, any>; open?: boolean; onOpenChange?: (o: boolean) => void; className?: string }) {
  const [openState, setOpenState] = useState(false);
  const controlled = openProp !== undefined;
  const open = controlled ? openProp : openState;
  const setOpen = (o: boolean) => (controlled ? onOpenChange?.(o) : setOpenState(o));
  const [theme, setTheme] = useState(initialTheme);
  const [preview, setPreview] = useState<{ url: string; blob: Blob } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!open) return;
    let cancel = false; setBusy(true);
    renderConfirmationCard(booking, theme)
      .then((blob) => { if (!cancel) setPreview({ url: URL.createObjectURL(blob), blob }); })
      .catch(() => toast.error('Could not create the pass'))
      .finally(() => !cancel && setBusy(false));
    return () => { cancel = true; };
  }, [open, theme, booking]);
  return (
    <>
      {!controlled && <Button className={`btn-gold gap-1.5 ${className ?? ''}`} onClick={() => setOpen(true)}><ImageIcon className="w-4 h-4" /> Royal Confirmation Pass</Button>}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-black border-[3px] border-primary max-h-[92vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-primary">Royal Confirmation Pass</DialogTitle>
            <DialogDescription className="text-white">Preview for <b>{firstName(booking.clientName)}</b> before sending.</DialogDescription>
          </DialogHeader>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CARD_THEMES.map((t) => (
              <button key={t.key} onClick={() => setTheme(t.key)} className={`flex-shrink-0 w-16 rounded-md overflow-hidden border-2 ${theme === t.key ? 'border-primary' : 'border-transparent opacity-60'}`}>
                <img src={t.url} alt={t.label} className="w-full aspect-[2/3] object-cover" />
                <p className="text-[9px] text-white py-0.5 truncate">{t.label}</p>
              </button>
            ))}
          </div>
          <div className="relative min-h-[200px] flex items-center justify-center">
            {preview && <img src={preview.url} alt="Pass preview" className={`w-full rounded-lg ${busy ? 'opacity-40' : ''}`} />}
            {busy && <p className="absolute text-primary text-sm">Creating…</p>}
          </div>
          <Button className="btn-gold gap-2" disabled={!preview || busy} onClick={() => preview && shareBlob(preview.blob, `Royal-Confirmation-Pass-${firstName(booking.clientName) || 'client'}.png`, 'Royal Confirmation Pass')}><Share2 className="w-4 h-4" /> Send / save</Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
