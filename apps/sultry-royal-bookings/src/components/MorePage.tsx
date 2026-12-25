import { motion } from 'framer-motion';
import { HandCoins, StickyNote, Bell, Moon, Sparkles, Megaphone, ChevronRight, HeartPulse, Cake, Receipt, KeyRound } from 'lucide-react';

const ITEMS = [
  { key: 'notes', label: 'My Notes', sub: 'Personal notes', icon: StickyNote },
  { key: 'visitors', label: 'Top Visitors', sub: 'Returning clients · 5th visit free', icon: HeartPulse },
  { key: 'friends', label: 'Friends Loan Book', sub: 'Who owes me', icon: HandCoins },
  { key: 'birthdays', label: 'Friends Birthdays', sub: 'Never miss a birthday', icon: Cake },
  { key: 'receipts', label: 'My Receipts', sub: 'Photos of receipts with date', icon: Receipt },
  { key: 'secrets', label: 'Secrets', sub: 'Password vault', icon: KeyRound },
  { key: 'reminders', label: 'Reminders', sub: 'Urgent & normal', icon: Bell },
  { key: 'flyer', label: 'Service Menu & VIP Voucher', sub: 'Price menu and gift vouchers', icon: Megaphone },
  { key: 'tasbih', label: 'تسابيح', sub: 'Dhikr counter', icon: Moon, ar: true },
  { key: 'names', label: 'أسماء الله الحسنى', sub: '99 Names of Allah', icon: Sparkles, ar: true },
] as const;

export default function MorePage({ onOpen }: { onOpen: (k: string) => void }) {
  return (
    <div className="max-w-2xl space-y-2.5">
      <p className="text-center font-serif italic text-sm text-muted-foreground">Everything in your royal suite, one tap away 👑</p>
      {ITEMS.map((it, i) => (
        <motion.button key={it.key} onClick={() => onOpen(it.key)}
          initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
          className="w-full group flex items-center gap-4 rounded-2xl px-4 py-3 text-left theme-fade active:scale-[.98] transition-transform">
          <span className="w-12 h-12 rounded-full flex items-center justify-center bg-gradient-to-br from-primary/40 to-black border border-primary/60 shadow-[0_0_14px_hsl(var(--primary)/.35)]">
            <it.icon className="w-6 h-6 gold-icon" strokeWidth={1.5} />
          </span>
          <span className="flex-1 min-w-0">
            <span className={`block text-white font-bold ${'ar' in it ? 'font-arabic text-xl' : 'font-serif text-base'}`}>{it.label}</span>
            <span className="block text-[11px] text-muted-foreground">{it.sub}</span>
          </span>
          <ChevronRight className="w-5 h-5 text-primary group-active:translate-x-1 transition-transform" />
        </motion.button>
      ))}
    </div>
  );
}
