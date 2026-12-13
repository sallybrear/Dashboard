/* =========================================================
   Planner app
   1. Date helpers
   2. Saving and loading
   3. Example data (shown the first time someone opens it)
   4. Small building blocks (task row, event row, forms)
   5. Pages: Today, Tasks (week board), Calendar (month)
   6. Clicks, forms, menu, pop-up, toast
   7. Start the app
   ========================================================= */
{

// ---------- 1. Date helpers ----------
// Dates are stored as text like "2026-12-13" so they are easy to save and compare.
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
const weekStart = s => addDays(s, -((parse(s).getDay() + 6) % 7)); // weeks start on Monday
const monthStart = s => s.slice(0, 8) + '01';
const addMonths = (s, n) => { const d = parse(s); return ymd(new Date(d.getFullYear(), d.getMonth() + n, 1)); };
const fmt = (s, o) => parse(s).toLocaleDateString(undefined, o);
const fmtTime = t => {
  if (!t) return '';
  const [h, m] = t.split(':').map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
};
const dayLabel = s => {
  const t = today();
  if (s === t) return 'Today';
  if (s === addDays(t, 1)) return 'Tomorrow';
  if (s === addDays(t, -1)) return 'Yesterday';
  return fmt(s, { weekday: 'short', month: 'short', day: 'numeric' });
};
const greeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

// ---------- 2. Saving and loading ----------
// Everything is saved in the buyer's own browser (localStorage). No account needed.
const KEY = 'planner-data-v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { tasks: [], events: [], ...JSON.parse(raw) };
  } catch (e) { /* storage blocked or unreadable: fall back to examples */ }
  return examples();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* keep working in memory */ }
}

// ---------- 3. Example data ----------
function examples() {
  const t = today(), on = n => addDays(t, n);
  const task = (title, date, priority = 'none', time = '', done = false) =>
    ({ id: uid(), title, date, time, priority, done, sample: true });
  const event = (title, date, time, color) => ({ id: uid(), title, date, time, color, sample: true });
  return {
    version: 1,
    tasks: [
      task('Finish chapter 3 reading', t, 'high', '09:00'),
      task('Reply to emails', t, 'medium', '', true),
      task('Grocery run', t, 'low', '17:30'),
      task('Morning workout', on(-1), 'none', '07:00', true),
      task('Book dentist appointment', on(-1), 'medium'),
      task('Update resume', on(-2), 'low'),
      task('Project outline due', on(1), 'high', '10:00'),
      task('Laundry', on(2), 'low'),
      task('Study group prep', on(3), 'medium'),
      task('Plan next week', on(6))
    ],
    events: [
      event('Yoga class', on(-3), '18:00', 'sage'),
      event('Study group', on(3), '16:00', 'sky'),
      event('Birthday dinner', on(5), '19:30', 'lilac'),
      event('Dentist', on(9), '11:00', 'sand')
    ]
  };
}

let state = load();
save();
const ui = { page: 'today', week: weekStart(today()), month: monthStart(today()), sel: today() };

// ---------- 4. Small building blocks ----------
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PRIOS = ['high', 'medium', 'low', 'none'];
const PRIO_NAME = { high: 'High', medium: 'Medium', low: 'Low', none: 'None' };
const COLORS = ['sky', 'sage', 'lilac', 'sand', 'rose']; // first one is the default
const rank = { high: 0, medium: 1, low: 2, none: 3 };

const icon = {
  check: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>',
  left: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};

// Not done first, then by time, then by priority
const order = (a, b) => a.done - b.done || (a.time || '99').localeCompare(b.time || '99') || rank[a.priority] - rank[b.priority];
const tasksOn = d => state.tasks.filter(t => t.date === d).sort(order);
const eventsOn = d => state.events.filter(e => e.date === d).sort((a, b) => (a.time || '').localeCompare(b.time || ''));

function taskItem(t, opt = {}) {
  const p = PRIOS.includes(t.priority) ? t.priority : 'none';
  const meta = [
    p !== 'none' ? `<span class="pr p-${p}">${PRIO_NAME[p]}</span>` : '',
    t.time ? `<span>${esc(fmtTime(t.time))}</span>` : '',
    opt.date ? `<span>${esc(dayLabel(t.date))}</span>` : ''
  ].join('');
  return `<li class="task${t.done ? ' done' : ''}" data-id="${esc(t.id)}" data-kind="task">
    <button class="check" data-act="toggle" aria-pressed="${!!t.done}" aria-label="Done: ${esc(t.title)}">${icon.check}</button>
    <div class="tb"><span class="tt">${esc(t.title)}</span>${meta ? `<span class="meta">${meta}</span>` : ''}</div>
    ${opt.bring ? '<button class="btn ghost sm" data-act="to-today">Today</button>' : ''}
    <button class="icon" data-act="menu" aria-haspopup="menu" aria-label="Options for ${esc(t.title)}">${icon.dots}</button>
  </li>`;
}

function eventItem(e) {
  const c = COLORS.includes(e.color) ? e.color : 'sky';
  return `<li class="ev c-${c}" data-id="${esc(e.id)}" data-kind="event">
    <span class="sw" aria-hidden="true"></span>
    <div class="tb"><span class="tt">${esc(e.title)}</span><span class="meta"><span>${e.time ? esc(fmtTime(e.time)) : 'All day'}</span></span></div>
    <button class="icon" data-act="menu" aria-haspopup="menu" aria-label="Options for ${esc(e.title)}">${icon.dots}</button>
  </li>`;
}

const prioPills = (checked = 'none') => PRIOS.map(p =>
  `<label><input type="radio" name="priority" value="${p}"${p === checked ? ' checked' : ''}><span><i class="dot p-${p}"></i>${PRIO_NAME[p]}</span></label>`).join('');
const colorDots = (checked = 'sky') => COLORS.map(c =>
  `<label><input type="radio" name="color" value="${c}"${c === checked ? ' checked' : ''}><span class="sw c-${c}"></span><span class="sr">${c}</span></label>`).join('');

// Big form (title, time, priority) or quick form (just a title, press Enter)
function taskForm(id, date, quick) {
  if (quick) return `<form class="quick" data-form="task" data-date="${date}">
    <input id="${id}" name="title" placeholder="+ Add a task" autocomplete="off" aria-label="New task for ${esc(fmt(date, { weekday: 'long', month: 'long', day: 'numeric' }))}">
  </form>`;
  return `<form class="add" data-form="task" data-date="${date}">
    <div class="row">
      <input id="${id}" name="title" placeholder="Add a task" autocomplete="off" aria-label="Task name">
      <input id="${id}-time" name="time" type="time" aria-label="Time, optional">
    </div>
    <div class="row">
      <div class="seg" role="radiogroup" aria-label="Priority">${prioPills()}</div>
      <button class="btn">Add task</button>
    </div>
  </form>`;
}

function eventForm(date) {
  return `<form class="add" data-form="event" data-date="${date}">
    <div class="row">
      <input id="ev-title" name="title" placeholder="Add an event" autocomplete="off" aria-label="Event name">
      <input id="ev-time" name="time" type="time" aria-label="Time, optional">
    </div>
    <div class="row">
      <div class="swatches" role="radiogroup" aria-label="Color">${colorDots()}</div>
      <button class="btn">Add event</button>
    </div>
  </form>`;
}

const hasExamples = () => state.tasks.some(x => x.sample) || state.events.some(x => x.sample);
const banner = () => hasExamples() ? `<div class="note">
    <span>These are example tasks and events so you can see how everything works.</span>
    <button class="btn sm" data-act="clear-examples">Clear examples</button>
  </div>` : '';

// ---------- 5. Pages ----------
function Today() {
  const t = today();
  const list = tasksOn(t);
  const done = list.filter(x => x.done).length;
  const pct = list.length ? Math.round(done / list.length * 100) : 0;
  const carried = state.tasks.filter(x => !x.done && x.date < t).sort((a, b) => a.date.localeCompare(b.date));
  const next = Array.from({ length: 7 }, (_, i) => addDays(t, i + 1))
    .map(d => ({ d, ev: eventsOn(d), tk: tasksOn(d).filter(x => !x.done) }))
    .filter(x => x.ev.length || x.tk.length);
  const ws = weekStart(t);
  const week = Array.from({ length: 7 }, (_, i) => addDays(ws, i)).map(d => {
    const l = tasksOn(d);
    return { d, n: l.length, k: l.filter(x => x.done).length };
  });

  return `
  <header class="head">
    <div><p class="sub">${esc(fmt(t, { weekday: 'long', month: 'long', day: 'numeric' }))}</p><h1>${greeting()}</h1></div>
    <div class="ring" style="--p:${pct}" role="img" aria-label="${done} of ${list.length} tasks done today"><b>${done}/${list.length}</b><span>done</span></div>
  </header>
  ${banner()}
  <div class="cols">
    <section class="card">
      <div class="card-h"><h2>Today's agenda</h2></div>
      ${taskForm('today-title', t)}
      <ul class="list">${list.map(x => taskItem(x)).join('') || '<li class="empty">Nothing planned yet. Add your first task above.</li>'}</ul>
    </section>
    <div class="stack">
      <section class="card">
        <div class="card-h">
          <h2>Carried over <span class="count">${carried.length}</span></h2>
          ${carried.length > 1 ? '<button class="btn ghost sm" data-act="all-today">Move all to today</button>' : ''}
        </div>
        <ul class="list">${carried.map(x => taskItem(x, { date: true, bring: true })).join('') || '<li class="empty">All caught up. Unfinished tasks from earlier days show up here.</li>'}</ul>
      </section>
      <section class="card">
        <div class="card-h"><h2>Next 7 days</h2><a class="link" href="#calendar">Calendar</a></div>
        ${next.map(x => `<div class="day-group"><h3>${esc(dayLabel(x.d))}</h3><ul class="list">${x.ev.map(eventItem).join('')}${x.tk.map(k => taskItem(k)).join('')}</ul></div>`).join('') || '<p class="empty">Nothing planned for the next 7 days.</p>'}
      </section>
    </div>
  </div>
  <section class="card">
    <div class="card-h"><h2>This week</h2><a class="link" href="#tasks">Open week</a></div>
    <div class="bars">${week.map(w => `
      <div class="bar${w.d === t ? ' now' : ''}">
        <div class="track"><div class="fill" style="height:${w.n ? Math.round(w.k / w.n * 100) : 0}%"></div></div>
        <b>${esc(fmt(w.d, { weekday: 'short' }))}</b><span>${w.k}/${w.n}</span>
      </div>`).join('')}
    </div>
  </section>`;
}

function Week() {
  const t = today();
  const days = Array.from({ length: 7 }, (_, i) => addDays(ui.week, i));
  const all = days.flatMap(tasksOn);
  const done = all.filter(x => x.done).length;

  return `
  <header class="head">
    <div><p class="sub">${done} of ${all.length} tasks done</p><h1>Week of ${esc(fmt(ui.week, { month: 'long', day: 'numeric' }))}</h1></div>
    <div class="pager">
      <button class="icon" data-act="week" data-n="-1" aria-label="Previous week">${icon.left}</button>
      <button class="btn ghost sm" data-act="week" data-n="0">This week</button>
      <button class="icon" data-act="week" data-n="1" aria-label="Next week">${icon.right}</button>
    </div>
  </header>
  ${banner()}
  <div class="progress" role="img" aria-label="${done} of ${all.length} tasks done this week"><div style="width:${all.length ? done / all.length * 100 : 0}%"></div></div>
  <div class="board">${days.map(d => `
    <section class="card col${d === t ? ' now' : ''}">
      <div class="col-h"><h2>${esc(fmt(d, { weekday: 'long' }))}</h2><span class="date">${esc(fmt(d, { month: 'short', day: 'numeric' }))}</span></div>
      <ul class="list">${tasksOn(d).map(x => taskItem(x)).join('')}</ul>
      ${taskForm('q-' + d, d, true)}
    </section>`).join('')}
  </div>`;
}

function Month() {
  const t = today(), m = ui.month, s = ui.sel;
  const first = parse(m);
  const last = ymd(new Date(first.getFullYear(), first.getMonth() + 1, 0));
  const end = addDays(weekStart(last), 6);
  const days = [];
  for (let d = weekStart(m); d <= end; d = addDays(d, 1)) days.push(d);

  const heads = days.slice(0, 7).map(d => `<div class="wd">${esc(fmt(d, { weekday: 'short' }))}</div>`).join('');
  const cells = days.map(d => {
    const ev = eventsOn(d), open = tasksOn(d).filter(x => !x.done).length;
    const cls = ['cell', d.slice(0, 7) !== m.slice(0, 7) && 'out', d === t && 'is-today', d === s && 'sel'].filter(Boolean).join(' ');
    const name = `${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}, ${ev.length} events, ${open} open tasks`;
    return `<button class="${cls}" data-act="pick" data-date="${d}" aria-pressed="${d === s}" aria-label="${esc(name)}">
      <span class="num">${parse(d).getDate()}</span>
      <span class="chips">${ev.slice(0, 2).map(e => `<span class="chip c-${COLORS.includes(e.color) ? e.color : 'sky'}">${esc(e.title)}</span>`).join('')}${ev.length > 2 ? `<span class="more">+${ev.length - 2} more</span>` : ''}</span>
      ${open ? `<span class="tc">${open} task${open > 1 ? 's' : ''}</span>` : ''}
    </button>`;
  }).join('');

  return `
  <header class="head">
    <div><p class="sub">Pick a day to plan it</p><h1>${esc(fmt(m, { month: 'long', year: 'numeric' }))}</h1></div>
    <div class="pager">
      <button class="icon" data-act="month" data-n="-1" aria-label="Previous month">${icon.left}</button>
      <button class="btn ghost sm" data-act="month" data-n="0">This month</button>
      <button class="icon" data-act="month" data-n="1" aria-label="Next month">${icon.right}</button>
    </div>
  </header>
  ${banner()}
  <div class="cal-wrap">
    <section class="card"><div class="grid7">${heads}${cells}</div></section>
    <aside class="card panel" aria-label="Selected day">
      <p class="sub">${/^(Today|Tomorrow|Yesterday)$/.test(dayLabel(s)) ? dayLabel(s) : 'Selected day'}</p>
      <h2>${esc(fmt(s, { weekday: 'long', month: 'long', day: 'numeric' }))}</h2>
      <h3>Events</h3>
      <ul class="list">${eventsOn(s).map(eventItem).join('') || '<li class="empty">No events yet.</li>'}</ul>
      ${eventForm(s)}
      <h3>Tasks</h3>
      <ul class="list">${tasksOn(s).map(x => taskItem(x)).join('') || '<li class="empty">No tasks yet.</li>'}</ul>
      ${taskForm('cal-task', s, true)}
    </aside>
  </div>`;
}

const pages = { today: Today, tasks: Week, calendar: Month };

// ---------- Drawing the current page ----------
const view = document.getElementById('view');
const menu = document.getElementById('menu');
const dlg = document.getElementById('edit');
const toast = document.getElementById('toast');
let refocus = null, scrollToPanel = false;

// Remember which button had focus so keyboard users don't lose their place
function focusKey() {
  const a = document.activeElement;
  if (!a || a === document.body || !view.contains(a)) return null;
  if (a.id) return '#' + CSS.escape(a.id);
  const item = a.closest('[data-id]'), act = a.dataset.act;
  if (item && act) return `[data-id="${item.dataset.id}"] [data-act="${act}"]`;
  if (act) return `[data-act="${act}"]` + (a.dataset.n ? `[data-n="${a.dataset.n}"]` : '') + (a.dataset.date ? `[data-date="${a.dataset.date}"]` : '');
  return null;
}

function render() {
  const key = refocus || focusKey();
  refocus = null;
  view.innerHTML = pages[ui.page]();
  document.querySelectorAll('.nav a').forEach(a =>
    a.dataset.page === ui.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (key) view.querySelector(key)?.focus({ preventScroll: true });
  if (scrollToPanel) {
    scrollToPanel = false;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    view.querySelector('.panel')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
  }
}

function route() {
  const p = location.hash.slice(1);
  ui.page = pages[p] ? p : 'today';
  closeMenu();
  render();
  window.scrollTo(0, 0);
}

// ---------- 6. Clicks, forms, menu, pop-up, toast ----------
const listOf = kind => kind === 'event' ? state.events : state.tasks;
const find = (kind, id) => listOf(kind).find(x => x.id === id);
let lastDeleted = null, toastTimer = 0;

function showToast(msg, undo) {
  toast.innerHTML = `<span></span>${undo ? '<button data-act="undo">Undo</button>' : ''}`;
  toast.firstChild.textContent = msg;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 6000);
}

function openMenu(btn, id, kind) {
  if (!menu.hidden && menu.dataset.id === id) return closeMenu();
  const item = find(kind, id), t = today();
  const acts = kind === 'task'
    ? [['edit', 'Edit'], item.date !== t && ['to-today', 'Move to today'], item.date !== addDays(t, 1) && ['tomorrow', 'Move to tomorrow'], ['dup', 'Duplicate'], ['delete', 'Delete']]
    : [['edit', 'Edit'], ['dup', 'Duplicate'], ['delete', 'Delete']];
  menu.innerHTML = acts.filter(Boolean).map(([a, label]) =>
    `<button role="menuitem" data-act="${a}"${a === 'delete' ? ' class="danger"' : ''}>${label}</button>`).join('');
  menu.dataset.id = id;
  menu.dataset.kind = kind;
  menu.hidden = false;
  const r = btn.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
  menu.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  menu.firstElementChild.focus();
}
function closeMenu() { menu.hidden = true; delete menu.dataset.id; }

function openEdit(kind, item) {
  const isTask = kind === 'task';
  dlg.dataset.id = item.id;
  dlg.dataset.kind = kind;
  document.getElementById('edit-h').textContent = isTask ? 'Edit task' : 'Edit event';
  document.getElementById('e-title').value = item.title;
  document.getElementById('e-date').value = item.date;
  document.getElementById('e-time').value = item.time || '';
  document.getElementById('e-prio').hidden = !isTask;
  document.getElementById('e-color').hidden = isTask;
  document.querySelector('#e-prio .seg').innerHTML = prioPills(item.priority || 'none');
  document.querySelector('#e-color .swatches').innerHTML = colorDots(item.color || 'sky');
  dlg.showModal();
  document.getElementById('e-title').focus();
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!menu.hidden && !e.target.closest('#menu') && b?.dataset.act !== 'menu') closeMenu();
  if (!b) return;

  const act = b.dataset.act;
  const holder = b.closest('[data-id]');
  const id = holder?.dataset.id, kind = holder?.dataset.kind || 'task';
  const item = id ? find(kind, id) : null;
  const t = today();
  if (['toggle', 'to-today', 'tomorrow', 'dup', 'edit', 'delete', 'menu'].includes(act) && !item) return;

  switch (act) {
    case 'menu': return openMenu(b, id, kind);
    case 'edit': closeMenu(); return openEdit(kind, item);
    case 'close': dlg.close(); return;
    case 'toggle': item.done = !item.done; break;
    case 'to-today': item.date = t; break;
    case 'tomorrow': item.date = addDays(t, 1); break;
    case 'dup': {
      const copy = { ...item, id: uid() };
      if (kind === 'task') copy.done = false;
      delete copy.sample;
      listOf(kind).push(copy);
      break;
    }
    case 'delete': {
      const arr = listOf(kind), i = arr.indexOf(item);
      arr.splice(i, 1);
      lastDeleted = { kind, item, i };
      showToast(`Deleted "${item.title}"`, true);
      break;
    }
    case 'undo':
      if (lastDeleted) { listOf(lastDeleted.kind).splice(lastDeleted.i, 0, lastDeleted.item); lastDeleted = null; }
      toast.hidden = true;
      break;
    case 'all-today': state.tasks.forEach(x => { if (!x.done && x.date < t) x.date = t; }); break;
    case 'week': ui.week = +b.dataset.n ? addDays(ui.week, 7 * +b.dataset.n) : weekStart(t); break;
    case 'month':
      ui.month = +b.dataset.n ? addMonths(ui.month, +b.dataset.n) : monthStart(t);
      if (!+b.dataset.n) ui.sel = t;
      break;
    case 'pick': ui.sel = b.dataset.date; scrollToPanel = innerWidth <= 1080; break;
    case 'clear-examples':
      state.tasks = state.tasks.filter(x => !x.sample);
      state.events = state.events.filter(x => !x.sample);
      showToast('Examples cleared. This planner is all yours now.');
      break;
    default: return;
  }
  if (b.closest('#menu')) { refocus = `[data-id="${id}"] [data-act="menu"]`; closeMenu(); }
  save();
  render();
});

document.addEventListener('submit', e => {
  const f = e.target, type = f.dataset.form;
  if (!type) return;
  e.preventDefault();
  const d = Object.fromEntries(new FormData(f));
  const title = (d.title || '').trim();
  if (!title) { f.querySelector('[name=title]')?.focus(); return; }

  if (type === 'task') state.tasks.push({ id: uid(), title, date: f.dataset.date, time: d.time || '', priority: d.priority || 'none', done: false });
  if (type === 'event') state.events.push({ id: uid(), title, date: f.dataset.date, time: d.time || '', color: d.color || 'sky' });
  if (type === 'edit') {
    const kind = dlg.dataset.kind, item = find(kind, dlg.dataset.id);
    if (item) {
      Object.assign(item, { title, date: d.date || item.date, time: d.time || '' },
        kind === 'task' ? { priority: d.priority || 'none' } : { color: d.color || 'sky' });
      delete item.sample; // once you edit an example, it's yours
    }
    dlg.close();
    refocus = `[data-id="${dlg.dataset.id}"] [data-act="menu"]`;
  } else {
    refocus = '#' + CSS.escape(f.querySelector('[name=title]').id);
  }
  save();
  render();
});

// Keyboard: Escape closes the menu, arrow keys move inside it
document.addEventListener('keydown', e => {
  if (menu.hidden) return;
  const items = [...menu.querySelectorAll('button')], i = items.indexOf(document.activeElement);
  if (e.key === 'Escape') {
    const back = view.querySelector(`[data-id="${menu.dataset.id}"] [data-act="menu"]`);
    closeMenu();
    back?.focus();
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
  }
});
window.addEventListener('resize', closeMenu);
window.addEventListener('scroll', closeMenu, { passive: true });

// ---------- 7. Start the app ----------
window.addEventListener('hashchange', route);
// If the planner is open in two tabs, keep them in step
window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); render(); } });
// If it's left open past midnight, roll over to the new day
let shownDay = today();
setInterval(() => { if (today() !== shownDay) { shownDay = today(); render(); } }, 60000);

route();
}
