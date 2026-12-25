import { motion } from 'framer-motion';
import { ME_URL } from '../lib/card';

/** Page title inside a slowly turning royal medallion. */
export default function TitleMedal({ title, sacred }: { title: string; sacred?: boolean }) {
  return (
    <div className="flex justify-center mb-4">
      <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }} className="title-medal">
        {sacred
          ? <div className="title-medal-bg flex items-center justify-center"><span dir="rtl" className="font-['Amiri'] font-bold text-6xl leading-none text-primary opacity-40 drop-shadow-[0_0_10px_hsl(var(--primary)/.6)]">الله</span></div>
          : <div className="title-medal-bg" style={{ backgroundImage: `url(${ME_URL})`, backgroundPosition: '50% 28%', backgroundSize: '115%', opacity: 0.85 }} />}
        <div className="title-medal-ring" />
        <motion.span animate={{ y: [0, -2, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
          className="relative z-10 px-4 font-serif font-bold text-lg leading-tight text-gold-gradient drop-shadow-[0_2px_4px_rgba(0,0,0,.9)]">
          {title}
        </motion.span>
      </motion.div>
    </div>
  );
}
