import { z } from 'zod/v3';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';

const CASH = `CASE WHEN "paymentMethod" = 'Cash' THEN COALESCE("price",0) WHEN "paymentMethod" = 'Split' THEN COALESCE("cashAmount",0) ELSE 0 END`;
const FAM = `CASE WHEN "massageType" = 'Family Pure Massage' THEN COALESCE("price",0) ELSE 0 END`;
const CANDY = `CASE WHEN "massageType" = 'Candies' THEN COALESCE("price",0) ELSE COALESCE("candiesPrice",0) END`;
const CARD = `CASE WHEN "paymentMethod" = 'Credit Card' THEN COALESCE("price",0) WHEN "paymentMethod" = 'Split' THEN COALESCE("cardAmount",0) ELSE 0 END`;

// Minutes as Date.getTimezoneOffset gives them (UTC minus local) for a named time zone, right now.
function zoneOffset(timeZone: string) {
  try {
    const now = new Date();
    const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(now).map((p) => [p.type, p.value]));
    const local = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
    return Math.round((Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), now.getUTCHours(), now.getUTCMinutes()) - local) / 60000);
  } catch { return 0; }
}

export const getDashboardStats = signedInFn({
  method: 'GET',
  description: 'Gets dashboard statistics for bookings',
})
  .validator(z.object({ timezoneOffset: z.number().optional(), timeZone: z.string().optional() }))
  .handler(async ({ data: input }): Promise<any> => {
    const offMin = Math.round(input.timeZone ? zoneOffset(input.timeZone) : input.timezoneOffset ?? 0);
    const offsetMs = offMin * 60 * 1000;
    const nowLocal = new Date(Date.now() - offsetMs);
    const y = nowLocal.getUTCFullYear(), m = nowLocal.getUTCMonth(), d = nowLocal.getUTCDate();
    const iso = (days: number) => new Date(Date.UTC(y, m, d + days) + offsetMs).toISOString();
    const dow = (nowLocal.getUTCDay() + 6) % 7;
    const [sod, eod, sow, eow] = [iso(0), iso(1), iso(-dow), iso(7 - dow)];
    const win = (a: string, b: string, expr: string) =>
      `COALESCE(SUM(${expr}) FILTER (WHERE "status" = 'Completed' AND "sessionStart" >= '${a}' AND "sessionStart" < '${b}'), 0)`;

    const [statsRes, todayRes, upRes, weeksRes] = await Promise.all([
      zite.sql({
        query: `SELECT COUNT(*) AS total,
          COUNT(*) FILTER (WHERE "status" = 'Upcoming') AS upcoming,
          COUNT(*) FILTER (WHERE "status" = 'Completed') AS completed,
          COALESCE(SUM("price") FILTER (WHERE "status" = 'Completed'), 0) AS revenue,
          COALESCE(SUM(${CASH}) FILTER (WHERE "status" = 'Completed'), 0) AS cash,
          COALESCE(SUM(${CARD}) FILTER (WHERE "status" = 'Completed'), 0) AS card,
          ${win(sod, eod, CASH)} AS dc, ${win(sod, eod, CARD)} AS dk, ${win(sod, eod, '"price"')} AS dt,
          ${win(sod, eod, FAM)} AS fd, ${win(sow, eow, FAM)} AS fw,
          COALESCE(SUM(${FAM}) FILTER (WHERE "status" = 'Completed'), 0) AS fa,
          COUNT(*) FILTER (WHERE "status" = 'Completed' AND "massageType" = 'Family Pure Massage') AS fn,
          ${win(sod, eod, CANDY)} AS cd, ${win(sow, eow, CANDY)} AS cw,
          COALESCE(SUM(${CANDY}) FILTER (WHERE "status" = 'Completed'), 0) AS ca,
          COUNT(*) FILTER (WHERE "status" = 'Completed' AND ("massageType" = 'Candies' OR COALESCE("candiesPrice",0) > 0)) AS cn,
          ${win(sod, eod, 'COALESCE("tips",0)')} AS td, ${win(sow, eow, 'COALESCE("tips",0)')} AS tw,
          COALESCE(SUM("tips") FILTER (WHERE "status" = 'Completed'), 0) AS ta,
          ${win(sow, eow, CASH)} AS wc, ${win(sow, eow, CARD)} AS wk, ${win(sow, eow, '"price"')} AS wt
        FROM "Bookings"`,
      }),
      zite.sql({ query: `SELECT b.*, (SELECT COUNT(*) FROM "Bookings" v WHERE v."status" = 'Completed' AND RIGHT(regexp_replace(COALESCE(v."phoneNumber", ''), '[^0-9]', '', 'g'), 9) = RIGHT(regexp_replace(COALESCE(b."phoneNumber", ''), '[^0-9]', '', 'g'), 9)) AS "completedVisits", (SELECT COALESCE(SUM(COALESCE(v."price",0) + COALESCE(v."tips",0)), 0) FROM "Bookings" v WHERE v."status" = 'Completed' AND RIGHT(regexp_replace(COALESCE(v."phoneNumber", ''), '[^0-9]', '', 'g'), 9) = RIGHT(regexp_replace(COALESCE(b."phoneNumber", ''), '[^0-9]', '', 'g'), 9)) AS "totalPaid" FROM "Bookings" b WHERE b."sessionStart" >= '${sod}' AND b."sessionStart" < '${eod}' ORDER BY b."sessionStart" ASC LIMIT 50` }),
      zite.sql({ query: `SELECT b.*, (SELECT COUNT(*) FROM "Bookings" v WHERE v."status" = 'Completed' AND RIGHT(regexp_replace(COALESCE(v."phoneNumber", ''), '[^0-9]', '', 'g'), 9) = RIGHT(regexp_replace(COALESCE(b."phoneNumber", ''), '[^0-9]', '', 'g'), 9)) AS "completedVisits", (SELECT COALESCE(SUM(COALESCE(v."price",0) + COALESCE(v."tips",0)), 0) FROM "Bookings" v WHERE v."status" = 'Completed' AND RIGHT(regexp_replace(COALESCE(v."phoneNumber", ''), '[^0-9]', '', 'g'), 9) = RIGHT(regexp_replace(COALESCE(b."phoneNumber", ''), '[^0-9]', '', 'g'), 9)) AS "totalPaid" FROM "Bookings" b WHERE b."status" = 'Upcoming' AND b."sessionStart" >= '${eod}' ORDER BY b."sessionStart" ASC LIMIT 10` }),
      zite.sql({
        query: `SELECT to_char(date_trunc('week', "sessionStart" - interval '${offMin} minutes'), 'YYYY-MM-DD') AS wk,
          COALESCE(SUM("price"), 0) AS total, COALESCE(SUM(${CASH}), 0) AS cash, COALESCE(SUM(${CARD}), 0) AS card, COALESCE(SUM("tips"), 0) AS tips
        FROM "Bookings" WHERE "status" = 'Completed' AND "sessionStart" IS NOT NULL
        GROUP BY 1 ORDER BY 1 DESC LIMIT 52`,
      }),
    ]);

    const s: any = statsRes.rows[0] || {};
    const n = (v: unknown) => Number(v) || 0;
    return {
      totalBookings: n(s.total),
      upcomingCount: n(s.upcoming),
      completedCount: n(s.completed),
      totalRevenue: n(s.revenue),
      cashRevenue: n(s.cash),
      cardRevenue: n(s.card),
      today: { cash: n(s.dc), card: n(s.dk), total: n(s.dt) },
      family: { today: n(s.fd), week: n(s.fw), all: n(s.fa), count: n(s.fn) },
      week: { cash: n(s.wc), card: n(s.wk), total: n(s.wt) },
      weeks: (weeksRes.rows as any[]).map((r) => ({ weekStart: String(r.wk), total: n(r.total), cash: n(r.cash), card: n(r.card), tips: n(r.tips) })),
      candies: { today: n(s.cd), week: n(s.cw), all: n(s.ca), count: n(s.cn) },
      tips: { today: n(s.td), week: n(s.tw), all: n(s.ta) },
      todayBookings: todayRes.rows as any[],
      upcomingBookings: upRes.rows as any[],
    };
  });

export type GetDashboardStatsOutputType = Awaited<ReturnType<typeof getDashboardStats>>;
