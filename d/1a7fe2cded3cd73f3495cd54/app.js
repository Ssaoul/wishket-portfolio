/* 디지털 악보 출판사 연동 — 제안용 시안 (순수 JS, 외부 요청 없음) */
(function () {
  'use strict';

  var KEY = 'sheet-pub-sync-demo';
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var S = load();
  function freshUi() { return { shopQ: '', shopInst: '', shopPub: '', prodQ: '', prodSt: 'all', prodPub: 'nwe', prodInst: '', prodDays: 0, prodPage: 1, prodSize: 10, sel: {}, ordPub: 'all', flash: null }; }
  var ui = freshUi();
  var lastPath = null;

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s && s.ver === window.SEED.ver) return s;
    } catch (e) { /* 손상된 저장값은 시드로 */ }
    return clone(window.SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  /* ---------- helpers ---------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v) { return Number(v).toLocaleString('ko-KR'); }
  function won(v) { return n(v) + '원'; }
  function pub(id) { return S.publishers.find(function (p) { return p.id === id; }); }
  function prod(id) { return S.products.find(function (p) { return p.id === id; }); }
  function krwOf(fx, rate) { return Math.round(fx * rate / 100) * 100; }
  function price(p) { return krwOf(p.fx, pub(p.pub).rate); }
  function sym(cur) { return { USD: '$', EUR: '€', GBP: '£' }[cur] || ''; }
  function fx(v, cur) { return sym(cur) + Number(v).toFixed(2); }
  function mapOf(inst) { return S.mapping.find(function (m) { return m.inst === inst; }); }
  function catName(code) { var c = S.c24cats.find(function (x) { return x.code === code; }); return c ? c.name : ''; }
  function today() { var d = new Date(Date.UTC(2026, 11, 3 + S.day)); return d.toISOString().slice(0, 10); }
  function now() { var t = new Date(); return today() + ' ' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0'); }
  function hash(str) { var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0; return Math.abs(h); }

  var I = {
    sync: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
    won: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6l4 12 4-10 4 10 4-12M2 11h20M2 14h20"/></svg>',
    tag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 2h14v20l-3-2-2 2-2-2-2 2-2-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/></svg>',
    chat: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    down: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>',
    user: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>',
    music: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    info: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
    back: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    box: '<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/></svg>'
  };

  /* ---------- 표지·미리보기 (SVG 직접 렌더 — 외부 이미지 없음) ---------- */
  var PAL = [['#24466b', '#e8eef5'], ['#5b3a52', '#f3e9ef'], ['#2f5e4e', '#e5f0eb'], ['#6b4a24', '#f5ecdf'], ['#3b3f6b', '#e9eaf5'], ['#7a2f2f', '#f6e6e3']];
  function wrapText(t, max) {
    var words = t.split(' '), lines = [], cur = '';
    words.forEach(function (w) { if ((cur + ' ' + w).trim().length > max && cur) { lines.push(cur); cur = w; } else cur = (cur + ' ' + w).trim(); });
    if (cur) lines.push(cur);
    return lines.slice(0, 4);
  }
  function cover(p) {
    var pl = PAL[hash(p.pub + p.inst) % PAL.length], pb = pub(p.pub);
    var lines = wrapText(p.orig, 16);
    var tl = lines.map(function (l, i) { return '<text x="20" y="' + (118 + i * 24) + '" font-size="19" font-weight="700" fill="' + pl[0] + '">' + esc(l) + '</text>'; }).join('');
    var staff = '';
    for (var i = 0; i < 5; i++) staff += '<line x1="20" x2="220" y1="' + (232 + i * 6) + '" y2="' + (232 + i * 6) + '" stroke="' + pl[0] + '" stroke-opacity=".35"/>';
    return '<svg viewBox="0 0 240 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + esc(p.orig) + ' 표지">' +
      '<rect width="240" height="320" fill="' + pl[1] + '"/><rect x="0" y="0" width="240" height="64" fill="' + pl[0] + '"/>' +
      '<text x="20" y="28" font-size="10" letter-spacing="2" fill="#fff" fill-opacity=".75">' + esc(pb.name) + '</text>' +
      '<text x="20" y="48" font-size="12" font-weight="600" fill="#fff">' + esc(p.inst) + '</text>' +
      '<line x1="20" x2="60" y1="90" y2="90" stroke="' + pl[0] + '" stroke-width="2"/>' + tl +
      '<text x="20" y="' + (128 + lines.length * 24) + '" font-size="12" fill="' + pl[0] + '" fill-opacity=".8">' + esc(p.composer) + (p.arranger ? ' / 편곡 ' + esc(p.arranger) : '') + '</text>' +
      staff + '<text x="20" y="300" font-size="10" fill="' + pl[0] + '" fill-opacity=".6">' + esc(p.level) + ' · ' + p.pages + '쪽 · PDF</text></svg>';
  }
  function preview(p, page) {
    var h = hash(p.id + page), out = '', y0 = 70;
    out += '<text x="150" y="36" text-anchor="middle" font-size="13" font-weight="700" fill="#222">' + esc(page === 1 ? p.orig : '') + '</text>';
    if (page === 1) out += '<text x="280" y="54" text-anchor="end" font-size="8" fill="#555">' + esc(p.composer) + '</text>';
    for (var s = 0; s < 5; s++) {
      var y = y0 + s * 66;
      for (var l = 0; l < 5; l++) out += '<line x1="20" x2="280" y1="' + (y + l * 6) + '" y2="' + (y + l * 6) + '" stroke="#333" stroke-width=".6"/>';
      out += '<line x1="20" x2="20" y1="' + y + '" y2="' + (y + 24) + '" stroke="#333"/><line x1="280" x2="280" y1="' + y + '" y2="' + (y + 24) + '" stroke="#333"/>';
      for (var m = 1; m < 4; m++) out += '<line x1="' + (20 + m * 65) + '" x2="' + (20 + m * 65) + '" y1="' + y + '" y2="' + (y + 24) + '" stroke="#333" stroke-width=".7"/>';
      for (var k = 0; k < 16; k++) {
        h = (h * 1103515245 + 12345) & 0x7fffffff;
        var nx = 34 + k * 15.5 + (k % 4 === 0 ? 2 : 0), ny = y - 6 + (h % 11) * 3;
        var filled = (h >> 4) % 5 !== 0;
        out += '<ellipse cx="' + nx + '" cy="' + ny + '" rx="3.6" ry="2.6" transform="rotate(-20 ' + nx + ' ' + ny + ')" fill="' + (filled ? '#222' : '#fff') + '" stroke="#222" stroke-width=".9"/>';
        out += ny > y + 12 ? '<line x1="' + (nx + 3.3) + '" x2="' + (nx + 3.3) + '" y1="' + ny + '" y2="' + (ny - 18) + '" stroke="#222" stroke-width=".8"/>' : '<line x1="' + (nx - 3.3) + '" x2="' + (nx - 3.3) + '" y1="' + ny + '" y2="' + (ny + 18) + '" stroke="#222" stroke-width=".8"/>';
      }
    }
    return '<svg viewBox="0 0 300 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="미리보기 ' + page + '쪽">' +
      '<rect width="300" height="420" fill="#fff"/>' + out +
      '<text x="150" y="250" text-anchor="middle" font-size="34" font-weight="800" fill="#a87a32" fill-opacity=".22" transform="rotate(-30 150 230)">미리보기</text>' +
      '<text x="150" y="408" text-anchor="middle" font-size="8" fill="#888">' + page + ' / ' + p.pages + '</text></svg>';
  }

  // 고객 화면 썸네일 — 단색 표지 대신 실제 미리보기 첫 장을 그대로 쓴다
  function thumb(p) {
    return '<div class="thumb">' + preview(p, 1).replace('<svg ', '<svg preserveAspectRatio="xMidYMin slice" ') + '<span class="thumb-tag">' + esc(p.inst) + '</span></div>';
  }

  /* ---------- 공통 UI ---------- */
  function badgeStatus(st) {
    return {
      on: '<span class="badge b-ok b-dot">판매중</span>',
      wait: '<span class="badge b-info b-dot">등록 대기</span>',
      hold: '<span class="badge b-warn b-dot">분류 미지정</span>',
      off: '<span class="badge b-dot">판매 종료</span>'
    }[st];
  }
  // 주문 상태 + 다운로드 횟수를 함께 본다 — 횟수를 다 쓰면 어느 화면에서든 '횟수 소진'
  function orderState(o) { return o.status === 'ready' && o.dl >= S.dlMax ? 'spent' : o.status; }
  function badgeOrder(o) {
    return {
      processing: '<span class="badge b-info"><span class="spin"></span>출판사 주문 처리중</span>',
      ready: '<span class="badge b-ok b-dot">다운로드 가능</span>',
      spent: '<span class="badge b-warn b-dot">횟수 소진</span>',
      error: '<span class="badge b-bad b-dot">출판사 주문 실패</span>'
    }[orderState(o)];
  }
  // 오늘 피드에 들어 있지만 아직 카페24에 반영 전인 변경
  function pendingOf(p) {
    var f = S.feed;
    if (!f || f.applied || p.pub !== 'nwe') return null;
    if (f.removes.indexOf(p.id) >= 0) return { kind: 'off', text: '판매 종료 예정 · 반영 전' };
    var pc = f.prices.find(function (x) { return x.id === p.id; });
    if (pc) return { kind: 'price', text: '가격 변경 예정 ' + fx(p.fx, pub(p.pub).cur) + ' → ' + fx(pc.to, pub(p.pub).cur) + ' · 반영 전' };
    return null;
  }
  function pendingTag(p) {
    var pd = pendingOf(p);
    return pd ? '<a class="badge b-pend" href="#/admin/sync" title="동기화 현황에서 「변경분 카페24에 반영」을 누르면 적용됩니다">' + esc(pd.text) + '</a>' : '';
  }
  function empty(title, sub) { return '<div class="empty">' + I.box + '<b>' + esc(title) + '</b>' + esc(sub || '') + '</div>'; }

  var tmr;
  function toast(msg) {
    var t = $('#toast');
    t.innerHTML = I.check + '<span>' + esc(msg) + '</span>';
    t.classList.add('show');
    clearTimeout(tmr);
    tmr = setTimeout(function () { t.classList.remove('show'); }, 2800);
  }
  function openModal(html) { var m = $('#modal'); m.innerHTML = '<div class="sheet" role="dialog" aria-modal="true">' + html + '</div>'; m.hidden = false; }
  function closeModal() { var m = $('#modal'); m.hidden = true; m.innerHTML = ''; }

  /* ---------- 라우터 ---------- */
  function parse() {
    var h = location.hash.slice(1) || '/';
    var i = h.indexOf('?');
    var path = i >= 0 ? h.slice(0, i) : h;
    return { path: path, q: new URLSearchParams(i >= 0 ? h.slice(i + 1) : ''), parts: path.split('/').filter(Boolean) };
  }

  var ADMIN_NAV = [
    ['#/admin/sync', '동기화 현황', I.sync, true],
    ['#/admin/products', '상품 연동', I.list, true],
    ['#/admin/pricing', '환산값 관리', I.won, true],
    ['#/admin/mapping', '분류·브랜드 매핑', I.tag, true],
    ['sep'],
    ['#/admin/orders', '판매내역·다운로드', I.receipt, false],
    ['#/admin/progress', '주간 진행 공유', I.chat, false]
  ];
  var CUST_NAV = [['#/shop', '악보 찾기', I.search], ['#/mypage', '마이페이지', I.user]];

  function render() {
    var r = parse();
    var p0 = r.parts[0];
    var role = p0 === 'admin' ? 'admin' : (p0 === 'shop' || p0 === 'mypage' || p0 === 'order') ? 'customer' : (r.q.get('role') || S.role);
    if (role !== S.role) { S.role = role; save(); }

    document.querySelectorAll('.roles a').forEach(function (a) { a.classList.toggle('on', a.dataset.role === role && p0 !== undefined); });
    var nav = $('#subnav');
    if (!p0) nav.innerHTML = '';
    else if (role === 'admin') {
      nav.innerHTML = ADMIN_NAV.map(function (x) {
        if (x[0] === 'sep') return '<span class="sep"></span>';
        var on = location.hash.indexOf(x[0]) === 0;
        return '<a href="' + x[0] + '" class="' + (on ? 'on' : '') + '">' + x[2] + x[1] + (x[3] ? ' <span class="tag-new">추가</span>' : '') + '</a>';
      }).join('');
    } else {
      nav.innerHTML = CUST_NAV.map(function (x) {
        var on = location.hash.indexOf(x[0]) === 0;
        return '<a href="' + x[0] + '" class="' + (on ? 'on' : '') + '">' + x[2] + x[1] + '</a>';
      }).join('');
    }

    var app = $('#app'), html;
    app.className = 'wrap';
    try {
      if (!p0) html = vHome();
      else if (p0 === 'admin') {
        var sec = r.parts[1] || 'sync';
        html = adminFrame(
          sec === 'sync' ? vSync() :
          sec === 'products' ? (r.parts[2] ? vProduct(r.parts[2]) : vProducts()) :
          sec === 'pricing' ? vPricing() :
          sec === 'mapping' ? vMapping() :
          sec === 'orders' ? vOrders() :
          sec === 'progress' ? vProgress() : vSync());
      } else if (p0 === 'shop') {
        html = r.parts[1] ? vShopItem(r.parts[1]) : vShop();
      } else if (p0 === 'order') {
        app.className = 'wrap narrow';
        html = vOrderDone(r.parts[1]);
      } else if (p0 === 'mypage') {
        app.className = 'wrap narrow';
        html = vMypage(r.q.get('tab') || 'digital');
      } else html = vHome();
    } catch (e) {
      html = '<div class="card">' + empty('화면을 표시하지 못했습니다', '데모 초기화를 눌러 주세요.') + '</div>';
      console.error(e);
    }
    app.innerHTML = html;
    if (lastPath !== r.path) { window.scrollTo(0, 0); lastPath = r.path; }
    afterRender(r);
  }

  function adminFrame(inner) {
    return '<div class="legacy-note">' + I.info + '<span>기존 외부 관리자페이지에 <b>노르트빈트 에디션</b> 메뉴가 추가된 모습입니다. 새 대시보드가 아니라, 지금 쓰시는 화면에 <b>「추가」</b> 표시된 메뉴만 붙습니다.</span></div>' + inner;
  }

  /* ---------- 홈: 시연 가이드 + 요구사항 대응표 ---------- */
  var REQS = [
    ['출판사 카탈로그 수신 · 상품 정보, 가격, 샘플/미리보기를 받습니다.', '#/admin/sync', '동기화 현황 › 오늘 받은 카탈로그'],
    ['카페24 Admin API로 상품 자동 등록 · 대량 상품을 API로 등록해 엑셀 수동 업로드 1,000개 한도 문제를 해결합니다.', '#/admin/sync', '동기화 현황 › 초기 대량 등록'],
    ['검색에 필요한 정보(출판사, 작곡가, 편곡자, 편성, 원어 제목 등)를 상품 요약/간략설명에 함께 넣습니다.', '#/admin/products/nwe-01', '상품 연동 › 상품 상세 › 카페24로 보내는 내용'],
    ['전체 상품을 매일 다시 확인하지 않고 변경분(신규·삭제·가격 변경)만 골라 갱신합니다(카페24 API 호출 한도 고려).', '#/admin/sync', '동기화 현황 › 변경분 반영 · 호출량'],
    ['주문이 생기면 출판사 측 주문을 처리하고 고객에게 다운로드 파일을 제공합니다.', '#/admin/orders', '판매내역·다운로드'],
    ['고객은 결제 후 마이페이지 > 디지털악보(또는 주문내역)에서 바로 다운로드합니다.', '#/order/O-1203-0007?role=customer', '고객 › 결제 완료 › 바로 받기 · 마이페이지 › 디지털악보 · 주문내역'],
    ['원화 판매가 = 외화 정가 × 출판사(통화)별 고정 환산값, 백원 단위 반올림 · 관리자 화면에서 직접 수정', '#/admin/pricing', '환산값 관리'],
    ['현재 사용 중인 외부 관리자페이지(판매내역/다운로드 관리)에 신규 출판사 기능을 추가합니다.', '#/admin/orders', '판매내역·다운로드 › 출판사 필터'],
    ['상품분류·브랜드 매핑 방식: 분류 지정은 클라이언트와 함께 정합니다.', '#/admin/mapping', '분류·브랜드 매핑'],
    ['진행 상황을 먼저 공유하는 방식과 주기, 범위 변경이 생길 때 알리는 방식을 제안해 주세요.', '#/admin/progress', '주간 진행 공유']
  ];

  function vHome() {
    var np = pub('nwe');
    return '' +
      '<section class="card hero">' +
        '<div><span class="eyebrow">카페24 악보 쇼핑몰 · 해외 출판사 1곳 연동</span>' +
        '<h1>신규 출판사 악보 10만 건을<br>지금 쓰는 방식 그대로 팔 수 있게</h1>' +
        '<p>출판사 카탈로그를 받아 카페24에 자동 등록하고, 매일 바뀐 것만 골라 갱신하고, 고객은 결제 후 마이페이지에서 바로 내려받습니다. 아래 순서대로 눌러 보시면 각 단계가 서로 이어져 저장되는 것을 확인하실 수 있습니다.</p>' +
        '<div class="row" style="margin-top:18px"><a class="btn btn-lg" href="#/admin/sync">운영자 화면 열기</a><a class="btn btn-line btn-lg" href="#/shop">고객 쇼핑몰 열기</a></div></div>' +
        '<div class="hero-flow">' +
          '<div><i>1</i>출판사 카탈로그 수신 <span class="muted small">— 매일 아침</span></div>' +
          '<div><i>2</i>바뀐 것만 골라 카페24 등록·갱신</div>' +
          '<div><i>3</i>환산값으로 원화 판매가 계산</div>' +
          '<div><i>4</i>결제 → 출판사 주문 → 마이페이지 다운로드</div>' +
          '<div><i>5</i>기존 관리자페이지에서 판매·다운로드 관리</div>' +
        '</div>' +
      '</section>' +

      '<div class="grid g-side" style="margin-top:16px">' +
      '<section class="card"><div class="card-h"><div><h2>시연 가이드</h2><p>이렇게 눌러 보세요. 바꾼 내용은 이 브라우저에 저장됩니다.</p></div></div>' +
      '<ol class="steps">' +
        '<li><div><b>오늘 바뀐 상품을 카페24에 반영</b><span>동기화 현황 › 「변경분 카페24에 반영」 — 신규 3·판매 종료 1·가격 변경 2건만 처리</span></div><a class="btn btn-sm btn-line" href="#/admin/sync">열기</a></li>' +
        '<li><div><b>환산값을 바꿔 판매가 일괄 변경</b><span>환산값 관리 › EUR 1,600 → 1,650 입력 · 바뀔 가격 미리 확인 후 저장</span></div><a class="btn btn-sm btn-line" href="#/admin/pricing">열기</a></li>' +
        '<li><div><b>분류가 안 정해진 편성 지정</b><span>분류·브랜드 매핑 › 「관악 5중주」 분류 선택 → 보류 상품이 등록 대기로</span></div><a class="btn btn-sm btn-line" href="#/admin/mapping">열기</a></li>' +
        '<li><div><b>고객으로 악보 사고 바로 내려받기</b><span>작곡가·편성으로 검색 › 구매 › 결제 완료 화면에서 바로 PDF 받기 › 마이페이지</span></div><a class="btn btn-sm btn-line" href="#/shop">열기</a></li>' +
        '<li><div><b>관리자페이지에서 방금 주문 확인</b><span>판매내역·다운로드 › 출판사 「노르트빈트 에디션」 필터 · 다운로드 횟수</span></div><a class="btn btn-sm btn-line" href="#/admin/orders">열기</a></li>' +
      '</ol></section>' +

      '<section class="card"><div class="card-h"><div><h2>이 시안이 가정한 것</h2><p>미팅에서 자료를 받은 뒤 확정합니다.</p></div></div>' +
      '<ul class="assume" style="padding-left:18px;margin:0">' +
        '<li>출판사 이름(「' + esc(np.name) + '」)과 상품은 모두 가상입니다. 실제 출판사 자료는 미팅 때 받습니다.</li>' +
        '<li>카탈로그 수신 방식(API 또는 파일 피드)은 출판사 자료를 보고 정합니다. 시안은 「매일 아침 변경 파일」 기준입니다.</li>' +
        '<li>카페24 하루 호출 예산 ' + n(S.apiBudget) + '회, 하루 등록 4,800건은 <b>가정값</b>입니다. 착수 첫 주에 실측해 기간을 다시 알려 드립니다.</li>' +
        '<li>관리자 화면은 기존 외부 관리자페이지에 「무엇이 추가되는지」를 보여 드리는 용도입니다. 실제 구현은 인수인계 자료의 화면 구조에 맞춥니다.</li>' +
        '<li>다운로드 횟수 ' + S.dlMax + '회 제한은 예시 정책입니다.</li>' +
      '</ul></section></div>' +

      '<section class="card" style="margin-top:16px"><div class="card-h"><div><h2>요구사항 ↔ 화면 대응표</h2><p>발주 문구 그대로 옮기고, 그 요구가 어느 화면에서 보이는지 연결했습니다.</p></div></div>' +
      '<div class="tbl-wrap"><table class="tbl stackable"><thead><tr><th style="width:62%">발주 문구</th><th>확인할 화면</th></tr></thead><tbody>' +
      REQS.map(function (q) { return '<tr><td class="cell-title"><div class="quote">' + esc(q[0]) + '</div></td><td data-label="화면"><a href="' + q[1] + '">' + esc(q[2]) + ' →</a></td></tr>'; }).join('') +
      '</tbody></table></div></section>';
  }

  /* ---------- 관리자: 동기화 현황 ---------- */
  function counts(pid) {
    var c = { on: 0, wait: 0, hold: 0, off: 0 };
    S.products.forEach(function (p) { if (p.pub === pid) c[p.status]++; });
    return c;
  }
  function chartDaily(data) {
    // 사이드 카드 폭(약 400px)에 1:1에 가깝게 맞춘 viewBox — 축 글자가 실제로 12~13px로 보이게
    var W = 400, H = 230, pl = 44, pb = 30, pt = 26, max = 6000;
    var bw = (W - pl - 4) / data.length;
    var g = '';
    [0, 2000, 4000, 6000].forEach(function (t) {
      var y = H - pb - (t / max) * (H - pb - pt);
      g += '<line x1="' + pl + '" x2="' + (W - 2) + '" y1="' + y + '" y2="' + y + '" stroke="#e4dfd5"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" font-size="12" text-anchor="end" fill="#5c6474">' + (t ? n(t / 1000) + '천' : '0') + '</text>';
    });
    data.forEach(function (d, i) {
      var h = (d.v / max) * (H - pb - pt), x = pl + i * bw + bw * 0.16, w = bw * 0.68, y = H - pb - h;
      var last = i === data.length - 1;
      var mo = d.d.slice(0, 2), dd = String(Number(d.d.slice(3)));
      var lab = (i === 0 || mo !== data[i - 1].d.slice(0, 2)) ? Number(mo) + '/' + dd : dd;
      g += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + (last ? '#a87a32' : d.note ? '#b8873a' : '#24466b') + '"' + (d.note ? ' fill-opacity=".55"' : '') + '><title>' + d.d + ' · ' + n(d.v) + '건' + (d.note ? ' · ' + d.note : '') + '</title></rect>';
      g += '<text x="' + (x + w / 2) + '" y="' + (H - 10) + '" font-size="12" text-anchor="middle" fill="#5c6474">' + lab + '</text>';
      if (d.note) g += '<text x="' + (x + w / 2) + '" y="' + (y - 6) + '" font-size="12" text-anchor="middle" fill="#8a5a12" font-weight="700">' + esc(d.note) + '</text>';
      else if (last) g += '<text x="' + (x + w / 2) + '" y="' + (y - 6) + '" font-size="12" text-anchor="middle" fill="#a87a32" font-weight="700">' + n(d.v) + '</text>';
    });
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="일별 카페24 등록 건수">' + g + '</svg>';
  }

  function vSync() {
    var b = S.bulk, np = pub('nwe'), c = counts('nwe'), f = S.feed;
    var remain = b.total - b.done, perDay = Math.floor(S.apiBudget * 0.96 / b.callsPerItem);
    var days = Math.ceil(remain / perDay);
    var used = Math.min(S.apiUsed, S.apiBudget);
    var changes = f.adds.length + f.removes.length + f.prices.length;
    var rs = S.rateSync;
    var todayRuns = S.runs.filter(function (x) { return x.at.indexOf(today()) === 0; });
    var RES = { ok: '<span class="badge b-ok">성공</span>', warn: '<span class="badge b-warn">일부 재시도</span>', carry: '<span class="badge b-warn">중단·이월</span>', wait: '<span class="badge b-info">반영 대기</span>' };

    var feedRows = [];
    f.adds.forEach(function (a) {
      var mp = mapOf(a.inst);
      feedRows.push('<tr><td data-label="구분" class="change-type"><span class="badge b-ok">신규</span></td><td class="cell-title"><b>' + esc(a.orig) + '</b><span>' + esc(a.sku) + ' · ' + esc(a.composer) + ' · ' + esc(a.inst) + '</span></td><td data-label="처리">' + (mp && mp.code ? '카페24 상품 생성 · ' + won(krwOf(a.fx, np.rate)) : '<span class="badge b-warn">분류 미지정 → 보류</span>') + '</td></tr>');
    });
    f.removes.forEach(function (id) {
      var p = prod(id); if (!p) return;
      feedRows.push('<tr><td data-label="구분" class="change-type"><span class="badge">판매 종료</span></td><td class="cell-title"><b>' + esc(p.orig) + '</b><span>' + esc(p.sku) + ' · ' + esc(p.composer) + '</span></td><td data-label="처리">진열 안 함 (기존 구매자 다운로드는 유지)</td></tr>');
    });
    f.prices.forEach(function (ch) {
      var p = prod(ch.id); if (!p) return;
      var from = f.applied ? (p.prevFx || p.fx) : p.fx;
      feedRows.push('<tr><td data-label="구분" class="change-type"><span class="badge b-info">가격 변경</span></td><td class="cell-title"><b>' + esc(p.orig) + '</b><span>' + esc(p.sku) + ' · ' + esc(p.composer) + '</span></td><td data-label="처리" class="num">' + fx(from, 'EUR') + ' → ' + fx(ch.to, 'EUR') + ' · ' + won(krwOf(from, np.rate)) + ' → <b>' + won(krwOf(ch.to, np.rate)) + '</b></td></tr>');
    });

    return '' +
      '<div class="page-h"><div><span class="eyebrow">노르트빈트 에디션 · EUR</span><h1>동기화 현황</h1><p>오늘 날짜(시뮬레이션) <b>' + today() + '</b> · 매일 새벽 초기 등록 배치, 아침 6시 변경분 갱신</p></div>' +
      '<button class="btn btn-line" data-act="next-day" type="button">' + I.sync + ' 다음 날로 넘기기 (시뮬레이션)</button></div>' +

      '<div class="grid g4">' +
        '<div class="stat"><div class="k">출판사 카탈로그</div><div class="v">' + n(np.catalog) + '</div><div class="s">악보 단품 기준</div></div>' +
        '<div class="stat"><div class="k">카페24 등록 완료</div><div class="v">' + n(b.done) + '</div><div class="s">' + (b.done / b.total * 100).toFixed(1) + '% · 판매중 ' + n(b.done - b.off) + ' / 판매 종료 ' + n(b.off) + '</div></div>' +
        '<div class="stat"><div class="k">남은 등록</div><div class="v">' + n(remain) + '</div><div class="s">' + (remain ? '하루 ' + n(perDay) + '건 기준 약 ' + days + '일' : '초기 등록 완료') + '</div></div>' +
        '<div class="stat"><div class="k">오늘 카페24 호출</div><div class="v">' + n(used) + '<span class="muted small"> / ' + n(S.apiBudget) + '</span></div><div class="bar ' + (used / S.apiBudget > .9 ? 'accent' : '') + '" style="margin-top:8px"><i style="width:' + (used / S.apiBudget * 100) + '%"></i></div><div class="s">아래 기록의 오늘 실행 ' + todayRuns.length + '건 합계</div></div>' +
      '</div>' +

      '<div class="grid g-side" style="margin-top:16px">' +
      '<section class="card"><div class="card-h"><div><h2>오늘 받은 카탈로그 · 변경분</h2><p>' + esc(f.file) + ' · 수신 ' + esc(f.received) + '</p></div>' +
        (f.applied ? '<span class="badge b-ok">' + I.check + ' 반영 완료 ' + esc(f.appliedAt.slice(11)) + '</span>' : '<button class="btn btn-accent" data-act="apply-feed" type="button"' + (changes ? '' : ' disabled') + '>변경분 카페24에 반영</button>') + '</div>' +
        '<div class="price-calc" style="margin-bottom:14px">어제 받은 목록과 오늘 목록을 상품번호(SKU)·가격·판매 상태로 대조했습니다.<div class="eq">' + n(f.compared) + '건 대조 → 바뀐 것 ' + changes + '건만 카페24 호출</div><span class="muted small">전체를 다시 올리면 약 ' + n(f.compared) + '회 호출 · 변경분만 보내면 ' + changes + '~' + (changes * 2) + '회</span></div>' +
        (feedRows.length ? '<div class="tbl-wrap"><table class="tbl stackable"><thead><tr><th>구분</th><th>상품</th><th>카페24 처리</th></tr></thead><tbody>' + feedRows.join('') + '</tbody></table></div>' : empty('오늘은 바뀐 상품이 없습니다', '출판사 피드에 신규·판매 종료·가격 변경이 없을 때 이렇게 표시됩니다.')) +
      '</section>' +

      '<section class="card"><div class="card-h"><div><h2>초기 대량 등록</h2><p>엑셀 1,000개 한도 대신 API로 나눠 등록</p></div></div>' +
        '<div class="row" style="justify-content:space-between"><b class="num">' + n(b.done) + ' / ' + n(b.total) + '</b><span class="muted small">' + (b.done / b.total * 100).toFixed(1) + '%</span></div>' +
        '<div class="bar" style="margin:8px 0 14px"><i style="width:' + (b.done / b.total * 100) + '%"></i></div>' +
        chartDaily(b.daily) +
        '<div class="legend" style="margin:6px 0 8px"><span><i style="background:#24466b"></i>일별 등록</span><span><i style="background:#a87a32"></i>최근 실행</span><span><i style="background:#b8873a;opacity:.55"></i>중단·이월</span></div>' +
        (b.daily.some(function (d) { return d.note; }) ? '<p class="muted small" style="margin:0 0 14px">11/25는 카페24 정기 점검 시간과 겹쳐 3,600건에서 멈췄고, 남은 1,200건은 이후 배치로 넘겼습니다(아래 동기화 기록 「중단·이월」).</p>' : '') +
        (rs ? '<div class="price-calc" style="margin-bottom:12px"><b>환산값 변경 → 가격 갱신 진행</b> <span class="muted small">(' + esc(pub(rs.pub).name) + ')</span><div class="bar accent" style="margin:8px 0 4px"><i style="width:' + (rs.done / rs.total * 100) + '%"></i></div><span class="small num">' + n(rs.done) + ' / ' + n(rs.total) + '건 · 배치에서 등록보다 먼저 처리</span></div>' : '') +
        '<button class="btn btn-block" data-act="run-batch" type="button"' + ((S.batchDoneToday || (!remain && !rs)) ? ' disabled' : '') + '>' + (S.batchDoneToday ? '오늘 배치 실행 완료 — 다음 날로 넘겨 주세요' : (!remain && !rs) ? '초기 등록 완료' : '오늘 배치 실행 (남은 호출 예산 사용)') + '</button>' +
        '<p class="muted small" style="margin-top:10px">상품 1건 = 호출 약 ' + b.callsPerItem + '회(상품 생성 + 파일 연결 정보) 가정. 실패 건은 다음 배치에서 자동 재시도합니다.</p>' +
      '</section></div>' +

      '<section class="card" style="margin-top:16px"><div class="card-h"><div><h2>동기화 기록</h2><p>매 실행마다 처리 건수·호출 수·결과를 남겨 오류가 나면 어디서 멈췄는지 바로 보입니다.</p></div></div>' +
      '<div class="tbl-wrap"><table class="tbl stackable"><thead><tr><th>일시</th><th>작업</th><th class="r">신규</th><th class="r">판매 종료</th><th class="r">가격</th><th class="r">카페24 호출</th><th>결과</th><th>메모</th></tr></thead><tbody>' +
      S.runs.slice(0, 16).map(function (x, i) {
        var isToday = x.at.indexOf(today()) === 0;
        return '<tr class="' + (i === 0 && ui.flash === 'run' ? 'flash' : '') + (isToday ? ' today' : '') + '"><td class="cell-title"><b class="num">' + esc(x.at) + (isToday ? ' <span class="badge b-new">오늘</span>' : '') + '</b><span>' + esc(x.kind) + '</span></td><td data-label="작업">' + esc(x.kind) + '</td><td data-label="신규" class="r num">' + n(x.add) + '</td><td data-label="판매 종료" class="r num">' + n(x.del) + '</td><td data-label="가격" class="r num">' + n(x.price) + '</td><td data-label="호출" class="r num">' + n(x.calls) + '</td><td data-label="결과">' + (RES[x.result] || RES.ok) + '</td><td data-label="메모" class="small">' + esc(x.note) + '</td></tr>';
      }).join('') + '</tbody></table></div>' +
      '<p class="muted small" style="margin-top:8px">오늘 실행 호출 합계 <b class="num">' + n(todayRuns.reduce(function (s, x) { return s + x.calls; }, 0)) + '회</b> = 위 「오늘 카페24 호출」 값. 카탈로그 대조는 출판사 파일끼리 비교라 카페24 호출이 들지 않습니다.</p></section>';
  }

  function applyFeed() {
    var f = S.feed; if (f.applied) return;
    var calls = 0, added = 0, held = 0, removed = 0, priced = 0;
    f.adds.forEach(function (a) {
      var mp = mapOf(a.inst), ok = mp && mp.code;
      var p = clone(a);
      p.status = ok ? 'on' : 'hold';
      p.c24 = ok ? 'P0000N' + (100 + S.nextSeq++) : '';
      p.updated = today();
      S.products.unshift(p);
      if (ok) { calls += 2; added++; } else held++;
    });
    f.removes.forEach(function (id) { var p = prod(id); if (p) { p.status = 'off'; p.updated = today(); calls++; removed++; S.bulk.off++; } });
    f.prices.forEach(function (ch) { var p = prod(ch.id); if (p) { p.prevFx = p.fx; p.fx = ch.to; p.updated = today(); calls++; priced++; } });
    pub('nwe').catalog += f.adds.length - f.removes.length;
    f.applied = true; f.appliedAt = now();
    S.apiUsed += calls;
    S.runs.forEach(function (x) { if (x.result === 'wait' && x.at.indexOf(today()) === 0) { x.result = 'ok'; x.note = x.note.replace(/, 반영 대기.*$/, '') + ' → ' + f.appliedAt.slice(11) + ' 반영'; } });
    S.runs.unshift({ at: now(), kind: '변경분 갱신', add: added, del: removed, price: priced, calls: calls, result: held ? 'warn' : 'ok', note: '대조 ' + n(f.compared) + '건 → 변경 ' + (f.adds.length + f.removes.length + f.prices.length) + '건만 호출' + (held ? ' · 분류 미지정 ' + held + '건 보류' : '') });
    ui.flash = 'run';
    save(); render();
    toast('변경분 반영 완료 · 신규 ' + added + ' · 판매 종료 ' + removed + ' · 가격 ' + priced + (held ? ' · 보류 ' + held : ''));
  }

  function runBatch() {
    if (S.batchDoneToday) return;
    var b = S.bulk, budget = Math.max(0, S.apiBudget - S.apiUsed), calls = 0, priceDone = 0, added = 0;
    if (S.rateSync) {
      var rs = S.rateSync, k = Math.min(rs.total - rs.done, budget);
      rs.done += k; budget -= k; calls += k; priceDone = k;
      if (rs.done >= rs.total) S.rateSync = null;
    }
    var remain = b.total - b.done;
    added = Math.min(remain, Math.floor(budget / b.callsPerItem));
    b.done += added; calls += added * b.callsPerItem;
    var waits = 0;
    S.products.forEach(function (p) { if (p.status === 'wait') { p.status = 'on'; p.c24 = 'P0000N' + (100 + S.nextSeq++); p.updated = today(); waits++; } });
    b.daily.push({ d: today().slice(5), v: added });
    b.daily = b.daily.slice(-10);
    S.apiUsed += calls;
    S.batchDoneToday = true;
    S.runs.unshift({ at: now(), kind: '초기 등록 배치', add: added, del: 0, price: priceDone, calls: calls, result: 'ok', note: '누적 ' + n(b.done) + ' / ' + n(b.total) + (waits ? ' · 등록 대기 ' + waits + '건 포함' : '') + (priceDone ? ' · 환산값 가격 갱신 ' + n(priceDone) + '건 우선' : '') });
    ui.flash = 'run';
    save(); render();
    toast('배치 완료 · 등록 ' + n(added) + '건' + (priceDone ? ' · 가격 갱신 ' + n(priceDone) + '건' : ''));
  }

  function nextDay() {
    S.day++;
    S.apiUsed = 0;
    S.batchDoneToday = false;
    var d = today().replace(/-/g, '');
    var adds = [], h = hash(d);
    for (var i = 0; i < 2 && S.pool.length; i++) {
      var src = S.pool.shift();
      var id = 'nwe-' + S.nextSeq++;
      adds.push(Object.assign({ id: id, pub: 'nwe', sku: 'NW-20' + (1100 + S.nextSeq * 7) }, src));
    }
    var onList = S.products.filter(function (p) { return p.pub === 'nwe' && p.status === 'on'; });
    var removes = onList.length > 4 ? [onList[h % onList.length].id] : [];
    var prices = [];
    var cand = onList.filter(function (p) { return removes.indexOf(p.id) < 0; });
    if (cand.length) {
      var p = cand[(h >> 3) % cand.length];
      prices.push({ id: p.id, to: Math.round((p.fx + 0.3 + (h % 4) * 0.2) * 100) / 100 });
    }
    S.feed = { file: 'nwe_delta_' + d + '.xml', received: today() + ' 06:10', compared: pub('nwe').catalog, applied: false, adds: adds, removes: removes, prices: prices };
    var chg = adds.length + removes.length + prices.length;
    S.runs.unshift({ at: today() + ' 06:10', kind: '카탈로그 수신·대조', add: 0, del: 0, price: 0, calls: 0, result: 'wait', note: S.feed.file + ' 수신 · ' + n(S.feed.compared) + '건 대조 → 변경 ' + chg + '건 발견, 반영 대기 (대조는 카페24 호출 없음)' });
    save(); render();
    toast(today() + ' 피드 수신 · 변경 ' + (adds.length + removes.length + prices.length) + '건');
  }

  /* ---------- 관리자: 상품 ---------- */
  function filteredProducts() {
    var q = ui.prodQ.trim().toLowerCase();
    var since = ui.prodDays ? new Date(Date.parse(today()) - (ui.prodDays - 1) * 864e5).toISOString().slice(0, 10) : '';
    return S.products.filter(function (p) {
      if (ui.prodPub !== 'all' && p.pub !== ui.prodPub) return false;
      if (ui.prodSt !== 'all' && p.status !== ui.prodSt) return false;
      if (ui.prodInst && p.inst !== ui.prodInst) return false;
      if (since && p.updated < since) return false;
      if (!q) return true;
      return [p.title, p.orig, p.composer, p.arranger, p.inst, p.sku].join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }
  // 실제 카탈로그 규모의 상태별 건수 (표본이 아니라 운영 기준 숫자)
  function catalogCounts(pid) {
    if (pid === 'all') {
      return S.publishers.reduce(function (a, pb) { var c = catalogCounts(pb.id); Object.keys(a).forEach(function (k) { a[k] += c[k]; }); return a; }, { all: 0, on: 0, wait: 0, hold: 0, off: 0 });
    }
    var pb = pub(pid);
    if (pid !== 'nwe') return { all: pb.catalog, on: pb.catalog, wait: 0, hold: 0, off: 0 };
    var b = S.bulk;
    var hold = S.mapping.reduce(function (s, m) { return s + (m.code ? 0 : m.count); }, 0);
    return { all: pb.catalog, on: b.done - b.off, wait: Math.max(0, pb.catalog - b.done - hold), hold: hold, off: b.off };
  }
  function productRows() {
    var list = filteredProducts();
    var cc = catalogCounts(ui.prodPub)[ui.prodSt];
    var scaleNote = (ui.prodQ.trim() || ui.prodInst || ui.prodDays) ?
      '실서비스에서는 같은 조건으로 전체 ' + n(catalogCounts(ui.prodPub).all) + '건에서 찾습니다' :
      '이 조건의 실제 상품 <b class="num">' + n(cc) + '건</b> · 시안에는 그중 표본만 담았습니다';
    if (!list.length) return '<div class="card">' + empty('조건에 맞는 상품이 없습니다', '검색어나 상태·편성·변경일 필터를 바꿔 보세요.') + '</div>';
    var size = ui.prodSize, pages = Math.max(1, Math.ceil(list.length / size));
    if (ui.prodPage > pages) ui.prodPage = pages;
    var from = (ui.prodPage - 1) * size, page = list.slice(from, from + size);
    var selIds = Object.keys(ui.sel).filter(function (k) { return ui.sel[k]; });
    var allOn = page.length && page.every(function (p) { return ui.sel[p.id]; });
    var pager = '<div class="pager"><span class="muted small num">' + n(from + 1) + '–' + n(from + page.length) + ' / 표본 ' + n(list.length) + '건</span><div class="row">' +
      '<button class="btn btn-sm btn-ghost" type="button" data-act="prod-page" data-v="' + (ui.prodPage - 1) + '"' + (ui.prodPage <= 1 ? ' disabled' : '') + ' aria-label="이전 페이지">' + I.back + '</button>' +
      Array.from({ length: pages }, function (_, i) { return '<button class="btn btn-sm ' + (i + 1 === ui.prodPage ? '' : 'btn-ghost') + '" type="button" data-act="prod-page" data-v="' + (i + 1) + '">' + (i + 1) + '</button>'; }).join('') +
      '<button class="btn btn-sm btn-ghost flip" type="button" data-act="prod-page" data-v="' + (ui.prodPage + 1) + '"' + (ui.prodPage >= pages ? ' disabled' : '') + ' aria-label="다음 페이지">' + I.back + '</button>' +
      '<select class="input input-sm" id="prodSize" aria-label="페이지당 건수">' + [10, 50, 100].map(function (s) { return '<option value="' + s + '"' + (s === size ? ' selected' : '') + '>' + s + '건씩</option>'; }).join('') + '</select></div></div>';
    return '<div class="card" style="padding:8px 12px">' +
      '<div class="list-h"><span class="small">' + scaleNote + '</span>' +
        '<div class="row">' + (selIds.length ?
          '<b class="small">선택 ' + selIds.length + '건</b><button class="btn btn-sm btn-line" type="button" data-act="bulk-off">판매 종료</button><button class="btn btn-sm btn-line" type="button" data-act="bulk-on">다시 판매</button><button class="btn btn-sm btn-ghost" type="button" data-act="bulk-clear">선택 해제</button>' :
          '<span class="muted small">체크해서 여러 건을 한 번에 처리</span>') + '</div></div>' +
      '<div class="tbl-wrap"><table class="tbl stackable"><thead><tr><th class="ck"><input type="checkbox" data-ck="page" aria-label="이 페이지 전체 선택"' + (allOn ? ' checked' : '') + '></th><th>상품</th><th>작곡가 / 편곡자</th><th>편성</th><th class="r">외화 정가</th><th class="r">원화 판매가</th><th>상태</th><th>카페24 상품번호</th></tr></thead><tbody>' +
      page.map(function (p) {
        var pb = pub(p.pub);
        return '<tr class="clickable' + (ui.sel[p.id] ? ' sel' : '') + '" data-href="#/admin/products/' + p.id + '"><td class="ck" data-label="선택"><input type="checkbox" data-ck="' + p.id + '" aria-label="' + esc(p.orig) + ' 선택"' + (ui.sel[p.id] ? ' checked' : '') + '></td><td class="cell-title"><b>' + esc(p.orig) + '</b><span>' + esc(p.title) + ' · ' + esc(p.sku) + '</span></td><td data-label="작곡 / 편곡"><span class="who">' + esc(p.composer) + (p.arranger ? '<span class="muted small"> / 편곡 ' + esc(p.arranger) + '</span>' : '') + '</span></td><td data-label="편성">' + esc(p.inst) + '</td><td data-label="외화 정가" class="r num">' + fx(p.fx, pb.cur) + '</td><td data-label="원화 판매가" class="r num"><b>' + won(price(p)) + '</b></td><td data-label="상태"><span class="st-cell">' + badgeStatus(p.status) + pendingTag(p) + '</span></td><td data-label="카페24" class="num small">' + (p.c24 || '<span class="muted">—</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>' + pager + '</div>';
  }
  function exportCsv() {
    var list = filteredProducts();
    var head = ['출판사', 'SKU', '원어 제목', '한글 제목', '작곡가', '편곡자', '편성', '외화 정가', '원화 판매가', '상태', '카페24 상품번호', '최근 변경'];
    var stName = { on: '판매중', wait: '등록 대기', hold: '분류 미지정', off: '판매 종료' };
    var q = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var rows = list.map(function (p) { var pb = pub(p.pub); return [pb.name, p.sku, p.orig, p.title, p.composer, p.arranger, p.inst, fx(p.fx, pb.cur), price(p), stName[p.status], p.c24, p.updated].map(q).join(','); });
    var blob = new Blob(['﻿' + [head.join(',')].concat(rows).join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = '상품연동_' + today() + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    toast('CSV 내려받기 · 표본 ' + list.length + '건 (실서비스는 조건 전체 건을 파일로 만들어 완료되면 알려 드립니다)');
  }
  // 판매 종료·다시 판매 (단건·일괄 공통) — 카페24 진열 변경 호출도 동기화 기록에 남긴다
  function setDisplay(ids, to) {
    var k = 0;
    ids.forEach(function (id) {
      var p = prod(id); if (!p) return;
      if (to === 'off' && p.status === 'on') { p.status = 'off'; if (p.pub === 'nwe') S.bulk.off++; }
      else if (to === 'on' && p.status === 'off') { p.status = 'on'; if (p.pub === 'nwe') S.bulk.off = Math.max(0, S.bulk.off - 1); }
      else return;
      p.updated = today(); k++;
    });
    if (k) {
      S.apiUsed += k;
      S.runs.unshift({ at: now(), kind: '수동 진열 변경', add: 0, del: to === 'off' ? k : 0, price: 0, calls: k, result: 'ok', note: (to === 'off' ? '판매 종료(진열 안 함) ' : '다시 판매(진열함) ') + k + '건 · 관리자 화면에서 처리' });
    }
    ui.sel = {};
    save(); render();
    return k;
  }
  function vProducts() {
    var cc = catalogCounts(ui.prodPub);
    var tabs = [['all', '전체'], ['on', '판매중'], ['wait', '등록 대기'], ['hold', '분류 미지정'], ['off', '판매 종료']];
    var insts = S.mapping.map(function (m) { return m.inst; });
    return '<div class="page-h"><div><h1>상품 연동</h1><p>출판사에서 받은 상품이 카페24에 어떤 상태로 올라가 있는지 봅니다. 탭의 숫자는 <b>실제 카탈로그 규모</b>, 아래 표는 시안용 표본입니다.</p></div>' +
      '<button class="btn btn-line" type="button" data-act="csv">' + I.down + ' 현재 조건 CSV 내보내기</button></div>' +
      (S.feed && !S.feed.applied && (S.feed.removes.length + S.feed.prices.length) ? '<div class="legacy-note pend-note">' + I.info + '<span>아래 상태는 <b>카페24에 지금 올라가 있는 상태</b>입니다. 오늘 받은 변경분(판매 종료 ' + S.feed.removes.length + '·가격 변경 ' + S.feed.prices.length + '건)은 아직 반영 전이라 <b>「반영 전」</b> 표시가 붙어 있습니다. <a href="#/admin/sync">동기화 현황에서 반영하기 →</a></span></div>' : '') +
      '<div class="card" style="margin-bottom:12px"><div class="filters">' +
        '<div class="search">' + I.search + '<input class="input" id="prodQ" type="search" placeholder="원어 제목, 작곡가, 편곡자, 편성, SKU" value="' + esc(ui.prodQ) + '" aria-label="상품 검색"></div>' +
        '<select class="input" id="prodPub" aria-label="출판사">' +
          '<option value="all"' + (ui.prodPub === 'all' ? ' selected' : '') + '>모든 출판사</option>' +
          S.publishers.map(function (p) { return '<option value="' + p.id + '"' + (ui.prodPub === p.id ? ' selected' : '') + '>' + esc(p.name) + (p.isNew ? ' (신규)' : '') + '</option>'; }).join('') +
        '</select>' +
        '<select class="input" id="prodInst" aria-label="편성"><option value="">모든 편성</option>' + insts.map(function (x) { return '<option' + (ui.prodInst === x ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' +
        '<select class="input" id="prodDays" aria-label="최근 변경"><option value="0">변경일 전체</option>' + [[1, '오늘 바뀐 것'], [7, '최근 7일'], [30, '최근 30일']].map(function (d) { return '<option value="' + d[0] + '"' + (ui.prodDays === d[0] ? ' selected' : '') + '>' + d[1] + '</option>'; }).join('') + '</select>' +
        '</div>' +
        '<div class="tabs" style="margin-top:12px">' + tabs.map(function (t) { return '<button type="button" class="tab' + (ui.prodSt === t[0] ? ' on' : '') + '" data-act="prod-st" data-v="' + t[0] + '">' + t[1] + '<span class="c num">' + n(cc[t[0]]) + '</span></button>'; }).join('') + '</div>' +
      '</div><div id="prodRows">' + productRows() + '</div>';
  }

  function c24Summary(p) { return p.composer + ' · ' + p.inst + ' · ' + pub(p.pub).name; }
  function c24Simple(p) {
    return '출판사: ' + pub(p.pub).name + '\n작곡가: ' + p.composer + '\n편곡자: ' + (p.arranger || '원곡') + '\n편성: ' + p.inst + '\n원어 제목: ' + p.orig + '\n난이도: ' + p.level + ' · ' + p.pages + '쪽 · PDF';
  }

  function vProduct(id) {
    var p = prod(id);
    if (!p) return '<div class="card">' + empty('상품을 찾을 수 없습니다', '데모 초기화 후 다시 시도해 주세요.') + '</div>';
    var pb = pub(p.pub), mp = mapOf(p.inst);
    var raw = p.fx * pb.rate;
    var act = p.status === 'on' ? '<button class="btn btn-danger" data-act="discontinue" data-id="' + p.id + '" type="button">판매 종료 처리</button>' :
      p.status === 'off' ? '<button class="btn btn-line" data-act="resume" data-id="' + p.id + '" type="button">다시 판매</button>' :
      p.status === 'hold' ? '<a class="btn btn-accent" href="#/admin/mapping">분류 지정하러 가기</a>' :
      '<a class="btn btn-line" href="#/admin/sync">다음 배치에서 등록됩니다</a>';
    return '<a href="#/admin/products" class="row small" style="margin-bottom:12px">' + I.back + '상품 목록</a>' +
      '<div class="grid g-side">' +
      '<section class="card"><div class="card-h"><div><span class="eyebrow">' + esc(pb.name) + ' · ' + esc(p.sku) + '</span><h1>' + esc(p.orig) + '</h1><p>' + esc(p.title) + '</p></div><span class="st-cell">' + badgeStatus(p.status) + pendingTag(p) + '</span></div>' +
        '<div class="grid g3"><div class="cover-lg">' + cover(p) + '</div><div class="previews span2">' + preview(p, 1) + preview(p, 2) + '</div></div>' +
        '<p class="muted small" style="margin-top:8px">출판사가 보내 주는 샘플/미리보기를 상세페이지에 그대로 연결합니다(시안은 화면에서 직접 그린 예시 악보).</p>' +
        '<div class="kv" style="margin-top:14px"><div>작곡가</div><div>' + esc(p.composer) + '</div><div>편곡자</div><div>' + esc(p.arranger || '원곡') + '</div><div>편성</div><div>' + esc(p.inst) + '</div><div>난이도 · 분량</div><div>' + esc(p.level) + ' · ' + p.pages + '쪽</div><div>최근 변경</div><div class="num">' + esc(p.updated) + (p.prevFx ? ' · 가격 ' + fx(p.prevFx, pb.cur) + ' → ' + fx(p.fx, pb.cur) : '') + '</div></div>' +
        '<div class="row" style="margin-top:16px">' + act + '</div>' +
      '</section>' +
      '<div class="stack">' +
      '<section class="card"><h2 style="margin-bottom:10px">판매가 계산</h2><div class="price-calc">' + fx(p.fx, pb.cur) + ' × 환산값 ' + n(pb.rate) + ' = ' + n(Math.round(raw * 100) / 100) + '원<div class="eq">백원 단위 반올림 → ' + won(price(p)) + '</div></div><a class="small" href="#/admin/pricing" style="display:inline-block;margin-top:8px">환산값 바꾸기 →</a></section>' +
      '<section class="card"><h2 style="margin-bottom:4px">카페24로 보내는 내용</h2><p class="muted small" style="margin-bottom:10px">검색에 필요한 정보를 요약·간략설명에 함께 넣습니다.</p>' +
        '<div class="field"><label class="f">상품명</label><div class="c24-box">' + esc(p.title + ' (' + p.orig + ')') + '</div></div>' +
        '<div class="field"><label class="f">상품 요약설명</label><div class="c24-box">' + esc(c24Summary(p)) + '</div></div>' +
        '<div class="field"><label class="f">상품 간략설명</label><div class="c24-box">' + esc(c24Simple(p)) + '</div></div>' +
        '<div class="kv" style="margin-top:10px"><div>판매가</div><div class="num"><b>' + won(price(p)) + '</b></div><div>상품분류</div><div>' + (mp && mp.code ? esc(catName(mp.code)) : '<span class="badge b-warn">미지정</span>') + '</div><div>브랜드</div><div>' + esc(pb.name) + '</div><div>진열</div><div>' + (p.status === 'on' ? '진열함' : '진열 안 함') + '</div><div>파일 연결</div><div class="num small">출판사 SKU ' + esc(p.sku) + '</div></div>' +
      '</section></div></div>';
  }

  /* ---------- 관리자: 환산값 ---------- */
  function vPricing() {
    return '<div class="page-h"><div><h1>환산값 관리</h1><p>원화 판매가 = 외화 정가 × 출판사(통화)별 환산값, <b>백원 단위 반올림</b>. 1년에 1~2회 바꾸실 때 개발자 없이 여기서 수정합니다.</p></div></div>' +
      '<div class="grid g3">' + S.publishers.map(function (pb) {
        var samples = S.products.filter(function (p) { return p.pub === pb.id && p.status !== 'off'; }).slice(0, 4);
        return '<section class="card"><div class="card-h"><div><h2>' + esc(pb.name) + '</h2><p>' + pb.cur + ' · 마지막 변경 ' + esc(pb.rateAt) + '</p></div>' + (pb.isNew ? '<span class="badge b-new">신규</span>' : '<span class="badge">기존</span>') + '</div>' +
          '<div class="rate-big">1 ' + sym(pb.cur) + ' = ' + n(pb.rate) + '원</div>' +
          '<form data-form="rate" data-pub="' + pb.id + '" style="margin-top:12px"><label class="f" for="rate-' + pb.id + '">새 환산값</label><div class="row" style="flex-wrap:nowrap"><input class="input num" id="rate-' + pb.id + '" name="rate" type="number" min="100" max="5000" step="1" value="' + pb.rate + '" data-in="rate" data-pub="' + pb.id + '" required><button class="btn" type="submit" data-save="' + pb.id + '" disabled>저장</button></div></form>' +
          '<div class="tbl-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>예시 상품</th><th class="r">정가</th><th class="r">현재</th><th class="r">변경 후</th></tr></thead><tbody id="prev-' + pb.id + '">' + ratePreviewRows(pb, pb.rate, samples) + '</tbody></table></div>' +
        '</section>';
      }).join('') + '</div>' +
      '<section class="card" style="margin-top:16px"><div class="card-h"><div><h2>변경 이력</h2><p>누가 언제 얼마로 바꿨는지 남습니다.</p></div></div>' +
      '<div class="tbl-wrap"><table class="tbl stackable"><thead><tr><th>일시</th><th>출판사</th><th class="r">이전</th><th class="r">변경</th><th>담당</th><th>메모</th></tr></thead><tbody>' +
      S.rateHistory.map(function (h, i) { var pb = pub(h.pub); return '<tr' + (i === 0 && ui.flash === 'rate' ? ' class="flash"' : '') + '><td class="cell-title"><b class="num">' + esc(h.at) + '</b><span>' + esc(pb.name) + '</span></td><td data-label="출판사">' + esc(pb.name) + ' (' + pb.cur + ')</td><td data-label="이전" class="r num">' + (h.from ? n(h.from) : '—') + '</td><td data-label="변경" class="r num"><b>' + n(h.to) + '</b></td><td data-label="담당">' + esc(h.by) + '</td><td data-label="메모" class="small">' + esc(h.memo) + '</td></tr>'; }).join('') +
      '</tbody></table></div></section>';
  }
  function ratePreviewRows(pb, newRate, samples) {
    samples = samples || S.products.filter(function (p) { return p.pub === pb.id && p.status !== 'off'; }).slice(0, 4);
    return samples.map(function (p) {
      var a = krwOf(p.fx, pb.rate), b = krwOf(p.fx, newRate);
      var cls = b > a ? 'up' : b < a ? 'down' : '';
      return '<tr><td class="small">' + esc(p.orig) + '</td><td class="r num small">' + fx(p.fx, pb.cur) + '</td><td class="r num small">' + n(a) + '</td><td class="r num small ' + cls + '"><b>' + n(b) + '</b></td></tr>';
    }).join('');
  }
  function saveRate(pid, val) {
    var pb = pub(pid), v = Math.round(Number(val));
    if (!v || v < 100 || v > 5000) { toast('환산값은 100~5,000 사이로 입력해 주세요'); return; }
    if (v === pb.rate) return;
    S.rateHistory.unshift({ at: now(), pub: pid, from: pb.rate, to: v, by: '운영자', memo: '관리자 화면에서 수정' });
    pb.rate = v; pb.rateAt = today();
    var total = pid === 'nwe' ? S.bulk.done : pb.catalog;
    S.rateSync = { pub: pid, total: total, done: 0 };
    ui.flash = 'rate';
    save(); render();
    toast(pb.name + ' 환산값 ' + n(v) + '원 저장 · 쇼핑몰 가격에 바로 반영, 카페24 가격 갱신 ' + n(total) + '건 예약');
  }

  /* ---------- 관리자: 분류·브랜드 매핑 ---------- */
  function vMapping() {
    var unm = S.mapping.filter(function (m) { return !m.code; });
    return '<div class="page-h"><div><h1>분류·브랜드 매핑</h1><p>출판사가 쓰는 편성 분류를 카페24 상품분류에 연결합니다. 분류가 정해지지 않은 편성의 상품은 등록하지 않고 보류합니다.</p></div></div>' +
      '<div class="grid g-side">' +
      '<section class="card"><div class="card-h"><div><h2>편성 → 카페24 상품분류</h2><p>' + (unm.length ? '<b style="color:var(--warn)">' + unm.length + '개 편성 미지정</b> — 함께 정할 항목입니다.' : '모든 편성의 분류가 정해졌습니다.') + '</p></div></div>' +
      '<div class="tbl-wrap"><table class="tbl stackable"><thead><tr><th>출판사 편성</th><th class="r">카탈로그 수</th><th style="width:50%">카페24 상품분류 <span style="font-weight:500">(디지털악보 ›)</span></th><th>상태</th></tr></thead><tbody>' +
      S.mapping.map(function (m, i) {
        // 모든 분류가 '디지털악보 >' 로 시작하므로 머리말은 열 제목으로 빼고, 선택 박스엔 뒤쪽 경로만 — 잘림 없이 보이게
        var short = function (c) { return c.name.replace(/^디지털악보 > /, '').replace(/ > /g, ' › '); };
        var cur = S.c24cats.find(function (c) { return c.code === m.code; });
        return '<tr><td class="cell-title"><b>' + esc(m.inst) + '</b><span>' + esc(m.orig) + '</span></td><td data-label="카탈로그 수" class="r num">' + n(m.count) + '</td><td data-label="카페24 분류" class="map-cell"><select class="input map-sel" data-chg="map" data-i="' + i + '" aria-label="' + esc(m.inst) + ' 분류" title="' + esc(cur ? cur.name : '분류 선택') + '"><option value="">— 분류 선택 —</option>' +
          S.c24cats.map(function (c) { return '<option value="' + c.code + '"' + (m.code === c.code ? ' selected' : '') + '>' + esc(short(c)) + '</option>'; }).join('') +
          '</select>' + (cur ? '<div class="map-path">' + esc(cur.name.replace(/ > /g, ' › ')) + ' <span class="num">' + esc(cur.code) + '</span></div>' : '') + '</td><td data-label="상태">' + (m.code ? '<span class="badge b-ok">연결됨</span>' : '<span class="badge b-warn">미지정</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div></section>' +
      '<div class="stack">' +
      '<section class="card"><h2 style="margin-bottom:10px">브랜드 규칙</h2><div class="kv"><div>카페24 브랜드</div><div><b>출판사명 1개</b> (「노르트빈트 에디션」)</div><div>이유</div><div>기존 출판사와 같은 방식 · 출판사별 판매내역을 그대로 나눠 볼 수 있음</div></div></section>' +
      '<section class="card"><h2 style="margin-bottom:10px">제안하는 정하는 방법</h2><ol style="margin:0;padding-left:18px;font-size:14px;color:var(--ink-2)"><li>출판사 편성 목록을 상품 수 순으로 뽑아 드립니다.</li><li>상품 수가 많은 편성부터 기존 카페24 분류에 연결 (위 표).</li><li>애매한 편성은 「보류」로 두고 주간 미팅에서 함께 결정합니다.</li><li>결정되면 보류 상품이 다음 배치에서 자동 등록됩니다.</li></ol></section>' +
      '</div></div>';
  }
  function setMapping(i, code) {
    var m = S.mapping[i]; var was = m.code; m.code = code;
    var moved = 0;
    if (code && !was) S.products.forEach(function (p) { if (p.inst === m.inst && p.status === 'hold') { p.status = 'wait'; moved++; } });
    if (!code && was) S.products.forEach(function (p) { if (p.inst === m.inst && p.status === 'wait') { p.status = 'hold'; } });
    save(); render();
    toast(code ? m.inst + ' → ' + catName(code).split(' > ').slice(-1)[0] + ' 저장' + (moved ? ' · 보류 상품 ' + moved + '건 등록 대기로' : '') : m.inst + ' 분류 해제');
  }

  /* ---------- 관리자: 판매내역·다운로드 ---------- */
  function vOrders() {
    var list = S.orders.filter(function (o) { var p = prod(o.pid); return ui.ordPub === 'all' || (p && p.pub === ui.ordPub); });
    var todayList = S.orders.filter(function (o) { return o.at.indexOf(today()) === 0; });
    var ready = list.filter(function (o) { return orderState(o) === 'ready'; }).length;
    var spent = list.filter(function (o) { return orderState(o) === 'spent'; }).length;
    var err = list.filter(function (o) { return o.status === 'error'; }).length;
    var sales = list.reduce(function (s, o) { return s + o.amount; }, 0);
    var tabs = [['all', '전체 출판사']].concat(S.publishers.map(function (p) { return [p.id, p.name + (p.isNew ? ' · 신규' : '')]; }));
    return '<div class="page-h"><div><h1>판매내역·다운로드</h1><p>기존 관리자페이지의 판매내역 화면입니다. 출판사 필터에 <b>노르트빈트 에디션</b>이 추가되고, 출판사 주문 처리 상태가 함께 보입니다.</p></div></div>' +
      '<div class="tabs" style="margin-bottom:14px">' + tabs.map(function (t) { return '<button class="tab' + (ui.ordPub === t[0] ? ' on' : '') + '" type="button" data-act="ord-pub" data-v="' + t[0] + '">' + esc(t[1]) + '</button>'; }).join('') + '</div>' +
      '<div class="grid g4" style="margin-bottom:16px">' +
        '<div class="stat"><div class="k">주문 (필터 기준)</div><div class="v">' + list.length + '건</div><div class="s">오늘 전체 ' + todayList.length + '건</div></div>' +
        '<div class="stat"><div class="k">판매 금액</div><div class="v">' + won(sales) + '</div><div class="s">결제 금액 합계</div></div>' +
        '<div class="stat"><div class="k">다운로드 가능</div><div class="v">' + ready + '건</div><div class="s">출판사 주문 완료' + (spent ? ' · 횟수 소진 ' + spent + '건 별도' : '') + '</div></div>' +
        '<div class="stat"><div class="k">처리 실패</div><div class="v" style="color:' + (err ? 'var(--bad)' : 'inherit') + '">' + err + '건</div><div class="s">재처리 버튼으로 다시 요청</div></div>' +
      '</div>' +
      '<section class="card" style="padding:8px 12px">' + (list.length ? '<div class="tbl-wrap"><table class="tbl stackable"><thead><tr><th style="min-width:150px">주문</th><th>고객</th><th>상품</th><th>출판사</th><th class="r">금액</th><th>상태</th><th class="r">다운로드</th><th></th></tr></thead><tbody>' +
      list.map(function (o, i) {
        var p = prod(o.pid) || {}, pb = pub(p.pub) || {};
        var acts = o.status === 'error' ? '<button class="btn btn-sm btn-accent" data-act="retry" data-id="' + o.id + '" type="button">재처리</button>' :
          o.status === 'ready' ? '<button class="btn btn-sm btn-ghost" data-act="reset-dl" data-id="' + o.id + '" type="button"' + (o.dl ? '' : ' disabled') + '>횟수 초기화</button>' : '';
        return '<tr' + (o.id === ui.flash ? ' class="flash"' : '') + '><td class="cell-title ord-cell"><b class="num">' + esc(o.id) + '</b><span class="num nw">' + esc(o.at) + '</span>' + (o.pubNo ? '<span class="num nw">출판사 ' + esc(o.pubNo) + '</span>' : '') + '</td><td data-label="고객">' + esc(o.customer) + '</td><td data-label="상품">' + esc(p.orig || '') + '</td><td data-label="출판사">' + esc(pb.name || '') + (pb.isNew ? ' <span class="badge b-new">신규</span>' : '') + '</td><td data-label="금액" class="r num">' + won(o.amount) + '</td><td data-label="상태">' + badgeOrder(o) + (o.err ? '<div class="small err-line">' + esc(o.err).replace(/\(([^)]*)\)/g, '<span class="nw">($1)</span>') + '</div>' : '') + '</td><td data-label="다운로드" class="r num">' + o.dl + ' / ' + S.dlMax + '</td><td data-label="관리" class="r">' + acts + '</td></tr>';
      }).join('') + '</tbody></table></div>' : empty('이 출판사의 주문이 아직 없습니다', '고객 화면에서 구매하면 여기에 바로 나타납니다.')) + '</section>';
  }

  /* ---------- 관리자: 주간 진행 공유 ---------- */
  function vProgress() {
    var st = { done: '<span class="badge b-ok">완료</span>', doing: '<span class="badge b-info">진행 중</span>', todo: '<span class="badge">예정</span>' };
    return '<div class="page-h"><div><h1>주간 진행 공유</h1><p>직전 작업에서 아쉬우셨던 「진행 상황 공유」와 「범위 변경」을 고정된 경로로 만듭니다. 아래 보고는 계약 후 매주 채워질 <b>양식 예시</b>입니다.</p></div></div>' +
      '<div class="grid g3" style="margin-bottom:16px">' +
        '<div class="stat"><div class="k">정기 공유</div><div class="v" style="font-size:18px">주 1회 대면 미팅</div><div class="s">미팅 하루 전 한 장 보고서를 먼저 보냄</div></div>' +
        '<div class="stat"><div class="k">범위 변경</div><div class="v" style="font-size:18px">발견 당일 알림</div><div class="s">일정·비용 영향을 적고, 합의 전엔 작업하지 않음</div></div>' +
        '<div class="stat"><div class="k">결정 필요 항목</div><div class="v" style="font-size:18px">보고서 맨 위</div><div class="s">비개발자도 고를 수 있게 선택지로</div></div>' +
      '</div>' +
      '<div class="grid g-side">' +
      '<section class="card"><div class="card-h"><div><h2>주차별 보고 (예시)</h2></div></div><div class="stack">' +
      S.reports.map(function (r) {
        return '<div class="report"><div class="row" style="justify-content:space-between"><b>' + esc(r.title) + '</b>' + st[r.state] + '</div><div class="bar ok" style="margin:8px 0"><i style="width:' + r.pct + '%"></i></div>' +
          (r.decide.length ? '<h4>결정이 필요한 것</h4><ul>' + r.decide.map(function (x) { return '<li><b>' + esc(x) + '</b></li>'; }).join('') + '</ul>' : '') +
          (r.did.length ? '<h4>한 일</h4><ul>' + r.did.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
          (r.next.length ? '<h4>다음 할 일</h4><ul>' + r.next.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') + '</div>';
      }).join('') + '</div></section>' +
      '<div class="stack"><section class="card"><div class="card-h"><div><h2>범위 변경 기록</h2><p>합의된 것만 작업합니다.</p></div></div>' +
      (S.changes.length ? S.changes.map(function (c) {
        return '<div class="report" style="margin-bottom:10px' + (c.id === ui.flash ? ';animation:flash 2.2s' : '') + '"><div class="row" style="justify-content:space-between"><span class="muted small num">' + esc(c.id) + ' · ' + esc(c.at) + '</span>' + (c.status === 'agreed' ? '<span class="badge b-ok">합의됨</span>' : '<span class="badge b-warn">합의 대기</span>') + '</div><b style="display:block;margin-top:4px">' + esc(c.title) + '</b><div class="small muted">' + esc(c.impact) + '</div>' +
          (c.status !== 'agreed' ? '<button class="btn btn-sm btn-line" style="margin-top:8px" data-act="agree" data-id="' + c.id + '" type="button">합의함으로 표시</button>' : '') + '</div>';
      }).join('') : empty('기록된 범위 변경이 없습니다')) +
      '</section>' +
      '<section class="card"><h2 style="margin-bottom:10px">범위 변경 알리기</h2><form data-form="change">' +
        '<div class="field"><label class="f" for="chT">무엇이 바뀌나요</label><input class="input" id="chT" name="ctitle" required maxlength="80" placeholder="예: 출판사 미리보기가 PDF가 아니라 이미지로 옴"></div>' +
        '<div class="field"><label class="f" for="chI">일정·비용 영향</label><input class="input" id="chI" name="cimpact" required maxlength="60" placeholder="예: 일정 +1일 · 비용 변동 없음"></div>' +
        '<button class="btn btn-block" type="submit" style="margin-top:12px">기록하고 알리기</button></form></section></div></div>';
  }

  /* ---------- 고객: 쇼핑몰 ---------- */
  function shopList() {
    var q = ui.shopQ.trim().toLowerCase();
    return S.products.filter(function (p) {
      if (p.status !== 'on') return false;
      if (ui.shopInst && p.inst !== ui.shopInst) return false;
      if (ui.shopPub && p.pub !== ui.shopPub) return false;
      if (!q) return true;
      return [p.title, p.orig, p.composer, p.arranger, p.inst, pub(p.pub).name].join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }
  function shopResults() {
    var list = shopList();
    if (!list.length) return empty('찾는 악보가 없습니다', '다른 작곡가나 편성으로 검색해 보세요.');
    return '<p class="muted small" style="margin-bottom:10px">' + list.length + '개 악보</p><div class="pgrid">' + list.map(function (p) {
      var pb = pub(p.pub);
      return '<a class="pcard" href="#/shop/' + p.id + '"><div class="cv">' + thumb(p) + '</div><div class="bd"><span class="t">' + esc(p.title) + '</span><span class="o">' + esc(p.orig) + '</span><span class="m">' + esc(p.composer) + ' · ' + esc(p.inst) + '</span><span class="m muted">' + esc(pb.name) + '</span><span class="p">' + won(price(p)) + '</span></div></a>';
    }).join('') + '</div>';
  }
  function vShop() {
    var insts = [];
    S.products.forEach(function (p) { if (p.status === 'on' && insts.indexOf(p.inst) < 0) insts.push(p.inst); });
    return '<section class="shop-hero"><h1>디지털 악보</h1><p>결제하면 마이페이지에서 바로 PDF로 받으실 수 있어요.</p>' +
      '<div class="search">' + I.search + '<input class="input" id="shopQ" type="search" placeholder="작곡가, 편곡자, 편성, 원어 제목으로 검색" value="' + esc(ui.shopQ) + '" aria-label="악보 검색"></div></section>' +
      '<div class="chips" style="margin-bottom:8px"><button class="tab' + (!ui.shopInst ? ' on' : '') + '" type="button" data-act="shop-inst" data-v="">전체 편성</button>' + insts.map(function (x) { return '<button class="tab' + (ui.shopInst === x ? ' on' : '') + '" type="button" data-act="shop-inst" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' +
      '<div class="chips" style="margin-bottom:16px"><button class="tab' + (!ui.shopPub ? ' on' : '') + '" type="button" data-act="shop-pub" data-v="">모든 출판사</button>' + S.publishers.map(function (p) { return '<button class="tab' + (ui.shopPub === p.id ? ' on' : '') + '" type="button" data-act="shop-pub" data-v="' + p.id + '">' + esc(p.name) + (p.isNew ? ' · 신규' : '') + '</button>'; }).join('') + '</div>' +
      '<div id="shopRes">' + shopResults() + '</div>';
  }
  function vShopItem(id) {
    var p = prod(id);
    if (!p || p.status !== 'on') return '<a href="#/shop" class="row small" style="margin-bottom:12px">' + I.back + '악보 찾기</a><div class="card">' + empty('판매가 끝난 악보입니다', '출판사 사정으로 판매가 종료되었어요. 이미 구매하셨다면 마이페이지에서 계속 받으실 수 있습니다.') + '</div>';
    var pb = pub(p.pub);
    var owned = S.orders.some(function (o) { return o.customer === S.me && o.pid === p.id; });
    return '<a href="#/shop" class="row small" style="margin-bottom:12px">' + I.back + '악보 찾기</a>' +
      '<div class="pdetail"><div><div class="previews">' + preview(p, 1) + preview(p, 2) + '</div><p class="muted small" style="margin-top:8px">미리보기 ' + Math.min(2, p.pages) + '쪽 · 전체 ' + p.pages + '쪽</p></div>' +
      '<div><span class="eyebrow">' + esc(pb.name) + '</span><h1>' + esc(p.title) + '</h1><p class="muted">' + esc(p.orig) + '</p>' +
        '<div class="kv" style="margin:16px 0"><div>작곡가</div><div>' + esc(p.composer) + '</div><div>편곡자</div><div>' + esc(p.arranger || '원곡') + '</div><div>편성</div><div>' + esc(p.inst) + '</div><div>난이도</div><div>' + esc(p.level) + '</div><div>형태</div><div>PDF · ' + p.pages + '쪽 · 결제 후 즉시 다운로드</div></div>' +
        '<div class="buybar"><div class="spacer"><div class="muted small">판매가</div><div style="font-size:22px;font-weight:800" class="num">' + won(price(p)) + '</div></div><button class="btn btn-lg btn-accent" type="button" data-act="buy" data-id="' + p.id + '">' + (owned ? '한 번 더 구매' : '구매하기') + '</button></div>' +
        (owned ? '<p class="small" style="margin-top:8px">이미 구매한 악보예요. <a href="#/mypage">마이페이지에서 받기 →</a></p>' : '') +
      '</div></div>' +
      '<section class="card" style="margin-top:24px"><h2 style="margin-bottom:12px">구매 안내</h2><div class="guide-grid">' +
        '<div><b>' + I.down + ' 결제 후 바로 다운로드</b><span>결제가 끝나면 출판사 주문이 자동으로 처리되고, 결제 완료 화면과 마이페이지 › 디지털악보에서 PDF를 받으실 수 있어요.</span></div>' +
        '<div><b>' + I.receipt + ' 다운로드 ' + S.dlMax + '회까지</b><span>한 번 구매하면 ' + S.dlMax + '번까지 받을 수 있어요. 기기를 바꾸거나 파일을 잃어버렸을 때를 위해 남겨 두세요.</span></div>' +
        '<div><b>' + I.sync + ' 횟수를 다 쓰셨다면</b><span>고객센터 게시판에 주문번호와 함께 재발급을 요청해 주세요. 확인 후 횟수를 다시 열어 드립니다.</span></div>' +
        '<div><b>' + I.info + ' 청약철회 안내</b><span>디지털 상품 특성상 다운로드를 시작한 뒤에는 청약철회가 제한될 수 있어요. 미리보기로 먼저 확인해 주세요.</span></div>' +
      '</div></section>' +
      recommend(p);
  }
  function recommend(p) {
    var on = S.products.filter(function (x) { return x.status === 'on' && x.id !== p.id; });
    var same = on.filter(function (x) { return x.inst === p.inst; });
    var pubs = on.filter(function (x) { return x.pub === p.pub && same.indexOf(x) < 0; });
    var list = same.concat(pubs).slice(0, 4);
    if (!list.length) return '';
    return '<section style="margin-top:24px"><div class="card-h" style="margin-bottom:12px"><div><h2>함께 보면 좋은 악보</h2><p>같은 편성(' + esc(p.inst) + ')과 같은 출판사(' + esc(pub(p.pub).name) + ') 악보</p></div></div><div class="pgrid">' +
      list.map(function (x) {
        return '<a class="pcard" href="#/shop/' + x.id + '"><div class="cv">' + thumb(x) + '</div><div class="bd"><span class="t">' + esc(x.title) + '</span><span class="o">' + esc(x.orig) + '</span><span class="m">' + esc(x.composer) + ' · ' + esc(x.inst) + '</span><span class="m muted">' + (x.inst === p.inst ? '같은 편성' : '같은 출판사') + '</span><span class="p">' + won(price(x)) + '</span></div></a>';
      }).join('') + '</div></section>';
  }
  function buyModal(id) {
    var p = prod(id);
    openModal('<h2>결제하기</h2><div class="row" style="flex-wrap:nowrap;gap:12px;margin-bottom:14px"><div class="mini-thumb">' + preview(p, 1) + '</div><div><b>' + esc(p.title) + '</b><div class="muted small">' + esc(p.composer) + ' · ' + esc(p.inst) + '</div><div class="num" style="font-weight:700;margin-top:4px">' + won(price(p)) + '</div></div></div>' +
      '<form data-form="pay" data-id="' + p.id + '"><label class="f">결제 수단</label><div class="tabs" style="margin-bottom:14px">' +
      ['신용카드', '계좌이체', '간편결제'].map(function (m, i) { return '<label class="tab' + (i === 0 ? ' on' : '') + '"><input type="radio" name="pm" value="' + m + '"' + (i === 0 ? ' checked' : '') + ' style="display:none">' + m + '</label>'; }).join('') + '</div>' +
      '<label class="check"><input type="checkbox" name="agree" required> 디지털 상품은 다운로드 후 청약철회가 제한될 수 있음을 확인했습니다.</label>' +
      '<div class="row" style="margin-top:18px;flex-wrap:nowrap"><button class="btn btn-ghost" type="button" data-act="close">취소</button><button class="btn btn-accent spacer" type="submit">' + won(price(p)) + ' 결제하기</button></div>' +
      '<p class="muted small" style="margin-top:10px">시안이라 실제 결제는 일어나지 않습니다.</p></form>');
  }
  function pay(id) {
    var p = prod(id);
    var seq = S.orders.filter(function (o) { return o.at.indexOf(today()) === 0; }).length + 8;
    var oid = 'O-' + today().slice(5).replace('-', '') + '-' + String(seq).padStart(4, '0');
    S.orders.unshift({ id: oid, at: now(), customer: S.me, pid: id, amount: price(p), status: 'processing', dl: 0, pubNo: '' });
    save(); closeModal();
    location.hash = '#/order/' + oid;
    toast('결제 완료 · 출판사 주문을 처리하고 있어요');
    scheduleProcessing();
  }

  /* ---------- 고객: 결제 완료 ---------- */
  function vOrderDone(oid) {
    var o = S.orders.find(function (x) { return x.id === oid; });
    if (!o) return '<div class="card">' + empty('주문을 찾을 수 없습니다', '마이페이지 주문내역에서 확인해 주세요.') + '<div style="text-align:center"><a class="btn" href="#/mypage?tab=orders">주문내역 보기</a></div></div>';
    var p = prod(o.pid) || {}, pb = pub(p.pub) || {}, st = orderState(o), left = S.dlMax - o.dl;
    var step = function (done, cur, label, sub) { return '<li class="' + (done ? 'done' : cur ? 'cur' : '') + '"><i>' + (done ? I.check : cur ? '<span class="spin"></span>' : '') + '</i><div><b>' + label + '</b><span>' + sub + '</span></div></li>'; };
    var ready = st === 'ready' || st === 'spent';
    var action = st === 'processing' ? '<div class="done-wait"><span class="spin"></span> 출판사에서 PDF를 준비하고 있어요. 보통 몇 초면 끝나며, 이 화면에서 바로 받을 수 있게 바뀝니다.</div>' :
      st === 'error' ? '<div class="done-wait bad">파일 준비가 늦어지고 있어요. 운영팀이 확인 중이며, 준비되면 마이페이지에서 받으실 수 있습니다.</div>' :
      st === 'ready' ? '<button class="btn btn-lg btn-accent btn-block" data-act="download" data-id="' + o.id + '" type="button">' + I.down + ' 지금 PDF 받기</button><p class="muted small" style="margin-top:8px;text-align:center">남은 다운로드 ' + left + '회 · 마이페이지에서 언제든 다시 받을 수 있어요</p>' :
      '<button class="btn btn-lg btn-block" type="button" disabled>' + I.down + ' 횟수 소진</button>';
    return '<section class="card done-card">' +
      '<div class="done-ic">' + I.check + '</div><h1>결제가 완료되었습니다</h1><p class="muted">주문번호 <b class="num">' + esc(o.id) + '</b> · ' + esc(o.at) + '</p>' +
      '<div class="dl-item" style="margin:18px 0 6px;text-align:left"><div class="cv">' + preview(p, 1) + '</div><div><b>' + esc(p.title) + '</b><div class="muted small">' + esc(p.composer) + ' · ' + esc(p.inst) + ' · ' + esc(pb.name) + '</div><div class="num" style="font-weight:700;margin-top:4px">' + won(o.amount) + '</div></div></div>' +
      '<ol class="done-steps">' +
        step(true, false, '결제 완료', '시안이라 실제 결제는 일어나지 않습니다') +
        step(ready, st === 'processing', '출판사 주문 처리', ready ? '출판사 주문번호 ' + esc(o.pubNo) : st === 'error' ? '응답 지연 · 운영팀 확인 중' : '출판사에 자동으로 주문을 넣는 중') +
        step(ready, false, '다운로드 준비 완료', '마이페이지 › 디지털악보에도 함께 들어갑니다') +
      '</ol>' + action +
      '<div class="row" style="margin-top:16px;justify-content:center"><a class="btn btn-line" href="#/mypage">마이페이지 › 디지털악보</a><a class="btn btn-ghost" href="#/shop">계속 둘러보기</a></div>' +
      '</section>';
  }
  function scheduleProcessing() {
    S.orders.forEach(function (o) {
      if (o.status !== 'processing' || o._t) return;
      o._t = true;
      setTimeout(function () {
        var cur = S.orders.find(function (x) { return x.id === o.id; });
        if (!cur || cur.status !== 'processing') return;
        cur.status = 'ready'; delete cur._t;
        var pb = pub((prod(cur.pid) || {}).pub || 'nwe');
        cur.pubNo = pb.id.toUpperCase() + '-' + (56000 + hash(cur.id) % 900);
        ui.flash = cur.id;
        save(); render();
        toast('「' + (prod(cur.pid) || {}).title + '」 다운로드 준비 완료');
      }, 2200);
    });
  }

  function vMypage(tab) {
    var mine = S.orders.filter(function (o) { return o.customer === S.me; });
    var head = '<div class="card" style="margin-bottom:12px"><div class="row"><div style="width:44px;height:44px;border-radius:50%;background:var(--primary-soft);color:var(--primary);display:grid;place-items:center">' + I.user + '</div><div><b>' + esc(S.me) + ' 님</b><div class="muted small">구매한 디지털 악보 ' + mine.length + '건</div></div></div></div>' +
      '<div class="tabs" style="margin-bottom:12px"><a class="tab' + (tab === 'digital' ? ' on' : '') + '" href="#/mypage?tab=digital">디지털악보</a><a class="tab' + (tab === 'orders' ? ' on' : '') + '" href="#/mypage?tab=orders">주문내역</a></div>';
    if (!mine.length) return head + '<div class="card">' + empty('아직 구매한 악보가 없어요', '악보를 구매하면 여기서 바로 내려받을 수 있습니다.') + '<div style="text-align:center"><a class="btn" href="#/shop">악보 찾으러 가기</a></div></div>';
    if (tab === 'orders') {
      return head + '<div class="card" style="padding:8px 12px"><table class="tbl stackable"><thead><tr><th>주문</th><th>상품</th><th class="r">금액</th><th>상태</th><th class="r">다운로드</th></tr></thead><tbody>' +
        mine.map(function (o) {
          var p = prod(o.pid) || {}, left = S.dlMax - o.dl, st = orderState(o);
          var dl = st === 'ready' ? '<div class="dl-cell"><button class="btn btn-sm" data-act="download" data-id="' + o.id + '" type="button">' + I.down + ' PDF 받기</button><span class="muted small nw">남은 ' + left + '회</span></div>' :
            st === 'spent' ? '<div class="dl-cell"><button class="btn btn-sm" type="button" disabled>' + I.down + ' 횟수 소진</button><span class="muted small nw">재발급 요청</span></div>' :
            st === 'processing' ? '<span class="muted small">준비 중</span>' : '<span class="muted small">운영팀 확인 중</span>';
          return '<tr class="clickable' + (o.id === ui.flash ? ' flash' : '') + '" data-href="#/order/' + o.id + '"><td class="cell-title"><b class="num">' + esc(o.id) + '</b><span class="num">' + esc(o.at) + '</span></td><td data-label="상품">' + esc(p.title) + '</td><td data-label="금액" class="r num">' + won(o.amount) + '</td><td data-label="상태">' + badgeOrder(o) + '</td><td data-label="다운로드" class="r">' + dl + '</td></tr>';
        }).join('') +
        '</tbody></table><p class="muted small" style="margin:8px 4px 4px">주문내역에서도 디지털악보 탭과 같은 횟수(구매 1건당 ' + S.dlMax + '회)로 바로 받을 수 있어요.</p></div>';
    }
    return head + '<div class="card">' + mine.map(function (o) {
      var p = prod(o.pid) || {}, pb = pub(p.pub) || {}, left = S.dlMax - o.dl;
      var action = o.status === 'processing' ? '<span class="badge b-info"><span class="spin"></span>출판사에서 파일을 준비하고 있어요</span>' :
        o.status === 'error' ? '<span class="badge b-bad">파일 준비가 늦어지고 있어요 · 운영팀이 확인 중</span>' :
        left > 0 ? '<button class="btn btn-sm" data-act="download" data-id="' + o.id + '" type="button">' + I.down + ' PDF 받기</button><span class="muted small">남은 횟수 ' + left + '회</span>' :
        '<button class="btn btn-sm" type="button" disabled>' + I.down + ' 횟수 소진</button><span class="muted small">고객센터 게시판으로 재발급을 요청해 주세요</span>';
      return '<div class="dl-item"' + (o.id === ui.flash ? ' style="animation:flash 2.2s"' : '') + '><div class="cv">' + preview(p, 1) + '</div><div><b>' + esc(p.title) + '</b><div class="muted small">' + esc(p.composer) + ' · ' + esc(p.inst) + ' · ' + esc(pb.name) + '</div><div class="muted small num">' + esc(o.at) + ' 구매</div><div class="dl-actions">' + action + '</div></div></div>';
    }).join('') + '</div>';
  }

  /* ---------- 이벤트 ---------- */
  // 상단 메뉴가 화면보다 길면 좌우 그라데이션·화살표로 '더 있음'을 알린다
  function subnavHint() {
    var nav = $('#subnav'), w = $('#subnavWrap');
    var max = nav.scrollWidth - nav.clientWidth;
    w.classList.toggle('more-l', nav.scrollLeft > 4);
    w.classList.toggle('more-r', max - nav.scrollLeft > 4);
  }
  function afterRender(r) {
    var nav = $('#subnav'), on = nav.querySelector('a.on');
    if (on && nav.scrollWidth > nav.clientWidth) {
      var target = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
      nav.scrollLeft = Math.max(0, target);
    }
    subnavHint();
    if (ui.flash && typeof ui.flash === 'string') setTimeout(function () { ui.flash = null; }, 50);
  }

  document.addEventListener('click', function (e) {
    var row = e.target.closest('tr[data-href]');
    if (row && !e.target.closest('a,button,input,label,.ck')) { location.hash = row.dataset.href; return; }
    var el = e.target.closest('[data-act]');
    if (!el) {
      if (e.target.id === 'modal') closeModal();
      return;
    }
    var act = el.dataset.act, id = el.dataset.id, v = el.dataset.v;
    switch (act) {
      case 'reset':
        if (!confirm('모든 변경을 지우고 처음 시드 데이터로 되돌릴까요?')) return;
        localStorage.removeItem(KEY); S = clone(window.SEED);
        ui = freshUi();
        save(); render(); toast('데모를 처음 상태로 되돌렸습니다'); break;
      case 'sn-scroll': { var sn = $('#subnav'); sn.scrollBy({ left: Number(v) * sn.clientWidth * 0.7, behavior: 'smooth' }); break; }
      case 'apply-feed': applyFeed(); break;
      case 'run-batch': runBatch(); break;
      case 'next-day': nextDay(); break;
      case 'prod-st': ui.prodSt = v; ui.prodPage = 1; render(); break;
      case 'prod-page': ui.prodPage = Math.max(1, Number(v)); $('#prodRows').innerHTML = productRows(); break;
      case 'csv': exportCsv(); break;
      case 'bulk-off': case 'bulk-on': {
        var ids = Object.keys(ui.sel).filter(function (k) { return ui.sel[k]; });
        var done = setDisplay(ids, act === 'bulk-off' ? 'off' : 'on');
        toast(done ? (act === 'bulk-off' ? '선택 ' + done + '건 판매 종료 · 카페24 진열 안 함' : '선택 ' + done + '건 다시 판매 · 카페24 진열함') : '바꿀 수 있는 상품이 없습니다 (' + (act === 'bulk-off' ? '판매중' : '판매 종료') + ' 상품만 해당)');
        break;
      }
      case 'bulk-clear': ui.sel = {}; $('#prodRows').innerHTML = productRows(); break;
      case 'ord-pub': ui.ordPub = v; render(); break;
      case 'shop-inst': ui.shopInst = v; render(); break;
      case 'shop-pub': ui.shopPub = v; render(); break;
      case 'discontinue': setDisplay([id], 'off'); toast('판매 종료 처리 · 카페24 진열 안 함으로 변경 (기존 구매자 다운로드 유지)'); break;
      case 'resume': setDisplay([id], 'on'); toast('다시 판매 · 카페24 진열함으로 변경'); break;
      case 'retry': { var o = S.orders.find(function (x) { return x.id === id; }); o.status = 'processing'; delete o.err; delete o._t; save(); render(); scheduleProcessing(); toast('출판사에 주문을 다시 요청했습니다'); break; }
      case 'reset-dl': { var o2 = S.orders.find(function (x) { return x.id === id; }); o2.dl = 0; ui.flash = id; save(); render(); toast(o2.customer + ' 님 다운로드 횟수를 초기화했습니다'); break; }
      case 'download': {
        var o3 = S.orders.find(function (x) { return x.id === id; });
        if (o3.dl >= S.dlMax) return;
        o3.dl++; save(); render();
        toast('PDF 다운로드를 시작했습니다 (시안: 실제 파일은 없습니다) · 남은 횟수 ' + (S.dlMax - o3.dl) + '회'); break;
      }
      case 'buy': buyModal(id); break;
      case 'close': closeModal(); break;
      case 'agree': { var c = S.changes.find(function (x) { return x.id === id; }); c.status = 'agreed'; save(); render(); toast('범위 변경을 합의됨으로 표시했습니다'); break; }
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'shopQ') { ui.shopQ = t.value; $('#shopRes').innerHTML = shopResults(); }
    else if (t.id === 'prodQ') { ui.prodQ = t.value; ui.prodPage = 1; $('#prodRows').innerHTML = productRows(); }
    else if (t.dataset.in === 'rate') {
      var pb = pub(t.dataset.pub), v = Math.round(Number(t.value));
      var btn = document.querySelector('[data-save="' + pb.id + '"]');
      var valid = v >= 100 && v <= 5000;
      btn.disabled = !valid || v === pb.rate;
      $('#prev-' + pb.id).innerHTML = ratePreviewRows(pb, valid ? v : pb.rate);
    }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'prodPub') { ui.prodPub = t.value; ui.prodPage = 1; render(); }
    else if (t.id === 'prodInst') { ui.prodInst = t.value; ui.prodPage = 1; $('#prodRows').innerHTML = productRows(); }
    else if (t.id === 'prodDays') { ui.prodDays = Number(t.value); ui.prodPage = 1; $('#prodRows').innerHTML = productRows(); }
    else if (t.id === 'prodSize') { ui.prodSize = Number(t.value); ui.prodPage = 1; $('#prodRows').innerHTML = productRows(); }
    else if (t.dataset.ck) {
      if (t.dataset.ck === 'page') {
        var list = filteredProducts(), from = (ui.prodPage - 1) * ui.prodSize;
        list.slice(from, from + ui.prodSize).forEach(function (p) { ui.sel[p.id] = t.checked; });
      } else ui.sel[t.dataset.ck] = t.checked;
      $('#prodRows').innerHTML = productRows();
    }
    else if (t.dataset.chg === 'map') setMapping(Number(t.dataset.i), t.value);
    else if (t.name === 'pm') { t.closest('.tabs').querySelectorAll('.tab').forEach(function (l) { l.classList.toggle('on', l.contains(t)); }); }
  });
  document.addEventListener('submit', function (e) {
    var f = e.target, kind = f.dataset.form;
    if (!kind) return;
    e.preventDefault();
    if (kind === 'rate') saveRate(f.dataset.pub, f.elements.rate.value);
    else if (kind === 'pay') pay(f.dataset.id);
    else if (kind === 'change') {
      var cid = 'C-' + String(S.changes.length + 1).padStart(2, '0');
      S.changes.unshift({ id: cid, at: today(), title: f.elements.ctitle.value.trim(), impact: f.elements.cimpact.value.trim(), status: 'pending' });
      ui.flash = cid; save(); render(); toast('범위 변경을 기록했습니다 · 합의 전까지 해당 작업은 보류됩니다');
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

  window.addEventListener('hashchange', render);
  $('#subnav').addEventListener('scroll', subnavHint, { passive: true });
  window.addEventListener('resize', subnavHint);
  // 새로고침 중 처리 중이던 주문은 이어서 처리
  S.orders.forEach(function (o) { delete o._t; });
  render();
  scheduleProcessing();
})();
