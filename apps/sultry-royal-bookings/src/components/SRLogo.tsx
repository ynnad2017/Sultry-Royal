import { motion } from 'framer-motion';

/** Shared turn timing so the logo and MALIK spin together. */
export const SPIN = { duration: 2, repeat: Infinity, repeatDelay: 7, ease: 'easeInOut' as const };
/** The day Sultry Royal Bookings started. */
export const START_DATE = new Date(2026, 7, 15);
export const daysSinceStart = () => Math.floor((new Date().setHours(0, 0, 0, 0) - START_DATE.getTime()) / 86400000) + 1;

function CrownSR({ px }: { px: number }) {
  return (
    <svg width={px} height={px} viewBox="0 0 64 64" fill="none">
      <defs>
        <linearGradient id="srGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" style={{ stopColor: "hsl(var(--primary-light))" }} />
          <stop offset="50%" style={{ stopColor: "hsl(var(--primary))" }} />
          <stop offset="100%" stopColor="hsl(38 70% 35%)" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="hsl(20 14% 6%)" stroke="url(#srGold)" strokeWidth="2.5" />
      <circle cx="32" cy="32" r="25.5" stroke="url(#srGold)" strokeWidth="0.8" strokeDasharray="2 3" opacity="0.7" />
      <path d="M18 27 L22 15 L28 23 L32 12 L36 23 L42 15 L46 27 Z" fill="url(#srGold)" />
      <circle cx="22" cy="14" r="1.8" style={{ fill: "hsl(var(--primary-light))" }} />
      <circle cx="32" cy="11" r="2" style={{ fill: "hsl(var(--primary-light))" }} />
      <circle cx="42" cy="14" r="1.8" style={{ fill: "hsl(var(--primary-light))" }} />
      <text x="32" y="47" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="800" fontSize="17" fill="url(#srGold)" letterSpacing="1">SR</text>
    </svg>
  );
}

export function SRLogo({ size = 'md', animated = false, showDays = false }: { size?: 'sm' | 'md' | 'lg'; animated?: boolean; showDays?: boolean }) {
  const px = { sm: 40, md: 52, lg: 80 }[size];
  if (!animated) return <CrownSR px={px} />;
  return (
    <motion.div
      className="relative rounded-full"
      animate={{ y: [0, -2, 0], filter: ['drop-shadow(0 0 2px hsl(var(--primary) / 0.3))', 'drop-shadow(0 0 10px hsl(var(--primary) / 0.8))', 'drop-shadow(0 0 2px hsl(var(--primary) / 0.3))'] }}
      transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
    >
      <motion.div animate={{ rotateY: [0, 360] }} transition={SPIN}>
        <img src="https://images.fillout.com/orgid-829516/flowpublicid-dvc5hd1lfz/widgetid-default/twuQoyu7xo7SZ4K2AFGynB/pasted-image-1793884805604-42jbs7rh.jpeg" alt="SR"
          style={{ width: px, height: px }} className="rounded-full object-cover object-[50%_35%] scale-100 ring-2 ring-primary" />
      </motion.div>
      {showDays && (
        <span className="absolute -bottom-1 -right-1.5 min-w-[20px] h-[18px] px-1 rounded-full btn-gold text-[9px] font-extrabold flex items-center justify-center ring-1 ring-black">
          {daysSinceStart()}
        </span>
      )}
    </motion.div>
  );
}
