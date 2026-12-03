/* HAEUM 리뉴얼 시안 — 순수 JS, 해시 라우팅 + localStorage */
(function () {
  'use strict';

  var KEY = 'haeum-renewal-demo-v2';
  var S;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function fresh() {
    var s = clone(window.SEED);
    s.lang = 'en';
    s.payment = 'hide';
    return s;
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); S = raw ? JSON.parse(raw) : fresh(); }
    catch (e) { S = fresh(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nl(v) { return esc(v).replace(/\n/g, '<br>'); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }

  /* ---------- 아이콘 ---------- */
  var IC = {
    check: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z" fill="currentColor"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    globe: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    bag: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M5 8h14l-1 12H6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 016 0v2" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    edit: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 7l9 6 9-6" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    list: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    home: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    text: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M5 6h14M12 6v13M8 19h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    leaf: '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"><path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15zM5 19l8-8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>'
  };

  /* ---------- 제품 렌더(인라인 SVG 일러스트) ---------- */
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = Math.max(0, Math.min(255, (n >> 16) + amt));
    var g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
    var b = Math.max(0, Math.min(255, (n & 255) + amt));
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }
  var uid = 0;
  /* 용기별 유리 반사광 위치 [x, y, 높이] — 몸체 안쪽에 머물게 */
  var HL = { serum: [112, 188, 116], jar: [88, 228, 80], tube: [116, 88, 150], mist: [120, 142, 166], toner: [112, 124, 184] };
  /* p.photo(이미지 경로)가 있으면 실사 사진을, 없으면 스튜디오 조명 렌더를 쓴다 */
  function productSVG(p, view) {
    view = view || 0;
    if (p.photo) return '<img class="psvg" src="' + esc(p.photo) + '" alt="' + esc(p.name.en) + '" loading="lazy">';
    var id = 'g' + (++uid);
    var c1 = p.color, c2 = p.color2, dark = shade(c2, -70), bg1 = shade(c1, 18), bg2 = shade(c1, -4);
    var label = esc((p.name.en || '').split(' ').slice(0, 2).join(' '));
    var F = 'url(#b' + id + ')', V = 'url(#v' + id + ')', CAP = 'url(#c' + id + ')';
    var shapes, caps, lbl;
    /* shapes: 몸체 도형(FILL 자리에 채움) — 색 채움 후 같은 도형에 원통 음영을 한 번 더 덮는다 */
    switch (p.type) {
      case 'serum':
        shapes = ['<rect x="104" y="176" width="92" height="146" rx="18" fill="FILL"/>'];
        caps = '<rect x="126" y="150" width="48" height="30" rx="4" fill="' + CAP + '"/>' +
          '<path d="M134 150 C130 112 170 112 166 150 Z" fill="' + shade(dark, -10) + '"/>' +
          '<path d="M140 146 C138 124 150 120 152 128" stroke="#fff" stroke-width="3" fill="none" opacity=".25" stroke-linecap="round"/>';
        lbl = { x: 118, y: 222, w: 64, h: 64 };
        break;
      case 'jar':
        shapes = ['<rect x="78" y="214" width="144" height="108" rx="18" fill="FILL"/>'];
        caps = '<rect x="72" y="184" width="156" height="40" rx="9" fill="' + CAP + '"/>' +
          '<rect x="76" y="186" width="148" height="5" rx="2.5" fill="#fff" opacity=".22"/>';
        lbl = { x: 106, y: 240, w: 88, h: 58 };
        break;
      case 'tube':
        shapes = ['<path d="M96 70 H204 L184 290 H116 Z" fill="FILL"/>'];
        caps = '<rect x="96" y="64" width="108" height="12" rx="3" fill="' + shade(c2, -20) + '"/>' +
          '<path d="M100 66 H200" stroke="#fff" stroke-width="1" opacity=".35"/>' +
          '<rect x="114" y="288" width="72" height="36" rx="6" fill="' + CAP + '"/>';
        lbl = { x: 122, y: 140, w: 56, h: 92 };
        break;
      case 'mist':
        shapes = ['<rect x="112" y="132" width="76" height="190" rx="12" fill="FILL"/>'];
        caps = '<rect x="128" y="108" width="44" height="26" rx="4" fill="' + CAP + '"/>' +
          '<rect x="138" y="92" width="24" height="18" rx="3" fill="' + shade(dark, 20) + '"/>' +
          '<rect x="160" y="97" width="10" height="5" rx="2" fill="' + shade(dark, 20) + '"/>';
        lbl = { x: 125, y: 190, w: 50, h: 90 };
        break;
      default: /* toner */
        shapes = ['<rect x="104" y="112" width="92" height="210" rx="16" fill="FILL"/>'];
        caps = '<rect x="122" y="70" width="56" height="46" rx="7" fill="' + CAP + '"/>' +
          '<rect x="126" y="73" width="48" height="4" rx="2" fill="#fff" opacity=".2"/>';
        lbl = { x: 118, y: 180, w: 64, h: 96 };
    }
    var hl = HL[p.type] || HL.toner;
    var body = shapes.map(function (s) { return s.replace('FILL', F) + s.replace('FILL', V); }).join('') + caps +
      /* 유리 반사광(흐림 처리) */
      '<rect x="' + hl[0] + '" y="' + hl[1] + '" width="6" height="' + hl[2] + '" rx="3" fill="#fff" opacity=".6" filter="url(#s' + id + ')"/>';
    /* deco: 용기 앞에 놓는 소품(제형 스와치) / back: 용기 뒤에 까는 배경 소품(잎) — 잎이 라벨을 가리지 않게 뒤로 보낸다 */
    var deco = '', back = '';
    if (view === 1) {
      deco = '<ellipse cx="236" cy="330" rx="40" ry="11" fill="' + shade(c1, -4) + '"/>' +
        '<path d="M206 330 C210 312 262 308 270 326 C262 340 214 342 206 330 Z" fill="' + shade(c1, 10) + '" stroke="' + shade(c2, -10) + '" stroke-width="1" opacity=".95"/>' +
        '<path d="M222 322 C236 316 250 318 258 324" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>';
    } else if (view === 2) {
      back = '<g opacity=".55" filter="url(#f2' + id + ')"><path d="M18 300 C14 210 52 150 112 118 C96 196 70 262 18 300 Z" fill="' + shade(c2, -18) + '"/>' +
        '<path d="M18 300 L104 130" stroke="' + shade(c2, -45) + '" stroke-width="2"/>' +
        '<path d="M290 296 C296 214 262 160 210 132 C220 206 240 262 290 296 Z" fill="' + shade(c2, -8) + '"/>' +
        '<path d="M290 296 L216 142" stroke="' + shade(c2, -40) + '" stroke-width="2"/></g>';
    }
    var stone = shade(c1, -10);
    /* 정면 컷 받침은 용기마다 다르게: 병=돌 원기둥, 단지=낮은 석판, 튜브·미스트=받침 없이 바닥 */
    var plinth = '';
    if (view === 0 && (p.type === 'toner' || p.type === 'serum')) {
      plinth = '<rect x="58" y="322" width="184" height="40" fill="url(#p' + id + ')"/>' +
        '<ellipse cx="150" cy="362" rx="92" ry="12" fill="' + shade(stone, -26) + '"/>' +
        '<ellipse cx="150" cy="322" rx="92" ry="13" fill="' + shade(stone, 12) + '"/>';
    } else if (view === 0 && p.type === 'jar') {
      plinth = '<rect x="30" y="322" width="240" height="20" rx="3" fill="url(#p' + id + ')"/>' +
        '<rect x="30" y="318" width="240" height="8" rx="3" fill="' + shade(stone, 14) + '"/>';
    }
    return '<svg class="psvg" viewBox="0 0 300 380" role="img" aria-label="' + esc(p.name.en) + '">' +
      '<defs><linearGradient id="bg' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + bg1 + '"/><stop offset=".76" stop-color="' + bg2 + '"/><stop offset=".76" stop-color="' + shade(c1, -14) + '"/><stop offset="1" stop-color="' + shade(c1, -24) + '"/></linearGradient>' +
      '<radialGradient id="gl' + id + '" cx=".22" cy=".12" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="b' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + shade(c1, 8) + '"/><stop offset=".55" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>' +
      /* 원통 음영: 왼쪽 밝게, 오른쪽 가장자리 어둡게 */
      '<linearGradient id="v' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".14" stop-color="#fff" stop-opacity=".28"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".86" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>' +
      '<linearGradient id="c' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + shade(dark, -14) + '"/><stop offset=".3" stop-color="' + shade(dark, 34) + '"/><stop offset=".55" stop-color="' + dark + '"/><stop offset="1" stop-color="' + shade(dark, -24) + '"/></linearGradient>' +
      '<linearGradient id="p' + id + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + shade(stone, -6) + '"/><stop offset=".3" stop-color="' + shade(stone, 6) + '"/><stop offset="1" stop-color="' + shade(stone, -30) + '"/></linearGradient>' +
      '<filter id="f' + id + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter>' +
      '<filter id="s' + id + '" x="-100%" y="-20%" width="300%" height="140%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
      '<filter id="f2' + id + '" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>' +
      '<rect width="300" height="380" fill="url(#bg' + id + ')"/>' +
      '<rect width="300" height="380" fill="url(#gl' + id + ')"/>' +
      /* 창문 빛 — 벽에 비스듬히 떨어지는 부드러운 빛줄기 */
      '<path d="M190 0 H240 L160 290 H110 Z" fill="#fff" opacity=".16" filter="url(#f' + id + ')"/>' +
      '<path d="M252 0 H272 L196 290 H176 Z" fill="#fff" opacity=".12" filter="url(#f' + id + ')"/>' +
      back + plinth +
      '<ellipse cx="164" cy="324" rx="70" ry="8" fill="#000" opacity=".26" filter="url(#f' + id + ')"/>' +
      body +
      '<rect x="' + lbl.x + '" y="' + lbl.y + '" width="' + lbl.w + '" height="' + lbl.h + '" rx="2" fill="#fffdf9" opacity=".94"/>' +
      '<text x="150" y="' + (lbl.y + 19) + '" text-anchor="middle" font-size="11" letter-spacing="2.4" fill="#2b2622" font-family="Georgia, serif">HAEUM</text>' +
      '<line x1="' + (150 - 12) + '" y1="' + (lbl.y + 27) + '" x2="' + (150 + 12) + '" y2="' + (lbl.y + 27) + '" stroke="#3a332e" stroke-width=".7"/>' +
      '<text x="150" y="' + (lbl.y + 40) + '" text-anchor="middle" font-size="' + Math.min(7.6, (lbl.w - 6) / Math.max(1, label.length) * 1.9).toFixed(1) + '" fill="#3a332e" font-family="Georgia, serif">' + label + '</text>' +
      '<text x="150" y="' + (lbl.y + lbl.h - 7) + '" text-anchor="middle" font-size="6.4" fill="#6f655c" font-family="Georgia, serif">' + esc(p.size) + '</text>' +
      deco + '</svg>';
  }

  /* ---------- 성분 아이콘 — 성분명 키워드로 고른다(새 성분도 자동 매칭) ---------- */
  var ING_IC = {
    grain: '<path d="M12 3c3 3 3 7 0 10-3-3-3-7 0-10zM7 9c3 1 4.5 4 4 7.5C8 15.5 6.5 12.5 7 9zM17 9c.5 3.5-1 6.5-4 7.5-.5-3.5 1-6.5 4-7.5zM12 13v8"/>',
    leaf: '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15zM5 19l9-9M10 14h4M12 11.5V8"/>',
    drop: '<path d="M12 3.5C9 8 6.5 11 6.5 14.5a5.5 5.5 0 0011 0C17.5 11 15 8 12 3.5z"/><path d="M9.5 15a2.5 2.5 0 002.5 2.5"/>',
    lipid: '<ellipse cx="12" cy="7" rx="7" ry="2.6"/><path d="M5 7v5c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V7M5 12v5c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-5"/>',
    molecule: '<circle cx="6" cy="7" r="2.2"/><circle cx="18" cy="7" r="2.2"/><circle cx="12" cy="17" r="2.2"/><path d="M8 8l2.8 7M16 8l-2.8 7M8.2 7h7.6"/>',
    flower: '<circle cx="12" cy="12" r="2.2"/><path d="M12 9.8C10 6 10.5 3.5 12 3.5s2 2.5 0 6.3zM14.2 12c3.8-2 6.3-1.5 6.3 0s-2.5 2-6.3 0zM12 14.2c2 3.8 1.5 6.3 0 6.3s-2-2.5 0-6.3zM9.8 12C6 14 3.5 13.5 3.5 12S6 10 9.8 12z"/>',
    honey: '<path d="M12 3l7 4v10l-7 4-7-4V7z"/><path d="M12 8l3.5 2v4L12 16l-3.5-2v-4z"/>'
  };
  function ingKind(n) {
    n = n.toLowerCase();
    if (/rice/.test(n)) return 'grain';
    if (/centella|cica|artemisia|mugwort|green tea|tea leaf/.test(n)) return 'leaf';
    if (/honey/.test(n)) return 'honey';
    if (/camellia|rose|tansy|flower/.test(n)) return 'flower';
    if (/ceramide|squalane|shea|butter|oil/.test(n)) return 'lipid';
    if (/water|hyaluronic|glycerin|betaine/.test(n)) return 'drop';
    return 'molecule';
  }
  function ingIcon(name, color) {
    return '<span class="ing-ic" style="--ic:' + esc(shade(color, -60)) + ';--icbg:' + esc(shade(color, 34)) + '"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ING_IC[ingKind(name)] + '</svg></span>';
  }

  /* ---------- 언어 ---------- */
  var L = {
    en: { shop: 'Shop', story: 'Our Story', stores: 'Where to Buy', contact: 'Contact', bestsellers: 'Bestsellers', viewAll: 'View all', ritual: 'The 3-step ritual', ritualSub: 'Fewer steps, chosen carefully.', from: 'Reference price', buy: 'Where to buy', notAvail: 'Coming soon', details: 'Details', ingredients: 'Key ingredients', howto: 'How to use', reviews: 'Reviews', skin: 'Best for', texture: 'Texture', size: 'Size', related: 'You may also like', all: 'All', noProduct: 'No products match this filter.', write: 'Write a review', send: 'Send', name: 'Name', country: 'Country', message: 'Message', type: 'Topic', sent: 'Thank you — your message was sent.', regionTitle: 'Find HAEUM near you', regionSub: 'Our official site introduces the brand. Purchases are made through our partner stores in each region.', soon: 'This product is launching soon.', back: 'Back to shop', available: 'products available', checkoutPaused: 'Online checkout on this site is paused', story2: 'How we make it', rvNote: 'Reviews are selected from verified buyers at our partner stores. To share yours, leave a review where you purchased.', noReviews: 'No reviews yet.' },
    ko: { shop: '제품', story: '브랜드 이야기', stores: '구매처', contact: '문의', bestsellers: '베스트셀러', viewAll: '전체 보기', ritual: '3단계 루틴', ritualSub: '단계는 줄이고, 꼭 필요한 것만.', from: '참고 가격', buy: '구매처 보기', notAvail: '입점 예정', details: '상세 정보', ingredients: '주요 성분', howto: '사용법', reviews: '리뷰', skin: '추천 피부', texture: '제형', size: '용량', related: '함께 보면 좋은 제품', all: '전체', noProduct: '조건에 맞는 제품이 없습니다.', write: '리뷰 쓰기', send: '보내기', name: '이름', country: '국가', message: '내용', type: '문의 유형', sent: '감사합니다 — 문의가 전달되었습니다.', regionTitle: '가까운 구매처 찾기', regionSub: '공식 사이트는 브랜드 소개용입니다. 구매는 지역별 판매처에서 하실 수 있습니다.', soon: '출시 준비 중인 제품입니다.', back: '제품 목록으로', available: '개 제품 판매 중', checkoutPaused: '이 사이트의 온라인 결제는 보류 중입니다', story2: '만드는 방식', rvNote: '리뷰는 판매처에서 실제 구매한 고객의 후기 중에서 골라 싣습니다. 후기는 구매하신 판매처에 남겨 주세요.', noReviews: '아직 리뷰가 없습니다.' }
  };
  function T(k) { return L[S.lang][k]; }
  function tx(o) { return o ? (o[S.lang] || o.en || '') : ''; }
  /* 분류·피부 타입·배지·문의 유형 한글 표기 */
  var KO = {
    Toner: '토너', Essence: '에센스', Serum: '세럼', Cream: '크림', Cleanser: '클렌저', Mist: '미스트', Sun: '선케어', Eye: '아이케어', Lip: '립', Mask: '마스크',
    Dry: '건성', Oily: '지성', Combination: '복합성', Sensitive: '민감성', Normal: '중성', Dull: '칙칙한 피부', 'All skin types': '모든 피부', All: '모든 피부',
    BEST: '베스트', NEW: '신제품',
    Product: '제품', Wholesale: '도매', Shipping: '배송', Press: '취재'
  };
  function kw(v) { return S.lang === 'ko' && KO[v] ? KO[v] : v; }
  function ko(v) { return KO[v] || v; }

  /* ---------- 라우팅 ---------- */
  function parse() {
    var h = location.hash.replace(/^#\/?/, '');
    var q = {}, qi = h.indexOf('?');
    if (qi >= 0) {
      h.slice(qi + 1).split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) q[a[0]] = decodeURIComponent(a[1] || ''); });
      h = h.slice(0, qi);
    }
    return { parts: h.split('/').filter(Boolean), q: q };
  }
  function roleOf(parts) {
    if (parts[0] === 'site') return 'customer';
    if (parts[0] === 'admin') return 'admin';
    if (parts[0] === 'proposal') return 'proposal';
    return 'guide';
  }
  var ROLE_HOME = { customer: '#/site/home', admin: '#/admin/dashboard', proposal: '#/proposal', guide: '#/' };

  function getP(id) { return S.products.filter(function (p) { return p.id === id; })[0]; }

  function render() {
    var r = parse();
    if (r.q.role && roleOf(r.parts) !== r.q.role && ROLE_HOME[r.q.role]) { location.replace(ROLE_HOME[r.q.role]); return; }
    if (r.q.lang === 'en' || r.q.lang === 'ko') { S.lang = r.q.lang; save(); }
    var role = roleOf(r.parts);
    $all('#roles a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-role') === role); });
    document.body.setAttribute('data-role', role);
    var app = $('#app'), html;
    var p = r.parts;
    if (role === 'customer') html = siteShell(p, r.q);
    else if (role === 'admin') html = adminShell(p, r.q);
    else if (role === 'proposal') html = proposalView(r.q);
    else html = guideView();
    app.innerHTML = html;
    bind(role, p, r.q);
    if (window.fitFrames) window.fitFrames();
    if (r.q.sec) { var t = document.getElementById('sec-' + r.q.sec); if (t) setTimeout(function () { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30); }
    else window.scrollTo(0, 0);
  }

  /* =========================================================
     시연 안내
     ========================================================= */
  var REQS = [
    { req: '기존 사이트 소스 검토 및 작업 방식 제안', hash: '#/proposal?sec=review', where: '작업 방식 제안 › 소스 검토 체크리스트' },
    { req: '기존 사이트 수정과 아임웹·카페24 새 제작 중 권장하는 방식과 이유', hash: '#/proposal?sec=compare', where: '작업 방식 제안 › 3가지 방식 비교' },
    { req: '공식 웹사이트 디자인 리뉴얼', hash: '#/site/home', where: '해외 고객 › 메인 화면' },
    { req: '상세 페이지 개선', hash: '#/site/product/p01', where: '해외 고객 › 상품 상세' },
    { req: '전달받은 내용으로 사이트 내용 업데이트', hash: '#/admin/requests', where: '브랜드 담당자 › 수정 요청 보드' },
    { req: '50만 원 예산 안에서 수행할 수 있는 작업 범위와 완료 기준', hash: '#/proposal?sec=scope', where: '작업 방식 제안 › 범위 계산기' },
    { req: '결제 기능을 어떻게 둘지에 대한 의견', hash: '#/proposal?sec=payment', where: '작업 방식 제안 › 결제 처리 선택' },
    { req: '판매는 해외 현지 판매 사이트에 입점해 진행 · 공식 웹사이트는 브랜드 소개용', hash: '#/site/stores', where: '해외 고객 › 구매처 안내' },
    { req: '다른 작업자가 이어 받아 수정하기가 쉽지 않습니다', hash: '#/admin/content', where: '브랜드 담당자 › 사이트 문구 관리' },
    { req: '자체 개발 사이트를 이어 받아 작업할 때 기존 사이트를 최대한 살리면서 비용을 줄이는 방법', hash: '#/proposal?sec=save', where: '작업 방식 제안 › 비용 줄이는 방법' }
  ];

  function guideView() {
    var steps = [
      ['해외 고객 화면을 열어 보세요', '세련되게 바꾼 메인 → 제품 하나를 눌러 <b>개선된 상세 페이지</b>를 확인합니다. 오른쪽 위 EN/KO 로 언어를 바꿀 수 있습니다.', '#/site/home'],
      ['상세 페이지에서 "구매처 보기"를 눌러 보세요', '결제 대신 <b>지역별 판매처</b>로 연결합니다. 애플 기기 결제 문제를 피하는 방식입니다.', '#/site/product/p01'],
      ['브랜드 담당자로 바꿔 문구를 고쳐 보세요', '"사이트 문구 관리"에서 상단 공지·메인 문구를 바꾸고 저장 → 고객 화면에 바로 반영됩니다.', '#/admin/content'],
      ['상품을 수정해 보세요', '"상품 관리"에서 슬리핑 마스크를 <b>공개</b>로 바꾸거나 색·용기 모양을 바꾸면 제품 목록·상세에 그대로 나옵니다.', '#/admin/product/p10'],
      ['작업 방식 제안을 확인하세요', '소스 검토 항목을 체크하면 <b>기존 수정 / 아임웹 새 제작</b> 중 권장안이 바뀝니다. 50만 원 범위도 직접 조정해 볼 수 있습니다.', '#/proposal']
    ];
    return '<div class="wrap guide">' +
      '<section class="g-hero"><p class="eyebrow">화장품 브랜드 공식 웹사이트 리뉴얼</p>' +
      '<h1>이미 절반은 만들어 둔 리뉴얼 시안입니다</h1>' +
      '<p class="lead">가상의 화장품 브랜드 <b>HAEUM</b>으로 리뉴얼 결과를 미리 그려 보았습니다. 해외 고객이 보는 사이트, 대표님이 직접 문구를 바꾸는 화면, 그리고 "기존 사이트를 고칠지 / 아임웹으로 새로 만들지" 판단 근거를 한곳에 모았습니다.</p></section>' +
      '<div class="grid-2">' +
      '<section class="card"><h2 class="card-t">시연 가이드 — 이렇게 눌러 보세요</h2><ol class="steps">' +
      steps.map(function (s, i) { return '<li><span class="num">' + (i + 1) + '</span><div><b>' + s[0] + '</b><p>' + s[1] + '</p><a class="link" href="' + s[2] + '">바로 열기 ' + IC.arrow + '</a></div></li>'; }).join('') +
      '</ol></section>' +
      '<section class="card"><h2 class="card-t">세 가지 보기</h2><div class="role-cards">' +
      '<a class="role-card" href="#/site/home"><span class="rc-ic">' + IC.globe + '</span><b>해외 고객으로 보기</b><span>브랜드 소개 · 제품 · 상세 · 구매처 · 문의 (모바일 우선)</span></a>' +
      '<a class="role-card" href="#/admin/dashboard"><span class="rc-ic">' + IC.edit + '</span><b>브랜드 담당자로 보기</b><span>개발 지식 없이 문구·상품·수정요청·문의 관리</span></a>' +
      '<a class="role-card" href="#/proposal"><span class="rc-ic">' + IC.list + '</span><b>작업 방식 제안</b><span>소스 검토 · 방식 비교 · 50만 원 범위 · 결제 의견</span></a>' +
      '</div></section></div>' +
      '<section class="card"><h2 class="card-t">요구사항 ↔ 화면 대응표</h2><p class="muted sm">발주 문구를 그대로 옮겼습니다. 오른쪽을 누르면 해당 화면이 열립니다.</p>' +
      '<table class="tbl rtable"><thead><tr><th>발주 문구</th><th>확인할 화면</th></tr></thead><tbody>' +
      REQS.map(function (r) { return '<tr><td data-l="발주 문구">“' + esc(r.req) + '”</td><td data-l="화면"><a class="link" href="' + r.hash + '">' + esc(r.where) + ' ' + IC.arrow + '</a></td></tr>'; }).join('') +
      '</tbody></table></section></div>';
  }

  /* =========================================================
     해외 고객 사이트
     ========================================================= */
  function siteShell(p, q) {
    var page = p[1] || 'home', inner;
    if (page === 'shop') inner = shopView(q);
    else if (page === 'product') inner = productView(p[2]);
    else if (page === 'about') inner = aboutView();
    else if (page === 'stores') inner = storesView();
    else if (page === 'contact') inner = contactView(q);
    else inner = homeView();
    var c = S.content;
    var nav = [['home', 'HAEUM', ''], ['shop', T('shop')], ['about', T('story')], ['stores', T('stores')], ['contact', T('contact')]];
    return '<div class="site">' +
      (c.notice.on ? '<div class="s-notice">' + esc(tx(c.notice)) + '</div>' : '') +
      '<header class="s-head"><div class="s-in">' +
      '<a class="s-logo" href="#/site/home">HAEUM<small>' + esc(S.brand.sub) + '</small></a>' +
      '<nav class="s-nav">' + nav.slice(1).map(function (n) { return '<a href="#/site/' + n[0] + '" class="' + (page === n[0] ? 'on' : '') + '">' + esc(n[1]) + '</a>'; }).join('') + '</nav>' +
      '<div class="lang" role="group" aria-label="Language"><button data-lang="en" class="' + (S.lang === 'en' ? 'on' : '') + '">EN</button><button data-lang="ko" class="' + (S.lang === 'ko' ? 'on' : '') + '">KO</button></div>' +
      '</div></header>' + inner +
      '<footer class="s-foot"><div class="s-in"><div><b class="s-logo sm">HAEUM</b><p>' + (S.lang === 'en' ? 'Gentle skincare from Seoul. Available at partner stores in each region.' : '서울의 순한 스킨케어. 지역별 판매처에서 만나보세요.') + '</p></div>' +
      '<nav>' + nav.slice(1).map(function (n) { return '<a href="#/site/' + n[0] + '">' + esc(n[1]) + '</a>'; }).join('') + '</nav>' +
      '<p class="fine">© HAEUM (가상 브랜드) · ' + (S.lang === 'en' ? 'Cosmetic products are not intended to diagnose or treat any condition.' : '화장품은 질병의 예방·치료를 위한 제품이 아닙니다.') + '</p></div></footer></div>';
  }

  function pubs() { return S.products.filter(function (p) { return p.published; }); }

  function card(p) {
    return '<a class="pcard" href="#/site/product/' + p.id + '">' +
      '<div class="pimg">' + productSVG(p, 0) + (p.badge ? '<span class="pbadge">' + esc(kw(p.badge)) + '</span>' : '') + '</div>' +
      '<div class="pinfo"><span class="pcat">' + esc(kw(p.category)) + '</span><b>' + esc(tx(p.name)) + '</b><span class="ptag">' + esc(tx(p.tagline)) + '</span>' +
      '<span class="pmeta">' + (p.rating ? '<span class="stars">' + IC.star + ' ' + p.rating.toFixed(1) + '</span>' : '') + '<span>$' + p.price + ' · ' + esc(p.size) + '</span></span></div></a>';
  }

  function homeView() {
    var c = S.content, hp = getP(c.hero.product) || pubs()[0];
    var best = pubs().filter(function (p) { return p.badge; }).slice(0, 4);
    if (best.length < 4) best = best.concat(pubs().filter(function (p) { return !p.badge; }).slice(0, 4 - best.length));
    var ritual = ['p04', 'p01', 'p03'].map(getP).filter(function (x) { return x && x.published; });
    return '<section class="s-hero"><div class="s-in hero-grid">' +
      '<div class="hero-copy"><p class="eyebrow">' + (S.lang === 'en' ? 'Seoul · Since 2024' : '서울 · 2024년부터') + '</p>' +
      '<h1 class="serif">' + nl(S.lang === 'en' ? c.hero.en : c.hero.ko) + '</h1>' +
      '<p class="lead">' + esc(S.lang === 'en' ? c.hero.subEn : c.hero.subKo) + '</p>' +
      '<div class="row"><a class="btn btn-dark" href="#/site/shop">' + T('shop') + ' ' + IC.arrow + '</a><a class="btn btn-line" href="#/site/about">' + T('story') + '</a></div></div>' +
      (hp ? '<a class="hero-art" href="#/site/product/' + hp.id + '">' + productSVG(hp, 2) + '<span class="hero-cap">' + esc(tx(hp.name)) + IC.arrow + '</span></a>' : '') +
      '</div></section>' +
      '<section class="s-values"><div class="s-in">' + c.values.map(function (v) { return '<div>' + IC.leaf + '<span>' + esc(tx(v)) + '</span></div>'; }).join('') + '</div></section>' +
      '<section class="s-sec"><div class="s-in"><div class="sec-head"><h2 class="serif">' + T('bestsellers') + '</h2><a class="link" href="#/site/shop">' + T('viewAll') + ' ' + IC.arrow + '</a></div>' +
      '<div class="pgrid">' + best.map(card).join('') + '</div></div></section>' +
      (ritual.length ? '<section class="s-sec alt"><div class="s-in"><div class="sec-head"><div><h2 class="serif">' + T('ritual') + '</h2><p class="muted">' + T('ritualSub') + '</p></div></div><div class="ritual">' +
        ritual.map(function (p, i) { return '<a href="#/site/product/' + p.id + '" class="rit"><span class="rit-n">0' + (i + 1) + '</span><div class="rit-img">' + productSVG(p, 1) + '</div><div class="rit-txt"><b>' + esc(tx(p.name)) + '</b><span class="muted sm">' + esc(tx(p.tagline)) + '</span></div></a>'; }).join('') +
        '</div></div></section>' : '') +
      '<section class="s-sec"><div class="s-in story-strip"><div><p class="eyebrow">' + T('story') + '</p><p class="serif quote">' + esc(tx(c.story).split('. ')[0].replace(/\.$/, '')) + '.</p><a class="link" href="#/site/about">' + T('story') + ' ' + IC.arrow + '</a></div>' +
      '<div class="store-mini"><p class="eyebrow">' + T('stores') + '</p>' + storeList(true) + '</div></div></section>';
  }

  function storeList(compact) {
    return '<div class="stores' + (compact ? ' compact' : '') + '">' + Object.keys(S.stores).map(function (k) {
      var n = pubs().filter(function (p) { return p.stores.indexOf(k) >= 0; }).length;
      return '<button class="store" data-store="' + k + '">' + IC.globe + '<span><b>' + esc(tx(S.stores[k])) + '</b><small>' + n + (S.lang === 'en' ? ' ' + T('available') : T('available')) + '</small></span>' + IC.arrow + '</button>';
    }).join('') + '</div>';
  }

  var CATS = ['All', 'Toner', 'Essence', 'Serum', 'Cream', 'Cleanser', 'Mist', 'Sun', 'Eye', 'Lip', 'Mask'];
  function shopView(q) {
    var cat = q.cat || 'All', skin = q.skin || '';
    var list = pubs().filter(function (p) { return (cat === 'All' || p.category === cat) && (!skin || p.skin.indexOf(skin) >= 0 || p.skin[0].indexOf('All') === 0); });
    var cats = CATS.filter(function (c) { return c === 'All' || pubs().some(function (p) { return p.category === c; }); });
    var skins = ['Dry', 'Oily', 'Combination', 'Sensitive', 'Normal'];
    return '<section class="s-sec"><div class="s-in"><h1 class="serif page-t">' + T('shop') + '</h1>' +
      '<div class="filters"><div class="chips">' + cats.map(function (c) { return '<a class="chip' + (c === cat ? ' on' : '') + '" href="#/site/shop?cat=' + c + (skin ? '&skin=' + skin : '') + '">' + (c === 'All' ? T('all') : esc(kw(c))) + '</a>'; }).join('') + '</div>' +
      '<label class="sel-l"><span class="sel-txt">' + T('skin') + '</span><select id="skinSel" aria-label="' + T('skin') + '"><option value="">' + (S.lang === 'en' ? 'All skin' : '모든 피부') + '</option>' + skins.map(function (s) { return '<option value="' + s + '"' + (s === skin ? ' selected' : '') + '>' + esc(kw(s)) + '</option>'; }).join('') + '</select></label></div>' +
      (list.length ? '<div class="pgrid">' + list.map(card).join('') + '</div>' : '<div class="empty">' + IC.leaf + '<p>' + T('noProduct') + '</p><a class="btn btn-line" href="#/site/shop">' + T('all') + '</a></div>') +
      '</div></section>';
  }

  function productView(id) {
    var p = getP(id);
    if (!p || !p.published) {
      return '<section class="s-sec"><div class="s-in"><div class="empty">' + IC.leaf + '<p>' + (p ? T('soon') : (S.lang === 'en' ? 'Product not found.' : '제품을 찾을 수 없습니다.')) + '</p><a class="btn btn-line" href="#/site/shop">' + T('back') + '</a></div></div></section>';
    }
    var rel = pubs().filter(function (x) { return x.id !== p.id; }).slice(0, 4);
    var avg = p.reviews.length ? (p.reviews.reduce(function (a, r) { return a + r.rating; }, 0) / p.reviews.length) : 0;
    var regions = Object.keys(S.stores);
    return '<section class="s-sec pd"><div class="s-in">' +
      '<nav class="crumb"><a href="#/site/shop">' + T('shop') + '</a> / <a href="#/site/shop?cat=' + p.category + '">' + esc(kw(p.category)) + '</a> / <span>' + esc(tx(p.name)) + '</span></nav>' +
      '<div class="pd-grid"><div class="gallery"><div class="g-main" id="gMain">' + productSVG(p, 0) + '</div>' +
      '<div class="g-thumbs">' + [0, 1, 2].map(function (v) { return '<button class="g-th' + (v === 0 ? ' on' : '') + '" data-view="' + v + '" aria-label="view ' + (v + 1) + '">' + productSVG(p, v) + '</button>'; }).join('') + '</div></div>' +
      '<div class="pd-info"><span class="pcat">' + esc(kw(p.category)) + (p.badge ? ' · <b class="accent">' + esc(kw(p.badge)) + '</b>' : '') + '</span>' +
      '<h1 class="serif">' + esc(tx(p.name)) + '</h1><p class="lead">' + esc(tx(p.tagline)) + '</p>' +
      (avg ? '<a href="#rv" class="stars big">' + IC.star + ' ' + avg.toFixed(1) + ' <span class="muted">(' + p.reviews.length + ' ' + T('reviews') + ')</span></a>' : '') +
      '<dl class="facts"><div><dt>' + T('size') + '</dt><dd>' + esc(p.size) + '</dd></div><div><dt>' + T('texture') + '</dt><dd>' + esc(tx(p.texture)) + '</dd></div><div><dt>' + T('from') + '</dt><dd>$' + p.price + '</dd></div></dl>' +
      '<div class="skin-chips"><span class="muted sm">' + T('skin') + '</span>' + p.skin.map(function (s) { return '<span class="tag">' + esc(kw(s)) + '</span>'; }).join('') + '</div>' +
      '<ul class="benefits">' + p.benefits.map(function (b) { return '<li>' + IC.check + '<span>' + esc(tx(b)) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="buybox" id="buy"><b class="buy-t">' + IC.bag + ' ' + T('buy') + '</b>' +
      regions.map(function (k) {
        var ok = p.stores.indexOf(k) >= 0;
        return '<button class="buy-btn" data-store="' + k + '"' + (ok ? '' : ' disabled') + '><span>' + esc(tx(S.stores[k])) + '</span><small>' + (ok ? IC.arrow : T('notAvail')) + '</small></button>';
      }).join('') +
      (S.payment === 'keep' ? '<p class="pay-note">' + T('checkoutPaused') + '</p>' : '') +
      '</div></div></div>' +
      '<nav class="pd-tabs" id="pdTabs"><a href="#pd-details">' + T('details') + '</a><a href="#pd-ing">' + T('ingredients') + '</a><a href="#pd-how">' + T('howto') + '</a><a href="#rv">' + T('reviews') + ' ' + p.reviews.length + '</a></nav>' +
      '<section class="pd-sec" id="pd-details"><h2 class="serif">' + T('details') + '</h2><p class="pd-desc">' + esc(tx(p.desc)) + '</p></section>' +
      '<section class="pd-sec" id="pd-ing"><h2 class="serif">' + T('ingredients') + '</h2><div class="ing">' + p.ingredients.map(function (g) { return '<div class="ing-c">' + ingIcon(g.name, p.color2) + '<b>' + esc(g.name) + '</b><span class="muted">' + esc(tx(g)) + '</span></div>'; }).join('') + '</div></section>' +
      '<section class="pd-sec" id="pd-how"><h2 class="serif">' + T('howto') + '</h2><ol class="how">' + p.howto.map(function (h, i) { return '<li><span>' + (i + 1) + '</span><p>' + esc(tx(h)) + '</p></li>'; }).join('') + '</ol></section>' +
      '<section class="pd-sec" id="rv"><div class="sec-head"><h2 class="serif">' + T('reviews') + '</h2>' + (S.lang === 'ko' && p.reviews.length ? '<span class="muted sm">해외 고객 리뷰는 원문(영어) 그대로 보여 드립니다</span>' : '') + '</div>' +
      (p.reviews.length ? '<div class="reviews">' + p.reviews.map(function (r) { return '<article class="rv"><div class="rv-top"><span class="rv-stars">' + stars(r.rating) + '</span><span class="muted sm">' + esc(r.date) + '</span></div><p>' + esc(r.text) + '</p><span class="muted sm">' + esc(r.name) + ' · ' + esc(r.country) + '</span></article>'; }).join('') + '</div>' : '<div class="empty sm">' + T('noReviews') + '</div>') +
      '<p class="rv-note">' + IC.bag + '<span>' + T('rvNote') + '</span></p></section>' +
      '<section class="pd-sec"><h2 class="serif">' + T('related') + '</h2><div class="pgrid">' + rel.map(card).join('') + '</div></section>' +
      '</div><div class="m-cta"><span><b>' + esc(tx(p.name)) + '</b><small>$' + p.price + ' · ' + esc(p.size) + '</small></span><a class="btn btn-dark" href="#buy" id="mBuy">' + T('buy') + '</a></div></section>';
  }
  function stars(n) { var s = ''; for (var i = 0; i < 5; i++) s += '<span class="' + (i < n ? 'on' : '') + '">' + IC.star + '</span>'; return s; }

  function aboutView() {
    var c = S.content;
    var steps = S.lang === 'en'
      ? [['Formulate', 'Short ingredient lists, built around one hero ingredient.'], ['Panel test', 'Every formula is tried on a sensitive-skin panel before launch.'], ['Package', 'Recyclable glass and PCR plastic wherever possible.'], ['Partner', 'Sold through trusted partner stores in each region.']]
      : [['처방', '하나의 대표 성분을 중심으로 짧은 전성분.'], ['패널 테스트', '출시 전 민감 피부 패널 테스트.'], ['패키지', '가능한 한 재활용 유리·PCR 플라스틱.'], ['판매처', '지역별 신뢰할 수 있는 판매처에서 판매.']];
    return '<section class="s-sec"><div class="s-in about"><p class="eyebrow">' + T('story') + '</p><h1 class="serif page-t">' + (S.lang === 'en' ? 'The sound of the sea at dawn' : '새벽 바다의 소리') + '</h1>' +
      '<div class="about-grid"><div class="about-col"><p class="about-txt">' + esc(tx(c.story)) + '</p>' +
      '<ul class="about-vals">' + c.values.map(function (v) { return '<li>' + IC.leaf + '<span>' + esc(tx(v)) + '</span></li>'; }).join('') + '</ul>' +
      '<div class="about-facts"><div><b>' + pubs().length + '</b><span>' + (S.lang === 'en' ? 'products' : '개 제품') + '</span></div>' +
      '<div><b>' + Object.keys(S.stores).length + '</b><span>' + (S.lang === 'en' ? 'partner regions' : '개 판매 지역') + '</span></div>' +
      '<div><b>3</b><span>' + (S.lang === 'en' ? 'hero ingredients' : '가지 대표 성분') + '</span></div></div>' +
      '<div class="row"><a class="btn btn-dark" href="#/site/shop">' + T('shop') + ' ' + IC.arrow + '</a><a class="btn btn-line" href="#/site/stores">' + T('stores') + '</a></div></div>' +
      '<div class="about-art">' + productSVG(getP('p03') || pubs()[0], 2) + '</div></div>' +
      '<h2 class="serif">' + T('story2') + '</h2><ol class="timeline">' + steps.map(function (s, i) { return '<li><span>0' + (i + 1) + '</span><b>' + s[0] + '</b><p>' + s[1] + '</p></li>'; }).join('') + '</ol></div></section>';
  }

  function storesView() {
    return '<section class="s-sec"><div class="s-in"><h1 class="serif page-t">' + T('regionTitle') + '</h1><p class="lead">' + T('regionSub') + '</p>' +
      '<div class="region-grid">' + Object.keys(S.stores).map(function (k) {
        var list = pubs().filter(function (p) { return p.stores.indexOf(k) >= 0; });
        return '<article class="card region"><div class="region-h">' + IC.globe + '<b>' + esc(tx(S.stores[k])) + '</b><span class="tag">' + list.length + '</span></div>' +
          (list.length ? '<ul>' + list.map(function (p) { return '<li><a href="#/site/product/' + p.id + '">' + esc(tx(p.name)) + '</a><span class="muted sm">$' + p.price + '</span></li>'; }).join('') + '</ul>' : '<p class="muted">' + T('notAvail') + '</p>') +
          '<button class="btn btn-line btn-sm" data-store="' + k + '">' + (S.lang === 'en' ? 'Visit store' : '판매처 가기') + ' ' + IC.arrow + '</button></article>';
      }).join('') + '</div></div></section>';
  }

  function contactView(q) {
    if (q.sent) {
      return '<section class="s-sec"><div class="s-in narrow"><div class="empty">' + IC.mail + '<p>' + T('sent') + '</p><a class="btn btn-line" href="#/site/home">HAEUM</a></div></div></section>';
    }
    var types = ['Product', 'Wholesale', 'Shipping', 'Press'];
    return '<section class="s-sec"><div class="s-in narrow"><h1 class="serif page-t">' + T('contact') + '</h1><p class="lead">' + (S.lang === 'en' ? 'Questions about products, partnerships or press — we reply within 2 business days.' : '제품·제휴·취재 문의를 남겨 주세요. 영업일 기준 2일 안에 답변드립니다.') + '</p>' +
      '<form class="card form" id="ctForm"><div class="f-row"><label>' + T('name') + ' *<input name="name" required maxlength="30"></label><label>' + T('country') + ' *<input name="country" required maxlength="30" placeholder="e.g. Japan"></label></div>' +
      '<div class="f-row"><label>' + T('type') + '<select name="type">' + types.map(function (t) { return '<option value="' + t + '">' + esc(kw(t)) + '</option>'; }).join('') + '</select></label>' +
      '<label>' + (S.lang === 'en' ? 'Product' : '제품') + '<select name="product"><option value="">—</option>' + pubs().map(function (p) { return '<option value="' + p.id + '"' + (q.p === p.id ? ' selected' : '') + '>' + esc(p.name.en) + '</option>'; }).join('') + '</select></label></div>' +
      '<label>' + T('message') + ' *<textarea name="message" rows="5" required maxlength="600"></textarea></label>' +
      '<p class="muted sm">' + (S.lang === 'en' ? 'Demo: messages go to the brand manager screen.' : '시안: 보낸 문의는 브랜드 담당자 화면 "고객 문의"에 쌓입니다.') + '</p>' +
      '<div class="send-row"><button class="btn btn-dark" type="submit" id="ctBtn" disabled>' + T('send') + '</button>' +
      '<span class="send-hint" id="ctHint">' + (S.lang === 'en' ? 'Fill in the fields marked * (name, country, message) to send.' : '* 표시 항목(이름·국가·내용)을 채우면 보낼 수 있습니다.') + '</span></div></form></div></section>';
  }

  /* =========================================================
     브랜드 담당자(관리)
     ========================================================= */
  var ST = { todo: '접수', doing: '작업 중', done: '반영 완료' };
  function adminShell(p, q) {
    var page = p[1] || 'dashboard', inner;
    if (page === 'products') inner = aProducts();
    else if (page === 'product') inner = aProductEdit(p[2]);
    else if (page === 'content') inner = aContent();
    else if (page === 'requests') inner = aRequests(q);
    else if (page === 'inquiries') inner = aInquiries(q);
    else { page = 'dashboard'; inner = aDash(); }
    var newQ = S.inquiries.filter(function (x) { return x.status === 'new'; }).length;
    var openR = S.requests.filter(function (x) { return x.status !== 'done'; }).length;
    var nav = [['dashboard', '한눈에 보기', IC.home], ['products', '상품 관리', IC.bag], ['content', '사이트 문구 관리', IC.text], ['requests', '수정 요청 보드', IC.list, openR], ['inquiries', '고객 문의', IC.mail, newQ]];
    var cur = page === 'product' ? 'products' : page;
    return '<div class="admin"><aside class="a-side"><div class="a-brand">HAEUM <small>사이트 관리</small></div><nav>' +
      nav.map(function (n) { return '<a href="#/admin/' + n[0] + '" class="' + (cur === n[0] ? 'on' : '') + '">' + n[2] + '<span>' + n[1] + '</span>' + (n[3] ? '<em class="cnt">' + n[3] + '</em>' : '') + '</a>'; }).join('') +
      '</nav><a class="a-view" href="#/site/home">' + IC.eye + '<span>고객 화면 보기</span></a></aside><div class="a-main">' + inner + '</div></div>';
  }

  function aDash() {
    var pub = pubs().length, hidden = S.products.length - pub;
    var newQ = S.inquiries.filter(function (x) { return x.status === 'new'; });
    var open = S.requests.filter(function (x) { return x.status !== 'done'; });
    var done = S.requests.filter(function (x) { return x.status === 'done'; });
    var links = S.products.reduce(function (a, p) { return a + p.stores.length; }, 0);
    return '<div class="a-head"><div><h1>한눈에 보기</h1><p class="muted">개발자 없이 대표님이 직접 확인·수정하는 화면입니다.</p></div><a class="btn btn-ghost" href="#/site/home">' + IC.eye + ' 고객 화면</a></div>' +
      '<div class="kpis"><a class="kpi" href="#/admin/products"><span>공개 중 상품</span><b>' + pub + '</b><small>비공개 ' + hidden + '건</small></a>' +
      '<a class="kpi" href="#/admin/requests"><span>진행 중 수정 요청</span><b>' + open.length + '</b><small>전체 ' + S.requests.length + '건</small></a>' +
      '<a class="kpi" href="#/admin/inquiries"><span>답변 기다리는 문의</span><b>' + newQ.length + '</b><small>전체 ' + S.inquiries.length + '건</small></a>' +
      '<a class="kpi" href="#/site/stores"><span>판매처 연결</span><b>' + links + '</b><small>상품 × 지역</small></a></div>' +
      '<div class="grid-2"><section class="card"><div class="sec-head"><h2 class="card-t">진행 중 수정 요청</h2><a class="link" href="#/admin/requests">전체 ' + IC.arrow + '</a></div>' +
      (open.length ? '<ul class="mini-list">' + open.slice(0, 5).map(function (r) { return '<li><span class="badge st-' + r.status + '">' + ST[r.status] + '</span><span class="ml-t">' + esc(r.title) + '</span><span class="muted sm">' + r.date.slice(5) + '</span></li>'; }).join('') + '</ul>' : '<div class="empty sm">진행 중인 요청이 없습니다.</div>') + '</section>' +
      '<section class="card"><div class="sec-head"><h2 class="card-t">새 고객 문의</h2><a class="link" href="#/admin/inquiries">전체 ' + IC.arrow + '</a></div>' +
      (newQ.length ? '<ul class="mini-list">' + newQ.slice(0, 5).map(function (r) { return '<li><span class="badge st-new">' + esc(ko(r.type)) + '</span><span class="ml-t">' + esc(r.name) + ' · ' + esc(r.country) + '</span><span class="muted sm">' + r.date.slice(5) + '</span></li>'; }).join('') + '</ul>' : '<div class="empty sm">새 문의가 없습니다.</div>') + '</section></div>' +
      '<div class="grid-2"><section class="card"><div class="sec-head"><h2 class="card-t">최근 반영 완료</h2><a class="link" href="#/admin/requests?f=done">전체 ' + IC.arrow + '</a></div>' +
      (done.length ? '<ul class="mini-list">' + done.slice(0, 5).map(function (r) { return '<li><span class="badge st-done">' + IC.check + '</span><span class="ml-t">' + esc(r.title) + '</span><span class="muted sm">' + r.date.slice(5) + '</span></li>'; }).join('') + '</ul>' : '<div class="empty sm">아직 반영 완료된 요청이 없습니다.</div>') +
      '<p class="hint">요청 → 작업 중 → 반영 완료 기록이 남아, 다음 작업자가 이어받아도 무엇이 바뀌었는지 바로 압니다.</p></section>' +
      '<section class="card"><div class="sec-head"><h2 class="card-t">판매처 링크 점검</h2><span class="muted sm">' + esc(S.linkCheck.date) + ' 점검</span></div><ul class="mini-list">' +
      Object.keys(S.stores).map(function (k) {
        var st = S.linkCheck.results[k] || 'ok', n = pubs().filter(function (p) { return p.stores.indexOf(k) >= 0; }).length;
        var lab = { ok: ['정상', 'st-done'], slow: ['응답 느림', 'st-todo'] }[st] || ['확인 필요', 'st-new'];
        return '<li><span class="ml-t"><b>' + esc(S.stores[k].ko) + '</b> <span class="muted sm">상품 ' + n + '개 연결</span></span><span class="badge ' + lab[1] + '">' + lab[0] + '</span></li>';
      }).join('') + '</ul><button class="btn btn-ghost btn-sm lc-btn" type="button" id="lcBtn">지금 다시 점검</button></section></div>' +
      '<section class="card phone-card"><div class="phone-copy"><h2 class="card-t">휴대폰에서도 그대로 고칩니다</h2><p class="muted">대표님이 이동 중에 휴대폰으로 공지 문구를 바꾸는 상황입니다. 미리보기는 이 시안의 관리 화면을 휴대폰 폭(390px)으로 그대로 연 것입니다. 휴대폰에서 같은 주소를 열면 이 화면으로 저장·반영까지 할 수 있습니다.</p>' +
      '<ul class="done-list">' + ['왼쪽 메뉴는 위쪽 가로 탭으로 바뀝니다', '표는 카드형으로 바뀌어 한 손으로 읽힙니다', '입력칸이 한 줄에 하나씩 넓게 펼쳐집니다'].map(function (t) { return '<li>' + IC.check + '<span>' + t + '</span></li>'; }).join('') + '</ul>' +
      '<a class="btn btn-line btn-sm" href="#/admin/content">사이트 문구 관리 열기 ' + IC.arrow + '</a></div>' +
      '<div class="phone"><iframe src="index.html#/admin/content?embed=1" title="휴대폰 화면 미리보기 — 사이트 문구 관리" tabindex="-1"></iframe></div></section>';
  }

  function aProducts() {
    return '<div class="a-head"><div><h1>상품 관리</h1><p class="muted">공개 여부·문구·판매처를 바꾸면 고객 화면에 바로 반영됩니다.</p></div><a class="btn btn-dark" href="#/admin/product/new">' + IC.plus + ' 상품 추가</a></div>' +
      '<table class="tbl card"><thead><tr><th></th><th>상품명</th><th>분류</th><th>참고 가격</th><th>판매처</th><th>리뷰</th><th>공개</th><th></th></tr></thead><tbody>' +
      S.products.map(function (p) {
        return '<tr><td class="td-img">' + productSVG(p, 0) + '</td><td data-l="상품명"><b>' + esc(p.name.ko) + '</b><br><span class="muted sm">' + esc(p.name.en) + '</span></td>' +
          '<td data-l="분류">' + esc(ko(p.category)) + '</td><td data-l="참고 가격">$' + p.price + '</td><td data-l="판매처">' + (p.stores.length ? p.stores.length + '곳' : '<span class="muted">없음</span>') + '</td><td data-l="리뷰">' + p.reviews.length + '</td>' +
          '<td data-l="공개"><label class="switch"><input type="checkbox" data-pub="' + p.id + '"' + (p.published ? ' checked' : '') + '><span></span></label></td>' +
          '<td class="td-act"><a class="btn btn-ghost btn-sm" href="#/admin/product/' + p.id + '">' + IC.edit + ' 수정</a></td></tr>';
      }).join('') + '</tbody></table>';
  }

  var TYPES = { toner: '긴 병(토너·에센스)', serum: '스포이트 병(세럼)', jar: '단지(크림·마스크)', tube: '튜브(클렌저·선케어)', mist: '스프레이(미스트)' };
  function blank() {
    return { id: 'p' + Date.now().toString(36), type: 'toner', category: 'Toner', color: '#efe7dc', color2: '#bfa88c', size: '100 ml', price: 20, badge: 'NEW', published: false, rating: 0,
      name: { en: '', ko: '' }, tagline: { en: '', ko: '' }, desc: { en: '', ko: '' }, texture: { en: '', ko: '' }, skin: ['Normal'],
      benefits: [], ingredients: [], howto: [], stores: [], reviews: [] };
  }
  function lines(arr, f) { return arr.map(f).join('\n'); }

  function aProductEdit(id) {
    var isNew = id === 'new';
    var p = isNew ? blank() : getP(id);
    if (!p) return '<div class="empty">상품을 찾을 수 없습니다. <a class="link" href="#/admin/products">목록으로</a></div>';
    var cats = CATS.slice(1);
    return '<div class="a-head"><div><a class="link sm" href="#/admin/products">← 상품 관리</a><h1>' + (isNew ? '새 상품 추가' : esc(p.name.ko) + ' 수정') + '</h1></div>' +
      (isNew ? '' : '<a class="btn btn-ghost" href="#/site/product/' + p.id + '">' + IC.eye + ' 상세 페이지 보기</a>') + '</div>' +
      '<form id="pForm" class="edit-grid" data-id="' + p.id + '" data-new="' + (isNew ? 1 : 0) + '"><div class="edit-main">' +
      '<section class="card form"><h2 class="card-t">기본 정보</h2>' +
      '<div class="f-row"><label>상품명 (영문) *<input name="name_en" value="' + esc(p.name.en) + '" required></label><label>상품명 (한글)<input name="name_ko" value="' + esc(p.name.ko) + '"></label></div>' +
      '<div class="f-row"><label>한 줄 소개 (영문)<input name="tag_en" value="' + esc(p.tagline.en) + '"></label><label>한 줄 소개 (한글)<input name="tag_ko" value="' + esc(p.tagline.ko) + '"></label></div>' +
      '<div class="f-row f-4"><label>분류<select name="category">' + cats.map(function (c) { return '<option value="' + c + '"' + (c === p.category ? ' selected' : '') + '>' + ko(c) + '</option>'; }).join('') + '</select></label>' +
      '<label>용량<input name="size" value="' + esc(p.size) + '"></label><label>참고 가격($)<input name="price" type="number" min="0" value="' + p.price + '"></label>' +
      '<label>배지<select name="badge">' + ['', 'NEW', 'BEST'].map(function (b) { return '<option value="' + b + '"' + (b === p.badge ? ' selected' : '') + '>' + (b || '없음') + '</option>'; }).join('') + '</select></label></div></section>' +
      '<section class="card form"><h2 class="card-t">상세 페이지 문구</h2>' +
      '<div class="f-row"><label>설명 (영문)<textarea name="desc_en" rows="4">' + esc(p.desc.en) + '</textarea></label><label>설명 (한글)<textarea name="desc_ko" rows="4">' + esc(p.desc.ko) + '</textarea></label></div>' +
      '<div class="f-row"><label>핵심 효과 — 한 줄에 하나 (영문 | 한글)<textarea name="benefits" rows="4">' + esc(lines(p.benefits, function (b) { return b.en + ' | ' + b.ko; })) + '</textarea></label>' +
      '<label>주요 성분 — 성분명 | 영문 설명 | 한글 설명<textarea name="ingredients" rows="4">' + esc(lines(p.ingredients, function (g) { return g.name + ' | ' + g.en + ' | ' + g.ko; })) + '</textarea></label></div>' +
      '<label>사용법 — 한 줄에 한 단계 (영문 | 한글)<textarea name="howto" rows="3">' + esc(lines(p.howto, function (h) { return h.en + ' | ' + h.ko; })) + '</textarea></label>' +
      '<p class="hint">"|" 기호로 영문과 한글을 나눕니다. 문서 편집하듯 고치면 됩니다.</p></section>' +
      '<section class="card form"><h2 class="card-t">판매처 (구매처 보기 버튼)</h2><div class="checks">' +
      Object.keys(S.stores).map(function (k) { return '<label class="chk"><input type="checkbox" name="store" value="' + k + '"' + (p.stores.indexOf(k) >= 0 ? ' checked' : '') + '><span>' + esc(S.stores[k].ko) + '</span></label>'; }).join('') +
      '</div><p class="hint">체크하지 않은 지역은 상세 페이지에서 "입점 예정"으로 표시됩니다.</p></section></div>' +
      '<aside class="edit-side"><section class="card"><h2 class="card-t">미리보기</h2><div class="prev" id="prev">' + productSVG(p, 0) + '</div>' +
      '<div class="form"><label>용기 모양<select name="type">' + Object.keys(TYPES).map(function (k) { return '<option value="' + k + '"' + (k === p.type ? ' selected' : '') + '>' + TYPES[k] + '</option>'; }).join('') + '</select></label>' +
      '<div class="f-row"><label>메인 색<input type="color" name="color" value="' + p.color + '"></label><label>보조 색<input type="color" name="color2" value="' + p.color2 + '"></label></div>' +
      '<label class="chk big"><input type="checkbox" name="published"' + (p.published ? ' checked' : '') + '><span>고객 화면에 공개</span></label></div></section>' +
      '<div class="save-bar"><button class="btn btn-dark" type="submit" id="pSave">저장</button>' + (isNew ? '' : '<button class="btn btn-danger" type="button" id="pDel">삭제</button>') + '</div></aside></form>';
  }

  function aContent() {
    var c = S.content;
    return '<div class="a-head"><div><h1>사이트 문구 관리</h1><p class="muted">코드를 몰라도 고칠 수 있게 문구를 한곳에 모았습니다. 저장하면 메인 화면에 바로 반영됩니다.</p></div><a class="btn btn-ghost" href="#/site/home">' + IC.eye + ' 메인 화면 보기</a></div>' +
      '<form id="cForm" class="form"><section class="card form"><h2 class="card-t">상단 공지 바</h2><label class="chk big"><input type="checkbox" name="n_on"' + (c.notice.on ? ' checked' : '') + '><span>공지 바 보이기</span></label>' +
      '<div class="f-row"><label>공지 (영문)<input name="n_en" value="' + esc(c.notice.en) + '" maxlength="90"></label><label>공지 (한글)<input name="n_ko" value="' + esc(c.notice.ko) + '" maxlength="90"></label></div></section>' +
      '<section class="card form"><h2 class="card-t">메인 첫 화면</h2><div class="f-row"><label>큰 제목 (영문) — 줄바꿈 가능<textarea name="h_en" rows="2">' + esc(c.hero.en) + '</textarea></label><label>큰 제목 (한글)<textarea name="h_ko" rows="2">' + esc(c.hero.ko) + '</textarea></label></div>' +
      '<div class="f-row"><label>설명 (영문)<textarea name="s_en" rows="3">' + esc(c.hero.subEn) + '</textarea></label><label>설명 (한글)<textarea name="s_ko" rows="3">' + esc(c.hero.subKo) + '</textarea></label></div>' +
      '<label>대표 상품 이미지<select name="h_p">' + pubs().map(function (p) { return '<option value="' + p.id + '"' + (p.id === c.hero.product ? ' selected' : '') + '>' + esc(p.name.ko) + '</option>'; }).join('') + '</select></label></section>' +
      '<section class="card form"><h2 class="card-t">브랜드 이야기</h2><div class="f-row"><label>영문<textarea name="st_en" rows="5">' + esc(c.story.en) + '</textarea></label><label>한글<textarea name="st_ko" rows="5">' + esc(c.story.ko) + '</textarea></label></div></section>' +
      '<div class="save-bar"><button class="btn btn-dark" type="submit">저장하고 반영</button></div></form>';
  }

  function aRequests(q) {
    var f = q.f || 'all';
    var list = S.requests.filter(function (r) { return f === 'all' || r.status === f; });
    var cnt = function (s) { return S.requests.filter(function (r) { return r.status === s; }).length; };
    var targets = [['home', '메인'], ['about', '브랜드 이야기'], ['all', '사이트 전체']].concat(S.products.map(function (p) { return [p.id, p.name.ko]; }));
    var tName = function (t) { var x = targets.filter(function (a) { return a[0] === t; })[0]; return x ? x[1] : t; };
    var tLink = function (t) { return /^p/.test(t) && getP(t) ? '#/site/product/' + t : (t === 'about' ? '#/site/about' : '#/site/home'); };
    return '<div class="a-head"><div><h1>수정 요청 보드</h1><p class="muted">대표님이 전달한 문구·이미지 수정 요청을 여기 남기면, 작업자가 진행 상태를 바꿔 가며 반영합니다. 카톡·메일에 흩어지지 않습니다.</p></div></div>' +
      '<div class="grid-side"><section><div class="tabs">' + [['all', '전체', S.requests.length], ['todo', '접수', cnt('todo')], ['doing', '작업 중', cnt('doing')], ['done', '반영 완료', cnt('done')]].map(function (t) { return '<a class="tab' + (f === t[0] ? ' on' : '') + '" href="#/admin/requests?f=' + t[0] + '">' + t[1] + ' <em>' + t[2] + '</em></a>'; }).join('') + '</div>' +
      (list.length ? '<div class="req-list">' + list.map(function (r) {
        return '<article class="card req"><div class="req-top"><span class="badge st-' + r.status + '">' + ST[r.status] + '</span><span class="muted sm">' + r.date + ' · ' + esc(tName(r.target)) + '</span></div>' +
          '<b>' + esc(r.title) + '</b><p>' + esc(r.body) + '</p><div class="req-act"><div class="seg">' +
          ['todo', 'doing', 'done'].map(function (s) { return '<button type="button" data-req="' + r.id + '" data-st="' + s + '" class="' + (r.status === s ? 'on' : '') + '">' + ST[s] + '</button>'; }).join('') +
          '</div><a class="link sm" href="' + tLink(r.target) + '">반영 위치 보기 ' + IC.arrow + '</a></div></article>';
      }).join('') + '</div>' : '<div class="empty">' + IC.list + '<p>이 상태의 요청이 없습니다.</p></div>') + '</section>' +
      '<form class="card form" id="rForm"><h2 class="card-t">새 수정 요청</h2><label>제목 *<input name="title" required maxlength="60" placeholder="예: 토너 상세 이미지 교체"></label>' +
      '<label>어디를 고칠까요<select name="target">' + targets.map(function (t) { return '<option value="' + t[0] + '">' + esc(t[1]) + '</option>'; }).join('') + '</select></label>' +
      '<label>내용 *<textarea name="body" rows="4" required maxlength="400" placeholder="바꿀 문구나 전달할 자료를 적어 주세요."></textarea></label>' +
      '<button class="btn btn-dark" type="submit" id="rBtn" disabled>요청 등록</button></form></div>';
  }

  function aInquiries(q) {
    var f = q.f || 'all';
    var list = S.inquiries.filter(function (r) { return f === 'all' || r.status === f; });
    return '<div class="a-head"><div><h1>고객 문의</h1><p class="muted">해외 고객이 "Contact" 화면에서 보낸 문의가 쌓입니다.</p></div><a class="btn btn-ghost" href="#/site/contact">' + IC.eye + ' 문의 화면 보기</a></div>' +
      '<div class="tabs">' + [['all', '전체'], ['new', '답변 대기'], ['replied', '답변 완료']].map(function (t) { var n = t[0] === 'all' ? S.inquiries.length : S.inquiries.filter(function (x) { return x.status === t[0]; }).length; return '<a class="tab' + (f === t[0] ? ' on' : '') + '" href="#/admin/inquiries?f=' + t[0] + '">' + t[1] + ' <em>' + n + '</em></a>'; }).join('') + '</div>' +
      (list.length ? '<table class="tbl card"><thead><tr><th>날짜</th><th>보낸 사람</th><th>유형</th><th>내용</th><th>상태</th></tr></thead><tbody>' +
        list.map(function (r) {
          var p = r.product && getP(r.product);
          return '<tr><td data-l="날짜">' + r.date + '</td><td data-l="보낸 사람"><b>' + esc(r.name) + '</b><br><span class="muted sm">' + esc(r.country) + '</span></td><td data-l="유형">' + esc(ko(r.type)) + (p ? '<br><span class="muted sm">' + esc(p.name.ko) + '</span>' : '') + '</td>' +
            '<td data-l="내용" class="td-msg">' + esc(r.message) + '</td><td data-l="상태">' + (r.status === 'new' ? '<button class="btn btn-sm btn-dark" data-reply="' + r.id + '">답변 완료로 표시</button>' : '<span class="badge st-done">답변 완료</span> <button class="btn-text sm" data-unreply="' + r.id + '">되돌리기</button>') + '</td></tr>';
        }).join('') + '</tbody></table>' : '<div class="empty">' + IC.mail + '<p>이 상태의 문의가 없습니다.</p></div>');
  }

  /* =========================================================
     작업 방식 제안
     ========================================================= */
  function reco() {
    var score = 0, pos = [], neg = [];
    S.review.forEach(function (c) {
      if (S.reviewChecked.indexOf(c.id) >= 0) { score += c.w; (c.w > 0 ? pos : neg).push(c.text); }
    });
    var ran = S.reviewChecked.indexOf('c1') >= 0;
    var k = !ran ? 'hold' : score >= 3 ? 'keep' : score <= 0 ? 'rebuild' : 'hold';
    return { score: score, k: k, pos: pos, neg: neg, ran: ran };
  }
  var RECO = {
    keep: ['기존 사이트 수정 권장', '소스가 실행되고 구조가 정리돼 있어, 디자인만 갈아입히는 편이 새로 만드는 것보다 빠르고 저렴합니다.'],
    rebuild: ['아임웹 새 제작 권장', '기존 소스를 고치는 데 드는 시간이 새로 만드는 것보다 길어질 가능성이 큽니다. 이후 직접 수정도 쉬워집니다.'],
    hold: ['판단 보류 — 소스 실행 확인 먼저', '받은 소스가 실제로 실행되는지 확인하기 전에는 어느 쪽이 싸다고 말할 수 없습니다. 검토 첫날 이 항목부터 확인합니다.']
  };

  var CMP_ROWS = [['지금 디자인 살리기', '그대로 살림', '새로 옮겨 그림', '새로 옮겨 그림'],
    ['이후 문구 수정', '문구 파일 분리 시 쉬움', '관리 화면에서 직접', '관리 화면에서 직접'],
    ['디자인 자유도', '가장 높음', '템플릿 안에서', '스킨 수정 시 높음'],
    ['월 고정비', '호스팅비 정도', '요금제 월 이용료', '요금제·부가서비스'],
    ['결제', '판매처 연결로 대체', '내장 결제(필요 시)', '쇼핑몰 결제에 강함'],
    ['이런 경우 맞음', '소스가 정상 실행될 때', '직접 자주 고칠 때', '자체 판매를 키울 때']];

  /* 전후 비교용 '기존' 상세 — 흔한 자체 제작 쇼핑몰 상세 형태를 1280px 실제 크기로 렌더 */
  function oldDetail() {
    var p = getP('p01') || S.products[0];
    return '<div class="old-site"><div class="os-top"><b>HAEUM</b><span>HOME</span><span>SHOP</span><span>ABOUT</span><span>NOTICE</span><span>LOGIN</span><span>CART(0)</span></div>' +
      '<div class="os-body"><div class="os-img">' + productSVG(p, 0) + '</div><div class="os-info"><p class="os-path">HOME &gt; SHOP &gt; TONER</p><h3>' + esc(p.name.en) + ' 150ml</h3>' +
      '<p class="os-price">USD $' + p.price + '.00</p><table class="os-tbl"><tr><td>Brand</td><td>HAEUM</td></tr><tr><td>Origin</td><td>Korea</td></tr><tr><td>Shipping</td><td>International</td></tr><tr><td>Quantity</td><td>[ 1 ] ▲▼</td></tr></table>' +
      '<div class="os-btns"><span class="os-buy">BUY NOW</span><span class="os-cart">ADD TO CART</span></div>' +
      '<p class="os-warn">※ Payment is not available on some Apple devices.</p></div></div>' +
      '<div class="os-tabs"><span>DETAIL</span><span>REVIEW (0)</span><span>Q&amp;A</span></div>' +
      '<p class="os-txt">' + esc(p.desc.en) + ' Use after cleansing. Pour onto palms or a cotton pad and pat gently. Ingredients: Water, Rice Ferment Filtrate, Niacinamide, Panthenol, Glycerin, Butylene Glycol, 1,2-Hexanediol, Sodium Hyaluronate, Allantoin, Disodium EDTA…</p></div>';
  }

  function proposalView() {
    var r = reco();
    var hrs = S.scope.filter(function (s) { return s.on; }).reduce(function (a, s) { return a + s.hours; }, 0);
    var mustH = S.scope.filter(function (s) { return s.must; }).reduce(function (a, s) { return a + s.hours; }, 0);
    var rate = S.budget.rate, cap = Math.floor(S.budget.won / rate), over = hrs > cap, left = cap - hrs;
    var won = function (n) { return (n / 10000).toLocaleString('ko-KR', { maximumFractionDigits: 1 }) + '만 원'; };
    var groups = [];
    S.review.forEach(function (c) { if (groups.indexOf(c.group) < 0) groups.push(c.group); });
    var pay = [
      ['hide', '결제 버튼 숨기고 판매처로 연결', '권장', '공식 사이트는 소개용이니, "구매처 보기" 버튼으로 지역 판매처에 보냅니다. 결제 코드는 지우지 않고 꺼 두기만 해서 나중에 다시 켤 수 있습니다. 애플 기기 결제 문제도 자연히 사라집니다.'],
      ['keep', '결제는 유지하되 "보류" 표시', '', '결제를 곧 다시 쓸 계획이면 버튼 자리를 남기고 "보류 중" 안내만 붙입니다. 애플 기기 지원 여부는 결제사 측 확인이 먼저 필요해 이번 범위에서는 다루지 않습니다.'],
      ['remove', '결제 기능 완전 삭제', '', '코드를 정리해 가벼워지지만, 다시 필요해지면 연동을 처음부터 해야 합니다. 판매처 입점 전략이 확정된 뒤에 고려할 방법입니다.']
    ];
    return '<div class="wrap prop">' +
      '<section class="g-hero"><p class="eyebrow">작업 방식 제안 (시안)</p><h1>고칠까, 새로 만들까 — 근거로 정합니다</h1>' +
      '<p class="lead">아래 체크리스트는 실제 소스를 받은 뒤 첫 2일 동안 확인할 항목입니다. 지금 체크된 값은 <b>예시</b>이며, 직접 눌러 보면 권장안이 바뀝니다.</p></section>' +
      '<section class="card reco reco-' + r.k + '"><span class="eyebrow">현재 체크 기준 권장안</span><h2>' + RECO[r.k][0] + '</h2><p>' + RECO[r.k][1] + '</p>' +
      '<div class="meter"><span>아임웹 새 제작 쪽</span><div class="bar"><i style="left:' + Math.max(2, Math.min(98, 50 + r.score * 6)) + '%"></i></div><span>기존 수정 쪽</span></div></section>' +

      '<section class="card" id="sec-review"><h2 class="card-t">1. 소스 검토 체크리스트</h2><p class="muted sm">초록(+)은 기존 수정에 유리, 주황(−)은 새 제작에 유리한 신호입니다.</p>' +
      groups.map(function (g) {
        return '<div class="ck-g"><b class="ck-gt">' + g + '</b>' + S.review.filter(function (c) { return c.group === g; }).map(function (c) {
          return '<label class="ck"><input type="checkbox" data-ck="' + c.id + '"' + (S.reviewChecked.indexOf(c.id) >= 0 ? ' checked' : '') + '><span>' + esc(c.text) + '</span><em class="w ' + (c.w > 0 ? 'pos' : 'neg') + '">' + (c.w > 0 ? '+' : '−') + Math.abs(c.w) + '</em></label>';
        }).join('') + '</div>';
      }).join('') + '</section>' +

      '<section class="card" id="sec-compare"><h2 class="card-t">2. 3가지 방식 비교</h2>' +
      '<table class="tbl cmp cmp-desk"><thead><tr><th>항목</th><th>기존 사이트 수정</th><th>아임웹 새 제작</th><th>카페24 새 제작</th></tr></thead><tbody>' +
      CMP_ROWS.map(function (row) {
        return '<tr><td data-l="항목"><b>' + row[0] + '</b></td><td data-l="기존 수정"' + (r.k === 'keep' ? ' class="hl"' : '') + '>' + row[1] + '</td><td data-l="아임웹"' + (r.k === 'rebuild' ? ' class="hl"' : '') + '>' + row[2] + '</td><td data-l="카페24">' + row[3] + '</td></tr>';
      }).join('') + '</tbody></table>' +
      /* 모바일: 행이 아니라 방식별 카드 3장 — 한 방식의 특징을 한 장에서 읽는다 */
      '<div class="cmp-cards">' + [['기존 사이트 수정', 'keep'], ['아임웹 새 제작', 'rebuild'], ['카페24 새 제작', '']].map(function (m, i) {
        return '<article class="cmp-card' + (m[1] && r.k === m[1] ? ' hl' : '') + '"><div class="cmp-h"><b>' + m[0] + '</b>' + (m[1] && r.k === m[1] ? '<em class="tag accent-tag">현재 권장</em>' : '') + '</div><dl>' +
          CMP_ROWS.map(function (row) { return '<div><dt>' + row[0] + '</dt><dd>' + row[i + 1] + '</dd></div>'; }).join('') + '</dl></article>';
      }).join('') + '</div>' +
      '<p class="hint">판매를 해외 판매처에서 하는 지금 구조라면, 쇼핑몰 기능이 강한 카페24보다는 <b>기존 수정</b> 또는 <b>아임웹</b>이 목적에 더 맞습니다.</p></section>' +

      '<section class="card" id="sec-scope"><h2 class="card-t">3. 50만 원 범위 계산기</h2><p class="muted sm">날짜가 아니라 <b>실제 손이 가는 작업 시간</b>으로 계산합니다. 50만 원 ÷ 시간당 ' + won(rate) + ' = <b>' + cap + '시간</b>. 필수 항목은 고정, 나머지는 켜고 끌 수 있습니다. 30일은 대표님 자료 전달·확인을 기다리는 시간까지 포함한 기간입니다.</p>' +
      '<div class="scope">' + S.scope.map(function (s) {
        return '<label class="sc' + (s.on ? ' on' : '') + '"><input type="checkbox" data-sc="' + s.id + '"' + (s.on ? ' checked' : '') + (s.must ? ' disabled' : '') + '><span>' + esc(s.text) + (s.must ? ' <em class="tag">필수</em>' : '') + '</span><b>' + s.hours + '시간</b></label>';
      }).join('') + '</div>' +
      '<div class="cap ' + (over ? 'over' : 'ok') + '"><div class="cap-bar"><i class="cap-must" style="width:' + Math.min(100, mustH / cap * 100) + '%"></i><i class="cap-opt" style="width:' + Math.max(0, Math.min(100, hrs / cap * 100) - Math.min(100, mustH / cap * 100)) + '%"></i></div>' +
      '<div class="cap-nums"><div><span>필수</span><b>' + mustH + '시간</b></div><div><span>선택 포함 합계</span><b>' + hrs + '시간 · ' + won(hrs * rate) + '</b></div><div class="' + (over ? 'neg' : 'pos') + '"><span>' + (over ? '예산 초과' : '예산 대비 여유') + '</span><b>' + Math.abs(left) + '시간 · ' + won(Math.abs(left) * rate) + '</b></div></div>' +
      '<p>' + (over ? '50만 원 범위를 넘습니다. 넘친 항목은 2차 작업으로 분리하길 권합니다.' : '50만 원 안에 들어옵니다. 남는 시간은 대표님 피드백 반영(수정 1회)에 씁니다.') + '</p></div>' +
      '<h3 class="sub-t">완료 기준 (이렇게 되면 끝)</h3><ul class="done-list">' +
      ['메인·상세 페이지가 PC(1280px)·모바일(390px)에서 깨지지 않는다', '모든 공개 상품이 새 상세 페이지 틀로 보인다', '"구매처 보기"가 상품별 판매처로 정확히 연결된다', '전달받은 문구가 모두 반영되고 수정 요청 보드에서 "반영 완료"', '리뉴얼 소스코드와 화면 디자인 파일을 전달한다'].map(function (t) { return '<li>' + IC.check + '<span>' + t + '</span></li>'; }).join('') + '</ul></section>' +

      '<section class="card" id="sec-payment"><h2 class="card-t">4. 결제 기능은 어떻게 둘까</h2><div class="pay-opts">' +
      pay.map(function (o) { return '<label class="pay' + (S.payment === o[0] ? ' on' : '') + '"><input type="radio" name="pay" value="' + o[0] + '"' + (S.payment === o[0] ? ' checked' : '') + '><b>' + o[1] + (o[2] ? ' <em class="tag accent-tag">' + o[2] + '</em>' : '') + '</b><p>' + o[3] + '</p></label>'; }).join('') +
      '</div><p class="hint">선택하면 <a class="link" href="#/site/product/p01">상세 페이지</a>의 구매 영역 표시가 바뀝니다.</p></section>' +

      '<section class="card" id="sec-before"><h2 class="card-t">5. 상세 페이지 — 이렇게 바뀝니다</h2><p class="muted sm">같은 상품(라이스 블룸 토너)을 PC 1280px 화면 첫 화면 기준으로 나란히 놓았습니다. 오른쪽은 이 시안의 실제 상세 페이지를 그대로 띄운 것입니다.</p>' +
      '<div class="ba"><figure class="ba-col"><figcaption><span class="tag">기존 — 흔한 자체 제작 쇼핑몰 형태(가정)</span></figcaption><div class="shot"><div class="shot-in">' + oldDetail() + '</div></div>' +
      '<ul class="ba-list neg">' + ['가격·결제 버튼이 먼저, 왜 좋은지는 긴 글 속에', '애플 기기에서 결제 오류 안내', '전성분이 문단 하나에 섞여 읽히지 않음'].map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul></figure>' +
      '<figure class="ba-col"><figcaption><span class="tag accent-tag">리뉴얼 — 이 시안의 실제 화면</span></figcaption><div class="shot"><div class="shot-in"><iframe src="index.html#/site/product/p01" title="리뉴얼 상세 페이지 미리보기" tabindex="-1" scrolling="no"></iframe></div></div>' +
      '<ul class="ba-list">' + ['핵심 효과 3줄 요약을 가격보다 먼저', '결제 대신 지역별 "구매처 보기"', '성분·사용법·리뷰를 탭으로 나눠 정리'].map(function (t) { return '<li>' + IC.check + '<span>' + t + '</span></li>'; }).join('') + '</ul></figure></div>' +
      '<p class="muted sm ba-foot">기존 쪽은 실제 소스를 받기 전이라 일반적인 형태를 가정했습니다. 소스 검토 첫날 실제 화면으로 바꿔 같은 방식으로 비교해 드립니다. <a class="link" href="#/site/product/p01">리뉴얼 상세 직접 열기 ' + IC.arrow + '</a></p></section>' +

      '<section class="card" id="sec-save"><h2 class="card-t">6. 기존 사이트를 살리면서 비용을 줄이는 방법</h2><ol class="steps plain">' +
      [['구조는 그대로, 겉옷만 교체', '페이지·부품 구조는 건드리지 않고 색·글꼴·여백 규칙을 한곳에 모아 바꿉니다. 수정 범위가 작아 비용이 줄어듭니다.'],
        ['상세 페이지는 틀 1개로', '상품마다 따로 고치지 않고, 상세 페이지 틀 하나를 개선해 전 상품에 적용합니다.'],
        ['문구를 코드 밖으로', '상품 문구·이미지를 별도 파일로 빼 두면, 다음 작업자도(또는 대표님도) 코드를 몰라도 고칠 수 있습니다. 이 시안의 "사이트 문구 관리"가 그 모습입니다.'],
        ['결제는 지우지 말고 끄기', '얽힌 결제 코드를 걷어내는 데 시간을 쓰지 않고, 버튼만 숨겨 판매처로 연결합니다.'],
        ['검토 2일 안에 결론', '소스 실행부터 확인해 오래 걸릴 조짐이 보이면 바로 아임웹으로 방향을 바꿔 예산 낭비를 막습니다.']].map(function (s, i) { return '<li><span class="num">' + (i + 1) + '</span><div><b>' + s[0] + '</b><p>' + s[1] + '</p></div></li>'; }).join('') +
      '</ol></section></div>';
  }

  /* =========================================================
     이벤트 바인딩
     ========================================================= */
  function bind(role, p, q) {
    var app = $('#app');

    $all('[data-lang]', app).forEach(function (b) { b.onclick = function () { S.lang = b.getAttribute('data-lang'); save(); render(); }; });
    $all('[data-store]', app).forEach(function (b) {
      b.onclick = function () {
        var s = S.stores[b.getAttribute('data-store')];
        toast((S.lang === 'en' ? 'Opens ' + s.en : s.ko + '로 이동') + ' — 시안에서는 실제 이동하지 않습니다');
      };
    });

    if (role === 'customer') {
      var skinSel = $('#skinSel');
      if (skinSel) skinSel.onchange = function () { location.hash = '#/site/shop?cat=' + (q.cat || 'All') + (skinSel.value ? '&skin=' + skinSel.value : ''); };
      $all('.g-th', app).forEach(function (b) {
        b.onclick = function () {
          var pr = getP(p[2]);
          $('#gMain').innerHTML = productSVG(pr, +b.getAttribute('data-view'));
          $all('.g-th', app).forEach(function (x) { x.classList.toggle('on', x === b); });
        };
      });
      $all('a[href^="#pd-"], a[href="#rv"], a[href="#buy"]', app).forEach(function (a) {
        a.onclick = function (e) { e.preventDefault(); var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      });
      var ct = $('#ctForm');
      if (ct) {
        var el = ct.elements;
        var chk = function () {
          var ok = !!(el.name.value.trim() && el.country.value.trim() && el.message.value.trim());
          $('#ctBtn').disabled = !ok; $('#ctHint').hidden = ok;
        };
        ct.oninput = chk;
        ct.onsubmit = function (e) {
          e.preventDefault();
          var fd = new FormData(ct);
          S.inquiries.unshift({ id: 'q' + Date.now(), date: new Date().toISOString().slice(0, 10), name: fd.get('name').trim(), country: fd.get('country').trim(), type: fd.get('type'), product: fd.get('product'), message: fd.get('message').trim(), status: 'new' });
          save(); toast(T('sent')); location.hash = '#/site/contact?sent=1';
        };
      }
    }

    if (role === 'admin') {
      $all('[data-pub]', app).forEach(function (c) {
        c.onchange = function () { var pr = getP(c.getAttribute('data-pub')); pr.published = c.checked; save(); toast(pr.name.ko + (c.checked ? ' — 고객 화면에 공개했습니다' : ' — 비공개로 바꿨습니다')); };
      });
      var pf = $('#pForm');
      if (pf) bindProductForm(pf);
      var cf = $('#cForm');
      if (cf) cf.onsubmit = function (e) {
        e.preventDefault();
        var c = S.content;
        c.notice.on = cf.n_on.checked; c.notice.en = cf.n_en.value.trim(); c.notice.ko = cf.n_ko.value.trim();
        c.hero.en = cf.h_en.value.trim(); c.hero.ko = cf.h_ko.value.trim(); c.hero.subEn = cf.s_en.value.trim(); c.hero.subKo = cf.s_ko.value.trim(); c.hero.product = cf.h_p.value;
        c.story.en = cf.st_en.value.trim(); c.story.ko = cf.st_ko.value.trim();
        save(); toast('저장했습니다 — 메인 화면에 반영됐습니다');
      };
      $all('[data-req]', app).forEach(function (b) {
        b.onclick = function () {
          var r = S.requests.filter(function (x) { return x.id === b.getAttribute('data-req'); })[0];
          r.status = b.getAttribute('data-st'); save(); render(); toast('"' + r.title + '" → ' + ST[r.status]);
        };
      });
      var rf = $('#rForm');
      if (rf) {
        var re = rf.elements;
        rf.oninput = function () { $('#rBtn').disabled = !(re.title.value.trim() && re.body.value.trim()); };
        rf.onsubmit = function (e) {
          e.preventDefault();
          S.requests.unshift({ id: 'r' + Date.now(), date: new Date().toISOString().slice(0, 10), title: re.title.value.trim(), target: re.target.value, body: re.body.value.trim(), status: 'todo' });
          save(); toast('수정 요청을 등록했습니다'); location.hash = '#/admin/requests?f=todo';
        };
      }
      var lc = $('#lcBtn');
      if (lc) lc.onclick = function () {
        S.linkCheck.date = new Date().toISOString().slice(0, 10); save(); render();
        var bad = Object.keys(S.linkCheck.results).filter(function (k) { return S.linkCheck.results[k] !== 'ok'; });
        toast('판매처 링크를 다시 점검했습니다 — ' + (bad.length ? bad.map(function (k) { return S.stores[k].ko; }).join(', ') + ' 응답이 느립니다' : '모두 정상'));
      };
      $all('[data-reply],[data-unreply]', app).forEach(function (b) {
        b.onclick = function () {
          var id = b.getAttribute('data-reply') || b.getAttribute('data-unreply');
          var r = S.inquiries.filter(function (x) { return x.id === id; })[0];
          r.status = b.hasAttribute('data-reply') ? 'replied' : 'new'; save(); render(); toast(r.status === 'replied' ? '답변 완료로 표시했습니다' : '답변 대기로 되돌렸습니다');
        };
      });
    }

    if (role === 'proposal') {
      $all('[data-ck]', app).forEach(function (c) {
        c.onchange = function () {
          var id = c.getAttribute('data-ck'), i = S.reviewChecked.indexOf(id);
          if (c.checked && i < 0) S.reviewChecked.push(id); if (!c.checked && i >= 0) S.reviewChecked.splice(i, 1);
          save(); keepScroll(); toast('권장안: ' + RECO[reco().k][0]);
        };
      });
      $all('[data-sc]', app).forEach(function (c) {
        c.onchange = function () { S.scope.filter(function (s) { return s.id === c.getAttribute('data-sc'); })[0].on = c.checked; save(); keepScroll(); };
      });
      $all('input[name="pay"]', app).forEach(function (c) {
        c.onchange = function () { S.payment = c.value; save(); keepScroll(); toast('결제 처리 방식을 저장했습니다 — 상세 페이지에 반영'); };
      });
    }
  }

  function keepScroll() { var y = window.scrollY; render(); window.scrollTo(0, y); }

  function splitLines(v, n) {
    return v.split('\n').map(function (l) { return l.trim(); }).filter(Boolean).map(function (l) {
      var a = l.split('|').map(function (x) { return x.trim(); });
      while (a.length < n) a.push(a[a.length - 1] || '');
      return a;
    });
  }

  function bindProductForm(f) {
    var isNew = f.getAttribute('data-new') === '1';
    var id = f.getAttribute('data-id');
    function draft() {
      return { name: { en: f.name_en.value || 'New Product' }, type: f.type.value, color: f.color.value, color2: f.color2.value, size: f.size.value };
    }
    function upd() {
      $('#prev').innerHTML = productSVG(draft(), 0);
      $('#pSave').disabled = !f.name_en.value.trim();
    }
    f.oninput = upd; f.onchange = upd; upd();
    f.onsubmit = function (e) {
      e.preventDefault();
      var p = isNew ? blank() : getP(id);
      if (isNew) p.id = id;
      p.name = { en: f.name_en.value.trim(), ko: f.name_ko.value.trim() || f.name_en.value.trim() };
      p.tagline = { en: f.tag_en.value.trim(), ko: f.tag_ko.value.trim() };
      p.desc = { en: f.desc_en.value.trim(), ko: f.desc_ko.value.trim() };
      p.category = f.category.value; p.size = f.size.value.trim(); p.price = +f.price.value || 0; p.badge = f.badge.value;
      p.type = f.type.value; p.color = f.color.value; p.color2 = f.color2.value; p.published = f.published.checked;
      p.benefits = splitLines(f.benefits.value, 2).map(function (a) { return { en: a[0], ko: a[1] }; });
      p.ingredients = splitLines(f.ingredients.value, 3).map(function (a) { return { name: a[0], en: a[1], ko: a[2] }; });
      p.howto = splitLines(f.howto.value, 2).map(function (a) { return { en: a[0], ko: a[1] }; });
      p.stores = $all('input[name="store"]:checked', f).map(function (c) { return c.value; });
      if (!p.texture.en) p.texture = { en: '—', ko: '—' };
      if (isNew) S.products.push(p);
      save(); toast('저장했습니다' + (p.published ? ' — 고객 화면에 반영됐습니다' : ' (비공개 상태)'));
      if (isNew) location.hash = '#/admin/product/' + p.id;
    };
    var del = $('#pDel');
    if (del) del.onclick = function () {
      if (!confirm('이 상품을 삭제할까요? (데모 초기화로 되돌릴 수 있습니다)')) return;
      S.products = S.products.filter(function (x) { return x.id !== id; });
      save(); toast('삭제했습니다'); location.hash = '#/admin/products';
    };
  }

  /* ---------- 시작 ---------- */
  load();
  /* 다른 화면 안에 미리보기로 끼워 열린 경우(휴대폰 미리보기·전후 비교) 상단 시연 바를 숨긴다 */
  if (window.self !== window.top) document.documentElement.classList.add('embed');
  /* 전후 비교 프레임: 1280px 화면을 칸 폭에 맞춰 축소 */
  function fitFrames() {
    $all('.shot-in').forEach(function (el) { el.style.transform = 'scale(' + (el.parentNode.clientWidth / 1280) + ')'; });
  }
  window.addEventListener('resize', fitFrames);
  window.fitFrames = fitFrames;
  $('#resetBtn').onclick = function () {
    if (!confirm('모든 변경을 지우고 처음 상태로 되돌릴까요?')) return;
    S = fresh(); save(); render(); toast('데모를 처음 상태로 되돌렸습니다');
  };
  window.addEventListener('hashchange', render);
  render();
})();
