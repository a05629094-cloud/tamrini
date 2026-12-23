/* تمريني — app logic */
'use strict';

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
const KEY = 'tamrini_v1';
const DEFAULT_ST = { sessions: [], cycle: 0, settings: { sound: true, vibrate: true, theme: 'light' } };

function loadSt() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && Array.isArray(raw.sessions)) {
      return {
        sessions: raw.sessions,
        cycle: raw.cycle || 0,
        settings: Object.assign({}, DEFAULT_ST.settings, raw.settings || {})
      };
    }
  } catch (e) {}
  return { sessions: [], cycle: 0, settings: Object.assign({}, DEFAULT_ST.settings) };
}
let ST = loadSt();
function saveSt() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }

/* ---------- dates ---------- */
function ymd(d) {
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function today() { return ymd(new Date()); }
function dayOffset(n) { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; }
function weekStart(d) {
  // الأسبوع يبدأ السبت
  const x = new Date(d.getTime());
  x.setHours(12, 0, 0, 0);
  const dow = x.getDay(); // 0=أحد .. 6=سبت
  const back = (dow + 1) % 7;
  x.setDate(x.getDate() - back);
  return x;
}
function fmtDate(s) {
  const d = new Date(s + 'T12:00:00');
  return d.toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' });
}
function arNum(n) { return String(n); }

/* ---------- stats ---------- */
function streak() {
  const days = new Set(ST.sessions.map(s => s.date));
  let n = 0;
  for (let i = 0; i < 400; i++) {
    const d = ymd(dayOffset(i));
    if (days.has(d)) n++;
    else if (i === 0) continue;
    else break;
  }
  return n;
}
function thisWeekCount() {
  const ws = ymd(weekStart(new Date()));
  return ST.sessions.filter(s => s.date >= ws).length;
}
function totalMinutes() {
  return ST.sessions.reduce((a, s) => a + (s.minutes || 0), 0);
}
function planPos() {
  const c = ST.cycle || 0;
  return { index: c, week: Math.min(4, Math.floor(c / 3) + 1), day: c % 3, done: c >= 12 };
}
function nextPlanDay() {
  const p = planPos();
  const w = PLAN[p.week - 1];
  return { week: w, day: w.days[p.day], pos: p };
}
function lastDone(id) {
  for (let i = ST.sessions.length - 1; i >= 0; i--) if (ST.sessions[i].pday === id) return ST.sessions[i];
  return null;
}

/* ---------- ui bits ---------- */
let toastT = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastT);
  toastT = setTimeout(() => { el.hidden = true; }, 2600);
}
function sheet(html) {
  const w = $('#sheet');
  w.innerHTML = '<div class="sheet"><div class="grab"></div>' + html + '</div>';
  w.hidden = false;
  w.onclick = e => { if (e.target === w) closeSheet(); };
}
function closeSheet() { const w = $('#sheet'); w.hidden = true; w.innerHTML = ''; }

const ICO = {
  home: '<svg viewBox="0 0 24 24"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/></svg>',
  plan: '<svg viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17M8 14h3M8 17.2h6"/></svg>',
  target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.6"/><path d="M12 2.2v3M12 18.8v3M2.2 12h3M18.8 12h3"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 19.5h16"/><path d="M7 16V9.5M12 16V5.5M17 16v-4"/></svg>',
  sound: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3l4-3.5v12l-4-3.5H4z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4a8.4 8.4 0 1 0 10.5 10.5z"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/></svg>',
  full: '<svg viewBox="0 0 24 24"><circle cx="12" cy="4.6" r="2"/><path d="M12 7v6M12 13l-3.4 6M12 13l3.4 6M7 10h10"/></svg>',
  legs: '<svg viewBox="0 0 24 24"><path d="M9 3.5v8l-2.5 8.5M15 3.5v8l2.5 8.5M9 11.5h6"/></svg>',
  chest: '<svg viewBox="0 0 24 24"><path d="M12 6.5c-2-2.4-6-2.4-8 0v6c2.5 3 5 4.5 8 6 3-1.5 5.5-3 8-6v-6c-2-2.4-6-2.4-8 0z"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M12 3.5v17M8 6.5c-2 1-2 4 0 5M16 6.5c2 1 2 4 0 5M8 14c-1.6.9-1.6 3 0 3.8M16 14c1.6.9 1.6 3 0 3.8"/></svg>',
  core: '<svg viewBox="0 0 24 24"><rect x="7.5" y="4" width="9" height="16" rx="3"/><path d="M7.5 10h9M7.5 14h9"/></svg>',
  shoulder: '<svg viewBox="0 0 24 24"><path d="M4.5 17.5c0-4 3.4-7.2 7.5-7.2s7.5 3.2 7.5 7.2"/><circle cx="12" cy="6" r="2.6"/></svg>',
  arms: '<svg viewBox="0 0 24 24"><path d="M6 8.5v5a3 3 0 0 0 3 3h2.5"/><path d="M18 8.5v5a3 3 0 0 1-3 3h-1"/><path d="M6 8.5h3M15 8.5h3"/></svg>',
  stretch: '<svg viewBox="0 0 24 24"><path d="M5 19c3-1 4-4 4-7V5M19 19c-3-1-4-4-4-7"/><path d="M9 9h6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="7" y="5" width="3.6" height="14" rx="1.4"/><rect x="13.4" y="5" width="3.6" height="14" rx="1.4"/></svg>'
};

/* ---------- helpers for content ---------- */
function exOf(id) { return EX[id] || { n: id, t: 'r', v: 10, c: [], e: '' }; }
function qty(id, vOverride) {
  const e = exOf(id);
  const v = vOverride != null ? vOverride : e.v;
  return e.t === 't' ? '<bdi>' + v + '</bdi> ثانية' : '<bdi>' + v + '</bdi> تكرار';
}
function workSecs(id, vOverride) {
  const e = exOf(id);
  const v = vOverride != null ? vOverride : e.v;
  return e.t === 't' ? v : Math.max(15, Math.round(v * 4));
}
function dayMinutes(day, rest) {
  let s = 0;
  day.main.forEach(function (row) {
    s += row[1] * (workSecs(row[0]) + (rest || 60));
  });
  return Math.max(8, Math.round(s / 60) + 10); // + تسخين وتهدئة
}
function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'صباح الخير';
  if (h < 17) return 'نهارك سعيد';
  return 'مساء الخير';
}

/* ---------- home ---------- */
function renderHome() {
  const p = planPos();
  const np = nextPlanDay();
  const done = ST.sessions.filter(function (s) { return s.date === today(); }).length;
  const wk = thisWeekCount();
  const streakN = streak();
  const dots = [];
  const ws = weekStart(new Date());
  for (let i = 0; i < 7; i++) {
    const d = new Date(ws.getTime()); d.setDate(ws.getDate() + i);
    const key = ymd(d);
    const has = ST.sessions.some(function (s) { return s.date === key; });
    dots.push('<div class="dot' + (has ? ' done' : '') + (key === today() ? ' today' : '') + '" title="' + key + '"></div>');
  }

  let heroTitle, heroMeta, heroBtn;
  if (p.done) {
    heroTitle = 'خلصت خطة الشهر';
    heroMeta = '<span class="pill">12 جلسة كاملة</span><span class="pill">جرب مستوى أعلى</span>';
    heroBtn = '<button class="btn gold block wide" data-act="restart">ابدأ الخطة من جديد</button>';
  } else {
    heroTitle = np.day.name + ' · الأسبوع ' + np.week.week;
    heroMeta = '<span class="pill">' + np.day.main.length + ' تمارين</span><span class="pill">~' + dayMinutes(np.day, np.week.rest) + ' دقيقة</span><span class="pill">' + np.week.sets + ' مجموعات</span>';
    heroBtn = '<button class="btn gold block wide" data-act="start-plan">' + (done ? 'اعمل جلسة تانية' : 'ابدأ تمرين النهاردة') + '</button>';
  }

  $('#view-home').innerHTML =
    '<div class="card hero">' +
      '<div class="eyebrow">' + greeting() + ' يا علي · ' + fmtDate(today()) + '</div>' +
      '<h2>' + heroTitle + '</h2>' +
      '<div class="hero-meta">' + heroMeta + '</div>' +
      heroBtn +
    '</div>' +
    '<div class="stats">' +
      '<div class="stat"><b>' + arNum(streakN) + '</b><span>أيام متتالية</span></div>' +
      '<div class="stat"><b>' + arNum(ST.sessions.length) + '</b><span>جلسة خلصتها</span></div>' +
      '<div class="stat"><b>' + arNum(wk) + '/3</b><span>ده الأسبوع</span></div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div><div class="eyebrow">التزام الأسبوع</div><div class="card-title">' + (wk >= 3 ? 'الهدف اتحقق' : 'فاضل ' + arNum(3 - wk) + ' جلسة') + '</div></div>' +
        '<button class="btn soft sm" data-view="plan">الخطة</button></div>' +
      '<div class="dots">' + dots.join('') + '</div>' +
      '<p class="small muted" style="margin:10px 0 0">٣ أيام في الأسبوع كفاية. الأيام اللي بينهم راحة والعضلة بتبني فيها.</p>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div><div class="eyebrow">مش فاضي للجلسة الكاملة؟</div><div class="card-title">' + QUICK.name + '</div></div></div>' +
      '<p class="small muted">٧ تمارين × مجموعة واحدة، من غير أدوات، في أي حتة.</p>' +
      '<button class="btn soft block" data-act="start-quick">ابدأ التمرين السريع</button>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div><div class="eyebrow">قبل ما تبدأ</div><div class="card-title">إزاي تتمرن من غير إصابة</div></div></div>' +
      '<p class="small muted">الشكل الصح، الراحة، وامتى تقف. اقرأها مرة واحدة على الأقل.</p>' +
      '<button class="btn ghost block" data-act="safety">اقرأ قواعد السلامة</button>' +
    '</div>' +
    '<div class="foot">صانع التطبيق: علي أحمد · شغال من غير نت</div>';
}

/* ---------- plan ---------- */
function renderPlan() {
  const p = planPos();
  let html = '';
  PLAN.forEach(function (w, wi) {
    const open = (wi + 1) === p.week && !p.done;
    const doneCount = w.days.filter(function (d) { return !!lastDone(d.id); }).length;
    html += '<div class="week' + (open ? ' open current' : '') + '" data-week="' + w.week + '">' +
      '<button class="week-head" data-act="toggle-week" data-week="' + w.week + '">' +
        '<span class="wtitle">' + w.title + '</span>' +
        '<span class="pill line tiny">' + doneCount + '/3</span>' +
        '<span class="chev">▾</span>' +
      '</button>' +
      '<div class="week-body">' +
        '<p class="small muted" style="margin:2px 0 6px">' + w.note + '</p>';
    w.days.forEach(function (d) {
      const isToday = !p.done && (wi + 1) === p.week && w.days[p.day] === d;
      const doneSession = lastDone(d.id);
      const rows = d.main.map(function (row) {
        const setsTag = row[1] !== w.sets ? '<bdi>' + row[1] + '</bdi> × ' : '';
        return '<li><span>' + exOf(row[0]).n + '</span><span class="q">' + setsTag + qty(row[0]) + '</span></li>';
      }).join('');
      html += '<div class="day' + (isToday ? ' today' : '') + '">' +
        '<div class="day-head">' +
          '<div><div class="day-name">' + d.name + '</div>' +
          '<div class="tiny muted">' + d.main.length + ' تمارين · ' + w.sets + ' مجموعات · ~' + dayMinutes(d, w.rest) + ' دقيقة' + (doneSession ? ' · خلصتها ' + fmtDate(doneSession.date) : '') + '</div></div>' +
          (doneSession ? '<span class="tick on">✓</span>' : '') +
        '</div>' +
        '<ul class="day-list">' + rows + '</ul>' +
        '<button class="btn ' + (isToday ? '' : 'soft') + ' sm block" style="margin-top:10px" data-act="start-day" data-day="' + d.id + '">' +
          (doneSession ? 'أعد الجلسة' : 'ابدأ الجلسة') + '</button>' +
      '</div>';
    });
    html += '<p class="tiny muted" style="margin:12px 0 0">كل جلسة: تسخين ٥ دقايق + التمارين + تهدئة ٥ دقايق.</p>' +
      '</div></div>';
  });
  $('#view-plan').innerHTML = html +
    '<div class="note">لو حسّيت إن التمارين سهلة زيادة، استخدم النسخة الأصعب من كل تمرين (موجودة في «اختار عضلة»). ولو صعبة، استخدم النسخة الأسهل.</div>';
}

/* ---------- navigation ---------- */
function show(view) {
  ['home', 'plan', 'muscles', 'progress'].forEach(function (v) {
    const el = $('#view-' + v);
    if (el) el.hidden = (v !== view);
  });
  $$('.tab').forEach(function (t) { t.classList.toggle('is-active', t.dataset.view === view); });
  if (view === 'home') renderHome();
  if (view === 'plan') renderPlan();
  if (view === 'muscles') renderMuscles();
  if (view === 'progress') renderProgress();
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}

/* ---------- muscles ---------- */
let pickGroup = 'full';
function renderMuscles() {
  const grid = GROUPS.map(function (g) {
    return '<button class="mbtn' + (pickGroup === g.id ? ' on' : '') + '" data-act="pick-group" data-group="' + g.id + '">' +
      '<span class="mi">' + (ICO[g.ico] || ICO.full) + '</span><span>' + g.name + '</span></button>';
  }).join('');
  const list = Object.keys(EX).filter(function (id) { return EX[id].g === pickGroup; });
  const rows = list.map(function (id) {
    const e = EX[id];
    return '<div class="ex">' +
      '<div class="ex-head">' + figSVG(id, 'sm') + '<div class="ex-name">' + e.n + '</div><div class="ex-q">' + qty(id) + '</div></div>' +
      (e.c && e.c.length ? '<ul class="cues">' + e.c.map(function (c) { return '<li>' + c + '</li>'; }).join('') + '</ul>' : '') +
      (e.e ? '<div class="easy">أسهل: ' + e.e + '</div>' : '') +
    '</div>';
  }).join('');
  const gName = (GROUPS.filter(function (g) { return g.id === pickGroup; })[0] || GROUPS[0]).name;
  $('#view-muscles').innerHTML =
    '<div class="card"><div class="eyebrow">اختار العضلة اللي عايز تشتغل عليها</div>' +
      '<div class="mgrid">' + grid + '</div></div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title">تمارين ' + gName + '</div><span class="pill line tiny">' + list.length + ' تمرين</span></div>' +
      '<p class="small muted" style="margin-bottom:6px">كل تمرين معاه طريقة عمله الصح، والنسخة الأسهل لو صعب عليك.</p>' +
      '<div>' + rows + '</div>' +
      '<button class="btn block" style="margin-top:14px" data-act="start-group">اعمل تمرين لـ' + gName + '</button>' +
    '</div>' +
    '<div class="note">التمرين للمجموعة دي لوحده ملوش لازمة كل يوم. مرة أو مرتين في الأسبوع مع الجلسات الكاملة كفاية.</div>';
}

/* ---------- progress ---------- */
function renderProgress() {
  const cells = [];
  for (let i = 27; i >= 0; i--) {
    const key = ymd(dayOffset(i));
    const has = ST.sessions.some(function (s) { return s.date === key; });
    cells.push('<div class="hcell' + (has ? ' on' : '') + (key === today() ? ' today' : '') + '" title="' + key + '"></div>');
  }
  const hist = ST.sessions.slice().reverse().slice(0, 20).map(function (s) {
    return '<div class="row"><span class="tick on">✓</span><div class="grow"><div class="name">' + s.name + '</div>' +
      '<div class="sub">' + fmtDate(s.date) + ' · ' + s.minutes + ' دقيقة</div></div></div>';
  }).join('') || '<p class="small muted">لسه مفيش جلسات. أول جلسة بتفتح العداد.</p>';

  $('#view-progress').innerHTML =
    '<div class="stats">' +
      '<div class="stat"><b>' + ST.sessions.length + '</b><span>جلسة</span></div>' +
      '<div class="stat"><b>' + totalMinutes() + '</b><span>دقيقة تمرين</span></div>' +
      '<div class="stat"><b>' + streak() + '</b><span>أيام متتالية</span></div>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title">آخر ٤ أسابيع</div><span class="pill line tiny">' + thisWeekCount() + '/3 ده الأسبوع</span></div>' +
      '<div class="heat">' + cells.join('') + '</div>' +
      '<p class="tiny muted" style="margin:10px 0 0">المربع الغامق = يوم اتمرنت فيه. البيانات متخزنة على الجهاز وشغالة من غير نت.</p>' +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title">الجلسات اللي خلصتها</div></div>' +
      hist +
    '</div>' +
    '<div class="card">' +
      '<div class="card-head"><div class="card-title">الخطة</div></div>' +
      '<p class="small muted">خلصت ' + Math.min(12, ST.cycle || 0) + ' من ١٢ جلسة في الخطة الحالية.</p>' +
      '<button class="btn ghost block" data-act="restart">ابدأ الخطة من الأول</button>' +
      '<button class="btn danger block" style="margin-top:10px" data-act="reset">مسح كل البيانات</button>' +
    '</div>' +
    '<div class="foot">تمريني · إعداد: علي أحمد</div>';
}

/* ---------- safety sheet ---------- */
function openSafety() {
  sheet('<h3>قبل ما تبدأ: قواعد السلامة</h3>' +
    '<p class="small muted">التمارين دي للشخص السليم اللي بيبدأ من الصفر. اقرأ القواعد دي مرة واحدة على الأقل.</p>' +
    '<ul>' + SAFETY.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
    '<hr class="hr">' +
    '<h3 style="font-size:17px">نصايح سريعة</h3>' +
    '<ul>' + TIPS.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
    '<button class="btn block" style="margin-top:8px" data-act="close-sheet">تمام، فهمت</button>');
}

/* ---------- theme + sound ---------- */
function applyTheme() {
  const t = ST.settings.theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', t);
  $('#themeBtn').innerHTML = t === 'dark' ? ICO.sun : ICO.moon;
  $('#themeBtn').setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.setAttribute('content', t === 'dark' ? '#0D211A' : '#FAF6EC');
}
function applySound() {
  const on = !!ST.settings.sound;
  $('#soundBtn').innerHTML = on ? ICO.sound : ICO.mute;
  $('#soundBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
}

/* ==================== SESSION ENGINE ==================== */
const SES = { steps: [], i: 0, left: 0, total: 0, paused: false, timer: null, last: 0, spec: null, startTs: 0, wake: null, ctx: null, lastBeep: -1, doneWork: 0 };

function buildSteps(spec) {
  const steps = [];
  const warm = spec.warm !== false;
  const cool = spec.cool !== false;
  if (warm) WARMUP.forEach(function (w) { steps.push({ kind: 'work', ex: w.ex, v: w.v, t: exOf(w.ex).t, set: 1, of: 1, phase: 'تسخين' }); });
  const main = spec.main;
  main.forEach(function (row, ri) {
    const exDef = exOf(row.ex);
    const v = (row.v != null) ? row.v : exDef.v;   // القيمة من تعريف التمرين لو الجلسة مبعتتهاش
    for (let s = 1; s <= row.sets; s++) {
      steps.push({ kind: 'work', ex: row.ex, v: v, t: exDef.t, set: s, of: row.sets, phase: 'التمرين' });
      const isLastSet = (s === row.sets);
      const isLastEx = (ri === main.length - 1);
      if (!(isLastEx && isLastSet)) {
        const nextEx = isLastSet ? main[ri + 1].ex : row.ex;
        steps.push({ kind: 'rest', secs: spec.rest || 60, nextEx: nextEx, nextSet: isLastSet ? 1 : s + 1, nextOf: isLastSet ? main[ri + 1].sets : row.sets, phase: 'راحة' });
      }
    }
  });
  if (cool) COOLDOWN.forEach(function (w) { steps.push({ kind: 'work', ex: w.ex, v: w.v, t: exOf(w.ex).t, set: 1, of: 1, phase: 'تهدئة' }); });
  return steps;
}

function startSession(spec) {
  SES.steps = buildSteps(spec);
  SES.spec = spec;
  SES.i = 0;
  SES.paused = false;
  SES.startTs = Date.now();
  SES.doneWork = 0;
  $('#session').hidden = false;
  document.body.style.overflow = 'hidden';
  requestWakeLock();
  step();
}

function requestWakeLock() {
  try {
    if ('wakeLock' in navigator) {
      navigator.wakeLock.request('screen').then(function (l) { SES.wake = l; }).catch(function () {});
    }
  } catch (e) {}
}
function releaseWakeLock() {
  try { if (SES.wake) { SES.wake.release(); SES.wake = null; } } catch (e) {}
}

/* sound */
function audioCtx() {
  if (!SES.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) SES.ctx = new AC();
  }
  return SES.ctx;
}
function beep(freq, dur, delay, vol) {
  if (!ST.settings.sound) return;
  const ctx = audioCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq || 880;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol || 0.22, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + (dur || 0.18));
  osc.connect(g); g.connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + (dur || 0.18) + 0.02);
}
function buzz(ms) {
  if (!ST.settings.vibrate) return;
  try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
}
function endOfSetCue() {
  beep(1046, 0.14, 0);
  beep(1318, 0.16, 0.16);
  buzz([120, 80, 160]);
}

function step() {
  clearInterval(SES.timer);
  SES.lastBeep = -1;
  const s = SES.steps[SES.i];
  if (!s) { finishSession(); return; }
  if (s.kind === 'work') {
    SES.total = workSecs(s.ex, s.v);
    SES.left = SES.total;
  } else {
    SES.total = s.secs;
    SES.left = s.secs;
  }
  SES.last = performance.now();
  renderSession();
  SES.timer = setInterval(tick, 200);
}

function tick() {
  if (SES.paused) { SES.last = performance.now(); return; }
  const now = performance.now();
  const dt = (now - SES.last) / 1000;
  SES.last = now;
  SES.left -= dt;
  const s = SES.steps[SES.i];
  if (SES.left <= 0) {
    SES.left = 0;
    paintTime();
    if (s.kind === 'work') SES.doneWork++;
    endOfSetCue();
    clearInterval(SES.timer);
    setTimeout(function () {
      if ($('#session').hidden) return;
      SES.i++;
      step();
    }, 700);
    return;
  }
  const secLeft = Math.ceil(SES.left);
  if (secLeft <= 3 && secLeft !== SES.lastBeep) {
    SES.lastBeep = secLeft;
    beep(784, 0.1, 0);
    buzz(60);
  }
  paintTime();
}

function paintTime() {
  const t = $('#sTime');
  if (!t) return;
  const s = Math.max(0, Math.ceil(SES.left));
  const mm = Math.floor(s / 60);
  const ss = s % 60;
  t.innerHTML = (mm > 0 ? mm + ':' + String(ss).padStart(2, '0') : String(ss)) + (mm > 0 ? '' : '<small>ث</small>');
  const bar = $('#sBar');
  if (bar && SES.total > 0) {
    const pct = Math.max(0, Math.min(1, SES.left / SES.total));
    const dash = 2 * Math.PI * 46;
    bar.setAttribute('stroke-dasharray', dash.toFixed(1));
    bar.setAttribute('stroke-dashoffset', (dash * (1 - pct)).toFixed(1));
  }
}

function renderSession() {
  const s = SES.steps[SES.i];
  if (!s) return;
  const isRest = s.kind === 'rest';
  const e = isRest ? null : exOf(s.ex);
  const total = SES.steps.length;
  const pct = Math.round((SES.i / total) * 100);
  const phaseCount = SES.steps.filter(function (x) { return x.phase === s.phase; }).length;
  const idxInPhase = SES.steps.slice(0, SES.i + 1).filter(function (x) { return x.phase === s.phase; }).length;
  const nextStep = SES.steps[SES.i + 1];

  const name = isRest ? 'راحة' : e.n;
  let target;
  if (isRest) {
    target = 'بعد كده: ' + exOf(s.nextEx).n + ' · مجموعة ' + s.nextSet + ' من ' + s.nextOf;
  } else if (s.t === 't') {
    target = s.v + ' ثانية' + (s.of > 1 ? ' · مجموعة ' + s.set + ' من ' + s.of : '');
  } else {
    target = s.v + ' تكرار' + (s.of > 1 ? ' · مجموعة ' + s.set + ' من ' + s.of : '');
  }
  const cue = isRest
    ? 'خد نفسك واشرب مية. متقعدش على طول، اتحرك بهدوء.'
    : (e.c && e.c[0] ? e.c[0] : '');
  const cue2 = (!isRest && e.c && e.c[1]) ? e.c[1] : '';
  const nextTxt = nextStep
    ? (nextStep.kind === 'rest' ? 'راحة ' + nextStep.secs + ' ثانية' : exOf(nextStep.ex).n + ' · ' + (nextStep.t === 't' ? nextStep.v + ' ث' : nextStep.v + ' تكرار'))
    : 'آخر حاجة';

  $('#session').innerHTML =
    '<div class="s-top"><span class="s-phase">' + s.phase + ' · ' + idxInPhase + ' من ' + phaseCount + '</span>' +
      '<button class="icon-btn s-close" data-act="ask-end" aria-label="إنهاء التمرين">✕</button></div>' +
    '<div class="s-progress"><i style="width:' + pct + '%"></i></div>' +
    '<div class="s-body' + (SES.paused ? ' s-paused' : '') + '">' +
      (isRest ? '' : '<div class="s-fig">' + figSVG(s.ex) + '</div>') +
      '<div class="s-name">' + name + '</div>' +
      '<div class="s-target">' + target + '</div>' +
      '<div class="s-ring">' +
        '<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="46"></circle><circle id="sBar" class="bar" cx="50" cy="50" r="46"></circle></svg>' +
        '<div class="s-time" id="sTime">0</div>' +
        (SES.paused ? '<div class="pause-tag">متوقف</div>' : '') +
      '</div>' +
      (cue ? '<div class="s-cue">' + cue + (cue2 ? ' · ' + cue2 : '') + '</div>' : '') +
      '<div class="s-next">التالي: <b>' + nextTxt + '</b></div>' +
    '</div>' +
    '<div class="s-controls">' +
      '<button class="btn soft" data-act="pause">' + (SES.paused ? 'كمّل' : 'إيقاف مؤقت') + '</button>' +
      '<button class="btn ghost" data-act="skip">' + (isRest ? 'ابدأ اللي بعده' : 'تخطي') + '</button>' +
      (isRest ? '' : '<button class="btn gold span2" data-act="done-set">' + (e.t === 't' ? 'خلصت بدري' : 'خلصت المجموعة') + '</button>') +
    '</div>';
  $('#session').classList.toggle('paused', !!SES.paused);
  paintTime();
}

function nextStep() {
  SES.i++;
  step();
}

function finishSession(early) {
  clearInterval(SES.timer);
  releaseWakeLock();
  const mins = Math.max(1, Math.round((Date.now() - SES.startTs) / 60000));
  const spec = SES.spec || { name: 'جلسة' };
  if (SES.doneWork >= 6 || !early) {
    const rec = { date: today(), name: spec.name, minutes: mins, pday: spec.pday || null };
    ST.sessions.push(rec);
    if (spec.pday && (ST.cycle || 0) < 12) ST.cycle = (ST.cycle || 0) + 1;
    saveSt();
  }
  $('#session').innerHTML =
    '<div class="finish">' +
      '<div class="big">✓</div>' +
      '<h2>' + (early ? 'سيبت التمرين' : 'خلصت التمرين') + '</h2>' +
      '<p class="muted small">' + (early ? 'لو حسّيت بتعب شديد أو ألم، الراحة قرار صح.' : 'التمرين اللي بيتكرر هو اللي بيفرق، مش اللي بيتعب أكتر.') + '</p>' +
      '<div class="fstats">' +
        '<div class="stat"><b>' + mins + '</b><span>دقيقة</span></div>' +
        '<div class="stat"><b>' + SES.doneWork + '</b><span>مجموعة</span></div>' +
        '<div class="stat"><b>' + streak() + '</b><span>أيام متتالية</span></div>' +
      '</div>' +
      '<button class="btn gold block wide" data-act="close-session">تمام</button>' +
    '</div>';
}

function endSessionAsk() {
  SES.paused = true;
  clearInterval(SES.timer);
  sheet('<h3>تسيب التمرين؟</h3><p class="small muted">لو خلصت نصه على الأقل، هنحسبه في تقدّمك كجلسة قصيرة.</p>' +
    '<button class="btn block" data-act="resume-session">لا، كمّل</button>' +
    '<button class="btn ghost block" style="margin-top:10px" data-act="confirm-end">أيوه، سيب</button>');
}

function closeSession() {
  clearInterval(SES.timer);
  releaseWakeLock();
  $('#session').hidden = true;
  $('#session').innerHTML = '';
  document.body.style.overflow = '';
  show('home');
}

/* ---------- specs ---------- */
function specForDay(day, week) {
  return {
    name: week.title + ' · ' + day.name,
    pday: day.id,
    rest: week.rest,
    main: day.main.map(function (r) { return { ex: r[0], sets: r[1], v: exOf(r[0]).v }; })
  };
}
function specQuick() {
  return {
    name: QUICK.name,
    pday: null,
    rest: QUICK.rest,
    warm: false,
    cool: false,
    main: QUICK.main.map(function (r) { return { ex: r[0], sets: 1, v: exOf(r[0]).v }; })
  };
}
function specGroup(gid) {
  const ids = Object.keys(EX).filter(function (id) { return EX[id].g === gid; });
  const pick = ids.slice(0, 5);
  const gname = (GROUPS.filter(function (g) { return g.id === gid; })[0] || GROUPS[0]).name;
  return {
    name: 'تمرين ' + gname,
    pday: null,
    rest: 45,
    main: pick.map(function (id) { return { ex: id, sets: 2, v: exOf(id).v }; })
  };
}
function findDay(id) {
  for (let i = 0; i < PLAN.length; i++) {
    for (let j = 0; j < PLAN[i].days.length; j++) {
      if (PLAN[i].days[j].id === id) return { day: PLAN[i].days[j], week: PLAN[i] };
    }
  }
  return null;
}

/* ---------- events ---------- */
document.addEventListener('click', function (ev) {
  const nav = ev.target.closest('[data-view]');
  if (nav && nav.classList.contains('tab')) { show(nav.dataset.view); return; }
  const viewBtn = ev.target.closest('[data-view]');
  if (viewBtn && !viewBtn.classList.contains('tab')) { show(viewBtn.dataset.view); return; }

  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;

  if (act === 'start-plan') {
    const np = nextPlanDay();
    if (planPos().done) { show('plan'); return; }
    startSession(specForDay(np.day, np.week));
  } else if (act === 'start-day') {
    const f = findDay(el.dataset.day);
    if (f) startSession(specForDay(f.day, f.week));
  } else if (act === 'start-quick') {
    startSession(specQuick());
  } else if (act === 'start-group') {
    startSession(specGroup(pickGroup));
  } else if (act === 'pick-group') {
    pickGroup = el.dataset.group;
    renderMuscles();
  } else if (act === 'toggle-week') {
    const w = el.closest('.week');
    if (w) w.classList.toggle('open');
  } else if (act === 'safety') {
    openSafety();
  } else if (act === 'close-sheet') {
    closeSheet();
  } else if (act === 'restart') {
    sheet('<h3>تبدأ الخطة من الأول؟</h3><p class="small muted">تقدّمك وجلساتك القديمة هتفضل محفوظة، بس الخطة هترجع من الأسبوع ١.</p>' +
      '<button class="btn block" data-act="confirm-restart">أيوه، من الأول</button>' +
      '<button class="btn ghost block" style="margin-top:10px" data-act="close-sheet">لا</button>');
  } else if (act === 'confirm-restart') {
    ST.cycle = 0;
    saveSt();
    closeSheet();
    toast('الخطة رجعت من الأسبوع ١');
    show('plan');
  } else if (act === 'reset') {
    sheet('<h3>تمسح كل البيانات؟</h3><p class="small muted">هيتشال تقدّمك وكل الجلسات من على الجهاز. مفيش رجوع في الخطوة دي.</p>' +
      '<button class="btn danger block" data-act="confirm-reset">أيوه، امسح كل حاجة</button>' +
      '<button class="btn ghost block" style="margin-top:10px" data-act="close-sheet">لا</button>');
  } else if (act === 'confirm-reset') {
    ST = { sessions: [], cycle: 0, settings: ST.settings };
    saveSt();
    closeSheet();
    toast('اتمسحت البيانات');
    show('home');
  } else if (act === 'pause') {
    SES.paused = !SES.paused;
    if (SES.paused) clearInterval(SES.timer);
    else { SES.last = performance.now(); SES.timer = setInterval(tick, 200); }
    renderSession();
  } else if (act === 'skip' || act === 'done-set') {
    clearInterval(SES.timer);
    if (SES.steps[SES.i] && SES.steps[SES.i].kind === 'work') SES.doneWork++;
    nextStep();
  } else if (act === 'ask-end') {
    endSessionAsk();
  } else if (act === 'resume-session') {
    closeSheet();
    SES.paused = false;
    SES.last = performance.now();
    SES.timer = setInterval(tick, 200);
    renderSession();
  } else if (act === 'confirm-end') {
    closeSheet();
    finishSession(true);
  } else if (act === 'close-session') {
    closeSession();
  } else if (act === 'install') {
    const p = window.__installPrompt;
    if (p) { p.prompt(); window.__installPrompt = null; }
  }
});

$('#themeBtn').addEventListener('click', function () {
  ST.settings.theme = ST.settings.theme === 'dark' ? 'light' : 'dark';
  saveSt();
  applyTheme();
});
$('#soundBtn').addEventListener('click', function () {
  ST.settings.sound = !ST.settings.sound;
  saveSt();
  applySound();
  if (ST.settings.sound) beep(880, 0.12, 0);
  toast(ST.settings.sound ? 'الصوت شغال' : 'الصوت مقفول');
});

/* ---------- boot ---------- */
function boot() {
  applyTheme();
  applySound();
  const tabs = $$('.tab');
  const order = ['home', 'plan', 'target', 'chart'];
  tabs.forEach(function (t, i) { $('.tab-ico', t).innerHTML = ICO[order[i]] || ''; });
  show('home');
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    window.__installPrompt = e;
  });
  document.addEventListener('visibilitychange', function () {
    document.body.classList.toggle('doc-hidden', document.visibilityState !== 'visible');
    if (document.visibilityState === 'visible' && !$('#session').hidden) requestWakeLock();
  });
}
boot();
