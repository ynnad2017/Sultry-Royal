import { useState, useCallback, useRef, useEffect } from 'react';
import { Toaster } from '@project/components/ui/sonner';
import { SRLogo } from './components/SRLogo';
import GoldDripTitle from './components/GoldDripTitle';
import WelcomeScreen from './components/WelcomeScreen';
import DashboardView from './components/DashboardView';
import BookingForm from './components/BookingForm';
import BookingsList from './components/BookingsList';
import MorePage from './components/MorePage';
import SettingsPage from './components/SettingsPage';
import NamesOfAllah from './components/NamesOfAllah';
import FlyerPage from './components/FlyerPage';
import { getSettings } from './lib/services';
import ProfitPage from './components/ProfitPage';
import RemindersPage from './components/RemindersPage';
import TasbihPage from './components/TasbihPage';
import { LOGO_URL, BG_URL } from './lib/card';
import { format } from 'date-fns';
import NotesList from './components/NotesList';
import FriendsPage from './components/FriendsPage';
import { applyColors } from './lib/colors';
import Weather from './components/Weather';
import { motion, AnimatePresence } from 'framer-motion';
import DroppingName from './components/DroppingName';
import ThankYouPrompt from './components/ThankYouPrompt';
import TitleMedal from './components/TitleMedal';
import Snow from './components/Snow';
import VoucherPage from './components/VoucherPage';
import TopVisitorsPage from './components/TopVisitorsPage';
import QuoteBanner from './components/QuoteBanner';
import BirthdaysPage from './components/BirthdaysPage';
import ReceiptsPage from './components/ReceiptsPage';
import SecretsPage from './components/SecretsPage';

type View = 'dashboard' | 'new' | 'bookings' | 'more' | 'settings' | 'notes' | 'friends' | 'profit' | 'reminders' | 'tasbih' | 'names' | 'flyer' | 'visitors' | 'voucher' | 'birthdays' | 'receipts' | 'secrets';
const SUB: View[] = ['notes', 'friends', 'reminders', 'tasbih', 'names', 'flyer', 'new', 'visitors', 'voucher', 'birthdays', 'receipts', 'secrets'];

const NAV_KEYS: View[] = ['bookings', 'profit', 'more', 'settings'];

const DHIKR = ['سبحان الله', 'الحمد لله', 'الله اكبر', 'استغفر الله', 'لاحول ولا قوة إلا بالله', 'لا إله إلا الله'];

const TITLES: Record<View, string> = { dashboard: '', new: 'New Booking', bookings: 'My Bookings', more: 'Royal Lounge', settings: 'Settings', notes: 'My Notes', friends: 'Friends Loan Book', profit: 'Revenue', reminders: 'Reminders', tasbih: 'Tasbih', names: '99 Names', flyer: 'Menu & Voucher', visitors: 'Top Visitors', voucher: 'VIP Voucher', birthdays: 'Birthdays', receipts: 'Receipts', secrets: 'Secrets' };

export default function App() {
  const [view, setView] = useState<View>('dashboard');
  const [showWelcome, setShowWelcome] = useState(() => !sessionStorage.getItem('sr-welcomed'));
  const [dir, setDir] = useState(1);
  const [prefill, setPrefill] = useState<Record<string, any> | null>(null);
  useEffect(() => {
    const h = (e: Event) => { setPrefill((e as CustomEvent).detail); go('new'); };
    window.addEventListener('sr-rebook', h);
    return () => window.removeEventListener('sr-rebook', h);
  });
  const [initialFilter, setInitialFilter] = useState('Upcoming');
  useEffect(() => {
    let m = document.querySelector('meta[name="viewport"]');
    if (!m) { m = document.createElement('meta'); m.setAttribute('name', 'viewport'); document.head.appendChild(m); }
    m.setAttribute('content', 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover');
    const stop = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', stop);
    const touchStop = (e: TouchEvent) => { if (e.touches.length > 1) e.preventDefault(); };
    document.addEventListener('touchmove', touchStop, { passive: false });
    return () => { document.removeEventListener('gesturestart', stop); document.removeEventListener('touchmove', touchStop); };
  }, []);

  const handleWelcomeComplete = useCallback(() => { sessionStorage.setItem('sr-welcomed', '1'); setShowWelcome(false); }, []);
  const [history, setHistory] = useState<View[]>([]);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const order: View[] = ['dashboard', ...NAV_KEYS];
  const [settings, setSettings] = useState(getSettings);
  useEffect(() => { applyColors(settings.colors); }, [settings.colors]);
  useEffect(() => { const h = () => setSettings(getSettings()); window.addEventListener('sr-settings', h); return () => window.removeEventListener('sr-settings', h); }, []);
  const pos = (v: View) => (SUB.includes(v) ? order.indexOf('more') + 0.5 : order.indexOf(v));
  const go = (next: View) => {
    if (next !== view) setHistory((h) => [...h, view]);
    setDir(pos(next) >= pos(view) ? 1 : -1);
    setView(next);
    window.scrollTo({ top: 0 });
  };

  const goBack = () => {
    // Let an open booking detail close first
    const ev = new CustomEvent('sr-back', { cancelable: true });
    if (!window.dispatchEvent(ev)) return;
    setDir(-1);
    setHistory((h) => {
      if (h.length === 0) { if (view !== 'dashboard') setView('dashboard'); return h; }
      setView(h[h.length - 1]);
      return h.slice(0, -1);
    });
  };

  const swipeTo = (step: number) => {
    const idx = Math.floor(pos(view)) + step;
    if (idx < 0 || idx >= order.length) return;
    if (order[idx] === 'bookings') setInitialFilter('all');
    go(order[idx]);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    const el = e.target as HTMLElement;
    if (el.closest('input, textarea, select, [role="dialog"], [data-no-swipe]')) { touch.current = null; return; }
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x;
    const dy = t.clientY - s.y;
    if (Math.abs(dx) < 70 || Math.abs(dy) > Math.abs(dx) * 0.6) return;
    if (dx < 0) { swipeTo(1); return; }
    // Swipe right: go back to the previous page (closes an open booking first)
    goBack();
  };

  const handleNavigate = (target: string) => {
    if (target.startsWith('bookings:')) {
      setInitialFilter(target.split(':')[1]);
      go('bookings');
    } else {
      go(target as View);
    }
  };

  return (
    <div
      className="min-h-screen text-foreground pb-16 overflow-x-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="fixed inset-0 -z-10 bg-black">
        {view === 'tasbih' || view === 'names'
          ? <><img src={LOGO_URL} alt="" className="w-full h-full object-contain object-center" /><div className="absolute inset-0 bg-black/65" /></>
          : <><img src={BG_URL} alt="" decoding="async" className="w-full h-full object-cover object-[50%_25%] max-w-3xl mx-auto" /><div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/70" /></>}
      </div>
      <Toaster position="top-right" />
      <ThankYouPrompt />

      {showWelcome && <WelcomeScreen onComplete={handleWelcomeComplete} />}

      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-md" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="relative pb-1">
        <Snow />
        <div className="relative z-[2] container mx-auto px-3 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 text-left">
            <button onClick={() => go('dashboard')} aria-label="Home"><SRLogo size="sm" animated /></button>
            <button onClick={() => { setInitialFilter('all'); go('bookings'); }} className="hidden min-[420px]:block text-left" aria-label="My bookings">
              <h1 className="font-serif text-base font-bold tracking-wide whitespace-nowrap"><GoldDripTitle text="SULTRY ROYAL" drops={false} /></h1>
              <p className="text-[10px] uppercase tracking-[0.25em] mt-0.5"><GoldDripTitle text="BOOKINGS" drops={false} /></p>
            </button>
          </div>
          {settings.showMalik && <div className="flex-1 min-w-0"><DroppingName showDays onClick={() => { setPrefill(null); go('new'); }} /></div>}
          <button onClick={() => go('settings')} className="text-right leading-tight flex-shrink-0" aria-label="Settings">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-bold">{format(new Date(), 'EEEE')}</p>
            <p className="text-xs font-bold text-primary whitespace-nowrap">{format(new Date(), 'd MMM yyyy')}</p>
            {settings.showWeather && <Weather />}
          </button>
        </div>
        <button onClick={() => { setInitialFilter('all'); go('bookings'); }} className="min-[420px]:hidden relative z-[2] block mx-auto -mt-1 mb-0.5 font-serif text-[11px] font-bold tracking-[0.2em]"><GoldDripTitle text="SULTRY ROYAL BOOKINGS" drops={false} /></button>
        <div className="vip-banner relative z-[2] overflow-hidden py-0.5">
          <div className="marquee-rtl vip-banner-text font-serif text-[10px] italic font-semibold tracking-[0.15em]">
            {Array.from({ length: 2 }).map((_, i) => (
              <span key={i} className="px-8">👑 MALIK, YOU ARE THE BEST THING YOU EVER WANTED — BE PROUD OF YOURSELF AND THANKFUL TO GOD WHO CHANGED YOUR LIFE FROM 0 TO 10. WELL DONE! ✨</span>
            ))}
          </div>
          <button aria-label="Revenue" onClick={() => go('profit')} className="absolute inset-y-0 left-0 w-1/2" />
          <button aria-label="Royal Lounge" onClick={() => go('more')} className="absolute inset-y-0 right-0 w-1/2" />
        </div>
        <QuoteBanner onLeft={() => go('profit')} onRight={() => go('more')} />
        </div>
      </header>

      <div className="islamic-banner fixed bottom-0 inset-x-0 z-40 overflow-hidden pt-0.5" dir="ltr" style={{ paddingBottom: 'max(1px, calc(env(safe-area-inset-bottom) - 16px))' }}>
        <div className="marquee-ltr font-arabic text-[13px] leading-tight font-normal tracking-wide islamic-text">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="px-3 inline-flex items-center gap-3">{DHIKR.map((d) => <span key={d} className="inline-flex items-center gap-3">{d}<span className="islamic-star">۞</span></span>)}</span>
          ))}
        </div>
      </div>

      <main className="relative z-10 container mx-auto px-3 py-3">
        {TITLES[view] && (
          <div className="mb-2">
            {SUB.includes(view) && view !== 'new' && <button onClick={() => go('more')} className="text-xs text-primary mb-1">‹ Royal Lounge</button>}
            <TitleMedal key={view} title={TITLES[view]} sacred={view === 'tasbih' || view === 'names'} />
          </div>
        )}

        <AnimatePresence mode="wait" initial={false} custom={dir}>
        <motion.div key={view} initial={{ x: dir * 40, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: dir * -40, opacity: 0 }} transition={{ duration: 0.12, ease: 'easeOut' }}>
        {view === 'dashboard' && <DashboardView onNavigate={handleNavigate} />}
        {view === 'new' && <BookingForm key={prefill?.id ?? 'blank'} prefill={prefill} onSuccess={() => { setPrefill(null); setInitialFilter('Upcoming'); go('bookings'); }} />}
        {view === 'bookings' && <BookingsList initialFilter={initialFilter} />}
        {view === 'friends' && <FriendsPage />}
        {view === 'notes' && <div className="max-w-2xl"><NotesList /></div>}
        {view === 'profit' && <ProfitPage />}
        {view === 'reminders' && <RemindersPage />}
        {view === 'tasbih' && <TasbihPage />}
        {view === 'names' && <NamesOfAllah />}
        {view === 'flyer' && <FlyerPage />}
        {view === 'visitors' && <TopVisitorsPage />}
        {view === 'voucher' && <VoucherPage />}
        {view === 'birthdays' && <BirthdaysPage />}
        {view === 'receipts' && <ReceiptsPage />}
        {view === 'secrets' && <SecretsPage />}
        {view === 'more' && <MorePage onOpen={(k) => go(k as View)} />}
        {view === 'settings' && <SettingsPage />}
        </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
