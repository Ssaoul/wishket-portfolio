/* 함께 읽기 — 대관 신청 · 공동 리뷰 (제안용 시안)
   순수 JS · 해시 라우팅 · localStorage 저장 */
(function () {
  'use strict';

  /* =========================================================
     기본 유틸
     ========================================================= */
  const KEY = 'rental-review-demo-v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const pad = n => String(n).padStart(2, '0');
  const rid = p => p + Math.random().toString(36).slice(2, 8);
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const now = () => { const d = new Date(); return `${today()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const fd = s => s ? String(s).slice(0, 10).replace(/-/g, '.') : '-';
  const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const isoD = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return isoD(d); };
  const addMonths = (s, n) => { const d = parseD(s); d.setMonth(d.getMonth() + n); return isoD(d); };
  const mb = b => (b / 1024 / 1024).toFixed(1) + 'MB';
  const initials = n => String(n).replace(/\s*\(.*\)/, '').trim().slice(0, 1);

  const TYPES = { d1: { ko: '1일', en: '1 day', days: 1 }, d5: { ko: '5일', en: '5 days', days: 5 }, w5: { ko: '5주', en: '5 weeks', days: 35 } };
  const FIELDS = {
    visual: { ko: '시각예술', en: 'Visual art' }, perform: { ko: '공연·무용', en: 'Performance' }, sound: { ko: '사운드·음악', en: 'Sound & music' },
    text: { ko: '출판·낭독', en: 'Text & reading' }, workshop: { ko: '워크숍·교육', en: 'Workshop' }, media: { ko: '영상·미디어', en: 'Video & media' }, etc: { ko: '기타', en: 'Other' }
  };
  const DEC = {
    pending: { ko: '미정', cls: 'gray' }, selected: { ko: '선정', cls: 'solid' },
    adjust: { ko: '일정 조율', cls: 'dash' }, rejected: { ko: '미선정', cls: '' }
  };
  const RENTAL_MIN = '2027-01-11', RENTAL_MAX = '2027-03-28';

  const IC = {
    doc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg>',
    lock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12l5 5L20 7"/></svg>',
    x: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    mail: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/></svg>',
    pen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/></svg>',
    eye: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    users: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.8.7 3 2.4 3.5 5.2"/></svg>',
    chat: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    mark: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 20h16"/><path d="M14 4l6 6-9 9H5v-6z"/></svg>',
    download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    back: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M15 5l-7 7 7 7"/></svg>',
    shield: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    inbox: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 2h6l1-2h5"/></svg>',
    trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    send: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>'
  };

  /* =========================================================
     상태 (localStorage)
     ========================================================= */
  let S;
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); if (S && S.apps) return; } } catch (e) { /* 손상 시 시드로 */ }
    S = clone(window.SEED); prepare(); save();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('브라우저 저장 공간에 저장하지 못했습니다', true); } }
  function prepare() {
    S.ui = { reviewerId: 'r1', adminId: 's1', lang: 'ko', lastNo: null };
    S.highlights.forEach(h => {
      if (h.start != null) return;
      const app = S.apps.find(a => a.id === h.appId);
      const t = docPara(app, h.page, h.para);
      const i = t.indexOf(h.quote);
      h.start = i < 0 ? 0 : i; h.end = i < 0 ? Math.min(t.length, h.quote.length) : i + h.quote.length;
    });
  }
  function resetDemo() {
    S = clone(window.SEED); prepare(); save();
    toast('데모 데이터를 처음 상태로 되돌렸습니다');
    render();
  }

  const curRound = () => S.rounds.find(r => r.id === S.currentRound);
  const roundOf = id => S.rounds.find(r => r.id === id);
  const appById = id => S.apps.find(a => a.id === id);
  const reviewer = id => S.reviewers.find(r => r.id === id);
  const admin = id => S.admins.find(a => a.id === id);
  const personName = id => (reviewer(id) || admin(id) || { name: '알 수 없음' }).name;
  const isAdminId = id => !!admin(id);
  const typeLabel = (t, l = 'ko') => TYPES[t] ? TYPES[t][l] : t;
  const fieldLabel = (f, l = 'ko') => FIELDS[f] ? FIELDS[f][l] : f;
  const decBadge = d => `<span class="badge ${DEC[d].cls}">${DEC[d].ko}</span>`;
  const p2 = '<span class="badge p2">2차</span>';

  /* =========================================================
     DB 권한 계층 — 실제 구축 시 PostgreSQL 행 수준 보안(RLS)으로 서버에서 강제
     화면은 모두 이 계층을 거쳐 데이터를 받습니다.
     ========================================================= */
  function ctxFor(role, uid) { return { role, uid }; }
  function ctxNow() {
    const role = state.role;
    return ctxFor(role, role === 'reviewer' ? S.ui.reviewerId : role === 'admin' ? S.ui.adminId : null);
  }
  function reviewerOk(ctx) {
    const r = reviewer(ctx.uid);
    return !!(r && r.active && r.roundId === S.currentRound);
  }
  const db = {
    apps(ctx) {
      const cur = S.apps.filter(a => a.roundId === S.currentRound);
      if (ctx.role === 'admin' && admin(ctx.uid) && admin(ctx.uid).active) return cur.map(clone);
      if (ctx.role === 'reviewer' && reviewerOk(ctx)) {
        return cur.map(a => { const c = clone(a); delete c.email; delete c.phone; delete c.editToken; delete c.note; return c; });
      }
      return [];
    },
    app(ctx, id) { return this.apps(ctx).find(a => a.id === id) || null; },
    scores(ctx, appId) {
      const list = S.scores.filter(s => !appId || s.appId === appId);
      if (ctx.role === 'admin' && admin(ctx.uid) && admin(ctx.uid).active) return list.map(clone);
      if (ctx.role === 'reviewer' && reviewerOk(ctx)) return list.filter(s => s.reviewerId === ctx.uid).map(clone);
      return [];
    },
    setScore(ctx, appId, reviewerId, score, memo) {
      if (ctx.role !== 'reviewer') return { ok: false, error: '거부됨: 점수는 리뷰어만 입력합니다' };
      if (!reviewerOk(ctx)) return { ok: false, error: '거부됨: 이번 라운드에서 활성화된 리뷰어가 아닙니다' };
      if (ctx.uid !== reviewerId) return { ok: false, error: '거부됨: 본인 점수만 입력·수정할 수 있습니다' };
      if (!curRound().reviewOpen) return { ok: false, error: '거부됨: 리뷰가 닫혀 있습니다' };
      if (!(score >= 1 && score <= 10)) return { ok: false, error: '점수는 1~10 사이입니다' };
      const ex = S.scores.find(s => s.appId === appId && s.reviewerId === reviewerId);
      if (ex) { ex.score = score; ex.memo = memo; ex.at = now(); } else S.scores.push({ appId, reviewerId, score, memo, at: now() });
      save(); return { ok: true };
    },
    highlights(ctx, appId) {
      if (ctx.role === 'admin' || (ctx.role === 'reviewer' && reviewerOk(ctx))) return S.highlights.filter(h => h.appId === appId);
      return [];
    }
  };

  /* =========================================================
     신청서 PDF 문서(시안에서는 신청 내용으로 렌더)
     ========================================================= */
  function buildDoc(a) {
    const en = a.lang === 'en';
    const datesTxt = a.dates.map((d, i) => d ? `${en ? ['1st', '2nd', '3rd'][i] : (i + 1) + '순위'} ${fd(d)}` : '').filter(Boolean).join(' · ');
    return [
      { title: en ? 'Rental Application — Overview' : '대관 신청서 — 개요', paras: [
        { h: en ? 'PROJECT' : '프로젝트', text: `${a.title} — ${a.oneLine}` },
        { h: en ? 'APPLICANT' : '신청자 소개', text: a.bio },
        { h: en ? 'FIELD' : '활동 분야', text: fieldLabel(a.field, en ? 'en' : 'ko') },
        { h: en ? 'RENTAL TYPE & PREFERRED DATES' : '대관 유형 · 희망 일정', text: `${typeLabel(a.type, en ? 'en' : 'ko')} / ${datesTxt}` }
      ] },
      { title: en ? 'Intent' : '기획 의도', paras: a.intent.map(t => ({ text: t })) },
      { title: en ? 'Use of the space' : '공간 활용 계획', paras: [
        ...a.plan.map(t => ({ text: t })),
        { h: en ? 'EXPECTED AUDIENCE' : '예상 관객', text: a.audience || '-' },
        { h: en ? 'EQUIPMENT' : '필요 장비', text: a.equip || '-' }
      ] }
    ];
  }
  function docPara(a, page, para) { const d = buildDoc(a); return (d[page] && d[page].paras[para]) ? d[page].paras[para].text : ''; }

  /* =========================================================
     토스트
     ========================================================= */
  function toast(msg, err) {
    const el = document.createElement('div');
    el.className = 'toast' + (err ? ' err' : '');
    el.innerHTML = (err ? IC.x : IC.check) + `<span>${esc(msg)}</span>`;
    $('#toasts').appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2400);
    setTimeout(() => el.remove(), 2800);
  }

  /* =========================================================
     라우터
     ========================================================= */
  const state = { role: 'home', path: '/', q: {}, review: { appId: null, active: null, pending: null, showHl: true, score: null } };
  const ROUTES = [
    [/^\/$/, 'home', viewHome],
    [/^\/apply$/, 'applicant', viewApply],
    [/^\/apply\/done\/([\w-]+)$/, 'applicant', viewDone],
    [/^\/apply\/edit\/([\w-]+)$/, 'applicant', viewEdit],
    [/^\/reviewer$/, 'reviewer', viewRevList],
    [/^\/reviewer\/join$/, 'reviewer', viewJoin],
    [/^\/reviewer\/app\/(\w+)$/, 'reviewer', viewReview],
    [/^\/admin$/, 'admin', viewAdminHome],
    [/^\/admin\/apps$/, 'admin', viewAdminApps],
    [/^\/admin\/app\/(\w+)$/, 'admin', viewAdminApp],
    [/^\/admin\/review\/(\w+)$/, 'admin', viewReview],
    [/^\/admin\/mail$/, 'admin', viewMail],
    [/^\/admin\/round$/, 'admin', viewRound],
    [/^\/admin\/accounts$/, 'admin', viewAccounts],
    [/^\/admin\/security$/, 'admin', viewSecurity],
    [/^\/admin\/privacy$/, 'admin', viewPrivacy],
    [/^\/admin\/timeline$/, 'admin', viewTimeline]
  ];
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [p, qs] = h.split('?');
    const q = {}; (qs || '').split('&').filter(Boolean).forEach(kv => { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { path: p || '/', q };
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function setQuery(patch) {
    const q = Object.assign({}, state.q, patch);
    Object.keys(q).forEach(k => { if (q[k] === '' || q[k] == null) delete q[k]; });
    const qs = Object.keys(q).map(k => `${encodeURIComponent(k)}=${encodeURIComponent(q[k])}`).join('&');
    go('#' + state.path + (qs ? '?' + qs : ''));
  }

  function render() {
    const { path, q } = parseHash();
    state.path = path; state.q = q;
    let m = null, route = null;
    for (const r of ROUTES) { m = path.match(r[0]); if (m) { route = r; break; } }
    hideFab();
    if (!route) { state.role = 'home'; paintNav(); $('#view').innerHTML = emptyState('찾는 화면이 없습니다', '주소가 바뀌었거나 삭제된 항목일 수 있어요.', '<a class="btn btn-line" href="#/">시연 안내로</a>'); return; }
    state.role = q.role || route[1];
    if (route[1] !== 'home' && q.role && q.role !== route[1]) state.role = route[1];
    if (path.startsWith('/admin')) state.role = 'admin';
    if (q.as && state.role === 'reviewer' && reviewer(q.as)) S.ui.reviewerId = q.as;
    const html = route[2](...m.slice(1));
    paintNav();
    $('#view').innerHTML = html;
    after(path);
    document.documentElement.style.setProperty('--top-h', $('.topbar').offsetHeight + 'px');
    updateFades();
    // QA 캡처용 표식: 본문이 실제로 그려졌는지(요소 수)
    document.body.setAttribute('data-ready', '1');
    document.body.setAttribute('data-view-nodes', String($('#view').querySelectorAll('*').length));
  }
  // 가로 스크롤 메뉴: 오른쪽에 더 있으면 페이드로 표시
  function updateFades() {
    $$('.roles, .subnav-inner').forEach(el => {
      const more = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
      el.classList.toggle('more', more);
      if (!el.dataset.fadeBound) { el.dataset.fadeBound = '1'; el.addEventListener('scroll', updateFades, { passive: true }); }
    });
  }
  window.addEventListener('resize', updateFades);
  function after(path) {
    if (/^\/(reviewer|admin)\/(app|review)\//.test(path) && $('.pages')) {
      if (state.review.active) {
        const mk = $(`mark[data-hl="${state.review.active}"]`);
        const th = $(`.thread[data-hl="${state.review.active}"]`);
        if (th && state.review.scrollPanel) th.scrollIntoView({ block: 'nearest' });
        state.review.scrollPanel = false;
        if (mk && state.review.scrollDoc) { mk.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
        state.review.scrollDoc = false;
      }
    }
    const f = $('[data-autofocus]'); if (f) f.focus();
  }

  function paintNav() {
    $$('.roles a').forEach(a => a.classList.toggle('on', a.dataset.roleTab === state.role));
    const sub = $('#subnav');
    const p = state.path;
    const link = (h, t, on) => `<a href="${h}" class="${on ? 'on' : ''}">${t}</a>`;
    if (state.role === 'applicant') {
      const last = S.ui.lastNo;
      sub.innerHTML = `<div class="subnav-inner">
        ${link('#/apply', S.ui.lang === 'en' ? 'Application form' : '대관 신청서', p === '/apply')}
        ${last ? link('#/apply/done/' + last, S.ui.lang === 'en' ? 'My receipt' : '접수 확인', p.startsWith('/apply/done')) : ''}
        <span class="spacer"></span>
        <span class="seg" role="group" aria-label="언어"><button data-act="lang" data-v="ko" class="${S.ui.lang === 'ko' ? 'on' : ''}">한국어</button><button data-act="lang" data-v="en" class="${S.ui.lang === 'en' ? 'on' : ''}">English</button></span>
      </div>`;
    } else if (state.role === 'reviewer') {
      const opts = S.reviewers.filter(r => r.roundId === S.currentRound).map(r => `<option value="${r.id}" ${r.id === S.ui.reviewerId ? 'selected' : ''}>${esc(r.name)}${r.active ? '' : ' (비활성)'}</option>`).join('');
      sub.innerHTML = `<div class="subnav-inner wrap">
        ${link('#/reviewer', '신청서 목록', p === '/reviewer' || p.startsWith('/reviewer/app'))}
        ${link('#/reviewer/join', '초대 코드로 가입', p === '/reviewer/join')}
        <span class="spacer"></span>
        <label class="who">보는 사람 <select data-change="asReviewer" aria-label="리뷰어 전환">${opts}</select></label>
      </div>`;
    } else if (state.role === 'admin') {
      sub.innerHTML = `<div class="subnav-inner">
        ${link('#/admin', '대시보드', p === '/admin')}
        ${link('#/admin/apps', '신청서·점수 집계', p === '/admin/apps' || p.startsWith('/admin/app/') || p.startsWith('/admin/review'))}
        ${link('#/admin/mail', '결과 메일', p === '/admin/mail')}
        ${link('#/admin/round', '라운드', p === '/admin/round')}
        ${link('#/admin/accounts', '계정·초대 코드', p === '/admin/accounts')}
        ${link('#/admin/security', '열람 권한', p === '/admin/security')}
        ${link('#/admin/privacy', '개인정보 파기', p === '/admin/privacy')}
        ${link('#/admin/timeline', '일정 겹침 <small>(2차)</small>', p === '/admin/timeline')}
        <span class="spacer"></span>
        <span class="who">운영진 · ${esc(admin(S.ui.adminId).name)}</span>
      </div>`;
    } else sub.innerHTML = '';
  }

  function emptyState(title, desc, action, icon) {
    return `<div class="empty"><div class="ic">${icon || IC.inbox}</div><b>${esc(title)}</b><p>${esc(desc)}</p>${action || ''}</div>`;
  }

  /* =========================================================
     홈 — 시연 안내
     ========================================================= */
  const REQS = [
    ['신청자', '대관 신청서 작성: 동의 항목, 신청자 정보, 대관 유형(1일/5일/5주) 및 1~3순위 날짜 선택, 프로젝트 정보, 개인정보 동의', '#/apply?role=applicant', '1차'],
    ['신청자', '파일 업로드: 신청서 PDF 1개 업로드 (20MB 이하)', '#/apply?role=applicant', '1차'],
    ['신청자', '접수 처리: 접수번호 발급 및 접수 확인 메일 발송', '#/apply/done/R27A-001?role=applicant', '1차'],
    ['신청자', '신청서 수정: 마감 전까지 이메일 링크를 통한 수정', '#/apply/edit/tk-a01?role=applicant', '1차'],
    ['리뷰어', '가입: 1인 1회용 초대 코드 기반 가입, 라운드별 활성/비활성', '#/reviewer/join?role=reviewer', '1차'],
    ['리뷰어', '신청서 목록: 미검토/검토 완료 구분, 필터·정렬', '#/reviewer?role=reviewer', '1차'],
    ['리뷰어', 'PDF 리뷰: PDF 뷰어 내 글자 하이라이트 및 하이라이트에 연결되는 공동 댓글·답글', '#/reviewer/app/a01?role=reviewer', '1차'],
    ['리뷰어', '점수 입력: 신청서별 10점 점수 입력, 본인 점수만 조회', '#/reviewer/app/a04?role=reviewer&tab=score', '1차'],
    ['운영진', '점수 집계: 신청서별 평균·합계·분포·편차 조회 및 CSV 내보내기', '#/admin/apps?role=admin', '1차'],
    ['운영진', '신청서 관리: 연락처 열람, 결정 상태·확정 일정 입력, 신청자 전달 코멘트 작성', '#/admin/app/a03?role=admin', '1차'],
    ['운영진', '결과 메일 발송: 플랫폼 내 직접 발송(단체 도메인 메일 주소), 결정별 템플릿(선정/일정 조율/미선정, 한/영) 및 변수 치환', '#/admin/mail?role=admin', '1차'],
    ['운영진', '라운드 관리: 기간 설정, 신청 폼·리뷰 열기/닫기, 라운드 종료', '#/admin/round?role=admin', '1차'],
    ['운영진', '계정 관리: 운영진 초대, 리뷰어 초대 코드 발급·폐기, 계정 활성화', '#/admin/accounts?role=admin', '1차'],
    ['운영진', '열람 권한 제어: 연락처·점수 열람 제한을 서버/DB 권한(Row Level Security 등)으로 구현', '#/admin/security?role=admin', '1차'],
    ['운영진', '개인정보 자동 파기: 라운드 종료 6개월 후 신청자 개인정보·PDF·리뷰 기록 자동 삭제, 파기 7일 전 예고 메일', '#/admin/privacy?role=admin', '1차'],
    ['운영진', '일정 겹침 타임라인: 1순위 일정 겹침 표시 (2차)', '#/admin/timeline?role=admin', '2차']
  ];
  function viewHome() {
    const r = curRound();
    const apps = S.apps.filter(a => a.roundId === r.id);
    const cmts = S.comments.filter(c => { const h = S.highlights.find(x => x.id === c.hlId); return h && appById(h.appId) && appById(h.appId).roundId === r.id; }).length;
    return `
    <section class="hero">
      <div class="eyebrow">공간 대관 신청 · 공동 리뷰 플랫폼 — 1차(MVP) 시안</div>
      <h1>신청서를 함께 읽고, 이야기하고, 결정합니다</h1>
      <p>구글 폼으로 받던 대관 신청을 한 곳으로 옮겼습니다. 신청자는 로그인 없이 한/영으로 접수하고, 초대받은 리뷰어는 같은 신청서 위에 하이라이트와 댓글로 대화한 뒤 10점 점수를 남깁니다. 운영진은 그 기록과 집계를 보고 결정하고, 결과 메일까지 여기서 보냅니다.</p>
    </section>

    <div class="grid g3">
      <a class="card role-card" href="#/apply?role=applicant"><div class="ic">${IC.pen}</div><h3>신청자</h3><p>로그인 없이 신청서 작성 · PDF 업로드 · 접수번호 발급 · 메일 링크로 수정</p><span class="go">신청자로 보기 →</span></a>
      <a class="card role-card" href="#/reviewer?role=reviewer"><div class="ic">${IC.users}</div><h3>리뷰어</h3><p>초대 코드로 가입 · 신청서 위 하이라이트와 공동 댓글 · 본인 점수만 보이는 10점 입력</p><span class="go">리뷰어로 보기 →</span></a>
      <a class="card role-card" href="#/admin?role=admin"><div class="ic">${IC.eye}</div><h3>운영진 (4~6명, 동등 권한)</h3><p>점수 집계 · 결정 입력 · 결과 메일 · 라운드 · 계정 · 열람 권한 · 개인정보 파기</p><span class="go">운영진으로 보기 →</span></a>
    </div>

    <div class="grid g2 mt">
      <section class="card">
        <div class="card-head"><div><h2>시연 가이드</h2><p>5분이면 전체 흐름을 볼 수 있어요</p></div></div>
        <ol class="steps">
          <li><div><b>신청자로 신청서를 내 보세요</b><span>‘샘플로 채우기’ → ‘시연용 PDF 첨부’ → 제출하면 접수번호와 확인 메일이 나옵니다.</span><br><a href="#/apply?role=applicant">신청서 열기 →</a></div></li>
          <li><div><b>리뷰어로 신청서 문장을 드래그해 보세요</b><span>‘하이라이트 + 댓글’ 버튼이 뜹니다. 다른 리뷰어의 댓글에 답글도 달 수 있어요.</span><br><a href="#/reviewer/app/a01?role=reviewer">「소리의 지층」 리뷰 →</a></div></li>
          <li><div><b>‘점수’ 탭에서 10점 만점 점수를 남기세요</b><span>위쪽 ‘보는 사람’을 바꿔 보면, 다른 리뷰어의 점수는 보이지 않습니다.</span><br><a href="#/reviewer/app/a04?role=reviewer&tab=score">점수 입력 →</a></div></li>
          <li><div><b>운영진으로 집계를 보고 결정·메일 발송</b><span>평균·편차·분포를 보고 ‘선정’을 고른 뒤, 템플릿 미리보기를 확인하고 보냅니다.</span><br><a href="#/admin/app/a03?role=admin">「도시 채집 드로잉」 결정 →</a></div></li>
          <li><div><b>권한 검증 테스트를 실행해 보세요</b><span>리뷰어 계정으로 연락처·남의 점수를 조회하면 거부되는지 자동으로 확인합니다.</span><br><a href="#/admin/security?role=admin">열람 권한 →</a></div></li>
        </ol>
      </section>
      <section class="card">
        <div class="card-head"><div><h2>지금 라운드</h2><p>${esc(r.name)}</p></div>${r.status === 'open' ? '<span class="badge ok">진행 중</span>' : '<span class="badge gray">종료</span>'}</div>
        <div class="grid g2 keep">
          <div class="card flat stat"><div class="k">접수된 신청서</div><div class="v">${apps.length}<small>건</small></div></div>
          <div class="card flat stat"><div class="k">리뷰 댓글</div><div class="v">${cmts}<small>개</small></div></div>
        </div>
        <dl class="kv mt">
          <dt>신청 기간</dt><dd>${fd(r.applyStart)} ~ ${fd(r.applyEnd)} ${r.formOpen ? '<span class="badge ok">신청 받는 중</span>' : '<span class="badge gray">신청 닫힘</span>'}</dd>
          <dt>리뷰 기간</dt><dd>${fd(r.reviewStart)} ~ ${fd(r.reviewEnd)} ${r.reviewOpen ? '<span class="badge ok">리뷰 열림</span>' : '<span class="badge gray">리뷰 닫힘</span>'}</dd>
          <dt>대관 가능</dt><dd>${fd(RENTAL_MIN)} ~ ${fd(RENTAL_MAX)}</dd>
        </dl>
        <hr class="divider">
        <p class="small muted">이 시안의 모든 입력은 브라우저에 저장되어 다른 화면에 바로 반영됩니다. 처음 상태로 돌리려면 오른쪽 위 ‘데모 초기화’를 누르세요.</p>
      </section>
    </div>

    <section class="card mt">
      <div class="card-head"><div><h2>요구사항 ↔ 화면</h2><p>공고의 문구 그대로, 이 시안의 어느 화면에서 확인할 수 있는지 정리했습니다</p></div></div>
      <div class="table-wrap cardy"><table class="tbl stackable">
        <thead><tr><th>사용자</th><th>공고 문구</th><th>범위</th><th>화면</th></tr></thead>
        <tbody>${REQS.map(x => `<tr>
          <td data-label="사용자">${x[0]}</td>
          <td class="primary" data-label="공고 문구">${esc(x[1])}</td>
          <td data-label="범위">${x[3] === '2차' ? p2 : '<span class="badge">1차</span>'}</td>
          <td data-label="화면"><a class="btn btn-line btn-sm" href="${x[2]}">열기 →</a></td></tr>`).join('')}</tbody>
      </table></div>
    </section>`;
  }

  /* =========================================================
     신청자 — 신청서 (한/영)
     ========================================================= */
  const T = {
    ko: {
      title: '공간 대관 신청서', lead: '로그인 없이 작성합니다. 제출하면 접수번호가 발급되고, 확인 메일의 링크로 마감 전까지 수정할 수 있어요.',
      deadline: '신청 마감', s1: '1. 확인 및 동의', agreeRule: '대관 안내와 공간 사용 수칙(벽면 타공 금지, 화기 사용 금지 등)을 읽고 이해했습니다.', agreeOpen: '선정되면 프로젝트명과 한 줄 소개가 공개 일정에 게시되는 데 동의합니다.',
      s2: '2. 신청자 정보', name: '이름 또는 단체명', email: '이메일', emailHelp: '접수 확인과 결과 안내 메일을 받을 주소입니다.', phone: '연락처', field: '활동 분야', bio: '신청자 소개', bioHelp: '2~3문장이면 충분합니다.',
      s3: '3. 대관 유형과 희망 일정', type: '대관 유형', pref: '순위 시작일', prefHelp: `대관 가능 기간 ${fd(RENTAL_MIN)} ~ ${fd(RENTAL_MAX)} · 1순위는 필수, 2·3순위는 선택`,
      s4: '4. 프로젝트 정보', ptitle: '프로젝트명', oneLine: '한 줄 소개', intent: '기획 의도', intentHelp: '빈 줄로 문단을 나눕니다. 리뷰어들이 이 글을 함께 읽고 하이라이트합니다.', plan: '공간 활용 계획', audience: '예상 관객', equip: '필요 장비',
      s5: '5. 신청서 PDF', pdfHelp: 'PDF 1개 · 20MB 이하', pdfPick: 'PDF 선택', pdfSample: '시연용 PDF 첨부', pdfChange: '다른 파일로 바꾸기', pdfNone: '선택된 파일이 없습니다',
      s6: '6. 개인정보 수집·이용 동의', privacyAgree: '개인정보 수집·이용에 동의합니다.',
      submit: '신청서 제출', save: '수정 내용 저장', fill: '샘플로 채우기', req: '필수 항목입니다', emailBad: '이메일 형식을 확인해 주세요',
      pdfType: 'PDF 파일만 올릴 수 있어요', pdfSize: '20MB 이하 파일만 올릴 수 있어요', dateRange: '대관 가능 기간 안의 날짜를 골라 주세요',
      closed: '지금은 신청을 받지 않습니다', closedDesc: '신청 기간이 아니거나 운영진이 신청 폼을 닫았습니다.', fixErr: '빠진 항목을 확인해 주세요',
      editTitle: '신청서 수정', editLead: '메일로 받은 링크로 들어왔습니다. 마감 전까지 몇 번이든 고칠 수 있어요.', editLocked: '마감되어 더 이상 수정할 수 없습니다', editLockedDesc: '신청 기간이 끝났거나 신청 폼이 닫혔습니다. 궁금한 점은 결과 안내 메일을 기다려 주세요.',
      notFound: '신청서를 찾을 수 없습니다', notFoundDesc: '링크가 올바른지 확인해 주세요.',
      privacyRows: [['수집 항목', '이름(단체명), 이메일, 연락처, 신청서 PDF, 프로젝트 정보'], ['이용 목적', '대관 심사, 결과 안내, 선정 시 일정 협의'], ['열람 범위', '연락처는 운영진만 열람합니다. 리뷰어는 신청 내용만 봅니다.'], ['보유 기간', '라운드 종료 후 6개월. 이후 PDF·리뷰 기록과 함께 자동 삭제되며, 삭제 7일 전에 메일로 알려 드립니다.']]
    },
    en: {
      title: 'Space Rental Application', lead: 'No sign-in needed. You will get an application number, and the link in the confirmation email lets you edit until the deadline.',
      deadline: 'Deadline', s1: '1. Confirmation', agreeRule: 'I have read the rental guide and house rules (no drilling into walls, no open flames, etc.).', agreeOpen: 'If selected, I agree that the project title and one-line summary may appear in the public schedule.',
      s2: '2. About you', name: 'Name or group name', email: 'Email', emailHelp: 'We will send the confirmation and result to this address.', phone: 'Phone', field: 'Field', bio: 'Short bio', bioHelp: 'Two or three sentences are enough.',
      s3: '3. Rental type & dates', type: 'Rental type', pref: 'choice — start date', prefHelp: `Available ${fd(RENTAL_MIN)} – ${fd(RENTAL_MAX)} · 1st choice required, 2nd/3rd optional`,
      s4: '4. Project', ptitle: 'Project title', oneLine: 'One-line summary', intent: 'Intent', intentHelp: 'Separate paragraphs with a blank line. Reviewers will read and highlight this text together.', plan: 'Use of the space', audience: 'Expected audience', equip: 'Equipment needed',
      s5: '5. Application PDF', pdfHelp: 'One PDF · up to 20MB', pdfPick: 'Choose PDF', pdfSample: 'Attach demo PDF', pdfChange: 'Replace file', pdfNone: 'No file selected',
      s6: '6. Personal data consent', privacyAgree: 'I agree to the collection and use of my personal data.',
      submit: 'Submit application', save: 'Save changes', fill: 'Fill with sample', req: 'Required', emailBad: 'Please check the email format',
      pdfType: 'Only PDF files are allowed', pdfSize: 'Files must be 20MB or smaller', dateRange: 'Please pick a date within the available period',
      closed: 'Applications are currently closed', closedDesc: 'The application period has ended or the form has been closed.', fixErr: 'Please check the highlighted fields',
      editTitle: 'Edit application', editLead: 'You came in through the link in your email. You can edit as many times as you like before the deadline.', editLocked: 'The deadline has passed', editLockedDesc: 'The application period is over or the form has been closed. Please wait for the result email.',
      notFound: 'Application not found', notFoundDesc: 'Please check that the link is correct.',
      privacyRows: [['Collected', 'Name, email, phone, application PDF, project details'], ['Purpose', 'Review, result notice, scheduling if selected'], ['Access', 'Only the organising team can see contact details. Reviewers see the application content only.'], ['Retention', 'Six months after the round ends, then deleted automatically with the PDF and review records. We will email you 7 days before deletion.']]
    }
  };
  const L = () => T[S.ui.lang];
  let pendingPdf = null; // { name, size }

  function viewApply() {
    const r = curRound(); const t = L();
    if (!r.formOpen) {
      return `<div class="narrow">${emptyState(t.closed, t.closedDesc, '', IC.lock)}</div>`;
    }
    pendingPdf = null;
    return `<div class="narrow">
      <div class="page-head"><div><div class="eyebrow">${esc(r.name)} · ${t.deadline} ${fd(r.applyEnd)}</div><h1>${t.title}</h1><p>${t.lead}</p></div>
      <button class="btn btn-line btn-sm" data-act="fillSample">${t.fill}</button></div>
      ${formHTML(null)}
    </div>`;
  }

  function formHTML(a) {
    const t = L(); const lg = S.ui.lang;
    const v = k => a ? esc(Array.isArray(a[k]) ? a[k].join('\n\n') : a[k]) : '';
    const fieldOpts = Object.keys(FIELDS).map(k => `<option value="${k}" ${a && a.field === k ? 'selected' : ''}>${FIELDS[k][lg]}</option>`).join('');
    const typeCh = Object.keys(TYPES).map(k => `<label class="choice"><input type="radio" name="type" value="${k}" ${a && a.type === k ? 'checked' : ''}><span><b>${TYPES[k][lg]}</b><i>${k === 'd1' ? (lg === 'en' ? 'single day' : '하루 행사') : k === 'd5' ? (lg === 'en' ? 'short show' : '짧은 전시·공연') : (lg === 'en' ? 'long-run' : '장기 전시·스튜디오')}</i></span></label>`).join('');
    const ord = lg === 'en' ? ['1st', '2nd', '3rd'] : ['1', '2', '3'];
    const dateFields = [0, 1, 2].map(i => `<div class="field" data-f="pref${i + 1}"><label class="label">${ord[i]}${lg === 'en' ? ' ' : ''}${t.pref}${i === 0 ? '<span class="req">*</span>' : ''}</label><input class="input" type="date" name="pref${i + 1}" min="${RENTAL_MIN}" max="${RENTAL_MAX}" value="${a ? esc(a.dates[i] || '') : ''}"><div class="err"></div></div>`).join('');
    const pdf = a ? a.pdf : null;
    return `<form class="card" style="padding:0" data-form="apply" data-edit="${a ? a.id : ''}" novalidate>
      <div class="form-section"><h2>${t.s1}</h2>
        <div data-f="agreeRule"><label class="check"><input type="checkbox" name="agreeRule" ${a ? 'checked' : ''}><span>${t.agreeRule} <span class="req" style="color:var(--danger)">*</span></span></label><div class="err"></div></div>
        <label class="check mt2"><input type="checkbox" name="agreeOpen" ${a ? 'checked' : ''}><span>${t.agreeOpen}</span></label>
      </div>
      <div class="form-section"><h2>${t.s2}</h2>
        <div class="grid g2">
          <div class="field" data-f="name"><label class="label">${t.name}<span class="req">*</span></label><input class="input" name="name" value="${v('name')}" autocomplete="name"><div class="err"></div></div>
          <div class="field" data-f="field"><label class="label">${t.field}<span class="req">*</span></label><select class="select" name="field"><option value="">—</option>${fieldOpts}</select><div class="err"></div></div>
          <div class="field" data-f="email" style="margin-top:0"><label class="label">${t.email}<span class="req">*</span></label><input class="input" type="email" name="email" value="${v('email')}" autocomplete="email"><div class="help">${t.emailHelp}</div><div class="err"></div></div>
          <div class="field" data-f="phone" style="margin-top:0"><label class="label">${t.phone}<span class="req">*</span></label><input class="input" type="tel" name="phone" value="${v('phone')}" autocomplete="tel"><div class="err"></div></div>
        </div>
        <div class="field mt" data-f="bio"><label class="label">${t.bio}<span class="req">*</span></label><textarea class="textarea" name="bio" style="min-height:80px">${v('bio')}</textarea><div class="help">${t.bioHelp}</div><div class="err"></div></div>
      </div>
      <div class="form-section"><h2>${t.s3}</h2>
        <div class="field" data-f="type"><label class="label">${t.type}<span class="req">*</span></label><div class="choices">${typeCh}</div><div class="err"></div></div>
        <div class="grid g3 mt">${dateFields.replace(/class="field" data-f="pref([23])"/g, 'class="field" style="margin-top:0" data-f="pref$1"')}</div>
        <div class="help">${t.prefHelp}</div>
      </div>
      <div class="form-section"><h2>${t.s4}</h2>
        <div class="field" data-f="title"><label class="label">${t.ptitle}<span class="req">*</span></label><input class="input" name="title" value="${v('title')}"><div class="err"></div></div>
        <div class="field" data-f="oneLine"><label class="label">${t.oneLine}<span class="req">*</span></label><input class="input" name="oneLine" value="${v('oneLine')}" maxlength="80"><div class="err"></div></div>
        <div class="field" data-f="intent"><label class="label">${t.intent}<span class="req">*</span></label><textarea class="textarea" name="intent" style="min-height:150px">${v('intent')}</textarea><div class="help">${t.intentHelp}</div><div class="err"></div></div>
        <div class="field" data-f="plan"><label class="label">${t.plan}<span class="req">*</span></label><textarea class="textarea" name="plan">${v('plan')}</textarea><div class="err"></div></div>
        <div class="grid g2 mt"><div class="field"><label class="label">${t.audience}</label><input class="input" name="audience" value="${v('audience')}"></div>
        <div class="field" style="margin-top:0"><label class="label">${t.equip}</label><input class="input" name="equip" value="${v('equip')}"></div></div>
      </div>
      <div class="form-section"><h2>${t.s5}</h2>
        <div data-f="pdf"><div class="dropzone ${pdf ? 'has' : ''}" id="pdfZone">${pdfZone(pdf)}</div><div class="err"></div></div>
        <input type="file" id="pdfInput" accept="application/pdf,.pdf" hidden data-change="pdfPick">
      </div>
      <div class="form-section"><h2>${t.s6}</h2>
        <div class="policy-box"><table>${t.privacyRows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div>
        <div data-f="privacy"><label class="check"><input type="checkbox" name="privacy" ${a ? 'checked' : ''}><span>${t.privacyAgree} <span style="color:var(--danger)">*</span></span></label><div class="err"></div></div>
      </div>
      <div class="form-actions">
        ${a ? `<a class="btn btn-line" href="#/apply/done/${a.no}">${lg === 'en' ? 'Cancel' : '취소'}</a>` : ''}
        <button class="btn btn-lg" type="submit">${a ? t.save : t.submit}</button>
      </div>
    </form>`;
  }
  function pdfZone(pdf) {
    const t = L();
    if (pdf) return `<div class="file-row"><span style="color:var(--ink)">${IC.doc}</span><div class="grow"><b>${esc(pdf.name)}</b><span class="tiny muted">${mb(pdf.size)} · PDF</span></div><button type="button" class="btn btn-line btn-sm" data-act="pdfOpen">${t.pdfChange}</button></div>`;
    return `<p class="small muted" style="margin-bottom:10px">${t.pdfNone} · ${t.pdfHelp}</p><div class="row" style="justify-content:center"><button type="button" class="btn btn-line" data-act="pdfOpen">${IC.doc} ${t.pdfPick}</button><button type="button" class="btn btn-ghost" data-act="pdfSample">${t.pdfSample}</button></div>`;
  }

  function submitApply(form) {
    const t = L();
    const editId = form.dataset.edit;
    const existing = editId ? appById(editId) : null;
    const fdta = new FormData(form);
    const g = k => (fdta.get(k) || '').toString().trim();
    const errs = {};
    if (!fdta.get('agreeRule')) errs.agreeRule = t.req;
    ['name', 'field', 'email', 'phone', 'bio', 'title', 'oneLine', 'intent', 'plan'].forEach(k => { if (!g(k)) errs[k] = t.req; });
    if (g('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g('email'))) errs.email = t.emailBad;
    if (!g('type')) errs.type = t.req;
    if (!g('pref1')) errs.pref1 = t.req;
    ['pref1', 'pref2', 'pref3'].forEach(k => { const d = g(k); if (d && (d < RENTAL_MIN || d > RENTAL_MAX)) errs[k] = t.dateRange; });
    const pdf = pendingPdf || (existing && existing.pdf);
    if (!pdf) errs.pdf = t.req;
    if (!fdta.get('privacy')) errs.privacy = t.req;

    $$('[data-f]', form).forEach(el => { const k = el.dataset.f; el.classList.toggle('invalid', !!errs[k]); const e = $('.err', el); if (e) e.textContent = errs[k] || ''; });
    if (Object.keys(errs).length) {
      toast(t.fixErr, true);
      const first = $('.invalid', form); if (first) first.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    const paras = s => s.split(/\n\s*\n/).map(x => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
    const data = {
      name: g('name'), email: g('email'), phone: g('phone'), field: g('field'), bio: g('bio').replace(/\s*\n\s*/g, ' '),
      type: g('type'), dates: [g('pref1'), g('pref2'), g('pref3')],
      title: g('title'), oneLine: g('oneLine'), intent: paras(g('intent')), plan: paras(g('plan')),
      audience: g('audience'), equip: g('equip'), pdf: clone(pdf)
    };
    const r = curRound();
    if (existing) {
      Object.assign(existing, data, { updatedAt: now() });
      // 수정으로 문단이 바뀌면 하이라이트 위치가 문서 범위를 넘지 않도록 정리
      S.highlights.filter(h => h.appId === existing.id).forEach(h => { const tx = docPara(existing, h.page, h.para); if (h.end > tx.length) { h.start = Math.min(h.start, tx.length); h.end = tx.length; } });
      S.outbox.unshift({ id: rid('m'), appId: existing.id, kind: 'edit', to: existing.name, subject: existing.lang === 'en' ? `[Rental Application] No. ${existing.no} updated` : `[대관 신청] 접수번호 ${existing.no} 수정 완료`, body: existing.lang === 'en' ? `Your application "${existing.title}" has been updated.` : `「${existing.title}」 신청서 수정 내용이 저장되었습니다.`, at: now(), by: 'system' });
      S.ui.lastNo = existing.no; save();
      toast(S.ui.lang === 'en' ? 'Changes saved' : '수정 내용을 저장했습니다');
      go('#/apply/done/' + existing.no);
      return;
    }
    const seq = S.apps.filter(a => a.roundId === r.id).length + 1;
    const prefix = r.id.toUpperCase().replace('R', 'R');
    const app = Object.assign({
      id: rid('a'), no: `${prefix}-${String(seq).padStart(3, '0')}`, roundId: r.id, lang: S.ui.lang, editToken: rid('tk-'),
      submittedAt: now(), updatedAt: null, decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null
    }, data);
    S.apps.push(app);
    S.outbox.unshift({ id: rid('m'), appId: app.id, kind: 'receipt', to: app.name,
      subject: app.lang === 'en' ? `[Rental Application] No. ${app.no} received` : `[대관 신청] 접수번호 ${app.no} 접수 확인`,
      body: app.lang === 'en' ? `Dear ${app.name}, your application "${app.title}" has been received.\nNo.: ${app.no}\nYou can edit it via the link below until ${fd(r.applyEnd)}.` : `${app.name} 님, 「${app.title}」 신청서가 접수되었습니다.\n접수번호: ${app.no}\n마감(${fd(r.applyEnd)}) 전까지 아래 링크에서 수정할 수 있습니다.`,
      at: now(), by: 'system' });
    S.ui.lastNo = app.no; pendingPdf = null; save();
    toast(S.ui.lang === 'en' ? 'Application submitted' : '신청서가 접수되었습니다');
    go('#/apply/done/' + app.no);
  }

  function viewDone(no) {
    const a = S.apps.find(x => x.no === no);
    const en = S.ui.lang === 'en'; const t = L();
    if (!a) return `<div class="narrow">${emptyState(t.notFound, t.notFoundDesc, `<a class="btn btn-line" href="#/apply">${en ? 'Back to form' : '신청서로'}</a>`)}</div>`;
    S.ui.lastNo = a.no;
    const r = roundOf(a.roundId);
    const mail = S.outbox.find(m => m.appId === a.id && (m.kind === 'receipt'));
    const editable = r.formOpen;
    return `<div class="narrow">
      <div class="card" style="text-align:center">
        <div class="eyebrow">${en ? 'Application received' : '접수 완료'}</div>
        <div class="done-no">${esc(a.no)}</div>
        <p class="muted small">${en ? 'Please keep this number. A confirmation email has been sent to' : '이 번호를 보관해 주세요. 접수 확인 메일을 보냈습니다 →'} <b>${esc(a.email)}</b></p>
        ${a.updatedAt ? `<p class="tiny muted mt2">${en ? 'Last edited' : '마지막 수정'} ${esc(a.updatedAt)}</p>` : ''}
      </div>
      <div class="card mt">
        <div class="card-head"><h2>${en ? 'Summary' : '접수 내용'}</h2>${editable ? `<a class="btn btn-line btn-sm" href="#/apply/edit/${a.editToken}">${en ? 'Edit' : '수정하기'}</a>` : `<span class="badge gray">${IC.lock} ${en ? 'Locked' : '수정 마감'}</span>`}</div>
        <dl class="kv">
          <dt>${en ? 'Project' : '프로젝트'}</dt><dd><b>${esc(a.title)}</b><br><span class="small muted">${esc(a.oneLine)}</span></dd>
          <dt>${en ? 'Applicant' : '신청자'}</dt><dd>${esc(a.name)}</dd>
          <dt>${en ? 'Type' : '대관 유형'}</dt><dd>${typeLabel(a.type, en ? 'en' : 'ko')}</dd>
          <dt>${en ? 'Dates' : '희망 일정'}</dt><dd>${a.dates.map((d, i) => d ? `${i + 1}${en ? '' : '순위'} ${fd(d)}` : '').filter(Boolean).join('<br>')}</dd>
          <dt>PDF</dt><dd>${esc(a.pdf.name)} <span class="muted small">(${mb(a.pdf.size)})</span></dd>
          <dt>${en ? 'Submitted' : '접수 시각'}</dt><dd>${esc(a.submittedAt)}</dd>
        </dl>
      </div>
      ${mail ? `<div class="card mt"><div class="card-head"><div><h2>${en ? 'Email sent to you' : '신청자에게 발송된 메일'}</h2><p>${en ? 'Preview — in production this is sent from the organisation’s domain address' : '미리보기 — 실제로는 단체 도메인 주소로 발송됩니다'}</p></div></div>
        <div class="mail"><div class="mail-h"><div><span>${en ? 'From' : '보낸 사람'}</span>운영진 &lt;단체 도메인 메일&gt;</div><div><span>${en ? 'To' : '받는 사람'}</span>${esc(a.name)} &lt;${esc(a.email)}&gt;</div><div><span>${en ? 'Subject' : '제목'}</span>${esc(mail.subject)}</div></div>
        <div class="mail-b">${esc(mail.body)}

<a class="btn btn-sm" href="#/apply/edit/${a.editToken}">${en ? 'Edit my application' : '내 신청서 수정하기'}</a></div></div></div>` : ''}
      <p class="center mt"><a class="btn btn-ghost" href="#/apply">${en ? 'Submit another application' : '새 신청서 작성'}</a></p>
    </div>`;
  }

  function viewEdit(token) {
    const a = S.apps.find(x => x.editToken === token);
    const t = L();
    if (!a) return `<div class="narrow">${emptyState(t.notFound, t.notFoundDesc)}</div>`;
    const r = roundOf(a.roundId);
    if (!r.formOpen) return `<div class="narrow">${emptyState(t.editLocked, t.editLockedDesc, `<a class="btn btn-line" href="#/apply/done/${a.no}">${S.ui.lang === 'en' ? 'View receipt' : '접수 내용 보기'}</a>`, IC.lock)}</div>`;
    pendingPdf = null;
    return `<div class="narrow">
      <div class="page-head"><div><div class="eyebrow">${esc(a.no)} · ${t.deadline} ${fd(r.applyEnd)}</div><h1>${t.editTitle}</h1><p>${t.editLead}</p></div></div>
      ${formHTML(a)}
    </div>`;
  }

  const SAMPLE = {
    ko: { name: '임채원', email: 'chaewon.lim@example.test', phone: '010-0000-1313', field: 'visual', bio: '종이와 빛을 재료로 설치 작업을 하는 작가입니다. 최근에는 관객이 직접 움직이며 완성하는 작업에 관심이 있습니다.', type: 'd5', pref1: '2027-03-08', pref2: '2027-03-15', title: '접힌 창문', oneLine: '관객이 종이 창문을 하나씩 펼치며 완성하는 빛 설치',
      intent: '공간의 창문에 수백 장의 접힌 종이를 붙이고, 관객이 하나씩 펼칠 때마다 들어오는 빛의 모양이 달라지게 합니다.\n\n전시가 끝날 즈음에는 처음과 전혀 다른 창문이 남습니다. 함께 만든 빛의 기록을 사진으로 남겨 참여자에게 나눕니다.', plan: '창문 면에만 종이를 붙이며, 쉽게 떼어지는 종이 테이프를 사용합니다.\n\n바닥에는 작은 안내 표지 외에 아무것도 두지 않습니다.', audience: '5일간 약 250명', equip: '사다리 1개' },
    en: { name: 'Hana Moreau', email: 'hana.m@example.test', phone: '010-0000-1314', field: 'visual', bio: 'An installation artist working with paper and light. Lately I make works that visitors complete by moving through them.', type: 'd5', pref1: '2027-03-08', pref2: '2027-03-15', title: 'Folded Windows', oneLine: 'A light installation completed as visitors unfold paper windows one by one',
      intent: 'Hundreds of folded paper sheets cover the windows. Each time a visitor unfolds one, the light entering the room changes shape.\n\nBy the end, the windows look entirely different. The shared record of light is photographed and given to participants.', plan: 'Paper is attached to the windows only, using removable paper tape.\n\nNothing is placed on the floor except small guide signs.', audience: 'About 250 over five days', equip: 'One ladder' }
  };
  function fillSample() {
    const f = $('form[data-form="apply"]'); if (!f) return;
    const s = SAMPLE[S.ui.lang];
    Object.keys(s).forEach(k => { const el = f.elements[k]; if (el) el.value = s[k]; });
    f.elements.agreeRule.checked = true; f.elements.agreeOpen.checked = true; f.elements.privacy.checked = true;
    toast(S.ui.lang === 'en' ? 'Filled with sample. Attach a PDF and submit.' : '샘플을 채웠습니다. PDF를 첨부하고 제출해 보세요');
  }
  function setPdf(pdf) {
    pendingPdf = pdf;
    const z = $('#pdfZone'); if (z) { z.innerHTML = pdfZone(pdf); z.classList.add('has'); }
    const w = $('[data-f="pdf"]'); if (w) w.classList.remove('invalid');
  }

  /* =========================================================
     리뷰어 — 가입 / 목록
     ========================================================= */
  function viewJoin() {
    const r = curRound();
    return `<div class="narrow" style="max-width:480px">
      <div class="card">
        <div class="eyebrow">${esc(r.name)}</div>
        <h1>리뷰어 가입</h1>
        <p class="muted small mt2">운영진에게 받은 초대 코드를 입력하세요. 코드는 한 사람이 한 번만 쓸 수 있고, 이번 라운드에만 유효합니다.</p>
        <form data-form="join" class="mt" novalidate>
          <div class="field" data-f="code"><label class="label">초대 코드<span class="req">*</span></label><input class="input mono" name="code" placeholder="FR-0000-XX" autocomplete="off" style="text-transform:uppercase" data-autofocus><div class="err"></div></div>
          <div class="field" data-f="name"><label class="label">이름(다른 리뷰어에게 보이는 이름)<span class="req">*</span></label><input class="input" name="name"><div class="err"></div></div>
          <button class="btn btn-block btn-lg mt" type="submit">가입하고 신청서 읽기</button>
        </form>
        <hr class="divider">
        <p class="tiny muted">시연용 미사용 코드: ${S.codes.filter(c => c.status === 'unused' && c.roundId === r.id).map(c => `<button class="var" data-act="useCode" data-v="${c.code}">${c.code}</button>`).join(' ') || '없음 — 운영진 화면에서 발급해 보세요'}</p>
      </div>
    </div>`;
  }
  function submitJoin(form) {
    const code = form.elements.code.value.trim().toUpperCase();
    const name = form.elements.name.value.trim();
    const set = (k, m) => { const el = $(`[data-f="${k}"]`, form); el.classList.toggle('invalid', !!m); $('.err', el).textContent = m || ''; };
    set('code'); set('name');
    const c = S.codes.find(x => x.code === code);
    let bad = false;
    if (!code) { set('code', '코드를 입력해 주세요'); bad = true; }
    else if (!c) { set('code', '없는 코드입니다. 받은 코드를 다시 확인해 주세요'); bad = true; }
    else if (c.status === 'used') { set('code', '이미 사용된 코드입니다 (1인 1회)'); bad = true; }
    else if (c.status === 'revoked') { set('code', '폐기된 코드입니다. 운영진에게 새 코드를 요청해 주세요'); bad = true; }
    else if (c.roundId !== S.currentRound) { set('code', '이번 라운드의 코드가 아닙니다'); bad = true; }
    if (!name) { set('name', '이름을 입력해 주세요'); bad = true; }
    if (bad) return;
    const id = rid('r');
    S.reviewers.push({ id, name, roundId: S.currentRound, code, active: true, joinedAt: today() });
    c.status = 'used'; c.usedBy = id;
    S.ui.reviewerId = id; save();
    toast(`${name} 님, 가입되었습니다`);
    go('#/reviewer');
  }

  function revStats(appId) {
    const hls = S.highlights.filter(h => h.appId === appId);
    const cm = S.comments.filter(c => hls.some(h => h.id === c.hlId));
    const last = cm.map(c => c.at).sort().pop() || '';
    return { hl: hls.length, cm: cm.length, last };
  }

  function viewRevList() {
    const ctx = ctxNow(); const me = reviewer(ctx.uid); const r = curRound();
    if (!me) return emptyState('리뷰어 계정이 없습니다', '초대 코드로 먼저 가입해 주세요.', '<a class="btn" href="#/reviewer/join">초대 코드로 가입</a>');
    if (!me.active) return `<div class="notice warn">${IC.lock}<div class="grow"><b>${esc(me.name)} 님의 계정은 이번 라운드에서 비활성화되어 있습니다.</b><br><span class="small">DB 권한 정책에 따라 신청서를 한 건도 조회할 수 없습니다. 운영진이 다시 활성화하면 바로 보입니다.</span></div></div>
      ${emptyState('볼 수 있는 신청서가 없습니다', '비활성 계정에는 목록이 비어서 내려옵니다.', '<a class="btn btn-line" href="#/admin/accounts?role=admin">운영진 화면에서 활성화하기</a>', IC.lock)}`;
    const apps = db.apps(ctx);
    const mine = db.scores(ctx);
    const scoreOf = id => (mine.find(s => s.appId === id) || {}).score;
    const tab = state.q.tab || 'all', type = state.q.type || '', sort = state.q.sort || 'no';
    let list = apps.filter(a => (!type || a.type === type));
    const counts = { all: list.length, todo: list.filter(a => scoreOf(a.id) == null).length, done: list.filter(a => scoreOf(a.id) != null).length };
    if (tab === 'todo') list = list.filter(a => scoreOf(a.id) == null);
    if (tab === 'done') list = list.filter(a => scoreOf(a.id) != null);
    const st = {}; list.forEach(a => { st[a.id] = revStats(a.id); });
    if (sort === 'talk') list.sort((a, b) => st[b.id].cm - st[a.id].cm);
    else if (sort === 'recent') list.sort((a, b) => (st[b.id].last || '').localeCompare(st[a.id].last || ''));
    else if (sort === 'date') list.sort((a, b) => a.dates[0].localeCompare(b.dates[0]));
    else list.sort((a, b) => a.no.localeCompare(b.no));
    const tabA = (k, t) => `<a href="#" data-act="q" data-k="tab" data-v="${k === 'all' ? '' : k}" class="${tab === k ? 'on' : ''}">${t}<span class="count">${counts[k]}</span></a>`;

    return `<div class="page-head"><div><div class="eyebrow">${esc(r.name)} · 리뷰 ${fd(r.reviewStart)} ~ ${fd(r.reviewEnd)}</div><h1>${esc(me.name)} 님이 읽을 신청서</h1><p>신청서를 열어 문장에 하이라이트와 댓글을 남기고, 다 읽으면 10점 점수를 입력해 주세요.</p></div>
      <div class="card card-sm" style="min-width:200px"><div class="tiny muted">내 검토 진행</div><div style="font-size:20px;font-weight:600">${counts.done} / ${counts.all}</div><div class="bar"><i style="width:${counts.all ? Math.round(counts.done / counts.all * 100) : 0}%"></i></div></div></div>
      ${r.reviewOpen ? '' : `<div class="notice warn">${IC.lock}<div class="grow">지금은 리뷰가 닫혀 있어 신청서를 읽을 수만 있습니다. 댓글과 점수 입력은 운영진이 리뷰를 열면 가능해요.</div></div>`}
      <div class="tabs">${tabA('all', '전체')}${tabA('todo', '미검토')}${tabA('done', '검토 완료')}</div>
      <div class="toolbar">
        <select class="select" data-change="q" data-k="type" aria-label="대관 유형"><option value="">모든 대관 유형</option>${Object.keys(TYPES).map(k => `<option value="${k}" ${type === k ? 'selected' : ''}>${TYPES[k].ko}</option>`).join('')}</select>
        <select class="select" data-change="q" data-k="sort" aria-label="정렬"><option value="no" ${sort === 'no' ? 'selected' : ''}>접수순</option><option value="talk" ${sort === 'talk' ? 'selected' : ''}>댓글 많은 순</option><option value="recent" ${sort === 'recent' ? 'selected' : ''}>최근 대화 순</option><option value="date" ${sort === 'date' ? 'selected' : ''}>1순위 날짜 순</option></select>
        <span class="small muted" style="margin-left:auto">${IC.lock} 연락처와 다른 리뷰어의 점수는 보이지 않습니다</span>
      </div>
      ${list.length ? `<div class="grid g3">${list.map(a => {
        const sc = scoreOf(a.id); const s = st[a.id];
        return `<a class="card app-card" href="#/reviewer/app/${a.id}">
          <div class="row"><span class="mono tiny muted">${esc(a.no)}</span><span class="badge">${typeLabel(a.type)}</span>${a.lang === 'en' ? '<span class="badge gray">EN</span>' : ''}</div>
          <h3>${esc(a.title)}</h3><p class="one">${esc(a.oneLine)}</p>
          <p class="tiny muted">${esc(a.name)} · ${fieldLabel(a.field)} · 1순위 ${fd(a.dates[0])}</p>
          <div class="meta"><span>${IC.mark} ${s.hl}</span><span>${IC.chat} ${s.cm}</span><span class="grow"></span>${sc != null ? `<span class="myscore">내 점수 ${sc}</span>` : '<span class="badge warn">미검토</span>'}</div>
        </a>`; }).join('')}</div>`
        : emptyState(tab === 'todo' ? '모두 검토했어요' : tab === 'done' ? '아직 점수를 남긴 신청서가 없습니다' : '조건에 맞는 신청서가 없습니다', tab === 'todo' ? '남은 신청서가 없습니다. 수고하셨어요.' : '필터를 바꿔 보세요.', '<a class="btn btn-line" href="#/reviewer">전체 보기</a>')}`;
  }

  /* =========================================================
     PDF 공동 리뷰 (리뷰어 / 운영진 공용)
     ========================================================= */
  function renderPara(text, hls, activeId) {
    const pts = new Set([0, text.length]);
    hls.forEach(h => { pts.add(Math.max(0, Math.min(text.length, h.start))); pts.add(Math.max(0, Math.min(text.length, h.end))); });
    const arr = [...pts].sort((a, b) => a - b);
    let out = '';
    for (let i = 0; i < arr.length - 1; i++) {
      const s = arr[i], e = arr[i + 1]; if (s >= e) continue;
      const seg = esc(text.slice(s, e));
      const cov = hls.filter(h => h.start <= s && h.end >= e);
      if (cov.length) {
        const act = cov.find(h => h.id === activeId);
        const id = act ? act.id : cov[cov.length - 1].id;
        out += `<mark class="hl${cov.length > 1 ? ' multi' : ''}${act ? ' active' : ''}" data-hl="${id}" title="${cov.length}개의 하이라이트">${seg}</mark>`;
      } else out += seg;
    }
    return out;
  }

  function viewReview(appId) {
    const ctx = ctxNow(); const isAdm = ctx.role === 'admin';
    const r = curRound();
    if (!isAdm) { const me = reviewer(ctx.uid); if (!me || !me.active) return viewRevList(); }
    const a = db.app(ctx, appId);
    if (!a) return emptyState('신청서를 볼 수 없습니다', '없는 신청서이거나 열람 권한이 없습니다.', `<a class="btn btn-line" href="${isAdm ? '#/admin/apps' : '#/reviewer'}">목록으로</a>`, IC.lock);
    const rv = state.review;
    if (rv.appId !== appId) { rv.appId = appId; rv.active = null; rv.pending = null; rv.score = null; }
    const hls = db.highlights(ctx, appId);
    const doc = buildDoc(a);
    const canWrite = isAdm || r.reviewOpen;
    const tab = state.q.tab === 'score' ? 'score' : 'talk';
    const cmCount = S.comments.filter(c => hls.some(h => h.id === c.hlId)).length;

    const pages = doc.map((pg, pi) => `<article class="pdf-page" data-page="${pi}">
      <div class="ph"><span>${esc(a.no)}</span><span>${esc(a.pdf.name)}</span></div>
      <h2>${esc(pg.title)}</h2>
      ${pg.paras.map((p, ti) => `${p.h ? `<h4>${esc(p.h)}</h4>` : ''}<p class="para" data-page="${pi}" data-para="${ti}">${renderPara(p.text, hls.filter(h => h.page === pi && h.para === ti), rv.active)}</p>`).join('')}
      <div class="pf">${pi + 1} / ${doc.length}</div>
    </article>`).join('');

    return `<div class="row" style="margin-bottom:12px"><a class="btn btn-ghost btn-sm" href="${isAdm ? '#/admin/app/' + a.id : '#/reviewer'}">${IC.back} ${isAdm ? '신청서 관리로' : '목록으로'}</a></div>
    <div class="page-head" style="margin-bottom:16px"><div><div class="eyebrow">${esc(a.no)} · ${typeLabel(a.type)} · ${fieldLabel(a.field)}${a.lang === 'en' ? ' · 영문 신청서' : ''}</div><h1>${esc(a.title)}</h1><p>${esc(a.name)} · ${esc(a.oneLine)}</p></div></div>
    ${canWrite ? '' : `<div class="notice warn">${IC.lock}<div class="grow">리뷰가 닫혀 있어 읽기만 할 수 있습니다.</div></div>`}
    <div class="review">
      <section class="viewer ${rv.showHl ? '' : 'hide-hl'}">
        <div class="viewer-bar"><span class="fname">${IC.doc} ${esc(a.pdf.name)}</span><span class="muted tiny">${mb(a.pdf.size)} · ${doc.length}쪽</span>
          <label class="switch tiny"><input type="checkbox" data-change="toggleHl" ${rv.showHl ? 'checked' : ''}><i></i>하이라이트 표시</label></div>
        <div class="pages" id="pages">${pages}</div>
      </section>
      <aside class="panel">
        <div class="tabs">
          <button data-act="q" data-k="tab" data-v="" class="${tab === 'talk' ? 'on' : ''}">함께 읽기 <span class="count">${cmCount}</span></button>
          <button data-act="q" data-k="tab" data-v="score" class="${tab === 'score' ? 'on' : ''}">${isAdm ? '점수 집계' : '내 점수'}</button>
        </div>
        <div class="panel-body" id="panelBody">${tab === 'score' ? (isAdm ? adminScoreMini(a) : scorePanel(a, ctx, canWrite)) : talkPanel(a, hls, ctx, canWrite)}</div>
      </aside>
    </div>`;
  }

  function talkPanel(a, hls, ctx, canWrite) {
    const rv = state.review;
    const sorted = hls.slice().sort((x, y) => x.page - y.page || x.para - y.para || x.start - y.start);
    const composer = rv.pending ? `<div class="composer">
        <div class="quote">${esc(rv.pending.quote)}</div>
        <form data-form="newHl" class="mt2">
          <textarea class="textarea" name="text" style="min-height:80px" placeholder="이 부분에 대해 다른 리뷰어와 나누고 싶은 이야기를 적어 주세요" data-autofocus></textarea>
          <div class="row mt2" style="justify-content:flex-end"><button type="button" class="btn btn-ghost btn-sm" data-act="cancelHl">취소</button><button class="btn btn-sm" type="submit">하이라이트 저장</button></div>
        </form></div>` : '';
    const tip = canWrite ? `<div class="lockline" style="margin-bottom:14px">${IC.mark}<span>왼쪽 신청서에서 <b>문장을 드래그</b>하면 하이라이트와 댓글을 남길 수 있어요. 노란 표시를 누르면 해당 대화로 이동합니다.</span></div>` : '';
    if (!sorted.length) return composer + tip + emptyState('아직 남긴 하이라이트가 없습니다', '첫 번째로 마음에 남는 문장을 표시해 보세요.', '', IC.chat);
    return composer + tip + sorted.map(h => {
      const cms = S.comments.filter(c => c.hlId === h.id).sort((x, y) => x.at.localeCompare(y.at));
      const pageName = ['개요', '기획 의도', '공간 활용 계획'][h.page] || '';
      return `<div class="thread ${rv.active === h.id ? 'active' : ''}" data-hl="${h.id}" data-act="focusHl" data-v="${h.id}">
        <div class="quote">${esc(h.quote)}</div>
        <div class="quote-meta">${h.page + 1}쪽 · ${pageName}</div>
        ${cms.map((c, i) => `<div class="cmt ${i ? 'reply' : ''}"><div class="avatar ${isAdminId(c.author) ? 'admin' : ''}">${esc(initials(personName(c.author)))}</div>
          <div class="grow"><div class="who">${esc(personName(c.author))}${isAdminId(c.author) ? ' <span class="badge solid" style="font-size:10px;padding:0 5px">운영진</span>' : ''}<time>${esc(c.at.slice(5))}</time></div>
          <div class="txt">${esc(c.text)}</div>
          ${c.author === ctx.uid && canWrite ? `<button class="linkbtn" data-act="delCmt" data-v="${c.id}">삭제</button>` : ''}</div></div>`).join('')}
        ${canWrite ? `<form class="reply-form" data-form="reply" data-hl="${h.id}"><input class="input" name="text" placeholder="답글 달기" aria-label="답글"><button class="btn btn-line btn-sm" type="submit">등록</button></form>` : ''}
      </div>`;
    }).join('');
  }

  function scorePanel(a, ctx, canWrite) {
    const mine = db.scores(ctx, a.id)[0];
    const rv = state.review;
    const cur = rv.score != null ? rv.score : (mine ? mine.score : null);
    return `<h3>이 신청서에 대한 내 점수</h3>
      <p class="small muted mt2" style="margin-bottom:12px">1점(아쉬움) ~ 10점(꼭 함께하고 싶음). 저장 후에도 리뷰 기간 안에는 바꿀 수 있어요.</p>
      <div class="score-grid">${Array.from({ length: 10 }, (_, i) => i + 1).map(n => `<button data-act="pickScore" data-v="${n}" class="${cur === n ? 'on' : ''}" ${canWrite ? '' : 'disabled'} aria-pressed="${cur === n}">${n}</button>`).join('')}</div>
      <div class="score-scale"><span>아쉬움</span><span>꼭 함께하고 싶음</span></div>
      <form data-form="score" class="mt">
        <div class="field"><label class="label">나만 보는 메모 <span class="muted" style="font-weight:400">(선택)</span></label><textarea class="textarea" name="memo" style="min-height:70px" ${canWrite ? '' : 'disabled'}>${esc(mine ? mine.memo : '')}</textarea></div>
        <button class="btn btn-block mt" type="submit" ${canWrite && cur ? '' : 'disabled'}>${mine ? '점수 수정' : '점수 저장'}</button>
      </form>
      ${mine ? `<p class="tiny muted mt2">저장됨 · ${esc(mine.at)} · ${mine.score}점</p>` : ''}
      <hr class="divider">
      <div class="lockline">${IC.lock}<span>다른 리뷰어의 점수는 볼 수 없습니다. 이 화면은 서버에서 <b>내 점수 한 줄만</b> 받아 옵니다. 점수 집계는 운영진만 봅니다.</span></div>`;
  }

  function stats(list) {
    const n = list.length; if (!n) return { n: 0, sum: 0, avg: null, sd: null, dist: Array(10).fill(0) };
    const sum = list.reduce((s, x) => s + x, 0); const avg = sum / n;
    const sd = Math.sqrt(list.reduce((s, x) => s + (x - avg) ** 2, 0) / n);
    const dist = Array(10).fill(0); list.forEach(x => dist[x - 1]++);
    return { n, sum, avg, sd, dist };
  }
  function distHTML(dist) {
    const mx = Math.max(1, ...dist);
    return `<div class="dist">${dist.map(c => `<div class="${c ? '' : 'zero'}" style="height:${c ? Math.max(8, c / mx * 100) : 1}%">${c ? `<span>${c}</span>` : ''}</div>`).join('')}</div><div class="dist-axis">${dist.map((_, i) => `<span>${i + 1}</span>`).join('')}</div>`;
  }
  function adminScoreMini(a) {
    const sc = db.scores(ctxNow(), a.id); const st = stats(sc.map(s => s.score));
    return `<div class="grid g2 keep"><div class="card flat stat"><div class="k">평균</div><div class="v">${st.avg == null ? '-' : st.avg.toFixed(1)}</div></div><div class="card flat stat"><div class="k">점수 수</div><div class="v">${st.n}<small>명</small></div></div></div>
      <div class="mt" style="padding-top:18px">${distHTML(st.dist)}</div>
      <a class="btn btn-line btn-block mt" href="#/admin/app/${a.id}">집계·결정 화면으로</a>`;
  }

  /* 텍스트 선택 → 하이라이트 */
  let selTimer = null;
  function selectionInfo() {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || sel.isCollapsed) return null;
    const rg = sel.getRangeAt(0);
    const para = n => { const el = n.nodeType === 1 ? n : n.parentElement; return el ? el.closest('.para') : null; };
    const pa = para(rg.startContainer), pb = para(rg.endContainer);
    if (!pa || !pb) return null;
    if (pa !== pb) return { error: true, rect: rg.getBoundingClientRect() };
    const pre = document.createRange(); pre.selectNodeContents(pa); pre.setEnd(rg.startContainer, rg.startOffset);
    const raw = rg.toString();
    const lead = raw.length - raw.trimStart().length;
    const quote = raw.trim();
    if (quote.length < 2) return null;
    const start = pre.toString().length + lead;
    return { page: +pa.dataset.page, para: +pa.dataset.para, start, end: start + quote.length, quote, rect: rg.getBoundingClientRect() };
  }
  function onSelection() {
    if (!/^\/(reviewer|admin)\/(app|review)\//.test(state.path) || !$('.pages')) return hideFab();
    if (state.role !== 'admin' && !curRound().reviewOpen) return hideFab();
    const info = selectionInfo();
    const fab = $('#hlFab');
    if (!info) return hideFab();
    fab.hidden = false;
    fab.dataset.err = info.error ? '1' : '';
    fab.innerHTML = info.error ? '한 문단 안에서만 선택할 수 있어요' : `${IC.mark} 하이라이트 + 댓글`;
    fab._info = info.error ? null : info;
    const x = Math.min(window.innerWidth - 220, Math.max(8, info.rect.left + info.rect.width / 2 - 80));
    fab.style.left = x + window.scrollX + 'px';
    fab.style.top = info.rect.bottom + window.scrollY + 8 + 'px';
  }
  function hideFab() { const f = $('#hlFab'); if (f) { f.hidden = true; f._info = null; } }

  /* =========================================================
     운영진 — 대시보드
     ========================================================= */
  function aggFor(appId) { return stats(S.scores.filter(s => s.appId === appId).map(s => s.score)); }

  function viewAdminHome() {
    const r = curRound(); const ctx = ctxNow();
    const apps = db.apps(ctx);
    const activeRev = S.reviewers.filter(x => x.roundId === r.id && x.active);
    const scoreCnt = S.scores.filter(s => apps.some(a => a.id === s.appId) && activeRev.some(v => v.id === s.reviewerId)).length;
    const need = apps.length * activeRev.length;
    const decided = apps.filter(a => a.decision !== 'pending');
    const sent = apps.filter(a => a.mailSentAt);
    const unsent = decided.filter(a => !a.mailSentAt || a.mailDecision !== a.decision);
    const few = apps.filter(a => aggFor(a.id).n < 3);
    const old = S.rounds.filter(x => x.status === 'ended' && !x.purged && x.purgeAt);
    const recent = S.comments.map(c => { const h = S.highlights.find(x => x.id === c.hlId); return h ? { c, h, a: appById(h.appId) } : null; })
      .filter(x => x && x.a && x.a.roundId === r.id).sort((x, y) => y.c.at.localeCompare(x.c.at)).slice(0, 6);
    return `<div class="page-head"><div><div class="eyebrow">운영진 대시보드</div><h1>${esc(r.name)}</h1><p>신청 ${fd(r.applyStart)} ~ ${fd(r.applyEnd)} · 리뷰 ${fd(r.reviewStart)} ~ ${fd(r.reviewEnd)}</p></div>
      <div class="row">${r.formOpen ? '<span class="badge ok">신청 받는 중</span>' : '<span class="badge gray">신청 닫힘</span>'}${r.reviewOpen ? '<span class="badge ok">리뷰 열림</span>' : '<span class="badge gray">리뷰 닫힘</span>'}<a class="btn btn-line btn-sm" href="#/admin/round">라운드 설정</a></div></div>
    <div class="grid g5 keep">
      <div class="card stat"><div class="k">접수된 신청서</div><div class="v">${apps.length}<small>건</small></div></div>
      <div class="card stat"><div class="k">활성 리뷰어</div><div class="v">${activeRev.length}<small>명</small></div></div>
      <div class="card stat"><div class="k">점수 입력 진행</div><div class="v">${need ? Math.round(scoreCnt / need * 100) : 0}<small>%</small></div><div class="bar"><i style="width:${need ? Math.round(scoreCnt / need * 100) : 0}%"></i></div></div>
      <div class="card stat"><div class="k">결정 완료</div><div class="v">${decided.length}<small>/ ${apps.length}</small></div><div class="bar"><i style="width:${apps.length ? decided.length / apps.length * 100 : 0}%"></i></div></div>
      <div class="card stat"><div class="k">결과 메일 발송</div><div class="v">${sent.length}<small>건</small></div></div>
    </div>
    <div class="split mt">
      <section class="card">
        <div class="card-head"><div><h2>최근 리뷰 대화</h2><p>리뷰어들이 신청서 위에 남긴 이야기</p></div><a class="btn btn-ghost btn-sm" href="#/admin/apps">전체 신청서</a></div>
        ${recent.length ? recent.map(x => `<div class="cmt" style="padding:10px 0;border-top:1px solid var(--line-2)"><div class="avatar ${isAdminId(x.c.author) ? 'admin' : ''}">${esc(initials(personName(x.c.author)))}</div><div class="grow">
          <div class="who">${esc(personName(x.c.author))}<time>${esc(x.c.at.slice(5))}</time> · <a href="#/admin/review/${x.a.id}" data-act="openHl" data-v="${x.h.id}">${esc(x.a.title)}</a></div>
          <div class="quote" style="margin:4px 0">${esc(x.h.quote)}</div><div class="txt">${esc(x.c.text)}</div></div></div>`).join('') : emptyState('아직 대화가 없습니다', '리뷰어가 하이라이트를 남기면 여기에 보입니다.')}
      </section>
      <section class="stack">
        <div class="card">
          <div class="card-head"><h2>할 일</h2></div>
          <div class="test"><div class="res"><span class="badge ${few.length ? 'warn' : 'ok'}">${few.length}건</span></div><div class="grow"><b class="small">점수가 3개 미만인 신청서</b><div class="tiny muted">${few.slice(0, 4).map(a => esc(a.title)).join(', ') || '없음'}</div></div><a class="btn btn-ghost btn-sm" href="#/admin/apps?sort=n">보기</a></div>
          <div class="test"><div class="res"><span class="badge ${unsent.length ? 'warn' : 'ok'}">${unsent.length}건</span></div><div class="grow"><b class="small">결정했지만 결과 메일 미발송</b><div class="tiny muted">${unsent.map(a => esc(a.title)).join(', ') || '없음'}</div></div><a class="btn btn-ghost btn-sm" href="#/admin/apps?dec=unsent">보기</a></div>
          <div class="test"><div class="res"><span class="badge ${old.length ? 'danger' : 'ok'}">${old.length}건</span></div><div class="grow"><b class="small">개인정보 파기 예정 라운드</b><div class="tiny muted">${old.map(x => `${esc(x.name)} → ${fd(x.purgeAt)}`).join(', ') || '없음'}</div></div><a class="btn btn-ghost btn-sm" href="#/admin/privacy">보기</a></div>
        </div>
        <div class="card"><div class="card-head"><h2>운영진</h2><span class="tiny muted">모두 동등 권한</span></div>
          ${S.admins.filter(x => x.status === 'active').map(x => `<div class="row" style="padding:4px 0"><div class="avatar admin">${esc(initials(x.name))}</div><span class="small">${esc(x.name)}</span>${x.id === S.ui.adminId ? '<span class="badge gray">나</span>' : ''}</div>`).join('')}
        </div>
      </section>
    </div>`;
  }

  /* =========================================================
     운영진 — 신청서·점수 집계
     ========================================================= */
  function viewAdminApps() {
    const ctx = ctxNow(); const apps = db.apps(ctx);
    const sort = state.q.sort || 'no', dec = state.q.dec || '';
    let rows = apps.map(a => ({ a, st: aggFor(a.id), rs: revStats(a.id) }));
    if (dec === 'unsent') rows = rows.filter(x => x.a.decision !== 'pending' && (!x.a.mailSentAt || x.a.mailDecision !== x.a.decision));
    else if (dec) rows = rows.filter(x => x.a.decision === dec);
    const cmp = { no: (x, y) => x.a.no.localeCompare(y.a.no), avg: (x, y) => (y.st.avg ?? -1) - (x.st.avg ?? -1), sd: (x, y) => (y.st.sd ?? -1) - (x.st.sd ?? -1), n: (x, y) => x.st.n - y.st.n, sum: (x, y) => y.st.sum - x.st.sum };
    rows.sort(cmp[sort] || cmp.no);
    const unsent = apps.filter(a => a.decision !== 'pending' && (!a.mailSentAt || a.mailDecision !== a.decision));
    const th = (k, t, cls) => `<th class="sortable ${cls || ''}"><a href="#" data-act="q" data-k="sort" data-v="${k === 'no' ? '' : k}" class="${sort === k ? 'on' : ''}">${t}${sort === k ? ' ↓' : ''}</a></th>`;
    const decOpts = [['', '모든 결정'], ['pending', '미정'], ['selected', '선정'], ['adjust', '일정 조율'], ['rejected', '미선정'], ['unsent', '결정 후 메일 미발송']];
    return `<div class="page-head"><div><div class="eyebrow">${esc(curRound().name)}</div><h1>신청서 · 점수 집계</h1><p>평균·합계·분포·편차를 보고 결정합니다. 행을 누르면 연락처와 결정 입력 화면이 열립니다.</p></div>
      <div class="row"><button class="btn btn-line" data-act="csv">${IC.download} CSV 내보내기</button>
      <button class="btn" data-act="bulkSend" ${unsent.length ? '' : 'disabled'}>${IC.send} 미발송 결과 메일 ${unsent.length}건 발송</button></div></div>
    <div class="toolbar">
      <select class="select" data-change="q" data-k="dec" aria-label="결정 필터">${decOpts.map(o => `<option value="${o[0]}" ${dec === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
      <span class="small muted">${rows.length}건</span>
      <span class="small muted" style="margin-left:auto">편차가 크면 리뷰어 의견이 갈린 신청서예요 — 대화를 먼저 읽어 보세요</span>
    </div>
    ${rows.length ? `<div class="table-wrap cardy card" style="padding:0"><table class="tbl stackable">
      <thead><tr>${th('no', '접수번호')}<th>프로젝트 · 신청자</th><th>유형 · 1순위</th>${th('n', '점수 수', 'num')}${th('sum', '합계', 'num')}${th('avg', '평균', 'num')}${th('sd', '편차', 'num')}<th>분포(1~10)</th><th>대화</th><th>결정</th><th>메일</th></tr></thead>
      <tbody>${rows.map(({ a, st, rs }) => {
        const mx = Math.max(1, ...st.dist);
        return `<tr class="link" data-href="#/admin/app/${a.id}">
        <td data-label="접수번호" class="mono">${esc(a.no)}</td>
        <td class="primary" data-label="프로젝트"><a href="#/admin/app/${a.id}" style="text-decoration:none">${esc(a.title)}</a><div class="tiny muted" style="font-weight:400">${esc(a.name)}${a.lang === 'en' ? ' · EN' : ''}</div></td>
        <td data-label="유형 · 1순위">${typeLabel(a.type)} · ${fd(a.dates[0]).slice(5)}</td>
        <td data-label="점수 수" class="num">${st.n}</td>
        <td data-label="합계" class="num">${st.sum || '-'}</td>
        <td data-label="평균" class="num"><b>${st.avg == null ? '-' : st.avg.toFixed(1)}</b></td>
        <td data-label="편차" class="num">${st.sd == null ? '-' : `<span class="${st.sd >= 1.5 ? 'own' : ''}">${st.sd.toFixed(2)}</span>`}</td>
        <td data-label="분포"><span class="minibars" title="1~10점 분포">${st.dist.map(c => `<i class="${c ? '' : 'z'}" style="height:${c / mx * 100}%"></i>`).join('')}</span></td>
        <td data-label="대화">${rs.hl}·${rs.cm}</td>
        <td data-label="결정">${decBadge(a.decision)}</td>
        <td data-label="메일">${a.mailSentAt && a.mailDecision === a.decision ? '<span class="badge ok">발송</span>' : a.decision === 'pending' ? '<span class="tiny muted">-</span>' : '<span class="badge warn">미발송</span>'}</td>
      </tr>`; }).join('')}</tbody></table></div>`
      : emptyState('조건에 맞는 신청서가 없습니다', '필터를 바꿔 보세요.', '<a class="btn btn-line" href="#/admin/apps">전체 보기</a>')}`;
  }

  function exportCSV() {
    const apps = db.apps(ctxNow());
    const head = ['접수번호', '신청자', '이메일', '연락처', '프로젝트명', '대관유형', '1순위', '2순위', '3순위', '점수수', '합계', '평균', '편차', ...Array.from({ length: 10 }, (_, i) => `${i + 1}점`), '결정', '확정시작', '확정종료', '메일발송'];
    const q = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const lines = [head.map(q).join(',')].concat(apps.map(a => { const st = aggFor(a.id); return [a.no, a.name, a.email, a.phone, a.title, typeLabel(a.type), a.dates[0], a.dates[1], a.dates[2], st.n, st.sum, st.avg == null ? '' : st.avg.toFixed(2), st.sd == null ? '' : st.sd.toFixed(2), ...st.dist, DEC[a.decision].ko, a.confirmStart, a.confirmEnd, a.mailSentAt || ''].map(q).join(','); }));
    const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a'); el.href = url; el.download = `점수집계_${curRound().id}_${today()}.csv`; document.body.appendChild(el); el.click(); el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast(`${apps.length}건을 CSV로 내보냈습니다`);
  }

  /* 메일 */
  function fillVars(str, a) {
    const r = roundOf(a.roundId); const en = a.lang === 'en';
    const range = a.confirmStart ? (a.confirmEnd && a.confirmEnd !== a.confirmStart ? `${fd(a.confirmStart)} ~ ${fd(a.confirmEnd)}` : fd(a.confirmStart)) : (en ? '(to be confirmed)' : '(추후 안내)');
    const map = { '신청자명': a.name, '프로젝트명': a.title, '접수번호': a.no, '확정일정': range, '전달코멘트': a.note || '', '라운드명': r ? (en ? r.name.replace('상반기', 'H1').replace('하반기', 'H2').replace('대관 라운드', 'rental round') : r.name) : '' };
    return str.replace(/\{\{(.+?)\}\}/g, (m, k) => map[k] != null ? map[k] : m).replace(/\n{3,}/g, '\n\n');
  }
  function buildMail(a, lang) {
    const tpl = S.templates[a.decision]; if (!tpl) return null;
    const t = tpl[lang || a.lang];
    return { subject: fillVars(t.subject, a), body: fillVars(t.body, a) };
  }
  function sendResult(a, lang) {
    const m = buildMail(a, lang); if (!m) return false;
    S.outbox.unshift({ id: rid('m'), appId: a.id, kind: 'result', to: a.name, subject: m.subject, body: m.body, at: now(), by: S.ui.adminId });
    a.mailSentAt = now(); a.mailDecision = a.decision;
    return true;
  }

  /* =========================================================
     운영진 — 신청서 상세 (연락처·집계·결정·메일)
     ========================================================= */
  function viewAdminApp(id) {
    const ctx = ctxNow(); const a = db.app(ctx, id);
    if (!a) return emptyState('신청서를 찾을 수 없습니다', '삭제되었거나 다른 라운드의 신청서입니다.', '<a class="btn btn-line" href="#/admin/apps">목록으로</a>');
    const sc = db.scores(ctx, a.id).sort((x, y) => y.score - x.score);
    const st = stats(sc.map(s => s.score));
    const rs = revStats(a.id);
    const ml = state.q.ml || a.lang;
    const preview = a.decision !== 'pending' ? buildMail(Object.assign({}, a, { lang: ml }), ml) : null;
    const hist = S.outbox.filter(m => m.appId === a.id);
    const showDates = a.decision === 'selected' || a.decision === 'adjust';
    const hls = S.highlights.filter(h => h.appId === a.id);
    const mailFresh = a.mailSentAt && a.mailDecision === a.decision;
    return `<div class="row" style="margin-bottom:12px"><a class="btn btn-ghost btn-sm" href="#/admin/apps">${IC.back} 신청서 목록</a></div>
    <div class="page-head"><div><div class="eyebrow">${esc(a.no)} · ${typeLabel(a.type)} · ${fieldLabel(a.field)}${a.lang === 'en' ? ' · 영문 신청' : ''}</div><h1>${esc(a.title)}</h1><p>${esc(a.oneLine)}</p></div>
      <div class="row">${decBadge(a.decision)}<a class="btn" href="#/admin/review/${a.id}">${IC.doc} 신청서 PDF · 리뷰 기록 보기</a></div></div>
    <div class="split">
      <div class="stack">
        <section class="card">
          <div class="card-head"><h2>신청 정보</h2><span class="badge">${IC.lock} 연락처는 운영진만 열람</span></div>
          <dl class="kv">
            <dt>신청자</dt><dd>${esc(a.name)}</dd>
            <dt>이메일</dt><dd class="mono">${esc(a.email)}</dd>
            <dt>연락처</dt><dd class="mono">${esc(a.phone)}</dd>
            <dt>희망 일정</dt><dd>${a.dates.map((d, i) => d ? `${i + 1}순위 ${fd(d)} ~ ${fd(addDays(d, TYPES[a.type].days - 1))}` : '').filter(Boolean).join('<br>')}</dd>
            <dt>예상 관객</dt><dd>${esc(a.audience || '-')}</dd>
            <dt>필요 장비</dt><dd>${esc(a.equip || '-')}</dd>
            <dt>PDF</dt><dd>${esc(a.pdf.name)} <span class="small muted">${mb(a.pdf.size)}</span></dd>
            <dt>접수</dt><dd>${esc(a.submittedAt)}${a.updatedAt ? ` <span class="tiny muted">(수정 ${esc(a.updatedAt)})</span>` : ''}</dd>
          </dl>
        </section>
        <section class="card">
          <div class="card-head"><div><h2>리뷰 대화 요약</h2><p>하이라이트 ${rs.hl}개 · 댓글 ${rs.cm}개</p></div><a class="btn btn-line btn-sm" href="#/admin/review/${a.id}">전체 보기</a></div>
          ${hls.length ? hls.map(h => { const cm = S.comments.filter(c => c.hlId === h.id); return `<div style="padding:8px 0;border-top:1px solid var(--line-2)"><div class="quote">${esc(h.quote)}</div><div class="tiny muted mt2">${cm.length}개 댓글 · ${[...new Set(cm.map(c => personName(c.author)))].map(esc).join(', ')}</div></div>`; }).join('') : '<p class="small muted">아직 하이라이트가 없습니다.</p>'}
        </section>
      </div>
      <div class="stack">
        <section class="card">
          <div class="card-head"><div><h2>점수 집계</h2><p>운영진만 볼 수 있습니다</p></div></div>
          <div class="grid g4 keep">
            <div class="card flat stat"><div class="k">평균</div><div class="v">${st.avg == null ? '-' : st.avg.toFixed(1)}</div></div>
            <div class="card flat stat"><div class="k">합계</div><div class="v">${st.sum}</div></div>
            <div class="card flat stat"><div class="k">편차</div><div class="v">${st.sd == null ? '-' : st.sd.toFixed(2)}</div></div>
            <div class="card flat stat"><div class="k">점수 수</div><div class="v">${st.n}</div></div>
          </div>
          <div style="padding-top:22px">${distHTML(st.dist)}</div>
          ${sc.length ? `<table class="tbl mt"><tbody>${sc.map(s => `<tr><td>${esc(personName(s.reviewerId))}</td><td class="tiny muted">${esc(s.memo || '')}</td><td class="num"><b>${s.score}</b></td></tr>`).join('')}</tbody></table>` : '<p class="small muted mt">아직 점수가 없습니다.</p>'}
        </section>
        <section class="card">
          <div class="card-head"><div><h2>결정 입력</h2><p>${a.decidedAt ? `마지막 결정 ${esc(personName(a.decidedBy))} · ${esc(a.decidedAt)}` : '아직 결정하지 않았습니다'}</p></div></div>
          <form data-form="decide" data-id="${a.id}">
            <div class="field"><label class="label">결정 상태</label>
              <div class="choices" style="grid-template-columns:repeat(4,1fr)">${['pending', 'selected', 'adjust', 'rejected'].map(k => `<label class="choice"><input type="radio" name="decision" value="${k}" ${a.decision === k ? 'checked' : ''} data-change="decPick"><span style="padding:8px 4px;font-size:13px">${DEC[k].ko}</span></label>`).join('')}</div></div>
            <div class="grid g2 mt ${showDates ? '' : 'hide'}" id="dateBox">
              <div class="field"><label class="label">${a.decision === 'adjust' ? '제안 일정 시작' : '확정 일정 시작'}</label><input class="input" type="date" name="confirmStart" value="${esc(a.confirmStart)}" min="${RENTAL_MIN}" max="${RENTAL_MAX}"></div>
              <div class="field" style="margin-top:0"><label class="label">종료</label><input class="input" type="date" name="confirmEnd" value="${esc(a.confirmEnd)}" min="${RENTAL_MIN}" max="${RENTAL_MAX}"></div>
            </div>
            <div class="row mt2 ${showDates ? '' : 'hide'}" id="prefFill">${a.dates.map((d, i) => d ? `<button type="button" class="var" data-act="usePref" data-v="${d}" data-days="${TYPES[a.type].days}">${i + 1}순위 날짜 넣기</button>` : '').join('')}</div>
            <div class="field mt"><label class="label">신청자에게 전달할 코멘트</label><textarea class="textarea" name="note" style="min-height:80px" placeholder="결과 메일의 {{전달코멘트}} 자리에 들어갑니다">${esc(a.note)}</textarea></div>
            <button class="btn btn-block mt" type="submit">결정 저장</button>
          </form>
        </section>
        <section class="card">
          <div class="card-head"><div><h2>결과 메일</h2><p>단체 도메인 주소로 발송 · 결정별 템플릿 자동 적용</p></div>
            <span class="seg"><button data-act="q" data-k="ml" data-v="ko" class="${ml === 'ko' ? 'on' : ''}">한</button><button data-act="q" data-k="ml" data-v="en" class="${ml === 'en' ? 'on' : ''}">EN</button></span></div>
          ${preview ? `<div class="mail"><div class="mail-h"><div><span>보낸 사람</span>운영진 &lt;단체 도메인 메일&gt;</div><div><span>받는 사람</span>${esc(a.name)} &lt;${esc(a.email)}&gt;</div><div><span>제목</span>${esc(preview.subject)}</div></div><div class="mail-b">${esc(preview.body)}</div></div>
            ${mailFresh ? `<div class="notice ok mt" style="margin-bottom:0">${IC.check}<div class="grow small">이 결정으로 ${esc(a.mailSentAt)}에 발송했습니다.</div></div>` : ''}
            <button class="btn btn-block mt ${mailFresh ? 'btn-line' : ''}" data-act="sendOne" data-id="${a.id}" data-lang="${ml}">${IC.send} ${mailFresh ? '다시 보내기' : '이 내용으로 발송'}</button>`
            : `<div class="lockline">${IC.mail}<span>결정 상태를 정하면 해당 템플릿으로 미리보기가 만들어집니다.</span></div>`}
          ${hist.length ? `<hr class="divider"><div class="tiny muted" style="margin-bottom:6px">이 신청자에게 보낸 메일</div>${hist.map(m => `<div class="small" style="padding:4px 0"><span class="mono tiny muted">${esc(m.at)}</span> · ${esc(m.subject)}</div>`).join('')}` : ''}
        </section>
      </div>
    </div>`;
  }

  /* =========================================================
     운영진 — 결과 메일 템플릿 · 발송함
     ========================================================= */
  function viewMail() {
    const k = state.q.t || 'selected', lg = state.q.l || 'ko';
    const tpl = S.templates[k][lg];
    const apps = S.apps.filter(a => a.roundId === S.currentRound);
    const sampleId = state.q.s || (apps.find(a => a.decision === k) || apps[0] || {}).id;
    const sample = appById(sampleId);
    const preview = sample ? { subject: fillVars(tpl.subject, Object.assign({}, sample, { lang: lg })), body: fillVars(tpl.body, Object.assign({}, sample, { lang: lg })) } : null;
    const kinds = { receipt: '접수 확인', edit: '수정 완료', result: '결과 안내', 'purge-notice': '파기 예고', 'purge-done': '파기 완료' };
    const fk = state.q.k || '';
    const box = S.outbox.filter(m => !fk || m.kind === fk);
    const vars = ['신청자명', '프로젝트명', '접수번호', '확정일정', '전달코멘트', '라운드명'];
    return `<div class="page-head"><div><div class="eyebrow">결과 메일</div><h1>메일 템플릿 · 발송함</h1><p>결정(선정/일정 조율/미선정) × 언어(한/영) 6종. 중괄호 변수는 발송할 때 신청서 내용으로 바뀝니다.</p></div></div>
    <div class="notice">${IC.shield}<div class="grow small"><b>발신 주소:</b> 단체 도메인 메일 주소(예: 대관 안내용 주소). 실제 구축 시 도메인에 SPF·DKIM 인증을 설정해 스팸함으로 가지 않게 합니다.</div></div>
    <div class="split">
      <section class="card">
        <div class="tabs" style="margin-top:-8px">${Object.keys(DEC).filter(x => x !== 'pending').map(x => `<a href="#" data-act="q" data-k="t" data-v="${x}" class="${k === x ? 'on' : ''}">${DEC[x].ko}</a>`).join('')}<span style="flex:1"></span>
          <span class="seg" style="align-self:center"><button data-act="q" data-k="l" data-v="ko" class="${lg === 'ko' ? 'on' : ''}">한국어</button><button data-act="q" data-k="l" data-v="en" class="${lg === 'en' ? 'on' : ''}">English</button></span></div>
        <form data-form="tpl" data-k="${k}" data-l="${lg}">
          <div class="field"><label class="label">제목</label><input class="input" name="subject" value="${esc(tpl.subject)}"></div>
          <div class="field"><label class="label">본문</label><textarea class="textarea" name="body" style="min-height:260px" id="tplBody">${esc(tpl.body)}</textarea>
          <div class="row mt2"><span class="tiny muted">변수 넣기:</span>${vars.map(v => `<button type="button" class="var" data-act="insVar" data-v="{{${v}}}">{{${v}}}</button>`).join('')}</div></div>
          <div class="row mt" style="justify-content:flex-end"><button class="btn" type="submit">템플릿 저장</button></div>
        </form>
      </section>
      <section class="card">
        <div class="card-head"><div><h2>미리보기</h2><p>변수를 실제 신청서 내용으로 바꿔 보여 줍니다</p></div>
          <select class="select" style="width:auto;font-size:13px;padding:5px 8px" data-change="q" data-k="s" aria-label="미리보기 신청서">${apps.map(a => `<option value="${a.id}" ${a.id === sampleId ? 'selected' : ''}>${esc(a.no)} ${esc(a.title)}</option>`).join('')}</select></div>
        ${preview ? `<div class="mail"><div class="mail-h"><div><span>받는 사람</span>${esc(sample.name)}</div><div><span>제목</span>${esc(preview.subject)}</div></div><div class="mail-b">${esc(preview.body)}</div></div>` : emptyState('미리볼 신청서가 없습니다', '신청서가 접수되면 미리볼 수 있어요.')}
      </section>
    </div>
    <section class="card mt">
      <div class="card-head"><div><h2>발송함</h2><p>플랫폼에서 나간 모든 메일 기록 (${S.outbox.length}건)</p></div>
        <select class="select" style="width:auto;font-size:13px;padding:5px 8px" data-change="q" data-k="k" aria-label="메일 종류"><option value="">모든 종류</option>${Object.keys(kinds).map(x => `<option value="${x}" ${fk === x ? 'selected' : ''}>${kinds[x]}</option>`).join('')}</select></div>
      ${box.length ? box.map(m => `<details class="mail-item"><summary><span class="mono tiny muted">${esc(m.at)}</span><span><span class="badge ${m.kind === 'result' ? 'solid' : m.kind.startsWith('purge') ? 'danger' : ''}">${kinds[m.kind] || m.kind}</span></span><span class="small">${esc(m.subject)} <span class="muted">→ ${esc(m.to)}</span></span></summary>
        <div class="mail"><div class="mail-h"><div><span>보낸 이</span>${m.by === 'system' ? '자동 발송' : '운영진 ' + esc(personName(m.by))}</div><div><span>받는 사람</span>${esc(m.to)}</div></div><div class="mail-b">${esc(m.body)}</div></div></details>`).join('')
        : emptyState('보낸 메일이 없습니다', '조건을 바꿔 보세요.', '', IC.mail)}
    </section>`;
  }

  /* =========================================================
     운영진 — 라운드
     ========================================================= */
  function viewRound() {
    const r = curRound();
    const ended = r.status === 'ended';
    return `<div class="page-head"><div><div class="eyebrow">라운드 관리</div><h1>${esc(r.name)}</h1><p>기간을 정하고, 신청 폼과 리뷰를 열고 닫습니다. 종료하면 6개월 뒤 개인정보 파기 일정이 자동으로 잡힙니다.</p></div>
      ${ended ? '<span class="badge gray">종료됨</span>' : '<span class="badge ok">진행 중</span>'}</div>
    <div class="split">
      <section class="card">
        <div class="card-head"><h2>기간 설정</h2></div>
        <form data-form="round">
          <div class="field"><label class="label">라운드 이름</label><input class="input" name="name" value="${esc(r.name)}" ${ended ? 'disabled' : ''}></div>
          <div class="grid g2 mt">
            <div class="field"><label class="label">신청 시작</label><input class="input" type="date" name="applyStart" value="${r.applyStart}" ${ended ? 'disabled' : ''}></div>
            <div class="field" style="margin-top:0"><label class="label">신청 마감</label><input class="input" type="date" name="applyEnd" value="${r.applyEnd}" ${ended ? 'disabled' : ''}></div>
            <div class="field" style="margin-top:0"><label class="label">리뷰 시작</label><input class="input" type="date" name="reviewStart" value="${r.reviewStart}" ${ended ? 'disabled' : ''}></div>
            <div class="field" style="margin-top:0"><label class="label">리뷰 마감</label><input class="input" type="date" name="reviewEnd" value="${r.reviewEnd}" ${ended ? 'disabled' : ''}></div>
          </div>
          <div class="help">신청 마감이 지나면 신청자의 수정 링크도 자동으로 잠깁니다.</div>
          <button class="btn mt" type="submit" ${ended ? 'disabled' : ''}>기간 저장</button>
        </form>
      </section>
      <section class="stack">
        <div class="card">
          <div class="card-head"><h2>열기 / 닫기</h2></div>
          <div class="test"><div class="grow"><b class="small">신청 폼</b><div class="tiny muted">닫으면 신청자 화면에 ‘지금은 신청을 받지 않습니다’가 보입니다.</div></div><label class="switch"><input type="checkbox" data-change="toggleRound" data-k="formOpen" ${r.formOpen ? 'checked' : ''} ${ended ? 'disabled' : ''}><i></i></label></div>
          <div class="test"><div class="grow"><b class="small">리뷰</b><div class="tiny muted">닫으면 리뷰어는 읽기만 가능하고 댓글·점수 입력이 막힙니다.</div></div><label class="switch"><input type="checkbox" data-change="toggleRound" data-k="reviewOpen" ${r.reviewOpen ? 'checked' : ''} ${ended ? 'disabled' : ''}><i></i></label></div>
          <div class="row mt2"><a class="btn btn-ghost btn-sm" href="#/apply?role=applicant">신청자 화면 확인 →</a><a class="btn btn-ghost btn-sm" href="#/reviewer?role=reviewer">리뷰어 화면 확인 →</a></div>
        </div>
        <div class="card">
          <div class="card-head"><h2>라운드 종료</h2></div>
          ${ended ? `<p class="small">${fd(r.endedAt)}에 종료했습니다. 개인정보 파기 예정일은 <b>${fd(r.purgeAt)}</b>, 예고 메일은 ${fd(addDays(r.purgeAt, -7))}에 나갑니다.</p>
            <button class="btn mt" data-act="newRound">새 라운드 열기</button>`
            : `<p class="small muted">종료하면 신청 폼·리뷰가 모두 닫히고, 리뷰어 계정은 비활성화됩니다. 종료일로부터 6개월 뒤(${fd(addMonths(today(), 6))}) 개인정보 자동 파기가 예약됩니다.</p>
            <button class="btn btn-danger mt" data-act="endRound">라운드 종료</button>`}
        </div>
      </section>
    </div>
    <section class="card mt">
      <div class="card-head"><h2>전체 라운드</h2></div>
      <div class="table-wrap cardy"><table class="tbl stackable"><thead><tr><th>라운드</th><th>신청 기간</th><th>신청서</th><th>상태</th><th>개인정보 파기</th></tr></thead>
      <tbody>${S.rounds.slice().reverse().map(x => `<tr><td class="primary" data-label="라운드">${esc(x.name)}</td><td data-label="신청 기간">${fd(x.applyStart)} ~ ${fd(x.applyEnd)}</td><td data-label="신청서" class="num">${S.apps.filter(a => a.roundId === x.id).length}건</td>
        <td data-label="상태">${x.status === 'open' ? '<span class="badge ok">진행 중</span>' : '<span class="badge gray">종료</span>'}</td><td data-label="개인정보 파기">${x.purged ? '<span class="badge">파기 완료</span>' : x.purgeAt ? fd(x.purgeAt) + ' 예정' : '-'}</td></tr>`).join('')}</tbody></table></div>
    </section>`;
  }

  /* =========================================================
     운영진 — 계정 · 초대 코드
     ========================================================= */
  function viewAccounts() {
    const r = curRound();
    const codes = S.codes.filter(c => c.roundId === r.id).slice().reverse();
    const revs = S.reviewers.filter(x => x.roundId === r.id);
    const cst = { unused: '<span class="badge ok">미사용</span>', used: '<span class="badge">사용됨</span>', revoked: '<span class="badge gray">폐기</span>' };
    return `<div class="page-head"><div><div class="eyebrow">계정 관리</div><h1>운영진 · 리뷰어 · 초대 코드</h1><p>운영진은 모두 동등한 권한을 갖습니다. 리뷰어는 1인 1회용 초대 코드로만 가입하며, 라운드마다 활성/비활성을 정합니다.</p></div></div>
    <div class="split">
      <section class="card">
        <div class="card-head"><div><h2>리뷰어 초대 코드</h2><p>${esc(r.name)} 전용 · 한 번 쓰면 끝</p></div>
          <form data-form="codes" class="row"><select class="select" name="n" style="width:auto;padding:5px 8px;font-size:13px" aria-label="발급 수"><option>1</option><option selected>3</option><option>5</option><option>10</option></select><button class="btn btn-sm" type="submit">코드 발급</button></form></div>
        ${codes.length ? `<div class="table-wrap cardy"><table class="tbl stackable"><thead><tr><th>코드</th><th>상태</th><th>사용한 사람</th><th>발급일</th><th></th></tr></thead><tbody>
          ${codes.map(c => `<tr><td class="primary mono" data-label="코드">${esc(c.code)}</td><td data-label="상태">${cst[c.status]}</td><td data-label="사용한 사람">${c.usedBy ? esc(personName(c.usedBy)) : '-'}</td><td data-label="발급일">${fd(c.issuedAt)}</td>
          <td data-label="">${c.status === 'unused' ? `<button class="btn btn-ghost btn-sm" data-act="copyCode" data-v="${c.code}">복사</button><button class="btn btn-danger btn-sm" data-act="revokeCode" data-v="${c.code}">폐기</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`
          : emptyState('발급한 코드가 없습니다', '오른쪽 위에서 코드를 발급하세요.')}
      </section>
      <section class="card">
        <div class="card-head"><div><h2>리뷰어 계정</h2><p>비활성화하면 DB 권한으로 모든 신청서 조회가 막힙니다</p></div></div>
        ${revs.length ? revs.map(v => `<div class="test"><div class="avatar">${esc(initials(v.name))}</div><div class="grow"><b class="small">${esc(v.name)}</b><div class="tiny muted">가입 ${fd(v.joinedAt)} · 점수 ${S.scores.filter(s => s.reviewerId === v.id).length}건 · <span class="mono">${esc(v.code)}</span></div></div>
          <label class="switch tiny"><input type="checkbox" data-change="toggleRev" data-v="${v.id}" ${v.active ? 'checked' : ''}><i></i>${v.active ? '활성' : '비활성'}</label></div>`).join('') : emptyState('리뷰어가 없습니다', '초대 코드를 발급해 전달하세요.')}
      </section>
    </div>
    <section class="card mt">
      <div class="card-head"><div><h2>운영진</h2><p>4~6명 · 모두 동등 권한 (연락처·점수 열람, 결정, 메일 발송)</p></div></div>
      <div class="table-wrap cardy"><table class="tbl stackable"><thead><tr><th>이름</th><th>이메일</th><th>초대일</th><th>상태</th><th></th></tr></thead><tbody>
        ${S.admins.map(x => `<tr><td class="primary" data-label="이름">${esc(x.name)}${x.id === S.ui.adminId ? ' <span class="badge gray">나</span>' : ''}</td><td data-label="이메일" class="mono">${esc(x.email)}</td><td data-label="초대일">${fd(x.invitedAt)}</td>
          <td data-label="상태">${x.status === 'invited' ? '<span class="badge warn">초대 메일 발송됨</span>' : x.active ? '<span class="badge ok">활성</span>' : '<span class="badge gray">비활성</span>'}</td>
          <td data-label="">${x.id !== S.ui.adminId ? `<button class="btn btn-ghost btn-sm" data-act="toggleAdmin" data-v="${x.id}">${x.active ? '비활성화' : '활성화'}</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div>
      <form data-form="inviteAdmin" class="grid g3 mt" novalidate>
        <div class="field" data-f="name"><label class="label">이름</label><input class="input" name="name"><div class="err"></div></div>
        <div class="field" data-f="email" style="margin-top:0"><label class="label">이메일</label><input class="input" type="email" name="email" placeholder="name@example.test"><div class="err"></div></div>
        <div class="field" style="margin-top:0;display:flex;align-items:flex-end"><button class="btn btn-block" type="submit" ${S.admins.filter(x => x.active).length >= 6 ? 'disabled' : ''}>운영진 초대</button></div>
      </form>
      ${S.admins.filter(x => x.active).length >= 6 ? '<p class="tiny muted mt2">운영진은 최대 6명입니다.</p>' : ''}
    </section>`;
  }

  /* =========================================================
     운영진 — 열람 권한(RLS) 검증
     ========================================================= */
  function runTests() {
    const results = [];
    const t = (name, fn) => { try { const [ok, detail] = fn(); results.push({ name, ok, detail }); } catch (e) { results.push({ name, ok: false, detail: String(e) }); } };
    const rv = S.reviewers.find(x => x.roundId === S.currentRound && x.active) || {};
    const other = S.reviewers.find(x => x.roundId === S.currentRound && x.id !== rv.id) || {};
    const inactive = S.reviewers.find(x => x.roundId === S.currentRound && !x.active);
    const adm = S.admins.find(x => x.active);
    const rctx = ctxFor('reviewer', rv.id);
    t(`리뷰어(${rv.name})로 신청서를 조회하면 이메일·연락처 열이 없다`, () => { const rows = db.apps(rctx); const leak = rows.filter(a => 'email' in a || 'phone' in a); return [rows.length > 0 && leak.length === 0, `응답 ${rows.length}행 · 연락처 포함 ${leak.length}행 · 첫 행 키: ${rows[0] ? Object.keys(rows[0]).slice(0, 8).join(', ') + '…' : '-'}`]; });
    t(`리뷰어(${rv.name})로 점수를 조회하면 본인 점수만 온다`, () => { const rows = db.scores(rctx); const others = rows.filter(s => s.reviewerId !== rv.id); return [others.length === 0, `응답 ${rows.length}행 · 다른 사람 점수 ${others.length}행`]; });
    t(`리뷰어(${rv.name})가 다른 리뷰어(${other.name || '-'})의 점수를 바꾸려 하면 거부된다`, () => { const r = db.setScore(rctx, 'a01', other.id, 1, ''); return [!r.ok, r.ok ? '변경됨(실패)' : r.error]; });
    t('리뷰어가 신청서 한 건을 직접 열어도 연락처가 없다', () => { const a = db.app(rctx, 'a01') || db.apps(rctx)[0]; return [!!a && !a.email && !a.phone, a ? `email=${a.email === undefined ? '(없음)' : a.email} · phone=${a.phone === undefined ? '(없음)' : a.phone}` : '조회 불가']; });
    if (inactive) t(`비활성 리뷰어(${inactive.name})는 신청서를 한 건도 못 본다`, () => { const rows = db.apps(ctxFor('reviewer', inactive.id)); return [rows.length === 0, `응답 ${rows.length}행`]; });
    t('로그인하지 않은 사용자(신청자)는 신청서 목록·점수를 못 본다', () => { const a = db.apps(ctxFor('anon', null)), s = db.scores(ctxFor('anon', null)); return [a.length === 0 && s.length === 0, `신청서 ${a.length}행 · 점수 ${s.length}행`]; });
    t(`운영진(${adm.name})은 연락처와 전체 점수를 본다`, () => { const rows = db.apps(ctxFor('admin', adm.id)); const sc = db.scores(ctxFor('admin', adm.id)); return [rows.length > 0 && rows.every(a => a.email) && sc.length === S.scores.length, `신청서 ${rows.length}행(연락처 포함) · 점수 ${sc.length}행`]; });
    t('운영진도 리뷰어 이름으로 점수를 대신 입력할 수 없다', () => { const r = db.setScore(ctxFor('admin', adm.id), 'a01', rv.id, 10, ''); return [!r.ok, r.ok ? '입력됨(실패)' : r.error]; });
    return results;
  }
  let lastTests = null;
  function viewSecurity() {
    // ?run=1 로 열면 바로 테스트를 실행한 결과를 보여 준다(시연·QA용 바로가기)
    if (state.q.run === '1' && !lastTests) { lastTests = runTests(); lastTestsAt = now(); }
    const res = lastTests;
    const yes = '<span class="yes">✓ 전체</span>', no = '<span class="no">✕ 불가</span>', own = '<span class="own">본인 것만</span>';
    const rows = [
      ['신청 내용(프로젝트·PDF)', yes, yes, '<span class="own">수정 링크로 본인 것만</span>', no],
      ['신청자 연락처(이메일·전화)', yes, no, '<span class="own">수정 링크로 본인 것만</span>', no],
      ['하이라이트·댓글', yes, yes + ' <span class="tiny muted">(공동)</span>', no, no],
      ['리뷰어 점수', yes, own, no, no],
      ['결정·결과 메일', yes, no, '<span class="own">메일로 받음</span>', no],
      ['계정·초대 코드', yes, no, no, no]
    ];
    return `<div class="page-head"><div><div class="eyebrow">열람 권한</div><h1>연락처 · 점수 열람 제한</h1><p>화면에서 숨기는 것이 아니라, 데이터베이스가 요청한 사람을 보고 <b>처음부터 보낼 행과 열을 정합니다</b>(행 수준 보안). 오픈 전 아래 테스트를 통과해야 합니다.</p></div></div>
    <section class="card">
      <div class="card-head"><h2>누가 무엇을 볼 수 있나</h2></div>
      <div class="table-wrap cardy"><table class="tbl stackable"><thead><tr><th>데이터</th><th>운영진</th><th>리뷰어</th><th>신청자</th><th>비활성 리뷰어</th></tr></thead>
      <tbody>${rows.map(r => `<tr><td class="primary" data-label="데이터">${r[0]}</td><td data-label="운영진">${r[1]}</td><td data-label="리뷰어">${r[2]}</td><td data-label="신청자">${r[3]}</td><td data-label="비활성 리뷰어">${r[4]}</td></tr>`).join('')}</tbody></table></div>
    </section>
    <div class="split mt">
      <section class="card">
        <div class="card-head"><div><h2>권한 검증 테스트</h2><p>리뷰어 계정으로 연락처와 다른 사람 점수에 접근할 수 없음을 확인합니다</p></div><button class="btn" data-act="runTests">${IC.shield} 테스트 실행</button></div>
        ${res ? `<div class="notice ${res.every(x => x.ok) ? 'ok' : 'warn'}">${res.every(x => x.ok) ? IC.check : IC.x}<div class="grow small"><b>${res.filter(x => x.ok).length} / ${res.length} 통과</b> · ${esc(lastTestsAt)}</div></div>
          ${res.map(x => `<div class="test"><div class="res">${x.ok ? '<span class="badge ok">통과</span>' : '<span class="badge danger">실패</span>'}</div><div class="grow"><div class="small">${esc(x.name)}</div><div class="detail">${esc(x.detail)}</div></div></div>`).join('')}`
          : emptyState('아직 실행하지 않았습니다', '‘테스트 실행’을 누르면 실제 데이터로 8가지 접근을 시도합니다.', '', IC.shield)}
        <p class="tiny muted mt">결과는 납품 시 ‘권한 검증 테스트 결과’ 문서로 함께 전달합니다. 리뷰어를 비활성화하거나 새로 가입시킨 뒤 다시 실행해 보세요.</p>
      </section>
      <section class="card">
        <div class="card-head"><div><h2>정책 예시</h2><p>실제 구축 시 데이터베이스에 거는 규칙(개념 예시)</p></div></div>
<pre class="code"><span class="c">-- 신청서: 리뷰어는 연락처 열이 빠진 보기만 조회</span>
create view applications_for_review as
  select id, no, title, one_line, intent, plan, pdf_path
  from applications;

<span class="c">-- 원본 표(연락처 포함)는 운영진만</span>
create policy "admins read applications"
  on applications for select
  using ( is_active_admin(auth.uid()) );

<span class="c">-- 점수: 본인 행만 읽고 쓴다</span>
create policy "reviewer own scores"
  on scores for all
  using ( reviewer_id = auth.uid()
          and is_active_reviewer(auth.uid(), round_id) )
  with check ( reviewer_id = auth.uid() );

<span class="c">-- 운영진은 전체 점수 읽기(집계)</span>
create policy "admins read scores"
  on scores for select
  using ( is_active_admin(auth.uid()) );</pre>
      </section>
    </div>`;
  }
  let lastTestsAt = '';

  /* =========================================================
     운영진 — 개인정보 자동 파기
     ========================================================= */
  function viewPrivacy() {
    const list = S.rounds.filter(r => r.status === 'ended');
    return `<div class="page-head"><div><div class="eyebrow">개인정보 자동 파기</div><h1>라운드 종료 6개월 후 자동 삭제</h1><p>신청자 개인정보·PDF·리뷰 기록(하이라이트·댓글·점수)을 매일 새벽 자동 작업이 확인해 삭제합니다. 삭제 7일 전에는 신청자에게 예고 메일이 나갑니다.</p></div></div>
    <div class="grid g3">
      <div class="card stat"><div class="k">1. 라운드 종료</div><p class="small mt2">운영진이 ‘라운드 종료’를 누른 날이 기준일입니다.</p></div>
      <div class="card stat"><div class="k">2. 파기 7일 전</div><p class="small mt2">신청자 전원에게 한/영 예고 메일을 자동 발송합니다.</p></div>
      <div class="card stat"><div class="k">3. 종료 + 6개월</div><p class="small mt2">개인정보·PDF 파일·리뷰 기록을 삭제하고 파기 기록만 남깁니다.</p></div>
    </div>
    <section class="card mt">
      <div class="card-head"><h2>파기 일정</h2></div>
      ${list.length ? `<div class="table-wrap cardy"><table class="tbl stackable"><thead><tr><th>라운드</th><th>종료일</th><th>예고 메일</th><th>파기 예정일</th><th>남은 데이터</th><th></th></tr></thead><tbody>
        ${list.map(r => { const apps = S.apps.filter(a => a.roundId === r.id); const ids = apps.map(a => a.id); const hl = S.highlights.filter(h => ids.includes(h.appId)).length; const sc = S.scores.filter(s => ids.includes(s.appId)).length;
          const dleft = Math.round((parseD(r.purgeAt) - parseD(today())) / 86400000);
          return `<tr><td class="primary" data-label="라운드">${esc(r.name)}</td><td data-label="종료일">${fd(r.endedAt)}</td>
          <td data-label="예고 메일">${r.noticeSentAt ? `<span class="badge ok">${fd(r.noticeSentAt)} 발송</span>` : `${fd(addDays(r.purgeAt, -7))} 예정`}</td>
          <td data-label="파기 예정일">${r.purged ? '<span class="badge">파기 완료</span>' : `${fd(r.purgeAt)} <span class="badge ${dleft <= 7 ? 'danger' : 'gray'}">${dleft >= 0 ? 'D-' + dleft : '기한 지남'}</span>`}</td>
          <td data-label="남은 데이터">신청 ${apps.length} · PDF ${apps.length} · 하이라이트 ${hl} · 점수 ${sc}</td>
          <td data-label="">${!r.purged ? `<button class="btn btn-danger btn-sm" data-act="purge" data-v="${r.id}">지금 파기(시연)</button>` : ''}</td></tr>`; }).join('')}
      </tbody></table></div>` : emptyState('종료된 라운드가 없습니다', '라운드를 종료하면 파기 일정이 여기에 잡힙니다.')}
      <p class="tiny muted mt2">‘지금 파기(시연)’는 예정일이 된 것처럼 자동 작업을 바로 실행합니다. 실제 운영에서는 버튼 없이 자동으로 돕니다.</p>
    </section>
    <section class="card mt">
      <div class="card-head"><h2>파기 기록</h2><p class="tiny muted">무엇을 언제 지웠는지만 남깁니다(개인정보 없음)</p></div>
      ${S.purgeLog.length ? S.purgeLog.map(l => `<div class="test"><div class="res"><span class="badge">완료</span></div><div class="grow small">${esc(l.at)} · ${esc(l.round)} — 신청 ${l.apps}건, PDF ${l.apps}개, 하이라이트 ${l.hl}개, 댓글 ${l.cm}개, 점수 ${l.sc}개 삭제</div></div>`).join('') : '<p class="small muted">아직 파기 기록이 없습니다.</p>'}
    </section>`;
  }

  /* =========================================================
     운영진 — 일정 겹침 타임라인 (2차)
     ========================================================= */
  function viewTimeline() {
    const apps = S.apps.filter(a => a.roundId === S.currentRound && a.dates[0]);
    const range = a => { const s = a.dates[0]; return [s, addDays(s, TYPES[a.type].days - 1)]; };
    const over = {};
    apps.forEach(a => { const [s1, e1] = range(a); over[a.id] = apps.filter(b => b.id !== a.id && (() => { const [s2, e2] = range(b); return s1 <= e2 && s2 <= e1; })()); });
    const start = parseD(RENTAL_MIN), end = parseD(addDays(RENTAL_MAX, 14));
    const total = (end - start) / 86400000;
    const pos = d => ((parseD(d) - start) / 86400000) / total * 100;
    const weeks = []; for (let d = new Date(start); d < end; d.setDate(d.getDate() + 7)) weeks.push(isoD(d));
    const sorted = apps.slice().sort((a, b) => a.dates[0].localeCompare(b.dates[0]));
    const nOver = apps.filter(a => over[a.id].length).length;
    return `<div class="page-head"><div><div class="eyebrow">일정 겹침 타임라인 ${p2}</div><h1>1순위 일정 겹침</h1><p>각 신청서의 1순위 기간을 한 줄에 놓고, 서로 겹치는 신청서를 빗금으로 표시합니다. 확정된 일정은 검게 채워집니다.</p></div>
      <span class="badge ${nOver ? 'danger' : 'ok'}">겹치는 신청서 ${nOver}건</span></div>
    <div class="notice">${IC.doc}<div class="grow small">2차 범위 기능의 미리보기입니다. 1차에서는 신청서 목록의 ‘1순위’ 열로 확인합니다.</div></div>
    <section class="card" style="overflow-x:auto">
      <div style="min-width:640px" class="tl">
        <div class="tl-axis" style="grid-template-columns:repeat(${weeks.length},1fr)">${weeks.map(w => `<div>${fd(w).slice(5)}</div>`).join('')}</div>
        ${sorted.map(a => { const [s, e] = range(a); const o = over[a.id]; const conf = a.decision === 'selected' && a.confirmStart;
          return `<div class="tl-row"><div class="lab"><a href="#/admin/app/${a.id}" style="text-decoration:none">${esc(a.title)}</a><small>${typeLabel(a.type)} · ${fd(s).slice(5)}${o.length ? ` · ${o.length}건과 겹침` : ''}</small></div>
          <div class="tl-track"><div class="tl-bar ${o.length ? 'over' : ''}" style="left:${pos(s)}%;width:${Math.max(0.6, pos(addDays(e, 1)) - pos(s))}%" title="${esc(a.title)} ${fd(s)} ~ ${fd(e)}${o.length ? ' / 겹침: ' + o.map(x => x.title).join(', ') : ''}">${TYPES[a.type].days > 3 ? esc(a.title) : ''}</div>
          ${conf ? `<div class="tl-bar confirmed" style="top:30px;height:5px;left:${pos(a.confirmStart)}%;width:${Math.max(0.6, pos(addDays(a.confirmEnd || a.confirmStart, 1)) - pos(a.confirmStart))}%" title="확정 ${fd(a.confirmStart)} ~ ${fd(a.confirmEnd)}"></div>` : ''}</div></div>`; }).join('')}
      </div>
    </section>
    <div class="row mt small muted"><span class="tl-bar" style="position:static;width:24px;display:inline-block"></span> 1순위 기간 <span class="tl-bar over" style="position:static;width:24px;display:inline-block;margin-left:12px"></span> 다른 신청과 겹침 <span class="tl-bar confirmed" style="position:static;width:24px;height:5px;display:inline-block;margin-left:12px"></span> 확정 일정</div>`;
  }

  /* =========================================================
     이벤트
     ========================================================= */
  const ACTS = {
    reset() { if (confirm('모든 입력을 지우고 처음 시드 데이터로 되돌릴까요?')) { lastTests = null; state.review = { appId: null, active: null, pending: null, showHl: true, score: null }; resetDemo(); } },
    lang(el) { S.ui.lang = el.dataset.v; save(); render(); },
    q(el, ev) { ev.preventDefault(); setQuery({ [el.dataset.k]: el.dataset.v }); },
    fillSample() { fillSample(); },
    pdfOpen() { $('#pdfInput').click(); },
    pdfSample() { setPdf({ name: S.ui.lang === 'en' ? 'application_demo.pdf' : '대관신청서_시연용.pdf', size: 1843200 }); toast(S.ui.lang === 'en' ? 'Demo PDF attached' : '시연용 PDF를 첨부했습니다'); },
    useCode(el) { const f = $('form[data-form="join"]'); f.elements.code.value = el.dataset.v; f.elements.name.focus(); },
    startHl() {
      const fab = $('#hlFab'); const info = fab._info; if (!info) return;
      state.review.pending = info; state.review.active = null;
      window.getSelection().removeAllRanges(); hideFab();
      if (state.q.tab === 'score') setQuery({ tab: '' }); else render();
      const pb = $('#panelBody'); if (pb) pb.scrollTop = 0;
      if (window.innerWidth <= 860) { const p = $('.panel'); if (p) p.scrollIntoView({ behavior: 'smooth' }); }
    },
    cancelHl() { state.review.pending = null; render(); },
    focusHl(el, ev) {
      if (ev.target.closest('form, button, input')) return;
      state.review.active = el.dataset.v; state.review.scrollDoc = true; render();
    },
    openHl(el) { state.review.active = el.dataset.v; state.review.appId = appById(S.highlights.find(h => h.id === el.dataset.v).appId).id; state.review.scrollDoc = true; },
    delCmt(el) {
      const c = S.comments.find(x => x.id === el.dataset.v); if (!c || c.author !== ctxNow().uid) return;
      if (!confirm('이 댓글을 삭제할까요?')) return;
      S.comments = S.comments.filter(x => x.id !== c.id);
      if (!S.comments.some(x => x.hlId === c.hlId)) { S.highlights = S.highlights.filter(h => h.id !== c.hlId); state.review.active = null; }
      save(); toast('댓글을 삭제했습니다'); render();
    },
    pickScore(el) { state.review.score = +el.dataset.v; $$('.score-grid button').forEach(b => { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); }); const sb = $('form[data-form="score"] button[type="submit"]'); if (sb) sb.disabled = false; },
    csv() { exportCSV(); },
    bulkSend() {
      const apps = db.apps(ctxNow()).filter(a => a.decision !== 'pending' && (!a.mailSentAt || a.mailDecision !== a.decision));
      if (!apps.length) return;
      if (!confirm(`결정이 끝난 ${apps.length}건에 결과 메일을 보낼까요?\n각 신청서의 결정·언어에 맞는 템플릿이 적용됩니다.`)) return;
      apps.forEach(x => sendResult(appById(x.id)));
      save(); toast(`결과 메일 ${apps.length}건을 보냈습니다`); render();
    },
    sendOne(el) {
      const a = appById(el.dataset.id);
      if (!confirm(`${a.name} 님에게 「${DEC[a.decision].ko}」 결과 메일을 보낼까요?`)) return;
      sendResult(a, el.dataset.lang); save(); toast('결과 메일을 보냈습니다'); render();
    },
    usePref(el) { const f = $('form[data-form="decide"]'); f.elements.confirmStart.value = el.dataset.v; f.elements.confirmEnd.value = addDays(el.dataset.v, +el.dataset.days - 1); },
    insVar(el) {
      const ta = $('#tplBody'); if (!ta) return;
      const s = ta.selectionStart, e = ta.selectionEnd;
      ta.value = ta.value.slice(0, s) + el.dataset.v + ta.value.slice(e);
      ta.focus(); ta.selectionStart = ta.selectionEnd = s + el.dataset.v.length;
    },
    endRound() {
      const r = curRound();
      if (!confirm(`「${r.name}」을 종료할까요?\n신청 폼·리뷰가 닫히고 리뷰어 계정이 비활성화됩니다. 6개월 뒤 개인정보가 자동 파기됩니다.`)) return;
      r.status = 'ended'; r.endedAt = today(); r.purgeAt = addMonths(today(), 6); r.formOpen = false; r.reviewOpen = false;
      S.reviewers.filter(v => v.roundId === r.id).forEach(v => { v.active = false; });
      save(); toast('라운드를 종료했습니다. 파기 일정이 예약되었습니다'); render();
    },
    newRound() {
      const id = rid('r'); const s = today();
      S.rounds.push({ id, name: '새 대관 라운드', applyStart: s, applyEnd: addDays(s, 30), reviewStart: addDays(s, 7), reviewEnd: addDays(s, 45), formOpen: false, reviewOpen: false, status: 'open', endedAt: null, purgeAt: null, noticeSentAt: null, purged: false });
      S.currentRound = id; save(); toast('새 라운드를 만들었습니다. 기간을 정하고 신청 폼을 열어 주세요'); render();
    },
    copyCode(el) { const c = el.dataset.v; if (navigator.clipboard) navigator.clipboard.writeText(c).catch(() => {}); toast(`${c} 를 복사했습니다`); },
    revokeCode(el) { const c = S.codes.find(x => x.code === el.dataset.v); if (!c || !confirm(`${c.code} 를 폐기할까요? 이 코드로는 가입할 수 없게 됩니다.`)) return; c.status = 'revoked'; save(); toast('코드를 폐기했습니다'); render(); },
    toggleAdmin(el) { const a = admin(el.dataset.v); if (!a.active && S.admins.filter(x => x.active).length >= 6) return toast('운영진은 최대 6명입니다', true); a.active = !a.active; if (a.status === 'invited' && a.active) a.status = 'active'; if (!a.active) a.status = 'inactive'; else a.status = 'active'; save(); toast(`${a.name} 님을 ${a.active ? '활성화' : '비활성화'}했습니다`); render(); },
    runTests() { lastTests = runTests(); lastTestsAt = now(); render(); toast(`${lastTests.filter(x => x.ok).length}/${lastTests.length} 통과`, !lastTests.every(x => x.ok)); },
    purge(el) {
      const r = roundOf(el.dataset.v);
      if (!confirm(`「${r.name}」의 신청자 개인정보·PDF·리뷰 기록을 삭제합니다. 되돌릴 수 없습니다(데모 초기화로만 복구). 진행할까요?`)) return;
      const ids = S.apps.filter(a => a.roundId === r.id).map(a => a.id);
      const hlIds = S.highlights.filter(h => ids.includes(h.appId)).map(h => h.id);
      const log = { at: now(), round: r.name, apps: ids.length, hl: hlIds.length, cm: S.comments.filter(c => hlIds.includes(c.hlId)).length, sc: S.scores.filter(s => ids.includes(s.appId)).length };
      S.comments = S.comments.filter(c => !hlIds.includes(c.hlId));
      S.highlights = S.highlights.filter(h => !ids.includes(h.appId));
      S.scores = S.scores.filter(s => !ids.includes(s.appId));
      S.apps = S.apps.filter(a => !ids.includes(a.id));
      S.outbox = S.outbox.filter(m => !ids.includes(m.appId)); // 발송 기록 속 개인정보도 함께 삭제
      r.purged = true; S.purgeLog.unshift(log); save();
      toast(`${ids.length}건의 신청 정보를 파기했습니다`); render();
    }
  };

  const CHANGES = {
    asReviewer(el) { S.ui.reviewerId = el.value; state.review.score = null; save(); toast(`${reviewer(el.value).name} 님으로 보는 중`); render(); },
    q(el) { setQuery({ [el.dataset.k]: el.value }); },
    pdfPick(el) {
      const f = el.files && el.files[0]; if (!f) return;
      const t = L(); const w = $('[data-f="pdf"]');
      const fail = m => { w.classList.add('invalid'); $('.err', w).textContent = m; toast(m, true); el.value = ''; };
      if (!(f.type === 'application/pdf' || /\.pdf$/i.test(f.name))) return fail(t.pdfType);
      if (f.size > 20 * 1024 * 1024) return fail(t.pdfSize);
      setPdf({ name: f.name, size: f.size });
    },
    toggleHl(el) { state.review.showHl = el.checked; $('.viewer').classList.toggle('hide-hl', !el.checked); },
    decPick(el) { const show = el.value === 'selected' || el.value === 'adjust'; $('#dateBox').classList.toggle('hide', !show); $('#prefFill').classList.toggle('hide', !show); },
    toggleRound(el) { const r = curRound(); r[el.dataset.k] = el.checked; save(); toast(`${el.dataset.k === 'formOpen' ? '신청 폼' : '리뷰'}을 ${el.checked ? '열었습니다' : '닫았습니다'}`); render(); },
    toggleRev(el) { const v = reviewer(el.dataset.v); v.active = el.checked; save(); toast(`${v.name} 님을 ${v.active ? '활성화' : '비활성화'}했습니다`); render(); }
  };

  const FORMS = {
    apply: submitApply,
    join: submitJoin,
    newHl(f) {
      const text = f.elements.text.value.trim(); const p = state.review.pending; const ctx = ctxNow();
      if (!text) { f.elements.text.focus(); return toast('댓글을 적어 주세요', true); }
      if (!p) return;
      if (ctx.role === 'reviewer' && (!reviewerOk(ctx) || !curRound().reviewOpen)) return toast('지금은 댓글을 남길 수 없습니다', true);
      const id = rid('h');
      S.highlights.push({ id, appId: state.review.appId, page: p.page, para: p.para, quote: p.quote, start: p.start, end: p.end, by: ctx.uid, at: now() });
      S.comments.push({ id: rid('c'), hlId: id, author: ctx.uid, text, at: now() });
      state.review.pending = null; state.review.active = id; state.review.scrollPanel = true; save();
      toast('하이라이트와 댓글을 남겼습니다'); render();
    },
    reply(f) {
      const text = f.elements.text.value.trim(); const ctx = ctxNow();
      if (!text) return;
      if (ctx.role === 'reviewer' && (!reviewerOk(ctx) || !curRound().reviewOpen)) return toast('지금은 답글을 남길 수 없습니다', true);
      S.comments.push({ id: rid('c'), hlId: f.dataset.hl, author: ctx.uid, text, at: now() });
      state.review.active = f.dataset.hl; state.review.scrollPanel = true; save(); toast('답글을 남겼습니다'); render();
    },
    score(f) {
      const ctx = ctxNow(); const mine = db.scores(ctx, state.review.appId)[0];
      const v = state.review.score != null ? state.review.score : (mine && mine.score);
      const res = db.setScore(ctx, state.review.appId, ctx.uid, v, f.elements.memo.value.trim());
      if (!res.ok) return toast(res.error, true);
      state.review.score = null; toast(`${v}점을 저장했습니다`); render();
    },
    decide(f) {
      const a = appById(f.dataset.id);
      const d = (new FormData(f).get('decision')) || 'pending';
      const cs = f.elements.confirmStart.value, ce = f.elements.confirmEnd.value;
      if ((d === 'selected' || d === 'adjust') && !cs) return toast('확정(제안) 일정 시작일을 넣어 주세요', true);
      if (cs && ce && ce < cs) return toast('종료일이 시작일보다 빠릅니다', true);
      a.decision = d; a.confirmStart = (d === 'selected' || d === 'adjust') ? cs : ''; a.confirmEnd = (d === 'selected' || d === 'adjust') ? (ce || cs) : '';
      a.note = f.elements.note.value.trim(); a.decidedBy = S.ui.adminId; a.decidedAt = now();
      save(); toast(`「${DEC[d].ko}」으로 저장했습니다${d !== 'pending' ? ' — 아래에서 결과 메일을 확인하세요' : ''}`); render();
    },
    tpl(f) { const t = S.templates[f.dataset.k][f.dataset.l]; t.subject = f.elements.subject.value; t.body = f.elements.body.value; save(); toast('템플릿을 저장했습니다'); render(); },
    round(f) {
      const r = curRound(); const v = k => f.elements[k].value;
      if (v('applyEnd') < v('applyStart') || v('reviewEnd') < v('reviewStart')) return toast('마감일이 시작일보다 빠릅니다', true);
      if (!v('name').trim()) return toast('라운드 이름을 입력해 주세요', true);
      ['applyStart', 'applyEnd', 'reviewStart', 'reviewEnd'].forEach(k => { r[k] = v(k); }); r.name = v('name').trim();
      save(); toast('라운드 기간을 저장했습니다'); render();
    },
    codes(f) {
      const n = +f.elements.n.value; const made = [];
      const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; const pick = k => Array.from({ length: k }, () => ch[Math.floor(Math.random() * ch.length)]).join('');
      for (let i = 0; i < n; i++) { let c; do { c = `FR-${pick(4)}-${pick(2)}`; } while (S.codes.some(x => x.code === c)); S.codes.push({ code: c, roundId: S.currentRound, status: 'unused', usedBy: null, issuedAt: today() }); made.push(c); }
      save(); toast(`초대 코드 ${n}개를 발급했습니다`); render();
    },
    inviteAdmin(f) {
      const name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
      const set = (k, m) => { const el = $(`[data-f="${k}"]`, f); el.classList.toggle('invalid', !!m); $('.err', el).textContent = m || ''; };
      set('name'); set('email');
      let bad = false;
      if (!name) { set('name', '이름을 입력해 주세요'); bad = true; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { set('email', '이메일 형식을 확인해 주세요'); bad = true; }
      else if (S.admins.some(x => x.email === email)) { set('email', '이미 초대한 주소입니다'); bad = true; }
      if (bad) return;
      S.admins.push({ id: rid('s'), name, email, active: true, invitedAt: today(), status: 'invited' });
      S.outbox.unshift({ id: rid('m'), appId: null, kind: 'receipt', to: name, subject: '[운영진 초대] 대관 심사 플랫폼에 초대되었습니다', body: `${name} 님, 운영진으로 초대되었습니다. 링크를 눌러 비밀번호를 정하면 바로 사용할 수 있습니다.`, at: now(), by: S.ui.adminId });
      save(); toast(`${name} 님에게 초대 메일을 보냈습니다`); render();
    }
  };

  document.addEventListener('click', ev => {
    const tr = ev.target.closest('tr[data-href]');
    if (tr && !ev.target.closest('a,button,input,select')) { go(tr.dataset.href); return; }
    const el = ev.target.closest('[data-act]');
    if (!el) return;
    const fn = ACTS[el.dataset.act]; if (fn) fn(el, ev);
  });
  document.addEventListener('change', ev => { const el = ev.target.closest('[data-change]'); if (el && CHANGES[el.dataset.change]) CHANGES[el.dataset.change](el, ev); });
  document.addEventListener('submit', ev => { const f = ev.target.closest('form[data-form]'); if (!f) return; ev.preventDefault(); const fn = FORMS[f.dataset.form]; if (fn) fn(f); });
  document.addEventListener('selectionchange', () => { clearTimeout(selTimer); selTimer = setTimeout(onSelection, 220); });
  document.addEventListener('mousedown', ev => { if (!ev.target.closest('#hlFab') && !ev.target.closest('.pages')) hideFab(); });
  // 하이라이트(노란 표시) 클릭 → 해당 대화로
  document.addEventListener('click', ev => {
    const mk = ev.target.closest('mark.hl'); if (!mk) return;
    const sel = window.getSelection(); if (sel && !sel.isCollapsed) return;
    state.review.active = mk.dataset.hl; state.review.pending = null; state.review.scrollPanel = true;
    if (state.q.tab === 'score') setQuery({ tab: '' }); else render();
  });
  window.addEventListener('hashchange', () => { window.scrollTo(0, 0); render(); });
  window.addEventListener('resize', () => document.documentElement.style.setProperty('--top-h', $('.topbar').offsetHeight + 'px'));
  window.addEventListener('storage', e => { if (e.key === KEY) { load(); render(); } });

  load();
  render();
})();
