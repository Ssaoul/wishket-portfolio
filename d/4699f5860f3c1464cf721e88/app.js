/* 음악학원 운영·교육 프로그램 — 제안용 정적 시안 (외부 요청 없음) */
(function () {
  'use strict';

  var KEY = 'music-academy-demo-v1';
  var ROLE_KEY = 'music-academy-demo-role';
  var TODAY = window.DEMO_TODAY;
  var AC_KEY = 'music-academy-demo-academy';
  var DEMO_ACADEMY = 'a1'; // 세 프로그램을 모두 구매한 시연 학원
  var LOCK_ACADEMY = 'a3'; // 운영 관리만 구매한 학원 — 미구매 잠김 화면 시연용
  var ACADEMY = localStorage.getItem(AC_KEY) || DEMO_ACADEMY; // 지금 보고 있는 학원
  var PARENT_OF = 's1';    // 학부모 보기 = 이서윤 보호자
  var REPORT_MONTHS = ['2026-09', '2026-10', '2026-11', '2026-12'];
  var PAY_MONTHS = ['2026-10', '2026-11', '2026-12'];
  var ROLES = { visitor: '방문자', director: '원장님', teacher: '선생님', parent: '학부모', admin: '본사 관리자' };
  var ROLE_HOME = { visitor: '#/store', director: '#/ops', teacher: '#/ops', parent: '#/parent', admin: '#/admin' };
  var ST_LABEL = { P: '출석', L: '지각', A: '결석' };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try { var s = localStorage.getItem(KEY); if (s) { var d = JSON.parse(s); if (d.version === window.SEED.version) return d; } } catch (e) { /* 손상 시 시드 */ }
    return clone(window.SEED);
  }
  var DB = load();
  var role = localStorage.getItem(ROLE_KEY) || 'director';
  if (!ROLES[role]) role = 'director';
  var ui = { selectedQ: [], lastPath: null };

  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { toast('브라우저 저장 공간에 저장하지 못했어요', 'danger'); } }

  // ───────── 공통 도우미
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function won(n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }
  function D(s) { return new Date(s + 'T00:00:00Z'); }
  function addDays(s, n) { var x = D(s); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function wd(s) { return WD[D(s).getUTCDay()]; }
  function fmtDate(s) { if (!s) return '-'; var p = s.split('-'); return (+p[1]) + '월 ' + (+p[2]) + '일 (' + wd(s) + ')'; }
  function fmtShort(s) { if (!s) return '-'; var p = s.split('-'); return (+p[1]) + '/' + (+p[2]); }
  function fmtMonth(m) { var p = m.split('-'); return p[0] + '년 ' + (+p[1]) + '월'; }
  function mLabel(m) { return (+m.split('-')[1]) + '월'; }
  function prevMonth(m) { var i = REPORT_MONTHS.indexOf(m); return i > 0 ? REPORT_MONTHS[i - 1] : null; }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1000); }

  function student(id) { return DB.students.filter(function (s) { return s.id === id; })[0]; }
  function teacher(id) { return DB.teachers.filter(function (t) { return t.id === id; })[0] || { name: '-' }; }
  // 선생님 표기는 모든 화면에서 같게: "김수진 원장" · "박지영 선생님"
  function tName(id) { var t = teacher(id); return t.title ? t.name + ' ' + t.title : t.name; }
  function question(id) { return DB.questions.filter(function (q) { return q.id === id; })[0]; }
  function qset(id) { return DB.quizSets.filter(function (q) { return q.id === id; })[0]; }
  function program(k) { return DB.programs.filter(function (p) { return p.key === k; })[0]; }
  function academy(id) { return DB.academies.filter(function (a) { return a.id === (id || ACADEMY); })[0]; }
  function lic(acId, key) { var a = academy(acId); return !!(a && a.licenses[key] && a.licenses[key].active); }
  function activeStudents() { return DB.students.filter(function (s) { return s.active; }); }
  function scheduled(date) {
    var w = wd(date);
    return activeStudents().filter(function (s) { return s.days.indexOf(w) >= 0 && s.joined <= date; })
      .sort(function (a, b) { return a.time < b.time ? -1 : 1; });
  }
  function attStats(sid, month) {
    var P = 0, L = 0, A = 0;
    Object.keys(DB.attendance).forEach(function (date) {
      if (month && date.slice(0, 7) !== month) return;
      var s = DB.attendance[date][sid];
      if (s === 'P') P++; else if (s === 'L') L++; else if (s === 'A') A++;
    });
    var total = P + L + A;
    return { P: P, L: L, A: A, total: total, rate: total ? Math.round((P + L) / total * 100) : null };
  }
  function theoryScore(sid, month) {
    var subs = DB.submissions.filter(function (x) { return x.studentId === sid && x.date.slice(0, 7) === month; });
    if (!subs.length) return null;
    return Math.round(subs.reduce(function (a, b) { return a + b.score; }, 0) / subs.length);
  }
  function getReport(sid, month) { return DB.reports.filter(function (r) { return r.studentId === sid && r.month === month; })[0]; }
  function submission(setId, sid) { return DB.submissions.filter(function (x) { return x.setId === setId && x.studentId === sid; })[0]; }
  function qAccuracy(qid) {
    var n = 0, ok = 0;
    DB.submissions.forEach(function (s) {
      if (s.answers[qid] === undefined) return;
      n++; if (s.answers[qid] === question(qid).answer) ok++;
    });
    return n ? Math.round(ok / n * 100) : null;
  }

  // ───────── 아이콘 (인라인 SVG)
  var IC = {
    guide: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h6M8 11h6"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
    check: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M8.5 14.5l2.3 2.3 4.7-4.6"/>',
    won: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M6 9l2 6 2-5 2 5 2-6 2 0" /><path d="M5.5 11.5h13"/>',
    note: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h6"/>',
    chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
    growth: '<path d="M12 21v-8"/><path d="M12 13c0-4 3-7 8-7 0 4-3 7-8 7z"/><path d="M12 15c0-3-2.5-5.5-7-5.5 0 3 2.5 5.5 7 5.5z"/>',
    cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.6 12.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6"/>',
    calendar: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevL: '<path d="M15 6l-6 6 6 6"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    store: '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0z"/><path d="M5 13v8h14v-8"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.4 9.3-8 11-4.6-1.7-8-6-8-11V5z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
    device: '<rect x="2" y="4" width="14" height="11" rx="1.5"/><path d="M6 19h6M9 15v4"/><rect x="17" y="8" width="5" height="12" rx="1"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 3v6h6"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>'
  };
  function icon(n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  function badge(t, kind) { return '<span class="badge badge-' + (kind || 'muted') + '">' + esc(t) + '</span>'; }
  function empty(title, desc, action) { return '<div class="empty">' + icon('note', 'empty-ic') + '<b>' + esc(title) + '</b><p>' + esc(desc || '') + '</p>' + (action || '') + '</div>'; }
  function pageHead(title, sub, actions) { return '<div class="page-head"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p class="muted">' + sub + '</p>' : '') + '</div>' + (actions ? '<div class="page-actions">' + actions + '</div>' : '') + '</div>'; }
  function kpi(label, value, sub, tone) { return '<div class="kpi ' + (tone ? 'kpi-' + tone : '') + '"><span class="kpi-label">' + esc(label) + '</span><b class="kpi-value">' + value + '</b>' + (sub ? '<span class="kpi-sub">' + sub + '</span>' : '') + '</div>'; }

  // ───────── 차트 (실제 렌더 SVG)
  function lineChart(points, opt) {
    opt = opt || {};
    var w = 520, h = opt.h || 210, pl = 34, pr = 18, pt = 18, pb = 30;
    var iw = w - pl - pr, ih = h - pt - pb, max = opt.max || 100, n = points.length;
    function x(i) { return pl + (n <= 1 ? iw / 2 : i * iw / (n - 1)); }
    function y(v) { return pt + ih - v / max * ih; }
    var g = '';
    [0, 25, 50, 75, 100].forEach(function (v) { g += '<line x1="' + pl + '" x2="' + (w - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="grid"/><text x="' + (pl - 6) + '" y="' + (y(v) + 4) + '" class="axis" text-anchor="end">' + v + '</text>'; });
    var pts = [];
    points.forEach(function (p, i) { if (p.value != null) pts.push([x(i), y(p.value), p.value]); g += '<text x="' + x(i) + '" y="' + (h - 8) + '" class="axis" text-anchor="middle">' + esc(p.label) + '</text>'; });
    if (pts.length > 1) {
      g += '<path class="area" d="M' + pts[0][0] + ' ' + y(0) + ' ' + pts.map(function (p) { return 'L' + p[0] + ' ' + p[1]; }).join(' ') + ' L' + pts[pts.length - 1][0] + ' ' + y(0) + 'Z"/>';
      g += '<path class="line" d="' + pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' ') + '"/>';
    }
    pts.forEach(function (p) { g += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4.5" class="dot"/><text x="' + p[0] + '" y="' + (p[1] - 10) + '" class="val" text-anchor="middle">' + p[2] + '</text>'; });
    if (!pts.length) g += '<text x="' + w / 2 + '" y="' + h / 2 + '" class="axis" text-anchor="middle">아직 기록이 없어요</text>';
    return '<svg class="chart" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(opt.label || '추이 그래프') + '">' + g + '</svg>';
  }
  function barChart(points, opt) {
    opt = opt || {};
    var w = opt.w || 520, h = opt.h || 200, pl = opt.w ? 12 : 34, pr = 12, pt = opt.w ? 24 : 20, pb = opt.w ? 32 : 30;
    var iw = w - pl - pr, ih = h - pt - pb;
    var max = opt.max || Math.max.apply(null, points.map(function (p) { return p.value || 0; }).concat([1]));
    var bw = Math.min(46, iw / points.length * 0.56), g = '';
    [0, 0.5, 1].forEach(function (f) { var yy = pt + ih - f * ih; g += '<line x1="' + pl + '" x2="' + (w - pr) + '" y1="' + yy + '" y2="' + yy + '" class="grid"/>'; });
    points.forEach(function (p, i) {
      var cx = pl + (i + 0.5) * iw / points.length, bh = (p.value || 0) / max * ih;
      g += '<rect x="' + (cx - bw / 2) + '" y="' + (pt + ih - bh) + '" width="' + bw + '" height="' + Math.max(bh, 1) + '" rx="4" class="bar ' + (p.hl ? 'bar-hl' : '') + '"/>';
      g += '<text x="' + cx + '" y="' + (pt + ih - bh - 6) + '" class="val" text-anchor="middle">' + esc(opt.fmt ? opt.fmt(p.value) : p.value) + '</text>';
      g += '<text x="' + cx + '" y="' + (h - 9) + '" class="axis" text-anchor="middle">' + esc(p.label) + '</text>';
    });
    return '<svg class="chart ' + (opt.cls || '') + '" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(opt.label || '막대 그래프') + '">' + g + '</svg>';
  }
  function radarChart(axes, series) {
    var w = 320, h = 290, cx = 160, cy = 148, R = 104, n = axes.length, g = '';
    function pt(i, v) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v / 5, cy + Math.sin(a) * R * v / 5]; }
    [1, 2, 3, 4, 5].forEach(function (lv) { g += '<polygon class="grid" fill="none" points="' + axes.map(function (_, i) { return pt(i, lv).join(','); }).join(' ') + '"/>'; });
    axes.forEach(function (a, i) {
      var e = pt(i, 5), l = pt(i, 6.05);
      g += '<line class="grid" x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '"/>';
      g += '<text class="axis-lg" x="' + l[0] + '" y="' + (l[1] + 4) + '" text-anchor="middle">' + esc(a) + '</text>';
    });
    // 지난달(점선)을 나중에 그려 이번 달 면 위에 올린다 — 값이 겹쳐도 비교선이 가려지지 않게
    series.slice().sort(function (a, b) { return (a.cls === 's-prev') - (b.cls === 's-prev'); }).forEach(function (s) {
      g += '<polygon class="radar ' + s.cls + '" points="' + axes.map(function (a, i) { return pt(i, s.values[a] || 0).join(','); }).join(' ') + '"/>';
      axes.forEach(function (a, i) { var p = pt(i, s.values[a] || 0); g += '<circle class="rdot ' + s.cls + '" cx="' + p[0] + '" cy="' + p[1] + '" r="3.2"/>'; });
    });
    var same = series.length > 1 && axes.every(function (a) { return series[0].values[a] === series[1].values[a]; });
    var legend = '<div class="legend">' + series.map(function (s) { return '<span><i class="sw ' + s.cls + '"></i>' + esc(s.label) + '</span>'; }).join('') + (same ? '<span class="muted">· 두 달 평가가 같아 선이 겹쳐 보여요</span>' : '') + '</div>';
    return '<svg class="chart chart-radar" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="영역별 평가">' + g + '</svg>' + legend;
  }

  // 오선 악보 (음표 1개)
  var LETTERS = 'CDEFGAB';
  // 높은음자리표: 소용돌이 중심이 둘째 줄(솔, y=36)을 감싼다
  var TREBLE_CLEF = '<path class="clef" d="M19 37 C19 32 12 31 11 37 C10 44 17 49 24 46 C30 43 30 32 24 27 C18 22 12 17 12 5 C12 -5 17 -13 21 -13 C26 -13 25 -2 18 6 C14 11 13 15 14 21 L21 58 C22 65 15 68 11 63"/><circle class="clef-dot" cx="13" cy="61.5" r="3.4"/>';
  // 낮은음자리표: 머리 점과 두 점이 넷째 줄(파, y=12)을 사이에 둔다
  var BASS_CLEF = '<circle class="clef-dot" cx="6" cy="12" r="4.2"/><path class="clef clef-b" d="M3.5 10 C4 2 11 -1 17 0 C26 1.5 30 8 29 16 C28 28 17 38 3 44"/><circle class="clef-dot" cx="36" cy="6" r="2.4"/><circle class="clef-dot" cx="36" cy="18" r="2.4"/>';
  function noteNum(note) { var m = /^([A-G])(\d)$/.exec(note); return m ? (+m[2]) * 7 + LETTERS.indexOf(m[1]) : 0; }
  function staffSVG(clef, note) {
    var gap = 12, bottom = 78, base = clef === 'bass' ? noteNum('G2') : noteNum('E4');
    var step = noteNum(note) - base, ny = bottom - step * gap / 2, nx = 150, g = '';
    for (var i = 0; i < 5; i++) g += '<line x1="20" x2="240" y1="' + (bottom - i * gap) + '" y2="' + (bottom - i * gap) + '" class="st-line"/>';
    // 덧줄: 오선 밖 음은 줄 위치마다 짧은 줄을 긋는다 (가운데 도 = 높은음자리표 아래 덧줄 1개)
    if (step <= -2) for (var s = -2; s >= step; s -= 2) g += '<line x1="' + (nx - 17) + '" x2="' + (nx + 17) + '" y1="' + (bottom - s * gap / 2) + '" y2="' + (bottom - s * gap / 2) + '" class="st-ledger"/>';
    if (step >= 10) for (var t = 10; t <= step; t += 2) g += '<line x1="' + (nx - 17) + '" x2="' + (nx + 17) + '" y1="' + (bottom - t * gap / 2) + '" y2="' + (bottom - t * gap / 2) + '" class="st-ledger"/>';
    // 자리표는 글꼴에 기대지 않고 SVG 경로로 직접 그린다 (윗줄 y=0, 줄 간격 12 기준 좌표)
    g += '<g transform="translate(28 ' + (bottom - 4 * gap) + ')">' + (clef === 'bass' ? BASS_CLEF : TREBLE_CLEF) + '</g>';
    g += '<ellipse class="st-note" cx="' + nx + '" cy="' + ny + '" rx="8.2" ry="5.8" transform="rotate(-18 ' + nx + ' ' + ny + ')"/>';
    return '<svg class="staff" viewBox="0 0 260 112" role="img" aria-label="' + (clef === 'bass' ? '낮은음자리표' : '높은음자리표') + ' 오선 위의 온음표">' + g + '</svg>';
  }

  // ───────── 토스트 · 모달
  function toast(msg, kind) {
    var root = document.getElementById('toast-root');
    var el = document.createElement('div');
    el.className = 'toast toast-' + (kind || 'ok');
    el.innerHTML = icon(kind === 'danger' ? 'x' : 'check') + '<span>' + esc(msg) + '</span>';
    root.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, 2600);
    setTimeout(function () { el.remove(); }, 3000);
  }
  function openModal(title, body, cls) {
    document.getElementById('modal-root').innerHTML = '<div class="modal-back" data-act="closeModal"><div class="modal ' + (cls || '') + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><div class="modal-head"><h2>' + esc(title) + '</h2><button class="icon-btn" data-act="closeModal" aria-label="닫기">' + icon('x') + '</button></div><div class="modal-body">' + body + '</div></div></div>';
    var f = document.querySelector('.modal input, .modal select, .modal textarea'); if (f) f.focus();
  }
  function closeModal() { document.getElementById('modal-root').innerHTML = ''; }

  // ───────── 라우팅
  function parseHash() {
    var h = location.hash.slice(1) || '/';
    var i = h.indexOf('?');
    var path = i >= 0 ? h.slice(0, i) : h;
    var q = new URLSearchParams(i >= 0 ? h.slice(i + 1) : '');
    return { path: path || '/', q: q };
  }
  var STAFF = ['director', 'teacher'];
  var routes = [
    { p: '/', v: viewHome, roles: ['visitor', 'director', 'teacher', 'parent', 'admin'] },
    { p: '/store', v: viewStore, roles: ['visitor', 'director', 'admin'] },
    { p: '/ops', v: viewOpsDash, roles: STAFF, prog: 'ops' },
    { p: '/ops/students', v: viewStudents, roles: STAFF, prog: 'ops' },
    { p: '/ops/student/:id', v: viewStudent, roles: STAFF, prog: 'ops' },
    { p: '/ops/attendance', v: viewAttendance, roles: STAFF, prog: 'ops' },
    { p: '/ops/payments', v: viewPayments, roles: ['director'], prog: 'ops' },
    { p: '/quiz', v: viewQuizBank, roles: STAFF, prog: 'quiz' },
    { p: '/quiz/new', v: viewQuizEdit, roles: STAFF, prog: 'quiz' },
    { p: '/quiz/edit/:id', v: viewQuizEdit, roles: STAFF, prog: 'quiz' },
    { p: '/quiz/sets', v: viewSets, roles: STAFF, prog: 'quiz' },
    { p: '/quiz/sets/new', v: viewSetEdit, roles: STAFF, prog: 'quiz' },
    { p: '/quiz/sets/edit/:id', v: viewSetEdit, roles: STAFF, prog: 'quiz' },
    { p: '/quiz/results', v: viewResults, roles: STAFF, prog: 'quiz' },
    { p: '/report', v: viewReportList, roles: STAFF, prog: 'report' },
    { p: '/report/:id', v: viewReport, roles: STAFF, prog: 'report' },
    { p: '/parent', v: viewParentHome, roles: ['parent'] },
    { p: '/parent/quiz', v: viewParentQuizList, roles: ['parent'], prog: 'quiz' },
    { p: '/parent/quiz/:id', v: viewParentQuiz, roles: ['parent'], prog: 'quiz' },
    { p: '/parent/report', v: viewParentReport, roles: ['parent'], prog: 'report' },
    { p: '/parent/attend', v: viewParentAttend, roles: ['parent'], prog: 'ops' },
    { p: '/admin', v: viewAdminDash, roles: ['admin'] },
    { p: '/admin/licenses', v: viewAdminLicenses, roles: ['admin'] },
    { p: '/admin/orders', v: viewAdminOrders, roles: ['admin'] }
  ];
  function matchRoute(path) {
    var parts = path.split('/');
    for (var i = 0; i < routes.length; i++) {
      var rp = routes[i].p.split('/');
      if (rp.length !== parts.length) continue;
      var params = {}, ok = true;
      for (var j = 0; j < rp.length; j++) {
        if (rp[j].charAt(0) === ':') params[rp[j].slice(1)] = decodeURIComponent(parts[j]);
        else if (rp[j] !== parts[j]) { ok = false; break; }
      }
      if (ok) return { route: routes[i], params: params };
    }
    return null;
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  // ───────── 레이아웃
  function navGroups(path) {
    if (role === 'director' || role === 'teacher') {
      var ops = [{ h: '#/ops', t: '오늘 현황', i: 'home' }, { h: '#/ops/students', t: '학생 관리', i: 'users' }, { h: '#/ops/attendance', t: '출석 체크', i: 'check' }];
      if (role === 'director') ops.push({ h: '#/ops/payments', t: '원비 수납', i: 'won' });
      var g = [
        { sec: '시안 안내', items: [{ h: '#/', t: '시연 가이드', i: 'guide' }] },
        { sec: '운영 관리', prog: 'ops', items: ops },
        { sec: '음악이론 문제은행', prog: 'quiz', items: [{ h: '#/quiz', t: '문제 목록', i: 'note' }, { h: '#/quiz/sets', t: '시험지·숙제', i: 'doc' }, { h: '#/quiz/results', t: '채점 결과', i: 'chart' }] },
        { sec: '학생 성장리포트', prog: 'report', items: [{ h: '#/report', t: '월간 리포트', i: 'growth' }] }
      ];
      if (role === 'director') g.push({ sec: '내 학원 이용권', items: [{ h: '#/store', t: '프로그램 구매', i: 'cart' }] });
      return g;
    }
    if (role === 'admin') return [
      { sec: '본사 관리', items: [{ h: '#/admin', t: '판매 현황', i: 'chart' }, { h: '#/admin/licenses', t: '학원별 이용권', i: 'shield' }, { h: '#/admin/orders', t: '주문 내역', i: 'list' }, { h: '#/store', t: '판매 페이지 보기', i: 'store' }] },
      { sec: '시안 안내', items: [{ h: '#/', t: '시연 가이드', i: 'guide' }] }
    ];
    return [{ sec: '', items: [{ h: '#/store', t: '프로그램 소개', i: 'store' }, { h: '#/', t: '시연 가이드', i: 'guide' }] }];
  }
  function isActive(h, path) {
    var hp = h.slice(1);
    if (hp === '/') return path === '/';
    if (hp === '/ops' || hp === '/quiz' || hp === '/admin' || hp === '/parent') return path === hp || (hp === '/quiz' && (path.indexOf('/quiz/edit') === 0 || path === '/quiz/new'));
    if (hp === '/ops/students') return path.indexOf('/ops/student') === 0;
    return path.indexOf(hp) === 0;
  }
  function sidenav(path) {
    return '<aside class="sidenav" aria-label="메뉴">' + navGroups(path).map(function (g) {
      var locked = g.prog && !lic(ACADEMY, g.prog);
      return '<div class="nav-group">' + (g.sec ? '<div class="nav-sec">' + esc(g.sec) + (locked ? ' <span class="nav-lock" title="이용권 없음">' + icon('lock') + '</span>' : '') + '</div>' : '') +
        g.items.map(function (it) { return '<a class="nav-item ' + (isActive(it.h, path) ? 'on' : '') + (locked ? ' nav-locked' : '') + '" href="' + it.h + '"' + (locked ? ' title="아직 구매하지 않은 프로그램"' : '') + '>' + icon(it.i) + '<span>' + esc(it.t) + '</span>' + (locked ? icon('lock', 'nav-lock-ic') : '') + '</a>'; }).join('') + '</div>';
    }).join('') + '</aside>';
  }
  function topbar() {
    var ac = academy();
    return '<header class="topbar"><div class="topbar-row">' +
      '<a class="brand" href="#/"><span class="brand-mark">' + icon('note') + '</span><span><b>멜로디노트</b><small>음악학원 운영·교육 프로그램 (가칭)</small></span></a>' +
      '<span class="demo-note">제안용 시안 · 모든 데이터는 가상입니다</span>' +
      '<div class="top-right">' + (role === 'director' || role === 'teacher' || role === 'parent' ? '<label class="academy-chip"><span class="sr-only">보고 있는 학원</span><select data-act-change="academy" aria-label="보고 있는 학원">' + [DEMO_ACADEMY, LOCK_ACADEMY].map(function (id) {
        var a = academy(id), n = DB.programs.filter(function (p) { return lic(id, p.key); }).length;
        return '<option value="' + id + '"' + (id === ac.id ? ' selected' : '') + '>' + esc(a.name) + ' · ' + (n === DB.programs.length ? '3종 모두 이용' : n + '종 이용') + '</option>';
      }).join('') + '</select></label>' : '') +
      '<button class="btn btn-ghost btn-sm" data-act="reset">' + icon('reset') + '데모 초기화</button></div></div>' +
      '<nav class="roles" aria-label="역할 전환"><span class="roles-label">보기 전환</span>' + Object.keys(ROLES).map(function (k) {
        return '<button class="role-tab ' + (role === k ? 'on' : '') + '" data-act="role" data-role="' + k + '" aria-pressed="' + (role === k) + '">' + ROLES[k] + '로 보기</button>';
      }).join('') + '</nav></header>';
  }
  function parentNav(path) {
    var items = [{ h: '#/parent', t: '홈', i: 'home' }, { h: '#/parent/quiz', t: '숙제', i: 'note' }, { h: '#/parent/report', t: '성장리포트', i: 'growth' }, { h: '#/parent/attend', t: '출석·원비', i: 'check' }];
    return '<nav class="bottomnav" aria-label="학부모 메뉴">' + items.map(function (it) { return '<a class="' + (isActive(it.h, path) || (it.h === '#/parent/quiz' && path.indexOf('/parent/quiz') === 0) ? 'on' : '') + '" href="' + it.h + '">' + icon(it.i) + '<span>' + it.t + '</span></a>'; }).join('') + '</nav>';
  }

  function render() {
    var h = parseHash();
    var qr = h.q.get('role');
    if (qr && ROLES[qr] && qr !== role) { role = qr; localStorage.setItem(ROLE_KEY, role); }
    // 주소에 academy 가 있으면 그 학원으로, role 만 있으면 시연 학원으로 되돌린다 (바로 열기 링크가 늘 같은 화면을 보여 주도록)
    var qa = h.q.get('academy');
    if (qa && academy(qa)) setAcademy(qa); else if (qr) setAcademy(DEMO_ACADEMY);
    if (!academy()) setAcademy(DEMO_ACADEMY);
    var m = matchRoute(h.path), body;
    if (!m) body = empty('화면을 찾을 수 없어요', '주소를 확인하거나 시연 가이드로 돌아가 주세요.', '<a class="btn" href="#/">시연 가이드로</a>');
    else if (m.route.roles.indexOf(role) < 0) body = roleGate(m.route);
    else if (m.route.prog && !lic(ACADEMY, m.route.prog)) body = lockedView(m.route.prog);
    else body = m.route.v(m.params, h.q);

    var parentMode = role === 'parent' && h.path.indexOf('/parent') === 0;
    var html = topbar();
    if (parentMode) html += '<div class="parent-shell"><div class="phone"><main class="main parent-main">' + body + '</main>' + parentNav(h.path) + '</div></div>';
    else if (role === 'parent') html += '<div class="shell shell-wide"><main class="main">' + body + '</main></div>';
    else html += '<div class="shell">' + sidenav(h.path) + '<main class="main">' + body + '</main></div>';
    document.getElementById('app').innerHTML = html;
    document.body.dataset.role = role;
    syncTopHeight();
    fitThumbs();
    scrollCues();
    if (ui.lastPath !== h.path) { window.scrollTo(0, 0); ui.lastPath = h.path; }
  }

  function setAcademy(id) { ACADEMY = id; localStorage.setItem(AC_KEY, id); }

  function syncTopHeight() {
    var t = document.querySelector('.topbar');
    if (t) document.documentElement.style.setProperty('--top-h', t.offsetHeight + 'px');
  }
  window.addEventListener('resize', syncTopHeight);

  // 가로 탭줄이 끝까지 보이면 오른쪽 흐림(스크롤 단서)을 거둔다
  function scrollCues() {
    Array.prototype.forEach.call(document.querySelectorAll('.sidenav, .roles'), function (el) {
      function upd() { el.classList.toggle('scroll-end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 2); }
      if (!el.dataset.cue) { el.dataset.cue = '1'; el.addEventListener('scroll', upd, { passive: true }); }
      upd();
    });
  }
  window.addEventListener('resize', function () { scrollCues(); });

  function roleGate(route) {
    var r = route.roles[0];
    return '<div class="card gate">' + icon('users', 'gate-ic') + '<h2>' + ROLES[r] + ' 화면이에요</h2><p class="muted">지금은 <b>' + ROLES[role] + '</b>로 보고 있어요. 이 화면은 ' + route.roles.map(function (x) { return ROLES[x]; }).join('·') + '만 쓸 수 있어요.</p><button class="btn" data-act="role" data-role="' + r + '" data-stay="1">' + ROLES[r] + '로 보기</button></div>';
  }
  function lockedView(key) {
    var p = program(key);
    var action = role === 'director' ? '<a class="btn" href="#/store">' + icon('cart') + '프로그램 구매하러 가기</a>'
      : role === 'teacher' ? '<p class="muted small">선생님 계정에서는 구매할 수 없어요. 원장님께 구매를 요청해 주세요.</p>'
        : '<p class="muted small">학원에서 이 프로그램을 이용하면 이곳에서 볼 수 있어요.</p>';
    return '<div class="card locked">' + '<div class="lock-badge">' + icon('lock') + '</div><span class="eyebrow">' + esc(academy().name) + ' · 아직 구매하지 않은 프로그램이에요</span><h2>' + esc(p.name) + '</h2>' + thumb(p, 'thumb-locked') + '<p class="muted small">구매한 학원만 이용할 수 있어요. 위 화면은 구매 후 열리는 실제 화면이에요.</p><p class="muted">' + esc(p.tagline) + '</p><ul class="feat">' + p.features.map(function (f) { return '<li>' + icon('check') + esc(f) + '</li>'; }).join('') + '</ul><div class="locked-foot"><span class="price">연 ' + won(p.price) + '</span>' + action + '</div></div>';
  }

  // ───────── 화면: 시연 가이드 (첫 화면)
  function viewHome() {
    var steps = [
      { t: '원장님으로 출석 체크', d: '출석 체크에서 오늘(12월 18일) 오후 수업 학생에게 [출석]을 눌러 보세요. 오늘 현황 숫자가 바로 바뀝니다.', h: '#/ops/attendance?role=director' },
      { t: '선생님으로 숙제 보내기', d: '문제 목록에서 문제 몇 개를 체크하고 [시험지 만들기] → 이서윤 학생에게 배정해 보세요.', h: '#/quiz?role=teacher' },
      { t: '학부모 휴대폰에서 숙제 풀기', d: '학부모로 보기에서 숙제를 풀고 제출하면 바로 채점되고, 선생님의 채점 결과에도 반영됩니다.', h: '#/parent/quiz?role=parent' },
      { t: '12월 성장리포트 공개', d: '선생님으로 이서윤 학생의 12월 리포트(작성 중)를 열면 이론 점수 40→100점, 영역별 평가가 11월보다 오른 모습이 보여요. 한마디를 적고 [학부모에게 공개]를 눌러 보세요.', h: '#/report/s1?role=teacher&month=2026-12' },
      { t: '구매한 학원만 이용', d: '운영 관리만 산 학원으로 문제은행을 열면 잠김 화면이 나옵니다. 본사 관리자로 이용권을 켜고 끄면 원장님 메뉴가 바로 열리고 잠겨요.', h: '#/quiz?role=director&academy=' + LOCK_ACADEMY }
    ];
    var reqs = [
      ['운영 관리', '오늘 현황 · 학생 관리 · 출석 체크 · 원비 수납', '#/ops?role=director'],
      ['음악이론 문제은행', '문제 목록 · 문제 등록 · 시험지·숙제 · 채점 결과', '#/quiz?role=teacher'],
      ['학생 성장리포트', '월간 리포트 작성 · 학부모 화면 공개', '#/report/s1?role=teacher&month=2026-11'],
      ['원장님과 선생님이 쓰는', '상단 [원장님으로 보기] / [선생님으로 보기] — 원비 수납은 원장님만', '#/ops/payments?role=director'],
      ['세 프로그램은 하나의 앱으로 묶지 않고 프로그램별로 따로 판매하는 구조', '판매 페이지 — 프로그램마다 따로 구매', '#/store?role=visitor'],
      ['구매한 사용자만 이용할 수 있게', '미구매 프로그램 잠김 화면 (운영 관리만 산 학원)', '#/quiz?role=director&academy=' + LOCK_ACADEMY],
      ['구매한 사용자만 이용할 수 있게', '본사 학원별 이용권 켜기·끄기', '#/admin/licenses?role=admin'],
      ['PC·태블릿·모바일에서 쓸 수 있고', '모든 화면 반응형 · 학부모 화면은 휴대폰 우선', '#/parent?role=parent'],
      ['의뢰인이 운영하는 음악교육 기관에서 직접 사용', '시연 학원 "솔음 피아노학원"의 실제 운영 흐름', '#/ops/attendance?role=director'],
      ['전국 음악학원·교습소에 유료로 판매', '본사 판매 현황 · 주문 내역', '#/admin?role=admin'],
      ['프로그램별로 판매하는 워드프레스 기반 사이트와 비슷한 판매 방식', '프로그램 소개·가격·구매 버튼이 있는 판매 페이지', '#/store?role=visitor']
    ];
    var progs = DB.programs.map(function (p) {
      var on = lic(ACADEMY, p.key);
      return '<div class="prog-card"><div class="prog-ic">' + icon(p.icon) + '</div><div class="prog-body"><div class="row-between"><h3>' + esc(p.name) + '</h3>' + (on ? badge('이용 중', 'ok') : badge('미구매', 'muted')) + '</div><p class="muted small">' + esc(p.tagline) + '</p></div></div>';
    }).join('');
    return '<section class="hero-guide"><div><span class="eyebrow">위시켓 발주 · 음악학원 운영·교육 웹앱</span><h1>원장님·선생님이 매일 쓰는 세 가지 프로그램</h1><p class="muted">운영 관리 · 음악이론 문제은행 · 학생 성장리포트를 <b>각각 따로 판매</b>하고, <b>구매한 학원만</b> 열리게 만든 시안입니다. 아래 순서대로 눌러 보세요.</p></div><div class="prog-cards">' + progs + '</div></section>' +
      '<div class="grid-2 home-grid"><section class="card"><h2 class="card-title">' + icon('guide') + '시연 가이드 — 이렇게 눌러 보세요</h2><ol class="steps">' + steps.map(function (s, i) {
        return '<li><span class="step-no">' + (i + 1) + '</span><div><b>' + esc(s.t) + '</b><p class="muted small">' + esc(s.d) + '</p><a class="link" href="' + s.h + '">바로 열기 ' + icon('chevR') + '</a></div></li>';
      }).join('') + '</ol></section>' +
      '<section class="card"><h2 class="card-title">' + icon('list') + '요구사항 ↔ 화면</h2><table class="rtable req"><thead><tr><th>발주 문구</th><th>어느 화면에서</th></tr></thead><tbody>' + reqs.map(function (r) {
        return '<tr><td data-label="발주 문구">“' + esc(r[0]) + '”</td><td data-label="어느 화면에서"><a class="link" href="' + r[2] + '">' + esc(r[1]) + '</a></td></tr>';
      }).join('') + '</tbody></table></section></div>';
  }

  // ───────── 화면: 판매 페이지
  // 썸네일은 그림이 아니라 이 시안의 실제 화면을 같은 데이터로 렌더해 축소한 것이다 (원장님 시점)
  function thumbHTML(p) {
    var keep = role, html;
    role = 'director';
    try {
      html = p.key === 'ops' ? viewOpsDash() : p.key === 'quiz' ? viewQuizBank({}, new URLSearchParams()) : viewReport({ id: PARENT_OF }, new URLSearchParams('month=2026-11'));
    } finally { role = keep; }
    return html.replace(/\sid="[^"]*"/g, '').replace(/\sdata-(act|form|act-change)="[^"]*"/g, ''); // 본 화면과 id·동작이 겹치지 않게
  }
  function thumb(p, cls) {
    return '<figure class="thumb ' + (cls || '') + '" data-act="zoomThumb" data-prog="' + p.key + '" role="button" tabindex="0" aria-label="' + esc(p.name) + ' 실제 화면 크게 보기"><div class="thumb-frame" inert aria-hidden="true"><div class="thumb-page">' + thumbHTML(p) + '</div></div><span class="thumb-zoom">' + icon('search') + '눌러서 크게 보기</span><figcaption>' + esc(p.thumbCap) + '</figcaption></figure>';
  }
  function fitThumbs() {
    Array.prototype.forEach.call(document.querySelectorAll('.thumb-frame'), function (f) {
      // 1000px 화면 전체를 줄이면 글자가 안 읽혀서, 왼쪽 위 핵심(제목·요약 숫자·첫 카드)만 잘라 크게 보여 준다
      f.firstChild.style.transform = 'scale(' + (f.clientWidth / 620) + ')';
    });
  }
  window.addEventListener('resize', fitThumbs);
  function viewStore() {
    var cards = DB.programs.map(function (p) {
      var on = lic(ACADEMY, p.key), l = academy().licenses[p.key];
      var btn;
      if (role === 'admin') btn = '<button class="btn btn-block" disabled>본사 미리보기 — 구매 불가</button>';
      else if (on && role === 'director') btn = '<a class="btn btn-outline btn-block" href="' + p.home + '">이용 중 · 바로 열기</a><span class="muted small center">' + fmtShort(l.until) + '까지 이용 가능</span>';
      else btn = '<button class="btn btn-block" data-act="buy" data-prog="' + p.key + '">' + icon('cart') + '구매하기</button>';
      return '<article class="product ' + (on && role === 'director' ? 'owned' : '') + '">' + thumb(p) + '<div class="product-name"><span class="product-ic">' + icon(p.icon) + '</span><h3>' + esc(p.name) + '</h3></div><p class="muted">' + esc(p.tagline) + '</p><ul class="feat">' + p.features.map(function (f) { return '<li>' + icon('check') + esc(f) + '</li>'; }).join('') + '</ul><div class="product-price"><b>' + won(p.price) + '</b><span>/ 1년 이용권</span></div>' + btn + '</article>';
    }).join('');
    var faq = [
      ['세 프로그램을 다 사야 하나요?', '아니요. 필요한 프로그램만 골라 구매할 수 있어요. 나중에 다른 프로그램을 더해도 학생 정보는 그대로 이어집니다.'],
      ['어떤 기기에서 쓸 수 있나요?', 'PC·태블릿·휴대폰의 인터넷 창에서 바로 열립니다. 따로 설치할 앱은 없어요.'],
      ['학부모님도 볼 수 있나요?', '문제은행 숙제와 성장리포트는 학부모님 휴대폰에서 바로 확인할 수 있어요.'],
      ['구매하지 않은 프로그램은 어떻게 보이나요?', '메뉴에 자물쇠가 표시되고, 소개와 구매 버튼만 보여요. 구매하면 바로 열립니다.']
    ];
    return '<section class="store-hero"><span class="eyebrow">음악학원·교습소 원장님을 위한</span><h1>원장님의 운영 노하우를<br>프로그램으로 만나 보세요</h1><p>출석부와 원비 노트, 이론 문제지, 학부모 상담 기록을 각각의 프로그램으로 옮겼어요. 필요한 것만 골라 구매하세요.</p><div class="hero-points"><span>' + icon('device') + 'PC·태블릿·휴대폰</span><span>' + icon('shield') + '구매한 학원만 이용</span><span>' + icon('users') + '선생님·학부모 함께</span></div></section>' +
      (role === 'visitor' ? '<p class="notice">' + icon('bell') + '시안에서는 구매 시 시연 학원 “솔음 피아노학원” 계정으로 이용권이 발급됩니다.</p>' : '') +
      '<section class="products">' + cards + '</section>' +
      '<section class="card"><h2 class="card-title">' + icon('guide') + '이렇게 이용해요</h2><div class="how"><div><span class="step-no">1</span><b>프로그램 고르기</b><p class="muted small">필요한 프로그램만 선택</p></div><div><span class="step-no">2</span><b>결제</b><p class="muted small">카드·계좌이체</p></div><div><span class="step-no">3</span><b>바로 사용</b><p class="muted small">학원 계정에 이용권이 열려요</p></div></div></section>' +
      '<section class="card"><h2 class="card-title">' + icon('list') + '자주 묻는 질문</h2>' + faq.map(function (f) { return '<details class="faq"><summary>' + esc(f[0]) + '</summary><p class="muted">' + esc(f[1]) + '</p></details>'; }).join('') + '</section>';
  }

  // ───────── 화면: 운영 관리
  function attButtons(s, date) {
    var cur = (DB.attendance[date] || {})[s.id];
    return '<div class="seg" role="group" aria-label="' + esc(s.name) + ' 출석">' + ['P', 'L', 'A'].map(function (k) {
      return '<button class="seg-btn ' + (cur === k ? 'on st-' + k : '') + '" data-act="att" data-sid="' + s.id + '" data-date="' + date + '" data-st="' + k + '" aria-pressed="' + (cur === k) + '">' + ST_LABEL[k] + '</button>';
    }).join('') + '</div>';
  }
  function attRow(s, date) {
    return '<div class="att-row"><div class="att-time">' + esc(s.time) + '</div><div class="att-who"><a href="#/ops/student/' + s.id + '"><b>' + esc(s.name) + '</b></a><span class="muted small">' + esc(s.grade) + ' · ' + esc(s.instrument) + ' · ' + esc(tName(s.teacherId)) + ' · ' + esc(s.book) + '</span></div>' + attButtons(s, date) + '</div>';
  }
  function viewOpsDash() {
    var todays = scheduled(TODAY), rec = DB.attendance[TODAY] || {};
    var checked = todays.filter(function (s) { return rec[s.id]; }).length;
    var month = TODAY.slice(0, 7), P = 0, T = 0;
    activeStudents().forEach(function (s) { var a = attStats(s.id, month); P += a.P + a.L; T += a.total; });
    var unpaid = DB.payments.filter(function (p) { return p.month === month && p.status === 'unpaid' && student(p.studentId).active; });
    var weekly = ['월', '화', '수', '목', '금', '토'].map(function (w) { return { label: w, value: activeStudents().filter(function (s) { return s.days.indexOf(w) >= 0; }).length, hl: w === wd(TODAY) }; });
    var pending = DB.quizSets.filter(function (q) { return q.assigned.length && q.due >= TODAY; });
    var side = role === 'director'
      ? '<section class="card"><h2 class="card-title">' + icon('won') + '12월 원비 미납 <span class="count">' + unpaid.length + '</span></h2>' + (unpaid.length ? '<ul class="plain-list">' + unpaid.map(function (p) { var s = student(p.studentId); return '<li><span><b>' + esc(s.name) + '</b> <span class="muted small">' + esc(s.grade) + '</span></span><span>' + won(p.amount) + '</span></li>'; }).join('') + '</ul><a class="btn btn-outline btn-sm" href="#/ops/payments">원비 수납 화면으로</a>' : empty('미납이 없어요', '이번 달 원비가 모두 들어왔어요.')) + '</section>'
      : '<section class="card"><h2 class="card-title">' + icon('doc') + '진행 중인 숙제</h2>' + (pending.length ? '<ul class="plain-list">' + pending.map(function (q) { var n = DB.submissions.filter(function (x) { return x.setId === q.id; }).length; return '<li><span><b>' + esc(q.title) + '</b><br><span class="muted small">마감 ' + fmtDate(q.due) + '</span></span><span>' + n + '/' + q.assigned.length + '명 제출</span></li>'; }).join('') + '</ul>' : empty('진행 중인 숙제가 없어요', '문제은행에서 시험지를 만들어 보내 보세요.')) + '</section>';
    return pageHead('오늘 현황', fmtDate(TODAY) + ' 기준 · ' + esc(academy().name), '<a class="btn" href="#/ops/attendance">' + icon('check') + '출석 체크</a>') +
      '<div class="kpis">' + kpi('오늘 수업', todays.length + '명', wd(TODAY) + '요일 정규 수업') + kpi('출석 체크', checked + '/' + todays.length, checked < todays.length ? '남은 학생 ' + (todays.length - checked) + '명' : '모두 체크했어요', checked < todays.length ? 'warn' : 'ok') + kpi('12월 출석률', (T ? Math.round(P / T * 100) : 0) + '%', '지각 포함') + (role === 'director' ? kpi('12월 미납', unpaid.length + '건', won(unpaid.reduce(function (a, b) { return a + b.amount; }, 0)), unpaid.length ? 'danger' : 'ok') : kpi('재원생', activeStudents().length + '명', '피아노·바이올린')) + '</div>' +
      '<div class="grid-2 wide-left"><section class="card"><h2 class="card-title">' + icon('calendar') + '오늘 수업 학생</h2>' + (todays.length ? todays.map(function (s) { return attRow(s, TODAY); }).join('') : empty('오늘은 정규 수업이 없어요', '')) + '</section>' +
      '<div class="stack">' + side + '<section class="card"><h2 class="card-title">' + icon('chart') + '요일별 수업 인원</h2>' + barChart(weekly, { label: '요일별 수업 인원', w: 300, h: 170, cls: 'chart-big', fmt: function (v) { return v + '명'; } }) + '</section></div></div>';
  }

  function studentForm(s) {
    s = s || { name: '', grade: '초1', instrument: '피아노', teacherId: 't2', book: '', progress: 0, days: [], time: '15:00', fee: 170000, guardian: '어머님', memo: '' };
    var grades = ['7세', '초1', '초2', '초3', '초4', '초5', '초6', '중1', '중2', '중3', '고1', '성인'];
    function opt(arr, cur) { return arr.map(function (v) { var val = typeof v === 'string' ? v : v[0], lab = typeof v === 'string' ? v : v[1]; return '<option value="' + esc(val) + '"' + (val === cur ? ' selected' : '') + '>' + esc(lab) + '</option>'; }).join(''); }
    return '<div class="form-grid">' +
      '<label class="field"><span>이름 *</span><input name="name" required maxlength="20" value="' + esc(s.name) + '" placeholder="예: 김하린"></label>' +
      '<label class="field"><span>학년</span><select name="grade">' + opt(grades, s.grade) + '</select></label>' +
      '<label class="field"><span>악기</span><select name="instrument">' + opt(['피아노', '바이올린', '첼로', '플루트'], s.instrument) + '</select></label>' +
      '<label class="field"><span>담당 선생님</span><select name="teacherId">' + opt(DB.teachers.map(function (t) { return [t.id, t.name + ' ' + t.title]; }), s.teacherId) + '</select></label>' +
      '<label class="field"><span>현재 교재</span><input name="book" value="' + esc(s.book) + '" placeholder="예: 바이엘 2"></label>' +
      '<label class="field"><span>교재 진도 <output>' + (s.progress || 0) + '%</output></span><input type="range" name="progress" min="0" max="100" step="5" value="' + (s.progress || 0) + '" data-out></label>' +
      '<fieldset class="field full"><legend>수업 요일</legend><div class="chips">' + ['월', '화', '수', '목', '금', '토'].map(function (d) { return '<label class="chip-check"><input type="checkbox" name="days" value="' + d + '"' + (s.days.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>'; }).join('') + '</div></fieldset>' +
      '<label class="field"><span>수업 시간</span><input type="time" name="time" value="' + esc(s.time) + '"></label>' +
      '<label class="field"><span>월 원비(원)</span><input type="number" name="fee" min="0" step="10000" value="' + s.fee + '"></label>' +
      '<label class="field"><span>보호자</span><select name="guardian">' + opt(['어머님', '아버님', '할머님', '할아버님', '본인'], s.guardian) + '</select></label>' +
      '<label class="field full"><span>메모 (선생님끼리만 보여요)</span><textarea name="memo" rows="2" placeholder="수업 때 참고할 내용">' + esc(s.memo) + '</textarea></label></div>';
  }
  function readStudentForm(f) {
    var fd = new FormData(f);
    return { name: (fd.get('name') || '').trim(), grade: fd.get('grade'), instrument: fd.get('instrument'), teacherId: fd.get('teacherId'), book: (fd.get('book') || '').trim() || '교재 미정', progress: +fd.get('progress') || 0, days: fd.getAll('days'), time: fd.get('time') || '15:00', fee: +fd.get('fee') || 0, guardian: fd.get('guardian'), memo: (fd.get('memo') || '').trim() };
  }

  function viewStudents(p, q) {
    var month = TODAY.slice(0, 7);
    var rows = DB.students.slice().sort(function (a, b) { return (b.active - a.active) || a.name.localeCompare(b.name, 'ko'); }).map(function (s) {
      var a = attStats(s.id, month), pay = DB.payments.filter(function (x) { return x.studentId === s.id && x.month === month; })[0];
      return '<tr data-search="' + esc(s.name + ' ' + s.book + ' ' + s.instrument) + '" data-teacher="' + s.teacherId + '" class="' + (s.active ? '' : 'row-dim') + '"><td data-label="이름"><a href="#/ops/student/' + s.id + '"><b>' + esc(s.name) + '</b></a> <span class="muted small">' + esc(s.grade) + '</span>' + (s.active ? '' : ' ' + badge('퇴원', 'muted')) + '<span class="m-only muted small">' + esc(s.instrument) + ' · ' + esc(tName(s.teacherId)) + ' · ' + esc(s.days.join('·')) + ' ' + esc(s.time) + '</span></td><td data-label="악기" class="m-hide">' + esc(s.instrument) + '</td><td data-label="담당" class="m-hide">' + esc(tName(s.teacherId)) + '</td><td data-label="교재·진도"><div class="prog-line"><span>' + esc(s.book) + '</span><div class="meter"><i style="width:' + s.progress + '%"></i></div></div></td><td data-label="수업" class="m-hide">' + esc(s.days.join('·')) + ' ' + esc(s.time) + '</td><td data-label="12월 출석률">' + (a.rate == null ? '-' : a.rate + '%') + '</td>' + (role === 'director' ? '<td data-label="12월 원비">' + (pay ? (pay.status === 'paid' ? badge('납부', 'ok') : badge('미납', 'danger')) : '-') + '</td>' : '') + '</tr>';
    }).join('');
    return pageHead('학생 관리', '재원생 ' + activeStudents().length + '명 · 이름을 누르면 상세 정보와 수정 화면이 열려요', '<button class="btn" data-act="newStudent">' + icon('plus') + '학생 등록</button>') +
      '<div class="toolbar"><label class="search">' + icon('search') + '<input type="search" placeholder="이름·교재로 찾기" data-filter="students" aria-label="학생 검색"></label><select data-filter-teacher="students" aria-label="담당 선생님"><option value="">담당 선생님 전체</option>' + DB.teachers.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + ' ' + esc(t.title) + '</option>'; }).join('') + '</select></div>' +
      '<div class="card card-flush"><table class="rtable st-table" id="students-table"><thead><tr><th>이름</th><th>악기</th><th>담당</th><th>교재·진도</th><th>수업</th><th>12월 출석률</th>' + (role === 'director' ? '<th>12월 원비</th>' : '') + '</tr></thead><tbody>' + rows + '</tbody></table><div class="empty-filter" hidden>' + empty('찾는 학생이 없어요', '검색어를 바꿔 보세요.') + '</div></div>';
  }

  function miniCalendar(sid, month) {
    var first = month + '-01', start = D(first).getUTCDay(), days = new Date(Date.UTC(+month.slice(0, 4), +month.slice(5, 7), 0)).getUTCDate();
    var s = student(sid), cells = '';
    ['일', '월', '화', '수', '목', '금', '토'].forEach(function (w) { cells += '<div class="cal-h">' + w + '</div>'; });
    for (var i = 0; i < start; i++) cells += '<div></div>';
    for (var d = 1; d <= days; d++) {
      var date = month + '-' + (d < 10 ? '0' + d : d), st = (DB.attendance[date] || {})[sid];
      var lesson = s.days.indexOf(wd(date)) >= 0 && date >= s.joined;
      var cls = st ? 'st-' + st : lesson ? (date > TODAY ? 'future' : 'none') : '';
      cells += '<div class="cal-d ' + cls + (date === TODAY ? ' today' : '') + '" title="' + (st ? ST_LABEL[st] : lesson ? (date > TODAY ? '수업 예정' : '미체크') : '') + '"><span>' + d + '</span>' + (st ? '<i>' + ST_LABEL[st].charAt(0) + '</i>' : lesson && date > TODAY ? '<i>·</i>' : '') + '</div>';
    }
    return '<div class="cal">' + cells + '</div><div class="legend small"><span><i class="sw st-P"></i>출석</span><span><i class="sw st-L"></i>지각</span><span><i class="sw st-A"></i>결석</span><span><i class="sw future"></i>예정</span></div>';
  }

  function viewStudent(p) {
    var s = student(p.id);
    if (!s) return empty('학생을 찾을 수 없어요', '', '<a class="btn" href="#/ops/students">학생 목록으로</a>');
    var month = TODAY.slice(0, 7), a = attStats(s.id, month);
    var pays = DB.payments.filter(function (x) { return x.studentId === s.id; }).sort(function (x, y) { return x.month < y.month ? 1 : -1; });
    var subs = DB.submissions.filter(function (x) { return x.studentId === s.id; }).sort(function (x, y) { return x.date < y.date ? 1 : -1; });
    return '<a class="back" href="#/ops/students">' + icon('chevL') + '학생 목록</a>' +
      pageHead(s.name + ' 학생', esc(s.grade) + ' · ' + esc(s.instrument) + ' · 담당 ' + esc(tName(s.teacherId)) + ' · ' + s.joined.replace(/-/g, '.') + ' 등록',(lic(ACADEMY, 'report') ? '<a class="btn btn-outline" href="#/report/' + s.id + '?month=2026-12">' + icon('growth') + '성장리포트</a>' : '') + '<button class="btn btn-ghost" data-act="toggleActive" data-sid="' + s.id + '">' + (s.active ? '퇴원 처리' : '재원으로 되돌리기') + '</button>') +
      '<div class="grid-2 wide-left"><section class="card"><h2 class="card-title">' + icon('users') + '기본 정보 수정</h2><form data-form="editStudent" data-sid="' + s.id + '">' + studentForm(s) + '<div class="form-actions"><button class="btn" type="submit">저장</button></div></form></section>' +
      '<div class="stack"><section class="card"><h2 class="card-title">' + icon('calendar') + '12월 출석 <span class="muted small">출석률 ' + (a.rate == null ? '-' : a.rate + '%') + ' · 결석 ' + a.A + '회</span></h2>' + miniCalendar(s.id, month) + '</section>' +
      (role === 'director' ? '<section class="card"><h2 class="card-title">' + icon('won') + '원비 기록</h2><ul class="plain-list">' + pays.map(function (x) { return '<li><span>' + fmtMonth(x.month) + '</span><span>' + won(x.amount) + ' ' + (x.status === 'paid' ? badge('납부 ' + fmtShort(x.paidAt), 'ok') : badge('미납', 'danger')) + '</span></li>'; }).join('') + '</ul></section>' : '') +
      (lic(ACADEMY, 'quiz') ? '<section class="card"><h2 class="card-title">' + icon('note') + '이론 숙제 점수</h2>' + (subs.length ? '<ul class="plain-list">' + subs.map(function (x) { var st = qset(x.setId); return '<li><span>' + esc(st ? st.title : '-') + '<br><span class="muted small">' + (st ? '마감 ' + fmtDate(st.due) + ' · ' : '') + fmtShort(x.date) + ' 제출</span></span><b>' + x.score + '점</b></li>'; }).join('') + '</ul>' : empty('아직 제출한 숙제가 없어요', '')) + '</section>' : '') +
      '</div></div>';
  }

  function viewAttendance(p, q) {
    var date = q.get('date') || TODAY;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) date = TODAY;
    var list = scheduled(date), rec = DB.attendance[date] || {};
    var cnt = { P: 0, L: 0, A: 0 }; list.forEach(function (s) { if (rec[s.id]) cnt[rec[s.id]]++; });
    var left = list.length - cnt.P - cnt.L - cnt.A;
    return pageHead('출석 체크', '버튼을 누르는 즉시 저장돼요. 같은 버튼을 한 번 더 누르면 취소됩니다.') +
      '<div class="date-nav"><a class="icon-btn" href="#/ops/attendance?date=' + addDays(date, -1) + '" aria-label="전날">' + icon('chevL') + '</a><label class="date-pick"><b>' + fmtDate(date) + '</b>' + (date === TODAY ? badge('오늘', 'primary') : '') + '<input type="date" value="' + date + '" data-act-change="attDate" aria-label="날짜 선택"></label><a class="icon-btn" href="#/ops/attendance?date=' + addDays(date, 1) + '" aria-label="다음날">' + icon('chevR') + '</a>' + (date !== TODAY ? '<a class="btn btn-ghost btn-sm" href="#/ops/attendance">오늘로</a>' : '') + '</div>' +
      '<div class="kpis kpis-4">' + kpi('수업 학생', list.length + '명') + kpi('출석', cnt.P + '명', '', 'ok') + kpi('지각', cnt.L + '명', '', 'warn') + kpi('결석', cnt.A + '명', left ? '미체크 ' + left + '명' : '', 'danger') + '</div>' +
      '<section class="card"><div class="row-between card-title-row"><h2 class="card-title">' + icon('check') + wd(date) + '요일 수업 학생</h2>' + (left ? '<button class="btn btn-outline btn-sm" data-act="attAll" data-date="' + date + '">남은 ' + left + '명 모두 출석</button>' : '') + '</div>' +
      (list.length ? list.map(function (s) { return attRow(s, date); }).join('') : empty('이 날은 정규 수업이 없어요', '다른 날짜를 골라 보세요.')) + '</section>';
  }

  function viewPayments(p, q) {
    var month = q.get('month') || TODAY.slice(0, 7);
    if (PAY_MONTHS.indexOf(month) < 0) month = TODAY.slice(0, 7);
    var list = DB.payments.filter(function (x) { return x.month === month && student(x.studentId); });
    var paid = list.filter(function (x) { return x.status === 'paid'; }), unpaid = list.filter(function (x) { return x.status !== 'paid'; });
    function sum(a) { return a.reduce(function (s, x) { return s + x.amount; }, 0); }
    list.sort(function (a, b) { return (a.status === 'paid') - (b.status === 'paid') || student(a.studentId).name.localeCompare(student(b.studentId).name, 'ko'); });
    return pageHead('원비 수납', '원장님만 볼 수 있는 화면이에요. 미납 학생이 위에 보여요.') +
      '<div class="tabs" role="tablist">' + PAY_MONTHS.map(function (m) { return '<a role="tab" class="tab ' + (m === month ? 'on' : '') + '" href="#/ops/payments?month=' + m + '">' + mLabel(m) + '</a>'; }).join('') + '</div>' +
      '<div class="kpis">' + kpi('청구 합계', won(sum(list)), list.length + '명') + kpi('납부', won(sum(paid)), paid.length + '명', 'ok') + kpi('미납', won(sum(unpaid)), unpaid.length + '명', unpaid.length ? 'danger' : 'ok') + kpi('수납률', (list.length ? Math.round(paid.length / list.length * 100) : 0) + '%', '') + '</div>' +
      '<div class="card card-flush"><table class="rtable"><thead><tr><th>학생</th><th>담당</th><th>원비</th><th>상태</th><th>납부일 · 방법</th><th></th></tr></thead><tbody>' + list.map(function (x) {
        var s = student(x.studentId);
        return '<tr><td data-label="학생"><b>' + esc(s.name) + '</b> <span class="muted small">' + esc(s.grade) + ' · ' + esc(s.guardian) + '</span></td><td data-label="담당">' + esc(tName(s.teacherId)) + '</td><td data-label="원비">' + won(x.amount) + '</td><td data-label="상태">' + (x.status === 'paid' ? badge('납부 완료', 'ok') : badge('미납', 'danger')) + '</td><td data-label="납부일 · 방법">' + (x.status === 'paid' ? fmtDate(x.paidAt) + ' · ' + esc(x.method) : '-') + '</td><td class="td-act">' + (x.status === 'paid' ? '<button class="btn btn-ghost btn-sm" data-act="unpay" data-pid="' + x.id + '">납부 취소</button>' : '<button class="btn btn-sm" data-act="pay" data-pid="' + x.id + '">납부 처리</button>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
  }

  // ───────── 화면: 문제은행
  var AREAS = ['음이름', '박자·리듬', '음정', '조표', '화음', '악상기호'];
  function stars(n) { return '<span class="stars" aria-label="난이도 ' + n + '">' + [1, 2, 3].map(function (i) { return '<i class="' + (i <= n ? 'on' : '') + '">' + icon('star') + '</i>'; }).join('') + '</span>'; }
  function levelName(n) { return ['', '기초', '보통', '도전'][n]; }
  function viewQuizBank(p, q) {
    var area = q.get('area') || '', level = +(q.get('level') || 0);
    var list = DB.questions.filter(function (x) { return (!area || x.area === area) && (!level || x.level === level); });
    function link(a, l) { var ps = []; if (a) ps.push('area=' + encodeURIComponent(a)); if (l) ps.push('level=' + l); return '#/quiz' + (ps.length ? '?' + ps.join('&') : ''); }
    var sel = ui.selectedQ.filter(function (id) { return question(id); });
    return pageHead('음악이론 문제은행', '전체 ' + DB.questions.length + '문제 · 문제를 체크해서 시험지(숙제)를 만들 수 있어요', '<a class="btn btn-outline" href="#/quiz/new">' + icon('plus') + '문제 등록</a>') +
      '<div class="filters"><div class="chips"><a class="chip ' + (!area ? 'on' : '') + '" href="' + link('', level) + '">전체 영역</a>' + AREAS.map(function (a) { var n = DB.questions.filter(function (x) { return x.area === a; }).length; return '<a class="chip ' + (area === a ? 'on' : '') + '" href="' + link(a, level) + '">' + a + ' <span>' + n + '</span></a>'; }).join('') + '</div>' +
      '<div class="chips"><a class="chip ' + (!level ? 'on' : '') + '" href="' + link(area, 0) + '">모든 난이도</a>' + [1, 2, 3].map(function (l) { return '<a class="chip ' + (level === l ? 'on' : '') + '" href="' + link(area, l) + '">' + levelName(l) + '</a>'; }).join('') + '</div></div>' +
      '<div class="sel-bar ' + (sel.length ? 'show' : '') + '"><span><b>' + sel.length + '문제</b> 선택됨</span><button class="btn btn-ghost btn-sm" data-act="clearSel">선택 해제</button><a class="btn btn-sm" href="#/quiz/sets/new">' + icon('doc') + '시험지 만들기</a></div>' +
      (list.length ? '<div class="q-grid">' + list.map(function (x) {
        var acc = qAccuracy(x.id), on = sel.indexOf(x.id) >= 0;
        return '<article class="q-card ' + (on ? 'sel' : '') + '"><div class="q-top"><label class="q-check"><input type="checkbox" data-act="selQ" data-qid="' + x.id + '"' + (on ? ' checked' : '') + '><span>선택</span></label>' + badge(x.area, 'primary') + stars(x.level) + '<span class="spacer"></span><a class="link small" href="#/quiz/edit/' + x.id + '">수정</a></div><p class="q-text">' + esc(x.text) + '</p>' + (x.staff ? staffSVG(x.staff.clef, x.staff.note) : '') + '<ol class="q-choices">' + x.choices.map(function (c, i) { return '<li class="' + (i === x.answer ? 'ans' : '') + '">' + esc(c) + (i === x.answer ? ' ' + icon('check') : '') + '</li>'; }).join('') + '</ol><div class="q-foot"><span class="muted small">' + (acc == null ? '아직 푼 학생 없음' : '학생 정답률 ' + acc + '%') + '</span>' + (acc != null ? '<div class="meter sm ' + (acc < 70 ? 'low' : '') + '"><i style="width:' + acc + '%"></i></div>' : '') + '</div></article>';
      }).join('') + '</div>' : empty('조건에 맞는 문제가 없어요', '다른 영역이나 난이도를 골라 보거나 새 문제를 등록해 보세요.', '<a class="btn" href="#/quiz/new">문제 등록</a>'));
  }
  function noteOptions(clef, cur) {
    var list = clef === 'bass' ? ['E2', 'F2', 'G2', 'A2', 'B2', 'C3', 'D3', 'E3', 'F3', 'G3', 'A3', 'B3', 'C4'] : ['A3', 'B3', 'C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'];
    var ko = { C: '도', D: '레', E: '미', F: '파', G: '솔', A: '라', B: '시' };
    return list.map(function (n) { return '<option value="' + n + '"' + (n === cur ? ' selected' : '') + '>' + ko[n[0]] + ' (' + n + ')</option>'; }).join('');
  }
  function viewQuizEdit(p) {
    var x = p.id ? question(p.id) : null;
    if (p.id && !x) return empty('문제를 찾을 수 없어요', '', '<a class="btn" href="#/quiz">문제 목록으로</a>');
    var v = x || { area: '음이름', level: 1, text: '', staff: null, choices: ['', '', '', ''], answer: 0, explain: '' };
    var clef = v.staff ? v.staff.clef : '', note = v.staff ? v.staff.note : 'G4';
    return '<a class="back" href="#/quiz">' + icon('chevL') + '문제 목록</a>' + pageHead(x ? '문제 수정' : '새 문제 등록', '보기 4개 중 정답 하나를 고르세요. 저장하면 문제 목록과 시험지 만들기에 바로 나타나요.') +
      '<form class="grid-2 wide-left" data-form="question" data-qid="' + (x ? x.id : '') + '"><section class="card"><div class="form-grid">' +
      '<label class="field"><span>영역</span><select name="area">' + AREAS.map(function (a) { return '<option' + (a === v.area ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' +
      '<label class="field"><span>난이도</span><select name="level">' + [1, 2, 3].map(function (l) { return '<option value="' + l + '"' + (l === v.level ? ' selected' : '') + '>' + levelName(l) + '</option>'; }).join('') + '</select></label>' +
      '<label class="field full"><span>문제 *</span><textarea name="text" rows="2" required maxlength="200" placeholder="예: 그림의 음표는 어떤 음일까요?">' + esc(v.text) + '</textarea></label>' +
      '<label class="field"><span>악보 그림</span><select name="clef" data-preview-src><option value="">넣지 않음</option><option value="treble"' + (clef === 'treble' ? ' selected' : '') + '>높은음자리표</option><option value="bass"' + (clef === 'bass' ? ' selected' : '') + '>낮은음자리표</option></select></label>' +
      '<label class="field"><span>음표 위치</span><select name="note" data-preview-src' + (clef ? '' : ' disabled') + '>' + noteOptions(clef || 'treble', note) + '</select></label>' +
      '<fieldset class="field full"><legend>보기 (정답에 체크) *</legend>' + [0, 1, 2, 3].map(function (i) { return '<div class="choice-edit"><label class="radio"><input type="radio" name="answer" value="' + i + '"' + (i === v.answer ? ' checked' : '') + '><span>' + (i + 1) + '번 정답</span></label><input name="c' + i + '" required maxlength="40" value="' + esc(v.choices[i]) + '" placeholder="보기 ' + (i + 1) + '" aria-label="보기 ' + (i + 1) + '"></div>'; }).join('') + '</fieldset>' +
      '<label class="field full"><span>해설 (채점 후 학생에게 보여요)</span><textarea name="explain" rows="3" maxlength="300" placeholder="왜 정답인지 아이 눈높이로 적어 주세요">' + esc(v.explain) + '</textarea></label>' +
      '</div><div class="form-actions"><a class="btn btn-ghost" href="#/quiz">취소</a><button class="btn" type="submit">' + (x ? '수정 저장' : '문제 저장') + '</button></div></section>' +
      '<aside class="card"><h2 class="card-title">미리보기 — 악보 그림</h2><div id="staff-preview">' + (clef ? staffSVG(clef, note) : '<p class="muted small">악보 그림을 넣으면 여기에서 바로 확인할 수 있어요.</p>') + '</div><p class="muted small">음표는 온음표로 그려지고, 학생 화면에도 똑같이 보여요.</p></aside></form>';
  }

  function setStatus(set) {
    if (!set.assigned.length) return badge('배정 전', 'muted');
    if (set.due < TODAY) return badge('마감', 'muted');
    return badge('진행 중', 'primary');
  }
  function viewSets() {
    var list = DB.quizSets.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    return pageHead('시험지·숙제', '시험지를 학생에게 배정하면 학부모 휴대폰 “숙제”에 바로 나타나요.', '<a class="btn" href="#/quiz/sets/new">' + icon('plus') + '새 시험지</a>') +
      (list.length ? '<div class="set-list">' + list.map(function (s) {
        var n = DB.submissions.filter(function (x) { return x.setId === s.id; }).length, pct = s.assigned.length ? Math.round(n / s.assigned.length * 100) : 0;
        return '<article class="card set-card"><div class="row-between"><div><h3>' + esc(s.title) + '</h3><p class="muted small">' + s.questionIds.length + '문제 · 마감 ' + fmtDate(s.due) + ' · 출제 ' + esc(tName(s.createdBy)) + '</p></div>' + setStatus(s) + '</div>' +
          (s.assigned.length ? '<div class="prog-line"><span class="small">제출 ' + n + '/' + s.assigned.length + '명</span><div class="meter"><i style="width:' + pct + '%"></i></div></div>' : '<p class="muted small">아직 배정한 학생이 없어요.</p>') +
          '<div class="set-actions"><a class="btn btn-ghost btn-sm" href="#/quiz/sets/edit/' + s.id + '">' + (s.assigned.length ? '수정·추가 배정' : '학생 배정하기') + '</a>' + (s.assigned.length ? '<a class="btn btn-outline btn-sm" href="#/quiz/results?set=' + s.id + '">채점 결과</a>' : '') + '</div></article>';
      }).join('') + '</div>' : empty('아직 시험지가 없어요', '문제은행에서 문제를 골라 첫 시험지를 만들어 보세요.', '<a class="btn" href="#/quiz/sets/new">새 시험지</a>'));
  }
  function viewSetEdit(p) {
    var set = p.id ? qset(p.id) : null;
    if (p.id && !set) return empty('시험지를 찾을 수 없어요', '', '<a class="btn" href="#/quiz/sets">시험지 목록으로</a>');
    var qids = set ? set.questionIds : ui.selectedQ.filter(function (id) { return question(id); });
    var assigned = set ? set.assigned : [];
    // 문제 목록에서 고르지 않고 바로 들어오면 빈 화면 대신 추천 묶음을 미리 골라 둔다
    var suggested = !set && !qids.length;
    if (suggested) {
      qids = ['q17', 'q19', 'q1', 'q2'].filter(function (id) { return question(id); });
      assigned = ['s1', 's7'].filter(function (id) { var s = student(id); return s && s.active; });
    }
    var title = set ? set.title : suggested ? '12월 4주 음이름 복습' : '12월 4주 숙제';
    var due = set ? set.due : addDays(TODAY, 7);
    return '<a class="back" href="#/quiz/sets">' + icon('chevL') + '시험지 목록</a>' + pageHead(set ? '시험지 수정' : '새 시험지 만들기', '문제와 학생을 고르고 저장하면 학부모 화면 숙제 목록에 바로 나타나요.') +
      (suggested ? '<p class="notice">' + icon('bell') + '이번 주 음이름 복습용으로 문제 ' + qids.length + '개와 학생 ' + assigned.length + '명을 미리 골라 두었어요. 체크를 바꾸고 [저장하고 숙제 보내기]를 누르면 돼요.</p>' : '') +
      '<form data-form="set" data-setid="' + (set ? set.id : '') + '"><div class="grid-2"><section class="card"><div class="form-grid"><label class="field full"><span>시험지 이름 *</span><input name="title" required maxlength="40" value="' + esc(title) + '"></label><label class="field"><span>마감일</span><input type="date" name="due" value="' + due + '" required></label></div>' +
      '<h3 class="sub-title">문제 고르기 <span class="muted small" data-count="q">' + qids.length + '개 선택</span></h3><div class="check-list">' + AREAS.map(function (a) {
        var qs = DB.questions.filter(function (x) { return x.area === a; }); if (!qs.length) return '';
        return '<div class="check-group"><div class="check-group-h">' + a + '</div>' + qs.map(function (x) { return '<label class="check-item"><input type="checkbox" name="q" value="' + x.id + '"' + (qids.indexOf(x.id) >= 0 ? ' checked' : '') + '><span>' + esc(x.text) + (x.staff ? ' <span class="muted small">(' + ({ C: '도', D: '레', E: '미', F: '파', G: '솔', A: '라', B: '시' })[x.staff.note[0]] + ' 악보)</span>' : '') + '</span>' + stars(x.level) + '</label>'; }).join('') + '</div>';
      }).join('') + '</div></section>' +
      '<section class="card sticky-card"><div class="row-between"><h3 class="sub-title">배정할 학생 <span class="muted small" data-count="s">' + assigned.length + '명 선택</span></h3><button type="button" class="btn btn-ghost btn-sm" data-act="checkAllStudents">전체 선택</button></div><div class="check-list">' + activeStudents().map(function (s) {
        var done = set && submission(set.id, s.id);
        return '<label class="check-item"><input type="checkbox" name="s" value="' + s.id + '"' + (assigned.indexOf(s.id) >= 0 ? ' checked' : '') + (done ? ' disabled' : '') + '><span><b>' + esc(s.name) + '</b> <span class="muted small">' + esc(s.grade) + ' · ' + esc(s.instrument) + ' · ' + esc(tName(s.teacherId)) + '</span></span>' + (done ? badge('제출함', 'ok') : '') + '</label>';
      }).join('') + '</div><div class="form-actions"><a class="btn btn-ghost" href="#/quiz/sets">취소</a><button class="btn" type="submit">저장하고 숙제 보내기</button></div></section></div></form>';
  }
  function viewResults(p, q) {
    var sets = DB.quizSets.filter(function (s) { return s.assigned.length; }).sort(function (a, b) { return a.created < b.created ? 1 : -1; });
    if (!sets.length) return pageHead('채점 결과') + empty('배정된 시험지가 없어요', '시험지를 만들어 학생에게 보내면 결과가 여기에 모여요.', '<a class="btn" href="#/quiz/sets/new">새 시험지</a>');
    var set = qset(q.get('set')) || sets[0];
    var subs = DB.submissions.filter(function (x) { return x.setId === set.id; });
    var avg = subs.length ? Math.round(subs.reduce(function (a, b) { return a + b.score; }, 0) / subs.length) : null;
    var qstats = set.questionIds.map(function (qid, i) {
      var x = question(qid), ok = subs.filter(function (s) { return s.answers[qid] === x.answer; }).length;
      return { i: i, x: x, rate: subs.length ? Math.round(ok / subs.length * 100) : null };
    });
    // 정답률 70% 미만 문항만 "다시 설명할 문제"로 본다
    var RETEACH = 70;
    var weak = qstats.filter(function (s) { return s.rate != null && s.rate < RETEACH; }).sort(function (a, b) { return a.rate - b.rate; });
    var worst = weak[0];
    return pageHead('채점 결과', '학생이 제출하는 순간 자동으로 채점돼요.') +
      '<div class="toolbar"><select data-act-change="pickSet" aria-label="시험지 선택">' + sets.map(function (s) { return '<option value="' + s.id + '"' + (s.id === set.id ? ' selected' : '') + '>' + esc(s.title) + '</option>'; }).join('') + '</select>' + setStatus(set) + '</div>' +
      '<div class="kpis">' + kpi('제출', subs.length + '/' + set.assigned.length + '명', '마감 ' + fmtDate(set.due)) + kpi('평균 점수', avg == null ? '-' : avg + '점', '') + kpi('최고 점수', subs.length ? Math.max.apply(null, subs.map(function (s) { return s.score; })) + '점' : '-', '', 'ok') + kpi('다시 설명할 문제', worst ? weak.map(function (s) { return (s.i + 1) + '번'; }).join(', ') : subs.length ? '없음' : '-', worst ? '정답률 ' + worst.rate + '%' + (weak.length > 1 ? ' 외 ' + (weak.length - 1) + '문항' : '') + ' · 기준 ' + RETEACH + '% 미만' : subs.length ? '모든 문항 정답률 ' + RETEACH + '% 이상' : '제출 후 계산돼요', worst ? 'warn' : subs.length ? 'ok' : '') + '</div>' +
      '<div class="grid-2"><section class="card card-flush"><table class="rtable"><thead><tr><th>학생</th><th>제출</th><th>점수</th><th>틀린 문제</th></tr></thead><tbody>' + set.assigned.map(function (sid) {
        var s = student(sid); if (!s) return '';
        var sub = submission(set.id, sid);
        var wrong = sub ? set.questionIds.map(function (qid, i) { return sub.answers[qid] === question(qid).answer ? null : (i + 1) + '번'; }).filter(Boolean) : [];
        return '<tr><td data-label="학생"><b>' + esc(s.name) + '</b> <span class="muted small">' + esc(s.grade) + '</span></td><td data-label="제출">' + (sub ? badge(fmtShort(sub.date) + ' 제출', 'ok') : badge('미제출', 'warn')) + '</td><td data-label="점수">' + (sub ? '<b>' + sub.score + '점</b>' : '-') + '</td><td data-label="틀린 문제">' + (sub ? (wrong.length ? wrong.join(', ') : '모두 정답') : '-') + '</td></tr>';
      }).join('') + '</tbody></table></section>' +
      '<section class="card"><h2 class="card-title">' + icon('chart') + '문항별 정답률</h2>' + qstats.map(function (s) {
        return '<div class="q-stat"><div class="row-between"><span class="small"><b>' + (s.i + 1) + '번</b> ' + esc(s.x.text.length > 30 ? s.x.text.slice(0, 30) + '…' : s.x.text) + ' <span class="muted">· ' + esc(s.x.area) + '</span></span><b class="small">' + (s.rate == null ? '-' : s.rate + '%') + '</b></div><div class="meter ' + (s.rate != null && s.rate < RETEACH ? 'low' : '') + '"><i style="width:' + (s.rate || 0) + '%"></i></div></div>';
      }).join('') + '<p class="muted small">정답률 ' + RETEACH + '% 미만 문항은 주황색으로 표시돼요.</p></section></div>';
  }

  // ───────── 화면: 성장리포트
  function reportStatus(sid, month) {
    var r = getReport(sid, month);
    if (!r) return badge('작성 전', 'muted');
    return r.published ? badge('공개됨', 'ok') : badge('작성 중', 'warn');
  }
  function viewReportList(p, q) {
    var month = q.get('month') || '2026-12';
    if (REPORT_MONTHS.indexOf(month) < 0) month = '2026-12';
    var list = activeStudents().filter(function (s) { return s.joined.slice(0, 7) <= month; });
    var pub = list.filter(function (s) { var r = getReport(s.id, month); return r && r.published; }).length;
    return pageHead('학생 성장리포트', '출석률과 이론 점수는 자동으로 모이고, 선생님은 평가와 한마디만 적으면 돼요.') +
      '<div class="tabs">' + REPORT_MONTHS.map(function (m) { return '<a class="tab ' + (m === month ? 'on' : '') + '" href="#/report?month=' + m + '">' + mLabel(m) + '</a>'; }).join('') + '</div>' +
      '<div class="kpis kpis-3">' + kpi(mLabel(month) + ' 리포트 공개', pub + '/' + list.length + '명', '', pub === list.length ? 'ok' : 'warn') + kpi('작성 중', list.filter(function (s) { var r = getReport(s.id, month); return r && !r.published; }).length + '명') + kpi('작성 전', list.filter(function (s) { return !getReport(s.id, month); }).length + '명') + '</div>' +
      '<div class="report-grid">' + list.map(function (s) {
        var a = attStats(s.id, month), sc = theoryScore(s.id, month);
        return '<a class="card report-card" href="#/report/' + s.id + '?month=' + month + '"><div class="row-between"><b>' + esc(s.name) + '</b>' + reportStatus(s.id, month) + '</div><span class="muted small">' + esc(s.grade) + ' · ' + esc(s.instrument) + ' · ' + esc(s.book) + '</span><div class="mini-stats"><span>출석률 <b>' + (a.rate == null ? '-' : a.rate + '%') + '</b></span><span>이론 <b>' + (sc == null ? '-' : sc + '점') + '</b></span></div></a>';
      }).join('') + '</div>';
  }
  function reportCharts(sid, month, skills) {
    var prev = prevMonth(month), pr = prev && getReport(sid, prev);
    var scores = REPORT_MONTHS.filter(function (m) { return m <= month; }).map(function (m) { return { label: mLabel(m), value: theoryScore(sid, m) }; });
    var att = REPORT_MONTHS.filter(function (m) { return m <= month; }).map(function (m) { var a = attStats(sid, m); return { label: mLabel(m), value: a.rate == null ? 0 : a.rate, hl: m === month }; });
    var series = [{ values: skills, cls: 's-now', label: mLabel(month) }];
    if (pr) series.unshift({ values: pr.skills, cls: 's-prev', label: mLabel(prev) });
    return { radar: radarChart(DB.skillKeys, series), scores: lineChart(scores, { label: '음악이론 점수 추이' }), att: barChart(att, { max: 100, fmt: function (v) { return v + '%'; }, label: '월별 출석률', h: 190 }) };
  }
  function viewReport(p, q) {
    var s = student(p.id);
    if (!s) return empty('학생을 찾을 수 없어요', '', '<a class="btn" href="#/report">리포트 목록으로</a>');
    var month = q.get('month') || '2026-12';
    if (REPORT_MONTHS.indexOf(month) < 0) month = '2026-12';
    var r = getReport(s.id, month), prev = prevMonth(month), pr = prev && getReport(s.id, prev);
    var skills = r ? r.skills : (pr ? clone(pr.skills) : { '리듬감': 3, '음감': 3, '테크닉': 3, '표현력': 3, '이론': 3 });
    var a = attStats(s.id, month), sc = theoryScore(s.id, month), psc = prev ? theoryScore(s.id, prev) : null;
    var ch = reportCharts(s.id, month, skills);
    return '<a class="back" href="#/report?month=' + month + '">' + icon('chevL') + mLabel(month) + ' 리포트 목록</a>' +
      pageHead(s.name + ' · ' + fmtMonth(month) + ' 성장리포트', esc(s.grade) + ' · ' + esc(s.instrument) + ' · 담당 ' + esc(tName(s.teacherId)) + ' · ' + reportStatus(s.id, month), (r && r.published ? '<a class="btn btn-outline" href="#/parent/report?role=parent&month=' + month + '"' + (s.id !== PARENT_OF ? ' hidden' : '') + '>학부모 화면에서 확인</a>' : '')) +
      '<div class="tabs">' + REPORT_MONTHS.filter(function (m) { return m >= s.joined.slice(0, 7); }).map(function (m) { return '<a class="tab ' + (m === month ? 'on' : '') + '" href="#/report/' + s.id + '?month=' + m + '">' + mLabel(m) + '</a>'; }).join('') + '</div>' +
      '<div class="kpis">' + kpi('출석률', a.rate == null ? '-' : a.rate + '%', '출석 ' + a.P + ' · 지각 ' + a.L + ' · 결석 ' + a.A, 'ok') + kpi('이론 점수', sc == null ? '-' : sc + '점', sc != null && psc != null ? '지난달보다 ' + (sc - psc >= 0 ? '+' : '') + (sc - psc) + '점' : '이번 달 숙제 기준') + kpi('교재 진도', esc(s.book), s.progress + '% 진행') + kpi('자동 집계', '운영·문제은행', '선생님이 따로 입력하지 않아요') + '</div>' +
      '<div class="grid-2"><section class="card"><h2 class="card-title">' + icon('star') + '영역별 평가 <span class="muted small">' + (pr ? mLabel(prev) + '과 비교' : '') + '</span></h2><div id="radar">' + ch.radar + '</div></section>' +
      '<section class="card"><h2 class="card-title">' + icon('chart') + '음악이론 점수 추이</h2>' + ch.scores + '<h3 class="sub-title">월별 출석률</h3>' + ch.att + '</section></div>' +
      '<form class="card" data-form="report" data-sid="' + s.id + '" data-month="' + month + '"><h2 class="card-title">' + icon('doc') + '선생님 평가·한마디</h2><div class="skill-grid">' + DB.skillKeys.map(function (k) {
        return '<label class="field skill"><span>' + k + ' <output>' + skills[k] + '</output>/5</span><input type="range" min="1" max="5" step="1" name="sk_' + k + '" value="' + skills[k] + '" data-skill="' + k + '" data-out></label>';
      }).join('') + '</div><div class="form-grid"><div class="field full"><div class="row-between"><span>선생님 한마디</span><button type="button" class="btn btn-ghost btn-sm" data-act="autoSentence" data-sid="' + s.id + '" data-month="' + month + '">이번 달 기록으로 첫 문장 넣기</button></div><textarea name="comment" rows="4" maxlength="500" aria-label="선생님 한마디" placeholder="이번 달 잘한 점과 함께 연습할 점을 적어 주세요">' + esc(r ? r.comment : '') + '</textarea></div><label class="field full"><span>다음 달 목표</span><input name="goal" maxlength="60" value="' + esc(r ? r.goal : '') + '" placeholder="예: 셈여림 기호 지키며 한 곡 완성하기"></label></div>' +
      '<div class="form-actions">' + (r && r.published ? '<span class="muted small">' + fmtDate(r.publishedAt) + ' 공개됨</span><button type="button" class="btn btn-ghost" data-act="unpublish" data-sid="' + s.id + '" data-month="' + month + '">공개 취소</button><button class="btn" type="submit" name="mode" value="publish">수정 내용 공개</button>' : '<button class="btn btn-ghost" type="submit" name="mode" value="draft">임시 저장</button><button class="btn" type="submit" name="mode" value="publish">학부모에게 공개</button>') + '</div></form>';
  }

  // ───────── 화면: 학부모 (휴대폰 우선)
  function nextLesson(s) {
    for (var i = 1; i <= 7; i++) { var d = addDays(TODAY, i); if (s.days.indexOf(wd(d)) >= 0) return d; }
    return null;
  }
  function parentSets(sid) { return DB.quizSets.filter(function (q) { return q.assigned.indexOf(sid) >= 0; }).sort(function (a, b) { return a.due < b.due ? 1 : -1; }); }
  function viewParentHome() {
    var s = student(PARENT_OF), month = TODAY.slice(0, 7), a = attStats(s.id, month);
    var todo = lic(ACADEMY, 'quiz') ? parentSets(s.id).filter(function (q) { return !submission(q.id, s.id) && q.due >= TODAY; }) : [];
    var pubs = DB.reports.filter(function (r) { return r.studentId === s.id && r.published; }).sort(function (x, y) { return x.month < y.month ? 1 : -1; });
    var pay = DB.payments.filter(function (x) { return x.studentId === s.id && x.month === month; })[0];
    var todaySt = (DB.attendance[TODAY] || {})[s.id], isToday = s.days.indexOf(wd(TODAY)) >= 0;
    var nl = nextLesson(s);
    return '<div class="p-hello"><span class="muted small">' + esc(academy().name) + '</span><h1>' + esc(s.name) + ' ' + esc(s.guardian) + ', 안녕하세요</h1><p class="muted small">' + esc(s.grade) + ' · ' + esc(s.instrument) + ' · ' + esc(tName(s.teacherId)) + '</p></div>' +
      '<section class="p-card p-today"><div><span class="muted small">오늘 ' + fmtDate(TODAY) + '</span><b>' + (isToday ? esc(s.time) + ' 수업' : '오늘은 수업이 없어요') + '</b></div>' + (isToday ? (todaySt ? badge(ST_LABEL[todaySt] + ' 확인', todaySt === 'A' ? 'danger' : 'ok') : badge('등원 전', 'muted')) : '') + '</section>' +
      (todo.length ? '<a class="p-card p-alert" href="#/parent/quiz/' + todo[0].id + '">' + icon('bell') + '<div><b>이론 숙제가 ' + todo.length + '개 있어요</b><span class="small">' + esc(todo[0].title) + ' · ' + fmtShort(todo[0].due) + '까지</span></div>' + icon('chevR') + '</a>' : '') +
      '<div class="p-stats"><a class="p-card" href="#/parent/attend"><span class="muted small">12월 출석</span><b>' + (a.rate == null ? '-' : a.rate + '%') + '</b><span class="small">' + (a.P + a.L) + '/' + a.total + '회</span></a><a class="p-card" href="#/parent/attend"><span class="muted small">12월 원비</span><b>' + (pay ? (pay.status === 'paid' ? '납부 완료' : '미납') : '-') + '</b><span class="small">' + (pay ? won(pay.amount) : '') + '</span></a></div>' +
      '<section class="p-card"><div class="row-between"><b>다음 수업</b><span>' + (nl ? fmtDate(nl) + ' ' + esc(s.time) : '-') + '</span></div><div class="row-between"><span class="muted small">현재 교재</span><span class="small">' + esc(s.book) + ' · ' + s.progress + '%</span></div><div class="meter"><i style="width:' + s.progress + '%"></i></div></section>' +
      (lic(ACADEMY, 'report') ? (pubs.length ? '<a class="p-card p-report" href="#/parent/report?month=' + pubs[0].month + '"><span class="eyebrow">' + mLabel(pubs[0].month) + ' 성장리포트</span><p>“' + esc(pubs[0].comment.length > 70 ? pubs[0].comment.slice(0, 70) + '…' : pubs[0].comment) + '”</p><span class="link small">리포트 전체 보기 ' + icon('chevR') + '</span></a>' : '') : '');
  }
  function viewParentQuizList() {
    var s = student(PARENT_OF), sets = parentSets(s.id);
    return '<h1 class="p-title">이론 숙제</h1>' + (sets.length ? sets.map(function (q) {
      var sub = submission(q.id, s.id);
      return '<a class="p-card p-set" href="#/parent/quiz/' + q.id + '"><div><b>' + esc(q.title) + '</b><span class="muted small">' + q.questionIds.length + '문제 · ' + fmtDate(q.due) + '까지</span></div>' + (sub ? '<span class="p-score">' + sub.score + '점</span>' : q.due < TODAY ? badge('마감', 'muted') : badge('풀기', 'primary')) + '</a>';
    }).join('') : empty('받은 숙제가 없어요', '선생님이 숙제를 보내면 여기에 나타나요.'));
  }
  function viewParentQuiz(p) {
    var s = student(PARENT_OF), set = qset(p.id);
    if (!set || set.assigned.indexOf(s.id) < 0) return empty('숙제를 찾을 수 없어요', '', '<a class="btn" href="#/parent/quiz">숙제 목록으로</a>');
    var sub = submission(set.id, s.id);
    var head = '<a class="back" href="#/parent/quiz">' + icon('chevL') + '숙제 목록</a><h1 class="p-title">' + esc(set.title) + '</h1>';
    if (sub) {
      var ok = set.questionIds.filter(function (qid) { return sub.answers[qid] === question(qid).answer; }).length;
      return head + '<section class="p-card p-result"><span class="muted small">' + fmtDate(sub.date) + ' 제출 · 자동 채점</span><b class="big">' + sub.score + '점</b><span>' + set.questionIds.length + '문제 중 ' + ok + '문제 정답</span></section>' +
        set.questionIds.map(function (qid, i) {
          var x = question(qid), mine = sub.answers[qid], right = mine === x.answer;
          return '<section class="p-card p-q ' + (right ? 'right' : 'wrong') + '"><div class="row-between"><b>' + (i + 1) + '번</b>' + (right ? badge('정답', 'ok') : badge('다시 보기', 'danger')) + '</div><p>' + esc(x.text) + '</p>' + (x.staff ? staffSVG(x.staff.clef, x.staff.note) : '') + '<p class="small">내 답: <b>' + esc(x.choices[mine] || '-') + '</b>' + (right ? '' : ' · 정답: <b>' + esc(x.choices[x.answer]) + '</b>') + '</p><p class="explain small">' + esc(x.explain) + '</p></section>';
        }).join('');
    }
    if (set.due < TODAY) return head + empty('마감된 숙제예요', '선생님께 다시 보내 달라고 요청해 주세요.');
    // 고른 답은 제출 전까지 이 기기에 임시 저장 — 중간에 나갔다 와도 이어서 푼다
    var draft = (DB.drafts && DB.drafts[set.id]) || {}, nDraft = Object.keys(draft).length;
    return head + '<p class="muted small p-sub">' + set.questionIds.length + '문제 · ' + fmtDate(set.due) + '까지 · 제출하면 바로 채점돼요' + (nDraft ? ' · <b data-draft-count>' + nDraft + '문제 고름</b>' : ' · <b data-draft-count></b>') + '</p><form data-form="solve" data-setid="' + set.id + '">' + set.questionIds.map(function (qid, i) {
      var x = question(qid);
      return '<fieldset class="p-card p-q"><legend><b>' + (i + 1) + '번</b> ' + esc(x.text) + '</legend>' + (x.staff ? staffSVG(x.staff.clef, x.staff.note) : '') + '<div class="p-choices">' + x.choices.map(function (c, ci) { return '<label class="p-choice"><input type="radio" name="' + qid + '" value="' + ci + '" data-draft="' + set.id + '"' + (draft[qid] === ci ? ' checked' : '') + '><span>' + esc(c) + '</span></label>'; }).join('') + '</div></fieldset>';
    }).join('') + '<button class="btn btn-block btn-lg" type="submit">제출하고 채점 받기</button></form>';
  }
  function viewParentReport(p, q) {
    var s = student(PARENT_OF);
    var pubs = DB.reports.filter(function (r) { return r.studentId === s.id && r.published; }).sort(function (x, y) { return x.month < y.month ? -1 : 1; });
    if (!pubs.length) return '<h1 class="p-title">성장리포트</h1>' + empty('아직 공개된 리포트가 없어요', '선생님이 리포트를 공개하면 알려 드려요.');
    var month = q.get('month'), r = pubs.filter(function (x) { return x.month === month; })[0] || pubs[pubs.length - 1];
    var a = attStats(s.id, r.month), sc = theoryScore(s.id, r.month), ch = reportCharts(s.id, r.month, r.skills);
    return '<h1 class="p-title">성장리포트</h1><div class="tabs tabs-sm">' + pubs.map(function (x) { return '<a class="tab ' + (x.month === r.month ? 'on' : '') + '" href="#/parent/report?month=' + x.month + '">' + mLabel(x.month) + '</a>'; }).join('') + '</div>' +
      '<section class="p-card p-rhead"><span class="eyebrow">' + fmtMonth(r.month) + '</span><b>' + esc(s.name) + ' 학생의 한 달</b><span class="muted small">' + esc(tName(r.teacherId)) + ' · ' + fmtDate(r.publishedAt) + '</span></section>' +
      '<div class="p-stats p-stats-3"><div class="p-card"><span class="muted small">출석률</span><b>' + (a.rate == null ? '-' : a.rate + '%') + '</b></div><div class="p-card"><span class="muted small">이론 점수</span><b>' + (sc == null ? '-' : sc + '점') + '</b></div><div class="p-card"><span class="muted small">교재</span><b class="b-sm">' + esc(r.book) + '</b></div></div>' +
      '<section class="p-card"><b>선생님 한마디</b><p class="comment">' + esc(r.comment || '선생님이 한마디를 준비하고 있어요.') + '</p>' + (r.goal ? '<div class="goal">' + icon('star') + '<span>다음 달 목표 · <b>' + esc(r.goal) + '</b></span></div>' : '') + '</section>' +
      '<section class="p-card"><b>영역별 평가</b>' + ch.radar + '</section><section class="p-card"><b>음악이론 점수</b>' + ch.scores + '</section><p class="muted small center">평가는 담당 선생님의 수업 관찰을 바탕으로 해요.</p>';
  }
  function viewParentAttend(p, q) {
    var s = student(PARENT_OF), months = ['2026-10', '2026-11', '2026-12'];
    var month = months.indexOf(q.get('month')) >= 0 ? q.get('month') : '2026-12', a = attStats(s.id, month);
    var pays = DB.payments.filter(function (x) { return x.studentId === s.id; }).sort(function (x, y) { return x.month < y.month ? 1 : -1; });
    return '<h1 class="p-title">출석·원비</h1><div class="tabs tabs-sm">' + months.map(function (m) { return '<a class="tab ' + (m === month ? 'on' : '') + '" href="#/parent/attend?month=' + m + '">' + mLabel(m) + '</a>'; }).join('') + '</div>' +
      '<section class="p-card"><div class="row-between"><b>' + mLabel(month) + ' 출석</b><span class="small">출석 ' + a.P + ' · 지각 ' + a.L + ' · 결석 ' + a.A + '</span></div>' + miniCalendar(s.id, month) + '</section>' +
      '<section class="p-card"><b>원비 납부 내역</b><ul class="plain-list">' + pays.map(function (x) { return '<li><span>' + fmtMonth(x.month) + '</span><span>' + won(x.amount) + ' ' + (x.status === 'paid' ? badge('납부', 'ok') : badge('미납', 'danger')) + '</span></li>'; }).join('') + '</ul><p class="muted small">납부 문의는 학원으로 해 주세요.</p></section>';
  }

  // ───────── 화면: 본사 관리자
  function activeLicCount(key) { return DB.academies.filter(function (a) { return a.licenses[key] && a.licenses[key].active; }).length; }
  function viewAdminDash() {
    var buyers = DB.academies.filter(function (a) { return DB.programs.some(function (p) { return a.licenses[p.key] && a.licenses[p.key].active; }); }).length;
    var paidOrders = DB.orders.filter(function (o) { return o.status === '결제 완료'; });
    var months = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12'];
    var rev = months.map(function (m) { return { label: mLabel(m), value: Math.round(paidOrders.filter(function (o) { return o.date.slice(0, 7) === m; }).reduce(function (a, b) { return a + b.amount; }, 0) / 10000), hl: m === TODAY.slice(0, 7) }; });
    var thisMonth = paidOrders.filter(function (o) { return o.date.slice(0, 7) === TODAY.slice(0, 7); }).reduce(function (a, b) { return a + b.amount; }, 0);
    var total = paidOrders.reduce(function (a, b) { return a + b.amount; }, 0);
    return pageHead('판매 현황', '전국 음악학원·교습소에 판매한 프로그램 이용권 현황이에요.', '<a class="btn btn-outline" href="#/admin/licenses">' + icon('shield') + '학원별 이용권</a>') +
      '<div class="kpis">' + kpi('구매 학원', buyers + '곳', '이용 중인 이용권 1개 이상') + kpi('12월 매출', won(thisMonth), '') + kpi('누적 매출', won(total), paidOrders.length + '건') + kpi('세 프로그램 모두', DB.academies.filter(function (a) { return DB.programs.every(function (p) { return a.licenses[p.key] && a.licenses[p.key].active; }); }).length + '곳', '', 'ok') + '</div>' +
      '<div class="grid-2"><section class="card"><h2 class="card-title">' + icon('chart') + '월별 매출 (만 원)</h2>' + barChart(rev, { label: '월별 매출' }) + '</section>' +
      '<section class="card"><h2 class="card-title">' + icon('shield') + '프로그램별 이용 학원</h2>' + DB.programs.map(function (p) { var n = activeLicCount(p.key); return '<div class="q-stat"><div class="row-between"><span>' + icon(p.icon) + ' <b>' + esc(p.name) + '</b></span><b>' + n + '곳</b></div><div class="meter"><i style="width:' + Math.round(n / DB.academies.length * 100) + '%"></i></div></div>'; }).join('') + '<p class="muted small">세 프로그램은 따로 판매되며, 학원마다 필요한 것만 구매해요.</p></section></div>' +
      '<section class="card card-flush"><div class="card-pad row-between"><h2 class="card-title">' + icon('list') + '최근 주문</h2><a class="link small" href="#/admin/orders">전체 보기</a></div>' + ordersTable(DB.orders.slice(0, 6)) + '</section>';
  }
  function ordersTable(list) {
    if (!list.length) return empty('주문이 없어요', '');
    return '<table class="rtable"><thead><tr><th>주문일</th><th>학원</th><th>프로그램</th><th>금액</th><th>결제</th><th>상태</th></tr></thead><tbody>' + list.map(function (o) {
      var a = academy(o.academyId);
      return '<tr><td data-label="주문일">' + fmtDate(o.date) + '</td><td data-label="학원"><b>' + esc(a.name) + '</b>' + (a.demo ? ' ' + badge('시연', 'primary') : '') + '</td><td data-label="프로그램">' + esc(program(o.program).name) + '</td><td data-label="금액">' + won(o.amount) + '</td><td data-label="결제">' + esc(o.method) + '</td><td data-label="상태">' + badge(o.status, o.status === '결제 완료' ? 'ok' : 'muted') + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function viewAdminLicenses() {
    return pageHead('학원별 이용권', '스위치를 끄면 그 학원에서 해당 프로그램이 바로 잠겨요. 구매한 학원만 이용할 수 있어요.') +
      '<div class="toolbar"><label class="search">' + icon('search') + '<input type="search" placeholder="학원·원장 이름으로 찾기" data-filter="lic" aria-label="학원 검색"></label></div>' +
      '<div class="card card-flush"><table class="rtable lic-table" id="lic-table"><thead><tr><th>학원</th><th class="m-hide">지역</th>' + DB.programs.map(function (p) { return '<th>' + esc(p.name) + '</th>'; }).join('') + '</tr></thead><tbody>' + DB.academies.map(function (a) {
        return '<tr data-search="' + esc(a.name + ' ' + a.owner) + '"' + (a.demo ? ' class="row-hl"' : '') + '><td data-label="학원"><b>' + esc(a.name) + '</b>' + (a.demo ? ' ' + badge('시연 중', 'primary') : '') + '<br><span class="muted small">' + esc(a.owner) + ' 원장 · ' + esc(a.type) + '<span class="lic-region"> · ' + esc(a.region) + '</span></span></td><td data-label="지역" class="m-hide">' + esc(a.region) + '</td>' + DB.programs.map(function (p) {
          var l = a.licenses[p.key], on = !!(l && l.active);
          return '<td data-label="' + esc(p.name) + '"><button class="switch ' + (on ? 'on' : '') + '" role="switch" aria-checked="' + on + '" data-act="toggleLic" data-ac="' + a.id + '" data-prog="' + p.key + '" aria-label="' + esc(a.name + ' ' + p.name) + '"><i></i></button><span class="small ' + (on ? '' : 'muted') + '">' + (on ? '~' + l.until.slice(2).replace(/-/g, '.') : l ? '만료·해지' : '미구매') + '</span></td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table><div class="empty-filter" hidden>' + empty('찾는 학원이 없어요', '') + '</div></div>';
  }
  function viewAdminOrders(p, q) {
    var prog = q.get('program') || '';
    var list = DB.orders.filter(function (o) { return !prog || o.program === prog; });
    return pageHead('주문 내역', '판매 페이지에서 구매하면 여기에 바로 쌓여요.') +
      '<div class="chips filters"><a class="chip ' + (!prog ? 'on' : '') + '" href="#/admin/orders">전체 <span>' + DB.orders.length + '</span></a>' + DB.programs.map(function (p) { return '<a class="chip ' + (prog === p.key ? 'on' : '') + '" href="#/admin/orders?program=' + p.key + '">' + esc(p.name) + ' <span>' + DB.orders.filter(function (o) { return o.program === p.key; }).length + '</span></a>'; }).join('') + '</div>' +
      '<div class="card card-flush">' + ordersTable(list) + '</div>';
  }

  // ───────── 이벤트 처리
  var actions = {
    reset: function () {
      if (!confirm('데모 데이터를 처음 상태로 되돌릴까요? 입력한 내용이 모두 사라져요.')) return;
      localStorage.removeItem(KEY); DB = clone(window.SEED); ui.selectedQ = []; setAcademy(DEMO_ACADEMY); save(); render(); toast('데모 데이터를 처음 상태로 되돌렸어요');
    },
    role: function (el) {
      var r = el.dataset.role; role = r; localStorage.setItem(ROLE_KEY, r);
      var h = parseHash(), m = matchRoute(h.path);
      var keep = el.dataset.stay || (m && m.route.roles.indexOf(r) >= 0 && h.path !== '/');
      var base = keep ? '#' + h.path : ROLE_HOME[r];
      var qs = new URLSearchParams(h.q.toString()); qs.delete('role');
      var tail = keep && qs.toString() ? '?' + qs.toString() : '';
      if (h.path === '/' && !el.dataset.stay) base = '#/';
      go(base + tail);
      toast(ROLES[r] + '로 보는 중이에요');
    },
    zoomThumb: function (el) {
      var p = program(el.dataset.prog);
      openModal(p.name + ' · 실제 화면', '<p class="muted small zoom-cap">' + esc(p.thumbCap) + ' — 구매 후 원장님이 보게 되는 화면 그대로예요 (가상 데이터)</p><div class="zoom-page" inert>' + thumbHTML(p) + '</div>', 'modal-wide');
    },
    closeModal: function (el, e) { if (e.target === el || el.classList.contains('icon-btn') || el.tagName === 'BUTTON') closeModal(); },
    att: function (el) {
      var date = el.dataset.date, sid = el.dataset.sid, st = el.dataset.st;
      if (!DB.attendance[date]) DB.attendance[date] = {};
      var s = student(sid);
      if (DB.attendance[date][sid] === st) { delete DB.attendance[date][sid]; toast(s.name + ' 출석 체크를 취소했어요'); }
      else { DB.attendance[date][sid] = st; toast(s.name + ' 학생 ' + ST_LABEL[st] + ' 처리했어요'); }
      save(); render();
    },
    attAll: function (el) {
      var date = el.dataset.date, n = 0;
      if (!DB.attendance[date]) DB.attendance[date] = {};
      scheduled(date).forEach(function (s) { if (!DB.attendance[date][s.id]) { DB.attendance[date][s.id] = 'P'; n++; } });
      save(); render(); toast(n + '명을 출석 처리했어요');
    },
    newStudent: function () {
      openModal('학생 등록', '<form data-form="newStudent">' + studentForm() + '<div class="form-actions"><button type="button" class="btn btn-ghost" data-act="closeModal">취소</button><button class="btn" type="submit">등록</button></div></form>');
    },
    toggleActive: function (el) {
      var s = student(el.dataset.sid); s.active = !s.active; save(); render();
      toast(s.active ? s.name + ' 학생을 재원으로 되돌렸어요' : s.name + ' 학생을 퇴원 처리했어요. 출석부에서 빠져요.');
    },
    pay: function (el) {
      var x = DB.payments.filter(function (p) { return p.id === el.dataset.pid; })[0], s = student(x.studentId);
      openModal('납부 처리', '<form data-form="pay" data-pid="' + x.id + '"><p><b>' + esc(s.name) + '</b> · ' + fmtMonth(x.month) + ' · <b>' + won(x.amount) + '</b></p><div class="form-grid"><label class="field"><span>납부일</span><input type="date" name="paidAt" value="' + TODAY + '" required></label><label class="field"><span>방법</span><select name="method"><option>카드</option><option>계좌이체</option><option>현금</option></select></label></div><div class="form-actions"><button type="button" class="btn btn-ghost" data-act="closeModal">취소</button><button class="btn" type="submit">납부 완료로 저장</button></div></form>');
    },
    unpay: function (el) {
      var x = DB.payments.filter(function (p) { return p.id === el.dataset.pid; })[0];
      x.status = 'unpaid'; x.paidAt = ''; x.method = ''; save(); render(); toast(student(x.studentId).name + ' 원비를 미납으로 되돌렸어요');
    },
    selQ: function (el) {
      var id = el.dataset.qid, i = ui.selectedQ.indexOf(id);
      if (el.checked && i < 0) ui.selectedQ.push(id); else if (!el.checked && i >= 0) ui.selectedQ.splice(i, 1);
      render();
    },
    clearSel: function () { ui.selectedQ = []; render(); },
    checkAllStudents: function (el) {
      var boxes = el.closest('section').querySelectorAll('input[name=s]:not(:disabled)'), all = Array.prototype.every.call(boxes, function (b) { return b.checked; });
      Array.prototype.forEach.call(boxes, function (b) { b.checked = !all; });
      updateCounts(el.closest('form'));
    },
    autoSentence: function (el) {
      var sid = el.dataset.sid, month = el.dataset.month, s = student(sid), a = attStats(sid, month), sc = theoryScore(sid, month), prev = prevMonth(month), psc = prev ? theoryScore(sid, prev) : null;
      var t = s.name + ' 학생은 ' + mLabel(month) + ' 출석률 ' + (a.rate == null ? '-' : a.rate + '%') + '로 수업에 꾸준히 참여했어요.';
      if (sc != null) t += ' 음악이론 숙제는 ' + sc + '점' + (psc != null ? (sc > psc ? '으로 지난달보다 ' + (sc - psc) + '점 올랐어요.' : sc === psc ? '으로 지난달과 같아요.' : '이에요. 지난달보다 조금 어려워한 부분을 다시 짚어 볼게요.') : '이에요.');
      t += ' 지금은 ' + s.book + '를 ' + s.progress + '% 정도 진행했어요. ';
      var ta = el.closest('form').querySelector('textarea[name=comment]');
      ta.value = t + ta.value; ta.focus();
      toast('이번 달 기록으로 첫 문장을 넣었어요. 이어서 다듬어 주세요.');
    },
    unpublish: function (el) {
      var r = getReport(el.dataset.sid, el.dataset.month); r.published = false; r.publishedAt = '';
      save(); render(); toast('공개를 취소했어요. 학부모 화면에서 보이지 않아요.');
    },
    buy: function (el) {
      var p = program(el.dataset.prog);
      openModal(p.name + ' 구매', '<form data-form="buy" data-prog="' + p.key + '"><div class="buy-sum"><div class="row-between"><span>' + esc(p.name) + ' 1년 이용권</span><b>' + won(p.price) + '</b></div><div class="row-between muted small"><span>이용 학원</span><span>' + esc(academy().name) + '</span></div><div class="row-between muted small"><span>이용 기간</span><span>' + fmtDate(TODAY) + ' ~ ' + fmtDate(addDays(TODAY, 365)) + '</span></div></div><fieldset class="field"><legend>결제 방법</legend><div class="chips"><label class="chip-check"><input type="radio" name="method" value="카드" checked><span>카드</span></label><label class="chip-check"><input type="radio" name="method" value="계좌이체"><span>계좌이체</span></label></div></fieldset><p class="notice small">' + icon('bell') + '시안이라 실제 결제는 일어나지 않고, 이용권만 바로 발급돼요.</p><div class="form-actions"><button type="button" class="btn btn-ghost" data-act="closeModal">취소</button><button class="btn" type="submit">' + won(p.price) + ' 결제하기 (데모)</button></div></form>');
    },
    toggleLic: function (el) {
      var a = academy(el.dataset.ac), k = el.dataset.prog, l = a.licenses[k], p = program(k);
      if (l && l.active) { l.active = false; l.until = TODAY; toast(a.name + ' · ' + p.name + ' 이용권을 껐어요. 바로 잠겨요.'); }
      else {
        a.licenses[k] = { active: true, since: TODAY, until: addDays(TODAY, 365) };
        DB.orders.unshift({ id: uid('o'), academyId: a.id, program: k, amount: 0, date: TODAY, method: '본사 발급', status: '관리자 발급' });
        toast(a.name + ' · ' + p.name + ' 이용권을 켰어요');
      }
      save(); render();
    }
  };

  var forms = {
    newStudent: function (f) {
      var v = readStudentForm(f);
      if (!v.name) return toast('이름을 입력해 주세요', 'danger');
      if (!v.days.length) return toast('수업 요일을 하나 이상 골라 주세요', 'danger');
      var s = Object.assign({ id: uid('s'), joined: TODAY, active: true }, v);
      DB.students.push(s);
      DB.payments.push({ id: 'p-' + TODAY.slice(0, 7) + '-' + s.id, studentId: s.id, month: TODAY.slice(0, 7), amount: s.fee, status: 'unpaid', paidAt: '', method: '' });
      save(); closeModal(); toast(s.name + ' 학생을 등록했어요. 출석부와 원비에 바로 반영돼요.');
      go('#/ops/student/' + s.id);
    },
    editStudent: function (f) {
      var s = student(f.dataset.sid), v = readStudentForm(f);
      if (!v.name) return toast('이름을 입력해 주세요', 'danger');
      if (!v.days.length) return toast('수업 요일을 하나 이상 골라 주세요', 'danger');
      Object.assign(s, v);
      var pay = DB.payments.filter(function (x) { return x.studentId === s.id && x.month === TODAY.slice(0, 7) && x.status === 'unpaid'; })[0];
      if (pay) pay.amount = s.fee;
      save(); render(); toast('저장했어요');
    },
    pay: function (f) {
      var x = DB.payments.filter(function (p) { return p.id === f.dataset.pid; })[0], fd = new FormData(f);
      x.status = 'paid'; x.paidAt = fd.get('paidAt') || TODAY; x.method = fd.get('method');
      save(); closeModal(); render(); toast(student(x.studentId).name + ' ' + mLabel(x.month) + ' 원비를 납부 처리했어요');
    },
    question: function (f) {
      var fd = new FormData(f), id = f.dataset.qid;
      var v = { area: fd.get('area'), level: +fd.get('level'), text: (fd.get('text') || '').trim(), choices: [0, 1, 2, 3].map(function (i) { return (fd.get('c' + i) || '').trim(); }), answer: +fd.get('answer'), explain: (fd.get('explain') || '').trim() };
      var clef = fd.get('clef'); v.staff = clef ? { clef: clef, note: fd.get('note') } : null;
      if (!v.text) return toast('문제를 입력해 주세요', 'danger');
      if (v.choices.some(function (c) { return !c; })) return toast('보기 4개를 모두 채워 주세요', 'danger');
      if (id) { Object.assign(question(id), v); toast('문제를 수정했어요'); }
      else { v.id = uid('q'); DB.questions.push(v); toast('새 문제를 등록했어요. 시험지 만들기에서 고를 수 있어요.'); }
      save(); go('#/quiz?area=' + encodeURIComponent(v.area));
    },
    set: function (f) {
      var fd = new FormData(f), id = f.dataset.setid;
      var qids = fd.getAll('q'), sids = fd.getAll('s');
      if (!(fd.get('title') || '').trim()) return toast('시험지 이름을 입력해 주세요', 'danger');
      if (!qids.length) return toast('문제를 하나 이상 골라 주세요', 'danger');
      var set = id ? qset(id) : null;
      if (set) {
        // 이미 제출한 학생은 (disabled 체크박스라 폼에 안 실림) 배정 유지
        var keep = set.assigned.filter(function (sid) { return submission(set.id, sid); });
        set.title = fd.get('title').trim(); set.due = fd.get('due'); set.questionIds = qids;
        set.assigned = keep.concat(sids.filter(function (x) { return keep.indexOf(x) < 0; }));
      } else {
        set = { id: uid('qs'), title: fd.get('title').trim(), questionIds: qids, assigned: sids, due: fd.get('due'), createdBy: role === 'director' ? 't1' : 't2', created: TODAY };
        DB.quizSets.push(set);
      }
      ui.selectedQ = [];
      save(); toast(set.assigned.length ? set.assigned.length + '명에게 숙제를 보냈어요. 학부모 화면에 바로 나타나요.' : '시험지를 저장했어요. 학생을 배정하면 숙제로 보내져요.');
      go('#/quiz/sets');
    },
    solve: function (f) {
      var set = qset(f.dataset.setid), fd = new FormData(f), answers = {}, missing = [];
      set.questionIds.forEach(function (qid, i) { var v = fd.get(qid); if (v === null) missing.push(i + 1); else answers[qid] = +v; });
      if (missing.length) return toast(missing.join(', ') + '번 문제를 아직 고르지 않았어요', 'danger');
      var ok = set.questionIds.filter(function (qid) { return answers[qid] === question(qid).answer; }).length;
      var score = Math.round(ok / set.questionIds.length * 100);
      DB.submissions.push({ id: uid('sub'), setId: set.id, studentId: PARENT_OF, answers: answers, score: score, date: TODAY });
      if (DB.drafts) delete DB.drafts[set.id];
      save(); render(); toast('제출했어요! ' + score + '점 · 선생님 채점 결과에도 바로 반영돼요');
    },
    report: function (f, submitter) {
      var fd = new FormData(f), sid = f.dataset.sid, month = f.dataset.month, mode = submitter && submitter.value || 'draft';
      var skills = {}; DB.skillKeys.forEach(function (k) { skills[k] = +fd.get('sk_' + k); });
      var r = getReport(sid, month), s = student(sid);
      if (!r) { r = { id: uid('r'), studentId: sid, month: month, teacherId: s.teacherId }; DB.reports.push(r); }
      r.skills = skills; r.comment = (fd.get('comment') || '').trim(); r.goal = (fd.get('goal') || '').trim(); r.book = s.book;
      if (mode === 'publish') {
        if (!r.comment) { r.published = false; save(); render(); return toast('공개하려면 선생님 한마디를 적어 주세요 (임시 저장은 됐어요)', 'danger'); }
        r.published = true; r.publishedAt = TODAY; toast(s.name + ' 학생 ' + mLabel(month) + ' 리포트를 학부모에게 공개했어요');
      } else { if (r.published === undefined) r.published = false; toast('임시 저장했어요. 아직 학부모에게는 보이지 않아요.'); }
      save(); render();
    },
    buy: function (f) {
      var k = f.dataset.prog, p = program(k), fd = new FormData(f), a = academy();
      a.licenses[k] = { active: true, since: TODAY, until: addDays(TODAY, 365) };
      DB.orders.unshift({ id: uid('o'), academyId: a.id, program: k, amount: p.price, date: TODAY, method: fd.get('method') || '카드', status: '결제 완료' });
      save(); closeModal(); render(); toast(p.name + ' 이용권이 열렸어요. 메뉴에서 바로 쓸 수 있어요.');
    }
  };

  function updateCounts(form) {
    if (!form) return;
    var qc = form.querySelector('[data-count=q]'), sc = form.querySelector('[data-count=s]');
    if (qc) qc.textContent = form.querySelectorAll('input[name=q]:checked').length + '개 선택';
    if (sc) sc.textContent = form.querySelectorAll('input[name=s]:checked').length + '명 선택';
  }
  function filterTable(kind) {
    var table = document.getElementById(kind === 'lic' ? 'lic-table' : 'students-table'); if (!table) return;
    var qEl = document.querySelector('[data-filter=' + kind + ']'), tEl = document.querySelector('[data-filter-teacher=' + kind + ']');
    var text = (qEl ? qEl.value : '').trim(), t = tEl ? tEl.value : '', shown = 0;
    Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
      var ok = (!text || row.dataset.search.indexOf(text) >= 0) && (!t || row.dataset.teacher === t);
      row.hidden = !ok; if (ok) shown++;
    });
    var e = table.parentNode.querySelector('.empty-filter'); if (e) e.hidden = shown > 0;
  }

  document.addEventListener('click', function (e) {
    if (e.target.matches('.date-pick input') && e.target.showPicker) { try { e.target.showPicker(); } catch (err) { /* 지원 안 하는 브라우저 */ } }
    var el = e.target.closest('[data-act]');
    if (!el || el.tagName === 'INPUT') return;
    var fn = actions[el.dataset.act];
    if (fn) { if (el.tagName === 'A') e.preventDefault(); fn(el, e); }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.dataset.act === 'selQ') return actions.selQ(el);
    if (el.dataset.actChange === 'attDate' && el.value) return go('#/ops/attendance?date=' + el.value);
    if (el.dataset.actChange === 'pickSet') return go('#/quiz/results?set=' + el.value);
    if (el.dataset.actChange === 'academy') {
      setAcademy(el.value);
      var hp = parseHash().path;
      go(hp === '/' ? '#/' : '#' + hp);
      return toast(academy().name + ' 화면으로 바꿨어요');
    }
    if (el.dataset.filterTeacher) return filterTable(el.dataset.filterTeacher);
    if (el.dataset.draft) {
      DB.drafts = DB.drafts || {};
      var d = DB.drafts[el.dataset.draft] = DB.drafts[el.dataset.draft] || {};
      d[el.name] = +el.value; save();
      var dc = document.querySelector('[data-draft-count]'); if (dc) dc.textContent = Object.keys(d).length + '문제 고름';
      return;
    }
    if (el.name === 'q' || el.name === 's') updateCounts(el.form);
    if (el.hasAttribute('data-preview-src')) {
      var f = el.form, clef = f.clef.value, noteSel = f.note;
      if (el.name === 'clef') { noteSel.disabled = !clef; if (clef) noteSel.innerHTML = noteOptions(clef, clef === 'bass' ? 'F3' : 'G4'); }
      document.getElementById('staff-preview').innerHTML = clef ? staffSVG(clef, noteSel.value) : '<p class="muted small">악보 그림을 넣으면 여기에서 바로 확인할 수 있어요.</p>';
    }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset.filter) return filterTable(el.dataset.filter);
    if (el.hasAttribute('data-out')) {
      var out = el.closest('label').querySelector('output');
      if (out) out.textContent = el.value + (el.name === 'progress' ? '%' : '');
    }
    if (el.dataset.skill) {
      var form = el.form, skills = {};
      DB.skillKeys.forEach(function (k) { skills[k] = +form.querySelector('[data-skill="' + k + '"]').value; });
      var ch = reportCharts(form.dataset.sid, form.dataset.month, skills);
      var box = document.getElementById('radar'); if (box) box.innerHTML = ch.radar;
    }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, fn = forms[f.dataset.form];
    if (!fn) return;
    e.preventDefault();
    fn(f, e.submitter);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); }
  });
  window.addEventListener('hashchange', function () { closeModal(); render(); });

  if (!localStorage.getItem(KEY)) save();
  render();
})();
