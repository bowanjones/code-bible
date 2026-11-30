# Reading reminders

## What's built: calendar reminders

Settings > **Reading reminders** lets a reader choose:

- **How often:** every day, weekdays, days they pick, once a week (which day), or once a
  month (which date, 1-28 so it happens every month).
- **What time**, and **for how long** (5, 10, 15, 30, 45 minutes or an hour).

Then **Add to Apple or Outlook Calendar** downloads a calendar file (`.ics`) with one
repeating event and an alert when it starts, and **Add to Google Calendar** opens Google
Calendar ready to save the same event. The logic is in `js/reminders.js` and unit-tested in
`tests/unit/reminders.test.js`.

Why a calendar: it works on every phone and computer, today, with no server, no account and
nothing to switch on, and the reminder still arrives if the app is closed or the phone was
offline. The reader stays in control: they change or delete it in their calendar.

On an iPhone, if the app was added to the Home Screen and the download does nothing, open
the site in Safari and add the reminder from there (Apple limits downloads inside Home Screen
web apps).

## Possible next step: notifications from the app itself

A Home Screen web app *can* show notifications on iPhone (iOS 16.4 and later) and Android, but
only as **push notifications sent from a server** at the right time. A web page can't schedule
a notification for later on its own. Doing this would mean:

1. A one-time pair of "VAPID" keys; the public one goes in the app, the private one is kept
   as a Supabase secret.
2. A `push_subscriptions` table in Supabase (with row-level security, like the other tables)
   holding each device's subscription and the reader's reminder choice and time zone.
3. A small Supabase Edge Function that runs every 15 minutes (Supabase's scheduler) and sends
   a notification to everyone whose reminder time has come.
4. A notification handler in `sw.js`, and an "Allow notifications" button in Settings (iPhone
   only offers it once the app is on the Home Screen).

The calendar reminder covers the same need without any of that, so it's a good place to start.
