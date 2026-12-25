import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

// Belgium supports alphanumeric sender names, so clients see "SultryRoyal"
const SENDER = 'SultryRoyal';

function toE164(phone: string) {
  let n = phone.replace(/[^0-9+]/g, '');
  if (n.startsWith('+')) return n;
  if (n.startsWith('00')) return '+' + n.slice(2);
  if (n.startsWith('0')) return '+32' + n.slice(1);
  return '+' + n;
}

const timeFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Brussels', hour: '2-digit', minute: '2-digit' });
const dayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit' });

export const sendSmsReminders = signedInFn({
  method: 'POST',
  description: "Texts tomorrow's clients an SMS reminder",
})
  .validator(z.object({}))
  .handler(async () => {
    const tomorrow = dayFmt.format(new Date(Date.now() + 24 * 3600 * 1000));
    const { records } = await zite.bookings.findAll({ filters: { status: 'Upcoming' }, limit: 2000 });
    const due = records.filter(
      (b) => b.sessionStart && b.phoneNumber && !b.reminder1DaySent && dayFmt.format(new Date(b.sessionStart)) === tomorrow,
    );

    const auth = btoa(`${process.env.ZITE_TWILIO_SID}:${process.env.ZITE_TWILIO_TOKEN}`);
    let sent = 0;
    const failed: string[] = [];

    for (const b of due) {
      const first = (b.clientName ?? '').trim().split(/\s+/)[0] || 'there';
      const body = `Hello ${first}, a friendly reminder of your massage tomorrow at ${timeFmt.format(new Date(b.sessionStart!))}. See you soon! — Sultry Royal`;
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${process.env.ZITE_TWILIO_SID}/Messages.json`, {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ To: toE164(b.phoneNumber!), From: SENDER, Body: body }),
      });
      if (res.ok) {
        sent++;
        await zite.bookings.update({ id: b.id, record: { reminder1DaySent: true } });
      } else {
        console.error('Twilio SMS failed', b.id, await res.text());
        failed.push(b.clientName ?? b.id);
      }
    }
    return { sent, failed };
  });
