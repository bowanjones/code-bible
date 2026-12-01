// reminders.js
// Reading reminders, added to the reader's own calendar (Apple Calendar, Google Calendar,
// Outlook...). The reader picks how often (every day, weekdays, chosen days, once a week,
// once a month), what time, and for how long, and we make a repeating calendar event with
// an alert at that time. Calendars remind people reliably on every device, with no server,
// no account, and nothing to switch on, and the reader can change or delete it any time.
//
// (Phone notifications sent by the app itself would need a small server to send them at
// the right time; see docs/REMINDERS.md.)
//
// The saved choice lives in Storage.state.reminder and syncs like the goal (last change wins).

const REMINDER_FREQS = {
  none: 'No reminders',
  daily: 'Every day',
  weekdays: 'Weekdays',
  days: 'Days I choose',
  weekly: 'Once a week',
  monthly: 'Once a month'
};
const REMINDER_MINUTES = [5, 10, 15, 30, 45, 60];
const WEEKDAY_CODES = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const Reminders = {
  DEFAULT: { freq: 'daily', days: [1, 2, 3, 4, 5], day: 0, date: 1, time: '07:00', minutes: 15 },

  // A tidy copy of a saved choice, filling in anything missing.
  normalize(p) {
    const r = Object.assign({}, this.DEFAULT, p || {});
    if (!REMINDER_FREQS[r.freq]) r.freq = 'daily';
    r.days = [...new Set((r.days || []).map(Number).filter(d => d >= 0 && d <= 6))].sort();
    if (!r.days.length) r.days = this.DEFAULT.days.slice();
    r.day = Math.min(6, Math.max(0, Number(r.day) || 0));
    r.date = Math.min(28, Math.max(1, Number(r.date) || 1));      // 28 so it happens every month
    r.time = /^\d\d:\d\d$/.test(r.time) ? r.time : '07:00';
    r.minutes = Math.min(180, Math.max(1, Number(r.minutes) || 15));
    return r;
  },

  // The repeat rule, in the calendar standard (RFC 5545).
  rrule(p) {
    const r = this.normalize(p);
    if (r.freq === 'daily' || r.freq === 'none') return 'FREQ=DAILY';
    if (r.freq === 'weekdays') return 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR';
    if (r.freq === 'days') return 'FREQ=WEEKLY;BYDAY=' + r.days.map(d => WEEKDAY_CODES[d]).join(',');
    if (r.freq === 'weekly') return 'FREQ=WEEKLY;BYDAY=' + WEEKDAY_CODES[r.day];
    return 'FREQ=MONTHLY;BYMONTHDAY=' + r.date;
  },

  // In words: "Every day at 7:00 AM, 15 minutes".
  describe(p) {
    const r = this.normalize(p);
    if (r.freq === 'none') return 'No reminders';
    const [h, m] = r.time.split(':').map(Number);
    const time = `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    const when = r.freq === 'days' ? (r.days.length === 7 ? 'Every day' : 'Every ' + r.days.map(d => WEEKDAY_NAMES[d].slice(0, 3)).join(', '))
      : r.freq === 'weekly' ? 'Every ' + WEEKDAY_NAMES[r.day]
      : r.freq === 'monthly' ? `On the ${r.date}${['th', 'st', 'nd', 'rd'][(r.date % 100 > 10 && r.date % 100 < 14) ? 0 : Math.min(r.date % 10, 4) % 4] || 'th'} of each month`
      : REMINDER_FREQS[r.freq];
    const len = r.minutes >= 60 && r.minutes % 60 === 0 ? `${r.minutes / 60} hour${r.minutes === 60 ? '' : 's'}` : `${r.minutes} minutes`;
    return `${when} at ${time}, ${len}`;
  },

  // The first time the reminder happens, on or after `from`, as a local date and time.
  firstStart(p, from) {
    const r = this.normalize(p);
    const [h, m] = r.time.split(':').map(Number);
    const d = new Date(from || Date.now());
    d.setHours(h, m, 0, 0);
    if (d < (from || new Date())) d.setDate(d.getDate() + 1);
    const ok = x => r.freq === 'daily' ? true
      : r.freq === 'weekdays' ? x.getDay() >= 1 && x.getDay() <= 5
      : r.freq === 'days' ? r.days.includes(x.getDay())
      : r.freq === 'weekly' ? x.getDay() === r.day
      : x.getDate() === r.date;
    for (let i = 0; i < 62 && !ok(d); i++) d.setDate(d.getDate() + 1);
    return d;
  },

  // "20261201T070000": local time with no time zone, so the calendar uses the reader's own.
  stamp(d) {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}T${p(d.getHours())}${p(d.getMinutes())}00`;
  },

  // A calendar file (.ics) with one repeating event and an alert when it starts.
  ics(p, opts) {
    const r = this.normalize(p);
    const o = Object.assign({ url: '', from: new Date(), uid: 'code-bible-reading' }, opts);
    const start = this.firstStart(r, o.from);
    const end = new Date(start.getTime() + r.minutes * 60000);
    const esc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const nowStamp = new Date(o.from).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const desc = `Time to read. ${r.minutes} minutes with Code Bible.` + (o.url ? `\n${o.url}` : '');
    return [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Code Bible//Reading reminder//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${o.uid}-${this.stamp(start)}@code-bible`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${this.stamp(start)}`,
      `DTEND:${this.stamp(end)}`,
      `RRULE:${this.rrule(r)}`,
      'SUMMARY:Read with Code Bible',
      `DESCRIPTION:${esc(desc)}`,
      ...(o.url ? [`URL:${o.url}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to read', 'TRIGGER:PT0M', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n');
  },

  // The same event as a Google Calendar link (it opens Google Calendar ready to save).
  googleUrl(p, opts) {
    const r = this.normalize(p);
    const o = Object.assign({ url: '', from: new Date() }, opts);
    const start = this.firstStart(r, o.from);
    const end = new Date(start.getTime() + r.minutes * 60000);
    const q = new URLSearchParams({
      action: 'TEMPLATE',
      text: 'Read with Code Bible',
      dates: `${this.stamp(start)}/${this.stamp(end)}`,
      recur: 'RRULE:' + this.rrule(r),
      details: `Time to read. ${r.minutes} minutes with Code Bible.` + (o.url ? `\n${o.url}` : '')
    });
    return 'https://calendar.google.com/calendar/render?' + q.toString();
  }
};

// ---------------------------------------------------------------- Settings > Reminders
// Draws the reminder picker. Saves the choice as it changes; "Add to calendar" then asks which calendar.
function renderReminderSettings() {
  const box = document.getElementById('reminderPicker');
  if (!box || typeof Storage === 'undefined') return;
  const r = Reminders.normalize(Storage.state.reminder);
  const save = changes => {
    Storage.state.reminder = Object.assign(Reminders.normalize(Storage.state.reminder), changes, { updatedAt: Date.now() });
    Storage.save();
    renderReminderSettings();
    if (typeof renderGoalReminderChoice === 'function') renderGoalReminderChoice();
  };
  const chip = (label, active, attrs) => `<button type="button" class="chip${active ? ' active' : ''}" ${attrs}>${label}</button>`;
  box.innerHTML = `
    <p class="hint" style="margin:0 0 8px;">How often</p>
    <div class="section-chips reminder-freq">${Object.entries(REMINDER_FREQS).map(([k, v]) => chip(v, r.freq === k, `data-freq="${k}"`)).join('')}</div>
    ${r.freq === 'none' ? `<p class="reminder-summary" id="reminderSummary">No reminders. Read whenever suits you, and pick a time here any time you’d like a nudge.</p>` : `
    ${r.freq === 'days' ? `<div class="section-chips reminder-days">${WEEKDAY_NAMES.map((n, i) => chip(n.slice(0, 3), r.days.includes(i), `data-day="${i}"`)).join('')}</div>` : ''}
    ${r.freq === 'weekly' ? `<div class="section-chips reminder-weekday">${WEEKDAY_NAMES.map((n, i) => chip(n.slice(0, 3), r.day === i, `data-weekday="${i}"`)).join('')}</div>` : ''}
    ${r.freq === 'monthly' ? `<label class="reminder-row">Day of the month <select id="reminderDate">${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}"${r.date === i + 1 ? ' selected' : ''}>${i + 1}</option>`).join('')}</select></label>` : ''}
    <label class="reminder-row">Time <input type="time" id="reminderTime" value="${r.time}"></label>
    <p class="hint" style="margin:10px 0 8px;">For how long</p>
    <div class="section-chips reminder-minutes">${REMINDER_MINUTES.map(m => chip(m === 60 ? '1 hour' : `${m} min`, r.minutes === m, `data-minutes="${m}"`)).join('')}</div>
    <p class="reminder-summary" id="reminderSummary">${escapeText(Reminders.describe(r))}</p>
    <div class="reminder-actions">
      <button type="button" class="primary-btn" id="reminderAddBtn" aria-expanded="false" aria-controls="reminderChoices">Add to calendar</button>
      <div class="reminder-choices" id="reminderChoices" hidden>
        <p class="hint" style="margin:0 0 8px;">Which calendar do you use?</p>
        <button type="button" class="secondary-btn" id="reminderIcsBtn">Apple Calendar <small>(iPhone, iPad, Mac) or Outlook</small></button>
        <a class="secondary-btn" id="reminderGoogleBtn" target="_blank" rel="noopener" href="${escapeText(Reminders.googleUrl(r, { url: appUrl() }))}">Google Calendar</a>
      </div>
    </div>`}`;
  box.querySelectorAll('[data-freq]').forEach(b => { b.onclick = () => save({ freq: b.dataset.freq }); });
  if (r.freq === 'none') return;
  const add = document.getElementById('reminderAddBtn'), choices = document.getElementById('reminderChoices');
  add.onclick = () => { choices.hidden = !choices.hidden; add.setAttribute('aria-expanded', choices.hidden ? 'false' : 'true'); };
  box.querySelectorAll('[data-day]').forEach(b => {
    b.onclick = () => {
      const d = Number(b.dataset.day), days = r.days.includes(d) ? r.days.filter(x => x !== d) : r.days.concat(d);
      if (days.length) save({ days });
    };
  });
  box.querySelectorAll('[data-weekday]').forEach(b => { b.onclick = () => save({ day: Number(b.dataset.weekday) }); });
  box.querySelectorAll('[data-minutes]').forEach(b => { b.onclick = () => save({ minutes: Number(b.dataset.minutes) }); });
  const date = document.getElementById('reminderDate');
  if (date) date.onchange = () => save({ date: Number(date.value) });
  document.getElementById('reminderTime').onchange = e => save({ time: e.target.value });
  document.getElementById('reminderIcsBtn').onclick = () => {
    const blob = new Blob([Reminders.ics(Storage.state.reminder, { url: appUrl() })], { type: 'text/calendar' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'code-bible-reminder.ics';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    if (typeof toast === 'function') toast('Open the downloaded file to add the reminder to your calendar.');
  };
}

function appUrl() {
  try { return location.origin + location.pathname.replace(/index\.html$/, ''); } catch (e) { return ''; }
}

if (typeof module !== 'undefined' && module.exports) module.exports = { Reminders, REMINDER_FREQS, REMINDER_MINUTES };
