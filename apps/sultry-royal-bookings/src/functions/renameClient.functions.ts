import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

export const renameClient = signedInFn({
  method: 'POST',
  description: "Renames a client on every booking with the same phone number",
})
  .validator(z.object({ phoneKey: z.string().regex(/^[0-9]{6,9}$/), name: z.string().min(1).max(120) }))
  .handler(async ({ data }) => {
    const { rows } = await zite.sql({ query: `SELECT "id" FROM "Bookings" WHERE RIGHT(regexp_replace(COALESCE("phoneNumber", ''), '[^0-9]', '', 'g'), 9) = '${data.phoneKey}' LIMIT 500` });
    await Promise.all((rows as { id: string }[]).map((r) => zite.bookings.update({ id: r.id, record: { clientName: data.name.trim() } })));
    return { updated: rows.length };
  });
