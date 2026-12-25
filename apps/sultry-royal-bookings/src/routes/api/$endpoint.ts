import { createFileRoute } from '@tanstack/react-router';
import { signedIn } from 'zitejs/start';
import { classicAnswers, classicHandlers } from '../../lib/classicApi';
import { createBooking } from '../../functions/createBooking.functions';
import { deleteBooking } from '../../functions/deleteBooking.functions';
import { getBookings } from '../../functions/getBookings.functions';
import { getDashboardStats } from '../../functions/getDashboardStats.functions';
import { getLogoData } from '../../functions/getLogoData.functions';
import { sendDayBeforeReminders } from '../../functions/sendDayBeforeReminders.functions';
import { sendSmsReminders } from '../../functions/sendSmsReminders.functions';
import { updateBooking } from '../../functions/updateBooking.functions';

// Classic's /api/<id> URLs, for callers outside the app. Outside callers reach the publicFn ones; a signedInFn
// answers only the app's own pages. Delete this file and src/lib/classicApi.ts once nothing calls them.
const functions = {
  createBooking,
  deleteBooking,
  getBookings,
  getDashboardStats,
  getLogoData,
  sendDayBeforeReminders,
  sendSmsReminders,
  updateBooking,
};

export const Route = createFileRoute('/api/$endpoint')({
  // The browser's bundle keeps staticData, and with it these functions, which is what keeps them in the build.
  staticData: { description: "Classic's /api/<id> URLs", classicApi: Object.keys(functions) },
  server: {
    middleware: [classicAnswers, signedIn],
    handlers: classicHandlers(functions),
  },
});
