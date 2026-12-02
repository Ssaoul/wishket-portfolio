/* 서가온 학술 라이브러리 — 리디자인 제안용 정적 프로토타입 */
(() => {
  'use strict';

  const D = window.SEED;
  const KEY = 'seogaon-demo-v2';
  const PAGE_SIZE = 5;
  const TYPE_LABEL = { paper: '논문', journal: '간행물', book: '도서' };
  const ACCESS_LABEL = { free: '무료 원문', sub: '구독 기관 열람', preview: '미리보기 제공' };
  const STATUSES = ['접수', '반영 예정', '반영 완료'];
  const SCREENS = [
    ['#/', '메인(검색)', '#/'],
    ['#/search', '검색 결과', '#/search?q=학습'],
    ['#/paper', '논문 상세', '#/paper/p1'],
    ['#/journal', '간행물 상세', '#/journal/j1'],
    ['#/book', '도서 상세', '#/book/b1'],
    ['#/library', '내 서재', '#/library'],
    ['#/subjects', '주제별 탐색', '#/subjects'],
    ['#/system', '디자인 시스템', '#/system']
  ];
  const REQS = [
    ['상단 네비게이션(GNB): 기존 메뉴 구성 기준 레이아웃', '#/', '모든 화면 상단'],
    ['하단 푸터: 전 화면 공통 푸터', '#/', '모든 화면 하단'],
    ['검색창: 검색어 입력 영역', '#/', '메인 · 상단 검색 띠'],
    ['검색어 자동완성: 입력 중 검색어 후보 목록 표시', '#/?ac=학습', '메인 검색창 · 후보 목록 펼침(방향키 선택)'],
    ['메인(검색): 검색 진입 메인 화면', '#/', '메인'],
    ['검색 결과 목록: 결과별 서지 정보(제목, 저자, 발행 정보, 키워드) 표시', '#/search?q=학습', '검색 결과'],
    ['검색 결과 필터: 결과 좁히기 필터 영역', '#/search?q=학습', '검색 결과 왼쪽(모바일: 필터 버튼)'],
    ['페이지네이션: 검색 결과 목록 페이지 이동', '#/search', '검색 결과 아래'],
    ['검색 결과 0건: 결과 없음 화면', '#/search?q=양자중력', '결과 없음'],
    ['서지 정보 우선순위·여백·시각적 강약 설계', '#/search?q=학습&hier=1', '검색 결과 · 정보 강약 보기'],
    ['상세 공통 템플릿: 논문·간행물·도서 상세에 공통 적용하는 화면 구조 1종', '#/paper/p1?anatomy=1', '상세 · 템플릿 구조 보기'],
    ['논문 상세: 공통 템플릿 기반 논문 유형 변형', '#/paper/p1', '논문 상세'],
    ['간행물 상세: 공통 템플릿 기반 간행물 유형 변형', '#/journal/j1', '간행물 상세'],
    ['도서 상세: 공통 템플릿 기반 도서 유형 변형', '#/book/b1', '도서 상세'],
    ['스타일 규칙: 색, 글꼴, 그리드 정의 (기존 브랜드 컬러 기준)', '#/system', '스타일 가이드'],
    ['컴포넌트: 버튼, 카드, 표, 입력폼, 필터, 페이지네이션 정리', '#/system?tab=components', '컴포넌트'],
    ['5개 화면 PC·모바일 반응형 시안', '#/paper/p1', '상단 [모바일 390] 버튼 · 모든 화면'],
    ['시안 2종 제시 후 1종 선정, 선정안 수정 2회', '#/review?role=reviewer', '시안 검토']
  ];

  /* ---------- 데이터 ---------- */
  const ALL = [
    ...D.papers.map(p => ({ ...p, type: 'paper' })),
    ...D.journals.map(j => ({ ...j, type: 'journal', year: j.issues[0].year, month: j.issues[0].month, authors: [] })),
    ...D.books.map(b => ({ ...b, type: 'book' }))
  ];
  const BY_ID = Object.fromEntries(ALL.map(x => [x.id, x]));

  /* ---------- 상태 ---------- */
  const clone = o => JSON.parse(JSON.stringify(o));
  function seedState() {
    return {
      v: 1, role: 'reader', variant: 'A', device: 'pc', dense: false, guideOpen: null, // null = PC 펼침 · 모바일 접힘
      library: clone(D.seedLibrary), recent: [...D.seedRecent], viewed: [...D.seedViewed],
      feedback: clone(D.seedFeedback), selected: null, rounds: 1, seq: 100
    };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) return Object.assign(seedState(), s);
    } catch (e) { /* 손상된 값은 시드로 */ }
    return seedState();
  }
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장 불가 환경 */ } };

  /* ---------- 유틸 ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = n => Number(n || 0).toLocaleString('ko-KR');
  const pad = n => String(n).padStart(2, '0');
  const ym = x => `${x.year}.${pad(x.month)}`;
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const names = x => (x.authors || []).map(a => a.name).join(' · ');
  const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function hl(text, tokens) {
    let out = esc(text);
    const t = (tokens || []).filter(Boolean).map(k => reEsc(esc(k)));
    if (!t.length) return out;
    return out.replace(new RegExp(`(${t.join('|')})`, 'gi'), '<mark>$1</mark>');
  }
  const csv = v => (v ? String(v).split(',').filter(Boolean) : []);
  // 실제 좁은 화면이거나 상단 '모바일 390' 미리보기일 때
  const isNarrow = () => S.device === 'mobile' || window.innerWidth < 640;
  const guideOpen = () => (S.guideOpen === null || S.guideOpen === undefined ? (!isNarrow() || S.role === 'reviewer') : S.guideOpen);

  const I = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    chevL: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
    chevR: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
    chevD: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    mark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/></svg>',
    quote: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 18h5v-6H7c0-2 1-3 3-3V6c-4 0-5 3-5 6zM14 18h5v-6h-3c0-2 1-3 3-3V6c-4 0-5 3-5 6z"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8 13h8M8 17h6"/></svg>',
    filter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    more: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/></svg>',
    msg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
    book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/></svg>',
    logo: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="3" y="5" width="6" height="22" rx="1"/><rect x="11" y="5" width="6" height="22" rx="1"/><path d="m20 7 5-1.5 4 20.5-5 1.5z"/></svg>'
  };

  /* ---------- 라우터 ---------- */
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/';
    const i = h.indexOf('?');
    const path = (i < 0 ? h : h.slice(0, i)) || '/';
    const params = Object.fromEntries(new URLSearchParams(i < 0 ? '' : h.slice(i + 1)));
    return { path, params, parts: path.split('/').filter(Boolean) };
  }
  function href(path, params = {}) {
    const q = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '' && v !== false) q.set(k, v); });
    const s = q.toString();
    return '#' + path + (s ? '?' + s : '');
  }
  const go = (path, params) => { location.hash = href(path, params); };

  function screenOf(r) {
    const k = r.parts.length ? '#/' + r.parts[0] : '#/';
    const s = SCREENS.find(x => x[0] === k);
    return s ? { key: s[0], name: s[1] } : { key: k, name: k === '#/review' ? '시안 검토' : '기타' };
  }

  /* ---------- 검색 ---------- */
  const tokensOf = q => String(q || '').toLowerCase().split(/\s+/).filter(Boolean);
  function fields(x) {
    return {
      t: (x.title + ' ' + (x.subtitle || '')).toLowerCase(),
      a: (names(x) + ' ' + (x.society || '')).toLowerCase(),
      k: (x.keywords || []).join(' ').toLowerCase(),
      ab: (x.abstract || x.desc || '').toLowerCase(),
      j: (x.type === 'paper' ? BY_ID[x.journal].title : (x.publisher || x.en || '')).toLowerCase()
    };
  }
  function score(x, tokens, f) {
    if (!tokens.length) return 1;
    const F = fields(x);
    let s = 0;
    for (const tk of tokens) {
      if (f === 'title') { if (!F.t.includes(tk)) return 0; s += 3; continue; }
      if (f === 'author') { if (!F.a.includes(tk)) return 0; s += 3; continue; }
      if (f === 'keyword') { if (!F.k.includes(tk)) return 0; s += 3; continue; }
      let hit = 0;
      if (F.t.includes(tk)) hit += 3;
      if (F.k.includes(tk)) hit += 2;
      if (F.a.includes(tk)) hit += 2;
      if (F.ab.includes(tk) || F.j.includes(tk)) hit += 1;
      if (!hit) return 0;
      s += hit;
    }
    return s;
  }
  const yearBucket = y => (y >= 2024 ? String(y) : 'older');
  const YEAR_OPTS = [['2026', '2026년'], ['2025', '2025년'], ['2024', '2024년'], ['older', '2023년 이전']];

  function searchState(p) {
    return {
      q: p.q || '', f: p.f || 'all', type: csv(p.type), subj: csv(p.subj), year: csv(p.year),
      free: p.free === '1', sort: p.sort || 'rel', page: Math.max(1, parseInt(p.page, 10) || 1), hier: p.hier === '1'
    };
  }
  function searchParams(st, over = {}) {
    const s = { ...st, page: 1, ...over };
    return {
      q: s.q, f: s.f !== 'all' ? s.f : '', type: s.type.join(','), subj: s.subj.join(','), year: s.year.join(','),
      free: s.free ? '1' : '', sort: s.sort !== 'rel' ? s.sort : '', page: s.page > 1 ? s.page : '', hier: s.hier ? '1' : ''
    };
  }
  function runSearch(st) {
    const tokens = tokensOf(st.q);
    const matched = ALL.map(x => ({ x, s: score(x, tokens, st.f) })).filter(o => o.s > 0);
    // 필터 건수는 '다른 그룹의 필터를 적용한 뒤 남은 결과' 기준으로 센다 (같은 그룹 안에서는 OR)
    const pass = {
      type: x => !st.type.length || st.type.includes(x.type),
      subj: x => !st.subj.length || st.subj.includes(x.subject),
      year: x => !st.year.length || st.year.includes(yearBucket(x.year)),
      free: x => !st.free || x.access === 'free'
    };
    const passExcept = (x, k) => Object.keys(pass).every(g => g === k || pass[g](x));
    const facets = { type: {}, subj: {}, year: {}, free: 0 };
    matched.forEach(({ x }) => {
      if (passExcept(x, 'type')) facets.type[x.type] = (facets.type[x.type] || 0) + 1;
      if (passExcept(x, 'subj')) facets.subj[x.subject] = (facets.subj[x.subject] || 0) + 1;
      if (passExcept(x, 'year')) { const yb = yearBucket(x.year); facets.year[yb] = (facets.year[yb] || 0) + 1; }
      if (passExcept(x, 'free') && x.access === 'free') facets.free++;
    });
    let list = matched.filter(({ x }) => passExcept(x, null));
    const dateKey = x => x.year * 100 + x.month;
    if (st.sort === 'new') list.sort((a, b) => dateKey(b.x) - dateKey(a.x));
    else if (st.sort === 'cite') list.sort((a, b) => (b.x.cites || 0) - (a.x.cites || 0) || (b.x.views || 0) - (a.x.views || 0));
    else list.sort((a, b) => b.s - a.s || dateKey(b.x) - dateKey(a.x));
    return { tokens, matched, list: list.map(o => o.x), facets };
  }
  const activeFilterCount = st => st.type.length + st.subj.length + st.year.length + (st.free ? 1 : 0);

  function suggest(v) {
    const out = [];
    if (!v) {
      S.recent.slice(0, 5).forEach(t => out.push({ kind: 'query', text: t, group: '최근 검색어', recent: true }));
      D.popular.forEach(t => out.push({ kind: 'query', text: t, group: '인기 검색어' }));
      return out;
    }
    const lv = v.toLowerCase();
    const seen = new Set();
    const kw = [];
    ALL.forEach(x => (x.keywords || []).forEach(k => { if (k.toLowerCase().includes(lv) && !seen.has(k)) { seen.add(k); kw.push(k); } }));
    kw.slice(0, 5).forEach(t => out.push({ kind: 'query', text: t, group: '검색어 추천' }));
    const au = new Set();
    ALL.forEach(x => (x.authors || []).forEach(a => { if (a.name.includes(v)) au.add(a.name); }));
    [...au].slice(0, 2).forEach(t => out.push({ kind: 'query', text: t, field: 'author', group: '저자' }));
    ALL.filter(x => (x.title + ' ' + (x.subtitle || '')).toLowerCase().includes(lv)).slice(0, 4)
      .forEach(x => out.push({ kind: 'item', item: x, group: '자료 바로가기' }));
    return out;
  }

  /* ---------- 공통 컴포넌트 ---------- */
  function searchBox(kind, q = '', f = 'all') {
    const opts = [['all', '전체'], ['title', '제목'], ['author', '저자'], ['keyword', '키워드']]
      .map(([v, l]) => `<option value="${v}"${v === f ? ' selected' : ''}>${l}</option>`).join('');
    return `<form class="sbox sbox-${kind}" data-sbox role="search" autocomplete="off">
      <select class="sbox-field" name="f" aria-label="검색 범위">${opts}</select>
      <div class="sbox-input">
        <label class="sr-only" for="sb-${kind}">검색어</label>
        <input id="sb-${kind}" name="q" type="search" value="${esc(q)}" placeholder="논문 제목, 저자, 키워드를 입력하세요"
          role="combobox" aria-expanded="false" aria-controls="ac-${kind}" aria-autocomplete="list">
        <button type="button" class="sbox-clear" data-clear aria-label="검색어 지우기"${q ? '' : ' hidden'}>${I.x}</button>
      </div>
      <button class="sbox-btn" type="submit" aria-label="검색">${I.search}<span>검색</span></button>
      <div class="ac" id="ac-${kind}" role="listbox" hidden></div>
    </form>`;
  }

  function badges(x) {
    return `<span class="badge t-${x.type}">${TYPE_LABEL[x.type]}</span><span class="badge acc-${x.access}">${ACCESS_LABEL[x.access]}</span>`;
  }
  const saved = id => !!S.library[id];
  function saveBtn(x, withText) {
    const on = saved(x.id);
    return `<button class="btn ${withText ? 'btn-secondary' : 'btn-icon'} save-btn${on ? ' is-on' : ''}" data-action="save" data-id="${x.id}" aria-pressed="${on}" aria-label="${on ? '내 서재에서 빼기' : '내 서재에 담기'}">${I.mark}${withText ? `<span>${on ? '내 서재에 담김' : '내 서재에 담기'}</span>` : ''}</button>`;
  }
  function pubLine(x) {
    if (x.type === 'paper') { const j = BY_ID[x.journal]; return `${esc(j.title)} 제${x.vol}권 제${x.no}호 · ${ym(x)} · ${x.pages}쪽`; }
    if (x.type === 'journal') { const i = x.issues[0]; return `${esc(x.society)} · ${x.freq} · 최신호 ${i.vol}권 ${i.no}호(${ym(i)})`; }
    return `${esc(x.publisher)} · ${ym(x)} · ${x.pages}쪽`;
  }
  function resultItem(x, tokens = [], opts = {}) {
    const link = `#/${x.type}/${x.id}`;
    const who = x.type === 'journal' ? esc(x.society) : hl(names(x), tokens) + (x.type === 'book' ? ` <span class="muted">지음</span>` : '');
    const kws = (x.keywords || []).slice(0, opts.compact ? 3 : 4).map(k => `<span class="kw">${hl(k, tokens)}</span>`).join('');
    const metric = x.type === 'paper' ? `인용 ${num(x.cites)} · 열람 ${num(x.views)}`
      : x.type === 'journal' ? `권호 ${x.issues.length}개 · 수록 논문 ${x.issues.reduce((a, b) => a + b.count, 0)}편` : `열람 ${num(x.views)}`;
    const body = (x.abstract || x.desc || '');
    return `<article class="ritem${opts.compact ? ' is-compact' : ''}">
      <div class="ritem-badges" data-lv="3" data-lvl="보조 유형">${badges(x)}</div>
      <h3 class="ritem-title" data-lv="1" data-lvl="1순위 제목"><a href="${link}">${hl(x.title, tokens)}${x.subtitle ? `<span class="ritem-sub"> : ${hl(x.subtitle, tokens)}</span>` : ''}</a></h3>
      <p class="ritem-who" data-lv="2" data-lvl="2순위 저자">${who}</p>
      <p class="ritem-pub" data-lv="2" data-lvl="2순위 발행">${pubLine(x)}</p>
      ${opts.compact || S.dense ? '' : `<p class="ritem-abs" data-lv="3" data-lvl="3순위 초록">${hl(body.slice(0, 150), tokens)}…</p>`}
      <div class="ritem-foot">
        <div class="ritem-kws" data-lv="3" data-lvl="3순위 키워드">${kws}</div>
        <div class="ritem-meta" data-lv="3" data-lvl="3순위 지표"><span>${metric}</span>${saveBtn(x)}</div>
      </div>
    </article>`;
  }

  function gnb(r) {
    const cur = r.parts[0] || '';
    const st = r.params;
    const isType = t => cur === 'search' && st.type === t;
    const libN = Object.keys(S.library).length;
    const menu = [
      ['논문', href('/search', { type: 'paper' }), isType('paper') || cur === 'paper'],
      ['간행물', href('/search', { type: 'journal' }), isType('journal') || cur === 'journal'],
      ['도서', href('/search', { type: 'book' }), isType('book') || cur === 'book'],
      ['주제별 탐색', '#/subjects', cur === 'subjects']
    ];
    const band = cur ? `<div class="search-band"><div class="wrap">${searchBox('band', cur === 'search' ? (st.q || '') : '', cur === 'search' ? (st.f || 'all') : 'all')}</div></div>` : '';
    return `<header class="gnb">
      <div class="wrap gnb-row">
        <a class="logo" href="#/" aria-label="서가온 학술 라이브러리 처음으로">${I.logo}<span class="logo-name">서가온</span><span class="logo-sub">학술 라이브러리</span></a>
        <nav class="gnb-menu" aria-label="주 메뉴">${menu.map(([l, h, on]) => `<a href="${h}"${on ? ' aria-current="page"' : ''}>${l}</a>`).join('')}</nav>
        <div class="gnb-util">
          <a class="gnb-lib" href="#/library"${cur === 'library' ? ' aria-current="page"' : ''}>${I.mark}<span>내 서재</span>${libN ? `<b class="count">${libN}</b>` : ''}</a>
          <button class="btn-icon gnb-burger" data-action="drawer" aria-label="메뉴 열기">${I.menu}</button>
        </div>
      </div>
    </header>${band}`;
  }

  function footer() {
    return `<footer class="footer">
      <div class="wrap footer-in">
        <div class="footer-brand">${I.logo}<div><strong>서가온 학술 라이브러리</strong><p>논문·간행물·도서를 한곳에서 찾고 읽는 학술 콘텐츠 플랫폼</p></div></div>
        <nav class="footer-links" aria-label="하단 메뉴"><a href="#/subjects">주제별 탐색</a><a href="#/library">내 서재</a><a href="#/system">스타일 가이드</a><span>이용약관</span><span><b>개인정보처리방침</b></span><span>저작권 정책</span></nav>
        <p class="footer-legal">발행처·주소·대표 연락처 영역은 운영 정보로 교체됩니다. © 서가온 학술 (가상)</p>
      </div>
    </footer>`;
  }

  function demobar(r) {
    const open = S.feedback.filter(f => f.status !== '반영 완료').length;
    const seg = (act, v, label, on) => `<button class="seg${on ? ' on' : ''}" data-action="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
    const rest = `<div class="db-group" aria-label="시안 선택">${seg('variant', 'A', 'A안 전통형', S.variant === 'A')}${seg('variant', 'B', 'B안 카드형', S.variant === 'B')}</div>
      <div class="db-group db-device" aria-label="화면 폭">${seg('device', 'pc', 'PC', S.device === 'pc')}${seg('device', 'mobile', '모바일 390', S.device === 'mobile')}</div>
      <a class="db-link" href="#/system"${r.parts[0] === 'system' ? ' aria-current="page"' : ''}>스타일 가이드</a>
      <a class="db-link" href="#/review"${r.parts[0] === 'review' ? ' aria-current="page"' : ''}>시안 검토${open ? ` <b>${open}</b>` : ''}</a>
      <button class="db-reset" data-action="reset">데모 초기화</button>`;
    // 좁은 화면에서는 역할 전환만 남기고 나머지는 ⋯ 메뉴로 접는다
    $('#demobar').innerHTML = `<div class="db-in">
      <span class="db-note"><span class="db-wide">제안용 시안 · 모든 데이터는 가상입니다</span><span class="db-narrow">시안 · 가상 데이터</span></span>
      <div class="db-group" aria-label="역할 전환">${seg('role', 'reader', '이용자<span class="db-wide">로 보기</span>', S.role === 'reader')}${seg('role', 'reviewer', '기획 담당자<span class="db-wide">로 보기</span>', S.role === 'reviewer')}</div>
      <div class="db-rest">${rest}</div>
      <button class="db-more" data-action="db-more" aria-expanded="${dbOpen}" aria-controls="db-menu" aria-label="시연 도구 더 보기">${I.more}</button>
    </div>
    <div class="db-menu" id="db-menu"${dbOpen ? '' : ' hidden'}>${rest}</div>`;
  }
  let dbOpen = false;

  function fab(r) {
    const root = $('#fab-root');
    if (S.role !== 'reviewer') { root.innerHTML = ''; return; }
    const sc = screenOf(r);
    const n = S.feedback.filter(f => f.screen === sc.key).length;
    root.innerHTML = `<button class="fab" data-action="fb-open">${I.msg}<span>이 화면에 의견</span>${n ? `<b>${n}</b>` : ''}</button>`;
  }

  function emptyState(title, desc, action = '') {
    return `<div class="empty"><div class="empty-ill">${I.book}</div><h2>${title}</h2>${desc ? `<p>${desc}</p>` : ''}${action}</div>`;
  }

  /* ---------- 화면: 메인 ---------- */
  function viewHome() {
    const cnt = t => ALL.filter(x => x.type === t).length;
    const latest = [...ALL].filter(x => x.type !== 'journal').sort((a, b) => (b.year * 100 + b.month) - (a.year * 100 + a.month)).slice(0, 4);
    const recent = S.recent.length
      ? S.recent.slice(0, 6).map(q => `<span class="chip chip-recent"><a href="${href('/search', { q })}">${esc(q)}</a><button data-action="recent-del" data-q="${esc(q)}" aria-label="${esc(q)} 지우기">${I.x}</button></span>`).join('')
      : '<span class="muted">아직 없습니다</span>';
    return `<section class="hero">
        <div class="wrap hero-in">
          <p class="hero-eyebrow">논문 ${cnt('paper')} · 간행물 ${cnt('journal')} · 도서 ${cnt('book')}</p>
          <h1 class="hero-title">찾는 논문까지, 한 번의 검색으로</h1>
          <p class="hero-desc">제목·저자·키워드 어느 것으로 시작해도 됩니다. 입력하는 동안 검색어 후보를 보여 드립니다.</p>
          ${searchBox('hero')}
          <div class="hero-tags">
            <div class="tag-row"><span class="tag-label">인기 검색어</span>${D.popular.map(q => `<a class="chip" href="${href('/search', { q })}">${esc(q)}</a>`).join('')}</div>
            <div class="tag-row"><span class="tag-label">최근 검색어</span>${recent}</div>
          </div>
        </div>
      </section>
      <div class="wrap">
        ${guideCard()}
        <section class="sec">
          <div class="sec-head"><h2>주제별 탐색</h2><a class="more" href="#/subjects">전체 보기 ${I.chevR}</a></div>
          <div class="subj-grid">${D.subjects.map(s => subjCard(s)).join('')}</div>
        </section>
        <section class="sec">
          <div class="sec-head"><h2>새로 들어온 자료</h2><a class="more" href="${href('/search', { sort: 'new' })}">최신순 전체 ${I.chevR}</a></div>
          <div class="rlist rlist-grid">${latest.map(x => resultItem(x, [], { compact: true })).join('')}</div>
        </section>
      </div>`;
  }
  function subjCard(s) {
    const n = ALL.filter(x => x.subject === s.id).length;
    return `<a class="subj" href="${href('/search', { subj: s.id })}"><strong>${s.id}</strong><span>${s.desc}</span><em>${n}건</em></a>`;
  }
  function guideCard() {
    const steps = [
      ['검색창에 <b>학습</b>을 입력해 보세요.', '입력하는 동안 검색어 후보와 자료 바로가기가 뜹니다. 방향키로 고를 수 있습니다.', '#/?ac=학습'],
      ['결과 화면 왼쪽 필터에서 <b>논문</b>·<b>2025년</b>을 골라 좁혀 보세요.', '<b>정보 강약 보기</b>를 켜면 제목·저자·키워드의 우선순위가 표시됩니다.', '#/search?q=학습&hier=1'],
      ['결과 하나를 열고 <b>내 서재에 담기</b>를 누르세요.', '상단 <b>내 서재</b>에 바로 반영되고, 메모를 남길 수 있습니다.', '#/paper/p3'],
      ['상세 화면에서 <b>템플릿 구조 보기</b>를 켜 보세요.', '논문·간행물·도서가 같은 틀(A~E)을 쓰고 본문만 바뀌는 구조입니다.', '#/journal/j1?anatomy=1'],
      ['상단 <b>모바일 390</b>, <b>A안/B안</b>, <b>기획 담당자로 보기</b>를 눌러 보세요.', '같은 화면을 모바일 폭과 두 가지 시안으로 비교하고, 화면별 의견을 남길 수 있습니다.', '#/review?role=reviewer']
    ];
    const open = guideOpen();
    // 모바일에서는 대응표(18행)가 메인 콘텐츠를 밀어내므로 기획 담당자로 볼 때만 펼친다
    const showReq = !isNarrow() || S.role === 'reviewer';
    return `<section class="guide card${open ? '' : ' is-closed'}" aria-label="시연 안내">
      <div class="guide-head">
        <div><span class="badge badge-accent">시연 안내</span><h2>이렇게 눌러 보세요</h2>${open ? '' : `<p class="guide-sum">${steps.length}단계 시연 순서${showReq ? ' · 요구사항 대응표' : ''}</p>`}</div>
        <button class="btn btn-ghost btn-sm" data-action="guide-toggle" aria-expanded="${open}">${open ? '접기' : '펼치기'} ${I.chevD}</button>
      </div>
      <div class="guide-body">
        <ol class="steps">${steps.map(([t, d, h], i) => `<li><span class="step-no">${i + 1}</span><div><p class="step-t">${t}</p><p class="step-d">${d}</p><a class="step-go" href="${h}">바로 가기 ${I.chevR}</a></div></li>`).join('')}</ol>
        ${showReq ? '' : `<p class="guide-req-note">발주 문구 ↔ 화면 대응표는 <button class="link-btn" data-action="role" data-v="reviewer">기획 담당자로 보기</button>에서 펼쳐집니다.</p>`}
        ${showReq ? `<h3 class="req-title">요구사항 ↔ 화면 대응표</h3>
        <table class="rtable req-table">
          <thead><tr><th>발주 문구</th><th>어디서 보나</th><th class="w-go"><span class="sr-only">열기</span></th></tr></thead>
          <tbody>${REQS.map(([q, h, w]) => `<tr><td data-label="발주 문구">${esc(q)}</td><td data-label="어디서 보나">${esc(w)}</td><td class="w-go"><a class="btn btn-secondary btn-sm" href="${h}">열기</a></td></tr>`).join('')}</tbody>
        </table>` : ''}
      </div>
    </section>`;
  }

  /* ---------- 화면: 검색 결과 ---------- */
  function filterForm(st, fc, inSheet) {
    const attr = inSheet ? 'data-sfilter' : 'data-filter';
    const box = (key, val, label, n) => {
      const on = (key === 'free' ? st.free : st[key].includes(val));
      const dis = !n && !on;
      return `<label class="check${dis ? ' is-disabled' : ''}"><input type="checkbox" ${attr}="${key}" value="${esc(val)}"${on ? ' checked' : ''}${dis ? ' disabled' : ''}><span class="check-box">${I.check}</span><span class="check-l">${label}</span><span class="check-n">${n || 0}</span></label>`;
    };
    return `<fieldset class="fgroup"><legend>자료 유형</legend>${['paper', 'journal', 'book'].map(t => box('type', t, TYPE_LABEL[t], fc.type[t])).join('')}</fieldset>
      <fieldset class="fgroup"><legend>발행 연도</legend>${YEAR_OPTS.map(([v, l]) => box('year', v, l, fc.year[v])).join('')}</fieldset>
      <fieldset class="fgroup"><legend>주제 분야</legend>${D.subjects.map(s => box('subj', s.id, s.id, fc.subj[s.id])).join('')}</fieldset>
      <fieldset class="fgroup"><legend>원문</legend>${box('free', '1', '무료 원문만 보기', fc.free)}</fieldset>`;
  }
  function pager(st, pages) {
    if (pages <= 1) return '';
    const link = (p, label, extra = '') => `<a class="pg${p === st.page ? ' is-on' : ''}" href="${href('/search', searchParams(st, { page: p }))}"${p === st.page ? ' aria-current="page"' : ''}${extra}>${label}</a>`;
    const prev = st.page > 1 ? link(st.page - 1, I.chevL, ' aria-label="이전 페이지"') : `<span class="pg is-disabled" aria-disabled="true">${I.chevL}</span>`;
    const next = st.page < pages ? link(st.page + 1, I.chevR, ' aria-label="다음 페이지"') : `<span class="pg is-disabled" aria-disabled="true">${I.chevR}</span>`;
    const nums = Array.from({ length: pages }, (_, i) => link(i + 1, i + 1)).join('');
    return `<nav class="pager" aria-label="페이지 이동">${prev}${nums}${next}<span class="pager-info">${st.page} / ${pages}쪽</span></nav>`;
  }
  function viewSearch(r) {
    const st = searchState(r.params);
    const res = runSearch(st);
    const total = res.list.length;
    const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (st.page > pages) st.page = pages;
    const items = res.list.slice((st.page - 1) * PAGE_SIZE, st.page * PAGE_SIZE);
    const nf = activeFilterCount(st);
    const qLabel = st.q ? `‘${esc(st.q)}’ 검색 결과` : (st.type.length === 1 && !st.subj.length ? `${TYPE_LABEL[st.type[0]]} 전체` : '전체 자료');
    const fieldLabel = { title: '제목', author: '저자', keyword: '키워드' }[st.f];

    const chips = [];
    st.type.forEach(v => chips.push(['type', v, TYPE_LABEL[v]]));
    st.year.forEach(v => chips.push(['year', v, YEAR_OPTS.find(o => o[0] === v)?.[1] || v]));
    st.subj.forEach(v => chips.push(['subj', v, v]));
    if (st.free) chips.push(['free', '1', '무료 원문']);
    const chipRow = chips.length ? `<div class="applied" aria-label="적용된 필터">${chips.map(([k, v, l]) =>
      `<a class="chip chip-on" href="${href('/search', searchParams(st, k === 'free' ? { free: false } : { [k]: st[k].filter(x => x !== v) }))}">${esc(l)} ${I.x}<span class="sr-only">해제</span></a>`).join('')}
      <a class="link-sm" href="${href('/search', searchParams(st, { type: [], subj: [], year: [], free: false }))}">전체 해제</a></div>` : '';

    const sortSel = `<label class="sr-only" for="sort">정렬</label><select id="sort" class="select select-sm" data-sort>
      ${[['rel', '정확도순'], ['new', '최신순'], ['cite', '인용 많은 순']].map(([v, l]) => `<option value="${v}"${st.sort === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
    const density = `<div class="seg-sm" role="group" aria-label="목록 보기 방식">
      <button class="${S.dense ? '' : 'on'}" data-action="dense" data-v="0" aria-pressed="${!S.dense}">자세히</button>
      <button class="${S.dense ? 'on' : ''}" data-action="dense" data-v="1" aria-pressed="${S.dense}">간략히</button></div>`;
    const hierBtn = `<a class="btn btn-sm ${st.hier ? 'btn-primary' : 'btn-secondary'}" href="${href('/search', { ...searchParams(st, { page: st.page }), hier: st.hier ? '' : '1' })}" aria-pressed="${st.hier}">${I.layers}<span>정보 강약 보기</span></a>`;

    const hierLegend = st.hier ? `<div class="hier-legend card">
      <strong>서지 정보 우선순위 원칙</strong>
      <ol>
        <li><span class="lv lv1">1</span><b>제목</b> — 가장 크게, 세리프 굵게. 한 줄에 다 안 들어가면 부제는 옅게 이어 붙입니다.</li>
        <li><span class="lv lv2">2</span><b>저자 · 발행 정보</b> — 본문 크기, 짙은 회색. 소속은 목록에서 빼고 상세에서만 보여 줍니다.</li>
        <li><span class="lv lv3">3</span><b>키워드 · 초록 · 지표</b> — 작게, 옅게. 칩과 점선으로 묶어 훑어볼 때 눈이 걸리지 않게 합니다.</li>
      </ol>
      <p class="muted">결과 사이 여백(24px)은 결과 안의 줄 간격(4~8px)보다 3배 이상 크게 잡아, 한 건의 경계가 선 없이도 읽히게 했습니다. 순위 라벨은 결과 왼쪽 여백에 세워 본문을 가리지 않습니다.</p>
    </div>` : '';

    let main;
    if (!total) {
      const pop = D.popular.map(q => `<a class="chip" href="${href('/search', { q })}">${esc(q)}</a>`).join('');
      const relaxN = nf ? runSearch({ ...st, type: [], subj: [], year: [], free: false }).list.length : 0;
      main = emptyState(
        st.q ? `‘${esc(st.q)}’에 맞는 자료를 찾지 못했습니다` : '조건에 맞는 자료가 없습니다',
        '',
        `<ul class="empty-tips"><li>맞춤법과 띄어쓰기를 확인해 보세요.</li><li>단어 수를 줄이거나 더 넓은 말로 검색해 보세요.</li>${st.f !== 'all' ? `<li>검색 범위가 <b>${fieldLabel}</b>로 좁혀져 있습니다. <a href="${href('/search', searchParams(st, { f: 'all' }))}">전체에서 다시 찾기</a></li>` : ''}</ul>
        ${nf && relaxN ? `<a class="btn btn-primary" href="${href('/search', searchParams(st, { type: [], subj: [], year: [], free: false }))}">필터 ${nf}개 해제하고 ${relaxN}건 보기</a>` : ''}
        <div class="empty-pop"><span class="tag-label">이런 검색어는 어떠세요</span><div>${pop}</div></div>`);
    } else {
      main = `${hierLegend}<div class="rlist${st.hier ? ' show-hier' : ''}">${items.map(x => resultItem(x, res.tokens)).join('')}</div>${pager(st, pages)}`;
    }

    return `<div class="wrap page-search">
      <div class="rbar">
        <div><h1 class="rbar-title">${qLabel} <strong>${num(total)}</strong>건</h1>${fieldLabel ? `<p class="muted">검색 범위: ${fieldLabel}</p>` : ''}</div>
        <div class="rbar-tools">
          <button class="btn btn-secondary btn-sm only-narrow" data-action="filters">${I.filter}<span>필터${nf ? ` ${nf}` : ''}</span></button>
          ${sortSel}${density}${hierBtn}
        </div>
      </div>
      ${chipRow}
      <div class="sr-layout">
        <aside class="filters card" aria-label="검색 결과 필터">
          <div class="filters-head"><h2>결과 좁히기</h2>${nf ? `<a class="link-sm" href="${href('/search', searchParams(st, { type: [], subj: [], year: [], free: false }))}">초기화</a>` : ''}</div>
          ${nf ? '<p class="muted filters-note">숫자는 지금 걸린 다른 조건을 유지한 채 그 항목을 고를 때의 건수입니다.</p>' : ''}
          ${filterForm(st, res.facets, false)}
        </aside>
        <section class="sr-main" aria-label="검색 결과">${main}</section>
      </div>
    </div>`;
  }

  /* ---------- 화면: 상세 (공통 템플릿) ---------- */
  function cover(x, size = '') {
    if (x.type === 'journal') {
      const i = x.issues[0];
      return `<div class="cover cover-journal ${size}" style="--c:${x.color}" aria-hidden="true"><span class="cv-top">${esc(x.en)}</span><strong>${esc(x.title)}</strong><span class="cv-vol">Vol.${i.vol} No.${i.no}</span><span class="cv-pub">${esc(x.society)}</span></div>`;
    }
    return `<div class="cover cover-book ${size}" style="--c:${x.color}" aria-hidden="true"><strong>${esc(x.title)}</strong>${x.subtitle ? `<span class="cv-sub">${esc(x.subtitle)}</span>` : ''}<span class="cv-au">${esc(names(x))}</span><span class="cv-pub">${esc(x.publisher)}</span></div>`;
  }
  function miniList(list, empty) {
    if (!list.length) return `<p class="muted">${empty}</p>`;
    return `<ul class="mini">${list.map(x => `<li><a href="#/${x.type}/${x.id}"><span class="badge t-${x.type} badge-xs">${TYPE_LABEL[x.type]}</span><span class="mini-t">${esc(x.title)}</span></a><span class="mini-m">${x.type === 'journal' ? esc(x.freq) : esc(names(x))} · ${x.year}</span></li>`).join('')}</ul>`;
  }
  function related(x, n = 4) {
    const ks = new Set(x.keywords || []);
    return ALL.filter(y => y.id !== x.id).map(y => ({ y, s: (y.keywords || []).filter(k => ks.has(k)).length + (y.subject === x.subject ? 0.5 : 0) }))
      .filter(o => o.s >= 1).sort((a, b) => b.s - a.s).slice(0, n).map(o => o.y);
  }
  function sameAuthor(x) {
    const ns = new Set((x.authors || []).map(a => a.name));
    return ALL.filter(y => y.id !== x.id && (y.authors || []).some(a => ns.has(a.name)));
  }
  function infoTable(rows) {
    return `<table class="info-table"><tbody>${rows.map(([k, v]) => `<tr><th scope="row">${k}</th><td>${v}</td></tr>`).join('')}</tbody></table>`;
  }
  function section(id, title, body, zone) {
    return `<section class="d-sec" id="${id}"${zone ? ` data-zone="${zone}"` : ''}><h2 class="d-sec-title">${title}</h2>${body}</section>`;
  }

  function detailTemplate(x, r, v) {
    const anatomy = r.params.anatomy === '1';
    const crumbs = `<nav class="crumbs" aria-label="현재 위치"><a href="#/">처음</a>${I.chevR}<a href="${href('/search', { type: x.type })}">${TYPE_LABEL[x.type]}</a>${I.chevR}<span aria-current="page">${esc(x.title)}</span></nav>`;
    const tabs = `<div class="d-tabs" role="navigation" aria-label="본문 바로가기">${v.sections.map(s => `<button data-action="jump" data-target="${s.id}">${s.tab || s.title}</button>`).join('')}<button class="only-narrow" data-action="jump" data-target="sec-side">관련 자료</button></div>`;
    const toggle = `<a class="btn btn-sm ${anatomy ? 'btn-primary' : 'btn-ghost'} anatomy-btn" href="${href(r.path, anatomy ? {} : { anatomy: '1' })}" aria-pressed="${anatomy}">${I.layers}<span>템플릿 구조 보기</span></a>`;
    const note = anatomy ? `<div class="anatomy-note card"><strong>상세 공통 템플릿</strong> — 논문·간행물·도서 세 유형이 <b>A 머리 · B 행동 버튼 · D 서지 정보 표 · E 관련 자료</b>를 그대로 공유하고, <b>C 본문</b>만 유형에 맞게 바뀝니다.
      <span class="anatomy-links"><a href="#/paper/p1?anatomy=1">논문</a><a href="#/journal/j1?anatomy=1">간행물</a><a href="#/book/b1?anatomy=1">도서</a></span></div>` : '';
    return `<div class="wrap detail d-${x.type}${anatomy ? ' anatomy' : ''}">
      <div class="d-top">${crumbs}${toggle}</div>
      ${note}
      <section class="d-head" data-zone="A 머리 영역 · 유형·제목·저자·발행">
        ${v.visual ? `<div class="d-visual">${v.visual}</div>` : ''}
        <div class="d-head-text">
          <div class="d-badges">${badges(x)}<span class="d-subject">${esc(x.subject)}</span></div>
          <h1 class="d-title">${esc(x.title)}</h1>
          ${x.subtitle ? `<p class="d-subtitle">${esc(x.subtitle)}</p>` : ''}
          ${v.who}
          <p class="d-pub">${v.pub}</p>
          <div class="d-actions" data-zone="B 행동 버튼">${v.actions}</div>
          <p class="d-metrics">${v.metrics}</p>
        </div>
      </section>
      ${tabs}
      <div class="d-body">
        <div class="d-main" data-zone="C 본문 · 유형별 변형">${v.sections.map(s => section(s.id, s.title, s.body, s.zone)).join('')}</div>
        <aside class="d-side" id="sec-side" data-zone="E 관련 자료"><h2 class="d-side-title only-narrow">관련 자료</h2>${v.side}</aside>
      </div>
    </div>`;
  }
  function sideCard(title, body) { return `<div class="side-card card"><h2>${title}</h2>${body}</div>`; }
  function markViewed(id) { S.viewed = [id, ...S.viewed.filter(v => v !== id)].slice(0, 8); save(); }
  const kwChips = x => `<div class="kw-row">${x.keywords.map(k => `<a class="chip" href="${href('/search', { q: k, f: 'keyword' })}">${esc(k)}</a>`).join('')}</div>`;
  const clampText = (t) => `<div class="clamp" data-clamp><p>${esc(t)}</p></div><button class="link-btn" data-action="expand">더 보기 ${I.chevD}</button>`;

  function viewPaper(r) {
    const x = BY_ID[r.parts[1]];
    if (!x || x.type !== 'paper') return viewNotFound();
    markViewed(x.id);
    const j = BY_ID[x.journal];
    const sameIssue = ALL.filter(y => y.type === 'paper' && y.journal === j.id && y.id !== x.id);
    const sup = x.authors.length > 1;
    const who = `<p class="d-who">${x.authors.map((a, i) => `<a href="${href('/search', { q: a.name, f: 'author' })}">${esc(a.name)}</a>${sup ? `<sup>${i + 1}</sup>` : ''}`).join(' · ')}</p>
      <p class="d-affil">${x.authors.map((a, i) => `${sup ? `<sup>${i + 1}</sup>` : ''}${esc(a.affil)}`).join('  ')}</p>`;
    const refs = ALL.filter(y => y.type === 'paper' && y.id !== x.id && y.year <= x.year && (y.keywords || []).some(k => x.keywords.includes(k))).slice(0, 3);
    // 소장 안 된 참고문헌은 링크 없이 텍스트로 — 실제 서비스처럼 목록이 비어 보이지 않게
    const ext = (D.extRefs[x.subject] || []).slice(0, Math.max(0, 6 - refs.length));
    const refItems = refs.map(y => ({ held: true, key: names(y), html: `${esc(names(y))} (${y.year}). <a href="#/paper/${y.id}">${esc(y.title)}</a>. ${esc(BY_ID[y.journal].title)}, ${y.vol}(${y.no}), ${y.pages}. <span class="badge acc-free badge-xs">소장</span>` }))
      .concat(ext.map(t => ({ held: false, key: t, html: esc(t) })))
      .sort((a, b) => a.key.localeCompare(b.key, 'ko'));
    // 오른쪽 패널끼리 같은 자료가 겹치지 않게 앞 패널에 나온 자료는 뺀다
    const shown = new Set([x.id, j.id]);
    const take = (list, n) => { const out = list.filter(y => !shown.has(y.id)).slice(0, n); out.forEach(y => shown.add(y.id)); return out; };
    const pSame = take(sameIssue, 3), pAuthor = take(sameAuthor(x), 3), pRel = take(related(x, 12).concat(ALL.filter(y => y.subject === x.subject && y.type !== 'journal').sort((a, b) => (b.views || 0) - (a.views || 0))), 3);
    return detailTemplate(x, r, {
      who,
      pub: `<a href="#/journal/${j.id}">${esc(j.title)}</a> 제${x.vol}권 제${x.no}호 · ${x.year}년 ${x.month}월 · ${x.pages}쪽`,
      actions: `<button class="btn btn-primary" data-action="viewer" data-id="${x.id}">${I.file}<span>${x.access === 'free' ? '원문 보기' : '원문 열람 안내'}</span></button>${saveBtn(x, true)}<button class="btn btn-secondary" data-action="cite" data-id="${x.id}">${I.quote}<span>인용하기</span></button>`,
      metrics: `인용 <b>${num(x.cites)}</b> · 열람 <b>${num(x.views)}</b> · 참고문헌 <b>${x.refs}</b>`,
      sections: [
        { id: 'sec-abs', title: '초록', body: clampText(x.abstract) + kwChips(x) },
        { id: 'sec-info', title: '서지 정보', zone: 'D 서지 정보 표', body: infoTable([
          ['자료 유형', '학술지 논문'], ['저자', x.authors.map(a => `${esc(a.name)} <span class="muted">(${esc(a.affil)})</span>`).join('<br>')],
          ['수록 간행물', `<a href="#/journal/${j.id}">${esc(j.title)}</a>`], ['권호', `제${x.vol}권 제${x.no}호`], ['발행 연월', `${x.year}년 ${x.month}월`],
          ['쪽수', `${x.pages}쪽`], ['주제 분야', esc(x.subject)], ['언어', x.lang], ['원문 제공', ACCESS_LABEL[x.access]], ['자료 번호', `SGO-${x.id.toUpperCase()}-${x.year}`]]) },
        { id: 'sec-ref', tab: '참고문헌', title: `참고문헌 <span class="muted">${x.refs}건 중 이 플랫폼 소장 ${refs.length}건</span>`, body: refItems.length ? `<ol class="refs">${refItems.map(it => `<li${it.held ? ' class="is-held"' : ''}>${it.html}</li>`).join('')}</ol>${x.refs > refItems.length ? `<p class="muted refs-more">외 ${x.refs - refItems.length}건 · 링크가 있는 문헌은 이 플랫폼에서 바로 열 수 있습니다</p>` : ''}` : '<p class="muted">참고문헌 정보가 없습니다.</p>' }
      ],
      side: sideCard('수록 간행물', `<a class="side-journal" href="#/journal/${j.id}">${cover(j, 'cover-sm')}<span><strong>${esc(j.title)}</strong><span class="muted">${esc(j.society)} · ${j.freq}</span></span></a>
          <p class="side-sub">같은 간행물의 다른 논문</p>${miniList(pSame, '다른 논문이 없습니다.')}`)
        + sideCard('같은 저자의 자료', miniList(pAuthor, '이 저자의 다른 자료가 없습니다.'))
        + sideCard('함께 보면 좋은 자료', miniList(pRel, '관련 자료가 없습니다.'))
    });
  }

  function viewJournal(r) {
    const x = BY_ID[r.parts[1]];
    if (!x || x.type !== 'journal') return viewNotFound();
    markViewed(x.id);
    const papers = ALL.filter(y => y.type === 'paper' && y.journal === x.id);
    const years = [...new Set(x.issues.map(i => i.year))];
    const latestYear = years[0];
    const issues = years.map(yr => `<details class="acc"${yr === latestYear ? ' open' : ''}>
        <summary><span>${yr}년</span><span class="muted">${x.issues.filter(i => i.year === yr).length}개 호</span>${I.chevD}</summary>
        <ul class="issues">${x.issues.filter(i => i.year === yr).map(i => {
          const ps = papers.filter(p => p.vol === i.vol && p.no === i.no);
          const rows = ps.map(p => `<li><a href="#/paper/${p.id}">${esc(p.title)}</a><span class="muted"> ${esc(names(p))} · ${p.pages}쪽</span></li>`)
            .concat((i.toc || []).map(([t, au, pg]) => `<li><span class="issue-t">${esc(t)}</span><span class="muted"> ${esc(au)} · ${pg}쪽</span></li>`));
          const more = i.count - rows.length;
          return `<li><div class="issue-h"><strong>제${i.vol}권 제${i.no}호</strong><span class="muted">${ym(i)} · 수록 논문 ${i.count}편</span></div>
            ${rows.length ? `<ul class="issue-papers">${rows.join('')}</ul>${more > 0 ? `<p class="muted issue-more">외 ${more}편 · 링크가 있는 논문은 이 플랫폼에서 원문을 볼 수 있습니다</p>` : ''}` : `<p class="muted issue-none">이 호의 목차를 준비하고 있습니다.</p>`}</li>`;
        }).join('')}</ul></details>`).join('');
    const top = [...papers].sort((a, b) => b.views - a.views);
    const i0 = x.issues[0];
    return detailTemplate(x, r, {
      visual: cover(x),
      who: `<p class="d-who">${esc(x.society)} <span class="muted">발행</span></p><p class="d-affil">${esc(x.en)}</p>`,
      pub: `${x.freq} 발행 · ${x.since}년 창간 · 최신호 제${i0.vol}권 제${i0.no}호 (${i0.year}년 ${i0.month}월)`,
      actions: `<button class="btn btn-primary" data-action="jump" data-target="sec-issues">${I.layers}<span>권호 목록 보기</span></button>${saveBtn(x, true)}`,
      metrics: `권호 <b>${x.issues.length}</b> · 수록 논문 <b>${x.issues.reduce((a, b) => a + b.count, 0)}</b>편 · 이 플랫폼 소장 논문 <b>${papers.length}</b>편`,
      sections: [
        { id: 'sec-about', title: '간행물 소개', body: `<p class="prose">${esc(x.desc)}</p>${kwChips(x)}` },
        { id: 'sec-issues', title: '권호 목록', body: issues },
        { id: 'sec-info', title: '서지 정보', zone: 'D 서지 정보 표', body: infoTable([
          ['자료 유형', '학술지(간행물)'], ['발행 기관', esc(x.society)], ['영문명', esc(x.en)], ['발행 주기', x.freq], ['창간', `${x.since}년`],
          ['주제 분야', esc(x.subject)], ['원문 제공', ACCESS_LABEL[x.access]]]) }
      ],
      side: sideCard('최신호', `<p class="side-big">제${i0.vol}권 제${i0.no}호</p><p class="muted">${i0.year}년 ${i0.month}월 · 수록 논문 ${i0.count}편</p>`)
        + sideCard('많이 본 논문', miniList(top.slice(0, 3), '소장 논문이 없습니다.'))
        + sideCard('같은 분야 간행물', miniList(ALL.filter(y => y.type === 'journal' && y.id !== x.id).slice(0, 3), ''))
    });
  }

  function viewBook(r) {
    const x = BY_ID[r.parts[1]];
    if (!x || x.type !== 'book') return viewNotFound();
    markViewed(x.id);
    return detailTemplate(x, r, {
      visual: cover(x),
      who: `<p class="d-who">${x.authors.map(a => `<a href="${href('/search', { q: a.name, f: 'author' })}">${esc(a.name)}</a> <span class="muted">${a.role}</span>`).join(' · ')}</p>`,
      pub: `${esc(x.publisher)} · ${x.year}년 ${x.month}월 · ${x.pages}쪽 · ${x.size}`,
      actions: `<button class="btn btn-primary" data-action="viewer" data-id="${x.id}">${I.book}<span>${x.access === 'preview' ? '미리보기' : '열람 안내'}</span></button>${saveBtn(x, true)}<button class="btn btn-secondary" data-action="cite" data-id="${x.id}">${I.quote}<span>인용하기</span></button>`,
      metrics: `열람 <b>${num(x.views)}</b> · 목차 <b>${x.toc.length}</b>개 장`,
      sections: [
        { id: 'sec-about', title: '책 소개', body: `<p class="prose">${esc(x.desc)}</p>${kwChips(x)}` },
        { id: 'sec-toc', title: '목차', body: `<ol class="toc">${x.toc.map(t => `<li>${esc(t)}</li>`).join('')}</ol>` },
        { id: 'sec-author', title: '저자 소개', body: x.authors.map(a => `<p class="prose"><b>${esc(a.name)}</b> — ${esc(x.bio)}</p>`).join('') },
        { id: 'sec-info', title: '서지 정보', zone: 'D 서지 정보 표', body: infoTable([
          ['자료 유형', '단행본'], ['저자', x.authors.map(a => `${esc(a.name)} ${a.role}`).join(', ')], ['발행처', esc(x.publisher)], ['발행 연월', `${x.year}년 ${x.month}월`],
          ['쪽수 · 판형', `${x.pages}쪽 · ${x.size}`], ['주제 분야', esc(x.subject)], ['원문 제공', ACCESS_LABEL[x.access]], ['자료 번호', `SGO-${x.id.toUpperCase()}-${x.year}`]]) }
      ],
      side: (() => {
        const au = sameAuthor(x).slice(0, 3), ids = new Set([x.id, ...au.map(y => y.id)]);
        return sideCard('같은 저자의 자료', miniList(au, '이 저자의 다른 자료가 없습니다.'))
          + sideCard('함께 보면 좋은 자료', miniList(related(x, 12).filter(y => !ids.has(y.id)).slice(0, 3), '관련 자료가 없습니다.'));
      })()
    });
  }

  /* ---------- 화면: 내 서재 / 주제 ---------- */
  function viewLibrary() {
    const ids = Object.keys(S.library).filter(id => BY_ID[id]).sort((a, b) => S.library[b].savedAt.localeCompare(S.library[a].savedAt));
    const table = ids.length ? `<table class="rtable lib-table">
        <thead><tr><th>자료명</th><th>유형</th><th>발행</th><th>담은 날</th><th>메모</th><th><span class="sr-only">관리</span></th></tr></thead>
        <tbody>${ids.map(id => { const x = BY_ID[id]; const L = S.library[id]; return `<tr>
          <td data-label="자료명"><a class="lib-title" href="#/${x.type}/${x.id}">${esc(x.title)}</a><span class="muted lib-who">${x.type === 'journal' ? esc(x.society) : esc(names(x))}</span></td>
          <td data-label="유형"><span class="badge t-${x.type}">${TYPE_LABEL[x.type]}</span></td>
          <td data-label="발행">${ym(x)}</td>
          <td data-label="담은 날">${L.savedAt}</td>
          <td data-label="메모"><label class="sr-only" for="memo-${id}">메모</label><input id="memo-${id}" class="input input-sm" data-memo="${id}" value="${esc(L.memo)}" placeholder="메모 남기기 (Enter로 저장)" maxlength="60"></td>
          <td class="td-act"><button class="btn btn-ghost btn-sm" data-action="save" data-id="${id}">빼기</button></td></tr>`; }).join('')}</tbody></table>`
      : emptyState('내 서재가 비어 있습니다', '자료 상세 화면이나 검색 결과에서 책갈피 버튼을 누르면 여기에 모입니다.', `<a class="btn btn-primary" href="${href('/search', { q: '학습' })}">자료 찾으러 가기</a>`);
    const viewed = S.viewed.map(id => BY_ID[id]).filter(Boolean);
    return `<div class="wrap page-lib">
      <div class="page-head"><h1>내 서재</h1><p class="muted">담아 둔 자료 ${ids.length}건 · 이 기기의 브라우저에 저장됩니다</p></div>
      <section class="sec">${table}</section>
      <div class="two-col">
        <section class="card pad"><div class="sec-head"><h2>최근 검색어</h2>${S.recent.length ? '<button class="link-sm" data-action="recent-clear">전체 지우기</button>' : ''}</div>
          ${S.recent.length ? `<div class="kw-row">${S.recent.map(q => `<span class="chip chip-recent"><a href="${href('/search', { q })}">${esc(q)}</a><button data-action="recent-del" data-q="${esc(q)}" aria-label="${esc(q)} 지우기">${I.x}</button></span>`).join('')}</div>` : '<p class="muted">검색하면 여기에 남습니다.</p>'}</section>
        <section class="card pad"><div class="sec-head"><h2>최근 본 자료</h2></div>${miniList(viewed, '아직 열어 본 자료가 없습니다.')}</section>
      </div>
    </div>`;
  }
  function viewSubjects() {
    return `<div class="wrap">
      <div class="page-head"><h1>주제별 탐색</h1><p class="muted">관심 분야를 고르면 해당 분야의 논문·간행물·도서를 모아 보여 드립니다.</p></div>
      <div class="subj-grid subj-grid-lg">${D.subjects.map(s => {
        const xs = ALL.filter(x => x.subject === s.id);
        const kws = [...new Set(xs.flatMap(x => x.keywords || []))].slice(0, 4);
        return `<a class="subj subj-lg" href="${href('/search', { subj: s.id })}"><strong>${s.id}</strong><span>${s.desc}</span>
          <span class="subj-kws">${kws.map(k => `<i>${esc(k)}</i>`).join('')}</span>
          <em>논문 ${xs.filter(x => x.type === 'paper').length} · 간행물 ${xs.filter(x => x.type === 'journal').length} · 도서 ${xs.filter(x => x.type === 'book').length}</em></a>`;
      }).join('')}</div>
    </div>`;
  }

  /* ---------- 화면: 디자인 시스템 ---------- */
  function viewSystem(r) {
    const tab = r.params.tab === 'components' ? 'components' : 'style';
    const tabs = `<div class="tabs" role="tablist">
      <a role="tab" href="#/system" aria-selected="${tab === 'style'}" class="${tab === 'style' ? 'on' : ''}">스타일 규칙</a>
      <a role="tab" href="#/system?tab=components" aria-selected="${tab === 'components'}" class="${tab === 'components' ? 'on' : ''}">컴포넌트</a></div>`;
    const body = tab === 'style' ? systemStyle() : systemComponents();
    return `<div class="wrap page-sys">
      <div class="page-head"><h1>디자인 시스템 · UI 스타일 가이드</h1>
        <p class="muted">현재 <b>${S.variant}안</b> 기준입니다. 상단 A안/B안을 바꾸면 이 페이지의 값도 함께 바뀝니다. 브랜드 색은 기존 브랜드 컬러로 교체하는 자리입니다.</p></div>
      ${tabs}${body}
    </div>`;
  }
  function systemStyle() {
    const colors = [
      ['--brand', '브랜드 (기존 컬러로 교체)', '링크·주요 버튼·선택 상태'], ['--brand-weak', '브랜드 옅게', '선택 배경·배지'],
      ['--accent', '강조', '검색어 하이라이트·시연 표시'], ['--ink', '본문 진하게', '제목·1순위 정보'], ['--ink-2', '본문', '2순위 정보'],
      ['--ink-3', '보조', '3순위 정보·설명'], ['--line', '구분선', '표·카드 테두리'], ['--bg', '바탕', '페이지 배경'], ['--ok', '원문 제공', '무료 원문 배지']
    ];
    const cs = getComputedStyle(document.documentElement);
    const typo = [
      ['페이지 제목', 'var(--fs-3xl)', 'var(--font-title)', 700, '찾는 논문까지, 한 번의 검색으로'],
      ['상세 제목', 'var(--fs-2xl)', 'var(--font-title)', 700, '디지털 아카이브 이용자의 검색 행태 분석'],
      ['결과 제목 (1순위)', 'var(--fs-lg)', 'var(--font-title)', 700, '메타데이터 품질이 학술 검색 정확도에 미치는 영향'],
      ['본문 · 저자 (2순위)', 'var(--fs-md)', 'var(--font-sans)', 400, '김서연 · 이준호 — 정보관리연구 제42권 제3호'],
      ['보조 · 키워드 (3순위)', 'var(--fs-sm)', 'var(--font-sans)', 400, '정보검색 · 이용자 행태 · 로그 분석'],
      ['캡션', 'var(--fs-xs)', 'var(--font-sans)', 400, '인용 14 · 열람 2,381']
    ];
    return `<section class="sec"><h2 class="h2">색</h2><div class="swatches">${colors.map(([v, n, u]) => `<div class="swatch"><span class="sw" style="background:var(${v})"></span><strong>${n}</strong><code>${v} ${esc(cs.getPropertyValue(v).trim())}</code><span class="muted">${u}</span></div>`).join('')}</div></section>
      <section class="sec"><h2 class="h2">글꼴 · 크기 위계</h2><p class="muted">제목은 ${S.variant === 'A' ? '명조(세리프) — 전통적인 학술 느낌' : '고딕 — 화면 중심의 깔끔한 느낌'}, 본문은 고딕. 시스템 글꼴만 사용합니다.</p>
        <div class="typo">${typo.map(([n, s, f, w, t]) => `<div class="typo-row"><div class="typo-meta"><strong>${n}</strong><code>${esc(s.replace('var(', '').replace(')', ''))}</code></div><p style="font-size:${s};font-family:${f};font-weight:${w}">${t}</p></div>`).join('')}</div></section>
      <section class="sec"><h2 class="h2">그리드 · 간격</h2>
        <div class="grids">
          <div><strong>PC 1280</strong><p class="muted">12단 · 본문 최대 1200px · 단 사이 24px · 결과 화면 = 필터 3단 + 목록 9단</p><div class="grid-demo g12">${'<span></span>'.repeat(12)}</div></div>
          <div><strong>모바일 390</strong><p class="muted">4단 · 좌우 여백 16px · 단 사이 12px · 필터는 아래에서 올라오는 시트</p><div class="grid-demo g4">${'<span></span>'.repeat(4)}</div></div>
        </div>
        <div class="spaces">${[['--s1', 4], ['--s2', 8], ['--s3', 12], ['--s4', 16], ['--s5', 24], ['--s6', 32], ['--s7', 48]].map(([v, n]) => `<div class="space"><span style="width:var(${v})"></span><code>${v} · ${n}px</code></div>`).join('')}</div>
      </section>
      <section class="sec"><h2 class="h2">서지 정보 위계 규칙</h2>
        <table class="rtable"><thead><tr><th>순위</th><th>정보</th><th>표현</th><th>여백</th></tr></thead><tbody>
          <tr><td data-label="순위">1순위</td><td data-label="정보">제목 · 부제</td><td data-label="표현">17px 제목 글꼴 굵게, 본문 진하게</td><td data-label="여백">아래 4px</td></tr>
          <tr><td data-label="순위">2순위</td><td data-label="정보">저자 · 발행 정보(간행물·권호·연월·쪽)</td><td data-label="표현">14~15px 본문색, 한 줄씩</td><td data-label="여백">줄 사이 2px</td></tr>
          <tr><td data-label="순위">3순위</td><td data-label="정보">키워드 · 초록 · 인용/열람</td><td data-label="표현">13px 보조색, 키워드는 칩</td><td data-label="여백">위 8px</td></tr>
          <tr><td data-label="순위">숨김</td><td data-label="정보">저자 소속 · 자료 번호 · 언어</td><td data-label="표현">목록에서 빼고 상세 서지 정보 표로</td><td data-label="여백">—</td></tr>
        </tbody></table></section>`;
  }
  function systemComponents() {
    const sample = BY_ID.p5;
    return `<section class="sec"><h2 class="h2">버튼</h2><div class="cmp-row">
        <button class="btn btn-primary">${I.search}<span>기본</span></button><button class="btn btn-secondary">보조</button><button class="btn btn-ghost">텍스트</button>
        <button class="btn btn-primary" disabled>사용 불가</button><button class="btn btn-sm btn-secondary">작게</button>${saveBtn(sample)}</div>
        <p class="muted">마우스를 올리면 한 단계 진해지고, 키보드로 이동하면 두꺼운 테두리가 보입니다.</p></section>
      <section class="sec"><h2 class="h2">입력폼 · 검색창 · 자동완성</h2>
        <div class="cmp-col">${searchBox('sys', '정보', 'all')}
          <div class="cmp-row"><input class="input" placeholder="기본 입력"><input class="input is-error" value="잘못된 값" aria-invalid="true"><select class="select"><option>정확도순</option><option>최신순</option></select></div>
          <p class="muted">위 검색창에 글자를 지우고 다시 입력하면 실제 자동완성이 동작합니다.</p></div></section>
      <section class="sec"><h2 class="h2">배지 · 칩</h2><div class="cmp-row">
        <span class="badge t-paper">논문</span><span class="badge t-journal">간행물</span><span class="badge t-book">도서</span>
        <span class="badge acc-free">무료 원문</span><span class="badge acc-sub">구독 기관 열람</span><span class="badge acc-preview">미리보기 제공</span>
        <span class="chip">정보검색</span><span class="chip chip-on">논문 ${I.x}</span></div></section>
      <section class="sec"><h2 class="h2">필터</h2><div class="card cmp-filter"><div class="filters-head"><h2>결과 좁히기</h2><a class="link-sm" href="#/system?tab=components">초기화</a></div>${filterForm(searchState({ type: 'paper' }), runSearch(searchState({})).facets, true)}</div></section>
      <section class="sec"><h2 class="h2">카드 · 결과 항목</h2><div class="rlist">${resultItem(sample, ['검색'])}</div></section>
      <section class="sec"><h2 class="h2">표 (모바일에서는 카드형)</h2>${infoTable([['자료 유형', '학술지 논문'], ['권호', '제41권 제2호'], ['쪽수', '23–49쪽']])}</section>
      <section class="sec"><h2 class="h2">페이지네이션</h2>${pager(searchState({ page: '2' }), 4)}</section>
      <section class="sec"><h2 class="h2">빈 상태 · 알림</h2><div class="card">${emptyState('검색 결과가 없습니다', '다른 검색어로 다시 찾아보세요.')}</div>
        <div class="cmp-row"><button class="btn btn-secondary" data-action="toast-demo">저장 알림 띄워 보기</button></div></section>`;
  }

  /* ---------- 화면: 시안 검토 ---------- */
  // 시안 썸네일 — 실제 검색 결과 데이터로 그린 축소 화면(시안별 스타일은 .v-A / .v-B 에서)
  function miniShot() {
    const st = searchState({ q: '검색' });
    const res = runSearch(st);
    const items = res.list.slice(0, 3);
    return `<div class="ms">
      <div class="ms-gnb">${I.logo}<b>서가온</b><span>논문</span><span>간행물</span><span>도서</span><span>주제별 탐색</span></div>
      <div class="ms-band"><div class="ms-sbox"><span>전체</span><em>검색</em><i>${I.search}</i></div></div>
      <div class="ms-body">
        <div class="ms-filter"><b>결과 좁히기</b>${['논문', '간행물', '도서', '2025년', '2024년'].map((l, i) => `<span class="${i === 0 ? 'on' : ''}">${l}</span>`).join('')}</div>
        <div class="ms-list"><p class="ms-count">‘검색’ 검색 결과 <b>${res.list.length}</b>건</p>${items.map(x => `<div class="ms-item">
          <span class="ms-badge t-${x.type}">${TYPE_LABEL[x.type]}</span>
          <p class="ms-t">${esc(x.title)}</p>
          <p class="ms-a">${x.type === 'journal' ? esc(x.society) : esc(names(x))} · ${ym(x)}</p>
          <p class="ms-k">${(x.keywords || []).slice(0, 3).map(k => `#${esc(k)}`).join(' ')}</p></div>`).join('')}</div>
      </div></div>`;
  }
  function viewReview(r) {
    const filter = r.params.status || '';
    const list = S.feedback.filter(f => !filter || f.status === filter).sort((a, b) => b.at.localeCompare(a.at));
    const pending = S.feedback.filter(f => f.status === '접수').length;
    const roleNote = S.role !== 'reviewer' ? `<div class="notice">이 화면은 <b>기획 담당자</b>용입니다. <button class="link-btn" data-action="role" data-v="reviewer">기획 담당자로 보기</button>로 바꾸면 화면마다 의견 버튼이 생깁니다.</div>` : '';
    const variantCard = (v, name, desc, points) => `<div class="vcard card${S.selected === v ? ' is-selected' : ''}">
      <div class="vcard-preview v-${v}" aria-hidden="true">${miniShot()}</div>
      <div class="vcard-body"><div class="vcard-h"><h3>${v}안 · ${name}</h3>${S.selected === v ? '<span class="badge acc-free">선정안</span>' : ''}</div>
        <p class="muted">${desc}</p><ul class="dots">${points.map(p => `<li>${p}</li>`).join('')}</ul>
        <div class="cmp-row"><button class="btn btn-secondary btn-sm" data-action="variant" data-v="${v}"${S.variant === v ? ' disabled' : ''}>${S.variant === v ? '지금 보는 중' : '이 안으로 미리보기'}</button>
        <button class="btn btn-primary btn-sm" data-action="pick" data-v="${v}"${S.selected === v ? ' disabled' : ''}>${S.selected === v ? '선정됨' : '이 안으로 선정'}</button></div></div></div>`;
    const rows = list.length ? `<table class="rtable fb-table"><thead><tr><th>화면</th><th>의견</th><th>시안</th><th>날짜</th><th>상태</th><th><span class="sr-only">관리</span></th></tr></thead><tbody>
      ${list.map(f => { const s = SCREENS.find(x => x[0] === f.screen); return `<tr>
        <td data-label="화면"><a href="${s ? s[2] : f.screen}">${s ? s[1] : esc(f.screen)}</a></td>
        <td data-label="의견" class="fb-text">${esc(f.text)}</td>
        <td data-label="시안">${f.variant}안</td>
        <td data-label="날짜">${f.at}</td>
        <td data-label="상태"><label class="sr-only" for="st-${f.id}">상태</label><select id="st-${f.id}" class="select select-sm st-${STATUSES.indexOf(f.status)}" data-fbstatus="${f.id}">${STATUSES.map(s2 => `<option${s2 === f.status ? ' selected' : ''}>${s2}</option>`).join('')}</select></td>
        <td class="td-act"><button class="btn btn-ghost btn-sm" data-action="fb-del" data-id="${f.id}">삭제</button></td></tr>`; }).join('')}</tbody></table>`
      : emptyState('이 상태의 의견이 없습니다', '', '');
    const cnt = s => S.feedback.filter(f => !s || f.status === s).length;
    return `<div class="wrap page-review">
      <div class="page-head"><h1>시안 검토</h1><p class="muted">시안 2종 중 1종을 고르고, 선정안은 2회까지 묶어서 수정 요청합니다.</p></div>
      ${roleNote}
      <section class="sec"><h2 class="h2">시안 비교</h2><div class="two-col">
        ${variantCard('A', '전통 학술형', '명조 제목과 가는 구분선으로 인쇄물 같은 차분함을 살린 안.', ['제목 명조체 · 본문 고딕', '결과 사이를 선으로 구분, 상자 없음', '모서리 4px'])}
        ${variantCard('B', '모던 카드형', '결과를 카드로 묶어 터치 영역이 분명한 안. 모바일에서 특히 읽기 편합니다.', ['제목·본문 모두 고딕', '결과마다 흰 카드 + 옅은 배경', '모서리 12px'])}
      </div></section>
      <section class="sec card pad round">
        <div class="round-h"><div><h2 class="h2">선정안 수정 요청</h2><p class="muted">계약 범위: 수정 2회. 접수된 의견을 묶어 한 번에 보냅니다.</p></div>
          <div class="round-meter" aria-label="수정 ${S.rounds}회 사용"><span class="${S.rounds >= 1 ? 'on' : ''}">1회</span><span class="${S.rounds >= 2 ? 'on' : ''}">2회</span></div></div>
        ${S.rounds >= 2 ? '<p class="notice">수정 2회를 모두 사용했습니다. 이후 수정은 별도 협의 대상입니다.</p>' : `<button class="btn btn-primary" data-action="round"${pending ? '' : ' disabled'}>접수된 의견 ${pending}건으로 ${S.rounds + 1}차 수정 요청</button>${pending ? '' : '<span class="muted hint">접수 상태 의견이 있어야 보낼 수 있습니다.</span>'}`}
      </section>
      <section class="sec">
        <div class="sec-head"><h2 class="h2">화면별 의견 <span class="muted">${S.feedback.length}건</span></h2></div>
        <div class="tabs tabs-sm">${['', ...STATUSES].map(s => `<a href="${href('/review', { status: s })}" class="${filter === s ? 'on' : ''}">${s || '전체'} ${cnt(s)}</a>`).join('')}</div>
        ${rows}
        <form class="card pad fb-form" data-fbform>
          <h3>의견 추가</h3>
          <div class="form-row"><label for="fb-screen">화면</label><select id="fb-screen" class="select" name="screen">${SCREENS.map(s => `<option value="${s[0]}">${s[1]}</option>`).join('')}</select></div>
          <div class="form-row"><label for="fb-text">내용</label><textarea id="fb-text" class="input" name="text" rows="3" maxlength="200" placeholder="예) 검색 결과에서 발행 연도를 제목 옆으로 옮겨 주세요." required></textarea></div>
          <div class="form-foot"><span class="muted">${S.variant}안 기준으로 기록됩니다</span><button class="btn btn-primary" type="submit" disabled>의견 등록</button></div>
        </form>
      </section>
      <section class="sec card pad">
        <h2 class="h2">아직 정하지 않은 범위에 대한 제안</h2>
        <ol class="prose-list">
          <li><b>작업 분량 조율</b> — 논문·간행물·도서 상세 3종을 <a href="#/paper/p1?anatomy=1">공통 템플릿 1종 + 본문 변형</a>으로 묶으면, 머리·행동 버튼·서지 정보 표·관련 자료를 한 번만 설계하면 됩니다. 절약한 분량을 검색 결과 화면의 정보 위계 검증에 쓰는 편을 권합니다.</li>
          <li><b>나머지 화면 확장</b> — 이번에 만드는 버튼·카드·표·필터·페이지네이션 컴포넌트가 다른 화면에서도 그대로 쓰이도록 정리해 두면, 확장 시 새로 그릴 것은 화면 배치뿐입니다.</li>
          <li><b>확인이 필요한 부분</b> — 기존 GNB 메뉴 항목과 순서, 자료 유형별 꼭 보여야 하는 서지 항목, 기관 인증·구독 안내 문구의 위치.</li>
        </ol>
      </section>
    </div>`;
  }

  function viewNotFound() {
    return `<div class="wrap">${emptyState('찾는 화면이 없습니다', '주소가 바뀌었거나 삭제된 자료입니다.', '<a class="btn btn-primary" href="#/">처음으로</a>')}</div>`;
  }

  /* ---------- 오버레이 ---------- */
  let lastFocus = null;
  function openOverlay({ title, body, foot = '', kind = 'modal', wide = false }) {
    lastFocus = document.activeElement;
    $('#overlay-root').innerHTML = `<div class="ov ov-${kind}" data-ov>
      <div class="ov-back" data-action="close"></div>
      <div class="ov-panel${wide ? ' is-wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="ov-title">
        <div class="ov-head"><h2 id="ov-title">${title}</h2><button class="btn-icon" data-action="close" aria-label="닫기">${I.x}</button></div>
        <div class="ov-body">${body}</div>${foot ? `<div class="ov-foot">${foot}</div>` : ''}
      </div></div>`;
    requestAnimationFrame(() => { const f = $('#overlay-root [data-autofocus]') || $('#overlay-root .ov-panel button'); f && f.focus(); });
  }
  function closeOverlay() { $('#overlay-root').innerHTML = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${I.check}<span>${esc(msg)}</span>`;
    $('#toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 2200);
    setTimeout(() => el.remove(), 2600);
  }

  function citeText(x, style) {
    const au = names(x).replace(/ · /g, ', ');
    if (x.type === 'paper') {
      const j = BY_ID[x.journal];
      if (style === 'apa') return `${au} (${x.year}). ${x.title}${x.subtitle ? ': ' + x.subtitle : ''}. ${j.title}, ${x.vol}(${x.no}), ${x.pages}.`;
      return `${au}, 「${x.title}${x.subtitle ? ' — ' + x.subtitle : ''}」, 『${j.title}』 제${x.vol}권 제${x.no}호, ${j.society}, ${x.year}, ${x.pages}쪽.`;
    }
    if (style === 'apa') return `${au} (${x.year}). ${x.title}${x.subtitle ? ': ' + x.subtitle : ''}. ${x.publisher}.`;
    return `${au}, 『${x.title}${x.subtitle ? ' — ' + x.subtitle : ''}』, ${x.publisher}, ${x.year}.`;
  }
  function openCite(id) {
    const x = BY_ID[id];
    openOverlay({
      title: '인용하기',
      body: [['ko', '국문 학술지 형식'], ['apa', 'APA 형식']].map(([s, l]) => `<div class="cite"><strong>${l}</strong><p class="cite-text" id="cite-${s}">${esc(citeText(x, s))}</p><button class="btn btn-secondary btn-sm" data-action="copy" data-target="cite-${s}">복사</button></div>`).join('')
    });
  }
  function openViewer(id) {
    const x = BY_ID[id];
    const ok = x.access === 'free' || x.access === 'preview';
    const body = ok ? `<div class="viewer"><div class="page-sheet">
        <p class="ps-journal">${x.type === 'paper' ? `${esc(BY_ID[x.journal].title)} 제${x.vol}권 제${x.no}호 (${x.year})` : `${esc(x.publisher)} · ${x.year}`}</p>
        <h3>${esc(x.title)}</h3>${x.subtitle ? `<p class="ps-sub">${esc(x.subtitle)}</p>` : ''}
        <p class="ps-au">${esc(names(x))}</p>
        <p class="ps-h">${x.type === 'paper' ? '국문 초록' : '책을 펴내며'}</p><p class="ps-body">${esc(x.abstract || x.desc)}</p>
        ${x.type === 'book' ? `<p class="ps-h">차례</p><p class="ps-body">${x.toc.slice(0, 4).map(esc).join('<br>')}</p>` : ''}
      </div><p class="muted viewer-note">원문 뷰어 화면은 이번 리디자인 범위 밖이라, 시연에서는 첫 쪽만 보여 줍니다.</p></div>`
      : `<div class="notice">이 자료는 <b>구독 기관</b> 이용자가 열람할 수 있습니다. 소속 기관 인증 후 원문을 볼 수 있습니다.</div>
         <p class="muted">기관 인증 화면은 이번 리디자인 대상 5개 화면에 포함되지 않습니다.</p>`;
    openOverlay({ title: ok ? (x.type === 'book' ? '미리보기' : '원문 보기') : '원문 열람 안내', body, wide: ok });
  }
  function openFilters() {
    const st = searchState(parseHash().params);
    const res = runSearch(st);
    openOverlay({
      kind: 'sheet', title: '결과 좁히기',
      body: `<div class="sheet-filters">${filterForm(st, res.facets, true)}</div>`,
      foot: `<button class="btn btn-ghost" data-action="sheet-reset">초기화</button><button class="btn btn-primary" data-action="sheet-apply" data-autofocus>결과 보기</button>`
    });
  }
  function openDrawer() {
    openOverlay({
      kind: 'drawer', title: '메뉴',
      body: `<nav class="drawer-nav">${[['논문', href('/search', { type: 'paper' })], ['간행물', href('/search', { type: 'journal' })], ['도서', href('/search', { type: 'book' })], ['주제별 탐색', '#/subjects'], ['내 서재', '#/library']].map(([l, h]) => `<a href="${h}" data-action="close-nav">${l}${I.chevR}</a>`).join('')}</nav>`
    });
  }
  function openFeedback() {
    const r = parseHash();
    const sc = screenOf(r);
    const list = S.feedback.filter(f => f.screen === sc.key);
    openOverlay({
      title: `${sc.name} 의견`,
      body: `${list.length ? `<ul class="fb-list">${list.map(f => `<li><span class="badge st-badge st-${STATUSES.indexOf(f.status)}">${f.status}</span><p>${esc(f.text)}</p><span class="muted">${f.at} · ${f.variant}안</span></li>`).join('')}</ul>` : '<p class="muted">이 화면에 남긴 의견이 아직 없습니다.</p>'}
        <form class="fb-form" data-fbform data-screen="${sc.key}">
          <label for="fb-q" class="sr-only">의견</label>
          <textarea id="fb-q" class="input" name="text" rows="3" maxlength="200" placeholder="이 화면에서 바꾸고 싶은 점을 적어 주세요." required data-autofocus></textarea>
          <div class="form-foot"><a class="link-sm" href="#/review" data-action="close-nav">전체 의견 보기</a><button class="btn btn-primary" type="submit" disabled>의견 등록</button></div>
        </form>`
    });
  }

  /* ---------- 검색창 자동완성 ---------- */
  function doSearch(q, f) {
    if (q) { S.recent = [q, ...S.recent.filter(x => x !== q)].slice(0, 8); save(); }
    go('/search', { q, f: f && f !== 'all' ? f : '' });
  }
  function bindSearchBoxes() {
    $$('form[data-sbox]').forEach(form => {
      const input = form.elements.q, ac = $('.ac', form), clear = $('[data-clear]', form);
      let items = [], idx = -1;
      const close = () => { ac.hidden = true; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
      function draw(v) {
        if (!items.length) {
          if (v) { ac.innerHTML = `<p class="ac-none">‘${esc(v)}’로 시작하는 추천어가 없습니다. Enter로 그대로 검색할 수 있습니다.</p>`; ac.hidden = false; input.setAttribute('aria-expanded', 'true'); }
          else close();
          return;
        }
        let html = '', g = null;
        items.forEach((it, i) => {
          if (it.group !== g) { if (g !== null) html += '</ul>'; g = it.group; html += `<p class="ac-g">${g}</p><ul>`; }
          const id = `${ac.id}-${i}`;
          if (it.kind === 'item') html += `<li id="${id}" role="option" data-i="${i}" class="ac-item ac-doc"><span class="badge t-${it.item.type} badge-xs">${TYPE_LABEL[it.item.type]}</span><span class="ac-t">${hl(it.item.title, [v])}</span><span class="ac-m">${it.item.year}</span></li>`;
          else html += `<li id="${id}" role="option" data-i="${i}" class="ac-item">${it.recent ? I.clock : I.search}<span class="ac-t">${hl(it.text, [v])}</span>${it.field === 'author' ? '<span class="ac-m">저자</span>' : ''}${it.recent ? `<button class="ac-del" data-del="${esc(it.text)}" aria-label="${esc(it.text)} 지우기">${I.x}</button>` : ''}</li>`;
        });
        html += '</ul>';
        ac.innerHTML = html; ac.hidden = false; input.setAttribute('aria-expanded', 'true');
      }
      function update() { const v = input.value.trim(); clear.hidden = !input.value; items = suggest(v); idx = -1; draw(v); }
      function mark() {
        $$('.ac-item', ac).forEach((li, i) => li.classList.toggle('is-on', i === idx));
        if (idx >= 0) { input.setAttribute('aria-activedescendant', `${ac.id}-${idx}`); $(`#${ac.id}-${idx}`)?.scrollIntoView({ block: 'nearest' }); }
      }
      function pick(it) { close(); if (it.kind === 'item') go(`/${it.item.type}/${it.item.id}`); else doSearch(it.text, it.field || form.elements.f.value); }
      input.addEventListener('input', update);
      input.addEventListener('focus', update);
      input.addEventListener('blur', () => setTimeout(close, 150));
      input.addEventListener('keydown', e => {
        if (e.key === 'Escape') { close(); return; }
        if (ac.hidden || !items.length) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); idx = (idx + 1) % items.length; mark(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); idx = idx <= 0 ? items.length - 1 : idx - 1; mark(); }
        else if (e.key === 'Enter' && idx >= 0) { e.preventDefault(); pick(items[idx]); }
      });
      ac.addEventListener('mousedown', e => {
        e.preventDefault();
        const del = e.target.closest('[data-del]');
        if (del) { S.recent = S.recent.filter(q => q !== del.dataset.del); save(); update(); return; }
        const li = e.target.closest('[data-i]');
        if (li) pick(items[+li.dataset.i]);
      });
      // 시연·캡처용: 주소의 ?ac=검색어 로 '입력 중' 상태(후보 목록 + 키보드 선택 하이라이트)를 그대로 재현
      form.demoType = (v, i) => { input.value = v; clear.hidden = false; items = suggest(v); idx = Math.min(i, items.length - 1); draw(v); mark(); };
      clear.addEventListener('click', () => { input.value = ''; input.focus(); update(); });
      form.addEventListener('submit', e => { e.preventDefault(); close(); doSearch(input.value.trim(), form.elements.f.value); });
    });
  }

  /* ---------- 렌더 ---------- */
  const isPreview = () => S.device === 'mobile' && window.matchMedia('(min-width: 600px)').matches;
  let lastPath = null;
  function render() {
    const r = parseHash();
    if ((r.params.role === 'reader' || r.params.role === 'reviewer') && S.role !== r.params.role) { S.role = r.params.role; save(); }    document.documentElement.dataset.variant = S.variant;
    document.documentElement.dataset.role = S.role;
    $('#stage').classList.toggle('is-mobile', S.device === 'mobile');
    demobar(r);
    let body, title;
    switch (r.parts[0]) {
      case undefined: body = viewHome(); title = '메인'; break;
      case 'search': body = viewSearch(r); title = '검색 결과'; break;
      case 'paper': body = viewPaper(r); title = BY_ID[r.parts[1]]?.title || '논문'; break;
      case 'journal': body = viewJournal(r); title = BY_ID[r.parts[1]]?.title || '간행물'; break;
      case 'book': body = viewBook(r); title = BY_ID[r.parts[1]]?.title || '도서'; break;
      case 'library': body = viewLibrary(); title = '내 서재'; break;
      case 'subjects': body = viewSubjects(); title = '주제별 탐색'; break;
      case 'system': body = viewSystem(r); title = '디자인 시스템'; break;
      case 'review': body = viewReview(r); title = '시안 검토'; break;
      default: body = viewNotFound(); title = '없는 화면';
    }
    $('#app').innerHTML = gnb(r) + `<main id="main" class="main">${body}</main>` + footer();
    fab(r);
    bindSearchBoxes();
    fitPlaceholders();
    if (r.params.ac) { const f = $('form.sbox-hero') || $('form.sbox-band'); f && f.demoType(r.params.ac, 1); }
    $$('[data-clamp]').forEach(c => { if (c.scrollHeight <= c.clientHeight + 2) { c.classList.add('is-open'); c.nextElementSibling.hidden = true; } });
    document.title = `${title} · 서가온 학술 라이브러리 (시안)`;
    if (r.path !== lastPath) {
      if (isPreview()) $('#scroller').scrollTop = 0; else window.scrollTo(0, 0);
    }
    lastPath = r.path;
  }
  const rerender = () => { lastPath = parseHash().path; render(); };
  // 좁은 검색창(모바일)에서는 잘리지 않는 짧은 안내 문구로 바꾼다
  function fitPlaceholders() {
    $$('.sbox input[name="q"]').forEach(i => {
      i.placeholder = i.closest('.sbox').clientWidth < 560 ? '제목·저자·키워드 검색' : '논문 제목, 저자, 키워드를 입력하세요';
    });
  }
  window.addEventListener('resize', fitPlaceholders);

  /* ---------- 이벤트 ---------- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-action]');
    if (dbOpen && (!t || t.dataset.action !== 'db-more') && (!e.target.closest('#db-menu') || t || e.target.closest('a'))) {
      dbOpen = false; $('#db-menu').hidden = true; $('.db-more').setAttribute('aria-expanded', 'false');
    }
    if (!t) return;
    const a = t.dataset.action, id = t.dataset.id, v = t.dataset.v;
    switch (a) {
      case 'db-more': dbOpen = !dbOpen; $('#db-menu').hidden = !dbOpen; t.setAttribute('aria-expanded', String(dbOpen)); break;
      case 'role': S.role = v; save(); toast(v === 'reviewer' ? '기획 담당자로 보는 중 — 화면마다 의견 버튼이 생깁니다' : '이용자로 보는 중');
        if (parseHash().params.role) { const r = parseHash(); const p = { ...r.params }; delete p.role; go(r.path, p); } else rerender(); break;
      case 'variant': S.variant = v; save(); rerender(); toast(`${v}안으로 보는 중`); break;
      case 'device': S.device = v; save(); rerender(); break;
      case 'reset': localStorage.removeItem(KEY); S = seedState(); save(); closeOverlay(); rerender(); toast('시드 데이터로 되돌렸습니다'); break;
      case 'save': {
        const x = BY_ID[id];
        if (S.library[id]) { delete S.library[id]; toast('내 서재에서 뺐습니다'); }
        else { S.library[id] = { savedAt: today(), memo: '' }; toast(`‘${x.title}’을(를) 내 서재에 담았습니다`); }
        save(); rerender(); break;
      }
      case 'cite': openCite(id); break;
      case 'viewer': openViewer(id); break;
      case 'copy': {
        const txt = $('#' + t.dataset.target).textContent;
        const done = () => toast('인용 문구를 복사했습니다');
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(done, done); else done();
        break;
      }
      case 'close': closeOverlay(); break;
      case 'close-nav': $('#overlay-root').innerHTML = ''; break;
      case 'drawer': openDrawer(); break;
      case 'filters': openFilters(); break;
      case 'sheet-apply': case 'sheet-reset': {
        const r = parseHash(); const st = searchState(r.params);
        const pick = k => a === 'sheet-reset' ? [] : $$(`[data-sfilter="${k}"]:checked`, $('#overlay-root')).map(i => i.value);
        const next = searchParams(st, { type: pick('type'), year: pick('year'), subj: pick('subj'), free: a === 'sheet-reset' ? false : !!$('[data-sfilter="free"]:checked', $('#overlay-root')) });
        $('#overlay-root').innerHTML = '';
        go('/search', next); break;
      }
      case 'dense': S.dense = v === '1'; save(); rerender(); break;
      case 'guide-toggle': S.guideOpen = !guideOpen(); save(); rerender(); break;
      case 'recent-del': S.recent = S.recent.filter(q => q !== t.dataset.q); save(); rerender(); break;
      case 'recent-clear': S.recent = []; save(); rerender(); toast('최근 검색어를 모두 지웠습니다'); break;
      case 'jump': { const el = document.getElementById(t.dataset.target); el && el.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
      case 'expand': { const c = t.previousElementSibling; const open = c.classList.toggle('is-open'); t.innerHTML = `${open ? '접기' : '더 보기'} ${I.chevD}`; t.classList.toggle('is-open', open); break; }
      case 'fb-open': openFeedback(); break;
      case 'fb-del': S.feedback = S.feedback.filter(f => f.id !== id); save(); rerender(); toast('의견을 삭제했습니다'); break;
      case 'pick': S.selected = v; S.variant = v; save(); rerender(); toast(`${v}안을 선정안으로 표시했습니다`); break;
      case 'round': {
        const n = S.feedback.filter(f => f.status === '접수').length;
        if (!n || S.rounds >= 2) break;
        S.feedback.forEach(f => { if (f.status === '접수') f.status = '반영 예정'; });
        S.rounds++; save(); rerender(); toast(`${S.rounds}차 수정 요청으로 의견 ${n}건을 보냈습니다`); break;
      }
      case 'toast-demo': toast('저장했습니다'); break;
    }
  });

  document.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-filter]')) {
      const r = parseHash(); const st = searchState(r.params); const k = t.dataset.filter;
      const over = k === 'free' ? { free: t.checked } : { [k]: t.checked ? [...st[k], t.value] : st[k].filter(x => x !== t.value) };
      go('/search', searchParams(st, over));
    } else if (t.matches('[data-sort]')) {
      const st = searchState(parseHash().params); go('/search', searchParams(st, { sort: t.value }));
    } else if (t.matches('[data-memo]')) {
      const L = S.library[t.dataset.memo];
      if (L && L.memo !== t.value.trim()) { L.memo = t.value.trim(); save(); toast('메모를 저장했습니다'); }
    } else if (t.matches('[data-fbstatus]')) {
      const f = S.feedback.find(x => x.id === t.dataset.fbstatus);
      if (f) { f.status = t.value; save(); rerender(); toast(`상태를 ‘${t.value}’(으)로 바꿨습니다`); }
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.matches('[data-memo]')) { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape' && $('#overlay-root [data-ov]')) closeOverlay();
  });
  document.addEventListener('input', e => {
    const form = e.target.closest('[data-fbform]');
    if (form) $('button[type="submit"]', form).disabled = !form.elements.text.value.trim();
  });
  document.addEventListener('submit', e => {
    const form = e.target.closest('[data-fbform]');
    if (!form) return;
    e.preventDefault();
    const text = form.elements.text.value.trim();
    if (!text) return;
    const screen = form.dataset.screen || form.elements.screen.value;
    S.feedback.push({ id: 'f' + (++S.seq), screen, text, status: '접수', at: today(), variant: S.variant });
    save();
    const inModal = !!form.closest('#overlay-root');
    rerender();
    if (inModal) openFeedback();
    toast('의견을 등록했습니다');
  });

  window.addEventListener('hashchange', () => { if ($('#overlay-root [data-ov]')) $('#overlay-root').innerHTML = ''; render(); });
  window.addEventListener('storage', e => { if (e.key === KEY) { S = load(); rerender(); } });
  render();
})();
