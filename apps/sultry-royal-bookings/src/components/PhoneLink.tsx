import { useRef } from 'react';
import { MessageCircle } from 'lucide-react';
import { toast } from 'sonner';
import { whatsappLink } from '../lib/whatsapp';

/** Tap opens WhatsApp; press and hold copies the plain number. */
export default function PhoneLink({ phone, className = '', icon = false }: { phone: string; className?: string; icon?: boolean }) {
  const timer = useRef<number | null>(null);
  const held = useRef(false);
  const start = () => {
    held.current = false;
    timer.current = window.setTimeout(() => {
      held.current = true;
      navigator.clipboard.writeText(phone).then(() => toast.success(`Copied ${phone}`), () => toast.error('Could not copy'));
      navigator.vibrate?.(30);
    }, 550);
  };
  const stop = () => { if (timer.current) clearTimeout(timer.current); };
  return (
    <a
      href={whatsappLink(phone)} target="_blank" rel="noopener noreferrer"
      onTouchStart={start} onTouchEnd={stop} onTouchMove={stop} onMouseDown={start} onMouseUp={stop} onMouseLeave={stop}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => { e.stopPropagation(); if (held.current) e.preventDefault(); }}
      className={`select-none [-webkit-touch-callout:none] inline-flex items-center gap-1 ${className}`}
    >
      {icon && <MessageCircle className="w-3 h-3" />}{phone}
    </a>
  );
}
