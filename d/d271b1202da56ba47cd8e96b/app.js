/* 세투 한·인 커뮤니티 — 제안용 시안. 순수 JS, 해시 라우팅, localStorage 저장. */
'use strict';

const LANGS = ['ko', 'en', 'hi'];
const LANG_LABEL = { ko: '한국어', en: 'English', hi: 'हिन्दी' };
const LOCALE = { ko: 'ko-KR', en: 'en-US', hi: 'hi-IN' };
const ROLES = ['visitor', 'member', 'admin'];
const STORE_KEY = 'setu-demo';
const CITIES = ['ansan', 'siheung', 'suwon', 'seoul', 'incheon', 'other'];
const EV_CATS = ['festival', 'education', 'meeting', 'ceremony', 'sports'];
const NT_CATS = ['general', 'dues', 'event', 'meeting'];

let db = load();
const ui = { mq: '', mf: 'all', pq: '', pf: 'all', pm: 'all', ef: 'upcoming', ec: 'all', nq: '', nc: 'all', edLang: 'ko', payMethod: 'card', lastPath: null };

/* ---------- 저장소 ---------- */
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE_KEY));
    if (s && s.v === SEED_VERSION) return s;
  } catch (e) { /* 손상 시 시드로 */ }
  return buildSeed();
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(db)); }

/* ---------- 유틸 ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function t(k, vars) {
  let s = (STR[db.ui.lang] || {})[k];
  if (s == null) s = STR.en[k];
  if (s == null) s = STR.ko[k];
  if (s == null) s = k;
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, n) => (vars[n] != null ? vars[n] : ''));
  return s;
}
function L(o) {
  if (!o) return '';
  if (typeof o === 'string') return o;
  return o[db.ui.lang] || o.en || o.ko || '';
}
function missingLang(o) { return o && typeof o === 'object' && !o[db.ui.lang]; }
function trCount(item, fields) {
  return LANGS.filter(l => fields.every(f => item[f] && String(item[f][l] || '').trim())).length;
}
function parseD(s) { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); }
function fd(s, opt) {
  if (!s) return '—';
  return new Intl.DateTimeFormat(LOCALE[db.ui.lang], opt || { year: 'numeric', month: 'short', day: 'numeric' }).format(parseD(s));
}
function fdw(s) { return fd(s, { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' }); }
function addDays(s, n) { const d = parseD(s); d.setDate(d.getDate() + n); return isoDate(d); }
/* 자격 기간은 '1년 = 365일'이 아니라 달력상 같은 날짜 (윤년에도 하루 어긋나지 않게). 2월 29일 → 2월 28일 */
function addYears(s, n) {
  const [y, m, d] = s.split('-').map(Number);
  const last = new Date(y + n, m, 0).getDate();
  return isoDate(new Date(y + n, m - 1, Math.min(d, last), 12));
}
function diffDays(a, b) { return Math.round((parseD(b) - parseD(a)) / 864e5); }
function won(n) { return db.ui.lang === 'ko' ? (n || 0).toLocaleString('ko-KR') + '원' : '₩' + (n || 0).toLocaleString('en-US'); }
function money(n) { return n ? won(n) : t('free'); }
function nl2p(s) { return esc(s).split(/\n\n+/).map(p => '<p>' + p.replace(/\n/g, '<br>') + '</p>').join(''); }
function initials(name) {
  const p = name.trim().split(/\s+/);
  return p.length > 1 ? (p[0][0] + p[1][0]).toUpperCase() : name.slice(0, 2);
}
function maskName(name) {
  return name.split(/\s+/).map(w => w.length <= 1 ? w : w[0] + '*'.repeat(Math.min(w.length - 1, 4))).join(' ');
}
function rand(n) { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)]; return s; }
function go(h) { if (location.hash === h) render(); else location.hash = h; }
function q() { return new URLSearchParams((location.hash.split('?')[1]) || ''); }

/* ---------- 도메인 ---------- */
const memberById = id => db.members.find(m => m.id === id);
const eventById = id => db.events.find(e => e.id === id);
const noticeById = id => db.notices.find(n => n.id === id);
const planById = id => db.plans.find(p => p.id === id) || db.plans[0];
function me() { return memberById(db.ui.meId) || db.members[0]; }

/* 결제 기록이 곧 회원 자격의 근거 — 납부 확인된 회비만 만료일을 연장한다.
   갱신 규칙(한 곳에서만 계산): 만료 전 납부 → 기존 만료일 + 1년, 만료 후 납부 → 납부일 + 1년 */
function renewFrom(exp, payDate) { return addYears(exp && exp > payDate ? exp : payDate, 1); }
function expiryOf(m) {
  let cur = null;
  db.payments.filter(p => p.memberId === m.id && p.type === 'dues' && p.status === 'paid')
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .forEach(p => { cur = renewFrom(cur, p.date); });
  return cur;
}
function statusOf(m) {
  if (m.withdrawn) return 'withdrawn';
  if (!m.approved) return 'pending';
  const e = expiryOf(m);
  if (!e) return 'unpaid';
  return e >= TODAY ? 'active' : 'expired';
}
const ST_TONE = { active: 'ok', pending: 'warn', unpaid: 'danger', expired: 'danger', withdrawn: 'muted' };
const PS_TONE = { paid: 'ok', pending: 'warn', refunded: 'muted' };
function badge(tone, text) { return '<span class="badge badge-' + tone + '">' + esc(text) + '</span>'; }
function stBadge(m) { const s = statusOf(m); return badge(ST_TONE[s], t('st_' + s)); }
function psBadge(p) { return badge(PS_TONE[p.status], t('ps_' + p.status)); }
function regsOf(eid) { return db.regs.filter(r => r.eventId === eid); }
function isRegistered(eid, mid) { return db.regs.some(r => r.eventId === eid && r.memberId === mid); }
function payLabel(p) {
  if (p.type === 'dues') return t('pay_dues') + ' · ' + L(planById(p.plan).name);
  const e = eventById(p.eventId);
  return t('pay_event') + ' · ' + (e ? L(e.title) : '—');
}
function trBadge(item, fields) {
  const n = trCount(item, fields);
  return badge(n === 3 ? 'ok' : 'warn', t('tr_count', { n }));
}

/* ---------- 알림 ---------- */
function toast(msg, tone) {
  const el = document.createElement('div');
  el.className = 'toast' + (tone ? ' toast-' + tone : '');
  el.setAttribute('role', 'status');
  el.innerHTML = ICON.check + '<span>' + esc(msg) + '</span>';
  $('#toasts').appendChild(el);
  setTimeout(() => el.classList.add('out'), 2600);
  setTimeout(() => el.remove(), 3000);
}
function openModal(html) {
  $('#modal-body').innerHTML = html;
  $('#modal').hidden = false;
  document.body.classList.add('noscroll');
  const f = $('#modal-body input, #modal-body select, #modal-body button');
  if (f) f.focus();
}
function closeModal() { $('#modal').hidden = true; document.body.classList.remove('noscroll'); }

/* ---------- 아이콘 (인라인 SVG) ---------- */
const sv = p => '<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
const ICON = {
  check: sv('<path d="M20 6 9 17l-5-5"/>'),
  globe: sv('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
  cal: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
  pin: sv('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>'),
  card: sv('<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>'),
  doc: sv('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  shield: sv('<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>'),
  bell: sv('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>'),
  home: sv('<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>'),
  chart: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  gear: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
  search: sv('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  plus: sv('<path d="M12 5v14M5 12h14"/>'),
  arrow: sv('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  back: sv('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  print: sv('<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'),
  download: sv('<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>'),
  reset: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
  lock: sv('<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'),
  info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  x: sv('<path d="M6 6l12 12M18 6 6 18"/>'),
  edit: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>'),
  trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  star: sv('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>')
};

/* ---------- 일러스트 (외부 이미지 대신 인라인 SVG 문양) ---------- */
const ART_PAL = {
  festival: ['#f6e7cf', '#d0812c', '#a24a2a', '#f0c27a'],
  education: ['#e2e8f2', '#2f3f73', '#6f87b9', '#b9c7e3'],
  meeting: ['#e9e5f1', '#4f4384', '#9a8cc8', '#cfc6e6'],
  ceremony: ['#f3e6df', '#9d4d38', '#d99a66', '#efd0b5'],
  sports: ['#deece2', '#2c7350', '#86bd9c', '#c3e0cd']
};
function art(cat, seed) {
  const c = ART_PAL[cat] || ART_PAL.festival;
  const s = (seed || 'x').split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const cx = 250 + (s % 90), cy = 110;
  let g = '';
  if (cat === 'festival' || cat === 'ceremony') {
    for (let r = 3; r >= 1; r--) {
      const n = 8 + r * 4;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360;
        g += '<ellipse cx="' + cx + '" cy="' + (cy - r * 26) + '" rx="' + (6 + r * 3) + '" ry="' + (14 + r * 6) + '" fill="' + c[r % 2 ? 1 : 3] + '" opacity="' + (0.35 + r * 0.15) + '" transform="rotate(' + a + ' ' + cx + ' ' + cy + ')"/>';
      }
    }
    g += '<circle cx="' + cx + '" cy="' + cy + '" r="22" fill="' + c[2] + '"/><circle cx="' + cx + '" cy="' + cy + '" r="9" fill="' + c[3] + '"/>';
    for (let i = 0; i < 5; i++) g += '<circle cx="' + (40 + i * 34) + '" cy="190" r="5" fill="' + c[1] + '" opacity=".7"/><path d="M' + (40 + i * 34) + ' 172 q4 8 0 13 q-4 -5 0 -13z" fill="' + c[3] + '"/>';
  } else if (cat === 'education') {
    for (let i = 0; i < 5; i++) g += '<rect x="' + (cx - 90 + i * 8) + '" y="' + (150 - i * 22) + '" width="' + (150 - i * 10) + '" height="18" rx="3" fill="' + c[i % 2 ? 2 : 1] + '" opacity="' + (0.55 + i * 0.09) + '"/>';
    for (let i = 0; i < 6; i++) g += '<path d="M30 ' + (40 + i * 26) + ' h' + (90 + (s * (i + 1)) % 60) + '" stroke="' + c[3] + '" stroke-width="6" stroke-linecap="round"/>';
  } else if (cat === 'meeting') {
    for (let row = 0; row < 3; row++) for (let i = 0; i < 9; i++) g += '<circle cx="' + (60 + i * 36 + row * 12) + '" cy="' + (120 + row * 32) + '" r="' + (10 - row) + '" fill="' + c[row === 0 ? 1 : 2] + '" opacity="' + (0.9 - row * 0.2) + '"/>';
    g += '<rect x="' + (cx - 60) + '" y="40" width="120" height="44" rx="8" fill="' + c[3] + '"/><rect x="' + (cx - 40) + '" y="54" width="80" height="6" rx="3" fill="' + c[1] + '"/><rect x="' + (cx - 30) + '" y="66" width="60" height="6" rx="3" fill="' + c[2] + '"/>';
  } else {
    g += '<ellipse cx="' + cx + '" cy="230" rx="260" ry="120" fill="' + c[3] + '"/><ellipse cx="' + cx + '" cy="230" rx="170" ry="70" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>';
    g += '<rect x="' + (cx - 8) + '" y="120" width="16" height="60" rx="3" fill="' + c[1] + '"/><circle cx="' + (cx + 60) + '" cy="70" r="16" fill="' + c[2] + '"/><path d="M' + (cx + 50) + ' 62 q10 8 20 0" stroke="#fff" stroke-width="2" fill="none"/>';
  }
  return '<svg class="art" viewBox="0 0 400 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="220" fill="' + c[0] + '"/>' + g + '</svg>';
}
function logo(size) {
  return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="var(--primary)"/><path d="M7 27c4-9 22-9 26 0" stroke="#f0c27a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M11 27v-4M16 27v-6.5M20 27v-7M24 27v-6.5M29 27v-4" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M6 29h28" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></svg>';
}
function heroArt() {
  return '<svg class="hero-art" viewBox="0 0 420 300" aria-hidden="true">' +
    '<circle cx="210" cy="150" r="140" fill="#fff" opacity=".06"/><circle cx="210" cy="150" r="96" fill="#fff" opacity=".06"/>' +
    '<path d="M40 220c40-120 300-120 340 0" stroke="#f0c27a" stroke-width="10" fill="none" stroke-linecap="round"/>' +
    '<path d="M70 220c34-86 246-86 280 0" stroke="#8fb3d9" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>' +
    '<path d="M100 220c28-54 192-54 220 0" stroke="#e7a1a1" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>' +
    [80, 125, 170, 210, 250, 295, 340].map((x, i) => '<path d="M' + x + ' 220v-' + [22, 52, 70, 76, 70, 52, 22][i] + '" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"/>').join('') +
    '<path d="M20 226h380" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
    '<text x="70" y="84" font-size="22" fill="#fff" opacity=".9" font-weight="700">한</text><text x="196" y="52" font-size="22" fill="#fff" opacity=".9" font-weight="700">A</text><text x="320" y="84" font-size="22" fill="#fff" opacity=".9" font-weight="700">अ</text>' +
    '</svg>';
}

/* ---------- 상단 바 ---------- */
function renderTop() {
  const r = db.ui.role;
  $('#topbar').innerHTML =
    '<div class="top-inner">' +
    '<span class="demo-flag">' + esc(t('demo_notice')) + '</span>' +
    '<div class="role-tabs" role="tablist" aria-label="' + esc(t('view_as_label')) + '">' +
    ROLES.map(x => '<button role="tab" aria-selected="' + (x === r) + '" class="role-tab' + (x === r ? ' on' : '') + '" data-act="role" data-v="' + x + '">' + esc(t('view_' + x)) + '</button>').join('') +
    '</div>' +
    '<label class="role-sel">' + ICON.users + '<select data-change="role" aria-label="' + esc(t('view_as_label')) + '">' +
    ROLES.map(x => '<option value="' + x + '"' + (x === r ? ' selected' : '') + '>' + esc(t('role_' + x)) + '</option>').join('') + '</select></label>' +
    '<div class="top-tools">' +
    '<label class="lang-sel">' + ICON.globe + '<span class="sr">' + esc(t('language')) + '</span><select data-change="lang" aria-label="' + esc(t('language')) + '">' +
    LANGS.map(l => '<option value="' + l + '"' + (l === db.ui.lang ? ' selected' : '') + '>' + LANG_LABEL[l] + '</option>').join('') + '</select></label>' +
    '<button class="btn btn-ghost btn-sm" data-act="guide">' + ICON.info + '<span class="hide-sm">' + esc(t('guide')) + '</span></button>' +
    '<button class="btn btn-ghost btn-sm" data-act="reset">' + ICON.reset + '<span>' + esc(t('reset')) + '</span></button>' +
    '</div></div>';
}

/* ---------- 레이아웃 ---------- */
function siteHeader(path) {
  const r = db.ui.role;
  const items = [['#/', 'nav_home', /^\/$/], ['#/about', 'nav_about', /^\/about/], ['#/events', 'nav_events', /^\/events/], ['#/notices', 'nav_notices', /^\/notices/], ['#/verify', 'nav_verify', /^\/verify/]];
  let cta = '';
  if (r === 'visitor') cta = '<a class="btn btn-accent btn-sm" href="#/join">' + esc(t('nav_join')) + '</a>';
  if (r === 'member') cta = '<a class="btn btn-primary btn-sm" href="#/member/home"><span class="avatar avatar-xs">' + esc(initials(me().name)) + '</span>' + esc(t('nav_mypage')) + '</a>';
  if (r === 'admin') cta = '<a class="btn btn-primary btn-sm" href="#/admin/dashboard">' + ICON.gear + esc(t('nav_admin')) + '</a>';
  return '<header class="site-header"><div class="wrap head-row">' +
    '<a class="brand" href="#/">' + logo(36) + '<span><b>' + esc(L(db.org.name)) + '</b><small>' + esc(db.org.short) + '</small></span></a>' +
    '<nav class="site-nav" aria-label="main">' + items.map(([h, k, re]) => '<a href="' + h + '"' + (re.test(path) ? ' class="on" aria-current="page"' : '') + '>' + esc(t(k)) + '</a>').join('') + '</nav>' +
    '<div class="head-cta">' + cta + '</div></div></header>';
}
function siteFooter() {
  return '<footer class="site-footer"><div class="wrap foot-row"><div class="brand">' + logo(28) + '<span><b>' + esc(L(db.org.name)) + '</b><small>' + esc(t('foot_note')) + '</small></span></div>' +
    '<div class="foot-langs">' + LANGS.map(l => '<button class="link" data-act="setlang" data-v="' + l + '">' + LANG_LABEL[l] + '</button>').join(' · ') + '</div></div></footer>';
}
function adminShell(path, inner) {
  const items = [['#/admin/dashboard', 'ad_dashboard', 'chart'], ['#/admin/members', 'ad_members', 'users'], ['#/admin/payments', 'ad_payments', 'card'], ['#/admin/events', 'ad_events', 'cal'], ['#/admin/notices', 'ad_notices', 'bell'], ['#/admin/settings', 'ad_settings', 'gear']];
  const pend = db.members.filter(m => statusOf(m) === 'pending').length;
  return '<div class="admin">' +
    '<aside class="side"><a class="brand side-brand" href="#/admin/dashboard">' + logo(32) + '<span><b>' + esc(db.org.short) + ' Admin</b><small>' + esc(t('ad_sub')) + '</small></span></a>' +
    '<nav class="side-nav">' + items.map(([h, k, ic]) => '<a href="' + h + '"' + (path.indexOf(h.slice(1)) === 0 ? ' class="on" aria-current="page"' : '') + '>' + ICON[ic] + '<span>' + esc(t(k)) + '</span>' + (k === 'ad_members' && pend ? '<em class="count">' + pend + '</em>' : '') + '</a>').join('') +
    '<a href="#/" class="side-site">' + ICON.home + '<span>' + esc(t('ad_view_site')) + '</span></a></nav></aside>' +
    '<div class="admin-main">' + inner + '</div></div>';
}
function pageHead(title, sub, actions) {
  return '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + esc(sub) + '</p>' : '') + '</div>' + (actions ? '<div class="page-actions">' + actions + '</div>' : '') + '</div>';
}
function empty(icon, title, sub, action) {
  return '<div class="empty">' + '<div class="empty-ic">' + ICON[icon] + '</div><b>' + esc(title) + '</b>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + (action || '') + '</div>';
}
function fallbackNote(o) { return missingLang(o) ? '<p class="fallback-note">' + ICON.globe + esc(t('tr_fallback')) + '</p>' : ''; }

/* ---------- 시연 가이드 ---------- */
function guideCard() {
  if (!db.ui.guide) return '';
  const reqs = [
    ['단체 소개: 단체 정보 안내', '#/about', 'scr_about'],
    ['행사: 행사 안내', '#/events', 'scr_events'],
    ['공지사항: 공지 안내', '#/notices', 'scr_notices'],
    ['회원: 회원 관리 시스템', '#/admin/members?role=admin', 'scr_members'],
    ['회원 증명서: 회원 증명서 기능', '#/member/certificate?role=member', 'scr_cert'],
    ['온라인 결제: 온라인 결제 시스템 연동', '#/member/pay?role=member', 'scr_pay'],
    ['결제 기록: 결제 기록 관리', '#/admin/payments?role=admin', 'scr_payments'],
    ['운영 관리: 회원·결제·행사·공지 등 사이트 운영 관리', '#/admin/dashboard?role=admin', 'scr_dash'],
    ['다국어: 힌디어·영어·한국어 3개 언어 지원', '#/?lang=hi', 'scr_lang'],
    ['보안: SSL·HTTPS 적용, 웹사이트 보안', '#/admin/settings?role=admin', 'scr_security'],
    ['SEO: 검색 노출 설정', '#/admin/settings?role=admin', 'scr_seo'],
    ['사용 환경: PC·모바일 반응형 웹', '#/', 'scr_responsive']
  ];
  return '<section class="guide card"><div class="guide-head"><div><span class="eyebrow">' + esc(t('guide_eyebrow')) + '</span><h2>' + esc(t('guide_title')) + '</h2></div>' +
    '<button class="icon-btn" data-act="guide-close" aria-label="' + esc(t('close')) + '">' + ICON.x + '</button></div>' +
    '<div class="guide-grid"><ol class="steps">' + [1, 2, 3, 4, 5].map(i => '<li><span class="step-n">' + i + '</span><div>' + esc(t('g' + i)) + '</div></li>').join('') + '</ol>' +
    /* 대응표는 PC 에서 펼친 채, 모바일에서는 접힌 채 시작 (첫 화면이 가이드로 꽉 차지 않게) */
    '<details class="req req-fold"' + (window.matchMedia('(max-width: 720px)').matches ? '' : ' open') + '><summary>' + esc(t('req_title')) + ' (' + reqs.length + ')</summary>' + (db.ui.lang !== 'ko' ? '<p class="req-note">' + esc(t('req_note')) + '</p>' : '') + '<table class="tbl tbl-compact"><thead><tr><th>' + esc(t('req_col_req')) + '</th><th>' + esc(t('req_col_screen')) + '</th></tr></thead><tbody>' +
    reqs.map(([r, h, k], i) => '<tr><td data-label="' + esc(t('req_col_req')) + '"' + (db.ui.lang !== 'ko' ? ' title="' + esc(t('req_tr_' + i)) + '"' : '') + '><span lang="ko">' + esc(r) + '</span>' +
      (db.ui.lang !== 'ko' ? '<span class="req-tr">' + esc(t('req_tr_' + i)) + '</span>' : '') + '</td><td data-label="' + esc(t('req_col_screen')) + '"><a class="link" href="' + h + '">' + esc(t(k)) + ' ' + ICON.arrow + '</a></td></tr>').join('') +
    '</tbody></table></details></div></section>';
}

/* ---------- 공개 화면 ---------- */
function eventCard(e) {
  const n = regsOf(e.id).length, left = e.capacity - n, past = e.date < TODAY;
  return '<a class="ev-card card" href="#/events/' + e.id + '">' + '<div class="ev-art">' + art(e.cat, e.id) +
    '<span class="ev-date"><b>' + fd(e.date, { day: 'numeric' }) + '</b><small>' + fd(e.date, { month: 'short' }) + '</small></span></div>' +
    '<div class="ev-body"><div class="row-gap">' + badge('soft', t('ec_' + e.cat)) + (past ? badge('muted', t('ev_ended')) : left <= 0 ? badge('danger', t('ev_full')) : left <= 5 ? badge('warn', t('ev_seats_left', { n: left })) : '') + '</div>' +
    '<h3>' + esc(L(e.title)) + '</h3>' +
    '<p class="meta">' + ICON.clock + fdw(e.date) + ' ' + esc(e.time) + '</p><p class="meta">' + ICON.pin + esc(L(e.place)) + '</p>' +
    '<p class="meta-strong">' + esc(money(e.fee)) + '</p>' +
    (missingLang(e.title) ? '<span class="tr-hint">' + ICON.globe + esc(t('tr_hint')) + '</span>' : '') + '</div></a>';
}
function noticeRow(n) {
  return '<a class="nt-row" href="#/notices/' + n.id + '">' + (n.pinned ? badge('accent', t('nt_pinned')) : badge('soft', t('nc_' + n.cat))) +
    '<span class="nt-title">' + esc(L(n.title)) + (missingLang(n.title) ? ' <span class="tr-hint">' + ICON.globe + 'EN</span>' : '') + '</span><span class="nt-date">' + fd(n.date) + '</span></a>';
}
function publicEvents() { return db.events.filter(e => e.status === 'published'); }
function publicNotices() { return db.notices.filter(n => n.status === 'published').sort((a, b) => (b.pinned - a.pinned) || (a.date < b.date ? 1 : -1)); }

function vHome() {
  const up = publicEvents().filter(e => e.date >= TODAY).sort((a, b) => (a.date < b.date ? -1 : 1)).slice(0, 3);
  const active = db.members.filter(m => statusOf(m) === 'active').length;
  return '<div class="wrap">' + guideCard() + '</div>' +
    '<section class="hero"><div class="wrap hero-row"><div class="hero-copy"><span class="eyebrow light">' + esc(t('hero_eyebrow')) + '</span>' +
    '<h1>' + esc(t('hero_title')) + '</h1><p>' + esc(L(db.org.tagline)) + '</p>' +
    '<div class="row-gap">' + (db.ui.role === 'member' ? '<a class="btn btn-accent" href="#/member/home">' + esc(t('nav_mypage')) + '</a>' : '<a class="btn btn-accent" href="#/join">' + esc(t('hero_cta_join')) + '</a>') +
    '<a class="btn btn-onhero" href="#/events">' + esc(t('hero_cta_events')) + '</a></div>' +
    '<div class="hero-stats"><div><b>' + active + '</b><span>' + esc(t('stat_members')) + '</span></div><div><b>' + publicEvents().filter(e => e.date >= TODAY).length + '</b><span>' + esc(t('stat_events')) + '</span></div><div><b>3</b><span>' + esc(t('stat_langs')) + '</span></div></div></div>' +
    heroArt() + '</div></section>' +
    '<div class="wrap section"><div class="quick">' +
    [['#/join', 'users', 'qk_join', 'qk_join_d'], ['#/member/pay?role=member', 'card', 'qk_pay', 'qk_pay_d'], ['#/member/certificate?role=member', 'doc', 'qk_cert', 'qk_cert_d'], ['#/verify', 'shield', 'qk_verify', 'qk_verify_d']]
      .map(([h, ic, a, b]) => '<a class="quick-item card" href="' + h + '"><span class="quick-ic">' + ICON[ic] + '</span><span><b>' + esc(t(a)) + '</b><small>' + esc(t(b)) + '</small></span></a>').join('') + '</div></div>' +
    '<div class="wrap section"><div class="sec-head"><h2>' + esc(t('home_upcoming')) + '</h2><a class="link" href="#/events">' + esc(t('see_all')) + ' ' + ICON.arrow + '</a></div>' +
    (up.length ? '<div class="grid-3">' + up.map(eventCard).join('') + '</div>' : empty('cal', t('ev_empty'))) + '</div>' +
    '<div class="wrap section two-col"><div><div class="sec-head"><h2>' + esc(t('home_notices')) + '</h2><a class="link" href="#/notices">' + esc(t('see_all')) + ' ' + ICON.arrow + '</a></div>' +
    /* 홈 미리보기는 현재 언어로 번역된 글을 먼저 (번역 빠진 글은 공지 목록에서 대체 표시와 함께 본다) */
    '<div class="card nt-list">' + publicNotices().map((n, i) => ({ n, i, miss: missingLang(n.title) ? 1 : 0 })).sort((a, b) => a.miss - b.miss || a.i - b.i).slice(0, 5).map(x => noticeRow(x.n)).join('') + '</div></div>' +
    '<div class="card join-cta"><h2>' + esc(t('home_member_title')) + '</h2><p class="muted">' + esc(t('home_member_sub')) + '</p>' +
    '<ul class="plan-mini">' + db.plans.map(p => '<li><span>' + esc(L(p.name)) + '<small>' + esc(L(p.desc)) + '</small></span><b>' + esc(money(p.amount)) + '<small>' + esc(t('per_year')) + '</small></b></li>').join('') + '</ul>' +
    '<a class="btn btn-primary btn-block" href="#/join">' + esc(t('hero_cta_join')) + '</a></div></div>';
}

function vAbout() {
  const o = db.org;
  return '<div class="wrap section"><div class="about-hero card">' + art('ceremony', 'about') + '<div class="about-copy"><span class="eyebrow">' + esc(t('nav_about')) + '</span><h1>' + esc(L(o.name)) + '</h1><p>' + esc(L(o.mission)) + '</p></div></div>' +
    '<div class="grid-2 section"><div class="card pad"><h2>' + esc(t('ab_history')) + '</h2><ol class="timeline">' + o.history.map(h => '<li><b>' + esc(h.year) + '</b><span>' + esc(L(h.text)) + '</span></li>').join('') + '</ol></div>' +
    '<div class="card pad"><h2>' + esc(t('ab_benefits')) + '</h2><ul class="checks">' + o.benefits.map(b => '<li>' + ICON.check + '<span>' + esc(L(b)) + '</span></li>').join('') + '</ul>' +
    '<a class="btn btn-primary" href="#/join">' + esc(t('hero_cta_join')) + '</a></div></div>' +
    '<div class="card pad section"><h2>' + esc(t('ab_board')) + '</h2><div class="board">' + o.board.map(b => '<div class="person"><span class="avatar">' + esc(initials(b.name)) + '</span><b>' + esc(b.name) + '</b><small>' + esc(L(b.role)) + '</small></div>').join('') + '</div></div>' +
    '<div class="card pad section"><h2>' + esc(t('ab_plans')) + '</h2><div class="grid-3">' + db.plans.map(p => '<div class="plan-box"><b>' + esc(L(p.name)) + '</b><span class="plan-price">' + esc(money(p.amount)) + '<small>' + esc(t('per_year')) + '</small></span><small class="muted">' + esc(L(p.desc)) + '</small></div>').join('') + '</div></div></div>';
}

function vEvents() {
  return '<div class="wrap section">' + pageHead(t('nav_events'), t('ev_sub')) +
    '<div class="filters"><div class="seg">' + ['upcoming', 'past', 'all'].map(f => '<button class="' + (ui.ef === f ? 'on' : '') + '" data-act="ef" data-v="' + f + '">' + esc(t('ev_' + f)) + '</button>').join('') + '</div>' +
    '<div class="chips">' + ['all'].concat(EV_CATS).map(c => '<button class="chip' + (ui.ec === c ? ' on' : '') + '" data-act="ec" data-v="' + c + '">' + esc(c === 'all' ? t('all') : t('ec_' + c)) + '</button>').join('') + '</div></div>' +
    '<div id="ev-list">' + eventsList() + '</div></div>';
}
function eventsList() {
  let list = publicEvents();
  if (ui.ef === 'upcoming') list = list.filter(e => e.date >= TODAY).sort((a, b) => (a.date < b.date ? -1 : 1));
  else list = list.filter(e => ui.ef === 'all' || e.date < TODAY).sort((a, b) => (a.date < b.date ? 1 : -1));
  if (ui.ec !== 'all') list = list.filter(e => e.cat === ui.ec);
  return list.length ? '<div class="grid-3">' + list.map(eventCard).join('') + '</div>' : empty('cal', t('ev_empty'), t('ev_empty_d'));
}

function vEvent(id) {
  const e = eventById(id);
  if (!e || (e.status !== 'published' && db.ui.role !== 'admin')) return notFound();
  const n = regsOf(e.id).length, left = Math.max(0, e.capacity - n), past = e.date < TODAY, r = db.ui.role;
  let action;
  if (past) action = '<button class="btn btn-block" disabled>' + esc(t('ev_ended')) + '</button>';
  else if (r === 'member') {
    const mine = isRegistered(e.id, me().id);
    const reg = mine && db.regs.find(x => x.eventId === e.id && x.memberId === me().id);
    const rp = reg && reg.paymentId && db.payments.find(p => p.id === reg.paymentId);
    if (mine) action = '<div class="notice-ok">' + ICON.check + esc(t('ev_registered')) + '</div>' +
      (rp ? '<div class="reg-paid"><b>' + esc(t('ev_paid_line', { amount: money(rp.amount), date: fd(rp.date) })) + '</b><span>' + esc(t('pm_' + rp.method)) + ' · <span class="mono">' + esc(rp.ref) + '</span></span></div>' +
        '<a class="btn btn-ghost btn-block" href="#/member/receipt/' + rp.id + '">' + ICON.doc + esc(t('py_receipt')) + '</a>' : '') +
      '<a class="btn btn-ghost btn-block" href="#/member/home">' + ICON.cal + esc(t('ev_see_mine')) + '</a><button class="btn btn-ghost btn-block" data-act="unreg" data-id="' + e.id + '">' + esc(t('ev_cancel_reg')) + '</button>';
    else if (left <= 0) action = '<button class="btn btn-block" disabled>' + esc(t('ev_full')) + '</button>';
    else if (e.fee > 0) action = '<a class="btn btn-primary btn-block" href="#/member/pay?event=' + e.id + '">' + esc(t('ev_pay_register', { amount: money(e.fee) })) + '</a>';
    else action = '<button class="btn btn-primary btn-block" data-act="reg" data-id="' + e.id + '">' + esc(t('ev_register')) + '</button>';
  } else if (r === 'admin') action = '<a class="btn btn-primary btn-block" href="#/admin/events/' + e.id + '">' + ICON.edit + esc(t('edit')) + '</a>';
  else action = '<p class="muted small">' + esc(t('ev_need_member')) + '</p><a class="btn btn-accent btn-block" href="#/join">' + esc(t('nav_join')) + '</a><button class="btn btn-ghost btn-block" data-act="role" data-v="member" data-stay="1">' + esc(t('view_member')) + '</button>';
  return '<div class="wrap section"><a class="back" href="#/events">' + ICON.back + esc(t('nav_events')) + '</a>' +
    '<div class="detail-grid"><article class="card detail"><div class="detail-art">' + art(e.cat, e.id) + '</div><div class="pad">' +
    '<div class="row-gap">' + badge('soft', t('ec_' + e.cat)) + (e.status === 'draft' ? badge('warn', t('draft')) : '') + '</div>' +
    '<h1>' + esc(L(e.title)) + '</h1>' + fallbackNote(e.title) + '<div class="prose">' + nl2p(L(e.desc)) + '</div></div></article>' +
    '<aside class="card pad side-box"><dl class="dl">' +
    '<dt>' + ICON.cal + esc(t('ev_date')) + '</dt><dd>' + fdw(e.date) + ' ' + esc(e.time) + '</dd>' +
    '<dt>' + ICON.pin + esc(t('ev_place')) + '</dt><dd>' + esc(L(e.place)) + '</dd>' +
    '<dt>' + ICON.card + esc(t('ev_fee')) + '</dt><dd>' + esc(money(e.fee)) + '</dd>' +
    '<dt>' + ICON.users + esc(t('ev_capacity')) + '</dt><dd>' + esc(t('ev_cap_val', { n, cap: e.capacity })) + '</dd></dl>' +
    '<div class="meter"><span style="width:' + Math.min(100, Math.round(n / e.capacity * 100)) + '%"></span></div>' +
    '<div class="stack">' + action + '</div></aside></div></div>';
}

function vNotices() {
  return '<div class="wrap section narrow">' + pageHead(t('nav_notices'), t('nt_sub')) +
    '<div class="filters"><label class="search">' + ICON.search + '<input type="search" data-input="nq" value="' + esc(ui.nq) + '" placeholder="' + esc(t('nt_search_ph')) + '" aria-label="' + esc(t('search')) + '"></label>' +
    '<div class="chips">' + ['all'].concat(NT_CATS).map(c => '<button class="chip' + (ui.nc === c ? ' on' : '') + '" data-act="nc" data-v="' + c + '">' + esc(c === 'all' ? t('all') : t('nc_' + c)) + '</button>').join('') + '</div></div>' +
    '<div id="nt-list">' + noticesList() + '</div></div>';
}
function noticesList() {
  const qq = ui.nq.trim().toLowerCase();
  const list = publicNotices().filter(n => (ui.nc === 'all' || n.cat === ui.nc) && (!qq || (L(n.title) + ' ' + L(n.body)).toLowerCase().includes(qq)));
  return list.length ? '<div class="card nt-list">' + list.map(noticeRow).join('') + '</div>' : empty('bell', t('nt_empty'), t('nt_empty_d'));
}
function vNotice(id) {
  const n = noticeById(id);
  if (!n || (n.status !== 'published' && db.ui.role !== 'admin')) return notFound();
  n.views = (n.views || 0) + 1; save();
  const list = publicNotices(), i = list.indexOf(n);
  const prev = list[i + 1], next = list[i - 1];
  return '<div class="wrap section narrow"><a class="back" href="#/notices">' + ICON.back + esc(t('nav_notices')) + '</a>' +
    '<article class="card pad notice-detail"><div class="row-gap">' + (n.pinned ? badge('accent', t('nt_pinned')) : '') + badge('soft', t('nc_' + n.cat)) + '</div>' +
    '<h1>' + esc(L(n.title)) + '</h1><p class="muted small">' + fd(n.date) + ' · ' + esc(t('nt_views', { n: n.views })) + '</p>' + fallbackNote(n.title) +
    '<div class="prose">' + nl2p(L(n.body)) + '</div>' +
    (db.ui.role === 'admin' ? '<a class="btn btn-ghost btn-sm" href="#/admin/notices/' + n.id + '">' + ICON.edit + esc(t('edit')) + '</a>' : '') + '</article>' +
    '<div class="prevnext">' + (prev ? '<a class="card" href="#/notices/' + prev.id + '"><small>' + esc(t('prev')) + '</small>' + esc(L(prev.title)) + '</a>' : '<span></span>') +
    (next ? '<a class="card right" href="#/notices/' + next.id + '"><small>' + esc(t('next')) + '</small>' + esc(L(next.title)) + '</a>' : '<span></span>') + '</div></div>';
}

function vJoin() {
  const sel = q().get('plan') || 'regular';
  return '<div class="wrap section narrow">' + pageHead(t('jn_title'), t('jn_sub')) +
    '<div class="steps-line">' + ['step_join', 'step_pay', 'step_approve', 'step_cert'].map((k, i) => '<span class="' + (i === 0 ? 'on' : '') + '"><em>' + (i + 1) + '</em>' + esc(t(k)) + '</span>').join('') + '</div>' +
    '<form class="card pad form" data-form="join" novalidate>' +
    '<div class="field"><label for="jn-name">' + esc(t('jn_name')) + ' <i>*</i></label><input id="jn-name" name="name" required maxlength="40" autocomplete="off" placeholder="' + esc(t('jn_name_ph')) + '"><small class="err" hidden>' + esc(t('jn_name_err')) + '</small></div>' +
    '<div class="field-row"><div class="field"><label for="jn-city">' + esc(t('jn_city')) + '</label><select id="jn-city" name="city">' + CITIES.map(c => '<option value="' + c + '">' + esc(t('city_' + c)) + '</option>').join('') + '</select></div>' +
    '<div class="field"><label for="jn-lang">' + esc(t('jn_lang')) + '</label><select id="jn-lang" name="lang">' + LANGS.map(l => '<option value="' + l + '"' + (l === db.ui.lang ? ' selected' : '') + '>' + LANG_LABEL[l] + '</option>').join('') + '</select></div></div>' +
    '<fieldset class="field"><legend>' + esc(t('jn_plan')) + '</legend><div class="plan-pick">' + db.plans.map(p => '<label class="plan-opt"><input type="radio" name="plan" value="' + p.id + '"' + (p.id === sel ? ' checked' : '') + '><span><b>' + esc(L(p.name)) + '</b><small>' + esc(L(p.desc)) + '</small><em>' + esc(money(p.amount)) + ' ' + esc(t('per_year')) + '</em></span></label>').join('') + '</div></fieldset>' +
    '<div class="privacy">' + ICON.lock + '<span>' + esc(t('jn_privacy_note')) + '</span></div>' +
    '<label class="check"><input type="checkbox" name="agree" required><span>' + esc(t('jn_agree')) + '</span></label><small class="err err-agree" hidden>' + esc(t('jn_agree_err')) + '</small>' +
    '<button class="btn btn-primary btn-block" type="submit">' + esc(t('jn_submit')) + '</button></form></div>';
}

function vVerify() {
  const no = (q().get('no') || '').trim().toUpperCase();
  let result = '';
  if (no) {
    const c = db.certs.find(x => x.no === no || x.code === no);
    if (!c) result = '<div class="verify-res bad">' + ICON.x + '<div><b>' + esc(t('vf_invalid')) + '</b><p>' + esc(t('vf_invalid_d')) + '</p></div></div>';
    else {
      const m = memberById(c.memberId), st = m ? statusOf(m) : 'withdrawn';
      result = '<div class="verify-res ' + (st === 'active' ? 'good' : 'warn') + '">' + (st === 'active' ? ICON.shield : ICON.info) + '<div><b>' + esc(t(st === 'active' ? 'vf_valid' : 'vf_valid_inactive')) + '</b>' +
        '<dl class="dl dl-inline"><dt>' + esc(t('ct_no')) + '</dt><dd>' + esc(c.no) + '</dd><dt>' + esc(t('member')) + '</dt><dd>' + esc(m ? maskName(m.name) : '—') + '</dd>' +
        '<dt>' + esc(t('ct_issued')) + '</dt><dd>' + fd(c.issuedAt) + '</dd><dt>' + esc(t('vf_now')) + '</dt><dd>' + (m ? stBadge(m) : '—') + '</dd></dl></div></div>';
    }
  }
  const sample = db.certs[db.certs.length - 1];
  return '<div class="wrap section narrow">' + pageHead(t('vf_title'), t('vf_sub')) +
    '<form class="card pad verify-form" data-form="verify"><label class="search big">' + ICON.search + '<input name="no" value="' + esc(no) + '" placeholder="' + esc(t('vf_ph')) + '" aria-label="' + esc(t('ct_no')) + '" autocomplete="off"></label><button class="btn btn-primary" type="submit">' + esc(t('vf_btn')) + '</button></form>' +
    (sample ? '<p class="muted small">' + esc(t('vf_try')) + ' <button class="link" data-act="vf-sample" data-v="' + esc(sample.no) + '">' + esc(sample.no) + '</button></p>' : '') +
    result + '</div>';
}

/* ---------- 회원 화면 ---------- */
function memberSwitch() {
  return '<label class="mini-sel">' + esc(t('mh_switch')) + ' <select data-change="me">' + db.members.filter(m => !m.withdrawn && (!m.gen || m.id === db.ui.meId)).map(m => '<option value="' + m.id + '"' + (m.id === db.ui.meId ? ' selected' : '') + '>' + esc(m.name) + ' · ' + esc(t('st_' + statusOf(m))) + '</option>').join('') + '</select></label>';
}
function vMemberHome() {
  const m = me(), st = statusOf(m), exp = expiryOf(m), plan = planById(m.plan);
  const pays = db.payments.filter(p => p.memberId === m.id).sort((a, b) => (a.date < b.date ? 1 : -1));
  const myRegs = db.regs.filter(r => r.memberId === m.id).map(r => eventById(r.eventId)).filter(Boolean).sort((a, b) => (a.date < b.date ? 1 : -1));
  const hasPaid = pays.some(p => p.type === 'dues' && p.status === 'paid');
  const hasPend = pays.some(p => p.type === 'dues' && p.status === 'pending');
  const stepState = [true, hasPaid, m.approved, st === 'active' && db.certs.some(c => c.memberId === m.id)];
  const soon = exp && st === 'active' && diffDays(TODAY, exp) <= 30;
  return '<div class="wrap section">' + pageHead(t('mh_title'), t('mh_hello', { name: m.name }), memberSwitch()) +
    '<div class="grid-2 mh-top"><div class="member-card st-' + st + '"><div class="mc-top">' + logo(30) + '<span>' + esc(L(db.org.name)) + '</span></div>' +
    '<div class="mc-name">' + esc(m.name) + '</div><div class="mc-no">' + esc(m.no) + '</div>' +
    '<div class="mc-foot"><span><small>' + esc(t('plan')) + '</small>' + esc(L(plan.name)) + '</span><span><small>' + esc(t('mh_expiry')) + '</small>' + (exp ? fd(exp) : '—') + '</span><span>' + stBadge(m) + '</span></div></div>' +
    '<div class="card pad"><h2 class="h3">' + esc(t('mh_status')) + '</h2><p class="muted">' + esc(t('sd_' + st)) + (hasPend ? ' ' + t('mh_pending_pay') : '') + '</p>' +
    (soon ? '<div class="notice-warn">' + ICON.bell + esc(t('mh_soon', { n: diffDays(TODAY, exp) })) + '</div>' : '') +
    '<div class="steps-line">' + ['step_join', 'step_pay', 'step_approve', 'step_cert'].map((k, i) => '<span class="' + (stepState[i] ? 'done' : '') + '"><em>' + (stepState[i] ? ICON.check : i + 1) + '</em>' + esc(t(k)) + '</span>').join('') + '</div>' +
    '<div class="row-gap">' + (st === 'active' && !soon ? '<a class="btn btn-ghost" href="#/member/pay">' + ICON.card + esc(t('mh_renew')) + '</a>' : hasPend ? '' : '<a class="btn btn-accent" href="#/member/pay">' + ICON.card + esc(t(st === 'active' ? 'mh_renew' : 'mh_pay')) + '</a>') +
    '<a class="btn ' + (st === 'active' ? 'btn-primary' : 'btn-ghost') + '" href="#/member/certificate">' + ICON.doc + esc(t('mh_cert')) + '</a></div></div></div>' +
    '<div class="grid-2 section"><div><h2 class="h3">' + esc(t('mh_history')) + '</h2>' +
    (pays.length ? '<div class="card list">' + pays.map(p => '<a class="list-row" href="#/member/receipt/' + p.id + '"><span class="list-ic">' + ICON.card + '</span><span class="grow"><b>' + esc(payLabel(p)) + '</b><small>' + fd(p.date) + ' · ' + esc(t('pm_' + p.method)) + '</small></span><span class="right"><b>' + esc(money(p.amount)) + '</b>' + psBadge(p) + '</span></a>').join('') + '</div>' : empty('card', t('mh_no_pay'), t('mh_no_pay_d'), '<a class="btn btn-primary btn-sm" href="#/member/pay">' + esc(t('mh_pay')) + '</a>')) + '</div>' +
    '<div><h2 class="h3">' + esc(t('mh_events')) + '</h2>' +
    (myRegs.length ? '<div class="card list">' + myRegs.map(e => '<a class="list-row" href="#/events/' + e.id + '"><span class="list-ic">' + ICON.cal + '</span><span class="grow"><b>' + esc(L(e.title)) + '</b><small>' + fdw(e.date) + ' ' + esc(e.time) + (e.fee ? ' · ' + esc(t('ev_paid_short', { amount: money(e.fee) })) : '') + '</small></span>' + (e.date < TODAY ? badge('muted', t('ev_ended')) : badge('ok', t('ev_registered_s'))) + '</a>').join('') + '</div>' : empty('cal', t('mh_no_ev'), '', '<a class="btn btn-ghost btn-sm" href="#/events">' + esc(t('hero_cta_events')) + '</a>')) + '</div></div></div>';
}

function vPay() {
  const m = me(), eid = q().get('event');
  const e = eid ? eventById(eid) : null;
  const plan = planById(ui.payPlan || m.plan);
  const amount = e ? e.fee : plan.amount;
  const title = e ? L(e.title) : t('pay_dues') + ' · ' + L(plan.name);
  if (e && isRegistered(e.id, m.id)) return '<div class="wrap section narrow">' + empty('check', t('ev_registered'), '', '<a class="btn btn-primary" href="#/events/' + e.id + '">' + esc(t('back')) + '</a>') + '</div>';
  const pm = ui.payMethod;
  const exp = expiryOf(m);
  const newExp = !e ? renewFrom(exp, TODAY) : null;
  return '<div class="wrap section narrow">' + '<a class="back" href="' + (e ? '#/events/' + e.id : '#/member/home') + '">' + ICON.back + esc(t('back')) + '</a>' + pageHead(t('py_title')) +
    '<div class="testmode">' + ICON.info + esc(t('py_testmode')) + '</div>' +
    '<div class="pay-grid"><form class="card pad form" data-form="pay">' +
    (!e ? '<fieldset class="field"><legend>' + esc(t('jn_plan')) + '</legend><div class="plan-pick">' + db.plans.map(p => '<label class="plan-opt"><input type="radio" name="plan" value="' + p.id + '"' + (p.id === plan.id ? ' checked' : '') + ' data-change="payplan"><span><b>' + esc(L(p.name)) + '</b><em>' + esc(money(p.amount)) + '</em></span></label>').join('') + '</div></fieldset>' : '') +
    '<fieldset class="field"><legend>' + esc(t('py_method')) + '</legend><div class="seg seg-block">' + ['card', 'easy', 'transfer'].map(x => '<button type="button" class="' + (pm === x ? 'on' : '') + '" data-act="pm" data-v="' + x + '">' + esc(t('pm_' + x)) + '</button>').join('') + '</div></fieldset>' +
    (pm === 'card' ? '<div class="field"><label>' + esc(t('py_card_no')) + '</label><input value="4000 1234 5678 9010" inputmode="numeric" readonly></div><div class="field-row"><div class="field"><label>' + esc(t('py_exp')) + '</label><input value="12 / 29" readonly></div><div class="field"><label>CVC</label><input value="•••" readonly></div></div>'
      : pm === 'easy' ? '<div class="easy-box">' + ['py_easy_a', 'py_easy_b', 'py_easy_c'].map((k, i) => '<label class="plan-opt"><input type="radio" name="easy"' + (i === 0 ? ' checked' : '') + '><span><b>' + esc(t(k)) + '</b></span></label>').join('') + '</div>'
        : '<div class="notice-warn">' + ICON.info + esc(t('py_transfer_info')) + '</div><dl class="dl dl-inline"><dt>' + esc(t('py_bank')) + '</dt><dd>' + esc(t('py_bank_v')) + '</dd><dt>' + esc(t('py_depositor')) + '</dt><dd>' + esc(m.name) + '</dd></dl>') +
    '<button class="btn btn-primary btn-block btn-lg" type="submit" id="pay-btn">' + esc(t(pm === 'transfer' ? 'py_transfer_btn' : 'py_pay_btn', { amount: money(amount) })) + '</button></form>' +
    '<aside class="card pad summary"><h2 class="h3">' + esc(t('py_summary')) + '</h2><dl class="dl"><dt>' + esc(t('py_item')) + '</dt><dd id="py-item">' + esc(title) + '</dd><dt>' + esc(t('member')) + '</dt><dd>' + esc(m.name) + ' · ' + esc(m.no) + '</dd>' +
    (newExp ? '<dt>' + esc(t('py_cur_exp')) + '</dt><dd>' + (exp ? fd(exp) : '—') + '</dd><dt>' + esc(t('py_new_exp')) + '</dt><dd>' + fd(newExp) + '</dd>' : '') + '</dl>' +
    (newExp ? '<p class="muted small">' + esc(t(exp && exp > TODAY ? 'py_rule_extend' : 'py_rule_new')) + '</p>' : '') +
    '<div class="sum-total"><span>' + esc(t('amount')) + '</span><b id="py-amount">' + esc(money(amount)) + '</b></div>' +
    '<p class="muted small">' + esc(t(e ? 'py_linked_event' : 'py_linked')) + '</p></aside></div></div>';
}

function vReceipt(id) {
  const p = db.payments.find(x => x.id === id);
  if (!p || (p.memberId !== me().id)) return notFound();
  const m = memberById(p.memberId);
  const fresh = q().get('new') === '1';
  return '<div class="wrap section narrow">' + (fresh ? '<div class="pay-done ' + (p.status === 'paid' ? 'ok' : 'warn') + '"><span class="big-ic">' + (p.status === 'paid' ? ICON.check : ICON.clock) + '</span><h1>' + esc(t(p.status === 'paid' ? 'py_done_title' : 'py_done_pending')) + '</h1><p class="muted">' + esc(t(p.status === 'paid' ? 'py_done_sub' : 'py_done_pending_sub')) + '</p></div>' : pageHead(t('py_receipt'))) +
    '<div class="card pad receipt"><div class="rc-head">' + logo(30) + '<b>' + esc(L(db.org.name)) + '</b>' + psBadge(p) + '</div><dl class="dl">' +
    '<dt>' + esc(t('py_ref')) + '</dt><dd class="mono">' + esc(p.ref) + '</dd><dt>' + esc(t('py_item')) + '</dt><dd>' + esc(payLabel(p)) + '</dd><dt>' + esc(t('member')) + '</dt><dd>' + esc(m.name) + ' · ' + esc(m.no) + '</dd>' +
    '<dt>' + esc(t('date')) + '</dt><dd>' + fd(p.date) + '</dd><dt>' + esc(t('method')) + '</dt><dd>' + esc(t('pm_' + p.method)) + '</dd></dl>' +
    '<div class="sum-total"><span>' + esc(t('amount')) + '</span><b>' + esc(money(p.amount)) + '</b></div></div>' +
    '<div class="row-gap center no-print"><button class="btn btn-ghost" data-act="print">' + ICON.print + esc(t('print')) + '</button><a class="btn btn-primary" href="#/member/home">' + esc(t('py_to_mypage')) + '</a>' +
    (p.type === 'dues' && statusOf(m) === 'active' ? '<a class="btn btn-accent" href="#/member/certificate">' + esc(t('mh_cert')) + '</a>' : '') +
    (p.eventId ? '<a class="btn btn-ghost" href="#/events/' + p.eventId + '">' + esc(t('py_to_event')) + '</a>' : '') + '</div>' +
    (p.eventId && p.status === 'paid' && isRegistered(p.eventId, m.id) ? '<p class="notice-ok receipt" style="margin-top:16px">' + ICON.check + esc(t('py_reg_added', { title: L(eventById(p.eventId).title) })) + '</p>' : '') + '</div>';
}

function certDoc(c, m, as) {
  const lang = as || c.lang;
  const T = k => STR[lang][k] || STR.en[k];
  const plan = planById(m.plan);
  const exp = expiryOf(m);
  const fmt = s => new Intl.DateTimeFormat(LOCALE[lang], { year: 'numeric', month: 'long', day: 'numeric' }).format(parseD(s));
  return '<div class="cert" lang="' + lang + '"><div class="cert-border"><div class="cert-top">' + logo(44) + '<div><b>' + esc(db.org.name[lang]) + '</b><small>' + esc(db.org.name.en) + '</small></div></div>' +
    '<h2 class="cert-title">' + esc(T('ct_heading')) + '</h2><p class="cert-sub">' + esc(T('ct_heading_sub')) + '</p>' +
    '<table class="cert-tbl"><tr><th>' + esc(T('ct_f_name')) + '</th><td>' + esc(m.name) + '</td></tr><tr><th>' + esc(T('ct_f_no')) + '</th><td>' + esc(m.no) + '</td></tr>' +
    '<tr><th>' + esc(T('ct_f_plan')) + '</th><td>' + esc(plan.name[lang]) + '</td></tr><tr><th>' + esc(T('ct_f_since')) + '</th><td>' + fmt(m.joinedAt) + '</td></tr>' +
    '<tr><th>' + esc(T('ct_f_valid')) + '</th><td>' + (exp ? fmt(exp) : '—') + '</td></tr><tr><th>' + esc(T('ct_f_purpose')) + '</th><td>' + esc(T('purpose_' + c.purpose)) + '</td></tr></table>' +
    '<p class="cert-body">' + esc(T('ct_body')) + '</p><p class="cert-date">' + fmt(c.issuedAt) + '</p>' +
    '<div class="cert-sign"><span>' + esc(T('ct_sign')) + '</span><svg class="seal" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="36" fill="none" stroke="#b5452f" stroke-width="3"/><circle cx="40" cy="40" r="28" fill="none" stroke="#b5452f" stroke-width="1.5"/><text x="40" y="37" text-anchor="middle" font-size="11" font-weight="700" fill="#b5452f">SETU</text><text x="40" y="51" text-anchor="middle" font-size="8" fill="#b5452f">OFFICIAL</text></svg></div>' +
    '<div class="cert-foot"><span>' + esc(T('ct_no')) + ' <b class="mono">' + esc(c.no) + '</b></span><span>' + esc(T('ct_code')) + ' <b class="mono">' + esc(c.code) + '</b></span><span>' + esc(T('ct_verify_note')) + '</span></div>' +
    '<div class="cert-demo">' + esc(T('ct_demo')) + '</div></div></div>';
}
/* 발급된 증명서 문서 — A4 인쇄 미리보기 + 언어별 사본(같은 번호) */
function certPreview(c, m) {
  const pl = LANGS.includes(q().get('pl')) ? q().get('pl') : c.lang;
  const base = '#/member/certificate?no=' + c.no + '&pl=';
  return '<div class="paper-bar no-print"><div><h2 class="h3" style="margin:0">' + esc(t('ct_doc_title')) + '</h2><small class="muted">' + esc(t('ct_doc_sub', { lang: LANG_LABEL[c.lang] })) + '</small></div>' +
    '<div class="seg" role="tablist" aria-label="' + esc(t('ct_lang')) + '">' + LANGS.map(l => '<button type="button" class="' + (l === pl ? 'on' : '') + '" data-act="go" data-v="' + base + l + '">' + LANG_LABEL[l] + '</button>').join('') + '</div></div>' +
    '<div class="paper cert-wrap">' + certDoc(c, m, pl) + '<p class="paper-cap">' + esc(t('ct_paper_cap')) + '</p></div>' +
    '<div class="row-gap center no-print"><button class="btn btn-primary" data-act="print">' + ICON.print + esc(t('print')) + '</button><button class="btn btn-ghost" data-act="print">' + ICON.download + esc(t('ct_pdf')) + '</button><a class="btn btn-ghost" href="#/verify?no=' + c.no + '">' + ICON.shield + esc(t('ct_check')) + '</a></div>';
}
function vCert() {
  const m = me(), st = statusOf(m);
  const mine = db.certs.filter(c => c.memberId === m.id).sort((a, b) => (a.issuedAt < b.issuedAt ? 1 : -1));
  const showNo = q().get('no');
  const cur = mine.find(c => c.no === showNo) || mine[0];
  let main;
  if (st !== 'active') {
    main = empty('doc', t('ct_not_active'), t('ct_na_' + st), st === 'pending' ? '<a class="btn btn-ghost btn-sm" href="#/member/home">' + esc(t('nav_mypage')) + '</a>' : '<a class="btn btn-accent btn-sm" href="#/member/pay">' + esc(t('mh_pay')) + '</a>');
  } else {
    main = '<form class="card pad form cert-form no-print" data-form="cert"><div class="field-row"><div class="field"><label for="ct-p">' + esc(t('ct_purpose')) + '</label><select id="ct-p" name="purpose">' + ['general', 'submit', 'event'].map(p => '<option value="' + p + '">' + esc(t('purpose_' + p)) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="ct-l">' + esc(t('ct_lang')) + '</label><select id="ct-l" name="lang">' + LANGS.map(l => '<option value="' + l + '"' + (l === db.ui.lang ? ' selected' : '') + '>' + LANG_LABEL[l] + '</option>').join('') + '</select></div></div>' +
      '<button class="btn btn-primary" type="submit">' + ICON.doc + esc(t('ct_issue')) + '</button></form>';
  }
  return '<div class="wrap section">' + pageHead(t('ct_title'), t('ct_sub'), memberSwitch()) + '<div class="cert-layout"><div>' + main +
    (cur ? certPreview(cur, m) : '') + '</div>' +
    '<aside class="no-print"><h2 class="h3">' + esc(t('ct_list')) + '</h2>' + (mine.length ? '<div class="card list">' + mine.map(c => '<a class="list-row' + (cur && c.no === cur.no ? ' on' : '') + '" href="#/member/certificate?no=' + c.no + '"><span class="list-ic">' + ICON.doc + '</span><span class="grow"><b class="mono">' + esc(c.no) + '</b><small>' + fd(c.issuedAt) + ' · ' + LANG_LABEL[c.lang] + ' · ' + esc(t('purpose_' + c.purpose)) + '</small></span></a>').join('') + '</div>' : empty('doc', t('ct_none'))) + '</aside></div></div>';
}

/* ---------- 관리자 ---------- */
function vAdminDash() {
  const ms = db.members.map(m => ({ m, s: statusOf(m) }));
  const cnt = s => ms.filter(x => x.s === s).length;
  const monthKey = TODAY.slice(0, 7);
  const paid = db.payments.filter(p => p.status === 'paid');
  const monthRev = paid.filter(p => p.date.slice(0, 7) === monthKey).reduce((a, p) => a + p.amount, 0);
  const up = db.events.filter(e => e.date >= TODAY && e.status === 'published').sort((a, b) => (a.date < b.date ? -1 : 1));
  const expiring = ms.filter(x => x.s === 'active' && diffDays(TODAY, expiryOf(x.m)) <= 30);
  const pendingPay = db.payments.filter(p => p.status === 'pending');
  const untrans = db.events.filter(e => trCount(e, ['title', 'desc']) < 3).map(e => ({ kind: 'event', id: e.id, title: L(e.title) }))
    .concat(db.notices.filter(n => trCount(n, ['title', 'body']) < 3).map(n => ({ kind: 'notice', id: n.id, title: L(n.title) })));
  /* KPI 라벨은 회원 관리 필터와 같은 용어(st_*)를 쓰고, 누르면 그 필터로 이동한다 */
  const kpis = [['users', t('kpi_total'), db.members.filter(m => !m.withdrawn).length, '', 'all'], ['check', t('st_active'), cnt('active'), 'ok', 'active'], ['clock', t('st_pending'), cnt('pending'), 'warn', 'pending'],
    ['bell', t('st_expired') + ' · ' + t('st_unpaid'), cnt('expired') + cnt('unpaid'), 'danger', 'expired', cnt('expired') + ' + ' + cnt('unpaid')], ['card', t('kpi_month_rev'), won(monthRev), ''], ['cal', t('kpi_upcoming'), up.length, '']];
  // 월별 수납 (최근 12개월)
  const months = [];
  const base = parseD(TODAY); base.setDate(1);
  for (let i = 11; i >= 0; i--) { const d = new Date(base.getFullYear(), base.getMonth() - i, 1, 12); months.push(isoDate(d).slice(0, 7)); }
  const sums = months.map(k => ({ k, dues: paid.filter(p => p.type === 'dues' && p.date.slice(0, 7) === k).reduce((a, p) => a + p.amount, 0), ev: paid.filter(p => p.type === 'event' && p.date.slice(0, 7) === k).reduce((a, p) => a + p.amount, 0) }));
  /* y축 눈금: 만원 단위로 1·2·5×10ⁿ 간격 → 0/50/100 처럼 떨어지는 숫자 */
  const peak = Math.max(10, ...sums.map(s => (s.dues + s.ev) / 10000));
  const raw = peak / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), nr = raw / mag;
  const step = (nr <= 1 ? 1 : nr <= 2 ? 2 : nr <= 2.5 ? 2.5 : nr <= 5 ? 5 : 10) * mag;
  const ticks = Math.ceil(peak / step), max = ticks * step * 10000;
  const W = 600, H = 200, bw = 30, gap = (W - 40 - bw * 12) / 11;
  const yv = v => H - 24 - (v / max) * (H - 44);
  let bars = '';
  for (let i = 0; i <= ticks; i++) { const v = i * step, y = yv(v * 10000); bars += '<line x1="34" x2="' + W + '" y1="' + y + '" y2="' + y + '" class="grid-l"/><text x="30" y="' + (y + 4) + '" text-anchor="end" class="ax">' + v.toLocaleString('en-US') + '</text>'; }
  sums.forEach((s, i) => {
    const x = 40 + i * (bw + gap), yd = yv(s.dues), ye = yv(s.dues + s.ev);
    bars += '<g><title>' + s.k + ' · ' + won(s.dues + s.ev) + '</title>' +
      (s.dues ? '<rect x="' + x + '" y="' + yd + '" width="' + bw + '" height="' + (H - 24 - yd) + '" rx="3" class="bar-d"/>' : '') +
      (s.ev ? '<rect x="' + x + '" y="' + ye + '" width="' + bw + '" height="' + (yd - ye - 1) + '" rx="3" class="bar-e"/>' : '') +
      '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle" class="ax">' + Number(s.k.slice(5)) + '</text></g>';
  });
  const todo = (icon, title, list, render) => '<div class="card pad todo"><h3>' + ICON[icon] + esc(title) + ' <em class="count">' + list.length + '</em></h3>' + (list.length ? '<ul>' + list.slice(0, 4).map(render).join('') + '</ul>' : '<p class="muted small">' + esc(t('todo_none')) + '</p>') + '</div>';
  return pageHead(t('ad_dashboard'), t('dash_sub', { date: fdw(TODAY) })) +
    '<div class="kpis">' + kpis.map(([ic, k, v, tone, mf, sub]) => (mf ? '<a href="#/admin/members" data-act="kpi-mf" data-v="' + mf + '"' : '<div') + ' class="kpi card' + (tone ? ' kpi-' + tone : '') + '"><span class="kpi-ic">' + ICON[ic] + '</span><small>' + esc(k) + '</small><b>' + esc(v) + '</b>' + (sub ? '<span class="kpi-sub">' + esc(sub) + '</span>' : '') + (mf ? '</a>' : '</div>')).join('') + '</div>' +
    '<div class="dash-grid"><div class="dash-left"><div class="card pad"><h2 class="h3">' + esc(t('chart_title')) + '</h2><div class="legend legend-row"><span><i class="lg-d"></i>' + esc(t('pay_dues')) + '</span><span><i class="lg-e"></i>' + esc(t('pay_event')) + '</span></div>' +
    '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(t('chart_title')) + '">' + bars + '</svg><p class="muted small">' + esc(t('chart_unit')) + '</p></div>' +
    '<div class="card"><div class="sec-head pad" style="padding-bottom:0"><h2 class="h3">' + esc(t('ad_payments')) + '</h2><a class="link small" href="#/admin/payments">' + esc(t('see_all')) + ' ' + ICON.arrow + '</a></div><div class="list">' +
    db.payments.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : (a.id < b.id ? 1 : -1))).slice(0, 5).map(p => { const m = memberById(p.memberId); return '<div class="list-row"><span class="list-ic">' + ICON.card + '</span><span class="grow"><b>' + esc(m ? m.name : '—') + '</b><small>' + esc(payLabel(p)) + ' · ' + fd(p.date) + '</small></span><span class="right"><b>' + esc(money(p.amount)) + '</b>' + psBadge(p) + '</span></div>'; }).join('') + '</div></div>' +
    '<div class="card"><div class="sec-head pad" style="padding-bottom:0"><h2 class="h3">' + esc(t('kpi_upcoming')) + '</h2><a class="link small" href="#/admin/events">' + esc(t('see_all')) + ' ' + ICON.arrow + '</a></div><div class="list">' +
    up.slice(0, 4).map(e => { const n = regsOf(e.id).length; return '<a class="list-row" href="#/admin/events/' + e.id + '"><span class="list-ic">' + ICON.cal + '</span><span class="grow"><b>' + esc(L(e.title)) + '</b><small>' + fdw(e.date) + ' ' + esc(e.time) + '</small></span><span class="right"><b>' + n + ' / ' + e.capacity + '</b><small>' + esc(money(e.fee)) + '</small></span></a>'; }).join('') + '</div></div></div>' +
    '<div class="todos">' +
    todo('users', t('todo_approve'), ms.filter(x => x.s === 'pending'), x => '<li><span>' + esc(x.m.name) + ' <small>' + fd(x.m.joinedAt) + '</small></span><button class="btn btn-primary btn-xs" data-act="approve" data-id="' + x.m.id + '">' + esc(t('approve')) + '</button></li>') +
    todo('card', t('todo_transfer'), pendingPay, p => '<li><span>' + esc(memberById(p.memberId).name) + ' <small>' + esc(money(p.amount)) + '</small></span><button class="btn btn-primary btn-xs" data-act="confirm-pay" data-id="' + p.id + '">' + esc(t('confirm_payment')) + '</button></li>') +
    todo('bell', t('todo_expiring'), expiring, x => '<li><span>' + esc(x.m.name) + ' <small>' + fd(expiryOf(x.m)) + '</small></span><button class="btn btn-ghost btn-xs" data-act="mem-detail" data-id="' + x.m.id + '">' + esc(t('details')) + '</button></li>') +
    todo('globe', t('todo_translate'), untrans, u => '<li><span>' + esc(u.title) + '</span><a class="btn btn-ghost btn-xs" href="#/admin/' + (u.kind === 'event' ? 'events' : 'notices') + '/' + u.id + '">' + esc(t('edit')) + '</a></li>') +
    '</div></div>';
}

function vAdminMembers() {
  const fs = ['all', 'active', 'pending', 'unpaid', 'expired', 'withdrawn'];
  return pageHead(t('ad_members'), t('am_sub'), '<button class="btn btn-ghost btn-sm" data-act="csv-members">' + ICON.download + esc(t('export_csv')) + '</button>') +
    '<div class="filters"><label class="search">' + ICON.search + '<input type="search" data-input="mq" value="' + esc(ui.mq) + '" placeholder="' + esc(t('am_search_ph')) + '" aria-label="' + esc(t('search')) + '"></label>' +
    '<div class="chips">' + fs.map(f => '<button class="chip' + (ui.mf === f ? ' on' : '') + '" data-act="mf" data-v="' + f + '">' + esc(f === 'all' ? t('all') : t('st_' + f)) + ' <em>' + (f === 'all' ? db.members.length : db.members.filter(m => statusOf(m) === f).length) + '</em></button>').join('') + '</div></div>' +
    '<div id="m-list">' + membersList() + '</div>';
}
const PAGE = 15;
function moreRow(total, lim, key) {
  return total > lim ? '<div class="more-row"><button class="btn btn-ghost btn-sm" data-act="more" data-v="' + key + '">' + esc(t('more_n', { n: total - lim })) + '</button></div>' : '';
}
function membersList() {
  const qq = ui.mq.trim().toLowerCase();
  let list = db.members.filter(m => (ui.mf === 'all' || statusOf(m) === ui.mf) && (!qq || (m.name + ' ' + m.no).toLowerCase().includes(qq)))
    .sort((a, b) => (a.joinedAt < b.joinedAt ? 1 : -1));
  if (!list.length) return empty('users', t('am_empty'), t('am_empty_d'));
  const total = list.length, lim = ui.mLimit || PAGE;
  list = list.slice(0, lim);
  return '<div class="sum-bar"><span>' + esc(t('am_count', { n: total })) + '</span><span></span></div><div class="card"><table class="tbl tbl-cards"><thead><tr><th>' + esc(t('member')) + '</th><th>' + esc(t('plan')) + '</th><th>' + esc(t('jn_city')) + '</th><th>' + esc(t('mh_expiry')) + '</th><th>' + esc(t('status')) + '</th><th class="right">' + esc(t('actions')) + '</th></tr></thead><tbody>' +
    list.map(m => {
      const st = statusOf(m), exp = expiryOf(m);
      return '<tr><td data-label="' + esc(t('member')) + '"><div class="who"><span class="avatar avatar-sm">' + esc(initials(m.name)) + '</span><span><b>' + esc(m.name) + '</b><small class="mono">' + esc(m.no) + '</small></span></div></td>' +
        '<td data-label="' + esc(t('plan')) + '">' + esc(L(planById(m.plan).name)) + '</td><td data-label="' + esc(t('jn_city')) + '">' + esc(t('city_' + m.city)) + '</td>' +
        '<td data-label="' + esc(t('mh_expiry')) + '">' + (exp ? fd(exp) : '—') + '</td><td data-label="' + esc(t('status')) + '">' + stBadge(m) + '</td>' +
        '<td class="right actions">' + (st === 'pending' ? '<button class="btn btn-primary btn-xs" data-act="approve" data-id="' + m.id + '">' + esc(t('approve')) + '</button>' : '') + '<button class="btn btn-ghost btn-xs" data-act="mem-detail" data-id="' + m.id + '">' + esc(t('details')) + '</button></td></tr>';
    }).join('') + '</tbody></table>' + moreRow(total, lim, 'mLimit') + '</div>';
}
function memberDetail(id) {
  const m = memberById(id);
  const pays = db.payments.filter(p => p.memberId === id).sort((a, b) => (a.date < b.date ? 1 : -1));
  const cs = db.certs.filter(c => c.memberId === id);
  const rs = db.regs.filter(r => r.memberId === id);
  return '<div class="modal-head"><div class="who"><span class="avatar">' + esc(initials(m.name)) + '</span><span><b>' + esc(m.name) + '</b><small class="mono">' + esc(m.no) + '</small></span></div>' + stBadge(m) + '</div>' +
    '<form class="form" data-form="member" data-id="' + id + '"><div class="field-row"><div class="field"><label>' + esc(t('jn_name')) + '</label><input name="name" value="' + esc(m.name) + '" required></div>' +
    '<div class="field"><label>' + esc(t('plan')) + '</label><select name="plan">' + db.plans.map(p => '<option value="' + p.id + '"' + (p.id === m.plan ? ' selected' : '') + '>' + esc(L(p.name)) + '</option>').join('') + '</select></div></div>' +
    '<div class="field-row"><div class="field"><label>' + esc(t('jn_city')) + '</label><select name="city">' + CITIES.map(c => '<option value="' + c + '"' + (c === m.city ? ' selected' : '') + '>' + esc(t('city_' + c)) + '</option>').join('') + '</select></div>' +
    '<div class="field"><label>' + esc(t('jn_lang')) + '</label><select name="lang">' + LANGS.map(l => '<option value="' + l + '"' + (l === m.lang ? ' selected' : '') + '>' + LANG_LABEL[l] + '</option>').join('') + '</select></div></div>' +
    '<div class="field"><label>' + esc(t('memo')) + '</label><textarea name="memo" rows="2" placeholder="' + esc(t('memo_ph')) + '">' + esc(m.memo) + '</textarea></div>' +
    '<dl class="dl dl-inline"><dt>' + esc(t('am_joined')) + '</dt><dd>' + fd(m.joinedAt) + '</dd><dt>' + esc(t('mh_expiry')) + '</dt><dd>' + fd(expiryOf(m)) + '</dd><dt>' + esc(t('am_certs')) + '</dt><dd>' + cs.length + '</dd><dt>' + esc(t('am_regs')) + '</dt><dd>' + rs.length + '</dd></dl>' +
    '<h3 class="h4">' + esc(t('mh_history')) + '</h3>' + (pays.length ? '<div class="list list-flat">' + pays.map(p => '<div class="list-row"><span class="grow"><b>' + esc(payLabel(p)) + '</b><small>' + fd(p.date) + ' · ' + esc(t('pm_' + p.method)) + '</small></span><span class="right"><b>' + esc(money(p.amount)) + '</b>' + psBadge(p) + '</span></div>').join('') + '</div>' : '<p class="muted small">' + esc(t('mh_no_pay')) + '</p>') +
    '<div class="modal-actions"><div class="row-gap">' + (m.approved ? '' : '<button type="button" class="btn btn-primary" data-act="approve" data-id="' + id + '" data-modal="1">' + esc(t('approve')) + '</button>') +
    '<button type="button" class="btn btn-ghost" data-act="manual-pay" data-id="' + id + '">' + ICON.plus + esc(t('manual_pay')) + '</button>' +
    (m.withdrawn ? '<button type="button" class="btn btn-ghost" data-act="restore" data-id="' + id + '">' + esc(t('restore')) + '</button>' : '<button type="button" class="btn btn-danger-ghost" data-act="withdraw" data-id="' + id + '">' + esc(t('withdraw')) + '</button>') + '</div>' +
    '<div class="row-gap"><button type="button" class="btn btn-ghost" data-act="close">' + esc(t('cancel')) + '</button><button class="btn btn-primary" type="submit">' + esc(t('save')) + '</button></div></div></form>';
}

function vAdminPayments() {
  return pageHead(t('ad_payments'), t('ap_sub'), '<button class="btn btn-ghost btn-sm" data-act="csv-pay">' + ICON.download + esc(t('export_csv')) + '</button><button class="btn btn-primary btn-sm" data-act="manual-pay">' + ICON.plus + esc(t('manual_pay')) + '</button>') +
    '<div class="filters"><label class="search">' + ICON.search + '<input type="search" data-input="pq" value="' + esc(ui.pq) + '" placeholder="' + esc(t('ap_search_ph')) + '" aria-label="' + esc(t('search')) + '"></label>' +
    '<div class="chips">' + ['all', 'paid', 'pending', 'refunded'].map(f => '<button class="chip' + (ui.pf === f ? ' on' : '') + '" data-act="pf" data-v="' + f + '">' + esc(f === 'all' ? t('all') : t('ps_' + f)) + '</button>').join('') + '</div>' +
    '<select class="sel-sm" data-change="pm-filter" aria-label="' + esc(t('method')) + '">' + ['all', 'card', 'easy', 'transfer'].map(x => '<option value="' + x + '"' + (ui.pm === x ? ' selected' : '') + '>' + esc(x === 'all' ? t('method') + ': ' + t('all') : t('pm_' + x)) + '</option>').join('') + '</select></div>' +
    '<div id="p-list">' + paymentsList() + '</div>';
}
function paymentsList() {
  const qq = ui.pq.trim().toLowerCase();
  const list = db.payments.filter(p => {
    const m = memberById(p.memberId);
    return (ui.pf === 'all' || p.status === ui.pf) && (ui.pm === 'all' || p.method === ui.pm) && (!qq || ((m ? m.name : '') + ' ' + p.ref + ' ' + payLabel(p)).toLowerCase().includes(qq));
  }).sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = list.filter(p => p.status === 'paid').reduce((a, p) => a + p.amount, 0);
  if (!list.length) return empty('card', t('ap_empty'), t('am_empty_d'));
  const all = list.length, lim = ui.pLimit || PAGE;
  return '<div class="sum-bar"><span>' + esc(t('ap_count', { n: list.length })) + '</span><span>' + esc(t('ap_total')) + ' <b>' + esc(won(total)) + '</b></span></div>' +
    '<div class="card"><table class="tbl tbl-cards tbl-pay"><thead><tr><th>' + esc(t('date')) + '</th><th>' + esc(t('member')) + '</th><th>' + esc(t('py_item')) + '</th><th>' + esc(t('method')) + '</th><th class="right">' + esc(t('amount')) + '</th><th>' + esc(t('status')) + '</th><th class="right">' + esc(t('actions')) + '</th></tr></thead><tbody>' +
    list.slice(0, lim).map(p => {
      const m = memberById(p.memberId);
      return '<tr><td class="c-date" data-label="' + esc(t('date')) + '">' + fd(p.date) + '<small class="mono block muted">' + esc(p.ref) + '</small></td><td data-label="' + esc(t('member')) + '"><b>' + esc(m ? m.name : '—') + '</b></td>' +
        '<td class="c-item" data-label="' + esc(t('py_item')) + '">' + esc(payLabel(p)) + '</td><td class="c-method" data-label="' + esc(t('method')) + '">' + esc(t('pm_' + p.method)) + '</td>' +
        '<td data-label="' + esc(t('amount')) + '" class="right num">' + esc(money(p.amount)) + '</td><td data-label="' + esc(t('status')) + '">' + psBadge(p) + '</td>' +
        '<td class="right actions">' + (p.status === 'pending' ? '<button class="btn btn-primary btn-xs" data-act="confirm-pay" data-id="' + p.id + '">' + esc(t('confirm_payment')) + '</button>' : '') +
        (p.status === 'paid' ? '<button class="btn btn-ghost btn-xs" data-act="refund" data-id="' + p.id + '">' + esc(t('refund')) + '</button>' : '') + '</td></tr>';
    }).join('') + '</tbody></table>' + moreRow(all, lim, 'pLimit') + '</div>';
}
function manualPayForm(mid) {
  return '<div class="modal-head"><b>' + esc(t('manual_pay')) + '</b></div><p class="muted small">' + esc(t('mp_desc')) + '</p>' +
    '<form class="form" data-form="manual-pay"><div class="field"><label>' + esc(t('member')) + '</label><select name="memberId">' + db.members.map(m => '<option value="' + m.id + '"' + (m.id === mid ? ' selected' : '') + '>' + esc(m.name) + ' · ' + esc(m.no) + '</option>').join('') + '</select></div>' +
    '<div class="field-row"><div class="field"><label>' + esc(t('plan')) + '</label><select name="plan">' + db.plans.map(p => '<option value="' + p.id + '">' + esc(L(p.name)) + ' · ' + esc(money(p.amount)) + '</option>').join('') + '</select></div>' +
    '<div class="field"><label>' + esc(t('date')) + '</label><input type="date" name="date" value="' + TODAY + '" max="' + TODAY + '" required></div></div>' +
    '<div class="field"><label>' + esc(t('method')) + '</label><select name="method"><option value="transfer">' + esc(t('pm_transfer')) + '</option><option value="card">' + esc(t('pm_card')) + '</option></select></div>' +
    '<div class="modal-actions"><span></span><div class="row-gap"><button type="button" class="btn btn-ghost" data-act="close">' + esc(t('cancel')) + '</button><button class="btn btn-primary" type="submit">' + esc(t('save')) + '</button></div></div></form>';
}

function vAdminEvents() {
  const list = db.events.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
  return pageHead(t('ad_events'), t('ae_sub'), '<a class="btn btn-primary btn-sm" href="#/admin/events/new">' + ICON.plus + esc(t('ae_new')) + '</a>') +
    (list.length ? '<div class="card"><table class="tbl tbl-cards"><thead><tr><th>' + esc(t('ev_date')) + '</th><th>' + esc(t('ed_title')) + '</th><th>' + esc(t('ev_capacity')) + '</th><th>' + esc(t('ev_fee')) + '</th><th>' + esc(t('tr_label')) + '</th><th>' + esc(t('status')) + '</th><th class="right">' + esc(t('actions')) + '</th></tr></thead><tbody>' +
      list.map(e => '<tr><td data-label="' + esc(t('ev_date')) + '">' + fd(e.date) + '</td><td data-label="' + esc(t('ed_title')) + '"><b>' + esc(L(e.title)) + '</b><small class="block muted">' + esc(t('ec_' + e.cat)) + '</small></td>' +
        '<td data-label="' + esc(t('ev_capacity')) + '">' + regsOf(e.id).length + ' / ' + e.capacity + '</td><td data-label="' + esc(t('ev_fee')) + '">' + esc(money(e.fee)) + '</td>' +
        '<td data-label="' + esc(t('tr_label')) + '">' + trBadge(e, ['title', 'desc', 'place']) + '</td><td data-label="' + esc(t('status')) + '">' + (e.status === 'published' ? (e.date < TODAY ? badge('muted', t('ev_ended')) : badge('ok', t('published'))) : badge('warn', t('draft'))) + '</td>' +
        '<td class="right actions"><button class="btn btn-ghost btn-xs" data-act="attendees" data-id="' + e.id + '">' + esc(t('ae_attendees')) + '</button><a class="btn btn-ghost btn-xs" href="#/admin/events/' + e.id + '">' + esc(t('edit')) + '</a></td></tr>').join('') +
      '</tbody></table></div>' : empty('cal', t('ev_empty'), '', '<a class="btn btn-primary btn-sm" href="#/admin/events/new">' + esc(t('ae_new')) + '</a>'));
}
function langTabs(item, fields) {
  return '<div class="lang-tabs" role="tablist">' + LANGS.map(l => {
    const ok = item && fields.every(f => item[f] && String(item[f][l] || '').trim());
    return '<button type="button" role="tab" aria-selected="' + (ui.edLang === l) + '" class="' + (ui.edLang === l ? 'on' : '') + '" data-act="edlang" data-v="' + l + '"><i class="dot ' + (ok ? 'dot-ok' : 'dot-warn') + '"></i>' + LANG_LABEL[l] + '</button>';
  }).join('') + '</div>';
}
function langFields(item, defs) {
  return LANGS.map(l => '<div class="lang-pane" data-lang="' + l + '"' + (ui.edLang === l ? '' : ' hidden') + '>' + defs.map(([f, label, type]) => {
    const v = item && item[f] ? item[f][l] || '' : '';
    const nm = f + '_' + l;
    return '<div class="field"><label for="' + nm + '">' + esc(t(label)) + ' <small class="muted">' + LANG_LABEL[l] + '</small>' + (l === 'ko' && f === 'title' ? ' <i>*</i>' : '') + '</label>' +
      (type === 'area' ? '<textarea id="' + nm + '" name="' + nm + '" rows="6" lang="' + l + '">' + esc(v) + '</textarea>' : '<input id="' + nm + '" name="' + nm + '" value="' + esc(v) + '" lang="' + l + '">') + '</div>';
  }).join('') + (l === 'hi' ? '<button type="button" class="btn btn-ghost btn-sm copy-lang" data-act="copy-lang" data-v="' + l + '">' + ICON.globe + esc(t('ed_copy_en')) + '</button>' : '') + '</div>').join('');
}
function vAdminEventEdit(id) {
  const isNew = id === 'new';
  const e = isNew ? null : eventById(id);
  if (!isNew && !e) return notFound();
  const v = e || { cat: 'festival', date: addDays(TODAY, 14), time: '18:00', capacity: 50, fee: 0, status: 'draft' };
  return '<a class="back" href="#/admin/events">' + ICON.back + esc(t('ad_events')) + '</a>' + pageHead(isNew ? t('ae_new') : t('ae_edit')) +
    '<form class="edit-grid" data-form="event" data-id="' + (isNew ? '' : e.id) + '"><div class="card pad form"><h3 class="h4">' + esc(t('ed_content')) + '</h3>' + langTabs(e, ['title', 'desc', 'place']) +
    langFields(e, [['title', 'ed_title'], ['desc', 'ed_desc', 'area'], ['place', 'ev_place']]) + '<p class="muted small">' + esc(t('ed_tr_note')) + '</p></div>' +
    '<div class="card pad form edit-side"><h3 class="h4">' + esc(t('ed_settings')) + '</h3><div class="field-row dt"><div class="field"><label for="ev-date">' + esc(t('ev_date')) + '</label><input id="ev-date" type="date" name="date" value="' + v.date + '" required></div><div class="field"><label for="ev-time">' + esc(t('ed_time')) + '</label><input id="ev-time" type="time" name="time" value="' + v.time + '" required></div></div>' +
    '<div class="field"><label>' + esc(t('ed_cat')) + '</label><select name="cat">' + EV_CATS.map(c => '<option value="' + c + '"' + (c === v.cat ? ' selected' : '') + '>' + esc(t('ec_' + c)) + '</option>').join('') + '</select></div>' +
    '<div class="field-row"><div class="field"><label>' + esc(t('ev_capacity')) + '</label><input type="number" name="capacity" min="1" max="2000" value="' + v.capacity + '" required></div><div class="field"><label>' + esc(t('ev_fee')) + ' (₩)</label><input type="number" name="fee" min="0" step="1000" value="' + v.fee + '" required></div></div>' +
    '<div class="field"><label>' + esc(t('status')) + '</label><div class="seg seg-block">' + ['published', 'draft'].map(s => '<label class="seg-radio"><input type="radio" name="status" value="' + s + '"' + (v.status === s ? ' checked' : '') + '><span>' + esc(t(s)) + '</span></label>').join('') + '</div></div>' +
    '<div class="stack"><button class="btn btn-primary btn-block" type="submit">' + esc(t('save')) + '</button>' + (isNew ? '' : '<a class="btn btn-ghost btn-block" href="#/events/' + e.id + '">' + esc(t('ed_preview')) + '</a><button type="button" class="btn btn-danger-ghost btn-block" data-act="del-event" data-id="' + e.id + '">' + ICON.trash + esc(t('delete')) + '</button>') + '</div></div></form>';
}

function vAdminNotices() {
  const list = db.notices.slice().sort((a, b) => (b.pinned - a.pinned) || (a.date < b.date ? 1 : -1));
  return pageHead(t('ad_notices'), t('an_sub'), '<a class="btn btn-primary btn-sm" href="#/admin/notices/new">' + ICON.plus + esc(t('an_new')) + '</a>') +
    (list.length ? '<div class="card"><table class="tbl tbl-cards"><thead><tr><th>' + esc(t('date')) + '</th><th>' + esc(t('ed_title')) + '</th><th>' + esc(t('ed_cat')) + '</th><th>' + esc(t('tr_label')) + '</th><th>' + esc(t('an_views')) + '</th><th>' + esc(t('status')) + '</th><th class="right">' + esc(t('actions')) + '</th></tr></thead><tbody>' +
      list.map(n => '<tr><td data-label="' + esc(t('date')) + '">' + fd(n.date) + '</td><td data-label="' + esc(t('ed_title')) + '">' + (n.pinned ? badge('accent', t('nt_pinned')) + ' ' : '') + '<b>' + esc(L(n.title)) + '</b></td>' +
        '<td data-label="' + esc(t('ed_cat')) + '">' + esc(t('nc_' + n.cat)) + '</td><td data-label="' + esc(t('tr_label')) + '">' + trBadge(n, ['title', 'body']) + '</td><td data-label="' + esc(t('an_views')) + '">' + (n.views || 0) + '</td>' +
        '<td data-label="' + esc(t('status')) + '">' + (n.status === 'published' ? badge('ok', t('published')) : badge('warn', t('draft'))) + '</td>' +
        '<td class="right actions"><button class="btn btn-ghost btn-xs" data-act="pin" data-id="' + n.id + '">' + esc(t(n.pinned ? 'an_unpin' : 'an_pin')) + '</button><a class="btn btn-ghost btn-xs" href="#/admin/notices/' + n.id + '">' + esc(t('edit')) + '</a></td></tr>').join('') +
      '</tbody></table></div>' : empty('bell', t('nt_empty'), '', '<a class="btn btn-primary btn-sm" href="#/admin/notices/new">' + esc(t('an_new')) + '</a>'));
}
function vAdminNoticeEdit(id) {
  const isNew = id === 'new';
  const n = isNew ? null : noticeById(id);
  if (!isNew && !n) return notFound();
  const v = n || { cat: 'general', pinned: false, status: 'published' };
  return '<a class="back" href="#/admin/notices">' + ICON.back + esc(t('ad_notices')) + '</a>' + pageHead(isNew ? t('an_new') : t('an_edit')) +
    '<form class="edit-grid" data-form="notice" data-id="' + (isNew ? '' : n.id) + '"><div class="card pad form"><h3 class="h4">' + esc(t('ed_content')) + '</h3>' + langTabs(n, ['title', 'body']) +
    langFields(n, [['title', 'ed_title'], ['body', 'ed_body', 'area']]) + '<p class="muted small">' + esc(t('ed_tr_note')) + '</p></div>' +
    '<div class="card pad form edit-side"><h3 class="h4">' + esc(t('ed_settings')) + '</h3><div class="field"><label>' + esc(t('ed_cat')) + '</label><select name="cat">' + NT_CATS.map(c => '<option value="' + c + '"' + (c === v.cat ? ' selected' : '') + '>' + esc(t('nc_' + c)) + '</option>').join('') + '</select></div>' +
    '<label class="check"><input type="checkbox" name="pinned"' + (v.pinned ? ' checked' : '') + '><span>' + esc(t('an_pin_label')) + '</span></label>' +
    '<div class="field"><label>' + esc(t('status')) + '</label><div class="seg seg-block">' + ['published', 'draft'].map(s => '<label class="seg-radio"><input type="radio" name="status" value="' + s + '"' + (v.status === s ? ' checked' : '') + '><span>' + esc(t(s)) + '</span></label>').join('') + '</div></div>' +
    '<div class="stack"><button class="btn btn-primary btn-block" type="submit">' + esc(t('save')) + '</button>' + (isNew ? '' : '<a class="btn btn-ghost btn-block" href="#/notices/' + n.id + '">' + esc(t('ed_preview')) + '</a><button type="button" class="btn btn-danger-ghost btn-block" data-act="del-notice" data-id="' + n.id + '">' + ICON.trash + esc(t('delete')) + '</button>') + '</div></div></form>';
}

function vAdminSettings() {
  const s = db.settings;
  const sec = [['ok', 'sec_https'], ['ok', 'sec_hash'], ['ok', 'sec_pg'], ['ok', 'sec_noid'], ['ok', 'sec_role'], ['plan', 'sec_2fa'], ['plan', 'sec_backup']];
  return pageHead(t('ad_settings'), t('as_sub')) +
    '<form class="settings-grid" data-form="settings"><div class="card pad form"><h3 class="h4">' + ICON.card + esc(t('as_plans')) + '</h3><p class="muted small">' + esc(t('as_plans_d')) + '</p>' +
    db.plans.map(p => '<div class="field field-inline"><label for="pl-' + p.id + '">' + esc(L(p.name)) + '</label><div class="input-suffix"><input id="pl-' + p.id + '" type="number" min="0" step="1000" name="plan_' + p.id + '" value="' + p.amount + '"><span>₩</span></div></div>').join('') +
    '<label class="check"><input type="checkbox" name="autoApprove"' + (s.autoApprove ? ' checked' : '') + '><span>' + esc(t('as_auto')) + '<small class="block muted">' + esc(t('as_auto_d')) + '</small></span></label></div>' +
    '<div class="card pad form"><h3 class="h4">' + ICON.search + esc(t('as_seo')) + '</h3><p class="muted small">' + esc(t('as_seo_d')) + '</p>' + langTabs({}, []) +
    LANGS.map(l => '<div class="lang-pane" data-lang="' + l + '"' + (ui.edLang === l ? '' : ' hidden') + '><div class="field"><label>' + esc(t('as_seo_title')) + '</label><input name="seo_title_' + l + '" value="' + esc(s.seo[l].title) + '" maxlength="70" lang="' + l + '"></div>' +
      '<div class="field"><label>' + esc(t('as_seo_desc')) + '</label><textarea name="seo_desc_' + l + '" rows="3" maxlength="160" lang="' + l + '">' + esc(s.seo[l].desc) + '</textarea></div>' +
      '<div class="serp"><small>setu-community.example/' + l + '</small><b>' + esc(s.seo[l].title) + '</b><span>' + esc(s.seo[l].desc) + '</span></div></div>').join('') +
    '<p class="muted small">' + esc(t('as_seo_more')) + '</p></div>' +
    '<div class="card pad"><h3 class="h4">' + ICON.shield + esc(t('as_security')) + '</h3><ul class="sec-list">' + sec.map(([st, k]) => '<li>' + (st === 'ok' ? badge('ok', t('sec_on')) : badge('soft', t('sec_plan'))) + '<span>' + esc(t(k)) + '</span></li>').join('') + '</ul></div>' +
    '<div class="settings-save"><button class="btn btn-primary" type="submit">' + esc(t('save')) + '</button></div></form>';
}

function vGate(need) {
  return '<div class="wrap section narrow">' + empty('lock', t('gate_title', { role: t('role_' + need) }), t('gate_sub'), '<button class="btn btn-primary" data-act="role" data-v="' + need + '" data-stay="1">' + esc(t('view_' + need)) + '</button>') + '</div>';
}
function notFound() { return '<div class="wrap section narrow">' + empty('info', t('nf_title'), t('nf_sub'), '<a class="btn btn-primary" href="#/">' + esc(t('nav_home')) + '</a>') + '</div>'; }

/* ---------- 라우터 ---------- */
const ROUTES = [
  [/^\/$/, vHome], [/^\/about$/, vAbout], [/^\/events$/, vEvents], [/^\/events\/(\w+)$/, vEvent],
  [/^\/notices$/, vNotices], [/^\/notices\/(\w+)$/, vNotice], [/^\/join$/, vJoin], [/^\/verify$/, vVerify],
  [/^\/member\/home$/, vMemberHome, 'member'], [/^\/member\/pay$/, vPay, 'member'], [/^\/member\/receipt\/(\w+)$/, vReceipt, 'member'], [/^\/member\/certificate$/, vCert, 'member'],
  [/^\/admin\/?$/, vAdminDash, 'admin'], [/^\/admin\/dashboard$/, vAdminDash, 'admin'], [/^\/admin\/members$/, vAdminMembers, 'admin'], [/^\/admin\/payments$/, vAdminPayments, 'admin'],
  [/^\/admin\/events$/, vAdminEvents, 'admin'], [/^\/admin\/events\/(\w+)$/, vAdminEventEdit, 'admin'],
  [/^\/admin\/notices$/, vAdminNotices, 'admin'], [/^\/admin\/notices\/(\w+)$/, vAdminNoticeEdit, 'admin'], [/^\/admin\/settings$/, vAdminSettings, 'admin']
];
const ROUTE_TITLE = { '/': 'nav_home', '/about': 'nav_about', '/events': 'nav_events', '/notices': 'nav_notices', '/join': 'nav_join', '/verify': 'nav_verify', '/member/home': 'nav_mypage', '/member/pay': 'py_title', '/member/certificate': 'ct_title' };

function render() {
  const raw = location.hash.replace(/^#/, '') || '/';
  const path = raw.split('?')[0] || '/';
  const qp = q();
  let changed = false;
  if (ROLES.includes(qp.get('role')) && db.ui.role !== qp.get('role')) { db.ui.role = qp.get('role'); changed = true; }
  if (LANGS.includes(qp.get('lang')) && db.ui.lang !== qp.get('lang')) { db.ui.lang = qp.get('lang'); changed = true; }
  if (qp.get('me') && memberById(qp.get('me')) && db.ui.meId !== qp.get('me')) { db.ui.meId = qp.get('me'); changed = true; }
  if (changed) save();
  const pathChanged = path !== ui.lastPath;
  if (pathChanged) { ui.lastPath = path; ui.payPlan = null; }
  document.documentElement.lang = db.ui.lang;
  document.body.dataset.lang = db.ui.lang;
  renderTop();

  let html = null, isAdmin = path.indexOf('/admin') === 0;
  for (const [re, fn, need] of ROUTES) {
    const m = path.match(re);
    if (m) { html = need && db.ui.role !== need ? vGate(need) : fn.apply(null, m.slice(1)); break; }
  }
  if (html == null) html = notFound();
  const adminView = isAdmin && db.ui.role === 'admin';
  $('#app').innerHTML = adminView ? adminShell(path, html) : siteHeader(path) + '<main id="main">' + html + '</main>' + siteFooter();
  document.body.classList.toggle('is-admin', adminView);

  // SEO: 언어별 제목·설명
  const seo = db.settings.seo[db.ui.lang];
  const tk = ROUTE_TITLE[path];
  document.title = (path === '/' ? seo.title : (tk ? t(tk) : adminView ? 'Admin' : L(db.org.name)) + ' | ' + L(db.org.name));
  $('meta[name="description"]').setAttribute('content', seo.desc);

  if (pathChanged) window.scrollTo(0, 0);
}

/* ---------- 이벤트 위임 ---------- */
const ACT = {
  role(el) {
    const v = el.dataset.v;
    db.ui.role = v; save();
    toast(t('role_changed', { role: t('role_' + v) }));
    const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
    if (el.dataset.stay) { history.replaceState(null, '', '#' + path); render(); return; }
    go(v === 'admin' ? '#/admin/dashboard' : v === 'member' ? '#/member/home' : '#/');
  },
  setlang(el) { setLang(el.dataset.v); },
  guide() { db.ui.guide = true; save(); go('#/'); setTimeout(() => { const g = $('.guide'); if (g) g.scrollIntoView({ behavior: 'smooth' }); }, 50); },
  'guide-close'() { db.ui.guide = false; save(); render(); toast(t('guide_closed')); },
  reset() {
    if (!confirm(t('reset_confirm'))) return;
    const lang = db.ui.lang;
    localStorage.removeItem(STORE_KEY);
    db = buildSeed(); db.ui.lang = lang; save();
    Object.assign(ui, { mq: '', mf: 'all', pq: '', pf: 'all', pm: 'all', ef: 'upcoming', ec: 'all', nq: '', nc: 'all', edLang: 'ko', payMethod: 'card', mLimit: 0, pLimit: 0 });
    closeModal();
    go('#/'); toast(t('reset_done'));
  },
  ef(el) { ui.ef = el.dataset.v; render(); },
  ec(el) { ui.ec = el.dataset.v; render(); },
  nc(el) { ui.nc = el.dataset.v; render(); },
  mf(el) { ui.mf = el.dataset.v; render(); },
  pf(el) { ui.pf = el.dataset.v; render(); },
  pm(el) { ui.payMethod = el.dataset.v; render(); },
  edlang(el) {
    ui.edLang = el.dataset.v;
    $$('.lang-tabs button').forEach(b => { const on = b.dataset.v === ui.edLang; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    $$('.lang-pane').forEach(p => { p.hidden = p.dataset.lang !== ui.edLang; });
  },
  'copy-lang'(el) {
    const l = el.dataset.v;
    $$('.lang-pane[data-lang="' + l + '"] [name]').forEach(inp => {
      const base = inp.name.slice(0, inp.name.lastIndexOf('_'));
      const en = $('[name="' + base + '_en"]'), ko = $('[name="' + base + '_ko"]');
      if (!inp.value.trim()) inp.value = (l !== 'en' && en && en.value) || (ko && ko.value) || '';
    });
    toast(t('ed_copied'));
  },
  reg(el) {
    const e = eventById(el.dataset.id), m = me();
    if (regsOf(e.id).length >= e.capacity) { toast(t('ev_full'), 'warn'); return; }
    db.regs.push({ eventId: e.id, memberId: m.id, at: TODAY, paymentId: null }); save(); render(); toast(t('ev_reg_done'));
  },
  unreg(el) {
    if (!confirm(t('ev_cancel_confirm'))) return;
    const r = db.regs.find(x => x.eventId === el.dataset.id && x.memberId === me().id);
    if (r && r.paymentId) { const p = db.payments.find(x => x.id === r.paymentId); if (p && p.status === 'paid') p.status = 'refunded'; }
    db.regs = db.regs.filter(x => x !== r); save(); render(); toast(t(r && r.paymentId ? 'ev_cancel_refund' : 'ev_cancel_done'));
  },
  approve(el) {
    const m = memberById(el.dataset.id); m.approved = true; save();
    toast(t('approved_done', { name: m.name }));
    if (el.dataset.modal) openModal(memberDetail(m.id)); else if (!$('#modal').hidden) closeModal();
    render();
  },
  'confirm-pay'(el) {
    const p = db.payments.find(x => x.id === el.dataset.id); p.status = 'paid'; save(); render();
    toast(t('pay_confirmed', { name: memberById(p.memberId).name }));
  },
  refund(el) {
    const p = db.payments.find(x => x.id === el.dataset.id);
    if (!confirm(t('refund_confirm', { amount: money(p.amount) }))) return;
    p.status = 'refunded';
    if (p.eventId) db.regs = db.regs.filter(r => r.paymentId !== p.id);
    save(); render(); toast(t('refunded_done'));
  },
  'mem-detail'(el) { openModal(memberDetail(el.dataset.id)); },
  'manual-pay'(el) { openModal(manualPayForm(el.dataset.id)); },
  withdraw(el) { if (!confirm(t('withdraw_confirm'))) return; memberById(el.dataset.id).withdrawn = true; save(); closeModal(); render(); toast(t('withdrawn_done')); },
  restore(el) { memberById(el.dataset.id).withdrawn = false; save(); openModal(memberDetail(el.dataset.id)); render(); toast(t('saved')); },
  attendees(el) {
    const e = eventById(el.dataset.id), rs = regsOf(e.id);
    openModal('<div class="modal-head"><b>' + esc(L(e.title)) + '</b>' + badge('soft', rs.length + ' / ' + e.capacity) + '</div>' +
      (rs.length ? '<div class="list list-flat">' + rs.map(r => { const m = memberById(r.memberId); return '<div class="list-row"><span class="avatar avatar-sm">' + esc(initials(m.name)) + '</span><span class="grow"><b>' + esc(m.name) + '</b><small>' + fd(r.at) + '</small></span>' + (r.paymentId ? badge('ok', t('ae_paid')) : badge('soft', t('free'))) + '</div>'; }).join('') + '</div>' : empty('users', t('ae_no_att'))) +
      '<div class="modal-actions"><span></span><button class="btn btn-primary" data-act="close">' + esc(t('close')) + '</button></div>');
  },
  'del-event'(el) {
    if (!confirm(t('confirm_delete'))) return;
    db.events = db.events.filter(e => e.id !== el.dataset.id); db.regs = db.regs.filter(r => r.eventId !== el.dataset.id); save(); go('#/admin/events'); toast(t('deleted'));
  },
  'del-notice'(el) { if (!confirm(t('confirm_delete'))) return; db.notices = db.notices.filter(n => n.id !== el.dataset.id); save(); go('#/admin/notices'); toast(t('deleted')); },
  pin(el) { const n = noticeById(el.dataset.id); n.pinned = !n.pinned; save(); render(); toast(t(n.pinned ? 'an_pinned' : 'an_unpinned')); },
  'csv-members'() {
    download('members.csv', [['no', 'name', 'plan', 'city', 'status', 'joined', 'expiry']].concat(db.members.map(m => [m.no, m.name, m.plan, m.city, statusOf(m), m.joinedAt, expiryOf(m) || ''])));
  },
  'csv-pay'() {
    download('payments.csv', [['ref', 'date', 'member', 'type', 'item', 'method', 'amount', 'status']].concat(db.payments.map(p => [p.ref, p.date, (memberById(p.memberId) || {}).name, p.type, payLabel(p), p.method, p.amount, p.status])));
  },
  'kpi-mf'(el) { ui.mf = el.dataset.v; ui.mq = ''; go('#/admin/members'); },
  'vf-sample'(el) { go('#/verify?no=' + el.dataset.v); },
  go(el) { go(el.dataset.v); },
  more(el) { ui[el.dataset.v] = (ui[el.dataset.v] || PAGE) + PAGE; render(); },
  print() { window.print(); },
  close() { closeModal(); }
};
function download(name, rows) {
  const csv = '﻿' + rows.map(r => r.map(c => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name; document.body.appendChild(a); a.click(); a.remove();
  toast(t('csv_done', { name }));
}
function setLang(l) { db.ui.lang = l; save(); const h = location.hash.replace(/([?&])lang=\w+&?/, '$1').replace(/[?&]$/, ''); if (h !== location.hash) history.replaceState(null, '', h || '#/'); render(); toast(t('lang_changed')); }

const FORM = {
  join(f) {
    const fd_ = new FormData(f);
    const name = String(fd_.get('name') || '').trim();
    let bad = false;
    $('.err', f).hidden = !!name; if (!name) bad = true;
    $('.err-agree', f).hidden = !!fd_.get('agree'); if (!fd_.get('agree')) bad = true;
    if (bad) { (name ? $('[name=agree]', f) : $('[name=name]', f)).focus(); return; }
    db.seq.member += 1;
    const id = 'ST-' + TODAY.slice(0, 4) + '-' + String(db.seq.member).padStart(4, '0'); // 회원 ID = 회원 번호
    const m = { id, no: id, name, plan: fd_.get('plan'), city: fd_.get('city'), lang: fd_.get('lang'), joinedAt: TODAY, approved: !!db.settings.autoApprove, withdrawn: false, memo: '' };
    db.members.push(m); db.ui.meId = id; db.ui.role = 'member';
    if (LANGS.includes(m.lang)) db.ui.lang = m.lang;
    save(); toast(t('jn_done', { name })); go('#/member/pay');
  },
  pay(f) {
    const m = me(), eid = q().get('event'), e = eid ? eventById(eid) : null;
    const planSel = f.querySelector('[name=plan]:checked');
    if (planSel && planSel.value !== m.plan) m.plan = planSel.value;
    const plan = planById(m.plan), method = ui.payMethod;
    const btn = $('#pay-btn'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>' + esc(t('py_processing'));
    setTimeout(() => {
      db.seq.pay += 1;
      const p = { id: 'P' + db.seq.pay, memberId: m.id, type: e ? 'event' : 'dues', amount: e ? e.fee : plan.amount, method, status: method === 'transfer' ? 'pending' : 'paid', date: TODAY,
        ref: 'SETU-' + TODAY.replace(/-/g, '') + '-' + db.seq.pay, eventId: e ? e.id : null, plan: e ? null : plan.id };
      db.payments.push(p);
      if (e) db.regs.push({ eventId: e.id, memberId: m.id, at: TODAY, paymentId: p.id });
      save(); go('#/member/receipt/' + p.id + '?new=1');
    }, 900);
  },
  cert(f) {
    const m = me(), el = f.elements;
    if (statusOf(m) !== 'active') return;
    db.seq.cert += 1;
    const c = { no: 'SC-' + TODAY.slice(2, 4) + '-' + String(db.seq.cert).padStart(4, '0'), code: rand(6), memberId: m.id, issuedAt: TODAY, lang: el.lang.value, purpose: el.purpose.value };
    db.certs.push(c); save(); go('#/member/certificate?no=' + c.no); toast(t('ct_issue_done', { no: c.no }));
  },
  verify(f) { go('#/verify?no=' + encodeURIComponent(f.elements.no.value.trim().toUpperCase())); },
  member(f) {
    const m = memberById(f.dataset.id), el = f.elements;
    const name = el.name.value.trim(); if (!name) { el.name.focus(); return; }
    Object.assign(m, { name, plan: el.plan.value, city: el.city.value, lang: el.lang.value, memo: el.memo.value.trim() });
    save(); closeModal(); render(); toast(t('saved'));
  },
  'manual-pay'(f) {
    const el = f.elements, m = memberById(el.memberId.value), plan = planById(el.plan.value);
    const date = el.date.value || TODAY;
    db.seq.pay += 1;
    db.payments.push({ id: 'P' + db.seq.pay, memberId: m.id, type: 'dues', amount: plan.amount, method: el.method.value, status: 'paid', date, ref: 'SETU-' + date.replace(/-/g, '') + '-' + db.seq.pay, eventId: null, plan: plan.id });
    save(); closeModal(); render(); toast(t('mp_done', { name: m.name }));
  },
  event(f) {
    const el = f.elements, data = readLang(f, ['title', 'desc', 'place']);
    if (!data.title.ko) { ACT.edlang({ dataset: { v: 'ko' } }); el.title_ko.focus(); toast(t('ed_need_ko'), 'warn'); return; }
    const vals = { cat: el.cat.value, date: el.date.value || TODAY, time: el.time.value || '10:00', capacity: Math.max(1, +el.capacity.value || 1), fee: Math.max(0, +el.fee.value || 0), status: f.querySelector('[name=status]:checked').value };
    if (f.dataset.id) Object.assign(eventById(f.dataset.id), data, vals);
    else db.events.push(Object.assign({ id: 'E' + Date.now().toString(36) }, data, vals));
    save(); go('#/admin/events'); toast(t('saved_reflected'));
  },
  notice(f) {
    const el = f.elements, data = readLang(f, ['title', 'body']);
    if (!data.title.ko) { ACT.edlang({ dataset: { v: 'ko' } }); el.title_ko.focus(); toast(t('ed_need_ko'), 'warn'); return; }
    const vals = { cat: el.cat.value, pinned: el.pinned.checked, status: f.querySelector('[name=status]:checked').value };
    if (f.dataset.id) Object.assign(noticeById(f.dataset.id), data, vals);
    else db.notices.push(Object.assign({ id: 'N' + Date.now().toString(36), date: TODAY, views: 0 }, data, vals));
    save(); go('#/admin/notices'); toast(t('saved_reflected'));
  },
  settings(f) {
    const el = f.elements;
    db.plans.forEach(p => { const v = parseInt(el['plan_' + p.id].value, 10); if (v >= 0) p.amount = v; });
    db.settings.autoApprove = el.autoApprove.checked;
    LANGS.forEach(l => { db.settings.seo[l] = { title: el['seo_title_' + l].value.trim(), desc: el['seo_desc_' + l].value.trim() }; });
    save(); render(); toast(t('saved'));
  }
};
function readLang(f, fields) {
  const o = {};
  fields.forEach(fl => { o[fl] = {}; LANGS.forEach(l => { const x = f.elements[fl + '_' + l]; o[fl][l] = x ? x.value.trim() : ''; }); });
  return o;
}

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) { if (ev.target.id === 'modal') closeModal(); return; }
  const fn = ACT[el.dataset.act];
  if (fn) { ev.preventDefault(); fn(el); }
});
document.addEventListener('submit', ev => {
  const f = ev.target.closest('[data-form]');
  if (!f) return;
  ev.preventDefault();
  const fn = FORM[f.dataset.form];
  if (fn) fn(f);
});
document.addEventListener('change', ev => {
  const k = ev.target.dataset.change;
  if (k === 'lang') setLang(ev.target.value);
  else if (k === 'role') ACT.role({ dataset: { v: ev.target.value } });
  else if (k === 'me') { db.ui.meId = ev.target.value; save(); render(); toast(t('me_changed', { name: me().name })); }
  else if (k === 'pm-filter') { ui.pm = ev.target.value; $('#p-list').innerHTML = paymentsList(); }
  else if (k === 'payplan') {
    const p = planById(ev.target.value);
    ui.payPlan = p.id;
    $('#py-item').textContent = t('pay_dues') + ' · ' + L(p.name);
    $('#py-amount').textContent = money(p.amount);
    $('#pay-btn').textContent = t(ui.payMethod === 'transfer' ? 'py_transfer_btn' : 'py_pay_btn', { amount: money(p.amount) });
  }
});
document.addEventListener('input', ev => {
  const k = ev.target.dataset.input;
  if (!k) return;
  ui[k] = ev.target.value;
  if (k === 'mq') $('#m-list').innerHTML = membersList();
  if (k === 'pq') $('#p-list').innerHTML = paymentsList();
  if (k === 'nq') $('#nt-list').innerHTML = noticesList();
});
document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !$('#modal').hidden) closeModal(); });
window.addEventListener('hashchange', render);
render();
