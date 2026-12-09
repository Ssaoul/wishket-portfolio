/* 크레인잇다 — 제안용 정적 프로토타입 (해시 라우팅 + localStorage) */
(function () {
  'use strict';

  var KEY = 'craneit-demo-v2';
  var TODAY = '2026-12-09';
  var db;

  /* ---------- 저장소 ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.drivers) db = clone(window.SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
  function resetDemo() { db = clone(window.SEED); save(); }
  function nowStamp() {
    var d = new Date();
    var hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0');
    return TODAY + ' ' + hh + ':' + mm;
  }
  function log(who, text) { db.logs.unshift({ t: nowStamp(), who: who, text: text }); db.logs = db.logs.slice(0, 40); }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1000); }

  /* ---------- 헬퍼 ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function won(n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }
  function manwon(n) { return (Math.round(n / 1000) / 10).toLocaleString('ko-KR') + '만원'; }
  function fmtDate(s) { if (!s) return '-'; var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2]); return (+p[1]) + '월 ' + (+p[2]) + '일 (' + '일월화수목금토'[d.getDay()] + ')'; }
  function addDays(s, n) { var p = s.split('-'); var d = new Date(+p[0], +p[1] - 1, +p[2] + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function mask(name) { return name.length <= 2 ? name[0] + '○' : name[0] + '○' + name.slice(2); }
  function byId(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return null; }
  function driver(id) { return byId(db.drivers, id); }
  function biz(id) { return byId(db.bizs, id); }
  function req(id) { return byId(db.requests, id); }
  function me(role) { return role === 'driver' ? driver(db.me.driver) : biz(db.me.biz); }
  function rt(d) { return d.rating ? '★ ' + d.rating.toFixed(1) : '신규'; }
  function tons(d) { return d.tons[0] === d.tons[1] ? d.tons[0] + 't' : d.tons[0] + '~' + d.tons[1] + 't'; }

  var REQ_ST = {
    requested: { label: '매칭 대기', cls: 'warn' },
    matched: { label: '기사 확인 중', cls: 'info' },
    confirmed: { label: '확정', cls: 'ok' },
    done: { label: '작업 완료', cls: 'gray' },
    canceled: { label: '취소됨', cls: 'danger' }
  };
  var BIZ_ST = {
    none: { label: '미제출', cls: 'gray' },
    pending: { label: '심사 중', cls: 'warn' },
    approved: { label: '인증 완료', cls: 'ok' },
    rejected: { label: '반려', cls: 'danger' }
  };
  var DRV_ST = { pending: { label: '가입 승인 대기', cls: 'warn' }, approved: { label: '활동 중', cls: 'ok' }, rejected: { label: '반려', cls: 'danger' } };
  function badge(map, k) { var m = map[k] || { label: k, cls: '' }; return '<span class="badge ' + m.cls + '">' + m.label + '</span>'; }

  var IC = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.6c2.4.6 4 2.4 4 5.4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    list: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    file: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    crane: '<path d="M6 21V4M6 4h14M6 4l5 4M17 4v6M3 21h7"/><rect x="15" y="10" width="4" height="3" rx=".5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 17v3h16v-3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  function icon(n, s) { return '<svg viewBox="0 0 24 24" width="' + (s || 18) + '" height="' + (s || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  function toast(msg) {
    var w = document.getElementById('toasts');
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = icon('check', 16) + '<span>' + esc(msg) + '</span>';
    w.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; }, 2200);
    setTimeout(function () { t.remove(); }, 2600);
  }

  var modalCb = null;
  function modal(opts) {
    var m = document.getElementById('modal');
    m.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><h3>' + esc(opts.title) + '</h3><p class="muted small">' + esc(opts.body || '') + '</p>' +
      (opts.input ? '<div class="field mt-3"><label for="modalInput">' + esc(opts.input) + '</label><textarea id="modalInput" placeholder="' + esc(opts.placeholder || '') + '"></textarea></div>' : '') +
      '<div class="form-actions mt-4"><button class="btn btn-line" data-act="modal-cancel">닫기</button><button class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-act="modal-ok">' + esc(opts.ok || '확인') + '</button></div></div>';
    m.hidden = false;
    modalCb = opts.onOk;
    var inp = m.querySelector('textarea'); if (inp) inp.focus();
  }
  function closeModal() { var m = document.getElementById('modal'); m.hidden = true; m.innerHTML = ''; modalCb = null; }

  function empty(ic, title, text, action) {
    return '<div class="empty">' + icon(ic, 40) + '<b>' + esc(title) + '</b><div class="small">' + esc(text) + '</div>' + (action ? '<div class="mt-3">' + action + '</div>' : '') + '</div>';
  }

  /* ---------- 라우팅 ---------- */
  function parseHash() {
    var h = location.hash.replace(/^#/, '') || '/';
    var qi = h.indexOf('?');
    var path = qi >= 0 ? h.slice(0, qi) : h;
    var query = {};
    if (qi >= 0) h.slice(qi + 1).split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    return { path: path, parts: path.split('/').filter(Boolean), query: query };
  }
  function link(path, role) { return '#' + path + (role ? (path.indexOf('?') >= 0 ? '&' : '?') + 'role=' + role : ''); }
  function go(path, role) { location.hash = link(path, role); }

  var NAV = {
    driver: [
      { p: '/driver/home', l: '홈', ic: 'home' },
      { p: '/driver/jobs', l: '내 일감', ic: 'list', cnt: function () { return db.requests.filter(function (r) { return r.driverId === db.me.driver && r.status === 'matched'; }).length; } },
      { p: '/driver/profile', l: '경력·프로필', ic: 'user' }
    ],
    biz: [
      { p: '/biz/home', l: '홈', ic: 'home' },
      { p: '/biz/drivers', l: '기사 찾기', ic: 'search' },
      { p: '/biz/requests', l: '내 요청', ic: 'list' },
      { p: '/biz/verify', l: '사업자 인증', ic: 'shield', cnt: function () { var b = me('biz'); return b.status === 'approved' ? 0 : '!'; } }
    ],
    admin: [
      { p: '/admin/dashboard', l: '현황판', ic: 'chart' },
      { p: '/admin/requests', l: '매칭 관리', ic: 'link', cnt: function () { return db.requests.filter(function (r) { return r.status === 'requested'; }).length; } },
      { p: '/admin/verify', l: '인증·승인', ic: 'shield', cnt: function () { return db.bizs.filter(function (b) { return b.status === 'pending'; }).length + db.drivers.filter(function (d) { return d.status === 'pending'; }).length; } },
      { p: '/admin/members', l: '회원 관리', ic: 'users' }
    ]
  };
  var ROLE_NAME = { driver: '기사', biz: '사업주', admin: '관리자' };

  function renderChrome(role, path) {
    var tabs = [['/', '소개', null], ['/driver/home', '기사', 'driver'], ['/biz/home', '사업주', 'biz'], ['/admin/dashboard', '관리자', 'admin']];
    document.getElementById('roletabs').innerHTML = tabs.map(function (t) {
      var active = (t[2] || 'home') === role;
      return '<a href="' + link(t[0], t[2]) + '" class="' + (active ? 'active' : '') + '">' + t[1] + (t[2] ? '<span class="sfx">로 보기</span>' : '') + '</a>';
    }).join('');

    var items = NAV[role] || [];
    function isActive(p) { return path === p || (path.indexOf(p) === 0 && p.split('/').length > 2 && path.split('/')[2] === p.split('/')[2]) || (p === '/biz/drivers' && path.indexOf('/biz/driver/') === 0) || (p === '/admin/requests' && path.indexOf('/admin/match/') === 0) || (p === '/biz/requests' && path === '/biz/request/new'); }
    function cntHtml(it) { var c = it.cnt ? it.cnt() : 0; return c ? '<span class="cnt">' + c + '</span>' : ''; }
    var who = '';
    if (role === 'driver') { var d = me('driver'); who = '<div class="who">기사 계정<b>' + esc(d.name) + ' 기사</b></div>'; }
    if (role === 'biz') { var b = me('biz'); who = '<div class="who">사업주 계정<b>' + esc(b.name) + '</b></div>'; }
    if (role === 'admin') who = '<div class="who">운영 계정<b>매칭 운영팀</b></div>';
    document.getElementById('subnav').innerHTML = items.length ? who + items.map(function (it) {
      return '<a href="' + link(it.p, role) + '" class="' + (isActive(it.p) ? 'active' : '') + '">' + icon(it.ic) + '<span>' + it.l + '</span>' + cntHtml(it) + '</a>';
    }).join('') : '';
    document.getElementById('bottomnav').innerHTML = items.map(function (it) {
      return '<a href="' + link(it.p, role) + '" class="' + (isActive(it.p) ? 'active' : '') + '">' + icon(it.ic, 22) + '<span>' + it.l + '</span>' + cntHtml(it) + '</a>';
    }).join('');
  }

  var ROUTES = [
    [/^\/$/, viewHome],
    [/^\/driver\/home$/, viewDriverHome],
    [/^\/driver\/jobs$/, viewDriverJobs],
    [/^\/driver\/profile$/, viewDriverProfile],
    [/^\/biz\/home$/, viewBizHome],
    [/^\/biz\/verify$/, viewBizVerify],
    [/^\/biz\/drivers$/, viewBizDrivers],
    [/^\/biz\/driver\/([\w]+)$/, viewBizDriver],
    [/^\/biz\/request\/new$/, viewBizRequestNew],
    [/^\/biz\/requests$/, viewBizRequests],
    [/^\/admin\/dashboard$/, viewAdminDash],
    [/^\/admin\/requests$/, viewAdminRequests],
    [/^\/admin\/match\/([\w]+)$/, viewAdminMatch],
    [/^\/admin\/verify$/, viewAdminVerify],
    [/^\/admin\/members$/, viewAdminMembers]
  ];

  var R; // 현재 라우트
  function render() {
    R = parseHash();
    var role = R.parts[0] === 'driver' || R.parts[0] === 'biz' || R.parts[0] === 'admin' ? R.parts[0] : 'home';
    R.role = role;
    renderChrome(role, R.path);
    var app = document.getElementById('app');
    app.className = 'main';
    var html = null;
    for (var i = 0; i < ROUTES.length; i++) {
      var m = R.path.match(ROUTES[i][0]);
      if (m) { html = ROUTES[i][1].apply(null, m.slice(1)); break; }
    }
    if (html == null) html = '<div class="card">' + empty('map', '찾을 수 없는 화면입니다', '상단에서 역할을 골라 다시 시작해 주세요.', '<a class="btn btn-primary" href="#/">처음으로</a>') + '</div>';
    // 기사·사업주 화면도 관리자와 같은 전폭을 쓰고, 오른쪽에 진행 요약을 둔다 (넓은 화면에서만)
    if (role === 'driver' || role === 'biz') html = '<div class="with-aside"><div class="content">' + html + '</div>' + sidePanel(role) + '</div>';
    app.innerHTML = html;
    afterRender();
  }

  /* ---------- 매칭 로직 ---------- */
  function overlaps(a, b) {
    var a1 = a.date, a2 = addDays(a.date, a.days - 1), b1 = b.date, b2 = addDays(b.date, b.days - 1);
    return a1 <= b2 && b1 <= a2;
  }
  function busyWith(d, r) {
    return db.requests.filter(function (x) { return x.id !== r.id && x.driverId === d.id && (x.status === 'matched' || x.status === 'confirmed') && overlaps(x, r); })[0] || null;
  }
  function scoreFor(d, r) {
    var s = 0, why = [], warn = [];
    if (d.equip === r.equip) { s += 40; why.push('장비 일치'); } else warn.push('장비 다름(' + d.equip + ')');
    if (r.ton >= d.tons[0] && r.ton <= d.tons[1]) { s += 25; why.push(r.ton + 't 가능'); } else warn.push('톤수 범위 밖');
    if (d.regions.indexOf(r.region) >= 0) { s += 25; why.push(r.region + ' 활동'); } else warn.push('활동 지역 아님');
    s += Math.min(d.years, 20) / 2;
    if (r.prefDriver === d.id) { s += 15; why.unshift('사업주 지명'); }
    if ((r.declined || []).indexOf(d.id) >= 0) { s -= 50; warn.push('이 요청 거절함'); }
    var busy = busyWith(d, r);
    if (busy) { s -= 40; warn.push('일정 겹침'); }
    return { d: d, score: Math.max(0, Math.round(s)), why: why, warn: warn };
  }
  function stepsHtml(st) {
    var order = ['requested', 'matched', 'confirmed', 'done'];
    var labels = ['요청 접수', '기사 연결', '기사 수락', '작업 완료'];
    var idx = order.indexOf(st);
    return '<div class="steps">' + labels.map(function (l, i) { return '<div class="st ' + (i < idx ? 'done' : i === idx ? 'done cur' : '') + '">' + l + '</div>'; }).join('') + '</div>';
  }

  /* ---------- 오른쪽 진행 요약 (기사·사업주, PC) ---------- */
  function sideRow(label, val, cls) { return '<div class="side-row"><span>' + label + '</span><b' + (cls ? ' class="' + cls + '"' : '') + '>' + val + '</b></div>'; }
  function sidePanel(role) {
    if (role === 'driver') {
      var d = me('driver');
      var mine = db.requests.filter(function (r) { return r.driverId === d.id; });
      var c = function (s) { return mine.filter(function (r) { return r.status === s; }).length; };
      var next = mine.filter(function (r) { return r.status === 'confirmed'; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; })[0];
      var comp = profileCompleteness(d);
      return '<aside class="side">' +
        '<section class="card"><h3>' + icon('chart', 16) + ' 내 진행 요약</h3><div class="mt-3">' +
        sideRow('수락 대기', c('matched') + '건', c('matched') ? 'warn' : '') + sideRow('확정 일정', c('confirmed') + '건') + sideRow('플랫폼 작업 이력', d.jobs + '건') + sideRow('사업주 평가', d.rating ? '★ ' + d.rating.toFixed(1) : '-') + '</div></section>' +
        '<section class="card"><h3>' + icon('cal', 16) + ' 다음 일정</h3>' +
        (next ? '<div class="mt-2"><b class="small">' + esc(next.task) + '</b><div class="small muted mt-2">' + fmtDate(next.date) + ' · ' + esc(next.region + ' ' + next.city) + '</div></div>' : '<div class="small muted mt-2">확정된 일정이 없습니다.</div>') + '</section>' +
        '<section class="card"><h3>' + icon('user', 16) + ' 프로필 완성도</h3><div class="bar-track mt-3"><div class="bar-fill" style="width:' + comp + '%"></div></div><div class="small muted mt-2">' + comp + '% · ' + (comp < 100 ? '<a href="' + link('/driver/profile', 'driver') + '">채우러 가기</a>' : '추천 후보에 잘 노출됩니다') + '</div></section>' +
        '<div class="notice small">' + icon('info', 16) + '<div>연락처는 매칭이 확정된 뒤 운영팀만 확인합니다.</div></div>' +
        '</aside>';
    }
    var b = me('biz');
    var mineB = db.requests.filter(function (r) { return r.bizId === b.id; });
    var cb = function (s) { return mineB.filter(function (r) { return r.status === s; }).length; };
    var nextB = mineB.filter(function (r) { return r.status === 'confirmed' || r.status === 'matched'; }).sort(function (a, c) { return a.date < c.date ? -1 : 1; })[0];
    return '<aside class="side">' +
      '<section class="card"><div class="row between"><h3>' + icon('shield', 16) + ' 사업자 인증</h3>' + badge(BIZ_ST, b.status) + '</div><div class="mt-3">' + stepsBiz(b.status) + '</div>' +
      (b.status !== 'approved' ? '<div class="small muted mt-3">새 매칭 요청은 인증 완료 후 보낼 수 있습니다. <a href="' + link('/biz/verify', 'biz') + '">인증 화면</a></div>' : '') + '</section>' +
      '<section class="card"><h3>' + icon('list', 16) + ' 요청 진행 요약</h3><div class="mt-3">' +
      sideRow('매칭 대기', cb('requested') + '건') + sideRow('기사 확인 중', cb('matched') + '건') + sideRow('확정', cb('confirmed') + '건', cb('confirmed') ? 'ok' : '') + sideRow('작업 완료', cb('done') + '건') + '</div>' +
      '<a class="small" href="' + link('/biz/requests', 'biz') + '">내 요청 전체 보기</a></section>' +
      '<section class="card"><h3>' + icon('cal', 16) + ' 다가오는 작업</h3>' +
      (nextB ? '<div class="mt-2"><b class="small">' + esc(nextB.task) + '</b><div class="small muted mt-2">' + fmtDate(nextB.date) + ' · ' + esc(nextB.equip) + ' ' + nextB.ton + 't</div><div class="mt-2">' + badge(REQ_ST, nextB.status) + '</div></div>' : '<div class="small muted mt-2">예정된 작업이 없습니다.</div>') + '</section>' +
      '</aside>';
  }

  /* ========== 소개(첫 화면) ========== */
  function viewHome() {
    var reqs = [
      ['기사는 경력과 개인정보를 등록하고', '/driver/profile', 'driver', '기사 › 경력·프로필'],
      ['사업주는 사업자 등록증으로 인증한 뒤', '/biz/verify', 'biz', '사업주 › 사업자 인증'],
      ['필요한 기사를 고릅니다', '/biz/drivers', 'biz', '사업주 › 기사 찾기 → 매칭 요청'],
      ['관리자가 사업주와 기사의 매칭을 연결합니다', '/admin/requests', 'admin', '관리자 › 매칭 관리 → 추천 후보 연결'],
      ['기사 화면', '/driver/home', 'driver', '기사 › 홈 · 내 일감(수락/거절)'],
      ['사업주 화면', '/biz/home', 'biz', '사업주 › 홈 · 내 요청 진행상황'],
      ['관리자 화면', '/admin/verify', 'admin', '관리자 › 인증·승인 · 현황판 · 회원 관리'],
      ['모바일 웹에서 동작하고', '/driver/jobs', 'driver', '전 화면 모바일 우선 (하단 메뉴)'],
      ['전국 단위로 운영할 수 있으면', '/admin/dashboard', 'admin', '관리자 › 17개 시·도별 기사·요청 현황']
    ];
    var openCnt = db.requests.filter(function (r) { return r.status === 'requested'; }).length;
    var drvCnt = db.drivers.filter(function (d) { return d.status === 'approved'; }).length;
    return '' +
      '<div class="stack">' +
      '<section class="hero"><div class="deco">' + icon('crane', 180) + '</div>' +
      '<span class="badge amber">크레인 기사 · 사업주 매칭</span>' +
      '<h1 class="mt-3">현장에 맞는 크레인 기사를,<br>관리자가 확인하고 연결합니다</h1>' +
      '<p>기사는 경력을 올리고, 사업주는 사업자 인증 후 기사를 고르고, 운영팀이 일정·장비·지역을 보고 매칭을 연결하는 모바일 웹입니다.</p>' +
      '<div class="row mt-4"><span class="badge">활동 기사 ' + drvCnt + '명</span><span class="badge">매칭 대기 ' + openCnt + '건</span><span class="badge">전국 17개 시·도</span></div>' +
      '</section>' +

      '<div class="grid grid-2">' +
      '<section class="card guide"><div class="card-title"><h2>' + icon('info') + '시연 가이드 — 이렇게 눌러 보세요</h2></div><ol>' +
      '<li><div><a href="' + link('/biz/verify', 'biz') + '">사업주로 보기 › 사업자 인증</a><div class="small muted">하늘터건설은 등록증을 냈고 심사 중입니다. 이 상태에선 요청을 보낼 수 없습니다.</div></div></li>' +
      '<li><div><a href="' + link('/admin/verify', 'admin') + '">관리자로 보기 › 인증·승인</a><div class="small muted">등록증 내용을 확인하고 하늘터건설을 [승인]합니다.</div></div></li>' +
      '<li><div><a href="' + link('/biz/drivers', 'biz') + '">사업주 › 기사 찾기</a><div class="small muted">경기·하이드로크레인으로 걸러 김○현 기사를 고르고 [이 기사로 요청]을 보냅니다.</div></div></li>' +
      '<li><div><a href="' + link('/admin/requests', 'admin') + '">관리자 › 매칭 관리</a><div class="small muted">방금 들어온 요청을 열면 추천 후보가 점수순으로 나옵니다. [연결]을 누릅니다.</div></div></li>' +
      '<li><div><a href="' + link('/driver/home', 'driver') + '">기사로 보기 › 홈</a><div class="small muted">김도현 기사가 연결된 일감을 [수락]하면, 사업주 ‘내 요청’에 확정과 기사 이름이 나타납니다.</div></div></li>' +
      '</ol><p class="small muted mt-3">입력한 내용은 이 브라우저에 저장됩니다. 상단 [데모 초기화]로 언제든 처음 상태로 돌아갑니다.</p></section>' +

      '<section class="card"><div class="card-title"><h2>' + icon('users') + '역할별로 바로 열기</h2></div><div class="stack">' +
      roleCard('driver', 'user', '기사 화면', '경력·면허·장비 등록, 연결된 일감 수락/거절, 일정 확인') +
      roleCard('biz', 'shield', '사업주 화면', '사업자 등록증 인증, 조건으로 기사 찾기, 매칭 요청과 진행상황') +
      roleCard('admin', 'chart', '관리자 화면', '인증 심사·가입 승인, 추천 후보로 매칭 연결, 전국 현황판') +
      '</div></section>' +
      '</div>' +

      '<section class="card"><div class="card-title"><h2>' + icon('list') + '요구사항 ↔ 화면 대응표</h2><span class="small muted">발주 문구 그대로</span></div>' +
      '<div class="table-wrap cards"><table class="table responsive req-table"><thead><tr><th>발주 문구</th><th>구현 화면</th><th></th></tr></thead><tbody>' +
      reqs.map(function (r) { return '<tr><td data-label="발주 문구" class="full">“' + esc(r[0]) + '”</td><td data-label="구현 화면">' + esc(r[3]) + '</td><td data-label="" class="go"><a class="btn btn-line btn-sm" href="' + link(r[1], r[2]) + '">열기</a></td></tr>'; }).join('') +
      '</tbody></table></div></section>' +
      '</div>';
  }
  function roleCard(role, ic, title, desc) {
    return '<a class="card link" href="' + link(NAV[role][0].p, role) + '"><div class="row"><div class="avatar">' + icon(ic, 20) + '</div><div class="grow" style="flex:1"><b>' + title + '</b><div class="small muted">' + desc + '</div></div>' + icon('left', 18).replace('M15 6l-6 6 6 6', 'M9 6l6 6-6 6') + '</div></a>';
  }

  /* ========== 기사 ========== */
  function viewDriverHome() {
    var d = me('driver');
    var mine = db.requests.filter(function (r) { return r.driverId === d.id; });
    var pending = mine.filter(function (r) { return r.status === 'matched'; });
    var upcoming = mine.filter(function (r) { return r.status === 'confirmed'; }).sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    var doneCnt = mine.filter(function (r) { return r.status === 'done'; }).length;
    var comp = profileCompleteness(d);
    return '<div class="stack">' +
      '<div class="page-head"><div><h1>' + esc(d.name) + ' 기사님, 안녕하세요</h1><p>' + esc(d.equip) + ' ' + tons(d) + ' · ' + d.regions.join('·') + ' 활동</p></div>' + badge(DRV_ST, d.status) + '</div>' +
      '<div class="kpi-row">' +
      '<div class="card kpi"><div class="lbl">확인할 일감</div><div class="num">' + pending.length + '건</div><div class="sub">관리자 연결</div></div>' +
      '<div class="card kpi"><div class="lbl">확정 일정</div><div class="num">' + upcoming.length + '건</div><div class="sub">다음 ' + (upcoming[0] ? upcoming[0].date.slice(5).replace('-', '/') : '없음') + '</div></div>' +
      '<div class="card kpi"><div class="lbl">작업 이력</div><div class="num">' + d.jobs + '건</div><div class="sub"><span class="stars">★ ' + (d.rating ? d.rating.toFixed(1) : '-') + '</span> 평가</div></div>' +
      '</div>' +
      '<section class="card accent"><div class="card-title"><h2>' + icon('bell') + '수락을 기다리는 일감</h2><a class="small" href="' + link('/driver/jobs', 'driver') + '">전체 보기</a></div>' +
      (pending.length ? pending.map(jobCard).join('') : empty('bell', '새로 연결된 일감이 없습니다', '관리자가 일감을 연결하면 여기에 바로 나타납니다.')) + '</section>' +
      (comp < 100 ? '<div class="notice warn">' + icon('info') + '<div>프로필 완성도 ' + comp + '% — 경력과 자기소개를 채우면 관리자 추천에 더 잘 걸립니다. <a href="' + link('/driver/profile', 'driver') + '">채우러 가기</a></div></div>' : '') +
      '<section class="card"><div class="card-title"><h2>' + icon('cal') + '다가오는 확정 일정</h2></div>' +
      (upcoming.length ? upcoming.map(jobCard).join('') : empty('cal', '확정된 일정이 없습니다', '일감을 수락하면 일정이 여기에 쌓입니다.')) + '</section>' +
      '</div>';
  }
  function profileCompleteness(d) {
    var f = [d.name, d.birth, d.base, d.regions.length, d.equip, d.tons[1], d.license.length, d.years, d.wage, d.intro, d.career.length, d.avail];
    return Math.round(f.filter(Boolean).length / f.length * 100);
  }
  function jobCard(r) {
    var b = biz(r.bizId);
    var acts = '';
    if (r.status === 'matched') acts = '<div class="row mt-3"><button class="btn btn-amber" data-act="job-accept" data-id="' + r.id + '">' + icon('check', 16) + '수락</button><button class="btn btn-line" data-act="job-decline" data-id="' + r.id + '">거절</button></div>';
    if (r.status === 'confirmed') acts = '<div class="row mt-3"><button class="btn btn-line btn-sm" data-act="job-done" data-id="' + r.id + '">작업 완료 보고</button><span class="small muted">현장 위치·담당자 안내는 관리자가 따로 전달합니다.</span></div>';
    return '<div class="item"><div class="avatar">' + icon('crane', 20) + '</div><div class="grow">' +
      '<div class="row between"><b>' + esc(r.task) + '</b>' + badge(REQ_ST, r.status) + '</div>' +
      '<div class="meta mt-2"><span>' + icon('pin', 14) + esc(r.region + ' ' + r.city) + '</span><span>' + icon('cal', 14) + fmtDate(r.date) + (r.days > 1 ? ' 외 ' + (r.days - 1) + '일' : '') + '</span><span>' + icon('crane', 14) + esc(r.equip) + ' ' + r.ton + 't</span></div>' +
      '<div class="meta mt-2"><span>발주: ' + esc(b ? b.name : '-') + '</span><span>일당 <b style="color:var(--text)">' + won(r.wage) + '</b></span></div>' +
      acts + '</div></div>';
  }
  function viewDriverJobs() {
    var d = me('driver');
    var tab = R.query.tab || 'all';
    var mine = db.requests.filter(function (r) { return r.driverId === d.id; });
    var tabs = [['all', '전체'], ['matched', '확인 필요'], ['confirmed', '확정'], ['done', '완료']];
    var list = tab === 'all' ? mine : mine.filter(function (r) { return r.status === tab; });
    list.sort(function (a, b) { return a.date < b.date ? 1 : -1; });
    return '<div class="page-head"><div><h1>내 일감</h1><p>관리자가 연결한 일감을 수락하거나 거절하고, 확정된 일정을 확인합니다.</p></div></div>' +
      '<div class="tabs">' + tabs.map(function (t) { var c = t[0] === 'all' ? mine.length : mine.filter(function (r) { return r.status === t[0]; }).length; return '<a href="#/driver/jobs?role=driver&tab=' + t[0] + '" class="' + (tab === t[0] ? 'active' : '') + '">' + t[1] + ' ' + c + '</a>'; }).join('') + '</div>' +
      '<section class="card">' + (list.length ? list.map(jobCard).join('') : empty('list', '해당하는 일감이 없습니다', '다른 탭을 눌러 보세요.')) + '</section>';
  }
  function viewDriverProfile() {
    var d = me('driver');
    var S = window.SEED;
    function checks(name, opts, sel, type) {
      return '<div class="checks">' + opts.map(function (o) { return '<label><input type="' + (type || 'checkbox') + '" name="' + name + '" value="' + esc(o) + '"' + (sel.indexOf(o) >= 0 ? ' checked' : '') + '>' + esc(o) + '</label>'; }).join('') + '</div>';
    }
    return '<div class="page-head"><div><h1>경력·프로필 등록</h1><p>저장하면 사업주 ‘기사 찾기’와 관리자 추천 후보에 바로 반영됩니다.</p></div><span class="badge info">완성도 ' + profileCompleteness(d) + '%</span></div>' +
      '<form class="form" data-form="driver-profile">' +
      '<section class="card form"><h2>' + icon('user') + ' 기본 정보</h2>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="f-name">이름</label><input id="f-name" type="text" name="name" value="' + esc(d.name) + '" required></div>' +
      '<div class="field"><label class="req" for="f-birth">출생연도</label><input id="f-birth" type="number" name="birth" min="1950" max="2006" value="' + d.birth + '" required></div></div>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="f-base">거주지 (시·군·구까지)</label><input id="f-base" type="text" name="base" value="' + esc(d.base) + '" required><span class="hint">상세 주소는 받지 않습니다.</span></div>' +
      '<div class="field"><span class="label">휴대폰 본인인증</span><div class="notice ok" style="padding:10px 12px">' + icon('shield', 16) + '<div>인증 완료 · 번호는 매칭 확정 시 관리자만 확인합니다.</div></div></div></div>' +
      '</section>' +
      '<section class="card form"><h2>' + icon('crane') + ' 장비·면허</h2>' +
      '<div class="field"><span class="label req">주력 장비</span>' + checks('equip', S.equips, [d.equip], 'radio') + '</div>' +
      '<div class="grid grid-2"><div class="field"><label for="f-t1">운전 가능 톤수 (최소)</label><input id="f-t1" type="number" name="t1" min="1" value="' + d.tons[0] + '"></div><div class="field"><label for="f-t2">운전 가능 톤수 (최대)</label><input id="f-t2" type="number" name="t2" min="1" value="' + d.tons[1] + '"></div></div>' +
      '<div class="field"><span class="label req">보유 면허·자격</span>' + checks('license', S.licenses, d.license) + '<span class="hint">가입 승인 시 관리자가 자격증 사본을 확인합니다.</span></div>' +
      '<div class="field"><span class="label">장비 보유</span>' + checks('own', ['자차(장비) 보유', '장비 없음 — 운전만'], [d.ownEquip ? '자차(장비) 보유' : '장비 없음 — 운전만'], 'radio') + '</div>' +
      '</section>' +
      '<section class="card form"><h2>' + icon('file') + ' 경력</h2>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="f-years">총 경력 (년)</label><input id="f-years" type="number" name="years" min="0" max="50" value="' + d.years + '" required></div>' +
      '<div class="field"><label for="f-wage">희망 일당 (원)</label><input id="f-wage" type="number" name="wage" step="10000" min="0" value="' + d.wage + '"></div></div>' +
      '<div class="field"><span class="label">주요 경력</span><div id="careerRows" class="stack" style="gap:8px">' + d.career.map(careerRow).join('') + '</div>' +
      '<div><button type="button" class="btn btn-line btn-sm mt-2" data-act="career-add">' + icon('plus', 14) + '경력 추가</button></div></div>' +
      '<div class="field"><label for="f-intro">자기소개</label><textarea id="f-intro" name="intro" maxlength="300">' + esc(d.intro) + '</textarea></div>' +
      '</section>' +
      '<section class="card form"><h2>' + icon('map') + ' 활동 지역·일정</h2>' +
      '<div class="field"><span class="label req">활동 가능 지역 (전국 17개 시·도)</span>' + checks('regions', S.regions, d.regions) + '</div>' +
      '<div class="field"><span class="label">가능 요일</span>' + checks('avail', ['평일', '주말', '평일·주말'], [d.avail], 'radio') + '</div>' +
      '</section>' +
      '<div class="form-actions"><a class="btn btn-line" href="' + link('/driver/home', 'driver') + '">취소</a><button class="btn btn-primary" type="submit">' + icon('check', 16) + '저장하기</button></div>' +
      '</form>';
  }
  function careerRow(c) {
    c = c || { period: '', text: '' };
    return '<div class="career-row"><input class="c-period" type="text" name="c-period" placeholder="예: 2020 ~ 현재" aria-label="기간" value="' + esc(c.period) + '"><textarea class="c-text" name="c-text" rows="1" placeholder="예: 물류센터 철골 양중 (50t)" aria-label="경력 내용">' + esc(c.text) + '</textarea><button type="button" class="btn btn-ghost btn-sm c-del" data-act="career-del" aria-label="경력 삭제" title="경력 삭제">' + icon('x', 14) + '</button></div>';
  }

  /* ========== 사업주 ========== */
  function bizGateNotice(b) {
    if (b.status === 'approved') return '';
    var map = {
      pending: ['warn', b.resubmit ? '대표자 변경으로 등록증을 다시 제출해 재심사 중입니다. 진행 중인 요청은 그대로 진행되고, 새 매칭 요청은 인증이 끝난 뒤 보낼 수 있습니다.' : '사업자 등록증 심사 중입니다. 기사 목록은 둘러볼 수 있고, 매칭 요청은 인증이 끝난 뒤 보낼 수 있습니다.'],
      rejected: ['danger', '등록증이 반려되었습니다: ' + b.reason],
      none: ['warn', '사업자 등록증을 올려 인증을 받으면 기사에게 매칭을 요청할 수 있습니다.']
    }[b.status];
    return '<div class="notice ' + map[0] + '">' + icon('shield') + '<div>' + esc(map[1]) + ' <a href="' + link('/biz/verify', 'biz') + '">인증 화면으로</a></div></div>';
  }
  function viewBizHome() {
    var b = me('biz');
    var mine = db.requests.filter(function (r) { return r.bizId === b.id; });
    var cnt = function (s) { return mine.filter(function (r) { return r.status === s; }).length; };
    var recent = mine.slice().sort(function (a, c) { return a.created < c.created ? 1 : -1; }).slice(0, 3);
    return '<div class="stack">' +
      '<div class="page-head"><div><h1>' + esc(b.name) + '</h1><p>' + esc(b.type) + ' · ' + esc(b.region) + '</p></div>' + badge(BIZ_ST, b.status) + '</div>' +
      bizGateNotice(b) +
      '<div class="grid grid-2">' +
      '<a class="card link dark" href="' + link('/biz/drivers', 'biz') + '"><div class="row">' + icon('search', 26) + '<div><b style="font-size:17px">기사 찾기</b><div class="small muted">지역·장비·톤수로 골라 보세요</div></div></div></a>' +
      (b.status === 'approved'
        ? '<a class="card link accent" href="' + link('/biz/request/new', 'biz') + '"><div class="row">' + icon('plus', 26) + '<div><b style="font-size:17px">매칭 요청 등록</b><div class="small muted">기사를 정하지 않아도 관리자가 추천합니다</div></div></div></a>'
        : '<a class="card link locked" href="' + link('/biz/verify', 'biz') + '" aria-label="매칭 요청 등록 — 사업자 인증 후 가능"><div class="row">' + icon('lock', 26) + '<div style="flex:1"><div class="row" style="gap:8px"><b style="font-size:17px">매칭 요청 등록</b><span class="badge warn">' + icon('lock', 12) + '인증 후 가능</span></div><div class="small muted">사업자 인증이 끝나면 열립니다 · 인증 화면으로 이동</div></div></div></a>') +
      '</div>' +
      '<div class="grid grid-4">' +
      '<div class="card kpi"><div class="lbl">매칭 대기</div><div class="num">' + cnt('requested') + '</div></div>' +
      '<div class="card kpi"><div class="lbl">기사 확인 중</div><div class="num">' + cnt('matched') + '</div></div>' +
      '<div class="card kpi"><div class="lbl">확정</div><div class="num">' + cnt('confirmed') + '</div></div>' +
      '<div class="card kpi"><div class="lbl">완료</div><div class="num">' + cnt('done') + '</div></div>' +
      '</div>' +
      '<section class="card"><div class="card-title"><h2>' + icon('list') + '최근 요청</h2><a class="small" href="' + link('/biz/requests', 'biz') + '">전체 보기</a></div>' +
      (recent.length ? recent.map(bizReqItem).join('') : empty('list', '아직 보낸 요청이 없습니다', '기사를 찾아 첫 매칭을 요청해 보세요.', '<a class="btn btn-primary btn-sm" href="' + link('/biz/drivers', 'biz') + '">기사 찾기</a>')) +
      '</section></div>';
  }
  function viewBizVerify() {
    var b = me('biz');
    var info = {
      none: '사업자 등록증을 올려 주세요. 운영팀이 영업일 기준 1일 안에 확인합니다.',
      pending: b.submitted + (b.resubmit ? ' 재제출(대표자 변경)' : ' 제출') + ' · 운영팀이 확인 중입니다. 결과는 이 화면과 알림으로 안내됩니다.',
      approved: '인증이 완료되었습니다. 기사에게 매칭을 요청할 수 있습니다.',
      rejected: '반려 사유: ' + b.reason
    }[b.status];
    var cls = { none: '', pending: 'warn', approved: 'ok', rejected: 'danger' }[b.status];
    return '<div class="page-head"><div><h1>사업자 인증</h1><p>사업자 등록증으로 실제 사업주인지 확인합니다. 인증된 사업주만 기사에게 요청할 수 있습니다.</p></div>' + badge(BIZ_ST, b.status) + '</div>' +
      '<div class="stack">' +
      '<div class="card">' + stepsBiz(b.status) + '<div class="notice ' + cls + ' mt-3">' + icon(b.status === 'approved' ? 'check' : 'info') + '<div>' + esc(info) + '</div></div></div>' +
      '<form class="card form" data-form="biz-verify">' +
      '<h2>' + icon('file') + ' 사업자 정보</h2>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="v-name">상호</label><input id="v-name" type="text" name="name" value="' + esc(b.name) + '" required></div>' +
      '<div class="field"><label class="req" for="v-owner">대표자명</label><input id="v-owner" type="text" name="owner" value="' + esc(b.owner) + '" required></div></div>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="v-no">사업자등록번호</label><input id="v-no" type="text" name="bizNo" value="' + esc(b.bizNo) + '" placeholder="000-00-00000" required><span class="hint">시안에서는 뒷자리를 가렸습니다.</span></div>' +
      '<div class="field"><label class="req" for="v-type">업종</label><input id="v-type" type="text" name="type" value="' + esc(b.type) + '" required></div></div>' +
      '<div class="field"><label class="req" for="v-region">사업장 소재지 (시·군·구)</label><input id="v-region" type="text" name="region" value="' + esc(b.region) + '" required></div>' +
      '<div class="field"><span class="label req">사업자 등록증 파일</span>' +
      '<label class="dropzone">' + icon('upload', 28) + '<div class="mt-2"><b id="fileName">' + esc(b.certFile || '파일을 선택하세요') + '</b></div><div class="small muted">사진(JPG·PNG) 또는 PDF · 시안에서는 파일이 서버로 전송되지 않습니다</div><input type="file" name="cert" accept=".pdf,.jpg,.jpeg,.png"></label></div>' +
      '<div class="form-actions"><button class="btn btn-primary" type="submit">' + (b.status === 'approved' ? '정보 변경 후 재심사 요청' : b.status === 'pending' ? '다시 제출' : '인증 요청하기') + '</button></div>' +
      '</form></div>';
  }
  function stepsBiz(st) {
    var idx = { none: 0, rejected: 0, pending: 1, approved: 2 }[st];
    return '<div class="steps">' + ['등록증 제출', '운영팀 확인', '인증 완료'].map(function (l, i) { return '<div class="st ' + (i <= idx ? 'done' : '') + (i === idx ? ' cur' : '') + '">' + l + '</div>'; }).join('') + '</div>';
  }
  function viewBizDrivers() {
    var q = R.query, S = window.SEED;
    var list = db.drivers.filter(function (d) { return d.status === 'approved'; });
    if (q.region) list = list.filter(function (d) { return d.regions.indexOf(q.region) >= 0; });
    if (q.equip) list = list.filter(function (d) { return d.equip === q.equip; });
    if (q.ton) list = list.filter(function (d) { return +q.ton >= d.tons[0] && +q.ton <= d.tons[1]; });
    if (q.sort === 'rating') list.sort(function (a, b) { return b.rating - a.rating; });
    else list.sort(function (a, b) { return b.years - a.years; });
    function opt(v, l, cur) { return '<option value="' + esc(v) + '"' + (v === (cur || '') ? ' selected' : '') + '>' + esc(l) + '</option>'; }
    return '<div class="page-head"><div><h1>기사 찾기</h1><p>승인된 기사만 보입니다. 이름·연락처는 매칭이 확정된 뒤 공개됩니다.</p></div></div>' +
      '<div class="stack">' + bizGateNotice(me('biz')) +
      '<form class="card" data-form="driver-filter"><div class="grid grid-4">' +
      '<div class="field"><label for="q-region">지역</label><select id="q-region" name="region">' + opt('', '전국', q.region) + S.regions.map(function (r) { return opt(r, r, q.region); }).join('') + '</select></div>' +
      '<div class="field"><label for="q-equip">장비</label><select id="q-equip" name="equip">' + opt('', '전체', q.equip) + S.equips.map(function (r) { return opt(r, r, q.equip); }).join('') + '</select></div>' +
      '<div class="field"><label for="q-ton">필요 톤수</label><select id="q-ton" name="ton">' + opt('', '상관없음', q.ton) + ['5', '10', '15', '25', '50', '70', '100', '150', '200'].map(function (t) { return opt(t, t + 't', q.ton); }).join('') + '</select></div>' +
      '<div class="field"><label for="q-sort">정렬</label><select id="q-sort" name="sort">' + opt('', '경력 많은 순', q.sort) + opt('rating', '평가 높은 순', q.sort) + '</select></div>' +
      '</div></form>' +
      '<div class="small muted">' + list.length + '명의 기사</div>' +
      (list.length ? '<div class="grid grid-2">' + list.map(driverCard).join('') + '</div>' :
        '<div class="card">' + empty('search', '조건에 맞는 기사가 없습니다', '지역을 ‘전국’으로 넓히거나, 기사 지정 없이 요청을 등록하면 관리자가 찾아 연결합니다.', '<a class="btn btn-primary btn-sm" href="' + link('/biz/request/new', 'biz') + '">기사 지정 없이 요청</a>') + '</div>') +
      '</div>';
  }
  function driverCard(d) {
    return '<a class="card link driver-card" href="' + link('/biz/driver/' + d.id, 'biz') + '">' +
      '<div class="top"><div class="avatar">' + esc(d.name[0]) + '</div><div style="flex:1"><div class="name">' + esc(mask(d.name)) + ' 기사</div><div class="small muted">' + esc(d.base) + ' · ' + (2026 - d.birth) + '세</div></div><span class="stars small">' + rt(d) + '</span></div>' +
      '<div class="spec spec-2x2"><div class="s">장비<b>' + esc(d.equip) + '</b></div><div class="s">톤수<b>' + tons(d) + '</b></div><div class="s">경력<b>' + d.years + '년</b></div><div class="s">작업<b>' + d.jobs + '건</b></div></div>' +
      '<div>' + d.regions.map(function (r) { return '<span class="chip">' + esc(r) + '</span>'; }).join('') + (d.ownEquip ? '<span class="chip" style="background:var(--amber-soft)">장비 보유</span>' : '') + '</div></a>';
  }
  function viewBizDriver(id) {
    var d = driver(id);
    if (!d || d.status !== 'approved') return '<div class="card">' + empty('user', '기사 정보를 찾을 수 없습니다', '목록에서 다시 골라 주세요.', '<a class="btn btn-primary btn-sm" href="' + link('/biz/drivers', 'biz') + '">기사 찾기</a>') + '</div>';
    var b = me('biz');
    return '<a class="crumb" href="' + link('/biz/drivers', 'biz') + '">' + icon('left', 14) + '기사 찾기</a>' +
      '<div class="stack"><section class="card"><div class="row"><div class="avatar lg">' + esc(d.name[0]) + '</div><div style="flex:1"><h1>' + esc(mask(d.name)) + ' 기사</h1><div class="meta mt-2"><span>' + icon('pin', 14) + esc(d.base) + '</span><span>' + (2026 - d.birth) + '세</span><span class="stars">' + rt(d) + '</span><span>' + d.jobs + '건 작업</span></div></div></div>' +
      '<div class="spec mt-4"><div class="s">장비<b>' + esc(d.equip) + '</b></div><div class="s">톤수<b>' + tons(d) + '</b></div><div class="s">경력<b>' + d.years + '년</b></div><div class="s">희망 일당<b>' + manwon(d.wage) + '</b></div><div class="s">가능 요일<b>' + esc(d.avail) + '</b></div></div>' +
      '<p class="mt-4">' + esc(d.intro) + '</p></section>' +
      '<section class="card"><h2>' + icon('file') + ' 주요 경력</h2><div class="mt-2">' + d.career.map(function (c) { return '<div class="item"><div class="small muted" style="width:110px;flex-shrink:0">' + esc(c.period) + '</div><div class="grow">' + esc(c.text) + '</div></div>'; }).join('') + '</div></section>' +
      '<section class="card"><h2>' + icon('shield') + ' 면허·활동 지역</h2><dl class="dl mt-3"><dt>면허·자격</dt><dd>' + d.license.map(esc).join('<br>') + '</dd><dt>활동 지역</dt><dd>' + d.regions.join(', ') + '</dd><dt>장비 보유</dt><dd>' + (d.ownEquip ? '자차(장비) 보유' : '운전만 가능') + '</dd><dt>본인인증</dt><dd>휴대폰 인증 완료</dd></dl></section>' +
      (b.status !== 'approved' ? bizGateNotice(b) : '') +
      '<div class="form-actions">' + (b.status === 'approved'
        ? '<a class="btn btn-amber btn-block" href="' + link('/biz/request/new?driver=' + d.id, 'biz') + '">' + icon('plus', 16) + '이 기사로 매칭 요청</a>'
        : '<a class="btn btn-block btn-locked" aria-label="이 기사로 매칭 요청 — 사업자 인증 후 가능, 인증 화면으로 이동" href="' + link('/biz/verify', 'biz') + '" title="사업자 인증이 끝나면 요청할 수 있습니다 · 누르면 인증 화면으로 이동">' + icon('lock', 16) + '이 기사로 매칭 요청<span class="badge warn">' + icon('lock', 12) + '인증 후 가능</span></a>') + '</div>' +
      '</div>';
  }
  function viewBizRequestNew() {
    var b = me('biz'), S = window.SEED;
    var pref = R.query.driver ? driver(R.query.driver) : null;
    var ok = b.status === 'approved';
    var defRegion = pref ? (pref.regions.indexOf(b.region.split(' ')[0]) >= 0 ? b.region.split(' ')[0] : pref.regions[0]) : b.region.split(' ')[0];
    var defEquip = pref ? pref.equip : '하이드로크레인';
    var defTon = pref ? pref.tons[1] : 50;
    function opt(v, cur) { return '<option' + (v === cur ? ' selected' : '') + '>' + esc(v) + '</option>'; }
    return '<a class="crumb" href="' + link('/biz/requests', 'biz') + '">' + icon('left', 14) + '내 요청</a>' +
      '<div class="page-head"><div><h1>매칭 요청 등록</h1><p>현장 정보를 남기면 운영팀이 일정·장비·지역을 확인해 기사를 연결합니다.</p></div></div>' +
      '<div class="stack">' + bizGateNotice(b) +
      '<form class="card form" data-form="biz-request">' +
      (pref ? '<div class="notice">' + icon('user') + '<div>희망 기사: <b>' + esc(mask(pref.name)) + ' 기사</b> (' + esc(pref.equip) + ' ' + tons(pref) + ') — 일정이 안 맞으면 운영팀이 비슷한 기사를 추천합니다. <a href="' + link('/biz/request/new', 'biz') + '">지정 해제</a></div></div><input type="hidden" name="prefDriver" value="' + pref.id + '">' : '') +
      '<div class="field"><label class="req" for="n-task">작업 내용</label><input id="n-task" type="text" name="task" required placeholder="예: 창고 지붕 패널 양중" value=""></div>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="n-region">현장 시·도</label><select id="n-region" name="region">' + S.regions.map(function (r) { return opt(r, defRegion); }).join('') + '</select></div>' +
      '<div class="field"><label class="req" for="n-city">시·군·구</label><input id="n-city" type="text" name="city" required value="' + esc(b.region.split(' ')[1] || '') + '"><span class="hint">상세 주소는 확정 후 운영팀을 통해 전달합니다.</span></div></div>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="n-date">작업 시작일</label><input id="n-date" type="date" name="date" min="' + TODAY + '" value="' + addDays(TODAY, 7) + '" required></div>' +
      '<div class="field"><label class="req" for="n-days">작업 일수</label><input id="n-days" type="number" name="days" min="1" max="60" value="1" required></div></div>' +
      '<div class="grid grid-2"><div class="field"><label class="req" for="n-equip">필요 장비</label><select id="n-equip" name="equip">' + S.equips.map(function (r) { return opt(r, defEquip); }).join('') + '</select></div>' +
      '<div class="field"><label class="req" for="n-ton">필요 톤수 (t)</label><input id="n-ton" type="number" name="ton" min="1" value="' + defTon + '" required></div></div>' +
      '<div class="field"><label class="req" for="n-wage">제시 일당 (원)</label><input id="n-wage" type="number" name="wage" step="10000" min="0" value="' + (pref ? pref.wage : 500000) + '" required></div>' +
      '<div class="form-actions"><a class="btn btn-line" href="' + link('/biz/home', 'biz') + '">취소</a><button class="btn btn-primary" type="submit"' + (ok ? '' : ' disabled') + '>' + icon('check', 16) + '요청 보내기</button></div>' +
      (ok ? '' : '<p class="small muted" style="text-align:right">사업자 인증이 끝나면 버튼이 활성화됩니다.</p>') +
      '</form></div>';
  }
  function bizReqItem(r) {
    var d = r.driverId ? driver(r.driverId) : null;
    var pref = r.prefDriver ? driver(r.prefDriver) : null;
    var who = '';
    if (r.status === 'confirmed' || r.status === 'done') who = '<div class="notice ok mt-3">' + icon('user', 16) + '<div>배정 기사: <b>' + esc(d.name) + ' 기사</b> · ' + esc(d.equip) + ' ' + tons(d) + ' · 경력 ' + d.years + '년<br><span class="small">현장 연락은 운영팀 안내에 따라 진행됩니다.</span></div></div>';
    else if (r.status === 'matched') who = '<div class="notice mt-3">' + icon('clock', 16) + '<div>운영팀이 <b>' + esc(mask(d.name)) + ' 기사</b>를 연결했습니다. 기사 수락을 기다리는 중입니다.</div></div>';
    else if (pref) who = '<div class="small muted mt-2">희망 기사: ' + esc(mask(pref.name)) + ' 기사</div>';
    var acts = '';
    if (r.status === 'requested') acts = '<div class="mt-3"><button class="btn btn-danger btn-sm" data-act="req-cancel" data-id="' + r.id + '">요청 취소</button></div>';
    if (r.status === 'done' && !r.rated) acts = '<div class="row mt-3"><span class="small muted">기사 평가:</span>' + [5, 4, 3].map(function (n) { return '<button class="btn btn-line btn-sm" data-act="rate" data-id="' + r.id + '" data-n="' + n + '">★ ' + n + '</button>'; }).join('') + '</div>';
    if (r.rated) acts = '<div class="small muted mt-2">평가 완료 ★ ' + r.rated + '</div>';
    return '<div class="item"><div class="grow">' +
      '<div class="row between"><b>' + esc(r.task) + '</b>' + badge(REQ_ST, r.status) + '</div>' +
      '<div class="meta mt-2"><span>' + icon('pin', 14) + esc(r.region + ' ' + r.city) + '</span><span>' + icon('cal', 14) + fmtDate(r.date) + (r.days > 1 ? ' · ' + r.days + '일간' : '') + '</span><span>' + icon('crane', 14) + esc(r.equip) + ' ' + r.ton + 't</span><span>일당 ' + won(r.wage) + '</span></div>' +
      (r.status !== 'canceled' ? stepsHtml(r.status) : '') + who + acts + '</div></div>';
  }
  function viewBizRequests() {
    var b = me('biz');
    var mine = db.requests.filter(function (r) { return r.bizId === b.id; }).sort(function (a, c) { return a.created < c.created ? 1 : (a.created > c.created ? -1 : (a.id < c.id ? 1 : -1)); });
    var okB = b.status === 'approved';
    return '<div class="page-head"><div><h1>내 요청</h1><p>요청 접수 → 운영팀 연결 → 기사 수락 → 작업 완료 순으로 진행됩니다.</p></div>' +
      (okB ? '<a class="btn btn-amber" href="' + link('/biz/request/new', 'biz') + '">' + icon('plus', 16) + '새 요청</a>' : '<a class="btn btn-line" href="' + link('/biz/verify', 'biz') + '">' + icon('lock', 16) + '새 요청 · 인증 후 가능</a>') + '</div>' +
      (okB ? '' : '<div style="margin-bottom:16px">' + bizGateNotice(b) + '</div>') +
      '<section class="card">' + (mine.length ? mine.map(bizReqItem).join('') : empty('list', '아직 보낸 요청이 없습니다', '기사를 찾아 첫 매칭을 요청해 보세요.', '<a class="btn btn-primary btn-sm" href="' + link('/biz/drivers', 'biz') + '">기사 찾기</a>')) + '</section>';
  }

  /* ========== 관리자 ========== */
  function viewAdminDash() {
    var S = window.SEED;
    var drv = db.drivers.filter(function (d) { return d.status === 'approved'; });
    var bz = db.bizs.filter(function (b) { return b.status === 'approved'; });
    var open = db.requests.filter(function (r) { return r.status === 'requested'; });
    // 매칭 관리 탭(확정·완료)과 같은 기준: 상태만으로 센다 (기간 필터 없음)
    var nConf = db.requests.filter(function (r) { return r.status === 'confirmed'; }).length;
    var nDone = db.requests.filter(function (r) { return r.status === 'done'; }).length;
    var pendBiz = db.bizs.filter(function (b) { return b.status === 'pending'; }).length;
    var pendDrv = db.drivers.filter(function (d) { return d.status === 'pending'; }).length;
    var waitDrv = db.requests.filter(function (r) { return r.status === 'matched'; }).length;
    var rows = S.regions.map(function (rg) {
      return { r: rg, d: drv.filter(function (d) { return d.regions.indexOf(rg) >= 0; }).length, q: db.requests.filter(function (x) { return x.region === rg && x.status !== 'canceled'; }).length };
    });
    var max = Math.max.apply(null, rows.map(function (x) { return Math.max(x.d, x.q); })) || 1;
    var thin = rows.filter(function (x) { return x.q > 0 && x.d <= 1; });
    var drvSlots = rows.reduce(function (s, x) { return s + x.d; }, 0);
    return '<div class="page-head"><div><h1>운영 현황판</h1><p>' + fmtDate(TODAY) + ' 기준 · 전국 17개 시·도</p></div></div>' +
      '<div class="stack">' +
      '<div class="grid grid-4">' +
      '<div class="card kpi"><div class="lbl">활동 기사</div><div class="num">' + drv.length + '명</div><div class="sub">승인 대기 ' + pendDrv + '명</div></div>' +
      '<div class="card kpi"><div class="lbl">인증 사업주</div><div class="num">' + bz.length + '곳</div><div class="sub">심사 대기 ' + pendBiz + '곳</div></div>' +
      '<div class="card kpi"><div class="lbl">매칭 대기 요청</div><div class="num" style="color:var(--warn)">' + open.length + '건</div><div class="sub">기사 수락 대기 ' + waitDrv + '건</div></div>' +
      '<a class="card kpi link" href="' + link('/admin/requests?tab=confirmed', 'admin') + '"><div class="lbl">매칭 성사</div><div class="num" style="color:var(--ok)">' + (nConf + nDone) + '건</div><div class="sub">확정 ' + nConf + ' · 완료 ' + nDone + '</div></a>' +
      '</div>' +
      '<section class="card accent"><div class="card-title"><h2>' + icon('bell') + '오늘 처리할 일</h2></div><div class="grid grid-3">' +
      todo('/admin/requests', '매칭 대기 요청 연결', open.length, '기사 추천 후보를 보고 연결') +
      todo('/admin/verify', '사업자 등록증 심사', pendBiz, '등록증 확인 후 승인·반려') +
      todo('/admin/verify?tab=driver', '기사 가입 승인', pendDrv, '면허·경력 확인') +
      '</div></section>' +
      '<div class="grid grid-2">' +
      '<section class="card"><div class="card-title"><h2>' + icon('map') + '시·도별 기사·요청</h2><div class="legend"><span><i style="background:var(--navy-500)"></i>활동 가능 기사<button type="button" class="tip" aria-label="기사 막대 기준 설명" data-tip="한 기사가 여러 시·도에서 활동할 수 있어 지역마다 중복으로 셉니다. 막대 합계 ' + drvSlots + '명 · 실제 활동 기사 ' + drv.length + '명">' + icon('info', 13) + '</button></span><span><i style="background:var(--amber)"></i>요청</span></div></div>' +
      '<div class="bars">' + rows.map(function (x) {
        return '<div class="bar-row"><span>' + x.r + '</span><div><div class="bar-track" style="margin-bottom:2px"><div class="bar-fill" style="width:' + (x.d / max * 100) + '%"></div></div><div class="bar-track" style="height:8px"><div class="bar-fill b" style="width:' + (x.q / max * 100) + '%"></div></div></div><span class="v">' + x.d + '명 · ' + x.q + '건</span></div>';
      }).join('') + '</div>' +
      (thin.length ? '<div class="notice warn mt-3">' + icon('info', 16) + '<div>요청 대비 기사가 적은 지역: <b>' + thin.map(function (x) { return x.r; }).join(', ') + '</b> — 기사 모집 우선 지역</div></div>' : '') +
      '</section>' +
      '<section class="card"><div class="card-title"><h2>' + icon('clock') + '최근 활동</h2></div>' +
      db.logs.slice(0, 9).map(function (l) { return '<div class="item"><div class="grow"><div class="small"><b>' + esc(l.who) + '</b> · ' + esc(l.text) + '</div><div class="small muted">' + esc(l.t) + '</div></div></div>'; }).join('') +
      '</section></div></div>';
  }
  function todo(p, title, n, sub) {
    return '<a class="card link" href="' + link(p, 'admin') + '"><div class="row between"><b>' + title + '</b><span class="badge ' + (n ? 'warn' : 'ok') + '">' + (n ? n + '건' : '없음') + '</span></div><div class="small muted mt-2">' + sub + '</div></a>';
  }
  function viewAdminRequests() {
    var tab = R.query.tab || 'requested';
    var tabs = [['requested', '매칭 대기'], ['matched', '기사 확인 중'], ['confirmed', '확정'], ['done', '완료'], ['all', '전체']];
    var list = (tab === 'all' ? db.requests.slice() : db.requests.filter(function (r) { return r.status === tab; }));
    list.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    return '<div class="page-head"><div><h1>매칭 관리</h1><p>요청을 열어 추천 후보를 보고 기사를 연결합니다. 기사가 수락하면 확정됩니다.</p></div></div>' +
      '<div class="tabs">' + tabs.map(function (t) { var c = t[0] === 'all' ? db.requests.length : db.requests.filter(function (r) { return r.status === t[0]; }).length; return '<a href="#/admin/requests?role=admin&tab=' + t[0] + '" class="' + (tab === t[0] ? 'active' : '') + '">' + t[1] + ' ' + c + '</a>'; }).join('') + '</div>' +
      '<section class="card">' + (list.length ? '<div class="table-wrap cards"><table class="table responsive match-table"><thead><tr><th>작업일</th><th>사업주</th><th>현장</th><th>장비</th><th class="col-task">작업</th><th>기사</th><th>상태</th><th></th></tr></thead><tbody>' +
        list.map(function (r) {
          var b = biz(r.bizId), d = r.driverId ? driver(r.driverId) : null, p = r.prefDriver ? driver(r.prefDriver) : null;
          return '<tr class="clickable" data-href="' + link('/admin/match/' + r.id, 'admin') + '"><td data-label="작업일">' + fmtDate(r.date).replace(/(\d+)월 (\d+)일/, '$1/$2') + (r.days > 1 ? ' · ' + r.days + '일' : '') + '</td><td data-label="사업주">' + esc(b.name) + '</td><td data-label="현장" class="nw">' + esc(r.region + ' ' + r.city) + '</td><td data-label="장비" class="nw">' + esc(r.equip) + ' ' + r.ton + 't</td><td data-label="작업" class="col-task">' + esc(r.task) + '</td><td data-label="기사" class="nw">' + (d ? esc(d.name) : (p ? '<span class="muted">희망: ' + esc(p.name) + '</span>' : '<span class="muted">미정</span>')) + '</td><td data-label="상태">' + badge(REQ_ST, r.status) + '</td><td data-label=""><a class="btn btn-' + (r.status === 'requested' ? 'amber' : 'line') + ' btn-sm" href="' + link('/admin/match/' + r.id, 'admin') + '">' + (r.status === 'requested' ? '연결하기' : '보기') + '</a></td></tr>';
        }).join('') + '</tbody></table></div>' : empty('check', '이 상태의 요청이 없습니다', '다른 탭을 확인해 보세요.')) + '</section>';
  }
  function viewAdminMatch(id) {
    var r = req(id);
    if (!r) return '<div class="card">' + empty('list', '요청을 찾을 수 없습니다', '목록에서 다시 골라 주세요.', '<a class="btn btn-primary btn-sm" href="' + link('/admin/requests', 'admin') + '">매칭 관리</a>') + '</div>';
    var b = biz(r.bizId), cur = r.driverId ? driver(r.driverId) : null;
    var cands = db.drivers.filter(function (d) { return d.status === 'approved'; }).map(function (d) { return scoreFor(d, r); }).sort(function (a, c) { return c.score - a.score; });
    var top = cands.slice(0, 6);
    var canLink = r.status === 'requested';
    var actions = '';
    if (r.status === 'matched') actions = '<div class="row mt-3"><button class="btn btn-danger btn-sm" data-act="unlink" data-id="' + r.id + '">연결 취소</button><span class="small muted">기사가 수락하면 자동으로 확정됩니다.</span></div>';
    if (r.status === 'confirmed') actions = '<div class="row mt-3"><button class="btn btn-line btn-sm" data-act="admin-done" data-id="' + r.id + '">작업 완료 처리</button></div>';
    return '<a class="crumb" href="' + link('/admin/requests', 'admin') + '">' + icon('left', 14) + '매칭 관리</a>' +
      '<div class="page-head"><div><h1>' + esc(r.task) + '</h1><p>' + esc(b.name) + ' · ' + fmtDate(r.created) + ' 접수</p></div>' + badge(REQ_ST, r.status) + '</div>' +
      '<div class="stack">' +
      '<section class="card">' + stepsHtml(r.status) +
      '<dl class="dl mt-4"><dt>사업주</dt><dd>' + esc(b.name) + ' ' + badge(BIZ_ST, b.status) + '</dd><dt>현장</dt><dd>' + esc(r.region + ' ' + r.city) + '</dd><dt>일정</dt><dd>' + fmtDate(r.date) + (r.days > 1 ? ' ~ ' + fmtDate(addDays(r.date, r.days - 1)) + ' (' + r.days + '일)' : '') + '</dd><dt>장비</dt><dd>' + esc(r.equip) + ' ' + r.ton + 't</dd><dt>제시 일당</dt><dd>' + won(r.wage) + '</dd>' +
      (r.prefDriver ? '<dt>희망 기사</dt><dd>' + esc(driver(r.prefDriver).name) + '</dd>' : '') +
      (cur ? '<dt>연결된 기사</dt><dd>' + esc(cur.name) + ' (' + esc(cur.equip) + ' ' + tons(cur) + ')</dd>' : '') +
      ((r.declined || []).length ? '<dt>거절 이력</dt><dd>' + r.declined.map(function (x) { return esc(driver(x).name); }).join(', ') + '</dd>' : '') +
      '</dl>' + actions + '</section>' +
      '<section class="card"><div class="card-title"><h2>' + icon('users') + '추천 후보</h2><span class="small muted">장비·톤수·지역·경력·일정으로 점수화</span></div>' +
      (!canLink ? '<div class="notice mb-3" style="margin-bottom:12px">' + icon('info', 16) + '<div>' + (r.status === 'matched' ? '이미 기사가 연결되어 수락을 기다리는 중입니다. 다른 기사로 바꾸려면 먼저 연결을 취소하세요.' : '이 요청은 진행이 끝나 새로 연결할 수 없습니다.') + '</div></div>' : '') +
      top.map(function (c) {
        var d = c.d;
        return '<div class="item"><div class="avatar">' + esc(d.name[0]) + '</div><div class="grow"><div class="row between"><b>' + esc(d.name) + ' <span class="small muted">' + esc(d.base) + '</span></b><span class="badge ' + (c.score >= 80 ? 'ok' : c.score >= 50 ? 'info' : 'gray') + '">적합도 ' + c.score + '</span></div>' +
          '<div class="meta mt-2"><span>' + esc(d.equip) + ' ' + tons(d) + '</span><span>경력 ' + d.years + '년</span><span class="stars">' + rt(d) + '</span><span>희망 ' + manwon(d.wage) + '</span></div>' +
          '<div class="mt-2">' + c.why.map(function (w) { return '<span class="chip" style="background:var(--ok-soft);color:var(--ok)">' + esc(w) + '</span>'; }).join('') + c.warn.map(function (w) { return '<span class="chip" style="background:var(--danger-soft);color:var(--danger)">' + esc(w) + '</span>'; }).join('') + '</div>' +
          (canLink ? '<div class="mt-2"><button class="btn btn-' + (c === top[0] ? 'amber' : 'line') + ' btn-sm" data-act="link" data-id="' + r.id + '" data-driver="' + d.id + '">' + icon('link', 14) + '이 기사 연결</button></div>' : (cur && cur.id === d.id ? '<div class="mt-2"><span class="badge info">연결됨</span></div>' : '')) +
          '</div></div>';
      }).join('') + '</section></div>';
  }
  function viewAdminVerify() {
    var tab = R.query.tab || 'biz';
    var pb = db.bizs.filter(function (b) { return b.status === 'pending'; });
    var pd = db.drivers.filter(function (d) { return d.status === 'pending'; });
    var html = '<div class="page-head"><div><h1>인증·승인</h1><p>사업자 등록증과 기사 가입 정보를 확인해 승인하거나 반려합니다.</p></div></div>' +
      '<div class="tabs"><a href="#/admin/verify?role=admin&tab=biz" class="' + (tab === 'biz' ? 'active' : '') + '">사업자 등록증 심사 ' + pb.length + '</a><a href="#/admin/verify?role=admin&tab=driver" class="' + (tab === 'driver' ? 'active' : '') + '">기사 가입 승인 ' + pd.length + '</a></div>';
    if (tab === 'biz') {
      html += pb.length ? '<div class="grid grid-2">' + pb.map(function (b) {
        return '<section class="card"><div class="card-title"><h3>' + esc(b.name) + '</h3>' + badge(BIZ_ST, b.status) + '</div>' +
          '<div class="cert"><h4>사업자등록증</h4><dl class="dl"><dt>상호</dt><dd>' + esc(b.name) + '</dd><dt>대표자</dt><dd>' + esc(b.owner) + '</dd><dt>등록번호</dt><dd>' + esc(b.bizNo) + '</dd><dt>업태·종목</dt><dd>' + esc(b.type) + '</dd><dt>사업장</dt><dd>' + esc(b.region) + '</dd></dl><div class="stamp">인</div></div>' +
          '<div class="small muted mt-2">' + icon('file', 14) + ' ' + esc(b.certFile) + ' · ' + esc(b.submitted) + ' 제출</div>' +
          '<div class="row mt-3"><button class="btn btn-primary" data-act="biz-approve" data-id="' + b.id + '">' + icon('check', 16) + '승인</button><button class="btn btn-danger" data-act="biz-reject" data-id="' + b.id + '">반려</button></div></section>';
      }).join('') + '</div>' : '<div class="card">' + empty('shield', '심사할 등록증이 없습니다', '새 제출이 들어오면 여기에 나타납니다.') + '</div>';
      var rej = db.bizs.filter(function (b) { return b.status === 'rejected'; });
      if (rej.length) html += '<section class="card mt-4"><h3>반려 내역</h3>' + rej.map(function (b) { return '<div class="item"><div class="grow"><b>' + esc(b.name) + '</b><div class="small muted">' + esc(b.reason) + '</div></div>' + badge(BIZ_ST, b.status) + '</div>'; }).join('') + '</section>';
    } else {
      html += pd.length ? '<div class="grid grid-2">' + pd.map(function (d) {
        return '<section class="card"><div class="card-title"><h3>' + esc(d.name) + ' <span class="small muted">' + esc(d.base) + '</span></h3>' + badge(DRV_ST, d.status) + '</div>' +
          '<dl class="dl"><dt>장비</dt><dd>' + esc(d.equip) + ' ' + tons(d) + '</dd><dt>경력</dt><dd>' + d.years + '년</dd><dt>면허</dt><dd>' + d.license.map(esc).join(', ') + '</dd><dt>활동 지역</dt><dd>' + d.regions.join(', ') + '</dd><dt>가입일</dt><dd>' + esc(d.joined) + '</dd></dl>' +
          '<div class="mt-2">' + d.career.map(function (c) { return '<div class="small"><span class="muted">' + esc(c.period) + '</span> · ' + esc(c.text) + '</div>'; }).join('') + '</div>' +
          '<div class="notice mt-3" style="font-size:13px">' + icon('file', 16) + '<div>자격증 사본·본인인증 확인 완료 (시안)</div></div>' +
          '<div class="row mt-3"><button class="btn btn-primary" data-act="drv-approve" data-id="' + d.id + '">' + icon('check', 16) + '가입 승인</button><button class="btn btn-danger" data-act="drv-reject" data-id="' + d.id + '">반려</button></div></section>';
      }).join('') + '</div>' : '<div class="card">' + empty('users', '승인 대기 기사가 없습니다', '새 가입 신청이 들어오면 여기에 나타납니다.') + '</div>';
    }
    return html;
  }
  function viewAdminMembers() {
    var tab = R.query.tab || 'driver';
    var kw = (R.query.q || '').trim();
    var head = '<div class="page-head"><div><h1>회원 관리</h1><p>전국의 기사·사업주를 한 곳에서 봅니다.</p></div></div>' +
      '<div class="tabs"><a href="#/admin/members?role=admin&tab=driver" class="' + (tab === 'driver' ? 'active' : '') + '">기사 ' + db.drivers.length + '</a><a href="#/admin/members?role=admin&tab=biz" class="' + (tab === 'biz' ? 'active' : '') + '">사업주 ' + db.bizs.length + '</a></div>' +
      '<form class="card" data-form="member-search" style="margin-bottom:16px"><div class="row"><input type="text" name="q" value="' + esc(kw) + '" placeholder="이름·지역·장비로 검색" style="flex:1;min-width:180px"><button class="btn btn-primary" type="submit">' + icon('search', 16) + '검색</button></div></form>';
    var body;
    if (tab === 'driver') {
      var ds = db.drivers.filter(function (d) { return !kw || (d.name + d.base + d.equip + d.regions.join('')).indexOf(kw) >= 0; });
      body = ds.length ? '<div class="table-wrap cards"><table class="table responsive"><thead><tr><th>이름</th><th>거주지</th><th>장비</th><th>경력</th><th>활동 지역</th><th>평가</th><th>상태</th></tr></thead><tbody>' +
        ds.map(function (d) { return '<tr><td data-label="이름"><b>' + esc(d.name) + '</b></td><td data-label="거주지">' + esc(d.base) + '</td><td data-label="장비">' + esc(d.equip) + ' ' + tons(d) + '</td><td data-label="경력">' + d.years + '년</td><td data-label="활동 지역">' + d.regions.join(', ') + '</td><td data-label="평가">' + (d.rating ? '★ ' + d.rating.toFixed(1) : '-') + '</td><td data-label="상태">' + badge(DRV_ST, d.status) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : empty('search', '검색 결과가 없습니다', '다른 단어로 찾아 보세요.');
    } else {
      var bs = db.bizs.filter(function (b) { return !kw || (b.name + b.region + b.type + b.owner).indexOf(kw) >= 0; });
      body = bs.length ? '<div class="table-wrap cards"><table class="table responsive"><thead><tr><th>상호</th><th>대표자</th><th>업종</th><th>소재지</th><th>요청 수</th><th>인증</th></tr></thead><tbody>' +
        bs.map(function (b) { return '<tr><td data-label="상호"><b>' + esc(b.name) + '</b></td><td data-label="대표자">' + esc(b.owner) + '</td><td data-label="업종">' + esc(b.type) + '</td><td data-label="소재지">' + esc(b.region) + '</td><td data-label="요청 수">' + db.requests.filter(function (r) { return r.bizId === b.id; }).length + '건</td><td data-label="인증">' + badge(BIZ_ST, b.status) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : empty('search', '검색 결과가 없습니다', '다른 단어로 찾아 보세요.');
    }
    return head + '<section class="card">' + body + '</section>';
  }

  /* ---------- 이벤트 ---------- */
  function afterRender() {
    var app = document.getElementById('app');
    var f = app.querySelector('[data-form="driver-filter"]');
    if (f) f.addEventListener('change', function () {
      var fd = new FormData(f), qs = ['role=biz'];
      fd.forEach(function (v, k) { if (v) qs.push(k + '=' + encodeURIComponent(v)); });
      location.hash = '#/biz/drivers?' + qs.join('&');
    });
    var file = app.querySelector('input[type=file][name=cert]');
    if (file) file.addEventListener('change', function () { if (file.files[0]) document.getElementById('fileName').textContent = file.files[0].name; });
  }

  document.addEventListener('submit', function (e) {
    var f = e.target, kind = f.getAttribute('data-form');
    if (!kind) return;
    e.preventDefault();
    var fd = new FormData(f);
    if (kind === 'driver-profile') {
      var d = me('driver');
      var regions = fd.getAll('regions'), license = fd.getAll('license');
      if (!regions.length) { toast('활동 지역을 하나 이상 골라 주세요'); return; }
      if (!license.length) { toast('면허·자격을 하나 이상 골라 주세요'); return; }
      var t1 = +fd.get('t1') || 1, t2 = +fd.get('t2') || t1;
      var periods = fd.getAll('c-period'), texts = fd.getAll('c-text');
      d.name = fd.get('name').trim(); d.birth = +fd.get('birth'); d.base = fd.get('base').trim();
      d.equip = fd.get('equip'); d.tons = [Math.min(t1, t2), Math.max(t1, t2)]; d.license = license;
      d.ownEquip = fd.get('own') === '자차(장비) 보유'; d.years = +fd.get('years'); d.wage = +fd.get('wage');
      d.career = periods.map(function (p, i) { return { period: p.trim(), text: (texts[i] || '').trim() }; }).filter(function (c) { return c.period || c.text; });
      d.intro = fd.get('intro').trim(); d.regions = regions; d.avail = fd.get('avail');
      log(d.name, '기사 프로필 수정 (' + d.equip + ' ' + tons(d) + ', ' + d.regions.join('·') + ')');
      save(); toast('프로필을 저장했습니다'); go('/driver/home', 'driver');
    }
    if (kind === 'biz-verify') {
      var b = me('biz');
      b.name = fd.get('name').trim(); b.owner = fd.get('owner').trim(); b.bizNo = fd.get('bizNo').trim(); b.type = fd.get('type').trim(); b.region = fd.get('region').trim();
      var file = f.querySelector('input[type=file]').files[0];
      if (file) b.certFile = file.name;
      b.status = 'pending'; b.submitted = TODAY; b.reason = '';
      log(b.name, '사업자 등록증 제출 — 심사 대기');
      save(); toast('등록증을 제출했습니다. 운영팀 확인을 기다려 주세요'); render();
    }
    if (kind === 'biz-request') {
      var bz = me('biz');
      if (bz.status !== 'approved') { toast('사업자 인증 후 요청할 수 있습니다'); return; }
      var r = { id: uid('r'), bizId: bz.id, region: fd.get('region'), city: fd.get('city').trim(), date: fd.get('date'), days: +fd.get('days') || 1, equip: fd.get('equip'), ton: +fd.get('ton'), task: fd.get('task').trim(), wage: +fd.get('wage'), prefDriver: fd.get('prefDriver') || null, driverId: null, status: 'requested', created: TODAY };
      db.requests.push(r);
      log(bz.name, r.equip + ' ' + r.ton + 't 매칭 요청 등록 (' + r.region + ' ' + r.city + ')');
      save(); toast('요청을 보냈습니다. 운영팀이 기사를 연결합니다'); go('/biz/requests', 'biz');
    }
    if (kind === 'member-search') {
      location.hash = '#/admin/members?role=admin&tab=' + (R.query.tab || 'driver') + '&q=' + encodeURIComponent(fd.get('q') || '');
    }
  });

  document.addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-href]');
    if (tr && !e.target.closest('a,button')) { location.hash = tr.getAttribute('data-href'); return; }
    if (e.target.id === 'modal') { closeModal(); return; }
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act'), id = el.getAttribute('data-id');
    var r, d, b;
    switch (act) {
      case 'modal-cancel': closeModal(); break;
      case 'modal-ok': {
        var inp = document.getElementById('modalInput');
        var cb = modalCb; closeModal(); if (cb) cb(inp ? inp.value.trim() : ''); break;
      }
      case 'career-add': document.getElementById('careerRows').insertAdjacentHTML('beforeend', careerRow()); break;
      case 'career-del': el.closest('.career-row').remove(); break;
      case 'job-accept':
        r = req(id); r.status = 'confirmed'; d = driver(r.driverId);
        log(d.name, biz(r.bizId).name + ' 일감 수락 → 매칭 확정');
        save(); toast('수락했습니다. 일정이 확정되었습니다'); render(); break;
      case 'job-decline':
        r = req(id);
        modal({ title: '이 일감을 거절할까요?', body: '거절하면 운영팀이 다른 기사를 찾습니다.', input: '거절 사유 (선택)', placeholder: '예: 해당 날짜에 다른 현장 일정', ok: '거절하기', danger: true, onOk: function (why) {
          d = driver(r.driverId); r.declined = (r.declined || []).concat(d.id); r.driverId = null; r.status = 'requested';
          log(d.name, biz(r.bizId).name + ' 일감 거절' + (why ? ' — ' + why : ''));
          save(); toast('거절했습니다'); render();
        } }); break;
      case 'job-done':
      case 'admin-done':
        r = req(id); r.status = 'done'; d = driver(r.driverId); d.jobs += 1;
        log(act === 'job-done' ? d.name : '관리자', r.task + ' 작업 완료');
        save(); toast('작업 완료로 기록했습니다'); render(); break;
      case 'req-cancel':
        r = req(id);
        modal({ title: '요청을 취소할까요?', body: '운영팀 연결 전이라 바로 취소됩니다.', ok: '요청 취소', danger: true, onOk: function () {
          r.status = 'canceled'; log(biz(r.bizId).name, r.task + ' 요청 취소'); save(); toast('요청을 취소했습니다'); render();
        } }); break;
      case 'rate':
        r = req(id); var n = +el.getAttribute('data-n'); d = driver(r.driverId);
        r.rated = n; d.rating = Math.round(((d.rating * Math.max(d.jobs - 1, 1)) + n) / Math.max(d.jobs, 1) * 10) / 10;
        log(biz(r.bizId).name, d.name + ' 기사 평가 ★' + n); save(); toast('평가를 남겼습니다'); render(); break;
      case 'link':
        r = req(id); d = driver(el.getAttribute('data-driver'));
        r.driverId = d.id; r.status = 'matched';
        log('관리자', biz(r.bizId).name + ' 요청에 ' + d.name + ' 기사 연결');
        save(); toast(d.name + ' 기사에게 연결했습니다. 수락을 기다립니다'); render(); break;
      case 'unlink':
        r = req(id); d = driver(r.driverId); r.driverId = null; r.status = 'requested';
        log('관리자', r.task + ' — ' + d.name + ' 기사 연결 취소'); save(); toast('연결을 취소했습니다'); render(); break;
      case 'biz-approve':
        b = biz(id); b.status = 'approved'; b.reason = '';
        log('관리자', b.name + ' 사업자 인증 승인'); save(); toast(b.name + ' 인증을 승인했습니다'); render(); break;
      case 'biz-reject':
        b = biz(id);
        modal({ title: b.name + ' 등록증을 반려할까요?', body: '사유는 사업주 인증 화면에 그대로 보입니다.', input: '반려 사유', placeholder: '예: 상호가 등록증과 다릅니다', ok: '반려', danger: true, onOk: function (why) {
          b.status = 'rejected'; b.reason = why || '등록증 내용을 확인할 수 없습니다. 다시 제출해 주세요.';
          log('관리자', b.name + ' 사업자 인증 반려'); save(); toast('반려했습니다'); render();
        } }); break;
      case 'drv-approve':
        d = driver(id); d.status = 'approved';
        log('관리자', d.name + ' 기사 가입 승인'); save(); toast(d.name + ' 기사를 승인했습니다'); render(); break;
      case 'drv-reject':
        d = driver(id);
        modal({ title: d.name + ' 기사 가입을 반려할까요?', ok: '반려', danger: true, onOk: function () {
          d.status = 'rejected'; log('관리자', d.name + ' 기사 가입 반려'); save(); toast('반려했습니다'); render();
        } }); break;
    }
  });

  document.getElementById('resetBtn').addEventListener('click', function () {
    modal({ title: '데모를 처음 상태로 되돌릴까요?', body: '이 브라우저에 저장된 등록·수정 내용이 모두 지워집니다.', ok: '초기화', danger: true, onOk: function () { resetDemo(); toast('데모를 초기화했습니다'); render(); } });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  window.addEventListener('hashchange', function () { render(); window.scrollTo(0, 0); });
  load(); save(); render();
})();
