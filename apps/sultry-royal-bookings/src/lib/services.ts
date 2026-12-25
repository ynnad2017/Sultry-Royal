import { format } from 'date-fns';

export const SERVICE_OPTIONS = [
  { value: 'Custom', label: 'Custom service', custom: true },
  { value: 'Candies', label: 'Candies', custom: true },
] as const;

type B = Record<string, any>;

export const serviceName = (b: B) =>
  (b.massageType === 'Custom' && b.customServiceName) || b.customServiceName || b.massageType || '—';

/** The original price agreed at booking time — never changes after edits. */
export const bookedPrice = (b: B) => Number(b.bookedPrice ?? b.price ?? 0);

export const paymentLabel = (b: B) =>
  b.paymentMethod === 'Split'
    ? `Split — €${b.cashAmount ?? 0} cash / €${b.cardAmount ?? 0} card`
    : b.paymentMethod || '—';

export function confirmationText(b: B) {
  const d = b.sessionStart ? new Date(b.sessionStart) : null;
  const lines = [
    '👑 *SULTRY ROYAL — Appointment Confirmation*',
    '',
    `👤 Client: ${b.clientName ?? ''}`,
    `📞 Phone: ${b.phoneNumber ?? ''}`,
    `💆 Service: ${serviceName(b)}`,
    d ? `📅 Date: ${format(d, 'EEEE d MMMM yyyy')}` : '',
    d ? `⏰ Time: ${format(d, 'HH:mm')}` : '',
    b.extraService ? `➕ Extra: €${b.extraService}` : '',
    b.candiesPrice ? `🍬 Candies: €${b.candiesPrice}` : '',
    `💶 Booked price: €${bookedPrice(b)}`,
    `💳 Payment: ${paymentLabel(b)}`,
    b.status ? `📌 Status: ${b.status}` : '',
    b.importantNotes ? `⚠️ IMPORTANT: ${b.importantNotes}` : '',
    b.notes ? `📝 Notes: ${b.notes}` : '',
  ];
  return lines.filter((l, i) => l !== '' || i === 1).join('\n');
}

const MY_KEY = 'sr-my-whatsapp';
export const getMyNumber = () => localStorage.getItem(MY_KEY) ?? '';
export const setMyNumber = (n: string) => localStorage.setItem(MY_KEY, n);

/** Tiny stale-while-revalidate cache so pages render instantly on return. */
export const cache = {
  get<T>(k: string): T | null {
    try { const v = localStorage.getItem('sr-cache-' + k); return v ? (JSON.parse(v) as T) : null; } catch { return null; }
  },
  set(k: string, v: unknown) {
    try { localStorage.setItem('sr-cache-' + k, JSON.stringify(v)); } catch { /* full */ }
  },
};

/** Owner settings saved on this phone. */
export type Settings = { address: string; practitioner: string; whatsapp: string; theme: string; showWeather: boolean; showMalik: boolean; showRevenue: boolean; colors: string };
const SKEY = 'sr-settings';
const DEFAULTS: Settings = { address: 'Rue du midi 133', practitioner: 'Malik', whatsapp: '', theme: 'gold', showWeather: true, showMalik: true, showRevenue: true, colors: 'gold' };
export const getSettings = (): Settings => { try { return { ...DEFAULTS, whatsapp: getMyNumber(), ...JSON.parse(localStorage.getItem(SKEY) || '{}') }; } catch { return DEFAULTS; } };
export const saveSettings = (s: Settings) => { localStorage.setItem(SKEY, JSON.stringify(s)); if (s.whatsapp) setMyNumber(s.whatsapp); window.dispatchEvent(new Event('sr-settings')); };
export const firstName = (n?: string | null) => (n ?? '').trim().split(/\s+/)[0] ?? '';
