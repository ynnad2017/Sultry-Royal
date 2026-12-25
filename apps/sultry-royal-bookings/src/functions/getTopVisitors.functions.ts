import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

const KEY = `RIGHT(regexp_replace(COALESCE("phoneNumber", ''), '[^0-9]', '', 'g'), 9)`;

export const getTopVisitors = signedInFn({
  method: 'GET',
  description: 'Lists returning clients with their number of completed visits and total paid',
}).handler(async () => {
  const res = await zite.sql({
    query: `SELECT ${KEY} AS key,
        (ARRAY_AGG("clientName" ORDER BY "sessionStart" DESC))[1] AS name,
        (ARRAY_AGG("phoneNumber" ORDER BY "sessionStart" DESC))[1] AS phone,
        COUNT(*) AS visits,
        COALESCE(SUM(COALESCE("price",0) + COALESCE("tips",0)), 0) AS paid,
        MAX("sessionStart") AS last, MIN("sessionStart") AS first,
        COALESCE(SUM("tips"), 0) AS tips,
        (ARRAY_AGG(COALESCE("customServiceName", "massageType") ORDER BY "sessionStart" DESC))[1] AS service,
        ARRAY_AGG(to_char("sessionStart", 'YYYY-MM-DD') ORDER BY "sessionStart" DESC) AS dates
      FROM "Bookings"
      WHERE "status" = 'Completed' AND ${KEY} <> ''
      GROUP BY 1 HAVING COUNT(*) >= 2
      ORDER BY visits DESC, last DESC LIMIT 200`,
  });
  return (res.rows as any[]).map((r) => ({
    key: String(r.key),
    name: String(r.name ?? 'Client'),
    phone: r.phone ? String(r.phone) : '',
    visits: Number(r.visits) || 0,
    paid: Number(r.paid) || 0,
    last: r.last ? String(r.last) : null,
    first: r.first ? String(r.first) : null,
    tips: Number(r.tips) || 0,
    service: r.service ? String(r.service) : '',
    dates: (Array.isArray(r.dates) ? r.dates : []).map(String).slice(0, 12),
  }));
});
