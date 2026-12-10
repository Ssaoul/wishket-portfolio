/* 카카오 로그인 연동 시안 — 순수 JS, 해시 라우팅, localStorage 저장 */
(function () {
  'use strict';

  const KEY = 'kakaosync-demo-v2';
  const R = window.ROUTES;
  let S = load();

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function load() {
    try { const raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) { /* 손상 시 시드 */ }
    return clone(window.SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function reset() { S = clone(window.SEED); save(); }

  /* ---------- 유틸 ---------- */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function nowIso() { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()); }
  function fmt(at) { if (!at) return '-'; return at.slice(5, 7) + '.' + at.slice(8, 10) + ' ' + at.slice(11, 16); }
  function fmtDate(at) { if (!at) return '-'; return at.slice(0, 10).replace(/-/g, '.'); }
  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function maskId(id) { return id.length <= 4 ? id[0] + '***' : id.slice(0, 2) + '*'.repeat(id.length - 4) + id.slice(-2); }
  function maskName(n) { return n[0] + '*' + n.slice(2); }
  function member(id) { return S.members.find(m => m.id === id); }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1000); }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }
  function go(hash) { location.hash = hash; }

  const I = {
    logo: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h18l-2 11H5L3 7z"/><path d="M8 7V5a4 4 0 0 1 8 0v2"/></svg>',
    talk: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 4C6.9 4 3 7.1 3 11c0 2.4 1.5 4.5 3.9 5.8l-.8 3.2 3.6-2.2c.7.1 1.5.2 2.3.2 5.1 0 9-3.1 9-7s-3.9-7-9-7z"/></svg>',
    user: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    link: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
    sync: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20v-4h-4"/></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 18l-6-6 6-6"/></svg>',
    box: '<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M3 8l9-5 9 5v8l-9 5-9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>',
    phone: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M8 1.5h8A2.5 2.5 0 0 1 18.5 4v16a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 20V4A2.5 2.5 0 0 1 8 1.5zM7.5 5v12.5h9V5h-9z"/><circle cx="12" cy="20" r="1.1" fill="#fff"/></svg>',
    pc: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" d="M4 3h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 2.2v9.6h16V5.2H4z"/><path d="M9 19h6v2H9z"/></svg>',
    reset: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>'
  };

  /* ---------- 도메인 ---------- */
  const TYPE = { privacy: '개인정보 활용 동의', marketing: '광고성 정보 수신 동의', channel: '채널 친구' };
  const ACT = {
    agree: ['동의', 'b-ok'], decline: ['미동의', ''], withdraw: ['철회', 'b-bad']
  };
  function addConsent(memberId, type, action, source) {
    S.consents.push({ id: uid('C'), memberId, type, action, at: nowIso(), source });
  }
  function addLogin(memberId, route, result) {
    S.loginLogs.unshift({ id: uid('L'), memberId, route, at: nowIso(), result });
  }
  function routeBadge(route) { return route ? '<span class="badge b-pri">' + esc(R[route].short) + '</span>' : '<span class="tiny">-</span>'; }
  function friendBadge(v) {
    if (v === true) return '<span class="badge b-ok">친구</span>';
    if (v === false) return '<span class="badge">친구 아님</span>';
    return '<span class="tiny">확인 전</span>';
  }

  const FLOWS = {
    app_talk: [
      ['앱 안의 로그인 화면(웹 화면)에서 버튼 누름', '앱 수정 없이 웹 화면만 바꿉니다'],
      ['카카오톡 앱으로 전환', '설치된 카카오톡이 열려 비밀번호 입력 없이 확인', true],
      ['동의 화면에서 항목 선택', '필수·선택 항목을 고객이 고름', true],
      ['우리 서버로 돌아옴', '서버가 카카오에 "이 사람 맞나요?"를 확인'],
      ['기존 회원과 연결 → 로그인 완료', '처음이면 회원 확인 후 연결']
    ],
    app_notalk: [
      ['앱 안의 로그인 화면(웹 화면)에서 버튼 누름', '카카오톡이 없어도 같은 버튼'],
      ['카카오 계정 로그인 페이지 표시', '카카오 아이디·비밀번호로 로그인', true],
      ['동의 화면에서 항목 선택', '', true],
      ['우리 서버로 돌아옴', '서버가 카카오에 본인 확인'],
      ['기존 회원과 연결 → 로그인 완료', '']
    ],
    mweb: [
      ['휴대폰 브라우저 로그인 화면에서 버튼 누름', ''],
      ['카카오톡 앱 또는 카카오 계정 페이지', '카카오톡이 있으면 앱으로, 없으면 웹으로 자동 선택', true],
      ['동의 화면에서 항목 선택', '', true],
      ['우리 서버로 돌아옴', ''],
      ['기존 회원과 연결 → 로그인 완료', '']
    ],
    pcweb: [
      ['PC 브라우저 로그인 화면에서 버튼 누름', ''],
      ['카카오 계정 로그인 창', '아이디·비밀번호 또는 휴대폰 카카오톡으로 확인', true],
      ['동의 화면에서 항목 선택', '', true],
      ['우리 서버로 돌아옴', ''],
      ['기존 회원과 연결 → 로그인 완료', '']
    ]
  };

  /* ---------- 상단 바 ---------- */
  function renderChrome(area, path) {
    const custHref = S.session.memberId ? '#/c/home?role=customer' : '#/c/login?role=customer';
    $('#topbar').innerHTML =
      '<div class="topbar-in">' +
        '<a class="brand" href="#/"><span class="brand-mark">' + I.logo + '</span><span>하루오더<small>카카오 로그인 연동 시안</small></span></a>' +
        '<span class="notice-m">제안용 시안 · 데이터는 가상</span>' +
        '<div class="roles">' +
          '<a href="#/" class="' + (area === 'guide' ? 'on' : '') + '">시연 가이드</a>' +
          '<a href="' + custHref + '" class="' + (area === 'customer' ? 'on' : '') + '">고객으로 보기</a>' +
          '<a href="#/a/dashboard?role=admin" class="' + (area === 'admin' ? 'on' : '') + '">운영자로 보기</a>' +
        '</div>' +
        '<button class="btn btn-sm" id="resetBtn" title="데모 초기화 — 모든 변경을 지우고 처음 데이터로 되돌립니다" aria-label="데모 초기화">' + I.reset + '<span class="rb-txt">데모 초기화</span></button>' +
      '</div>' +
      '<div class="notice">제안용 시안 · 모든 데이터는 가상입니다 · 실제 카카오와 통신하지 않는 모의 화면입니다</div>';
    $('#resetBtn').onclick = () => {
      if (!confirm('모든 변경 내용을 지우고 처음 상태로 되돌릴까요?')) return;
      reset(); toast('데모 데이터를 처음 상태로 되돌렸어요'); render();
    };

    const sub = $('#subnav');
    if (area === 'admin') {
      const items = [['/a/dashboard', '대시보드'], ['/a/members', '회원 연결 현황'], ['/a/consents', '동의 이력'], ['/a/sync', '채널 친구 동기화'], ['/a/arch', '연동 구조·제안'], ['/a/done', '완료 기준']];
      sub.innerHTML = '<div class="subnav-in">' + items.map(([h, n]) =>
        '<a href="#' + h + '?role=admin" class="' + (path.startsWith(h) || (h === '/a/members' && path.startsWith('/a/member/')) ? 'on' : '') + '">' + n + '</a>').join('') + '</div>';
      sub.hidden = false;
    } else { sub.hidden = true; sub.innerHTML = ''; }
  }

  /* ---------- 시연 가이드 ---------- */
  const REQS = [
    ['기존 Java 시스템 카카오 로그인 연동', '#/a/arch?role=admin', '연동 구조·제안'],
    ['앱+카카오톡 설치 / 앱+카카오톡 미설치 / 모바일웹 / PC웹 4개 경로 대응', '#/c/login?role=customer', '고객 로그인 (접속 환경 전환)'],
    ['반응형 웹 기반 OAuth 연동 (앱 재배포가 필요 없는 방식 우선 검토)', '#/a/arch?role=admin&focus=compare', '연동 구조·제안 › 결합 방식 비교'],
    ['아직 정하지 않은 범위: 레거시 앱과의 결합 방식 — 웹훅 활용, SDK 사용 여부', '#/a/arch?role=admin&focus=compare', '연동 구조·제안 › 웹훅·SDK·앱 재배포 비교'],
    ['카카오 계정과 기존 회원 계정 연동 방식 (간편가입 제외)', '#/c/link?role=customer', '고객 › 기존 회원 연결'],
    ['회원 매핑: 카카오 계정과 기존 회원 매핑', '#/a/members?role=admin', '운영자 › 회원 연결 현황'],
    ['동의이력 관리: 개인정보활용동의와 광고성정보 수신동의 구분 처리', '#/a/consents?role=admin', '운영자 › 동의 이력 · 고객 › 내 정보'],
    ['접점별 인증 경로: 앱+카카오톡 미설치 / PC웹 (카카오 계정 입력·QR)', '#/c/kakao?role=customer&entry=pcweb', '고객 › 카카오 로그인 단계 (PC웹)'],
    ['채널 친구상태 동기화: 실시간 아님, 일 단위 또는 주 단위 배치', '#/a/sync?role=admin', '운영자 › 채널 친구 동기화'],
    ['결과물: 수정·추가 소스코드 · 연동 구조 문서 · 배포·운영 안내', '#/a/done?role=admin', '운영자 › 완료 기준 · 결과물']
  ];
  function viewGuide() {
    const linked = S.members.filter(m => m.kakao).length;
    return '<div class="hero">' +
      '<div class="card">' +
        '<span class="badge b-pri">레거시 주문 시스템 × 카카오 로그인</span>' +
        '<h1 class="mt-s">고객은 카카오로 한 번에 로그인,<br>회사는 카카오톡으로 연락할 기반을</h1>' +
        '<p class="lead">기존 회원 계정은 그대로 두고 카카오 계정을 <b>연결</b>만 합니다. 앱 재배포 없이 웹 화면과 서버만 바꾸는 방식으로, 4가지 접속 환경을 하나의 흐름으로 처리합니다. 개인정보 동의와 광고 수신 동의는 따로 기록하고, 채널 친구 여부는 매일(또는 매주) 한 번 맞춥니다.</p>' +
        '<div class="mini3 mt">' +
          kpiMini('연결된 회원', linked + ' / ' + S.members.length + '명') +
          kpiMini('동의 기록', S.consents.length + '건') +
          kpiMini('채널 배치 실행', S.syncRuns.length + '회') +
        '</div>' +
        '<h3 class="mt">4개 접속 경로, 카카오 쪽에서 보이는 화면</h3>' +
        '<div class="entry-grid mt-s">' + Object.keys(R).map(k =>
          '<a class="entry-tile" href="#/c/kakao?role=customer&entry=' + k + '"><span class="row">' + (k === 'pcweb' ? I.pc : I.phone) + '<b>' + esc(R[k].label) + '</b></span><span class="tiny">' + esc(NEXT[k]) + '</span></a>').join('') +
        '</div>' +
        '<p class="tiny mt-s">타일을 누르면 그 환경을 고른 상태의 카카오 화면이 바로 열립니다. 서버 처리는 4개 모두 같습니다.</p>' +
      '</div>' +
      '<div class="card"><h2>시연 가이드</h2><p class="muted small mt-s">이렇게 눌러 보세요. 모든 변경은 이 브라우저에 저장되며, 상단 "데모 초기화"로 되돌릴 수 있습니다.</p>' +
        '<ol class="steps mt">' +
          '<li><b><a href="#/c/login?role=customer">고객으로 보기</a> → 접속 환경 고르기</b><span>"앱·카카오톡 설치" 등 4가지를 바꾸면 카카오 쪽 화면(톡 전환 · 계정 입력 · QR)이 달라집니다.</span></li>' +
          '<li><b>카카오 계정 "민준" 선택 → 카카오 로그인 → 동의</b><span>개인정보 동의(필수)와 광고 수신 동의(선택)가 따로 체크됩니다.</span></li>' +
          '<li><b>기존 회원 확인 → 비밀번호 1234 입력</b><span>간편가입 없이 기존 계정과 연결됩니다.</span></li>' +
          '<li><b>내 정보에서 광고 수신을 껐다 켜기</b><span>바뀔 때마다 동의 이력이 쌓입니다.</span></li>' +
          '<li><b><a href="#/a/members?role=admin">운영자로 보기</a> → 회원·동의 이력·채널 동기화 확인</b><span>방금 연결한 회원이 바로 보이고, "지금 한 번 실행"으로 배치를 돌려 볼 수 있습니다.</span></li>' +
        '</ol>' +
        '<a class="btn btn-primary btn-block" href="#/c/login?role=customer">고객 로그인부터 시작</a>' +
      '</div>' +
    '</div>' +
    '<div class="card"><div class="card-head"><div><h2>요구사항 ↔ 화면</h2><p>발주서 문구 그대로, 어디서 확인할 수 있는지 정리했습니다.</p></div></div>' +
      '<table class="table rwd"><thead><tr><th style="width:56%">발주 문구</th><th>확인 화면</th><th></th></tr></thead><tbody>' +
      REQS.map(r => '<tr class="req-row"><td class="primary-cell"><span class="req-quote">' + esc(r[0]) + '</span></td><td class="scr-cell">' + esc(r[2]) + '</td><td class="act-cell"><a class="btn btn-sm" href="' + r[1] + '">열기</a></td></tr>').join('') +
      '</tbody></table></div>';
  }
  function kpiMini(l, v) { return '<div class="kpi-mini"><div class="tiny">' + l + '</div><b>' + v + '</b></div>'; }

  /* ---------- 고객: 공통 프레임 ---------- */
  const NEXT = {
    app_talk: '카카오톡 앱으로 전환 → 비밀번호 없이 확인',
    app_notalk: '카카오 계정 로그인 페이지 (아이디·비밀번호)',
    mweb: '톡 있으면 앱 전환, 없으면 계정 입력 (자동 선택)',
    pcweb: 'QR 코드를 휴대폰 카카오톡으로 찍거나 계정 입력'
  };
  function phone(body, side, bodyCls) {
    const pc = S.entry === 'pcweb';
    return '<div class="phone-wrap"><div class="phone' + (pc ? ' is-pc' : '') + '">' +
      '<div class="phone-bar">' + (pc ? I.pc : I.phone) + '<span>지금 접속 환경: <b>' + esc(R[S.entry].label) + '</b></span></div>' +
      '<div class="phone-body ' + (bodyCls || '') + '">' + body + '</div></div>' +
      '<aside class="side-note">' + side + serverPreview() + '</aside></div>';
  }
  /* 지금 단계에서 서버(회원 DB)에 남는 값 — 흐름이 진행될수록 칸이 채워진다 */
  function serverPreview() {
    const f = S.flow, m = member(S.session.memberId);
    const acc = f ? S.kakaoAccounts[f.accId] : null;
    const wait = t => '<span class="srv-wait">' + t + '</span>';
    const last = (type) => m && S.consents.filter(c => c.memberId === m.id && c.type === type).slice(-1)[0];
    const consentVal = (type, cur) => {
      if (m && m.kakao) { const l = last(type); return (cur ? '<b>동의</b>' : '<b>미동의</b>') + (l ? ' <span class="tiny">' + fmt(l.at) + ' · ' + esc(l.source) + '</span>' : ''); }
      if (f && f.consented) return type === 'privacy' ? '동의 ' + wait('· 연결 시 저장') : (f.marketing ? '동의 ' : '선택 안 함 ') + wait('· 연결 시 저장');
      return wait('동의 화면에서 받음');
    };
    const rows = [
      ['카카오 회원번호', m && m.kakao ? '<b>' + esc(m.kakao.id) + '</b>' : acc ? esc(acc.kakaoId) + ' ' + wait('· 카카오가 알려 줌') : wait('카카오 로그인 후 받음')],
      ['연결된 기존 회원', m && m.kakao ? '<b>' + esc(m.name) + '</b> <span class="tiny">' + esc(m.id) + '</span>' : wait('본인 확인 후 연결')],
      ['① 개인정보 활용 동의', consentVal('privacy', m && m.consent.privacy)],
      ['② 광고성 정보 수신 동의', consentVal('marketing', m && m.consent.marketing)],
      ['카카오톡 채널 친구', m && m.kakao ? friendBadge(m.channelFriend) + ' <span class="tiny">배치 기준</span>' : f && f.consented ? (f.channel ? '추가 선택' : '선택 안 함') + ' ' + wait('· 배치가 다시 확인') : wait('배치로 확인')],
      ['접속 환경', m && m.kakao ? '최초 연결: <b>' + esc(R[m.kakao.route].label) + '</b>' : esc(R[S.entry].label)]
    ];
    return '<div class="srv mt"><div class="srv-h">' + I.box.replace(/width="36" height="36"/, 'width="16" height="16"') + '서버가 저장하는 값 <span class="tiny">미리보기</span></div>' +
      '<dl>' + rows.map(r => '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>').join('') + '</dl>' +
      '<p class="tiny">①과 ②는 서로 다른 기록으로 남습니다. 카카오 비밀번호는 우리 서버로 오지 않습니다.</p></div>';
  }
  function demoNote(t) { return '<div class="demo-note">' + I.check + '<span>' + t + '</span></div>'; }

  /* 화면 주소로 바로 들어왔을 때 시연용 진행 상태를 채운다 (빈 화면 대신 실제 화면을 보여 주기 위함) */
  function demoAccIdx() {
    const free = i => {
      const a = S.kakaoAccounts[i];
      return !S.members.some(m => m.kakao && m.kakao.id === a.kakaoId) &&
        S.members.some(m => !m.kakao && m.name === a.name && m.phoneTail === a.phoneTail);
    };
    for (const i of [0, 3]) if (free(i)) return i;
    return 2;
  }
  function ensureFlow(needConsent) {
    let filled = false;
    if (!S.flow) { S.flow = { accId: demoAccIdx(), entry: S.entry, linkTo: null, demo: true }; filled = true; }
    if (needConsent && !S.flow.consented) { Object.assign(S.flow, { consented: true, marketing: true, channel: false, demo: true }); filled = true; }
    if (filled) save();
    return !!S.flow.demo;
  }
  /* 홈·내 정보로 바로 들어오면, 앞 단계(기존 회원 연결)에서 고른 카카오 계정의 연결을 마친 회원으로 이어 준다 */
  function ensureSession() {
    if (member(S.session.memberId)) return !!S.session.demo;
    ensureFlow(true);
    const acc = S.kakaoAccounts[S.flow.accId];
    let target = S.members.find(m => m.kakao && m.kakao.id === acc.kakaoId);
    const cand = S.members.find(m => !m.kakao && m.name === acc.name && m.phoneTail === acc.phoneTail);
    if (!target && cand) { linkMember(cand); target = cand; }
    if (!target) target = S.members.filter(m => m.kakao).sort((a, b) => b.kakao.linkedAt.localeCompare(a.kakao.linkedAt))[0] || S.members[0];
    S.flow = null;
    S.session = { memberId: target.id, demo: true }; save();
    return true;
  }
  function qrSvg() {
    const n = 25, c = 6; let s = 11, cells = '';
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const finder = (x, y) => x < 7 && y < 7 || x >= n - 7 && y < 7 || x < 7 && y >= n - 7;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      if (rnd() < 0.48) cells += '<rect x="' + x * c + '" y="' + y * c + '" width="' + c + '" height="' + c + '"/>';
    }
    const fp = (x, y) => '<rect x="' + (x * c + 3) + '" y="' + (y * c + 3) + '" width="' + (6 * c) + '" height="' + (6 * c) + '" fill="none" stroke="#191600" stroke-width="' + c + '"/><rect x="' + (x + 2) * c + '" y="' + (y + 2) * c + '" width="' + 3 * c + '" height="' + 3 * c + '"/>';
    return '<svg class="qr" viewBox="-12 -12 ' + (n * c + 24) + ' ' + (n * c + 24) + '" role="img" aria-label="시연용 QR 코드 (실제 동작하지 않음)"><rect x="-12" y="-12" width="' + (n * c + 24) + '" height="' + (n * c + 24) + '" fill="#fff"/><g fill="#191600">' + cells + fp(0, 0) + fp(n - 7, 0) + fp(0, n - 7) + '</g></svg>';
  }
  function flowSide(title) {
    return '<h3>' + (title || '이 환경에서 로그인은 이렇게 흘러갑니다') + '</h3>' +
      '<p class="small muted mt-s">' + esc(R[S.entry].label) + ' 기준. 노란 점은 카카오 쪽 화면입니다.</p>' +
      '<ul class="flowline mt">' + FLOWS[S.entry].map(f => '<li class="' + (f[2] ? 'hl' : '') + '">' + esc(f[0]) + (f[1] ? '<em>' + esc(f[1]) + '</em>' : '') + '</li>').join('') + '</ul>' +
      '<div class="callout mt small">4가지 환경 모두 <b>서버 쪽 처리는 하나</b>입니다. 달라지는 건 카카오 쪽 화면뿐이라, 서버 개발·테스트 범위가 4배로 늘지 않습니다.</div>';
  }

  /* ---------- 고객: 로그인 ---------- */
  function viewLogin() {
    if (S.session.memberId && !S.session.demo) { setTimeout(() => go('#/c/home?role=customer'), 0); return ''; }
    if (S.session.demo) { S.session = { memberId: null }; save(); }
    const accSel = S.flow && S.flow.accId != null ? S.flow.accId : demoAccIdx();
    const body =
      '<div class="app-logo"><span class="brand-mark">' + I.logo + '</span>하루오더</div>' +
      '<p class="muted small mt-s">사업장 식자재 주문, 로그인하고 바로 시작하세요.</p>' +
      '<div class="mt"><div class="tiny" style="margin-bottom:6px">시연용 · 접속 환경 바꾸기</div><div class="chips" id="entryChips">' +
        Object.keys(R).map(k => '<button class="chip ' + (S.entry === k ? 'on' : '') + '" data-entry="' + k + '">' + esc(R[k].short) + '</button>').join('') +
      '</div></div>' +
      '<label class="field mt"><span>시연용 · 사용할 카카오 계정</span><select class="input" id="accSel">' +
        S.kakaoAccounts.map((a, i) => '<option value="' + i + '" ' + (i === +accSel ? 'selected' : '') + '>' + esc(a.nickname) + ' — ' + esc(a.hint) + '</option>').join('') +
      '</select></label>' +
      '<button class="btn btn-kakao btn-block" id="kakaoBtn">' + I.talk + '카카오 로그인</button>' +
      '<p class="tiny mt-s next-hint">이 환경에서 누르면: <b>' + esc(NEXT[S.entry]) + '</b></p>' +
      '<div class="or">또는 기존 아이디로 로그인</div>' +
      '<form id="idForm"><label class="field"><span>아이디</span><input class="input" name="id" autocomplete="off" placeholder="예: minjun82"></label>' +
      '<label class="field"><span>비밀번호</span><input class="input" name="pw" type="password" placeholder="시연용: 1234"></label>' +
      '<button class="btn btn-block" type="submit">로그인</button><div class="err" id="idErr"></div></form>' +
      '<p class="tiny mt">카카오로 새로 가입하기는 이번 범위에서 제외됩니다. 카카오 계정은 기존 회원 계정에 <b>연결</b>해서 씁니다.</p>';
    return phone(body, flowSide());
  }
  function bindLogin() {
    $$('#entryChips .chip').forEach(b => b.onclick = () => { go('#/c/login?role=customer&entry=' + b.dataset.entry); toast(R[b.dataset.entry].label + ' 환경으로 바꿨어요'); });
    const kb = $('#kakaoBtn'); if (!kb) return;
    kb.onclick = () => {
      S.flow = { accId: +$('#accSel').value, entry: S.entry, linkTo: null };
      save(); go('#/c/kakao?role=customer');
    };
    $('#idForm').onsubmit = e => {
      e.preventDefault();
      const f = e.target; const m = S.members.find(x => x.loginId === f.id.value.trim());
      if (!m || f.pw.value !== '1234') { $('#idErr').textContent = '아이디 또는 비밀번호를 확인해 주세요. (시연용 비밀번호 1234)'; return; }
      S.session = { memberId: m.id }; save(); toast(m.name + '님, 아이디로 로그인했어요'); go('#/c/home?role=customer');
    };
  }

  /* ---------- 고객: 카카오 로그인 단계(모의) — 접속 환경마다 다른 화면 ---------- */
  let pcTab = 'qr';
  function viewKakao() {
    const demo = ensureFlow(false);
    const a = S.kakaoAccounts[S.flow.accId];
    const e = S.entry;
    const head = '<div class="kakao-sheet-head">' + I.talk + '카카오 로그인 (모의 화면)</div>';
    const who = '<div class="row mt-s"><span class="badge">' + I.user + esc(a.nickname) + '</span><span class="small muted">카카오 계정</span></div>';
    const idForm = (btn) => '<form id="kForm" class="kakao-pad">' +
      '<label class="field"><span>카카오계정</span><input class="input" name="kid" value="' + esc(a.nickname) + '_kakao" autocomplete="off"></label>' +
      '<label class="field"><span>비밀번호</span><input class="input" type="password" name="kpw" value="demo1234"></label>' +
      '<button class="btn btn-kakao btn-block" type="submit">' + btn + '</button>' +
      '<p class="tiny mt-s">시연용 값이 미리 채워져 있습니다. 실제로는 카카오가 띄우는 창이라 우리 서버는 비밀번호를 받지 않습니다.</p></form>';
    let inner;
    if (e === 'app_talk' || e === 'mweb') {
      inner = '<div class="kakao-pad center">' +
        '<div class="talk-icon">' + I.talk + '</div>' +
        '<h3 class="mt-s">카카오톡 앱으로 전환되었습니다</h3>' + who +
        '<p class="small muted mt-s">' + (e === 'mweb' ? '휴대폰에 카카오톡이 있어 브라우저가 카카오톡 앱을 자동으로 열었습니다.' : '앱 안의 로그인 화면(웹 화면)에서 카카오톡 앱을 열었습니다.') + ' 아이디·비밀번호 입력이 없습니다.</p>' +
        '<button class="btn btn-kakao btn-block mt" id="kGo">카카오톡으로 계속하기</button></div>';
    } else if (e === 'app_notalk') {
      inner = '<div class="kakao-pad"><div class="callout warn small">이 기기에는 카카오톡이 없어 <b>카카오 계정 로그인 페이지</b>가 열렸습니다. 같은 버튼, 다른 화면입니다.</div></div>' + idForm('로그인');
    } else {
      inner = '<div class="kakao-pad"><div class="seg seg-full" id="pcTabs"><button data-t="qr" class="' + (pcTab === 'qr' ? 'on' : '') + '">QR코드 로그인</button><button data-t="id" class="' + (pcTab === 'id' ? 'on' : '') + '">카카오계정 입력</button></div></div>' +
        (pcTab === 'qr' ?
          '<div class="kakao-pad center">' + qrSvg() +
            '<p class="small mt-s"><b>휴대폰 카카오톡으로 QR 코드를 찍어 주세요</b></p><p class="tiny">PC에 아이디·비밀번호를 치지 않아도 됩니다 · 시연용 그림이라 실제로 찍히지 않습니다</p>' +
            '<button class="btn btn-kakao btn-block mt" id="kGo">(시연) 휴대폰에서 확인 완료</button></div>'
          : idForm('로그인'));
    }
    const body = (demo ? demoNote('시연용: 화면 주소로 바로 들어와 <b>' + esc(a.nickname) + '</b> 계정으로 카카오 로그인을 누른 상태를 채웠어요.') : '') +
      '<div class="consent-box" style="overflow:hidden">' + head + inner + '</div>' +
      '<div class="tiny mt-s" style="margin-bottom:6px">시연용 · 다른 접속 환경으로 바꿔 보기</div><div class="chips" id="kEntry">' +
        Object.keys(R).map(k => '<button class="chip ' + (e === k ? 'on' : '') + '" data-entry="' + k + '">' + esc(R[k].short) + '</button>').join('') + '</div>' +
      '<button class="btn btn-ghost btn-block mt-s" id="kCancel">취소하고 로그인 화면으로</button>';
    return phone(body, flowSide('지금은 2단계 — 카카오 쪽 화면입니다'));
  }
  function bindKakao() {
    const next = () => { save(); go('#/c/consent?role=customer'); };
    const g = $('#kGo'); if (g) g.onclick = next;
    const f = $('#kForm'); if (f) f.onsubmit = ev => { ev.preventDefault(); next(); };
    $$('#pcTabs button').forEach(b => b.onclick = () => { pcTab = b.dataset.t; render(); });
    $$('#kEntry .chip').forEach(b => b.onclick = () => { go('#/c/kakao?role=customer&entry=' + b.dataset.entry); toast(R[b.dataset.entry].label + ' 환경으로 바꿨어요'); });
    $('#kCancel').onclick = () => { S.flow = null; save(); toast('카카오 로그인을 취소했어요'); go('#/c/login?role=customer'); };
  }

  /* ---------- 고객: 카카오 동의 화면(모의) ---------- */
  function viewConsent() {
    const demo = ensureFlow(false);
    const a = S.kakaoAccounts[S.flow.accId];
    const ctx = { app_talk: '카카오톡 앱으로 전환되었습니다', app_notalk: '카카오 계정으로 로그인했습니다', mweb: '카카오톡 앱으로 전환되었습니다', pcweb: '카카오 계정 로그인 창' }[S.entry];
    const pre = demo ? ' checked' : '';
    const body =
      (demo ? demoNote('시연용: <b>' + esc(a.nickname) + '</b> 계정이 동의 단계까지 진행된 상태예요. 필수 2개와 광고 수신은 체크, 채널 추가는 비워 두었습니다.') : '') +
      '<div class="consent-box" style="overflow:hidden">' +
        '<div class="kakao-sheet-head">' + I.talk + '카카오 (모의 동의 화면)</div>' +
        '<div style="padding:14px 16px;border-bottom:1px solid var(--c-line)"><div class="tiny">' + esc(ctx) + '</div>' +
          '<div class="row mt-s"><span class="badge">' + I.user + esc(a.nickname) + '</span><span class="small muted">님, 하루오더에서 아래 정보를 요청합니다</span></div></div>' +
        '<label class="consent-row all"><input type="checkbox" id="cAll"><span>전체 동의하기</span></label>' +
        '<div class="consent-group">개인정보 활용 동의</div>' +
        '<label class="consent-row"><input type="checkbox" class="cReq" data-k="profile"' + pre + '><span><b>[필수]</b> 이름·닉네임<br><span class="tiny">회원 확인 및 로그인</span></span></label>' +
        '<label class="consent-row"><input type="checkbox" class="cReq" data-k="phone"' + pre + '><span><b>[필수]</b> 휴대폰 번호<br><span class="tiny">기존 회원 계정 찾기에만 사용</span></span></label>' +
        '<div class="consent-group">광고성 정보 · 채널</div>' +
        '<label class="consent-row"><input type="checkbox" class="cOpt" data-k="marketing"' + pre + '><span><b>[선택]</b> 광고성 정보 수신 (카카오톡·문자)<br><span class="tiny">할인·신상품 소식. 언제든 내 정보에서 끌 수 있어요</span></span></label>' +
        '<label class="consent-row"><input type="checkbox" class="cOpt" data-k="channel"><span><b>[선택]</b> 하루오더 카카오톡 채널 추가<br><span class="tiny">주문·배송 알림을 카카오톡으로 받기</span></span></label>' +
      '</div>' +
      '<button class="btn btn-kakao btn-block mt" id="agreeBtn"' + (demo ? '' : ' disabled') + '>동의하고 계속하기</button>' +
      '<button class="btn btn-ghost btn-block mt-s" id="cancelBtn">취소</button>';
    const side = '<h3>동의 화면에서 일어나는 일</h3>' +
      '<p class="small mt-s">카카오싱크를 쓰면 이 화면 한 번으로 <b>로그인 + 약관 동의 + 채널 추가</b>가 같이 끝납니다.</p>' +
      '<ul class="flowline mt">' +
        '<li>필수 항목 → ① 개인정보 활용 동의로 기록<em>이름·휴대폰 번호 → 기존 회원 찾는 데 씀</em></li>' +
        '<li class="hl">광고성 정보 수신 (선택) → ② 별도 기록<em>개인정보 동의와 <b>따로</b> 저장되어, 나중에 이것만 끌 수 있습니다</em></li>' +
        '<li class="hl">채널 추가 (선택)<em>친구가 되어야 이후 친구톡 발송 대상</em></li>' +
      '</ul>' +
      '<div class="callout warn small mt">실제 운영에서 이 화면은 카카오가 띄웁니다. 항목 구성(필수/선택)은 카카오 개발자 콘솔 설정과 비즈앱 심사 결과에 따라 정해집니다.</div>';
    return phone(body, side);
  }
  function bindConsent() {
    if (!S.flow) return;
    const req = $$('.cReq'), all = [...req, ...$$('.cOpt')];
    const sync = () => {
      $('#agreeBtn').disabled = !req.every(x => x.checked);
      $('#cAll').checked = all.every(x => x.checked);
    };
    sync();
    $('#cAll').onchange = e => { all.forEach(x => x.checked = e.target.checked); sync(); };
    all.forEach(x => x.onchange = sync);
    $('#cancelBtn').onclick = () => { S.flow = null; save(); toast('카카오 로그인을 취소했어요. 기존 화면으로 돌아왔습니다'); go('#/c/login?role=customer'); };
    $('#agreeBtn').onclick = () => {
      S.flow.marketing = $('.cOpt[data-k="marketing"]').checked;
      S.flow.channel = $('.cOpt[data-k="channel"]').checked;
      S.flow.consented = true; S.flow.demo = false;
      const acc = S.kakaoAccounts[S.flow.accId];
      const already = S.members.find(m => m.kakao && m.kakao.id === acc.kakaoId);
      if (S.flow.linkTo) {
        if (already && already.id !== S.flow.linkTo) { toast('이 카카오 계정은 이미 다른 회원과 연결되어 있어요'); S.flow = null; save(); go('#/c/my?role=customer'); return; }
        doLink(member(S.flow.linkTo)); return;
      }
      if (already) {
        S.session = { memberId: already.id };
        addLogin(already.id, S.entry, 'success');
        S.flow = null; save();
        toast(already.name + '님, 카카오로 로그인했어요'); go('#/c/home?role=customer'); return;
      }
      save(); go('#/c/link?role=customer');
    };
  }

  /* ---------- 고객: 기존 회원 연결 ---------- */
  function consentSummary(f) {
    const yn = v => v ? '<span class="badge b-ok">' + I.check + '동의</span>' : '<span class="badge">선택 안 함</span>';
    return '<div class="consent-sum mt"><div class="tiny">방금 고른 동의 내용 · 항목별로 따로 기록</div>' +
      '<div class="list-row"><span class="small"><b>①</b> 개인정보 활용 동의 (필수)</span>' + yn(true) + '</div>' +
      '<div class="list-row"><span class="small"><b>②</b> 광고성 정보 수신 동의 (선택)</span>' + yn(f.marketing) + '</div>' +
      '<div class="list-row"><span class="small">카카오톡 채널 추가 (선택)</span>' + yn(f.channel) + '</div></div>';
  }
  function viewLink() {
    const demo = ensureFlow(true);
    const acc = S.kakaoAccounts[S.flow.accId];
    const cand = S.members.find(m => !m.kakao && m.name === acc.name && m.phoneTail === acc.phoneTail);
    const manual = '<form id="manForm" ' + (cand ? 'hidden' : '') + '>' +
      '<label class="field"><span>기존 아이디</span><input class="input" name="id" autocomplete="off" placeholder="예: haeun0705"></label>' +
      '<label class="field"><span>비밀번호</span><input class="input" type="password" name="pw" placeholder="시연용: 1234"></label>' +
      '<button class="btn btn-primary btn-block" type="submit">' + I.link + '이 계정에 카카오 연결</button><div class="err" id="manErr"></div></form>';
    const note = demo ? demoNote('시연용: <b>' + esc(acc.nickname) + '</b> 계정이 동의까지 마친 상태를 채웠어요. 비밀번호 1234로 연결해 보세요.') : '';
    const body = note + (cand ?
      '<h2>회원님의 기존 계정을 찾았어요</h2><p class="small muted mt-s">카카오에서 받은 이름·휴대폰 번호와 일치하는 회원입니다. 본인 확인을 위해 비밀번호를 한 번만 입력해 주세요.</p>' +
      '<div class="card mt" style="padding:14px;box-shadow:none"><div class="row between"><b>' + esc(maskName(cand.name)) + '</b><span class="badge">' + esc(cand.grade) + '</span></div>' +
        '<div class="small muted mt-s">아이디 ' + esc(maskId(cand.loginId)) + ' · 가입 ' + fmtDate(cand.joinedAt) + ' · 주문 ' + cand.orders + '회</div></div>' +
      '<form id="candForm" class="mt"><label class="field"><span>비밀번호</span><input class="input" type="password" name="pw" placeholder="시연용: 1234"></label>' +
      '<button class="btn btn-primary btn-block" type="submit">' + I.link + '연결하고 로그인</button><div class="err" id="candErr"></div></form>' +
      '<button class="btn btn-ghost btn-block mt-s" id="otherBtn">내 계정이 아니에요 · 다른 아이디로 연결</button>' + '<div class="mt">' + manual + '</div>'
      :
      '<h2>일치하는 회원 정보를 찾지 못했어요</h2><p class="small muted mt-s">기존에 쓰시던 하루오더 아이디로 로그인하면 카카오 계정이 연결됩니다. 다음부터는 카카오 로그인만으로 들어올 수 있어요.</p>' +
      '<div class="callout small mt">카카오로 새로 가입하기는 이번 범위에서 제외되어, 기존 회원 계정과의 <b>연결</b>만 제공합니다.</div><div class="mt">' + manual + '</div>') +
      consentSummary(S.flow);
    const side = '<h3>서버가 기존 회원을 찾는 방법</h3>' +
      '<ul class="flowline mt">' +
        '<li>카카오가 알려준 이름 + 휴대폰 번호로 회원 DB 조회<em>시연에서는 이름·휴대폰 끝 4자리로 대신 비교</em></li>' +
        '<li>찾으면 비밀번호로 본인 한 번 더 확인<em>번호를 바꾼 사람·가족 명의 등 잘못 연결 방지</em></li>' +
        '<li>못 찾으면 기존 아이디로 직접 연결<em>간편가입 없이 기존 회원만</em></li>' +
        '<li class="hl">연결 정보는 별도 표에 저장<em>기존 회원 테이블은 건드리지 않아 되돌리기 쉬움</em></li>' +
      '</ul>' +
      '<div class="callout warn small mt">실제 매칭 기준(휴대폰 번호인지, 다른 값인지)은 기존 회원 데이터를 보고 확정해야 합니다.</div>';
    return phone(body, side);
  }
  function bindLink() {
    if (!S.flow || !S.flow.consented) return;
    const acc = S.kakaoAccounts[S.flow.accId];
    const cand = S.members.find(m => !m.kakao && m.name === acc.name && m.phoneTail === acc.phoneTail);
    const cf = $('#candForm');
    if (cf) cf.onsubmit = e => {
      e.preventDefault();
      if (e.target.pw.value !== '1234') { $('#candErr').textContent = '비밀번호가 맞지 않아요. (시연용 1234)'; return; }
      doLink(cand);
    };
    const ob = $('#otherBtn'); if (ob) ob.onclick = () => { $('#manForm').hidden = false; ob.hidden = true; };
    $('#manForm').onsubmit = e => {
      e.preventDefault();
      const f = e.target; const m = S.members.find(x => x.loginId === f.id.value.trim());
      if (!m || f.pw.value !== '1234') { $('#manErr').textContent = '아이디 또는 비밀번호를 확인해 주세요. (시연용 1234)'; return; }
      if (m.kakao) { $('#manErr').textContent = '이 회원은 이미 다른 카카오 계정과 연결되어 있어요. 고객센터 확인이 필요합니다.'; return; }
      doLink(m);
    };
  }
  function linkMember(m) {
    const acc = S.kakaoAccounts[S.flow.accId];
    m.kakao = { id: acc.kakaoId, linkedAt: nowIso(), route: S.entry };
    m.consent = { privacy: true, marketing: !!S.flow.marketing };
    addConsent(m.id, 'privacy', 'agree', '카카오 동의 화면');
    addConsent(m.id, 'marketing', S.flow.marketing ? 'agree' : 'decline', '카카오 동의 화면');
    if (S.flow.channel) { addConsent(m.id, 'channel', 'agree', '카카오 동의 화면'); }
    m.channelFriend = S.flow.channel ? true : null;
    addLogin(m.id, S.entry, 'success');
  }
  function doLink(m) {
    linkMember(m);
    S.session = { memberId: m.id }; S.flow = null; save();
    toast('카카오 계정을 연결했어요. 다음부터 카카오로 바로 로그인됩니다');
    go('#/c/home?role=customer');
  }

  /* ---------- 고객: 홈 ---------- */
  function sessionNote(m) {
    return demoNote('시연용: 앞 단계(기존 회원 연결)를 마친 <b>' + esc(m.name) + '</b> 회원으로 로그인된 상태를 채웠어요. <a href="#/c/login?role=customer">처음부터 해 보기</a>');
  }
  function viewHome() {
    const demo = ensureSession();
    const m = member(S.session.memberId);
    const body = (demo ? sessionNote(m) : '') +
      '<div class="row between"><div class="app-logo" style="font-size:17px"><span class="brand-mark">' + I.logo + '</span>하루오더</div><a class="btn btn-sm" href="#/c/my?role=customer">' + I.user + '내 정보</a></div>' +
      '<h2 class="mt">' + esc(m.name) + '님, 반가워요</h2>' +
      '<div class="row mt-s">' + (m.kakao ? '<span class="badge b-ok">' + I.check + '카카오 계정 연결됨</span><span class="badge b-pri">최초 연결: ' + esc(R[m.kakao.route].label) + '</span>' : '<span class="badge">아이디로 로그인</span>') + '</div>' +
      (!m.kakao ? '<div class="callout mt small">카카오 계정을 연결하면 다음부터 비밀번호 없이 로그인할 수 있어요. <a href="#/c/my?role=customer">연결하러 가기</a></div>' : '') +
      (m.kakao && !m.consent.marketing ? '<div class="callout mt small">할인·신상품 소식을 카카오톡으로 받아보시겠어요? <a href="#/c/my?role=customer">수신 설정</a></div>' : '') +
      '<h3 class="mt">최근 주문</h3>' +
      '<div class="mt-s">' + S.orders.map(o => '<div class="list-row"><div><div class="small"><b>' + esc(o.item) + '</b></div><div class="tiny">' + esc(o.no) + '</div></div><div style="text-align:right"><div class="small">' + won(o.amount) + '</div><span class="badge">' + esc(o.status) + '</span></div></div>').join('') + '</div>' +
      '<button class="btn btn-block mt" id="logoutBtn">로그아웃</button>';
    const side = '<h3>로그인 이후, 바뀌는 것</h3>' +
      '<p class="small mt-s">주문·결제 등 기존 기능은 그대로입니다. 로그인 입구만 하나 늘었습니다.</p>' +
      '<ul class="flowline mt"><li>서버는 기존과 같은 방식으로 로그인 상태 유지<em>기존 세션(로그인 유지) 구조를 그대로 재사용</em></li>' +
      '<li class="hl">카카오 회원번호 ↔ 기존 회원번호 연결 기록<em>운영자 화면에서 바로 확인</em></li>' +
      '<li>다음 단계(이번 범위 밖): 알림톡·친구톡 발송<em>지금 문자 발송 중인 딥링크 메시지를 카카오톡으로</em></li></ul>' +
      '<a class="btn btn-sm mt" href="#/a/member/' + m.id + '?role=admin">운영자 화면에서 이 회원 보기 →</a>';
    return phone(body, side);
  }
  function bindHome() {
    const b = $('#logoutBtn'); if (b) b.onclick = () => { S.session = { memberId: null }; save(); toast('로그아웃했어요'); go('#/c/login?role=customer'); };
  }

  /* ---------- 고객: 내 정보 ---------- */
  function viewMy() {
    const demo = ensureSession();
    const m = member(S.session.memberId);
    const last = S.consents.filter(c => c.memberId === m.id && c.type === 'marketing').slice(-1)[0];
    const mine = S.consents.filter(c => c.memberId === m.id && c.type !== 'channel').slice(-4).reverse();
    const body = (demo ? sessionNote(m) : '') +
      '<div class="row"><a class="btn btn-sm btn-ghost" href="#/c/home?role=customer">' + I.back + '홈</a></div>' +
      '<h2 class="mt-s">내 정보 · 연결 관리</h2>' +
      '<h3 class="mt">카카오 계정</h3>' +
      (m.kakao ?
        '<div class="list-row"><span class="small">연결 상태</span><span class="badge b-ok">' + I.check + '연결됨</span></div>' +
        '<div class="list-row"><span class="small">연결한 날</span><span class="small">' + fmtDate(m.kakao.linkedAt) + '</span></div>' +
        '<div class="list-row"><span class="small">최초 연결 환경</span>' + routeBadge(m.kakao.route) + '</div>'
        : '<div class="list-row"><span class="small">연결 상태</span><span class="badge">연결 안 됨</span></div>' +
          '<button class="btn btn-kakao btn-block mt-s" id="linkKakaoBtn">' + I.talk + '카카오 계정 연결하기</button>') +
      '<h3 class="mt">동의 설정</h3>' +
      '<div class="list-row"><div><div class="small"><b>개인정보 활용 동의</b> (필수)</div><div class="tiny">카카오 연결을 해제하면 함께 철회됩니다</div></div>' + (m.consent.privacy ? '<span class="badge b-ok">동의</span>' : '<span class="badge">해당 없음</span>') + '</div>' +
      '<div class="list-row"><div><div class="small"><b>광고성 정보 수신</b> (선택)</div><div class="tiny">' + (last ? '마지막 변경 ' + fmt(last.at) + ' · ' + esc(last.source) : '기록 없음') + '</div></div>' +
        '<label class="switch"><input type="checkbox" id="mkSw" ' + (m.consent.marketing ? 'checked' : '') + ' ' + (m.kakao ? '' : 'disabled') + ' aria-label="광고성 정보 수신"><span></span></label></div>' +
      '<div class="list-row"><div><div class="small"><b>카카오톡 채널 친구</b></div><div class="tiny">' + (m.lastSyncAt ? '마지막 확인 ' + fmt(m.lastSyncAt) + ' (하루 1회 갱신)' : '아직 확인 전 (다음 배치 때 갱신)') + '</div></div>' + friendBadge(m.channelFriend) + '</div>' +
      '<h3 class="mt">내 동의 기록 <span class="tiny">최근 ' + mine.length + '건</span></h3>' +
      (mine.length ? mine.map(c => '<div class="list-row"><span class="small">' + TYPE[c.type] + ' ' + actBadge(c.action) + '</span><span class="tiny">' + fmt(c.at) + ' · ' + esc(c.source) + '</span></div>').join('') : '<p class="tiny mt-s">아직 기록이 없어요</p>') +
      (m.kakao ? '<button class="btn btn-danger btn-block mt" id="unlinkBtn">카카오 계정 연결 해제</button>' : '');
    const side = '<h3>동의는 두 칸으로 나눠 저장합니다</h3>' +
      '<p class="small mt-s">"개인정보 활용"과 "광고성 정보 수신"은 법적 성격이 달라 따로 기록합니다. 광고 수신을 꺼도 로그인과 주문 알림은 그대로입니다.</p>' +
      '<ul class="flowline mt"><li>스위치를 바꾸면 언제·어디서 바꿨는지 이력 1줄 추가</li><li class="hl">운영자 화면 "동의 이력"에 즉시 반영</li><li>광고 메시지 발송 대상은 이 값으로만 추립니다</li></ul>' +
      '<a class="btn btn-sm mt" href="#/a/consents?role=admin">운영자 동의 이력 보기 →</a>';
    return phone(body, side);
  }
  function bindMy() {
    const m = member(S.session.memberId); if (!m) return;
    const sw = $('#mkSw');
    if (sw) sw.onchange = () => {
      m.consent.marketing = sw.checked;
      addConsent(m.id, 'marketing', sw.checked ? 'agree' : 'withdraw', '마이페이지');
      save(); toast(sw.checked ? '광고성 정보 수신에 동의했어요' : '광고성 정보 수신을 철회했어요'); render();
    };
    const lk = $('#linkKakaoBtn');
    if (lk) lk.onclick = () => {
      const free = S.kakaoAccounts.findIndex(a => a.name === m.name) ;
      S.flow = { accId: free >= 0 ? free : 2, entry: S.entry, linkTo: m.id }; save();
      go('#/c/consent?role=customer');
    };
    const ub = $('#unlinkBtn');
    if (ub) ub.onclick = () => {
      if (!confirm('카카오 계정 연결을 해제할까요? 개인정보 활용 동의와 광고 수신 동의도 함께 철회됩니다.')) return;
      unlink(m, '마이페이지'); toast('카카오 연결을 해제했어요. 기존 아이디로는 계속 로그인할 수 있어요'); render();
    };
  }
  function unlink(m, source) {
    m.kakao = null;
    addConsent(m.id, 'privacy', 'withdraw', source);
    if (m.consent.marketing) addConsent(m.id, 'marketing', 'withdraw', source);
    m.consent = { privacy: false, marketing: false };
    m.channelFriend = null; m.lastSyncAt = null;
    save();
  }

  /* ---------- 운영자: 대시보드 ---------- */
  function viewDash() {
    const linked = S.members.filter(m => m.kakao);
    const rate = Math.round(linked.length / S.members.length * 100);
    const mk = linked.filter(m => m.consent.marketing).length;
    const fr = linked.filter(m => m.channelFriend === true).length;
    const ok = S.loginLogs.filter(l => l.result === 'success');
    const cnt = {}; Object.keys(R).forEach(k => cnt[k] = 0); ok.forEach(l => cnt[l.route]++);
    const max = Math.max(1, ...Object.values(cnt));
    const lastRun = S.syncRuns[0];
    const acts = [
      ...S.consents.map(c => ({ at: c.at, html: '<b>' + esc(nameOf(c.memberId)) + '</b> · ' + TYPE[c.type] + ' ' + actBadge(c.action) })),
      ...S.loginLogs.map(l => ({ at: l.at, html: '<b>' + esc(nameOf(l.memberId)) + '</b> · 카카오 로그인 ' + routeBadge(l.route) + (l.result !== 'success' ? ' <span class="badge b-warn">중단</span>' : '') }))
    ].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
    return '<div class="page-head"><div><h1>대시보드</h1><p>카카오 로그인 연결 현황을 한눈에 봅니다.</p></div><a class="btn" href="#/a/sync?role=admin">' + I.sync + '채널 친구 동기화 보기</a></div>' +
      '<div class="grid g4">' +
        kpi('카카오 연결 회원', linked.length + '명', '전체 ' + S.members.length + '명 중 ' + rate + '%') +
        kpi('카카오 로그인', ok.length + '회', '기록된 성공 건수') +
        kpi('광고 수신 동의', mk + '명', '연결 회원 중 ' + (linked.length ? Math.round(mk / linked.length * 100) : 0) + '%') +
        kpi('채널 친구', fr + '명', lastRun ? '마지막 확인 ' + fmt(lastRun.at) : '배치 기록 없음') +
      '</div>' +
      '<div class="grid g-side mt">' +
        '<div class="card"><div class="card-head"><div><h2>접속 환경별 카카오 로그인</h2><p>4가지 경로가 모두 실제로 쓰이는지 확인합니다.</p></div></div>' +
          '<div class="bars">' + Object.keys(R).map(k => '<div class="bar-row"><span>' + esc(R[k].short) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + (cnt[k] / max * 100) + '%"></div></div><b style="text-align:right">' + cnt[k] + '</b></div>').join('') + '</div>' +
        '</div>' +
        '<div class="card"><div class="card-head"><h2>연결률</h2></div><div class="row" style="gap:20px">' +
          '<div class="donut" style="background:conic-gradient(var(--c-primary) 0 ' + rate + '%, var(--c-bg) ' + rate + '% 100%)"><div>' + rate + '%<small>연결</small></div></div>' +
          '<div class="legend" style="flex-direction:column"><span><i style="background:var(--c-primary)"></i>연결 ' + linked.length + '명</span><span><i style="background:var(--c-bg);border:1px solid var(--c-line)"></i>미연결 ' + (S.members.length - linked.length) + '명</span></div></div></div>' +
      '</div>' +
      '<div class="card mt"><div class="card-head"><h2>최근 활동</h2><a href="#/a/consents?role=admin" class="small">동의 이력 전체 →</a></div>' +
        (acts.length ? '<ul class="timeline">' + acts.map(a => '<li><time>' + fmt(a.at) + '</time><span>' + a.html + '</span></li>').join('') + '</ul>' : emptyBox('아직 활동이 없어요')) +
      '</div>';
  }
  function kpi(l, v, s) { return '<div class="card kpi"><div class="lbl">' + l + '</div><div class="val">' + v + '</div><div class="sub">' + s + '</div></div>'; }
  function nameOf(id) { const m = member(id); return m ? m.name : id; }
  function actBadge(a) { const x = ACT[a] || [a, '']; return '<span class="badge ' + x[1] + '">' + x[0] + '</span>'; }
  function emptyBox(t, sub) { return '<div class="empty">' + I.box + '<p><b>' + esc(t) + '</b></p>' + (sub ? '<p class="small mt-s">' + esc(sub) + '</p>' : '') + '</div>'; }

  /* ---------- 운영자: 회원 ---------- */
  let memQ = '', memF = 'all';
  function viewMembers() {
    const q = memQ.trim();
    const list = S.members.filter(m => (memF === 'all' || (memF === 'on' ? !!m.kakao : !m.kakao)) && (!q || m.name.includes(q) || m.loginId.includes(q) || m.id.includes(q)));
    return '<div class="page-head"><div><h1>회원 연결 현황</h1><p>카카오 계정과 기존 회원이 어떻게 연결되어 있는지 봅니다. 행을 누르면 상세로 이동합니다.</p></div></div>' +
      '<div class="card"><div class="toolbar"><input class="input" id="memQ" placeholder="이름·아이디·회원번호 검색" value="' + esc(memQ) + '">' +
        '<div class="seg" id="memF">' + [['all', '전체'], ['on', '연결'], ['off', '미연결']].map(([k, n]) => '<button data-f="' + k + '" class="' + (memF === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div></div>' +
        (list.length ? '<table class="table rwd"><thead><tr><th>회원</th><th>등급</th><th>카카오</th><th>연결 환경</th><th>광고 수신</th><th>채널</th><th>연결일</th></tr></thead><tbody>' +
          list.map(m => '<tr class="click" data-id="' + m.id + '"><td class="primary-cell">' + esc(m.name) + ' <span class="tiny">' + esc(m.loginId) + ' · ' + m.id + '</span></td>' +
            '<td data-label="등급">' + esc(m.grade) + '</td>' +
            '<td data-label="카카오">' + (m.kakao ? '<span class="badge b-ok">연결</span>' : '<span class="badge">미연결</span>') + '</td>' +
            '<td data-label="연결 환경">' + routeBadge(m.kakao && m.kakao.route) + '</td>' +
            '<td data-label="광고 수신">' + (m.kakao ? (m.consent.marketing ? '<span class="badge b-ok">동의</span>' : '<span class="badge">미동의</span>') : '<span class="tiny">-</span>') + '</td>' +
            '<td data-label="채널">' + (m.kakao ? friendBadge(m.channelFriend) : '<span class="tiny">-</span>') + '</td>' +
            '<td data-label="연결일">' + (m.kakao ? fmtDate(m.kakao.linkedAt) : '-') + '</td></tr>').join('') +
          '</tbody></table>' : emptyBox('조건에 맞는 회원이 없어요', '검색어나 필터를 바꿔 보세요.')) +
      '</div>';
  }
  function bindMembers() {
    const q = $('#memQ');
    q.oninput = () => { memQ = q.value; const pos = q.selectionStart; render(); const n = $('#memQ'); n.focus(); n.setSelectionRange(pos, pos); };
    $$('#memF button').forEach(b => b.onclick = () => { memF = b.dataset.f; render(); });
    $$('tr.click').forEach(tr => tr.onclick = () => go('#/a/member/' + tr.dataset.id + '?role=admin'));
  }

  function viewMember(id) {
    const m = member(id);
    if (!m) return '<a class="btn btn-sm btn-ghost" href="#/a/members?role=admin">' + I.back + '목록</a>' + '<div class="card mt">' + emptyBox('회원을 찾을 수 없어요', '데모 초기화 후 다시 시도해 보세요.') + '</div>';
    const hist = S.consents.filter(c => c.memberId === m.id).slice().reverse();
    const allLogs = S.loginLogs.filter(l => l.memberId === m.id);
    const logs = allLogs.slice(0, 10);
    const logLabel = allLogs.length > logs.length ? '최근 ' + logs.length + '건 / 전체 ' + allLogs.length + '건' : '전체 ' + logs.length + '건';
    return '<a class="btn btn-sm btn-ghost" href="#/a/members?role=admin">' + I.back + '회원 목록</a>' +
      '<div class="page-head mt-s"><div><h1>' + esc(m.name) + ' <span class="tiny">' + m.id + '</span></h1><p>아이디 ' + esc(m.loginId) + ' · ' + esc(m.grade) + ' · 가입 ' + fmtDate(m.joinedAt) + ' · 주문 ' + m.orders + '회</p></div></div>' +
      '<div class="grid g2">' +
        '<div class="card"><div class="card-head"><h2>카카오 연결 정보</h2>' + (m.kakao ? '<span class="badge b-ok">연결됨</span>' : '<span class="badge">미연결</span>') + '</div>' +
          (m.kakao ?
            '<div class="list-row"><span class="small muted">카카오 회원번호</span><span class="small">' + esc(m.kakao.id) + '</span></div>' +
            '<div class="list-row"><span class="small muted">연결 일시</span><span class="small">' + fmt(m.kakao.linkedAt) + '</span></div>' +
            '<div class="list-row"><span class="small muted">연결한 환경</span>' + routeBadge(m.kakao.route) + '</div>' +
            '<button class="btn btn-danger btn-sm mt" id="admUnlink">연결 해제 (고객 요청 처리)</button>'
            : '<p class="small muted">아직 카카오 계정과 연결되지 않았어요. 고객이 카카오 로그인 후 본인 확인을 마치면 자동으로 연결됩니다.</p>') +
        '</div>' +
        '<div class="card"><div class="card-head"><h2>현재 동의 상태</h2></div>' +
          '<div class="list-row"><span class="small">개인정보 활용 동의</span>' + (m.consent.privacy ? '<span class="badge b-ok">동의</span>' : '<span class="badge">없음</span>') + '</div>' +
          '<div class="list-row"><span class="small">광고성 정보 수신 동의</span>' + (m.consent.marketing ? '<span class="badge b-ok">동의</span>' : '<span class="badge">미동의</span>') + '</div>' +
          '<div class="list-row"><span class="small">카카오톡 채널 친구</span>' + friendBadge(m.channelFriend) + '</div>' +
          '<p class="tiny mt-s">채널 친구 여부는 배치 기준값입니다' + (m.lastSyncAt ? ' (마지막 확인 ' + fmt(m.lastSyncAt) + ')' : '') + '.</p>' +
        '</div>' +
      '</div>' +
      '<div class="grid g2 mt">' +
        '<div class="card"><div class="card-head"><h2>동의 이력</h2><span class="tiny">' + hist.length + '건</span></div>' +
          (hist.length ? '<ul class="timeline">' + hist.map(c => '<li><time>' + fmt(c.at) + '</time><span>' + TYPE[c.type] + ' ' + actBadge(c.action) + ' <span class="tiny">' + esc(c.source) + '</span></span></li>').join('') + '</ul>' : emptyBox('동의 기록이 없어요')) +
        '</div>' +
        '<div class="card"><div class="card-head"><h2>카카오 로그인 기록</h2><span class="tiny">' + logLabel + '</span></div>' +
          (logs.length ? '<ul class="timeline">' + logs.map(l => '<li><time>' + fmt(l.at) + '</time><span>' + routeBadge(l.route) + ' ' + (l.result === 'success' ? '<span class="badge b-ok">성공</span>' : '<span class="badge b-warn">사용자 중단</span>') + '</span></li>').join('') + '</ul>' : emptyBox('로그인 기록이 없어요')) +
        '</div>' +
      '</div>';
  }
  function bindMember(id) {
    const b = $('#admUnlink'); if (!b) return;
    b.onclick = () => {
      if (!confirm('이 회원의 카카오 연결을 해제할까요? 동의 철회 이력이 함께 기록됩니다.')) return;
      const m = member(id); unlink(m, '운영자 처리');
      if (S.session.memberId === id) { /* 고객 세션은 아이디 로그인 상태로 유지 */ }
      toast(m.name + '님의 카카오 연결을 해제했어요'); render();
    };
  }

  /* ---------- 운영자: 동의 이력 ---------- */
  let conF = 'all';
  function viewConsents() {
    const list = S.consents.filter(c => conF === 'all' || c.type === conF).slice().reverse();
    const linked = S.members.filter(m => m.kakao);
    const wd = S.consents.filter(c => c.action === 'withdraw').length;
    return '<div class="page-head"><div><h1>동의 이력</h1><p>개인정보 활용 동의와 광고성 정보 수신 동의를 구분해 언제·어디서 바뀌었는지 남깁니다.</p></div></div>' +
      '<div class="grid g3">' +
        kpi('개인정보 활용 동의 유지', linked.filter(m => m.consent.privacy).length + '명', '카카오 연결 회원 기준') +
        kpi('광고성 정보 수신 동의', S.members.filter(m => m.consent.marketing).length + '명', '친구톡·광고 발송 가능 대상') +
        kpi('철회 기록', wd + '건', '연결 해제·수신 거부 등 누적') +
      '</div>' +
      '<div class="callout small mt">두 동의는 <b>따로 저장</b>합니다. 광고 수신을 철회해도 로그인과 주문은 그대로이고, 광고성 메시지 발송 대상에서만 빠집니다.</div>' +
      '<div class="card mt"><div class="toolbar"><div class="seg" id="conF">' + [['all', '전체'], ['privacy', '개인정보 활용'], ['marketing', '광고성 수신'], ['channel', '채널']].map(([k, n]) => '<button data-f="' + k + '" class="' + (conF === k ? 'on' : '') + '">' + n + '</button>').join('') + '</div></div>' +
        (list.length ? '<table class="table rwd"><thead><tr><th>일시</th><th>회원</th><th>항목</th><th>내용</th><th>경로</th></tr></thead><tbody>' +
          list.map(c => '<tr class="click" data-id="' + c.memberId + '"><td class="primary-cell">' + fmt(c.at) + '</td><td data-label="회원">' + esc(nameOf(c.memberId)) + '</td><td data-label="항목">' + TYPE[c.type] + '</td><td data-label="내용">' + actBadge(c.action) + '</td><td data-label="경로"><span class="small muted">' + esc(c.source) + '</span></td></tr>').join('') +
          '</tbody></table>' : emptyBox('이 항목의 기록이 없어요')) +
      '</div>';
  }
  function bindConsents() {
    $$('#conF button').forEach(b => b.onclick = () => { conF = b.dataset.f; render(); });
    $$('tr.click').forEach(tr => tr.onclick = () => go('#/a/member/' + tr.dataset.id + '?role=admin'));
  }

  /* ---------- 운영자: 채널 친구 동기화 ---------- */
  let running = false;
  function nextRunText() {
    const st = S.settings;
    return st.schedule === 'daily' ? '매일 ' + st.time : '매주 ' + st.weekday + '요일 ' + st.time;
  }
  function viewSync() {
    const linked = S.members.filter(m => m.kakao);
    const fr = linked.filter(m => m.channelFriend === true).length;
    const nf = linked.filter(m => m.channelFriend === false).length;
    const un = linked.filter(m => m.channelFriend == null).length;
    const st = S.settings;
    const times = ['01:00', '02:00', '03:00', '04:00', '05:00', '06:00'];
    return '<div class="page-head"><div><h1>채널 친구 동기화</h1><p>카카오톡 채널 친구 추가 여부를 정해진 시간에 한꺼번에 확인해 회원 정보에 반영합니다. (실시간 아님)</p></div>' +
      '<button class="btn btn-primary" id="runBtn" ' + (running ? 'disabled' : '') + '>' + I.sync + (running ? '실행 중…' : '지금 한 번 실행') + '</button></div>' +
      '<div class="grid g4">' + kpi('대상 (연결 회원)', linked.length + '명', '카카오 연결된 회원만 확인') + kpi('채널 친구', fr + '명', '') + kpi('친구 아님', nf + '명', '차단·미추가 포함') + kpi('확인 전', un + '명', '다음 배치에서 확인') + '</div>' +
      '<div class="grid g-side mt">' +
        '<div class="card"><div class="card-head"><div><h2>실행 기록</h2><p>배치가 돌 때마다 1줄씩 남습니다.</p></div></div>' +
          (S.syncRuns.length ? '<table class="table rwd"><thead><tr><th>실행 시각</th><th>주기</th><th>대상</th><th>추가</th><th>해제</th><th>결과</th><th>변경 내용</th></tr></thead><tbody>' +
            S.syncRuns.map(r => '<tr><td class="primary-cell">' + fmt(r.at) + '</td><td data-label="주기">' + esc(r.mode) + '</td><td data-label="대상">' + r.targets + '</td><td data-label="추가">+' + r.added + '</td><td data-label="해제">-' + r.removed + '</td>' +
              '<td data-label="결과">' + (r.status === 'ok' ? '<span class="badge b-ok">정상</span>' : '<span class="badge b-warn">일부 재시도</span>') + '</td>' +
              '<td data-label="변경 내용"><span class="small muted">' + (r.changes.length ? r.changes.map(esc).join('<br>') : '변경 없음') + '</span></td></tr>').join('') +
            '</tbody></table>' : emptyBox('아직 실행 기록이 없어요', '"지금 한 번 실행"을 눌러 보세요.')) +
        '</div>' +
        '<div class="card"><h2>실행 주기</h2><p class="small muted mt-s">고객이 몰리지 않는 새벽 시간을 권합니다.</p>' +
          '<div class="mt"><div class="seg" id="schSeg"><button data-v="daily" class="' + (st.schedule === 'daily' ? 'on' : '') + '">일 단위</button><button data-v="weekly" class="' + (st.schedule === 'weekly' ? 'on' : '') + '">주 단위</button></div></div>' +
          '<label class="field mt" ' + (st.schedule === 'weekly' ? '' : 'hidden') + ' id="wdField"><span>요일</span><select class="input" id="wdSel">' + ['월', '화', '수', '목', '금', '토', '일'].map(d => '<option ' + (st.weekday === d ? 'selected' : '') + '>' + d + '</option>').join('') + '</select></label>' +
          '<label class="field mt"><span>시각</span><select class="input" id="tmSel">' + times.map(t => '<option ' + (st.time === t ? 'selected' : '') + '>' + t + '</option>').join('') + '</select></label>' +
          '<button class="btn btn-block" id="schSave">저장</button>' +
          '<div class="callout small mt">현재 설정: <b>' + nextRunText() + '</b></div>' +
          '<p class="tiny mt">실제 구현: 기존 Java 서버의 예약 작업이 연결 회원 목록을 나눠서 카카오에 "이 사람들 채널 친구인가요?"를 묻고, 결과를 회원 정보에 적습니다. 실패한 건은 다음 실행 때 다시 확인합니다.</p>' +
        '</div>' +
      '</div>';
  }
  function bindSync() {
    let sched = S.settings.schedule;
    $$('#schSeg button').forEach(b => b.onclick = () => {
      sched = b.dataset.v; $$('#schSeg button').forEach(x => x.classList.toggle('on', x === b));
      $('#wdField').hidden = sched !== 'weekly';
    });
    $('#schSave').onclick = () => {
      S.settings.schedule = sched; S.settings.weekday = $('#wdSel').value; S.settings.time = $('#tmSel').value;
      save(); toast('실행 주기를 저장했어요: ' + nextRunText()); render();
    };
    $('#runBtn').onclick = () => {
      running = true; render();
      setTimeout(() => {
        const linked = S.members.filter(m => m.kakao);
        let added = 0, removed = 0; const changes = [];
        const at = nowIso();
        linked.forEach(m => {
          const before = m.channelFriend;
          let after = before;
          if (before == null) after = Math.random() < 0.6;
          else if (Math.random() < 0.25) after = !before;
          if (after !== before) {
            if (after) { added++; changes.push(m.name + ' · 친구 추가'); addConsent(m.id, 'channel', 'agree', '배치 동기화'); }
            else { removed++; changes.push(m.name + ' · 친구 해제(차단)'); addConsent(m.id, 'channel', 'withdraw', '배치 동기화'); }
          }
          m.channelFriend = after; m.lastSyncAt = at;
        });
        S.syncRuns.unshift({ id: uid('S'), at, mode: '수동 실행', targets: linked.length, added, removed, unchanged: linked.length - added - removed, durationSec: 2, status: 'ok', changes });
        running = false; save(); render();
        toast('동기화 완료: 대상 ' + linked.length + '명 · 추가 ' + added + ' · 해제 ' + removed);
      }, 1200);
    };
  }

  /* ---------- 운영자: 연동 구조·제안 ---------- */
  function viewArch() {
    const box = (x, y, w, h, t, s, fill) => '<g><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="' + (fill || '#fff') + '" stroke="#c9d2dc"/><text x="' + (x + w / 2) + '" y="' + (y + h / 2 - (s ? 4 : -5)) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#1d2733">' + t + '</text>' + (s ? '<text x="' + (x + w / 2) + '" y="' + (y + h / 2 + 15) + '" text-anchor="middle" font-size="11.5" fill="#5b6878">' + s + '</text>' : '') + '</g>';
    const arrow = (x1, y1, x2, y2, n) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#24507a" stroke-width="1.6" marker-end="url(#ah)"/>' + (n ? '<circle cx="' + ((x1 + x2) / 2) + '" cy="' + ((y1 + y2) / 2) + '" r="10" fill="#24507a"/><text x="' + ((x1 + x2) / 2) + '" y="' + ((y1 + y2) / 2 + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + n + '</text>' : '');
    const badge = (x, y, n) => '<circle cx="' + x + '" cy="' + y + '" r="10" fill="#24507a"/><text x="' + x + '" y="' + (y + 4) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">' + n + '</text>';
    const svg = '<svg class="diagram" viewBox="0 0 950 360" role="img" aria-label="연동 구조도">' +
      '<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#24507a"/></marker></defs>' +
      box(20, 30, 200, 60, '앱(웹 화면)', 'iOS·Android, 톡 설치/미설치') +
      box(20, 110, 200, 60, '모바일웹 · PC웹', '반응형 로그인 화면') +
      box(330, 70, 240, 70, '카카오 인증', '로그인 · 동의 화면', '#fffbe0') +
      box(330, 220, 240, 90, '기존 Java 서버', '로그인 콜백 · 회원 매핑', '#e8f0f7') +
      box(670, 200, 210, 55, '회원 DB', '+ 카카오 연결 표 · 동의 이력 표') +
      box(670, 285, 210, 55, '예약 작업(배치)', '채널 친구 일·주 단위 확인') +
      box(670, 60, 210, 60, '카카오톡 채널', '친구 여부 · 이후 메시지') +
      arrow(220, 60, 330, 95, '1') + arrow(220, 140, 330, 115) +
      arrow(450, 140, 450, 220, '2') +
      arrow(570, 255, 670, 228, '3') +
      arrow(570, 290, 670, 312) +
      /* ④ 배치 → 채널: 상자 오른쪽 바깥으로 돌아가 '회원 DB' 글자를 가리지 않게 */
      '<path d="M880 312 H918 V90 H884" fill="none" stroke="#24507a" stroke-width="1.6" marker-end="url(#ah)"/>' + badge(918, 200, '4') +
      '<text x="20" y="215" font-size="12" fill="#5b6878">① 4개 환경 모두 같은 버튼 → 카카오</text>' +
      '<text x="20" y="235" font-size="12" fill="#5b6878">② 카카오가 서버로 "확인 코드" 전달</text>' +
      '<text x="20" y="255" font-size="12" fill="#5b6878">③ 회원 찾기 · 연결 · 동의 저장</text>' +
      '<text x="20" y="275" font-size="12" fill="#5b6878">④ 배치가 채널 친구 여부 확인</text>' +
      '</svg>';
    const opts = [
      ['웹 기반 로그인 (권장)', 'b-ok', ['불필요', 'b-ok'], '앱 안의 웹 화면과 웹사이트에서 카카오 로그인 창을 띄우고, 결과는 서버가 받습니다.', '4개 환경을 서버 한 곳에서 처리 · 사내 개발자가 이어받기 쉬움 · 1주 일정에 맞음', '앱 안의 웹 화면이 "카카오톡 앱 열기"를 허용하지 않으면, 톡 설치 기기에서도 카카오 아이디 입력 창이 뜸 (로그인은 정상)'],
      ['앱 전용 도구(SDK) 사용', '', ['필요 (iOS·Android 각각)', 'b-bad'], '앱 코드에 카카오 도구를 넣어 카카오톡 앱으로 바로 넘어갑니다.', '카카오톡 전환이 가장 매끄러움', '앱 코드 수정 + 재배포 필요 · 두 앱을 따로 작업 → 1주 일정에 부담'],
      ['웹훅 (보조로 함께)', 'b-pri', ['불필요', 'b-ok'], '카카오가 "이 사람이 연결을 끊었어요" 같은 사건을 서버에 알려 주는 방식입니다.', '고객이 카카오 쪽에서 연결을 끊어도 우리 DB가 자동으로 맞춰짐', '로그인 방식 자체는 아님 → 웹 기반 로그인과 함께 쓰는 보조 장치']
    ];
    const asks = [
      '앱 안의 웹 화면(웹뷰)이 카카오톡 앱 열기 주소를 처리하는지 — 처리 못 하면 앱 1줄 수정 여부를 함께 판단',
      '기존 회원을 찾을 기준값 (휴대폰 번호 저장 형식, 중복 번호 회원 존재 여부)',
      '카카오 개발자 콘솔의 비즈 앱 전환·카카오싱크 신청 상태, 휴대폰 번호 동의항목 권한',
      '현재 로그인 유지 방식 (세션 쿠키 / 토큰) — 카카오 로그인 후 같은 방식으로 로그인 처리',
      '카카오톡 채널 개설 여부와 앱 연결 상태',
      '개인정보 처리방침·광고성 정보 수신 약관 문구 갱신 담당'
    ];
    const compare = '<div class="card" id="compare"><div class="card-head"><div><span class="badge b-warn">발주서 "아직 정하지 않은 범위"</span><h2 class="mt-s">레거시 앱과의 결합 방식 — 웹훅 · SDK · 앱 재배포 비교</h2></div></div>' +
        '<div class="verdict"><b>권장: 웹 기반 로그인을 기본으로, 웹훅을 보조로.</b><span>앱 재배포 없이 서버와 웹 화면만 바꿔 4개 접속 환경을 모두 처리합니다. SDK는 지금 필요하지 않고, 나중에 앱을 업데이트할 일이 생기면 그때 더해도 됩니다.</span></div>' +
        '<table class="table rwd mt"><thead><tr><th>방식</th><th>앱 재배포</th><th>어떻게</th><th>좋은 점</th><th>주의할 점</th></tr></thead><tbody>' +
        opts.map(o => '<tr><td class="primary-cell"><span class="badge ' + o[1] + '">' + esc(o[0]) + '</span></td><td data-label="앱 재배포"><span class="badge ' + o[2][1] + '">' + esc(o[2][0]) + '</span></td><td data-label="어떻게">' + esc(o[3]) + '</td><td data-label="좋은 점">' + esc(o[4]) + '</td><td data-label="주의할 점">' + esc(o[5]) + '</td></tr>').join('') +
        '</tbody></table></div>';
    return '<div class="page-head"><div><h1>연동 구조 · 제안</h1><p>아직 정하지 않은 범위(결합 방식)에 대한 의견과, 비전공자도 읽을 수 있게 정리한 연동 구조입니다.</p></div></div>' +
      compare +
      '<div class="card"><div class="card-head"><h2>전체 구조</h2><span class="badge b-pri">기존 시스템 유지 + 입구 하나 추가</span></div><div class="diagram-wrap">' + svg + '</div><p class="tiny mt-s m-only">↔ 그림을 옆으로 밀어 전체를 볼 수 있습니다. 아래는 같은 내용을 한 줄씩 풀어 쓴 것입니다.</p>' +
        '<ol class="arch-steps m-only mt-s">' +
          '<li><b>① 고객 화면 → 카카오 인증</b><span>앱(웹 화면)·모바일웹·PC웹 모두 같은 버튼으로 카카오 로그인·동의 화면을 엽니다.</span></li>' +
          '<li><b>② 카카오 인증 → 기존 Java 서버</b><span>카카오가 서버로 "확인 코드"를 보내고, 서버가 카카오에 본인 여부를 묻습니다.</span></li>' +
          '<li><b>③ 서버 → 회원 DB</b><span>기존 회원을 찾아 카카오 연결 표에 적고, 개인정보·광고 수신 동의를 따로 저장합니다.</span></li>' +
          '<li><b>④ 예약 작업(배치) → 카카오톡 채널</b><span>매일(또는 매주) 한 번 채널 친구 여부를 확인해 회원 정보에 반영합니다.</span></li>' +
        '</ol></div>' +
      '<div class="grid g2 mt">' +
        '<div class="card"><h2>기술 선택과 이유</h2><ul class="flowline mt">' +
          '<li>서버: 기존 Java 그대로<em>새 서버를 만들지 않고 로그인 콜백·매핑·배치만 추가 → 운영 부담 없음</em></li>' +
          '<li>카카오 연동: 카카오 공식 REST 방식 (표준 OAuth)<em>공식 개발가이드 표준 흐름 그대로 → 사내 개발자가 문서로 이어받기 쉬움</em></li>' +
          '<li>DB: 기존 회원 표는 그대로, 연결 표·동의 이력 표 2개 추가<em>문제 시 연결 표만 비우면 원상 복구</em></li>' +
          '<li>배치: 서버 예약 작업으로 일·주 단위 실행<em>실시간이 필요 없어 비용·장애 위험이 낮음</em></li>' +
        '</ul></div>' +
        '<div class="card"><h2>착수 전 확인이 필요한 것</h2><p class="small muted mt-s">공고만으로는 판단이 어려워 첫 미팅에서 확인하려는 항목입니다.</p><ul class="flowline mt">' +
          asks.map(a => '<li>' + esc(a) + '</li>').join('') + '</ul></div>' +
      '</div>';
  }

  /* ---------- 운영자: 완료 기준 ---------- */
  function viewDone() {
    const done = S.checklist.filter(c => c.done).length, tot = S.checklist.length;
    const groups = [...new Set(S.checklist.map(c => c.group))];
    return '<div class="page-head"><div><h1>완료 기준</h1><p>이 항목이 모두 확인되면 프로젝트가 끝났다고 봅니다. 계약 후 함께 하나씩 확인하며 체크합니다(체크하면 저장).</p></div></div>' +
      '<div class="grid g-side">' +
        '<div class="card"><div class="row between"><b>' + done + ' / ' + tot + ' 확인됨</b><span class="tiny">' + (done ? Math.round(done / tot * 100) + '%' : '착수 전 · 아직 확인한 항목 없음') + '</span></div><div class="progress mt-s"><div style="width:' + (done / tot * 100) + '%"></div></div>' +
          groups.map(g => '<h3 class="mt">' + esc(g) + '</h3>' + S.checklist.filter(c => c.group === g).map(c =>
            '<label class="check-item ' + (c.done ? 'done' : '') + '"><input type="checkbox" data-id="' + c.id + '" ' + (c.done ? 'checked' : '') + '><span class="txt small">' + esc(c.text) + '</span>' + (c.done ? '<span class="badge b-ok">' + I.check + '확인됨</span>' : '<span class="badge">확인 전</span>') + '</label>').join('')).join('') +
        '</div>' +
        '<div class="card"><h2>결과물</h2><ul class="flowline mt">' +
          '<li>수정·추가 소스코드<em>발주사 저장소에 반영, 변경 파일 목록 포함</em></li>' +
          '<li>연동 구조 문서<em>이 화면의 구조도 + 회원 매핑·동의 이력 표 설명</em></li>' +
          '<li>배포·운영 안내<em>배포 순서, 되돌리는 방법, 배치 실패 시 확인할 곳</em></li>' +
          '<li>4개 환경 테스트 기록<em>환경별 성공·취소 시나리오 결과표</em></li>' +
        '</ul></div>' +
      '</div>';
  }
  function bindDone() {
    $$('.check-item input').forEach(x => x.onchange = () => {
      const c = S.checklist.find(k => k.id === x.dataset.id); c.done = x.checked; save();
      toast(x.checked ? '확인됨으로 표시했어요' : '확인 표시를 해제했어요'); render();
    });
  }

  /* ---------- 라우터 ---------- */
  function parse() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const q = {}; (qs || '').split('&').filter(Boolean).forEach(p => { const [k, v] = p.split('='); q[k] = decodeURIComponent(v || ''); });
    return { path: path || '/', q };
  }
  function render() {
    const { path, q } = parse();
    if (q.entry && R[q.entry] && S.entry !== q.entry) { S.entry = q.entry; if (S.flow) S.flow.entry = q.entry; save(); }
    const area = path.startsWith('/c/') ? 'customer' : path.startsWith('/a/') ? 'admin' : 'guide';
    renderChrome(area, path);
    const app = $('#app');
    let html = '', bind = null;
    const mm = path.match(/^\/a\/member\/(\w+)/);
    switch (true) {
      case path === '/c/login': html = viewLogin(); bind = bindLogin; break;
      case path === '/c/kakao': html = viewKakao(); bind = bindKakao; break;
      case path === '/c/consent': html = viewConsent(); bind = bindConsent; break;
      case path === '/c/link': html = viewLink(); bind = bindLink; break;
      case path === '/c/home': html = viewHome(); bind = bindHome; break;
      case path === '/c/my': html = viewMy(); bind = bindMy; break;
      case path === '/a/dashboard': html = viewDash(); break;
      case path === '/a/members': html = viewMembers(); bind = bindMembers; break;
      case !!mm: html = viewMember(mm[1]); bind = () => bindMember(mm[1]); break;
      case path === '/a/consents': html = viewConsents(); bind = bindConsents; break;
      case path === '/a/sync': html = viewSync(); bind = bindSync; break;
      case path === '/a/arch': html = viewArch(); break;
      case path === '/a/done': html = viewDone(); bind = bindDone; break;
      default: html = viewGuide();
    }
    app.innerHTML = html;
    if (bind) bind();
    const fe = q.focus && document.getElementById(q.focus);
    if (fe) { fe.classList.add('focus-ring'); fe.scrollIntoView({ block: 'start' }); }
  }
  let lastPath = '';
  window.addEventListener('hashchange', () => { const p = parse().path; if (p !== lastPath) window.scrollTo(0, 0); lastPath = p; render(); });
  lastPath = parse().path;
  render();
})();
