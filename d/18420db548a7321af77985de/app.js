/* 머니온에어(가칭) 시안 — 순수 JS, 해시 라우팅, localStorage 저장 */
(function () {
  'use strict';

  const KEY = 'moneyonair_demo_v3';
  const RKEY = 'moneyonair_role';
  let S = load();
  let role = localStorage.getItem(RKEY) || 'guest';
  let timers = [];
  let viewAs = null, lastHash = null;
  const ui = { vodCat: '전체', vodQ: '', schedCat: '전체', memQ: '', memStatus: '전체', payMonth: '전체', editB: null, join: null };

  /* ── store ── */
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.experts) return s; } catch (e) { /* fallthrough */ }
    const s = window.makeSeed(); localStorage.setItem(KEY, JSON.stringify(s)); return s;
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }

  /* ── helpers ── */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = (n) => n.toLocaleString('ko-KR') + '원';
  const pad = (n) => String(n).padStart(2, '0');
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const fDate = (iso) => { const d = new Date(iso); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; };
  const fMD = (iso) => { const d = new Date(iso); return `${d.getMonth() + 1}/${d.getDate()}(${DOW[d.getDay()]})`; };
  const fTime = (iso) => { const d = new Date(iso); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  const dayKey = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  function dayLabel(iso) {
    const t = new Date(); const d = new Date(iso);
    const diff = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
    return diff === 0 ? '오늘 ' + fMD(iso) : diff === 1 ? '내일 ' + fMD(iso) : diff === -1 ? '어제 ' + fMD(iso) : fMD(iso);
  }
  const expert = (id) => S.experts.find(e => e.id === id) || { name: '알 수 없음', color: '#888', title: '' };
  // viewAs: #...?as=m4 로 다른 시드 회원 상태를 저장 없이 잠깐 본다 (검수용 — 해지 예약 상태 등)
  const me = () => role === 'guest' ? null : S.members.find(m => m.id === (viewAs || S.currentUserId));
  const planOf = (id) => window.PLANS.find(p => p.id === id);
  const STATUS = { active: ['구독중', 'b-ok'], canceling: ['해지 예정', 'b-warn'], expired: ['만료', 'b-ended'], suspended: ['이용정지', 'b-bad'] };
  const statusBadge = (s) => `<span class="badge ${STATUS[s][1]}">${STATUS[s][0]}</span>`;
  const planBadge = (p) => `<span class="badge ${p === 'premium' ? 'b-premium' : 'b-basic'}">${planOf(p).name}</span>`;
  const bBadge = (b) => b.status === 'live' ? '<span class="badge b-live">LIVE</span>' : b.status === 'scheduled' ? '<span class="badge b-sched">예정</span>' : '<span class="badge b-ended">종료</span>';
  // 전문가는 인물 초상(실사 슬롯 → 없으면 일러스트), 일반 회원은 이니셜
  function avatar(e, cls) {
    const a = e.id && (window.ASSETS || {})[e.id];
    if (a && a.photo) return `<span class="avatar ${cls || ''}" aria-hidden="true"><img src="${esc(a.photo)}" alt=""></span>`;
    if (e.look) return `<span class="avatar ${cls || ''}" style="background:${e.color}" aria-hidden="true">${portraitSVG(e)}</span>`;
    return `<span class="avatar ${cls || ''}" style="background:${e.color}" aria-hidden="true">${esc(e.name.slice(0, 1))}</span>`;
  }
  function hasAccess(u) { return u && (u.status === 'active' || u.status === 'canceling'); }
  function canWatch(u, item) { return hasAccess(u) && (item.plan === 'basic' || u.plan === 'premium'); }
  function addMonth(iso) { const d = new Date(iso); d.setMonth(d.getMonth() + 1); return d.toISOString(); }

  const ICON = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    live: '<circle cx="12" cy="12" r="3"/><path d="M6.3 6.3a8 8 0 0 0 0 11.4M17.7 6.3a8 8 0 0 1 0 11.4"/>',
    vod: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
    expert: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    my: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 10h8M8 14h5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    empty: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 9h18"/>',
    check: '<path d="M5 12l5 5 9-10"/>'
  };
  const ico = (n, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
  const empty = (title, sub, cta) => `<div class="empty">${ico('empty', 36)}<strong>${title}</strong><div class="small">${sub || ''}</div>${cta ? `<div class="mt">${cta}</div>` : ''}</div>`;

  /* 결정적 난수 → 썸네일/플레이어용 차트 */
  function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const CATCOLOR = { '국내주식': ['#123456', '#5fd1b6'], '해외주식': ['#1b2f5a', '#7fb2ff'], 'ETF·연금': ['#2a2350', '#b7a4ff'], '채권·금리': ['#17323b', '#8fd3e8'], '부동산': ['#3a2717', '#f2b880'], '시황': ['#10293a', '#ffd479'] };

  /* 인물 일러스트 — 머리 중심이 (0,0), 머리 반지름 10 */
  function personSVG(look) {
    const L = Object.assign({ hair: 'short' }, look); const hc = L.hairC || '#222'; const sk = L.skin || '#e5bf9f'; const su = L.suit || '#2b3a4a';
    const back = { long: `<path d="M-12.5,-2 C-13.5,-16 13.5,-16 12.5,-2 L14,20 L-14,20 Z" fill="${hc}"/>`, bob: `<path d="M-12,-2 C-13,-15 13,-15 12,-2 L12.5,9 L-12.5,9 Z" fill="${hc}"/>`, tied: `<circle cx="0" cy="-13" r="4.6" fill="${hc}"/>` }[L.hair] || '';
    const front = {
      short: `<path d="M-10.6,-1 C-11.4,-12.5 -5,-14.6 0,-14.6 C6,-14.6 11.4,-11.5 10.6,-1 C9,-6.5 4,-8.4 -2,-8 C-6,-7.6 -9.2,-5 -10.6,-1Z" fill="${hc}"/>`,
      crop: `<path d="M-10.4,-2.5 C-10.4,-12 -5,-13.6 0,-13.6 C5,-13.6 10.4,-12 10.4,-2.5 C8,-7 4,-8.6 0,-8.6 C-4,-8.6 -8,-7 -10.4,-2.5Z" fill="${hc}"/>`,
      side: `<path d="M-10.8,0 C-11.6,-12 -4,-15 1,-14.6 C7,-14.2 11.6,-10.5 10.8,0 C10,-5 7,-8.8 3,-9.2 C-1,-8 -7,-6 -10.8,0Z" fill="${hc}"/>`,
      long: `<path d="M-10.6,1 C-11.2,-12 -4,-14.6 0,-14.6 C6,-14.6 11.2,-11 10.6,1 C9.5,-5 6,-8.6 1,-9 C-4,-7.6 -8.6,-4 -10.6,1Z" fill="${hc}"/>`,
      bob: `<path d="M-10.8,2 C-11.4,-12 -4,-14.6 0,-14.6 C6,-14.6 11.4,-12 10.8,2 C10,-4 6,-7.4 0,-7.6 C-6,-7.4 -10,-4 -10.8,2Z" fill="${hc}"/>`,
      tied: `<path d="M-10.4,-1 C-11,-12 -5,-14 0,-14 C5,-14 11,-12 10.4,-1 C9,-6.6 5,-8.4 0,-8.4 C-5,-8.4 -9,-6.6 -10.4,-1Z" fill="${hc}"/>`
    }[L.hair] || '';
    const light = parseInt(su.slice(1, 3), 16) > 180;
    return `${back}<path d="M-23,42 C-23,22 -14,15 0,14 C14,15 23,22 23,42 Z" fill="${su}"/><path d="M-5.5,14 L0,26 L5.5,14 Z" fill="${light ? '#3b4654' : '#f4f6f8'}"/>${light ? '' : '<path d="M-1.4,16 L1.4,16 L2.2,26 L0,28.5 L-2.2,26 Z" fill="#7a2f35"/>'}<rect x="-3.6" y="7" width="7.2" height="8" rx="2" fill="${sk}"/><ellipse cx="0" cy="0" rx="10" ry="11" fill="${sk}"/><circle cx="-3.6" cy="0.6" r="1.1" fill="#2a211c"/><circle cx="3.6" cy="0.6" r="1.1" fill="#2a211c"/><path d="M-2.6,5.4 Q0,7.2 2.6,5.4" stroke="#9c5a4a" stroke-width="1" fill="none" stroke-linecap="round"/>${L.glasses ? '<g fill="none" stroke="#2a2a2a" stroke-width=".8"><circle cx="-3.8" cy="0.6" r="2.8"/><circle cx="3.8" cy="0.6" r="2.8"/><path d="M-1,0.6 H1"/></g>' : ''}${front}`;
  }
  function portraitSVG(e) {
    const id = 'pc' + e.id;
    return `<svg viewBox="-20 -20 40 40"><defs><clipPath id="${id}"><circle r="20"/></clipPath></defs><g clip-path="url(#${id})"><circle r="20" fill="${e.color}"/><circle r="20" fill="#fff" fill-opacity=".12"/><g transform="translate(0,-1) scale(.92)">${personSVG(e.look)}</g></g></svg>`;
  }

  /* 방송 장면 썸네일 — 진행자 + 뒤편 화면(자료) + 하단 자막바. 실사 슬롯(ASSETS.scene)이 있으면 사진 사용.
     분야·이름은 자막바에만 — 차트는 뒤편 화면 안에 갇혀 있어 글자와 겹치지 않는다 */
  function sceneSVG(seed, e, cat, title, noCaption) {
    const r = rng(seed); const [bg, fg] = CATCOLOR[cat] || ['#123456', '#5fd1b6'];
    const left = r() < 0.5; const px = left ? 46 : 114; const sx = left ? 84 : 8;
    let y = 30 + r() * 10, pts = [], bars = '';
    for (let i = 0; i <= 12; i++) { y = Math.max(20, Math.min(50, y + (r() - 0.5) * 9)); pts.push(`${sx + 5 + i * 5.4},${y.toFixed(1)}`); }
    for (let i = 0; i < 6; i++) { const h = 4 + r() * 10; bars += `<rect x="${sx + 8 + i * 10}" y="${56 - h}" width="5" height="${h}" fill="${fg}" opacity=".25"/>`; }
    const gid = 'sg' + seed;
    return `<svg viewBox="0 0 160 90" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(title)} 방송 장면"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="#08121c"/></linearGradient><radialGradient id="${gid}l" cx="${px / 160}" cy=".35" r=".45"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="160" height="90" fill="url(#${gid})"/><rect width="160" height="90" fill="url(#${gid}l)"/>
      ${[0, 1, 2, 3].map(i => `<rect x="${i * 40 + 4}" y="6" width="32" height="2" rx="1" fill="#fff" fill-opacity=".05"/>`).join('')}
      <rect x="${sx}" y="12" width="68" height="48" rx="2" fill="#0a1824" stroke="${fg}" stroke-opacity=".35"/><rect x="${sx}" y="12" width="68" height="7" fill="${fg}" fill-opacity=".14"/>
      ${bars}<polyline points="${pts.join(' ')}" fill="none" stroke="${fg}" stroke-width="1.4" stroke-linejoin="round"/>
      <g transform="translate(${px},40) scale(.95)">${personSVG(e.look)}</g>
      <rect x="0" y="68" width="160" height="22" fill="#0c1620"/><rect x="0" y="68" width="160" height="1.2" fill="#fff" fill-opacity=".12"/>
      ${noCaption ? '' : `<rect x="6" y="72.5" width="2" height="11" fill="${fg}"/><text x="11" y="77.6" font-size="5.2" fill="${fg}" font-family="sans-serif" font-weight="700">${esc(cat)}</text><text x="11" y="84.2" font-size="5.6" fill="#fff" font-family="sans-serif" font-weight="700">${esc(e.name)} · ${esc(e.title || '')}</text>`}
    </svg>`;
  }
  function thumbArt(seed, e, cat, title, noCaption) {
    const a = e.id && (window.ASSETS || {})[e.id];
    if (a && a.scene) return `<img class="scene" src="${esc(a.scene)}" alt="${esc(title)} 방송 장면" loading="lazy">`;
    return sceneSVG(seed, e, cat, title, noCaption);
  }
  // 플레이어 바로 아래 붙는 설명 — 플레이어 안 흐린 글씨 대신, 어디가 솔루션 영역인지 또렷하게
  const embedCap = (txt) => `<div class="embed-cap"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="13" rx="2" stroke-dasharray="3 2"/><path d="M8 21h8M12 17v4"/></svg><span>${txt}</span></div>`;

  /* ── toast / modal ── */
  let toastT;
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2400); }
  function confirmModal(title, body, okLabel, onOk, danger) {
    const m = $('#modal');
    m.innerHTML = `<div class="card" role="dialog" aria-modal="true"><h3>${title}</h3><p class="muted small">${body}</p><div class="btn-row" style="justify-content:flex-end"><button class="btn btn-ghost" data-m="no">취소</button><button class="btn ${danger ? 'btn-live' : ''}" data-m="ok">${okLabel}</button></div></div>`;
    m.hidden = false;
    m.onclick = (e) => { const b = e.target.closest('[data-m]'); if (e.target === m || b) { m.hidden = true; if (b && b.dataset.m === 'ok') onOk(); } };
  }

  /* ── routing ── */
  function parseHash() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    const q = new URLSearchParams(qs || '');
    return { path, q, parts: path.split('/').filter(Boolean) };
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  const MEMBER_NAV = [['#/m/home', '홈', 'home'], ['#/m/live', '라이브', 'live'], ['#/m/vod', '다시보기', 'vod'], ['#/m/experts', '전문가', 'expert'], ['#/m/my', 'MY', 'my']];
  const ADMIN_NAV = [['#/admin', '대시보드'], ['#/admin/onair', '현장 진행'], ['#/admin/members', '회원'], ['#/admin/payments', '결제·구독'], ['#/admin/broadcasts', '방송 편성'], ['#/admin/vod', '다시보기'], ['#/admin/experts', '전문가'], ['#/admin/notices', '공지']];

  function render() {
    timers.forEach(clearInterval); timers = [];
    const { path, q, parts } = parseHash();
    const qr = q.get('role');
    if (qr && ['guest', 'member', 'admin'].includes(qr) && qr !== role) { role = qr; localStorage.setItem(RKEY, role); }
    viewAs = S.members.some(m => m.id === q.get('as')) ? q.get('as') : null;
    // 해시에 담긴 검색 조건(#/m/vod?q=금리&cat=채권·금리)은 해시가 바뀔 때 한 번만 반영 — 이후 입력은 화면에서
    if (location.hash !== lastHash) {
      lastHash = location.hash;
      if (parts[0] === 'm' && parts[1] === 'vod' && !parts[2]) { ui.vodQ = q.get('q') || ''; ui.vodCat = window.CATEGORIES.includes(q.get('cat')) ? q.get('cat') : '전체'; }
    }
    document.querySelectorAll('.roles button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.role === role)));

    let html;
    const isAdmin = parts[0] === 'admin';
    if (path === '/' || parts.length === 0) html = pageGuide();
    else if (isAdmin) html = role === 'admin' ? adminPage(parts) : needAdmin();
    else if (parts[0] === 'm') html = memberPage(parts);
    else html = empty('페이지를 찾을 수 없습니다', '상단 메뉴에서 다시 선택해 주세요.', '<a class="btn" href="#/">시안 안내로</a>');

    // nav
    const sub = $('#subnav'), tab = $('#tabbar');
    const cur = '#' + path;
    const isOn = (h) => cur === h || (h !== '#/admin' && cur.startsWith(h + '/'));
    if (isAdmin && role === 'admin') {
      sub.className = 'subnav'; sub.innerHTML = `<div class="subnav-in">${ADMIN_NAV.map(([h, l]) => `<a href="${h}" class="${isOn(h) ? 'on' : ''}">${l}</a>`).join('')}</div>`;
      tab.className = 'tabbar'; tab.innerHTML = '';
    } else if (parts[0] === 'm') {
      sub.className = 'subnav member-nav'; sub.innerHTML = `<div class="subnav-in">${MEMBER_NAV.map(([h, l]) => `<a href="${h}" class="${isOn(h) ? 'on' : ''}">${l}</a>`).join('')}</div>`;
      // 가입 퍼널에서는 하단 탭바를 숨긴다 — [이전]/[다음] 버튼을 덮거나 이탈 동선을 만들지 않게
      tab.className = parts[1] === 'join' ? 'tabbar' : 'tabbar on'; tab.innerHTML = MEMBER_NAV.map(([h, l, i]) => `<a href="${h}" class="${isOn(h) ? 'on' : ''}">${ico(i, 22)}<span>${l}</span></a>`).join('');
    } else { sub.innerHTML = ''; tab.className = 'tabbar'; tab.innerHTML = ''; }
    document.body.classList.toggle('has-tabbar', tab.classList.contains('on'));

    $('#app').innerHTML = html;
    window.scrollTo(0, 0);
    afterRender(parts);
  }

  function needAdmin() {
    return `<div class="card paywall narrow"><div class="ico">${ico('lock', 26)}</div><h2>관리자 전용 화면입니다</h2><p class="muted">실제 서비스에서는 관리자 계정으로 로그인해야 열립니다. 시안에서는 상단에서 역할을 바꿔 보세요.</p><button class="btn" data-act="role" data-role="admin">관리자로 보기</button></div>`;
  }

  /* ═════════ 시안 안내 (첫 화면) ═════════ */
  function pageGuide() {
    const reqs = [
      ['증권·재테크 전문가 여러 명이 진행하는 라이브 방송', '#/m/experts?role=member', '전문가 목록 · 전문가별 편성'],
      ['유료 구독 회원이 시청하는 회원제 웹사이트', '#/m/home?role=guest', '비회원 홈 → 구독 유도'],
      ['방송 송출·재생·채팅은 별도 개발사 라이브 솔루션을 화면에 붙이는 방식', '#/m/live/b1?role=member', '라이브 시청 (솔루션 임베드 영역)'],
      ['회원 가입', '#/m/join?role=guest', '가입 1단계 · 계정 만들기'],
      ['월 정기결제', '#/m/join?step=2&role=guest', '가입 2~3단계 · 요금제·카드 등록'],
      ['구독자 전용 라이브 시청', '#/m/live?role=member', '편성표 · 등급별 시청 권한'],
      ['다시보기', '#/m/vod?role=member&q=금리', '다시보기 목록 · 검색 · 분야별'],
      ['관리자 운영 — 방송 등록', '#/admin/broadcasts?role=admin', '관리자 · 방송 편성 (등록·시작·종료)'],
      ['관리자 운영 — 회원 관리', '#/admin/members?role=admin', '관리자 · 회원 목록·상태 변경'],
      ['관리자 운영 — 결제 관리', '#/admin/payments?role=admin', '관리자 · 결제 내역·환불'],
      ['관리자 운영 — 현황', '#/admin?role=admin', '관리자 대시보드 (구독자·매출·오늘 편성)'],
      ['관리자 운영 (모바일 화면 우선)', '#/admin/onair?role=admin', '현장 진행 — 폰으로 방송 시작·종료'],
      ['월 정기결제 — 변경·해지', '#/m/my?role=member&as=m4', 'MY · 요금제 변경 · 해지 예약 상태'],
      ['모바일 화면 우선', '#/m/home?role=member', '고객 화면 전체 (하단 탭바)'],
      ['운영 중인 사이트를 새로운 방식으로 고도화', '#/admin/members?role=admin', '기존 회원 이관 가정 · 상태 관리']
    ];
    const live = S.broadcasts.filter(b => b.status === 'live').length;
    return `
    <section class="hero">
      <h1>재테크 전문가 라이브 회원제 웹 — 동작하는 시안</h1>
      <p>회원 가입 → 월 정기결제 → 구독자 전용 라이브·다시보기 → 관리자 운영까지, 발주에 적힌 흐름을 실제로 눌러 볼 수 있게 만들었습니다. 방송 화면·채팅은 별도 솔루션을 붙일 자리를 비워 두고, 그 주변(권한·편성·다시보기)을 이 사이트가 맡는 구조입니다.</p>
      <div class="btn-row mt"><a class="btn btn-accent" href="#/m/home?role=guest">고객 화면 열기</a><a class="btn btn-ghost" href="#/admin?role=admin">관리자 화면 열기</a></div>
      <svg class="deco" width="320" height="140" viewBox="0 0 320 140" aria-hidden="true"><polyline points="0,120 40,100 80,110 120,70 160,85 200,40 240,55 280,20 320,30" fill="none" stroke="#5fd1b6" stroke-width="4"/></svg>
    </section>
    <div class="grid g2 section" style="align-items:start">
      <div class="stack">
      <div class="card">
        <h2>시연 가이드 — 이렇게 눌러 보세요</h2>
        <ol class="steps">
          <li><div><a href="#/m/live/b1?role=guest">비회원으로 라이브 열기</a><div class="small muted">지금 방송 중(${live}건)인 화면이 구독 안내로 막히는지 확인합니다.</div></div></li>
          <li><div><a href="#/m/join?role=guest">회원가입 → 요금제 → 카드 등록</a><div class="small muted">3단계를 마치면 바로 구독 회원으로 바뀌고 라이브가 열립니다.</div></div></li>
          <li><div><a href="#/m/my?role=member">MY에서 요금제 변경·해지 예약</a><div class="small muted">해지는 다음 결제일까지 시청 가능 상태로 남습니다. <a href="#/m/my?role=member&as=m4">해지 예약된 회원 화면</a>도 볼 수 있습니다.</div></div></li>
          <li><div><a href="#/admin/broadcasts?role=admin">관리자로 방송 등록 → 시작 → 종료</a><div class="small muted">종료하면 다시보기 초안이 자동으로 생깁니다. 현장에서는 <a href="#/admin/onair?role=admin">폰용 현장 진행 화면</a>으로 누릅니다.</div></div></li>
          <li><div><a href="#/admin/members?role=admin">회원·결제 내역 확인</a><div class="small muted">2단계에서 가입한 회원과 결제 건이 목록에 들어와 있습니다.</div></div></li>
        </ol>
        <p class="xs muted mt" style="margin-bottom:0">상단 [데모 초기화]를 누르면 처음 상태로 돌아갑니다. 입력한 내용은 이 브라우저에만 저장됩니다.</p>
      </div>
      <div class="card">
        <h2>누가 무엇을 맡나</h2>
        <dl class="kv split-kv">
          <dt>이 사이트</dt><dd>회원 가입·로그인, 월 정기결제(PG 빌링), 시청 권한 확인, 편성표·다시보기 목록·검색, 전문가 소개, 관리자 운영</dd>
          <dt>라이브 솔루션<br><span class="xs muted" style="font-weight:400">별도 개발사</span></dt><dd>방송 송출, 라이브·다시보기 영상 재생, 실시간 채팅</dd>
          <dt>잇는 방법</dt><dd>방송마다 솔루션의 <b>방송 키</b>를 편성에 등록 → 권한이 확인된 회원에게만 플레이어를 띄움</dd>
        </dl>
        <p class="xs muted mt" style="margin-bottom:0">시안에서 플레이어 아래 파란 점선 안내('방송 화면 영역')가 붙은 자리가 솔루션이 들어올 곳입니다.</p>
      </div>
      </div>
      <div class="card">
        <h2>요구사항 ↔ 화면</h2>
        <table class="tbl">
          <thead><tr><th>발주 문구</th><th>화면</th></tr></thead>
          <tbody>${reqs.map(([r, h, n]) => `<tr><td data-label="발주 문구">${r}</td><td data-label="화면"><a href="${h}">${n}</a></td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
    <div class="card section">
      <h2>역할 구분</h2>
      <div class="grid g3">
        <div><span class="badge">비회원</span><p class="small mt">편성표·전문가·다시보기 목록은 보이지만, 시청 버튼을 누르면 구독 안내가 뜹니다.</p></div>
        <div><span class="badge b-ok">구독 회원</span><p class="small mt">요금제(베이직·프리미엄)에 따라 볼 수 있는 방송이 달라집니다. 시안의 기본 회원은 '김민준(프리미엄)'입니다.</p></div>
        <div><span class="badge b-sched">관리자</span><p class="small mt">회원 상태, 결제·환불, 방송 편성, 다시보기 공개 여부, 공지를 관리합니다.</p></div>
      </div>
    </div>`;
  }

  /* ═════════ 고객 화면 ═════════ */
  function memberPage(parts) {
    const [, page, id] = parts;
    switch (page) {
      case 'home': return mHome();
      case 'live': return id ? mLiveDetail(id) : mSchedule();
      case 'vod': return id ? mVodDetail(id) : mVodList();
      case 'experts': return mExperts();
      case 'expert': return mExpert(id);
      case 'join': return mJoin(parseHash().q);
      case 'my': return mMy();
      case 'notice': return mNotice(id);
      default: return mHome();
    }
  }

  function disclaimer() { return '<p class="disclaimer">모든 방송과 다시보기는 투자 참고용 정보이며, 특정 종목의 매수·매도를 권유하지 않습니다. 투자 판단과 그 결과에 대한 책임은 이용자 본인에게 있습니다.</p>'; }

  function vodTile(v) {
    const u = me(); const e = expert(v.expertId); const ok = canWatch(u, v);
    return `<a class="tile" href="#/m/vod/${v.id}"><div class="thumb">${thumbArt(v.id, e, v.category, v.title)}<div class="tl">${v.plan === 'premium' ? '<span class="badge b-premium">프리미엄</span>' : ''}</div><span class="tr">${v.duration}분</span>${ok ? '' : `<div class="lock"><div>${ico('lock', 22)}<div>${u && hasAccess(u) ? '프리미엄 전용' : '구독 회원 전용'}</div></div></div>`}</div>
      <div class="tile-bd"><strong>${esc(v.title)}</strong><span class="xs muted">${esc(v.category)} · ${esc(e.name)} · ${fDate(v.date)} · 조회 ${v.views.toLocaleString()}</span></div></a>`;
  }

  function schedItem(b) {
    const e = expert(b.expertId); const u = me();
    const rem = u && (S.reminders[u.id] || []).includes(b.id);
    // 등급 안내: 볼 수 없는 방송엔 알림 대신 무엇이 필요한지 알려 준다
    const ok = canWatch(u, b);
    const needPremium = hasAccess(u) && !ok;
    const gate = ok ? '' : `<div class="xs gate-note ${needPremium || b.plan === 'premium' ? '' : 'g-sub'}">${ico('lock', 12)}${b.plan === 'premium' ? (needPremium ? '프리미엄 회원 전용 · 요금제 변경 시 시청' : '프리미엄 회원 전용 방송') : '구독 회원 전용 방송'}</div>`;
    let right;
    if (b.status === 'ended') right = `<span class="badge b-ended">종료</span>`;
    else if (!ok) right = `<a class="btn btn-ghost btn-sm" href="${needPremium ? '#/m/my' : '#/m/join'}" aria-label="${needPremium ? '요금제 변경' : '구독 안내'}">${ico('lock', 14)}<span class="lbl">${needPremium ? '요금제 변경' : '구독 안내'}</span></a>`;
    else if (b.status === 'live') right = `<a class="btn btn-live btn-sm" href="#/m/live/${b.id}"><span class="lbl">시청하기</span></a>`;
    else right = `<button class="btn btn-ghost btn-sm" data-act="remind" data-id="${b.id}" aria-pressed="${rem}" aria-label="${rem ? '알림 신청됨 · 누르면 취소' : '시작 알림 받기'}">${ico('bell', 14)}<span class="lbl">${rem ? '알림 신청됨' : '알림'}</span></button>`;
    return `<div class="sched-item ${b.status === 'live' ? 'is-live' : ''}"><div class="time">${fTime(b.start)}</div>${avatar(e, 'sm')}<div class="info"><div class="row wrap" style="gap:6px">${bBadge(b)}${b.plan === 'premium' ? '<span class="badge b-premium">프리미엄</span>' : ''}<span class="xs muted">${esc(b.category)} · ${b.duration}분</span></div><a href="#/m/live/${b.id}">${esc(b.title)}</a><div class="xs muted">${esc(e.name)} · ${esc(e.title)}</div>${gate}</div><div class="act">${right}</div></div>`;
  }
  // 날짜별로 묶어 '오늘 / 내일 12/17(목)' 라벨을 붙인다
  function schedGrouped(list) {
    const groups = {};
    list.forEach(b => { (groups[dayKey(b.start)] = groups[dayKey(b.start)] || []).push(b); });
    return Object.values(groups).map(g => `<div class="sched-day"><h3>${dayLabel(g[0].start)}</h3>${g.map(schedItem).join('')}</div>`).join('');
  }

  function mHome() {
    const u = me();
    const lives = S.broadcasts.filter(b => b.status === 'live');
    const upcoming = S.broadcasts.filter(b => b.status === 'scheduled').sort((a, b) => a.start.localeCompare(b.start)).slice(0, 4);
    const vods = S.vods.filter(v => v.published).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
    const notices = [...S.notices].sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date)).slice(0, 3);
    let top;
    if (!u) {
      top = `<section class="hero"><h1>전문가 라이브, 실시간으로 묻고 듣기</h1><p>국내·해외주식, 채권, 부동산, 연금까지 — 전문가 ${S.experts.length}명이 매일 진행하는 라이브 방송을 구독 회원에게 제공합니다.</p><div class="btn-row mt"><a class="btn btn-accent" href="#/m/join">월 ${won(window.PLANS[0].price)}부터 구독 시작</a><a class="btn btn-ghost" href="#/m/live">편성표 보기</a></div></section>`;
    } else if (!hasAccess(u)) {
      top = `<div class="card row between wrap"><div><strong>${esc(u.name)}님, 현재 구독이 ${STATUS[u.status][0]} 상태입니다.</strong><div class="small muted">다시 구독하면 라이브와 다시보기를 바로 이용할 수 있습니다.</div></div><a class="btn" href="#/m/my">구독 관리</a></div>`;
    } else {
      top = `<div class="card row between wrap"><div class="row">${avatar({ name: u.name, color: '#123456' })}<div><strong>${esc(u.name)}님, 안녕하세요</strong><div class="small muted">${planOf(u.plan).name} 구독중 · 다음 결제 ${u.nextBill ? fDate(u.nextBill) : '-'}${u.status === 'canceling' ? ' (해지 예정)' : ''}</div></div></div><a class="btn btn-ghost btn-sm" href="#/m/my">MY</a></div>`;
    }
    return `${top}
    <div class="section"><div class="sec-hd"><h2>지금 방송 중</h2><a class="small" href="#/m/live">편성표 전체</a></div>
      ${lives.length ? `<div class="grid g2">${lives.map(b => { const e = expert(b.expertId); return `<a class="tile" href="#/m/live/${b.id}"><div class="thumb">${thumbArt(b.id, e, b.category, b.title)}<div class="tl"><span class="badge b-live">LIVE</span>${b.plan === 'premium' ? '<span class="badge b-premium">프리미엄</span>' : ''}</div><span class="tr">${b.viewers.toLocaleString()}명 시청 중</span></div><div class="tile-bd"><strong>${esc(b.title)}</strong><span class="xs muted">${esc(e.name)} · ${fTime(b.start)} 시작</span></div></a>`; }).join('')}</div>`
        : empty('지금 진행 중인 방송이 없습니다', '아래 편성표에서 알림을 신청해 두세요.')}
    </div>
    <div class="section"><div class="sec-hd"><h2>다가오는 방송</h2></div>
      ${upcoming.length ? schedGrouped(upcoming) : empty('예정된 방송이 없습니다', '')}</div>
    <div class="section"><div class="sec-hd"><h2>최근 다시보기</h2><a class="small" href="#/m/vod">전체 보기</a></div>
      ${vods.length ? `<div class="grid g3 tiles">${vods.map(vodTile).join('')}</div>` : empty('공개된 다시보기가 없습니다', '')}</div>
    <div class="section card"><div class="card-hd"><h2>공지사항</h2></div>
      ${notices.length ? notices.map(n => `<div class="notice-item"><a href="#/m/notice/${n.id}">${n.pinned ? '<span class="badge b-sched">필독</span> ' : ''}${esc(n.title)}</a><div class="xs muted">${fDate(n.date)}</div></div>`).join('') : empty('공지가 없습니다', '')}</div>
    ${disclaimer()}`;
  }

  function mNotice(id) {
    const n = S.notices.find(x => x.id === id);
    if (!n) return empty('삭제된 공지입니다', '', '<a class="btn" href="#/m/home">홈으로</a>');
    return `<div class="card narrow"><div class="xs muted">${fDate(n.date)}</div><h1>${esc(n.title)}</h1><p>${esc(n.body)}</p><a class="btn btn-ghost" href="#/m/home">목록으로</a></div>`;
  }

  function mSchedule() {
    const cats = ['전체', ...window.CATEGORIES];
    const list = S.broadcasts.filter(b => b.status !== 'ended' && (ui.schedCat === '전체' || b.category === ui.schedCat)).sort((a, b) => (a.status === 'live' ? -1 : 0) - (b.status === 'live' ? -1 : 0) || a.start.localeCompare(b.start));
    return `<div class="page-hd"><h1>라이브 편성표</h1><p>방송 시작 전 알림을 신청하면 시작 시각에 알려 드립니다.</p></div>
      <div class="chips">${cats.map(c => `<button class="chip ${ui.schedCat === c ? 'on' : ''}" data-act="schedCat" data-v="${c}">${c}</button>`).join('')}</div>
      ${list.length ? schedGrouped(list) : empty('이 분야에 예정된 방송이 없습니다', '다른 분야를 선택해 보세요.')}
      ${disclaimer()}`;
  }


  function mLiveDetail(id) {
    const b = S.broadcasts.find(x => x.id === id);
    if (!b) return empty('방송을 찾을 수 없습니다', '편성이 변경되었을 수 있습니다.', '<a class="btn" href="#/m/live">편성표로</a>');
    const e = expert(b.expertId); const u = me();
    const head = `<div class="row wrap" style="gap:6px;margin-bottom:8px">${bBadge(b)}${planBadge(b.plan)}<span class="xs muted">${esc(b.category)}</span></div><h1>${esc(b.title)}</h1><div class="row small muted" style="margin-bottom:16px">${avatar(e, 'sm')}<a href="#/m/expert/${e.id}">${esc(e.name)}</a> · ${dayLabel(b.start)} ${fTime(b.start)} · ${b.duration}분</div>`;
    if (b.status === 'ended') {
      const v = S.vods.find(x => x.broadcastId === b.id && x.published);
      return `${head}<div class="card paywall"><h2>종료된 방송입니다</h2>${v ? `<p class="muted">다시보기로 볼 수 있습니다.</p><a class="btn" href="#/m/vod/${v.id}">다시보기로 이동</a>` : '<p class="muted">다시보기는 편집 후 공개됩니다.</p>'}</div>`;
    }
    if (b.status === 'scheduled') {
      const rem = u && (S.reminders[u.id] || []).includes(b.id);
      const ok = canWatch(u, b); const needPremium = hasAccess(u) && !ok;
      const cta = ok ? `<button class="btn" data-act="remind" data-id="${b.id}">${ico('bell', 16)}${rem ? '알림 신청됨 · 취소하기' : '시작 알림 받기'}</button>`
        : needPremium ? '<a class="btn btn-accent" href="#/m/my">프리미엄으로 변경하고 시청</a>' : '<a class="btn btn-accent" href="#/m/join">구독하고 알림 받기</a>';
      const vs = S.vods.filter(v => v.published && v.expertId === e.id).sort((a, c) => c.date.localeCompare(a.date)).slice(0, 3);
      const others = S.broadcasts.filter(x => x.status === 'scheduled' && x.id !== b.id).sort((a, c) => a.start.localeCompare(c.start)).slice(0, 3);
      const fol = u && (S.follows[u.id] || []).includes(e.id);
      return `${head}<div class="card paywall"><div class="ico">${ico('bell', 26)}</div><h2>방송 시작까지 <span id="cd" data-t="${b.start}"></span></h2><p class="muted">${dayLabel(b.start)} ${fTime(b.start)}에 시작합니다.${ok ? '' : b.plan === 'premium' ? ' 프리미엄 회원 전용 방송입니다.' : ' 구독 회원 전용 방송입니다.'}</p>${cta}</div>
      <div class="grid g2 section">
        <div class="card"><h3>방송 소개</h3><p class="small">${esc(b.category)} 분야 ${b.duration}분 방송입니다. ${esc(e.name)} 전문가가 ${esc(e.title)} 관점에서 내용을 정리하고, 후반 10분은 채팅 질문에 답합니다.</p>
          <dl class="kv"><dt>시청 등급</dt><dd>${planOf(b.plan).name} 이상</dd><dt>진행 방식</dt><dd>라이브 + 실시간 채팅</dd><dt>다시보기</dt><dd>방송 종료 후 편집해 공개</dd></dl></div>
        <div class="card"><div class="row">${avatar(e)}<div style="flex:1;min-width:0"><a href="#/m/expert/${e.id}"><strong>${esc(e.name)}</strong></a><div class="xs muted">${esc(e.title)} · ${esc(e.career)}</div></div>${u ? `<button class="btn btn-sm ${fol ? 'btn-ghost' : ''}" data-act="follow" data-id="${e.id}">${fol ? '팔로잉' : '팔로우'}</button>` : ''}</div><p class="small mt" style="margin-bottom:0">${esc(e.bio)}</p><div class="xs muted mt">팔로워 ${(e.followers + (fol ? 1 : 0)).toLocaleString()}명</div></div>
      </div>
      ${vs.length ? `<div class="section"><div class="sec-hd"><h2>${esc(e.name)}님의 지난 방송</h2><a class="small" href="#/m/expert/${e.id}">전체 보기</a></div><div class="grid g3 tiles">${vs.map(vodTile).join('')}</div></div>` : ''}
      ${others.length ? `<div class="section"><div class="sec-hd"><h2>이어서 예정된 방송</h2><a class="small" href="#/m/live">편성표 전체</a></div>${schedGrouped(others)}</div>` : ''}${disclaimer()}`;
    }
    if (!canWatch(u, b)) {
      const premiumOnly = u && hasAccess(u) && b.plan === 'premium';
      const cta = premiumOnly ? '<a class="btn btn-accent btn-block" href="#/m/my">프리미엄으로 변경하기</a>' : u ? '<a class="btn btn-accent btn-block" href="#/m/my">구독 다시 시작</a>' : '<a class="btn btn-accent btn-block" href="#/m/join">구독 시작하기</a>';
      const plans = window.PLANS.filter(p => !premiumOnly || p.id === 'premium');
      // 플레이어 안에서는 아래 요금제 카드로 내려 주기만 — 가입 진입 버튼은 요금제 카드 아래 하나뿐
      return `${head}<div class="player">${thumbArt(b.id, e, b.category, b.title, true)}<div class="gate"><div class="gi">${ico('lock', 24)}</div><h2>${premiumOnly ? '프리미엄 회원 전용 방송입니다' : '구독 회원만 시청할 수 있습니다'}</h2><p>${premiumOnly ? '프리미엄으로 바꾸면 바로 시청할 수 있습니다' : `지금 ${b.viewers.toLocaleString()}명이 시청 중입니다`}</p><button class="btn btn-ghost btn-sm" data-act="scrollTo" data-to="plans">요금제 보기 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button></div></div>
      ${embedCap('<b>방송 화면 영역</b> — 라이브 솔루션(별도 개발사) 플레이어가 이 자리에 임베드됩니다. 구독 회원 여부는 이 사이트가 확인합니다.')}
      <div class="card mt" id="plans"><h3>${premiumOnly ? '프리미엄으로 바꾸면' : '구독하면 바로 볼 수 있어요'}</h3><div class="grid g2" style="gap:12px">${plans.map(p => `<div class="plan" style="cursor:default;padding:16px"><div class="row between"><strong>${p.name}</strong><span style="font-weight:800;color:var(--navy)">${won(p.price)}<span class="xs muted" style="font-weight:500"> / 월</span></span></div><ul>${p.perks.slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
        <div class="btn-row mt">${cta}</div><p class="xs muted mt" style="margin-bottom:0">매월 자동 결제 · 언제든 MY에서 해지할 수 있습니다.</p></div>
      <div class="card mt"><h3>방송 소개</h3><p class="small" style="margin-bottom:0">${esc(e.name)} · ${esc(e.career)}. ${esc(e.bio)}</p></div>${disclaimer()}`;
    }
    const msgs = S.chats[b.id] || [];
    return `${head}<div class="live-wrap"><div><div class="player">${thumbArt(b.id, e, b.category, b.title)}<div class="ov"><span class="badge b-live">LIVE</span><span class="viewers" id="vw">${b.viewers.toLocaleString()}명 시청 중</span></div></div>
      ${embedCap(`<b>방송 화면 영역</b> — 라이브 솔루션(별도 개발사) 플레이어 임베드 자리 · 방송 키 <code class="key">${esc(b.embedKey)}</code>`)}
      <div class="card mt"><h3>방송 소개</h3><p class="small">${esc(e.name)} · ${esc(e.career)}. ${esc(e.bio)}</p><p class="xs muted">시청 권한 확인은 이 사이트가, 영상 송출·재생은 라이브 솔루션이 담당합니다. 회원 정보는 임베드 키와 함께 전달되는 구조를 가정했습니다.</p></div></div>
      <div class="card chat"><div class="chat-hd"><span>실시간 채팅</span><span class="xs muted">솔루션 제공 영역</span></div><div class="chat-list" id="chat">${msgs.map(chatMsg).join('')}</div>
      <form class="chat-form" data-form="chat" data-id="${b.id}"><input class="input" name="text" maxlength="200" placeholder="질문이나 의견을 남겨 주세요" autocomplete="off" aria-label="채팅 입력"><button class="btn btn-sm">보내기</button></form></div></div>${disclaimer()}`;
  }
  function chatMsg(m) { return `<div class="msg ${m.host ? 'host' : ''} ${m.me ? 'me' : ''}"><b>${esc(m.who)}${m.host ? ' · 진행' : ''}</b>${esc(m.text)}</div>`; }

  function mVodList() {
    const cats = ['전체', ...window.CATEGORIES];
    const q = ui.vodQ.trim();
    const list = S.vods.filter(v => v.published && (ui.vodCat === '전체' || v.category === ui.vodCat) && (!q || (v.title + expert(v.expertId).name).includes(q))).sort((a, b) => b.date.localeCompare(a.date));
    return `<div class="page-hd"><h1>다시보기</h1><p>지난 라이브를 다시 볼 수 있습니다. 요금제에 따라 볼 수 있는 범위가 다릅니다.</p></div>
      <div class="toolbar"><input class="input grow" data-input="vodQ" value="${esc(ui.vodQ)}" placeholder="제목·전문가 이름으로 찾기" aria-label="다시보기 검색"></div>
      <div class="chips">${cats.map(c => `<button class="chip ${ui.vodCat === c ? 'on' : ''}" data-act="vodCat" data-v="${c}">${c}</button>`).join('')}</div>
      <div id="vodGrid">${list.length ? `<div class="grid g3 tiles">${list.map(vodTile).join('')}</div>` : empty('찾는 다시보기가 없습니다', '검색어나 분야를 바꿔 보세요.')}</div>${disclaimer()}`;
  }

  function mVodDetail(id) {
    const v = S.vods.find(x => x.id === id && x.published);
    if (!v) return empty('비공개이거나 삭제된 다시보기입니다', '', '<a class="btn" href="#/m/vod">다시보기 목록</a>');
    const e = expert(v.expertId); const u = me(); const ok = canWatch(u, v);
    const more = S.vods.filter(x => x.published && x.expertId === v.expertId && x.id !== v.id).slice(0, 3);
    return `<div class="row wrap" style="gap:6px;margin-bottom:8px">${planBadge(v.plan)}<span class="xs muted">${esc(v.category)} · ${v.duration}분</span></div><h1>${esc(v.title)}</h1>
      <div class="row small muted" style="margin-bottom:16px">${avatar(e, 'sm')}<a href="#/m/expert/${e.id}">${esc(e.name)}</a> · ${fDate(v.date)} 방송 · 조회 <span id="vviews">${v.views.toLocaleString()}</span></div>
      <div class="player">${thumbArt(v.id, e, v.category, v.title, true)}${ok ? `<button class="play" data-act="play" data-id="${v.id}" aria-label="재생"><span><svg width="26" height="26" viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="#123456"/></svg></span></button>
        <div class="ctrl" aria-hidden="true"><div class="bar"><i id="prog"></i></div><div class="row"><svg viewBox="0 0 24 24" fill="#fff"><path d="M8 5l11 7-11 7z"/></svg><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6"/></svg><span id="ptime">00:00 / ${pad(v.duration)}:00</span><span class="sp"></span><span class="hide-m">1.0x</span><span class="q">자동</span><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></div></div>`
        : `<div class="gate"><div class="gi">${ico('lock', 24)}</div><h2>${u && hasAccess(u) ? '프리미엄 전용 다시보기' : '구독 회원 전용 다시보기'}</h2><p>${u && hasAccess(u) ? '프리미엄으로 바꾸면 바로 볼 수 있습니다' : '구독하면 지난 방송을 모두 볼 수 있습니다'}</p><a class="btn btn-accent" href="${u ? '#/m/my' : '#/m/join'}">${u && hasAccess(u) ? '요금제 변경' : '구독 시작하기'}</a></div>`}</div>
      ${embedCap('<b>다시보기 화면 영역</b> — 실제 영상은 라이브 솔루션(별도 개발사)의 VOD 플레이어가 재생합니다.')}
      <div class="card mt"><div class="card-hd"><h3>방송 목차</h3><span class="xs muted">목차를 누르면 해당 지점부터 재생 (솔루션 연동 시)</span></div>${[['00:00', '도입 · 지난 방송 요약'], [pad(Math.round(v.duration * 0.15)) + ':00', '본론 — ' + v.title.split(/[—:]/)[0].trim()], [pad(Math.round(v.duration * 0.7)) + ':00', '사례로 다시 보기'], [pad(Math.round(v.duration * 0.85)) + ':00', '채팅 질문 답변']].map(([t, l]) => `<div class="notice-item row" style="gap:12px"><span class="small" style="font-weight:700;color:var(--navy);font-variant-numeric:tabular-nums;flex:0 0 44px">${t}</span><span class="small">${esc(l)}</span></div>`).join('')}</div>
      ${more.length ? `<div class="section"><div class="sec-hd"><h2>${esc(e.name)}님의 다른 다시보기</h2></div><div class="grid g3 tiles">${more.map(vodTile).join('')}</div></div>` : ''}${disclaimer()}`;
  }

  function mExperts() {
    const u = me(); const fol = u ? (S.follows[u.id] || []) : [];
    return `<div class="page-hd"><h1>전문가</h1><p>관심 있는 전문가를 팔로우하면 홈과 알림에서 먼저 보여 드립니다.</p></div>
      <div class="grid g3">${S.experts.map(e => {
        const next = S.broadcasts.filter(b => b.expertId === e.id && b.status !== 'ended').sort((a, b) => a.start.localeCompare(b.start))[0];
        return `<div class="card"><div class="row">${avatar(e)}<div style="flex:1;min-width:0"><a href="#/m/expert/${e.id}"><strong>${esc(e.name)}</strong></a><div class="xs muted">${esc(e.title)} · ${esc(e.career)}</div></div>${u ? `<button class="btn btn-sm ${fol.includes(e.id) ? 'btn-ghost' : ''}" data-act="follow" data-id="${e.id}">${fol.includes(e.id) ? '팔로잉' : '팔로우'}</button>` : ''}</div>
        <p class="small mt" style="margin-bottom:8px">${esc(e.bio)}</p><div class="xs muted">${next ? `다음 방송 · ${dayLabel(next.start)} ${fTime(next.start)}` : '예정된 방송 없음'} · 팔로워 ${(e.followers + (fol.includes(e.id) ? 1 : 0)).toLocaleString()}</div></div>`;
      }).join('')}</div>${disclaimer()}`;
  }

  function mExpert(id) {
    const e = S.experts.find(x => x.id === id);
    if (!e) return empty('전문가를 찾을 수 없습니다', '', '<a class="btn" href="#/m/experts">전문가 목록</a>');
    const u = me(); const fol = u && (S.follows[u.id] || []).includes(e.id);
    const bs = S.broadcasts.filter(b => b.expertId === e.id && b.status !== 'ended').sort((a, b) => a.start.localeCompare(b.start));
    const vs = S.vods.filter(v => v.expertId === e.id && v.published);
    return `<div class="card row wrap" style="gap:16px">${avatar(e, 'lg')}<div style="flex:1;min-width:200px"><h1 style="margin-bottom:4px">${esc(e.name)}</h1><div class="small muted">${esc(e.title)} · ${esc(e.career)}</div><p class="small mt" style="margin-bottom:0">${esc(e.bio)}</p></div>${u ? `<button class="btn ${fol ? 'btn-ghost' : ''}" data-act="follow" data-id="${e.id}">${fol ? '팔로잉' : '팔로우'}</button>` : ''}</div>
      <div class="section"><div class="sec-hd"><h2>예정 방송</h2></div>${bs.length ? schedGrouped(bs) : empty('예정된 방송이 없습니다', '')}</div>
      <div class="section"><div class="sec-hd"><h2>다시보기 ${vs.length}편</h2></div>${vs.length ? `<div class="grid g3 tiles">${vs.map(vodTile).join('')}</div>` : empty('공개된 다시보기가 없습니다', '')}</div>${disclaimer()}`;
  }

  /* 가입 → 요금제 → 결제 */
  function mJoin(q) {
    const u = me();
    if (u && hasAccess(u)) return `<div class="card paywall narrow"><div class="ico">${ico('check', 26)}</div><h2>이미 구독 중입니다</h2><p class="muted">${esc(u.name)}님은 ${planOf(u.plan).name} 요금제를 이용 중입니다.</p><a class="btn" href="#/m/my">구독 관리</a></div>`;
    // #/m/join?step=2|3 로 바로 열면 앞 단계는 예시 값으로 채워 둔다 (시연·검수용)
    const qs = +(q && q.get('step')) || 0;
    if (qs >= 2 && qs <= 3 && (!ui.join || ui.join.fromHash !== location.hash)) {
      ui.join = { step: qs, name: '김하늘', uidv: 'haneul_' + Math.floor(Math.random() * 900 + 100), plan: 'premium', agree: true, card: '', exp: '', errs: {}, fromHash: location.hash };
    }
    if (!qs && ui.join && ui.join.fromHash) ui.join = null;
    if (!ui.join) ui.join = { step: 1, name: '', uidv: '', plan: 'premium', agree: false, card: '', exp: '', errs: {} };
    const j = ui.join;
    const steps = ['계정 만들기', '요금제 선택', '정기결제 카드 등록'];
    const stepper = `<div class="stepper">${steps.map((s, i) => `<div class="${i + 1 === j.step ? 'on' : i + 1 < j.step ? 'done' : ''}">${i + 1}. ${s}</div>`).join('')}</div>`;
    let body;
    if (j.step === 1) {
      body = `<form data-form="join1" novalidate>
        <div class="field"><label for="jn">이름</label><input id="jn" class="input ${j.errs.name ? 'err' : ''}" name="name" value="${esc(j.name)}" placeholder="예: 홍길동">${j.errs.name ? `<span class="errmsg">${j.errs.name}</span>` : ''}</div>
        <div class="field"><label for="ju">아이디</label><input id="ju" class="input ${j.errs.uidv ? 'err' : ''}" name="uidv" value="${esc(j.uidv)}" placeholder="영문·숫자 4자 이상" autocomplete="off">${j.errs.uidv ? `<span class="errmsg">${j.errs.uidv}</span>` : '<span class="help">실제 서비스에서는 휴대폰 본인인증·소셜 로그인을 붙입니다.</span>'}</div>
        <div class="field"><label for="jp">비밀번호</label><input id="jp" class="input" type="password" name="pw" placeholder="시안에서는 저장하지 않습니다"></div>
        <label class="check"><input type="checkbox" name="agree" ${j.agree ? 'checked' : ''}><span>(필수) 이용약관·개인정보 처리방침에 동의하며, 방송이 투자 권유가 아님을 확인합니다.</span></label>${j.errs.agree ? `<div class="errmsg">${j.errs.agree}</div>` : ''}
        <button class="btn btn-block mt">다음 — 요금제 선택</button></form>`;
    } else if (j.step === 2) {
      body = `<form data-form="join2"><div class="grid g2">${window.PLANS.map(p => `<label class="plan ${j.plan === p.id ? 'on' : ''}"><input type="radio" name="plan" value="${p.id}" ${j.plan === p.id ? 'checked' : ''}><div class="row between"><strong>${p.name}</strong>${p.id === 'premium' ? '<span class="badge b-premium">전체 이용</span>' : ''}</div><div class="price">${won(p.price)}<span class="small muted" style="font-weight:500"> / 월</span></div><ul>${p.perks.map(x => `<li>${x}</li>`).join('')}</ul></label>`).join('')}</div>
        <p class="xs muted mt">매월 같은 날 자동 결제되며, 언제든 MY에서 해지할 수 있습니다. 해지해도 이미 결제한 기간까지는 이용할 수 있습니다.</p>
        <div class="btn-row mt"><button type="button" class="btn btn-ghost" data-act="joinBack">이전</button><button class="btn" style="flex:1">다음 — 카드 등록</button></div></form>`;
    } else {
      const p = planOf(j.plan);
      body = `<form data-form="join3" novalidate><div class="card" style="background:#f8fafb;box-shadow:none;margin-bottom:16px"><div class="row between"><span>${p.name} 월 정기결제</span><strong>${won(p.price)}</strong></div><div class="xs muted">첫 결제일: 오늘 · 다음 결제일: ${fDate(addMonth(new Date().toISOString()))}</div></div>
        <div class="field"><label for="jc">카드 번호</label><input id="jc" class="input ${j.errs.card ? 'err' : ''}" name="card" inputmode="numeric" value="${esc(j.card)}" placeholder="숫자 16자리 (시안: 아무 숫자나)" maxlength="19">${j.errs.card ? `<span class="errmsg">${j.errs.card}</span>` : ''}</div>
        <div class="field"><label for="je">유효기간</label><input id="je" class="input ${j.errs.exp ? 'err' : ''}" name="exp" value="${esc(j.exp)}" placeholder="MM/YY" maxlength="5">${j.errs.exp ? `<span class="errmsg">${j.errs.exp}</span>` : ''}</div>
        <p class="help">실제 구축 시 PG사 정기결제(빌링키) 창이 이 자리에 뜹니다. 시안에서는 실제 결제가 일어나지 않습니다.</p>
        <div class="btn-row mt"><button type="button" class="btn btn-ghost" data-act="joinBack">이전</button><button class="btn btn-accent" style="flex:1">${won(p.price)} 결제하고 구독 시작</button></div></form>`;
    }
    return `<div class="narrow"><div class="page-hd"><h1>구독 시작하기</h1><p>3단계면 바로 라이브를 볼 수 있습니다.</p></div><div class="card">${stepper}${body}</div></div>`;
  }

  function mMy() {
    const u = me();
    if (!u) return `<div class="card paywall narrow"><div class="ico">${ico('my', 26)}</div><h2>로그인이 필요합니다</h2><p class="muted">시안에서는 상단 '구독 회원으로 보기'를 누르거나 새로 가입해 보세요.</p><div class="btn-row" style="justify-content:center"><a class="btn" href="#/m/join">구독 시작하기</a><button class="btn btn-ghost" data-act="role" data-role="member">구독 회원으로 보기</button></div></div>`;
    const pays = S.payments.filter(p => p.memberId === u.id).sort((a, b) => b.date.localeCompare(a.date));
    const hist = (S.history[u.id] || []).map(h => ({ ...h, v: S.vods.find(v => v.id === h.vodId) })).filter(h => h.v).slice(0, 5);
    const fol = (S.follows[u.id] || []).map(expert);
    const rems = (S.reminders[u.id] || []).map(id => S.broadcasts.find(b => b.id === id)).filter(b => b && b.status === 'scheduled');
    let actions = '';
    if (u.status === 'active') actions = `<button class="btn btn-danger btn-sm" data-act="cancelSub">정기결제 해지</button>`;
    else if (u.status === 'canceling') actions = `<button class="btn btn-sm" data-act="resumeSub">해지 취소하고 계속 구독</button>`;
    else if (u.status === 'expired') actions = `<button class="btn btn-accent btn-sm" data-act="resubscribe">다시 구독하기 (${won(planOf(u.plan).price)})</button>`;
    else actions = `<span class="small muted">이용이 정지된 계정입니다. 고객센터 문의가 필요합니다.</span>`;
    const cancelNote = u.status === 'canceling'
      ? `<div class="note note-warn mt"><strong>해지가 예약되어 있습니다</strong><div class="small">${u.nextBill ? fDate(u.nextBill) : '-'}까지는 라이브·다시보기를 그대로 볼 수 있고, 그 이후 자동 결제가 멈춥니다. 마음이 바뀌면 아래에서 해지를 취소하세요.</div></div>`
      : u.status === 'active' ? `<div class="note mt"><strong>해지는 예약 방식입니다</strong><div class="small">해지를 눌러도 바로 끊기지 않고, 이미 결제한 기간(${u.nextBill ? fDate(u.nextBill) : '-'}까지)은 계속 볼 수 있습니다.</div></div>` : '';
    return `<div class="page-hd"><h1>MY</h1><p>${esc(u.name)} (${esc(u.uid)})${viewAs ? ` <span class="badge" style="margin-left:6px">시안: 다른 회원 상태로 보는 중</span> <a class="small" href="#/m/my">기본 회원으로</a>` : ''}</p></div>
    <div class="grid g2">
      <div class="card"><div class="card-hd"><h2>구독 관리</h2>${statusBadge(u.status)}</div>
        <dl class="kv"><dt>요금제</dt><dd>${planOf(u.plan).name} · ${won(planOf(u.plan).price)}/월</dd><dt>가입일</dt><dd>${fDate(u.joined)}</dd><dt>${u.status === 'canceling' ? '이용 종료일' : '다음 결제일'}</dt><dd>${u.nextBill ? fDate(u.nextBill) : '-'}</dd><dt>결제 수단</dt><dd>${pays[0] ? esc(pays[0].method) : '-'}</dd></dl>
        ${hasAccess(u) ? `<div class="mt"><div class="small" style="font-weight:600;margin-bottom:6px">요금제 변경</div><div class="btn-row">${window.PLANS.map(p => `<button class="btn btn-sm ${u.plan === p.id ? '' : 'btn-ghost'}" data-act="changePlan" data-id="${p.id}" ${u.plan === p.id ? 'disabled' : ''}>${p.name} ${won(p.price)}${u.plan === p.id ? ' (현재)' : ''}</button>`).join('')}</div></div>` : ''}
        ${cancelNote}<div class="btn-row mt">${actions}</div></div>
      <div class="card"><div class="card-hd"><h2>결제 내역</h2><span class="xs muted">${pays.length}건</span></div>
        ${pays.length ? `<table class="tbl"><thead><tr><th>결제일</th><th>요금제</th><th class="num">금액</th><th>상태</th></tr></thead><tbody>${pays.slice(0, 6).map(p => `<tr><td data-label="결제일">${fDate(p.date)}</td><td data-label="요금제">${planOf(p.plan).name}</td><td data-label="금액" class="num">${won(p.amount)}</td><td data-label="상태">${p.status === 'paid' ? '<span class="badge b-ok">결제완료</span>' : '<span class="badge b-bad">환불</span>'}</td></tr>`).join('')}</tbody></table>` : empty('결제 내역이 없습니다', '')}</div>
    </div>
    <div class="grid g3 section">
      <div class="card"><h3>알림 신청한 방송</h3>${rems.length ? rems.map(b => `<div class="notice-item small"><a href="#/m/live/${b.id}">${esc(b.title)}</a><div class="xs muted">${dayLabel(b.start)} ${fTime(b.start)}</div></div>`).join('') : '<p class="small muted">편성표에서 알림을 신청해 보세요.</p>'}</div>
      <div class="card"><h3>팔로우한 전문가</h3>${fol.length ? fol.map(e => `<div class="row" style="margin-bottom:8px">${avatar(e, 'sm')}<a class="small" href="#/m/expert/${e.id}">${esc(e.name)}</a><span class="xs muted">${esc(e.title)}</span></div>`).join('') : '<p class="small muted">팔로우한 전문가가 없습니다.</p>'}</div>
      <div class="card"><h3>최근 본 다시보기</h3>${hist.length ? hist.map(h => `<div class="notice-item small"><a href="#/m/vod/${h.v.id}">${esc(h.v.title)}</a><div class="xs muted">${fDate(h.t)} 시청</div></div>`).join('') : '<p class="small muted">아직 본 다시보기가 없습니다.</p>'}</div>
    </div>`;
  }

  /* ═════════ 관리자 ═════════ */
  function adminPage(parts) {
    switch (parts[1]) {
      case undefined: return aDash();
      case 'members': return aMembers();
      case 'payments': return aPayments();
      case 'broadcasts': return aBroadcasts();
      case 'onair': return aOnAir();
      case 'vod': return aVod();
      case 'experts': return aExperts();
      case 'notices': return aNotices();
      default: return aDash();
    }
  }

  function monthKey(iso) { const d = new Date(iso); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}`; }
  function last6() { const out = []; const d = new Date(); d.setDate(1); for (let i = 5; i >= 0; i--) { const x = new Date(d); x.setMonth(d.getMonth() - i); out.push(`${x.getFullYear()}.${pad(x.getMonth() + 1)}`); } return out; }

  function barChart(labels, values) {
    const W = 600, H = 220, P = 32, max = Math.max(...values, 1) * 1.15;
    const bw = (W - P * 2) / labels.length;
    const bars = values.map((v, i) => { const h = (v / max) * (H - P * 2); const x = P + i * bw + bw * 0.2; const y = H - P - h; const last = i === values.length - 1; return `<rect x="${x}" y="${y}" width="${bw * 0.6}" height="${h}" rx="4" fill="${last ? '#1f8a72' : '#9fb7cc'}"/><text x="${x + bw * 0.3}" y="${y - 6}" text-anchor="middle" font-size="11" fill="#4a5765">${Math.round(v / 1000).toLocaleString()}천</text><text x="${x + bw * 0.3}" y="${H - P + 16}" text-anchor="middle" font-size="11" fill="#7b8794">${labels[i].slice(5)}월</text>`; }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="월별 결제액 막대 차트">${[0.25, 0.5, 0.75, 1].map(f => `<line x1="${P}" x2="${W - P}" y1="${H - P - f * (H - P * 2)}" y2="${H - P - f * (H - P * 2)}" stroke="#e2e7ec"/>`).join('')}<line x1="${P}" x2="${W - P}" y1="${H - P}" y2="${H - P}" stroke="#c5ced7"/>${bars}</svg>`;
  }

  function aDash() {
    const act = S.members.filter(m => m.status === 'active').length;
    const canc = S.members.filter(m => m.status === 'canceling').length;
    const prem = S.members.filter(m => hasAccess(m) && m.plan === 'premium').length;
    const months = last6();
    const rev = months.map(mk => S.payments.filter(p => p.status === 'paid' && monthKey(p.date) === mk).reduce((s, p) => s + p.amount, 0));
    const today = S.broadcasts.filter(b => dayKey(b.start) === dayKey(new Date().toISOString()));
    const recent = [...S.members].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 5);
    const drafts = S.vods.filter(v => !v.published).length;
    return `<div class="page-hd"><h1>운영 대시보드</h1><p>${fDate(new Date().toISOString())} 기준 · 숫자는 시안 데이터에서 실시간 계산됩니다.</p></div>
    <div class="grid g4">
      <div class="kpi"><div class="k">구독 중 회원</div><div class="v">${act + canc}명</div><div class="d">프리미엄 ${prem} · 해지 예정 ${canc}</div></div>
      <div class="kpi"><div class="k">이번 달 결제액</div><div class="v">${won(rev[5])}</div><div class="d">지난달 ${won(rev[4])}</div></div>
      <div class="kpi"><div class="k">오늘 방송</div><div class="v">${today.length}건</div><div class="d">진행 중 ${S.broadcasts.filter(b => b.status === 'live').length}건</div></div>
      <div class="kpi"><div class="k">공개 대기 다시보기</div><div class="v">${drafts}편</div><div class="d"><a href="#/admin/vod">검토하러 가기</a></div></div>
    </div>
    <div class="grid g2 section">
      <div class="card chart"><div class="card-hd"><h2>월별 정기결제액</h2><span class="xs muted">최근 6개월 · 환불 제외</span></div>${barChart(months, rev)}</div>
      <div class="card"><div class="card-hd"><h2>오늘 편성</h2><a class="small" href="#/admin/broadcasts">편성 관리</a></div>${today.length ? today.sort((a, b) => a.start.localeCompare(b.start)).map(b => `<div class="notice-item row between"><div><div class="row" style="gap:6px">${bBadge(b)}<span class="small" style="font-weight:600">${fTime(b.start)}</span></div><div class="small">${esc(b.title)}</div><div class="xs muted">${esc(expert(b.expertId).name)}</div></div>${b.status === 'live' ? `<span class="xs muted">${b.viewers}명</span>` : ''}</div>`).join('') : empty('오늘 편성된 방송이 없습니다', '')}</div>
    </div>
    <div class="card section"><div class="card-hd"><h2>최근 가입 회원</h2><a class="small" href="#/admin/members">회원 전체</a></div>
      <table class="tbl"><thead><tr><th>이름</th><th>아이디</th><th>요금제</th><th>상태</th><th>가입일</th></tr></thead><tbody>${recent.map(m => `<tr><td data-label="이름">${esc(m.name)}</td><td data-label="아이디">${esc(m.uid)}</td><td data-label="요금제">${planBadge(m.plan)}</td><td data-label="상태">${statusBadge(m.status)}</td><td data-label="가입일">${fDate(m.joined)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function aMembers() {
    const q = ui.memQ.trim();
    const list = S.members.filter(m => (ui.memStatus === '전체' || m.status === ui.memStatus) && (!q || (m.name + m.uid).includes(q))).sort((a, b) => b.joined.localeCompare(a.joined));
    const stOpts = [['전체', '전체 상태'], ...Object.entries(STATUS).map(([k, v]) => [k, v[0]])];
    return `<div class="page-hd"><h1>회원 관리</h1><p>총 ${S.members.length}명 · 상태를 바꾸면 고객 화면의 시청 권한이 즉시 바뀝니다.</p></div>
      <div class="card"><div class="toolbar"><input class="input grow" data-input="memQ" value="${esc(ui.memQ)}" placeholder="이름·아이디 검색" aria-label="회원 검색"><select class="input" data-change="memStatus" aria-label="상태 필터">${stOpts.map(([k, l]) => `<option value="${k}" ${ui.memStatus === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div id="memTbl">${list.length ? `<table class="tbl"><thead><tr><th>이름</th><th>아이디</th><th>요금제</th><th>상태</th><th>가입일</th><th>다음 결제일</th><th class="num">누적 결제</th><th>상태 변경</th></tr></thead><tbody>${list.map(m => {
        const total = S.payments.filter(p => p.memberId === m.id && p.status === 'paid').reduce((s, p) => s + p.amount, 0);
        return `<tr><td data-label="이름"><strong>${esc(m.name)}</strong>${m.id === S.currentUserId ? ' <span class="xs muted">(시안 로그인)</span>' : ''}</td><td data-label="아이디">${esc(m.uid)}</td><td data-label="요금제">${planBadge(m.plan)}</td><td data-label="상태">${statusBadge(m.status)}</td><td data-label="가입일">${fDate(m.joined)}</td><td data-label="다음 결제일">${m.nextBill && m.status === 'active' ? fDate(m.nextBill) : '-'}</td><td data-label="누적 결제" class="num">${won(total)}</td>
          <td data-label="상태 변경"><select class="input" style="padding:6px 8px;width:auto" data-change="memberStatus" data-id="${m.id}" aria-label="${esc(m.name)} 상태 변경">${Object.entries(STATUS).map(([k, v]) => `<option value="${k}" ${m.status === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></td></tr>`;
      }).join('')}</tbody></table>` : empty('조건에 맞는 회원이 없습니다', '검색어나 상태 필터를 바꿔 보세요.')}</div></div>`;
  }

  function aPayments() {
    const months = [...new Set(S.payments.map(p => monthKey(p.date)))].sort().reverse();
    const list = S.payments.filter(p => ui.payMonth === '전체' || monthKey(p.date) === ui.payMonth).sort((a, b) => b.date.localeCompare(a.date));
    const paid = list.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
    const refunded = list.filter(p => p.status === 'refunded').reduce((s, p) => s + p.amount, 0);
    const mname = (id) => { const m = S.members.find(x => x.id === id); if (!m) return '탈퇴 회원'; return esc(m.name) + (m.status === 'suspended' || m.status === 'expired' ? ' ' + statusBadge(m.status) : ''); };
    return `<div class="page-hd"><h1>결제·구독</h1><p>월 정기결제 내역과 환불을 관리합니다. 실제 구축 시 PG사 정산 데이터와 연동합니다.</p></div>
      <div class="grid g3"><div class="kpi"><div class="k">결제 건수</div><div class="v">${list.length}건</div></div><div class="kpi"><div class="k">결제 완료</div><div class="v">${won(paid)}</div></div><div class="kpi"><div class="k">환불</div><div class="v">${won(refunded)}</div></div></div>
      <div class="card section"><div class="toolbar"><select class="input" data-change="payMonth" aria-label="월 선택"><option value="전체">전체 기간</option>${months.map(mk => `<option ${ui.payMonth === mk ? 'selected' : ''}>${mk}</option>`).join('')}</select></div>
      ${list.length ? `<table class="tbl"><thead><tr><th>결제일</th><th>회원</th><th>요금제</th><th>결제 수단</th><th class="num">금액</th><th>상태</th><th></th></tr></thead><tbody>${list.slice(0, 40).map(p => `<tr><td data-label="결제일">${fDate(p.date)}</td><td data-label="회원" class="nowrap">${mname(p.memberId)}</td><td data-label="요금제">${planBadge(p.plan)}</td><td data-label="결제 수단">${esc(p.method)}</td><td data-label="금액" class="num">${won(p.amount)}</td><td data-label="상태">${p.status === 'paid' ? '<span class="badge b-ok">결제완료</span>' : '<span class="badge b-bad">환불</span>'}</td><td data-label="">${p.status === 'paid' ? `<button class="btn btn-danger btn-sm" data-act="refund" data-id="${p.id}">환불</button>` : ''}</td></tr>`).join('')}</tbody></table>${list.length > 40 ? `<p class="xs muted mt">최근 40건만 표시합니다. 월을 선택하면 해당 월 전체가 보입니다.</p>` : ''}` : empty('해당 기간 결제가 없습니다', '')}</div>`;
  }

  function aBroadcasts() {
    const eb = ui.editB ? S.broadcasts.find(b => b.id === ui.editB) : null;
    const f = eb || { expertId: S.experts[0].id, title: '', category: window.CATEGORIES[0], start: new Date(Date.now() + 864e5).toISOString(), duration: 60, plan: 'basic', embedKey: 'LS-' + Math.random().toString(36).slice(2, 6).toUpperCase() + '-N' + Math.floor(Math.random() * 9) };
    const local = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
    const order = { live: 0, scheduled: 1, ended: 2 };
    const list = [...S.broadcasts].sort((a, b) => order[a.status] - order[b.status] || (a.status === 'ended' ? b.start.localeCompare(a.start) : a.start.localeCompare(b.start)));
    return `<div class="page-hd"><h1>방송 편성</h1><p>방송을 등록하면 고객 편성표에 바로 나옵니다. 종료하면 다시보기 초안이 자동으로 만들어집니다. 폰에서는 <a href="#/admin/onair">현장 진행</a> 화면이 편합니다.</p></div>
    <div class="stack">
      <div class="card">${list.length ? `<table class="tbl tbl-bcast"><thead><tr><th>상태</th><th>일시</th><th>방송</th><th>등급</th><th>임베드 키</th><th></th></tr></thead><tbody>${list.map(b => `<tr><td data-label="상태">${bBadge(b)}</td><td data-label="일시" class="nowrap">${fMD(b.start)} ${fTime(b.start)}</td><td data-label="방송" class="cell-title"><div class="t1" title="${esc(b.title)}">${esc(b.title)}</div><div class="xs muted t1">${esc(expert(b.expertId).name)} · ${esc(b.category)} · ${b.duration}분</div></td><td data-label="등급">${planBadge(b.plan)}</td><td data-label="임베드 키" class="nowrap"><span class="keybox"><code class="key">${esc(b.embedKey)}</code><button class="icon-btn" data-act="copyKey" data-v="${esc(b.embedKey)}" aria-label="임베드 키 복사" title="복사"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg></button></span></td>
        <td data-label=""><div class="btn-row nowrap-row" style="justify-content:flex-end">${b.status === 'scheduled' ? `<button class="btn btn-live btn-sm" data-act="bStart" data-id="${b.id}">방송 시작</button><button class="btn btn-ghost btn-sm" data-act="bEdit" data-id="${b.id}">수정</button><button class="btn btn-danger btn-sm" data-act="bDel" data-id="${b.id}">삭제</button>` : b.status === 'live' ? `<button class="btn btn-sm" data-act="bEnd" data-id="${b.id}">방송 종료</button>` : `<a class="btn btn-ghost btn-sm" href="#/admin/vod">다시보기</a>`}</div></td></tr>`).join('')}</tbody></table>` : empty('등록된 방송이 없습니다', '오른쪽 양식으로 첫 방송을 등록하세요.')}</div>
      <div class="card" id="bForm"><h2>${eb ? '방송 수정' : '새 방송 등록'}</h2><form data-form="broadcast" novalidate>
        <div class="grid g3" style="gap:0 12px"><div class="field"><label for="fe">전문가</label><select id="fe" class="input" name="expertId">${S.experts.map(e => `<option value="${e.id}" ${f.expertId === e.id ? 'selected' : ''}>${esc(e.name)} · ${esc(e.title)}</option>`).join('')}</select></div>
        <div class="field span2"><label for="ft">방송 제목</label><input id="ft" class="input" name="title" value="${esc(f.title)}" placeholder="예: 주간 시황 정리" maxlength="60" required></div>
        <div class="field"><label for="fc">분야</label><select id="fc" class="input" name="category">${window.CATEGORIES.map(c => `<option ${f.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        <div class="field"><label for="fp">시청 등급</label><select id="fp" class="input" name="plan">${window.PLANS.map(p => `<option value="${p.id}" ${f.plan === p.id ? 'selected' : ''}>${p.name} 이상</option>`).join('')}</select></div>
        <div class="field"><label for="fd">길이(분)</label><input id="fd" class="input" type="number" name="duration" min="10" max="240" value="${f.duration}"></div>
        <div class="field"><label for="fs">시작 일시</label><input id="fs" class="input" type="datetime-local" name="start" value="${local(f.start)}" required></div>
        <div class="field span2"><label for="fk">라이브 솔루션 임베드 키</label><input id="fk" class="input mono" name="embedKey" value="${esc(f.embedKey)}"><span class="help">별도 개발사 솔루션에서 발급한 방송 키를 붙여 넣는 자리입니다.</span></div></div>
        <div class="btn-row"><button class="btn" style="min-width:200px">${eb ? '수정 저장' : '편성 등록'}</button>${eb ? '<button type="button" class="btn btn-ghost" data-act="bCancelEdit">취소</button>' : ''}</div>
      </form></div>
    </div>`;
  }

  /* 현장 진행 — 운영자가 스튜디오에서 폰으로 방송 시작·종료를 누르는 화면 (큰 버튼, 한 손 조작) */
  function aOnAir() {
    const lives = S.broadcasts.filter(b => b.status === 'live');
    const todayK = dayKey(new Date().toISOString());
    const next = S.broadcasts.filter(b => b.status === 'scheduled').sort((a, b) => a.start.localeCompare(b.start));
    const today = next.filter(b => dayKey(b.start) === todayK);
    const later = next.filter(b => dayKey(b.start) !== todayK).slice(0, 3);
    const card = (b) => {
      const e = expert(b.expertId);
      const mins = Math.round((new Date(b.start) - Date.now()) / 6e4);
      const when = b.status === 'live' ? `${fTime(b.start)} 시작 · <span>${b.viewers.toLocaleString()}명 시청 중</span>` : `${dayLabel(b.start)} ${fTime(b.start)}${mins > 0 && mins < 600 ? ` · ${mins >= 60 ? Math.floor(mins / 60) + '시간 ' : ''}${mins % 60}분 뒤` : ''}`;
      const btn = b.status === 'live' ? `<button class="btn btn-block btn-lg" data-act="bEnd" data-id="${b.id}">■ 방송 종료</button>` : `<button class="btn btn-live btn-block btn-lg" data-act="bStart" data-id="${b.id}">● 방송 시작</button>`;
      return `<div class="onair ${b.status === 'live' ? 'is-live' : ''}"><div class="row" style="gap:10px;align-items:flex-start">${avatar(e)}<div style="flex:1;min-width:0"><div class="row wrap" style="gap:6px">${bBadge(b)}${planBadge(b.plan)}</div><strong class="oa-title">${esc(b.title)}</strong><div class="xs muted">${esc(e.name)} · ${when}</div></div></div>
        <div class="row between xs muted oa-key"><span>방송 키</span><span class="keybox"><code class="key">${esc(b.embedKey)}</code><button class="icon-btn" data-act="copyKey" data-v="${esc(b.embedKey)}" aria-label="방송 키 복사"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg></button></span></div>${btn}</div>`;
    };
    return `<div class="page-hd"><h1>현장 진행</h1><p>스튜디오에서 폰으로 여는 화면입니다. 시작을 누르면 고객 홈 '지금 방송 중'에, 종료하면 다시보기 초안에 반영됩니다.</p></div>
      <div class="onair-wrap">
        <h2 class="oa-h">방송 중 <span class="badge b-live">${lives.length}</span></h2>
        ${lives.length ? lives.map(card).join('') : `<div class="empty" style="padding:20px">지금 진행 중인 방송이 없습니다</div>`}
        <h2 class="oa-h">오늘 남은 방송 <span class="badge b-sched">${today.length}</span></h2>
        ${today.length ? today.map(card).join('') : `<div class="empty" style="padding:20px">오늘 더 예정된 방송이 없습니다</div>`}
        ${later.length ? `<h2 class="oa-h">다음 일정</h2>${later.map(card).join('')}` : ''}
        <a class="btn btn-ghost btn-block mt" href="#/admin/broadcasts">편성 전체 · 새 방송 등록</a>
      </div>`;
  }

  function aVod() {
    const list = [...S.vods].sort((a, b) => (a.published - b.published) || b.date.localeCompare(a.date));
    return `<div class="page-hd"><h1>다시보기 관리</h1><p>비공개 다시보기는 고객 화면에 나오지 않습니다. 등급을 바꾸면 시청 권한이 바로 바뀝니다.</p></div>
      <div class="card">${list.length ? `<table class="tbl"><thead><tr><th>공개</th><th>제목</th><th>방송일</th><th>등급</th><th class="num">조회</th><th></th></tr></thead><tbody>${list.map(v => `<tr><td data-label="공개"><label class="check" style="align-items:center"><input type="checkbox" data-change="vodPub" data-id="${v.id}" ${v.published ? 'checked' : ''} style="margin:0"><span class="small">${v.published ? '공개' : '비공개'}</span></label></td>
        <td data-label="제목"><div style="font-weight:600">${esc(v.title)}</div><div class="xs muted">${esc(expert(v.expertId).name)} · ${esc(v.category)} · ${v.duration}분</div></td><td data-label="방송일">${fDate(v.date)}</td>
        <td data-label="등급"><select class="input" style="padding:6px 8px;width:auto" data-change="vodPlan" data-id="${v.id}" aria-label="시청 등급">${window.PLANS.map(p => `<option value="${p.id}" ${v.plan === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}</select></td>
        <td data-label="조회" class="num">${v.views.toLocaleString()}</td><td data-label=""><div class="btn-row" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" data-act="vodRename" data-id="${v.id}">제목 수정</button><button class="btn btn-danger btn-sm" data-act="vodDel" data-id="${v.id}">삭제</button></div></td></tr>`).join('')}</tbody></table>` : empty('다시보기가 없습니다', '방송을 종료하면 여기에 초안이 생깁니다.')}</div>`;
  }

  function aExperts() {
    return `<div class="page-hd"><h1>전문가 관리</h1><p>등록한 전문가는 방송 편성과 고객 전문가 목록에 바로 나옵니다.</p></div>
    <div class="split"><div class="card"><table class="tbl"><thead><tr><th>전문가</th><th>분야·경력</th><th class="num">예정 방송</th><th class="num">다시보기</th><th class="num">팔로워</th></tr></thead><tbody>${S.experts.map(e => `<tr><td data-label="전문가"><div class="row">${avatar(e, 'sm')}<strong>${esc(e.name)}</strong></div></td><td data-label="분야·경력">${esc(e.title)}<div class="xs muted">${esc(e.career)}</div></td><td data-label="예정 방송" class="num">${S.broadcasts.filter(b => b.expertId === e.id && b.status === 'scheduled').length}</td><td data-label="다시보기" class="num">${S.vods.filter(v => v.expertId === e.id).length}</td><td data-label="팔로워" class="num">${e.followers.toLocaleString()}</td></tr>`).join('')}</tbody></table></div>
    <div class="card"><h2>전문가 등록</h2><form data-form="expert" novalidate>
      <div class="field"><label for="xn">이름(활동명)</label><input id="xn" class="input" name="name" required maxlength="10"></div>
      <div class="field"><label for="xt">분야</label><input id="xt" class="input" name="title" placeholder="예: 미국 배당주" required maxlength="20"></div>
      <div class="field"><label for="xc">경력 요약</label><input id="xc" class="input" name="career" placeholder="예: 자산운용 7년" maxlength="20"></div>
      <div class="field"><label for="xb">소개</label><textarea id="xb" class="input" name="bio" rows="3" maxlength="120"></textarea></div>
      <button class="btn btn-block">등록</button></form></div></div>`;
  }

  function aNotices() {
    const list = [...S.notices].sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date));
    return `<div class="page-hd"><h1>공지 관리</h1><p>등록한 공지는 고객 홈 공지사항에 바로 나옵니다.</p></div>
    <div class="split"><div class="card">${list.length ? list.map(n => `<div class="notice-item row between" style="align-items:flex-start"><div><div class="row" style="gap:6px">${n.pinned ? '<span class="badge b-sched">필독</span>' : ''}<strong>${esc(n.title)}</strong></div><div class="small muted">${esc(n.body)}</div><div class="xs muted">${fDate(n.date)}</div></div><div class="btn-row"><button class="btn btn-ghost btn-sm" data-act="nPin" data-id="${n.id}">${n.pinned ? '필독 해제' : '필독 지정'}</button><button class="btn btn-danger btn-sm" data-act="nDel" data-id="${n.id}">삭제</button></div></div>`).join('') : empty('공지가 없습니다', '오른쪽에서 첫 공지를 등록하세요.')}</div>
    <div class="card"><h2>공지 등록</h2><form data-form="notice" novalidate>
      <div class="field"><label for="nt">제목</label><input id="nt" class="input" name="title" required maxlength="40"></div>
      <div class="field"><label for="nb">내용</label><textarea id="nb" class="input" name="body" rows="4" maxlength="300"></textarea></div>
      <label class="check"><input type="checkbox" name="pinned"><span>필독으로 상단 고정</span></label>
      <button class="btn btn-block mt">등록</button></form></div></div>`;
  }

  /* ═════════ 이벤트 ═════════ */
  const acts = {
    role(el) {
      role = el.dataset.role; localStorage.setItem(RKEY, role);
      const home = role === 'admin' ? '#/admin' : '#/m/home';
      const { path } = parseHash();
      // 같은 영역이면 그 화면 유지, 아니면 역할 홈으로
      if (path === '/' || (role === 'admin') !== path.startsWith('/admin')) go(home); else go('#' + path);
      toast(role === 'guest' ? '비회원 화면입니다' : role === 'member' ? `${me() ? me().name : '회원'}님으로 보는 중` : '관리자 화면입니다');
    },
    reset() {
      confirmModal('데모를 초기화할까요?', '등록·수정한 내용이 모두 지워지고 처음 시드 데이터로 돌아갑니다.', '초기화', () => {
        S = window.makeSeed(); save(); Object.assign(ui, { vodCat: '전체', vodQ: '', schedCat: '전체', memQ: '', memStatus: '전체', payMonth: '전체', editB: null, join: null });
        render(); toast('처음 상태로 되돌렸습니다');
      }, true);
    },
    scrollTo(el) { const t = document.getElementById(el.dataset.to); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
    copyKey(el) {
      const v = el.dataset.v; const done = () => toast(`방송 키 ${v} 복사했습니다`);
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(done, done);
      else { const t = document.createElement('textarea'); t.value = v; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { /* 무시 */ } t.remove(); done(); }
    },
    schedCat(el) { ui.schedCat = el.dataset.v; render(); },
    vodCat(el) { ui.vodCat = el.dataset.v; render(); },
    remind(el) {
      const u = me(); if (!u) { go('#/m/join'); return; }
      const arr = S.reminders[u.id] = S.reminders[u.id] || [];
      const i = arr.indexOf(el.dataset.id);
      if (i >= 0) { arr.splice(i, 1); toast('알림을 취소했습니다'); } else { arr.push(el.dataset.id); toast('방송 시작 때 알려 드릴게요'); }
      save(); render();
    },
    follow(el) {
      const u = me(); const arr = S.follows[u.id] = S.follows[u.id] || [];
      const i = arr.indexOf(el.dataset.id);
      if (i >= 0) { arr.splice(i, 1); toast('팔로우를 취소했습니다'); } else { arr.push(el.dataset.id); toast(expert(el.dataset.id).name + '님을 팔로우합니다'); }
      save(); render();
    },
    play(el) {
      const v = S.vods.find(x => x.id === el.dataset.id); const u = me();
      v.views++; const h = S.history[u.id] = (S.history[u.id] || []).filter(x => x.vodId !== v.id);
      h.unshift({ vodId: v.id, t: new Date().toISOString() }); save();
      el.remove(); $('#vviews').textContent = v.views.toLocaleString();
      let p = 0; const bar = $('#prog'); const tm = $('#ptime'); const total = v.duration * 60;
      timers.push(setInterval(() => {
        p = Math.min(100, p + 1.5); if (bar) bar.style.width = p + '%';
        const s = Math.round(total * p / 100); if (tm) tm.textContent = `${pad(Math.floor(s / 60))}:${pad(s % 60)} / ${pad(v.duration)}:00`;
      }, 500));
      toast('재생 기록이 MY에 저장됐습니다 (시안 재생)');
    },
    joinBack() { ui.join.step--; ui.join.errs = {}; render(); },
    changePlan(el) {
      const u = me(); const p = planOf(el.dataset.id);
      confirmModal(`${p.name}(으)로 변경할까요?`, `다음 결제일(${fDate(u.nextBill)})부터 ${won(p.price)}이 결제됩니다. 시안에서는 시청 권한이 즉시 바뀝니다.`, '변경', () => { u.plan = p.id; save(); render(); toast(`${p.name} 요금제로 변경했습니다`); });
    },
    cancelSub() {
      const u = me();
      confirmModal('정기결제를 해지할까요?', `${fDate(u.nextBill)}까지는 계속 시청할 수 있고, 그 이후 자동 결제가 멈춥니다.`, '해지 예약', () => { u.status = 'canceling'; save(); render(); toast('해지가 예약됐습니다'); }, true);
    },
    resumeSub() { const u = me(); u.status = 'active'; save(); render(); toast('구독을 계속 이어갑니다'); },
    resubscribe() {
      const u = me(); const now = new Date().toISOString();
      S.payments.push({ id: uid('p'), memberId: u.id, date: now, amount: planOf(u.plan).price, plan: u.plan, status: 'paid', method: '카드 ****0000' });
      u.status = 'active'; u.nextBill = addMonth(now); save(); render(); toast('구독을 다시 시작했습니다');
    },
    refund(el) {
      const p = S.payments.find(x => x.id === el.dataset.id);
      confirmModal('이 결제를 환불할까요?', `${won(p.amount)} · ${fDate(p.date)} 결제 건. 실제 구축 시 PG사 취소 API가 호출됩니다.`, '환불 처리', () => { p.status = 'refunded'; save(); render(); toast('환불 처리했습니다'); }, true);
    },
    bStart(el) { const b = S.broadcasts.find(x => x.id === el.dataset.id); b.status = 'live'; b.start = new Date().toISOString(); b.viewers = 37; save(); render(); toast('방송을 시작했습니다 — 고객 홈 "지금 방송 중"에 나옵니다'); },
    bEnd(el) {
      const b = S.broadcasts.find(x => x.id === el.dataset.id);
      confirmModal('방송을 종료할까요?', '종료하면 비공개 다시보기 초안이 만들어집니다.', '종료', () => {
        b.status = 'ended';
        if (!S.vods.some(v => v.broadcastId === b.id)) S.vods.push({ id: uid('v'), broadcastId: b.id, expertId: b.expertId, title: b.title, category: b.category, date: b.start, duration: b.duration, views: 0, published: false, plan: b.plan });
        save(); render(); toast('종료됐습니다 · 다시보기 초안 생성(비공개)');
      });
    },
    bEdit(el) { ui.editB = el.dataset.id; render(); },
    bCancelEdit() { ui.editB = null; render(); },
    bDel(el) {
      const b = S.broadcasts.find(x => x.id === el.dataset.id);
      confirmModal('방송을 삭제할까요?', `'${esc(b.title)}' 편성이 고객 편성표에서 사라집니다.`, '삭제', () => { S.broadcasts = S.broadcasts.filter(x => x.id !== b.id); if (ui.editB === b.id) ui.editB = null; save(); render(); toast('삭제했습니다'); }, true);
    },
    vodRename(el) {
      const v = S.vods.find(x => x.id === el.dataset.id);
      const m = $('#modal');
      m.innerHTML = `<div class="card" role="dialog" aria-modal="true"><h3>제목 수정</h3><form id="rn"><input class="input" name="t" value="${esc(v.title)}" maxlength="60" required><div class="btn-row mt" style="justify-content:flex-end"><button type="button" class="btn btn-ghost" data-m="no">취소</button><button class="btn">저장</button></div></form></div>`;
      m.hidden = false;
      m.onclick = (e) => { if (e.target === m || e.target.closest('[data-m]')) m.hidden = true; };
      $('#rn').onsubmit = (e) => { e.preventDefault(); const t = e.target.t.value.trim(); if (!t) return; v.title = t; save(); m.hidden = true; render(); toast('제목을 저장했습니다'); };
      $('#rn input').focus();
    },
    vodDel(el) {
      const v = S.vods.find(x => x.id === el.dataset.id);
      confirmModal('다시보기를 삭제할까요?', `'${esc(v.title)}'가 목록에서 사라집니다.`, '삭제', () => { S.vods = S.vods.filter(x => x.id !== v.id); save(); render(); toast('삭제했습니다'); }, true);
    },
    nPin(el) { const n = S.notices.find(x => x.id === el.dataset.id); n.pinned = !n.pinned; save(); render(); toast(n.pinned ? '필독으로 지정했습니다' : '필독을 해제했습니다'); },
    nDel(el) { const n = S.notices.find(x => x.id === el.dataset.id); confirmModal('공지를 삭제할까요?', esc(n.title), '삭제', () => { S.notices = S.notices.filter(x => x.id !== n.id); save(); render(); toast('삭제했습니다'); }, true); }
  };

  const forms = {
    chat(f) {
      const t = f.text.value.trim(); if (!t) return;
      const id = f.dataset.id; const u = me();
      (S.chats[id] = S.chats[id] || []).push({ who: u.name, text: t, t: new Date().toISOString(), me: true }); save();
      const list = $('#chat'); list.insertAdjacentHTML('beforeend', chatMsg({ who: u.name, text: t, me: true })); list.scrollTop = list.scrollHeight; f.text.value = '';
    },
    join1(f) {
      const j = ui.join; j.name = f.name.value.trim(); j.uidv = f.uidv.value.trim(); j.agree = f.agree.checked; j.errs = {};
      if (!j.name) j.errs.name = '이름을 입력해 주세요';
      if (!/^[a-zA-Z0-9_.]{4,}$/.test(j.uidv)) j.errs.uidv = '영문·숫자 4자 이상으로 입력해 주세요';
      else if (S.members.some(m => m.uid === j.uidv)) j.errs.uidv = '이미 사용 중인 아이디입니다';
      if (!j.agree) j.errs.agree = '필수 약관에 동의해 주세요';
      if (!Object.keys(j.errs).length) j.step = 2;
      render();
    },
    join2(f) { ui.join.plan = f.plan.value; ui.join.step = 3; render(); },
    join3(f) {
      const j = ui.join; j.card = f.card.value; j.exp = f.exp.value; j.errs = {};
      if (j.card.replace(/\D/g, '').length < 16) j.errs.card = '카드 번호 16자리를 입력해 주세요';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(j.exp)) j.errs.exp = 'MM/YY 형식으로 입력해 주세요 (예: 08/29)';
      if (Object.keys(j.errs).length) { render(); return; }
      const now = new Date().toISOString(); const id = uid('m');
      S.members.push({ id, name: j.name, uid: j.uidv, plan: j.plan, status: 'active', joined: now, nextBill: addMonth(now) });
      S.payments.push({ id: uid('p'), memberId: id, date: now, amount: planOf(j.plan).price, plan: j.plan, status: 'paid', method: '카드 ****' + j.card.replace(/\D/g, '').slice(-4) });
      S.currentUserId = id; save();
      role = 'member'; localStorage.setItem(RKEY, role); ui.join = null;
      go('#/m/home'); toast(`${j.name}님, 구독이 시작됐습니다`);
    },
    broadcast(f) {
      const title = f.title.value.trim(); const start = f.start.value;
      if (!title || !start) { f.title.classList.toggle('err', !title); f.start.classList.toggle('err', !start); toast('제목과 시작 일시를 입력해 주세요'); return; }
      const data = { expertId: f.expertId.value, title, category: f.category.value, plan: f.plan.value, start: new Date(start).toISOString(), duration: Math.max(10, +f.duration.value || 60), embedKey: f.embedKey.value.trim() || '미입력' };
      if (ui.editB) { Object.assign(S.broadcasts.find(b => b.id === ui.editB), data); ui.editB = null; toast('수정했습니다'); }
      else { S.broadcasts.push({ id: uid('b'), status: 'scheduled', viewers: 0, ...data }); toast('편성에 등록했습니다 — 고객 편성표에 반영'); }
      save(); render();
    },
    expert(f) {
      const name = f.name.value.trim(), title = f.title.value.trim();
      if (!name || !title) { f.name.classList.toggle('err', !name); f.title.classList.toggle('err', !title); toast('이름과 분야를 입력해 주세요'); return; }
      const colors = ['#2f5d8a', '#2f7a6b', '#6a5a9e', '#a0643a', '#3d6b3a', '#8a3d5c', '#4d5f73'];
      S.experts.push({ id: uid('e'), name, title, career: f.career.value.trim() || '경력 입력 전', bio: f.bio.value.trim() || '소개 준비 중입니다.', color: colors[S.experts.length % colors.length], followers: 0 });
      save(); render(); toast(name + '님을 등록했습니다');
    },
    notice(f) {
      const title = f.title.value.trim();
      if (!title) { f.title.classList.add('err'); toast('제목을 입력해 주세요'); return; }
      S.notices.push({ id: uid('n'), title, body: f.body.value.trim(), date: new Date().toISOString(), pinned: f.pinned.checked });
      save(); render(); toast('공지를 등록했습니다 — 고객 홈에 반영');
    }
  };

  const changes = {
    memStatus(el) { ui.memStatus = el.value; render(); },
    payMonth(el) { ui.payMonth = el.value; render(); },
    memberStatus(el) {
      const m = S.members.find(x => x.id === el.dataset.id); const prev = m.status; m.status = el.value;
      let extra = '';
      if (el.value === 'suspended' && prev !== 'suspended') {
        // 정지하면 이번 이용 기간 결제분은 환불하고 다음 결제를 멈춘다 — 결제 화면과 어긋나지 않게
        const cur = S.payments.filter(p => p.memberId === m.id && p.status === 'paid' && Date.now() - new Date(p.date) < 31 * 864e5).sort((a, b) => b.date.localeCompare(a.date))[0];
        if (cur) { cur.status = 'refunded'; extra = ` · 이번 결제분 ${won(cur.amount)} 환불`; }
        m.nextBill = null; m.suspendedAt = new Date().toISOString();
      }
      if (el.value === 'active' && !m.nextBill) m.nextBill = addMonth(new Date().toISOString());
      save(); render(); toast(`${m.name}님 상태: ${STATUS[m.status][0]}${extra}`);
    },
    vodPub(el) { const v = S.vods.find(x => x.id === el.dataset.id); v.published = el.checked; save(); render(); toast(v.published ? '공개했습니다 — 고객 다시보기에 반영' : '비공개로 바꿨습니다'); },
    vodPlan(el) { const v = S.vods.find(x => x.id === el.dataset.id); v.plan = el.value; save(); toast('시청 등급을 바꿨습니다'); }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const fn = acts[el.dataset.act]; if (fn) { e.preventDefault(); fn(el); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('[data-form]'); if (!f) return;
    e.preventDefault(); forms[f.dataset.form](f);
  });
  document.addEventListener('change', (e) => {
    const el = e.target.closest('[data-change]'); if (el && changes[el.dataset.change]) changes[el.dataset.change](el);
    const plan = e.target.closest('.plan input'); if (plan) { document.querySelectorAll('.plan').forEach(p => p.classList.toggle('on', p.contains(e.target))); }
  });
  // 검색 입력은 포커스를 유지하려고 목록 부분만 다시 그림
  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-input]'); if (!el) return;
    ui[el.dataset.input] = el.value;
    if (el.dataset.input === 'vodQ') { const tmp = document.createElement('div'); tmp.innerHTML = mVodList(); $('#vodGrid').innerHTML = $('#vodGrid', tmp).innerHTML; }
    if (el.dataset.input === 'memQ') { const tmp = document.createElement('div'); tmp.innerHTML = aMembers(); $('#memTbl').innerHTML = $('#memTbl', tmp).innerHTML; }
  });
  // 카드 번호 4자리 띄어쓰기
  document.addEventListener('input', (e) => {
    if (e.target.name === 'card') { const d = e.target.value.replace(/\D/g, '').slice(0, 16); e.target.value = d.replace(/(\d{4})(?=\d)/g, '$1 '); }
    if (e.target.name === 'exp') { const d = e.target.value.replace(/\D/g, '').slice(0, 4); e.target.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; }
  });

  /* 화면별 후처리: 시청자 수 · 채팅 · 카운트다운 · 수정 폼 스크롤 */
  function afterRender() {
    if (ui.editB && $('#bForm')) $('#bForm').scrollIntoView({ block: 'start' });
    if ($('#vw')) {
      const b = S.broadcasts.find(x => x.id === parseHash().parts[2]);
      const bots = ['장기투자러', '월급쟁이투자', '차트공부중', '배당모으기', '새내기투자자'];
      const lines = ['설명 감사합니다', '표 다시 한 번 보여 주실 수 있나요?', '이 내용 다시보기에도 올라오나요?', '업종별 비교가 이해하기 쉽네요', '지난주 방송이랑 이어서 보니 좋네요'];
      timers.push(setInterval(() => {
        if (b) { b.viewers += Math.floor(Math.random() * 5) - 1; $('#vw').textContent = b.viewers.toLocaleString() + '명 시청 중'; }
        const list = $('#chat'); if (!list) return;
        list.insertAdjacentHTML('beforeend', chatMsg({ who: bots[Math.floor(Math.random() * bots.length)], text: lines[Math.floor(Math.random() * lines.length)] }));
        list.scrollTop = list.scrollHeight;
      }, 6000));
      const list = $('#chat'); if (list) list.scrollTop = list.scrollHeight;
    }
    const cd = $('#cd');
    if (cd) {
      const tick = () => { const ms = new Date(cd.dataset.t) - Date.now(); if (ms <= 0) { cd.textContent = '곧 시작'; return; } const h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3); cd.textContent = (h >= 24 ? Math.floor(h / 24) + '일 ' + (h % 24) + '시간 ' : h ? h + '시간 ' : '') + m + '분 ' + (h >= 24 ? '' : s + '초'); };
      tick(); timers.push(setInterval(tick, 1000));
    }
  }

  window.addEventListener('hashchange', render);
  render();
})();
