/* 한빛구 일자리재단 홈페이지 리뉴얼 — 정적 프로토타입 */
(function () {
  'use strict';
  const KEY = 'hanbit-renewal-demo-v1';
  const $app = document.getElementById('app');
  const $modal = document.getElementById('modal-root');
  const $toast = document.getElementById('toast');

  /* ───────── 상태 ───────── */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S;
  function load() {
    try { const raw = localStorage.getItem(KEY); S = raw ? JSON.parse(raw) : clone(window.SEED); }
    catch (e) { S = clone(window.SEED); }
    if (!S || S.version !== window.SEED.version) S = clone(window.SEED);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); }
    catch (e) { toast('저장 공간이 부족합니다. 사진 크기를 줄여 주세요.', true); }
  }
  load();

  /* ───────── 유틸 ───────── */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = (n) => Number(n || 0).toLocaleString('ko-KR') + '원';
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const todayISO = () => iso(new Date());
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  const parseISO = (s) => new Date(s + 'T00:00:00');
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const fmtDate = (s) => { const d = parseISO(s); return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + DOW[d.getDay()] + ')'; };
  const nowStamp = () => { const d = new Date(); return iso(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const itemName = (id) => (window.RENTAL_ITEMS.find((i) => i.id === id) || {}).name || '';
  const setById = (id) => S.sets.find((s) => s.id === id);
  const memberById = (id) => S.members.find((m) => m.id === id);
  const me = () => (S.session ? memberById(S.session) : null);
  const BOARDS = { notice: '공지사항', recruit: '채용공고', press: '언론보도', esg: 'ESG경영', disclosure: '경영공시', ethics: '윤리·인권경영' };
  const ABOUT = { greeting: '기관장 인사말', vision: '비전·CI', history: '설립목적·연혁', org: '조직도', location: '오시는 길' };

  function toast(msg, warn) {
    $toast.innerHTML = (warn ? '' : ICON.check) + '<span>' + esc(msg) + '</span>';
    $toast.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => $toast.classList.remove('is-on'), 2600);
  }

  /* ───────── 아이콘 (인라인 SVG) ───────── */
  const sv = (p, extra) => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + (extra || '') + '>' + p + '</svg>';
  const ICON = {
    check: sv('<path d="M20 6 9 17l-5-5"/>'),
    x: sv('<path d="M18 6 6 18M6 6l12 12"/>'),
    left: sv('<path d="m15 18-6-6 6-6"/>'),
    right: sv('<path d="m9 18 6-6-6-6"/>'),
    menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    cart: sv('<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2.5 3.5h3l2.6 11.2a2 2 0 0 0 2 1.5h7.6a2 2 0 0 0 1.9-1.4l1.9-6.3H6.6"/>'),
    cal: sv('<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
    bag: sv('<path d="M6 7h12l1.2 13.2a1 1 0 0 1-1 1.1H5.8a1 1 0 0 1-1-1.1L6 7Z"/><path d="M9 7V5.5a3 3 0 0 1 6 0V7"/>'),
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
    briefcase: sv('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>'),
    sprout: sv('<path d="M12 21v-9"/><path d="M12 12c0-4 3-6 7-6 0 4-3 6-7 6Z"/><path d="M12 14c0-3-2.5-5-6-5 0 3 2.5 5 6 5Z"/>'),
    gift: sv('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-3.5-5-1s3 1 5 1Zm0 0c1.5-3 5-3.5 5-1s-3 1-5 1Z"/>'),
    megaphone: sv('<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Z"/><path d="M17 8a5 5 0 0 1 0 8"/>'),
    home: sv('<path d="m3 11 9-7 9 7"/><path d="M5 10v10h14V10"/>'),
    grid: sv('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>'),
    window: sv('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/>'),
    edit: sv('<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m14 6 4 4"/>'),
    doc: sv('<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>'),
    box: sv('<path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/>'),
    settings: sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>'),
    inbox: sv('<path d="M3 13h5l1.5 3h5L16 13h5"/><path d="M5.5 5h13L21 13v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-6Z"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    trash: sv('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
    lock: sv('<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>')
  };

  /* CI 심벌 — 길이 이어지는 형상 */
  const CI = (c1, c2) => '<svg viewBox="0 0 48 48" aria-hidden="true"><rect width="48" height="48" rx="12" fill="' + (c1 || '#1f5c63') + '"/><path d="M10 33c6-12 12-15 18-12s9 0 11-6" stroke="#fff" stroke-width="4.2" fill="none" stroke-linecap="round"/><circle cx="36" cy="14" r="4" fill="' + (c2 || '#e0a45c') + '"/><path d="M12 38h24" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-linecap="round"/></svg>';

  /* 세트 사진: 직원이 올린 사진 → img/sets/<id>.jpg (data.js SET_PHOTOS 목록에 있을 때만) → 구성 예시 그림 순
     없는 파일을 찔러 보지 않는다 (콘솔 404 방지) */
  const PHOTO_OK = {};
  (window.SET_PHOTOS || []).forEach((id) => { PHOTO_OK[id] = true; });
  const SYNTH = '<span class="synth">제안용 데모 · 합성 이미지</span>';
  function setArt(s) {
    if (s.photo) return '<img src="' + s.photo + '" alt="' + esc(s.name) + ' 사진">';
    if (PHOTO_OK[s.id]) return '<img src="img/sets/' + s.id + '.jpg" alt="' + esc(s.name) + ' 사진" loading="lazy">' + SYNTH;
    const n = s.id.charCodeAt(2) % 3;
    const tall = s.item === 'hyo';
    const cake = (x, y, w, colors) => colors.map((c, i) => '<rect x="' + (x - w / 2 + i * 2) + '" y="' + (y - (i + 1) * 9) + '" width="' + (w - i * 4) + '" height="9" rx="2" fill="' + c + '"/>').join('');
    const panels = (tall ? 4 : 2);
    let screen = '';
    for (let i = 0; i < panels; i++) {
      const w = 300 / panels;
      screen += '<rect x="' + (50 + i * w) + '" y="30" width="' + (w - 4) + '" height="120" fill="' + s.screen + '" stroke="' + s.accent + '" stroke-opacity=".35"/>';
      screen += '<path d="M' + (60 + i * w) + ' 125 q' + w * .2 + ' -' + (30 + n * 8) + ' ' + (w * .45) + ' -10 t' + (w * .35) + ' -20" stroke="' + s.accent + '" stroke-opacity=".5" stroke-width="2" fill="none"/>';
      screen += '<circle cx="' + (50 + i * w + w * .62) + '" cy="' + (62 + (i % 2) * 14) + '" r="' + (7 + n) + '" fill="' + s.accent + '" fill-opacity=".35"/>';
    }
    const mid = tall ? cake(200, 168, 56, ['#e9d6b5', '#d9a7a0', '#efe7d6', '#c9b37e', '#e2c9c1']) : cake(200, 168, 44, ['#fbf8f1', '#f1ece0', '#fbf8f1']);
    const side = (x) => '<ellipse cx="' + x + '" cy="170" rx="24" ry="6" fill="#fff" stroke="#d8d0c3"/>' + cake(x, 168, 30, s.item === 'dol' ? ['#c45a4a', '#e9c46a'] : ['#e8ddd0', '#a7c08a']);
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(s.name) + ' 구성 예시 그림">' +
      '<rect width="400" height="300" fill="#f6f1e9"/><rect y="210" width="400" height="90" fill="#e8dfd2"/>' + screen +
      '<rect x="60" y="172" width="280" height="16" rx="4" fill="' + s.accent + '"/><path d="M70 188h260l-8 14H78z" fill="' + s.cloth + '"/>' +
      '<rect x="84" y="200" width="10" height="44" fill="#8a6a4a"/><rect x="306" y="200" width="10" height="44" fill="#8a6a4a"/>' +
      '<ellipse cx="200" cy="171" rx="38" ry="7" fill="#fff" stroke="#d8d0c3"/>' + mid + side(118) + side(282) +
      (s.item === 'dol' ? '<rect x="150" y="160" width="14" height="10" rx="2" fill="#3c6e71"/><circle cx="250" cy="165" r="5" fill="#e9c46a"/>' : '') +
      '<text x="384" y="290" text-anchor="end" font-size="11" fill="#9b8f80" font-family="sans-serif">구성 예시 그림</text></svg>';
  }
  /* 종량제 봉투 일러스트 */
  function bagArt(p) {
    return '<svg viewBox="0 0 200 200" role="img" aria-label="' + esc(p.name) + ' 그림"><rect width="200" height="200" fill="#f4f6f2"/>' +
      '<path d="M62 52h76l10 116a6 6 0 0 1-6 6H58a6 6 0 0 1-6-6z" fill="' + p.color + '" opacity=".92"/>' +
      '<path d="M62 52c4-18 18-26 22-18s-2 16-6 18M138 52c-4-18-18-26-22-18s2 16 6 18" stroke="' + p.color + '" stroke-width="7" fill="none" stroke-linecap="round"/>' +
      '<rect x="70" y="84" width="60" height="46" rx="4" fill="#fff" opacity=".92"/>' +
      '<text x="100" y="103" text-anchor="middle" font-size="11" font-weight="700" fill="#3a4a3e" font-family="sans-serif">' + esc(p.type) + '</text>' +
      '<text x="100" y="122" text-anchor="middle" font-size="16" font-weight="800" fill="#1d2427" font-family="sans-serif">' + esc(p.vol) + '</text>' +
      '<path d="M58 150h84" stroke="rgba(0,0,0,.12)" stroke-width="2"/><text x="100" y="166" text-anchor="middle" font-size="9" fill="rgba(0,0,0,.45)" font-family="sans-serif">한빛구</text></svg>';
  }

  /* ───────── 대여 일정 계산 ───────── */
  function dayInfo(date) {
    const d = parseISO(date);
    const hol = window.HOLIDAYS[date];
    const closed = S.settings.closedDates.find((c) => c.date === date);
    const weekday = S.settings.rentalDays.includes(d.getDay());
    const t = todayISO();
    const past = date < addDays(t, S.settings.leadDays);
    const tooFar = date > addDays(t, S.settings.maxDays);
    let off = '';
    if (hol) off = hol; else if (closed) off = '휴관 · ' + closed.reason; else if (!weekday) off = '휴관';
    return { hol, closed, off, past, tooFar, open: !off && !past && !tooFar };
  }
  const takenSetIds = (date) => S.reservations.filter((r) => r.date === date && r.status !== '취소').map((r) => r.setId);
  function remain(item, date) {
    const taken = takenSetIds(date);
    const all = S.sets.filter((s) => s.active && s.item === item);
    return { total: all.length, left: all.filter((s) => !taken.includes(s.id)).length };
  }

  function monthGrid(y, m, cellFn) {
    const first = new Date(y, m, 1);
    const start = new Date(y, m, 1 - first.getDay());
    let h = '<div class="cal" role="grid">' + DOW.map((d) => '<div class="cal__dow">' + d + '</div>').join('');
    for (let i = 0; i < 42; i++) {
      const d = new Date(start); d.setDate(start.getDate() + i);
      if (i >= 35 && d.getMonth() !== m) break;
      h += cellFn(iso(d), d, d.getMonth() !== m);
    }
    return h + '</div>';
  }
  function ymFrom(q) {
    const t = new Date();
    let y = t.getFullYear(), m = t.getMonth();
    if (q.ym && /^\d{4}-\d{2}$/.test(q.ym)) { y = +q.ym.slice(0, 4); m = +q.ym.slice(5) - 1; }
    return { y, m, prev: iso(new Date(y, m - 1, 1)).slice(0, 7), next: iso(new Date(y, m + 1, 1)).slice(0, 7) };
  }

  /* ───────── 라우터 ───────── */
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/home';
    const [path, qs] = h.split('?');
    const q = {};
    (qs || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { path: path || '/home', q };
  }
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };

  const routes = [
    [/^\/home$/, viewHome],
    [/^\/about\/(\w+)$/, viewAbout],
    [/^\/biz\/(\w+)$/, viewBiz],
    [/^\/board\/(\w+)$/, viewBoard],
    [/^\/post\/(\w+)$/, viewPost],
    [/^\/shop$/, viewShop],
    [/^\/cart$/, viewCart],
    [/^\/checkout$/, viewCheckout],
    [/^\/order\/([\w-]+)$/, viewOrderDone],
    [/^\/order$/, () => viewOrderDone('latest')],
    [/^\/rental$/, viewRental],
    [/^\/rental\/day\/([\d-]+)$/, viewRentalDay],
    [/^\/rental\/set\/(\w+)$/, viewRentalSet],
    [/^\/rental\/apply$/, viewRentalApply],
    [/^\/rental\/done\/([\w-]+)$/, viewRentalDone],
    [/^\/login$/, viewLogin],
    [/^\/join$/, viewJoin],
    [/^\/terms$/, () => viewPolicy('terms')],
    [/^\/privacy$/, () => viewPolicy('privacy')],
    [/^\/mypage$/, viewMypage],
    [/^\/admin$/, admDash],
    [/^\/admin\/popups$/, admPopups],
    [/^\/admin\/rental$/, admRental],
    [/^\/admin\/rental\/sets$/, admSets],
    [/^\/admin\/rental\/settings$/, admRentalSettings],
    [/^\/admin\/shop$/, admShop],
    [/^\/admin\/shop\/orders$/, admOrders],
    [/^\/admin\/content$/, admContent],
    [/^\/admin\/board$/, admBoard],
    [/^\/admin\/members$/, admMembers]
  ];

  let R = { path: '/home', q: {} };
  function render() {
    R = parseHash();
    if (!render._same && $modal.innerHTML) closeModal(); // 화면이 바뀌면 열린 창은 닫는다
    if (R.q.role === 'resident' && !S.session) { S.session = 'm1'; save(); }
    // 시연 바로가기: ?fill=1 이면 장바구니가 비어 있을 때 예시 상품을 담아 둔다
    if (R.q.fill === '1' && !S.cart.length) { S.cart = [{ pid: 'P03', qty: 2 }, { pid: 'P06', qty: 1 }]; save(); }
    const isAdmin = R.path.indexOf('/admin') === 0;
    document.querySelectorAll('.roletab').forEach((t) => t.classList.toggle('is-on', (t.dataset.role === 'admin') === isAdmin));
    let html = null;
    for (const [re, fn] of routes) {
      const m = R.path.match(re);
      if (m) { html = fn(...m.slice(1)); break; }
    }
    if (html === null) html = notFound();
    if (html === false) return; // 리다이렉트됨
    $app.innerHTML = isAdmin ? adminShell(html) : userShell(html);
    document.title = (isAdmin ? '관리자 · ' : '') + S.content.orgName + ' · 홈페이지 리뉴얼 시안';
    if (!isAdmin && R.path === '/home') showPopups();
    else { const dk = document.querySelector('.popup-dock'); if (dk) dk.remove(); }
    if (R.path === '/checkout' && R.q.pay === '1') demoPay();
    if (!render._same && R.path !== render._last) window.scrollTo(0, 0);
    render._same = false;
    render._last = R.path;
  }
  window.addEventListener('hashchange', render);

  /* ───────── 사용자 셸 ───────── */
  function userShell(body) {
    const c = S.content;
    const p = R.path;
    const on = (pre) => (p.indexOf(pre) === 0 ? ' is-on' : '');
    const cartN = S.cart.reduce((a, b) => a + b.qty, 0);
    const u = me();
    const firstBiz = c.biz.find((b) => b.visible) || c.biz[0];
    const firstBoard = Object.keys(BOARDS).find((k) => c.boards[k]) || 'notice';
    return '<header class="hdr"><div class="hdr__in">' +
      '<a class="logo" href="#/home">' + CI() + '<span>' + esc(c.orgName) + '<small>' + esc(c.orgNameEn) + '</small></span></a>' +
      '<nav class="gnb" id="gnb" aria-label="주 메뉴">' +
      '<a class="' + on('/about') + '" href="#/about/greeting">기관 소개</a>' +
      '<a class="' + on('/biz') + '" href="#/biz/' + firstBiz.id + '">사업 소개</a>' +
      '<a class="' + on('/rental') + '" href="#/rental">상차림 대여</a>' +
      '<a class="' + (on('/shop') || on('/cart') || on('/checkout')) + '" href="#/shop">종량제 봉투 구매</a>' +
      '<a class="' + (on('/board') || on('/post')) + '" href="#/board/' + firstBoard + '">알림마당</a></nav>' +
      '<div class="hdr__util">' +
      (u ? '<a class="hide-m" href="#/mypage"><b>' + esc(u.name) + '</b>님</a><a href="#/mypage">마이페이지</a><a class="hide-m" href="#" data-act="logout">로그아웃</a>'
         : '<a href="#/login">로그인</a><a class="hide-m" href="#/join">회원가입</a>') +
      '<a class="cartlink" href="#/cart" aria-label="장바구니 ' + cartN + '개">' + ICON.cart + (cartN ? '<b>' + cartN + '</b>' : '') + '</a>' +
      '<button class="menubtn" data-act="menu" aria-label="메뉴 열기" type="button">' + ICON.menu + '</button></div></div></header>' +
      '<main>' + body + '</main>' +
      '<footer class="ftr"><div class="ftr__in"><div><b>' + esc(c.orgName) + '</b><p class="mt-2">' + esc(c.location.addr) + '</p><p>' + esc(c.location.hours) + '</p></div>' +
      '<div><a href="#/terms">이용약관</a><a href="#/privacy"><b style="font-size:13px">개인정보처리방침</b></a><a href="#/about/location">오시는 길</a><p class="mt-2">ⓒ ' + esc(c.orgName) + ' (제안용 가상 기관)</p></div></div></footer>';
  }

  function subLayout(title, links, body) {
    return '<div class="wrap with-side"><aside class="lnb"><h3>' + esc(title) + '</h3>' +
      links.map((l) => '<a class="' + (l.on ? 'is-on' : '') + '" href="' + l.href + '">' + esc(l.label) + '</a>').join('') + '</aside><div>' + body + '</div></div>';
  }
  const pageHead = (crumb, title, desc) => '<div class="page-head"><div class="crumb">' + esc(crumb) + '</div><h1>' + esc(title) + '</h1>' + (desc ? '<p>' + esc(desc) + '</p>' : '') + '</div>';
  const empty = (title, sub, icon) => '<div class="empty">' + (icon || ICON.inbox) + '<b>' + esc(title) + '</b>' + esc(sub || '') + '</div>';

  /* ───────── 메인 ───────── */
  function viewHome() {
    const c = S.content;
    const bizIcons = [ICON.briefcase, ICON.sprout, ICON.bag, ICON.gift];
    const latest = (type) => S.posts.filter((p) => p.type === type).sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 4);
    const tabs = ['notice', 'recruit', 'press'].filter((k) => c.boards[k]);
    const activeTab = tabs.includes(R.q.tab) ? R.q.tab : tabs[0];
    const nextOpen = (() => { let d = todayISO(); for (let i = 0; i < 40; i++) { if (dayInfo(d).open) return d; d = addDays(d, 1); } return d; })();
    return '<section class="hero"><div class="hero__in"><div>' +
      '<span class="badge badge--accent">2027년 새 이름</span><h1 class="mt-3">' + esc(c.bannerTitle) + '</h1><p>' + esc(c.bannerSub) + '</p>' +
      '<div class="row"><a class="btn btn--accent" href="#/rental">상차림 대여 예약</a><a class="btn btn--line" href="#/shop">종량제 봉투 구매</a></div></div>' +
      '<div class="quick">' +
      '<a href="#/rental">' + ICON.cal + '<b>대여 달력</b><span>날짜별 남은 세트 보기</span></a>' +
      '<a href="#/shop">' + ICON.bag + '<b>봉투 구매</b><span>택배 · 방문 수령</span></a>' +
      '<a href="#/board/recruit">' + ICON.megaphone + '<b>채용공고</b><span>진행 중인 채용</span></a>' +
      '<a href="#/mypage">' + ICON.user + '<b>내 신청 내역</b><span>주문·예약 결과 확인</span></a></div></div>' +
      '<svg class="hero__art" viewBox="0 0 400 200" aria-hidden="true"><path d="M0 170c60-80 120-100 180-70s110 0 160-60" stroke="#fff" stroke-width="18" fill="none" stroke-linecap="round"/><circle cx="350" cy="40" r="22" fill="#fff"/></svg></section>' +

      '<div class="wrap">' +
      '<div class="grid g2">' +
      '<section class="card guide"><div class="card__head"><h2>시연 가이드 · 이렇게 눌러 보세요</h2><span class="badge badge--accent">약 3분</span></div><ol>' +
      '<li><span>화면 모서리에 뜬 <b>채용공고 팝업</b>을 확인하고 닫으세요. 팝업이 여럿이면 하나씩 차례로 뜹니다. 팝업은 직원이 관리자 화면에서 기간을 정해 올립니다.</span></li>' +
      '<li><span><a href="#/rental">상차림 대여</a> 달력에서 날짜별 <b>남은 세트 수·마감·휴관일</b>을 보고, ' + esc(fmtDate(nextOpen)) + ' 같은 날짜를 눌러 세트를 고른 뒤 신청하세요. (시연 계정 로그인 버튼 제공)</span></li>' +
      '<li><span>상단 <b>“직원(관리자)으로 보기”</b> → <a href="#/admin/rental">대여 접수 관리</a>에서 방금 신청을 <b>확인</b> 처리하세요. 다시 주민으로 돌아와 <a href="#/mypage">마이페이지</a>에서 처리 결과 안내를 확인합니다.</span></li>' +
      '<li><span><a href="#/shop">종량제 봉투</a>를 장바구니에 담고 결제(시연용 결제창)까지 해 보세요. 관리자 <a href="#/admin/shop/orders">주문 관리</a>에 바로 나타납니다.</span></li>' +
      '<li><span>관리자 <a href="#/admin/content">기관 정보 관리</a>에서 배너 문구나 기관장 이름을 바꾸면 홈페이지에 즉시 반영됩니다. 처음으로 되돌리려면 상단 <b>데모 초기화</b>.</span></li></ol></section>' +

      '<section class="card"><div class="card__head"><h2>요구사항 ↔ 화면</h2><span class="muted small">발주 문구 그대로</span></div>' +
      '<div class="tbl-wrap" style="max-height:330px;overflow-y:auto"><table class="tbl reqmap"><thead><tr><th>발주 요구사항</th><th>화면</th></tr></thead><tbody>' +
      window.REQUIREMENTS.map((r) => '<tr><td>' + esc(r.req) + '</td><td><a href="' + r.hash + '">열기 →</a></td></tr>').join('') +
      '</tbody></table></div></section></div>' +

      '<section class="mt-6"><h2 class="section-title">사업 바로가기 <a href="#/biz/' + c.biz[0].id + '">2027 추진사업 전체 →</a></h2><div class="grid g4">' +
      c.biz.filter((b) => b.visible).map((b) => '<a class="biz-tile" href="' + (b.link || '#/biz/' + b.id) + '"><span class="ico">' + bizIcons[c.biz.indexOf(b) % 4] + '</span><b>' + esc(b.name) + '</b><span>' + esc(b.short) + '</span></a>').join('') + '</div></section>' +

      '<div class="grid g2 mt-6">' +
      '<section class="card"><div class="card__head"><h2>알림마당</h2><a class="small muted" href="#/board/' + activeTab + '">더보기 →</a></div>' +
      '<div class="board-tabs">' + tabs.map((k) => '<a class="' + (k === activeTab ? 'is-on' : '') + '" href="#/home?tab=' + k + '" data-keep>' + BOARDS[k] + '</a>').join('') + '</div>' +
      '<ul class="plain latest">' + (latest(activeTab).map((p) => '<li><a href="#/post/' + p.id + '">' + esc(p.title) + '</a><time>' + p.date.replace(/-/g, '.') + '</time></li>').join('') || '<li class="muted">등록된 글이 없습니다.</li>') + '</ul></section>' +

      '<section class="card"><div class="card__head"><h2>기관 소개</h2><a class="small muted" href="#/about/greeting">더보기 →</a></div>' +
      '<div class="row" style="align-items:flex-start;flex-wrap:nowrap"><div style="width:64px;flex:none">' + CI() + '</div><div><b>' + esc(c.vision) + '</b><p class="muted small mt-2">' + esc(c.greeting.split('\n').slice(1, 2).join(' ')) + '</p>' +
      '<p class="small mt-2">' + esc(c.ceoTitle) + ' <b>' + esc(c.ceoName) + '</b></p></div></div>' +
      '<div class="grid g3 mt-4">' + ['greeting', 'history', 'location'].map((k) => '<a class="btn btn--line btn--sm" href="#/about/' + k + '">' + ABOUT[k] + '</a>').join('') + '</div></section></div></div>';
  }

  /* 팝업은 한 번에 하나만, 화면 모서리 한 층에 띄운다 (히어로·헤더를 가리지 않게) */
  function showPopups() {
    const old = document.querySelector('.popup-dock'); if (old) old.remove();
    const t = todayISO();
    const list = S.popups.filter((p) => p.active && p.start <= t && p.end >= t && S.dismissed[p.id] !== t && !showPopups._closed[p.id]);
    if (!list.length) return;
    const p = list[0];
    const el = document.createElement('div');
    el.className = 'popup-dock';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', '알림 팝업');
    el.innerHTML = '<div class="popup" data-pid="' + p.id + '"><a class="popup__top ' + (p.tone === 'warm' ? 'warm' : '') + '" href="' + esc(p.link || '#/home') + '" data-act="popup-go" data-id="' + p.id + '">' +
      '<small>' + p.start.replace(/-/g, '.') + ' ~ ' + p.end.replace(/-/g, '.') + (list.length > 1 ? '<span class="popup__cnt">알림 1 / ' + list.length + '</span>' : '') + '</small><h3>' + esc(p.title) + '</h3></a>' +
      '<div class="popup__body">' + esc(p.body) + '</div><div class="popup__foot"><button type="button" data-act="popup-today" data-id="' + p.id + '">오늘 하루 보지 않기</button><button type="button" data-act="popup-close" data-id="' + p.id + '">' + (list.length > 1 ? '닫고 다음 알림' : '닫기') + '</button></div></div>';
    document.body.appendChild(el);
  }
  showPopups._closed = {};

  /* ───────── 기관 소개 ───────── */
  function viewAbout(key) {
    if (!ABOUT[key]) return notFound();
    const c = S.content;
    const links = Object.keys(ABOUT).map((k) => ({ href: '#/about/' + k, label: ABOUT[k], on: k === key }));
    let body = '';
    if (key === 'greeting') {
      body = '<div class="card"><div class="grid" style="grid-template-columns:auto 1fr;gap:24px;align-items:start">' +
        '<div style="width:120px">' + CI() + '</div><div><h2 style="font-size:22px">' + esc(c.vision) + '</h2>' +
        c.greeting.split('\n').map((l) => '<p class="mt-3">' + esc(l) + '</p>').join('') +
        '<p class="mt-5" style="text-align:right">' + esc(c.orgName) + ' ' + esc(c.ceoTitle) + ' <b style="font-size:18px">' + esc(c.ceoName) + '</b></p></div></div></div>' +
        '<div class="card mt-4"><h3>임원 현황</h3><table class="tbl tbl--cards mt-3"><thead><tr><th>직위</th><th>성명</th><th>임기</th></tr></thead><tbody>' +
        c.executives.map((e) => '<tr><td class="t-main">' + esc(e.role) + '</td><td data-label="성명">' + esc(e.name) + '</td><td data-label="임기">' + esc(e.term) + '</td></tr>').join('') + '</tbody></table></div>';
    } else if (key === 'vision') {
      body = '<div class="card"><h2>비전</h2><p class="mt-3" style="font-size:24px;font-weight:800;color:var(--c-primary)">' + esc(c.vision) + '</p>' +
        '<div class="grid g3 mt-4">' + c.values.map((v, i) => '<div class="card card--flat" style="text-align:center"><span class="badge badge--primary">핵심가치 ' + (i + 1) + '</span><p class="mt-2"><b>' + esc(v) + '</b></p></div>').join('') + '</div></div>' +
        '<div class="card mt-4"><h2>CI</h2><div class="ci-box mt-4"><div class="ci-mark">' + CI() + '</div><div><p>심벌은 사람과 일자리를 잇는 <b>길</b>과, 그 끝에서 떠오르는 <b>기회(해)</b>를 표현했습니다. 이전 명칭(' + esc(c.oldName) + ')의 표기는 모두 새 CI로 교체됩니다.</p>' +
        '<div class="swatches mt-4"><span class="swatch"><i style="background:#1f5c63"></i>한빛 청록</span><span class="swatch"><i style="background:#e0a45c"></i>새벽 황토</span><span class="swatch"><i style="background:#1d2427"></i>먹색</span></div>' +
        '<p class="small muted mt-3">※ 시안용 임시 CI입니다. 확정 CI 파일을 받으면 그대로 교체합니다.</p></div></div></div>';
    } else if (key === 'history') {
      body = '<div class="card"><h2>설립목적</h2><p class="mt-3">지역 주민의 일자리 기회를 넓히고, 생활에 필요한 공공서비스를 안정적으로 제공하여 주민 복리 증진에 이바지합니다.</p></div>' +
        '<div class="card mt-4"><h2>연혁</h2><ul class="history mt-4">' + c.history.map((h) => '<li><b>' + esc(h[0]) + '</b>' + esc(h[1]) + '</li>').join('') + '</ul></div>';
    } else if (key === 'org') {
      body = '<div class="card"><div class="org"><div class="org__node">' + esc(c.ceoTitle) + '</div><div class="org__line"></div><div class="org__node org__node--sub">상임이사</div><div class="org__line"></div>' +
        '<div class="org__row">' + [['경영지원팀', '인사·예산·경영공시'], ['일자리사업팀', '신중년 일자리·청년 직무체험'], ['생활지원팀', '종량제 봉투 판매·상차림 대여']].map((t) => '<div class="org__team"><b>' + t[0] + '</b><span>' + t[1] + '</span></div>').join('') + '</div></div></div>';
    } else {
      body = '<div class="card"><div class="map"><svg viewBox="0 0 800 340" role="img" aria-label="약도"><rect width="800" height="340" fill="#eef1ec"/><path d="M0 200h800M380 0v340" stroke="#fff" stroke-width="26"/><path d="M0 90 800 60" stroke="#fff" stroke-width="12"/><rect x="430" y="110" width="120" height="70" rx="6" fill="#cfe0dc"/><rect x="200" y="230" width="140" height="80" rx="6" fill="#dde4dd"/><circle cx="330" cy="170" r="16" fill="#2f6a9c"/><text x="330" y="175" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">역</text><text x="330" y="150" text-anchor="middle" font-size="13" fill="#2f6a9c">새봄역 2번 출구</text><path d="M346 176 C 380 176 400 160 440 150" stroke="#c8873b" stroke-width="3" stroke-dasharray="6 6" fill="none"/><circle cx="490" cy="140" r="20" fill="#1f5c63"/><path d="M490 128v14l8 6" stroke="#fff" stroke-width="3" fill="none"/><text x="490" y="200" text-anchor="middle" font-size="14" font-weight="700" fill="#1f5c63">한빛복지회관 3층</text></svg></div>' +
        '<dl class="kv mt-4"><dt>주소</dt><dd>' + esc(c.location.addr) + '</dd><dt>대중교통</dt><dd>' + esc(c.location.transit) + '</dd><dt>운영 시간</dt><dd>' + esc(c.location.hours) + '</dd></dl>' +
        '<p class="small muted mt-3">※ 실제 구축 시 지도 API(관공서 이용 가능 지도)로 교체합니다.</p></div>';
    }
    return subLayout('기관 소개', links, pageHead('홈 > 기관 소개', ABOUT[key]) + body);
  }

  /* ───────── 사업 소개 ───────── */
  function viewBiz(id) {
    const c = S.content;
    const list = c.biz.filter((b) => b.visible);
    const b = list.find((x) => x.id === id) || list[0];
    if (!b) return notFound();
    return subLayout('사업 소개', list.map((x) => ({ href: '#/biz/' + x.id, label: x.name, on: x.id === b.id })),
      pageHead('홈 > 사업 소개', b.name, b.short) +
      '<div class="card"><p>' + esc(b.body) + '</p><div class="grid g3 mt-5">' + b.points.map((p, i) => '<div class="card card--flat"><span class="badge badge--primary">0' + (i + 1) + '</span><p class="mt-2"><b>' + esc(p) + '</b></p></div>').join('') + '</div>' +
      (b.link ? '<div class="mt-5"><a class="btn" href="' + b.link + '">바로 이용하기</a></div>' : '<div class="notice-box mt-5">상담·신청 문의는 일자리사업팀 창구로 방문해 주세요. 주민 온라인 신청 기능은 부서 의견 수렴 후 추가 예정입니다.</div>') + '</div>');
  }

  /* ───────── 게시판 ───────── */
  function viewBoard(type) {
    if (!BOARDS[type]) return notFound();
    const kw = (R.q.q || '').trim();
    const list = S.posts.filter((p) => p.type === type && (!kw || p.title.includes(kw) || p.body.includes(kw))).sort((a, b) => (a.date < b.date ? 1 : -1));
    const links = Object.keys(BOARDS).filter((k) => S.content.boards[k]).map((k) => ({ href: '#/board/' + k, label: BOARDS[k], on: k === type }));
    const BDESC = { notice: '재단 운영·휴관·서비스 변경 소식을 알려 드립니다.', recruit: '직원 채용과 일자리 사업 참여자 모집 공고입니다. 서식은 각 공고에서 내려받으세요.', press: '언론에 소개된 재단 소식입니다.', esg: '환경·사회·투명경영 실천 내용을 공개합니다.', disclosure: '예산·결산·사업 실적 등 법정 경영공시 자료입니다.', ethics: '윤리헌장·인권경영·청렴 관련 안내입니다.' };
    return subLayout('알림마당', links, pageHead('홈 > 알림마당', BOARDS[type], BDESC[type]) +
      '<form class="toolbar" data-form="board-search" data-type="' + type + '"><input class="input" name="q" placeholder="제목·내용 검색" value="' + esc(kw) + '"><button class="btn btn--sm">검색</button><span class="muted small" style="margin-left:auto">전체 ' + list.length + '건</span></form>' +
      '<div class="card" style="padding:0 0 4px">' + (list.length ? '<table class="tbl tbl--cards tbl--board"><thead><tr><th style="width:70px">번호</th><th>제목</th><th>담당</th><th>등록일</th><th class="t-right">조회</th></tr></thead><tbody>' +
      list.map((p, i) => '<tr><td data-label="번호" class="b-no">' + (list.length - i) + '</td><td class="t-main"><a class="tlink" href="#/post/' + p.id + '">' + esc(p.title) + '</a>' + (p.date >= addDays(todayISO(), -3) ? ' <span class="badge badge--accent">NEW</span>' : '') + '</td><td data-label="담당">' + esc(p.author) + '</td><td data-label="등록일" class="num">' + p.date.replace(/-/g, '.') + '</td><td data-label="조회" class="t-right num">' + p.views + '</td></tr>').join('') + '</tbody></table>'
        : empty(kw ? '검색 결과가 없습니다' : '등록된 글이 없습니다', kw ? '다른 단어로 검색해 보세요.' : '')) + '</div>');
  }
  function viewPost(id) {
    const p = S.posts.find((x) => x.id === id);
    if (!p) return notFound();
    if (!viewPost._seen[id]) { p.views++; viewPost._seen[id] = 1; save(); }
    return subLayout('알림마당', Object.keys(BOARDS).filter((k) => S.content.boards[k]).map((k) => ({ href: '#/board/' + k, label: BOARDS[k], on: k === p.type })),
      pageHead('홈 > 알림마당 > ' + BOARDS[p.type], p.title) +
      '<div class="card"><div class="row muted small"><span>' + esc(p.author) + '</span><span>·</span><span>' + p.date.replace(/-/g, '.') + '</span><span>·</span><span>조회 ' + p.views + '</span></div>' +
      '<div class="post-body mt-3">' + esc(p.body) + '</div><div class="mt-4"><a class="btn btn--line btn--sm" href="#/board/' + p.type + '">목록으로</a></div></div>');
  }
  viewPost._seen = {};

  /* ───────── 종량제 봉투 판매 ───────── */
  function viewShop() {
    const types = ['전체'].concat([...new Set(S.products.map((p) => p.type))]);
    const t = types.includes(R.q.type) ? R.q.type : '전체';
    const vols = [...new Set(S.products.filter((p) => t === '전체' || p.type === t).map((p) => p.vol))];
    const v = vols.includes(R.q.vol) ? R.q.vol : '';
    const list = S.products.filter((p) => p.onSale && (t === '전체' || p.type === t) && (!v || p.vol === v));
    const qs = (o) => '#/shop?' + Object.entries(Object.assign({ type: t, vol: v }, o)).filter((e) => e[1] && e[1] !== '전체').map((e) => e[0] + '=' + encodeURIComponent(e[1])).join('&');
    return '<div class="wrap">' + pageHead('홈 > 종량제 봉투 구매', '종량제 봉투 구매', '종류와 용량을 골라 주문하세요. 택배(배송비 3,000원) 또는 방문 수령(무료) 중 선택할 수 있습니다.') +
      '<div class="card card--flat"><div class="row"><b style="width:44px">종류</b><div class="chips">' + types.map((x) => '<a class="chip ' + (x === t ? 'is-on' : '') + '" href="' + qs({ type: x, vol: '' }) + '">' + x + '</a>').join('') + '</div></div>' +
      '<div class="row mt-3"><b style="width:44px">용량</b><div class="chips"><a class="chip ' + (!v ? 'is-on' : '') + '" href="' + qs({ vol: '' }) + '">전체</a>' + vols.map((x) => '<a class="chip ' + (x === v ? 'is-on' : '') + '" href="' + qs({ vol: x }) + '">' + x + '</a>').join('') + '</div></div></div>' +
      '<p class="muted small mt-4">상품 ' + list.length + '개</p>' +
      (list.length ? '<div class="grid g4 mt-2">' + list.map((p) => {
        const out = p.stock <= 0;
        return '<div class="set-card' + (out ? ' is-taken' : '') + '"><div class="set-card__img prod-art">' + bagArt(p) + (out ? '<span class="badge badge--danger">품절</span>' : p.stock < 10 ? '<span class="badge badge--warn">재고 ' + p.stock + '묶음</span>' : '') + '</div>' +
          '<div class="set-card__body"><span class="muted small">' + esc(p.type) + ' · ' + esc(p.unit) + ' 묶음</span><b>' + esc(p.name) + '</b><span class="price">' + won(p.price) + '</span>' +
          '<div class="row"><button class="btn btn--sm btn--block" data-act="add-cart" data-id="' + p.id + '"' + (out ? ' disabled' : '') + '>' + (out ? '일시 품절' : '장바구니 담기') + '</button></div></div></div>';
      }).join('') + '</div>' : '<div class="card mt-2">' + empty('조건에 맞는 상품이 없습니다', '다른 종류나 용량을 선택해 보세요.', ICON.bag) + '</div>') + '</div>';
  }
  const cartLines = () => S.cart.map((c) => ({ ...c, p: S.products.find((p) => p.id === c.pid) })).filter((c) => c.p);
  function viewCart() {
    const lines = cartLines();
    const sum = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
    return '<div class="wrap">' + pageHead('홈 > 종량제 봉투 구매', '장바구니') +
      '<div class="steps"><span class="is-on">1. 장바구니</span><span>2. 주문서 작성</span><span>3. 결제 완료</span></div>' +
      (lines.length ? '<div class="grid" style="grid-template-columns:1fr 320px;gap:24px" data-r="cart">' +
        '<div class="card" style="padding:4px 20px"><div class="list-rows">' + lines.map((l) => '<div class="lrow lrow--cart"><div class="thumb cart__thumb">' + bagArt(l.p) + '</div>' +
          '<div class="cart__info"><b>' + esc(l.p.name) + '</b><div class="muted small">' + esc(l.p.unit) + ' 묶음 · ' + won(l.p.price) + '</div></div>' +
          '<div class="qty cart__qty"><button data-act="qty" data-id="' + l.pid + '" data-d="-1" aria-label="수량 줄이기">−</button><span>' + l.qty + '</span><button data-act="qty" data-id="' + l.pid + '" data-d="1" aria-label="수량 늘리기">+</button></div>' +
          '<b class="num cart__amt">' + won(l.p.price * l.qty) + '</b><button class="xbtn cart__x" data-act="rm-cart" data-id="' + l.pid + '" aria-label="삭제">' + ICON.x + '</button></div>').join('') + '</div></div>' +
        '<aside class="card summary"><h3>결제 예정 금액</h3><dl class="mt-3"><dt>상품 금액</dt><dd>' + won(sum) + '</dd><dt>배송비</dt><dd class="muted">주문서에서 선택</dd><dt class="total">합계</dt><dd class="total">' + won(sum) + '</dd></dl>' +
        '<a class="btn btn--block mt-4" href="#/checkout">주문서 작성</a><a class="btn btn--line btn--block mt-2" href="#/shop">계속 쇼핑하기</a></aside></div>'
        : '<div class="card">' + empty('장바구니가 비어 있습니다', '필요한 종량제 봉투를 담아 보세요.', ICON.cart) + '<div style="text-align:center"><a class="btn" href="#/shop">봉투 보러 가기</a></div></div>') + '</div>';
  }
  function needLogin() {
    if (me()) return false;
    go('#/login?next=' + encodeURIComponent(location.hash.slice(1)));
    toast('로그인이 필요한 서비스입니다.', true);
    return true;
  }
  function viewCheckout() {
    const lines = cartLines();
    if (!lines.length) { go('#/cart'); return false; }
    if (needLogin()) return false;
    const u = me();
    const sum = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
    return '<div class="wrap">' + pageHead('홈 > 종량제 봉투 구매', '주문서 작성') +
      '<div class="steps"><span class="is-done">1. 장바구니</span><span class="is-on">2. 주문서 작성</span><span>3. 결제 완료</span></div>' +
      '<form class="grid" style="grid-template-columns:1fr 320px;gap:24px" data-form="checkout" data-r="cart">' +
      '<div class="card form"><h3>주문자 정보</h3><div class="f2"><div class="field"><label>주문자</label><input class="input" name="buyer" value="' + esc(u.name) + '" required></div>' +
      '<div class="field"><label>연락처<span class="req">*</span></label><input class="input" name="phone" inputmode="numeric" placeholder="숫자만 입력" required></div></div>' +
      '<h3 class="mt-3">받는 방법</h3><div class="chips"><label class="check chip is-on"><input type="radio" name="receive" value="택배" checked data-act="recv"> 택배 (3,000원)</label><label class="check chip"><input type="radio" name="receive" value="방문수령" data-act="recv"> 방문 수령 (무료)</label></div>' +
      '<div class="field" id="addr-field"><label>배송지<span class="req">*</span></label><input class="input" name="addr" placeholder="도로명 주소 (실제 구축 시 주소 검색 연동)"></div>' +
      '<div class="notice-box" id="visit-note" hidden>방문 수령: 평일 09:00~18:00, 생활지원팀 창구 (결제 다음 날부터)</div>' +
      '<h3 class="mt-3">결제 수단</h3><div class="chips">' + ['카드', '계좌이체', '간편결제'].map((m, i) => '<label class="check chip ' + (i ? '' : 'is-on') + '"><input type="radio" name="method" value="' + m + '"' + (i ? '' : ' checked') + ' data-act="chipradio"> ' + m + '</label>').join('') + '</div>' +
      '<label class="check mt-2"><input type="checkbox" name="agree" required> 주문 내용 확인 및 결제 진행에 동의합니다.</label></div>' +
      '<aside class="card summary"><h3>주문 상품</h3><ul class="plain mt-3 small">' + lines.map((l) => '<li class="row row--between"><span>' + esc(l.p.name) + ' × ' + l.qty + '</span><b>' + won(l.p.price * l.qty) + '</b></li>').join('') + '</ul>' +
      '<dl class="mt-3"><dt>상품 금액</dt><dd>' + won(sum) + '</dd><dt>배송비</dt><dd id="ship-amt">' + won(3000) + '</dd><dt class="total">결제 금액</dt><dd class="total" id="pay-amt" data-sum="' + sum + '">' + won(sum + 3000) + '</dd></dl>' +
      '<button class="btn btn--accent btn--block mt-4">결제하기</button><p class="small muted mt-2">시연용 결제창이 열립니다. 실제 결제는 일어나지 않습니다.</p></aside></form></div>';
  }
  /* 시연 바로가기: ?pay=1 이면 주문서를 예시 값으로 채우고 시연용 결제창을 연다 */
  function demoPay() {
    const f = document.querySelector('[data-form="checkout"]');
    if (!f || $modal.innerHTML || demoPay._for === location.hash) return;
    demoPay._for = location.hash;
    f.phone.value = '01012345678';
    f.addr.value = '한빛구 새봄로 00 (가상 주소)';
    f.agree.checked = true;
    forms.checkout(f);
  }
  /* 주문 확정: 재고 차감 · 장바구니 비움 · 결과 안내 · 방금 주문 기억 */
  function placeOrder(lines, opt) {
    const today = todayISO();
    const sum = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
    const o = { id: 'O' + today.replace(/-/g, '').slice(2) + '-' + pad(S.orders.length + 1) + Date.now().toString().slice(-2), memberId: S.session, buyer: opt.buyer,
      items: lines.map((l) => ({ pid: l.pid, name: l.p.name + ' (' + l.p.unit + ')', price: l.p.price, qty: l.qty })), ship: opt.ship, total: sum + opt.ship, status: '결제완료', method: opt.method, receive: opt.receive, createdAt: nowStamp() };
    lines.forEach((l) => { l.p.stock -= l.qty; });
    S.orders.push(o); S.cart = []; S.lastOrderId = o.id;
    addMsg(o.memberId, '[결제 완료] 주문 ' + o.id + ' · ' + won(o.total) + ' 결제가 완료되었습니다.', o.id);
    save();
    return o;
  }
  function viewOrderDone(id) {
    const u = me();
    let o = id === 'latest' ? S.orders.find((x) => x.id === S.lastOrderId && u && x.memberId === u.id) : S.orders.find((x) => x.id === id);
    /* 시연 바로가기: 결제 완료 화면을 바로 열면, 장바구니(없으면 예시 상품)로 시연 결제를 한 건 진행해 그 주문을 보여 준다 */
    if (!o && id === 'latest' && u) {
      if (!S.cart.length) S.cart = [{ pid: 'P03', qty: 2 }, { pid: 'P06', qty: 1 }];
      const lines = cartLines().filter((l) => l.p.stock >= l.qty);
      if (lines.length) o = placeOrder(lines, { buyer: u.name, method: '카드', receive: '택배', ship: 3000 });
    }
    if (!o) return notFound();
    return '<div class="wrap" style="max-width:640px">' +
      '<div class="steps"><span class="is-done">1. 장바구니</span><span class="is-done">2. 주문서 작성</span><span class="is-on">3. 결제 완료</span></div>' +
      '<div class="card" style="text-align:center"><div style="width:56px;height:56px;margin:0 auto;border-radius:50%;background:var(--c-ok-50);color:var(--c-ok);display:grid;place-items:center">' + ICON.check + '</div>' +
      '<h1 class="mt-3" style="font-size:22px">결제가 완료되었습니다</h1><p class="muted mt-2">주문번호 <b class="num">' + o.id + '</b></p>' +
      '<dl class="kv mt-5" style="text-align:left"><dt>결제 금액</dt><dd><b>' + won(o.total) + '</b> (' + esc(o.method) + ')</dd><dt>받는 방법</dt><dd>' + esc(o.receive) + '</dd><dt>처리 상태</dt><dd>' + statusBadge(o.status) + '</dd></dl>' +
      '<div class="row mt-5" style="justify-content:center"><a class="btn" href="#/mypage?tab=orders">주문 내역 보기</a><a class="btn btn--line" href="#/shop">계속 쇼핑하기</a></div></div></div>';
  }

  /* ───────── 상차림 대여 ───────── */
  function viewRental() {
    const { y, m, prev, next } = ymFrom(R.q);
    const t = todayISO();
    const minYM = t.slice(0, 7);
    const maxYM = addDays(t, S.settings.maxDays).slice(0, 7);
    const items = window.RENTAL_ITEMS;
    const cal = monthGrid(y, m, (date, d, out) => {
      if (out) return '<div class="cal__cell is-out"><span class="cal__d">' + d.getDate() + '</span></div>';
      const info = dayInfo(date);
      const cls = ['cal__cell', d.getDay() === 0 ? 'sun' : '', d.getDay() === 6 ? 'sat' : '', info.hol ? 'hol' : '', date === t ? 'is-today' : ''];
      let inner = '<span class="cal__d">' + d.getDate() + '</span>';
      if (info.off) { cls.push('is-off'); inner += '<span class="cal__tag">' + esc(info.off) + '</span>'; }
      else if (info.past) { cls.push('is-past'); inner += '<span class="cal__tag cal__tag--muted">' + (date < t ? '' : '접수 마감') + '</span>'; }
      else if (info.tooFar) { inner += '<span class="cal__tag cal__tag--muted">접수 전</span>'; }
      else {
        cls.push('is-link');
        inner += items.map((it) => { const r = remain(it.id, date); return '<span class="slot ' + (r.left === 0 ? 'slot--full' : r.left === 1 ? 'slot--low' : '') + '" title="' + it.name + ' ' + (r.left === 0 ? '마감' : r.left + '세트 남음') + '"><span class="slot__l">' + it.name.replace('효도잔칫상', '잔칫상') + '</span><span class="slot__s">' + it.name.charAt(0).replace('효', '잔') + '</span><span class="slot__n">' + (r.left === 0 ? '마감' : r.left + '/' + r.total) + '</span><span class="slot__m">' + (r.left === 0 ? '✕' : r.left) + '</span></span>'; }).join('');
      }
      const attrs = info.open ? ' data-href="#/rental/day/' + date + '" tabindex="0" role="button" aria-label="' + fmtDate(date) + ' 세트 보기"' : '';
      return '<div class="' + cls.join(' ') + '"' + attrs + '>' + inner + '</div>';
    });
    return '<div class="wrap">' + pageHead('홈 > 상차림 대여', '상차림 세트 대여 예약', '날짜를 누르면 그날 빌릴 수 있는 세트를 사진으로 보여 드립니다. 숫자는 “남은 세트 / 전체 세트”입니다.') +
      '<div class="grid g3">' + items.map((it) => '<div class="card card--flat"><b>' + it.name + '</b> <span class="badge badge--primary">' + won(it.fee) + '</span><p class="muted small mt-2">' + it.note + ' · 세트 ' + S.sets.filter((s) => s.active && s.item === it.id).length + '종</p></div>').join('') + '</div>' +
      '<div class="card mt-4"><div class="cal-head"><a class="iconbtn" href="#/rental?ym=' + prev + '" aria-label="이전 달"' + (prev < minYM ? ' style="visibility:hidden"' : '') + '>' + ICON.left + '</a><h2>' + y + '년 ' + (m + 1) + '월</h2><a class="iconbtn" href="#/rental?ym=' + next + '" aria-label="다음 달"' + (next > maxYM ? ' style="visibility:hidden"' : '') + '>' + ICON.right + '</a></div>' + cal +
      '<div class="cal-legend"><span><i style="background:var(--c-ok-50)"></i>여유</span><span><i style="background:var(--c-warn-50)"></i>1세트 남음</span><span><i style="background:#eef0f0"></i>마감</span><span><i style="background:#f7efee"></i>휴관일·공휴일</span><span class="only-m">백=백일상 · 돌=돌상 · 잔=효도잔칫상 · 숫자=남은 세트</span><span class="muted">대여일 ' + S.settings.leadDays + '일 전까지 신청 · 대여 요일: ' + S.settings.rentalDays.map((d) => DOW[d]).join('·') + '</span></div></div>' +
      '<div class="notice-box notice-box--warm mt-4">수령은 대여일 오전 10시~12시, 반납은 다음 날 오후 4시까지입니다. 신청 후 담당자가 확인하면 마이페이지와 문자로 결과를 안내합니다.</div></div>';
  }
  function viewRentalDay(date) {
    const info = dayInfo(date);
    const item = R.q.item || '';
    const taken = takenSetIds(date);
    const sets = S.sets.filter((s) => s.active && (!item || s.item === item));
    const head = pageHead('홈 > 상차림 대여 > 날짜 선택', fmtDate(date) + ' 대여 가능 세트', '예약이 끝난 세트는 선택할 수 없습니다.');
    if (!info.open) return '<div class="wrap">' + head + '<div class="card">' + empty('이 날짜는 예약할 수 없습니다', info.off || (info.past ? '접수가 마감된 날짜입니다.' : '아직 접수 기간이 아닙니다.'), ICON.cal) + '<div style="text-align:center"><a class="btn" href="#/rental?ym=' + date.slice(0, 7) + '">달력으로</a></div></div></div>';
    const avail = sets.filter((s) => !taken.includes(s.id)).length;
    return '<div class="wrap">' + head +
      '<div class="row row--between"><div class="chips"><a class="chip ' + (!item ? 'is-on' : '') + '" href="#/rental/day/' + date + '">전체</a>' + window.RENTAL_ITEMS.map((it) => { const r = remain(it.id, date); return '<a class="chip ' + (item === it.id ? 'is-on' : '') + '" href="#/rental/day/' + date + '?item=' + it.id + '">' + it.name + ' ' + r.left + '/' + r.total + '</a>'; }).join('') + '</div>' +
      '<a class="btn btn--line btn--sm" href="#/rental?ym=' + date.slice(0, 7) + '">' + ICON.cal + ' 다른 날짜</a></div>' +
      '<p class="muted small mt-3">선택 가능 ' + avail + '세트</p>' +
      (sets.length ? '<div class="grid g3 mt-2">' + sets.map((s) => {
        const tk = taken.includes(s.id);
        return '<div class="set-card' + (tk ? ' is-taken' : '') + '"><a class="set-card__img" href="#/rental/set/' + s.id + '?date=' + date + '">' + setArt(s) + '<span class="badge ' + (tk ? 'badge--danger' : 'badge--ok') + '">' + (tk ? '예약 완료' : '예약 가능') + '</span></a>' +
          '<div class="set-card__body"><span class="muted small">' + itemName(s.item) + ' · ' + won(s.fee) + '</span><b>' + esc(s.name) + '</b><span class="small muted">' + esc(s.comps.slice(0, 3).join(' · ')) + ' 외</span>' +
          '<div class="row"><a class="btn btn--line btn--sm" href="#/rental/set/' + s.id + '?date=' + date + '">상세 보기</a>' +
          (tk ? '<button class="btn btn--sm" disabled style="flex:1">선택 불가</button>' : '<a class="btn btn--sm" style="flex:1" href="#/rental/apply?set=' + s.id + '&date=' + date + '">이 세트 신청</a>') + '</div></div></div>';
      }).join('') + '</div>' : '<div class="card mt-2">' + empty('등록된 세트가 없습니다', '') + '</div>') + '</div>';
  }
  function viewRentalSet(id) {
    const s = setById(id);
    if (!s) return notFound();
    const date = R.q.date;
    const tk = date ? takenSetIds(date).includes(s.id) : false;
    const ok = date && dayInfo(date).open && !tk && s.active;
    return '<div class="wrap">' + pageHead('홈 > 상차림 대여 > 세트 상세', s.name, itemName(s.item) + ' · 대여료 ' + won(s.fee)) +
      '<div class="grid g2" style="gap:24px;align-items:start"><div class="set-card"><div class="set-card__img">' + setArt(s) + '</div></div>' +
      '<div class="card"><h3>구성품</h3><ul class="mt-2" style="padding-left:18px">' + s.comps.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ul>' +
      '<h3 class="mt-4">보관 크기</h3><p class="mt-2">' + esc(s.size) + '</p><p class="small muted">승용차 트렁크에 실을 수 있는지 미리 확인해 주세요.</p>' +
      '<h3 class="mt-4">주의사항</h3><ul class="mt-2" style="padding-left:18px">' + s.cautions.map((c) => '<li>' + esc(c) + '</li>').join('') + '</ul>' +
      '<div class="mt-5">' + (date ? '<p class="small mb-2"><b>' + fmtDate(date) + '</b> 기준 ' + (tk ? '<span class="badge badge--danger">예약 완료</span>' : ok ? '<span class="badge badge--ok">예약 가능</span>' : '<span class="badge">예약 불가</span>') + '</p>' : '') +
      '<div class="row mt-2">' + (ok ? '<a class="btn" href="#/rental/apply?set=' + s.id + '&date=' + date + '">이 세트로 신청하기</a>' : '<a class="btn" href="#/rental">달력에서 날짜 고르기</a>') +
      (date ? '<a class="btn btn--line" href="#/rental/day/' + date + '">목록으로</a>' : '') + '</div></div></div></div></div>';
  }
  function viewRentalApply() {
    if (needLogin()) return false;
    const u = me();
    const date = R.q.date, s = setById(R.q.set);
    if (!s || !date) { go('#/rental'); return false; }
    const info = dayInfo(date);
    const tk = takenSetIds(date).includes(s.id);
    if (!info.open || tk) {
      return '<div class="wrap" style="max-width:720px">' + pageHead('홈 > 상차림 대여', '예약 신청') + '<div class="card">' + empty('선택한 세트를 신청할 수 없습니다', tk ? '방금 다른 분이 먼저 예약했습니다. 다른 세트를 골라 주세요.' : '예약 가능한 날짜가 아닙니다.', ICON.cal) + '<div style="text-align:center"><a class="btn" href="#/rental/day/' + date + '">다른 세트 보기</a></div></div></div>';
    }
    return '<div class="wrap" style="max-width:880px">' + pageHead('홈 > 상차림 대여', '예약 신청', '정보를 입력하면 신청이 접수됩니다. 담당자 확인 후 결과를 안내해 드립니다.') +
      '<div class="steps"><span class="is-done">1. 날짜</span><span class="is-done">2. 세트</span><span class="is-on">3. 신청서</span><span>4. 접수 완료</span></div>' +
      '<div class="grid" style="grid-template-columns:1fr 300px;gap:24px" data-r="cart"><form class="card form" data-form="rental-apply" data-set="' + s.id + '" data-date="' + date + '">' +
      '<div class="f2"><div class="field"><label>신청자 이름<span class="req">*</span></label><input class="input" name="applicant" value="' + esc(u.name) + '" required></div>' +
      '<div class="field"><label>연락처<span class="req">*</span></label><input class="input" name="phone" inputmode="numeric" placeholder="숫자만 입력" required><span class="hint">결과 안내 문자를 받을 번호</span></div></div>' +
      '<div class="field"><span class="lbl">행사 구분<span class="req">*</span></span><div class="chips">' + (s.item === 'hyo' ? ['칠순', '팔순', '구순', '기타'] : s.item === 'dol' ? ['돌', '기타'] : ['백일', '기타']).map((e, i) => '<label class="check chip ' + (i ? '' : 'is-on') + '"><input type="radio" name="event" value="' + e + '"' + (i ? '' : ' checked') + ' data-act="chipradio"> ' + e + '</label>').join('') + '</div></div>' +
      '<div class="field"><label>요청사항</label><textarea class="textarea" name="memo" placeholder="수령 희망 시간 등"></textarea></div>' +
      '<div class="notice-box small">개인정보 수집·이용: 이름·연락처는 대여 확인과 결과 안내에만 쓰이며, 반납 후 1년 뒤 파기합니다. <a href="#/privacy" style="text-decoration:underline">처리방침 보기</a></div>' +
      '<label class="check"><input type="checkbox" name="agree" required> 개인정보 수집·이용과 대여 주의사항에 동의합니다.</label>' +
      '<button class="btn btn--accent">신청하기</button></form>' +
      '<aside class="card summary"><div class="set-card__img" style="border-radius:8px">' + setArt(s) + '</div><dl class="mt-3"><dt>대여일</dt><dd>' + fmtDate(date) + '</dd><dt>품목</dt><dd>' + itemName(s.item) + '</dd><dt>세트</dt><dd>' + esc(s.name) + '</dd><dt class="total">대여료</dt><dd class="total">' + won(s.fee) + '</dd></dl><p class="small muted mt-2">대여료는 수령 시 창구에서 납부합니다.</p>' +
      '<a class="btn btn--line btn--sm btn--block mt-3" href="#/rental/day/' + date + '">세트 다시 고르기</a></aside></div></div>';
  }
  function viewRentalDone(id) {
    const r = S.reservations.find((x) => x.id === id);
    if (!r) return notFound();
    const s = setById(r.setId);
    return '<div class="wrap" style="max-width:640px"><div class="steps"><span class="is-done">1. 날짜</span><span class="is-done">2. 세트</span><span class="is-done">3. 신청서</span><span class="is-on">4. 접수 완료</span></div>' +
      '<div class="card" style="text-align:center"><div style="width:56px;height:56px;margin:0 auto;border-radius:50%;background:var(--c-ok-50);color:var(--c-ok);display:grid;place-items:center">' + ICON.check + '</div>' +
      '<h1 class="mt-3" style="font-size:22px">예약 신청이 접수되었습니다</h1><p class="muted mt-2">접수번호 <b class="num">' + r.id + '</b></p>' +
      '<dl class="kv mt-5" style="text-align:left"><dt>대여일</dt><dd>' + fmtDate(r.date) + '</dd><dt>세트</dt><dd>' + esc(s ? s.name : '') + '</dd><dt>처리 상태</dt><dd>' + rTimeline(r.status) + '</dd></dl>' +
      '<div class="notice-box mt-4" style="text-align:left">담당자가 확인하면 <b>마이페이지</b>와 문자로 결과를 알려 드립니다. (시연: 상단 “직원(관리자)으로 보기”에서 직접 처리해 보세요)</div>' +
      '<div class="row mt-5" style="justify-content:center"><a class="btn" href="#/mypage?tab=resv">내 예약 보기</a><a class="btn btn--line" href="#/admin/rental?focus=' + r.id + '">관리자 화면에서 처리하기</a></div></div></div>';
  }
  const R_STEPS = ['접수', '확인', '완료'];
  function rTimeline(st) {
    if (st === '취소') return '<span class="badge badge--danger">취소</span>';
    const idx = R_STEPS.indexOf(st);
    return '<span class="timeline">' + R_STEPS.map((x, i) => (i ? '<i></i>' : '') + '<span class="' + (i < idx ? 'is-done' : i === idx ? 'is-now' : '') + '">' + x + '</span>').join('') + '</span>';
  }
  function statusBadge(st) {
    const map = { '접수': 'warn', '확인': 'info', '완료': 'ok', '취소': 'danger', '결제완료': 'warn', '상품준비': 'info', '발송완료': 'primary', '수령완료': 'ok' };
    return '<span class="badge badge--' + (map[st] || '') + '">' + esc(st) + '</span>';
  }

  /* ───────── 회원 ───────── */
  function viewLogin() {
    const next = R.q.next || '/mypage';
    return '<div class="wrap" style="max-width:440px"><div class="card"><h1 style="font-size:22px;text-align:center">로그인</h1><p class="muted small mt-2" style="text-align:center">주문·대여 신청은 로그인 후 이용할 수 있습니다.</p>' +
      '<form class="form mt-5" data-form="login" data-next="' + esc(next) + '"><div class="field"><label>아이디</label><input class="input" name="uid" placeholder="아이디" autocomplete="username"></div>' +
      '<div class="field"><label>비밀번호</label><input class="input" type="password" name="pw" placeholder="비밀번호" autocomplete="current-password"></div><button class="btn btn--block">로그인</button></form>' +
      '<button class="btn btn--accent btn--block mt-3" data-act="demo-login" data-next="' + esc(next) + '">시연 계정(김민지)으로 바로 로그인</button>' +
      '<div class="row mt-4 small" style="justify-content:center"><a href="#/join">회원가입</a><span class="muted">|</span><a href="#/terms">이용약관</a><span class="muted">|</span><a href="#/privacy">개인정보처리방침</a></div>' +
      '<p class="small muted mt-3" style="text-align:center">시안에서는 아이디만 입력해도 로그인됩니다 (예: minji_k). 실제 구축 시 본인인증·비밀번호 암호화를 적용합니다.</p></div></div>';
  }
  function viewJoin() {
    return '<div class="wrap" style="max-width:520px"><div class="card">' + '<h1 style="font-size:22px">회원가입</h1><p class="muted small mt-2">가입하면 봉투 주문과 상차림 대여 신청 내역을 한 곳에서 볼 수 있습니다.</p>' +
      '<form class="form mt-5" data-form="join"><div class="field"><label>이름<span class="req">*</span></label><input class="input" name="name" required></div>' +
      '<div class="field"><label>아이디<span class="req">*</span></label><input class="input" name="loginId" required pattern="[a-z0-9_.]{4,}"><span class="hint">영문 소문자·숫자 4자 이상</span></div>' +
      '<div class="field"><label>비밀번호<span class="req">*</span></label><input class="input" type="password" name="pw" required minlength="8"></div>' +
      '<div class="field"><label>거주 동</label><select class="select" name="area">' + ['새봄동', '한빛1동', '한빛2동', '푸른동', '들꽃동', '기타'].map((a) => '<option>' + a + '</option>').join('') + '</select></div>' +
      '<label class="check"><input type="checkbox" required> [필수] <a href="#/terms" style="text-decoration:underline">이용약관</a> 동의</label>' +
      '<label class="check"><input type="checkbox" required> [필수] <a href="#/privacy" style="text-decoration:underline">개인정보 수집·이용</a> 동의</label>' +
      '<button class="btn btn--block">가입하기</button></form></div></div>';
  }
  function viewPolicy(kind) {
    const terms = [['제1조 (목적)', '이 약관은 재단이 제공하는 홈페이지 서비스(종량제 봉투 온라인 판매, 상차림 세트 대여 신청 등)의 이용 조건을 정합니다.'], ['제2조 (회원가입)', '이용자는 약관에 동의하고 가입 양식을 작성하여 회원가입을 신청합니다.'], ['제3조 (주문 취소·환불)', '결제완료 상태의 주문은 마이페이지에서 취소할 수 있으며, 발송 이후에는 창구로 문의합니다.'], ['제4조 (대여)', '대여 세트는 정해진 날짜에 수령·반납하며, 파손·분실 시 실비가 청구될 수 있습니다.']];
    const priv = [['1. 수집 항목', '이름, 아이디, 연락처, 배송지(택배 주문 시)'], ['2. 이용 목적', '주문 처리·배송, 상차림 대여 확인 및 결과 안내'], ['3. 보유 기간', '회원 탈퇴 시까지. 단, 거래 기록은 관계 법령에 따라 5년 보관'], ['4. 제3자 제공', '택배 배송을 위한 배송업체 제공 외에는 제공하지 않습니다.']];
    const list = kind === 'terms' ? terms : priv;
    return '<div class="wrap" style="max-width:820px">' + pageHead('홈 > 회원', kind === 'terms' ? '이용약관' : '개인정보처리방침', '시안용 예시 문안입니다. 기관 확정 문안으로 교체합니다.') +
      '<div class="card">' + list.map((x) => '<h3 class="mt-4">' + x[0] + '</h3><p class="mt-2">' + x[1] + '</p>').join('') + '</div></div>';
  }
  function viewMypage() {
    if (needLogin()) return false;
    const u = me();
    const tab = ['orders', 'resv', 'msg'].includes(R.q.tab) ? R.q.tab : 'resv';
    const rs = S.reservations.filter((r) => r.memberId === u.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const os = S.orders.filter((o) => o.memberId === u.id).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const ms = S.messages.filter((x) => x.memberId === u.id).sort((a, b) => (a.at < b.at ? 1 : -1));
    let body = '';
    if (tab === 'resv') {
      body = rs.length ? '<table class="tbl tbl--cards"><thead><tr><th>접수번호</th><th>대여일</th><th>세트</th><th>처리 상태</th><th>안내</th><th></th></tr></thead><tbody>' + rs.map((r) => {
        const s = setById(r.setId);
        return '<tr><td class="t-main num">' + r.id + '</td><td data-label="대여일">' + fmtDate(r.date) + '</td><td data-label="세트">' + esc(s ? s.name : '-') + '</td><td data-label="처리 상태">' + rTimeline(r.status) + '</td><td data-label="안내" class="small">' + esc(r.adminNote || '담당자 확인 중') + '</td>' +
          '<td data-label="">' + (r.status === '접수' ? '<button class="btn btn--danger btn--xs" data-act="user-cancel-resv" data-id="' + r.id + '">신청 취소</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>' : empty('예약 내역이 없습니다', '상차림 대여 달력에서 날짜를 골라 신청해 보세요.', ICON.cal) + '<div style="text-align:center"><a class="btn" href="#/rental">대여 달력 보기</a></div>';
    } else if (tab === 'orders') {
      body = os.length ? '<table class="tbl tbl--cards"><thead><tr><th>주문번호</th><th>주문일</th><th>상품</th><th class="t-right">결제 금액</th><th>받는 방법</th><th>처리 상태</th><th></th></tr></thead><tbody>' + os.map((o) =>
        '<tr><td class="t-main num">' + o.id + '</td><td data-label="주문일" class="num">' + o.createdAt.slice(0, 10).replace(/-/g, '.') + '</td><td data-label="상품">' + esc(o.items[0].name) + (o.items.length > 1 ? ' 외 ' + (o.items.length - 1) + '건' : '') + '</td><td data-label="결제 금액" class="t-right num">' + won(o.total) + '</td><td data-label="받는 방법">' + esc(o.receive) + '</td><td data-label="처리 상태">' + statusBadge(o.status) + '</td>' +
        '<td data-label="">' + (o.status === '결제완료' ? '<button class="btn btn--danger btn--xs" data-act="user-cancel-order" data-id="' + o.id + '">주문 취소</button>' : '') + '</td></tr>').join('') + '</tbody></table>'
        : empty('주문 내역이 없습니다', '종량제 봉투를 온라인으로 주문해 보세요.', ICON.bag) + '<div style="text-align:center"><a class="btn" href="#/shop">봉투 구매하기</a></div>';
    } else {
      body = ms.length ? '<ul class="plain latest">' + ms.map((x) => '<li><span>' + esc(x.text) + '</span><time>' + esc(x.at) + '</time></li>').join('') + '</ul>' : empty('받은 안내가 없습니다', '신청 처리 결과가 여기에 표시됩니다.');
    }
    const unread = ms.length;
    return '<div class="wrap">' + pageHead('홈 > 마이페이지', '마이페이지', u.name + '님 (' + u.loginId + ') · ' + u.area) +
      '<div class="grid g3"><div class="card kpi"><span>상차림 예약</span><b>' + rs.filter((r) => r.status !== '취소').length + '건</b></div><div class="card kpi"><span>봉투 주문</span><b>' + os.length + '건</b></div><div class="card kpi"><span>받은 결과 안내</span><b>' + unread + '건</b></div></div>' +
      '<div class="board-tabs mt-5"><a class="' + (tab === 'resv' ? 'is-on' : '') + '" href="#/mypage?tab=resv">예약 내역</a><a class="' + (tab === 'orders' ? 'is-on' : '') + '" href="#/mypage?tab=orders">주문 내역</a><a class="' + (tab === 'msg' ? 'is-on' : '') + '" href="#/mypage?tab=msg">결과 안내함</a></div>' +
      '<div class="card">' + body + '</div><div class="mt-4" style="text-align:right"><button class="btn btn--line btn--sm" data-act="logout">로그아웃</button></div></div>';
  }
  function notFound() {
    return '<div class="wrap"><div class="card">' + empty('페이지를 찾을 수 없습니다', '메뉴에서 다시 선택해 주세요.') + '<div style="text-align:center"><a class="btn" href="#/home">처음으로</a></div></div></div>';
  }

  /* ───────── 관리자 셸 ───────── */
  function adminShell(body) {
    const p = R.path;
    const pend = S.reservations.filter((r) => r.status === '접수').length;
    const newOrders = S.orders.filter((o) => o.status === '결제완료').length;
    const a = (href, icon, label, cnt, exact) => '<a class="' + ((exact ? p === href.slice(1) : p.indexOf(href.slice(1)) === 0) ? 'is-on' : '') + '" href="' + href + '">' + icon + '<span>' + label + '</span>' + (cnt ? '<span class="cnt">' + cnt + '</span>' : '') + '</a>';
    return '<div class="adm"><aside class="adm__side"><div class="adm__brand"><b>' + esc(S.content.orgName) + '</b><span>직원 관리자 · 생활지원팀 이담당</span></div><nav class="adm__nav">' +
      a('#/admin', ICON.home, '대시보드', 0, true) +
      '<div class="grp">운영</div>' + a('#/admin/rental', ICON.cal, '대여 접수 관리', pend) + a('#/admin/shop', ICON.bag, '봉투 판매 관리', newOrders) + a('#/admin/popups', ICON.window, '팝업 관리') +
      '<div class="grp">콘텐츠</div>' + a('#/admin/content', ICON.edit, '기관 정보·메뉴') + a('#/admin/board', ICON.doc, '게시판 관리') + a('#/admin/members', ICON.users, '회원 조회') +
      '<div class="grp">바로가기</div><a href="#/home" target="_self">' + ICON.grid + '<span>홈페이지 보기</span></a></nav></aside><main class="adm__main">' + body + '</main></div>';
  }
  const admHead = (title, desc, actions) => '<div class="row row--between" style="margin-bottom:20px;align-items:flex-end"><div><h1 style="font-size:24px;letter-spacing:-.5px">' + esc(title) + '</h1>' + (desc ? '<p class="muted mt-2">' + esc(desc) + '</p>' : '') + '</div><div class="row">' + (actions || '') + '</div></div>';

  function admDash() {
    const t = todayISO();
    const pend = S.reservations.filter((r) => r.status === '접수');
    const week = S.reservations.filter((r) => r.status !== '취소' && r.date >= t && r.date <= addDays(t, 7));
    const newO = S.orders.filter((o) => o.status === '결제완료');
    const livePop = S.popups.filter((p) => p.active && p.start <= t && p.end >= t);
    const lowStock = S.products.filter((p) => p.stock < 10);
    return admHead('대시보드', fmtDate(t) + ' · 오늘 처리할 일을 모았습니다.') +
      '<div class="grid g4"><div class="card kpi"><span>확인 대기 대여 신청</span><b>' + pend.length + '건</b><a href="#/admin/rental?st=접수">처리하기 →</a></div>' +
      '<div class="card kpi"><span>7일 내 대여 예정</span><b>' + week.length + '건</b><a href="#/admin/rental">달력 보기 →</a></div>' +
      '<div class="card kpi"><span>새 주문(결제완료)</span><b>' + newO.length + '건</b><a href="#/admin/shop/orders?st=결제완료">주문 처리 →</a></div>' +
      '<div class="card kpi"><span>노출 중 팝업</span><b>' + livePop.length + '개</b><a href="#/admin/popups">팝업 관리 →</a></div></div>' +
      '<div class="grid g2 mt-4"><div class="card"><div class="card__head"><h2>확인 대기 대여 신청</h2><a class="small muted" href="#/admin/rental">전체 →</a></div>' +
      (pend.length ? '<div class="list-rows">' + pend.slice(0, 5).map((r) => { const s = setById(r.setId); return '<div class="lrow"><div class="thumb">' + (s ? setArt(s) : '') + '</div><div style="flex:1;min-width:0"><b>' + esc(r.applicant) + '</b> <span class="muted small">' + fmtDate(r.date) + '</span><div class="small muted">' + esc(s ? s.name : '') + '</div></div><button class="btn btn--sm" data-act="resv-step" data-id="' + r.id + '">확인 처리</button></div>'; }).join('') + '</div>' : empty('대기 중인 신청이 없습니다', '새 신청이 오면 여기에 표시됩니다.')) + '</div>' +
      '<div class="card"><div class="card__head"><h2>새 주문</h2><a class="small muted" href="#/admin/shop/orders">전체 →</a></div>' +
      (newO.length ? '<div class="list-rows">' + newO.slice(0, 5).map((o) => '<div class="lrow"><div style="flex:1;min-width:0"><b>' + esc(o.buyer) + '</b> <span class="muted small num">' + o.id + '</span><div class="small muted">' + esc(o.items[0].name) + (o.items.length > 1 ? ' 외 ' + (o.items.length - 1) : '') + ' · ' + esc(o.receive) + '</div></div><b class="num">' + won(o.total) + '</b></div>').join('') + '</div>' : empty('새 주문이 없습니다', '')) +
      (lowStock.length ? '<div class="notice-box notice-box--warm mt-3">재고 부족: ' + lowStock.map((p) => esc(p.name) + ' (' + p.stock + ')').join(', ') + ' · <a href="#/admin/shop" style="text-decoration:underline">상품 관리</a></div>' : '') + '</div></div>';
  }

  /* 팝업 관리 */
  function popState(p) {
    const t = todayISO();
    if (!p.active) return '<span class="badge">숨김</span>';
    if (p.end < t) return '<span class="badge">기간 종료</span>';
    if (p.start > t) return '<span class="badge badge--info">노출 예정</span>';
    return '<span class="badge badge--ok">노출 중</span>';
  }
  function admPopups() {
    const list = S.popups.slice().sort((a, b) => (a.start < b.start ? 1 : -1));
    return admHead('팝업 관리', '채용공고·휴관 안내 등 메인 화면 팝업을 올리고 노출 기간을 정합니다.', '<button class="btn" data-act="popup-edit">' + ICON.plus + ' 새 팝업</button>') +
      '<div class="card" style="padding:4px 20px">' + (list.length ? '<table class="tbl tbl--cards"><thead><tr><th>제목</th><th>노출 기간</th><th>상태</th><th>연결 화면</th><th></th></tr></thead><tbody>' +
      list.map((p) => '<tr><td class="t-main">' + esc(p.title) + '</td><td data-label="노출 기간" class="num">' + p.start.replace(/-/g, '.') + ' ~ ' + p.end.replace(/-/g, '.') + '</td><td data-label="상태">' + popState(p) + '</td><td data-label="연결 화면" class="small muted">' + esc(p.link || '-') + '</td>' +
        '<td data-label=""><div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn--line btn--xs" data-act="popup-edit" data-id="' + p.id + '">수정</button><button class="btn btn--danger btn--xs" data-act="popup-del" data-id="' + p.id + '">삭제</button></div></td></tr>').join('') + '</tbody></table>' : empty('등록된 팝업이 없습니다', '“새 팝업”으로 추가하세요.')) + '</div>' +
      '<p class="small muted mt-3">노출 중인 팝업은 홈페이지 메인에 바로 뜹니다. <a href="#/home" style="text-decoration:underline">메인에서 확인하기</a></p>';
  }

  /* 대여 접수 관리 */
  function rentalTabs(on) {
    return '<div class="subtabs">' + [['#/admin/rental', '예약 현황'], ['#/admin/rental/sets', '대여 세트 관리'], ['#/admin/rental/settings', '대여 요일·휴관일']].map((x) => '<a class="' + (x[0] === on ? 'is-on' : '') + '" href="' + x[0] + '">' + x[1] + '</a>').join('') + '</div>';
  }
  function admRental() {
    const { y, m, prev, next } = ymFrom(R.q);
    const st = R.q.st || '';
    const sel = R.q.day || '';
    const focus = R.q.focus || '';
    const t = todayISO();
    const cal = monthGrid(y, m, (date, d, out) => {
      if (out) return '<div class="cal__cell is-out"><span class="cal__d">' + d.getDate() + '</span></div>';
      const info = dayInfo(date);
      const rs = S.reservations.filter((r) => r.date === date && r.status !== '취소');
      const cls = ['cal__cell', 'is-link', d.getDay() === 0 ? 'sun' : '', d.getDay() === 6 ? 'sat' : '', info.hol ? 'hol' : '', date === t ? 'is-today' : '', info.off ? 'is-off' : '', date === sel ? 'is-sel' : ''];
      let inner = '<span class="cal__d">' + d.getDate() + '</span>' + (info.off ? '<span class="cal__tag">' + esc(info.off) + '</span>' : '');
      inner += rs.slice(0, 3).map((r) => { const s = setById(r.setId); return '<span class="adm-dot badge--' + (r.status === '접수' ? 'warn' : r.status === '확인' ? 'info' : 'ok') + '">' + esc(r.applicant) + ' · ' + esc(s ? itemName(s.item) : '') + '</span>'; }).join('');
      if (rs.length > 3) inner += '<span class="small muted adm-more">+' + (rs.length - 3) + '건</span>';
      if (rs.length) inner += '<span class="adm-cnt' + (rs.some((r) => r.status === '접수') ? ' is-wait' : '') + '" aria-label="예약 ' + rs.length + '건">●' + rs.length + '</span>';
      return '<div class="' + cls.join(' ') + '" data-href="#/admin/rental?ym=' + y + '-' + pad(m + 1) + '&day=' + date + '" tabindex="0" role="button">' + inner + '</div>';
    });
    let list = S.reservations.slice();
    if (sel) list = list.filter((r) => r.date === sel);
    if (st) list = list.filter((r) => r.status === st);
    list.sort((a, b) => (a.date === b.date ? (a.id < b.id ? -1 : 1) : a.date < b.date ? -1 : 1));
    const counts = ['접수', '확인', '완료', '취소'].map((s) => [s, S.reservations.filter((r) => r.status === s && (!sel || r.date === sel)).length]);
    const qs = (o) => '#/admin/rental?' + Object.entries(Object.assign({ ym: y + '-' + pad(m + 1), day: sel, st }, o)).filter((e) => e[1]).map((e) => e[0] + '=' + encodeURIComponent(e[1])).join('&');
    return admHead('대여 접수 관리', '신청을 확인하고 처리 상태를 바꾸면 신청자 마이페이지에 결과 안내가 남습니다.') + rentalTabs('#/admin/rental') +
      '<div class="grid" style="grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:20px;align-items:start" data-r="cart">' +
      '<div class="card"><div class="cal-head"><a class="iconbtn" href="#/admin/rental?ym=' + prev + '" aria-label="이전 달">' + ICON.left + '</a><h2>' + y + '년 ' + (m + 1) + '월</h2><a class="iconbtn" href="#/admin/rental?ym=' + next + '" aria-label="다음 달">' + ICON.right + '</a></div>' + cal +
      '<div class="cal-legend"><span><i style="background:var(--c-warn-50)"></i>접수</span><span><i style="background:var(--c-info-50)"></i>확인</span><span><i style="background:var(--c-ok-50)"></i>완료</span><span class="muted">날짜를 누르면 그날 예약만 봅니다</span></div></div>' +
      '<div class="card"><div class="card__head"><h2>' + (sel ? fmtDate(sel) + ' 예약' : '전체 예약 목록') + '</h2>' + (sel ? '<a class="btn btn--line btn--xs" href="' + qs({ day: '' }) + '">날짜 선택 해제</a>' : '') + '</div>' +
      '<div class="chips"><a class="chip ' + (!st ? 'is-on' : '') + '" href="' + qs({ st: '' }) + '">전체</a>' + counts.map((c) => '<a class="chip ' + (st === c[0] ? 'is-on' : '') + '" href="' + qs({ st: c[0] }) + '">' + c[0] + ' ' + c[1] + '</a>').join('') + '</div>' +
      (list.length ? '<div class="list-rows mt-3">' + list.map((r) => {
        const s = setById(r.setId);
        const nextSt = { '접수': '확인', '확인': '완료' }[r.status];
        return '<div class="lrow" style="align-items:flex-start' + (r.id === focus ? ';background:var(--c-accent-50);margin:0 -10px;padding:12px 10px;border-radius:8px' : '') + '"><div class="thumb">' + (s ? setArt(s) : '') + '</div><div style="flex:1;min-width:0">' +
          '<div class="row" style="gap:6px"><b>' + esc(r.applicant) + '</b>' + statusBadge(r.status) + '<span class="small muted num">' + r.id + '</span></div>' +
          '<div class="small">' + fmtDate(r.date) + ' · ' + esc(s ? s.name : '삭제된 세트') + ' · ' + esc(r.event) + '</div>' + (r.memo ? '<div class="small muted">요청: ' + esc(r.memo) + '</div>' : '') +
          '<div class="row mt-2" style="gap:6px">' + (nextSt ? '<button class="btn btn--xs" data-act="resv-step" data-id="' + r.id + '">' + nextSt + ' 처리</button>' : '') + (r.status !== '취소' && r.status !== '완료' ? '<button class="btn btn--danger btn--xs" data-act="resv-cancel" data-id="' + r.id + '">취소 처리</button>' : '') + '</div></div></div>';
      }).join('') + '</div>' : empty('해당하는 예약이 없습니다', '다른 날짜나 상태를 선택해 보세요.', ICON.cal)) + '</div></div>';
  }
  function admSets() {
    return admHead('대여 세트 관리', '세트 사진과 구성품을 등록하면 주민 화면 세트 목록에 바로 나옵니다.', '<button class="btn" data-act="set-edit">' + ICON.plus + ' 세트 등록</button>') + rentalTabs('#/admin/rental/sets') +
      window.RENTAL_ITEMS.map((it) => {
        const ss = S.sets.filter((s) => s.item === it.id);
        return '<h2 class="section-title mt-5" style="font-size:18px">' + it.name + ' <span class="muted small">' + ss.length + '세트 · 대여료 ' + won(it.fee) + '</span></h2><div class="grid g4">' + (ss.map((s) => '<div class="set-card' + (s.active ? '' : ' is-taken') + '"><div class="set-card__img">' + setArt(s) + (s.active ? '' : '<span class="badge">대여 중지</span>') + '</div><div class="set-card__body"><b>' + esc(s.name) + '</b><span class="small muted">구성품 ' + s.comps.length + '종 · ' + esc(s.size) + '</span>' +
          '<div class="row"><button class="btn btn--line btn--sm" style="flex:1" data-act="set-edit" data-id="' + s.id + '">수정</button><button class="btn btn--line btn--sm" data-act="set-toggle" data-id="' + s.id + '">' + (s.active ? '중지' : '재개') + '</button></div></div></div>').join('') || '<div class="card">' + empty('등록된 세트가 없습니다', '') + '</div>') + '</div>';
      }).join('');
  }
  function admRentalSettings() {
    const cd = S.settings.closedDates.slice().sort((a, b) => (a.date < b.date ? -1 : 1));
    return admHead('대여 요일·휴관일', '여기서 바꾼 설정은 주민 예약 달력에 즉시 반영됩니다.') + rentalTabs('#/admin/rental/settings') +
      '<div class="grid g2" data-r="cart"><form class="card form" data-form="rental-days"><h2>대여 요일</h2><div class="chips">' + DOW.map((d, i) => '<label class="check chip ' + (S.settings.rentalDays.includes(i) ? 'is-on' : '') + '"><input type="checkbox" name="d" value="' + i + '"' + (S.settings.rentalDays.includes(i) ? ' checked' : '') + ' data-act="chipcheck"> ' + d + '</label>').join('') + '</div>' +
      '<div class="f2"><div class="field"><label>신청 마감 (대여일 며칠 전)</label><input class="input" type="number" min="0" max="14" name="lead" value="' + S.settings.leadDays + '"></div><div class="field"><label>몇 일 앞까지 받을지</label><input class="input" type="number" min="14" max="180" name="max" value="' + S.settings.maxDays + '"></div></div>' +
      '<p class="small muted">공휴일은 자동으로 휴관 표시됩니다.</p><div><button class="btn">저장</button></div></form>' +
      '<div class="card"><h2>임시 휴관일</h2><form class="row mt-3" data-form="closed-add"><input class="input" type="date" name="date" required style="width:auto;flex:1;min-width:150px"><input class="input" name="reason" placeholder="사유 (예: 시설 점검)" required style="width:auto;flex:1;min-width:150px"><button class="btn">추가</button></form>' +
      (cd.length ? '<div class="list-rows mt-3">' + cd.map((c) => '<div class="lrow"><b class="num">' + fmtDate(c.date) + '</b><span style="flex:1">' + esc(c.reason) + '</span>' + (S.reservations.some((r) => r.date === c.date && r.status !== '취소') ? '<span class="badge badge--warn">예약 있음</span>' : '') + '<button class="btn btn--danger btn--xs" data-act="closed-del" data-date="' + c.date + '">삭제</button></div>').join('') + '</div>' : empty('지정된 임시 휴관일이 없습니다', '')) + '</div></div>';
  }

  /* 봉투 판매 관리 */
  function shopTabs(on) {
    return '<div class="subtabs">' + [['#/admin/shop', '상품·가격 관리'], ['#/admin/shop/orders', '주문 관리']].map((x) => '<a class="' + (x[0] === on ? 'is-on' : '') + '" href="' + x[0] + '">' + x[1] + '</a>').join('') + '</div>';
  }
  function admShop() {
    return admHead('봉투 판매 관리', '상품과 가격을 바꾸면 판매 화면에 바로 반영됩니다.', '<button class="btn" data-act="prod-edit">' + ICON.plus + ' 상품 등록</button>') + shopTabs('#/admin/shop') +
      '<div class="card" style="padding:4px 20px"><table class="tbl tbl--cards"><thead><tr><th></th><th>상품명</th><th>종류</th><th>용량·단위</th><th class="t-right">가격</th><th class="t-right">재고</th><th>판매</th><th></th></tr></thead><tbody>' +
      S.products.map((p) => '<tr><td data-label=""><div class="thumb" style="width:44px;height:44px">' + bagArt(p) + '</div></td><td class="t-main">' + esc(p.name) + '</td><td data-label="종류">' + esc(p.type) + '</td><td data-label="용량·단위">' + esc(p.vol) + ' · ' + esc(p.unit) + '</td><td data-label="가격" class="t-right num">' + won(p.price) + '</td>' +
        '<td data-label="재고" class="t-right num">' + (p.stock <= 0 ? '<span class="badge badge--danger">품절</span>' : p.stock < 10 ? '<span class="badge badge--warn">' + p.stock + '</span>' : p.stock) + '</td><td data-label="판매">' + (p.onSale ? '<span class="badge badge--ok">판매 중</span>' : '<span class="badge">숨김</span>') + '</td>' +
        '<td data-label=""><button class="btn btn--line btn--xs" data-act="prod-edit" data-id="' + p.id + '">수정</button></td></tr>').join('') + '</tbody></table></div>';
  }
  const O_STEPS = ['결제완료', '상품준비', '발송완료', '수령완료'];
  function admOrders() {
    const st = R.q.st || '';
    const kw = (R.q.q || '').trim();
    const list = S.orders.filter((o) => (!st || o.status === st) && (!kw || o.buyer.includes(kw) || o.id.includes(kw))).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const all = O_STEPS.concat(['취소']);
    return admHead('주문 관리', '주문을 확인하고 처리 상태를 바꾸면 주문자 마이페이지에 반영됩니다.') + shopTabs('#/admin/shop/orders') +
      '<form class="toolbar" data-form="order-search"><div class="chips">' + ['전체'].concat(all).map((s) => '<a class="chip ' + ((s === '전체' ? !st : st === s) ? 'is-on' : '') + '" href="#/admin/shop/orders' + (s === '전체' ? '' : '?st=' + encodeURIComponent(s)) + '">' + s + ' ' + (s === '전체' ? S.orders.length : S.orders.filter((o) => o.status === s).length) + '</a>').join('') + '</div>' +
      '<input class="input" name="q" placeholder="주문자·주문번호" value="' + esc(kw) + '" style="margin-left:auto"><button class="btn btn--sm">검색</button></form>' +
      '<div class="card" style="padding:4px 20px">' + (list.length ? '<table class="tbl tbl--cards"><thead><tr><th>주문번호</th><th>주문일시</th><th>주문자</th><th>상품</th><th class="t-right">금액</th><th>받는 방법</th><th>처리 상태</th></tr></thead><tbody>' +
      list.map((o) => '<tr><td class="t-main num">' + o.id + '</td><td data-label="주문일시" class="num">' + esc(o.createdAt) + '</td><td data-label="주문자">' + esc(o.buyer) + '</td><td data-label="상품" class="small"><span class="v">' + o.items.map((i) => esc(i.name) + ' ×' + i.qty).join('<br>') + '</span></td><td data-label="금액" class="t-right num"><span class="v">' + won(o.total) + '<span class="small muted d-block">' + esc(o.method) + '</span></span></td><td data-label="받는 방법"><span class="v">' + esc(o.receive) + '</span></td>' +
        '<td data-label="처리 상태"><select class="select" style="height:34px;min-width:110px" data-act="order-status" data-id="' + o.id + '"' + (o.status === '취소' ? ' disabled' : '') + '>' + all.map((s) => '<option' + (s === o.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></td></tr>').join('') + '</tbody></table>' : empty('해당하는 주문이 없습니다', '다른 상태를 선택해 보세요.', ICON.bag)) + '</div>';
  }

  /* 기관 정보·메뉴 */
  function admContent() {
    const c = S.content;
    return admHead('기관 정보·메뉴 관리', '기관명·기관장·배너·임원·메뉴를 직접 바꿉니다. 저장하면 홈페이지에 바로 반영됩니다.', '<a class="btn btn--line" href="#/home">홈페이지에서 확인</a>') +
      '<form data-form="content" class="grid g2" style="align-items:start" data-r="cart">' +
      '<div class="card form"><h2>기관 기본 정보</h2><div class="f2"><div class="field"><label>기관명</label><input class="input" name="orgName" value="' + esc(c.orgName) + '" required></div><div class="field"><label>영문명</label><input class="input" name="orgNameEn" value="' + esc(c.orgNameEn) + '"></div></div>' +
      '<div class="f2"><div class="field"><label>기관장 직위</label><input class="input" name="ceoTitle" value="' + esc(c.ceoTitle) + '"></div><div class="field"><label>기관장 이름</label><input class="input" name="ceoName" value="' + esc(c.ceoName) + '" required></div></div>' +
      '<div class="field"><label>기관장 인사말</label><textarea class="textarea" name="greeting" rows="5">' + esc(c.greeting) + '</textarea></div>' +
      '<div class="field"><label>비전</label><input class="input" name="vision" value="' + esc(c.vision) + '"></div>' +
      '<h2 class="mt-3">메인 배너</h2><div class="field"><label>큰 문구 (줄바꿈 가능)</label><textarea class="textarea" name="bannerTitle" rows="2" style="min-height:70px">' + esc(c.bannerTitle) + '</textarea></div><div class="field"><label>보조 문구</label><input class="input" name="bannerSub" value="' + esc(c.bannerSub) + '"></div></div>' +
      '<div><div class="card form"><div class="card__head" style="margin:0"><h2>임원 정보</h2><button type="button" class="btn btn--line btn--xs" data-act="exec-add">' + ICON.plus + ' 행 추가</button></div><div id="exec-rows" class="grid" style="gap:8px">' +
      c.executives.map((e, i) => execRow(e, i)).join('') + '</div></div>' +
      '<div class="card form mt-4"><h2>메뉴 노출</h2><p class="small muted">종료된 사업이나 쓰지 않는 게시판은 끄면 메뉴에서 사라집니다.</p><div class="lbl" style="font-weight:600">사업 소개</div><div class="grid" style="gap:6px">' +
      c.biz.map((b) => '<label class="check"><input type="checkbox" name="biz_' + b.id + '"' + (b.visible ? ' checked' : '') + '> ' + esc(b.name) + '</label>').join('') + '</div>' +
      '<div class="lbl mt-2" style="font-weight:600">알림마당 게시판</div><div class="grid g2" style="gap:6px">' + Object.keys(BOARDS).map((k) => '<label class="check"><input type="checkbox" name="board_' + k + '"' + (c.boards[k] ? ' checked' : '') + '> ' + BOARDS[k] + '</label>').join('') + '</div></div>' +
      '<div class="mt-4" style="text-align:right"><button class="btn">변경 내용 저장</button></div></div></form>';
  }
  const execRow = (e) => '<div class="row exec-row" style="flex-wrap:nowrap;gap:6px"><input class="input" name="ex_role" value="' + esc(e.role) + '" placeholder="직위" style="flex:1"><input class="input" name="ex_name" value="' + esc(e.name) + '" placeholder="성명" style="flex:1"><input class="input" name="ex_term" value="' + esc(e.term) + '" placeholder="임기" style="flex:1.4"><button type="button" class="xbtn" data-act="exec-rm" aria-label="행 삭제">' + ICON.trash + '</button></div>';

  /* 게시판 관리 */
  function admBoard() {
    const type = BOARDS[R.q.type] ? R.q.type : '';
    const list = S.posts.filter((p) => !type || p.type === type).sort((a, b) => (a.date < b.date ? 1 : -1));
    return admHead('게시판 관리', '공지·채용·언론보도·ESG·경영공시·윤리경영 게시글을 등록·수정·삭제합니다.', '<button class="btn" data-act="post-edit">' + ICON.plus + ' 글쓰기</button>') +
      '<div class="chips" style="margin-bottom:16px"><a class="chip ' + (!type ? 'is-on' : '') + '" href="#/admin/board">전체 ' + S.posts.length + '</a>' + Object.keys(BOARDS).map((k) => '<a class="chip ' + (type === k ? 'is-on' : '') + '" href="#/admin/board?type=' + k + '">' + BOARDS[k] + ' ' + S.posts.filter((p) => p.type === k).length + '</a>').join('') + '</div>' +
      '<div class="card" style="padding:4px 20px">' + (list.length ? '<table class="tbl tbl--cards"><thead><tr><th>게시판</th><th>제목</th><th>담당</th><th>등록일</th><th class="t-right">조회</th><th></th></tr></thead><tbody>' +
      list.map((p) => '<tr><td data-label="게시판"><span class="badge badge--primary">' + BOARDS[p.type] + '</span></td><td class="t-main"><a class="tlink" href="#/post/' + p.id + '">' + esc(p.title) + '</a></td><td data-label="담당">' + esc(p.author) + '</td><td data-label="등록일" class="num">' + p.date.replace(/-/g, '.') + '</td><td data-label="조회" class="t-right num">' + p.views + '</td>' +
        '<td data-label=""><div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn btn--line btn--xs" data-act="post-edit" data-id="' + p.id + '">수정</button><button class="btn btn--danger btn--xs" data-act="post-del" data-id="' + p.id + '">삭제</button></div></td></tr>').join('') + '</tbody></table>' : empty('게시글이 없습니다', '“글쓰기”로 첫 글을 올려 보세요.', ICON.doc)) + '</div>';
  }
  function admMembers() {
    const kw = (R.q.q || '').trim();
    const list = S.members.filter((m) => !kw || m.name.includes(kw) || m.loginId.includes(kw) || m.area.includes(kw));
    return admHead('회원 조회', '회원별 주문·예약 이용 현황을 봅니다. (연락처 등 민감 정보는 마스킹)') +
      '<form class="toolbar" data-form="member-search"><input class="input" name="q" placeholder="이름·아이디·동" value="' + esc(kw) + '"><button class="btn btn--sm">검색</button><span class="muted small" style="margin-left:auto">회원 ' + list.length + '명</span></form>' +
      '<div class="card" style="padding:4px 20px">' + (list.length ? '<table class="tbl tbl--cards"><thead><tr><th>이름</th><th>아이디</th><th>거주 동</th><th>가입일</th><th class="t-right">주문</th><th class="t-right">예약</th></tr></thead><tbody>' +
      list.map((m) => '<tr><td class="t-main">' + esc(m.name) + '</td><td data-label="아이디">' + esc(m.loginId) + '</td><td data-label="거주 동">' + esc(m.area) + '</td><td data-label="가입일" class="num">' + m.joined.replace(/-/g, '.') + '</td><td data-label="주문" class="t-right num">' + S.orders.filter((o) => o.memberId === m.id).length + '건</td><td data-label="예약" class="t-right num">' + S.reservations.filter((r) => r.memberId === m.id).length + '건</td></tr>').join('') + '</tbody></table>' : empty('검색 결과가 없습니다', '')) + '</div>';
  }

  /* ───────── 모달 ───────── */
  let modalSave = null;
  function openModal(title, body, onSave, opts) {
    opts = opts || {};
    $modal.innerHTML = '<div class="modal-bg" data-act="modal-bg"><div class="modal ' + (opts.wide ? 'modal--wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><form data-form="modal"><div class="modal__head"><h3>' + esc(title) + '</h3><button type="button" class="xbtn" data-act="modal-close" aria-label="닫기">' + ICON.x + '</button></div>' +
      '<div class="modal__body form">' + body + '</div>' + (opts.noFoot ? '' : '<div class="modal__foot"><button type="button" class="btn btn--line" data-act="modal-close">취소</button><button class="btn">' + (opts.ok || '저장') + '</button></div>') + '</form></div></div>';
    modalSave = onSave;
    const f = $modal.querySelector('input,textarea,select'); if (f) f.focus();
  }
  const closeModal = () => { $modal.innerHTML = ''; modalSave = null; };
  const fld = (label, html, hint) => '<div class="field"><label>' + label + '</label>' + html + (hint ? '<span class="hint">' + hint + '</span>' : '') + '</div>';

  function confirmBox(msg, ok, fn) {
    openModal('확인', '<p>' + esc(msg) + '</p>', () => { fn(); return true; }, { ok });
  }

  /* ───────── 액션 ───────── */
  function addMsg(memberId, text, ref) { S.messages.push({ memberId, at: nowStamp(), text, ref }); }
  const NOTE = {
    '확인': '예약이 확인되었습니다. 대여일 오전 10시~12시에 생활지원팀 창구에서 수령해 주세요.',
    '완료': '반납 확인되었습니다. 이용해 주셔서 감사합니다.'
  };
  function setResvStatus(r, st, note) {
    r.status = st; r.adminNote = note || NOTE[st] || '';
    addMsg(r.memberId, '[상차림 대여 ' + st + '] ' + r.adminNote, r.id);
    save();
  }

  const actions = {
    reset() { confirmBox('모든 변경 내용을 지우고 처음 상태로 되돌릴까요?', '초기화', () => { S = clone(window.SEED); showPopups._closed = {}; save(); closeModal(); toast('데모를 처음 상태로 되돌렸습니다.'); go('#/home'); }); },
    menu() { const g = document.getElementById('gnb'); if (g) g.classList.toggle('is-open'); },
    logout(el, e) { e.preventDefault(); S.session = null; save(); toast('로그아웃되었습니다.'); go('#/home'); },
    'demo-login'(el) { S.session = 'm1'; save(); toast('김민지님, 환영합니다.'); go('#' + (el.dataset.next || '/mypage')); },
    'popup-close'(el) { showPopups._closed[el.dataset.id] = 1; showPopups(); },
    'popup-today'(el) { S.dismissed[el.dataset.id] = todayISO(); save(); showPopups(); },
    'popup-go'(el) { showPopups._closed[el.dataset.id] = 1; },
    'add-cart'(el) {
      const p = S.products.find((x) => x.id === el.dataset.id); if (!p) return;
      const line = S.cart.find((c) => c.pid === p.id);
      const cur = line ? line.qty : 0;
      if (cur + 1 > p.stock) { toast('재고가 부족합니다. (남은 재고 ' + p.stock + '묶음)', true); return; }
      if (line) line.qty++; else S.cart.push({ pid: p.id, qty: 1 });
      save(); render._same = true; render(); toast(p.name + ' 을(를) 장바구니에 담았습니다.');
    },
    qty(el) {
      const line = S.cart.find((c) => c.pid === el.dataset.id); if (!line) return;
      const p = S.products.find((x) => x.id === line.pid);
      const n = line.qty + Number(el.dataset.d);
      if (n < 1) return;
      if (n > p.stock) { toast('재고가 부족합니다.', true); return; }
      line.qty = n; save(); render._same = true; render();
    },
    'rm-cart'(el) { S.cart = S.cart.filter((c) => c.pid !== el.dataset.id); save(); render._same = true; render(); toast('장바구니에서 뺐습니다.'); },
    recv(el) {
      chip(el);
      const visit = el.value === '방문수령';
      document.getElementById('addr-field').hidden = visit;
      document.getElementById('visit-note').hidden = !visit;
      const sum = Number(document.getElementById('pay-amt').dataset.sum);
      document.getElementById('ship-amt').textContent = won(visit ? 0 : 3000);
      document.getElementById('pay-amt').textContent = won(sum + (visit ? 0 : 3000));
    },
    chipradio(el) { chip(el); },
    chipcheck(el) { el.closest('.chip').classList.toggle('is-on', el.checked); },
    'user-cancel-resv'(el) {
      const r = S.reservations.find((x) => x.id === el.dataset.id);
      confirmBox('이 예약 신청을 취소할까요? 취소하면 다른 분이 이 세트를 신청할 수 있습니다.', '신청 취소', () => { setResvStatus(r, '취소', '신청자 요청으로 취소되었습니다.'); closeModal(); render._same = true; render(); toast('예약 신청을 취소했습니다.'); });
    },
    'user-cancel-order'(el) {
      const o = S.orders.find((x) => x.id === el.dataset.id);
      confirmBox('이 주문을 취소할까요? 결제 금액은 결제 수단으로 환불됩니다.', '주문 취소', () => { cancelOrder(o); closeModal(); render._same = true; render(); toast('주문을 취소했습니다. 환불이 진행됩니다.'); });
    },
    'resv-step'(el) {
      const r = S.reservations.find((x) => x.id === el.dataset.id);
      const nx = { '접수': '확인', '확인': '완료' }[r.status]; if (!nx) return;
      openModal('처리 상태: ' + r.status + ' → ' + nx, '<p><b>' + esc(r.applicant) + '</b>님 · ' + fmtDate(r.date) + '</p>' + fld('신청자에게 보낼 안내', '<textarea class="textarea" name="note">' + esc(NOTE[nx]) + '</textarea>', '마이페이지 결과 안내함에 남고, 실제 구축 시 문자로 발송됩니다.'),
        (fd) => { setResvStatus(r, nx, fd.get('note')); toast(r.applicant + '님 예약을 “' + nx + '” 처리했습니다.'); return true; }, { ok: nx + ' 처리' });
    },
    'resv-cancel'(el) {
      const r = S.reservations.find((x) => x.id === el.dataset.id);
      openModal('예약 취소 처리', '<p><b>' + esc(r.applicant) + '</b>님 · ' + fmtDate(r.date) + '</p>' + fld('취소 사유 (신청자에게 안내)', '<select class="select" name="reason"><option>신청자 요청으로 취소되었습니다.</option><option>세트 점검으로 대여가 어려워 취소되었습니다. 다른 날짜로 다시 신청해 주세요.</option><option>기관 사정으로 취소되었습니다. 불편을 드려 죄송합니다.</option></select>'),
        (fd) => { setResvStatus(r, '취소', fd.get('reason')); toast('예약을 취소 처리했습니다.'); return true; }, { ok: '취소 처리' });
    },
    'popup-edit'(el) {
      const p = S.popups.find((x) => x.id === el.dataset.id) || { title: '', body: '', start: todayISO(), end: addDays(todayISO(), 14), link: '#/board/recruit', active: true, tone: 'primary' };
      openModal(p.id ? '팝업 수정' : '새 팝업 등록',
        fld('제목<span class="req">*</span>', '<input class="input" name="title" required value="' + esc(p.title) + '" placeholder="예: 2027년 상반기 채용 공고">') +
        fld('내용<span class="req">*</span>', '<textarea class="textarea" name="body" required>' + esc(p.body) + '</textarea>') +
        '<div class="f2">' + fld('노출 시작일', '<input class="input" type="date" name="start" required value="' + p.start + '">') + fld('노출 종료일', '<input class="input" type="date" name="end" required value="' + p.end + '">') + '</div>' +
        '<div class="f2">' + fld('누르면 이동할 화면', '<select class="select" name="link">' + [['#/board/recruit', '채용공고'], ['#/board/notice', '공지사항'], ['#/rental', '상차림 대여'], ['#/shop', '봉투 구매']].map((o) => '<option value="' + o[0] + '"' + (o[0] === p.link ? ' selected' : '') + '>' + o[1] + '</option>').join('') + '</select>') +
        fld('색상', '<select class="select" name="tone"><option value="primary"' + (p.tone !== 'warm' ? ' selected' : '') + '>청록 (기본)</option><option value="warm"' + (p.tone === 'warm' ? ' selected' : '') + '>황토 (안내)</option></select>') + '</div>' +
        '<label class="check"><input type="checkbox" name="active"' + (p.active ? ' checked' : '') + '> 노출 사용</label>',
        (fd) => {
          if (fd.get('end') < fd.get('start')) { toast('종료일이 시작일보다 빠릅니다.', true); return false; }
          Object.assign(p, { title: fd.get('title').trim(), body: fd.get('body').trim(), start: fd.get('start'), end: fd.get('end'), link: fd.get('link'), tone: fd.get('tone'), active: !!fd.get('active') });
          if (!p.id) { p.id = 'PU' + Date.now(); S.popups.push(p); }
          save(); toast('팝업을 저장했습니다. ' + (p.start <= todayISO() && p.end >= todayISO() && p.active ? '메인에 바로 노출됩니다.' : '')); return true;
        });
    },
    'popup-del'(el) { const p = S.popups.find((x) => x.id === el.dataset.id); confirmBox('“' + p.title + '” 팝업을 삭제할까요?', '삭제', () => { S.popups = S.popups.filter((x) => x !== p); save(); closeModal(); render(); toast('팝업을 삭제했습니다.'); }); },
    'set-edit'(el) {
      const s = setById(el.dataset.id) || { item: 'baek', name: '', comps: [], size: '', cautions: ['수령 다음 날 오후 4시까지 반납해 주세요.'], fee: 10000, active: true, photo: '', cloth: '#efe6d8', accent: '#a48b6c', screen: '#efe9e1' };
      openModal(s.id ? '대여 세트 수정' : '대여 세트 등록',
        '<div class="grid" style="grid-template-columns:200px 1fr;gap:16px" data-r="cart"><div><div class="set-card__img" id="set-prev" style="border-radius:8px">' + setArt(s) + '</div><label class="btn btn--line btn--sm btn--block mt-2" style="cursor:pointer">사진 올리기<input type="file" accept="image/*" data-act="set-photo" hidden></label>' +
        (s.photo ? '<label class="check mt-2 small"><input type="checkbox" name="rmphoto"> 사진 삭제</label>' : '') + '<p class="small muted mt-2">사진이 없으면 구성 예시 그림이 나옵니다.</p><input type="hidden" name="photo" value=""></div>' +
        '<div class="form">' + fld('세트 이름<span class="req">*</span>', '<input class="input" name="name" required value="' + esc(s.name) + '">') +
        '<div class="f2">' + fld('품목', '<select class="select" name="item">' + window.RENTAL_ITEMS.map((i) => '<option value="' + i.id + '"' + (i.id === s.item ? ' selected' : '') + '>' + i.name + '</option>').join('') + '</select>') + fld('대여료(원)', '<input class="input" type="number" name="fee" min="0" step="1000" value="' + s.fee + '">') + '</div></div></div>' +
        fld('구성품 (한 줄에 하나)<span class="req">*</span>', '<textarea class="textarea" name="comps" required>' + esc(s.comps.join('\n')) + '</textarea>') +
        fld('보관 크기', '<input class="input" name="size" value="' + esc(s.size) + '" placeholder="예: 상자 2개 · 60 × 45 × 40cm">') +
        fld('주의사항 (한 줄에 하나)', '<textarea class="textarea" name="cautions">' + esc(s.cautions.join('\n')) + '</textarea>') +
        '<label class="check"><input type="checkbox" name="active"' + (s.active ? ' checked' : '') + '> 대여 받기</label>',
        (fd) => {
          const lines = (k) => String(fd.get(k) || '').split('\n').map((x) => x.trim()).filter(Boolean);
          Object.assign(s, { name: fd.get('name').trim(), item: fd.get('item'), fee: Number(fd.get('fee')) || 0, comps: lines('comps'), size: fd.get('size').trim(), cautions: lines('cautions'), active: !!fd.get('active') });
          if (fd.get('photo')) s.photo = fd.get('photo');
          if (fd.get('rmphoto')) s.photo = '';
          if (!s.id) { s.id = 'S' + pad(S.sets.length + 1) + Date.now().toString().slice(-3); S.sets.push(s); }
          save(); toast('세트를 저장했습니다. 주민 화면 세트 목록에 반영됩니다.'); return true;
        }, { wide: true });
    },
    'set-toggle'(el) { const s = setById(el.dataset.id); s.active = !s.active; save(); render._same = true; render(); toast(s.name + (s.active ? ' 대여를 다시 받습니다.' : ' 대여를 중지했습니다.')); },
    'closed-del'(el) { S.settings.closedDates = S.settings.closedDates.filter((c) => c.date !== el.dataset.date); save(); render._same = true; render(); toast('휴관일을 삭제했습니다.'); },
    'prod-edit'(el) {
      const p = S.products.find((x) => x.id === el.dataset.id) || { type: '일반용', vol: '', unit: '10매', price: 0, stock: 0, onSale: true, color: '#f2c94c', name: '' };
      openModal(p.id ? '상품 수정' : '상품 등록',
        fld('상품명<span class="req">*</span>', '<input class="input" name="name" required value="' + esc(p.name) + '">') +
        '<div class="f2">' + fld('종류', '<select class="select" name="type">' + ['일반용', '음식물용', '재사용', '불연성 마대'].map((t) => '<option' + (t === p.type ? ' selected' : '') + '>' + t + '</option>').join('') + '</select>') + fld('용량<span class="req">*</span>', '<input class="input" name="vol" required value="' + esc(p.vol) + '" placeholder="예: 20L">') + '</div>' +
        '<div class="f2">' + fld('판매 단위', '<input class="input" name="unit" value="' + esc(p.unit) + '">') + fld('가격(원)<span class="req">*</span>', '<input class="input" type="number" min="0" step="10" name="price" required value="' + p.price + '">') + '</div>' +
        '<div class="f2">' + fld('재고(묶음)', '<input class="input" type="number" min="0" name="stock" value="' + p.stock + '">') + '<div class="field"><span class="lbl">&nbsp;</span><label class="check"><input type="checkbox" name="onSale"' + (p.onSale ? ' checked' : '') + '> 판매 화면에 노출</label></div></div>',
        (fd) => {
          const type = fd.get('type');
          Object.assign(p, { name: fd.get('name').trim(), type, vol: fd.get('vol').trim(), unit: fd.get('unit').trim(), price: Number(fd.get('price')) || 0, stock: Number(fd.get('stock')) || 0, onSale: !!fd.get('onSale'),
            color: { '일반용': '#f2c94c', '음식물용': '#7dbb6e', '재사용': '#6fa8dc', '불연성 마대': '#c98f5a' }[type] });
          if (!p.id) { p.id = 'P' + Date.now().toString().slice(-5); S.products.push(p); }
          save(); toast('상품을 저장했습니다. 판매 화면에 반영됩니다.'); return true;
        });
    },
    'exec-add'() { document.getElementById('exec-rows').insertAdjacentHTML('beforeend', execRow({ role: '', name: '', term: '' })); },
    'exec-rm'(el) { el.closest('.exec-row').remove(); },
    'post-edit'(el) {
      const p = S.posts.find((x) => x.id === el.dataset.id) || { type: R.q.type || 'notice', title: '', body: '', author: '경영지원팀' };
      openModal(p.id ? '게시글 수정' : '글쓰기',
        '<div class="f2">' + fld('게시판', '<select class="select" name="type">' + Object.keys(BOARDS).map((k) => '<option value="' + k + '"' + (k === p.type ? ' selected' : '') + '>' + BOARDS[k] + '</option>').join('') + '</select>') + fld('담당 부서', '<select class="select" name="author">' + ['경영지원팀', '일자리사업팀', '생활지원팀'].map((a) => '<option' + (a === p.author ? ' selected' : '') + '>' + a + '</option>').join('') + '</select>') + '</div>' +
        fld('제목<span class="req">*</span>', '<input class="input" name="title" required value="' + esc(p.title) + '">') +
        fld('내용<span class="req">*</span>', '<textarea class="textarea" name="body" rows="8" required>' + esc(p.body) + '</textarea>', '실제 구축 시 편집기(굵게·표·첨부파일)를 제공합니다.'),
        (fd) => {
          Object.assign(p, { type: fd.get('type'), author: fd.get('author'), title: fd.get('title').trim(), body: fd.get('body').trim() });
          if (!p.id) { p.id = 'N' + Date.now().toString().slice(-6); p.date = todayISO(); p.views = 0; S.posts.push(p); }
          save(); toast('게시글을 저장했습니다.'); return true;
        }, { wide: true });
    },
    'post-del'(el) { const p = S.posts.find((x) => x.id === el.dataset.id); confirmBox('“' + p.title + '” 글을 삭제할까요?', '삭제', () => { S.posts = S.posts.filter((x) => x !== p); save(); closeModal(); render._same = true; render(); toast('게시글을 삭제했습니다.'); }); },
    'modal-close'() { closeModal(); },
    'modal-bg'(el, e) { if (e.target === el) closeModal(); }
  };
  function chip(el) {
    const name = el.name;
    el.closest('form').querySelectorAll('input[name="' + name + '"]').forEach((i) => i.closest('.chip') && i.closest('.chip').classList.toggle('is-on', i.checked));
  }
  function cancelOrder(o) {
    if (o.status !== '취소') o.items.forEach((i) => { const p = S.products.find((x) => x.id === i.pid); if (p) p.stock += i.qty; });
    o.status = '취소';
    addMsg(o.memberId, '[주문 취소] 주문 ' + o.id + ' 이(가) 취소되어 ' + won(o.total) + ' 환불이 진행됩니다.', o.id);
    save();
  }

  /* ───────── 폼 제출 ───────── */
  const forms = {
    modal(f) { if (!modalSave) return; const ok = modalSave(new FormData(f)); if (ok) { closeModal(); render._same = true; render(); } },
    'board-search'(f) { go('#/board/' + f.dataset.type + (f.q.value.trim() ? '?q=' + encodeURIComponent(f.q.value.trim()) : '')); },
    'order-search'(f) { const st = R.q.st; go('#/admin/shop/orders?' + [st ? 'st=' + encodeURIComponent(st) : '', f.q.value.trim() ? 'q=' + encodeURIComponent(f.q.value.trim()) : ''].filter(Boolean).join('&')); },
    'member-search'(f) { go('#/admin/members' + (f.q.value.trim() ? '?q=' + encodeURIComponent(f.q.value.trim()) : '')); },
    login(f) {
      const id = f.uid.value.trim();
      const m = S.members.find((x) => x.loginId === id) || (id ? null : undefined);
      if (!id) { toast('아이디를 입력해 주세요.', true); return; }
      if (!m) { toast('일치하는 회원이 없습니다. 시연 계정 버튼을 눌러 보세요.', true); return; }
      S.session = m.id; save(); toast(m.name + '님, 환영합니다.'); go('#' + f.dataset.next);
    },
    join(f) {
      const fd = new FormData(f);
      if (S.members.some((m) => m.loginId === fd.get('loginId'))) { toast('이미 사용 중인 아이디입니다.', true); return; }
      const m = { id: 'm' + Date.now(), name: fd.get('name').trim(), loginId: fd.get('loginId').trim(), joined: todayISO(), area: fd.get('area') };
      S.members.push(m); S.session = m.id; save(); toast('가입을 환영합니다, ' + m.name + '님.'); go('#/mypage');
    },
    checkout(f) {
      const fd = new FormData(f);
      const receive = fd.get('receive');
      if (receive === '택배' && !String(fd.get('addr') || '').trim()) { toast('배송지를 입력해 주세요.', true); f.addr.focus(); return; }
      const lines = cartLines();
      for (const l of lines) if (l.qty > l.p.stock) { toast(l.p.name + ' 재고가 부족합니다.', true); return; }
      const sum = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
      const ship = receive === '택배' ? 3000 : 0;
      const method = fd.get('method');
      openModal('결제', '<div class="pg"><span class="pg__brand">' + ICON.lock + '<span>시연용 결제창 (PG 연동 자리)</span></span><div class="pg__amt">' + won(sum + ship) + '</div><p class="muted small">' + esc(S.content.orgName) + ' · 종량제 봉투 ' + lines.length + '건</p>' +
        '<div class="pg__methods">' + ['카드', '계좌이체', '간편결제'].map((x) => '<div class="' + (x === method ? 'is-on' : '') + '">' + x + '</div>').join('') + '</div>' +
        '<p class="small muted mt-4">실제 구축 시 이 자리에 PG사 결제창이 열리고, 승인 결과를 서버에서 검증한 뒤 주문을 확정합니다.</p></div>',
        () => {
          const o = placeOrder(lines, { buyer: fd.get('buyer').trim(), method, receive, ship });
          const body = $modal.querySelector('.modal__body');
          body.innerHTML = '<div class="pg"><div class="spinner"></div><p>결제 승인 중…</p></div>';
          $modal.querySelector('.modal__foot').remove();
          setTimeout(() => { closeModal(); toast('결제가 완료되었습니다.'); go('#/order/' + o.id); }, 900);
          return false;
        }, { ok: won(sum + ship) + ' 결제 승인' });
    },
    'rental-apply'(f) {
      const fd = new FormData(f);
      const date = f.dataset.date, setId = f.dataset.set;
      if (takenSetIds(date).includes(setId) || !dayInfo(date).open) { toast('방금 마감되었습니다. 다른 세트를 골라 주세요.', true); render(); return; }
      const digits = String(fd.get('phone')).replace(/\D/g, '');
      if (digits.length < 10) { toast('연락처를 정확히 입력해 주세요.', true); f.phone.focus(); return; }
      const r = { id: 'R' + date.replace(/-/g, '').slice(2) + '-' + pad(S.reservations.length + 1), memberId: S.session, applicant: fd.get('applicant').trim(), phone: digits.slice(0, 3) + '-••••-' + digits.slice(-4),
        setId, date, event: fd.get('event'), memo: fd.get('memo').trim(), status: '접수', createdAt: nowStamp(), adminNote: '' };
      S.reservations.push(r);
      addMsg(r.memberId, '[상차림 대여 접수] ' + fmtDate(date) + ' ' + setById(setId).name + ' 신청이 접수되었습니다. 담당자 확인 후 다시 안내드립니다.', r.id);
      save(); toast('예약 신청이 접수되었습니다.'); go('#/rental/done/' + r.id);
    },
    'rental-days'(f) {
      const days = [...f.querySelectorAll('input[name="d"]:checked')].map((i) => Number(i.value));
      if (!days.length) { toast('대여 요일을 하나 이상 선택해 주세요.', true); return; }
      S.settings.rentalDays = days; S.settings.leadDays = Math.max(0, Number(f.lead.value) || 0); S.settings.maxDays = Math.max(14, Number(f.max.value) || 60);
      save(); toast('대여 요일을 저장했습니다. 예약 달력에 반영됩니다.'); render._same = true; render();
    },
    'closed-add'(f) {
      const d = f.date.value, reason = f.reason.value.trim();
      if (S.settings.closedDates.some((c) => c.date === d)) { toast('이미 등록된 날짜입니다.', true); return; }
      S.settings.closedDates.push({ date: d, reason }); save();
      const n = S.reservations.filter((r) => r.date === d && r.status !== '취소').length;
      toast('휴관일을 추가했습니다.' + (n ? ' 이 날 예약 ' + n + '건은 별도 안내가 필요합니다.' : '')); render._same = true; render();
    },
    content(f) {
      const fd = new FormData(f);
      const c = S.content;
      ['orgName', 'orgNameEn', 'ceoTitle', 'ceoName', 'greeting', 'vision', 'bannerTitle', 'bannerSub'].forEach((k) => { c[k] = String(fd.get(k) || '').trim(); });
      const roles = fd.getAll('ex_role'), names = fd.getAll('ex_name'), terms = fd.getAll('ex_term');
      c.executives = roles.map((r, i) => ({ role: r.trim(), name: names[i].trim(), term: terms[i].trim() })).filter((e) => e.role || e.name);
      const ceo = c.executives.find((e) => e.role === c.ceoTitle); if (ceo) ceo.name = c.ceoName;
      c.biz.forEach((b) => { b.visible = !!fd.get('biz_' + b.id); });
      if (!c.biz.some((b) => b.visible)) { c.biz[0].visible = true; toast('사업 메뉴는 하나 이상 켜 두어야 합니다.', true); }
      Object.keys(BOARDS).forEach((k) => { c.boards[k] = !!fd.get('board_' + k); });
      save(); toast('저장했습니다. 홈페이지에 바로 반영됩니다.'); render._same = true; render();
    }
  };

  /* ───────── 이벤트 위임 ───────── */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a && actions[a.dataset.act] && a.tagName !== 'INPUT' && a.tagName !== 'SELECT') { if (a.tagName === 'BUTTON' || a.dataset.act === 'logout') e.preventDefault(); actions[a.dataset.act](a, e); return; }
    const cell = e.target.closest('[data-href]');
    if (cell) { go(cell.dataset.href); return; }
    const gnb = document.getElementById('gnb');
    if (gnb && e.target.closest('.gnb a')) gnb.classList.remove('is-open');
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $modal.innerHTML) closeModal();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-href]')) { e.preventDefault(); go(e.target.dataset.href); }
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.act === 'order-status') {
      const o = S.orders.find((x) => x.id === el.dataset.id);
      if (el.value === '취소') {
        el.value = o.status;
        confirmBox('주문 ' + o.id + ' 을(를) 취소하고 환불 처리할까요? 재고가 복구됩니다.', '취소·환불', () => { cancelOrder(o); closeModal(); render._same = true; render(); toast('주문을 취소하고 환불 처리했습니다.'); });
        return;
      }
      o.status = el.value;
      addMsg(o.memberId, '[주문 ' + o.status + '] 주문 ' + o.id + ' 처리 상태가 “' + o.status + '”(으)로 바뀌었습니다.', o.id);
      save(); render._same = true; render(); toast(o.buyer + '님 주문을 “' + o.status + '”(으)로 변경했습니다.');
      return;
    }
    if (el.dataset.act && actions[el.dataset.act] && (el.type === 'radio' || el.type === 'checkbox')) { actions[el.dataset.act](el, e); return; }
    if (el.dataset.act === 'set-photo' && el.files && el.files[0]) {
      const file = el.files[0];
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const w = Math.min(800, img.width), h = Math.round(img.height * (w / img.width));
        const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        const data = cv.toDataURL('image/jpeg', 0.78);
        URL.revokeObjectURL(url);
        el.closest('form').querySelector('input[name="photo"]').value = data;
        document.getElementById('set-prev').innerHTML = '<img src="' + data + '" alt="미리보기">';
        toast('사진을 불러왔습니다. 저장을 눌러 반영하세요.');
      };
      img.onerror = () => toast('이미지를 읽을 수 없습니다.', true);
      img.src = url;
    }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]');
    if (!f || !forms[f.dataset.form]) return;
    e.preventDefault();
    forms[f.dataset.form](f);
  });

  /* role 쿼리 지원 (예: #/home?role=resident, #/admin?role=admin) */
  if (!location.hash) location.replace('#/home');
  render();

  /* 관리자 모바일 상단 탭: 오른쪽에 더 있으면 페이드+화살표, 끝까지 밀면 숨김 */
  function sideCue(el, reveal) {
    if (!el) return;
    const on = reveal && el.scrollWidth > el.clientWidth && el.querySelector('a.is-on');
    if (on && on.offsetLeft + on.offsetWidth > el.clientWidth - 40) el.scrollLeft = on.offsetLeft - 40;
    el.classList.toggle('at-end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }
  document.addEventListener('scroll', (e) => { if (e.target.classList && e.target.classList.contains('adm__side')) sideCue(e.target); }, true);
  window.addEventListener('resize', () => sideCue(document.querySelector('.adm__side')));
  window.addEventListener('hashchange', () => sideCue(document.querySelector('.adm__side'), true));
  sideCue(document.querySelector('.adm__side'), true);
})();
