import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@project/components/ui/dialog';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { MessageCircle } from 'lucide-react';
import { CARD_THEMES } from '../lib/card';
import SpaPassDialog from './SpaPassDialog';
import { whatsappLink } from '../lib/whatsapp';
import { confirmationText, getMyNumber, setMyNumber, getSettings, saveSettings } from '../lib/services';

export default function WhatsAppConfirm({ booking, open, onClose }: { booking: Record<string, any> | null; open: boolean; onClose: () => void }) {
  const [num, setNum] = useState(getMyNumber);
  const [theme, setTheme] = useState(() => getSettings().theme);
  const pick = (t: string) => { setTheme(t); saveSettings({ ...getSettings(), theme: t }); };
  const text = booking ? confirmationText(booking) : '';

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-serif">Send confirmation card</DialogTitle>
          <DialogDescription>Sends all appointment details to your WhatsApp.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 max-h-[75vh] overflow-y-auto">
          <div>
            <p className="text-xs uppercase tracking-wider text-primary font-bold mb-1">Card theme</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CARD_THEMES.map((t) => (
                <button key={t.key} onClick={() => pick(t.key)} className={`flex-shrink-0 w-16 rounded-md overflow-hidden border-[3px] ${theme === t.key ? 'border-primary' : 'border-transparent opacity-60'}`}>
                  <img src={t.url} alt={t.label} className="w-full aspect-[2/3] object-cover" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs uppercase tracking-wider text-primary font-bold">My WhatsApp number</label>
            <Input value={num} onChange={(e) => { setNum(e.target.value); setMyNumber(e.target.value); }} placeholder="+32 4.." type="tel" className="mt-1" />
          </div>
          <pre className="whitespace-pre-wrap text-xs bg-muted/60 rounded-md p-3 max-h-60 overflow-auto font-sans">{text}</pre>
          <Button asChild disabled={!num} className="w-full btn-gold gap-2">
            <a href={num ? whatsappLink(num, text) : undefined} target="_blank" rel="noopener noreferrer" onClick={() => num && setTimeout(onClose, 300)}>
              <MessageCircle className="w-4 h-4" /> Send to my WhatsApp
            </a>
          </Button>
          {booking && <SpaPassDialog booking={booking} className="w-full" />}
          <Button variant="ghost" className="w-full" onClick={onClose}>Close</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
