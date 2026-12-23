(function () {
  'use strict';
  const KEY = 'kiz-ux-demo-v2';
  const RKEY = 'kiz-ux-role';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let db;
  try { db = JSON.parse(localStorage.getItem(KEY)) || clone(SEED); } catch (e) { db = clone(SEED); }
  let role = localStorage.getItem(RKEY) || 'pm';
  const save = () => localStorage.setItem(KEY, JSON.stringify(db));

  const ROLES = { pm: '평가 담당자', client: '발주처', participant: '참여자(원장·교사)' };
  const SHORT = { pm: '평가 담당자', client: '발주처', participant: '참여자' };
  const ROLE_HOME = { pm: '#/home', client: '#/client', participant: '#/p/my' };

  /* ---------- 유틸 ---------- */
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const pById = (id) => db.participants.find(p => p.id === id);
  const tById = (id) => db.tasks.find(t => t.id === id);
  const sById = (id) => db.sessions.find(s => s.id === id);
  const iById = (id) => db.issues.find(i => i.id === id);
  const nextId = (arr, pre) => pre + String(Math.max(0, ...arr.map(x => parseInt(x.id.replace(/\D/g, ''), 10) || 0)) + 1).padStart(2, '0');
  const fmtSec = (s) => s == null || isNaN(s) ? '-' : (s >= 60 ? Math.floor(s / 60) + '분 ' + (Math.round(s % 60) ? Math.round(s % 60) + '초' : '') : Math.round(s) + '초');
  const pct = (v) => v == null ? '-' : Math.round(v * 100) + '%';
  const md = (d) => d ? d.slice(5).replace('-', '/') : '-';
  const avg = (a) => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;
  let toastT;
  function toast(msg) {
    const el = $('#toast'); el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400);
  }
  const ico = {
    home: '<path d="M3 11 12 4l9 7v9h-6v-6H9v6H3z"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-4 3-6 7-6s7 2 7 6"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14c3 0 6 1.5 6 5"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1.3"/><circle cx="4" cy="12" r="1.3"/><circle cx="4" cy="18" r="1.3"/>',
    flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    doc: '<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6M9 13h8M9 17h8"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    form: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    inbox: '<path d="M3 13h5l2 3h4l2-3h5"/><path d="M5 5h14l2 8v6H3v-6z"/>'
  };
  const svg = (n, cls) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${cls ? 'class="' + cls + '"' : ''} aria-hidden="true">${ico[n]}</svg>`;
  const empty = (msg, n) => `<div class="empty">${svg(n || 'inbox')}${msg}</div>`;

  /* ---------- 배지 ---------- */
  const PSTAT = { '신청': 'b-info', '적격': 'b-acc', '확정': 'b-pri', '완료': 'b-ok', '제외': '' };
  const SSTAT = { '예정': 'b-info', '진행 중': 'b-acc', '완료': 'b-ok', '취소': '' };
  const ISTAT = { '신규': 'b-danger', '개발팀 전달': 'b-acc', '반영 예정': 'b-info', '개선 완료': 'b-ok', '2차 재확인': 'b-pri', '보류': '' };
  const SEV = { 4: ['치명', 'b-danger'], 3: ['심각', 'b-warn'], 2: ['보통', 'b-acc'], 1: ['경미', ''] };
  const badge = (t, cls) => `<span class="badge ${cls || ''}">${esc(t)}</span>`;
  const sevBadge = (n) => badge(n + ' · ' + SEV[n][0], SEV[n][1]);
  const OUT = { '성공': 'b-ok', '부분': 'b-acc', '실패': 'b-danger' };

  /* ---------- 지표 계산 ---------- */
  const doneSessions = (round) => db.sessions.filter(s => s.status === '완료' && (!round || s.round === round));
  const tasksOf = (round, who) => db.tasks.filter(t => t.rounds.includes(round) && (!who || t.who === who));
  // 역할별 분리 수행: 세션 참여자의 역할(원장/교사)에 해당하는 과업만 수행·기록한다
  const roleOf = (s) => (pById(s.pid) || {}).role;
  const sesTasks = (s) => tasksOf(s.round, roleOf(s));
  // 해당 과업을 수행한(=같은 역할) 완료 참여자 수 — 성공률·발생 비율의 분모
  const taskPool = (tid, round) => { const t = tById(tid); return doneSessions(round).filter(s => !t || roleOf(s) === t.who).length; };
  const roleDone = (round, who) => doneSessions(round).filter(s => roleOf(s) === who).length;
  // 예비 참여자 세션(정원 초과분)은 결원이 생길 때만 진행하므로 회차 진행률·남은 세션에서 뺀다
  const roundLeft = (round) => db.sessions.filter(s => s.round === round && !s.reserve && !['완료', '취소'].includes(s.status)).length;
  const roundPlanned = (round) => db.sessions.filter(s => s.round === round && !s.reserve && s.status !== '취소').length;
  // 회차·역할별 정원 (예: 2차 교사 4명) 대비 이미 잡힌 세션 수
  function capInfo(round, who) {
    const quota = (db.meta.quota[round] || {})[who] || 0;
    const used = db.sessions.filter(s => s.round === round && !s.reserve && s.status !== '취소' && roleOf(s) === who).length;
    return { quota, used, left: quota - used };
  }
  function capMsg(round, p) {
    const c = capInfo(round, p.role);
    const consent = p.consent ? '' : `<div class="alert-warn small"><b>동의서 미수집</b> — ${esc(p.name)} 님은 아직 동의서를 내지 않았습니다. 세션 전에 받아야 정산 증빙이 됩니다.</div>`;
    if (c.left > 0) return `<p class="small muted" style="margin:0">${round}차 ${p.role} 정원 ${c.quota}명 중 ${c.used}명 배정 · ${c.left}자리 남음. 추가하면 참여자 상태가 ‘확정’으로 바뀝니다.</p>${consent}`;
    return `<div class="alert-warn small"><b>정원 초과</b> — ${round}차 ${p.role}는 이미 ${c.quota}명 모두 배정되었습니다. 이대로 추가하면 <b>예비 참여자</b>로 등록되며, 결원이 생길 때만 진행하고 집계 인원에는 들어가지 않습니다.</div>${consent}`;
  }
  const nTag = (n) => `<span class="ntag">n=${n}</span>`;
  function taskStat(tid, round) {
    const rs = doneSessions(round).map(s => s.results[tid]).filter(r => r && r.outcome);
    if (!rs.length) return { n: 0, rate: null, time: null, seq: null, errors: null };
    return {
      n: rs.length, succ: rs.filter(r => r.outcome === '성공').length,
      rate: avg(rs.map(r => r.outcome === '성공' ? 1 : r.outcome === '부분' ? 0.5 : 0)),
      time: avg(rs.filter(r => r.time != null).map(r => +r.time)),
      seq: avg(rs.filter(r => r.seq).map(r => +r.seq)),
      errors: avg(rs.filter(r => r.errors != null).map(r => +r.errors))
    };
  }
  const susScore = (a) => a && a.every(v => v) ? a.reduce((sum, v, i) => sum + (i % 2 === 0 ? v - 1 : 5 - v), 0) * 2.5 : null;
  const roundSus = (round) => { const v = doneSessions(round).map(s => susScore(s.sus)).filter(v => v != null); return { n: v.length, v: avg(v) }; };
  const roundRate = (round) => { const v = tasksOf(round).map(t => taskStat(t.id, round).rate).filter(v => v != null); return avg(v); };
  const roundN = (round) => Math.max(1, doneSessions(round).length);
  // 이슈 발생 비율의 분모: 과업 이슈는 그 과업을 수행한 역할의 참여자 수, 공통 이슈는 회차 전체
  const issueN = (i) => i.taskId && tById(i.taskId) ? Math.max(1, taskPool(i.taskId, i.round)) : roundN(i.round);
  const issueWho = (i) => { const t = tById(i.taskId); return t ? t.who : '전체'; };
  const prioScore = (i) => +(i.severity * Math.min(1, i.freq / issueN(i))).toFixed(2);
  const prioGrade = (sc) => sc >= 2 ? ['P1 즉시', 'b-danger'] : sc >= 1 ? ['P2 출시 전', 'b-warn'] : ['P3 출시 후', ''];
  const OPEN = (i) => !['개선 완료', '보류'].includes(i.status);
  const ranked = () => db.issues.slice().sort((a, b) => prioScore(b) - prioScore(a) || b.severity - a.severity);
  const susGrade = (v) => v == null ? '' : v >= 80 ? '우수' : v >= 68 ? '양호(평균 이상)' : v >= 51 ? '개선 필요' : '사용 어려움';

  /* ---------- 차트 (SVG 실렌더) ---------- */
  // 모든 막대 차트는 이 컴포넌트 하나로 그린다 (0~100 동일 스케일 · 동일 색 · 동일 글자 크기).
  // opt.W 를 실제 표시 폭에 가깝게 주면 글자가 축소되지 않는다. opt.ref = 기준선, opt.n = 막대별 표본 수.
  function groupBars(labels, series, opt) {
    opt = opt || {};
    const max = opt.max || 100, W = opt.W || 720, H = 280, pl = 44, pt = 22, pr = 12;
    const pb = 34 + (opt.sub ? 18 : 0);
    const cw = (W - pl - pr) / labels.length, bw = Math.min(30, (cw - 16) / series.length);
    const Y = (v) => H - pb - (H - pb - pt) * Math.min(v, max) / max;
    let g = '';
    for (let y = 0; y <= 4; y++) {
      const v = max * y / 4, yy = Y(v);
      g += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="#e2e5dc"/><text x="${pl - 8}" y="${yy + 4}" font-size="12" text-anchor="end" fill="#66726b">${Math.round(v)}${opt.unit || ''}</text>`;
    }
    labels.forEach((lb, i) => {
      const x0 = pl + cw * i + (cw - bw * series.length) / 2;
      series.forEach((s, k) => {
        const v = s.values[i], n = s.n ? s.n[i] : null;
        const x = x0 + k * bw, w = bw - 4;
        if (v == null) {
          g += `<text x="${x + w / 2}" y="${H - pb - 6}" font-size="12" text-anchor="middle" fill="#a9b1aa">–</text>`;
        } else {
          const h = Math.max(H - pb - Y(v), 1);
          g += `<rect x="${x}" y="${H - pb - h}" width="${w}" height="${h}" rx="3" fill="${s.color}"><title>${esc(s.name)} ${Math.round(v)}${opt.unit || ''}${n != null ? ' (n=' + n + ')' : ''}</title></rect>`;
          g += `<text x="${x + w / 2}" y="${H - pb - h - 6}" font-size="12" text-anchor="middle" fill="#24302b" font-weight="600">${Math.round(v)}</text>`;
        }
        if (n != null) g += `<text x="${x + w / 2}" y="${H - pb + 14}" font-size="11" text-anchor="middle" fill="#66726b">n${n}</text>`;
      });
      const ly = H - pb + (series.some(s => s.n) ? 30 : 18);
      g += `<text x="${pl + cw * i + cw / 2}" y="${ly}" font-size="13" text-anchor="middle" fill="#24302b" font-weight="600">${esc(lb)}</text>`;
      if (opt.sub) g += `<text x="${pl + cw * i + cw / 2}" y="${ly + 16}" font-size="11" text-anchor="middle" fill="#66726b">${esc(opt.sub[i])}</text>`;
    });
    if (opt.ref) {
      const yy = Y(opt.ref.v);
      g += `<line x1="${pl}" x2="${W - pr}" y1="${yy}" y2="${yy}" stroke="${'#b5473a'}" stroke-width="2" stroke-dasharray="6 4"/><text x="${W - pr}" y="${yy - 6}" font-size="12" text-anchor="end" fill="#b5473a" font-weight="600">${esc(opt.ref.label)}</text>`;
    }
    const leg = series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('') + (opt.ref ? `<span><i class="ref"></i>${esc(opt.ref.label)}</span>` : '') + (series.some(s => s.n) ? '<span>n = 응답자 수</span>' : '');
    return `<div class="chart${opt.W && opt.W < 600 ? ' narrow' : ''}"><div class="chart-scroll"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opt.title || '차트')}">${g}</svg></div><div class="legend">${leg}</div></div>`;
  }
  // 과업별 성공률 차트 (결과 분석·보고서 공용)
  function taskChart(opt) {
    return groupBars(db.tasks.map(t => t.id), [1, 2].map(r => ({
      name: r === 1 ? '1차 (베타 v0.9)' : '2차 (개선 배포본)', color: r === 1 ? C1 : C2,
      values: db.tasks.map(t => { const v = taskStat(t.id, r).rate; return v == null ? null : v * 100; }),
      n: db.tasks.map(t => t.rounds.includes(r) ? taskStat(t.id, r).n : null)
    })), Object.assign({ unit: '%', title: '과업별 성공률', sub: db.tasks.map(t => t.who + ' 과업') }, opt || {}));
  }
  // 2차 중간 집계 경고 (2차 완료 전까지)
  function interimBanner(big) {
    const left = roundLeft(2), done = doneSessions(2).length;
    if (!left) return '';
    return `<div class="interim${big ? ' big' : ''}" role="note"><b class="ih">중간 집계 (2차 n=${done} / 계획 ${roundPlanned(2)}명)</b>
      <span>2차 평가 ${left}건이 남아 있습니다. 2차 수치는 원장 ${roleDone(2, '원장')}명 · 교사 ${roleDone(2, '교사')}명 기록만 반영한 <b>잠정치</b>이며, 1차와의 비교로 개선 효과를 판단할 수 없습니다. 2차 완료 후 확정합니다.</span></div>`;
  }
  const C1 = '#b9cfc6', C2 = '#2f6b5a';

  /* ---------- 네비 ---------- */
  const NAV = {
    pm: [['', '운영'], ['#/home', '홈 · 시연 가이드', 'home'], ['#/recruit', '참여자 섭외', 'users'], ['#/sessions', '평가 일정 · 관찰', 'cal'], ['#/tasks', '과업 시나리오', 'list'], ['', '분석 · 납품'], ['#/issues', '이슈 · 개선 우선순위', 'flag'], ['#/results', '결과 분석', 'chart'], ['#/report', '결과보고서', 'doc']],
    client: [['', '발주처'], ['#/home', '홈 · 시연 가이드', 'home'], ['#/client', '진행 현황', 'eye'], ['#/issues', '이슈 · 반영 결정', 'flag'], ['#/results', '결과 분석', 'chart'], ['#/report', '결과보고서', 'doc']],
    participant: [['', '참여자'], ['#/p/my', '내 평가 일정', 'cal'], ['#/p/apply', '참여 신청', 'form'], ['#/home', '시연 가이드', 'home']]
  };
  function renderChrome(path) {
    $('#roles').innerHTML = Object.keys(ROLES).map(r => `<button type="button" data-role="${r}" aria-pressed="${r === role}"><span class="full">${ROLES[r]}로 보기</span><span class="short">${SHORT[r]}</span></button>`).join('');
    const cur = '#' + path;
    $('#sidenav').innerHTML = NAV[role].map(([h, l, i]) => h ? `<a href="${h}" class="${cur === h || (h !== '#/home' && cur.startsWith(h + '/')) || (h === '#/sessions' && cur.startsWith('#/session/')) || (h === '#/issues' && cur.startsWith('#/issue/')) ? 'on' : ''}">${svg(i)}${l}</a>` : `<div class="grp">${l}</div>`).join('');
    // 모바일: 현재 메뉴를 보이게 스크롤하고, 좌우에 더 있으면 페이드·화살표 힌트
    const nav = $('#sidenav'), on = $('a.on', nav);
    if (on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2);
    navHint();
  }
  function navHint() {
    const nav = $('#sidenav'), w = $('#navwrap'); if (!nav || !w) return;
    const scrollable = nav.scrollWidth > nav.clientWidth + 2;
    w.classList.toggle('can-l', scrollable && nav.scrollLeft > 4);
    w.classList.toggle('can-r', scrollable && nav.scrollLeft + nav.clientWidth < nav.scrollWidth - 4);
  }

  /* ---------- 화면: 홈 ---------- */
  const REQS = [
    ['원장과 교사가 직접 써 보는 사용성 평가', '#/tasks', '과업 시나리오 (원장 과업·교사 과업 분리 — 역할별로 해당 과업만 수행)'],
    ['참여자 섭외', '#/recruit', '참여자 섭외 (모집 → 적격 → 확정, 구성 할당표)'],
    ['평가를 두 차례 진행', '#/sessions', '평가 일정 · 관찰 기록 (1차 / 2차)'],
    ['최종 결과보고서', '#/report', '결과보고서 (데이터로 자동 구성, 인쇄·PDF)'],
    ['개선 우선순위', '#/issues', '이슈 · 개선 우선순위 (심각도 × 발생 비율)'],
    ['2월 16일까지 납품', '#/home', '홈 일정표 (착수 → 납품 6단계)'],
    ['정부지원사업으로 진행하는 프로젝트', '#/report', '보고서 부록: 동의서·사례비 증빙 체크리스트'],
    ['출시 전인 어린이집용 웹앱 베타', '#/results', '결과 분석 (1차 → 2차 개선 효과 비교)']
  ];
  const TL = [
    ['착수 · 설계', '12/30 – 1/9', '과업·설문 확정', 'done'],
    ['참여자 섭외', '1/2 – 1/9', '원장 4 · 교사 8', 'done'],
    ['1차 평가', '1/12 – 1/16', '원장 2 · 교사 4 · 역할별 과업', 'done'],
    ['개선 반영', '1/19 – 1/30', '개발팀 수정 배포', 'done'],
    ['2차 평가', '2/2 – 2/6', '원장 2 · 교사 4 · 원장 과업 1개 추가(보육일지 내려받기)', 'now'],
    ['결과보고서', '2/9 – 2/16', '개선 우선순위 포함 납품', '']
  ];
  function pageHome() {
    const conf = db.participants.filter(p => ['확정', '완료'].includes(p.status)).length;
    const s1 = roundSus(1), s2 = roundSus(2);
    const p1 = db.issues.filter(i => OPEN(i) && prioScore(i) >= 2).length;
    const p1All = db.issues.filter(i => prioScore(i) >= 2).length;
    const guide = role === 'participant'
      ? [['#/p/apply', '참여 신청', '설문 3단계를 채워 신청하면 평가 담당자 화면 ‘참여자 섭외’에 바로 나타납니다.'],
         ['#/p/my', '내 평가 일정', '상단 ‘시연용 참여자 선택’에서 <b>윤다은</b>을 고르고 사후 설문을 제출해 보세요.'],
         ['#/results?role=pm', '결과 분석', '평가 담당자로 바꾸면 2차 만족도 점수가 방금 낸 설문으로 바뀌어 있습니다.']]
      : [['#/recruit?role=pm', '참여자 섭외', '원장·교사 구성표에서 부족한 자리를 확인하고, 후보 한 명을 ‘확정’으로 바꿔 보세요.'],
         ['#/session/S203?role=pm', '관찰 기록', '2차 평가 장은비 선생님(교사) 세션을 열면 교사 과업 4개만 나옵니다. 과업별 성공·시간을 입력하고 ‘평가 완료’로 저장합니다.'],
         ['#/results?role=pm', '결과 분석', '방금 기록이 1차 대비 2차 과업 성공률 차트에 바로 반영됩니다.'],
         ['#/issues?role=client', '이슈 · 반영 결정', '발주처로 바꿔 우선순위가 높은 이슈에 ‘반영 예정’ 결정을 남겨 보세요.'],
         ['#/report?role=pm', '결과보고서', '지금까지의 데이터로 자동 구성된 보고서 초안을 확인하고 인쇄합니다.']];
    return `
    <div class="page-h"><div><h1>어린이집 웹앱 베타 사용성 평가</h1>
      <p class="muted">참여자 섭외부터 2회 평가, 결과보고서·개선 우선순위 납품까지 한 화면에서 관리합니다. <span class="badge b-acc">시연 기준일 2/3 · 2차 평가 진행 중 가정</span></p></div></div>
    <div class="grid g4" style="margin-bottom:16px">
      <div class="kpi"><div class="v">${conf}<small> / 12명</small></div><div class="l">확정된 참여자 (원장·교사)</div></div>
      <div class="kpi"><div class="v">${doneSessions().length}<small> / ${db.sessions.length}회</small></div><div class="l">완료된 평가 세션</div></div>
      <div class="kpi"><div class="v">${p1}<small>건</small></div><div class="l">미해결 P1(즉시 개선) 이슈</div><div class="kpi-sub">발견 이슈 ${db.issues.length}건 · P1 ${p1All}건 중 ${p1All - p1}건 해결</div></div>
      <div class="kpi"><div class="v">${s1.v != null ? Math.round(s1.v) : '-'}<small> → </small>${s2.v != null ? Math.round(s2.v) : '-'}</div><div class="l">만족도(SUS) 1차 → 2차</div></div>
    </div>
    <div class="card"><div class="card-h"><h2>진행 일정</h2><span class="muted small">납품 기한 2/16</span></div>
      <div class="timeline">${TL.map(t => `<div class="tl ${t[3]}"><b>${t[0]}</b>${t[1]}<div class="muted small">${t[2]}</div></div>`).join('')}</div></div>
    <div class="grid g2">
      <div class="card guide"><h2>시연 가이드 — 이렇게 눌러 보세요</h2>
        <ol>${guide.map(g => `<li><div><a href="${g[0]}">${g[1]}</a><div class="small muted">${g[2]}</div></div></li>`).join('')}</ol>
        <p class="small muted" style="margin:12px 0 0">상단 ‘○○로 보기’로 역할을 바꿀 수 있고, ‘데모 초기화’로 처음 상태로 돌아갑니다.</p></div>
      <div class="card"><h2>요구사항 ↔ 화면</h2>
        <table class="tbl rt"><thead><tr><th>발주 문구</th><th>어느 화면</th></tr></thead><tbody>
        ${REQS.map(r => `<tr><td class="main" data-label="발주 문구">“${esc(r[0])}”</td><td data-label="화면"><a href="${r[1]}">${esc(r[2])}</a></td></tr>`).join('')}
        </tbody></table></div>
    </div>`;
  }

  /* ---------- 화면: 참여자 섭외 ---------- */
  let rFilter = { status: '', role: '', q: '' };
  function quotaTable() {
    return [1, 2].map(r => {
      const q = db.meta.quota[r];
      const cells = Object.keys(q).map(k => {
        const have = db.participants.filter(p => p.round === r && p.role === k && ['확정', '완료'].includes(p.status)).length;
        const ok = have >= q[k];
        return `<div class="kpi"><div class="l">${r}차 · ${k}</div><div class="v">${have}<small> / ${q[k]}명</small></div><div class="bar" style="margin-top:6px"><span style="width:${Math.min(100, have / q[k] * 100)}%;background:${ok ? 'var(--primary)' : 'var(--accent)'}"></span></div><div class="small ${ok ? 'muted' : ''}" style="margin-top:4px">${ok ? '구성 완료' : (q[k] - have) + '명 더 필요'}</div></div>`;
      }).join('');
      return cells;
    }).join('');
  }
  function pageRecruit() {
    const list = db.participants.filter(p => (!rFilter.status || p.status === rFilter.status) && (!rFilter.role || p.role === rFilter.role) && (!rFilter.q || (p.name + p.region).includes(rFilter.q)));
    const cnt = (s) => db.participants.filter(p => p.status === s).length;
    return `
    <div class="page-h"><div><h1>참여자 섭외</h1><p class="muted">모집 신청 → 적격 확인 → 일정 확정 → 평가 완료 순서로 관리합니다. 기관 유형·기기·디지털 익숙도가 고르게 섞이도록 구성합니다.</p></div>
      <a class="btn" href="#/recruit/new">+ 후보 추가</a></div>
    <div class="grid g4" style="margin-bottom:16px">${quotaTable()}</div>
    <div class="card">
      <div class="card-h"><h2>후보 목록 <span class="muted small">${list.length}명</span></h2>
        <div class="small muted">신청 ${cnt('신청')} · 적격 ${cnt('적격')} · 확정 ${cnt('확정')} · 완료 ${cnt('완료')} · 제외 ${cnt('제외')}</div></div>
      <div class="filters">
        <select data-rf="status" aria-label="상태"><option value="">상태 전체</option>${Object.keys(PSTAT).map(s => `<option ${rFilter.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <select data-rf="role" aria-label="역할"><option value="">원장·교사 전체</option><option ${rFilter.role === '원장' ? 'selected' : ''}>원장</option><option ${rFilter.role === '교사' ? 'selected' : ''}>교사</option></select>
        <input type="text" data-rf="q" placeholder="이름·지역 검색" value="${esc(rFilter.q)}" aria-label="검색">
      </div>
      ${list.length ? `<div class="mlist mob-only">${list.map(p => `<details class="mrow"><summary><span class="mrow-name"><b>${esc(p.name)}</b> <span class="muted small">${esc(p.role)}${p.round ? ' · ' + p.round + '차' : ''}</span></span>${badge(p.status, PSTAT[p.status])}</summary>
        <dl class="kv small"><dt>기관</dt><dd>${esc(p.ctype)} · ${esc(p.region)} · 정원 ${p.size}</dd><dt>경력 · 기기</dt><dd>${p.exp}년 · ${esc(p.device)} · 디지털 익숙도 ${p.digital}/5</dd><dt>동의서 · 사례비</dt><dd>${p.consent ? badge('수집', 'b-ok') : badge('미수집', 'b-warn')} ${p.reward === '지급' ? badge('지급', 'b-ok') : badge('미지급')}</dd></dl>
        <a class="btn btn-sm btn-ghost" href="#/recruit/${p.id}">상세 · 상태 변경</a></details>`).join('')}</div>
      <table class="tbl rt desk-only"><thead><tr><th>이름</th><th>역할</th><th>기관</th><th>경력</th><th>주 사용 기기</th><th>디지털 익숙도</th><th>배정</th><th>동의서</th><th>사례비</th><th>상태</th></tr></thead><tbody>
      ${list.map(p => `<tr class="click" data-go="#/recruit/${p.id}">
        <td class="main" data-label="이름">${esc(p.name)}</td>
        <td data-label="역할">${esc(p.role)}</td>
        <td data-label="기관">${esc(p.ctype)} · ${esc(p.region)} <span class="muted small">정원 ${p.size}</span></td>
        <td data-label="경력">${p.exp}년</td>
        <td data-label="기기">${esc(p.device)}</td>
        <td data-label="디지털 익숙도">${'●'.repeat(p.digital)}<span style="color:#d5dad0">${'●'.repeat(5 - p.digital)}</span></td>
        <td data-label="배정">${p.round ? p.round + '차' : '-'}</td>
        <td data-label="동의서">${p.consent ? badge('수집', 'b-ok') : badge('미수집', 'b-warn')}</td>
        <td data-label="사례비">${p.reward === '지급' ? badge('지급', 'b-ok') : badge('미지급')}</td>
        <td data-label="상태">${badge(p.status, PSTAT[p.status])}</td></tr>`).join('')}
      </tbody></table>` : empty('조건에 맞는 후보가 없습니다. 필터를 바꾸거나 후보를 추가해 보세요.', 'users')}
    </div>`;
  }
  function pageRecruitForm(id) {
    const isNew = id === 'new';
    const p = isNew ? { name: '', role: '교사', ctype: '민간', region: '', size: 40, exp: 3, device: 'PC', digital: 3, status: '신청', round: null, consent: false, reward: '미지급', source: '모집 공고', memo: '' } : pById(id);
    if (!p) return empty('참여자를 찾을 수 없습니다.');
    const sel = (name, opts, v) => `<select name="${name}">${opts.map(o => `<option ${String(v) === String(o) ? 'selected' : ''}>${o}</option>`).join('')}</select>`;
    const ses = isNew ? [] : db.sessions.filter(s => s.pid === p.id);
    return `
    <div class="page-h"><div><a href="#/recruit" class="small">← 참여자 섭외</a><h1>${isNew ? '후보 추가' : esc(p.name) + ' ' + esc(p.role)}</h1></div>${isNew ? '' : badge(p.status, PSTAT[p.status])}</div>
    <div class="grid g2">
    <form class="card form" data-form="participant" data-id="${esc(id)}">
      <div class="grid g2">
        <div class="field"><label>이름</label><input type="text" name="name" value="${esc(p.name)}" required></div>
        <div class="field"><span class="lbl">역할</span><div class="seg">${['원장', '교사'].map(r => `<label><input type="radio" name="role" value="${r}" ${p.role === r ? 'checked' : ''}>${r}</label>`).join('')}</div></div>
        <div class="field"><label>기관 유형</label>${sel('ctype', ['국공립', '민간', '가정', '직장', '법인·단체'], p.ctype)}</div>
        <div class="field"><label>지역 (시·구까지)</label><input type="text" name="region" value="${esc(p.region)}" placeholder="예: 경기 고양시"></div>
        <div class="field"><label>정원 (명)</label><input type="number" name="size" min="1" value="${p.size}"></div>
        <div class="field"><label>보육 경력 (년)</label><input type="number" name="exp" min="0" value="${p.exp}"><div class="hint">평가 기준: 현직 1년 이상</div></div>
        <div class="field"><label>주 사용 기기</label>${sel('device', ['PC', '태블릿', '스마트폰'], p.device)}</div>
        <div class="field"><label>디지털 익숙도 (1~5)</label>${sel('digital', [1, 2, 3, 4, 5], p.digital)}</div>
        <div class="field"><label>상태</label>${sel('status', Object.keys(PSTAT), p.status)}</div>
        <div class="field"><label>배정 회차</label><select name="round"><option value="">미배정</option><option value="1" ${p.round === 1 ? 'selected' : ''}>1차</option><option value="2" ${p.round === 2 ? 'selected' : ''}>2차</option></select></div>
        <div class="field"><label>사례비</label>${sel('reward', ['미지급', '지급'], p.reward)}</div>
        <div class="field"><label>모집 경로</label>${sel('source', ['모집 공고', '협회 추천', '지인 소개'], p.source)}</div>
      </div>
      <label class="check"><input type="checkbox" name="consent" ${p.consent ? 'checked' : ''}><span>개인정보 수집·이용 및 화면·음성 녹화 동의서 수집 완료<br><span class="small muted">정부지원사업 정산 증빙으로 보관합니다.</span></span></label>
      <div class="field"><label>메모</label><textarea name="memo" placeholder="적격 판단 근거, 일정 조율 내용 등">${esc(p.memo || '')}</textarea></div>
      <div class="btn-row"><button class="btn" type="submit">저장</button><a class="btn btn-ghost" href="#/recruit">취소</a></div>
    </form>
    <div>
      <div class="card"><h3>평가 세션</h3>${ses.length ? ses.map(s => `<p><a href="#/session/${s.id}">${s.round}차 · ${md(s.date)} ${s.time} · ${s.mode}</a> ${badge(s.status, SSTAT[s.status])}</p>`).join('') : empty('아직 배정된 세션이 없습니다. ‘평가 일정’에서 추가하세요.', 'cal')}</div>
      <div class="card"><h3>적격 기준</h3><ul class="small" style="margin:0;padding-left:18px">
        <li>현직 원장 또는 담임 교사, 보육 경력 1년 이상</li><li>1·2차 참여자는 서로 다른 사람 (학습 효과 배제)</li>
        <li>회차마다 원장 2명 · 교사 4명, 기관 유형 3종 이상</li><li>디지털 익숙도 낮음(1~2) 1명 이상 포함</li></ul></div>
    </div></div>`;
  }

  /* ---------- 화면: 평가 일정 ---------- */
  function pageSessions() {
    const avail = db.participants.filter(p => ['적격', '확정'].includes(p.status) && !db.sessions.some(s => s.pid === p.id && s.status !== '취소'));
    // 정원이 남은 회차를 먼저 고르고, 어느 회차도 비어 있지 않으면 2차 예비 참여자로 기본 선택
    const p0 = avail[0], r0 = p0 ? ([2, 1].find(r => capInfo(r, p0.role).left > 0) || 2) : 2;
    const block = (r) => {
      const ss = db.sessions.filter(s => s.round === r).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      const noConsent = ss.filter(s => !['완료', '취소'].includes(s.status) && !(pById(s.pid) || {}).consent);
      return `<div class="card"><div class="card-h"><h2>${r}차 평가 <span class="muted small">${r === 1 ? '1/12 – 1/16 · 베타 v0.9' : '2/2 – 2/6 · 개선 배포본 v0.9.3'}</span></h2>
        <span class="small muted">완료 ${ss.filter(s => s.status === '완료').length} / ${ss.filter(s => !s.reserve).length} · 원장 과업 ${tasksOf(r, '원장').length}개 · 교사 과업 ${tasksOf(r, '교사').length}개</span></div>
        ${noConsent.length ? `<div class="alert-warn small" role="note"><b>동의서 미수집 ${noConsent.length}명</b> — ${noConsent.map(s => esc((pById(s.pid) || {}).name)).join(' · ')}. 정부지원사업 정산 증빙에 필요하므로 세션 시작 전에 받아야 합니다.</div>` : ''}
        ${ss.length ? `<table class="tbl rt kvcard"><thead><tr><th>참여자</th><th>일시</th><th>방식</th><th>진행</th><th>기록</th><th>상태</th><th></th></tr></thead><tbody>
        ${ss.map(s => { const p = pById(s.pid) || {}; const st = sesTasks(s); const nt = st.length; const rec = st.filter(t => s.results[t.id] && s.results[t.id].outcome).length;
          const warn = !p.consent && !['완료', '취소'].includes(s.status) ? ' ' + badge('동의서 미수집', 'b-warn') : '';
          return `<tr><td class="main" data-label="참여자">${esc(p.name)} <span class="muted small">${esc(p.role)} · ${esc(p.ctype)}</span></td>
          <td data-label="일시">${md(s.date)} ${s.time}</td><td data-label="방식">${s.mode}</td><td data-label="진행">${esc(s.moderator)}</td>
          <td data-label="기록">${p.role} 과업 ${rec} / ${nt}${s.sus ? ' · 설문' : ''}</td><td data-label="상태"><span class="badges">${s.reserve ? badge('예비 참여자', 'b-acc') : badge(s.status, SSTAT[s.status])}${warn}</span></td>
          <td data-label=""><a class="btn btn-sm ${s.status === '완료' ? 'btn-ghost' : ''}" href="#/session/${s.id}">${s.status === '완료' ? '기록 보기' : '관찰 기록'}</a></td></tr>`; }).join('')}
        </tbody></table>` : empty('등록된 세션이 없습니다.', 'cal')}</div>`;
    };
    return `<div class="page-h"><div><h1>평가 일정 · 관찰</h1><p class="muted">세션마다 60분 · 과업 수행 관찰 + 사후 설문(SUS 10문항). 현장 방문 또는 화면 공유 원격으로 진행합니다. 원장은 원장 과업만, 교사는 교사 과업만 수행합니다.</p></div></div>
    ${block(2)}${block(1)}
    <form class="card form" data-form="session"><h2>세션 추가</h2>
      ${avail.length ? `<div class="grid g3">
        <div class="field"><label>참여자</label><select name="pid" required data-act="capCheck">${avail.map(p => `<option value="${p.id}">${esc(p.name)} (${p.role} · ${p.status}${p.consent ? '' : ' · 동의서 미수집'})</option>`).join('')}</select></div>
        <div class="field"><label>회차</label><select name="round" data-act="capCheck">${[2, 1].map(r => `<option value="${r}" ${r === r0 ? 'selected' : ''}>${r}차</option>`).join('')}</select></div>
        <div class="field"><label>방식</label><select name="mode"><option>현장</option><option>원격</option></select></div>
        <div class="field"><label>날짜</label><input type="date" name="date" value="2027-02-05" required></div>
        <div class="field"><label>시간</label><input type="time" name="time" value="10:00" required></div>
        <div class="field"><label>진행</label><select name="moderator"><option>평가자 A</option><option>평가자 B</option></select></div></div>
        <div id="capMsg">${p0 ? capMsg(r0, p0) : ''}</div>
        <div><button class="btn" type="submit">세션 추가</button></div>`
      : empty('일정을 잡을 수 있는 적격·확정 후보가 없습니다. ‘참여자 섭외’에서 후보를 적격으로 바꿔 주세요.', 'users')}
    </form>`;
  }

  /* ---------- 화면: 관찰 기록 ---------- */
  const SUSQ = ['이 웹앱을 자주 사용하고 싶다', '이 웹앱은 쓸데없이 복잡하다', '이 웹앱은 사용하기 쉽다', '이 웹앱을 쓰려면 기술적인 도움이 필요할 것 같다', '여러 기능이 잘 연결되어 있다', '일관성이 없는 부분이 많다', '대부분의 선생님이 금방 익힐 것 같다', '사용하기 번거롭다', '사용하면서 자신감이 들었다', '쓰기 전에 많은 것을 배워야 했다'];
  function susBlock(sus, prefix) {
    return SUSQ.map((q, i) => `<div class="sus-q"><div>${i + 1}. ${q}</div><div class="likert" role="radiogroup" aria-label="${i + 1}번 문항">${[1, 2, 3, 4, 5].map(v => `<label title="${['전혀 아니다', '아니다', '보통', '그렇다', '매우 그렇다'][v - 1]}"><input type="radio" name="${prefix}${i}" value="${v}" ${sus && sus[i] === v ? 'checked' : ''}>${v}</label>`).join('')}</div></div>`).join('') +
      `<p class="small muted" style="margin-top:8px">1 전혀 아니다 · 3 보통 · 5 매우 그렇다</p>`;
  }
  function pageSession(id) {
    const s = sById(id); if (!s) return empty('세션을 찾을 수 없습니다.');
    const p = pById(s.pid) || {};
    const ts = sesTasks(s);
    const other = tasksOf(s.round).length - ts.length;
    const sc = susScore(s.sus);
    const mob = window.matchMedia('(max-width: 760px)').matches;
    const firstOpen = Math.max(0, ts.findIndex(t => !(s.results[t.id] && s.results[t.id].outcome)));
    const doneCnt = ts.filter(t => s.results[t.id] && s.results[t.id].outcome).length;
    return `
    <div class="page-h"><div><a href="#/sessions" class="small">← 평가 일정</a><h1>${s.round}차 · ${esc(p.name)} ${esc(p.role)}</h1>
      <p class="muted">${md(s.date)} ${s.time} · ${s.mode} · 진행 ${esc(s.moderator)} · ${esc(p.ctype)} ${esc(p.region)} · 경력 ${p.exp}년 · ${esc(p.device)}</p></div>${badge(s.status, SSTAT[s.status])}</div>
    ${p.consent ? '' : `<div class="card tight" style="border-color:#e8cf9e;background:var(--warn-soft)"><b>녹화 동의서 미수집</b> — 세션 시작 전에 참여자 화면에서 동의를 받아야 합니다.</div>`}
    <form data-form="observe" data-id="${s.id}">
      <div class="card"><div class="card-h"><h2>과업 관찰 <span class="muted small">${esc(p.role)} 과업 ${ts.length}개 · 기록 ${doneCnt}/${ts.length}</span></h2><span class="small muted">과업마다 결과·소요 시간·오류 횟수·난이도(SEQ 1~7)를 기록</span></div>
      <p class="role-note small">${badge(p.role + ' 참여자', 'b-pri')} ${esc(p.role)} 과업만 표시합니다.${other ? ` ${p.role === '원장' ? '교사' : '원장'} 과업 ${other}개는 ${p.role === '원장' ? '교사' : '원장'} 참여자 세션에서 기록합니다 (교차 수행 없음).` : ''}</p>
      ${ts.length ? '' : empty('이 회차에 ' + esc(p.role) + ' 과업이 없습니다. ‘과업 시나리오’에서 포함 회차를 확인하세요.', 'list')}
      ${ts.map((t, i) => { const r = s.results[t.id] || {};
        return `<details class="task-obs" data-ti="${i}" ${!mob || i === firstOpen ? 'open' : ''}><summary><span class="to-num">${i + 1}</span><span class="to-title">${esc(t.title)}</span>${r.outcome ? badge(r.outcome, OUT[r.outcome]) : badge('미입력')}</summary>
        <div class="to-body"><p class="small muted">${t.id} · ${esc(t.who)} 과업 · 목표 ${fmtSec(t.target)} · 성공 기준: ${esc(t.success)}</p>
        <div class="row">
          <div class="field"><span class="lbl">결과</span><div class="seg">${['성공', '부분', '실패'].map(o => `<label><input type="radio" name="o_${t.id}" value="${o}" ${r.outcome === o ? 'checked' : ''}>${o}</label>`).join('')}</div></div>
          <div class="field"><label>소요 시간(초)</label><input type="number" min="0" name="t_${t.id}" value="${r.time != null ? r.time : ''}"></div>
          <div class="field"><label>오류 횟수</label><input type="number" min="0" name="e_${t.id}" value="${r.errors != null ? r.errors : ''}"></div>
          <div class="field f-seq"><label>체감 난이도 (7=매우 쉬움)</label><select name="q_${t.id}"><option value="">-</option>${[1, 2, 3, 4, 5, 6, 7].map(v => `<option ${r.seq === v ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        </div>
        <div class="field" style="margin-top:10px"><label>관찰 메모</label><input type="text" name="n_${t.id}" value="${esc(r.note || '')}" placeholder="예: 메뉴 찾느라 두 번 돌아감"></div>
        <div class="to-foot"><a class="small" href="#/issue/new?round=${s.round}&task=${t.id}">+ 이 과업에서 이슈 등록</a>
          <button class="btn btn-sm btn-ghost" type="button" data-act="nextTask" data-i="${i}">${i < ts.length - 1 ? '다음 과업 →' : '사후 설문으로 →'}</button></div></div></details>`; }).join('')}
      </div>
      <details class="card sus-card" id="susCard" ${!mob || (doneCnt === ts.length && ts.length) ? 'open' : ''}><summary><h2>사후 설문 (SUS)</h2><span class="badge ${sc != null ? 'b-pri' : ''}">${sc != null ? '점수 ' + sc + ' · ' + susGrade(sc) : '미제출'}</span></summary>
        ${susBlock(s.sus, 'sus')}</details>
      <div class="card"><h2>종합 메모</h2><textarea name="memo" placeholder="참여자의 전반적인 행동 패턴, 인상 깊은 발언">${esc(s.memo)}</textarea></div>
      <div class="btn-row no-print"><button class="btn" type="submit" name="finish" value="1">평가 완료로 저장</button><button class="btn btn-ghost" type="submit" name="finish" value="0">임시 저장</button>
        ${s.status !== '취소' && s.status !== '완료' ? `<button class="btn btn-danger" type="button" data-act="cancelSession" data-id="${s.id}">세션 취소</button>` : ''}</div>
    </form>`;
  }

  /* ---------- 화면: 과업 시나리오 ---------- */
  function pageTasks() {
    const canEdit = role === 'pm';
    const card = (t) => { const a = taskStat(t.id, 1), b = taskStat(t.id, 2);
      return `<div class="card tight"><div class="card-h"><h3>${t.id} · ${esc(t.title)}</h3>${badge(t.who + ' 과업', t.who === '원장' ? 'b-acc' : 'b-pri')}</div>
      <p class="small">${esc(t.goal)}</p>
      <dl class="kv small"><dt>성공 기준</dt><dd>${esc(t.success)}</dd><dt>목표 시간</dt><dd>${fmtSec(t.target)}</dd></dl>
      <div class="grid g2" style="margin-top:10px;gap:10px">
        ${[[1, a], [2, b]].map(([r, st]) => { const pool = roleDone(r, t.who), plan = db.sessions.filter(s => s.round === r && s.status !== '취소' && roleOf(s) === t.who).length;
          return `<div><div class="small muted">${r}차 성공률 ${t.rounds.includes(r) ? (st.n ? '<b>' + pct(st.rate) + '</b><sup class="fn" title="성공 1 · 부분 성공 0.5 · 실패 0 의 평균">*</sup> ' + nTag(st.n) + (pool < plan ? ` <span class="small">(${t.who} ${plan}명 중 ${pool}명 완료 · 잠정)</span>` : '') : '기록 전') : '미포함'}</div><div class="bar"><span style="width:${st.rate != null ? st.rate * 100 : 0}%;background:${r === 1 ? C1 : C2}"></span></div></div>`; }).join('')}
      </div>
      <p class="fn-note">* 성공 1 · 부분 성공 0.5 · 실패 0 의 평균 (예: 1명이 부분 성공이면 50%)</p>
      ${canEdit ? `<div class="btn-row" style="margin-top:12px">${[1, 2].map(r => `<label class="small inline-check"><input type="checkbox" data-act="toggleRound" data-id="${t.id}" data-r="${r}" ${t.rounds.includes(r) ? 'checked' : ''}>${r}차 포함</label>`).join('')}</div>` : ''}
      </div>`; };
    const grp = (who) => { const ts = db.tasks.filter(t => t.who === who);
      return `<section class="task-grp"><div class="card-h"><h2>${who} 과업 <span class="muted small">${ts.length}개 · ${who} 참여자만 수행 (1차 ${who} ${roleDone(1, who)}명 · 2차 ${roleDone(2, who)}명 완료)</span></h2></div>
      <div class="grid g2">${ts.map(card).join('') || empty(who + ' 과업이 없습니다.', 'list')}</div></section>`; };
    return `<div class="page-h"><div><h1>과업 시나리오</h1><p class="muted">원장과 교사가 실제 하루 업무 순서대로 수행하는 과업입니다. 2차는 1차 개선 사항 재확인 + 신규 과업을 포함합니다.</p></div></div>
    <div class="card tight role-note"><b>역할별 분리 수행</b> — 교사 참여자는 교사 과업만, 원장 참여자는 원장 과업만 수행합니다. 성공률의 n은 그 과업을 수행한 같은 역할 참여자 수이며, 성공률은 <b>성공 1 · 부분 성공 0.5 · 실패 0</b>으로 계산한 평균입니다.</div>
    ${grp('교사')}${grp('원장')}
    ${canEdit ? `<form class="card form" data-form="task"><h2>과업 추가</h2><div class="grid g2">
      <div class="field"><label>과업 이름</label><input type="text" name="title" required placeholder="예: 행사 사진 앨범 공유하기"></div>
      <div class="field"><label>대상</label><select name="who"><option>교사</option><option>원장</option></select></div>
      <div class="field"><label>과업 설명</label><input type="text" name="goal" required></div>
      <div class="field"><label>성공 기준</label><input type="text" name="success" required></div>
      <div class="field"><label>목표 시간(초)</label><input type="number" name="target" value="120" min="10"></div>
      <div class="field"><span class="lbl">포함 회차</span><div class="seg"><label><input type="checkbox" name="r1">1차</label><label><input type="checkbox" name="r2" checked>2차</label></div></div>
      </div><div><button class="btn" type="submit">과업 추가</button></div></form>` : ''}`;
  }

  /* ---------- 화면: 이슈 ---------- */
  let iFilter = { round: '', status: '', open: '' };
  function pageIssues() {
    const isClient = role === 'client';
    const rk = ranked();
    const list = rk.filter(i => (!iFilter.round || String(i.round) === iFilter.round) && (!iFilter.status || i.status === iFilter.status) && (!iFilter.open || OPEN(i)));
    const top = rk.filter(OPEN).slice(0, 5);
    const p1 = db.issues.filter(i => prioScore(i) >= 2), p1Open = p1.filter(OPEN).length;
    return `<div class="page-h"><div><h1>이슈 · 개선 우선순위</h1><p class="muted">우선순위 점수 = 심각도(1~4) × 발생 비율(그 과업을 수행한 같은 역할 참여자 중 겪은 사람). 2 이상은 즉시, 1 이상은 출시 전 개선을 권합니다.</p></div>
      ${isClient ? '' : '<a class="btn" href="#/issue/new">+ 이슈 등록</a>'}</div>
    <div class="grid g2">
    <div class="card"><div class="card-h"><h2>지금 먼저 고칠 것 TOP ${top.length}</h2><span class="small muted">미해결 기준</span></div>
      ${top.length ? top.map((i, n) => { const sc = prioScore(i), g = prioGrade(sc); return `<div class="prio"><div class="rank ${n === 0 ? 'top' : ''}">${n + 1}</div><div class="body"><a href="#/issue/${i.id}"><b>${esc(i.title)}</b></a><div class="small muted">${esc(i.screen)} · ${i.round}차 · ${issueWho(i)} ${issueN(i)}명 중 ${i.freq}명 겪음 · ${badge(i.status, ISTAT[i.status])}</div></div>${badge(g[0], g[1])}</div>`; }).join('') : empty('미해결 이슈가 없습니다.', 'flag')}</div>
    <div class="card"><h2>상태별 현황</h2>
      <p class="small p1-sum">${badge('P1 즉시', 'b-danger')} 전체 <b>${p1.length}건</b> = 미해결 <b>${p1Open}건</b> + 개선 완료·보류 ${p1.length - p1Open}건</p>
      ${Object.keys(ISTAT).map(s => { const n = db.issues.filter(i => i.status === s).length; return `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><span style="width:92px">${badge(s, ISTAT[s])}</span><div class="bar" style="flex:1"><span style="width:${n / Math.max(1, db.issues.length) * 100}%"></span></div><b style="width:28px;text-align:right">${n}</b></div>`; }).join('')}
      ${isClient ? '<p class="small muted">이슈를 열어 ‘반영 예정’ 또는 ‘보류’로 결정을 남기면 평가 담당자에게 바로 공유됩니다.</p>' : ''}</div>
    </div>
    <div class="card"><div class="card-h"><h2>전체 이슈 <span class="muted small">${list.length}건</span></h2></div>
      <div class="filters">
        <select data-if="round" aria-label="회차"><option value="">회차 전체</option><option value="1" ${iFilter.round === '1' ? 'selected' : ''}>1차</option><option value="2" ${iFilter.round === '2' ? 'selected' : ''}>2차</option></select>
        <select data-if="status" aria-label="상태"><option value="">상태 전체</option>${Object.keys(ISTAT).map(s => `<option ${iFilter.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <label class="inline-check chip"><input type="checkbox" data-if="open" ${iFilter.open ? 'checked' : ''}>미해결만</label>
      </div>
      ${list.length ? `<table class="tbl rt"><thead><tr><th>이슈</th><th>화면</th><th>회차</th><th>심각도</th><th class="num">겪은 사람</th><th class="num">점수</th><th>우선순위</th><th>상태</th></tr></thead><tbody>
      ${list.map(i => { const sc = prioScore(i), g = prioGrade(sc); return `<tr class="click" data-go="#/issue/${i.id}"><td class="main" data-label="이슈">${esc(i.title)}${i.clientNote ? `<div class="small muted">발주처: ${esc(i.clientNote)}</div>` : ''}</td>
        <td data-label="화면">${esc(i.screen)}</td><td data-label="회차">${i.round}차</td><td data-label="심각도">${sevBadge(i.severity)}</td>
        <td class="num" data-label="겪은 사람">${i.freq}/${issueN(i)} <span class="muted small">${issueWho(i)}</span></td><td class="num" data-label="점수"><b>${sc.toFixed(1)}</b></td><td data-label="우선순위">${badge(g[0], g[1])}</td><td data-label="상태">${badge(i.status, ISTAT[i.status])}</td></tr>`; }).join('')}
      </tbody></table>` : empty('조건에 맞는 이슈가 없습니다.', 'flag')}</div>`;
  }
  function pageIssue(id, q) {
    const isNew = id === 'new';
    const isClient = role === 'client';
    const i = isNew ? { title: '', desc: '', screen: '', round: +(q.round || 2), taskId: q.task || '', severity: 2, freq: 1, status: '신규', clientNote: '' } : iById(id);
    if (!i) return empty('이슈를 찾을 수 없습니다.');
    if (isNew && isClient) return empty('이슈 등록은 평가 담당자 화면에서 할 수 있습니다.', 'flag');
    const sc = isNew ? null : prioScore(i);
    const t = tById(i.taskId);
    if (isClient) {
      return `<div class="page-h"><div><a href="#/issues" class="small">← 이슈 목록</a><h1>${esc(i.title)}</h1></div>${badge(i.status, ISTAT[i.status])}</div>
      <div class="grid g2"><div class="card"><dl class="kv"><dt>화면</dt><dd>${esc(i.screen)}</dd><dt>관련 과업</dt><dd>${t ? esc(t.title) : '공통'}</dd><dt>회차</dt><dd>${i.round}차</dd><dt>심각도</dt><dd>${sevBadge(i.severity)}</dd><dt>겪은 사람</dt><dd>${issueWho(i)} ${issueN(i)}명 중 ${i.freq}명</dd><dt>우선순위</dt><dd>${badge(prioGrade(sc)[0], prioGrade(sc)[1])} 점수 ${sc.toFixed(1)}</dd></dl>
        <h3 style="margin-top:16px">관찰 내용</h3><p>${esc(i.desc)}</p></div>
      <form class="card form" data-form="decision" data-id="${i.id}"><h2>발주처 반영 결정</h2>
        <div class="field"><span class="lbl">결정</span><div class="seg">${['반영 예정', '개발팀 전달', '보류'].map(s => `<label><input type="radio" name="status" value="${s}" ${i.status === s ? 'checked' : ''}>${s}</label>`).join('')}</div></div>
        <div class="field"><label>의견 (평가 담당자에게 공유)</label><textarea name="clientNote" placeholder="예: 2차 평가 전까지 수정 배포 예정">${esc(i.clientNote)}</textarea></div>
        <div><button class="btn" type="submit">결정 저장</button></div></form></div>`;
    }
    const sel = (name, opts, v) => `<select name="${name}">${opts.map(o => { const [val, lb] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(val)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(lb)}</option>`; }).join('')}</select>`;
    return `<div class="page-h"><div><a href="#/issues" class="small">← 이슈 목록</a><h1>${isNew ? '이슈 등록' : esc(i.title)}</h1></div>${isNew ? '' : badge(prioGrade(sc)[0], prioGrade(sc)[1])}</div>
    <form class="card form" data-form="issue" data-id="${esc(id)}">
      <div class="field"><label>이슈 제목</label><input type="text" name="title" value="${esc(i.title)}" required placeholder="참여자가 겪은 문제를 한 줄로"></div>
      <div class="grid g3">
        <div class="field"><label>회차</label>${sel('round', [[1, '1차'], [2, '2차']], i.round)}</div>
        <div class="field"><label>관련 과업</label>${sel('taskId', [['', '공통']].concat(db.tasks.map(t => [t.id, t.id + ' ' + t.title])), i.taskId)}</div>
        <div class="field"><label>화면</label><input type="text" name="screen" value="${esc(i.screen)}" placeholder="예: 알림장 작성"></div>
        <div class="field"><label>심각도</label>${sel('severity', [[4, '4 치명 — 과업 진행 불가'], [3, '3 심각 — 큰 지연·오류'], [2, '2 보통 — 망설임·우회'], [1, '1 경미 — 불편 언급']], i.severity)}</div>
        <div class="field"><label>겪은 사람 수</label><input type="number" name="freq" min="1" value="${i.freq}"><div class="hint">${isNew ? '관련 과업을 수행한 같은 역할 참여자 수 기준' : issueWho(i) + ' ' + issueN(i) + '명 기준 (관련 과업을 수행한 ' + i.round + '차 완료 참여자)'}</div></div>
        <div class="field"><label>상태</label>${sel('status', Object.keys(ISTAT), i.status)}</div>
      </div>
      <div class="field"><label>관찰 내용 · 근거</label><textarea name="desc">${esc(i.desc)}</textarea></div>
      ${i.clientNote ? `<div class="comment small"><b>발주처 의견</b> ${esc(i.clientNote)}</div>` : ''}
      <div class="btn-row"><button class="btn" type="submit">저장</button><a class="btn btn-ghost" href="#/issues">취소</a>${isNew ? '' : `<button class="btn btn-danger" type="button" data-act="delIssue" data-id="${i.id}">삭제</button>`}</div>
    </form>`;
  }

  /* ---------- 화면: 결과 분석 ---------- */
  function pageResults() {
    const r1 = roundRate(1), r2 = roundRate(2), s1 = roundSus(1), s2 = roundSus(2);
    const chart = taskChart();
    const susChart = groupBars(['SUS 평균 점수'], [
      { name: '1차 (베타 v0.9)', color: C1, values: [s1.v], n: [s1.n] },
      { name: '2차 (개선 배포본)', color: C2, values: [s2.v], n: [s2.n] }
    ], { unit: '', title: 'SUS 평균', W: 360, ref: { v: 68, label: '68점 일반 평균' } });
    const sevRows = [4, 3, 2, 1].map(sv => [sv, db.issues.filter(i => i.round === 1 && i.severity === sv).length, db.issues.filter(i => i.round === 2 && i.severity === sv).length]);
    const interim = roundLeft(2) > 0;
    return `<div class="page-h"><div><h1>결과 분석</h1><p class="muted">관찰 기록과 사후 설문이 저장되는 즉시 다시 계산됩니다. 1차 ${doneSessions(1).length}명 · 2차 ${doneSessions(2).length}/${roundPlanned(2)}명 완료 기준입니다.</p></div></div>
    ${interimBanner(false)}
    <div class="grid g4" style="margin-bottom:16px">
      <div class="kpi"><div class="v">${pct(r1)}<small> → </small>${pct(r2)}${interim ? '<small> 잠정</small>' : ''}</div><div class="l">과업 성공률 1차 → 2차 <span class="small">(n=${doneSessions(1).length} → ${doneSessions(2).length})</span></div></div>
      <div class="kpi"><div class="v">${s1.v != null ? Math.round(s1.v) : '-'}<small> → </small>${s2.v != null ? Math.round(s2.v) : '-'}${interim ? '<small> 잠정</small>' : ''}</div><div class="l">SUS 만족도 (응답 n=${s1.n} → ${s2.n})</div></div>
      <div class="kpi"><div class="v">${db.issues.filter(i => i.round === 1).length}<small>건 → </small>${db.issues.filter(i => i.round === 2).length}<small>건</small></div><div class="l">회차별 발견 이슈</div></div>
      <div class="kpi"><div class="v">${db.issues.filter(i => i.status === '개선 완료').length}<small> / ${db.issues.filter(i => i.round === 1).length}건</small></div><div class="l">1차 이슈 중 개선 완료</div></div>
    </div>
    <div class="card"><div class="card-h"><h2>과업별 성공률</h2><span class="small muted">성공 1 · 부분 0.5 · 실패 0 의 평균 · 막대 아래 n = 그 과업 수행자 수</span></div>${chart}</div>
    <div class="grid g2">
      <div class="card"><div class="card-h"><h2>사용성 만족도 (SUS)</h2><span class="small muted">0~100점 · 위 차트와 같은 스케일</span></div>${susChart}<p class="small muted" style="margin-top:8px">빨간 점선 68점은 여러 서비스의 일반적인 평균 수준입니다. 1차 ${susGrade(s1.v) || '-'} (n=${s1.n}) · 2차 ${s2.v != null ? susGrade(s2.v) + ' (n=' + s2.n + (interim ? ', 잠정' : '') + ')' : '측정 전'}</p></div>
      <div class="card"><h2>심각도별 이슈 수</h2><table class="tbl"><thead><tr><th>심각도</th><th class="num">1차</th><th class="num">2차</th></tr></thead><tbody>
        ${sevRows.map(r => `<tr><td>${sevBadge(r[0])}</td><td class="num">${r[1]}</td><td class="num">${r[2]}</td></tr>`).join('')}</tbody></table></div>
    </div>
    <div class="card"><div class="card-h"><h2>과업별 상세</h2><span class="small muted">응답자 = 그 과업을 수행한 같은 역할 참여자 · 성공 = ‘성공’ 판정 수</span></div><table class="tbl rt"><thead><tr><th>과업</th><th>대상</th><th class="num">1차 응답자</th><th class="num">1차 성공률</th><th class="num">2차 응답자</th><th class="num">2차 성공률</th><th class="num">1차 평균 시간</th><th class="num">2차 평균 시간</th><th class="num">2차 난이도(SEQ)</th></tr></thead><tbody>
      ${db.tasks.map(t => { const a = taskStat(t.id, 1), b = taskStat(t.id, 2); const nc = (st, r) => t.rounds.includes(r) ? (st.n ? `${st.n}명 <span class="muted small">(성공 ${st.succ})</span>` : '0명') : '미포함'; return `<tr><td class="main" data-label="과업">${t.id} ${esc(t.title)}</td><td data-label="대상">${t.who}</td><td class="num" data-label="1차 응답자">${nc(a, 1)}</td><td class="num" data-label="1차 성공률">${pct(a.rate)}</td><td class="num" data-label="2차 응답자">${nc(b, 2)}</td><td class="num" data-label="2차 성공률">${pct(b.rate)}${interim && b.n ? ' <span class="muted small">잠정</span>' : ''}</td><td class="num" data-label="1차 평균 시간">${fmtSec(a.time)}</td><td class="num" data-label="2차 평균 시간">${fmtSec(b.time)}</td><td class="num" data-label="2차 SEQ">${b.seq != null ? b.seq.toFixed(1) : '-'}</td></tr>`; }).join('')}
    </tbody></table></div>`;
  }

  /* ---------- 화면: 결과보고서 ---------- */
  function pageReport() {
    const r1 = roundRate(1), r2 = roundRate(2), s1 = roundSus(1), s2 = roundSus(2);
    const ppl = db.participants.filter(p => p.round && ['확정', '완료'].includes(p.status));
    const left2 = db.sessions.filter(s => s.round === 2 && s.status !== '완료' && s.status !== '취소').length;
    const open = ranked().filter(OPEN);
    const fixed = db.issues.filter(i => i.round === 1 && i.status === '개선 완료');
    const consentMiss = ppl.filter(p => !p.consent).length;
    const rewardMiss = db.participants.filter(p => p.status === '완료' && p.reward !== '지급').length;
    const best = db.tasks.map(t => ({ t, a: taskStat(t.id, 1).rate, b: taskStat(t.id, 2).rate })).filter(x => x.a != null && x.b != null).sort((x, y) => (y.b - y.a) - (x.b - x.a))[0];
    const ck = (ok, txt) => `<li>${ok ? badge('완료', 'b-ok') : badge('남음', 'b-warn')} ${txt}</li>`;
    return `<div class="report">
    <div class="page-h no-print"><div><h1>결과보고서 (초안)</h1><p class="muted">평가 데이터로 자동 구성됩니다. 해석·권고 문단은 평가 담당자가 다듬어 2/16 최종본으로 납품합니다.</p></div>
      <button class="btn" type="button" data-act="print">인쇄 · PDF 저장</button></div>
    <div class="card tight no-print"><h3>납품 준비 상태</h3><ul style="list-style:none;padding:0;margin:0;display:grid;gap:6px" class="small">
      ${ck(left2 === 0, '2차 평가 세션 ' + (left2 ? left2 + '건 남음' : '모두 완료'))}
      ${ck(consentMiss === 0, '참여자 동의서 ' + (consentMiss ? consentMiss + '명 미수집' : '전원 수집'))}
      ${ck(rewardMiss === 0, '사례비 지급 ' + (rewardMiss ? rewardMiss + '명 미지급' : '완료'))}
      ${ck(s2.n >= doneSessions(2).length && doneSessions(2).length > 0, '2차 사후 설문 ' + s2.n + '/' + doneSessions(2).length + '명 제출')}
    </ul></div>
    ${interimBanner(false)}
    <div class="card">
      <p class="small muted">어린이집 웹앱 베타 사용성 평가 결과보고서 · 초안 · 작성 기준 ${md(db.meta.asOf)}</p>
      <h1>어린이집 웹앱 베타 사용성 평가 결과보고서</h1>
      <div class="toc"><ol class="small"><li>평가 개요</li><li>평가 방법</li><li>1차 평가 결과</li><li>개선 반영 현황</li><li>2차 평가 결과 · 비교</li><li>개선 우선순위 제안</li><li>부록 — 증빙 자료 목록</li></ol></div>
      <h2>1. 평가 개요</h2>
      <dl class="kv"><dt>목적</dt><dd>출시 전 베타를 원장·교사가 직접 사용해 보며 막히는 지점을 찾고, 출시 전 개선 순서를 정한다.</dd>
        <dt>기간</dt><dd>2026.12.30 – 2027.02.16 (1차 1/12–1/16, 2차 2/2–2/6)</dd>
        <dt>참여자</dt><dd>총 ${ppl.length}명 — 원장 ${ppl.filter(p => p.role === '원장').length}명 · 교사 ${ppl.filter(p => p.role === '교사').length}명 / 기관 유형 ${[...new Set(ppl.map(p => p.ctype))].join('·')}</dd></dl>
      <h2>2. 평가 방법</h2>
      <p>참여자 1명당 60분, 실제 업무 순서를 따른 과업을 <b>역할별로 나누어</b> 수행하도록 했다 — 원장은 원장 과업(1차 ${tasksOf(1, '원장').length}개 · 2차 ${tasksOf(2, '원장').length}개), 교사는 교사 과업(1차 ${tasksOf(1, '교사').length}개 · 2차 ${tasksOf(2, '교사').length}개)만 수행하며 교차 수행은 하지 않았다. 관찰자가 결과·소요 시간·오류를 기록했고, 과업 직후 체감 난이도(SEQ 7점), 종료 후 SUS 10문항 설문을 받았다.</p>
      <p class="small muted">표본 한계: 회차당 원장 2명 · 교사 4명으로, 과업별 성공률은 2~4명의 관찰에 근거한다. 수치는 문제 지점을 찾기 위한 정성 평가의 보조 지표이며 통계적 일반화를 의도하지 않는다.</p>
      <h2>3. 1차 평가 결과</h2>
      <p>과업 성공률 평균 <b>${pct(r1)}</b>(교사 과업 n=${roleDone(1, '교사')} · 원장 과업 n=${roleDone(1, '원장')}), SUS 평균 <b>${s1.v != null ? Math.round(s1.v) : '-'}점</b>(${susGrade(s1.v)}, n=${s1.n}). 이슈 ${db.issues.filter(i => i.round === 1).length}건을 발견했으며 심각도 3 이상이 ${db.issues.filter(i => i.round === 1 && i.severity >= 3).length}건이다.</p>
      <h2>4. 개선 반영 현황</h2>
      <p>1차 이슈 ${db.issues.filter(i => i.round === 1).length}건 중 ${fixed.length}건이 2차 전에 개선 배포되었다.</p>
      <ul class="small">${fixed.map(i => `<li>${esc(i.title)}${i.clientNote ? ' — ' + esc(i.clientNote) : ''}</li>`).join('') || '<li>아직 없음</li>'}</ul>
      <h2>5. 2차 평가 결과 · 비교</h2>
      ${interimBanner(true)}
      ${!doneSessions(2).length ? '<p class="muted">2차 평가 기록이 쌓이면 자동으로 채워집니다.</p>'
        : left2 ? `<p><b>[잠정 · 중간 집계 n=${doneSessions(2).length}]</b> 현재까지 2차 완료자 ${doneSessions(2).length}명(원장 ${roleDone(2, '원장')} · 교사 ${roleDone(2, '교사')})의 과업 성공률은 ${pct(r2)}, SUS는 ${s2.v != null ? Math.round(s2.v) + '점(n=' + s2.n + ')' : '설문 집계 전'}으로 집계되었다. 2차는 과업당 응답자가 ${Math.max(0, ...tasksOf(2).map(t => taskStat(t.id, 2).n))}명 이하여서 1차(n=${doneSessions(1).length})와 비교해 개선 여부를 판단하지 않는다. ${best ? `참고로 현재 1·2차 차이가 가장 큰 과업은 “${esc(best.t.title)}”(1차 ${pct(best.a)}, n=${taskStat(best.t.id, 1).n} → 2차 ${pct(best.b)}, n=${taskStat(best.t.id, 2).n})이나, 2차 완료 후 다시 확인한다.` : ''}</p>`
        : `<p>2차(${doneSessions(2).length}명 기준) 과업 성공률 ${pct(r2)}, SUS ${s2.v != null ? Math.round(s2.v) + '점(n=' + s2.n + ')' : '설문 집계 전'}. ${best ? `1·2차 차이가 가장 큰 과업은 “${esc(best.t.title)}”(1차 ${pct(best.a)}, n=${taskStat(best.t.id, 1).n} → 2차 ${pct(best.b)}, n=${taskStat(best.t.id, 2).n})이다. 과업당 2~4명 관찰이므로 개선 경향으로 해석하며, 관찰 메모와 함께 판단한다.` : ''}</p>`}
      ${taskChart({ title: '과업별 성공률 비교' })}
      <h2>6. 개선 우선순위 제안</h2>
      ${open.length ? `<table class="tbl rt"><thead><tr><th>순위</th><th>이슈</th><th>근거</th><th>권고 시점</th></tr></thead><tbody>
        ${open.map((i, n) => `<tr><td data-label="순위">${n + 1}</td><td class="main" data-label="이슈">${esc(i.title)}</td><td data-label="근거">심각도 ${i.severity} · ${issueWho(i)} ${issueN(i)}명 중 ${i.freq}명</td><td data-label="권고">${badge(prioGrade(prioScore(i))[0], prioGrade(prioScore(i))[1])}</td></tr>`).join('')}
      </tbody></table>` : '<p>미해결 이슈가 없습니다.</p>'}
      <h2>7. 부록 — 증빙 자료 목록</h2>
      <p class="small">정부지원사업 정산용으로 아래 자료를 함께 납품합니다. 참여자 개인정보는 이름 대신 참여자 번호로 표기합니다.</p>
      <table class="tbl rt"><thead><tr><th>참여자 번호</th><th>역할</th><th>회차</th><th>동의서</th><th>사례비</th></tr></thead><tbody>
      ${ppl.map(p => `<tr><td class="main" data-label="번호">${p.id}</td><td data-label="역할">${p.role}</td><td data-label="회차">${p.round}차</td><td data-label="동의서">${p.consent ? badge('수집', 'b-ok') : badge('미수집', 'b-warn')}</td><td data-label="사례비">${p.reward === '지급' ? badge('지급', 'b-ok') : badge('미지급')}</td></tr>`).join('')}
      </tbody></table>
    </div></div>`;
  }

  /* ---------- 화면: 발주처 진행 현황 ---------- */
  function pageClient() {
    // 결정이 필요한 것 = 아직 아무 결정도 없는 '신규'만. 이미 결정된 건(개발팀 전달·반영 예정·보류)은 아래 '결정 현황'에 상태와 함께 표시
    const need = ranked().filter(i => i.status === '신규');
    const decided = ranked().filter(i => ['개발팀 전달', '반영 예정', '보류', '2차 재확인'].includes(i.status));
    const up = db.sessions.filter(s => s.status === '예정').sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    return `<div class="page-h"><div><h1>진행 현황</h1><p class="muted">발주처가 확인하고 결정할 것만 모았습니다.</p></div><a class="btn btn-ghost" href="#/report">보고서 초안 보기</a></div>
    <div class="card"><div class="timeline">${TL.map(t => `<div class="tl ${t[3]}"><b>${t[0]}</b>${t[1]}</div>`).join('')}</div></div>
    <div class="grid g2">
      <div class="card"><div class="card-h"><h2>결정이 필요한 이슈</h2>${badge(need.length + '건', need.length ? 'b-danger' : 'b-ok')}</div>
        ${need.length ? need.map(i => `<div class="prio"><div class="body"><a href="#/issue/${i.id}"><b>${esc(i.title)}</b></a><div class="small muted">${i.round}차 · ${sevBadge(i.severity)} · ${badge(prioGrade(prioScore(i))[0], prioGrade(prioScore(i))[1])}</div></div>
          <div class="btn-row"><button class="btn btn-sm" data-act="decide" data-id="${i.id}" data-s="반영 예정">반영 예정</button><button class="btn btn-sm btn-ghost" data-act="decide" data-id="${i.id}" data-s="보류">보류</button></div></div>`).join('') : empty('모든 이슈에 결정을 남겼습니다.', 'flag')}
        ${decided.length ? `<h3 style="margin-top:18px">결정 현황 <span class="muted small">${decided.length}건 · 결정을 바꾸려면 이슈를 여세요</span></h3>
        ${decided.map(i => `<div class="prio decided"><div class="body"><a href="#/issue/${i.id}">${esc(i.title)}</a>${i.clientNote ? `<div class="small muted">${esc(i.clientNote)}</div>` : ''}</div>${badge('결정: ' + i.status, ISTAT[i.status])}</div>`).join('')}` : ''}</div>
      <div class="card"><h2>다가오는 평가</h2>
        ${up.length ? up.map(s => { const p = pById(s.pid) || {}; return `<div class="prio"><div class="rank">${s.round}차</div><div class="body"><b>${md(s.date)} ${s.time}</b> · ${s.mode}${s.reserve ? ' ' + badge('예비', 'b-acc') : ''}<div class="small muted">${esc(p.role)} · ${esc(p.ctype)} · 디지털 익숙도 ${p.digital}/5</div></div></div>`; }).join('') : empty('예정된 평가가 없습니다.', 'cal')}
        <p class="small muted" style="margin-top:8px">참여자 개인정보는 발주처 화면에 표시하지 않습니다.</p></div>
    </div>
    <div class="card"><h2>담당자 메모 · 소통</h2>
      ${db.comments.map(c => `<div class="comment"><div class="small muted">${esc(c.by)} · ${md(c.at)}</div>${esc(c.text)}</div>`).join('')}
      <form class="form" data-form="comment" style="margin-top:12px"><div class="field"><label for="cm">메모 남기기</label><textarea id="cm" name="text" required placeholder="예: 2차 결과는 2/9 회의에서 함께 보고 싶습니다."></textarea></div><div><button class="btn" type="submit">등록</button></div></form>
    </div>`;
  }

  /* ---------- 화면: 참여자 (모바일 우선) ---------- */
  let applyStep = 1, applyDraft = {};
  function pageApply() {
    const d = applyDraft;
    const dots = `<div class="step-dots">${[1, 2, 3].map(n => `<span class="${n <= applyStep ? 'on' : ''}"></span>`).join('')}</div>`;
    let body = '';
    if (applyStep === 1) body = `<h2>1. 기본 정보</h2>
      <div class="field"><label>이름</label><input type="text" name="name" value="${esc(d.name || '')}" required></div>
      <div class="field"><span class="lbl">지금 하시는 일</span><div class="seg">${['원장', '교사'].map(r => `<label><input type="radio" name="role" value="${r}" ${(d.role || '교사') === r ? 'checked' : ''}>${r}</label>`).join('')}</div></div>
      <div class="field"><span class="lbl">어린이집 유형</span><div class="seg">${['국공립', '민간', '가정', '직장'].map(r => `<label><input type="radio" name="ctype" value="${r}" ${(d.ctype || '민간') === r ? 'checked' : ''}>${r}</label>`).join('')}</div></div>
      <div class="field"><label>지역 (시·구까지만)</label><input type="text" name="region" value="${esc(d.region || '')}" placeholder="예: 경기 고양시" required></div>
      <div class="grid g2"><div class="field"><label>정원 (명)</label><input type="number" name="size" min="1" value="${d.size || 40}"></div>
      <div class="field"><label>보육 경력 (년)</label><input type="number" name="exp" min="0" value="${d.exp != null ? d.exp : 3}"></div></div>`;
    if (applyStep === 2) body = `<h2>2. 사용 환경</h2>
      <div class="field"><span class="lbl">업무에 주로 쓰는 기기</span><div class="seg">${['PC', '태블릿', '스마트폰'].map(r => `<label><input type="radio" name="device" value="${r}" ${(d.device || 'PC') === r ? 'checked' : ''}>${r}</label>`).join('')}</div></div>
      <div class="field"><span class="lbl">새 앱을 익히는 게 얼마나 편하세요?</span><div class="seg">${[[1, '어려움'], [2, '조금 어려움'], [3, '보통'], [4, '편함'], [5, '아주 편함']].map(([v, l]) => `<label><input type="radio" name="digital" value="${v}" ${+(d.digital || 3) === v ? 'checked' : ''}>${l}</label>`).join('')}</div></div>
      <div class="field"><span class="lbl">참여 가능한 방식</span><div class="seg"><label><input type="radio" name="mode" value="현장" ${(d.mode || '현장') === '현장' ? 'checked' : ''}>어린이집 방문</label><label><input type="radio" name="mode" value="원격" ${d.mode === '원격' ? 'checked' : ''}>화면 공유(원격)</label><label><input type="radio" name="mode" value="무관" ${d.mode === '무관' ? 'checked' : ''}>상관없음</label></div></div>`;
    if (applyStep === 3) body = `<h2>3. 확인 및 동의</h2>
      <div class="comment small">평가는 약 60분이며, 실제 업무처럼 웹앱을 써 보시는 모습을 관찰합니다. 정답은 없고, 막히는 부분이 곧 개선할 부분입니다. 참여하신 분께는 소정의 사례비를 드립니다.</div>
      <label class="check"><input type="checkbox" name="agree1" required ${d.agree1 ? 'checked' : ''}><span>개인정보 수집·이용에 동의합니다 <span class="small muted">(필수 · 평가 종료 후 정해진 기간 보관 뒤 파기)</span></span></label>
      <label class="check"><input type="checkbox" name="agree2" ${d.agree2 ? 'checked' : ''}><span>평가 중 화면·음성 녹화에 동의합니다 <span class="small muted">(선택 · 평가 당일에도 동의 가능)</span></span></label>`;
    return `<div class="mobile-wrap"><div class="page-h"><div><h1>베타 사용성 평가 참여 신청</h1><p class="muted small">원장님·선생님이 직접 써 보시고 불편한 점을 알려 주세요.</p></div></div>
      <form class="card form" data-form="apply">${dots}${body}
      <div class="btn-row">${applyStep > 1 ? '<button class="btn btn-ghost" type="button" data-act="applyBack">이전</button>' : ''}<button class="btn" type="submit" style="flex:1">${applyStep < 3 ? '다음' : '신청하기'}</button></div></form></div>`;
  }
  function pageMy() {
    const me = pById(db.meId);
    const pickable = db.participants.filter(p => p.status !== '제외');
    const picker = `<div class="card tight no-print"><label class="small muted" for="mePick">시연용 참여자 선택</label><select id="mePick" data-act="pickMe">${pickable.map(p => `<option value="${p.id}" ${p.id === db.meId ? 'selected' : ''}>${esc(p.name)} (${p.role} · ${p.status})</option>`).join('')}</select></div>`;
    if (!me) return `<div class="mobile-wrap">${picker}${empty('참여 신청 내역이 없습니다. <a href="#/p/apply">참여 신청</a>을 먼저 해 주세요.', 'form')}</div>`;
    const ses = db.sessions.filter(s => s.pid === me.id && s.status !== '취소')[0];
    const steps = ['신청', '적격', '확정', '완료'];
    const cur = steps.indexOf(me.status);
    let main = '';
    if (me.status === '제외') main = `<div class="card"><h2>이번 평가에는 함께하지 못하게 되었습니다</h2><p class="muted">신청해 주셔서 감사합니다. 다음 평가 때 다시 안내드리겠습니다.</p></div>`;
    else if (!ses) main = `<div class="card"><h2>${me.status === '신청' ? '신청이 접수되었습니다' : '일정을 조율하고 있습니다'}</h2><p class="muted">평가 담당자가 확인 후 일정을 잡으면 이 화면에 날짜와 방식이 표시됩니다.</p></div>`;
    else {
      main = `<div class="card"><div class="card-h"><h2>${ses.round}차 평가 일정</h2>${badge(ses.status, SSTAT[ses.status])}</div>
        <div style="font-size:24px;font-weight:700;color:var(--primary)">${+ses.date.slice(5, 7)}월 ${+ses.date.slice(8)}일 ${ses.time}</div>
        <p class="muted">${ses.mode === '현장' ? '평가 담당자가 어린이집으로 방문합니다' : '화면 공유로 진행합니다 · 접속 안내는 전날 드립니다'} · 약 60분</p>
        <ul class="small" style="padding-left:18px;margin:0"><li>평소 업무에 쓰는 기기(${esc(me.device)})를 준비해 주세요</li><li>아이들 실명·사진은 쓰지 않습니다 — 평가용 가상 반을 드립니다</li></ul></div>`;
      if (ses.status === '완료') {
        main += ses.sus ? `<div class="card"><h2>사후 설문 제출 완료</h2><p class="muted">소중한 의견 감사합니다. 사례비는 ${me.reward === '지급' ? '지급되었습니다.' : '정산 후 지급됩니다.'}</p></div>`
          : `<form class="card form" data-form="mySus" data-id="${ses.id}"><h2>사후 설문 (2분)</h2><p class="small muted">방금 써 보신 웹앱에 대해 솔직하게 골라 주세요.</p>${susBlock(null, 'sus')}<button class="btn" type="submit">설문 제출</button></form>`;
      }
    }
    return `<div class="mobile-wrap">${picker}
      <div class="page-h"><div><h1>${esc(me.name)} ${esc(me.role === '원장' ? '원장님' : '선생님')}</h1><p class="muted small">${esc(me.ctype)} · ${esc(me.region)}</p></div></div>
      ${me.status !== '제외' ? `<div class="card tight"><div class="step-dots">${steps.map((s, i) => `<span class="${i <= cur ? 'on' : ''}"></span>`).join('')}</div><div class="small" style="display:flex;justify-content:space-between">${steps.map((s, i) => `<span style="${i === cur ? 'font-weight:700;color:var(--primary)' : 'color:var(--muted)'}">${s === '적격' ? '검토' : s}</span>`).join('')}</div></div>` : ''}
      ${main}
      ${me.status !== '제외' ? `<form class="card form" data-form="consent" data-id="${me.id}"><div class="card-h"><h2>동의서</h2>${me.consent ? badge('제출 완료', 'b-ok') : badge('제출 필요', 'b-warn')}</div>
        <label class="check"><input type="checkbox" name="c1" ${me.consent ? 'checked disabled' : 'required'}><span>개인정보 수집·이용 동의 (필수)</span></label>
        <label class="check"><input type="checkbox" name="c2" ${me.consent ? 'checked disabled' : 'required'}><span>평가 중 화면·음성 녹화 동의 (필수)</span></label>
        <button class="btn" type="submit" ${me.consent ? 'disabled' : ''}>${me.consent ? '동의서 제출됨' : '동의하고 제출'}</button></form>` : ''}
    </div>`;
  }

  /* ---------- 라우터 ---------- */
  function parse() {
    const raw = (location.hash || '#/home').slice(1);
    const [path, qs] = raw.split('?');
    const q = {};
    (qs || '').split('&').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { path: path || '/home', q };
  }
  function render() {
    const { path, q } = parse();
    if (q.role && ROLES[q.role] && q.role !== role) { role = q.role; localStorage.setItem(RKEY, role); }
    const parts = path.split('/').filter(Boolean);
    let html;
    switch (parts[0]) {
      case 'home': html = pageHome(); break;
      case 'recruit': html = parts[1] ? pageRecruitForm(parts[1]) : pageRecruit(); break;
      case 'sessions': html = pageSessions(); break;
      case 'session': html = pageSession(parts[1]); break;
      case 'tasks': html = pageTasks(); break;
      case 'issues': html = pageIssues(); break;
      case 'issue': html = pageIssue(parts[1], q); break;
      case 'results': html = pageResults(); break;
      case 'report': html = pageReport(); break;
      case 'client': html = pageClient(); break;
      case 'p': html = parts[1] === 'apply' ? pageApply() : pageMy(); break;
      default: html = pageHome();
    }
    renderChrome('/' + parts.join('/'));
    $('#app').innerHTML = html;
  }
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };

  /* ---------- 이벤트 ---------- */
  document.addEventListener('click', (e) => {
    const rb = e.target.closest('[data-role]');
    if (rb) { role = rb.dataset.role; localStorage.setItem(RKEY, role); go(ROLE_HOME[role]); toast(ROLES[role] + '로 보는 중'); return; }
    const tr = e.target.closest('tr[data-go]');
    if (tr && !e.target.closest('a,button,input,select')) { go(tr.dataset.go); return; }
    const a = e.target.closest('[data-act]');
    if (!a || a.tagName === 'SELECT') return;
    const act = a.dataset.act;
    if (act === 'print') window.print();
    if (act === 'nextTask') {
      const cur = a.closest('details'); const nx = $(`details.task-obs[data-ti="${+a.dataset.i + 1}"]`) || $('#susCard');
      if (window.matchMedia('(max-width: 760px)').matches && cur) cur.open = false;
      if (nx) { nx.open = true; nx.scrollIntoView({ behavior: 'smooth', block: 'start' }); const f = $('input, select', nx); if (f) setTimeout(() => f.focus({ preventScroll: true }), 300); }
    }
    if (act === 'applyBack') { collectApply(); applyStep--; render(); }
    if (act === 'cancelSession') {
      const s = sById(a.dataset.id); s.status = '취소';
      const p = pById(s.pid); if (p && p.status === '확정') p.status = '적격';
      save(); toast('세션을 취소했습니다'); go('#/sessions');
    }
    if (act === 'delIssue') {
      if (!confirm('이 이슈를 삭제할까요?')) return;
      db.issues = db.issues.filter(i => i.id !== a.dataset.id); save(); toast('이슈를 삭제했습니다'); go('#/issues');
    }
    if (act === 'decide') {
      const i = iById(a.dataset.id); i.status = a.dataset.s;
      if (!i.clientNote) i.clientNote = a.dataset.s === '반영 예정' ? '출시 전 반영' : '출시 후 검토';
      save(); toast('“' + i.title.slice(0, 14) + '…” ' + a.dataset.s + '로 결정했습니다'); render();
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.rf && t.dataset.rf !== 'q') { rFilter[t.dataset.rf] = t.value; render(); }
    if (t.dataset.if) { iFilter[t.dataset.if] = t.type === 'checkbox' ? (t.checked ? '1' : '') : t.value; render(); }
    if (t.dataset.act === 'toggleRound') {
      const task = tById(t.dataset.id), r = +t.dataset.r;
      task.rounds = t.checked ? [...new Set(task.rounds.concat(r))].sort() : task.rounds.filter(x => x !== r);
      save(); toast(task.title + ' — ' + r + '차 ' + (t.checked ? '포함' : '제외')); render();
    }
    if (t.dataset.act === 'pickMe') { db.meId = t.value; save(); render(); }
    if (t.dataset.act === 'capCheck') {
      const f = t.form, p = pById(f.pid.value), m = $('#capMsg');
      if (p && m) m.innerHTML = capMsg(+f.round.value, p);
    }
    if (t.name && t.name.startsWith('o_')) { // 관찰 아코디언 요약줄의 결과 배지를 즉시 갱신
      const b = $('summary .badge', t.closest('details')); if (b) { b.textContent = t.value; b.className = 'badge ' + (OUT[t.value] || ''); }
    }
  });
  const onSearch = (e) => {
    if (e.target.dataset.rf === 'q') {
      if (e.isComposing) return; // 한글 조합 중에는 다시 그리지 않음
      rFilter.q = e.target.value;
      const pos = e.target.selectionStart; render();
      const el = $('[data-rf="q"]'); if (el) { el.focus(); el.setSelectionRange(pos, pos); }
    }
  };
  document.addEventListener('input', onSearch);
  document.addEventListener('compositionend', onSearch);
  function collectApply() {
    const f = $('form[data-form="apply"]'); if (!f) return;
    const fd = new FormData(f);
    fd.forEach((v, k) => { applyDraft[k] = v; });
    if (applyStep === 3) { applyDraft.agree1 = !!fd.get('agree1'); applyDraft.agree2 = !!fd.get('agree2'); }
  }
  document.addEventListener('submit', (e) => {
    const f = e.target; const kind = f.dataset.form; if (!kind) return;
    e.preventDefault();
    const fd = new FormData(f);
    const g = (k) => (fd.get(k) || '').toString().trim();
    if (kind === 'participant') {
      const isNew = f.dataset.id === 'new';
      const p = isNew ? { id: nextId(db.participants, 'P'), applied: '2027-02-03' } : pById(f.dataset.id);
      Object.assign(p, { name: g('name'), role: g('role') || '교사', ctype: g('ctype'), region: g('region'), size: +g('size') || 0, exp: +g('exp') || 0, device: g('device'), digital: +g('digital') || 3, status: g('status'), round: g('round') ? +g('round') : null, consent: !!fd.get('consent'), reward: g('reward'), source: g('source'), memo: g('memo') });
      if (isNew) db.participants.push(p);
      save(); toast(p.name + ' — ' + p.status + ' 상태로 저장했습니다'); go('#/recruit');
    }
    if (kind === 'session') {
      const p = pById(g('pid'));
      const s = { id: 'S' + (g('round') === '1' ? '1' : '2') + String(db.sessions.filter(x => x.round === +g('round')).length + 1).padStart(2, '0') + (Date.now() % 100), round: +g('round'), pid: p.id, date: g('date'), time: g('time'), mode: g('mode'), status: '예정', moderator: g('moderator'), results: {}, sus: null, memo: '' };
      if (capInfo(s.round, p.role).left <= 0) s.reserve = true;
      db.sessions.push(s);
      if (!s.reserve) { p.status = '확정'; p.round = s.round; }
      save(); toast(p.name + ' — ' + s.round + '차 ' + md(s.date) + (s.reserve ? ' 예비 참여자로 추가했습니다' : ' 세션을 추가했습니다')); render();
    }
    if (kind === 'observe') {
      const s = sById(f.dataset.id);
      const finish = e.submitter && e.submitter.value === '1';
      sesTasks(s).forEach(t => {
        const o = g('o_' + t.id);
        if (!o && !g('t_' + t.id) && !g('n_' + t.id)) { delete s.results[t.id]; return; }
        s.results[t.id] = { outcome: o, time: g('t_' + t.id) === '' ? null : +g('t_' + t.id), errors: g('e_' + t.id) === '' ? null : +g('e_' + t.id), seq: g('q_' + t.id) ? +g('q_' + t.id) : null, note: g('n_' + t.id) };
      });
      const sus = SUSQ.map((_, i) => +g('sus' + i) || 0);
      s.sus = sus.some(v => v) ? sus : null;
      s.memo = g('memo');
      if (finish) {
        const missing = sesTasks(s).filter(t => !(s.results[t.id] && s.results[t.id].outcome)).length;
        if (missing) { save(); toast('결과가 비어 있는 과업 ' + missing + '개 — 임시 저장했습니다'); render(); return; }
        s.status = '완료'; const p = pById(s.pid); if (p) p.status = '완료';
        save(); toast('평가 완료로 저장했습니다 · 결과 분석에 반영됨'); go('#/sessions'); return;
      }
      save(); toast('임시 저장했습니다'); render();
    }
    if (kind === 'task') {
      const rounds = [fd.get('r1') ? 1 : 0, fd.get('r2') ? 2 : 0].filter(Boolean);
      const t = { id: 'T' + (db.tasks.length + 1), who: g('who'), rounds: rounds.length ? rounds : [2], title: g('title'), goal: g('goal'), success: g('success'), target: +g('target') || 120 };
      db.tasks.push(t); save(); toast('과업 “' + t.title + '”을 추가했습니다'); render();
    }
    if (kind === 'issue') {
      const isNew = f.dataset.id === 'new';
      const i = isNew ? { id: nextId(db.issues, 'I'), clientNote: '' } : iById(f.dataset.id);
      Object.assign(i, { title: g('title'), round: +g('round'), taskId: g('taskId'), screen: g('screen') || '공통', severity: +g('severity'), freq: Math.max(1, +g('freq') || 1), status: g('status'), desc: g('desc') });
      if (isNew) db.issues.push(i);
      save(); toast('이슈를 저장했습니다 · 우선순위 점수 ' + prioScore(i).toFixed(1)); go('#/issues');
    }
    if (kind === 'decision') {
      const i = iById(f.dataset.id); i.status = g('status') || i.status; i.clientNote = g('clientNote');
      save(); toast('반영 결정을 저장했습니다'); go('#/issues');
    }
    if (kind === 'comment') {
      db.comments.push({ id: 'C' + Date.now(), by: role === 'client' ? '발주처' : '평가 담당', at: db.meta.asOf, text: g('text') });
      save(); toast('메모를 등록했습니다'); render();
    }
    if (kind === 'apply') {
      collectApply();
      if (applyStep < 3) { applyStep++; render(); window.scrollTo(0, 0); return; }
      const d = applyDraft;
      const p = { id: nextId(db.participants, 'P'), name: d.name, role: d.role || '교사', ctype: d.ctype || '민간', region: d.region, size: +d.size || 0, exp: +d.exp || 0, device: d.device || 'PC', digital: +d.digital || 3, status: '신청', round: null, consent: !!(d.agree1 && d.agree2), reward: '미지급', source: '모집 공고', applied: db.meta.asOf, memo: (+d.exp < 1 ? '경력 1년 미만 — 적격 기준 확인 필요. ' : '') + '희망 방식: ' + (d.mode || '무관') };
      db.participants.push(p); db.meId = p.id; applyStep = 1; applyDraft = {};
      save(); toast('신청이 접수되었습니다'); go('#/p/my');
    }
    if (kind === 'consent') {
      const p = pById(f.dataset.id); p.consent = true; save(); toast('동의서를 제출했습니다'); render();
    }
    if (kind === 'mySus') {
      const sus = SUSQ.map((_, i) => +g('sus' + i) || 0);
      if (sus.some(v => !v)) { toast('모든 문항에 답해 주세요 (' + sus.filter(v => !v).length + '개 남음)'); return; }
      const s = sById(f.dataset.id); s.sus = sus; save(); toast('설문을 제출했습니다 · 감사합니다'); render();
    }
  });
  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('모든 변경을 지우고 처음 시드 데이터로 되돌릴까요?')) return;
    db = clone(SEED); save(); rFilter = { status: '', role: '', q: '' }; iFilter = { round: '', status: '', open: '' }; applyStep = 1; applyDraft = {};
    toast('데모를 초기화했습니다'); render();
  });
  window.addEventListener('hashchange', () => { render(); window.scrollTo(0, 0); });
  $('#sidenav').addEventListener('scroll', navHint, { passive: true });
  window.addEventListener('resize', navHint);
  $('#navR').addEventListener('click', () => $('#sidenav').scrollBy({ left: 160, behavior: 'smooth' }));
  $('#navL').addEventListener('click', () => $('#sidenav').scrollBy({ left: -160, behavior: 'smooth' }));
  if (!location.hash) location.hash = ROLE_HOME[role];
  render();
})();
