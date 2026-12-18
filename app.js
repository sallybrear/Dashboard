/* =========================================================
   Planner app
   1. Date helpers
   2. Saving and loading
   3. Example data (shown the first time someone opens it)
   4. Small building blocks (task row, event row, forms)
   5. Pages: Today, Tasks, Calendar, Meals, Habits, Fitness, Notes, Money, Goals, Vision board, Settings
   6. Clicks, forms, menu, pop-ups, toast
   7. Start the app
   ========================================================= */
{
// YOUR PRODUCT NAME: change it here and it shows in the logo, the browser tab and backup file names.
const BRAND = 'Planner';


// ---------- 1. Date helpers ----------
// Dates are stored as text like "2026-12-13" so they are easy to save and compare.
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return ymd(d); };
let weekStartsOn = 1; // 1 = Monday, 0 = Sunday (picked in Settings)
const weekStart = s => addDays(s, -((parse(s).getDay() - weekStartsOn + 7) % 7));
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
  const name = (state.settings.name || '').trim();
  return (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening') + (name ? `, ${name}` : '');
};
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const capFirst = s => s.charAt(0).toUpperCase() + s.slice(1);

// ---------- Lists used across the app ----------
const PRIOS = ['high', 'medium', 'low', 'none'];
const PRIO_NAME = { high: 'High', medium: 'Medium', low: 'Low', none: 'None' };
const COLORS = ['sky', 'sage', 'lilac', 'sand', 'rose']; // first one is the default
const SLOTS = [['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snack', 'Snack']];
const SLOT_NAME = Object.fromEntries(SLOTS);
const AISLES = [
  ['produce', 'Fruit and veg'], ['bakery', 'Bakery'], ['protein', 'Meat, fish and tofu'],
  ['dairy', 'Dairy and eggs'], ['pantry', 'Pantry'], ['frozen', 'Frozen'],
  ['drinks', 'Drinks'], ['household', 'Household'], ['other', 'Other']
];
const AISLE_IDS = AISLES.map(a => a[0]);
const GROUPS = [['morning', 'Morning routine'], ['day', 'Through the day'], ['evening', 'Evening routine']];
const GROUP_IDS = GROUPS.map(g => g[0]);
const groupOf = h => GROUP_IDS.includes(h.group) ? h.group : 'day';
const WORKOUT_TYPES = ['Walk', 'Run', 'Yoga', 'Pilates', 'Strength', 'Cycling', 'Swim', 'HIIT', 'Dance', 'Stretching'];
const EXERCISES = ['Squat', 'Deadlift', 'Romanian deadlift', 'Bench press', 'Overhead press', 'Barbell row', 'Dumbbell row', 'Lat pulldown', 'Pull-ups', 'Push-ups', 'Lunges', 'Hip thrust', 'Leg press', 'Bicep curl', 'Tricep extension', 'Lateral raise', 'Plank'];
// Workout names that mean weights, so the sets, reps and weight boxes open by themselves
const STRENGTH = /strength|weights?\b|lift|gym|upper body|lower body|leg day|arm day|full body|kettlebell|dumbbell|barbell|push day|pull day|crossfit|powerlifting|bodybuilding/i;
const LB = 0.45359237; // kilograms in one pound
const REPEATS = [['month', 'Monthly'], ['week', 'Weekly'], ['2week', 'Every 2 weeks'], ['year', 'Yearly'], ['once', 'One time']];
const REPEAT_IDS = REPEATS.map(r => r[0]);
const REPEAT_NAME = Object.fromEntries(REPEATS);
const CURRENCIES = [
  ['USD', 'US dollar ($)'], ['CAD', 'Canadian dollar ($)'], ['AUD', 'Australian dollar ($)'], ['NZD', 'New Zealand dollar ($)'],
  ['GBP', 'British pound (£)'], ['EUR', 'Euro (€)'], ['CHF', 'Swiss franc (CHF)'], ['SEK', 'Swedish krona (kr)'],
  ['NOK', 'Norwegian krone (kr)'], ['DKK', 'Danish krone (kr)'], ['INR', 'Indian rupee (₹)'], ['JPY', 'Japanese yen (¥)'],
  ['SGD', 'Singapore dollar ($)'], ['PHP', 'Philippine peso (₱)'], ['MXN', 'Mexican peso ($)'], ['BRL', 'Brazilian real (R$)'],
  ['ZAR', 'South African rand (R)'], ['AED', 'UAE dirham (AED)']
];
// Every kind of item and the list it's saved in
const LISTS = { task: 'tasks', event: 'events', grocery: 'groceries', meal: 'meals', habit: 'habits', workout: 'workouts', note: 'notes', notecat: 'noteCats', bill: 'bills', goal: 'goals', board: 'boards', vision: 'vision', vpage: 'vpages', velem: 'velems' };

// Words that tell us which aisle an item belongs in. Longer matches win,
// so "peanut butter" goes to Pantry even though "butter" is a Dairy word.
const AISLE_WORDS = {
  produce: 'apple,banana,berry,blueberry,strawberry,raspberry,blackberry,cherry,lemon,lime,orange,avocado,tomato,potato,sweet potato,onion,garlic,carrot,lettuce,spinach,kale,cucumber,bell pepper,broccoli,cauliflower,mushroom,zucchini,herb,basil,cilantro,parsley,mint,ginger,fruit,salad,celery,grape,mango,pear,peach,plum,corn,squash,pumpkin,eggplant,green bean,pea,asparagus,cabbage,melon,kiwi,pineapple,leek,shallot,scallion,arugula,beet,radish',
  bakery: 'bread,sourdough,bagel,tortilla,wrap,bun,croissant,pita,baguette,muffin,pizza dough,naan',
  protein: 'chicken,chicken breast,beef,ground beef,mince,pork,turkey,bacon,ham,sausage,salmon,tuna,fish,shrimp,prawn,lamb,tofu,tempeh,steak,cod',
  dairy: 'milk,oat milk,almond milk,cheese,cheddar,mozzarella,parmesan,feta,yogurt,greek yogurt,yoghurt,butter,cream,egg,sour cream',
  pantry: 'peanut butter,rice,pasta,spaghetti,noodle,flour,sugar,oil,olive oil,vinegar,sauce,soy sauce,tomato sauce,salt,black pepper,spice,cereal,oat,rolled oats,granola,bean,lentil,chickpea,canned,soup,stock,broth,chicken stock,honey,nut,almond,chocolate,quinoa,couscous,jam,syrup,maple syrup,cracker,chip,salsa,ketchup,mustard,mayo,coconut milk,yeast,vanilla,cinnamon,seed,raisin',
  frozen: 'frozen,ice cream,ice pop',
  drinks: 'water,juice,soda,sparkling water,wine,beer,kombucha,coffee,coffee bean,tea',
  household: 'paper towel,toilet paper,soap,dish soap,detergent,shampoo,conditioner,toothpaste,tissue,foil,trash bag,sponge,cleaner,wipe,napkin'
};
const AISLE_KEYS = Object.entries(AISLE_WORDS)
  .flatMap(([cat, words]) => words.split(',').map(w => [w, cat]))
  .sort((a, b) => b[0].length - a[0].length)
  .map(([w, cat]) => [new RegExp(`\\b(?:${w.endsWith('y') ? `${w}|${w.slice(0, -1)}ies` : `${w}(?:s|es)?`})\\b`), cat]);
const guessAisle = name => (AISLE_KEYS.find(([re]) => re.test(name.toLowerCase())) || [, 'other'])[1];
const aisleOf = g => AISLE_IDS.includes(g.cat) ? g.cat : 'other';

// "2 avocados" becomes amount "2" and item "Avocados"
const splitQty = s => {
  const m = s.trim().match(/^(\d[\d.\/]*\s*(?:x|g|kg|ml|l|lb|lbs|oz|cups?|tbsp|tsp|cans?|packs?|bags?|cloves?|bunch(?:es)?)?\.?)\s+(.+)$/i);
  return m ? { qty: m[1].trim(), title: capFirst(m[2].trim()) } : { qty: '', title: capFirst(s.trim()) };
};

// ---------- 2. Saving and loading ----------
// Everything is saved in the buyer's own browser (localStorage). No account needed.
const KEY = 'planner-data-v1';
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function freshExamples() {
  const d = examples();
  Object.assign(d, exampleNoteCats(d.notes), exampleVision(), exampleScrapbook());
  return d;
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return upgrade({ tasks: [], events: [], ...JSON.parse(raw) });
  } catch (e) { /* storage blocked or unreadable: fall back to examples */ }
  return upgrade(freshExamples());
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* keep working in memory */ }
}

// When a new version adds sections, data saved by an older version gets the new parts here.
// Nothing a buyer already saved is changed or lost.
function upgrade(d) {
  const v = d.version || 1;
  const stillHasExamples = d.tasks.some(x => x.sample) || d.events.some(x => x.sample);
  if (v < 2) { // version 2 added meals and groceries
    d.meals = stillHasExamples ? exampleMeals() : [];
    d.groceries = stillHasExamples ? exampleGroceries() : [];
  }
  if (v < 3) { // version 3 added habits, water and fitness
    Object.assign(d, stillHasExamples ? exampleWellness() : { habits: [], habitLog: {}, workouts: [] });
  }
  if (v < 4 && stillHasExamples) { // version 4 added sets, reps and weight to workouts
    d.workouts = (d.workouts || []).filter(w => !(w.sample && w.title === 'Strength')).concat(exampleStrength());
  }
  if (v < 5 && stillHasExamples) Object.assign(d, exampleMoney()); // version 5 added notes, bills and savings goals
  d.noteCats ||= [];
  if (v < 6 && stillHasExamples && !d.noteCats.length && d.notes?.some(n => n.sample)) { // version 6 added note categories
    const { noteCats, notes } = exampleNoteCats(d.notes);
    d.noteCats = noteCats;
    d.notes = notes;
  }
  d.boards ||= [];
  if (v < 7 && stillHasExamples && !d.boards.length) Object.assign(d, exampleVision()); // version 7 added the vision board
  d.vpages ||= [];
  if (v < 8 && stillHasExamples) { // version 8: the photo boards became Goals, and the Vision board is now scrapbook pages
    d.boards.forEach(b => { if (b.sample && b.title === 'Goals') b.title = 'This year'; });
    if (!d.vpages.length) Object.assign(d, exampleScrapbook());
  }
  delete d.settings?.todayBoard;
  d.version = 8;
  for (const k of Object.values(LISTS)) d[k] ||= [];
  d.bills.forEach(b => { b.paid ||= {}; });
  d.habitLog ||= {};
  d.water ||= {};
  const usesPounds = /-(US|LR|MM)$/i.test(navigator.language || '');
  d.settings = { waterGoal: 8, fitGoal: 150, unit: usesPounds ? 'lb' : 'kg', currency: 'USD', name: '', theme: 'auto', accent: 'blue', weekStart: 'mon', hidden: [], since: today(), lastBackup: '', ...d.settings };
  return d;
}

// ---------- 3. Example data ----------
function examples() {
  const t = today(), on = n => addDays(t, n);
  const task = (title, date, priority = 'none', time = '', done = false) =>
    ({ id: uid(), title, date, time, priority, done, sample: true });
  const event = (title, date, time, color) => ({ id: uid(), title, date, time, color, sample: true });
  return {
    version: 6,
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
    ],
    meals: exampleMeals(),
    groceries: exampleGroceries(),
    ...exampleWellness(),
    ...exampleMoney(),
    noteCats: []
  };
}

// Example note categories, given to the example notes by their titles
function exampleNoteCats(notes) {
  const cat = (title, color) => ({ id: uid(), title, color, sample: true });
  const ideas = cat('Ideas', 'lilac'), lists = cat('Lists', 'sage'), personal = cat('Personal', 'sky');
  const pick = { 'Gift ideas': ideas, 'Books to read': lists, 'Weekend trip packing': lists };
  return { noteCats: [ideas, lists, personal], notes: notes.map(n => n.sample && pick[n.title] ? { ...n, cat: pick[n.title].id } : n) };
}

function exampleMeals() {
  const ws = weekStart(today());
  const meal = (day, slot, title, ingredients = []) =>
    ({ id: uid(), date: addDays(ws, day), slot, title, ingredients, sample: true });
  return [
    meal(0, 'breakfast', 'Greek yogurt and berries', ['Greek yogurt', 'Blueberries', 'Granola']),
    meal(0, 'dinner', 'Veggie stir fry', ['Broccoli', 'Bell pepper', 'Tofu', 'Soy sauce', 'Rice']),
    meal(1, 'lunch', 'Chicken salad wrap', ['Chicken breast', 'Tortillas', 'Lettuce', 'Tomatoes']),
    meal(1, 'dinner', 'Spaghetti bolognese', ['Spaghetti', 'Ground beef', 'Tomato sauce', 'Onion', 'Garlic']),
    meal(2, 'breakfast', 'Avocado toast', ['Sourdough bread', '2 avocados', 'Eggs']),
    meal(2, 'dinner', 'Salmon and roasted potatoes', ['Salmon fillets', 'Potatoes', 'Lemon', 'Green beans']),
    meal(3, 'lunch', 'Leftover bolognese'),
    meal(3, 'dinner', 'Tacos', ['Tortillas', 'Ground beef', 'Cheddar cheese', 'Salsa', 'Lettuce']),
    meal(4, 'dinner', 'Homemade pizza', ['Pizza dough', 'Mozzarella', 'Tomato sauce', 'Basil']),
    meal(4, 'snack', 'Apple and peanut butter', ['Apples', 'Peanut butter']),
    meal(5, 'breakfast', 'Pancakes', ['Flour', 'Milk', 'Eggs', 'Maple syrup']),
    meal(5, 'dinner', 'Lentil soup', ['Lentils', 'Carrots', 'Celery', 'Vegetable broth']),
    meal(6, 'breakfast', 'Overnight oats', ['Rolled oats', 'Oat milk', 'Chia seeds']),
    meal(6, 'lunch', 'Big green salad', ['Spinach', 'Cucumber', 'Feta']),
    meal(6, 'dinner', 'Roast chicken and veggies', ['Whole chicken', 'Sweet potatoes', 'Carrots'])
  ];
}

function exampleGroceries() {
  const item = (raw, done = false) => { const { qty, title } = splitQty(raw); return { id: uid(), title, qty, cat: guessAisle(title), done, sample: true }; };
  return [item('6 bananas'), item('Spinach'), item('Greek yogurt'), item('Oat milk'), item('Coffee beans'), item('Paper towels'), item('Sourdough bread', true)];
}

function exampleWellness() {
  const t = today(), on = n => addDays(t, n);
  const habit = (title, group) => ({ id: uid(), title, group, sample: true });
  const habits = [
    habit('Wash face and SPF', 'morning'), habit('Make the bed', 'morning'), habit('Stretch 10 minutes', 'morning'),
    habit('Take vitamins', 'day'), habit('Read 20 pages', 'day'), habit('Get outside', 'day'),
    habit('Skincare routine', 'evening'), habit('Journal', 'evening'), habit('Phone away by 10:30', 'evening')
  ];
  // A believable history: some habits done most days, a few missed
  const habitLog = { [t]: [habits[0].id, habits[1].id, habits[3].id] };
  for (let back = 1; back <= 20; back++) {
    habitLog[on(-back)] = habits.filter((h, i) => i === 0 || (back * (i + 3)) % 7 > 1).map(h => h.id);
  }
  const workout = (back, title, minutes, note = '') => ({ id: uid(), date: on(-back), title, minutes, note, sample: true });
  return {
    habits, habitLog,
    workouts: [
      ...exampleStrength(), workout(5, 'Walk', 45), workout(3, 'Yoga', 30),
      workout(2, 'Run', 25, 'Easy pace'), workout(1, 'Pilates', 35)
    ]
  };
}

function exampleStrength() {
  const on = n => addDays(today(), n);
  const lift = (name, sets, reps, lb) => ({ name, sets, reps, kg: lb * LB });
  const strength = (back, minutes, note, exercises) => ({ id: uid(), date: on(-back), title: 'Strength', minutes, note, exercises, sample: true });
  return [
    strength(13, 40, 'Upper body', [lift('Bench press', 3, 8, 90), lift('Dumbbell row', 3, 10, 30), lift('Overhead press', 3, 8, 60)]),
    strength(6, 40, 'Upper body', [lift('Bench press', 3, 8, 95), lift('Dumbbell row', 3, 10, 35), lift('Overhead press', 3, 8, 60), lift('Push-ups', 2, 15, 0)]),
    strength(4, 45, 'Lower body', [lift('Squat', 3, 10, 115), lift('Romanian deadlift', 3, 10, 95), lift('Walking lunges', 3, 12, 25)])
  ];
}

function exampleMoney() {
  const t = today(), on = n => addDays(t, n), ms = monthStart(t);
  const stamp = hoursAgo => new Date(Date.now() - hoursAgo * 36e5).toISOString();
  const note = (title, body, hoursAgo, pinned = false) => ({ id: uid(), title, body, pinned, updated: stamp(hoursAgo), sample: true });
  const bill = (title, amount, start, repeat, paid = {}) => ({ id: uid(), title, amount, start, repeat, paid, sample: true });
  const goal = (title, target, saved, by = '') => ({ id: uid(), title, target, saved, by, sample: true });
  return {
    notes: [
      note('Gift ideas', 'Mom: cozy blanket, a new cookbook\nSam: running socks\nBest friend: candle set, that book she mentioned', 3, true),
      note('Books to read', 'The one my sister recommended\nSomething cozy for winter\nA cookbook for weeknight dinners', 30),
      note('Weekend trip packing', 'Chargers\nComfy shoes\nSunscreen\nSnacks for the drive\nBook', 75)
    ],
    bills: [
      bill('Rent', 1200, ms, 'month', { [ms]: ms }),
      bill('Phone', 45, on(2), 'month'),
      bill('Streaming', 15.49, on(5), 'month'),
      bill('Gym', 30, t, 'month'),
      bill('Car insurance', 96, on(-4), 'month', { [on(-4)]: on(-5) }),
      bill('Car registration', 110, on(40), 'year')
    ],
    goals: [
      goal('Emergency fund', 3000, 1250, addDays(addMonths(t, 7), -1)),
      goal('Summer trip', 1500, 420, addDays(addMonths(t, 6), 14)),
      goal('New laptop', 900, 640)
    ]
  };
}

// Soft example pictures, drawn in code, so buyers see how a board looks
const ART = {
  sunrise: [400, 500, `<defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#cfe3f4"/><stop offset="1" stop-color="#f6ead8"/></linearGradient></defs>
    <rect width="400" height="500" fill="url(#a)"/><circle cx="250" cy="255" r="58" fill="#f8d9a6"/>
    <path d="M0 330Q110 262 220 318T400 300V500H0Z" fill="#c9dcc4"/><path d="M0 395Q150 335 290 392T400 380V500H0Z" fill="#a8c4a6"/>`],
  sea: [400, 300, `<defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#d4e6f5"/><stop offset="1" stop-color="#f1f5f8"/></linearGradient></defs>
    <rect width="400" height="300" fill="url(#a)"/><circle cx="295" cy="118" r="38" fill="#f7dcb0"/><rect y="165" width="400" height="135" fill="#a8cbe8"/>
    <path d="M30 200h70M180 192h90M300 214h60M90 236h80" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M0 262Q200 232 400 266V300H0Z" fill="#efe1c9"/>`],
  peak: [400, 520, `<defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#e2ddf0"/><stop offset="1" stop-color="#f4f0f6"/></linearGradient></defs>
    <rect width="400" height="520" fill="url(#a)"/><path d="M-20 520L140 220L222 352L296 262L440 520Z" fill="#bdb6d9"/>
    <path d="M140 220L112 272L138 262L162 282ZM296 262L276 298L296 290L316 304Z" fill="#fff"/><path d="M0 450Q200 395 400 455V520H0Z" fill="#a8c4a6"/>`],
  home: [400, 400, `<rect width="400" height="400" fill="#f4ead9"/><path d="M0 312Q200 286 400 312V400H0Z" fill="#c9dcc4"/>
    <rect x="128" y="190" width="150" height="122" rx="6" fill="#fff"/><path d="M114 196L203 120L292 196Z" fill="#a8cbe8"/>
    <rect x="186" y="246" width="36" height="66" rx="4" fill="#dcc4a4"/><rect x="146" y="214" width="30" height="28" rx="4" fill="#d4e6f5"/><rect x="232" y="214" width="30" height="28" rx="4" fill="#d4e6f5"/>
    <rect x="318" y="246" width="8" height="58" fill="#c3a888"/><circle cx="322" cy="234" r="30" fill="#a8c4a6"/>`],
  bloom: [400, 500, `<rect width="400" height="500" fill="#e6efe2"/><path d="M200 330V170" stroke="#8fb08f" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="158" cy="232" rx="46" ry="20" transform="rotate(-30 158 232)" fill="#a8c4a6"/><ellipse cx="244" cy="200" rx="48" ry="20" transform="rotate(28 244 200)" fill="#a8c4a6"/>
    <ellipse cx="164" cy="168" rx="38" ry="16" transform="rotate(-40 164 168)" fill="#8fb08f"/><circle cx="200" cy="152" r="22" fill="#f8d9a6"/>
    <path d="M140 330H260L246 420H154Z" fill="#e2c6a6"/>`],
  path: [400, 520, `<defs><linearGradient id="a" x2="0" y2="1"><stop offset="0" stop-color="#d9e8f5"/><stop offset="1" stop-color="#f4f1ea"/></linearGradient></defs>
    <rect width="400" height="520" fill="url(#a)"/><path d="M0 250Q120 215 230 248T400 236V520H0Z" fill="#c9dcc4"/>
    <path d="M0 300Q170 268 400 310V520H0Z" fill="#b5ceb2"/><path d="M196 252C220 300 120 340 170 400S330 470 300 520H150C190 470 60 420 110 380S210 300 192 252Z" fill="#efe1c9"/>`]
};
const artCache = {};
const artURL = k => artCache[k] ||= 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ART[k][0]} ${ART[k][1]}">${ART[k][2]}</svg>`);
function exampleVision() {
  const goals = { id: uid(), title: 'This year', sample: true }, travel = { id: uid(), title: 'Travel', sample: true };
  const pic = (board, art, caption) => ({ id: uid(), board: board.id, art, caption, w: ART[art][0], h: ART[art][1], sample: true });
  return {
    boards: [goals, travel],
    vision: [pic(goals, 'path', 'Run my first half marathon'), pic(goals, 'sunrise', 'Slow, calm mornings'), pic(goals, 'home', 'A cozy home of my own'),
      pic(goals, 'bloom', 'Grow my savings'), pic(travel, 'sea', 'A week by the sea'), pic(travel, 'peak', 'Hike in the mountains')]
  };
}

// ---------- Vision board pages (scrapbook) ----------
// A page is 1000 x 800 "page units". Everything on it is placed in those units,
// so a page looks the same on a laptop and on a phone, just bigger or smaller.
const PAGE_W = 1000, PAGE_H = 800;
const FILL = { sky: '#a8cbe8', sage: '#b5ceb2', sand: '#efd9b4', lilac: '#cdc3e6', rose: '#ecc5c8', ink: '#3d3a35', white: '#ffffff' };
const INK = { ink: '#3d3a35', sky: '#4c7aa6', sage: '#5c8460', sand: '#a07a4c', lilac: '#7a6aaa', rose: '#b06d76', white: '#ffffff' };
const PAPER = { sand: '#f8eed9', sky: '#e2eef9', sage: '#e4efe0', lilac: '#ece7f6', rose: '#f8e6e7', white: '#ffffff' };
const FONTS = [['hand', 'Handwritten'], ['serif', 'Elegant'], ['clean', 'Clean']];
const TAPES = [['stripes', 'Stripes'], ['dots', 'Dots'], ['grid', 'Grid'], ['plain', 'Plain']];
const BGS = [['paper', 'Paper'], ['dots', 'Dotted'], ['grid', 'Grid'], ['kraft', 'Kraft'], ['sky', 'Sky'], ['sage', 'Sage'], ['lilac', 'Lilac'], ['sand', 'Sand']];
const STICKERS = {
  star: ['Star', 'sand', '<path d="M50 6l12.6 27.4 29.9 3.4-22.3 20.2 6.3 29.5L50 71.4 23.5 86.5l6.3-29.5L7.5 36.8l29.9-3.4z" fill="currentColor"/>'],
  heart: ['Heart', 'lilac', '<path d="M50 88C22 68 6 52 6 33a21 21 0 0 1 44-12 21 21 0 0 1 44 12c0 19-16 35-44 55z" fill="currentColor"/>'],
  flower: ['Flower', 'sky', '<g fill="currentColor"><circle cx="50" cy="26" r="19"/><circle cx="72.8" cy="42.6" r="19"/><circle cx="64.1" cy="69.4" r="19"/><circle cx="35.9" cy="69.4" r="19"/><circle cx="27.2" cy="42.6" r="19"/></g><circle cx="50" cy="50" r="13" fill="#f8d9a6"/>'],
  sun: ['Sun', 'sand', '<circle cx="50" cy="50" r="22" fill="currentColor"/><path d="M50 6v12M50 82v12M6 50h12M82 50h12M19 19l8 8M73 73l8 8M19 81l8-8M73 27l8-8" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>'],
  moon: ['Moon', 'lilac', '<path d="M64 8a42 42 0 1 0 28 62A34 34 0 1 1 64 8z" fill="currentColor"/>'],
  sparkle: ['Sparkle', 'sky', '<path d="M50 4C54 38 62 46 96 50 62 54 54 62 50 96 46 62 38 54 4 50 38 46 46 38 50 4z" fill="currentColor"/>'],
  cloud: ['Cloud', 'sky', '<path d="M26 78a18 18 0 0 1-2-36 26 26 0 0 1 50-6 21 21 0 0 1 4 42z" fill="currentColor"/>'],
  leaf: ['Leaf', 'sage', '<path d="M12 88C12 42 42 14 90 10c-2 46-30 78-78 78z" fill="currentColor"/><path d="M16 84C36 60 54 42 76 26" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>'],
  rainbow: ['Rainbow', 'sky', '<g fill="none" stroke-width="11" stroke-linecap="round"><path d="M10 78a40 40 0 0 1 80 0" stroke="currentColor"/><path d="M25 78a25 25 0 0 1 50 0" stroke="#efd9b4"/><path d="M40 78a10 10 0 0 1 20 0" stroke="#b5ceb2"/></g>'],
  smile: ['Smiley', 'sand', '<circle cx="50" cy="50" r="42" fill="currentColor"/><circle cx="37" cy="42" r="5" fill="#3d3a35"/><circle cx="63" cy="42" r="5" fill="#3d3a35"/><path d="M33 60q17 16 34 0" stroke="#3d3a35" stroke-width="5" fill="none" stroke-linecap="round"/>'],
  arrow: ['Arrow', 'ink', '<path d="M12 72C30 32 60 24 84 36" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M68 22l17 14-19 10" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>']
};
const stickerSVG = (kind, color) => `<svg viewBox="0 0 100 100" style="color:${FILL[color] || FILL.sky}" aria-hidden="true">${(STICKERS[kind] || STICKERS.star)[2]}</svg>`;
// How tall an element is, in page units (text is roughly one line per 1.25 x its size)
function elHeight(e) {
  if (e.type === 'photo') return e.w * e.ih / e.iw * (e.frame === 'polaroid' ? 1.1 : 1) + (e.frame === 'polaroid' ? e.w * 0.1 : 0);
  if (e.type === 'text') return e.fs * 1.25 * Math.max(1, (e.text || '').split('\n').length);
  if (e.type === 'tape') return e.w / 4;
  return e.w; // stickers and notes are square
}
function exampleScrapbook() {
  const page = { id: uid(), title: 'Dream big', bg: 'dots', sample: true };
  let z = 0;
  const el = (type, props) => ({ id: uid(), page: page.id, type, z: ++z, rot: 0, sample: true, ...props });
  const pic = (art, x, y, w, rot, frame = 'polaroid') => el('photo', { art, iw: ART[art][0], ih: ART[art][1], x, y, w, rot, frame });
  return {
    vpages: [page],
    velems: [
      pic('sunrise', 60, 150, 250, -6),
      el('tape', { x: 120, y: 132, w: 130, rot: -10, pattern: 'stripes', color: 'sky' }),
      pic('sea', 350, 210, 320, 3, 'none'),
      el('tape', { x: 455, y: 192, w: 120, rot: 4, pattern: 'dots', color: 'sage' }),
      pic('home', 720, 130, 220, 6),
      el('tape', { x: 760, y: 112, w: 120, rot: 8, pattern: 'grid', color: 'sand' }),
      el('text', { x: 170, y: 40, w: 660, fs: 70, text: 'Dream big, start small', font: 'hand', color: 'ink', rot: -2 }),
      el('note', { x: 720, y: 520, w: 200, rot: -4, color: 'sand', text: 'Read 20 books this year' }),
      el('text', { x: 70, y: 600, w: 300, fs: 64, text: 'Be brave.', font: 'serif', color: 'sky', rot: -3 }),
      el('sticker', { x: 420, y: 560, w: 90, rot: 12, kind: 'star', color: 'sand' }),
      el('sticker', { x: 860, y: 40, w: 70, rot: 0, kind: 'sparkle', color: 'sky' }),
      el('sticker', { x: 545, y: 610, w: 80, rot: -8, kind: 'flower', color: 'lilac' }),
      el('sticker', { x: 330, y: 470, w: 70, rot: 0, kind: 'leaf', color: 'sage' })
    ]
  };
}

let state = load();
save();
const ui = {
  page: 'today',
  week: weekStart(today()),     // which week the Tasks page shows
  month: monthStart(today()),   // which month the Calendar shows
  sel: today(),                 // which day is picked on the Calendar
  mweek: weekStart(today()),    // which week the Meals page shows
  hweek: weekStart(today()),    // which week the habit tracker shows
  fweek: weekStart(today()),    // which week the Fitness page shows
  note: null,                   // which note is open on the Notes page
  noteQuery: '',                // what's typed in the notes search box
  noteCat: 'all',               // which category tab is picked on the Notes page
  board: null,                  // which board is open on the Goals page
  spage: null,                  // which page is open on the Vision board
  ssel: null,                   // what's picked on that page
  spanel: null                  // the sticker or background picker, when open
};

// ---------- 4. Small building blocks ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rank = { high: 0, medium: 1, low: 2, none: 3 };

const icon = {
  down: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  turn: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.1-5M19 4.5V8h-3.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  resize: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 17L17 7M11 7h6v6M13 17H7v-6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  dots: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>',
  left: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  minus: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  pin: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M9 3.5h6M10 3.5l-.8 6L6 13v1.5h12V13l-3.2-3.5-.8-6M12 14.5v6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  trash: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-12M10 11v5.5M14 11v5.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  glass: '<svg viewBox="0 0 24 28" width="26" height="30" aria-hidden="true"><path d="M3.5 3h17l-2 21.2a2 2 0 0 1-2 1.8H7.5a2 2 0 0 1-2-1.8z" stroke-width="1.8" stroke-linejoin="round"/></svg>'
};

// Not done first, then by time, then by priority
const order = (a, b) => a.done - b.done || (a.time || '99').localeCompare(b.time || '99') || rank[a.priority] - rank[b.priority];
const tasksOn = d => state.tasks.filter(t => t.date === d).sort(order);
const eventsOn = d => state.events.filter(e => e.date === d).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
const mealAt = (d, slot) => state.meals.find(m => m.date === d && m.slot === slot);

// Habits: habitLog keeps, for each day, the ids of the habits done that day
const isDone = (id, d) => (state.habitLog[d] || []).includes(id);
function toggleHabit(id, d) {
  const list = state.habitLog[d] ||= [];
  const i = list.indexOf(id);
  i < 0 ? list.push(id) : list.splice(i, 1);
  if (!list.length) delete state.habitLog[d];
}
// Days in a row. Not ticking today yet doesn't break the streak until tomorrow.
function streak(id) {
  let d = today(), n = 0;
  if (!isDone(id, d)) d = addDays(d, -1);
  while (isDone(id, d)) { n++; d = addDays(d, -1); }
  return n;
}
const waterToday = () => state.water[today()] || 0;
const workoutsIn = (from, to) => state.workouts.filter(w => w.date >= from && w.date <= to);

// Money: amounts show in the currency the buyer picked
const round2 = n => Math.round(n * 100) / 100;
const currency = () => state.settings.currency || 'USD';
const moneyFormats = {};
function money(n) {
  const v = Number(n) || 0, cur = currency(), whole = Math.abs(v - Math.round(v)) < 0.005;
  const key = cur + whole;
  if (!moneyFormats[key]) {
    try {
      const cents = new Intl.NumberFormat('en', { style: 'currency', currency: cur }).resolvedOptions().maximumFractionDigits;
      moneyFormats[key] = new Intl.NumberFormat(undefined, {
        style: 'currency', currency: cur, currencyDisplay: 'narrowSymbol',
        minimumFractionDigits: whole ? 0 : cents, maximumFractionDigits: whole ? 0 : cents
      });
    } catch (e) { moneyFormats[key] = { format: x => `${cur} ${x.toFixed(2)}` }; }
  }
  return moneyFormats[key].format(v);
}
// Big totals in the small boxes: $12.5K instead of $12,500
function moneyShort(n) {
  if (Math.abs(n) < 10000) return money(Math.round(n));
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency(), currencyDisplay: 'narrowSymbol', notation: 'compact', maximumFractionDigits: 1 }).format(n); }
  catch (e) { return money(Math.round(n)); }
}
const curSymbol = () => {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency(), currencyDisplay: 'narrowSymbol' }).formatToParts(0).find(p => p.type === 'currency').value; }
  catch (e) { return currency(); }
};
const repeatOptions = (sel = 'month') => REPEATS.map(([id, name]) => `<option value="${id}"${id === sel ? ' selected' : ''}>${name}</option>`).join('');

// Bills: every due date counts on from the first one (start).
// "paid" remembers which due dates are paid: { "2026-12-01": "2026-11-29" } means paid on Nov 29.
function dueDate(b, n) {
  if (b.repeat === 'once') return n === 0 ? b.start : null;
  if (b.repeat === 'week' || b.repeat === '2week') return addDays(b.start, n * (b.repeat === 'week' ? 7 : 14));
  const [y, m, d] = b.start.split('-').map(Number);
  const last = new Date(y, m - 1 + n * (b.repeat === 'year' ? 12 : 1) + 1, 0); // last day of that month
  return ymd(new Date(last.getFullYear(), last.getMonth(), Math.min(d, last.getDate()))); // the 31st becomes the 30th in short months
}
const isPaid = (b, d) => !!b.paid && Object.prototype.hasOwnProperty.call(b.paid, d);
function dueBetween(b, from, to) {
  const out = [];
  for (let n = 0; n < 5000; n++) {
    const d = dueDate(b, n);
    if (!d || d > to) break;
    if (d >= from) out.push(d);
  }
  return out;
}
// The first due date that isn't paid yet
function nextDue(b) {
  for (let n = 0; n < 5000; n++) {
    const d = dueDate(b, n);
    if (!d || !isPaid(b, d)) return d;
  }
  return null;
}
// Every due date in a date range, paid or not
function billDates(b, from, to) {
  const all = new Set(dueBetween(b, from, to));
  for (const d in b.paid || {}) if (d >= from && d <= to) all.add(d);
  return [...all].sort();
}
function dueText(d) {
  const days = Math.round((parse(d) - parse(today())) / 864e5);
  if (days < 0) return [`${plural(-days, 'day')} late`, 'late'];
  if (days === 0) return ['Due today', 'soon'];
  if (days === 1) return ['Due tomorrow', 'soon'];
  if (days <= 7) return [`Due in ${days} days`, 'soon'];
  return [`Due ${fmt(d, { weekday: 'short', month: 'short', day: 'numeric' })}`, ''];
}
function monthsUntil(d) {
  const a = parse(today()), b = parse(d);
  return Math.max(1, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0));
}

// Notes
const firstLine = s => (s || '').split('\n').map(l => l.trim()).find(Boolean) || '';
const noteName = n => n.title.trim() || firstLine(n.body) || 'New note';
const notePreview = n => {
  const lines = (n.body || '').split('\n').map(l => l.trim()).filter(Boolean);
  return (n.title.trim() ? lines[0] : lines[1]) || '';
};
const noteOrder = (a, b) => !!b.pinned - !!a.pinned || (b.updated || '').localeCompare(a.updated || '');
function ago(iso) {
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (!(min >= 1)) return 'Just now';
  if (min < 60) return `${min} min ago`;
  const d = ymd(new Date(iso));
  return d === today() ? `${plural(Math.round(min / 60), 'hour')} ago` : dayLabel(d);
}
// Remove notes that were started but left empty
function pruneNotes(keep) {
  let n = 0;
  for (let i = state.notes.length; i--;) {
    const x = state.notes[i];
    if (!x.title.trim() && !x.body.trim() && x.id !== keep) { state.notes.splice(i, 1); n++; }
  }
  return n;
}
const exercisesOf = w => Array.isArray(w.exercises) ? w.exercises : [];

// Weights are saved in kilograms and shown in the unit the buyer picked
const unit = () => state.settings.unit === 'kg' ? 'kg' : 'lb';
const toUnit = kg => +(unit() === 'lb' ? kg / LB : kg).toFixed(1);
const fromUnit = v => unit() === 'lb' ? v * LB : v;
const fmtWeight = kg => `${toUnit(kg)}\u00a0${unit()}`; // the \u00a0 space keeps "95 lb" on one line
const exLine = x => [
  x.name,
  x.sets && x.reps ? `${x.sets}\u00a0×\u00a0${x.reps}` : x.sets ? plural(x.sets, 'set') : x.reps ? plural(x.reps, 'rep') : '',
  x.kg > 0 ? `at ${fmtWeight(x.kg)}` : ''
].filter(Boolean).join(' ');
const andList = a => a.length > 1 ? `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}` : a.join('');

// The heaviest weight ever lifted for each exercise, and which workout it was in
function personalBests() {
  const best = new Map();
  const oldestFirst = [...state.workouts].sort((a, b) => a.date.localeCompare(b.date));
  for (const w of oldestFirst) exercisesOf(w).forEach((x, i) => {
    if (!(x.kg > 0) || !x.name) return;
    const key = x.name.toLowerCase(), cur = best.get(key);
    if (!cur || x.kg > cur.kg + 1e-9) best.set(key, { name: x.name, kg: x.kg, reps: x.reps, date: w.date, wid: w.id, i, count: (cur?.count || 0) + 1 });
    else cur.count++;
  });
  return best;
}

// One line of exercise boxes: name, sets, reps, weight
let exN = 0;
function exRow(x = {}) {
  const n = exN++;
  return `<div class="ex-row">
    <input id="ex${n}-name" name="ex-name" list="exercise-names" placeholder="Exercise" autocomplete="off" aria-label="Exercise" value="${esc(x.name || '')}">
    <input id="ex${n}-sets" name="ex-sets" type="number" min="1" max="99" inputmode="numeric" placeholder="Sets" aria-label="Sets" value="${esc(x.sets || '')}">
    <input id="ex${n}-reps" name="ex-reps" type="number" min="1" max="999" inputmode="numeric" placeholder="Reps" aria-label="Reps" value="${esc(x.reps || '')}">
    <input id="ex${n}-wt" name="ex-weight" type="number" min="0" step="any" inputmode="decimal" placeholder="${unit()}" aria-label="Weight in ${unit()}" value="${x.kg > 0 ? toUnit(x.kg) : ''}">
    <button type="button" class="icon" data-act="ex-remove" aria-label="Remove exercise">${icon.minus}</button>
  </div>`;
}
const posInt = (v, max) => { const n = Math.round(+v); return n > 0 ? Math.min(n, max) : 0; };
function readExercises(fd) {
  const sets = fd.getAll('ex-sets'), reps = fd.getAll('ex-reps'), wts = fd.getAll('ex-weight');
  return fd.getAll('ex-name').map((name, i) => ({
    name: capFirst(name.trim()), sets: posInt(sets[i], 99), reps: posInt(reps[i], 999), kg: Math.max(0, fromUnit(+wts[i] || 0))
  })).filter(x => x.name);
}
const exerciseBox = (id, rows = '') => `<div class="ex-wrap">
    <div class="ex-head"><span>Exercise</span><span>Sets</span><span>Reps</span><span>${unit()}</span><span></span></div>
    <div class="ex-rows" id="${id}">${rows}</div>
    <button type="button" class="btn ghost sm" data-act="ex-add" data-target="${id}">+ Add exercise</button>
  </div>`;
function showExercises() {
  const wrap = $('w-ex-wrap');
  if (!wrap || !wrap.hidden) return;
  wrap.hidden = false;
  $('w-ex-show').hidden = true;
  if (!$('w-ex').children.length) $('w-ex').insertAdjacentHTML('beforeend', exRow());
}

const menuButton = title => `<button class="icon" data-act="menu" aria-haspopup="menu" aria-label="Options for ${esc(title)}">${icon.dots}</button>`;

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
    ${menuButton(t.title)}
  </li>`;
}

function eventItem(e) {
  const c = COLORS.includes(e.color) ? e.color : 'sky';
  return `<li class="ev c-${c}" data-id="${esc(e.id)}" data-kind="event">
    <span class="sw" aria-hidden="true"></span>
    <div class="tb"><span class="tt">${esc(e.title)}</span><span class="meta"><span>${e.time ? esc(fmtTime(e.time)) : 'All day'}</span></span></div>
    ${menuButton(e.title)}
  </li>`;
}

function groceryItem(g) {
  return `<li class="task gro${g.done ? ' done' : ''}" data-id="${esc(g.id)}" data-kind="grocery">
    <button class="check" data-act="toggle" aria-pressed="${!!g.done}" aria-label="In the cart: ${esc(g.title)}">${icon.check}</button>
    <div class="tb"><span class="tt">${esc(g.title)}</span></div>
    ${g.qty ? `<span class="qty">${esc(g.qty)}</span>` : ''}
    ${menuButton(g.title)}
  </li>`;
}

const prioPills = (checked = 'none') => PRIOS.map(p =>
  `<label><input type="radio" name="priority" value="${p}"${p === checked ? ' checked' : ''}><span><i class="dot p-${p}"></i>${PRIO_NAME[p]}</span></label>`).join('');
const colorDots = (checked = 'sky') => COLORS.map(c =>
  `<label><input type="radio" name="color" value="${c}"${c === checked ? ' checked' : ''}><span class="sw c-${c}"></span><span class="sr">${c}</span></label>`).join('');
const aisleOptions = (first = '') => first + AISLES.map(([id, name]) => `<option value="${id}">${name}</option>`).join('');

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

const groceryForm = () => `<form class="add" data-form="grocery">
    <div class="row">
      <input id="g-title" name="title" placeholder="Add an item" autocomplete="off" aria-label="Item">
      <input id="g-qty" name="qty" placeholder="Qty" autocomplete="off" aria-label="Amount, optional">
    </div>
    <div class="row">
      <select id="g-cat" name="cat" aria-label="Aisle">${aisleOptions('<option value="auto">Sort it for me</option>')}</select>
      <button class="btn">Add</button>
    </div>
  </form>`;

const groupOptions = () => GROUPS.map(([id, name]) => `<option value="${id}">${name}</option>`).join('');
const habitForm = () => `<form class="add hform" data-form="habit">
    <div class="row">
      <input id="h-title" name="title" placeholder="Add a habit" autocomplete="off" aria-label="Habit">
      <select id="h-group" name="group" aria-label="When">${groupOptions()}</select>
      <button class="btn">Add habit</button>
    </div>
  </form>`;

function workoutItem(w, bests) {
  const ex = exercisesOf(w);
  const isRecord = (x, i) => { const b = bests.get(String(x.name).toLowerCase()); return b && b.count > 1 && b.wid === w.id && b.i === i; };
  return `<li class="ev wk" data-id="${esc(w.id)}" data-kind="workout">
    <span class="wk-min"><b>${Number(w.minutes) || 0}</b>min</span>
    <div class="tb"><span class="tt">${esc(w.title)}</span><span class="meta"><span>${esc(dayLabel(w.date))}</span>${w.note ? `<span>${esc(w.note)}</span>` : ''}</span>
      ${ex.length ? `<ul class="ex-list">${ex.map((x, i) => `<li>${esc(exLine(x))}${isRecord(x, i) ? ' <span class="pb">Best</span>' : ''}</li>`).join('')}</ul>` : ''}
    </div>
    ${menuButton(w.title)}
  </li>`;
}

// Water glasses: tap a glass to fill up to it, tap the last full one to empty it
// short: leave out "Monthly" (used in the small Today card)
function billItem(b, d, short = false) {
  const paid = isPaid(b, d);
  const [label, cls] = paid ? ['Paid', 'ok'] : dueText(d);
  const showDate = paid || /late|in \d/.test(label);
  return `<li class="task bill${paid ? ' done' : ''}" data-id="${esc(b.id)}" data-kind="bill">
    <button class="check" data-act="pay" data-date="${d}" aria-pressed="${paid}" aria-label="Paid: ${esc(b.title)}, ${esc(fmt(d, { month: 'long', day: 'numeric' }))}">${icon.check}</button>
    <div class="tb"><span class="tt">${esc(b.title)}</span><span class="meta">
      <span class="due ${cls}">${label}</span>${showDate ? `<span>${esc(fmt(d, { weekday: 'short', month: 'short', day: 'numeric' }))}</span>` : ''}${short ? '' : `<span>${REPEAT_NAME[b.repeat] || ''}</span>`}
    </span></div>
    ${Number(b.amount) > 0 ? `<span class="amt">${esc(money(b.amount))}</span>` : ''}
    ${menuButton(b.title)}
  </li>`;
}

function goalItem(g) {
  const target = Number(g.target) || 0, saved = Number(g.saved) || 0, left = Math.max(0, target - saved);
  const pct = target ? Math.min(100, Math.round(saved / target * 100)) : 0;
  const reached = target > 0 && saved >= target;
  const tip = reached ? 'Goal reached. Well done!'
    : g.by && g.by < today() ? `The target date has passed. ${money(left)} to go.`
    : g.by ? `Save about ${money(Math.ceil(left / monthsUntil(g.by)))} a month to get there on time.`
    : `${money(left)} to go.`;
  return `<li class="goal${reached ? ' done' : ''}" data-id="${esc(g.id)}" data-kind="goal">
    <div class="goal-h">
      <div class="tb"><span class="tt">${esc(g.title)}</span><span class="meta"><span>${pct}% saved</span>${g.by ? `<span>By ${esc(fmt(g.by, { month: 'short', day: 'numeric', year: 'numeric' }))}</span>` : ''}</span></div>
      ${menuButton(g.title)}
    </div>
    <p class="goal-amt"><b>${esc(money(saved))}</b> of ${esc(money(target))}</p>
    <div class="progress" role="img" aria-label="${pct}% of ${esc(g.title)} saved"><div style="width:${pct}%"></div></div>
    <p class="goal-tip">${esc(tip)}</p>
    ${reached ? '' : `<form class="deposit" data-form="deposit">
      <input name="amount" type="number" min="0" step="any" inputmode="decimal" placeholder="Amount (${esc(curSymbol())})" aria-label="Amount to add to ${esc(g.title)}">
      <button class="btn ghost sm">Add money</button>
    </form>`}
  </li>`;
}

function noteItem(n) {
  const preview = notePreview(n);
  return `<li><button class="note-item" data-act="open-note" data-id="${esc(n.id)}" data-kind="note"${n.id === ui.note ? ' aria-current="true"' : ''}>
    <span class="tt">${n.pinned ? `<span class="pinned" aria-label="Pinned">${icon.pin}</span>` : ''}${esc(noteName(n))}</span>
    ${preview ? `<span class="preview">${esc(preview)}</span>` : ''}
    <span class="when">${esc(ago(n.updated))}</span>
  </button></li>`;
}
const catOf = n => state.noteCats.find(c => c.id === n.cat);
const catDot = c => `<span class="sw c-${COLORS.includes(c?.color) ? c.color : 'none'}" aria-hidden="true"></span>`;
function noteList() {
  const q = ui.noteQuery.trim().toLowerCase();
  const list = state.notes
    .filter(n => ui.noteCat === 'all' || (ui.noteCat === 'none' ? !catOf(n) : n.cat === ui.noteCat))
    .filter(n => !q || `${n.title}\n${n.body}`.toLowerCase().includes(q)).sort(noteOrder);
  if (!list.length) return `<li class="empty">${q ? 'No notes match your search.' : ui.noteCat !== 'all' ? 'No notes in this category yet.' : 'No notes yet. Tap New note to start one.'}</li>`;
  if (ui.noteCat !== 'all' || !state.noteCats.length) return list.map(noteItem).join('');
  // "All" picked: one section per category, notes without one at the end
  return [...state.noteCats, null].map(c => {
    const group = list.filter(n => c ? n.cat === c.id : !catOf(n));
    if (!group.length) return '';
    return `<li class="note-group"><h3>${catDot(c)}${esc(c ? c.title : 'No category')}<span class="count">${group.length}</span></h3><ul>${group.map(noteItem).join('')}</ul></li>`;
  }).join('');
}
function catTabs() {
  const tab = (v, label, dot = '') => `<button class="cat-tab" data-act="note-cat" data-v="${esc(v)}" aria-pressed="${ui.noteCat === v}">${dot}${esc(label)}</button>`;
  const cur = state.noteCats.find(c => c.id === ui.noteCat);
  return `<div class="cat-tabs" role="group" aria-label="Note categories">
    ${tab('all', 'All')}${state.noteCats.map(c => tab(c.id, c.title, catDot(c))).join('')}
    ${state.noteCats.length && state.notes.some(n => !catOf(n)) ? tab('none', 'No category', catDot(null)) : ''}
    <button class="cat-tab add-cat" data-act="new-cat">+ Category</button>
  </div>
  ${cur ? `<div class="cat-edit" data-id="${esc(cur.id)}" data-kind="notecat"><span>${catDot(cur)}${esc(cur.title)}</span>
    <button class="btn ghost sm" data-act="edit">Edit</button><button class="btn ghost sm" data-act="delete">Delete</button></div>` : ''}`;
}
const catOptions = n => `<option value="">No category</option>${state.noteCats.map(c => `<option value="${esc(c.id)}"${n.cat === c.id ? ' selected' : ''}>${esc(c.title)}</option>`).join('')}<option value="__new">+ New category</option>`;

function waterGlasses() {
  const n = waterToday(), goal = state.settings.waterGoal;
  return Array.from({ length: Math.max(goal, n) }, (_, i) =>
    `<button class="glass${i < n ? ' on' : ''}" data-act="water-set" data-v="${i + 1}" aria-label="${`${i + 1} of ${goal} glasses`}">${icon.glass}</button>`).join('');
}

const hasExamples = () => Object.values(LISTS).some(k => state[k].some(x => x.sample));
const banner = () => hasExamples() ? `<div class="note">
    <span>These are examples so you can see how everything works.</span>
    <button class="btn sm" data-act="clear-examples">Clear examples</button>
  </div>` : '';

// "Bell peppers" and "bell pepper" count as the same item
const sameKey = s => s.trim().toLowerCase().replace(/ies$/, 'y').replace(/(es|s)$/, '');
const findGrocery = title => state.groceries.find(g => sameKey(g.title) === sameKey(title));

// Adds ingredients to the grocery list, skipping anything already on it
function addToGroceries(lines) {
  let added = 0;
  for (const line of lines) {
    const { qty, title } = splitQty(line);
    if (!title) continue;
    const same = findGrocery(title);
    if (same) { if (same.done) { same.done = false; added++; } continue; }
    state.groceries.push({ id: uid(), title, qty, cat: guessAisle(title), done: false });
    added++;
  }
  return added;
}

const groceryText = () => AISLES.map(([id, name]) => {
  const items = state.groceries.filter(g => !g.done && aisleOf(g) === id);
  return items.length ? `${name}\n${items.map(g => `- ${g.title}${g.qty ? ` (${g.qty})` : ''}`).join('\n')}` : '';
}).filter(Boolean).join('\n\n');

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
  const billsSoon = state.bills.map(b => ({ b, d: nextDue(b) }))
    .filter(x => x.d && x.d <= addDays(t, 7)).sort((a, b) => a.d.localeCompare(b.d));
  const ws = weekStart(t);
  const week = Array.from({ length: 7 }, (_, i) => addDays(ws, i)).map(d => {
    const l = tasksOn(d);
    return { d, n: l.length, k: l.filter(x => x.done).length };
  });

  return `
  <header class="head">
    <div><p class="sub">${esc(fmt(t, { weekday: 'long', month: 'long', day: 'numeric' }))}</p><h1>${esc(greeting())}</h1></div>
    <div class="ring" style="--p:${pct}" role="img" aria-label="${done} of ${list.length} tasks done today"><b>${done}/${list.length}</b><span>done</span></div>
  </header>
  ${banner()}
  ${backupNudge()}
  <div class="cols">
    <div class="stack">
      <section class="card">
        <div class="card-h"><h2>Today's agenda</h2></div>
        <ul class="list">${list.map(x => taskItem(x)).join('') || '<li class="empty">Nothing planned yet. Add your first task below.</li>'}</ul>
        ${taskForm('today-title', t).replace('class="add"', 'class="add below"')}
      </section>
      ${!shown('meals') ? '' : `<section class="card">
        <div class="card-h"><h2>Today's meals</h2><a class="link" href="#meals">Meal plan</a></div>
        <div class="meals-today">${SLOTS.map(([s, name]) => {
          const m = mealAt(t, s);
          return `<button class="mt" data-act="meal" data-date="${t}" data-slot="${s}">
            <span class="sl">${name}</span>${m ? `<b>${esc(m.title)}</b>` : '<span class="none">+ Add</span>'}
          </button>`;
        }).join('')}</div>
      </section>`}
    </div>
    <div class="stack">
      ${billsSoon.length && shown('money') ? `<section class="card">
        <div class="card-h"><h2>Bills due soon <span class="count">${billsSoon.length}</span></h2><a class="link" href="#money">Money</a></div>
        <ul class="list">${billsSoon.map(x => billItem(x.b, x.d, true)).join('')}</ul>
      </section>` : ''}
      ${!shown('habits') ? '' : `<section class="card">
        <div class="card-h"><h2>Habits today <span class="count">${state.habits.filter(h => isDone(h.id, t)).length}/${state.habits.length}</span></h2><a class="link" href="#habits">Habits</a></div>
        ${state.habits.length ? `<div class="hchips">${state.habits.map(h => {
          const on = isDone(h.id, t);
          return `<button class="hchip${on ? ' on' : ''}" data-act="habit" data-id="${esc(h.id)}" data-kind="habit" data-date="${t}" aria-pressed="${on}"><span class="dotc">${icon.check}</span>${esc(h.title)}</button>`;
        }).join('')}</div>` : '<p class="empty">Add habits on the Habits page to tick them off here.</p>'}
        <div class="water-mini">
          <span>Water <b>${waterToday()}</b> of ${state.settings.waterGoal} glasses</span>
          <span class="pager">
            <button class="icon" data-act="water" data-n="-1" aria-label="One glass less">${icon.minus}</button>
            <button class="icon" data-act="water" data-n="1" aria-label="One more glass">${icon.plus}</button>
          </span>
        </div>
      </section>`}
      <section class="card">
        <div class="card-h">
          <h2>Carried over <span class="count">${carried.length}</span></h2>
          ${carried.length > 1 ? '<button class="btn ghost sm" data-act="all-today">Move all to today</button>' : ''}
        </div>
        <ul class="list">${carried.map(x => taskItem(x, { date: true, bring: true })).join('') || '<li class="empty">All caught up. Unfinished tasks from earlier days show up here.</li>'}</ul>
      </section>
      <section class="card">
        <div class="card-h"><h2>Next 7 days</h2>${shown('calendar') ? '<a class="link" href="#calendar">Calendar</a>' : ''}</div>
        ${next.map(x => `<div class="day-group"><h3>${esc(dayLabel(x.d))}</h3><ul class="list">${x.ev.map(eventItem).join('')}${x.tk.map(k => taskItem(k)).join('')}</ul></div>`).join('') || '<p class="empty">Nothing planned for the next 7 days.</p>'}
      </section>
    </div>
  </div>
  <section class="card">
    <div class="card-h"><h2>This week</h2>${shown('tasks') ? '<a class="link" href="#tasks">Open week</a>' : ''}</div>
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
  const billsOn = {};
  for (const b of shown('money') ? state.bills : []) for (const d of billDates(b, days[0], days[days.length - 1])) (billsOn[d] ||= []).push(b);
  const cells = days.map(d => {
    const ev = eventsOn(d), bl = billsOn[d] || [], open = tasksOn(d).filter(x => !x.done).length;
    const chips = [
      ...ev.map(e => `<span class="chip c-${COLORS.includes(e.color) ? e.color : 'sky'}">${esc(e.title)}</span>`),
      ...bl.map(b => `<span class="chip bill${isPaid(b, d) ? ' paid' : ''}">${esc(b.title)}</span>`)
    ];
    const cls = ['cell', d.slice(0, 7) !== m.slice(0, 7) && 'out', d === t && 'is-today', d === s && 'sel'].filter(Boolean).join(' ');
    const name = `${fmt(d, { weekday: 'long', month: 'long', day: 'numeric' })}, ${ev.length} events, ${bl.length ? `${plural(bl.length, 'bill')}, ` : ''}${open} open tasks`;
    return `<button class="${cls}" data-act="pick" data-date="${d}" aria-pressed="${d === s}" aria-label="${esc(name)}">
      <span class="num">${parse(d).getDate()}</span>
      <span class="chips">${chips.slice(0, 2).join('')}${chips.length > 2 ? `<span class="more">+${chips.length - 2} more</span>` : ''}</span>
      ${open ? `<span class="tc">${plural(open, 'task')}</span>` : ''}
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
      ${billsOn[s] ? `<h3>Bills</h3><ul class="list">${billsOn[s].map(b => billItem(b, s)).join('')}</ul>` : ''}
      <h3>Tasks</h3>
      <ul class="list">${tasksOn(s).map(x => taskItem(x)).join('') || '<li class="empty">No tasks yet.</li>'}</ul>
      ${taskForm('cal-task', s, true)}
    </aside>
  </div>`;
}

function Meals() {
  const t = today(), ws = ui.mweek;
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const planned = state.meals.filter(m => m.date >= ws && m.date <= days[6]).length;
  const toBuy = state.groceries.filter(g => !g.done);
  const bought = state.groceries.filter(g => g.done);

  const grid = days.map(d => `
    <div class="mday${d === t ? ' now' : ''}"><b>${esc(fmt(d, { weekday: 'short' }))}</b><span>${esc(fmt(d, { month: 'short', day: 'numeric' }))}</span></div>
    ${SLOTS.map(([s, name]) => {
      const m = mealAt(d, s), n = m?.ingredients?.length || 0;
      const label = `${name}, ${fmt(d, { weekday: 'long' })}: ${m ? m.title : 'not planned'}`;
      return `<button class="meal${m ? '' : ' empty'}" data-act="meal" data-date="${d}" data-slot="${s}" aria-label="${esc(label)}">
        <span class="slot">${name}</span>
        ${m ? `<span class="mn">${esc(m.title)}</span>${n ? `<span class="mi">${plural(n, 'ingredient')}</span>` : ''}` : '<span class="plus">+ Add</span>'}
      </button>`;
    }).join('')}`).join('');

  const aisles = AISLES.map(([id, name]) => {
    const items = toBuy.filter(g => aisleOf(g) === id);
    return items.length ? `<div class="aisle"><h3>${name}</h3><ul class="list">${items.map(groceryItem).join('')}</ul></div>` : '';
  }).join('');

  return `
  <header class="head">
    <div><p class="sub">${esc(ws === weekStart(t) ? 'This week' : 'Week of ' + fmt(ws, { month: 'long', day: 'numeric' }))}, ${planned} of 28 meals planned</p><h1>Meals and groceries</h1></div>
    <div class="pager">
      <button class="icon" data-act="mweek" data-n="-1" aria-label="Previous week">${icon.left}</button>
      <button class="btn ghost sm" data-act="mweek" data-n="0">This week</button>
      <button class="icon" data-act="mweek" data-n="1" aria-label="Next week">${icon.right}</button>
    </div>
  </header>
  ${banner()}
  <div class="meal-wrap">
    <section class="card">
      <div class="card-h">
        <h2>Weekly meals</h2>
        <div class="pager">
          <button class="btn ghost sm" data-act="copy-week">Copy last week</button>
          <button class="btn sm" data-act="shop-week">Add to grocery list</button>
        </div>
      </div>
      <div class="mgrid"><div class="mh"></div>${SLOTS.map(([, n]) => `<div class="mh">${n}</div>`).join('')}${grid}</div>
    </section>
    <section class="card">
      <div class="card-h">
        <h2>Grocery list <span class="count">${toBuy.length}</span></h2>
        ${toBuy.length ? '<button class="btn ghost sm" data-act="copy-list">Copy list</button>' : ''}
      </div>
      ${aisles || (bought.length ? '' : '<p class="empty">Your list is empty. Add items below, or tap "Add to grocery list" to bring in this week\'s meal ingredients.</p>')}
      ${groceryForm().replace('class="add', 'class="add below')}
      ${bought.length ? `<div class="aisle">
        <div class="aisle-h"><h3>In the cart <span class="count">${bought.length}</span></h3><button class="btn ghost sm" data-act="clear-bought">Clear</button></div>
        <ul class="list">${bought.map(groceryItem).join('')}</ul>
      </div>` : ''}
    </section>
  </div>`;
}

function Habits() {
  const t = today(), ws = ui.hweek;
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const total = state.habits.length;
  const doneToday = state.habits.filter(h => isDone(h.id, t)).length;
  const pct = total ? Math.round(doneToday / total * 100) : 0;
  const water = waterToday(), goal = state.settings.waterGoal;
  const best = state.habits.map(h => ({ h, n: streak(h.id) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 5);

  const row = h => {
    const n = streak(h.id);
    return `<div class="hname" data-id="${esc(h.id)}" data-kind="habit">
        <div class="tb"><span class="tt">${esc(h.title)}</span><span class="meta"><span>${n ? `${plural(n, 'day')} in a row` : 'No streak yet'}</span></span></div>
        ${menuButton(h.title)}
      </div>` + days.map(d => {
      const on = isDone(h.id, d);
      return `<button class="hcell${on ? ' on' : ''}${d === t ? ' now' : ''}" data-act="habit" data-id="${esc(h.id)}" data-kind="habit" data-date="${d}" aria-pressed="${on}" aria-label="${esc(h.title)}, ${esc(fmt(d, { weekday: 'long' }))}"${d > t ? ' disabled' : ''}>${on ? icon.check : ''}</button>`;
    }).join('');
  };

  return `
  <header class="head">
    <div><p class="sub">${doneToday} of ${plural(total, 'habit')} done today</p><h1>Habits and self-care</h1></div>
    <div class="ring" style="--p:${pct}" role="img" aria-label="${pct}% of today's habits done"><b>${pct}%</b><span>today</span></div>
  </header>
  ${banner()}
  <div class="cols">
    <section class="card">
      <div class="card-h">
        <h2>Habit tracker</h2>
        <div class="pager">
          <button class="icon" data-act="hweek" data-n="-1" aria-label="Previous week">${icon.left}</button>
          <button class="btn ghost sm" data-act="hweek" data-n="0">This week</button>
          <button class="icon" data-act="hweek" data-n="1" aria-label="Next week">${icon.right}</button>
        </div>
      </div>
      ${total ? `<div class="htrack">
        <div class="hcorner"></div>
        ${days.map(d => `<div class="hday${d === t ? ' now' : ''}"><b>${esc(fmt(d, { weekday: 'short' }))}</b><span>${parse(d).getDate()}</span></div>`).join('')}
        ${GROUPS.map(([g, name]) => {
          const hs = state.habits.filter(h => groupOf(h) === g);
          return hs.length ? `<div class="hg">${name}</div>${hs.map(row).join('')}` : '';
        }).join('')}
      </div>` : '<p class="empty">No habits yet. Add your first one below, like "Drink water" or "Read 20 pages".</p>'}
      ${habitForm()}
    </section>
    <div class="stack">
      <section class="card">
        <div class="card-h"><h2>Water today</h2>
          <span class="pager">
            <button class="icon" data-act="water" data-n="-1" aria-label="One glass less">${icon.minus}</button>
            <button class="icon" data-act="water" data-n="1" aria-label="One more glass">${icon.plus}</button>
          </span>
        </div>
        <p class="bignum"><b>${water}</b> of ${goal} glasses${water >= goal ? ', goal reached' : ''}</p>
        <div class="glasses">${waterGlasses()}</div>
        <div class="goal-row">
          <span>Daily goal</span>
          <span class="stepper">
            <button class="icon" data-act="water-goal" data-n="-1" aria-label="Lower daily goal">${icon.minus}</button>
            <b>${goal}</b>
            <button class="icon" data-act="water-goal" data-n="1" aria-label="Raise daily goal">${icon.plus}</button>
          </span>
        </div>
      </section>
      <section class="card">
        <div class="card-h"><h2>Best streaks</h2></div>
        ${best.length ? `<ul class="streaks">${best.map(x => `<li><b>${x.n}</b><span class="tt">${esc(x.h.title)}</span><span class="meta">${x.n === 1 ? 'day' : 'days'}</span></li>`).join('')}</ul>`
          : '<p class="empty">Tick a habit two days in a row to start a streak.</p>'}
      </section>
    </div>
  </div>`;
}

function Fitness() {
  const t = today(), ws = ui.fweek;
  const days = Array.from({ length: 7 }, (_, i) => addDays(ws, i));
  const week = workoutsIn(ws, days[6]).sort((a, b) => b.date.localeCompare(a.date));
  const mins = week.reduce((sum, w) => sum + (Number(w.minutes) || 0), 0);
  const goal = state.settings.fitGoal;
  const perDay = days.map(d => week.filter(w => w.date === d).reduce((sum, w) => sum + (Number(w.minutes) || 0), 0));
  const top = Math.max(60, ...perDay);
  const active = perDay.filter(Boolean).length;
  const types = [...new Set([...state.workouts.map(w => w.title), ...WORKOUT_TYPES])];
  const bests = personalBests();
  const recentBests = [...bests.values()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const exNames = [...new Set([...state.workouts.flatMap(w => exercisesOf(w).map(x => x.name)), ...EXERCISES])];

  return `
  <header class="head">
    <div><p class="sub">${esc(ws === weekStart(t) ? 'This week' : 'Week of ' + fmt(ws, { month: 'long', day: 'numeric' }))}</p><h1>Fitness</h1></div>
    <div class="pager">
      <button class="icon" data-act="fweek" data-n="-1" aria-label="Previous week">${icon.left}</button>
      <button class="btn ghost sm" data-act="fweek" data-n="0">This week</button>
      <button class="icon" data-act="fweek" data-n="1" aria-label="Next week">${icon.right}</button>
    </div>
  </header>
  ${banner()}
  <section class="card goal-card">
    <div>
      <p class="bignum"><b>${mins}</b> of ${goal} active minutes</p>
      <div class="progress" role="img" aria-label="${mins} of ${goal} minutes"><div style="width:${Math.min(100, goal ? mins / goal * 100 : 0)}%"></div></div>
      <div class="goal-row">
        <span>${mins >= goal ? 'Weekly goal reached. Nice work!' : `${goal - mins} minutes to go`}</span>
        <span class="stepper">
          <button class="icon" data-act="fit-goal" data-n="-15" aria-label="Lower weekly goal">${icon.minus}</button>
          <b>${goal}</b>
          <button class="icon" data-act="fit-goal" data-n="15" aria-label="Raise weekly goal">${icon.plus}</button>
        </span>
      </div>
    </div>
    <div class="figs">
      <div class="fig"><b>${week.length}</b><span>${week.length === 1 ? 'Workout' : 'Workouts'}</span></div>
      <div class="fig"><b>${active}</b><span>Active ${active === 1 ? 'day' : 'days'}</span></div>
      <div class="fig"><b>${week.length ? Math.round(mins / week.length) : 0}</b><span>Avg minutes</span></div>
    </div>
  </section>
  <div class="cols">
    <section class="card">
      <div class="card-h">
        <h2>Log a workout</h2>
        <div class="unit-pick"><span>Weights in</span>
          <div class="toggle" role="group" aria-label="Weight unit">${['lb', 'kg'].map(u => `<button data-act="unit" data-v="${u}" aria-pressed="${unit() === u}">${u}</button>`).join('')}</div>
        </div>
      </div>
      <form class="add" data-form="workout">
        <div class="row">
          <input id="w-title" name="title" list="workout-types" placeholder="Yoga, Run, Strength..." autocomplete="off" aria-label="Workout">
          <input id="w-min" name="minutes" type="number" min="1" max="600" inputmode="numeric" placeholder="Min" aria-label="Minutes">
        </div>
        <div class="row">
          <input id="w-date" name="date" type="date" value="${t}" aria-label="Date">
          <input id="w-note" name="note" placeholder="Notes (optional)" autocomplete="off" aria-label="Notes, optional">
        </div>
        <div id="w-ex-wrap" hidden>${exerciseBox('w-ex')}</div>
        <div class="row">
          <button class="btn">Log workout</button>
          <button type="button" class="btn ghost sm" id="w-ex-show" data-act="ex-show">+ Sets, reps and weight</button>
        </div>
      </form>
      <datalist id="workout-types">${types.map(x => `<option value="${esc(x)}"></option>`).join('')}</datalist>
      <datalist id="exercise-names">${exNames.map(x => `<option value="${esc(x)}"></option>`).join('')}</datalist>
    </section>
    <section class="card">
      <div class="card-h"><h2>Minutes per day</h2></div>
      <div class="bars">${days.map((d, i) => `
        <div class="bar${d === t ? ' now' : ''}">
          <div class="track"><div class="fill" style="height:${Math.round(perDay[i] / top * 100)}%"></div></div>
          <b>${esc(fmt(d, { weekday: 'short' }))}</b><span>${perDay[i]}</span>
        </div>`).join('')}
      </div>
    </section>
  </div>
  <section class="card">
    <div class="card-h"><h2>Personal bests</h2><span class="card-note">Your heaviest lift for each exercise</span></div>
    ${recentBests.length ? `<ul class="pbs">${recentBests.map(p => `<li>
      <span class="tt">${esc(p.name)}</span>
      <b>${esc(fmtWeight(p.kg))}</b>
      <span class="meta">${p.reps ? `<span>${plural(p.reps, 'rep')}</span>` : ''}<span>${esc(dayLabel(p.date))}</span></span>
    </li>`).join('')}</ul>` : '<p class="empty">Log a strength workout with weights and your heaviest lifts show up here.</p>'}
  </section>
  <section class="card">
    <div class="card-h"><h2>Workouts ${ws === weekStart(t) ? 'this week' : 'that week'} <span class="count">${week.length}</span></h2></div>
    <ul class="list wk-list">${week.map(w => workoutItem(w, bests)).join('') || '<li class="empty">No workouts logged this week yet. Even a 10 minute walk counts.</li>'}</ul>
  </section>`;
}

function Notes() {
  let n = find('note', ui.note);
  if (!n && !matchMedia('(max-width: 760px)').matches) { // on bigger screens, open the top note
    n = [...state.notes].sort(noteOrder)[0];
    ui.note = n?.id || null;
  }
  const edited = n && ago(n.updated);
  return `
  <header class="head">
    <div><p class="sub">${plural(state.notes.length, 'note')}</p><h1>Notes</h1></div>
    <button class="btn" data-act="new-note">${icon.plus}New note</button>
  </header>
  ${banner()}
  <div class="notes-wrap${n ? ' has-open' : ''}">
    <section class="card note-side">
      ${catTabs()}
      <input id="n-search" type="search" placeholder="Search notes" aria-label="Search notes" autocomplete="off" value="${esc(ui.noteQuery)}">
      <ul class="note-list" id="note-list">${noteList()}</ul>
    </section>
    ${n ? `<section class="card note-ed" data-id="${esc(n.id)}" data-kind="note">
      <div class="note-bar">
        <button class="btn ghost sm back" data-act="notes-back" aria-label="All notes">${icon.left}<span class="back-l">All notes</span></button>
        <label class="note-cat">${catDot(catOf(n))}<span class="sr">Category</span><select id="n-cat">${catOptions(n)}</select></label>
        <span class="note-when" id="note-when">Edited ${esc(/^(Just now|Yesterday)$/.test(edited) ? edited.toLowerCase() : edited)}</span>
        <button class="icon" data-act="pin" aria-pressed="${!!n.pinned}" aria-label="Pin to the top">${icon.pin}</button>
        <button class="icon" data-act="delete" aria-label="Delete note">${icon.trash}</button>
      </div>
      <input id="n-title" class="note-title" value="${esc(n.title)}" placeholder="Title" aria-label="Title" autocomplete="off">
      <textarea id="n-body" class="note-body" placeholder="Start writing..." aria-label="Note">${esc(n.body)}</textarea>
    </section>` : '<section class="card note-ed"><p class="empty">Pick a note, or start a new one.</p></section>'}
  </div>`;
}

function Money() {
  const t = today(), ms = monthStart(t), me = addDays(addMonths(t, 1), -1);
  let due = 0, paid = 0, late = 0, nDue = 0, nPaid = 0;
  const paidRows = [];
  for (const b of state.bills) {
    const amt = Number(b.amount) || 0;
    for (const d of billDates(b, ms, me)) {
      nDue++; due += amt;
      if (isPaid(b, d)) { nPaid++; paid += amt; paidRows.push({ b, d }); }
    }
    late += dueBetween(b, '0000-01-01', addDays(ms, -1)).filter(d => !isPaid(b, d)).length * amt; // late from earlier months
  }
  const left = Math.max(0, due - paid + late);
  const upcoming = state.bills.map(b => ({ b, d: nextDue(b) })).filter(x => x.d)
    .sort((a, b) => a.d.localeCompare(b.d) || a.b.title.localeCompare(b.b.title));
  paidRows.sort((a, b) => b.d.localeCompare(a.d));
  const saved = state.goals.reduce((sum, g) => sum + (Number(g.saved) || 0), 0);
  const sym = esc(curSymbol());

  return `
  <header class="head">
    <div><p class="sub">${esc(fmt(t, { month: 'long', year: 'numeric' }))}</p><h1>Money</h1></div>
    <label class="cur-pick">Currency
      <select id="currency">${CURRENCIES.map(([c, name]) => `<option value="${c}"${c === currency() ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select>
    </label>
  </header>
  ${banner()}
  <section class="card goal-card">
    <div>
      <p class="bignum"><b>${esc(money(left))}</b> left to pay this month</p>
      <div class="progress" role="img" aria-label="${esc(money(paid))} paid, ${esc(money(left))} left"><div style="width:${paid + left ? Math.round(paid / (paid + left) * 100) : 0}%"></div></div>
      <div class="goal-row"><span>${!state.bills.length ? 'Add your bills below to see what is due each month.'
        : !left ? 'All paid for this month. Nice work!' : `${esc(money(paid))} paid so far this month`}</span></div>
    </div>
    <div class="figs">
      <div class="fig"><b>${nDue}</b><span>Bills this month</span></div>
      <div class="fig"><b>${nPaid}</b><span>Paid</span></div>
      <div class="fig"><b>${esc(moneyShort(saved))}</b><span>Saved for goals</span></div>
    </div>
  </section>
  <div class="cols">
    <section class="card">
      <div class="card-h"><h2>Bills <span class="count">${upcoming.length}</span></h2></div>
      <ul class="list">${upcoming.map(x => billItem(x.b, x.d)).join('') || '<li class="empty">No bills yet. Add things below like rent, phone or streaming. When one is due soon, it shows up on your Today page.</li>'}</ul>
      <form class="add below" data-form="bill">
        <div class="row">
          <input id="b-title" name="title" placeholder="Bill name, like Rent" autocomplete="off" aria-label="Bill name">
          <input id="b-amt" class="amt-in" name="amount" type="number" min="0" step="any" inputmode="decimal" placeholder="Amount (${sym})" aria-label="Amount">
        </div>
        <div class="row">
          <label class="fld">Due date<input id="b-date" name="date" type="date" value="${t}"></label>
          <label class="fld">Repeats<select id="b-repeat" name="repeat">${repeatOptions('month')}</select></label>
        </div>
        <button class="btn">Add bill</button>
      </form>
      ${paidRows.length ? `<h3>Paid this month</h3><ul class="list">${paidRows.map(x => billItem(x.b, x.d)).join('')}</ul>` : ''}
    </section>
    <section class="card">
      <div class="card-h"><h2>Savings goals</h2></div>
      <ul class="goals">${state.goals.map(goalItem).join('') || '<li class="empty">No savings goals yet. Add one below, like an emergency fund or a trip.</li>'}</ul>
      <form class="add below" data-form="goal">
        <input id="g-title" name="title" placeholder="Goal, like Trip fund" autocomplete="off" aria-label="Goal name">
        <div class="row">
          <label class="fld">Amount to save<input id="g-target" name="target" type="number" min="0" step="any" inputmode="decimal" placeholder="${sym}"></label>
          <label class="fld">Target date (optional)<input id="g-by" name="by" type="date"></label>
        </div>
        <button class="btn">Add goal</button>
      </form>
    </section>
  </div>`;
}

// ---------- Goals (photo boards) ----------
// Photos are too big for normal saving, so they're kept in the browser's photo storage (IndexedDB).
// The planner data only remembers each photo's name, caption, board and shape.
const PHOTO_DB = 'planner-photos';
let photoDB = null;
const photoMem = new Map();   // used only if this browser won't store photos
const photoURL = new Map();   // photos already loaded, ready to show
const photoLoading = new Map();
function photoStore(mode, fn) {
  photoDB ||= new Promise((res, rej) => {
    const r = indexedDB.open(PHOTO_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('photos');
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
    r.onblocked = () => rej(new Error('blocked'));
  });
  return photoDB.then(db => new Promise((res, rej) => {
    const tx = db.transaction('photos', mode), req = fn(tx.objectStore('photos'));
    tx.oncomplete = () => res(req?.result);
    tx.onerror = tx.onabort = () => rej(tx.error);
  }));
}
async function putPhoto(key, blob) {
  photoURL.set(key, URL.createObjectURL(blob));
  try { await photoStore('readwrite', s => s.put(blob, key)); return true; }
  catch (e) { photoMem.set(key, blob); return false; }
}
function photoSrc(key) {
  if (photoURL.has(key)) return Promise.resolve(photoURL.get(key));
  if (!photoLoading.has(key)) {
    photoLoading.set(key, (photoMem.has(key) ? Promise.resolve(photoMem.get(key)) : photoStore('readonly', s => s.get(key)))
      .then(blob => { if (!blob) return null; const u = URL.createObjectURL(blob); photoURL.set(key, u); return u; })
      .catch(() => null));
  }
  return photoLoading.get(key);
}
// Fill in photos that weren't loaded yet when the page was drawn
function showPhotos() {
  view.querySelectorAll('img[data-img]:not([src])').forEach(el => {
    photoSrc(el.dataset.img).then(u => {
      if (u) el.src = u;
      else el.closest('.vimg, .vs')?.classList.add('missing');
    });
  });
}
// Tidy up: forget stored photos that nothing uses any more (deleted ones)
function tidyPhotos() {
  photoStore('readonly', s => s.getAllKeys()).then(keys => {
    const used = new Set([...state.vision, ...state.velems].map(v => v.img));
    const gone = (keys || []).filter(k => !used.has(k));
    if (gone.length) return photoStore('readwrite', s => { gone.forEach(k => s.delete(k)); });
  }).catch(() => {});
}

// Shrink a photo before saving it, so hundreds of photos still fit
function shrinkPhoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      const s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.max(1, Math.round(im.naturalWidth * s)), h = Math.max(1, Math.round(im.naturalHeight * s));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#fff'; // see-through screenshots get a white background
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(im, 0, 0, w, h);
      c.toBlob(b => b ? res({ blob: b, w, h }) : rej(new Error('save')), 'image/jpeg', 0.86);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('open')); };
    im.src = url;
  });
}

async function addPhotos(files) {
  const pics = [...files].filter(f => /^image\//.test(f.type));
  if (!pics.length) return showToast("That isn't a photo. Try a JPG, PNG or a screenshot.");
  let board = find('board', ui.board) || state.boards[0];
  if (!board) state.boards.push(board = { id: uid(), title: 'My vision board' });
  ui.board = board.id;
  if (pics.length > 1) showToast(`Adding ${pics.length} photos...`);
  let added = 0, kept = true;
  for (const f of pics) {
    try {
      const { blob, w, h } = await shrinkPhoto(f);
      const key = 'p-' + uid();
      if (!await putPhoto(key, blob)) kept = false;
      state.vision.push({ id: uid(), board: board.id, img: key, caption: '', w, h });
      added++;
    } catch (e) { /* skip a photo the browser can't open */ }
  }
  if (!added) return showToast("Couldn't open that photo. Try a JPG or PNG.");
  delete board.sample; // a board with your own photos is yours
  save();
  if (ui.page === 'goals') render(); else location.hash = '#goals';
  const skipped = pics.length - added;
  showToast(!kept ? "This browser won't keep photos, so they'll be gone when you close it."
    : `Added ${plural(added, 'photo')} to ${board.title}.${skipped ? ` ${plural(skipped, 'file')} couldn't be opened.` : ' Tap a photo to add a caption.'}`);
}

// The picture itself: an example drawing, or one of your photos
function photoTag(x, cls = '') {
  const alt = esc(x.caption || 'Photo');
  if (x.art) return `<img src="${artURL(x.art)}" alt="${alt}"${cls}>`;
  const u = photoURL.get(x.img);
  return `<img ${u ? `src="${u}" ` : ''}data-img="${esc(x.img)}" alt="${alt}"${cls}>`;
}
const boardPhotos = id => state.vision.filter(v => v.board === id);
const grip = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><g fill="currentColor"><circle cx="9" cy="6" r="1.7"/><circle cx="15" cy="6" r="1.7"/><circle cx="9" cy="12" r="1.7"/><circle cx="15" cy="12" r="1.7"/><circle cx="9" cy="18" r="1.7"/><circle cx="15" cy="18" r="1.7"/></g></svg>';

function Goals() {
  if (!find('board', ui.board)) ui.board = state.boards[0]?.id || null;
  const b = find('board', ui.board), pics = b ? boardPhotos(b.id) : [];
  return `
  <header class="head">
    <div><p class="sub">${plural(state.vision.length, 'photo')} on ${plural(state.boards.length, 'board')}</p><h1>Goals</h1></div>
    <button class="btn" data-act="add-photos">${icon.plus}Add photos</button>
  </header>
  ${banner()}
  <section class="card vcard">
    <div class="cat-tabs" role="group" aria-label="Boards">
      ${state.boards.map(x => `<button class="cat-tab" data-act="board" data-v="${esc(x.id)}" aria-pressed="${x.id === ui.board}">${esc(x.title)}<span class="bn">${boardPhotos(x.id).length}</span></button>`).join('')}
      <button class="cat-tab add-cat" data-act="new-board">+ Board</button>
    </div>
    ${b ? `<div class="cat-edit" data-id="${esc(b.id)}" data-kind="board"><span>${esc(b.title)}</span>
      <button class="btn ghost sm" data-act="edit">Rename</button><button class="btn ghost sm" data-act="delete">Delete</button></div>` : ''}
    ${pics.length ? `<div class="vboard" id="vboard">${pics.map(x => `
      <figure class="vitem" data-id="${esc(x.id)}" data-kind="vision" style="--ar:${x.w}/${x.h}"><div class="vin">
        <button class="vimg" data-act="photo" aria-label="Open photo${x.caption ? `: ${esc(x.caption)}` : ''}">${photoTag(x, ' draggable="false"')}</button>
        <span class="vgrip" title="Drag to move" aria-hidden="true">${grip}</span>
        ${x.caption ? `<figcaption>${esc(x.caption)}</figcaption>` : ''}
      </div></figure>`).join('')}</div>
      <p class="vhint">Drag the dots to move a photo. You can also paste a screenshot here.</p>`
    : `<button class="vdrop" data-act="add-photos">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 15.5l-5-5-9 9.5"/></svg>
        <b>${b ? 'Add photos or screenshots' : 'Start your vision board'}</b>
        <span>Choose them from your device, drop them here, or paste a screenshot.</span>
      </button>`}
  </section>`;
}

// Collage: each photo takes as many thin rows as its height needs, so they fit together
function layoutBoard() {
  const g = $('vboard');
  if (!g) return;
  for (const el of g.children) el.style.gridRowEnd = `span ${Math.ceil((el.firstElementChild.offsetHeight + 14) / 6)}`;
}
let boardSize = null;
function watchBoard() {
  const g = $('vboard');
  if (!g || !window.ResizeObserver) return;
  boardSize ||= new ResizeObserver(() => layoutBoard());
  boardSize.disconnect();
  boardSize.observe(g);
}

// The photo pop-up: a bigger view, caption, board, move and delete
function openPhoto(id) {
  const x = find('vision', id);
  if (!x) return;
  photoDlg.dataset.id = id;
  $('p-pic').innerHTML = photoTag(x);
  showPhotosIn($('p-pic'));
  $('p-cap').value = x.caption || '';
  $('p-board').innerHTML = state.boards.map(b => `<option value="${esc(b.id)}"${b.id === x.board ? ' selected' : ''}>${esc(b.title)}</option>`).join('');
  $('p-board-wrap').hidden = state.boards.length < 2;
  photoMoveButtons();
  if (!photoDlg.open) photoDlg.showModal();
  $('p-cap').focus();
}
function photoMoveButtons() {
  const x = find('vision', photoDlg.dataset.id), pics = boardPhotos(x.board), i = pics.indexOf(x);
  $('p-prev').disabled = i <= 0;
  $('p-next').disabled = i >= pics.length - 1;
}
function showPhotosIn(root) {
  root.querySelectorAll('img[data-img]:not([src])').forEach(el =>
    photoSrc(el.dataset.img).then(u => { if (u) el.src = u; }));
}
// ---------- Vision board (scrapbook pages) ----------
const swatches = (pal, cur) => Object.entries(pal).map(([k, v]) =>
  `<button class="sw-btn" data-act="s-color" data-v="${k}" aria-pressed="${k === cur}" aria-label="${capFirst(k)}" style="--sw:${v}"></button>`).join('');
function elHTML(e, on) {
  const st = `left:${e.x / 10}%;top:${e.y / 8}%;width:${e.w / 10}%;--rot:${e.rot || 0}deg;--fs:${e.fs || 0};--w:${e.w};z-index:${e.z || 1}`;
  let inner = '', label = '';
  if (e.type === 'photo') {
    inner = `<div class="sp-photo${e.frame === 'polaroid' ? ' polaroid' : ''}"><div class="sp-img" style="aspect-ratio:${e.iw}/${e.ih}">${photoTag({ ...e, caption: '' }, ' draggable="false"')}</div></div>`;
    label = 'Photo';
  } else if (e.type === 'text') {
    inner = `<div class="sp-text f-${e.font}" style="color:${INK[e.color] || INK.ink}">${esc(e.text)}</div>`;
    label = `Text: ${e.text}`;
  } else if (e.type === 'note') {
    inner = `<div class="sp-note" style="background:${PAPER[e.color] || PAPER.sand}"><span>${esc(e.text)}</span></div>`;
    label = `Note: ${e.text}`;
  } else if (e.type === 'sticker') {
    inner = stickerSVG(e.kind, e.color);
    label = `${(STICKERS[e.kind] || STICKERS.star)[0]} sticker`;
  } else {
    inner = `<div class="sp-tape p-${e.pattern}" style="--c:${FILL[e.color] || FILL.sky}"></div>`;
    label = 'Washi tape';
  }
  const handles = on ? `<span class="sh sh-rot" data-h="rot" title="Drag to turn">${icon.turn}</span><span class="sh sh-size" data-h="size" title="Drag to resize">${icon.resize}</span>` : '';
  return `<div class="sel t-${e.type}${on ? ' on' : ''}" data-eid="${esc(e.id)}" style="${st}" tabindex="0" role="button" aria-label="${esc(label)}${on ? ', selected' : ''}">${inner}${handles}</div>`;
}
function selBar(e) {
  const name = { photo: 'Photo', text: 'Text', note: 'Note', sticker: 'Sticker', tape: 'Washi tape' }[e.type];
  const pal = e.type === 'text' ? INK : e.type === 'note' ? PAPER : e.type === 'photo' ? null : FILL;
  return `<div class="sbar" role="group" aria-label="Selected ${name}">
    <b>${name}</b>
    ${e.type === 'text' || e.type === 'note' ? '<button class="btn ghost sm" data-act="s-edit">Edit text</button>' : ''}
    ${e.type === 'text' ? `<span class="sseg">${FONTS.map(([k, l]) => `<button class="f-${k}" data-act="s-font" data-v="${k}" aria-pressed="${e.font === k}">${l}</button>`).join('')}</span>` : ''}
    ${e.type === 'tape' ? `<span class="sseg">${TAPES.map(([k, l]) => `<button data-act="s-tape" data-v="${k}" aria-pressed="${e.pattern === k}">${l}</button>`).join('')}</span>` : ''}
    ${e.type === 'photo' ? `<button class="btn ghost sm" data-act="s-frame" aria-pressed="${e.frame === 'polaroid'}">${e.frame === 'polaroid' ? `${icon.check}White border` : 'White border'}</button>` : ''}
    ${pal ? `<span class="sws">${swatches(pal, e.color)}</span>` : ''}
    <span class="sbar-r">
      <button class="btn ghost sm" data-act="s-front">To front</button>
      <button class="btn ghost sm" data-act="s-back">To back</button>
      <button class="btn ghost sm" data-act="s-dup">Copy</button>
      <button class="btn ghost sm danger" data-act="s-del">Delete</button>
      <button class="btn sm" data-act="s-done">Done</button>
    </span>
  </div>`;
}
function Scrapbook() {
  if (!find('vpage', ui.spage)) ui.spage = state.vpages[0]?.id || null;
  const pg = find('vpage', ui.spage);
  const els = pg ? state.velems.filter(e => e.page === pg.id).sort((a, b) => (a.z || 0) - (b.z || 0)) : [];
  const cur = els.find(e => e.id === ui.ssel);
  if (!cur) ui.ssel = null;
  const tool = (type, label, ic) => `<button class="btn ghost sm" data-act="s-add" data-v="${type}">${ic}${label}</button>`;
  return `
  <header class="head">
    <div><p class="sub">${plural(state.vpages.length, 'page')}</p><h1>Vision board</h1></div>
    <button class="btn" data-act="new-spage">${icon.plus}New page</button>
  </header>
  ${banner()}
  <section class="card scard">
    <div class="cat-tabs" role="group" aria-label="Pages">
      ${state.vpages.map(p => `<button class="cat-tab" data-act="spage" data-v="${esc(p.id)}" aria-pressed="${p.id === ui.spage}">${esc(p.title)}</button>`).join('')}
    </div>
    ${pg ? `<div class="cat-edit" data-id="${esc(pg.id)}" data-kind="vpage"><span>${esc(pg.title)}</span>
      <button class="btn ghost sm" data-act="edit">Rename</button><button class="btn ghost sm" data-act="delete">Delete</button></div>
    <div class="stools" role="toolbar" aria-label="Add to the page">
      ${tool('photo', 'Photo', icon.plus)}${tool('text', 'Text', icon.plus)}
      <button class="btn ghost sm" data-act="s-panel" data-v="sticker" aria-expanded="${ui.spanel === 'sticker'}">${icon.plus}Sticker</button>
      ${tool('tape', 'Washi tape', icon.plus)}${tool('note', 'Note', icon.plus)}
      <button class="btn ghost sm" data-act="s-panel" data-v="bg" aria-expanded="${ui.spanel === 'bg'}">Background</button>
    </div>
    ${ui.spanel === 'sticker' ? `<div class="spanel stk-grid">${Object.entries(STICKERS).map(([k, [name, color]]) =>
      `<button class="stk" data-act="s-sticker" data-v="${k}" aria-label="Add a ${name.toLowerCase()}">${stickerSVG(k, color)}</button>`).join('')}</div>` : ''}
    ${ui.spanel === 'bg' ? `<div class="spanel bgs-grid">${BGS.map(([k, l]) =>
      `<button class="bgsw bg-${k}" data-act="s-bg" data-v="${k}" aria-pressed="${pg.bg === k}"><span>${l}</span></button>`).join('')}</div>` : ''}
    ${cur ? selBar(cur) : `<p class="vhint">Tap something to move, resize or turn it. Double-tap words to change them.</p>`}
    <div class="spage-wrap"><div class="spage bg-${esc(pg.bg || 'paper')}" id="spage">
      ${els.map(e => elHTML(e, e.id === ui.ssel)).join('')}
      ${els.length ? '' : '<p class="spage-empty">Add photos, words, stickers and tape to start this page.</p>'}
    </div></div>`
    : `<button class="vdrop" data-act="new-spage"><b>Start your vision board</b><span>Make a page, then add photos, words and stickers.</span></button>`}
  </section>`;
}

// Put something new on the page, near the middle, a little offset from the last thing
function addEl(type, props = {}) {
  let pg = find('vpage', ui.spage) || state.vpages[0];
  if (!pg) state.vpages.push(pg = { id: uid(), title: 'My vision board', bg: 'paper' });
  ui.spage = pg.id;
  const mine = state.velems.filter(e => e.page === pg.id);
  const base = {
    photo: { w: 280, frame: 'polaroid' }, text: { w: 460, fs: 60, text: 'Your words here', font: 'hand', color: 'ink' },
    sticker: { w: 110, kind: 'star', color: 'sand' }, tape: { w: 200, pattern: 'stripes', color: 'sky', rot: -6 },
    note: { w: 220, color: 'sand', text: 'Write something here', rot: 3 }
  }[type];
  const e = { id: uid(), page: pg.id, type, rot: 0, z: Math.max(0, ...mine.map(x => x.z || 0)) + 1, ...base, ...props };
  const shift = (mine.length % 7 - 3) * 22;
  e.x = Math.round(PAGE_W / 2 - e.w / 2 + shift);
  e.y = Math.round(PAGE_H / 2 - elHeight(e) / 2 + shift);
  state.velems.push(e);
  ui.ssel = e.id;
  ui.spanel = null;
  delete pg.sample; // a page with your own things on it is yours
  return e;
}
async function addScrapPhotos(files) {
  const pics = [...files].filter(f => /^image\//.test(f.type));
  if (!pics.length) return showToast("That isn't a photo. Try a JPG, PNG or a screenshot.");
  let added = 0, kept = true;
  for (const f of pics) {
    try {
      const { blob, w, h } = await shrinkPhoto(f);
      const key = 'p-' + uid();
      if (!await putPhoto(key, blob)) kept = false;
      addEl('photo', { img: key, iw: w, ih: h });
      added++;
    } catch (e) { /* skip a photo the browser can't open */ }
  }
  if (!added) return showToast("Couldn't open that photo. Try a JPG or PNG.");
  save();
  if (ui.page === 'vision') render(); else location.hash = '#vision';
  showToast(!kept ? "This browser won't keep photos, so they'll be gone when you close it."
    : `Added ${plural(added, 'photo')}. Drag to move it, or use the corners to resize and turn it.`);
}
// Write or change the words on a text or note
function openElEdit(e) {
  elDlg.dataset.id = e.id;
  $('el-h').textContent = e.type === 'note' ? 'Edit note' : 'Edit text';
  $('el-text').value = e.text || '';
  elDlg.showModal();
  $('el-text').select();
}
// Take something off the page (Undo puts it back)
function deleteEl(it) {
  const i = state.velems.indexOf(it);
  if (i < 0) return;
  state.velems.splice(i, 1);
  ui.ssel = null;
  undo = () => { state.velems.splice(i, 0, it); ui.ssel = it.id; };
  const name = { photo: 'photo', text: 'text', note: 'note', sticker: 'sticker', tape: 'tape' }[it.type];
  showToast(`Deleted the ${name}`, true);
  save();
  render();
}
// ---------- Settings, backup and restore ----------
const ACCENTS = [['blue', 'Pale blue', '#a8cbe8'], ['sage', 'Sage', '#b5d3b9'], ['lilac', 'Lilac', '#cdc3e9'], ['sand', 'Sand', '#ecd3a6'], ['gray', 'Soft gray', '#cfd3d8'], ['pink', 'Pale pink', '#f2c4cc']];
const THEMES = [['auto', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']];
// Sections a buyer can hide (Today and Settings always stay)
const SECTIONS = [['calendar', 'Calendar'], ['tasks', 'Tasks'], ['meals', 'Meals'], ['habits', 'Habits'], ['fitness', 'Fitness'], ['notes', 'Notes'], ['money', 'Money'], ['goals', 'Goals'], ['vision', 'Vision board']];
const shown = p => !(state.settings.hidden || []).includes(p);
const daysSince = iso => iso ? Math.floor((Date.parse(today()) - Date.parse(iso.slice(0, 10))) / 864e5) : Infinity;

// Put the settings into effect: colors, light or dark, week start, menu
function applySettings() {
  const s = state.settings, root = document.documentElement;
  if (s.theme === 'light' || s.theme === 'dark') root.dataset.theme = s.theme; else delete root.dataset.theme;
  if (s.accent && s.accent !== 'blue') root.dataset.accent = s.accent; else delete root.dataset.accent;
  weekStartsOn = s.weekStart === 'sun' ? 0 : 1;
  document.querySelectorAll('.nav a[data-page]').forEach(a => { a.hidden = !shown(a.dataset.page); });
}
function resetWeeks() {
  const ws = weekStart(today());
  Object.assign(ui, { week: ws, mweek: ws, hweek: ws, fweek: ws });
}

const choice = (act, v, cur, label) => `<button class="opt" data-act="${act}" data-v="${v}" aria-pressed="${v === cur}">${label}</button>`;
function Settings() {
  const s = state.settings, ago = daysSince(s.lastBackup);
  return `
  <header class="head"><div><p class="sub">${esc(BRAND)}</p><h1>Settings</h1></div></header>
  <div class="set-grid">
    <section class="card set">
      <h2>You</h2>
      <label class="fld">Your first name
        <input id="set-name" value="${esc(s.name || '')}" maxlength="40" autocomplete="given-name" placeholder="So we can say hello">
      </label>
      <p class="hint">The Today page will say "${esc(greeting().replace(/, .*/, ''))}${s.name ? `, ${esc(s.name)}` : ', Sam'}".</p>
    </section>
    <section class="card set">
      <h2>Look</h2>
      <p class="lbl">Light or dark</p>
      <div class="opts" role="group" aria-label="Light or dark">${THEMES.map(([v, l]) => choice('set-theme', v, s.theme || 'auto', l)).join('')}</div>
      <p class="lbl">Accent color</p>
      <div class="accents" role="group" aria-label="Accent color">${ACCENTS.map(([v, l, c]) =>
        `<button class="acc" data-act="set-accent" data-v="${v}" aria-pressed="${v === (s.accent || 'blue')}" style="--sw:${c}"><span></span>${l}</button>`).join('')}</div>
    </section>
    <section class="card set">
      <h2>Calendar</h2>
      <p class="lbl">Weeks start on</p>
      <div class="opts" role="group" aria-label="Weeks start on">${choice('set-week', 'mon', s.weekStart || 'mon', 'Monday')}${choice('set-week', 'sun', s.weekStart || 'mon', 'Sunday')}</div>
      <p class="hint">Changes the Tasks, Calendar, Meals, Habits and Fitness pages.</p>
    </section>
    <section class="card set set-wide">
      <h2>Sections</h2>
      <p class="hint">Turn off what you don't use. Nothing is deleted, and you can turn it back on any time.</p>
      <ul class="toggles">${SECTIONS.map(([p, l]) => `<li><label class="tog"><span>${l}</span>
        <input type="checkbox" class="set-sec" data-v="${p}"${shown(p) ? ' checked' : ''}><i aria-hidden="true"></i></label></li>`).join('')}</ul>
    </section>
    <section class="card set set-wide">
      <h2>Backup</h2>
      <p>Everything you add is saved in this browser only. Download a backup now and then, so you can get it all back if you clear your browser, or move it to a new phone or computer. Photos are included.</p>
      <p class="last${(s.lastBackup ? ago > 30 : daysSince(s.since) >= 7) ? ' due' : ''}">${s.lastBackup ? `Last backup: ${ago === 0 ? 'today' : ago === 1 ? 'yesterday' : `${ago} days ago`}` : 'No backup yet'}</p>
      <div class="row">
        <button class="btn" data-act="backup">${icon.down}Download backup</button>
        <button class="btn ghost" data-act="restore">Restore from a backup</button>
      </div>
    </section>
  </div>`;
}

// A gentle reminder on the Today page: after a week with no backup, or a month since the last one
function backupNudge() {
  const s = state.settings;
  if (hasExamples() || daysSince(s.backupLater) < 7) return '';
  const due = s.lastBackup ? daysSince(s.lastBackup) >= 30 : daysSince(s.since) >= 7;
  if (!due) return '';
  return `<div class="note nudge">
    <span>${s.lastBackup ? `It's been ${daysSince(s.lastBackup)} days since your last backup.` : "You haven't made a backup yet."} Download one to keep your planner safe.</span>
    <span class="row"><button class="btn ghost sm" data-act="backup-later">Later</button><button class="btn sm" data-act="backup">Back up now</button></span>
  </div>`;
}

// Backup: one file with all your planner data, and every photo inside it
const blobToData = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
async function photoBlob(key) {
  if (photoMem.has(key)) return photoMem.get(key);
  try { return await photoStore('readonly', st => st.get(key)); } catch (e) { return null; }
}
async function downloadBackup() {
  flushNote();
  showToast('Making your backup...');
  const keys = [...new Set([...state.vision, ...state.velems].map(v => v.img).filter(Boolean))];
  const photos = {};
  for (const k of keys) {
    const b = await photoBlob(k);
    if (b) photos[k] = await blobToData(b);
  }
  const when = new Date().toISOString();
  const file = new Blob([JSON.stringify({ backup: BRAND, format: 1, savedAt: when, data: { ...state, settings: { ...state.settings, lastBackup: when } }, photos })], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: `${BRAND.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-backup-${today()}.json` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  state.settings.lastBackup = when;
  delete state.settings.backupLater;
  save();
  render();
  showToast(`Backup downloaded${keys.length ? `, with ${plural(Object.keys(photos).length, 'photo')}` : ''}. Keep the file somewhere safe, like your cloud drive or email.`);
}
// Restore: read the file, check it's a backup, then ask before replacing anything
let pendingRestore = null;
async function readBackup(file) {
  let b;
  try { b = JSON.parse(await file.text()); } catch (e) { b = null; }
  if (!b || !b.data || !Array.isArray(b.data.tasks)) return showToast("That file isn't a planner backup. Pick the .json file you downloaded.");
  pendingRestore = b;
  const when = b.savedAt ? new Date(b.savedAt).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'an earlier day';
  $('ask-msg').textContent = `This replaces everything in this planner with your backup from ${when}. Anything you added since then will be gone.`;
  askDlg.showModal();
}
async function restoreBackup() {
  const b = pendingRestore;
  pendingRestore = null;
  if (!b) return;
  let lost = 0;
  for (const [k, url] of Object.entries(b.photos || {})) {
    try { await putPhoto(k, await (await fetch(url)).blob()); } catch (e) { lost++; }
  }
  state = upgrade({ tasks: [], events: [], ...b.data });
  save();
  applySettings();
  resetWeeks();
  Object.assign(ui, { note: null, board: null, spage: null, ssel: null, spanel: null, noteCat: 'all' });
  render();
  showToast(lost ? `Restored, but ${plural(lost, 'photo')} couldn't be read.` : 'Your backup is restored. Welcome back!');
}

const pages = { today: Today, tasks: Week, calendar: Month, meals: Meals, habits: Habits, fitness: Fitness, notes: Notes, money: Money, goals: Goals, vision: Scrapbook, settings: Settings };

// ---------- Drawing the current page ----------
const view = $('view');
const menu = $('menu');
const editDlg = $('edit');
const mealDlg = $('meal-dlg');
const photoDlg = $('photo-dlg');
const elDlg = $('el-dlg');
const askDlg = $('ask-dlg');
const toast = $('toast');
let refocus = null, scrollToPanel = false;

// Remember which button had focus so keyboard users don't lose their place
function focusKey() {
  const a = document.activeElement;
  if (!a || a === document.body || !view.contains(a)) return null;
  if (a.id) return '#' + CSS.escape(a.id);
  if (!a.dataset.act) return null;
  const own = ['act', 'id', 'n', 'v', 'date', 'slot'].map(k => a.dataset[k] ? `[data-${k}="${a.dataset[k]}"]` : '').join('');
  const item = !a.dataset.id && a.closest('[data-id]');
  return (item ? `[data-id="${item.dataset.id}"] ` : '') + own;
}

function render() {
  const key = refocus || focusKey();
  refocus = null;
  view.innerHTML = pages[ui.page]();
  showPhotos();
  if (ui.page === 'goals') { layoutBoard(); watchBoard(); }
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
  const p = location.hash.slice(1), was = ui.page;
  ui.page = pages[p] && shown(p) ? p : 'today';
  if (p && p !== ui.page) history.replaceState(null, '', '#' + ui.page);
  if (ui.page === 'notes' && was !== 'notes') ui.note = null;
  if (ui.page !== was) { ui.ssel = null; ui.spanel = null; }
  if (pruneNotes(ui.page === 'notes' ? ui.note : null)) save();
  closeMenu();
  render();
  window.scrollTo(0, 0);
  document.querySelector('.nav a[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

// ---------- 6. Clicks, forms, menu, pop-ups, toast ----------
const listOf = kind => state[LISTS[kind]];
const find = (kind, id) => listOf(kind).find(x => x.id === id);
let undo = null, toastTimer = 0;

function showToast(msg, canUndo) {
  if (!canUndo) undo = null;
  toast.innerHTML = `<span></span>${canUndo ? '<button data-act="undo">Undo</button>' : ''}`;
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
    : kind === 'event' ? [['edit', 'Edit'], ['dup', 'Duplicate'], ['delete', 'Delete']]
    : kind === 'workout' ? [['edit', 'Edit'], ['again', 'Log again today'], ['delete', 'Delete']]
    : [['edit', 'Edit'], ['delete', 'Delete']];
  menu.innerHTML = acts.filter(Boolean).map(([a, label]) =>
    `<button role="menuitem" data-act="${a}"${a === 'delete' ? ' class="danger"' : ''}>${label}</button>`).join('');
  menu.dataset.id = id;
  menu.dataset.kind = kind;
  menu.hidden = false;
  menuScroll = scrollY;
  const r = btn.getBoundingClientRect(), w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
  menu.style.top = (r.bottom + h + 8 > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6) + 'px';
  menu.firstElementChild.focus();
}
function closeMenu() { menu.hidden = true; delete menu.dataset.id; }
let menuScroll = 0;

// The edit pop-up shows different fields for tasks, events and grocery items
// A new note category, optionally put straight onto a note
function openNewCat(noteId = '') {
  editDlg.dataset.assign = noteId;
  openEdit('notecat', { id: '', title: '', color: COLORS[state.noteCats.length % 4] });
}

function openEdit(kind, item) {
  if (kind !== 'notecat' || item.id) editDlg.dataset.assign = '';
  editDlg.dataset.id = item.id;
  editDlg.dataset.kind = kind;
  $('edit-h').textContent = { task: 'Edit task', event: 'Edit event', grocery: 'Edit item', habit: 'Edit habit', workout: 'Edit workout', bill: 'Edit bill', goal: 'Edit goal', notecat: item.id ? 'Edit category' : 'New category', board: item.id ? 'Rename board' : 'New board', vpage: item.id ? 'Rename page' : 'New page' }[kind];
  $('e-title').value = item.title;
  $('e-date').value = kind === 'bill' ? nextDue(item) || item.start : kind === 'goal' ? item.by || '' : item.date || '';
  $('e-date-l').textContent = kind === 'bill' ? 'Next due date' : kind === 'goal' ? 'Target date (optional)' : 'Date';
  $('e-amt').value = kind === 'goal' ? item.target : Number(item.amount) > 0 ? item.amount : '';
  $('e-amt-l').textContent = kind === 'goal' ? `Goal amount (${curSymbol()})` : `Amount (${curSymbol()})`;
  $('e-saved-l').textContent = `Saved so far (${curSymbol()})`;
  $('e-saved').value = item.saved ?? '';
  $('e-repeat').value = REPEAT_IDS.includes(item.repeat) ? item.repeat : 'month';
  $('e-time').value = item.time || '';
  $('e-qty').value = item.qty || '';
  $('e-cat').value = aisleOf(item);
  $('e-group').value = groupOf(item);
  $('e-min').value = item.minutes || '';
  $('e-note').value = item.note || '';
  if (kind === 'workout') $('e-ex-box').innerHTML = exerciseBox('e-ex', exercisesOf(item).map(exRow).join(''));
  // Which boxes each kind of item shows
  const show = {
    task: ['e-when', 'e-time-wrap', 'e-prio'], event: ['e-when', 'e-time-wrap', 'e-color'],
    grocery: ['e-grocery'], habit: ['e-habit'], workout: ['e-when', 'e-workout', 'e-note-wrap', 'e-ex-wrap'],
    bill: ['e-money', 'e-amt-wrap', 'e-when', 'e-repeat-wrap'], goal: ['e-money', 'e-amt-wrap', 'e-saved-wrap', 'e-when'],
    notecat: ['e-color'], board: [], vpage: []
  }[kind];
  for (const f of ['e-when', 'e-time-wrap', 'e-grocery', 'e-prio', 'e-color', 'e-habit', 'e-workout', 'e-note-wrap', 'e-ex-wrap', 'e-money', 'e-amt-wrap', 'e-saved-wrap', 'e-repeat-wrap']) $(f).hidden = !show.includes(f);
  document.querySelector('#e-prio .seg').innerHTML = prioPills(item.priority || 'none');
  document.querySelector('#e-color .swatches').innerHTML = colorDots(item.color || 'sky');
  editDlg.showModal();
  $('e-title').focus();
}

// The meal pop-up: meal name, ingredients, and an option to add them to the grocery list
function openMeal(date, slot) {
  const m = mealAt(date, slot);
  mealDlg.dataset.date = date;
  mealDlg.dataset.slot = slot;
  $('m-when').textContent = `${SLOT_NAME[slot]}, ${fmt(date, { weekday: 'long', month: 'long', day: 'numeric' })}`;
  $('m-h').textContent = m ? 'Edit meal' : 'Plan a meal';
  $('m-title').value = m?.title || '';
  $('m-ing').value = (m?.ingredients || []).join('\n');
  $('m-list').checked = false;
  $('m-remove').hidden = !m;
  const names = [...new Set(state.meals.slice().reverse().map(x => x.title))];
  $('meal-names').innerHTML = names.map(n => `<option value="${esc(n)}"></option>`).join('');
  mealDlg.showModal();
  $('m-title').focus();
}

// Typing a meal you've had before fills in its ingredients for you
$('m-title').addEventListener('input', e => {
  if ($('m-ing').value.trim()) return;
  const name = e.target.value.trim().toLowerCase();
  const past = state.meals.slice().reverse().find(x => x.title.toLowerCase() === name && x.ingredients?.length);
  if (past) $('m-ing').value = past.ingredients.join('\n');
});

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!menu.hidden && !e.target.closest('#menu') && b?.dataset.act !== 'menu') closeMenu();
  if (!b) return;

  const act = b.dataset.act;
  const holder = b.closest('[data-id]');
  const id = holder?.dataset.id, kind = holder?.dataset.kind || 'task';
  const item = id ? find(kind, id) : null;
  const t = today();
  if (['toggle', 'to-today', 'tomorrow', 'dup', 'edit', 'delete', 'menu', 'pay', 'pin', 'open-note'].includes(act) && !item) return;

  switch (act) {
    case 'menu': return openMenu(b, id, kind);
    case 'edit': closeMenu(); return openEdit(kind, item);
    case 'meal': return openMeal(b.dataset.date, b.dataset.slot);
    case 'add-photos': $('v-file').click(); return;
    case 'backup': downloadBackup(); return;
    case 'restore': $('r-file').click(); return;
    case 'ask-yes': askDlg.close(); restoreBackup(); return;
    case 'backup-later': state.settings.backupLater = today(); showToast("OK. We'll remind you again in a week."); break;
    case 'set-theme': state.settings.theme = b.dataset.v; applySettings(); refocus = `[data-act="set-theme"][data-v="${b.dataset.v}"]`; break;
    case 'set-accent': state.settings.accent = b.dataset.v; applySettings(); refocus = `[data-act="set-accent"][data-v="${b.dataset.v}"]`; break;
    case 'set-week': state.settings.weekStart = b.dataset.v; applySettings(); resetWeeks(); refocus = `[data-act="set-week"][data-v="${b.dataset.v}"]`; break;
    case 'new-spage': return openEdit('vpage', { id: '', title: '' });
    case 'spage': ui.spage = b.dataset.v; ui.ssel = null; ui.spanel = null; refocus = `[data-act="spage"][data-v="${b.dataset.v}"]`; break;
    case 's-panel': ui.spanel = ui.spanel === b.dataset.v ? null : b.dataset.v; ui.ssel = null; refocus = `[data-act="s-panel"][data-v="${b.dataset.v}"]`; break;
    case 's-bg': { const pg = find('vpage', ui.spage); if (!pg) return; pg.bg = b.dataset.v; refocus = `[data-act="s-bg"][data-v="${b.dataset.v}"]`; break; }
    case 's-add': {
      if (b.dataset.v === 'photo') { $('s-file').click(); return; }
      const e2 = addEl(b.dataset.v);
      save();
      render();
      if (e2.type === 'text' || e2.type === 'note') openElEdit(e2); // type your words right away
      return;
    }
    case 's-sticker': addEl('sticker', { kind: b.dataset.v, color: STICKERS[b.dataset.v][1] }); refocus = `[data-eid="${ui.ssel}"]`; break;
    case 's-done': ui.ssel = null; break;
    case 's-edit': case 's-del': case 's-color': case 's-font': case 's-tape': case 's-frame': case 's-front': case 's-back': case 's-dup': {
      const cur = find('velem', ui.ssel);
      if (!cur) return;
      if (act === 's-edit') return openElEdit(cur);
      if (act === 's-del') return deleteEl(cur);
      const zs = state.velems.filter(x => x.page === cur.page).map(x => x.z || 0);
      if (act === 's-color') cur.color = b.dataset.v;
      if (act === 's-font') cur.font = b.dataset.v;
      if (act === 's-tape') cur.pattern = b.dataset.v;
      if (act === 's-frame') cur.frame = cur.frame === 'polaroid' ? 'none' : 'polaroid';
      if (act === 's-front') cur.z = Math.max(...zs) + 1;
      if (act === 's-back') cur.z = Math.min(...zs) - 1;
      if (act === 's-dup') {
        const copy = { ...cur, id: uid(), x: cur.x + 30, y: cur.y + 30, z: Math.max(...zs) + 1 };
        delete copy.sample;
        state.velems.push(copy);
        ui.ssel = copy.id;
        showToast('Copied. Drag the copy where you want it.');
      }
      if (!['s-front', 's-back', 's-dup'].includes(act)) delete cur.sample; // once you change an example, it's yours
      refocus = act === 's-dup' ? `[data-eid="${ui.ssel}"]` : `[data-act="${act}"]${b.dataset.v ? `[data-v="${b.dataset.v}"]` : ''}`;
      break;
    }
    case 'new-board': return openEdit('board', { id: '', title: '' });
    case 'photo': return openPhoto(id);
    case 'board': ui.board = b.dataset.v; refocus = `[data-act="board"][data-v="${b.dataset.v}"]`; break;
    case 'photo-move': {
      const x = find('vision', photoDlg.dataset.id);
      if (!x) return;
      const pics = boardPhotos(x.board), other = pics[pics.indexOf(x) + +b.dataset.n];
      if (!other) return;
      const i = state.vision.indexOf(x), j = state.vision.indexOf(other);
      [state.vision[i], state.vision[j]] = [other, x];
      save();
      render();
      photoMoveButtons();
      b.disabled ? $(b.id === 'p-prev' ? 'p-next' : 'p-prev').focus() : b.focus();
      return;
    }
    case 'photo-delete': {
      const x = find('vision', photoDlg.dataset.id);
      photoDlg.close();
      if (!x) return;
      const i = state.vision.indexOf(x);
      state.vision.splice(i, 1);
      undo = () => state.vision.splice(i, 0, x);
      showToast(x.caption ? `Deleted "${x.caption}"` : 'Deleted the photo', true);
      break;
    }
    case 'close': b.closest('dialog')?.close(); return;
    case 'toggle': item.done = !item.done; break;
    case 'pay': {
      const d = b.dataset.date;
      if (isPaid(item, d)) { delete item.paid[d]; showToast(`${item.title} marked as not paid`); break; }
      item.paid[d] = t;
      undo = () => { delete item.paid[d]; };
      const nd = nextDue(item);
      showToast(`${item.title} paid.${nd && item.repeat !== 'once' ? ` Next due ${fmt(nd, { month: 'short', day: 'numeric' })}.` : ''}`, true);
      break;
    }
    case 'new-note': {
      pruneNotes();
      const n = { id: uid(), title: '', body: '', pinned: false, updated: new Date().toISOString() };
      state.notes.push(n);
      ui.note = n.id;
      ui.noteQuery = '';
      if (state.noteCats.some(c => c.id === ui.noteCat)) n.cat = ui.noteCat; // a new note goes in the category you're looking at
      refocus = '#n-title';
      break;
    }
    case 'open-note':
      pruneNotes(id);
      ui.note = id;
      if (matchMedia('(max-width: 760px)').matches) scrollTo(0, 0);
      break;
    case 'notes-back':
      refocus = `[data-act="open-note"][data-id="${ui.note}"]`;
      ui.note = null;
      pruneNotes();
      break;
    case 'pin': item.pinned = !item.pinned; delete item.sample; break;
    case 'note-cat': ui.noteCat = b.dataset.v; break;
    case 'new-cat': return openNewCat();
    case 'habit': toggleHabit(id, b.dataset.date); break;
    case 'water': state.water[t] = Math.max(0, waterToday() + +b.dataset.n); break;
    case 'water-set': state.water[t] = waterToday() === +b.dataset.v ? +b.dataset.v - 1 : +b.dataset.v; break;
    case 'water-goal': state.settings.waterGoal = Math.min(20, Math.max(1, state.settings.waterGoal + +b.dataset.n)); break;
    case 'fit-goal': state.settings.fitGoal = Math.min(1500, Math.max(15, state.settings.fitGoal + +b.dataset.n)); break;
    case 'unit': {
      // Switch lb and kg without losing a half-filled workout form
      const f = document.querySelector('form[data-form=workout]');
      const fd = f && new FormData(f);
      const draft = fd && { ...Object.fromEntries(fd), ex: readExercises(fd), open: !$('w-ex-wrap').hidden };
      state.settings.unit = b.dataset.v === 'kg' ? 'kg' : 'lb';
      save();
      render();
      if (!draft) return;
      for (const k of ['title', 'minutes', 'date', 'note']) { const el = document.querySelector(`form[data-form=workout] [name=${k}]`); if (el && draft[k]) el.value = draft[k]; }
      if (draft.open || draft.ex.length) { showExercises(); $('w-ex').innerHTML = draft.ex.length ? draft.ex.map(exRow).join('') : exRow(); }
      return;
    }
    case 'ex-add': {
      const box = $(b.dataset.target);
      box.insertAdjacentHTML('beforeend', exRow());
      box.lastElementChild.querySelector('input').focus();
      return;
    }
    case 'ex-remove': {
      const row = b.closest('.ex-row'), next = row.nextElementSibling || row.previousElementSibling;
      row.remove();
      (next?.querySelector('input') || b.closest('form')?.querySelector('[name=title]'))?.focus();
      return;
    }
    case 'ex-show': showExercises(); $('w-ex').querySelector('input')?.focus(); return;
    case 'again': {
      const copy = { ...item, id: uid(), date: t, exercises: exercisesOf(item).map(x => ({ ...x })) };
      delete copy.sample;
      state.workouts.push(copy);
      showToast(`Logged ${item.title} for today`);
      break;
    }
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
      undo = () => { arr.splice(i, 0, item); if (kind === 'note') ui.note = item.id; };
      if (kind === 'note' && ui.note === id) ui.note = null;
      if (kind === 'vpage') { // everything on the page goes with it (Undo brings it all back)
        const gone = state.velems.filter(v => v.page === id);
        state.velems = state.velems.filter(v => v.page !== id);
        ui.spage = state.vpages[0]?.id || null;
        undo = () => { arr.splice(i, 0, item); state.velems.push(...gone); ui.spage = id; };
        showToast(`Deleted the page "${item.title}"`, true);
        break;
      }
      if (kind === 'board') { // its photos go with it (Undo brings them all back)
        const gone = boardPhotos(id);
        state.vision = state.vision.filter(v => v.board !== id);
        ui.board = state.boards[0]?.id || null;
        undo = () => { arr.splice(i, 0, item); state.vision.push(...gone); ui.board = id; };
        showToast(`Deleted "${item.title}"${gone.length ? ` and its ${plural(gone.length, 'photo')}` : ''}`, true);
        break;
      }
      if (kind === 'notecat') { // its notes stay, just without a category
        const moved = state.notes.filter(n => n.cat === id);
        moved.forEach(n => { n.cat = ''; });
        if (ui.noteCat === id) ui.noteCat = 'all';
        undo = () => { arr.splice(i, 0, item); moved.forEach(n => { n.cat = id; }); };
      }
      showToast(`Deleted "${kind === 'note' ? noteName(item) : item.title}"`, true);
      break;
    }
    case 'meal-remove': {
      const { date, slot } = mealDlg.dataset;
      const i = state.meals.findIndex(m => m.date === date && m.slot === slot);
      mealDlg.close();
      if (i < 0) return;
      const [gone] = state.meals.splice(i, 1);
      undo = () => state.meals.push(gone);
      showToast(`Removed "${gone.title}"`, true);
      refocus = `[data-act="meal"][data-date="${date}"][data-slot="${slot}"]`;
      break;
    }
    case 'undo':
      if (undo) { undo(); undo = null; }
      toast.hidden = true;
      break;
    case 'all-today': state.tasks.forEach(x => { if (!x.done && x.date < t) x.date = t; }); break;
    case 'week': ui.week = +b.dataset.n ? addDays(ui.week, 7 * +b.dataset.n) : weekStart(t); break;
    case 'hweek': ui.hweek = +b.dataset.n ? addDays(ui.hweek, 7 * +b.dataset.n) : weekStart(t); break;
    case 'fweek': ui.fweek = +b.dataset.n ? addDays(ui.fweek, 7 * +b.dataset.n) : weekStart(t); break;
    case 'mweek': ui.mweek = +b.dataset.n ? addDays(ui.mweek, 7 * +b.dataset.n) : weekStart(t); break;
    case 'month':
      ui.month = +b.dataset.n ? addMonths(ui.month, +b.dataset.n) : monthStart(t);
      if (!+b.dataset.n) ui.sel = t;
      break;
    case 'pick': ui.sel = b.dataset.date; scrollToPanel = innerWidth <= 1080; break;
    case 'copy-week': {
      const from = addDays(ui.mweek, -7);
      let n = 0;
      state.meals.filter(m => m.date >= from && m.date < ui.mweek).forEach(m => {
        const date = addDays(m.date, 7);
        if (mealAt(date, m.slot)) return; // never overwrite a meal you've already planned
        state.meals.push({ id: uid(), date, slot: m.slot, title: m.title, ingredients: [...(m.ingredients || [])] });
        n++;
      });
      showToast(n ? `Copied ${plural(n, 'meal')} from last week` : 'Nothing new to copy from last week');
      break;
    }
    case 'shop-week': {
      const end = addDays(ui.mweek, 6);
      const lines = state.meals.filter(m => m.date >= ui.mweek && m.date <= end).flatMap(m => m.ingredients || []);
      const n = addToGroceries(lines);
      showToast(!lines.length ? 'Add ingredients to your meals first' : n ? `Added ${plural(n, 'item')} to your grocery list` : 'Everything is already on your list');
      break;
    }
    case 'clear-bought': {
      const gone = state.groceries.filter(g => g.done);
      state.groceries = state.groceries.filter(g => !g.done);
      undo = () => state.groceries.push(...gone);
      showToast(`Cleared ${plural(gone.length, 'item')}`, true);
      break;
    }
    case 'copy-list': {
      let copying;
      try { copying = navigator.clipboard.writeText(groceryText()); } catch (err) { copying = Promise.reject(err); }
      copying.then(() => showToast('List copied. Paste it into a text or your notes app.'),
        () => showToast("Couldn't copy here. Try again in your own browser."));
      return;
    }
    case 'clear-examples':
      // keep example categories that your own notes are using
      state.noteCats.forEach(c => { if (state.notes.some(n => !n.sample && n.cat === c.id)) delete c.sample; });
      state.boards.forEach(x => { if (state.vision.some(v => !v.sample && v.board === x.id)) delete x.sample; });
      state.vpages.forEach(x => { if (state.velems.some(v => !v.sample && v.page === x.id)) delete x.sample; });
      for (const k of Object.values(LISTS)) state[k] = state[k].filter(x => !x.sample);
      state.notes.forEach(n => { if (n.cat && !catOf(n)) n.cat = ''; });
      ui.noteCat = 'all';
      { // forget the ticks that belonged to example habits
        const kept = new Set(state.habits.map(h => h.id));
        for (const d in state.habitLog) {
          state.habitLog[d] = state.habitLog[d].filter(hid => kept.has(hid));
          if (!state.habitLog[d].length) delete state.habitLog[d];
        }
      }
      showToast('Examples cleared. This planner is all yours now.');
      break;
    default: return;
  }
  if (b.closest('#menu')) { refocus = `[data-id="${id}"] [data-act="menu"]`; closeMenu(); }
  save();
  render();
});

function saveMeal(title, d) {
  const { date, slot } = mealDlg.dataset;
  const ingredients = (d.ingredients || '').split(/\n|,/).map(s => s.trim()).filter(Boolean);
  const m = mealAt(date, slot);
  if (!title) { if (m) state.meals.splice(state.meals.indexOf(m), 1); }
  else if (m) { Object.assign(m, { title, ingredients }); delete m.sample; }
  else state.meals.push({ id: uid(), date, slot, title, ingredients });
  mealDlg.close();
  if (title && d.toList && ingredients.length) {
    const n = addToGroceries(ingredients);
    showToast(n ? `Added ${plural(n, 'item')} to your grocery list` : 'Those are already on your grocery list');
  }
  refocus = `[data-act="meal"][data-date="${date}"][data-slot="${slot}"]`;
}

document.addEventListener('submit', e => {
  const f = e.target, type = f.dataset.form;
  if (!type) return;
  e.preventDefault();
  const fd = new FormData(f), d = Object.fromEntries(fd);
  const title = (d.title || '').trim();

  if (type === 'meal') { saveMeal(title, d); save(); render(); return; }
  if (type === 'el') {
    const it = find('velem', elDlg.dataset.id);
    elDlg.close();
    if (!it) return;
    if ((d.text || '').trim()) { it.text = d.text.trim().slice(0, 300); delete it.sample; }
    ui.ssel = it.id;
    refocus = `[data-eid="${it.id}"]`;
    save();
    render();
    return;
  }
  if (type === 'photo') {
    const x = find('vision', photoDlg.dataset.id);
    photoDlg.close();
    if (!x) return;
    x.caption = (d.caption || '').trim().slice(0, 140);
    delete x.sample;
    if (d.board && d.board !== x.board && find('board', d.board)) { // moved to another board: it goes at the end
      state.vision.splice(state.vision.indexOf(x), 1);
      state.vision.push(x);
      x.board = d.board;
      delete find('board', d.board).sample;
      showToast(`Moved to ${find('board', d.board).title}`);
    }
    save();
    render();
    return;
  }
  if (type === 'deposit') {
    const g = find('goal', f.closest('[data-id]')?.dataset.id), amt = round2(+d.amount);
    if (!g) return;
    if (!(amt > 0)) { f.querySelector('input').focus(); return; }
    const was = Number(g.saved) || 0;
    g.saved = round2(was + amt);
    undo = () => { g.saved = was; };
    showToast(g.saved >= g.target && was < g.target ? `You reached your ${g.title} goal!` : `Added ${money(amt)} to ${g.title}`, true);
    refocus = g.saved >= g.target ? `[data-id="${g.id}"] [data-act="menu"]` : `[data-id="${g.id}"] [name=amount]`;
    save();
    render();
    return;
  }
  if (!title) { f.querySelector('[name=title]')?.focus(); return; }

  if (type === 'task') state.tasks.push({ id: uid(), title, date: f.dataset.date, time: d.time || '', priority: d.priority || 'none', done: false });
  if (type === 'event') state.events.push({ id: uid(), title, date: f.dataset.date, time: d.time || '', color: d.color || 'sky' });
  if (type === 'bill') {
    state.bills.push({ id: uid(), title: capFirst(title), amount: Math.max(0, round2(+d.amount || 0)), start: d.date || today(), repeat: REPEAT_IDS.includes(d.repeat) ? d.repeat : 'month', paid: {} });
  }
  if (type === 'goal') {
    const target = round2(+d.target);
    if (!(target > 0)) { $('g-target').focus(); showToast('Add how much you want to save'); return; }
    state.goals.push({ id: uid(), title: capFirst(title), target, saved: 0, by: d.by || '' });
  }
  if (type === 'habit') state.habits.push({ id: uid(), title, group: GROUP_IDS.includes(d.group) ? d.group : 'day' });
  if (type === 'workout') {
    const minutes = Math.round(+d.minutes);
    if (!(minutes > 0)) { $('w-min').focus(); showToast('Add how many minutes'); return; }
    const exercises = readExercises(fd);
    const before = personalBests();
    const records = [...new Set(exercises.filter(x => {
      const old = before.get(x.name.toLowerCase());
      return old && x.kg > old.kg + 1e-9;
    }).map(x => x.name))];
    state.workouts.push({ id: uid(), date: d.date || today(), title: capFirst(title), minutes: Math.min(minutes, 600), note: (d.note || '').trim(), exercises });
    const top = name => fmtWeight(Math.max(...exercises.filter(x => x.name === name).map(x => x.kg)));
    showToast(records.length === 1 ? `New personal best: ${records[0]} at ${top(records[0])}!`
      : records.length ? `New personal bests: ${andList(records)}!`
      : `Logged ${minutes} minutes of ${title}`);
  }
  if (type === 'grocery') {
    const name = capFirst(title), same = findGrocery(name);
    if (same && !same.done) showToast(`${same.title} is already on your list`);
    else if (same) { same.done = false; showToast(`Moved ${same.title} back to your list`); }
    else state.groceries.push({ id: uid(), title: name, qty: (d.qty || '').trim(), cat: AISLE_IDS.includes(d.cat) ? d.cat : guessAisle(name), done: false });
  }
  if (type === 'edit' && editDlg.dataset.kind === 'vpage' && !find('vpage', editDlg.dataset.id)) {
    const x = { id: uid(), title: capFirst(title), bg: 'paper' };
    state.vpages.push(x);
    ui.spage = x.id;
    ui.ssel = null;
    refocus = `[data-act="spage"][data-v="${x.id}"]`;
    editDlg.close();
    save();
    render();
    return;
  }
  if (type === 'edit' && editDlg.dataset.kind === 'board' && !find('board', editDlg.dataset.id)) {
    // a new board (or one with the same name you already have)
    const name = capFirst(title);
    let x = state.boards.find(v => v.title.toLowerCase() === name.toLowerCase());
    if (!x) state.boards.push(x = { id: uid(), title: name });
    ui.board = x.id;
    refocus = `[data-act="board"][data-v="${x.id}"]`;
    editDlg.close();
    save();
    render();
    return;
  }
  if (type === 'edit' && editDlg.dataset.kind === 'notecat' && !find('notecat', editDlg.dataset.id)) {
    // a new category (or one with the same name you already have)
    const name = capFirst(title);
    let c = state.noteCats.find(x => x.title.toLowerCase() === name.toLowerCase());
    if (!c) state.noteCats.push(c = { id: uid(), title: name, color: COLORS.includes(d.color) ? d.color : 'sky' });
    const n = find('note', editDlg.dataset.assign);
    if (n) { n.cat = c.id; n.updated = new Date().toISOString(); delete n.sample; refocus = '#n-cat'; }
    else { ui.noteCat = c.id; refocus = `[data-act="note-cat"][data-v="${c.id}"]`; }
    editDlg.close();
    save();
    render();
    return;
  }
  if (type === 'edit') {
    const kind = editDlg.dataset.kind, item = find(kind, editDlg.dataset.id);
    if (item) {
      item.title = title;
      if (kind === 'task') Object.assign(item, { date: d.date || item.date, time: d.time || '', priority: d.priority || 'none' });
      if (kind === 'event') Object.assign(item, { date: d.date || item.date, time: d.time || '', color: d.color || 'sky' });
      if (kind === 'grocery') Object.assign(item, { qty: (d.qty || '').trim(), cat: AISLE_IDS.includes(d.cat) ? d.cat : 'other' });
      if (kind === 'habit') item.group = GROUP_IDS.includes(d.group) ? d.group : 'day';
      if (kind === 'notecat') item.color = COLORS.includes(d.color) ? d.color : 'sky';
      if (kind === 'bill') {
        const repeat = REPEAT_IDS.includes(d.repeat) ? d.repeat : 'month', was = nextDue(item) || item.start;
        item.amount = Math.max(0, round2(+d.amount || 0));
        if ((d.date && d.date !== was) || repeat !== item.repeat) { // a new schedule starts from the date picked
          item.start = d.date || was;
          item.repeat = repeat;
          for (const k in item.paid) if (k >= item.start) delete item.paid[k];
        }
      }
      if (kind === 'goal') {
        if (round2(+d.amount) > 0) item.target = round2(+d.amount);
        item.saved = Math.max(0, round2(+d.saved || 0));
        item.by = d.date || '';
      }
      if (kind === 'workout') Object.assign(item, { date: d.date || item.date, minutes: Math.round(+d.minutes) > 0 ? Math.min(Math.round(+d.minutes), 600) : item.minutes, note: (d.note || '').trim(), exercises: readExercises(fd) });
      delete item.sample; // once you edit an example, it's yours
    }
    editDlg.close();
    refocus = kind === 'vpage' ? `[data-act="spage"][data-v="${editDlg.dataset.id}"]` : kind === 'board' ? `[data-act="board"][data-v="${editDlg.dataset.id}"]` : kind === 'notecat' ? `[data-act="note-cat"][data-v="${editDlg.dataset.id}"]` : `[data-id="${editDlg.dataset.id}"] [data-act="menu"]`;
  } else {
    refocus = '#' + CSS.escape(f.querySelector('[name=title]').id);
  }
  save();
  render();
});

// Typing a strength workout (like "Strength" or "Leg day") opens the sets, reps and weight boxes
let noteTimer = 0;
// Save a note that's waiting to be saved (and nothing else, so an older copy never overwrites newer data)
function flushNote() {
  if (!noteTimer) return;
  clearTimeout(noteTimer);
  noteTimer = 0;
  save();
}
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'w-title' && STRENGTH.test(el.value)) showExercises();
  if (el.id === 'n-search') { ui.noteQuery = el.value; $('note-list').innerHTML = noteList(); }
  // Notes save as you type, without redrawing the page
  if (el.id === 'n-title' || el.id === 'n-body') {
    const n = find('note', ui.note);
    if (!n) return;
    n[el.id === 'n-title' ? 'title' : 'body'] = el.value;
    n.updated = new Date().toISOString();
    delete n.sample; // once you write in an example note, it's yours
    const row = view.querySelector(`.note-item[data-id="${CSS.escape(n.id)}"]`)?.closest('li');
    if (row) row.outerHTML = noteItem(n);
    $('note-when').textContent = 'Saved';
    clearTimeout(noteTimer);
    noteTimer = setTimeout(flushNote, 400);
  }
});
document.addEventListener('change', e => {
  if (e.target.id === 'currency') { state.settings.currency = e.target.value; save(); render(); }
  if (e.target.id === 'set-name') {
    state.settings.name = e.target.value.trim().slice(0, 40);
    save();
    showToast(state.settings.name ? `Nice to meet you, ${state.settings.name}!` : 'Name removed');
    render();
  }
  if (e.target.classList.contains('set-sec')) {
    const p = e.target.dataset.v, hide = new Set(state.settings.hidden || []);
    e.target.checked ? hide.delete(p) : hide.add(p);
    state.settings.hidden = [...hide];
    save();
    applySettings();
    refocus = `.set-sec[data-v="${p}"]`;
    render();
  }
  if (e.target.id === 'r-file') { const f = e.target.files[0]; e.target.value = ''; if (f) readBackup(f); }
  if (e.target.id === 'n-cat') {
    const n = find('note', ui.note);
    if (!n) return;
    if (e.target.value === '__new') { e.target.value = n.cat || ''; return openNewCat(n.id); }
    n.cat = e.target.value;
    n.updated = new Date().toISOString();
    delete n.sample;
    refocus = '#n-cat';
    save();
    render();
  }
});
// Save a note you were typing if the page is closed or hidden
window.addEventListener('pagehide', flushNote);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushNote(); });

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
// Close the menu on a real scroll, not the tiny nudge some phones do when you tap
window.addEventListener('scroll', () => { if (Math.abs(scrollY - menuScroll) > 40) closeMenu(); }, { passive: true });

// ---------- Goals: adding photos, dragging to reorder ----------
$('v-file').addEventListener('change', e => { addPhotos(e.target.files); e.target.value = ''; });
// Paste a screenshot (Ctrl+V or Cmd+V) while on the vision board
document.addEventListener('paste', e => {
  if (!['goals', 'vision'].includes(ui.page) || document.querySelector('dialog[open]')) return;
  const files = [...(e.clipboardData?.files || [])].filter(f => /^image\//.test(f.type));
  if (!files.length) return;
  e.preventDefault();
  (ui.page === 'vision' ? addScrapPhotos : addPhotos)(files);
});
// Drop photos from your computer onto the board
const draggingFiles = e => ['goals', 'vision'].includes(ui.page) && [...(e.dataTransfer?.types || [])].includes('Files');
document.addEventListener('dragover', e => { if (draggingFiles(e)) { e.preventDefault(); document.body.classList.add('dropping'); } });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('dropping'); });
document.addEventListener('drop', e => {
  document.body.classList.remove('dropping');
  if (!draggingFiles(e)) return;
  e.preventDefault();
  (ui.page === 'vision' ? addScrapPhotos : addPhotos)(e.dataTransfer.files);
});

// Drag a photo to a new spot: with a mouse anywhere on it, on a phone by the dots
let drag = null;
view.addEventListener('pointerdown', e => {
  const el = e.target.closest('.vitem');
  if (!el || e.button > 0) return;
  const byGrip = !!e.target.closest('.vgrip');
  if (!byGrip && e.pointerType !== 'mouse') return;
  drag = { el, x: e.clientX, y: e.clientY, on: false, last: null };
  if (byGrip) { e.preventDefault(); startDrag(e); }
});
function startDrag(e) {
  drag.on = true;
  const img = drag.el.querySelector('img'), r = img.getBoundingClientRect(), w = Math.min(140, r.width);
  drag.ghost = Object.assign(document.createElement('div'), { className: 'vghost' });
  drag.ghost.append(img.cloneNode());
  drag.ghost.style.width = w + 'px';
  drag.dx = w / 2; drag.dy = w * r.height / r.width / 2;
  document.body.append(drag.ghost);
  drag.el.classList.add('lifted');
  moveGhost(e);
}
function moveGhost(e) { drag.ghost.style.transform = `translate(${e.clientX - drag.dx}px, ${e.clientY - drag.dy}px) rotate(-3deg)`; }
window.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.on) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    startDrag(e);
  }
  e.preventDefault();
  moveGhost(e);
  if (e.clientY < 70) scrollBy(0, -14);
  else if (e.clientY > innerHeight - 70) scrollBy(0, 14);
  const over = document.elementFromPoint(e.clientX, e.clientY)?.closest('.vitem');
  if (!over || over === drag.el) { drag.last = null; return; }
  if (over === drag.last) return; // wait until you leave it, so photos don't flip back and forth
  drag.last = over;
  const g = drag.el.parentNode, kids = [...g.children];
  g.insertBefore(drag.el, kids.indexOf(drag.el) < kids.indexOf(over) ? over.nextSibling : over);
  layoutBoard();
}, { passive: false });
function endDrag(keep) {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (!d.on) return;
  d.ghost.remove();
  // a drag isn't a tap, so don't open the photo
  addEventListener('click', stopClick, true);
  setTimeout(() => removeEventListener('click', stopClick, true), 80);
  if (keep) {
    const ids = [...d.el.parentNode.children].map(c => c.dataset.id);
    const board = find('vision', ids[0])?.board;
    state.vision = state.vision.filter(v => v.board !== board).concat(ids.map(i => find('vision', i)));
    save();
  }
  render();
}
function stopClick(ev) { ev.stopPropagation(); ev.preventDefault(); removeEventListener('click', stopClick, true); }
window.addEventListener('pointerup', () => endDrag(true));
window.addEventListener('pointercancel', () => endDrag(false));

// ---------- Vision board: moving, resizing and turning things on a page ----------
$('s-file').addEventListener('change', e => { addScrapPhotos(e.target.files); e.target.value = ''; });
let sdrag = null, lastTap = { id: null, t: 0 };
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
function placeEl(el, e) {
  el.style.left = e.x / 10 + '%';
  el.style.top = e.y / 8 + '%';
  el.style.width = e.w / 10 + '%';
  el.style.setProperty('--rot', (e.rot || 0) + 'deg');
  el.style.setProperty('--fs', e.fs || 0);
  el.style.setProperty('--w', e.w);
}
view.addEventListener('pointerdown', e => {
  const page = e.target.closest('#spage');
  if (!page || e.button > 0) return;
  const el = e.target.closest('.sel');
  if (!el) { // tapping the empty page lets go of what was picked
    if (ui.ssel) { ui.ssel = null; render(); }
    return;
  }
  const item = find('velem', el.dataset.eid);
  if (!item) return;
  e.preventDefault();
  const r = el.getBoundingClientRect(), k = PAGE_W / page.getBoundingClientRect().width;
  sdrag = {
    el, item, mode: e.target.closest('[data-h]')?.dataset.h || 'move', x: e.clientX, y: e.clientY, k, moved: false,
    cx: r.left + r.width / 2, cy: r.top + r.height / 2, x0: item.x, y0: item.y, w0: item.w, fs0: item.fs, h0: el.offsetHeight * k
  };
  sdrag.d0 = Math.max(8, Math.hypot(e.clientX - sdrag.cx, e.clientY - sdrag.cy));
  sdrag.a0 = Math.atan2(e.clientY - sdrag.cy, e.clientX - sdrag.cx) * 180 / Math.PI;
  sdrag.rot0 = item.rot || 0;
  page.querySelectorAll('.sel.on').forEach(x => x !== el && x.classList.remove('on'));
  el.classList.add('on');
});
window.addEventListener('pointermove', e => {
  const d = sdrag;
  if (!d) return;
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (!d.moved && Math.hypot(dx, dy) < 4) return;
  d.moved = true;
  e.preventDefault();
  const it = d.item;
  if (d.mode === 'move') {
    it.x = Math.round(clamp(d.x0 + dx * d.k, -it.w / 2, PAGE_W - it.w / 2));
    it.y = Math.round(clamp(d.y0 + dy * d.k, -d.h0 / 2, PAGE_H - d.h0 / 2));
  } else if (d.mode === 'size') { // grows or shrinks around its middle
    const w = clamp(d.w0 * Math.hypot(e.clientX - d.cx, e.clientY - d.cy) / d.d0, 40, 1400), g = w / d.w0;
    it.w = Math.round(w);
    if (it.type === 'text') it.fs = Math.round(d.fs0 * g * 10) / 10;
    it.x = Math.round(d.x0 + d.w0 / 2 - w / 2);
    it.y = Math.round(d.y0 + d.h0 / 2 - d.h0 * g / 2);
  } else { // turn: the handle follows your finger; it snaps straight near 0
    let a = d.rot0 + Math.atan2(e.clientY - d.cy, e.clientX - d.cx) * 180 / Math.PI - d.a0;
    a = ((a % 360) + 540) % 360 - 180;
    it.rot = Math.abs(a) < 4 ? 0 : Math.round(a);
  }
  placeEl(d.el, it);
}, { passive: false });
function endScrapDrag(e) {
  const d = sdrag;
  if (!d) return;
  sdrag = null;
  const id = d.item.id, now = Date.now();
  if (!d.moved && e.type === 'pointerup') {
    const again = ui.ssel === id && lastTap.id === id && now - lastTap.t < 450;
    lastTap = { id, t: now };
    if (again && (d.item.type === 'text' || d.item.type === 'note')) { render(); return openElEdit(d.item); }
  }
  ui.ssel = id;
  ui.spanel = null;
  if (d.moved) save();
  refocus = `[data-eid="${id}"]`;
  render();
}
window.addEventListener('pointerup', endScrapDrag);
window.addEventListener('pointercancel', endScrapDrag);
// Keyboard: Enter picks the focused thing, arrows move it, Delete removes it, Escape lets go
document.addEventListener('keydown', e => {
  if (ui.page !== 'vision' || document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
  const focused = e.target.closest?.('.sel');
  if (focused && (e.key === 'Enter' || e.key === ' ') && ui.ssel !== focused.dataset.eid) {
    e.preventDefault();
    ui.ssel = focused.dataset.eid;
    refocus = `[data-eid="${ui.ssel}"]`;
    return render();
  }
  const it = find('velem', ui.ssel);
  if (!it) return;
  const step = e.shiftKey ? 50 : 10, mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (mv) {
    e.preventDefault();
    it.x = clamp(it.x + mv[0], -it.w / 2, PAGE_W - it.w / 2);
    it.y = clamp(it.y + mv[1], -elHeight(it) / 2, PAGE_H - elHeight(it) / 2);
  } else if (e.key === 'Delete' || e.key === 'Backspace') {
    e.preventDefault();
    return deleteEl(it);
  } else if (e.key === 'Escape') {
    ui.ssel = null;
  } else if (e.key === 'Enter' && (it.type === 'text' || it.type === 'note')) {
    e.preventDefault();
    return openElEdit(it);
  } else return;
  save();
  refocus = ui.ssel ? `[data-eid="${ui.ssel}"]` : null;
  render();
});

// ---------- 7. Start the app ----------
$('e-cat').innerHTML = aisleOptions();
$('e-group').innerHTML = groupOptions();
$('e-repeat').innerHTML = repeatOptions();
window.addEventListener('hashchange', route);
// If the planner is open in two tabs, keep them in step
window.addEventListener('storage', e => { if (e.key === KEY) { state = load(); applySettings(); render(); } });
// If it's left open past midnight, roll over to the new day
let shownDay = today();
setInterval(() => { if (today() !== shownDay) { shownDay = today(); render(); } }, 60000);

// Your product name goes into the logo and the browser tab
document.querySelector('.brand-name').textContent = BRAND;
document.title = BRAND;
applySettings();
resetWeeks();
route();
setTimeout(tidyPhotos, 5000); // forget photos you deleted earlier
}
