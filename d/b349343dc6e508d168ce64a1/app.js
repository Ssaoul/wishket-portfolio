/* 달빛상담(가칭) 시안 — 해시 라우팅 + localStorage */
(function () {
  'use strict';
  const KEY = 'dalbit-demo-v3';
  const $app = document.getElementById('app');
  const $modal = document.getElementById('modal-root');
  const $toast = document.getElementById('toast');
  if (navigator.webdriver) document.documentElement.classList.add('is-capture');

  /* ───────── 저장소 ───────── */
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let S = load();
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === window.SEED.v) return s; } catch (e) { /* 무시 */ }
    return clone(window.SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  save();

  /* ───────── 유틸 ───────── */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = (n) => Math.round(n).toLocaleString('ko-KR');
  const getC = (id) => S.counselors.find((c) => c.id === id);
  const pub = () => S.counselors.filter((c) => c.approved && c.visible);
  const me = () => getC(S.meCounselor);
  const uid = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const mmss = (sec) => { sec = Math.floor(sec); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); };
  const dur = (sec) => { sec = Math.floor(sec); const m = Math.floor(sec / 60), s = sec % 60; return (m ? m + '분 ' : '') + s + '초'; };
  const isToday = (iso) => new Date(iso).toDateString() === new Date().toDateString();
  function when(iso) {
    const d = new Date(iso), diff = (Date.now() - d) / 60000;
    if (diff < 1) return '방금';
    if (diff < 60) return Math.floor(diff) + '분 전';
    if (isToday(iso)) return Math.floor(diff / 60) + '시간 전';
    return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  // 날짜·시각을 늘 같은 모양으로 (내역 화면용)
  const stamp = (iso) => { const d = new Date(iso); return (d.getMonth() + 1) + '.' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const perMin = (c) => c.rate * 2;
  const stars = (r) => { const n = Math.round(r); return '★'.repeat(n) + '☆'.repeat(5 - n); };
  const METHODS = window.PAY_METHODS;
  // 30초 미만 상담도 30초 요금이 붙는다는 안내
  const minNote = (sec) => (sec < 30 ? ' (최소 30초 과금)' : '');
  // 고객 코인 내역 = 충전·회수 기록 + 상담 기록에서 만든 사용분. 상담 시각은 상담 기록 하나만 본다.
  function coinHistory() {
    const use = S.consults.filter((s) => s.user === 'me').map((s) => { const c = getC(s.cid); return { at: s.at, type: 'use', amount: -s.coins, memo: (c ? c.name : '상담사') + ' 상담 ' + dur(s.sec) + minNote(s.sec) }; });
    return S.coinLog.concat(use).sort((a, b) => b.at.localeCompare(a.at));
  }
  function hideToast() { clearTimeout(toast.t); $toast.classList.remove('show'); }
  function toast(msg) {
    $toast.innerHTML = I.check + '<span>' + esc(msg) + '</span>';
    $toast.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => $toast.classList.remove('show'), 2500);
  }
  function modal(html) { $modal.innerHTML = '<div class="modal-bg" data-act="modal-bg"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>'; }
  function closeModal() { $modal.innerHTML = ''; }

  /* ───────── 아이콘(인라인 SVG) ───────── */
  const sv = (p, s) => '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const I = {
    home: sv('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
    users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.4.2 4 1.8 4.5 4.5"/>'),
    coin: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5c0-1.2 1.1-2 2.5-2s2.5.8 2.5 2-1.1 1.8-2.5 2.2-2.5 1-2.5 2.3 1.1 2 2.5 2 2.5-.8 2.5-2"/>'),
    user: sv('<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/>'),
    phone: sv('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>'),
    phoneOff: sv('<path d="M3 12.5c5-5 13-5 18 0l-2.2 2.6-3.6-1.4v-2.5a11 11 0 0 0-6.4 0v2.5l-3.6 1.4z" fill="currentColor"/>', 30),
    star: sv('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
    heart: sv('<path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/>'),
    heartF: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20s-7-4.4-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.6-9 9-9 9z"/></svg>',
    search: sv('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>', 18),
    chart: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    check: sv('<path d="M5 12l5 5 9-10"/>', 18),
    wallet: sv('<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 10h18M16 15h2"/>'),
    shield: sv('<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    edit: sv('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', 16),
    receipt: sv('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>'),
    bell: sv('<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>', 16),
    arrow: sv('<path d="M15 6l-6 6 6 6"/>'),
    moon: sv('<path d="M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z"/>', 24),
    cards: sv('<rect x="3" y="5" width="11" height="15" rx="2" transform="rotate(-8 8 12)"/><rect x="10" y="4" width="11" height="15" rx="2"/>', 24),
    flame: sv('<path d="M12 21c-4 0-7-2.8-7-6.5 0-3 2-5 3.5-7 .5 2 1.5 3 2.5 3 0-3 1.5-5.5 4-7.5 0 3 3 5.5 3 10 0 4.5-2.5 8-6 8z"/>', 24),
    rings: sv('<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="M9 4l1.5 2.5M15 4l-1.5 2.5"/>', 24),
    gem: sv('<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>', 24),
    sun: sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>', 24),
    empty: sv('<circle cx="12" cy="12" r="9"/><path d="M8 15s1.5-1.5 4-1.5 4 1.5 4 1.5M9 9.5h.01M15 9.5h.01"/>', 40)
  };
  const CATS = [
    { k: '사주', ic: I.sun }, { k: '신점', ic: I.flame }, { k: '타로', ic: I.cards }, { k: '궁합·연애', ic: I.rings }, { k: '재물·사업', ic: I.gem }
  ];

  let avN = 0;
  function avatar(c, size) {
    size = size || 52; const id = 'ag' + (avN++); const h = c.hue;
    return '<svg class="av" width="' + size + '" height="' + size + '" viewBox="0 0 56 56" aria-hidden="true"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(' + h + ' 42% 46%)"/><stop offset="1" stop-color="hsl(' + ((h + 35) % 360) + ' 48% 26%)"/></linearGradient></defs>' +
      '<rect width="56" height="56" rx="28" fill="url(#' + id + ')"/><path d="M40 9a10 10 0 1 0 7 15 8 8 0 0 1-7-15z" fill="rgba(255,255,255,.16)"/>' +
      '<text x="28" y="36" text-anchor="middle" font-size="21" font-weight="700" fill="#fff" font-family="Apple SD Gothic Neo, Malgun Gothic, sans-serif">' + esc(c.name[0]) + '</text></svg>';
  }
  function statusBadge(st) {
    if (st === 'online') return '<span class="badge b-ok">상담 가능</span>';
    if (st === 'busy') return '<span class="badge b-warn">상담 중</span>';
    return '<span class="badge b-off">부재</span>';
  }

  /* ───────── 라우팅 ───────── */
  function parse() {
    const raw = (location.hash || '#/guide').slice(1);
    const [p, q] = raw.split('?');
    return { parts: p.split('/').filter(Boolean), query: Object.fromEntries(new URLSearchParams(q || '')) };
  }
  let CALL = null, lastArea = null;
  function render() {
    const { parts, query } = parse();
    const area = parts[0] || 'guide';
    // 역할 탭이 바뀌면 이전 역할의 알림은 바로 지운다 (고객 알림이 관리자 화면에 남지 않게)
    if (lastArea !== null && lastArea !== area) hideToast();
    lastArea = area;
    // 통화 중 다른 화면으로 나가면 자동 종료 — 상담 내역에 그대로 남으므로 알림은 띄우지 않는다
    if (CALL && CALL.phase !== 'done' && !(area === 'c' && parts[1] === 'call')) endCall('화면 이동으로 상담이 종료되었습니다', true);
    if (CALL && CALL.phase === 'done' && !(area === 'c' && parts[1] === 'call')) CALL = null;

    document.querySelectorAll('.roles a').forEach((a) => a.classList.toggle('on', a.dataset.role === area || (area === 'guide' && a.dataset.role === 'guide')));
    let html;
    if (area === 'c') html = customer(parts, query);
    else if (area === 'p') html = counselor(parts, query);
    else if (area === 'a') html = admin(parts, query);
    else html = guide();
    $app.innerHTML = html;
    document.documentElement.style.setProperty('--top-h', document.querySelector('.topbar').offsetHeight + 'px');
  }
  window.addEventListener('hashchange', () => { closeModal(); render(); window.scrollTo(0, 0); });

  /* ───────── 시연 안내 ───────── */
  function guide() {
    const reqs = [
      ['고객이 사주·신점 상담사를 골라', '#/c/list?role=customer', '상담사 찾기 (분야·상담 가능·정렬·검색)'],
      ['전화로 상담받는 중개 플랫폼', '#/c/call/c1?role=customer&go=1&live=1', '전화 연결 · 통화 중 실시간 차감'],
      ['고객이 코인을 충전하고', '#/c/coin?role=customer', '코인 충전 (패키지·보너스·결제수단)'],
      ['상담사를 선택해 전화 상담을 이용', '#/c/counselor/c1?role=customer', '상담사 상세 → 전화 상담 신청'],
      ['상담사와 일반 고객을 연결하는 … 중개 서비스', '#/a/counselors?role=admin', '관리자: 상담사 입점 심사·노출 관리'],
      ['안드로이드·iOS … 두 스토어에 출시', '#/c/home?role=customer', '고객 앱 화면 구조 (모바일 우선)']
    ];
    const extra = [
      ['상담사 상태·요금 관리', '#/p/home?role=counselor', '상담사: 상담 가능/부재 전환, 수익·후기 답글'],
      ['결제·환불 운영', '#/a/payments?role=admin', '관리자: 결제 내역 조회·환불 처리'],
      ['상담사 정산 지급', '#/a/settlements?role=admin', '관리자: 정산 신청 확인·지급 완료 처리']
    ];
    const row = (r, tag) => '<tr><td data-label="발주 문구"><b>' + esc(r[0]) + '</b>' + (tag ? ' <span class="badge nodot b-gold">제안 추가</span>' : '') + '</td><td data-label="구현 화면">' + esc(r[2]) + '</td><td data-label="" class="r"><a class="btn btn-ghost btn-sm" href="' + r[1] + '">열어 보기</a></td></tr>';
    return '<div class="guide">' +
      '<div class="guide-hero"><div><span class="badge nodot b-navy">전화 사주·신점 상담 중개 앱 · 제안 시안</span>' +
      '<h1 style="margin-top:12px">상담사를 고르고, 코인을 충전하고,<br>바로 전화로 상담받는 앱</h1>' +
      '<p>고객·상담사·관리자 세 화면이 하나의 데이터로 이어져 있습니다. 고객이 충전·상담·후기를 남기면 상담사 수익과 관리자 매출에 바로 반영됩니다. 상단 탭에서 역할을 바꿔 보세요.</p></div>' +
      '<div class="card"><div class="card-title"><h2>시연 가이드 — 이렇게 눌러 보세요</h2></div><ol class="steps">' +
      '<li><span><a href="#/c/coin?role=customer">고객 › 코인 충전</a>에서 3만원 패키지를 골라 결제해 보세요. 잔액이 바로 늘어납니다.</span></li>' +
      '<li><span><a href="#/c/list?role=customer">상담사 찾기</a>에서 ‘상담 가능’만 켜고 <b>은결</b> 상담사를 누르세요.</span></li>' +
      '<li><span><b>전화 상담하기</b> → 연결. 통화 중 30초마다 코인이 차감되는 걸 볼 수 있어요(시연용 10배속).</span></li>' +
      '<li><span>통화를 끊고 별점·후기를 남긴 뒤 <a href="#/p/home?role=counselor">상담사로 보기</a>에서 방금 상담·후기·수익을 확인하세요.</span></li>' +
      '<li><span><a href="#/a/dashboard?role=admin">관리자로 보기</a>에서 결제액이 늘었는지, 입점 신청 상담사를 승인해 보세요.</span></li>' +
      '</ol></div></div>' +
      '<div class="role-cards">' +
      '<a class="role-card" href="#/c/home?role=customer"><span class="badge nodot b-navy">고객 앱</span><h3>상담사 선택 · 코인 충전 · 전화 상담</h3><p>홈, 상담사 찾기, 상세, 통화, 충전, 마이페이지</p></a>' +
      '<a class="role-card" href="#/p/home?role=counselor"><span class="badge nodot b-gold">상담사 화면</span><h3>상태 전환 · 수익 · 후기 답글</h3><p>오늘 상담, 정산 신청, 프로필·요금 수정</p></a>' +
      '<a class="role-card" href="#/a/dashboard?role=admin"><span class="badge nodot b-ok">관리자 화면</span><h3>매출 · 입점 심사 · 결제/정산</h3><p>7일 매출 차트, 상담사 승인·노출, 환불, 정산 지급</p></a></div>' +
      '<h2 class="section-title">요구사항 ↔ 화면 대응표</h2>' +
      '<div class="table-wrap"><table class="table stack"><thead><tr><th>발주 문구</th><th>구현 화면</th><th></th></tr></thead><tbody>' +
      reqs.map((r) => row(r)).join('') + extra.map((r) => row(r, true)).join('') + '</tbody></table></div>' +
      '<h2 class="section-title">이 시안과 실제 개발의 차이</h2>' +
      '<div class="scope"><div class="card"><h3 style="font-size:15px;margin-bottom:8px">시안에서 동작하는 것</h3><ul>' +
      '<li>상담사 목록·필터·검색·찜, 상세·후기</li><li>코인 패키지 충전 → 잔액·내역 반영</li><li>통화 시뮬레이션 (30초 단위 차감, 잔액 부족 시 자동 종료)</li><li>상담사 상태·요금 수정 → 고객 화면 반영</li><li>관리자 승인·노출·환불·정산 처리</li></ul></div>' +
      '<div class="card"><h3 style="font-size:15px;margin-bottom:8px">실제 개발에서 연결할 것</h3><ul>' +
      '<li>안심번호(가상번호) 기반 실제 전화 연결·통화시간 집계</li><li>PG 결제 · 앱스토어 결제 정책 검토</li><li>회원가입·본인인증, 상담사 입점 서류</li><li>안드로이드·iOS 앱 빌드와 두 스토어 심사·출시</li><li>푸시 알림 (상담사 접속 알림 등)</li><li>상담사 활동명 검수 (시안의 이름은 모두 가상 · 기존 서비스와 겹치지 않게 확인)</li></ul></div></div>' +
      '</div>';
  }

  /* ───────── 고객 앱 ───────── */
  const C_TABS = [['home', '홈', I.home], ['list', '상담사', I.users], ['coin', '코인', I.coin], ['my', '마이', I.user]];
  const C_SIDE = {
    home: ['홈', '분야별 바로가기, 지금 상담 가능한 상담사, 인기 상담사를 한 화면에. 상단 코인 잔액은 모든 화면에서 같이 움직입니다.'],
    list: ['상담사 찾기', '분야·상담 가능 여부·정렬·검색으로 고릅니다. 상담사가 상태를 바꾸면 목록 배지가 바로 바뀝니다.'],
    counselor: ['상담사 상세', '1분 요금, 경력, 후기, 상담 시간을 확인하고 바로 전화 상담을 신청합니다. 부재중이면 접속 알림을 신청할 수 있어요.'],
    call: ['전화 상담', '고객·상담사 번호는 서로 노출되지 않는 안심번호로 연결하는 구조입니다. 시연에서는 30초마다 코인이 차감되는 흐름을 보여 드립니다.'],
    coin: ['코인 충전', '패키지 금액이 클수록 보너스 코인이 붙습니다. 결제 완료 즉시 잔액·충전 내역·관리자 매출에 반영됩니다.'],
    my: ['마이페이지', '상담 내역, 코인 사용/충전 내역, 찜한 상담사, 내가 쓴 후기를 모아 봅니다.']
  };
  function customer(parts, q) {
    const page = parts[1] || 'home';
    let body;
    if (page === 'list') body = cList(q);
    else if (page === 'counselor') body = cDetail(parts[2]);
    else if (page === 'call') body = cCall(parts[2]);
    else if (page === 'coin') body = cCoin(q);
    else if (page === 'my') body = cMy(q);
    else body = cHome();
    const tabKey = page === 'counselor' || page === 'call' ? 'list' : page;
    const side = C_SIDE[page] || C_SIDE.home;
    return '<div class="c-wrap"><div class="phone">' + body +
      '<nav class="c-tabs" aria-label="고객 메뉴">' + C_TABS.map((t) => '<a href="#/c/' + t[0] + '?role=customer" class="' + (tabKey === t[0] ? 'on' : '') + '">' + t[2] + t[1] + '</a>').join('') + '</nav></div>' +
      '<aside class="c-side"><div class="card"><span class="badge nodot b-navy">지금 보는 화면</span><h3 style="margin:10px 0 6px;font-size:17px">' + side[0] + '</h3><p class="muted small">' + side[1] + '</p></div>' +
      '<div class="card"><p class="small muted">고객 앱은 모바일 기준으로 설계했습니다. 실제 앱(안드로이드·iOS)도 이 화면 구성을 그대로 따릅니다.</p></div></aside></div>';
  }
  function cHead(title, back) {
    return '<div class="c-head"><div class="row">' + (back ? '<a class="icon-btn" href="' + back + '" aria-label="뒤로">' + I.arrow + '</a>' : '') + '<h1>' + title + '</h1></div>' +
      '<a class="coin-pill num" href="#/c/coin?role=customer">' + I.coin + won(S.me.coins) + '</a></div>';
  }
  function cItem(c) {
    const fav = S.me.favorites.includes(c.id);
    return '<a class="c-item" href="#/c/counselor/' + c.id + '?role=customer">' + avatar(c, 60) +
      '<div class="grow"><div class="row" style="gap:8px"><span class="name">' + esc(c.name) + '</span>' + statusBadge(c.status) + '</div>' +
      '<div class="meta">' + c.cats.map(esc).join(' · ') + ' · 경력 ' + c.years + '년</div>' +
      '<div class="meta"><span class="stars">★</span> ' + (c.rating ? c.rating.toFixed(1) : '-') + ' (' + won(c.reviews) + ') · 상담 ' + won(c.consults) + '회</div>' +
      '<div class="chips" style="margin:6px 0">' + c.tags.slice(0, 3).map((t) => '<span class="chip">#' + esc(t) + '</span>').join('') + '</div>' +
      '<div class="price num">30초 ' + won(c.rate) + '코인 <span class="muted small" style="font-weight:500">(1분 ' + won(perMin(c)) + ')</span></div></div>' +
      '<button class="icon-btn fav ' + (fav ? 'on' : '') + '" data-act="fav" data-id="' + c.id + '" aria-label="찜하기">' + (fav ? I.heartF : I.heart) + '</button></a>';
  }
  function cHome() {
    // 한 상담사는 홈에 한 번만 나온다: 최근 상담 → 후기 많은 순 순위 → 남은 '지금 상담 가능'
    const recentRec = S.consults.filter((s) => s.user === 'me' && getC(s.cid) && pub().includes(getC(s.cid))).sort((a, b) => b.at.localeCompare(a.at))[0];
    const recentC = recentRec ? getC(recentRec.cid) : null;
    const popular = pub().filter((c) => c !== recentC && c.reviews > 0).sort((a, b) => b.reviews - a.reviews || b.rating - a.rating).slice(0, 4);
    const allOnline = pub().filter((c) => c.status === 'online');
    const online = allOnline.filter((c) => c !== recentC && !popular.includes(c));
    return cHead('달빛상담') +
      '<div class="hero"><svg class="hero-art" width="104" height="104" viewBox="0 0 130 130" aria-hidden="true"><circle cx="80" cy="50" r="40" fill="#e2c07e" opacity=".9"/><circle cx="98" cy="38" r="36" fill="#2f3570"/><circle cx="30" cy="30" r="2" fill="#fff" opacity=".7"/><circle cx="50" cy="100" r="1.5" fill="#fff" opacity=".6"/><circle cx="115" cy="95" r="2" fill="#fff" opacity=".5"/></svg>' +
      '<h2>' + esc(S.me.name) + '님,<br>오늘 마음이 쓰이는 일이 있나요?</h2><p>지금 상담 가능한 상담사 ' + allOnline.length + '명</p>' +
      '<a class="btn btn-gold" href="#/c/list?role=customer&online=1">' + I.phone + ' 바로 전화 상담</a></div>' +
      '<div class="cat-grid">' + CATS.map((k) => '<a class="cat" href="#/c/list?role=customer&cat=' + encodeURIComponent(k.k) + '"><span class="ic">' + k.ic + '</span>' + k.k + '</a>').join('') + '</div>' +
      (recentC ? '<div class="section-title">최근 상담한 상담사</div>' + cItem(recentC) : '') +
      '<div class="section-title">후기가 많은 상담사 <a href="#/c/list?role=customer&sort=reviews">전체 순위</a></div>' +
      '<div class="card rank-list">' + popular.map((c, i) => '<a class="rank-row" href="#/c/counselor/' + c.id + '?role=customer"><span class="rank-no num">' + (i + 1) + '</span>' + avatar(c, 44) +
        '<div class="grow"><div class="row" style="gap:6px"><b>' + esc(c.name) + '</b>' + statusBadge(c.status) + '</div><div class="small muted">' + esc(c.cats.join(' · ')) + ' · 1분 ' + won(perMin(c)) + '코인</div></div>' +
        '<div class="rank-count"><b class="num">' + won(c.reviews) + '</b><span>후기 · ★' + c.rating.toFixed(1) + '</span></div></a>').join('') + '</div>' +
      (recentC ? '<p class="small muted" style="margin-top:6px">후기 수가 많은 순서입니다. 위 ‘최근 상담한 상담사’(' + esc(recentC.name) + ')는 겹치지 않게 빼고 보여 드려요.</p>' : '') +
      '<div class="section-title">' + (online.length < allOnline.length ? '그 밖에 지금 상담 가능' : '지금 상담 가능') + ' <a href="#/c/list?role=customer&online=1">전체 ' + allOnline.length + '명</a></div>' +
      (online.length ?'<div class="h-scroll">' + online.map((c) => '<a class="mini" href="#/c/counselor/' + c.id + '?role=customer">' + avatar(c, 56) + '<b>' + esc(c.name) + '</b><span class="muted small">' + esc(c.cats[0]) + ' · ' + (c.rating ? '★' + c.rating.toFixed(1) : '신규') + '</span><div class="small num" style="margin-top:4px;font-weight:700;color:var(--navy)">1분 ' + won(perMin(c)) + '</div></a>').join('') + '</div>'
        : '<div class="card empty">' + I.empty + '<b>' + (allOnline.length ? '상담 가능한 상담사는 위 목록에 있어요' : '지금은 상담 가능한 상담사가 없어요') + '</b>' + (allOnline.length ? '‘전체’를 눌러 상담 가능한 분만 모아 보세요.' : '잠시 후 다시 확인하거나 접속 알림을 신청하세요.') + '</div>') +
      '<p class="small muted" style="margin-top:16px">상담 내용은 참고용이며, 중요한 결정은 본인의 판단으로 내려 주세요.</p>';
  }
  function cList(q) {
    const cat = q.cat || '';
    if (q.online === '1') S.ui.onlyOnline = true;
    if (q.sort) S.ui.sort = q.sort;
    const ui = S.ui;
    let list = pub().filter((c) => (!cat || c.cats.includes(cat)) && (!ui.onlyOnline || c.status === 'online'));
    const kw = (ui.q || '').trim();
    if (kw) list = list.filter((c) => (c.name + c.tags.join(' ') + c.cats.join(' ') + c.intro).includes(kw));
    const st = { online: 0, busy: 1, offline: 2 };
    const sorters = {
      rec: (a, b) => st[a.status] - st[b.status] || b.rating - a.rating,
      rating: (a, b) => b.rating - a.rating,
      reviews: (a, b) => b.reviews - a.reviews,
      price: (a, b) => a.rate - b.rate
    };
    list.sort(sorters[ui.sort] || sorters.rec);
    const link = (c) => '#/c/list?role=customer' + (c ? '&cat=' + encodeURIComponent(c) : '');
    return cHead('상담사 찾기') +
      '<div class="search">' + I.search + '<input class="input" id="kw" placeholder="이름·고민 키워드 (예: 재회, 이직)" value="' + esc(kw) + '" data-act="kw"></div>' +
      '<div class="filters"><a href="' + link('') + '" class="' + (!cat ? 'on' : '') + '">전체</a>' + CATS.map((k) => '<a href="' + link(k.k) + '" class="' + (cat === k.k ? 'on' : '') + '">' + k.k + '</a>').join('') + '</div>' +
      '<div class="toolbar"><label class="row small" style="gap:8px;cursor:pointer"><span class="switch"><input type="checkbox" data-act="only-online" ' + (ui.onlyOnline ? 'checked' : '') + '><i></i></span>상담 가능만</label>' +
      '<select class="select" style="width:auto;margin-left:auto;padding:6px 10px;font-size:14px" data-act="sort">' +
      [['rec', '추천순'], ['rating', '평점순'], ['reviews', '후기 많은 순'], ['price', '요금 낮은 순']].map((o) => '<option value="' + o[0] + '" ' + (ui.sort === o[0] ? 'selected' : '') + '>' + o[1] + '</option>').join('') + '</select></div>' +
      '<p class="small muted" style="margin-bottom:8px">' + list.length + '명</p>' +
      (list.length ? list.map(cItem).join('') : '<div class="card empty">' + I.empty + '<b>조건에 맞는 상담사가 없어요</b>필터를 줄이거나 검색어를 바꿔 보세요.<div style="margin-top:12px"><button class="btn btn-ghost btn-sm" data-act="clear-filter">필터 초기화</button></div></div>');
  }
  function cDetail(id) {
    const c = getC(id);
    if (!c || !c.approved || !c.visible) return cHead('상담사', '#/c/list?role=customer') + '<div class="card empty">' + I.empty + '<b>지금은 볼 수 없는 상담사예요</b>노출이 중지되었거나 심사 중입니다.<div style="margin-top:12px"><a class="btn btn-ghost btn-sm" href="#/c/list?role=customer">상담사 목록으로</a></div></div>';
    const fav = S.me.favorites.includes(c.id);
    const rv = S.reviews.filter((r) => r.cid === c.id).sort((a, b) => b.at.localeCompare(a.at));
    const mins = Math.floor(S.me.coins / perMin(c));
    const notified = S.me.notify.includes(c.id);
    const cta = c.status === 'online'
      ? '<button class="btn btn-gold btn-lg btn-block" data-act="call-ask" data-id="' + c.id + '">' + I.phone + ' 전화 상담하기</button>'
      : '<button class="btn btn-ghost btn-lg btn-block" style="background:#fff" data-act="notify" data-id="' + c.id + '">' + I.bell + (notified ? ' 접속 알림 신청됨 (취소)' : ' ' + (c.status === 'busy' ? '상담 중이에요' : '부재중이에요') + ' · 접속하면 알려 주세요') + '</button>';
    return cHead('상담사', '#/c/list?role=customer') +
      '<div class="card" style="padding:0"><div class="profile-top">' + avatar(c, 88) +
      '<div class="row" style="justify-content:center;gap:8px"><h1>' + esc(c.name) + '</h1>' + statusBadge(c.status) +
      '<button class="icon-btn ' + (fav ? 'on' : '') + '" data-act="fav" data-id="' + c.id + '" aria-label="찜하기">' + (fav ? I.heartF : I.heart) + '</button></div>' +
      '<p class="muted small" style="margin-top:4px">' + c.cats.map(esc).join(' · ') + ' · 경력 ' + c.years + '년</p>' +
      '<div class="chips" style="justify-content:center;margin-top:10px">' + c.tags.map((t) => '<span class="chip">#' + esc(t) + '</span>').join('') + '</div>' +
      '<div class="stat3"><div><b class="num">' + (c.rating ? c.rating.toFixed(1) : '-') + '</b><span>평점</span></div><div><b class="num">' + won(c.reviews) + '</b><span>전체 후기</span></div><div><b class="num">' + won(c.consults) + '</b><span>상담 횟수</span></div></div></div></div>' +
      '<div class="card"><div class="card-title"><h3>상담 요금</h3><span class="badge nodot b-navy">30초 단위</span></div>' +
      '<div class="row between"><span>30초</span><b class="num">' + won(c.rate) + '코인</b></div><div class="row between" style="margin-top:4px"><span>1분</span><b class="num">' + won(perMin(c)) + '코인</b></div>' +
      '<div class="row between muted small" style="margin-top:10px"><span>내 잔액으로 약</span><span class="num"><b style="color:var(--navy)">' + mins + '분</b> 상담 가능</span></div>' +
      '<div class="detail-cta">' + cta + '</div></div>' +
      '<div class="card"><h3 style="font-size:16px;margin-bottom:8px">소개</h3><p>' + esc(c.intro) + '</p><p class="muted small row" style="margin-top:10px;gap:6px">' + I.clock + esc(c.hours) + '</p></div>' +
      '<div class="card"><div class="card-title"><h3>최근 후기 ' + rv.length + ' <span class="muted small num" style="font-weight:500">/ 전체 ' + won(c.reviews) + '</span></h3><span class="stars">' + stars(c.rating) + '</span></div>' +
      (rv.length ? rv.map((r) => '<div class="review"><div class="row between small"><b>' + esc(r.user) + '</b><span class="muted">' + when(r.at) + '</span></div><div class="stars small">' + stars(r.rating) + '</div><p>' + esc(r.text) + '</p>' + (r.reply ? '<div class="reply"><b>' + esc(c.name) + ' 상담사 답글</b>' + esc(r.reply) + '</div>' : '') + '</div>').join('')
        : '<div class="empty" style="padding:16px">' + '<b>아직 후기가 없어요</b>첫 상담 후기를 남겨 주세요.</div>') + '</div>';
  }
  function callAsk(id) {
    const c = getC(id), mins = Math.floor(S.me.coins / perMin(c)), enough = S.me.coins >= c.rate;
    modal('<h3>' + esc(c.name) + ' 상담사와 전화 상담</h3>' +
      '<div class="sum-box"><div class="row between"><span>요금</span><b class="num">30초 ' + won(c.rate) + '코인</b></div><div class="row between"><span>내 잔액</span><b class="num">' + won(S.me.coins) + '코인</b></div><div class="row between total"><span>상담 가능 시간</span><span class="num">약 ' + mins + '분</span></div></div>' +
      '<div class="safe-note" style="margin-top:12px">' + I.shield + '<span>안심번호로 연결되어 서로의 전화번호가 노출되지 않아요. 30초 단위로 코인이 차감되고, 잔액이 떨어지면 자동으로 종료됩니다.</span></div>' +
      (enough ? '' : '<p class="small" style="color:var(--danger);margin-top:10px">잔액이 부족해요. 충전 후 이용해 주세요.</p>') +
      '<div class="actions"><button class="btn btn-ghost" data-act="close">취소</button>' +
      (enough ? '<a class="btn btn-gold" href="#/c/call/' + c.id + '?role=customer&go=1">' + I.phone + ' 연결하기</a>' : '<a class="btn" href="#/c/coin?role=customer">코인 충전하기</a>') + '</div>');
  }

  /* 통화 */
  function cCall(id) {
    const c = getC(id);
    if (!c) return cHead('전화 상담', '#/c/list?role=customer') + '<div class="card empty"><b>상담사를 찾을 수 없어요</b></div>';
    const q = parse().query;
    if (!CALL && q.go === '1') {
      // live=1 : 연결 대기 없이 바로 '통화 중' 화면으로 (시연 링크·화면 캡처용)
      const live = q.live === '1';
      history.replaceState(null, '', '#/c/call/' + id + '?role=customer');
      setTimeout(() => startCall(id, live), 0);
      return cCallView(c, { phase: live ? 'talk' : 'connecting', sec: 0, used: live ? c.rate : 0 });
    }
    if (CALL && CALL.cid === id) return cCallView(c, CALL);
    // 대기 화면 (연결 전 확인)
    const enough = S.me.coins >= c.rate, can = c.status === 'online';
    return cHead('전화 상담', '#/c/counselor/' + id + '?role=customer') +
      '<div class="call" style="min-height:auto">' + avatar(c, 96) + '<h2>' + esc(c.name) + '</h2><p class="sub">' + c.cats.map(esc).join(' · ') + '</p>' +
      '<div class="call-meter"><div><b class="num">' + won(c.rate) + '</b><span>30초당 코인</span></div><div><b class="num">' + won(S.me.coins) + '</b><span>내 잔액</span></div></div>' +
      '<p class="sub">현재 잔액으로 약 ' + Math.floor(S.me.coins / perMin(c)) + '분 상담할 수 있어요</p>' +
      '<label class="row small" style="justify-content:center;gap:8px;margin:16px 0;color:#d8daf0;cursor:pointer"><span class="switch"><input type="checkbox" data-act="fast" ' + (S.ui.fast ? 'checked' : '') + '><i></i></span>시연용 빠르게 진행 (10배속)</label>' +
      (can && enough ? '<button class="btn btn-gold btn-lg btn-block" data-act="call-start" data-id="' + id + '">' + I.phone + ' 안심번호로 연결하기</button>'
        : '<p class="call-warn">' + (!can ? '지금은 ' + (c.status === 'busy' ? '다른 고객과 상담 중' : '부재중') + '이에요.' : '잔액이 부족해요.') + '</p>' + (!enough ? '<a class="btn btn-gold btn-block" href="#/c/coin?role=customer">코인 충전하기</a>' : '<a class="btn btn-ghost btn-block" style="color:#fff" href="#/c/list?role=customer&online=1">다른 상담사 보기</a>')) +
      '</div><div class="safe-note" style="margin-top:12px">' + I.shield + '<span>실제 앱에서는 이 버튼을 누르면 안심번호(가상번호)로 전화가 걸립니다. 시안에서는 통화 시간과 코인 차감을 시뮬레이션합니다.</span></div>';
  }
  function cCallView(c, st) {
    if (st.phase === 'done') return cCallDone(c, st);
    const connecting = st.phase === 'connecting';
    const left = Math.floor(S.me.coins / perMin(c));
    return cHead('전화 상담') +
      '<div class="call">' + avatar(c, 104).replace('class="av"', 'class="av' + (connecting ? ' pulse' : '') + '"') +
      '<h2>' + esc(c.name) + '</h2><p class="sub">' + (connecting ? '안심번호로 연결하는 중…' : '통화 중 · 안심번호 연결') + '</p>' +
      '<div class="timer" id="call-timer">' + mmss(st.sec) + '</div>' +
      (S.ui.fast ? '<p class="sub small">시연용 10배속으로 진행 중</p>' : '') +
      '<div class="call-meter"><div><b id="call-used" class="num">' + won(st.used) + '</b><span>사용 코인</span></div><div><b id="call-left" class="num">' + won(S.me.coins) + '</b><span>남은 코인</span></div></div>' +
      '<div id="call-warn" class="call-warn ' + (left <= 1 && !connecting ? '' : 'hide') + '">잔액이 1분 이하로 남았어요. 잔액이 떨어지면 자동으로 종료됩니다.</div>' +
      '<button class="call-end" data-act="call-end" aria-label="통화 종료"' + (connecting ? ' disabled style="opacity:.5"' : '') + '>' + I.phoneOff + '</button><p class="sub small" style="margin-top:8px">통화 종료</p></div>';
  }
  function cCallDone(c, st) {
    const rec = S.consults.find((s) => s.id === st.result) || { sec: st.sec, coins: st.used };
    const reviewed = S.reviews.some((r) => r.consultId === st.result);
    return cHead('상담 완료') +
      '<div class="card" style="text-align:center">' + avatar(c, 72).replace('class="av"', 'class="av" style="margin:0 auto 10px"') +
      '<h2 style="font-size:19px">' + esc(c.name) + ' 상담사와의 상담이 끝났어요</h2>' + (st.reason ? '<p class="muted small" style="margin-top:4px">' + esc(st.reason) + '</p>' : '') +
      '<div class="sum-box" style="margin-top:16px;text-align:left"><div class="row between"><span>상담 시간</span><b>' + dur(rec.sec) + minNote(rec.sec) + '</b></div><div class="row between"><span>사용 코인</span><b class="num minus">-' + won(rec.coins) + '</b></div><div class="row between total"><span>남은 코인</span><span class="num">' + won(S.me.coins) + '</span></div></div></div>' +
      (reviewed ? '<div class="card empty" style="padding:24px">' + I.check + '<b>후기를 남겨 주셔서 감사해요</b>상담사 상세와 상담사 화면에 바로 반영되었어요.<div class="row" style="justify-content:center;margin-top:12px"><a class="btn btn-ghost btn-sm" href="#/c/counselor/' + c.id + '?role=customer">후기 확인</a><a class="btn btn-sm" href="#/p/home?role=counselor">상담사 화면에서 보기</a></div></div>'
        : '<div class="card"><h3 style="font-size:16px;text-align:center">상담은 어떠셨나요?</h3><form data-form="review" data-cid="' + c.id + '" data-consult="' + st.result + '">' +
          '<div class="rate-stars" id="rate-stars">' + [1, 2, 3, 4, 5].map((n) => '<button type="button" data-act="rate" data-n="' + n + '" class="on" aria-label="' + n + '점"><svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/></svg></button>').join('') + '</div>' +
          '<input type="hidden" name="rating" value="5"><textarea class="textarea" name="text" placeholder="다른 분들께 도움이 되도록 상담 후기를 남겨 주세요 (10자 이상)" required minlength="10"></textarea>' +
          '<button class="btn btn-block" style="margin-top:12px" type="submit">후기 등록</button></form></div>') +
      '<div class="row" style="margin-top:12px"><a class="btn btn-ghost grow" style="background:#fff" href="#/c/my?role=customer">상담 내역</a><a class="btn btn-ghost grow" style="background:#fff" href="#/c/home?role=customer">홈으로</a></div>';
  }
  function startCall(id, live) {
    const c = getC(id);
    if (CALL || !c) return;
    if (S.me.coins < c.rate) { toast('코인이 부족해요'); render(); return; }
    CALL = { cid: id, phase: 'connecting', sec: 0, used: 0, units: 0 };
    c.status = 'busy'; save();
    if (live) {
      CALL.phase = 'talk';
      if (!chargeUnit()) return;
      render();
      CALL.timer = setInterval(tick, 100);
      return;
    }
    render();
    CALL.conn = setTimeout(() => {
      if (!CALL || CALL.phase !== 'connecting') return;
      CALL.phase = 'talk';
      if (!chargeUnit()) return;
      render();
      CALL.timer = setInterval(tick, 100);
    }, 1600);
  }
  function chargeUnit() {
    const c = getC(CALL.cid);
    if (S.me.coins < c.rate) { endCall('잔액이 부족해 상담이 자동 종료되었습니다'); render(); return false; }
    S.me.coins -= c.rate; CALL.used += c.rate; CALL.units += 1; save(); return true;
  }
  function tick() {
    if (!CALL || CALL.phase !== 'talk') return;
    CALL.sec += 0.1 * (S.ui.fast ? 10 : 1);
    if (Math.floor(CALL.sec / 30) >= CALL.units) { if (!chargeUnit()) return; }
    const c = getC(CALL.cid);
    const t = document.getElementById('call-timer'); if (t) t.textContent = mmss(CALL.sec);
    const u = document.getElementById('call-used'); if (u) u.textContent = won(CALL.used);
    const l = document.getElementById('call-left'); if (l) l.textContent = won(S.me.coins);
    const w = document.getElementById('call-warn'); if (w) w.classList.toggle('hide', S.me.coins >= perMin(c));
    const p = document.querySelector('.coin-pill'); if (p) p.innerHTML = I.coin + won(S.me.coins);
  }
  function endCall(reason, silent) {
    if (!CALL || CALL.phase === 'done') return;
    clearInterval(CALL.timer); clearTimeout(CALL.conn);
    const c = getC(CALL.cid);
    if (CALL.phase === 'talk' && CALL.used > 0) {
      const rec = { id: uid('s'), cid: c.id, user: 'me', userName: S.me.masked, at: new Date().toISOString(), sec: Math.max(1, Math.round(CALL.sec)), coins: CALL.used };
      rec.at = new Date(Date.now() - rec.sec * 1000 / (S.ui.fast ? 10 : 1)).toISOString(); // 상담 시작 시각
      S.consults.push(rec);
      c.consults += 1;
      CALL.result = rec.id;
      CALL.sec = rec.sec;
    }
    c.status = 'online';
    save();
    if (!CALL.result) { CALL = null; if (!silent) toast('연결 전에 취소되었어요'); return; }
    CALL.phase = 'done'; CALL.reason = reason || '';
    if (reason && !silent) toast(reason);
  }

  /* 코인 충전 */
  const PKGS = [
    { amount: 10000, bonus: 0 }, { amount: 30000, bonus: 1500 }, { amount: 50000, bonus: 5000 }, { amount: 100000, bonus: 15000 }
  ];
  // PAY_METHODS 순서와 같은 아이콘 (카드 · 간편결제 · 계좌이체 · 휴대폰)
  const PM_IC = [
    sv('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>', 18),
    sv('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 12l2 2 4-4"/>', 18),
    sv('<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>', 18),
    sv('<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>', 18)
  ];
  let pick = { pkg: 1, method: METHODS[0] };
  function cCoin() {
    const p = PKGS[pick.pkg];
    const log = coinHistory().slice(0, 5);
    return cHead('코인 충전') +
      '<div class="card" style="background:var(--navy);color:#fff;border:0"><span class="small" style="color:#c9cbe6">보유 코인</span><div class="num" style="font-size:30px;font-weight:800">' + won(S.me.coins) + '<span style="font-size:16px;font-weight:600"> 코인</span></div><p class="small" style="color:#c9cbe6">1코인 = 1원 · 30초 단위로 차감</p></div>' +
      '<div class="section-title">충전 금액</div><div class="pkg-grid">' + PKGS.map((k, i) =>
        '<button class="pkg ' + (pick.pkg === i ? 'on' : '') + '" data-act="pkg" data-i="' + i + '">' + (k.bonus ? '<span class="badge nodot b-gold bonus">+' + Math.round(k.bonus / k.amount * 100) + '% 보너스</span>' : '') +
        '<b class="num">' + won(k.amount) + '원</b><span class="got num">' + won(k.amount + k.bonus) + '코인</span><span class="sub num">' + (k.bonus ? '보너스 +' + won(k.bonus) + ' 포함' : '기본 충전') + '</span></button>').join('') + '</div>' +
      '<div class="section-title">결제 수단 <span class="small muted" style="font-weight:500">' + METHODS.length + '가지</span></div><div class="pay-methods">' + METHODS.map((m, i) => '<label><input type="radio" name="pm" value="' + m + '" data-act="method" ' + (pick.method === m ? 'checked' : '') + '>' + PM_IC[i] + '<span>' + m + '</span></label>').join('') + '</div>' +
      '<div class="sum-box" style="margin-top:16px"><div class="row between"><span>기본 코인</span><span class="num">' + won(p.amount) + '</span></div><div class="row between"><span>보너스 코인</span><span class="num plus">+' + won(p.bonus) + '</span></div><div class="row between"><b>받는 코인 (합계)</b><b class="num" style="color:var(--navy)">' + won(p.amount + p.bonus) + '코인</b></div><div class="row between total"><span>결제 금액</span><span class="num">' + won(p.amount) + '원</span></div></div>' +
      '<button class="btn btn-gold btn-lg btn-block" style="margin-top:12px" data-act="pay">' + won(p.amount) + '원 결제하기</button>' +
      '<p class="small muted" style="margin-top:8px">사용하지 않은 코인은 결제일로부터 7일 이내 환불을 요청할 수 있어요. (운영 정책은 협의 후 확정)</p>' +
      '<div class="section-title">최근 코인 내역 <a href="#/c/my?role=customer&tab=coin">전체 보기</a></div><div class="card" style="padding:4px 16px">' +
      (log.length ? log.map(logLine).join('') : '<div class="empty">내역이 없어요</div>') + '</div>';
  }
  function logLine(l) {
    return '<div class="list-line"><div><div>' + esc(l.memo) + '</div><div class="small muted">' + stamp(l.at) + '</div></div><div class="num ' + (l.amount > 0 ? 'plus' : 'minus') + '">' + (l.amount > 0 ? '+' : '') + won(l.amount) + '</div></div>';
  }
  function payConfirm() {
    const p = PKGS[pick.pkg];
    modal('<h3>결제 확인</h3><div class="sum-box"><div class="row between"><span>결제 수단</span><b>' + esc(pick.method) + '</b></div><div class="row between"><span>받는 코인</span><b class="num">' + won(p.amount + p.bonus) + '코인</b></div><div class="row between total"><span>결제 금액</span><span class="num">' + won(p.amount) + '원</span></div></div>' +
      '<p class="small muted" style="margin-top:10px">시안에서는 실제 결제가 일어나지 않습니다. 실제 앱에서는 이 단계에서 결제창(PG)이 열립니다.</p>' +
      '<div class="actions"><button class="btn btn-ghost" data-act="close">취소</button><button class="btn btn-gold" data-act="pay-go">결제 진행</button></div>');
  }
  function payGo() {
    modal('<div style="text-align:center"><div class="spinner"></div><b>결제 승인 중…</b><p class="small muted">잠시만 기다려 주세요</p></div>');
    setTimeout(() => {
      const p = PKGS[pick.pkg], got = p.amount + p.bonus, at = new Date().toISOString();
      S.me.coins += got;
      const no = 'P-' + (Math.max(24120, ...S.payments.map((x) => +x.id.slice(2))) + 1);
      S.payments.push({ id: no, user: 'me', userName: S.me.masked, amount: p.amount, coins: got, method: pick.method, at, status: '완료' });
      S.coinLog.push({ at, type: 'charge', amount: got, memo: won(p.amount) + '원 충전' + (p.bonus ? ' (보너스 ' + won(p.bonus) + ')' : '') });
      save();
      modal('<div style="text-align:center"><div style="color:var(--ok);margin:8px 0">' + sv('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', 48) + '</div><h3>충전 완료</h3><p><b class="num">' + won(got) + '코인</b>이 충전되었어요.<br><span class="muted small">보유 코인 ' + won(S.me.coins) + ' · 결제번호 ' + no + '</span></p>' +
        '<div class="actions"><button class="btn btn-ghost" data-act="close">닫기</button><a class="btn btn-gold" href="#/c/list?role=customer&online=1">상담사 고르기</a></div></div>');
      render();
    }, 1100);
  }

  /* 마이페이지 */
  function cMy(q) {
    const tab = q.tab || 'consult';
    const mine = S.consults.filter((s) => s.user === 'me').sort((a, b) => b.at.localeCompare(a.at));
    const myRv = S.reviews.filter((r) => r.mine).sort((a, b) => b.at.localeCompare(a.at));
    const favs = S.me.favorites.map(getC).filter(Boolean);
    const tl = (k, n) => '<a href="#/c/my?role=customer&tab=' + k + '" class="' + (tab === k ? 'on' : '') + '">' + n + '</a>';
    let body = '';
    if (tab === 'consult') body = mine.length ? '<div class="card" style="padding:4px 16px">' + mine.map((s) => { const c = getC(s.cid); return '<div class="list-line"><div class="row" style="gap:10px">' + avatar(c, 40) + '<div><b>' + esc(c.name) + '</b> <span class="small muted">' + esc(c.cats[0]) + '</span><div class="small muted">' + stamp(s.at) +' · ' + dur(s.sec) + minNote(s.sec) + '</div></div></div><div style="text-align:right"><div class="num minus">-' + won(s.coins) + '</div><a class="small" href="#/c/counselor/' + c.id + '?role=customer" style="color:var(--navy)">다시 상담</a></div></div>'; }).join('') + '</div>'
      : emptyBox('아직 상담 내역이 없어요', '마음에 드는 상담사를 골라 첫 상담을 시작해 보세요.', '#/c/list?role=customer', '상담사 찾기');
    if (tab === 'coin') { const l = coinHistory(); body = l.length ? '<div class="card" style="padding:4px 16px">' + l.map(logLine).join('') + '</div>' : emptyBox('코인 내역이 없어요', '', '#/c/coin?role=customer', '충전하기'); }
    if (tab === 'fav') body = favs.length ? favs.map(cItem).join('') : emptyBox('찜한 상담사가 없어요', '상담사 카드의 하트를 눌러 찜해 보세요.', '#/c/list?role=customer', '상담사 찾기');
    if (tab === 'review') body = myRv.length ? '<div class="card">' + myRv.map((r) => '<div class="review"><div class="row between small"><b>' + esc(getC(r.cid).name) + ' 상담사</b><span class="muted">' + when(r.at) + '</span></div><div class="stars small">' + stars(r.rating) + '</div><p>' + esc(r.text) + '</p>' + (r.reply ? '<div class="reply"><b>상담사 답글</b>' + esc(r.reply) + '</div>' : '') + '</div>').join('') + '</div>'
      : emptyBox('작성한 후기가 없어요', '상담이 끝나면 후기를 남길 수 있어요.', '', '');
    const total = mine.reduce((a, s) => a + s.sec, 0);
    return cHead('마이') +
      '<div class="card row"><div class="grow"><b style="font-size:17px">' + esc(S.me.name) + '님</b><div class="small muted">상담 ' + mine.length + '회 · 누적 ' + dur(total) + '</div></div><a class="btn btn-sm btn-gold" href="#/c/coin?role=customer">충전</a></div>' +
      '<div class="tabs-inline" style="margin-top:16px">' + tl('consult', '상담 내역') + tl('coin', '코인 내역') + tl('fav', '찜 ' + favs.length) + tl('review', '내 후기') + '</div>' + body;
  }
  function emptyBox(t, d, href, label) {
    return '<div class="card empty">' + I.empty + '<b>' + t + '</b>' + d + (href ? '<div style="margin-top:12px"><a class="btn btn-ghost btn-sm" href="' + href + '">' + label + '</a></div>' : '') + '</div>';
  }

  /* ───────── 상담사 화면 ───────── */
  function counselor(parts) {
    const page = parts[1] || 'home';
    const c = me();
    const nav = [['home', '오늘 현황', I.chart], ['reviews', '후기 관리', I.star], ['earn', '수익·정산', I.wallet], ['profile', '프로필·요금', I.edit]];
    const unreplied = S.reviews.filter((r) => r.cid === c.id && !r.reply).length;
    let body;
    if (page === 'profile') body = pProfile(c);
    else if (page === 'reviews') body = pReviews(c);
    else if (page === 'earn') body = pEarn(c);
    else body = pHome(c);
    return '<div class="console"><aside class="side"><div class="who">' + avatar(c, 40) + '<div><b>' + esc(c.name) + '</b><div class="small muted">상담사</div></div></div>' +
      nav.map((n) => '<a href="#/p/' + n[0] + '?role=counselor" class="' + (page === n[0] ? 'on' : '') + '">' + n[2] + n[1] + (n[0] === 'reviews' && unreplied ? '<span class="cnt">' + unreplied + '</span>' : '') + '</a>').join('') + '</aside><main>' + body + '</main></div>';
  }
  function earnings(c) {
    const total = S.consults.filter((s) => s.cid === c.id).reduce((a, s) => a + s.coins, 0) * c.share;
    const requested = S.settlements.filter((s) => s.cid === c.id).reduce((a, s) => a + s.amount, 0);
    return { total, requested, available: Math.max(0, Math.floor(total - requested)) };
  }
  function pHome(c) {
    const mine = S.consults.filter((s) => s.cid === c.id).sort((a, b) => b.at.localeCompare(a.at));
    const today = mine.filter((s) => isToday(s.at));
    const e = earnings(c);
    return '<div class="page-head"><div><h1>안녕하세요, ' + esc(c.name) + ' 상담사님</h1><p>상태를 ‘상담 가능’으로 두면 고객 앱 목록 위쪽에 노출되고 전화를 받을 수 있어요.</p></div>' +
      '<div class="seg" role="group" aria-label="상담 상태">' + [['online', '상담 가능'], ['offline', '부재']].map((s) => '<button data-act="p-status" data-s="' + s[0] + '" class="' + ((c.status === s[0] || (s[0] === 'online' && c.status === 'busy')) ? 'on' : '') + '">' + s[1] + '</button>').join('') + '</div></div>' +
      (c.status === 'busy' ? '<div class="card" style="background:var(--warn-soft);border-color:#ecd5a8;margin-bottom:16px"><b>지금 고객과 통화 중입니다.</b> <span class="small">통화가 끝나면 자동으로 ‘상담 가능’으로 돌아갑니다.</span></div>' : '') +
      '<div class="kpis"><div class="kpi kpi-ic"><i class="ki ki-navy">' + I.phone + '</i><span>오늘 상담</span><b>' + today.length + '건</b><em>' + dur(today.reduce((a, s) => a + s.sec, 0)) + '</em></div>' +
      '<div class="kpi kpi-ic"><i class="ki ki-gold">' + I.coin + '</i><span>오늘 예상 수익</span><b>' + won(today.reduce((a, s) => a + s.coins, 0) * c.share) + '원</b><em>정산율 ' + Math.round(c.share * 100) + '%</em></div>' +
      '<div class="kpi kpi-ic"><i class="ki ki-ok">' + I.wallet + '</i><span>정산 신청 가능</span><b>' + won(e.available) + '원</b><em><a href="#/p/earn?role=counselor">정산 신청 ›</a></em></div>' +
      '<div class="kpi kpi-ic"><i class="ki ki-warn">' + I.star + '</i><span>평점</span><b>' + (c.rating ? '★ ' + c.rating.toFixed(2) : '-') + '</b><em>후기 ' + won(c.reviews) + '개</em></div></div>' +
      '<div class="grid2" style="margin-bottom:16px">' + weekSpark(c, mine) + statusHistory(c) + '</div>' +
      '<div class="grid2"><div class="card"><div class="card-title"><h2>최근 상담</h2><span class="small muted">고객 번호는 안심번호로 가려져요</span></div>' +
      (mine.length ? '<table class="table"><thead><tr><th>고객</th><th>시간</th><th>통화</th><th class="r">사용 코인</th><th class="r">내 수익</th></tr></thead><tbody>' +
        mine.slice(0, 8).map((s) => '<tr><td data-label="고객"><b>' + esc(s.userName) + '</b>' + (s.user === 'me' ? ' <span class="badge nodot b-gold">방금 시연</span>' : '') + '</td><td data-label="시간">' + when(s.at) + '</td><td data-label="통화">' + dur(s.sec) + '</td><td data-label="사용 코인" class="r num">' + won(s.coins) + '</td><td data-label="내 수익" class="r num"><b>' + won(s.coins * c.share) + '원</b></td></tr>').join('') + '</tbody></table>'
        : '<div class="empty">' + I.empty + '<b>아직 상담 기록이 없어요</b></div>') + '</div>' +
      '<div class="card"><div class="card-title"><h2>새 후기</h2><a class="small muted" href="#/p/reviews?role=counselor">전체 ›</a></div>' + reviewList(c, 3) + '</div></div>' +
      '<p class="small muted" style="margin-top:16px">팁: 고객 화면에서 ‘은결’ 상담사에게 전화를 걸면 여기 ‘최근 상담’과 수익에 바로 반영됩니다.</p>';
  }
  // 최근 7일 일별 수익 스파크라인 (실제 상담 기록으로 그림)
  function weekSpark(c, mine) {
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000); days.push({ key: d.toDateString(), label: i ? (d.getMonth() + 1) + '/' + d.getDate() : '오늘', sum: 0 }); }
    mine.forEach((s) => { const d = days.find((x) => x.key === new Date(s.at).toDateString()); if (d) d.sum += s.coins * c.share; });
    const total = days.reduce((a, d) => a + d.sum, 0), max = Math.max(1, ...days.map((d) => d.sum));
    const W = 320, H = 96, px = 20, py = 14, step = (W - px * 2) / 6;
    const pts = days.map((d, i) => [px + i * step, H - 22 - (H - 22 - py) * d.sum / max]);
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    const area = line + ' L' + pts[6][0] + ' ' + (H - 22) + ' L' + pts[0][0] + ' ' + (H - 22) + ' Z';
    const best = days.reduce((a, d) => (d.sum > a.sum ? d : a), days[0]);
    return '<div class="card"><div class="card-title"><h2>최근 7일 수익</h2><b class="num">' + won(total) + '원</b></div>' +
      '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="최근 7일 일별 수익 추이">' +
      '<path d="' + area + '" fill="#1f2547" opacity=".08"/><path d="' + line + '" fill="none" stroke="#1f2547" stroke-width="2" stroke-linejoin="round"/>' +
      pts.map((p, i) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i === 6 ? 4 : 2.5) + '" fill="' + (i === 6 ? '#b8873a' : '#1f2547') + '"><title>' + days[i].label + ' ' + won(days[i].sum) + '원</title></circle>' +
        '<text x="' + p[0] + '" y="' + (H - 4) + '" text-anchor="middle" font-size="10" fill="#8a8d99">' + days[i].label + '</text>').join('') + '</svg>' +
      '<p class="small muted">가장 많이 번 날: <b>' + best.label + '</b> ' + won(best.sum) + '원 · 상담 기록 기준 자동 집계</p></div>';
  }
  function statusHistory(c) {
    const lab = { online: ['상담 가능', 'b-ok'], offline: ['부재', 'b-off'], busy: ['상담 중', 'b-warn'] };
    const log = (S.statusLog || []).filter((x) => x.cid === c.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
    return '<div class="card"><div class="card-title"><h2>상태 변경 기록</h2><span class="small muted">최근 5건</span></div>' +
      (log.length ? '<ul class="timeline">' + log.map((x) => '<li><span class="badge ' + lab[x.to][1] + '">' + lab[x.to][0] + '</span><span class="small">' + x.by + '가 전환</span><span class="small muted num">' + stamp(x.at) + '</span></li>').join('') + '</ul>'
        : '<div class="empty"><b>아직 상태 변경 기록이 없어요</b></div>') + '</div>';
  }
  function reviewList(c, limit) {
    const rv = S.reviews.filter((r) => r.cid === c.id).sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit || 99);
    if (!rv.length) return '<div class="empty">' + I.empty + '<b>아직 후기가 없어요</b></div>';
    return rv.map((r) => '<div class="review"><div class="row between small"><b>' + esc(r.user) + (r.mine ? ' <span class="badge nodot b-gold">방금 시연</span>' : '') + '</b><span class="muted">' + when(r.at) + '</span></div><div class="stars small">' + stars(r.rating) + '</div><p>' + esc(r.text) + '</p>' +
      (r.reply ? '<div class="reply"><b>내 답글</b>' + esc(r.reply) + '</div>'
        : '<form data-form="reply" data-id="' + r.id + '" class="row" style="margin-top:8px;gap:6px"><input class="input" name="reply" placeholder="감사 인사를 남겨 보세요" required style="padding:8px 10px"><button class="btn btn-sm" type="submit">답글</button></form>') + '</div>').join('');
  }
  function pReviews(c) {
    const rv = S.reviews.filter((r) => r.cid === c.id);
    return '<div class="page-head"><div><h1>후기 관리</h1><p>답글은 고객 앱 상담사 상세 화면에 함께 노출됩니다.</p></div><span class="badge b-warn">답글 대기 ' + rv.filter((r) => !r.reply).length + '</span></div>' +
      '<div class="card">' + reviewList(c) + '</div>';
  }
  function pEarn(c) {
    const e = earnings(c);
    const list = S.settlements.filter((s) => s.cid === c.id).sort((a, b) => b.at.localeCompare(a.at));
    return '<div class="page-head"><div><h1>수익·정산</h1><p>고객이 사용한 코인의 ' + Math.round(c.share * 100) + '%가 상담사 수익으로 잡힙니다. (정산율은 협의 후 확정)</p></div></div>' +
      '<div class="kpis" style="grid-template-columns:repeat(3,1fr)"><div class="kpi"><span>누적 수익</span><b>' + won(e.total) + '원</b></div><div class="kpi"><span>정산 신청·지급</span><b>' + won(e.requested) + '원</b></div><div class="kpi"><span>정산 신청 가능</span><b style="color:var(--ok)">' + won(e.available) + '원</b></div></div>' +
      '<div class="card"><div class="card-title"><h2>정산 신청</h2></div><p class="small muted" style="margin-bottom:12px">1만원 이상부터 신청할 수 있어요. 신청하면 관리자 화면 ‘정산 관리’에 올라갑니다.</p>' +
      '<button class="btn btn-ok" data-act="settle" ' + (e.available < 10000 ? 'disabled' : '') + '>' + won(e.available) + '원 정산 신청</button></div>' +
      '<div class="table-wrap" style="margin-top:16px">' + (list.length ? '<table class="table"><thead><tr><th>번호</th><th>신청일</th><th class="r">금액</th><th>상태</th></tr></thead><tbody>' +
        list.map((s) => '<tr><td data-label="번호">' + s.id + '</td><td data-label="신청일">' + when(s.at) + '</td><td data-label="금액" class="r num"><b>' + won(s.amount) + '원</b></td><td data-label="상태">' + (s.status === '대기' ? '<span class="badge b-warn">지급 대기</span>' : '<span class="badge b-ok">지급 완료</span>') + '</td></tr>').join('') + '</tbody></table>'
        : '<div class="empty"><b>정산 내역이 없어요</b></div>') + '</div>';
  }
  function pProfile(c) {
    const rates = [800, 900, 1000, 1100, 1200, 1300, 1400, 1500, 1600, 1800, 2000];
    return '<div class="page-head"><div><h1>프로필·요금</h1><p>저장하면 고객 앱 목록과 상세 화면에 바로 반영됩니다.</p></div><a class="btn btn-ghost" href="#/c/counselor/' + c.id + '?role=customer">고객 화면에서 보기</a></div>' +
      '<div class="grid2"><form class="card" data-form="profile">' +
      '<label class="field"><span>활동명</span><input class="input" name="name" value="' + esc(c.name) + '" required maxlength="8"></label>' +
      '<div class="field"><span>상담 분야</span><div class="chips">' + CATS.map((k) => '<label class="check"><input type="checkbox" name="cats" value="' + k.k + '" ' + (c.cats.includes(k.k) ? 'checked' : '') + '>' + k.k + '</label>').join('') + '</div></div>' +
      '<label class="field"><span>30초당 요금 (코인)</span><select class="select" name="rate">' + rates.map((r) => '<option value="' + r + '" ' + (c.rate === r ? 'selected' : '') + '>' + won(r) + '코인 (1분 ' + won(r * 2) + ')</option>').join('') + '</select></label>' +
      '<label class="field"><span>키워드 (쉼표로 구분)</span><input class="input" name="tags" value="' + esc(c.tags.join(', ')) + '"></label>' +
      '<label class="field"><span>상담 가능 시간</span><input class="input" name="hours" value="' + esc(c.hours) + '"></label>' +
      '<label class="field"><span>소개</span><textarea class="textarea" name="intro" maxlength="200">' + esc(c.intro) + '</textarea></label>' +
      '<p class="small muted" style="margin-bottom:12px">‘100% 적중’, ‘반드시’ 같은 단정 표현은 심사에서 수정 요청될 수 있어요.</p>' +
      '<button class="btn" type="submit">저장</button></form>' +
      '<div><p class="small muted" style="margin-bottom:8px">고객 앱 미리보기</p>' + cItem(c).replace('<a class="c-item"', '<a class="c-item" style="pointer-events:none"') + '</div></div>';
  }

  /* ───────── 관리자 화면 ───────── */
  function admin(parts) {
    const page = parts[1] || 'dashboard';
    const pending = S.counselors.filter((c) => !c.approved).length;
    const st = S.settlements.filter((s) => s.status === '대기').length;
    const nav = [['dashboard', '대시보드', I.chart, 0], ['counselors', '상담사 관리', I.users, pending], ['payments', '결제 내역', I.receipt, 0], ['settlements', '정산 관리', I.wallet, st]];
    let body;
    if (page === 'counselors') body = aCounselors();
    else if (page === 'payments') body = aPayments();
    else if (page === 'settlements') body = aSettlements();
    else body = aDash();
    return '<div class="console"><aside class="side"><div class="who"><span style="width:40px;height:40px;border-radius:50%;background:var(--navy);color:#fff;display:grid;place-items:center">' + I.shield + '</span><div><b>운영 관리자</b><div class="small muted">달빛상담</div></div></div>' +
      nav.map((n) => '<a href="#/a/' + n[0] + '?role=admin" class="' + (page === n[0] ? 'on' : '') + '">' + n[2] + n[1] + (n[3] ? '<span class="cnt">' + n[3] + '</span>' : '') + '</a>').join('') + '</aside><main>' + body + '</main></div>';
  }
  function aDash() {
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i * 86400000); days.push({ key: d.toDateString(), label: (d.getMonth() + 1) + '/' + d.getDate(), sum: 0 }); }
    const ok = S.payments.filter((p) => p.status === '완료');
    ok.forEach((p) => { const k = new Date(p.at).toDateString(); const d = days.find((x) => x.key === k); if (d) d.sum += p.amount; });
    const week = days.reduce((a, d) => a + d.sum, 0);
    const wk = Date.now() - 7 * 86400000;
    const cons7 = S.consults.filter((s) => new Date(s.at) >= wk);
    const online = pub().filter((c) => c.status !== 'offline').length;
    const pending = S.counselors.filter((c) => !c.approved);
    // 막대 차트 (실제 렌더 SVG)
    const W = 560, H = 220, pad = 34, max = Math.max(50000, ...days.map((d) => d.sum)), bw = (W - pad * 2) / days.length;
    const nice = Math.ceil(max / 50000) * 50000;
    let bars = '';
    [0, 0.5, 1].forEach((g) => { const y = H - 28 - (H - 50) * g; bars += '<line x1="' + pad + '" x2="' + (W - 8) + '" y1="' + y + '" y2="' + y + '" stroke="#ebe8e0"/><text x="' + (pad - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#8a8d99">' + (nice * g / 10000) + '만</text>'; });
    days.forEach((d, i) => {
      const h = (H - 50) * d.sum / nice, x = pad + i * bw + bw * 0.22, w = bw * 0.56, y = H - 28 - h, last = i === days.length - 1;
      bars += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + Math.max(h, 1) + '" rx="5" fill="' + (last ? '#b8873a' : '#1f2547') + '"><title>' + d.label + ' ' + won(d.sum) + '원</title></rect>' +
        (d.sum ? '<text x="' + (x + w / 2) + '" y="' + (y - 6) + '" text-anchor="middle" font-size="11" fill="#464a5c">' + (d.sum / 10000).toFixed(d.sum % 10000 ? 1 : 0) + '만</text>' : '') +
        '<text x="' + (x + w / 2) + '" y="' + (H - 9) + '" text-anchor="middle" font-size="11" fill="#8a8d99">' + (last ? '오늘' : d.label) + '</text>';
    });
    const catCount = {}; CATS.forEach((k) => (catCount[k.k] = 0));
    cons7.forEach((s) => { const c = getC(s.cid); if (c) catCount[c.cats[0]] = (catCount[c.cats[0]] || 0) + 1; });
    const cmax = Math.max(1, ...Object.values(catCount));
    const recent = S.payments.slice().sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
    return '<div class="page-head"><div><h1>운영 대시보드</h1><p>최근 7일 기준 · 고객 결제와 상담이 생기면 바로 반영됩니다.</p></div></div>' +
      '<div class="kpis"><div class="kpi"><span>7일 결제액</span><b>' + won(week) + '원</b><em>환불 제외</em></div><div class="kpi"><span>7일 상담</span><b>' + cons7.length + '건</b><em>' + dur(cons7.reduce((a, s) => a + s.sec, 0)) + '</em></div>' +
      '<div class="kpi"><span>접속 중 상담사</span><b>' + online + ' / ' + pub().length + '</b><em>상담 가능 + 상담 중</em></div><div class="kpi"><span>입점 심사 대기</span><b style="color:' + (pending.length ? 'var(--danger)' : 'inherit') + '">' + pending.length + '명</b><em><a href="#/a/counselors?role=admin">심사하기 ›</a></em></div></div>' +
      '<div class="grid2"><div class="card"><div class="card-title"><h2>일별 결제액</h2><span class="small muted">최근 7일</span></div><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="최근 7일 일별 결제액 막대 차트">' + bars + '</svg></div>' +
      '<div class="card"><div class="card-title"><h2>분야별 상담 (7일)</h2><span class="badge nodot b-navy">대표 분야 기준</span></div><p class="small muted" style="margin:-4px 0 8px">상담 1건을 상담사의 대표 분야(첫 번째 분야) 하나에만 집계합니다. 합계 ' + cons7.length + '건</p>' + CATS.map((k) => '<div class="hbar"><span>' + k.k + '</span><div class="track"><div class="fill" style="width:' + (catCount[k.k] / cmax * 100) + '%"></div></div><span class="num r" style="text-align:right">' + catCount[k.k] + '건</span></div>').join('') + '</div></div>' +
      '<div class="section-title">최근 결제 <a href="#/a/payments?role=admin">전체 보기</a></div>' + payTable(recent, false);
  }
  function aCounselors() {
    const pending = S.counselors.filter((c) => !c.approved);
    const live = S.counselors.filter((c) => c.approved);
    return '<div class="page-head"><div><h1>상담사 관리</h1><p>승인한 상담사만 고객 앱에 노출됩니다. 노출을 끄면 목록에서 바로 사라져요.</p></div></div>' +
      '<div class="card"><div class="card-title"><h2>입점 심사 대기</h2><span class="badge b-warn">' + pending.length + '명</span></div>' +
      (pending.length ? pending.map((c) => '<div class="list-line" style="align-items:center;flex-wrap:wrap"><div class="row grow" style="min-width:220px">' + avatar(c, 44) + '<div><b>' + esc(c.name) + '</b> <span class="small muted">' + c.cats.join(' · ') + ' · 경력 ' + c.years + '년 · 신청 ' + when(c.appliedAt) + '</span><div class="small">' + esc(c.applyNote) + '</div><div class="small muted">' + esc(c.intro) + '</div></div></div>' +
        '<div class="row" style="gap:6px"><button class="btn btn-ghost btn-sm" data-act="a-reject" data-id="' + c.id + '">반려</button><button class="btn btn-ok btn-sm" data-act="a-approve" data-id="' + c.id + '">승인</button></div></div>').join('')
        : '<div class="empty" style="padding:16px"><b>심사 대기 중인 상담사가 없어요</b></div>') + '</div>' +
      '<div class="section-title">활동 중 상담사 ' + live.length + '명</div><div class="table-wrap"><table class="table"><thead><tr><th>상담사</th><th>분야</th><th class="r">30초 요금</th><th>상태</th><th class="r">평점</th><th class="r">상담</th><th>앱 노출</th></tr></thead><tbody>' +
      live.map((c) => '<tr><td data-label="상담사"><div class="row" style="gap:8px">' + avatar(c, 32) + '<b>' + esc(c.name) + '</b></div></td><td data-label="분야">' + c.cats.join(', ') + '</td><td data-label="30초 요금" class="r num">' + won(c.rate) + '</td><td data-label="상태">' + statusBadge(c.status) + '</td><td data-label="평점" class="r num">' + (c.rating ? c.rating.toFixed(1) : '-') + '</td><td data-label="상담" class="r num">' + won(c.consults) + '</td>' +
        '<td data-label="앱 노출"><label class="switch"><input type="checkbox" data-act="a-visible" data-id="' + c.id + '" ' + (c.visible ? 'checked' : '') + '><i></i></label></td></tr>').join('') + '</tbody></table></div>';
  }
  let payFilter = '전체';
  function payTable(list, actions) {
    if (!list.length) return '<div class="table-wrap"><div class="empty">' + I.empty + '<b>해당하는 결제가 없어요</b></div></div>';
    return '<div class="table-wrap"><table class="table"><thead><tr><th>결제번호</th><th>고객</th><th>일시</th><th>수단</th><th class="r">금액</th><th class="r">지급 코인</th><th>상태</th>' + (actions ? '<th></th>' : '') + '</tr></thead><tbody>' +
      list.map((p) => '<tr><td data-label="결제번호">' + p.id + '</td><td data-label="고객">' + esc(p.userName) + (p.user === 'me' ? ' <span class="badge nodot b-gold">시연 고객</span>' : '') + '</td><td data-label="일시">' + when(p.at) + '</td><td data-label="수단">' + esc(p.method) + '</td><td data-label="금액" class="r num"><b>' + won(p.amount) + '원</b></td><td data-label="지급 코인" class="r num">' + won(p.coins) + '</td>' +
        '<td data-label="상태">' + (p.status === '완료' ? '<span class="badge b-ok">결제 완료</span>' : '<span class="badge b-danger">환불</span>') + '</td>' +
        (actions ? '<td data-label="" class="r">' + (p.status === '완료' ? '<button class="btn btn-ghost btn-sm" data-act="a-refund" data-id="' + p.id + '">환불 처리</button>' : '') + '</td>' : '') + '</tr>').join('') + '</tbody></table></div>';
  }
  function aPayments() {
    const all = S.payments.slice().sort((a, b) => b.at.localeCompare(a.at));
    const list = payFilter === '전체' ? all : all.filter((p) => p.status === payFilter);
    const done = all.filter((p) => p.status === '완료');
    const sum = done.reduce((a, p) => a + p.amount, 0);
    const wk = Date.now() - 7 * 86400000;
    const sum7 = done.filter((p) => new Date(p.at) >= wk).reduce((a, p) => a + p.amount, 0);
    const byMethod = METHODS.map((m) => [m, done.filter((p) => p.method === m).length]);
    return '<div class="page-head"><div><h1>결제 내역</h1><p>코인 충전 결제 전체 ' + all.length + '건 · 누적 결제액 <b>' + won(sum) + '원</b> · 이 중 최근 7일 ' + won(sum7) + '원 (환불 제외)</p>' +
      '<p class="small muted" style="margin-top:4px">결제 수단 ' + byMethod.map((x) => esc(x[0]) + ' ' + x[1] + '건').join(' · ') + ' — 고객 충전 화면의 ' + METHODS.length + '가지 수단과 같습니다</p></div>' +
      '<div class="seg">' + ['전체', '완료', '환불'].map((f) => '<button data-act="pay-filter" data-f="' + f + '" class="' + (payFilter === f ? 'on' : '') + '">' + f + '</button>').join('') + '</div></div>' + payTable(list, true);
  }
  function aSettlements() {
    const list = S.settlements.slice().sort((a, b) => b.at.localeCompare(a.at)); // 신청일 최신순
    const wait = list.filter((s) => s.status === '대기').reduce((a, s) => a + s.amount, 0);
    return '<div class="page-head"><div><h1>정산 관리</h1><p>상담사가 신청한 정산을 확인하고 지급 처리합니다. 신청일 최신순 · 지급 대기 합계 <b>' + won(wait) + '원</b></p></div></div>' +
      '<div class="table-wrap">' + (list.length ? '<table class="table"><thead><tr><th>번호</th><th>상담사</th><th>신청일</th><th class="r">금액</th><th>상태</th><th></th></tr></thead><tbody>' +
        list.map((s) => { const c = getC(s.cid); return '<tr><td data-label="번호">' + s.id + '</td><td data-label="상담사"><div class="row" style="gap:8px">' + avatar(c, 28) + esc(c.name) + '</div></td><td data-label="신청일">' + when(s.at) + '</td><td data-label="금액" class="r num"><b>' + won(s.amount) + '원</b></td><td data-label="상태">' + (s.status === '대기' ? '<span class="badge b-warn">지급 대기</span>' : '<span class="badge b-ok">지급 완료</span>') + '</td><td data-label="" class="r">' + (s.status === '대기' ? '<button class="btn btn-ok btn-sm" data-act="a-pay-settle" data-id="' + s.id + '">지급 완료 처리</button>' : '') + '</td></tr>'; }).join('') + '</tbody></table>'
        : '<div class="empty"><b>정산 신청이 없어요</b></div>') + '</div>';
  }

  /* ───────── 이벤트 ───────── */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act, id = el.dataset.id;
    if (act === 'modal-bg') { if (e.target === el) closeModal(); return; }
    if (['kw', 'only-online', 'sort', 'method', 'fast', 'a-visible'].includes(act)) return; // change 이벤트에서 처리
    e.preventDefault();
    if (act === 'close') return closeModal();
    if (act === 'reset') {
      return modal('<h3>데모 초기화</h3><p>충전·상담·후기·승인 등 지금까지 바꾼 내용을 모두 지우고 처음 상태로 되돌립니다.</p><div class="actions"><button class="btn btn-ghost" data-act="close">취소</button><button class="btn btn-danger" data-act="reset-go">초기화</button></div>');
    }
    if (act === 'reset-go') {
      if (CALL) { clearInterval(CALL.timer); clearTimeout(CALL.conn); CALL = null; }
      S = clone(window.SEED); payFilter = '전체'; pick = { pkg: 1, method: METHODS[0] }; save(); closeModal(); render(); return toast('처음 상태로 되돌렸어요');
    }
    if (act === 'fav') {
      e.stopPropagation();
      const f = S.me.favorites, i = f.indexOf(id);
      if (i >= 0) f.splice(i, 1); else f.push(id);
      save(); render(); return toast(i >= 0 ? '찜을 해제했어요' : '찜한 상담사에 추가했어요');
    }
    if (act === 'notify') {
      const n = S.me.notify, i = n.indexOf(id);
      if (i >= 0) n.splice(i, 1); else n.push(id);
      save(); render(); return toast(i >= 0 ? '접속 알림을 취소했어요' : '상담사가 접속하면 알려 드릴게요');
    }
    if (act === 'clear-filter') { S.ui.onlyOnline = false; S.ui.q = ''; S.ui.sort = 'rec'; save(); location.hash = '#/c/list?role=customer'; render(); return; }
    if (act === 'call-ask') return callAsk(id);
    if (act === 'call-start') return startCall(id);
    if (act === 'call-end') { endCall(''); render(); return; }
    if (act === 'rate') {
      const n = +el.dataset.n, form = el.closest('form');
      form.rating.value = n;
      form.querySelectorAll('[data-act="rate"]').forEach((b) => b.classList.toggle('on', +b.dataset.n <= n));
      return;
    }
    if (act === 'pkg') { pick.pkg = +el.dataset.i; render(); return; }
    if (act === 'pay') return payConfirm();
    if (act === 'pay-go') return payGo();
    if (act === 'p-status') {
      const c = me();
      if (c.status === 'busy') return toast('통화 중에는 상태를 바꿀 수 없어요');
      if (c.status === el.dataset.s) return;
      c.status = el.dataset.s;
      (S.statusLog = S.statusLog || []).push({ cid: c.id, at: new Date().toISOString(), to: c.status, by: '상담사' });
      save(); render();
      return toast(c.status === 'online' ? '상담 가능으로 바뀌었어요 · 고객 앱에 노출됩니다' : '부재로 바뀌었어요');
    }
    if (act === 'settle') {
      const c = me(), ea = earnings(c);
      if (ea.available < 10000) return;
      S.settlements.push({ id: 'ST-' + (Math.max(1200, ...S.settlements.map((x) => +x.id.slice(3))) + 1), cid: c.id, amount: ea.available, at: new Date().toISOString(), status: '대기' });
      save(); render(); return toast(won(ea.available) + '원 정산을 신청했어요');
    }
    if (act === 'a-approve' || act === 'a-reject') {
      const c = getC(id);
      if (act === 'a-approve') { c.approved = true; c.visible = true; c.status = 'online'; save(); render(); return toast(c.name + ' 상담사를 승인했어요 · 고객 앱에 노출됩니다'); }
      S.counselors = S.counselors.filter((x) => x.id !== id); save(); render(); return toast(c.name + ' 상담사 신청을 반려했어요');
    }
    if (act === 'a-refund') {
      const p = S.payments.find((x) => x.id === id);
      return modal('<h3>환불 처리</h3><p><b>' + esc(p.userName) + '</b> 고객의 ' + won(p.amount) + '원 결제(' + p.id + ')를 환불합니다. 지급된 ' + won(p.coins) + '코인이 회수됩니다.</p><div class="actions"><button class="btn btn-ghost" data-act="close">취소</button><button class="btn btn-danger" data-act="a-refund-go" data-id="' + id + '">환불</button></div>');
    }
    if (act === 'a-refund-go') {
      const p = S.payments.find((x) => x.id === id);
      p.status = '환불';
      if (p.user === 'me') { S.me.coins = Math.max(0, S.me.coins - p.coins); S.coinLog.push({ at: new Date().toISOString(), type: 'use', amount: -p.coins, memo: '환불로 코인 회수 (' + p.id + ')' }); }
      save(); closeModal(); render(); return toast('환불 처리했어요');
    }
    if (act === 'pay-filter') { payFilter = el.dataset.f; render(); return; }
    if (act === 'a-pay-settle') {
      const s = S.settlements.find((x) => x.id === id); s.status = '지급 완료'; save(); render(); return toast(getC(s.cid).name + ' 상담사에게 ' + won(s.amount) + '원 지급 처리했어요');
    }
  });

  document.addEventListener('change', (e) => {
    const el = e.target, act = el.dataset.act;
    if (act === 'only-online') { S.ui.onlyOnline = el.checked; save(); stripQuery('online'); render(); }
    if (act === 'sort') { S.ui.sort = el.value; save(); stripQuery('sort'); render(); }
    if (act === 'method') { pick.method = el.value; }
    if (act === 'fast') { S.ui.fast = el.checked; save(); }
    if (act === 'a-visible') { const c = getC(el.dataset.id); c.visible = el.checked; save(); render(); toast(c.name + (c.visible ? ' 노출을 켰어요' : ' 노출을 껐어요 · 고객 앱에서 숨겨집니다')); }
  });
  let kwT;
  document.addEventListener('input', (e) => {
    if (e.target.dataset.act !== 'kw') return;
    clearTimeout(kwT);
    kwT = setTimeout(() => {
      S.ui.q = e.target.value; save(); render();
      const k = document.getElementById('kw'); if (k) { k.focus(); k.setSelectionRange(k.value.length, k.value.length); }
    }, 250);
  });
  function stripQuery(key) {
    const { parts, query } = parse(); delete query[key];
    history.replaceState(null, '', '#/' + parts.join('/') + '?' + new URLSearchParams(query).toString());
  }

  document.addEventListener('submit', (e) => {
    const f = e.target, type = f.dataset.form;
    if (!type) return;
    e.preventDefault();
    if (type === 'review') {
      const text = f.text.value.trim();
      if (text.length < 10) return toast('후기를 10자 이상 적어 주세요');
      const c = getC(f.dataset.cid), rating = +f.rating.value;
      S.reviews.push({ id: uid('r'), cid: c.id, user: S.me.masked, rating, text, at: new Date().toISOString(), reply: '', mine: true, consultId: f.dataset.consult });
      c.rating = Math.round(((c.rating * c.reviews + rating) / (c.reviews + 1)) * 100) / 100;
      c.reviews += 1;
      save(); render(); return toast('후기를 등록했어요');
    }
    if (type === 'reply') {
      const r = S.reviews.find((x) => x.id === f.dataset.id);
      r.reply = f.reply.value.trim(); if (!r.reply) return;
      save(); render(); return toast('답글을 남겼어요 · 고객 앱에 표시됩니다');
    }
    if (type === 'profile') {
      const c = me(), cats = [...f.querySelectorAll('input[name="cats"]:checked')].map((x) => x.value);
      if (!cats.length) return toast('상담 분야를 하나 이상 골라 주세요');
      const v = (n) => f.elements.namedItem(n).value.trim();
      c.name = v('name') || c.name; c.cats = cats; c.rate = +v('rate');
      c.tags = v('tags').split(',').map((t) => t.trim()).filter(Boolean).slice(0, 6);
      c.hours = v('hours'); c.intro = v('intro');
      save(); render(); return toast('저장했어요 · 고객 앱에 반영되었습니다');
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  render();
})();
