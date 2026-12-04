(function () {
  'use strict';

  var KEY = 'kidspeak-diag-v3';
  var ROLE_KEY = 'kidspeak-diag-role';
  var app = document.getElementById('app');

  /* ---------- 상태 ---------- */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.findings) return s; } catch (e) {}
    return clone(window.SEED);
  }
  var S = load();
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  var role = localStorage.getItem(ROLE_KEY) || 'partner';
  function isPartner() { return role === 'partner'; }

  /* ---------- 유틸 ---------- */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function now() { var d = new Date(); function z(n) { return (n < 10 ? '0' : '') + n; } return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); }
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById('toast');
    t.innerHTML = icon('check') + esc(msg);
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  var ICONS = {
    check: '<path d="M5 12l5 5L20 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
  };
  function icon(n) { return '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICONS[n] + '</svg>'; }
  function empty(msg) { return '<div class="empty">' + icon('inbox').replace('class="i"', '') + '<p>' + esc(msg) + '</p></div>'; }
  function readonlyNote() { return isPartner() ? '' : '<div class="card small" style="background:var(--primary-soft);border-color:transparent;margin-bottom:16px">대표님 보기에서는 내용을 읽기만 할 수 있어요. 궁금한 점은 <a href="#/report">최종 리포트 · 질문</a>에 남겨 주세요.</div>'; }

  var SEV = { high: '시급', mid: '보통', low: '낮음' };
  var STATUS = { open: '확인 중', confirmed: '확정', resolved: '조치됨' };
  var CELL = { ok: '정상', warn: '불안정', fail: '안 됨', na: '미확인' };
  var CELL_ORDER = ['ok', 'warn', 'fail', 'na'];
  var EFFORT = { S: '작음(1~3일)', M: '중간(1~2주)', L: '큼(3주 이상)' };

  /* ---------- 계산 ---------- */
  function pct(list) { if (!list.length) return 0; return Math.round(list.filter(function (x) { return x.done; }).length / list.length * 100); }
  function decisionScore() {
    var w = 0, t = 0;
    S.criteria.forEach(function (c) { w += c.weight; t += c.weight * c.score; });
    return w ? t / w : 3;
  }
  function verdict(v) {
    if (v >= 3.5) return { key: 'keep', title: '이어서 개발 권장', desc: '지금 코드를 고쳐 가며 쓰는 편이 비용과 시간 모두 유리합니다.' };
    if (v <= 2.5) return { key: 'new', title: '새로 개발 권장', desc: '지금 구조를 고치는 비용이 새로 짓는 비용보다 커질 가능성이 높습니다.' };
    return { key: 'part', title: '디자인은 살리고 핵심만 다시 짓기', desc: '그림·화면 배치는 그대로 쓰고, 음성·채점·저장 부분만 새 구조로 옮기는 방식을 권합니다.' };
  }
  function osCount(st) { return Object.keys(S.osCells).filter(function (k) { return S.osCells[k] === st; }).length; }

  /* ---------- 라우팅 ---------- */
  var ROUTES = [
    { hash: 'home', name: '홈', render: renderHome },
    { hash: 'experience', name: '경험 · 근거', render: renderExperience },
    { hash: 'plan', name: '1일 진행표', render: renderPlan },
    { hash: 'findings', name: '구조·품질 진단', render: renderFindings },
    { hash: 'os', name: '기기·OS 점검', render: renderOS },
    { hash: 'voice', name: '음성 AI · 채점', render: renderVoice },
    { hash: 'decision', name: '이어서? 새로?', render: renderDecision },
    { hash: 'paid', name: '유료 전환 준비', render: renderPaid },
    { hash: 'roadmap', name: '진행 가이드', render: renderRoadmap },
    { hash: 'nda', name: '보안(NDA)', render: renderNDA },
    { hash: 'report', name: '최종 리포트 · 질문', render: renderReport },
  ];
  function R(h) { return ROUTES.filter(function (x) { return x.hash === h; })[0]; }
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('?');
    var q = {};
    (parts[1] || '').split('&').forEach(function (kv) { if (!kv) return; var p = kv.split('='); q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
    return { path: parts[0] || 'home', query: q };
  }
  function route() {
    var r = parseHash();
    if (r.query.role === 'owner' || r.query.role === 'partner') { role = r.query.role; localStorage.setItem(ROLE_KEY, role); }
    var cur = ROUTES.filter(function (x) { return x.hash === r.path; })[0] || ROUTES[0];
    document.getElementById('nav').innerHTML = ROUTES.map(function (x) {
      return '<a href="#/' + x.hash + '" class="' + (x === cur ? 'on' : '') + '">' + esc(x.name) + '</a>';
    }).join('');
    $$('#roles button').forEach(function (b) { b.classList.toggle('on', b.dataset.role === role); b.setAttribute('aria-selected', b.dataset.role === role); });
    app.innerHTML = cur.render(r.query);
    if (cur.bind) cur.bind();
    var onNav = $('#nav a.on'); if (onNav && onNav.scrollIntoView) onNav.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    window.scrollTo(0, 0);
    navHint();
  }
  // 탭이 화면 밖으로 넘치면 좌우 그라데이션과 ">" 버튼으로 더 있음을 알린다
  function navHint() {
    var n = $('#nav'), w = $('#navWrap');
    var max = n.scrollWidth - n.clientWidth;
    w.classList.toggle('more-r', n.scrollLeft < max - 4);
    w.classList.toggle('more-l', n.scrollLeft > 4);
  }
  $('#nav').addEventListener('scroll', navHint, { passive: true });
  window.addEventListener('resize', navHint);
  $('#navMore').onclick = function () { var n = $('#nav'); n.scrollBy({ left: n.clientWidth * 0.7, behavior: 'smooth' }); };
  function rerender() { var y = window.scrollY; var cur = ROUTES.filter(function (x) { return x.hash === parseHash().path; })[0] || ROUTES[0]; app.innerHTML = cur.render(parseHash().query); window.scrollTo(0, y); }

  function head(title, sub, right) {
    return '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div>' + (right || '') + '</div>';
  }

  /* ---------- 홈 ---------- */
  function renderHome() {
    var v = decisionScore(), vd = verdict(v);
    var high = S.findings.filter(function (f) { return f.severity === 'high' && f.status !== 'resolved'; }).length;
    var reqs = [
      ['소스코드 구조·품질 진단 및 재개발 여부 판단 근거 제시', 'findings', '구조·품질 진단'],
      ['이어서 개발할지, 새로 개발할지 판단 근거', 'decision', '이어서? 새로?'],
      ['운영 안정성·OS별 동작 가능성 점검', 'os', '기기·OS 점검'],
      ['유료 서비스 전환 보완점 안내', 'paid', '유료 전환 준비'],
      ['외부 AI 음성 서비스 연계 가능성 의견', 'voice', '음성 AI · 채점'],
      ['이후 개발 진행 방향 가이드', 'roadmap', '진행 가이드'],
      ['AI 도구로 작성된 코드를 진단하거나 이어받아 개발한 경험', 'experience', '경험 · 근거'],
      ['음성 인식·채점 기능이 있는 서비스를 개발한 경험', 'experience', '경험 · 근거'],
      ['1일 진단의 진행 방식과 결과 전달 형태', 'plan', '1일 진행표'],
      ['소스코드와 디자인 보안(NDA)에 대응하는 방법', 'nda', '보안(NDA)'],
      ['결과물: 소스코드 진단 결과와 향후 진행 가이드', 'report', '최종 리포트 · 질문'],
    ];
    return '' +
      '<div class="card hero"><h1>하루 만에, 대표님이 결정할 수 있는 진단 결과를 드립니다</h1>' +
      '<p>' + esc(S.project.summary) + ' — 이 서비스를 "이어서 고칠지, 새로 지을지"를 근거와 함께 정리하는 작업 공간입니다.</p>' +
      '<div class="meta"><span>진단일 ' + esc(S.project.diagDate) + '</span><span>대상: ' + esc(S.project.name) + '</span><span>현재 사용: ' + esc(S.project.users) + '</span></div></div>' +
      '<div class="grid g4 keep2" style="margin-top:16px">' +
        stat('진행표', pct(S.plan) + '<small>%</small>', pct(S.plan)) +
        stat('시급한 문제', high + '<small>건</small>') +
        stat('기기별로 안 되는 곳', osCount('fail') + '<small>곳 (기기×기능)</small>') +
        stat('유료 전환 준비', pct(S.paid) + '<small>%</small>', pct(S.paid)) +
      '</div>' +
      '<div class="grid g2" style="margin-top:16px">' +
        '<div class="card guide"><h2>시연 가이드 — 이렇게 눌러 보세요</h2><ol>' +
          '<li><div><b>구조·품질 진단</b>에서 발견사항 하나를 눌러 "확정"으로 바꿔 보세요. 홈의 숫자가 바로 바뀝니다.</div></li>' +
          '<li><div><b>기기·OS 점검</b> 표에서 상태 버튼을 누르면 정상 → 불안정 → 안 됨 순서로 바뀝니다.</div></li>' +
          '<li><div><b>이어서? 새로?</b>에서 점수 막대를 움직이면 권장 결론이 즉시 다시 계산됩니다.</div></li>' +
          '<li><div><b>음성 AI · 채점</b> 아래 "채점 실습"에서 축약형으로 말한 예시를 눌러, 지금 방식과 개선 방식의 점수 차이를 보세요.</div></li>' +
          '<li><div>상단에서 <b>대표님으로 보기</b>로 바꾸고 <b>최종 리포트</b>에서 질문을 남겨 보세요. 다시 담당자로 바꾸면 답변할 수 있습니다.</div></li>' +
        '</ol></div>' +
        '<div class="card verdict"><h2>현재 판단</h2><p class="muted small">판단 매트릭스 가중 평균 ' + v.toFixed(2) + ' / 5</p>' +
          '<h3 style="font-size:20px;margin:8px 0">' + esc(vd.title) + '</h3><p>' + esc(vd.desc) + '</p>' +
          '<div class="gauge"><span class="pin" style="left:' + ((v - 1) / 4 * 100) + '%"></span></div>' +
          '<div class="gauge-labels"><span>새로 개발</span><span>핵심만 다시</span><span>이어서 개발</span></div>' +
          '<div class="row" style="margin-top:16px"><a class="btn primary" href="#/report">' + icon('doc') + '최종 리포트 보기</a><a class="btn" href="#/decision">근거 보기</a></div>' +
        '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:16px"><h2>요구사항 ↔ 화면 대응표</h2><p class="card-sub">발주서 문구를 그대로 옮겼습니다. 오른쪽을 누르면 해당 화면으로 갑니다.</p>' +
        '<div class="table-wrap"><table class="table resp"><thead><tr><th>발주서 문구</th><th style="width:200px">확인할 화면</th></tr></thead><tbody>' +
        reqs.map(function (r) { return '<tr><td data-label="요구사항">' + esc(r[0]) + '</td><td data-label="화면"><a href="#/' + r[1] + '">' + esc(r[2]) + ' →</a></td></tr>'; }).join('') +
        '</tbody></table></div></div>';
  }
  // 완료 항목은 취소선 대신 배지로 표시한다 — 약속 항목이 '취소된 것'처럼 읽히지 않게
  function doneBadge(done, label) { return done ? ' <span class="badge b-ok done-badge">' + icon('check') + esc(label) + '</span>' : ''; }
  function stat(k, v, bar) {
    return '<div class="card stat"><div class="k">' + esc(k) + '</div><div class="v">' + v + '</div>' + (bar != null ? '<div class="bar"><i style="width:' + bar + '%"></i></div>' : '') + '</div>';
  }

  /* ---------- 경험 · 근거 (제안 포함 필수 사항 중 경험 2항목) ---------- */
  function renderExperience() {
    var aiAreas = ['구조', '보안', '운영'];
    var aiFound = S.findings.filter(function (f) { return aiAreas.indexOf(f.area) >= 0; }).length;
    var voiceFound = S.findings.filter(function (f) { return ['채점', '안정성', 'OS', '개인정보'].indexOf(f.area) >= 0; }).length;
    var micFail = S.osRows.filter(function (r) { return ['mic', 'stt'].some(function (c) { return S.osCells[r.id + '|' + c] === 'fail'; }); }).length;
    function proof(href, label, text) { return '<a class="proof" href="#/' + href + '"><span><b>' + esc(label) + '</b><span class="small muted">' + text + '</span></span>' + icon('arrow') + '</a>'; }
    function checks(list) { return '<ul class="exp-list">' + list.map(function (t) { return '<li>' + icon('check') + '<span>' + esc(t) + '</span></li>'; }).join('') + '</ul>'; }
    return head('경험 · 근거', '발주서 "제안 포함 필수 사항" 중 경험을 묻는 두 항목입니다. 수행 사례는 지원서 본문에 적고, 이 화면은 그 경험이 이번 진단에서 어떻게 쓰이는지 시안 안의 화면으로 연결합니다.') +
      '<div class="grid g2">' +
        '<div class="card exp"><span class="badge b-confirmed">필수 사항 1</span><h2 style="margin-top:8px">AI 도구로 작성된 코드를 진단하거나 이어받아 개발한 경험</h2>' +
          '<h3 class="exp-h">AI로 만든 코드에서 먼저 보는 것</h3>' +
          checks(['한 파일에 화면·기능·저장이 몰려 있는지', '화면마다 거의 같은 코드가 복사돼 있는지', '외부 서비스 접속 키가 화면 코드에 드러나 있는지', '오류가 나면 멈추는지, 안내하고 다시 시도하는지', '고친 내용이 바로 실제 화면에 나가는 구조인지']) +
          '<h3 class="exp-h">이 시안에서 확인할 수 있는 근거</h3>' +
          proof('findings', '구조·품질 진단', '위 기준으로 정리한 발견사항 ' + aiFound + '건 (구조·보안·운영)') +
          proof('decision', '이어서? 새로?', 'AI로 만들었다는 이유만으로 버리지 않고, 7개 기준 점수로 판단') +
          proof('roadmap', '진행 가이드', '다른 개발자가 그대로 이어받을 수 있는 단계별 순서') +
        '</div>' +
        '<div class="card exp"><span class="badge b-confirmed">필수 사항 2</span><h2 style="margin-top:8px">음성 인식·채점 기능이 있는 서비스를 개발한 경험</h2>' +
          '<h3 class="exp-h">음성·채점 기능에서 먼저 보는 것</h3>' +
          checks(['마이크 권한을 언제 요청하는지 (아이폰은 버튼을 누른 순간이어야 함)', '인식이 실패하거나 잡음이 섞일 때 아이에게 어떻게 안내하는지', '정답 비교 규칙 — 축약형·대소문자·표기 차이를 같은 말로 보는지', '아이 목소리에서 인식률이 얼마나 떨어지는지', '녹음 파일을 저장하는지, 보호자 동의를 받는지']) +
          '<h3 class="exp-h">이 시안에서 확인할 수 있는 근거</h3>' +
          proof('voice', '채점 실습', '단어 단위 채점이 실제로 동작 — 지금 방식과 개선 방식 점수를 바로 비교') +
          proof('os', '기기·OS 점검', '마이크·음성 인식이 안 되는 기기 ' + micFail + '개를 기능별로 표시') +
          proof('voice', '외부 음성 서비스 비교', '인식·발음 평가·대화형 등 4가지 유형을 같은 기준으로 비교') +
          '<p class="small muted" style="margin-top:12px">음성·채점 관련 발견사항 ' + voiceFound + '건이 구조·품질 진단에 함께 들어 있습니다.</p>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 1일 진행표 ---------- */
  function renderPlan() {
    return head('1일 진행표', '시니어 개발자 1명이 하루 동안 진행하는 순서입니다. 각 단계가 끝나면 체크합니다.',
        '<div class="card stat head-stat"><div class="k">진행률</div><div class="v">' + pct(S.plan) + '<small>%</small></div><div class="bar"><i style="width:' + pct(S.plan) + '%"></i></div></div>') +
      readonlyNote() +
      '<div class="grid g2"><div class="card timeline"><h2>당일 일정</h2>' +
        S.plan.map(function (p) {
          return '<label class="check ' + (p.done ? 'done' : '') + '"><input type="checkbox" data-plan="' + p.id + '" ' + (p.done ? 'checked' : '') + (isPartner() ? '' : ' disabled') + '><span class="time">' + esc(p.time) + '</span><span style="flex:1"><span class="t">' + esc(p.title) + '</span>' + doneBadge(p.done, '완료') + '<br><span class="d">' + esc(p.desc) + '</span></span></label>';
        }).join('') +
      '</div><div class="stack">' +
        '<div class="card"><h2>결과 전달 형태</h2><ul style="margin:0;padding-left:18px">' +
          '<li><b>진단 리포트 (PDF, 10쪽 안팎)</b> — 개발을 모르셔도 읽히는 말로, 문제마다 "왜 문제인지 · 어떻게 고치는지 · 얼마나 걸리는지"</li>' +
          '<li><b>판단 매트릭스</b> — 이어서/새로 결론과 항목별 점수</li>' +
          '<li><b>기기·OS 점검표</b> — 직접 눌러 본 결과</li>' +
          '<li><b>단계별 진행 가이드</b> — 다른 개발자에게 그대로 넘겨도 되는 수준</li>' +
          '<li><b>30분 결과 공유 화상 미팅</b> + 일주일간 질문 답변</li>' +
        '</ul></div>' +
        '<div class="card"><h2>진단 대상 정보</h2><dl class="kv"><dt>서비스</dt><dd>' + esc(S.project.name) + '</dd><dt>구성</dt><dd>' + esc(S.project.stack) + '</dd><dt>사용자</dt><dd>' + esc(S.project.users) + '</dd></dl><p class="small muted">실제 구성은 NDA 체결 후 소스를 받아 확인합니다. 위는 시연용 가상 정보입니다.</p></div>' +
      '</div></div>';
  }
  R('plan').bind = function () {
    $$('[data-plan]').forEach(function (el) {
      el.addEventListener('change', function () {
        var p = S.plan.filter(function (x) { return x.id === el.dataset.plan; })[0];
        p.done = el.checked; save(); rerender(); R('plan').bind();
        toast(p.done ? '"' + p.title + '" 완료로 저장했어요' : '완료 표시를 해제했어요');
      });
    });
  };

  /* ---------- 발견사항 ---------- */
  var fFilter = { sev: '', area: '' };
  function renderFindings() {
    var areas = [];
    S.findings.forEach(function (f) { if (areas.indexOf(f.area) < 0) areas.push(f.area); });
    var list = S.findings.filter(function (f) { return (!fFilter.sev || f.severity === fFilter.sev) && (!fFilter.area || f.area === fFilter.area); });
    var order = { high: 0, mid: 1, low: 2 };
    list.sort(function (a, b) { return order[a.severity] - order[b.severity]; });
    return head('구조·품질 진단', '소스에서 찾은 문제를 "얼마나 급한지"와 "고치는 데 드는 품"으로 정리합니다.',
        isPartner() ? '<button class="btn primary" id="addFinding">' + icon('plus') + '발견사항 추가</button>' : '') +
      readonlyNote() +
      '<div class="card" style="margin-bottom:16px"><div class="row between">' +
        '<div class="chips">' + chip('sev', '', '전체 ' + S.findings.length) + ['high', 'mid', 'low'].map(function (s) { return chip('sev', s, SEV[s] + ' ' + S.findings.filter(function (f) { return f.severity === s; }).length); }).join('') + '</div>' +
        '<select id="areaSel" style="width:auto;min-width:140px"><option value="">모든 영역</option>' + areas.map(function (a) { return '<option ' + (fFilter.area === a ? 'selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select>' +
      '</div>' +
      '<div class="status-legend small"><b>상태 보는 법</b>' +
        '<span><span class="badge b-open">확인 중</span> 담당자가 아직 검증하는 중</span>' +
        '<span><span class="badge b-confirmed">확정</span> 소스에서 직접 재현해 확인함</span>' +
        '<span><span class="badge b-resolved">조치됨</span> 고친 뒤 다시 확인함</span>' +
        '<span><span class="ack-mark">' + icon('check') + '대표 확인</span> 대표님이 읽고 "확인했어요"를 누름</span>' +
      '</div></div>' +
      (list.length ? '<div class="table-wrap f-table"><table class="table resp findings"><thead><tr><th style="width:64px">급함</th><th style="width:80px">영역</th><th>내용</th><th style="width:110px">고치는 품</th><th style="width:90px">상태</th><th style="width:110px"></th></tr></thead><tbody>' +
        list.map(function (f) {
          return '<tr><td data-label="급함"><span class="badge b-' + f.severity + '">' + SEV[f.severity] + '</span></td>' +
            '<td data-label="영역">' + esc(f.area) + '</td>' +
            '<td data-label="내용" class="full body"><div class="f-title">' + esc(f.title) + '</div><div class="small muted">' + esc(f.detail) + '</div><div class="small f-fix">' + icon('arrow') + '<span>' + esc(f.fix) + '</span></div></td>' +
            '<td data-label="고치는 품" class="small">' + EFFORT[f.effort] + '</td>' +
            '<td data-label="상태"><span class="badge b-' + f.status + '">' + STATUS[f.status] + '</span>' + (f.ack ? '<div style="margin-top:4px"><span class="ack-mark">' + icon('check') + '대표 확인</span></div>' : '') + '</td>' +
            '<td data-label="" class="full">' + fAction(f) + '</td></tr>';
        }).join('') + '</tbody></table></div>' +
        // 모바일 전용 압축 카드: 급함·영역은 제목 위 한 줄, 고치는 품·상태·버튼은 아래 한 줄
        '<div class="f-cards">' + list.map(function (f) {
          return '<div class="f-card"><div class="f-top"><span class="badge b-' + f.severity + '">' + SEV[f.severity] + '</span><span class="badge">' + esc(f.area) + '</span></div>' +
            '<div class="f-title">' + esc(f.title) + '</div><div class="small muted">' + esc(f.detail) + '</div>' +
            '<div class="small f-fix">' + icon('arrow') + '<span>' + esc(f.fix) + '</span></div>' +
            '<div class="f-bottom"><span class="small muted">품 ' + EFFORT[f.effort] + '</span><span class="badge b-' + f.status + '">' + STATUS[f.status] + '</span>' +
              (f.ack ? '<span class="ack-mark">' + icon('check') + '대표 확인</span>' : '') + '<span class="spacer"></span>' + fAction(f) + '</div></div>';
        }).join('') + '</div>'
        : '<div class="card">' + empty('조건에 맞는 발견사항이 없어요. 필터를 바꿔 보세요.') + '</div>') +
      '<p class="small muted" style="margin-top:12px">※ 실제 소스는 NDA 체결 뒤 받습니다. 위 항목은 AI 도구로 만든 서비스에서 자주 나오는 문제를 바탕으로 한 가상 예시입니다.</p>';
  }
  function fAction(f) {
    if (isPartner()) return '<button class="btn sm" data-edit="' + f.id + '">' + icon('edit') + '수정</button>';
    return f.ack
      ? '<button class="btn sm acked" data-ack="' + f.id + '" title="누르면 확인 표시를 취소합니다">' + icon('check') + '확인함</button>'
      : '<button class="btn sm ack" data-ack="' + f.id + '">확인했어요</button>';
  }
  function chip(group, val, label) { return '<button class="chip ' + (fFilter[group] === val ? 'on' : '') + '" data-chip-' + group + '="' + val + '">' + esc(label) + '</button>'; }
  R('findings').bind = function () {
    $$('[data-chip-sev]').forEach(function (b) { b.onclick = function () { fFilter.sev = b.dataset.chipSev; rerender(); R('findings').bind(); }; });
    var sel = $('#areaSel'); if (sel) sel.onchange = function () { fFilter.area = sel.value; rerender(); R('findings').bind(); };
    var add = $('#addFinding'); if (add) add.onclick = function () { findingModal(null); };
    $$('[data-edit]').forEach(function (b) { b.onclick = function () { findingModal(S.findings.filter(function (f) { return f.id === b.dataset.edit; })[0]); }; });
    $$('[data-ack]').forEach(function (b) {
      b.onclick = function () {
        var f = S.findings.filter(function (x) { return x.id === b.dataset.ack; })[0];
        f.ack = !f.ack; save(); rerender(); R('findings').bind();
        toast(f.ack ? '확인 표시를 남겼어요' : '확인 표시를 취소했어요');
      };
    });
  };
  function findingModal(f) {
    var isNew = !f;
    f = f || { area: '구조', severity: 'mid', title: '', detail: '', fix: '', effort: 'S', status: 'open' };
    function opts(map, cur) { return Object.keys(map).map(function (k) { return '<option value="' + k + '" ' + (k === cur ? 'selected' : '') + '>' + map[k] + '</option>'; }).join(''); }
    var areas = ['구조', '보안', '개인정보', 'OS', '안정성', '채점', '데이터', '성능', '운영', '사용성'];
    openModal('<h2>' + (isNew ? '발견사항 추가' : '발견사항 수정') + '</h2>' +
      '<form id="fForm">' +
      '<label class="f"><span>제목 (한 줄로)</span><input type="text" name="title" value="' + esc(f.title) + '" required placeholder="예: 로그인 후 새로고침하면 기록이 사라짐"></label>' +
      '<div class="grid g3" style="gap:12px"><label class="f"><span>영역</span><select name="area">' + areas.map(function (a) { return '<option ' + (a === f.area ? 'selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' +
      '<label class="f"><span>급한 정도</span><select name="severity">' + opts(SEV, f.severity) + '</select></label>' +
      '<label class="f"><span>상태</span><select name="status">' + opts(STATUS, f.status) + '</select></label></div>' +
      '<label class="f"><span>왜 문제인가요</span><textarea name="detail">' + esc(f.detail) + '</textarea></label>' +
      '<label class="f"><span>어떻게 고치나요</span><input type="text" name="fix" value="' + esc(f.fix) + '"></label>' +
      '<label class="f"><span>고치는 품</span><select name="effort">' + opts(EFFORT, f.effort) + '</select></label>' +
      '<div class="actions">' + (isNew ? '' : '<button type="button" class="btn danger" id="delF" style="margin-right:auto">' + icon('trash') + '삭제</button>') +
      '<button type="button" class="btn" data-close>취소</button><button class="btn primary" id="fSave">저장</button></div></form>');
    var form = $('#fForm'), el = form.elements;
    function sync() { $('#fSave').disabled = !el.title.value.trim(); }
    el.title.addEventListener('input', sync); sync();
    form.onsubmit = function (e) {
      e.preventDefault();
      var d = { title: el.title.value.trim(), area: el.area.value, severity: el.severity.value, status: el.status.value, detail: el.detail.value.trim(), fix: el.fix.value.trim(), effort: el.effort.value };
      if (isNew) { d.id = uid('f'); d.ack = false; S.findings.unshift(d); } else { Object.assign(f, d); }
      save(); closeModal(); rerender(); R('findings').bind();
      toast(isNew ? '발견사항을 추가했어요' : '수정 내용을 저장했어요');
    };
    var del = $('#delF');
    if (del) del.onclick = function () {
      if (!confirm('이 발견사항을 삭제할까요?')) return;
      S.findings = S.findings.filter(function (x) { return x !== f; });
      save(); closeModal(); rerender(); R('findings').bind(); toast('삭제했어요');
    };
  }

  /* ---------- OS ---------- */
  function renderOS() {
    return head('기기·OS별 동작 점검', '실제 기기에서 마이크부터 보상까지 직접 눌러 본 결과입니다.' + (isPartner() ? ' 상태 버튼을 누르면 바뀝니다.' : '')) +
      readonlyNote() +
      '<div class="grid g4 keep2" style="margin-bottom:8px">' + CELL_ORDER.map(function (s) { return stat(CELL[s], osCount(s) + '<small>곳</small>'); }).join('') + '</div>' +
      '<p class="small muted" style="margin-bottom:16px">"곳"은 기기 하나 × 기능 하나를 뜻합니다. 예: 아이폰에서 마이크 권한이 안 되면 1곳. 전체 ' + S.osRows.length + '개 기기 × ' + S.osCols.length + '개 기능 = ' + (S.osRows.length * S.osCols.length) + '곳을 점검합니다.</p>' +
      '<div class="card"><div class="row between" style="margin-bottom:12px"><h2 style="margin:0">점검표</h2><div class="legend">' + CELL_ORDER.map(function (s) { return '<span class="badge b-' + s + '">' + CELL[s] + '</span>'; }).join('') + '</div></div>' +
      '<div class="table-wrap"><table class="table resp"><thead><tr><th>기기 · 브라우저</th>' + S.osCols.map(function (c) { return '<th>' + esc(c.name) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      S.osRows.map(function (r) {
        return '<tr><td data-label="기기" class="full"><b>' + esc(r.name) + '</b> <span class="badge">' + esc(r.kind) + '</span></td>' +
          S.osCols.map(function (c) {
            var k = r.id + '|' + c.id, st = S.osCells[k] || 'na';
            return '<td data-label="' + esc(c.name) + '"><button class="cell-btn b-' + st + '" data-cell="' + k + '"' + (isPartner() ? '' : ' disabled') + ' aria-label="' + esc(r.name + ' ' + c.name + ': ' + CELL[st]) + '">' + CELL[st] + '</button></td>';
          }).join('') + '</tr>';
      }).join('') + '</tbody></table></div></div>' +
      '<div class="grid g2" style="margin-top:16px">' +
        '<div class="card"><h2>' + icon('alert') + ' 왜 아이폰·앱 내 브라우저에서 안 되나요</h2><p class="small">지금 쓰는 브라우저 내장 음성 인식은 기기마다 지원 범위가 다릅니다. 특히 카카오톡처럼 앱 안에서 열리는 브라우저는 마이크 자체를 막는 경우가 많습니다. 링크를 공유받은 보호자 대부분이 이 경로로 들어오기 때문에 "가끔 안 돼요"의 가장 흔한 원인입니다.</p></div>' +
        '<div class="card"><h2>권장 조치</h2><ul class="small" style="margin:0;padding-left:18px"><li>앱 내 브라우저로 열리면 "기본 브라우저로 열기" 안내를 먼저 띄우기</li><li>마이크 권한은 "말하기 시작" 버튼을 누른 순간 요청</li><li>음성 인식을 서버 경유 외부 서비스로 옮기면 기기 차이가 거의 사라짐 → <a href="#/voice">음성 AI · 채점</a></li></ul></div>' +
      '</div>';
  }
  R('os').bind = function () {
    $$('[data-cell]').forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.cell, cur = S.osCells[k] || 'na';
        S.osCells[k] = CELL_ORDER[(CELL_ORDER.indexOf(cur) + 1) % CELL_ORDER.length];
        save(); rerender(); R('os').bind(); toast('"' + CELL[S.osCells[k]] + '"(으)로 저장했어요');
      };
    });
  };

  /* ---------- 음성 + 채점 실습 ---------- */
  var lab = { sentence: 2, heard: "I am going to the park.", mode: 'smart' };
  function dots(n) { var s = '<span class="dots">'; for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>'; return s + '</span>'; }
  function norm(t, smart) {
    var s = String(t).toLowerCase().replace(/[’']/g, "'");
    if (smart) {
      s = s.replace(/\bi'm\b/g, 'i am').replace(/\bdon't\b/g, 'do not').replace(/\bit's\b/g, 'it is').replace(/\bcan't\b/g, 'can not').replace(/\bcannot\b/g, 'can not').replace(/\bcolour\b/g, 'color').replace(/\bwhat's\b/g, 'what is');
    }
    return s.replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
  }
  function score(target, heard, smart) {
    // 채점은 정규화한 단어로 하되, 칩에는 원문 표기(대소문자·축약형)를 그대로 보여 준다
    var a = [], owner = [], shown = [];
    String(target).split(/\s+/).forEach(function (tok) {
      var parts = norm(tok, smart);
      if (!parts.length) return;
      shown.push(tok.replace(/[^A-Za-z'’]/g, ''));
      parts.forEach(function (p) { a.push(p); owner.push(shown.length - 1); });
    });
    var b = norm(heard, smart);
    // 최장 공통 부분열로 단어 단위 일치 판정
    var m = a.length, n = b.length, dp = [];
    for (var i = 0; i <= m; i++) { dp.push(new Array(n + 1).fill(0)); }
    for (i = m - 1; i >= 0; i--) for (var j = n - 1; j >= 0; j--) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    var hit = [], x = 0, y = 0;
    while (x < m && y < n) { if (a[x] === b[y]) { hit[x] = true; x++; y++; } else if (dp[x + 1][y] >= dp[x][y + 1]) x++; else y++; }
    var matched = hit.filter(Boolean).length;
    var extra = Math.max(0, n - matched);
    var sc = m ? Math.max(0, Math.round((matched - extra * 0.5) / m * 100)) : 0;
    var words = shown.map(function (w) { return { w: w, hit: true }; });
    a.forEach(function (w, k) { if (!hit[k]) words[owner[k]].hit = false; });
    return { words: words, score: sc, stars: sc >= 90 ? 3 : sc >= 70 ? 2 : sc >= 40 ? 1 : 0 };
  }
  function starRow(n) { var s = '<div class="stars">'; for (var i = 0; i < 3; i++) s += '<svg viewBox="0 0 24 24" fill="' + (i < n ? '#e3a43c' : '#e5e8e4') + '"><path d="' + ICONS.star.match(/d="([^"]+)"/)[1] + '"/></svg>'; return s + '</div>'; }
  function renderVoice() {
    var target = S.practice[lab.sentence];
    var r = score(target, lab.heard, lab.mode === 'smart');
    var strict = score(target, lab.heard, false);
    return head('외부 AI 음성 서비스 연계 의견', '"원어민에 가까운 표현"을 지원하려면 어떤 종류의 서비스가 맞는지 비교합니다. (특정 업체가 아닌 유형별 비교)') +
      readonlyNote() +
      '<div class="grid g2">' + S.voice.map(function (v) {
        var pick = S.voiceChoice === v.id;
        return '<div class="card vcard ' + (pick ? 'pick' : '') + '"><div class="row between"><h3>' + esc(v.name) + '</h3>' + (pick ? '<span class="badge b-confirmed">' + icon('check') + '권장안</span>' : '<span class="badge">' + esc(v.type) + '</span>') + '</div>' +
          '<dl class="kv"><dt>인식 정확도</dt><dd>' + dots(v.accuracy) + '</dd><dt>아이 목소리</dt><dd>' + dots(v.kid) + '</dd><dt>발음 점수</dt><dd>' + dots(v.pron) + '</dd><dt>아이폰 지원</dt><dd>' + dots(v.ios) + '</dd><dt>비용</dt><dd>' + esc(v.cost) + '</dd><dt>연결 작업량</dt><dd>' + esc(v.effort) + '</dd></dl>' +
          '<p class="small"><b style="color:var(--ok)">좋은 점</b> ' + esc(v.good) + '</p><p class="small" style="margin-top:4px"><b style="color:var(--bad)">한계</b> ' + esc(v.bad) + '</p>' +
          (isPartner() ? '<div class="vcard-foot">' + (pick
            ? '<button class="btn sm" data-unpick="' + v.id + '">권장안 해제</button>'
            : '<button class="btn sm" data-pick="' + v.id + '">권장안으로 지정</button>') + '</div>' : '') +
        '</div>';
      }).join('') + '</div>' +

      '<div class="card" style="margin-top:24px"><h2>' + icon('mic') + ' 채점 실습 — 지금 방식과 개선 방식 비교</h2>' +
        '<p class="card-sub">실제 녹음은 하지 않습니다. 아래에서 "아이가 이렇게 말했을 때 인식된 글자"를 고르거나 직접 입력하면, 단어 단위로 채점합니다.</p>' +
        '<div class="grid g2"><div>' +
          '<label class="f"><span>연습 문장</span><select id="labSentence">' + S.practice.map(function (s, i) { return '<option value="' + i + '" ' + (i === lab.sentence ? 'selected' : '') + '>' + esc(s) + '</option>'; }).join('') + '</select></label>' +
          '<label class="f"><span>인식된 말 (직접 고쳐 보세요)</span><input type="text" id="labHeard" value="' + esc(lab.heard) + '"></label>' +
          (lab.sentence === 2 ? '<div class="chips" style="margin-bottom:12px">' + S.heardPresets.map(function (p) { return '<button class="chip ' + (p.heard === lab.heard ? 'on' : '') + '" data-heard="' + esc(p.heard) + '">' + esc(p.label) + '</button>'; }).join('') + '</div>' : '') +
          '<div class="chips" role="group" aria-label="채점 방식"><button class="chip ' + (lab.mode === 'strict' ? 'on' : '') + '" data-mode="strict">지금 방식 (철자 완전일치)</button><button class="chip ' + (lab.mode === 'smart' ? 'on' : '') + '" data-mode="smart">개선 방식 (축약형·표기 차이 허용)</button></div>' +
          '<div class="row" style="margin-top:16px"><button class="btn" id="labRun">채점하기</button><button class="btn primary" id="labSave">' + icon('check') + '이 결과 기록하기</button></div>' +
        '</div><div>' +
          '<div class="lab-sentence">' + esc(target) + '</div>' +
          '<div class="words">' + r.words.map(function (w) { return '<span class="word ' + (w.hit ? 'hit' : 'miss') + '">' + esc(w.w) + '</span>'; }).join('') + '</div>' +
          '<div class="score-big">' + r.score + '<small style="font-size:16px">점</small></div>' + starRow(r.stars) +
          (lab.mode === 'smart' && strict.score !== r.score ? '<p class="small muted" style="text-align:center;margin-top:8px">지금 방식이었다면 ' + strict.score + '점 — 맞게 말하고도 별을 못 받았을 거예요.</p>' : '') +
        '</div></div>' +
        '<h3 style="margin-top:24px">실습 기록</h3>' +
        (S.labHistory.length ? '<div class="table-wrap" style="margin-top:8px"><table class="table resp"><thead><tr><th>시각</th><th>문장</th><th>인식된 말</th><th>방식</th><th>점수</th></tr></thead><tbody>' +
          S.labHistory.slice(0, 8).map(function (h) { return '<tr><td data-label="시각" class="small">' + esc(h.at) + '</td><td data-label="문장">' + esc(h.sentence) + '</td><td data-label="인식된 말">' + esc(h.heard) + '</td><td data-label="방식"><span class="badge">' + (h.mode === 'smart' ? '개선' : '지금') + '</span></td><td data-label="점수"><b>' + h.score + '</b></td></tr>'; }).join('') +
          '</tbody></table></div>' : empty('아직 기록이 없어요. 위에서 "이 결과 기록하기"를 눌러 보세요.')) +
        '<p class="small muted" style="margin-top:12px">발음 평가 전용 서비스를 연결하면 단어 일치뿐 아니라 소리(음소)·억양·속도 점수까지 받을 수 있어, 별 보상을 "얼마나 원어민에 가까운가" 기준으로 바꿀 수 있습니다.</p>' +
      '</div>';
  }
  R('voice').bind = function () {
    $$('[data-pick]').forEach(function (b) { b.onclick = function () { S.voiceChoice = b.dataset.pick; save(); rerender(); R('voice').bind(); toast('권장안을 바꿨어요. 리포트에도 반영됩니다'); }; });
    $$('[data-unpick]').forEach(function (b) { b.onclick = function () { S.voiceChoice = ''; save(); rerender(); R('voice').bind(); toast('권장안을 해제했어요. 리포트에는 "미정"으로 표시됩니다'); }; });
    var s = $('#labSentence'); s.onchange = function () { lab.sentence = +s.value; lab.heard = S.practice[lab.sentence]; rerender(); R('voice').bind(); };
    var h = $('#labHeard');
    h.oninput = function () { lab.heard = h.value; };
    h.onkeydown = function (e) { if (e.key === 'Enter') { rerender(); R('voice').bind(); } };
    $('#labRun').onclick = function () { rerender(); R('voice').bind(); };
    $$('[data-heard]').forEach(function (b) { b.onclick = function () { lab.heard = b.dataset.heard; rerender(); R('voice').bind(); }; });
    $$('[data-mode]').forEach(function (b) { b.onclick = function () { lab.mode = b.dataset.mode; rerender(); R('voice').bind(); }; });
    $('#labSave').onclick = function () {
      lab.heard = $('#labHeard').value;
      var target = S.practice[lab.sentence], r = score(target, lab.heard, lab.mode === 'smart');
      S.labHistory.unshift({ at: now(), sentence: target, heard: lab.heard, mode: lab.mode, score: r.score });
      save(); rerender(); R('voice').bind(); toast('실습 결과를 기록했어요');
    };
  };

  /* ---------- 판단 매트릭스 ---------- */
  function renderDecision() {
    var v = decisionScore(), vd = verdict(v);
    return head('이어서 개발할까, 새로 개발할까', '항목마다 "지금 코드를 살리기 쉬운 정도"를 1~5점으로 매기고, 중요도를 곱해 평균을 냅니다.') +
      readonlyNote() +
      '<div class="grid g2"><div class="card"><h2>판단 기준</h2>' +
        S.criteria.map(function (c) {
          return '<div class="crit"><div class="row between"><b>' + esc(c.name) + '</b><span class="small muted" id="contrib-' + c.id + '">' + c.score + '점 × 중요도 ' + c.weight + ' = ' + (c.score * c.weight) + '</span></div><div class="small muted">' + esc(c.desc) + '</div>' +
            '<div class="crit-grid"><div><input type="range" min="1" max="5" step="1" value="' + c.score + '" data-crit="' + c.id + '"' + (isPartner() ? '' : ' disabled') + ' aria-label="' + esc(c.name) + ' 점수"><div class="scale-hint"><span>1 새로 짓는 게 낫다</span><span>살리기 쉽다 5</span></div></div>' +
            '<output class="crit-score" id="score-' + c.id + '">' + c.score + '<small>/5</small></output>' +
            '<select data-weight="' + c.id + '"' + (isPartner() ? '' : ' disabled') + ' aria-label="' + esc(c.name) + ' 중요도"><option value="1" ' + (c.weight === 1 ? 'selected' : '') + '>중요도 1 · 낮음</option><option value="2" ' + (c.weight === 2 ? 'selected' : '') + '>중요도 2 · 보통</option><option value="3" ' + (c.weight === 3 ? 'selected' : '') + '>중요도 3 · 높음</option></select></div></div>';
        }).join('') +
      '</div><div class="stack">' +
        '<div class="card verdict" id="verdictCard"><h2>결론</h2><p class="muted small">가중 평균 <b id="vScore">' + v.toFixed(2) + '</b> / 5</p><p class="calc small" id="vCalc">' + calcText() + '</p><h3 style="font-size:22px;margin:8px 0" id="vTitle">' + esc(vd.title) + '</h3><p id="vDesc">' + esc(vd.desc) + '</p>' +
          '<div class="gauge"><span class="pin" id="vPin" style="left:' + ((v - 1) / 4 * 100) + '%"></span></div><div class="gauge-labels"><span>새로 개발 (2.5 이하)</span><span>핵심만 다시</span><span>이어서 (3.5 이상)</span></div></div>' +
        '<div class="card"><h2>판단 기준을 이렇게 봅니다</h2><ul class="small" style="margin:0;padding-left:18px">' +
          '<li><b>잘 도는 흐름은 자산입니다.</b> 아이들이 실제로 쓰고 있다는 건 화면 흐름이 검증됐다는 뜻입니다.</li>' +
          '<li><b>디자인과 코드는 따로 판단합니다.</b> 코드를 새로 짓더라도 그림·화면은 대부분 살릴 수 있습니다.</li>' +
          '<li><b>유료 기능을 붙일 자리가 있는지</b>가 가장 큰 갈림길입니다. 로그인·결제·서버 저장이 들어갈 틈이 없으면 고칠수록 비용이 커집니다.</li>' +
          '<li><b>AI로 만든 코드라서 버린다</b>는 판단은 하지 않습니다. 기준은 오직 앞으로 드는 비용입니다.</li>' +
        '</ul></div>' +
      '</div></div>';
  }
  // 가중 평균을 손으로 따라갈 수 있게 계산식을 그대로 보여 준다
  function calcText() {
    var w = 0, t = 0;
    S.criteria.forEach(function (c) { w += c.weight; t += c.weight * c.score; });
    return '(점수 × 중요도)의 합 ' + t + ' ÷ 중요도 합 ' + w + ' = ' + (w ? (t / w).toFixed(2) : '-');
  }
  function updateVerdict(c) {
    var v = decisionScore(), vd = verdict(v);
    if (c) {
      $('#score-' + c.id).innerHTML = c.score + '<small>/5</small>';
      $('#contrib-' + c.id).textContent = c.score + '점 × 중요도 ' + c.weight + ' = ' + (c.score * c.weight);
    }
    $('#vCalc').textContent = calcText();
    $('#vScore').textContent = v.toFixed(2); $('#vTitle').textContent = vd.title; $('#vDesc').textContent = vd.desc; $('#vPin').style.left = ((v - 1) / 4 * 100) + '%';
  }
  R('decision').bind = function () {
    $$('[data-crit]').forEach(function (el) {
      var c = S.criteria.filter(function (x) { return x.id === el.dataset.crit; })[0];
      el.oninput = function () { c.score = +el.value; updateVerdict(c); };
      el.onchange = function () { save(); toast(c.name + ' ' + c.score + '점으로 저장했어요'); };
    });
    $$('[data-weight]').forEach(function (el) {
      var c = S.criteria.filter(function (x) { return x.id === el.dataset.weight; })[0];
      el.onchange = function () { c.weight = +el.value; save(); rerender(); R('decision').bind(); toast('중요도를 저장했어요'); };
    });
  };

  /* ---------- 유료 전환 ---------- */
  function renderPaid() {
    var groups = [];
    S.paid.forEach(function (p) { if (groups.indexOf(p.group) < 0) groups.push(p.group); });
    var must = S.paid.filter(function (p) { return p.priority === '필수'; });
    return head('유료 서비스 전환 준비', '돈을 받기 전에 반드시 갖춰야 할 것과, 있으면 좋은 것을 나눴습니다.') +
      readonlyNote() +
      '<div class="grid g3" style="margin-bottom:16px">' + stat('전체 준비율', pct(S.paid) + '<small>%</small>', pct(S.paid)) + stat('필수 항목 준비', must.filter(function (p) { return p.done; }).length + '<small> / ' + must.length + '</small>', pct(must)) + stat('남은 필수 항목', must.filter(function (p) { return !p.done; }).length + '<small>건</small>') + '</div>' +
      '<div class="grid g2">' + groups.map(function (g) {
        return '<div class="card"><h2>' + esc(g) + '</h2>' + S.paid.filter(function (p) { return p.group === g; }).map(function (p) {
          return '<label class="check ' + (p.done ? 'done' : '') + '"><input type="checkbox" data-paid="' + p.id + '" ' + (p.done ? 'checked' : '') + (isPartner() ? '' : ' disabled') + '><span style="flex:1"><span class="t">' + esc(p.title) + '</span>' + doneBadge(p.done, '준비됨') + '<br><span class="d">' + esc(p.desc) + '</span></span><span class="badge ' + (p.priority === '필수' ? 'b-high' : p.priority === '권장' ? 'b-mid' : '') + '">' + esc(p.priority) + '</span></label>';
        }).join('') + '</div>';
      }).join('') + '</div>' +
      '<p class="small muted" style="margin-top:12px">※ 아동 개인정보 관련 항목은 법률 자문을 대신하지 않습니다. 실제 적용 전 전문가 확인을 권합니다.</p>';
  }
  R('paid').bind = function () {
    $$('[data-paid]').forEach(function (el) {
      el.onchange = function () {
        var p = S.paid.filter(function (x) { return x.id === el.dataset.paid; })[0];
        p.done = el.checked; save(); rerender(); R('paid').bind(); toast(p.done ? '준비 완료로 표시했어요' : '준비 표시를 해제했어요');
      };
    });
  };

  /* ---------- 진행 가이드 ---------- */
  function renderRoadmap() {
    var vd = verdict(decisionScore());
    var voice = S.voice.filter(function (v) { return v.id === S.voiceChoice; })[0];
    return head('이후 개발 진행 가이드', '진단 결론을 바탕으로, 다른 개발자에게 그대로 넘겨도 되는 순서로 정리했습니다.') +
      '<div class="card verdict" style="margin-bottom:16px"><div class="row between"><div><div class="small muted">현재 결론</div><b style="font-size:17px">' + esc(vd.title) + '</b></div><div><div class="small muted">음성 서비스 권장안</div><b>' + esc(voice ? voice.name : '미정') + '</b></div><a class="btn" href="#/decision">결론 근거</a></div></div>' +
      '<div class="grid g2">' + S.roadmap.map(function (r) {
        return '<div class="card"><div class="phase"><div class="row between"><span class="badge b-confirmed">' + esc(r.phase) + '</span><span class="small muted">규모 ' + esc(r.size) + '</span></div><h3 style="margin-top:8px;font-size:17px">' + esc(r.title) + '</h3>' +
          '<div class="phase-meta"><span><small>기간</small><b>' + esc(r.weeks) + '</b></span><span><small>대략 금액</small><b>' + won(r.cost) + '</b></span></div>' +
          '<ul>' + r.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' + (r.note ? '<p class="small muted" style="margin-top:8px">※ ' + esc(r.note) + '</p>' : '') + '</div></div>';
      }).join('') + '</div>' +
      roadmapTotal() +
      '<div class="card" style="margin-top:16px"><h2>비용을 가늠하는 법</h2><p class="small">단계마다 규모(S·M·L), 기간, 대략 금액을 붙였습니다. 금액은 개발자 1명이 맡는 기준의 범위이며 부가세는 별도입니다. 실제 금액은 소스를 확인한 뒤 달라질 수 있습니다. 다른 개발사에 견적을 받으실 때 이 표를 그대로 보여 주시면, 업체마다 범위를 다르게 잡아 견적이 들쭉날쭉해지는 일을 줄일 수 있습니다. <b>1단계만 먼저 맡겨</b> 결과를 보고 다음 단계를 정하는 것도 방법입니다.</p></div>';
  }
  function won(c) { return c ? c[0].toLocaleString() + '~' + c[1].toLocaleString() + '만 원' : '-'; }
  function roadmapSum() {
    var t = { wMin: 0, wMax: 0, cMin: 0, cMax: 0 };
    S.roadmap.forEach(function (r) { t.wMin += r.wMin || 0; t.wMax += r.wMax || 0; if (r.cost) { t.cMin += r.cost[0]; t.cMax += r.cost[1]; } });
    return t;
  }
  function roadmapTotal() {
    var t = roadmapSum();
    return '<div class="card total-card" style="margin-top:16px"><div class="table-wrap"><table class="table resp"><thead><tr><th>단계</th><th>기간</th><th>규모</th><th style="text-align:right">대략 금액</th></tr></thead><tbody>' +
      S.roadmap.map(function (r) { return '<tr><td data-label="단계"><b>' + esc(r.phase) + '</b> ' + esc(r.title) + '</td><td data-label="기간">' + esc(r.weeks) + '</td><td data-label="규모">' + esc(r.size) + '</td><td data-label="대략 금액" class="num">' + won(r.cost) + '</td></tr>'; }).join('') +
      '<tr class="sum"><td data-label="합계"><b>1~' + S.roadmap.length + '단계 합계</b></td><td data-label="전체 기간"><b>약 ' + t.wMin + '~' + t.wMax + '주</b></td><td data-label="규모">—</td><td data-label="전체 금액" class="num"><b>약 ' + won([t.cMin, t.cMax]) + '</b></td></tr>' +
      '</tbody></table></div><p class="small muted" style="margin-top:8px">단계를 이어서 진행할 때 기준입니다. 외부 서비스 사용료·결제 수수료는 포함하지 않았습니다.</p></div>';
  }

  /* ---------- NDA ---------- */
  function renderNDA() {
    return head('소스코드·디자인 보안(NDA) 대응', '아이디어와 그림이 쉽게 복제될 수 있다는 걱정에 대한 구체적인 약속입니다.') +
      readonlyNote() +
      '<div class="grid g2"><div class="card"><div class="row between"><h2 style="margin:0">' + icon('lock') + ' 보안 약속 체크리스트</h2><span class="badge b-confirmed">' + pct(S.nda) + '% 이행</span></div><div class="bar" style="margin:12px 0"><i style="width:' + pct(S.nda) + '%"></i></div>' +
        S.nda.map(function (n) {
          return '<label class="check ' + (n.done ? 'done' : '') + '"><input type="checkbox" data-nda="' + n.id + '" ' + (n.done ? 'checked' : '') + (isPartner() ? '' : ' disabled') + '><span style="flex:1"><span class="t">' + esc(n.title) + '</span>' + doneBadge(n.done, '이행됨') + '<br><span class="d">' + esc(n.desc) + '</span></span></label>';
        }).join('') +
      '</div><div class="stack">' +
        '<div class="card"><h2>진행 순서</h2><ol class="small" style="margin:0;padding-left:18px"><li>파트너 확정</li><li>NDA 체결 (대표님 양식 또는 표준 양식)</li><li>비공개 저장소로 소스 공유</li><li>하루 진단</li><li>결과 공유 → 사본 파기 → 파기 확인서 전달</li></ol></div>' +
        '<div class="card"><h2>리포트에 들어가는 것 / 안 들어가는 것</h2><dl class="kv"><dt>들어감</dt><dd>문제 위치(파일·줄 번호), 고치는 방법, 짧은 코드 일부</dd><dt>안 들어감</dt><dd>캐릭터·그림 원본, 전체 소스, 문장 콘텐츠 원문</dd></dl></div>' +
      '</div></div>';
  }
  R('nda').bind = function () {
    $$('[data-nda]').forEach(function (el) {
      el.onchange = function () {
        var n = S.nda.filter(function (x) { return x.id === el.dataset.nda; })[0];
        n.done = el.checked; save(); rerender(); R('nda').bind(); toast(n.done ? '이행 완료로 저장했어요' : '이행 표시를 해제했어요');
      };
    });
  };

  /* ---------- 최종 리포트 + 질문 ---------- */
  function renderReport() {
    var v = decisionScore(), vd = verdict(v);
    var high = S.findings.filter(function (f) { return f.severity === 'high'; });
    var voice = S.voice.filter(function (x) { return x.id === S.voiceChoice; })[0];
    function rowsWith(st) { return S.osRows.filter(function (r) { return S.osCols.some(function (c) { return S.osCells[r.id + '|' + c.id] === st; }); }); }
    // 환경마다 해당 상태인 기능을 괄호로 붙인다 — 예: 맥 · 사파리(음성 인식)
    function envList(rows, st) {
      return rows.map(function (r) {
        var cols = S.osCols.filter(function (c) { return S.osCells[r.id + '|' + c.id] === st; }).map(function (c) { return c.name; });
        return esc(r.name) + '<span class="muted">(' + esc(cols.join(', ')) + ')</span>';
      }).join(', ');
    }
    var failRows = rowsWith('fail'), warnRows = rowsWith('warn');
    var mustLeft = S.paid.filter(function (p) { return p.priority === '필수' && !p.done; });
    var unanswered = S.questions.filter(function (q) { return !q.answer; }).length;
    return head('최종 리포트 · 질문', '다른 화면에서 저장한 내용이 이 요약에 자동으로 모입니다.', '<button class="btn" onclick="window.print()">' + icon('doc') + '인쇄 / PDF 저장</button>') +
      '<div class="grid g2"><div class="card report">' +
        '<h3>1. 결론</h3><p><b>' + esc(vd.title) + '</b> (가중 평균 ' + v.toFixed(2) + ' / 5). ' + esc(vd.desc) + '</p>' +
        '<h3>2. 먼저 고쳐야 할 문제 (' + high.length + '건)</h3>' + (high.length ? '<ul>' + high.map(function (f) { return '<li>' + esc(f.title) + ' <span class="badge b-' + f.status + '">' + STATUS[f.status] + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">시급한 문제가 없습니다.</p>') +
        '<h3>3. 기기별 동작</h3>' + (failRows.length || warnRows.length ? '<ul>' +
          (failRows.length ? '<li><span class="badge b-fail">안 됨 ' + osCount('fail') + '곳</span> ' + envList(failRows, 'fail') + '</li>' : '') +
          (warnRows.length ? '<li><span class="badge b-warn">불안정 ' + osCount('warn') + '곳</span> ' + envList(warnRows, 'warn') + '</li>' : '') +
          '</ul>' : '<p>점검한 모든 환경에서 주요 기능이 동작합니다.</p>') +
        '<h3>4. 외부 음성 서비스</h3><p>' + (voice ? '<b>' + esc(voice.name) + '</b> — ' + esc(voice.good) : '<span class="muted">권장안 미정 — <a href="#/voice">음성 AI · 채점</a>에서 지정합니다.</span>') + '</p>' +
        '<h3>5. 유료 전환 전 남은 필수 항목 (' + mustLeft.length + '건)</h3>' + (mustLeft.length ? '<ul>' + mustLeft.map(function (p) { return '<li>' + esc(p.title) + '</li>'; }).join('') + '</ul>' : '<p>필수 항목 준비가 끝났습니다.</p>') +
        '<h3>6. 다음 단계</h3><ul>' + S.roadmap.map(function (r) { return '<li>' + esc(r.phase + ' ' + r.title + ' (' + r.weeks + ' · ' + won(r.cost) + ')') + '</li>'; }).join('') + '</ul>' +
          (function () { var t = roadmapSum(); return '<p class="small" style="margin-top:6px"><b>전체 약 ' + t.wMin + '~' + t.wMax + '주 · 약 ' + won([t.cMin, t.cMax]) + '</b> <span class="muted">(부가세·외부 서비스 사용료 별도)</span></p>'; })() +
      '</div><div class="card"><div class="row between"><h2 style="margin:0">대표님 질문</h2>' + (unanswered ? '<span class="badge b-open">답변 대기 ' + unanswered + '</span>' : '<span class="badge b-ok">모두 답변됨</span>') + '</div>' +
        (!isPartner() ? '<form id="qForm" style="margin:16px 0"><label class="f"><span>궁금한 점을 남겨 주세요</span><textarea name="q" placeholder="예: 1단계만 먼저 하면 아이폰 문제는 해결되나요?"></textarea></label><button class="btn primary" id="qSend" disabled>질문 남기기</button></form>' : '<p class="small muted" style="margin:8px 0 16px">대표님 보기로 바꾸면 질문을 남길 수 있어요.</p>') +
        (S.questions.length ? S.questions.map(function (q) {
          return '<div class="qa"><div class="small muted">' + esc(q.at) + '</div><div class="q">Q. ' + esc(q.text) + '</div>' +
            (q.answer ? '<div class="a">A. ' + esc(q.answer) + '</div>'
              : (isPartner() ? '<form class="aForm" data-q="' + q.id + '" style="margin-top:8px"><textarea name="a" placeholder="쉬운 말로 답변을 적어 주세요"></textarea><div class="row" style="margin-top:8px"><button class="btn primary sm">답변 저장</button></div></form>' : '<div class="a wait">담당자가 답변을 준비하고 있어요.</div>')) + '</div>';
        }).join('') : empty('아직 질문이 없어요.')) +
      '</div></div>';
  }
  R('report').bind = function () {
    var f = $('#qForm');
    if (f) {
      var qf = f.elements.q;
      qf.oninput = function () { $('#qSend').disabled = !qf.value.trim(); };
      f.onsubmit = function (e) {
        e.preventDefault();
        if (!qf.value.trim()) return;
        S.questions.push({ id: uid('q'), from: 'owner', text: qf.value.trim(), answer: '', at: now() });
        save(); rerender(); R('report').bind(); toast('질문을 남겼어요. 담당자 화면에 표시됩니다');
      };
    }
    $$('.aForm').forEach(function (af) {
      af.onsubmit = function (e) {
        e.preventDefault();
        var txt = af.elements.a.value.trim(); if (!txt) { toast('답변 내용을 입력해 주세요'); return; }
        S.questions.filter(function (q) { return q.id === af.dataset.q; })[0].answer = txt;
        save(); rerender(); R('report').bind(); toast('답변을 저장했어요');
      };
    });
  };

  /* ---------- 모달 ---------- */
  function openModal(html) {
    closeModal();
    var bg = document.createElement('div');
    bg.className = 'modal-bg'; bg.id = 'modalBg';
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true">' + html + '</div>';
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.hasAttribute('data-close')) closeModal(); });
    document.body.appendChild(bg);
    var first = bg.querySelector('input,select,textarea'); if (first) first.focus();
  }
  function closeModal() { var m = document.getElementById('modalBg'); if (m) m.remove(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* ---------- 공통 바인딩 ---------- */
  $$('#roles button').forEach(function (b) {
    b.onclick = function () {
      role = b.dataset.role; localStorage.setItem(ROLE_KEY, role);
      var p = parseHash().path;
      location.hash = '#/' + p + '?role=' + role;
      toast(role === 'owner' ? '대표님 화면으로 바꿨어요' : '진단 담당자 화면으로 바꿨어요');
    };
  });
  document.getElementById('resetBtn').onclick = function () {
    if (!confirm('모든 변경 내용을 지우고 처음 상태로 되돌릴까요?')) return;
    S = clone(window.SEED); save(); fFilter = { sev: '', area: '' };
    route(); toast('데모를 처음 상태로 되돌렸어요');
  };

  // rerender 뒤에도 각 화면의 이벤트가 다시 걸리도록 route 에서 bind 호출
  window.addEventListener('hashchange', route);
  route();
})();
