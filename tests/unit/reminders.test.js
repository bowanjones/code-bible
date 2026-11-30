// js/reminders.js: reading reminders as a repeating calendar event.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Reminders } = require('../../js/reminders.js');

const MON = new Date(2026, 10, 30, 9, 0);              // Monday 30 Nov 2026, 9:00 am

test('the repeat rule for each choice', () => {
  assert.equal(Reminders.rrule({ freq: 'daily' }), 'FREQ=DAILY');
  assert.equal(Reminders.rrule({ freq: 'weekdays' }), 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR');
  assert.equal(Reminders.rrule({ freq: 'days', days: [6, 0, 3] }), 'FREQ=WEEKLY;BYDAY=SU,WE,SA');
  assert.equal(Reminders.rrule({ freq: 'weekly', day: 0 }), 'FREQ=WEEKLY;BYDAY=SU');
  assert.equal(Reminders.rrule({ freq: 'monthly', date: 31 }), 'FREQ=MONTHLY;BYMONTHDAY=28', 'kept to 28 so it happens every month');
});

test('described in plain words', () => {
  assert.equal(Reminders.describe({ freq: 'daily', time: '07:00', minutes: 15 }), 'Every day at 7:00 AM, 15 minutes');
  assert.equal(Reminders.describe({ freq: 'weekly', day: 3, time: '21:30', minutes: 60 }), 'Every Wednesday at 9:30 PM, 1 hour');
  assert.equal(Reminders.describe({ freq: 'monthly', date: 2, time: '12:05', minutes: 5 }), 'On the 2nd of each month at 12:05 PM, 5 minutes');
  assert.equal(Reminders.describe({ freq: 'days', days: [1, 3, 5], time: '06:00', minutes: 30 }), 'Every Mon, Wed, Fri at 6:00 AM, 30 minutes');
});

test('the first reminder is the next time that matches the choice', () => {
  assert.equal(Reminders.stamp(Reminders.firstStart({ freq: 'daily', time: '07:00' }, MON)), '20261201T070000', 'already past 7 today, so tomorrow');
  assert.equal(Reminders.stamp(Reminders.firstStart({ freq: 'daily', time: '21:00' }, MON)), '20261130T210000', 'later today');
  assert.equal(Reminders.stamp(Reminders.firstStart({ freq: 'weekly', day: 0, time: '08:00' }, MON)), '20261206T080000', 'next Sunday');
  assert.equal(Reminders.stamp(Reminders.firstStart({ freq: 'monthly', date: 15, time: '08:00' }, MON)), '20261215T080000');
});

test('the calendar file has one repeating event with an alert, and the Google link matches', () => {
  const ics = Reminders.ics({ freq: 'weekdays', time: '06:30', minutes: 10 }, { from: MON, url: 'https://example.org/code-bible/' });
  assert.match(ics, /^BEGIN:VCALENDAR\r\n/);
  assert.match(ics, /\r\nDTSTART:20261201T063000\r\n/);
  assert.match(ics, /\r\nDTEND:20261201T064000\r\n/);
  assert.match(ics, /\r\nRRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR\r\n/);
  assert.match(ics, /BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:Time to read\r\nTRIGGER:PT0M\r\nEND:VALARM/);
  assert.match(ics, /END:VCALENDAR\r\n$/);
  const g = new URL(Reminders.googleUrl({ freq: 'weekdays', time: '06:30', minutes: 10 }, { from: MON }));
  assert.equal(g.hostname, 'calendar.google.com');
  assert.equal(g.searchParams.get('dates'), '20261201T063000/20261201T064000');
  assert.equal(g.searchParams.get('recur'), 'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR');
});
