import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const QUOTES = [
  'Malik, life is a lesson — learn it every second.',
  'Success doesn’t start from the top, it starts from scratch.',
  'Kings are not born, they are made by discipline.',
  'Every client you touch carries your name with them.',
  'Small steps every day build a royal empire.',
  'Your only competition is who you were yesterday.',
  'Patience is bitter, but its fruit is sweet.',
  'Dream big, work hard, stay humble.',
  'Hard times create strong men — keep going, Malik.',
  'Gratitude turns what you have into enough.',
  'Do it with passion or not at all.',
  'The best view comes after the hardest climb.',
  'Malik, discipline is choosing what you want most over what you want now.',
  'Every great king once started as a dreamer — keep building.',
  'Your hands bring peace to others — never forget your worth.',
  'Consistency beats talent when talent stops working.',
  'Fall seven times, stand up eight.',
  'Be proud of how far you have come, Malik.',
  'Gold is tested by fire, strong men by challenges.',
  'Make today so good that yesterday gets jealous.',
  'Respect is earned with quality, one client at a time.',
  'Allah’s plan is always better than your dream.',
  'You did not come this far to only come this far.',
  'Work in silence, let your success make the noise.',
];

/** Rotating motivational banner. Left half opens Revenue, right half opens the Royal Lounge. */
export default function QuoteBanner({ onLeft, onRight }: { onLeft: () => void; onRight: () => void }) {
  const [i, setI] = useState(() => Math.floor(Math.random() * QUOTES.length));
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % QUOTES.length), 7000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="vip-banner relative z-[2] overflow-hidden py-1 min-h-[26px] flex items-center justify-center">
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.5 }}
          className="vip-banner-text font-serif text-[11px] italic font-semibold tracking-wide text-center px-2">
          ✨ {QUOTES[i]} ✨
        </motion.p>
      </AnimatePresence>
      <button aria-label="Revenue" onClick={onLeft} className="absolute inset-y-0 left-0 w-1/2" />
      <button aria-label="Royal Lounge" onClick={onRight} className="absolute inset-y-0 right-0 w-1/2" />
    </div>
  );
}
