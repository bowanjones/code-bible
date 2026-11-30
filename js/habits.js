// habits.js
// The daily habit side of the app: the check-in streak, the rewards it unlocks (badges to
// show beside your name, titles, and title colours), and the reading goal tracker.
// Everything here is plain logic over a state object (Storage.state), so it's unit-tested
// in Node; Storage wraps it and the Story screen and Settings draw it.
//
// State it uses (all merge cleanly between devices, see cloud.js):
//   checkins  { 'YYYY-MM-DD': true }   one entry per day the app was opened
//   activity  { 'YYYY-MM-DD': { seconds, chapters, stops } }   what was done each day
//   goal      { type, amount, per, updatedAt } or null
//   profile   { name, badge, title, color, showStreak, updatedAt }
//
// The streak counts days in a row the app was opened, and it's gentle: every 7 days in a
// row earns a REST DAY (you can hold up to 2). If you miss a day and have a rest day saved,
// it's used automatically and the streak carries on. Rest days are worked out from the
// check-in dates alone, so they need no extra saved state and agree on every device.
// Rewards unlock by TOTAL days opened, so missing a day never takes anything away and
// nothing is lost when a streak ends. The streak itself is separate: it shows beside your
// name. A few rewards are for reading the whole Bible (see readThroughs below).

const HABIT_REWARDS = [
  // Badges: shown beside your name.
  { id: 'seedling', kind: 'badge', icon: '\u{1F331}', name: 'Seedling', days: 1 },
  { id: 'lamb', kind: 'badge', icon: '\u{1F411}', name: 'Lamb', days: 3 },
  { id: 'dove', kind: 'badge', icon: '\u{1F54A}\u{FE0F}', name: 'Dove', days: 7 },
  { id: 'flame', kind: 'badge', icon: '\u{1F525}', name: 'Flame', days: 10 },
  { id: 'fish', kind: 'badge', icon: '\u{1F41F}', name: 'Fish', days: 14 },
  { id: 'lion', kind: 'badge', icon: '\u{1F981}', name: 'Lion', days: 30 },
  { id: 'star', kind: 'badge', icon: '\u{1F31F}', name: 'Star', days: 40 },
  { id: 'camel', kind: 'badge', icon: '\u{1F42A}', name: 'Camel', days: 50 },
  { id: 'bear', kind: 'badge', icon: '\u{1F43B}', name: 'Bear', days: 75 },
  { id: 'eagle', kind: 'badge', icon: '\u{1F985}', name: 'Eagle', days: 100 },
  { id: 'diamond', kind: 'badge', icon: '\u{1F48E}', name: 'Diamond', days: 150 },
  { id: 'whale', kind: 'badge', icon: '\u{1F40B}', name: 'Whale', days: 200 },
  { id: 'tiger', kind: 'badge', icon: '\u{1F405}', name: 'Tiger', days: 300 },
  { id: 'crown', kind: 'badge', icon: '\u{1F451}', name: 'Crown', days: 365 },
  { id: 'rainbow', kind: 'badge', icon: '\u{1F308}', name: 'Rainbow', days: 500 },
  { id: 'trophy', kind: 'badge', icon: '\u{1F3C6}', name: 'Trophy', days: 1000 },
  { id: 'scroll', kind: 'badge', icon: '\u{1F4DC}', name: 'Whole Bible', readThroughs: 1 },
  { id: 'books', kind: 'badge', icon: '\u{1F4DA}', name: 'Twice Through', readThroughs: 2 },
  { id: 'temple', kind: 'badge', icon: '\u{1F3DB}\u{FE0F}', name: 'Three Times', readThroughs: 3 },
  // Titles: shown under your name.
  { id: 'seeker', kind: 'title', name: 'Seeker', days: 1 },
  { id: 'reader', kind: 'title', name: 'Reader', days: 7 },
  { id: 'disciple', kind: 'title', name: 'Disciple', days: 30 },
  { id: 'steadfast', kind: 'title', name: 'Steadfast', days: 60 },
  { id: 'faithful', kind: 'title', name: 'Faithful', days: 100 },
  { id: 'elder', kind: 'title', name: 'Elder', days: 365 },
  { id: 'pillar', kind: 'title', name: 'Pillar of the Faith', days: 730 },
  { id: 'cover', kind: 'title', name: 'Cover to Cover', readThroughs: 1 },
  { id: 'twice', kind: 'title', name: 'Twice Through', readThroughs: 2 },
  { id: 'scholar', kind: 'title', name: 'Scholar of the Word', readThroughs: 3 },
  // Colours for your title. Each is a CSS variable with a light and a dark shade (style.css),
  // so every colour stays readable in both modes.
  { id: 'plain', kind: 'color', name: 'Plain', days: 0, css: '' },
  { id: 'olive', kind: 'color', name: 'Olive', days: 14, css: 'var(--title-olive)' },
  { id: 'bronze', kind: 'color', name: 'Bronze', days: 30, css: 'var(--title-bronze)' },
  { id: 'ocean', kind: 'color', name: 'Ocean', days: 60, css: 'var(--title-ocean)' },
  { id: 'silver', kind: 'color', name: 'Silver', days: 100, css: 'var(--title-silver)' },
  { id: 'crimson', kind: 'color', name: 'Crimson', days: 200, css: 'var(--title-crimson)' },
  { id: 'gold', kind: 'color', name: 'Gold', days: 365, css: 'var(--title-gold)' },
  { id: 'purple', kind: 'color', name: 'Royal purple', days: 730, css: 'var(--title-purple)' },
  // Styles for your title: drawn by the .title-style-<id> classes in style.css.
  { id: 'none', kind: 'style', name: 'Plain', days: 0 },
  { id: 'underline', kind: 'style', name: 'Underline', days: 21 },
  { id: 'highlight', kind: 'style', name: 'Highlight', days: 60 },
  { id: 'glow', kind: 'style', name: 'Glow', days: 180 },
  { id: 'frame', kind: 'style', name: 'Frame', days: 500 },
  { id: 'gilded', kind: 'style', name: 'Gilded', readThroughs: 1 }
];

const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Goal kinds. `field` is what's counted in each day's activity.
const GOAL_TYPES = {
  minutes: { label: 'Minutes of reading', unit: 'minute', field: 'seconds', scale: 60 },
  chapters: { label: 'Chapters read', unit: 'chapter', field: 'chapters', scale: 1 },
  stops: { label: 'Story stops finished', unit: 'Story stop', field: 'stops', scale: 1 },
  days: { label: 'Days with some reading', unit: 'day', field: null, scale: 1 }
};

const Habits = {
  REWARDS: HABIT_REWARDS,
  GOAL_TYPES,

  // ---------------------------------------------------------------- dates (local time)
  dayKey(date) {
    const d = date ? new Date(date) : new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  },
  keyToDate(key) { const [y, m, d] = key.split('-').map(Number); return new Date(y, m - 1, d); },
  addDays(key, n) { const d = this.keyToDate(key); d.setDate(d.getDate() + n); return this.dayKey(d); },
  // Weeks start on Sunday.
  weekStart(key) { const d = this.keyToDate(key); d.setDate(d.getDate() - d.getDay()); return this.dayKey(d); },

  ensure(state) {
    if (!state.checkins || typeof state.checkins !== 'object') state.checkins = {};
    if (!state.activity || typeof state.activity !== 'object') state.activity = {};
    if (!state.profile || typeof state.profile !== 'object') state.profile = {};
    if (state.goal === undefined) state.goal = null;
    return state;
  },

  // Older saves only kept "streak" and "lastReadDate". Turn that into check-in days once,
  // so nobody loses the streak they already had.
  migrate(state) {
    this.ensure(state);
    if (Object.keys(state.checkins).length || !state.lastReadDate || !(state.streak > 0)) return false;
    const last = new Date(state.lastReadDate);
    if (isNaN(last)) return false;
    const end = this.dayKey(last);
    for (let i = 0; i < Math.min(state.streak, 3650); i++) state.checkins[this.addDays(end, -i)] = true;
    return true;
  },

  // ---------------------------------------------------------------- streak
  totalDays(state) { return Object.keys((state && state.checkins) || {}).filter(k => state.checkins[k]).length; },

  REST_EVERY: 7,      // days in a row that earn one rest day
  REST_MAX: 2,        // most rest days you can hold at once

  // Walks every day from the first check-in to today and returns:
  //   streak    days opened in the current run (rest days keep it going but don't add to it)
  //   best      the longest run ever
  //   restDays  rest days saved right now (0-2)
  //   toNext    days still needed in a row to earn the next rest day (0 when you hold the most)
  //   used      the dates a rest day covered, oldest first
  // Today never counts as missed: there's still time to open the app.
  streakInfo(state, now) {
    const c = (state && state.checkins) || {};
    const keys = Object.keys(c).filter(k => c[k]).sort();
    const info = { streak: 0, best: 0, restDays: 0, toNext: this.REST_EVERY, used: [] };
    if (!keys.length) return info;
    const today = this.dayKey(now);
    const last = keys[keys.length - 1] > today ? keys[keys.length - 1] : today;
    let run = 0, bank = 0, inRow = 0, used = [];
    for (let d = keys[0]; d <= last; d = this.addDays(d, 1)) {
      if (c[d]) {
        run++; inRow++;
        if (inRow >= this.REST_EVERY) { inRow = 0; bank = Math.min(this.REST_MAX, bank + 1); }
      } else if (d !== today) {
        if (run > 0 && bank > 0) { bank--; inRow = 0; used.push(d); }   // a rest day covers it
        else { run = 0; bank = 0; inRow = 0; }                         // the streak starts again
      }
      info.best = Math.max(info.best, run);
    }
    return Object.assign(info, { streak: run, restDays: bank, toNext: bank >= this.REST_MAX ? 0 : this.REST_EVERY - inRow, used });
  },

  // Days in the current streak (see streakInfo).
  streak(state, now) { return this.streakInfo(state, now).streak; },
  bestStreak(state, now) { return this.streakInfo(state, now).best; },

  // ---------------------------------------------------------------- rewards
  isUnlocked(reward, state) {
    if (reward.readThroughs) return this.readThroughCount(state) >= reward.readThroughs;
    return this.totalDays(state) >= (reward.days || 0);
  },

  // How many times the whole Bible has been read: earlier read-throughs (kept when you start
  // again, see Storage.readAgain) plus this one if every chapter is ticked.
  readThroughCount(state) {
    const total = typeof TOTAL_CHAPTERS !== 'undefined' ? TOTAL_CHAPTERS : 1189;
    const done = Object.values((state && state.progress) || {}).filter(Boolean).length;
    return ((state && state.readThroughs) || []).length + (done >= total ? 1 : 0);
  },
  unlocked(state, kind) { return HABIT_REWARDS.filter(r => (!kind || r.kind === kind) && this.isUnlocked(r, state)); },
  // What it takes to unlock a reward, in words.
  requirement(reward) {
    if (reward.readThroughs) return reward.readThroughs === 1 ? 'read the whole Bible' : `read the Bible ${reward.readThroughs} times`;
    return reward.days ? `${reward.days} day${reward.days === 1 ? '' : 's'}` : 'from the start';
  },
  // The next few rewards still to come, nearest first.
  upcoming(state, count) {
    const total = this.totalDays(state);
    return HABIT_REWARDS.filter(r => !r.readThroughs && !this.isUnlocked(r, state))
      .map(r => ({ reward: r, left: r.days - total }))
      .sort((a, b) => a.left - b.left)
      .slice(0, count || 3);
  },

  // Record today's visit. Returns { isNewDay, newUnlocks } so the app can celebrate.
  checkIn(state, now) {
    this.ensure(state);
    const key = this.dayKey(now);
    if (state.checkins[key]) return { isNewDay: false, newUnlocks: [], restUsed: [] };
    const before = new Set(this.unlocked(state).map(r => r.id));
    const prevVisit = Object.keys(state.checkins).filter(k => state.checkins[k] && k < key).sort().pop() || key;
    state.checkins[key] = true;
    const info = this.streakInfo(state, now);
    state.streak = info.streak;
    this.pruneActivity(state, now);
    return {
      isNewDay: true,
      newUnlocks: this.unlocked(state).filter(r => !before.has(r.id)),
      restUsed: info.used.filter(d => d > prevVisit),     // rest days that covered the gap since the last visit
      streakInfo: info
    };
  },

  // What to show beside the reader's name. Choices that aren't unlocked (say, after a
  // reset) fall back to the defaults.
  display(state) {
    this.ensure(state);
    const p = state.profile;
    const ok = (kind, id) => HABIT_REWARDS.find(r => r.kind === kind && r.id === id && this.isUnlocked(r, state));
    const badge = ok('badge', p.badge), title = ok('title', p.title), color = ok('color', p.color), style = ok('style', p.style);
    return {
      name: (p.name || '').trim(),
      badge: badge ? badge.icon : '',
      title: title ? title.name : '',
      color: color ? color.css : '',
      style: style && style.id !== 'none' ? style.id : '',
      showStreak: p.showStreak !== false,
      streak: this.streak(state)
    };
  },

  setProfile(state, changes) {
    this.ensure(state);
    state.profile = Object.assign({}, state.profile, changes, { updatedAt: Date.now() });
    return state.profile;
  },

  // ---------------------------------------------------------------- activity
  addActivity(state, field, amount, now) {
    this.ensure(state);
    const key = this.dayKey(now);
    const day = state.activity[key] || (state.activity[key] = { seconds: 0, chapters: 0, stops: 0 });
    day[field] = (day[field] || 0) + amount;
    return day;
  },
  day(state, key) { return Object.assign({ seconds: 0, chapters: 0, stops: 0 }, (state.activity || {})[key]); },
  // A day "counts" toward a days-a-week goal with a minute of reading, a chapter, or a stop.
  isActiveDay(state, key) { const d = this.day(state, key); return d.seconds >= 60 || d.chapters > 0 || d.stops > 0; },
  pruneActivity(state, now) {
    const cutoff = this.addDays(this.dayKey(now), -400);
    Object.keys(state.activity || {}).forEach(k => { if (k < cutoff) delete state.activity[k]; });
  },

  // ---------------------------------------------------------------- recaps
  // Everything the monthly recap shows, for one calendar month (month is 0-11). For the
  // current month it covers the days so far. Read from: activity (time, chapters, verses,
  // notes, stops per day), checkins (streaks), readOn (which chapters, when) and
  // booksFinished. Activity is kept for about 400 days, so recaps go back about a year.
  monthSummary(state, year, month, now) {
    const today = this.dayKey(now);
    const first = this.dayKey(new Date(year, month, 1));
    const days = [];
    for (let d = first; d.slice(0, 7) === first.slice(0, 7) && d <= today; d = this.addDays(d, 1)) days.push(d);
    const sum = f => days.reduce((n, k) => n + (this.day(state, k)[f] || 0), 0);
    const c = (state && state.checkins) || {};
    let bestRun = 0, run = 0;
    days.forEach(k => { run = c[k] ? run + 1 : 0; bestRun = Math.max(bestRun, run); });
    const inMonth = date => date && date.slice(0, 7) === first.slice(0, 7);
    const byBook = {};
    Object.entries((state && state.readOn) || {}).forEach(([key, date]) => {
      if (!inMonth(date)) return;
      const book = key.slice(0, key.lastIndexOf('-'));
      byBook[book] = (byBook[book] || 0) + 1;
    });
    const topBook = Object.entries(byBook).sort((a, b) => b[1] - a[1])[0] || null;
    const finished = Object.entries((state && state.booksFinished) || {}).filter(([, d]) => inMonth(d)).sort((a, b) => (a[1] < b[1] ? -1 : 1)).map(([b]) => b);
    const minutes = Math.round(sum('seconds') / 60);
    return {
      year, month, key: first.slice(0, 7), daysInMonth: new Date(year, month + 1, 0).getDate(),
      complete: this.dayKey(new Date(year, month + 1, 0)) < today,     // the month is over
      minutes, chapters: sum('chapters'), verses: sum('verses'), notes: sum('notes'), stops: sum('stops'),
      daysRead: days.filter(k => this.isActiveDay(state, k)).length,
      daysOpened: days.filter(k => c[k]).length,
      bestStreak: bestRun,
      restDaysUsed: this.streakInfo(state, now).used.filter(inMonth).length,
      booksFinished: finished,
      topBook: topBook ? { book: topBook[0], chapters: topBook[1] } : null,
      booksTouched: Object.keys(byBook).length,
      empty: !days.some(k => c[k] || this.isActiveDay(state, k))
    };
  },

  // This month and last month side by side, for "up 20% on last month".
  monthCompare(state, year, month, now) {
    const cur = this.monthSummary(state, year, month, now);
    const prev = this.monthSummary(state, month ? year : year - 1, month ? month - 1 : 11, now);
    const change = (a, b) => (b ? Math.round((a - b) / b * 100) : null);
    return { cur, prev, minutesChange: change(cur.minutes, prev.minutes), chaptersChange: change(cur.chapters, prev.chapters) };
  },

  // ---------------------------------------------------------------- goals
  setGoal(state, goal) {
    this.ensure(state);
    if (!goal) { state.goal = { type: null, updatedAt: Date.now() }; return null; }
    const type = GOAL_TYPES[goal.type] ? goal.type : 'minutes';
    const per = type === 'days' ? 'week' : (goal.per === 'week' ? 'week' : 'day');
    let amount = Math.max(1, Math.round(Number(goal.amount) || 1));
    if (type === 'days') amount = Math.min(amount, 7);
    state.goal = { type, amount, per, updatedAt: Date.now() };
    return state.goal;
  },
  activeGoal(state) { const g = state && state.goal; return g && g.type && GOAL_TYPES[g.type] ? g : null; },

  describeGoal(goal) {
    if (!goal || !goal.type) return 'No goal set';
    const t = GOAL_TYPES[goal.type];
    if (goal.type === 'days') return `Read on ${goal.amount} day${goal.amount === 1 ? '' : 's'} a week`;
    return `${goal.amount} ${t.unit}${goal.amount === 1 ? '' : 's'} a ${goal.per}`;
  },

  _value(state, goal, keys) {
    const t = GOAL_TYPES[goal.type];
    if (goal.type === 'days') return keys.filter(k => this.isActiveDay(state, k)).length;
    const raw = keys.reduce((n, k) => n + (this.day(state, k)[t.field] || 0), 0);
    return t.scale > 1 ? Math.floor(raw / t.scale) : raw;
  },
  _periodKeys(goal, key) {
    if (goal.per === 'day') return [key];
    const start = this.weekStart(key);
    return [0, 1, 2, 3, 4, 5, 6].map(i => this.addDays(start, i));
  },

  // Progress toward the goal: this period, the last few periods, and how many in a row were met.
  goalProgress(state, now) {
    const goal = this.activeGoal(state);
    if (!goal) return null;
    const today = this.dayKey(now);
    const current = goal.per === 'day' ? today : this.weekStart(today);
    const step = goal.per === 'day' ? 1 : 7;
    const count = goal.per === 'day' ? 7 : 6;
    // Daily goals show this week, always Sunday to Saturday (days still to come are marked
    // future). Weekly goals show the last few weeks, labelled by the Sunday they start on.
    const history = [];
    if (goal.per === 'day') {
      const sunday = this.weekStart(today);
      for (let i = 0; i < 7; i++) {
        const key = this.addDays(sunday, i);
        const future = key > today;
        const value = future ? 0 : this._value(state, goal, [key]);
        history.push({ key, value, met: !future && value >= goal.amount, current: key === today, future, label: DAY_SHORT[i] });
      }
    } else {
      for (let i = count - 1; i >= 0; i--) {
        const start = this.addDays(current, -step * i);
        const value = this._value(state, goal, this._periodKeys(goal, start));
        const d = this.keyToDate(start);
        history.push({ key: start, value, met: value >= goal.amount, current: i === 0, future: false, label: `${d.getMonth() + 1}/${d.getDate()}` });
      }
    }
    const now0 = history.find(h => h.current);
    let inRow = now0.met ? 1 : 0;
    for (let i = 1; i < 400; i++) {
      const start = this.addDays(current, -step * i);
      if (this._value(state, goal, this._periodKeys(goal, start)) >= goal.amount) inRow++; else break;
    }
    const unit = GOAL_TYPES[goal.type].unit;
    return {
      goal, value: now0.value, target: goal.amount, met: now0.met, inRow, history,
      periodLabel: goal.per === 'day' ? 'today' : 'this week',
      unitLabel: unit + (goal.amount === 1 ? '' : 's'),
      fraction: Math.min(1, now0.value / goal.amount)
    };
  }
};

if (typeof module !== 'undefined' && module.exports) module.exports = { Habits, HABIT_REWARDS, GOAL_TYPES };
