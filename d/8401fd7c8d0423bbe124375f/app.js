(function () {
  'use strict';

  var KEY = 'formjigi-demo-v3';
  var S;
  var app = document.getElementById('app');

  // ───────── 저장 ─────────
  function fresh() {
    var s = JSON.parse(JSON.stringify(window.SEED));
    s.v = 1; s.role = 'admin'; s.drafts = {};
    return s;
  }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* 손상 시 시드로 */ }
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('브라우저 저장 공간이 부족합니다', 'err'); } }
  var saveTimer;
  function saveSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      save();
      var el = document.getElementById('autosave');
      if (el) el.textContent = '자동 저장됨 · ' + nowHM();
    }, 300);
  }

  // ───────── 유틸 ─────────
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function T() { return S.today; }
  function addDays(s, n) { var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function diff(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000); }
  var DOW = ['일', '월', '화', '수', '목', '금', '토'];
  function fmtD(s) { if (!s) return '-'; var p = s.split('-'); return +p[1] + '.' + +p[2] + '(' + DOW[new Date(s + 'T00:00:00Z').getUTCDay()] + ')'; }
  function fmtFull(s) { if (!s) return '-'; return s.replace(/-/g, '.'); }
  function fmtKo(s) { var p = s.split('-'); return p[0] + '년 ' + +p[1] + '월 ' + +p[2] + '일'; }
  function nowHM() { var d = new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function dday(s) { var n = diff(T(), s); return n === 0 ? 'D-day' : n > 0 ? 'D-' + n : (-n) + '일 지남'; }
  function byId(id) { return S.forms.filter(function (f) { return f.id === id; })[0]; }
  function respOf(id) { return S.responses.filter(function (r) { return r.formId === id; }); }
  function hasPii(f) { return f.questions.some(function (q) { return q.pii; }); }

  function status(f) {
    if (f.deletedAt) return 'deleted';
    if (f.status === 'draft') return 'draft';
    if (T() < f.start) return 'scheduled';
    if (T() > f.end) return 'closed';
    return 'open';
  }
  var ST = {
    draft: ['초안', 'gray'], scheduled: ['게시 예정', 'blue'], open: ['응답 받는 중', 'green'],
    closed: ['마감 · 보관 중', 'amber'], deleted: ['삭제 완료', 'slate']
  };
  function badge(f) { var s = ST[status(f)]; return '<span class="badge b-' + s[1] + '">' + s[0] + '</span>'; }
  var TYPE = { single: '객관식 (하나 고르기)', multi: '객관식 (여러 개 고르기)', scale: '1~5점 척도', text: '짧은 답', long: '긴 답 (서술형)' };

  function maskVal(q, v) {
    if (v == null || v === '') return '';
    if (Array.isArray(v)) return v.join(', ');
    v = String(v);
    if (!q.pii || !S.settings.maskAdmin) return v;
    if (/연락|전화|휴대/.test(q.title) || /\d{3,}/.test(v)) {
      var d = v.replace(/[^\d*]/g, '');
      return d.length >= 7 ? d.slice(0, 3) + '-****-' + d.slice(-4) : '****';
    }
    if (v.length <= 1) return '*';
    return v[0] + '*'.repeat(Math.max(1, v.length - 2)) + (v.length > 2 ? v[v.length - 1] : '');
  }

  // ───────── 아이콘 (인라인 SVG) ─────────
  var IC = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 011-1h10"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    wand: '<path d="M4 20L15 9M14 4v3M19 9h-3M17.5 5.5l-2 2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    fast: '<path d="M5 5l7 7-7 7M13 5l7 7-7 7"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>'
  };
  function ic(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }

  // ───────── 토스트 · 모달 ─────────
  function toast(msg, type) {
    var box = document.getElementById('toasts');
    var el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.innerHTML = ic(type === 'err' ? 'alert' : 'check') + '<span>' + esc(msg) + '</span>';
    box.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, 2600);
    setTimeout(function () { el.remove(); }, 3000);
  }
  function modal(html) {
    var m = document.getElementById('modal');
    m.innerHTML = '<div class="modal-bg" data-act="modal-close"></div><div class="modal-card" role="dialog" aria-modal="true">' +
      '<button class="icon-btn modal-x" data-act="modal-close" aria-label="닫기">' + ic('x') + '</button>' + html + '</div>';
    m.hidden = false;
  }
  function closeModal() { var m = document.getElementById('modal'); m.hidden = true; m.innerHTML = ''; }

  // ───────── 자동 삭제 (실서비스: 매일 새벽 예약 작업) ─────────
  function runAutoDelete() {
    var done = [];
    S.forms.forEach(function (f) {
      if (f.status !== 'published' || f.deletedAt || f.deleteAt > T()) return;
      var n = respOf(f.id).length;
      S.responses = S.responses.filter(function (r) { return r.formId !== f.id; });
      f.deletedAt = f.deleteAt; f.deletedCount = (f.deletedCount || 0) + n;
      var log = { id: 'l' + Date.now() + Math.random().toString(36).slice(2, 5), at: f.deleteAt, formId: f.id, formTitle: f.title, count: n, type: 'auto',
        note: '삭제일 도래 — ' + (hasPii(f) ? '개인정보 포함 ' : '') + '응답 전체 자동 삭제' };
      S.logs.push(log); done.push(log);
    });
    return done;
  }

  // ───────── 라우팅 ─────────
  function route() {
    var h = location.hash.slice(1) || '/';
    var i = h.indexOf('?');
    var path = i < 0 ? h : h.slice(0, i);
    var q = {};
    if (i >= 0) new URLSearchParams(h.slice(i + 1)).forEach(function (v, k) { q[k] = v; });
    return { path: path, parts: path.split('/').filter(Boolean), q: q };
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  var R; // 현재 라우트
  var lastDeep = ''; // 딥링크(?step=…)는 그 주소로 처음 들어왔을 때 한 번만 적용
  function render(keepScroll) {
    var y = window.scrollY;
    R = route();
    if (R.q.role === 'admin' || R.q.role === 'participant') { if (S.role !== R.q.role) { S.role = R.q.role; save(); } }
    var p = R.parts, html, admin = false;
    if (p[0] === 'p' && p[1] === 'form' && R.q.step && location.hash !== lastDeep) { lastDeep = location.hash; applyDeep(p[2]); }
    if (p[0] === 'welcome') html = vWelcome();
    else if (!p.length) { if (S.role === 'participant') html = vPHome(); else { html = vHome(); admin = true; } }
    else if (p[0] === 'admin') {
      admin = true;
      if (S.role !== 'admin') html = gate();
      else if (p[1] === 'forms' && !p[2]) html = vForms();
      else if (p[1] === 'new') html = vNew();
      else if (p[1] === 'forms' && p[3] === 'edit') html = vEdit(p[2]);
      else if (p[1] === 'forms' && p[3] === 'results') html = vResults(p[2]);
      else if (p[1] === 'privacy') html = vPrivacy();
      else html = notFound();
    } else if (p[0] === 'p' && !p[1]) html = vPHome();
    else if (p[0] === 'p' && p[1] === 'form') html = vPForm(p[2]);
    else html = notFound();

    app.innerHTML = topbar() + '<div class="layout' + (admin ? ' with-nav' : ' solo') + '">' + (admin ? nav() : '') +
      '<main class="main" id="main">' + html + '</main></div>';
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
    after();
  }
  var afterFns = [];
  function after() { var f = afterFns; afterFns = []; document.querySelectorAll('.q-title').forEach(fitTitle); f.forEach(function (fn) { fn(); }); }
  // 질문 제목은 줄바꿈되는 입력칸 — 내용 높이에 맞춰 늘어난다 (모바일에서 긴 제목이 잘리지 않게)
  function fitTitle(el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 2 + 'px'; }
  window.addEventListener('resize', function () { document.querySelectorAll('.q-title').forEach(fitTitle); });

  function topbar() {
    return '<header class="topbar"><div class="tb-in">' +
      '<a class="brand" href="#/welcome"><span class="logo">' + ic('shield') + '</span><span class="brand-t"><b>폼지기 AI</b><small>제안용 시안 · 모든 데이터는 가상입니다</small></span></a>' +
      '<div class="seg" role="tablist" aria-label="역할 전환">' +
      '<button role="tab" data-act="role" data-role="admin" class="' + (S.role === 'admin' ? 'on' : '') + '" aria-selected="' + (S.role === 'admin') + '">' + ic('user') + '관리자로 보기</button>' +
      '<button role="tab" data-act="role" data-role="participant" class="' + (S.role === 'participant' ? 'on' : '') + '" aria-selected="' + (S.role === 'participant') + '">' + ic('edit') + '참여자로 보기</button></div>' +
      '<div class="tb-right"><span class="tb-date" title="시연용 기준일 — 개인정보·삭제 관리에서 이동할 수 있어요">' + ic('cal') + fmtFull(T()) + '</span>' +
      '<button class="btn btn-ghost btn-sm" data-act="reset">데모 초기화</button></div>' +
      '</div></header>';
  }
  function nav() {
    var p = R.path;
    var items = [['#/', 'home', '홈', p === '/' || p === ''], ['#/admin/forms', 'list', '설문 목록', /^\/admin\/forms/.test(p)],
      ['#/admin/new', 'spark', 'AI로 새 설문', p === '/admin/new'], ['#/admin/privacy', 'shield', '개인정보·삭제 관리', p === '/admin/privacy']];
    return '<nav class="nav" aria-label="관리자 메뉴">' + items.map(function (it) {
      var lbl = it[4] ? '<span class="l-long">' + it[2] + '</span><span class="l-short">' + it[4] + '</span>' : '<span>' + it[2] + '</span>';
      return '<a href="' + it[0] + '" class="' + (it[3] ? 'on' : '') + '"' + (it[4] ? ' aria-label="' + it[2] + '"' : '') + '>' + ic(it[1]) + lbl + '</a>';
    }).join('') + '</nav>';
  }
  function gate() {
    return '<div class="empty card"><div class="empty-ic">' + ic('lock') + '</div><h2>관리자 화면입니다</h2><p>지금은 참여자로 보는 중이에요. 상단에서 ‘관리자로 보기’를 누르면 열립니다.</p>' +
      '<button class="btn btn-primary" data-act="role" data-role="admin" data-stay="1">관리자로 보기</button></div>';
  }
  function notFound() {
    return '<div class="empty card"><div class="empty-ic">' + ic('inbox') + '</div><h2>찾는 화면이 없어요</h2><p>주소가 바뀌었거나 삭제된 설문일 수 있어요.</p><a class="btn btn-primary" href="#/">홈으로</a></div>';
  }

  // ───────── 관리자: 홈 ─────────
  function vHome() {
    var forms = S.forms;
    var open = forms.filter(function (f) { return status(f) === 'open'; });
    var week = S.responses.filter(function (r) { return r.at.slice(0, 10) > addDays(T(), -7); }).length;
    var soon = forms.filter(function (f) { return f.status === 'published' && !f.deletedAt && diff(T(), f.deleteAt) <= 7; });
    var deleted = S.logs.reduce(function (a, l) { return a + l.count; }, 0);
    var remind = forms.filter(function (f) { return f.status === 'published' && !f.deletedAt && diff(T(), f.deleteAt) <= S.settings.remindDays; })
      .sort(function (a, b) { return a.deleteAt < b.deleteAt ? -1 : 1; });

    return '<div class="role-note">' + ic('link') + '<span>지금은 <b>관리자 화면</b>입니다. 참여자는 이 화면을 거치지 않고, 받은 <b>공유 링크</b>로 설문 시작 화면에 바로 들어옵니다.</span><a href="#/welcome">역할 선택으로</a></div>' +
      '<section class="hero card">' +
      '<div class="hero-t"><span class="eyebrow">' + ic('spark') + '한 문장으로 시작하는 설문</span>' +
      '<h1>무엇을 묻고 싶은지 한 문장만 적으세요</h1><p>질문, 개인정보 동의서, 응답 기간, 삭제일까지 AI가 초안을 만듭니다. 정한 날이 되면 응답은 자동으로 지워집니다.</p></div>' +
      '<div class="quick"><input id="quickPrompt" class="input" placeholder="예) 카페 겨울 신메뉴 시음 후기를 2주 동안 받고 싶어" aria-label="한 문장 입력">' +
      '<button class="btn btn-primary" data-act="quickgen">' + ic('spark') + 'AI 초안 만들기</button></div></section>' +

      (remind.length ? '<div class="alert">' + ic('clock') + '<div><b>곧 자동 삭제되는 응답이 있어요</b>' + remind.map(function (f) {
        return '<div class="alert-row">‘' + esc(f.title) + '’ 응답 ' + respOf(f.id).length + '건 → <b>' + fmtD(f.deleteAt) + ' 삭제</b> <span class="badge b-red">' + dday(f.deleteAt) + '</span> <a href="#/admin/forms/' + f.id + '/results">결과 확인</a></div>';
      }).join('') + '</div></div>' : '') +

      '<div class="kpis">' +
      kpi('응답 받는 중', open.length + '개', '게시된 설문') +
      kpi('최근 7일 응답', week + '건', '모든 설문 합계') +
      kpi('7일 안에 삭제', soon.length + '개', '삭제일 기준') +
      kpi('지금까지 자동·요청 삭제', deleted + '건', '삭제 기록 ' + S.logs.length + '회') + '</div>' +

      '<div class="guide-req">' + guideCard() + reqCard() + '</div>' +

      '<section class="card"><div class="card-h"><h2>' + ic('inbox') + '최근 설문</h2><a href="#/admin/forms" class="link">전체 보기</a></div>' +
      formTable(forms.slice().sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; }).slice(0, 5)) + '</section>';
  }
  var REQS = [
    ['관리자가 한 문장을 쓰면', '#/admin/new?role=admin', 'AI로 새 설문'],
    ['AI가 질문·동의서·응답 기간·삭제일 초안을 만들어', '#/admin/forms/f6/edit?role=admin', '설문 편집 (AI 초안)'],
    ['게시할 수 있고', '#/admin/forms/f6/edit?role=admin', '편집 → 게시 전 확인 → 게시하기'],
    ['공유 링크로 들어와 답하는 참여자', '#/p/form/f3?role=participant&step=consent&agree=1', '참여자 화면 (안내 → 동의 → 답변)'],
    ['AI가 설문 폼을 만들고 답변 입력까지 돕는', '#/p/form/f8?role=participant&step=answer&demo=ai', '서술형 ‘AI 도우미’ · 개인정보 가리기'],
    ['폼을 만들고 응답을 보는 관리자', '#/admin/forms/f1/results?role=admin', '응답 결과 (요약·개별 응답)'],
    ['참여자의 답변이 저장된 뒤 정한 날에 자동 삭제', '#/admin/privacy?role=admin', '개인정보·삭제 관리 (삭제 일정·기록)'],
    ['개인정보를 보호하면서', '#/admin/forms/f3/results?role=admin&tab=list', '관리자 화면 개인정보 가림 · 동의서'],
    ['웹과 앱 (화면 시안은 웹 기준)', '#/p?role=participant', '참여자 화면은 휴대폰 폭 우선']
  ];
  function guideCard() {
    return '<section class="card guide"><h2>' + ic('fast') + '시연 가이드 — 이렇게 눌러 보세요</h2><ol class="steps">' +
      '<li><b>AI로 새 설문</b>에서 예시 문장을 누르고 <b>[AI 초안 만들기]</b> → 질문·동의서·기간·삭제일이 한 번에 채워집니다. <a href="#/admin/new?role=admin">열기</a></li>' +
      '<li>편집 화면에서 질문을 고치고, 오른쪽 <b>게시 전 확인</b>이 모두 초록이 되면 <b>[게시하기]</b>.</li>' +
      '<li>상단 <b>참여자로 보기</b> → 방금 만든 설문에 동의하고 답합니다. 긴 답에서 <b>[AI 도우미]</b>로 문장을 다듬고, 전화번호를 적으면 가리기 안내가 뜹니다. <a href="#/p/form/f8?role=participant&step=answer&demo=ai">예시 보기</a></li>' +
      '<li><b>관리자로 보기</b> → 설문 결과에서 방금 낸 답변이 집계에 들어간 걸 확인합니다.</li>' +
      '<li><b>개인정보·삭제 관리</b>에서 <b>[다음 삭제일로 이동]</b> → 삭제일이 된 응답이 자동으로 지워지고 기록이 남습니다. <a href="#/admin/privacy?role=admin">열기</a></li>' +
      '</ol><p class="muted sm">처음 상태로 돌리려면 오른쪽 위 ‘데모 초기화’를 누르세요.</p></section>';
  }
  function reqCard() {
    return '<section class="card"><h2>' + ic('list') + '요구사항 ↔ 화면</h2><table class="tbl tbl-req"><thead><tr><th>발주 문구</th><th>어느 화면</th></tr></thead><tbody>' +
      REQS.map(function (r) { return '<tr><td data-label="발주 문구">“' + esc(r[0]) + '”</td><td data-label="화면"><a href="' + r[1] + '">' + esc(r[2]) + ' ' + ic('arrow', 'sm') + '</a></td></tr>'; }).join('') +
      '</tbody></table></section>';
  }

  // ───────── 첫 화면: 서비스 소개 · 역할 선택 ─────────
  function vWelcome() {
    var open = S.forms.filter(function (f) { return status(f) === 'open'; }).length;
    return '<section class="card welcome"><span class="eyebrow">' + ic('shield') + '개인정보를 지키는 AI 설문 폼</span>' +
      '<h1>한 문장으로 설문을 만들고, <br>정한 날에 응답이 저절로 지워집니다</h1>' +
      '<p>관리자는 묻고 싶은 내용을 한 문장으로 적고, 참여자는 받은 링크로 들어와 AI의 도움을 받아 답합니다. 두 사람이 보는 화면이 다르니, 어느 쪽으로 볼지 골라 주세요.</p>' +
      '<div class="roles">' +
      '<a class="role-card" href="#/?role=admin"><span class="role-ic">' + ic('user') + '</span><b>관리자로 보기</b><p>설문을 만들고, 게시하고, 응답과 삭제 일정을 확인합니다.</p>' +
      '<ul><li>' + ic('check', 'xs') + '한 문장 → AI 초안</li><li>' + ic('check', 'xs') + '응답 결과 · 차트</li><li>' + ic('check', 'xs') + '자동 삭제 · 삭제 기록</li></ul><span class="role-go">관리자 화면 열기 ' + ic('arrow', 'sm') + '</span></a>' +
      '<a class="role-card" href="#/p?role=participant"><span class="role-ic p">' + ic('edit') + '</span><b>참여자로 보기</b><p>문자·메신저로 받은 공유 링크를 누른 사람의 화면입니다. 지금 ' + open + '개 설문에 답할 수 있어요.</p>' +
      '<ul><li>' + ic('check', 'xs') + '안내 → 동의 → 응답 → 완료</li><li>' + ic('check', 'xs') + '서술형 AI 도우미</li><li>' + ic('check', 'xs') + '삭제 예정일 안내</li></ul><span class="role-go">참여자 화면 열기 ' + ic('arrow', 'sm') + '</span></a>' +
      '</div>' +
      '<div class="path-note">' + ic('link') + '<span><b>공유 링크로 들어온 참여자</b>는 이 선택 화면을 보지 않고 해당 설문의 시작 화면으로 바로 들어갑니다. 예) <a href="#/p/form/f3?role=participant&step=intro">세미나 참가 신청 링크를 누른 경우</a></span></div>' +
      '</section>' +
      '<div class="guide-req">' + guideCard() + reqCard() + '</div>';
  }
  function kpi(t, v, s) { return '<div class="kpi card"><span>' + t + '</span><b>' + v + '</b><small>' + s + '</small></div>'; }

  // ───────── 관리자: 설문 목록 ─────────
  function formTable(list) {
    if (!list.length) return '<div class="empty sm"><div class="empty-ic">' + ic('inbox') + '</div><p>조건에 맞는 설문이 없어요.</p><a class="btn btn-primary btn-sm" href="#/admin/new">' + ic('spark') + 'AI로 새 설문</a></div>';
    return '<table class="tbl"><thead><tr><th>설문</th><th>상태</th><th>응답 기간</th><th class="num">응답</th><th>삭제일</th><th></th></tr></thead><tbody>' +
      list.map(function (f) {
        var st = status(f), n = respOf(f.id).length;
        return '<tr><td data-label="설문" class="t-title"><a href="#/admin/forms/' + f.id + '/' + (st === 'draft' ? 'edit' : 'results') + '"><b>' + esc(f.title) + '</b></a>' +
          '<small>' + (f.anonymous ? '익명' : hasPii(f) ? ic('lock', 'xs') + '개인정보 수집' : '개인정보 없음') + ' · 질문 ' + f.questions.length + '개</small></td>' +
          '<td data-label="상태">' + badge(f) + '</td>' +
          '<td data-label="응답 기간" class="nw">' + fmtD(f.start) + ' ~ ' + fmtD(f.end) + '</td>' +
          '<td data-label="응답" class="num">' + (st === 'deleted' ? '<span class="muted">' + (f.deletedCount || 0) + '건 삭제됨</span>' : n + '건') + '</td>' +
          '<td data-label="삭제일" class="t-del">' + (st === 'deleted' ? fmtD(f.deletedAt) + ' 완료' : '<div class="del-cell"><span class="nw">' + fmtD(f.deleteAt) + ' <span class="muted sm">' + dday(f.deleteAt) + '</span></span>' + keepTag(f) + '</div>') + '</td>' +
          '<td class="t-act"><a class="btn btn-ghost btn-sm" href="#/admin/forms/' + f.id + '/edit">' + ic('edit') + '편집</a>' +
          (st !== 'draft' ? '<a class="btn btn-ghost btn-sm" href="#/admin/forms/' + f.id + '/results">' + ic('chart') + '결과</a>' : '') +
          (st === 'open' || st === 'scheduled' ? '<button class="btn btn-ghost btn-sm" data-act="share" data-id="' + f.id + '">' + ic('link') + '링크</button>' : '') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  // 보관 기간이 기본값(개인정보 포함/익명)과 다르면 '직접 지정' 배지 + 근거
  function keepDefault(f) { return hasPii(f) ? S.settings.retentionPii : S.settings.retentionAnon; }
  function keepTag(f) {
    var k = diff(f.end, f.deleteAt), def = keepDefault(f);
    if (k === def) return '<small class="keep-t">마감 후 ' + k + '일 · 기본값</small>';
    var why = f.keepWhy || '편집 화면에서 보관 기간을 바꿨어요';
    return '<small class="keep-t custom" title="' + esc(why) + '"><span class="badge b-amber">직접 지정</span> 마감 후 ' + k + '일 (기본 ' + def + '일) — ' + esc(why) + '</small>';
  }
  var FILTERS = [['all', '전체'], ['draft', '초안'], ['open', '게시 중'], ['closed', '마감 · 보관 중'], ['deleted', '삭제 완료']];
  function vForms() {
    var s = R.q.s || 'all';
    var counts = {};
    S.forms.forEach(function (f) { var k = status(f) === 'scheduled' ? 'open' : status(f); counts[k] = (counts[k] || 0) + 1; });
    afterFns.push(function () {
      var inp = document.getElementById('search');
      inp.addEventListener('input', function () { document.getElementById('tblWrap').innerHTML = formTable(filtered(s, inp.value)); });
    });
    return '<div class="page-h"><div><h1>설문 목록</h1><p class="muted">만든 설문과 응답, 삭제 일정을 한곳에서 봅니다.</p></div>' +
      '<a class="btn btn-primary" href="#/admin/new">' + ic('spark') + 'AI로 새 설문</a></div>' +
      '<div class="toolbar"><div class="tabs">' + FILTERS.map(function (x) {
        return '<a href="#/admin/forms' + (x[0] === 'all' ? '' : '?s=' + x[0]) + '" class="' + (s === x[0] ? 'on' : '') + '">' + x[1] +
          '<span>' + (x[0] === 'all' ? S.forms.length : counts[x[0]] || 0) + '</span></a>';
      }).join('') + '</div><input id="search" class="input" placeholder="설문 제목으로 찾기" aria-label="설문 검색"></div>' +
      '<p class="muted sm keep-legend">' + ic('clock', 'xs') + ' 기본 보관 기간은 응답 마감 후 <b>익명 ' + S.settings.retentionAnon + '일 · 개인정보 포함 ' + S.settings.retentionPii + '일</b>입니다. 문장이나 편집 화면에서 다르게 정한 설문은 <span class="badge b-amber">직접 지정</span>으로 표시하고 이유를 함께 보여 줍니다.</p>' +
      '<section class="card" id="tblWrap">' + formTable(filtered(s, '')) + '</section>';
  }
  function filtered(s, kw) {
    return S.forms.filter(function (f) {
      var st = status(f); if (st === 'scheduled') st = 'open';
      return (s === 'all' || st === s) && (!kw || f.title.indexOf(kw.trim()) >= 0);
    }).sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
  }

  // ───────── 관리자: AI로 새 설문 ─────────
  var EXAMPLES = [
    '이번 주 금요일 세미나 참가 신청을 받고, 끝나고 30일 뒤 개인정보를 지워 줘',
    '카페 겨울 신메뉴 시음 후기를 2주 동안 받고 싶어. 추첨으로 기프티콘을 줄 거야',
    '직원 복지 수요를 익명으로 10일간 조사해 줘',
    '온라인 강의 수강생 만족도를 한 달 동안 받아 줘'
  ];
  var pendingPrompt = '';
  function vNew() {
    var v = pendingPrompt; pendingPrompt = '';
    afterFns.push(function () { var t = document.getElementById('prompt'); if (t) { t.focus(); if (v) t.setSelectionRange(v.length, v.length); } if (v && R.q.auto) generate(); });
    return '<div class="page-h"><div><h1>AI로 새 설문 만들기</h1><p class="muted">무엇을, 언제까지 묻고, 언제 지울지 한 문장으로 적어 주세요. 적지 않은 부분은 기본 설정으로 채웁니다.</p></div></div>' +
      '<section class="card ai-box"><label class="lbl" for="prompt">한 문장으로 적기</label>' +
      '<textarea id="prompt" class="input" rows="3" maxlength="200" placeholder="예) 주민 동아리 프로그램 수요를 익명으로 2주간 조사해 줘">' + esc(v) + '</textarea>' +
      '<div class="chips"><span class="muted sm">예시 문장:</span>' + EXAMPLES.map(function (e) { return '<button class="chip" data-act="chip" data-t="' + esc(e) + '">' + esc(e) + '</button>'; }).join('') + '</div>' +
      '<div class="ai-foot"><small class="muted">기본 보관 기간 — 개인정보 포함 ' + S.settings.retentionPii + '일 · 익명 ' + S.settings.retentionAnon + '일 (<a href="#/admin/privacy">설정에서 변경</a>)</small>' +
      '<button class="btn btn-primary btn-lg" data-act="gen" id="genBtn">' + ic('spark') + 'AI 초안 만들기</button></div>' +
      '<div id="genArea"></div></section>' +
      '<div class="grid-4">' +
      feat('list', '질문', '문장 성격에 맞춰 객관식·척도·서술형 질문을 고릅니다.') +
      feat('lock', '동의서', '이름·연락처를 묻는 질문을 찾아 수집·이용 동의서를 붙입니다.') +
      feat('cal', '응답 기간', '“다음 주”, “2주 동안”, “27일까지” 같은 말을 날짜로 바꿉니다.') +
      feat('trash', '삭제일', '“30일 뒤 지워 줘”를 삭제일로 정하고, 그날 자동 삭제합니다.') + '</div>';
  }
  function feat(i, t, d) { return '<div class="card feat"><span class="feat-ic">' + ic(i) + '</span><b>' + t + '</b><p>' + d + '</p></div>'; }

  var generating = false;
  function generate() {
    var t = document.getElementById('prompt');
    var s = (t.value || '').trim();
    if (s.length < 6) { t.classList.add('invalid'); toast('조금 더 구체적으로 적어 주세요 (6자 이상)', 'err'); t.focus(); return; }
    if (generating) return;
    generating = true;
    t.classList.remove('invalid');
    var btn = document.getElementById('genBtn'); btn.disabled = true; btn.innerHTML = '<span class="spin"></span>만드는 중…';
    var steps = ['문장 이해하기', '질문 구성하기', '개인정보 확인 · 동의서 작성', '응답 기간 계산', '삭제일 정하기'];
    var area = document.getElementById('genArea');
    area.innerHTML = '<ul class="gen-steps">' + steps.map(function (x, i) { return '<li id="gs' + i + '">' + ic('check') + x + '</li>'; }).join('') + '</ul>';
    var i = 0;
    var tick = setInterval(function () {
      var el = document.getElementById('gs' + i); if (el) el.classList.add('done');
      i++;
      if (i >= steps.length) {
        clearInterval(tick);
        var d = window.AI.draft(s, T(), S.settings);
        var id = 'f' + Date.now().toString(36);
        S.forms.push({ id: id, title: d.title, status: 'draft', anonymous: d.anonymous, prompt: s, desc: d.desc, createdAt: T(),
          start: d.start, end: d.end, deleteAt: d.deleteAt, consent: d.consent, questions: d.questions, aiReasons: d.reasons, keepWhy: '관리자가 쓴 문장에 보관 기간이 적혀 있어 그대로 반영' });
        save(); generating = false;
        toast('AI 초안을 만들어 저장했어요');
        go('#/admin/forms/' + id + '/edit');
      }
    }, 320);
  }

  // ───────── 관리자: 편집 ─────────
  function checks(f) {
    var qs = f.questions;
    var pii = hasPii(f);
    return [
      { ok: qs.length > 0, t: '질문이 1개 이상 있어요' },
      { ok: qs.length > 0 && qs.every(function (q) { return q.title.trim(); }), t: '모든 질문에 제목이 있어요' },
      { ok: qs.every(function (q) { return (q.type !== 'single' && q.type !== 'multi') || (q.options || []).filter(Boolean).length >= 2; }), t: '객관식은 선택지가 2개 이상이에요' },
      { ok: !!f.start && !!f.end && f.start <= f.end && f.end >= T(), t: '응답 기간이 올바르고 아직 끝나지 않았어요' },
      { ok: !!f.deleteAt && f.deleteAt > f.end, t: '삭제일이 응답 마감일 뒤예요' },
      { ok: !pii || !!(f.consent.purpose || '').trim(), t: pii ? '개인정보 이용 목적이 적혀 있어요' : '개인정보를 묻지 않아요 (동의서 간소화)' },
      { ok: !(f.anonymous && pii), t: f.anonymous && pii ? '익명 설문인데 개인정보 질문이 있어요' : '익명 설정과 질문이 맞아요' }
    ];
  }
  function consentHTML(f) {
    var pii = f.questions.filter(function (q) { return q.pii; });
    var keep = diff(f.end, f.deleteAt);
    var rows = pii.length ?
      '<dt>수집 항목</dt><dd>' + pii.map(function (q) { return esc(q.title.replace(/\s*\(.*\)/, '')); }).join(', ') + '</dd>' +
      '<dt>이용 목적</dt><dd>' + (esc(f.consent.purpose) || '<span class="warn-t">이용 목적을 적어 주세요</span>') + '</dd>' +
      '<dt>보관 기간</dt><dd><b>' + fmtKo(f.deleteAt) + '</b>에 자동 삭제 (응답 마감 후 ' + keep + '일)</dd>' +
      '<dt>동의 거부 권리</dt><dd>동의하지 않을 수 있으며, 이 경우 설문에 참여할 수 없습니다.</dd>'
      :
      '<dt>수집 항목</dt><dd>없음 — 이름·연락처 등 누구인지 알 수 있는 정보를 묻지 않습니다' + (f.anonymous ? ' (익명 설문)' : '') + '</dd>' +
      '<dt>이용 목적</dt><dd>' + (esc(f.consent.purpose) || '설문 결과 통계') + '</dd>' +
      '<dt>보관 기간</dt><dd><b>' + fmtKo(f.deleteAt) + '</b>에 응답 자동 삭제</dd>';
    return '<div class="consent"><h4>' + ic('shield') + (pii.length ? '개인정보 수집·이용 동의' : '개인정보 안내') + '</h4><dl>' + rows + '</dl>' +
      (f.consent.extra ? '<p class="consent-x">' + esc(f.consent.extra) + '</p>' : '') + '</div>';
  }
  function sideHTML(f, locked) {
    var c = checks(f), ok = c.every(function (x) { return x.ok; });
    var st = status(f);
    return '<h3>게시 전 확인</h3><ul class="checklist">' + c.map(function (x) {
      return '<li class="' + (x.ok ? 'ok' : 'no') + '">' + ic(x.ok ? 'check' : 'x') + x.t + '</li>';
    }).join('') + '</ul>' +
      (st === 'draft' ?
        '<button class="btn btn-primary btn-block" data-act="publish" ' + (ok ? '' : 'disabled') + '>' + ic('check') + '게시하기</button>' +
        (ok ? '' : '<p class="muted sm center">빨간 항목을 고치면 게시할 수 있어요</p>') :
        '<button class="btn btn-primary btn-block" data-act="save" ' + (ok || locked ? '' : 'disabled') + '>' + ic('check') + '변경 내용 저장</button>' +
        '<button class="btn btn-ghost btn-block" data-act="share" data-id="' + f.id + '">' + ic('link') + '공유 링크 보기</button>') +
      (st === 'draft' ? '<button class="btn btn-ghost btn-block" data-act="save">임시 저장</button>' : '') +
      '<a class="btn btn-ghost btn-block" href="#/p/form/' + f.id + '?preview=1">' + ic('eye') + '참여자 화면 미리보기</a>' +
      '<p class="muted sm center" id="autosave">입력하면 자동으로 저장돼요</p>';
  }
  function refreshSide(f, locked) {
    var s = document.getElementById('side'); if (s) s.innerHTML = sideHTML(f, locked);
    var c = document.getElementById('consentPreview'); if (c) c.innerHTML = consentHTML(f);
  }
  function qCard(q, i, n, locked) {
    var dis = locked ? ' disabled' : '';
    return '<div class="qcard' + (q.pii ? ' is-pii' : '') + '" data-qid="' + q.id + '">' +
      '<div class="qcard-h"><span class="qnum">' + (i + 1) + '</span>' +
      '<select class="input input-sm" data-q="' + q.id + '" data-k="type" aria-label="질문 유형"' + dis + '>' +
      Object.keys(TYPE).map(function (k) { return '<option value="' + k + '"' + (q.type === k ? ' selected' : '') + '>' + TYPE[k] + '</option>'; }).join('') + '</select>' +
      (q.pii ? '<span class="badge b-violet">' + ic('lock', 'xs') + '개인정보</span>' : '') +
      (locked ? '' : '<span class="qtools"><button class="icon-btn" data-act="q-up" data-q="' + q.id + '" aria-label="위로"' + (i === 0 ? ' disabled' : '') + '>' + ic('up') + '</button>' +
        '<button class="icon-btn" data-act="q-down" data-q="' + q.id + '" aria-label="아래로"' + (i === n - 1 ? ' disabled' : '') + '>' + ic('down') + '</button>' +
        '<button class="icon-btn danger" data-act="q-del" data-q="' + q.id + '" aria-label="삭제">' + ic('trash') + '</button></span>') + '</div>' +
      '<textarea class="input q-title' + (q.title.trim() ? '' : ' invalid') + '" rows="1" data-q="' + q.id + '" data-k="title" placeholder="질문을 적어 주세요" aria-label="질문 제목"' + dis + '>' + esc(q.title) + '</textarea>' +
      (q.type === 'single' || q.type === 'multi' ?
        '<label class="lbl sm">선택지 (한 줄에 하나)</label><textarea class="input" rows="' + Math.max(3, (q.options || []).length) + '" data-q="' + q.id + '" data-k="options"' + dis + '>' + esc((q.options || []).join('\n')) + '</textarea>' : '') +
      (q.type === 'scale' ? '<div class="scale-hint"><span>1 전혀 아니다</span><span>2</span><span>3 보통</span><span>4</span><span>5 매우 그렇다</span></div>' : '') +
      '<div class="qcard-f"><label class="switch"><input type="checkbox" data-q="' + q.id + '" data-k="required"' + (q.required ? ' checked' : '') + dis + '><span></span>꼭 답해야 함</label>' +
      '<label class="switch"><input type="checkbox" data-q="' + q.id + '" data-k="pii"' + (q.pii ? ' checked' : '') + dis + '><span></span>개인정보를 묻는 질문</label></div></div>';
  }
  function vEdit(id) {
    var f = byId(id);
    if (!f) return notFound();
    var st = status(f), n = respOf(id).length;
    var locked = st !== 'draft' && n > 0;
    var keep = diff(f.end, f.deleteAt);
    var dis = locked ? ' disabled' : '';
    if (st === 'deleted') {
      return '<div class="crumb"><a href="#/admin/forms">설문 목록</a> / 편집</div>' +
        '<div class="empty card"><div class="empty-ic">' + ic('trash') + '</div><h2>‘' + esc(f.title) + '’</h2><p>' + fmtKo(f.deletedAt) + '에 응답 ' + (f.deletedCount || 0) + '건이 삭제되어 편집할 수 없어요. 삭제 기록은 남아 있습니다.</p>' +
        '<a class="btn btn-primary" href="#/admin/privacy">삭제 기록 보기</a></div>';
    }
    afterFns.push(function () { window.__edit = { f: f, locked: locked }; });
    return '<div class="crumb"><a href="#/admin/forms">설문 목록</a> / 편집</div>' +
      '<div class="page-h"><div><h1>' + esc(f.title || '제목 없는 설문') + ' ' + badge(f) + '</h1>' +
      '<p class="muted">AI에게 쓴 문장: “' + esc(f.prompt || '-') + '”</p></div>' +
      (st !== 'draft' ? '<a class="btn btn-ghost" href="#/admin/forms/' + id + '/results">' + ic('chart') + '결과 보기</a>' : '') + '</div>' +

      (f.aiReasons && !f.aiSeen ? '<section class="ai-banner"><div class="ai-banner-h">' + ic('spark') + '<b>AI가 이렇게 만들었어요</b><span class="muted sm">모두 고칠 수 있어요</span></div><ul>' +
        f.aiReasons.map(function (r) { return '<li><span class="tag">' + esc(r.k) + '</span>' + esc(r.t) + '</li>'; }).join('') +
        '</ul><button class="btn btn-ghost btn-sm" data-act="ai-seen" data-id="' + id + '">확인했어요</button></section>' : '') +

      (locked ? '<div class="note">' + ic('lock') + '이미 응답 ' + n + '건이 들어와서 질문과 동의서는 바꿀 수 없어요. 응답 기간과 삭제일만 조정할 수 있습니다.</div>' : '') +

      '<div class="edit-grid"><div class="edit-main">' +
      '<section class="card"><h2><span class="sec-n">1</span>기본 정보</h2>' +
      '<label class="lbl" for="fTitle">설문 제목</label><input id="fTitle" class="input" data-f="title" value="' + esc(f.title) + '"' + dis + '>' +
      '<label class="lbl" for="fDesc">참여자에게 보일 안내문</label><textarea id="fDesc" class="input" rows="3" data-f="desc"' + dis + '>' + esc(f.desc) + '</textarea>' +
      '<label class="switch"><input type="checkbox" data-f="anonymous"' + (f.anonymous ? ' checked' : '') + dis + '><span></span>익명 설문 (누가 답했는지 기록하지 않음)</label></section>' +

      '<section class="card"><div class="card-h"><h2><span class="sec-n">2</span>질문 <span class="muted">' + f.questions.length + '개</span></h2></div>' +
      (f.questions.length ? f.questions.map(function (q, i) { return qCard(q, i, f.questions.length, locked); }).join('') :
        '<div class="empty sm"><p>아직 질문이 없어요. 아래에서 추가하거나 AI에게 추천받으세요.</p></div>') +
      (locked ? '' : '<div class="row gap"><button class="btn btn-ghost" data-act="q-add">' + ic('plus') + '질문 추가</button>' +
        '<button class="btn btn-soft" data-act="q-suggest">' + ic('spark') + 'AI에게 질문 추천받기</button></div>') + '</section>' +

      '<section class="card"><h2><span class="sec-n">3</span>개인정보 동의서</h2>' +
      '<p class="muted sm">‘개인정보를 묻는 질문’으로 표시한 항목이 수집 항목에 자동으로 들어가고, 보관 기간은 삭제일을 따라갑니다.</p>' +
      '<label class="lbl" for="cPurpose">이용 목적</label><input id="cPurpose" class="input" data-f="consent.purpose" value="' + esc(f.consent.purpose) + '"' + dis + '>' +
      '<label class="lbl" for="cExtra">덧붙일 안내 (선택)</label><textarea id="cExtra" class="input" rows="2" data-f="consent.extra"' + dis + '>' + esc(f.consent.extra) + '</textarea>' +
      '<label class="lbl">참여자에게 이렇게 보여요</label><div id="consentPreview">' + consentHTML(f) + '</div></section>' +

      '<section class="card"><h2><span class="sec-n">4</span>응답 기간 · 삭제일</h2>' +
      '<div class="date-grid"><div><label class="lbl" for="dStart">응답 시작</label><input id="dStart" type="date" class="input" data-f="start" value="' + f.start + '"' + dis + '></div>' +
      '<div><label class="lbl" for="dEnd">응답 마감</label><input id="dEnd" type="date" class="input" data-f="end" value="' + f.end + '"></div>' +
      '<div><label class="lbl" for="dDel">자동 삭제일</label><input id="dDel" type="date" class="input" data-f="deleteAt" value="' + f.deleteAt + '"></div></div>' +
      '<div class="row gap wrap"><span class="muted sm">마감 후</span>' + [7, 30, 90].map(function (d) { return '<button class="chip" data-act="keep" data-d="' + d + '">' + d + '일 보관</button>'; }).join('') + '</div>' +
      timeline(f) +
      '<p class="muted sm">' + ic('clock', 'xs') + ' 응답은 마감 후 <b>' + keep + '일</b> 보관되고, <b>' + fmtKo(f.deleteAt) + '</b>에 자동으로 지워집니다. 삭제 기록은 남습니다.</p></section>' +
      '</div><aside class="edit-side card" id="side">' + sideHTML(f, locked) + '</aside></div>';
  }
  function timeline(f) {
    var a = f.start, b = f.end, c = f.deleteAt;
    var total = Math.max(1, diff(a, c));
    var p1 = Math.max(4, Math.min(92, diff(a, b) / total * 100));
    var tPos = Math.max(0, Math.min(100, diff(a, T()) / total * 100));
    // 구간 이름은 막대 밖 범례로 — 기준일 표시선이 글자와 겹치지 않게
    return '<div class="tl" aria-label="기간 타임라인"><div class="tl-legend"><span><i class="lg-a"></i>응답 받는 기간</span><span><i class="lg-b"></i>보관 (삭제 전)</span><span><i class="lg-n"></i>기준일 ' + fmtD(T()) + '</span></div>' +
      '<div class="tl-bar"><span class="tl-a" style="width:' + p1 + '%"></span><span class="tl-b"></span>' +
      '<i class="tl-now" style="left:' + tPos + '%" title="기준일 ' + fmtD(T()) + '"></i></div>' +
      '<div class="tl-lbl"><span>' + fmtD(a) + ' 시작</span><span>' + fmtD(b) + ' 마감</span><span>' + fmtD(c) + ' 삭제</span></div></div>';
  }

  // ───────── 관리자: 결과 ─────────
  function vResults(id) {
    var f = byId(id); if (!f) return notFound();
    var st = status(f);
    var rs = respOf(id);
    var tab = R.q.tab === 'list' ? 'list' : 'sum';
    var head = '<div class="crumb"><a href="#/admin/forms">설문 목록</a> / 결과</div>' +
      '<div class="page-h"><div><h1>' + esc(f.title) + ' ' + badge(f) + '</h1><p class="muted">' + fmtD(f.start) + ' ~ ' + fmtD(f.end) + ' · ' + (f.anonymous ? '익명' : hasPii(f) ? '개인정보 수집' : '개인정보 없음') + '</p></div>' +
      '<div class="row gap wrap"><a class="btn btn-ghost" href="#/admin/forms/' + id + '/edit">' + ic('edit') + '편집</a>' +
      (st === 'open' ? '<button class="btn btn-ghost" data-act="share" data-id="' + id + '">' + ic('link') + '공유 링크</button>' : '') +
      (rs.length ? '<button class="btn btn-ghost" data-act="csv" data-id="' + id + '">' + ic('download') + 'CSV 내려받기</button>' : '') + '</div></div>';
    if (st === 'draft') return head + '<div class="empty card"><div class="empty-ic">' + ic('edit') + '</div><h2>아직 게시 전이에요</h2><p>게시하면 공유 링크가 생기고, 응답이 여기에 모입니다.</p><a class="btn btn-primary" href="#/admin/forms/' + id + '/edit">편집으로 가기</a></div>';
    if (st === 'deleted') {
      var lg = S.logs.filter(function (l) { return l.formId === id; });
      return head + '<div class="empty card"><div class="empty-ic">' + ic('trash') + '</div><h2>응답이 모두 삭제되었어요</h2><p>' + fmtKo(f.deletedAt) + ', 정해 둔 삭제일에 응답 ' + (f.deletedCount || 0) + '건을 지웠습니다. 남은 것은 아래 삭제 기록뿐입니다.</p>' +
        '<ul class="loglist">' + lg.map(function (l) { return '<li>' + fmtFull(l.at) + ' · ' + esc(l.note) + ' · ' + l.count + '건</li>'; }).join('') + '</ul></div>';
    }
    var week = rs.filter(function (r) { return r.at.slice(0, 10) > addDays(T(), -7); }).length;
    var last = rs.length ? rs[rs.length - 1].at : '-';
    var out = head +
      '<div class="kpis">' + kpi('전체 응답', rs.length + '건', '마지막 ' + (last === '-' ? '-' : fmtD(last.slice(0, 10)) + ' ' + last.slice(11))) +
      kpi('최근 7일', week + '건', '기준일 ' + fmtD(T())) +
      kpi('응답 마감', st === 'open' ? dday(f.end) : '마감', fmtD(f.end)) +
      '<div class="kpi card kpi-del"><span>자동 삭제까지</span><b>' + dday(f.deleteAt) + '</b><small>' + fmtD(f.deleteAt) + ' 삭제 예정</small></div></div>' +
      '<section class="card">' + timeline(f) + '</section>' +
      '<div class="tabs tabs-line"><a href="#/admin/forms/' + id + '/results" class="' + (tab === 'sum' ? 'on' : '') + '">요약</a><a href="#/admin/forms/' + id + '/results?tab=list" class="' + (tab === 'list' ? 'on' : '') + '">개별 응답 <span>' + rs.length + '</span></a></div>';
    if (!rs.length) return out + '<div class="empty card"><div class="empty-ic">' + ic('inbox') + '</div><h2>아직 응답이 없어요</h2><p>공유 링크를 보내면 응답이 여기에 모입니다.</p>' +
      (st === 'open' ? '<button class="btn btn-primary" data-act="share" data-id="' + id + '">' + ic('link') + '공유 링크 보기</button>' : '') + '</div>';
    if (tab === 'sum') {
      out += '<section class="card"><h2>' + ic('chart') + '날짜별 응답</h2>' + dailyChart(f, rs) + '</section>';
      out += '<div class="grid-2 sum-grid">' + f.questions.map(function (q, i) { return qSummary(q, i, rs); }).join('') + '</div>';
    } else {
      out += respTable(f, rs);
    }
    out += '<section class="card danger-zone"><div><b>응답 지금 삭제</b><p class="muted sm">삭제일(' + fmtD(f.deleteAt) + ')을 기다리지 않고 지금 모든 응답을 지웁니다. 되돌릴 수 없고, 삭제 기록은 남습니다.</p></div>' +
      '<button class="btn btn-danger" data-act="del-all" data-id="' + id + '">' + ic('trash') + '응답 ' + rs.length + '건 지금 삭제</button></section>';
    return out;
  }
  function dailyChart(f, rs) {
    var endD = f.end < T() ? f.end : T();
    var startD = f.start;
    if (diff(startD, endD) > 30) startD = addDays(endD, -30);
    var days = [];
    for (var d = startD; d <= endD; d = addDays(d, 1)) days.push(d);
    if (!days.length) days.push(T());
    var cnt = days.map(function (d) { return rs.filter(function (r) { return r.at.slice(0, 10) === d; }).length; });
    var max = Math.max.apply(null, cnt.concat([1]));
    var W = 720, H = 200, pl = 28, pb = 26, pt = 14;
    var bw = (W - pl - 8) / days.length;
    var gridN = Math.min(4, max), svg = '';
    for (var g = 0; g <= gridN; g++) {
      var val = Math.round(max * g / gridN), y = H - pb - (H - pb - pt) * (val / max);
      svg += '<line x1="' + pl + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" class="grid"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" class="ax" text-anchor="end">' + val + '</text>';
    }
    var step = Math.ceil(days.length / 8);
    days.forEach(function (d, i) {
      var h = (H - pb - pt) * (cnt[i] / max), x = pl + i * bw + bw * 0.18, y = H - pb - h;
      svg += '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (bw * 0.64).toFixed(1) + '" height="' + Math.max(h, cnt[i] ? 2 : 0).toFixed(1) + '" rx="3" class="bar"><title>' + fmtD(d) + ' · ' + cnt[i] + '건</title></rect>';
      if (cnt[i] && bw > 14) svg += '<text x="' + (x + bw * 0.32).toFixed(1) + '" y="' + (y - 4).toFixed(1) + '" class="val" text-anchor="middle">' + cnt[i] + '</text>';
      if (i % step === 0) svg += '<text x="' + (pl + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 8) + '" class="ax" text-anchor="middle">' + d.slice(5).replace('-', '.') + '</text>';
    });
    return '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="날짜별 응답 수 막대그래프">' + svg + '</svg></div>' +
      '<p class="muted xs chart-hint">' + ic('arrow', 'xs') + ' 옆으로 밀어서 모든 날짜를 볼 수 있어요</p>';
  }
  function qSummary(q, i, rs) {
    var vals = rs.map(function (r) { return r.answers[q.id]; }).filter(function (v) { return v != null && v !== '' && !(Array.isArray(v) && !v.length); });
    var h = '<section class="card qsum"><div class="qsum-h"><span class="qnum">' + (i + 1) + '</span><b>' + esc(q.title) + '</b></div><p class="muted sm">' + TYPE[q.type] + ' · 응답 ' + vals.length + '명' + (q.pii ? ' · ' + ic('lock', 'xs') + '개인정보' : '') + '</p>';
    if (q.type === 'single' || q.type === 'multi') {
      var c = (q.options || []).map(function (o) { return vals.filter(function (v) { return Array.isArray(v) ? v.indexOf(o) >= 0 : v === o; }).length; });
      var top = Math.max.apply(null, c.concat([1]));
      h += '<div class="hbars">' + (q.options || []).map(function (o, k) {
        var pct = vals.length ? Math.round(c[k] / vals.length * 100) : 0;
        return '<div class="hbar' + (c[k] === top && c[k] ? ' top' : '') + '"><span class="hb-l">' + esc(o) + '</span><span class="hb-t"><i style="width:' + pct + '%"></i></span><span class="hb-v">' + c[k] + '명 · ' + pct + '%</span></div>';
      }).join('') + '</div>';
      if (q.type === 'multi') h += '<p class="muted xs">여러 개 고르기라 합계가 100%를 넘을 수 있어요</p>';
    } else if (q.type === 'scale') {
      var avg = vals.length ? (vals.reduce(function (a, b) { return a + b; }, 0) / vals.length) : 0;
      var dist = [1, 2, 3, 4, 5].map(function (s) { return vals.filter(function (v) { return v === s; }).length; });
      var dm = Math.max.apply(null, dist.concat([1]));
      h += '<div class="scale-sum"><div class="avg"><b>' + avg.toFixed(1) + '</b><span>/ 5점 평균</span></div><div class="vbars">' + dist.map(function (n, k) {
        return '<div class="vb"><span class="vb-v">' + n + '</span><i style="height:' + Math.round(n / dm * 100) + '%"></i><span class="vb-l">' + (k + 1) + '점</span></div>';
      }).join('') + '</div></div>';
    } else {
      // 같은 답은 한 줄로 묶고 몇 명인지 표시 (최근 순)
      var groups = [], idx = {};
      vals.slice().reverse().forEach(function (v) {
        var k = String(v).trim();
        if (idx[k] == null) { idx[k] = groups.length; groups.push({ v: v, n: 0 }); }
        groups[idx[k]].n++;
      });
      var shown = groups.slice(0, 5), rest = vals.length - shown.reduce(function (a, g) { return a + g.n; }, 0);
      h += '<ul class="texts">' + shown.map(function (g) { return '<li>' + esc(maskVal(q, g.v)) + (g.n > 1 ? ' <span class="same">같은 의견 ' + g.n + '명</span>' : '') + '</li>'; }).join('') + '</ul>' +
        (rest > 0 ? '<a class="link sm" href="#/admin/forms/' + R.parts[2] + '/results?tab=list">' + rest + '개 더 보기 →</a>' : '') +
        (q.pii && S.settings.maskAdmin ? '<p class="muted xs">' + ic('lock', 'xs') + ' 개인정보는 가려서 보여요 (설정에서 변경)</p>' : '');
    }
    return h + '</section>';
  }
  function respTable(f, rs) {
    var qs = f.questions.slice(0, 3);
    return '<section class="card"><table class="tbl"><thead><tr><th>응답 번호</th><th>제출 시각</th>' + qs.map(function (q) { return '<th>' + esc(q.title.length > 16 ? q.title.slice(0, 16) + '…' : q.title) + '</th>'; }).join('') + '<th></th></tr></thead><tbody>' +
      rs.slice().reverse().map(function (r) {
        return '<tr><td data-label="응답 번호"><b>#' + String(r.no).padStart(4, '0') + '</b></td><td data-label="제출 시각">' + fmtD(r.at.slice(0, 10)) + ' ' + r.at.slice(11) + '</td>' +
          qs.map(function (q) { var v = r.answers[q.id]; return '<td data-label="' + esc(q.title) + '">' + (v == null || v === '' ? '<span class="muted">-</span>' : esc(q.type === 'scale' ? v + '점' : maskVal(q, v))) + '</td>'; }).join('') +
          '<td class="t-act"><button class="btn btn-ghost btn-sm" data-act="resp-view" data-id="' + r.id + '">' + ic('eye') + '전체 보기</button></td></tr>';
      }).join('') + '</tbody></table>' +
      (hasPii(f) && S.settings.maskAdmin ? '<p class="muted sm">' + ic('lock', 'xs') + ' 이름·연락처는 가려서 보여요. 경품 발송 등 꼭 필요할 때만 담당자 권한으로 열람하도록 설계합니다.</p>' : '') + '</section>';
  }

  // ───────── 관리자: 개인정보·삭제 관리 ─────────
  function vPrivacy() {
    var upcoming = S.forms.filter(function (f) { return f.status === 'published' && !f.deletedAt; }).sort(function (a, b) { return a.deleteAt < b.deleteAt ? -1 : 1; });
    var next = upcoming[0];
    var logs = S.logs.slice().sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    var st = S.settings;
    return '<div class="page-h"><div><h1>개인정보 · 삭제 관리</h1><p class="muted">응답이 언제 지워지는지, 실제로 지워졌는지 한곳에서 확인합니다.</p></div></div>' +
      '<section class="card timetravel"><div><span class="eyebrow">' + ic('clock') + '시연용 시간 이동</span><h2>기준일 ' + fmtKo(T()) + ' (' + DOW[new Date(T() + 'T00:00:00Z').getUTCDay()] + ')</h2>' +
      '<p class="muted sm">실제 서비스에서는 매일 새벽 자동 삭제 작업이 돌아갑니다. 시연에서는 날짜를 앞으로 옮겨 그 순간을 바로 볼 수 있어요.</p></div>' +
      '<div class="row gap wrap"><button class="btn btn-ghost" data-act="time" data-d="1">+1일</button><button class="btn btn-ghost" data-act="time" data-d="7">+7일</button>' +
      (next ? '<button class="btn btn-primary" data-act="time-next">' + ic('fast') + '다음 삭제일로 이동 (' + fmtD(next.deleteAt) + ')</button>' : '') + '</div></section>' +

      '<section class="card"><div class="card-h"><h2>' + ic('cal') + '삭제 예정</h2><span class="muted sm">' + upcoming.length + '개 설문</span></div>' +
      (upcoming.length ? '<table class="tbl"><thead><tr><th>설문</th><th class="num">보관 중인 응답</th><th>개인정보</th><th>삭제일</th><th></th></tr></thead><tbody>' + upcoming.map(function (f) {
        var dn = diff(T(), f.deleteAt);
        return '<tr><td data-label="설문"><b>' + esc(f.title) + '</b></td><td data-label="보관 중인 응답" class="num">' + respOf(f.id).length + '건</td>' +
          '<td data-label="개인정보">' + (hasPii(f) ? '<span class="badge b-violet">' + ic('lock', 'xs') + '포함</span>' : '<span class="badge b-gray">없음</span>') + '</td>' +
          '<td data-label="삭제일">' + fmtD(f.deleteAt) + ' <span class="badge ' + (dn <= st.remindDays ? 'b-red' : dn <= 14 ? 'b-amber' : 'b-gray') + '">' + dday(f.deleteAt) + '</span></td>' +
          '<td class="t-act"><a class="btn btn-ghost btn-sm" href="#/admin/forms/' + f.id + '/results">' + ic('chart') + '결과</a></td></tr>';
      }).join('') + '</tbody></table>' : '<div class="empty sm"><p>삭제를 기다리는 응답이 없어요.</p></div>') + '</section>' +

      '<div class="grid-2"><section class="card"><div class="card-h"><h2>' + ic('shield') + '삭제 기록</h2><span class="muted sm">지운 내용은 남기지 않고, 지웠다는 사실만 남깁니다</span></div>' +
      (logs.length ? '<ul class="logs">' + logs.map(function (l) {
        return '<li><span class="log-d">' + fmtFull(l.at) + '</span><div><b>' + esc(l.formTitle) + '</b><p class="muted sm">' + esc(l.note) + '</p></div>' +
          '<span class="badge ' + (l.type === 'auto' ? 'b-green' : l.type === 'request' ? 'b-blue' : 'b-amber') + '">' + (l.type === 'auto' ? '자동' : l.type === 'request' ? '참여자 요청' : '관리자') + ' · ' + l.count + '건</span></li>';
      }).join('') + '</ul>' : '<div class="empty sm"><p>아직 삭제 기록이 없어요.</p></div>') + '</section>' +

      '<section class="card"><h2>' + ic('edit') + '보관 기본값</h2><p class="muted sm">AI가 새 초안을 만들 때 삭제일을 정하는 기준입니다. 문장에 기간을 적으면 그 말이 먼저입니다.</p>' +
      '<div class="date-grid"><div><label class="lbl" for="sPii">개인정보 포함 설문 (마감 후 일)</label><input id="sPii" class="input" type="number" min="1" max="365" value="' + st.retentionPii + '"></div>' +
      '<div><label class="lbl" for="sAnon">익명 설문 (마감 후 일)</label><input id="sAnon" class="input" type="number" min="1" max="365" value="' + st.retentionAnon + '"></div>' +
      '<div><label class="lbl" for="sRemind">삭제 전 알림 (일 전)</label><input id="sRemind" class="input" type="number" min="0" max="30" value="' + st.remindDays + '"></div></div>' +
      '<label class="switch"><input type="checkbox" id="sMask"' + (st.maskAdmin ? ' checked' : '') + '><span></span>관리자 화면에서 이름·연락처 가려 보기</label>' +
      '<div class="row end"><button class="btn btn-primary" data-act="settings">설정 저장</button></div></section></div>';
  }

  // ───────── 참여자: 홈 ─────────
  function vPHome() {
    var open = S.forms.filter(function (f) { return status(f) === 'open'; });
    var mine = (S.mine || []).slice().reverse();
    return '<div class="p-wrap"><div class="p-intro"><h1>참여할 수 있는 설문</h1><p class="muted sm">실제 서비스에서는 문자·메신저로 받은 공유 링크를 누르면 해당 설문이 바로 열립니다. 시연을 위해 모아 보여 드려요.</p></div>' +
      (open.length ? open.map(function (f) {
        return '<a class="p-card card" href="#/p/form/' + f.id + '"><div class="row between"><b>' + esc(f.title) + '</b>' + ic('arrow') + '</div>' +
          '<p class="muted sm clamp">' + esc(f.desc) + '</p><div class="chips-s">' +
          '<span class="chip-s">' + ic('clock', 'xs') + fmtD(f.end) + ' 마감 · ' + dday(f.end) + '</span>' +
          '<span class="chip-s">질문 ' + f.questions.length + '개 · 약 ' + Math.max(1, Math.ceil(f.questions.length * 0.6)) + '분</span>' +
          (hasPii(f) ? '<span class="chip-s v">' + ic('lock', 'xs') + '개인정보 수집 · ' + fmtD(f.deleteAt) + ' 삭제</span>' : '<span class="chip-s g">' + ic('shield', 'xs') + '익명 · ' + fmtD(f.deleteAt) + ' 삭제</span>') +
          '</div></a>';
      }).join('') : '<div class="empty card"><div class="empty-ic">' + ic('inbox') + '</div><h2>지금 응답을 받는 설문이 없어요</h2><p>관리자로 보기에서 새 설문을 게시해 보세요.</p></div>') +
      '<h2 class="p-sub">이 기기에서 낸 답변</h2>' +
      (mine.length ? mine.map(function (m) {
        var f = byId(m.formId), alive = S.responses.some(function (r) { return r.id === m.rid; });
        return '<div class="card mine"><div><b>' + esc(f ? f.title : '삭제된 설문') + '</b><p class="muted sm">' + fmtD(m.at.slice(0, 10)) + ' ' + m.at.slice(11) + ' 제출 · 응답 번호 #' + String(m.no).padStart(4, '0') + '</p>' +
          (alive ? '<p class="sm">' + ic('clock', 'xs') + ' ' + fmtKo(m.deleteAt) + '에 자동 삭제 예정</p>' : '<p class="sm ok-t">' + ic('check', 'xs') + ' 삭제 완료 — 남아 있는 답변이 없습니다</p>') + '</div>' +
          (alive ? '<button class="btn btn-ghost btn-sm" data-act="mine-del" data-id="' + m.rid + '">' + ic('trash') + '지금 삭제</button>' : '') + '</div>';
      }).join('') : '<div class="empty card sm"><p>아직 낸 답변이 없어요. 위 설문에 참여하면 여기에 남고, 삭제 예정일을 확인할 수 있어요.</p></div>') +
      '<section class="card flow"><h2>' + ic('fast') + '설문 참여는 이렇게 진행돼요</h2><ol class="flow-list">' +
      '<li><span>1</span><div><b>안내 확인</b><p class="muted sm">무엇을 묻는지, 몇 분 걸리는지, 언제 지워지는지 먼저 보여 드려요.</p></div></li>' +
      '<li><span>2</span><div><b>동의</b><p class="muted sm">이름·연락처를 묻는 설문만 수집·이용 동의를 받아요. 동의하지 않으면 입력한 내용은 저장되지 않아요.</p></div></li>' +
      '<li><span>3</span><div><b>응답</b><p class="muted sm">긴 답은 <b>AI 도우미</b>가 첫 문장을 제안하고 문장을 다듬어 줘요. 전화번호를 적으면 가리기를 권해요.</p></div></li>' +
      '<li><span>4</span><div><b>완료</b><p class="muted sm">응답 번호와 <b>삭제 예정일</b>을 알려 드려요. 그 전에 직접 지울 수도 있어요.</p></div></li>' +
      '</ol></section>' +
      '<section class="card promise"><h2>' + ic('shield') + '내 답변은 이렇게 지켜져요</h2><ul>' +
      '<li>' + ic('lock', 'xs') + '관리자 화면에서도 이름·연락처는 가려서 보여요</li>' +
      '<li>' + ic('trash', 'xs') + '설문마다 정해진 날에 답변이 자동으로 지워져요</li>' +
      '<li>' + ic('eye', 'xs') + '지웠다는 기록만 남고, 지운 내용은 남지 않아요</li></ul></section></div>';
  }
  function pSteps(cur) {
    var names = ['안내', '동의', '응답', '완료'];
    return '<ol class="stepper" aria-label="진행 단계">' + names.map(function (n, i) {
      var c = i < cur ? 'done' : i === cur ? 'on' : '';
      return '<li class="' + c + '"' + (i === cur ? ' aria-current="step"' : '') + '><span>' + (i < cur ? ic('check', 'xs') : i + 1) + '</span>' + n + '</li>';
    }).join('') + '</ol>';
  }
  function qPreview(f, title) {
    return '<section class="card qprev"><h2>' + ic('list') + (title || '이런 질문에 답하게 돼요') + '</h2><ol>' + f.questions.map(function (q) {
      return '<li><b>' + esc(q.title) + '</b><span class="muted xs">' + TYPE[q.type] + (q.required ? ' · 필수' : ' · 선택') + (q.pii ? ' · ' + ic('lock', 'xs') + '개인정보' : '') +
        (q.type === 'long' ? ' · ' + ic('spark', 'xs') + 'AI 도우미' : '') + '</span></li>';
    }).join('') + '</ol></section>';
  }

  // ───────── 참여자: 설문 응답 ─────────
  var aiOpen = {}, aiPrev = {};
  function draftOf(id) { if (!S.drafts[id]) S.drafts[id] = { step: 'intro', consent: false, answers: {} }; return S.drafts[id]; }
  function vPForm(id) {
    var f = byId(id); if (!f) return '<div class="p-wrap">' + notFound() + '</div>';
    var preview = R.q.preview === '1';
    var st = status(f);
    var bar = preview ? '<div class="note">' + ic('eye') + '미리보기입니다 — 답을 내도 저장되지 않아요. <a href="#/admin/forms/' + id + '/edit?role=admin">편집으로 돌아가기</a></div>' : '';
    if (!preview && st !== 'open') {
      var msg = st === 'draft' ? ['아직 열리지 않은 설문이에요', '게시되면 이 링크로 참여할 수 있어요.'] :
        st === 'scheduled' ? ['곧 시작하는 설문이에요', fmtKo(f.start) + '부터 응답할 수 있어요.'] :
          ['응답 기간이 끝났어요', fmtKo(f.end) + '에 마감되었습니다. ' + (st === 'deleted' ? '응답은 정해진 날에 모두 삭제되었습니다.' : '받은 응답은 ' + fmtKo(f.deleteAt) + '에 자동 삭제됩니다.')];
      return '<div class="p-wrap"><div class="empty card"><div class="empty-ic">' + ic('clock') + '</div><h2>' + msg[0] + '</h2><p>' + msg[1] + '</p><a class="btn btn-ghost" href="#/p">다른 설문 보기</a></div></div>';
    }
    var d = preview ? (window.__pv && window.__pv.id === id ? window.__pv.d : (window.__pv = { id: id, d: { step: 'intro', consent: false, answers: {} } }).d) : draftOf(id);
    var body;
    if (d.step === 'done') body = pDone(f, d, preview);
    else if (d.step === 'consent') body = pConsent(f, d);
    else if (d.step === 'answer') body = pAnswer(f, d);
    else body = pIntro(f);
    return '<div class="p-wrap">' + bar + body + '</div>';
  }
  function pIntro(f) {
    var pii = f.questions.filter(function (q) { return q.pii; });
    return pSteps(0) + '<section class="card p-hero"><span class="eyebrow">' + ic('edit') + '설문 참여</span><h1>' + esc(f.title) + '</h1><p>' + esc(f.desc) + '</p>' +
      '<ul class="meta"><li>' + ic('cal') + '<span>응답 기간</span><b>' + fmtD(f.start) + ' ~ ' + fmtD(f.end) + '</b></li>' +
      '<li>' + ic('list') + '<span>질문</span><b>' + f.questions.length + '개 · 약 ' + Math.max(1, Math.ceil(f.questions.length * 0.6)) + '분</b></li>' +
      '<li>' + ic('lock') + '<span>개인정보</span><b>' + (pii.length ? pii.map(function (q) { return esc(q.title.replace(/\s*\(.*\)/, '')); }).join('·') + ' 수집' : '받지 않음 (익명)') + '</b></li>' +
      '<li>' + ic('trash') + '<span>답변 삭제일</span><b>' + fmtKo(f.deleteAt) + '</b></li></ul>' +
      '<button class="btn btn-primary btn-lg btn-block" data-act="p-step" data-s="consent" data-id="' + f.id + '">시작하기</button></section>' +
      qPreview(f);
  }
  function pConsent(f, d) {
    var pii = hasPii(f);
    return pSteps(1) + '<section class="card">' +
      '<h2>' + (pii ? '개인정보 수집·이용에 동의해 주세요' : '답하기 전에 확인해 주세요') + '</h2>' + consentHTML(f) +
      '<label class="agree"><input type="checkbox" id="agree"' + (d.consent ? ' checked' : '') + '><span>' + (pii ? '위 내용을 읽었고, 개인정보 수집·이용에 동의합니다. (필수)' : '위 내용을 확인했습니다.') + '</span></label>' +
      (d.declined ? '<div class="note">' + ic('alert') + '동의하지 않으시면 이 설문에는 참여할 수 없어요. 입력한 내용은 저장되지 않으며, 언제든 다시 참여할 수 있습니다.</div>' : '') +
      '<div class="row gap"><button class="btn btn-ghost" data-act="p-decline" data-id="' + f.id + '">' + (pii ? '동의하지 않음' : '돌아가기') + '</button>' +
      '<button class="btn btn-primary grow" id="agreeBtn" data-act="p-step" data-s="answer" data-id="' + f.id + '"' + (d.consent ? '' : ' disabled') + '>' + (pii ? '동의하고 답하기' : '답하기') + '</button></div></section>' +
      qPreview(f, '동의하면 이 질문들에 답하게 돼요');
  }
  function answered(f, d) { return f.questions.filter(function (q) { var v = d.answers[q.id]; return v != null && v !== '' && !(Array.isArray(v) && !v.length); }).length; }
  function pAnswer(f, d) {
    var a = answered(f, d), n = f.questions.length;
    return pSteps(2) + '<div class="p-prog card"><div class="row between"><b class="sm">' + esc(f.title) + '</b><span class="sm muted" id="progT">' + a + ' / ' + n + '</span></div><div class="prog"><i id="progB" style="width:' + Math.round(a / n * 100) + '%"></i></div></div>' +
      f.questions.map(function (q, i) { return pQ(f, q, i, d); }).join('') +
      '<section class="card p-submit"><p class="sm muted">' + ic('trash', 'xs') + ' 제출한 답변은 <b>' + fmtKo(f.deleteAt) + '</b>에 자동으로 삭제됩니다.</p>' +
      '<button class="btn btn-primary btn-lg btn-block" data-act="p-submit" data-id="' + f.id + '">제출하기</button>' +
      '<p class="muted xs center">작성 중인 답변은 이 기기에 임시 저장돼요</p></section>';
  }
  function pQ(f, q, i, d) {
    var v = d.answers[q.id], err = d.errors && d.errors.indexOf(q.id) >= 0;
    var h = '<section class="card pq' + (err ? ' err' : '') + '" id="pq-' + q.id + '"><div class="pq-h"><span class="qnum">' + (i + 1) + '</span><b>' + esc(q.title) + '</b>' + (q.required ? '<span class="req">필수</span>' : '<span class="opt-t">선택</span>') + '</div>';
    if (q.pii) h += '<p class="pii-note">' + ic('lock', 'xs') + '동의하신 목적(' + esc(f.consent.purpose) + ')에만 쓰고, ' + fmtD(f.deleteAt) + '에 삭제됩니다.</p>';
    if (q.type === 'single' || q.type === 'multi') {
      if (q.type === 'multi') h += '<p class="muted xs">여러 개 고를 수 있어요</p>';
      h += '<div class="opts">' + (q.options || []).map(function (o) {
        var on = q.type === 'multi' ? (v || []).indexOf(o) >= 0 : v === o;
        return '<label class="opt' + (on ? ' on' : '') + '"><input type="' + (q.type === 'multi' ? 'checkbox' : 'radio') + '" name="' + q.id + '" value="' + esc(o) + '" data-a="' + q.id + '"' + (on ? ' checked' : '') + '><span class="opt-mk"></span><span>' + esc(o) + '</span></label>';
      }).join('') + '</div>';
    } else if (q.type === 'scale') {
      h += '<div class="scale">' + [1, 2, 3, 4, 5].map(function (s) {
        return '<label class="sc' + (v === s ? ' on' : '') + '"><input type="radio" name="' + q.id + '" value="' + s + '" data-a="' + q.id + '"' + (v === s ? ' checked' : '') + '><span>' + s + '</span></label>';
      }).join('') + '</div><div class="scale-lbl"><span>전혀 아니다</span><span>보통</span><span>매우 그렇다</span></div>';
    } else if (q.type === 'text') {
      var tel = /연락|전화|휴대/.test(q.title);
      h += '<input class="input" data-a="' + q.id + '" value="' + esc(v || '') + '"' + (tel ? ' inputmode="tel" placeholder="숫자만 입력해도 돼요"' : ' placeholder="답을 적어 주세요"') + ' aria-label="' + esc(q.title) + '">';
    } else {
      h += '<textarea class="input" rows="4" data-a="' + q.id + '" placeholder="편하게 적어 주세요. 막히면 AI 도우미를 눌러 보세요." aria-label="' + esc(q.title) + '">' + esc(v || '') + '</textarea>';
      h += '<div class="ai-help"><button class="btn btn-soft btn-sm" data-act="ai-toggle" data-q="' + q.id + '">' + ic('spark') + 'AI 도우미</button>' +
        (aiOpen[q.id] ? '<div class="ai-panel"><p class="sm"><b>이렇게 시작해 보세요</b></p><div class="chips">' + window.AI.starters(q.title).map(function (s) {
          return '<button class="chip" data-act="ai-start" data-q="' + q.id + '" data-t="' + esc(s) + '">' + esc(s) + '</button>';
        }).join('') + '</div><div class="row gap wrap"><button class="btn btn-ghost btn-sm" data-act="ai-tidy" data-q="' + q.id + '">' + ic('wand') + '문장 다듬기</button>' +
          '<span class="muted xs">줄임말·반복 문자를 정리하고, 전화번호 같은 개인정보는 가려 줍니다</span></div>' +
          (aiPrev[q.id] != null ? '<div class="ai-prev"><small>다듬은 문장</small><p>' + esc(aiPrev[q.id]) + '</p><div class="row gap"><button class="btn btn-primary btn-sm" data-act="ai-apply" data-q="' + q.id + '">이대로 바꾸기</button><button class="btn btn-ghost btn-sm" data-act="ai-cancel" data-q="' + q.id + '">그대로 두기</button></div></div>' : '') +
          '</div>' : '') + '</div>';
    }
    if (!q.pii && (q.type === 'text' || q.type === 'long')) {
      var found = window.AI.detectPII(v);
      h += '<div class="pii-warn" data-warn="' + q.id + '"' + (found.length ? '' : ' hidden') + '>' + ic('alert') + '<span>' + (found.length ? esc(found.join('·')) : '') + '(으)로 보이는 내용이 있어요. 이 질문은 개인정보를 받지 않으니 가리고 내는 걸 권해요.</span><button class="btn btn-sm btn-ghost" data-act="mask" data-q="' + q.id + '">가리기</button></div>';
    }
    if (err) h += '<p class="err-t">' + ic('alert', 'xs') + '꼭 답해야 하는 질문이에요</p>';
    return h + '</section>';
  }
  function pDone(f, d, preview) {
    var r = !preview && d.rid ? S.responses.filter(function (x) { return x.id === d.rid; })[0] : null;
    var keep = diff(T(), f.deleteAt);
    var summary = r ? '<section class="card qprev"><h2>' + ic('inbox') + '내가 낸 답변</h2><dl class="ans">' + f.questions.map(function (q) {
      var v = r.answers[q.id];
      return '<dt>' + esc(q.title) + (q.pii ? ' ' + ic('lock', 'xs') : '') + '</dt><dd>' + (v == null || v === '' ? '<span class="muted">답하지 않음</span>' : esc(q.type === 'scale' ? v + '점' : Array.isArray(v) ? v.join(', ') : v)) + '</dd>';
    }).join('') + '</dl></section>' : '';
    var when = !preview ? '<section class="card del-plan"><h2>' + ic('cal') + '삭제 예정일 안내</h2>' +
      '<div class="del-row"><div><span class="muted sm">오늘</span><b>' + fmtD(T()) + '</b><small>제출</small></div><i></i>' +
      '<div><span class="muted sm">응답 마감</span><b>' + fmtD(f.end) + '</b><small>관리자 집계</small></div><i></i>' +
      '<div class="hl"><span class="muted sm">자동 삭제</span><b>' + fmtD(f.deleteAt) + '</b><small>' + keep + '일 뒤</small></div></div>' +
      '<p class="muted sm">' + (hasPii(f) ? '이름·연락처를 포함한 답변 전체가 ' : '답변 전체가 ') + '이날 지워지고, 지웠다는 기록만 남습니다.</p></section>' : '';
    return pSteps(3) + '<section class="card p-done"><div class="done-ic">' + ic('check') + '</div><h1>' + (preview ? '미리보기 완료' : '답변이 저장되었어요') + '</h1>' +
      (preview ? '<p>미리보기라 실제로 저장하지 않았어요.</p>' :
        '<p>응답 번호 <b>#' + String(d.no).padStart(4, '0') + '</b></p><div class="done-del">' + ic('trash') + '<div><b>' + fmtKo(f.deleteAt) + '</b>에 이 답변은 자동으로 삭제됩니다.<br><span class="muted sm">그 전에 지우고 싶으면 ‘이 기기에서 낸 답변’에서 바로 삭제할 수 있어요.</span></div></div>') +
      '<div class="row gap wrap center-row"><a class="btn btn-primary" href="#/p">참여자 홈으로</a>' +
      '<button class="btn btn-ghost" data-act="p-again" data-id="' + f.id + '">' + (preview ? '처음부터 다시' : '한 번 더 답하기') + '</button>' +
      '</div>' + (preview ? '' : '<div class="demo-jump"><span class="badge b-gray">시연용</span><span class="muted sm">실제 참여자에게는 보이지 않는 버튼이에요</span><button class="btn btn-ghost btn-sm" data-act="go" data-h="#/admin/forms/' + f.id + '/results?role=admin">' + ic('chart') + '관리자 화면에서 결과 확인</button></div>') + '</section>' +
      when + summary;
  }

  // ───────── 참여자 딥링크: ?step=intro|consent|answer|done (&agree=1, &demo=ai) ─────────
  function sampleAnswers(f) {
    var ans = {};
    f.questions.forEach(function (q, i) {
      if (q.type === 'single') ans[q.id] = q.options[i % q.options.length];
      else if (q.type === 'multi') ans[q.id] = q.options.slice(0, 2);
      else if (q.type === 'scale') ans[q.id] = 4;
      else if (q.pii && /연락|전화|휴대/.test(q.title)) ans[q.id] = '010-0000-0000';
      else if (q.pii) ans[q.id] = '김서연';
      else if (q.type === 'text') ans[q.id] = '주말 오전';
      else ans[q.id] = '실습 파일은 미리 받을 수 있을까요?';
    });
    return ans;
  }
  function applyDeep(id) {
    var f = byId(id); if (!f || status(f) !== 'open' || R.q.preview === '1') return;
    var step = R.q.step, d = draftOf(id);
    aiOpen = {}; aiPrev = {};
    if (step === 'intro') { S.drafts[id] = { step: 'intro', consent: false, answers: {} }; }
    else if (step === 'consent') { S.drafts[id] = { step: 'consent', consent: R.q.agree === '1', answers: {} }; }
    else if (step === 'answer') {
      d.step = 'answer'; d.consent = true; d.errors = null;
      var lq = f.questions.filter(function (q) { return q.type === 'long' && !q.pii; })[0];
      if (R.q.demo === 'ai' && lq) {
        // 응답 진행 중 모습: 앞 질문은 답했고, 서술형에서 AI 도우미를 연 상태
        var s = sampleAnswers(f);
        f.questions.forEach(function (q) { if (q !== lq && d.answers[q.id] == null) d.answers[q.id] = s[q.id]; });
        d.answers[lq.id] = '저녁에 하는 요가 교실 생기면 좋겠음 ㅎㅎ 근데 퇴근이 늦어서 8시 이후면 좋겠음~~ 궁금한 거 있으면 010-0000-0000 으로 연락 주세요';
        aiOpen[lq.id] = true; aiPrev[lq.id] = window.AI.tidy(d.answers[lq.id]);
        afterFns.push(function () { var el = document.getElementById('pq-' + lq.id); if (el) el.scrollIntoView({ block: 'start' }); });
      }
    } else if (step === 'done') {
      var m = (S.mine || []).filter(function (x) { return x.formId === id && S.responses.some(function (r) { return r.id === x.rid; }); }).pop();
      if (m) S.drafts[id] = { step: 'done', no: m.no, rid: m.rid, answers: {}, consent: false };
      else submitDraft(f, { answers: sampleAnswers(f) });
    }
    save();
  }
  function submitDraft(f, d) {
    var ans = {};
    f.questions.forEach(function (q) {
      var v = d.answers[q.id]; if (v == null || v === '' || (Array.isArray(v) && !v.length)) return;
      ans[q.id] = (!q.pii && typeof v === 'string') ? window.AI.maskPII(v.trim()) : (typeof v === 'string' ? v.trim() : v);
    });
    var no = respOf(f.id).reduce(function (m, r) { return Math.max(m, r.no); }, 0) + (f.deletedCount || 0) + 1;
    var at = T() + ' ' + nowHM();
    var rid = f.id + '-r' + Date.now().toString(36);
    S.responses.push({ id: rid, formId: f.id, no: no, at: at, answers: ans });
    S.mine = S.mine || []; S.mine.push({ rid: rid, formId: f.id, no: no, at: at, deleteAt: f.deleteAt });
    S.drafts[f.id] = { step: 'done', no: no, rid: rid, answers: {}, consent: false };
    aiOpen = {}; aiPrev = {};
    save();
  }
  function curDraft(id) { return R.q.preview === '1' ? window.__pv.d : draftOf(id); }

  // ───────── 이벤트 ─────────
  var A = {
    role: function (t) {
      S.role = t.dataset.role; save(); closeModal();
      if (t.dataset.stay) { render(); return; }
      go(S.role === 'admin' ? '#/' : '#/p');
    },
    reset: function () {
      modal('<h3>데모를 처음 상태로 되돌릴까요?</h3><p class="muted">새로 만든 설문, 제출한 답변, 이동한 날짜가 모두 시드 데이터로 돌아갑니다.</p><div class="row gap end"><button class="btn btn-ghost" data-act="modal-close">취소</button><button class="btn btn-danger" data-act="reset-ok">초기화</button></div>');
    },
    'reset-ok': function () { localStorage.removeItem(KEY); S = fresh(); runAutoDelete(); save(); closeModal(); aiOpen = {}; aiPrev = {}; toast('데모를 처음 상태로 되돌렸어요'); go('#/'); },
    'modal-close': closeModal,
    go: function (t) { go(t.dataset.h); },
    quickgen: function () {
      var v = document.getElementById('quickPrompt').value.trim();
      if (v.length < 6) { toast('한 문장을 조금 더 적어 주세요', 'err'); document.getElementById('quickPrompt').focus(); return; }
      pendingPrompt = v; go('#/admin/new?auto=1');
    },
    chip: function (t) { var p = document.getElementById('prompt'); p.value = t.dataset.t; p.classList.remove('invalid'); p.focus(); },
    gen: generate,
    'ai-seen': function (t) { byId(t.dataset.id).aiSeen = true; save(); render(true); },
    'q-add': function () { var f = window.__edit.f; f.questions.push({ id: window.AI.uid(), type: 'single', title: '', required: true, pii: false, options: ['선택지 1', '선택지 2'] }); save(); render(true); toast('질문을 추가했어요'); },
    'q-suggest': function () {
      var f = window.__edit.f, q = window.AI.suggest(f);
      if (!q) { toast('더 추천할 질문이 없어요', 'err'); return; }
      f.questions.push(q); save(); render(true); toast('AI 추천 질문: ‘' + q.title + '’');
    },
    'q-up': function (t) { move(t.dataset.q, -1); },
    'q-down': function (t) { move(t.dataset.q, 1); },
    'q-del': function (t) {
      var f = window.__edit.f; f.questions = f.questions.filter(function (q) { return q.id !== t.dataset.q; }); save(); render(true); toast('질문을 지웠어요');
    },
    keep: function (t) { var f = window.__edit.f; f.deleteAt = addDays(f.end, +t.dataset.d); f.keepWhy = '편집 화면에서 마감 후 ' + t.dataset.d + '일 보관으로 지정'; save(); render(true); toast('삭제일을 ' + fmtD(f.deleteAt) + '로 바꿨어요'); },
    save: function () {
      var f = window.__edit.f; save();
      if (f.status === 'published' && !window.__edit.locked && !checks(f).every(function (x) { return x.ok; })) { toast('게시 전 확인 항목을 먼저 고쳐 주세요', 'err'); return; }
      toast(f.status === 'draft' ? '임시 저장했어요' : '변경 내용을 저장했어요');
    },
    publish: function () {
      var f = window.__edit.f;
      if (!checks(f).every(function (x) { return x.ok; })) { toast('게시 전 확인 항목을 먼저 고쳐 주세요', 'err'); return; }
      f.status = 'published'; f.publishedAt = T(); f.aiSeen = true; save(); render(true);
      toast('게시했어요 — 이제 링크로 응답을 받을 수 있어요');
      A.share({ dataset: { id: f.id } });
    },
    share: function (t) {
      var f = byId(t.dataset.id), link = location.href.split('#')[0] + '#/p/form/' + f.id;
      modal('<h3>' + ic('link') + '공유 링크</h3><p class="muted">이 링크를 문자·메신저로 보내면 참여자가 바로 답할 수 있어요.</p>' +
        '<div class="share"><input class="input" readonly value="' + esc(link) + '" id="shareLink"><button class="btn btn-ghost" data-act="copy">' + ic('copy') + '복사</button></div>' +
        '<ul class="share-meta"><li>' + ic('cal', 'xs') + '응답 기간 ' + fmtD(f.start) + ' ~ ' + fmtD(f.end) + '</li><li>' + ic('trash', 'xs') + fmtKo(f.deleteAt) + ' 자동 삭제</li></ul>' +
        '<div class="row gap end"><button class="btn btn-ghost" data-act="modal-close">닫기</button><button class="btn btn-primary" data-act="go" data-h="#/p/form/' + f.id + '?role=participant">참여자로 열어 보기</button></div>');
    },
    copy: function () {
      var i = document.getElementById('shareLink'); i.select();
      var done = function () { toast('링크를 복사했어요'); };
      if (navigator.clipboard) navigator.clipboard.writeText(i.value).then(done, function () { document.execCommand('copy'); done(); });
      else { document.execCommand('copy'); done(); }
    },
    csv: function (t) {
      var f = byId(t.dataset.id), rs = respOf(f.id);
      var cell = function (s) { s = String(s == null ? '' : s); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
      var rows = [['응답 번호', '제출 시각'].concat(f.questions.map(function (q) { return q.title; }))];
      rs.forEach(function (r) { rows.push(['#' + String(r.no).padStart(4, '0'), r.at].concat(f.questions.map(function (q) { return maskVal(q, r.answers[q.id]); }))); });
      var blob = new Blob(['﻿' + rows.map(function (r) { return r.map(cell).join(','); }).join('\n')], { type: 'text/csv;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.title + '_응답.csv'; document.body.appendChild(a); a.click(); a.remove();
      toast('CSV를 내려받았어요' + (hasPii(f) && S.settings.maskAdmin ? ' (개인정보는 가린 상태)' : ''));
    },
    'resp-view': function (t) {
      var r = S.responses.filter(function (x) { return x.id === t.dataset.id; })[0]; if (!r) return;
      var f = byId(r.formId);
      modal('<h3>응답 #' + String(r.no).padStart(4, '0') + '</h3><p class="muted sm">' + fmtD(r.at.slice(0, 10)) + ' ' + r.at.slice(11) + ' 제출 · ' + fmtKo(f.deleteAt) + ' 자동 삭제 예정</p><dl class="ans">' +
        f.questions.map(function (q) { var v = r.answers[q.id]; return '<dt>' + esc(q.title) + (q.pii ? ' ' + ic('lock', 'xs') : '') + '</dt><dd>' + (v == null || v === '' ? '<span class="muted">답하지 않음</span>' : esc(q.type === 'scale' ? v + '점' : maskVal(q, v))) + '</dd>'; }).join('') +
        '</dl><div class="row gap end"><button class="btn btn-danger btn-sm" data-act="resp-del" data-id="' + r.id + '">' + ic('trash') + '이 응답 삭제 (참여자 요청)</button><button class="btn btn-ghost btn-sm" data-act="modal-close">닫기</button></div>');
    },
    'resp-del': function (t) { delResp(t.dataset.id, 'request', '참여자 요청 — 응답 1건 삭제 (관리자 처리)'); closeModal(); render(true); toast('응답 1건을 지우고 기록을 남겼어요'); },
    'mine-del': function (t) {
      modal('<h3>내 답변을 지금 삭제할까요?</h3><p class="muted">삭제하면 관리자도 볼 수 없고 되돌릴 수 없어요.</p><div class="row gap end"><button class="btn btn-ghost" data-act="modal-close">취소</button><button class="btn btn-danger" data-act="mine-del-ok" data-id="' + t.dataset.id + '">삭제</button></div>');
    },
    'mine-del-ok': function (t) { delResp(t.dataset.id, 'request', '참여자 요청 — 본인이 직접 응답 1건 삭제'); closeModal(); render(true); toast('답변을 삭제했어요'); },
    'del-all': function (t) {
      var f = byId(t.dataset.id);
      modal('<h3>응답 ' + respOf(f.id).length + '건을 지금 삭제할까요?</h3><p class="muted">‘' + esc(f.title) + '’의 응답을 모두 지웁니다. 되돌릴 수 없고, 삭제 기록만 남습니다.</p><div class="row gap end"><button class="btn btn-ghost" data-act="modal-close">취소</button><button class="btn btn-danger" data-act="del-all-ok" data-id="' + f.id + '">지금 삭제</button></div>');
    },
    'del-all-ok': function (t) {
      var f = byId(t.dataset.id), n = respOf(f.id).length;
      S.responses = S.responses.filter(function (r) { return r.formId !== f.id; });
      f.deletedAt = T(); f.deletedCount = (f.deletedCount || 0) + n;
      S.logs.push({ id: 'l' + Date.now(), at: T(), formId: f.id, formTitle: f.title, count: n, type: 'manual', note: '관리자 요청 — 삭제일 전 응답 전체 삭제' });
      save(); closeModal(); render(true); toast('응답 ' + n + '건을 삭제했어요');
    },
    time: function (t) { moveTime(addDays(T(), +t.dataset.d)); },
    'time-next': function () {
      var up = S.forms.filter(function (f) { return f.status === 'published' && !f.deletedAt; }).sort(function (a, b) { return a.deleteAt < b.deleteAt ? -1 : 1; })[0];
      if (up) moveTime(up.deleteAt < T() ? T() : up.deleteAt);
    },
    settings: function () {
      var g = function (id, lo, hi, dflt) { var v = parseInt(document.getElementById(id).value, 10); return isNaN(v) ? dflt : Math.max(lo, Math.min(hi, v)); };
      S.settings.retentionPii = g('sPii', 1, 365, 30); S.settings.retentionAnon = g('sAnon', 1, 365, 90);
      S.settings.remindDays = g('sRemind', 0, 30, 3); S.settings.maskAdmin = document.getElementById('sMask').checked;
      save(); render(true); toast('설정을 저장했어요 — 새 AI 초안부터 적용돼요');
    },
    // 참여자
    'p-step': function (t) {
      var d = curDraft(t.dataset.id);
      if (t.dataset.s === 'answer' && !d.consent) return;
      d.step = t.dataset.s; d.declined = false; persist(); render();
    },
    'p-decline': function (t) {
      var f = byId(t.dataset.id), d = curDraft(f.id);
      if (!hasPii(f)) { d.step = 'intro'; persist(); render(); return; }
      d.declined = true; d.consent = false; d.answers = {}; persist(); render(true);
    },
    'p-again': function (t) { var d = curDraft(t.dataset.id); d.step = 'intro'; d.consent = false; d.answers = {}; d.errors = null; persist(); render(); },
    'p-submit': function (t) {
      var f = byId(t.dataset.id), d = curDraft(f.id);
      var miss = f.questions.filter(function (q) { var v = d.answers[q.id]; return q.required && (v == null || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'string' && !v.trim())); }).map(function (q) { return q.id; });
      if (miss.length) {
        d.errors = miss; persist(); render(true);
        var el = document.getElementById('pq-' + miss[0]); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        toast('꼭 답해야 하는 질문 ' + miss.length + '개가 남았어요', 'err'); return;
      }
      if (R.q.preview === '1') { d.step = 'done'; render(); return; }
      if (status(f) !== 'open') { toast('응답 기간이 끝나 제출할 수 없어요', 'err'); render(); return; }
      submitDraft(f, d);
      render(); toast('답변을 저장했어요');
    },
    mask: function (t) {
      var id = t.dataset.q, f = byId(R.parts[2]), d = curDraft(f.id);
      d.answers[id] = window.AI.maskPII(d.answers[id] || ''); persist(); render(true); toast('개인정보로 보이는 부분을 가렸어요');
    },
    'ai-toggle': function (t) { aiOpen[t.dataset.q] = !aiOpen[t.dataset.q]; delete aiPrev[t.dataset.q]; render(true); },
    'ai-start': function (t) {
      var f = byId(R.parts[2]), d = curDraft(f.id), q = t.dataset.q, cur = (d.answers[q] || '').trim();
      d.answers[q] = cur ? cur + ' ' + t.dataset.t : t.dataset.t; persist(); render(true);
      var ta = document.querySelector('[data-a="' + q + '"]'); if (ta) { ta.focus(); var k = ta.value.indexOf('…'); if (k >= 0) ta.setSelectionRange(k, k + 1); }
    },
    'ai-tidy': function (t) {
      var f = byId(R.parts[2]), d = curDraft(f.id), q = t.dataset.q, cur = d.answers[q] || '';
      if (!cur.trim()) { toast('먼저 몇 마디 적어 주세요', 'err'); return; }
      aiPrev[q] = window.AI.tidy(cur); render(true);
    },
    'ai-apply': function (t) { var f = byId(R.parts[2]), d = curDraft(f.id); d.answers[t.dataset.q] = aiPrev[t.dataset.q]; delete aiPrev[t.dataset.q]; persist(); render(true); toast('다듬은 문장으로 바꿨어요'); },
    'ai-cancel': function (t) { delete aiPrev[t.dataset.q]; render(true); }
  };
  function persist() { if (R.q.preview !== '1') save(); }
  function delResp(rid, type, note) {
    var r = S.responses.filter(function (x) { return x.id === rid; })[0]; if (!r) return;
    var f = byId(r.formId);
    S.responses = S.responses.filter(function (x) { return x.id !== rid; });
    f.deletedCount = (f.deletedCount || 0);
    S.logs.push({ id: 'l' + Date.now(), at: T(), formId: f.id, formTitle: f.title, count: 1, type: type, note: note });
    save();
  }
  function move(qid, dir) {
    var f = window.__edit.f, i = f.questions.findIndex(function (q) { return q.id === qid; }), j = i + dir;
    if (i < 0 || j < 0 || j >= f.questions.length) return;
    var x = f.questions[i]; f.questions[i] = f.questions[j]; f.questions[j] = x; save(); render(true);
  }
  function moveTime(to) {
    S.today = to;
    var done = runAutoDelete(); save(); render(true);
    toast('기준일을 ' + fmtD(to) + '로 옮겼어요');
    done.forEach(function (l, i) { setTimeout(function () { toast('자동 삭제: ‘' + l.formTitle + '’ 응답 ' + l.count + '건'); }, 400 + i * 300); });
  }

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]'); if (!t || t.disabled) return;
    var fn = A[t.dataset.act]; if (!fn) return;
    if (t.tagName === 'A' || t.tagName === 'BUTTON') e.preventDefault();
    fn(t, e);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('q-title')) e.preventDefault();
    if (e.key === 'Enter' && e.target.id === 'quickPrompt') A.quickgen();
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && e.target.id === 'prompt') generate();
  });

  // 입력 — 편집(관리자)
  function onEditInput(e) {
    var el = e.target, ed = window.__edit; if (!ed || !/\/edit$/.test(R.path)) return false;
    var f = ed.f;
    if (el.dataset.f) {
      var k = el.dataset.f;
      if (el.type === 'date' && !el.value) return true; // 날짜를 입력하는 도중의 빈 값은 무시
      if (k === 'anonymous') { if (e.type === 'change') { f.anonymous = el.checked; save(); render(true); } return true; }
      if (k.indexOf('consent.') === 0) f.consent[k.slice(8)] = el.value;
      else f[k] = el.value;
      if (el.type === 'date') { if (e.type === 'change') { save(); render(true); } return true; }
      saveSoon(); refreshSide(f, ed.locked); return true;
    }
    if (el.dataset.q && el.dataset.k) {
      var q = f.questions.filter(function (x) { return x.id === el.dataset.q; })[0]; if (!q) return true;
      var key = el.dataset.k;
      if (key === 'type') {
        if (e.type !== 'change') return true;
        q.type = el.value;
        if ((q.type === 'single' || q.type === 'multi') && !(q.options || []).length) q.options = ['선택지 1', '선택지 2'];
        save(); render(true); return true;
      }
      if (key === 'required' || key === 'pii') { if (e.type === 'change') { q[key] = el.checked; save(); render(true); } return true; }
      if (key === 'options') q.options = el.value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
      else { if (/\n/.test(el.value)) el.value = el.value.replace(/\n/g, ' '); q.title = el.value; el.classList.toggle('invalid', !el.value.trim()); fitTitle(el); }
      saveSoon(); refreshSide(f, ed.locked); return true;
    }
    return false;
  }
  // 입력 — 참여자 응답
  function onAnswerInput(e) {
    var el = e.target; if (!el.dataset.a || R.parts[0] !== 'p') return;
    var f = byId(R.parts[2]); if (!f) return;
    var q = f.questions.filter(function (x) { return x.id === el.dataset.a; })[0], d = curDraft(f.id);
    if (q.type === 'multi') {
      if (e.type !== 'change') return;
      var cur = d.answers[q.id] || [];
      d.answers[q.id] = el.checked ? cur.concat([el.value]).filter(function (v, i, a) { return a.indexOf(v) === i; }) : cur.filter(function (v) { return v !== el.value; });
      el.closest('.opt').classList.toggle('on', el.checked);
    } else if (q.type === 'single' || q.type === 'scale') {
      if (e.type !== 'change') return;
      d.answers[q.id] = q.type === 'scale' ? +el.value : el.value;
      el.closest('.pq').querySelectorAll('.opt,.sc').forEach(function (o) { o.classList.toggle('on', o.querySelector('input').checked); });
    } else {
      d.answers[q.id] = el.value;
      if (!q.pii) {
        var w = document.querySelector('[data-warn="' + q.id + '"]'), found = window.AI.detectPII(el.value);
        if (w) { w.hidden = !found.length; w.querySelector('span').textContent = found.join('·') + '(으)로 보이는 내용이 있어요. 이 질문은 개인정보를 받지 않으니 가리고 내는 걸 권해요.'; }
      }
    }
    if (d.errors) { d.errors = d.errors.filter(function (x) { return x !== q.id; }); var c = el.closest('.pq'); c.classList.remove('err'); var et = c.querySelector('.err-t'); if (et) et.remove(); }
    var a = answered(f, d), n = f.questions.length;
    var pt = document.getElementById('progT'), pb = document.getElementById('progB');
    if (pt) pt.textContent = a + ' / ' + n; if (pb) pb.style.width = Math.round(a / n * 100) + '%';
    if (R.q.preview !== '1') saveSoon();
  }
  function onInput(e) {
    if (e.target.id === 'agree') {
      var d = curDraft(R.parts[2]); d.consent = e.target.checked; d.declined = false; persist();
      var b = document.getElementById('agreeBtn'); if (b) b.disabled = !d.consent; return;
    }
    if (e.target.id === 'prompt') e.target.classList.remove('invalid');
    if (onEditInput(e)) return;
    onAnswerInput(e);
  }
  document.addEventListener('input', onInput);
  document.addEventListener('change', function (e) {
    var el = e.target;
    // 텍스트 입력은 input 이벤트에서 이미 처리됨 — 체크·선택·날짜만
    if (el.type === 'checkbox' || el.type === 'radio' || el.type === 'date' || el.tagName === 'SELECT') onInput(e);
  });
  window.addEventListener('hashchange', function () { closeModal(); render(); });

  // ───────── 시작 ─────────
  S = load();
  if (!S.mine) S.mine = [];
  runAutoDelete(); save();
  if (!location.hash || location.hash === '#') history.replaceState(null, '', '#/welcome');
  render();
})();
