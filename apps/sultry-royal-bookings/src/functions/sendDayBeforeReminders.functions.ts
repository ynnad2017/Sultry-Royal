import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

const toE164 = (p: string) => {
  let n = p.replace(/[^0-9+]/g, '');
  if (n.startsWith('00')) n = '+' + n.slice(2);
  else if (n.startsWith('0')) n = '+32' + n.slice(1);
  else if (!n.startsWith('+')) n = '+' + n;
  return n;
};

export const sendDayBeforeReminders = signedInFn({
  method: 'POST',
  description: 'Sends a gentle WhatsApp reminder to clients with an appointment tomorrow',
})
  .validator(z.object({}))
  .handler(async () => {
    const env = process.env as Record<string, string | undefined>;
    const sid = env.ZITE_TWILIO_SID, token = env.ZITE_TWILIO_TOKEN, from = env.ZITE_TWILIO_WHATSAPP_FROM;
    if (!sid || !token || !from) throw new Error('Twilio WhatsApp sender is not configured');

    const now = Date.now();
    const { rows } = await zite.sql({
      query: `SELECT * FROM "Bookings" WHERE "status" = 'Upcoming' AND COALESCE("reminder1DaySent", false) = false
        AND "sessionStart" >= '${new Date(now + 18 * 3600e3).toISOString()}' AND "sessionStart" < '${new Date(now + 30 * 3600e3).toISOString()}'`,
    });

    let sent = 0, failed = 0;
    for (const b of rows as any[]) {
      if (!b.phoneNumber) continue;
      const d = new Date(b.sessionStart);
      const time = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Brussels' });
      const day = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Brussels' });
      const body = `Hello ${String(b.clientName ?? '').trim().split(' ')[0]} 🌿\nA gentle reminder of your appointment with Malik tomorrow, ${day} at ${time}.\nLooking forward to seeing you 👑 — Sultry Royal`;
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: 'Basic ' + btoa(`${sid}:${token}`), 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ From: `whatsapp:${from}`, To: `whatsapp:${toE164(b.phoneNumber)}`, Body: body }),
      });
      if (res.ok) { sent++; await zite.bookings.update({ id: b.id, record: { reminder1DaySent: true } }); }
      else { failed++; console.error('Twilio error', await res.text()); }
    }
    return { sent, failed };
  });
