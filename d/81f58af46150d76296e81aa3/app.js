/* 해외 판매 자사몰 시안 — 순수 JS, 해시 라우팅, localStorage 저장 */
(function () {
  'use strict';

  var KEY = 'hanul_overseas_demo_v2';
  var S;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function seedState() {
    var s = clone(window.SEED);
    s.cart = [['P101', 2], ['P103', 2]];
    s.cur = 'USD';
    s.lang = 'en';
    s.myOrders = ['HA-24027'];
    return s;
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { S = JSON.parse(raw); return; } } catch (e) {}
    S = seedState();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  load();

  /* ── 유틸 ── */
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function krw(n) { return Math.round(n).toLocaleString('ko-KR') + '원'; }
  function money(n, cur) {
    cur = cur || S.cur;
    if (cur === 'KRW') return '₩' + Math.round(n).toLocaleString('en-US');
    var v = n / S.settings.rates[cur];
    if (cur === 'JPY') return '¥' + Math.round(v).toLocaleString('en-US');
    return (cur === 'USD' ? '$' : '€') + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function prod(id) { return S.products.filter(function (p) { return p.id === id; })[0]; }
  function country(code) { return S.countries.filter(function (c) { return c.code === code; })[0] || { code: code, en: code, ja: code, ko: code }; }
  function catOf(id) { return S.categories.filter(function (c) { return c.id === id; })[0]; }
  function pgOf(id) { return S.settings.pg.filter(function (p) { return p.id === id; })[0] || { ko: id, en: id, ja: id }; }
  function zoneOf(code) { return S.settings.zones.filter(function (z) { return z.countries.indexOf(code) >= 0; })[0]; }
  function pname(p) { return p.name[S.lang] || p.name.en; }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }
  function now() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  function lineSub(items) { return items.reduce(function (s, it) { var p = prod(it[0]); return s + it[1] * (it[2] != null ? it[2] : (p ? p.price : 0)); }, 0); }
  function weightOf(items) { return items.reduce(function (s, it) { var p = prod(it[0]); return s + it[1] * (p ? p.weight : 0); }, 0); }
  function shipFee(code, items) {
    var z = zoneOf(code); if (!z) return null;
    if (lineSub(items) >= S.settings.freeShipKRW) return 0;
    var w = Math.max(weightOf(items), 1);
    return z.base + z.per500 * Math.max(0, Math.ceil(w / 500) - 1);
  }
  function orderTotal(o) { return lineSub(o.items) + (o.ship || 0); }

  /* ── 아이콘(인라인 SVG) ── */
  var I = {
    bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></svg>',
    globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke-linecap="round"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c3 3 5 5.5 5 9a5 5 0 0 1-10 0c0-3.5 2-6 5-9z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-5h4v5"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    box: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/></svg>',
    gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12l3 3 5-6"/></svg>',
    map: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h4"/></svg>',
    wallet: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1z"/><path d="M4 7l11-3v3"/><circle cx="16" cy="13.5" r="1.2"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M3 9l9-5 9 5z"/><path d="M5 10v7M10 10v7M14 10v7M19 10v7M3 20h18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'
  };
  var PG_ICON = { intl_card: 'card', intl_wallet: 'wallet', kr_card: 'card', kr_easy: 'phone', kr_bank: 'bank' };

  /* ── 상품 일러스트(인라인 SVG 렌더) ── */
  var uid = 0;
  function shapeSVG(shape, g, id) {
    var L = g[0], D = g[1];
    var defs = '<defs><linearGradient id="b' + id + '" x1="0" x2="1"><stop offset="0" stop-color="' + D + '"/><stop offset=".38" stop-color="' + L + '"/><stop offset=".62" stop-color="' + L + '"/><stop offset="1" stop-color="' + D + '"/></linearGradient>' +
      '<radialGradient id="h' + id + '" cx=".35" cy=".3" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>';
    var F = 'url(#b' + id + ')', H = 'url(#h' + id + ')';
    var sh = function (rx) { return '<ellipse cx="200" cy="388" rx="' + rx + '" ry="12" fill="#000" opacity=".12"/>'; };
    var s;
    switch (shape) {
      case 'bowl':
        s = sh(95) + '<path d="M108 292 Q112 384 200 386 Q288 384 292 292 Z" fill="' + F + '"/>' +
          '<rect x="172" y="378" width="56" height="9" rx="3" fill="' + D + '"/>' +
          '<ellipse cx="200" cy="292" rx="92" ry="17" fill="' + D + '"/><ellipse cx="200" cy="293" rx="84" ry="13" fill="' + L + '" opacity=".75"/>' +
          '<path d="M108 292 Q112 384 200 386 Q288 384 292 292 Z" fill="' + H + '"/>';
        break;
      case 'cup':
        s = sh(68) + '<path d="M140 250 L152 376 Q200 390 248 376 L260 250 Z" fill="' + F + '"/>' +
          '<ellipse cx="200" cy="250" rx="60" ry="12" fill="' + D + '"/><ellipse cx="200" cy="251" rx="54" ry="9" fill="#8b6b45" opacity=".55"/>' +
          '<path d="M140 250 L152 376 Q200 390 248 376 L260 250 Z" fill="' + H + '"/>';
        break;
      case 'jar':
        s = sh(110) + '<path d="M168 128 L232 128 L234 150 C322 168 334 300 290 356 Q252 392 200 392 Q148 392 110 356 C66 300 78 168 166 150 Z" fill="' + F + '"/>' +
          '<ellipse cx="200" cy="128" rx="32" ry="7" fill="' + D + '"/>' +
          '<path d="M168 128 L232 128 L234 150 C322 168 334 300 290 356 Q252 392 200 392 Q148 392 110 356 C66 300 78 168 166 150 Z" fill="' + H + '"/>';
        break;
      case 'vase':
        s = sh(62) + '<path d="M184 118 L216 118 L213 168 C212 205 262 250 257 320 C254 366 232 388 200 388 C168 388 146 366 143 320 C138 250 188 205 187 168 Z" fill="' + F + '"/>' +
          '<ellipse cx="200" cy="118" rx="16" ry="4" fill="' + D + '"/>' +
          '<path d="M146 340 C150 372 170 388 200 388 C230 388 250 372 254 340 C230 356 170 356 146 340 Z" fill="' + D + '" opacity=".55"/>' +
          '<path d="M184 118 L216 118 L213 168 C212 205 262 250 257 320 C254 366 232 388 200 388 C168 388 146 366 143 320 C138 250 188 205 187 168 Z" fill="' + H + '"/>';
        break;
      case 'plate':
        s = '<ellipse cx="200" cy="350" rx="150" ry="44" fill="#000" opacity=".1"/>' +
          '<ellipse cx="200" cy="336" rx="150" ry="46" fill="' + D + '"/><ellipse cx="200" cy="332" rx="146" ry="43" fill="' + F + '"/>' +
          '<ellipse cx="200" cy="334" rx="100" ry="28" fill="' + D + '" opacity=".35"/><ellipse cx="200" cy="333" rx="96" ry="26" fill="' + L + '"/>' +
          '<ellipse cx="160" cy="318" rx="60" ry="12" fill="#fff" opacity=".25"/>';
        break;
      case 'teapot':
        s = sh(100) + '<path d="M262 280 C300 268 312 236 326 220 L334 226 C322 252 304 300 268 318 Z" fill="' + D + '"/>' +
          '<rect x="80" y="276" width="62" height="14" rx="7" fill="' + D + '" transform="rotate(-18 112 283)"/>' +
          '<ellipse cx="200" cy="312" rx="92" ry="76" fill="' + F + '"/>' +
          '<ellipse cx="200" cy="246" rx="48" ry="11" fill="' + D + '"/><ellipse cx="200" cy="232" rx="13" ry="10" fill="' + D + '"/>' +
          '<ellipse cx="200" cy="312" rx="92" ry="76" fill="' + H + '"/>';
        break;
      case 'tin':
        s = sh(72) + '<rect x="132" y="196" width="136" height="186" rx="6" fill="' + F + '"/>' +
          '<rect x="128" y="186" width="144" height="36" rx="6" fill="' + D + '"/>' +
          '<ellipse cx="200" cy="186" rx="72" ry="10" fill="' + L + '"/>' +
          '<rect x="132" y="262" width="136" height="74" fill="#f4efe4"/>' +
          '<path d="M150 290 h100 M150 304 h70" stroke="' + D + '" stroke-width="4" stroke-linecap="round" opacity=".6"/>' +
          '<circle cx="200" cy="276" r="6" fill="none" stroke="' + D + '" stroke-width="2" opacity=".6"/>' +
          '<rect x="132" y="196" width="136" height="186" rx="6" fill="' + H + '"/>';
        break;
      case 'set':
        s = '<ellipse cx="200" cy="392" rx="150" ry="13" fill="#000" opacity=".12"/>' +
          '<path d="M70 230 L330 230 L322 384 L78 384 Z" fill="#c8b48e"/><path d="M70 230 L330 230 L300 262 L100 262 Z" fill="#b29c74"/>' +
          '<path d="M190 214 C170 190 150 196 160 222 M210 214 C230 190 250 196 240 222" stroke="#a38a5f" stroke-width="10" fill="none" stroke-linecap="round"/>' +
          '<g transform="translate(-62 50) scale(.82)" >' + cupOnly(F, H, D) + '</g>' +
          '<g transform="translate(110 50) scale(.82)">' + cupOnly(F, H, D) + '</g>';
        break;
      case 'deepbowl':
        s = sh(90) + '<path d="M112 262 Q118 384 200 386 Q282 384 288 262 Z" fill="' + F + '"/>' +
          '<rect x="170" y="378" width="60" height="10" rx="3" fill="' + D + '"/>' +
          '<ellipse cx="200" cy="262" rx="88" ry="16" fill="' + D + '"/><ellipse cx="200" cy="263" rx="80" ry="12" fill="#1c2224" opacity=".6"/>' +
          '<path d="M118 300 Q200 318 282 300" stroke="' + L + '" stroke-width="3" fill="none" opacity=".5"/>' +
          '<path d="M112 262 Q118 384 200 386 Q282 384 288 262 Z" fill="' + H + '"/>';
        break;
      case 'mug':
        s = sh(70) + '<path d="M250 268 C296 266 298 346 248 346" stroke="' + D + '" stroke-width="15" fill="none" stroke-linecap="round"/>' +
          '<path d="M148 236 L152 378 Q200 392 248 378 L252 236 Z" fill="' + F + '"/>' +
          '<path d="M150 292 Q200 306 251 292 L250 318 Q200 332 151 318 Z" fill="#f1ebdf" opacity=".8"/>' +
          '<ellipse cx="200" cy="236" rx="52" ry="10" fill="' + D + '"/><ellipse cx="200" cy="237" rx="46" ry="7" fill="#7a5a3a" opacity=".5"/>' +
          '<path d="M148 236 L152 378 Q200 392 248 378 L252 236 Z" fill="' + H + '"/>';
        break;
      case 'bottle':
        s = sh(80) + '<path d="M188 110 L212 110 L210 200 C268 222 280 300 262 348 Q240 390 200 390 Q160 390 138 348 C120 300 132 222 190 200 Z" fill="' + F + '"/>' +
          '<ellipse cx="200" cy="110" rx="14" ry="4" fill="' + D + '"/>' +
          '<path d="M188 110 L212 110 L210 200 C268 222 280 300 262 348 Q240 390 200 390 Q160 390 138 348 C120 300 132 222 190 200 Z" fill="' + H + '"/>';
        break;
      case 'pouch':
        s = sh(78) + '<path d="M140 176 L260 176 L274 384 L126 384 Z" fill="' + F + '"/>' +
          '<rect x="136" y="160" width="128" height="26" rx="3" fill="' + D + '"/>' +
          '<path d="M150 168 h100" stroke="' + L + '" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>' +
          '<rect x="158" y="246" width="84" height="80" rx="4" fill="#f4efe4"/>' +
          '<circle cx="200" cy="270" r="9" fill="none" stroke="' + D + '" stroke-width="2.5"/><path d="M174 296 h52 M182 308 h36" stroke="' + D + '" stroke-width="3.5" stroke-linecap="round" opacity=".6"/>' +
          '<path d="M140 176 L260 176 L274 384 L126 384 Z" fill="' + H + '"/>';
        break;
      case 'teaset':
        s = '<ellipse cx="200" cy="390" rx="175" ry="12" fill="#000" opacity=".1"/>' +
          '<rect x="12" y="378" width="376" height="12" rx="3" fill="#b9a68a"/>' +
          '<g transform="translate(-40 95) scale(.75)">' + shapeSVG('teapot', g, id + 't') + '</g>' +
          '<g transform="translate(190 190) scale(.48)">' + shapeSVG('cup', g, id + 'c') + '</g>' +
          '<g transform="translate(252 190) scale(.48)">' + shapeSVG('cup', g, id + 'd') + '</g>';
        break;
    }
    return defs + s;
  }
  // 형태별 그림 영역(viewBox 400×500 기준) — 디테일 컷·크기 안내선에 쓴다
  var BOUNDS = { bowl: [108, 275, 292, 388], deepbowl: [112, 246, 288, 388], cup: [140, 238, 260, 388], mug: [148, 226, 300, 390],
    jar: [78, 121, 322, 392], vase: [143, 114, 257, 388], bottle: [128, 106, 272, 390], plate: [50, 290, 350, 382],
    teapot: [80, 222, 334, 388], tin: [128, 176, 272, 382], pouch: [126, 160, 274, 384], set: [70, 196, 330, 384], teaset: [20, 255, 380, 390] };
  function cupOnly(F, H, D) {
    return '<ellipse cx="200" cy="384" rx="64" ry="10" fill="#000" opacity=".14"/><path d="M140 250 L152 376 Q200 390 248 376 L260 250 Z" fill="' + F + '"/>' +
      '<ellipse cx="200" cy="250" rx="60" ry="12" fill="' + D + '"/><ellipse cx="200" cy="251" rx="54" ry="9" fill="#8b6b45" opacity=".5"/>' +
      '<path d="M140 250 L152 376 Q200 390 248 376 L260 250 Z" fill="' + H + '"/>';
  }
  var BG = { table: ['#efe9df', '#e2d8c7', '#d6cab5'], tea: ['#e8ede6', '#d7dfd3', '#c8d2c2'], decor: ['#f0ebe3', '#e6ddd0', '#d9cdb9'], gift: ['#f1e8e0', '#e5d6c8', '#d8c5b2'] };
  // 실사 사진(img/*.jpg)이 PHOTOS 에 등록돼 있으면 사진, 없으면 SVG 시안
  var PH = window.PHOTOS || {};
  function photo(key, alt) { return PH[key] ? '<img src="' + esc(PH[key]) + '" alt="' + esc(alt || '') + '" loading="lazy">' : ''; }
  // 상품 상세 갤러리: main(대표) · detail(유약·질감 확대) · scale(크기 안내)
  function artView(p, view) {
    if (view === 'main') return art(p);
    if (PH[p.id + '_' + view]) return photo(p.id + '_' + view, p.name.en + ' ' + view);
    if (view === 'detail') {
      if (PH[p.id]) return '<div class="zoomcut">' + photo(p.id, p.name.en + ' detail') + '</div>';
      var b = BOUNDS[p.shape] || [100, 150, 300, 390], w = (b[2] - b[0]) * .58, h = w * 1.25;
      var cx = (b[0] + b[2]) / 2 + w * .12, cy = b[1] + (b[3] - b[1]) * .42;
      return art(p, [cx - w / 2, cy - h / 2, w, h].map(function (n) { return Math.round(n); }).join(' '));
    }
    return sizeArt(p);
  }
  function sizeArt(p) {
    var id = ++uid, b = BOUNDS[p.shape] || [100, 150, 300, 390], d = p.dims || [0, 0];
    var tick = function (x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="#5b6466" stroke-width="1.6"/>'; };
    var yb = b[3] + 30, xr = Math.min(b[2] + 26, 388);
    return '<svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Size guide">' +
      '<rect width="400" height="500" fill="#f6f2ea"/>' +
      '<path d="M0 60 H400 M0 120 H400 M0 180 H400 M0 240 H400 M0 300 H400 M0 360 H400 M0 420 H400 M50 0 V500 M100 0 V500 M150 0 V500 M200 0 V500 M250 0 V500 M300 0 V500 M350 0 V500" stroke="#e7dfd1" stroke-width="1"/>' +
      '<g opacity=".92">' + shapeSVG(p.shape, p.glaze, id) + '</g>' +
      tick(b[0], yb, b[2], yb) + tick(b[0], yb - 7, b[0], yb + 7) + tick(b[2], yb - 7, b[2], yb + 7) +
      '<rect x="' + ((b[0] + b[2]) / 2 - 38) + '" y="' + (yb + 8) + '" width="76" height="22" rx="11" fill="#fff"/>' +
      '<text x="' + ((b[0] + b[2]) / 2) + '" y="' + (yb + 23) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#23292b">' + (p.shape === 'bowl' || p.shape === 'deepbowl' || p.shape === 'plate' || p.shape === 'jar' ? 'Ø ' : 'W ') + d[0] + ' cm</text>' +
      tick(xr, b[1], xr, b[3]) + tick(xr - 7, b[1], xr + 7, b[1]) + tick(xr - 7, b[3], xr + 7, b[3]) +
      '<g transform="translate(' + (xr - 4) + ' ' + ((b[1] + b[3]) / 2) + ') rotate(-90)"><rect x="-36" y="-22" width="72" height="20" rx="10" fill="#fff"/><text y="-7" text-anchor="middle" font-size="13" font-weight="700" fill="#23292b">H ' + d[1] + ' cm</text></g>' +
      '<text x="20" y="34" font-size="13" font-weight="700" fill="#23292b" letter-spacing=".08em">SIZE GUIDE</text><text x="20" y="52" font-size="11.5" fill="#5b6466">Approx. · handmade, sizes vary slightly per piece</text></svg>';
  }
  function art(p, vb) {
    if (p.id && PH[p.id] && !vb) return photo(p.id, p.name.en);
    var id = ++uid, bg = BG[p.cat] || BG.table;
    return '<svg viewBox="' + (vb || '0 0 400 500') + '" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(p.name.en) + '">' +
      '<defs><linearGradient id="bg' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + bg[0] + '"/><stop offset="1" stop-color="' + bg[1] + '"/></linearGradient></defs>' +
      '<rect width="400" height="500" fill="url(#bg' + id + ')"/><rect y="380" width="400" height="120" fill="' + bg[2] + '"/>' +
      shapeSVG(p.shape, p.glaze, id) + '</svg>';
  }
  function heroArt() {
    if (PH.hero) return photo('hero', 'Handmade Korean ceramics');
    var a = ++uid, b = ++uid, c = ++uid;
    return '<svg viewBox="0 0 600 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' +
      '<defs><linearGradient id="hb' + a + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e2d5"/><stop offset="1" stop-color="#ddd2bf"/></linearGradient></defs>' +
      '<rect width="600" height="500" fill="url(#hb' + a + ')"/><rect y="380" width="600" height="120" fill="#cfc2aa"/>' +
      '<rect x="60" y="60" width="200" height="260" rx="6" fill="#f6f1e8" opacity=".55"/><path d="M60 190 h200" stroke="#e1d8c8" stroke-width="2"/>' +
      '<g transform="translate(150 -10) scale(1.05)">' + shapeSVG('jar', ['#f4f1ea', '#cdc3b0'], a) + '</g>' +
      '<g transform="translate(-30 40) scale(.85)">' + shapeSVG('teapot', ['#9a7b63', '#5c4536'], b) + '</g>' +
      '<g transform="translate(330 120) scale(.7)">' + shapeSVG('cup', ['#c9d8cf', '#7f9e8f'], c) + '</g></svg>';
  }

  /* ── 다국어(고객 화면) ── */
  var T = {
    en: { shop: 'Shop', all: 'All', story: 'Our Story', track: 'Track order', add: 'Add to cart', sold: 'Sold out', cart: 'Cart', checkout: 'Checkout',
      sub: 'Subtotal', ship: 'Shipping', total: 'Total', free: 'Free', freeLeft: '{m} more for free worldwide shipping', freeOk: 'You unlocked free worldwide shipping',
      freeLeftKR: '{m} more for free shipping within Korea', freeOkKR: 'Free shipping within Korea unlocked',
      dutiesKR: 'Domestic delivery within Korea — no import duties or customs forms.', krwNote: 'Orders shipped within Korea are charged in KRW (₩).',
      country: 'Country / Region', gMain: 'Main', gDetail: 'Close-up', gScale: 'Size guide', calcAtCo: 'Calculated at checkout',
      payNote: { intl_card: 'Visa · Mastercard · AMEX · JCB', intl_wallet: 'Pay with your saved wallet on phone or browser', kr_card: 'Cards issued in Korea · installments available',
        kr_easy: 'Approve in your Korean mobile payment app', kr_bank: 'Instant transfer from a Korean bank account' },
      cont: 'Continue shopping', emptyCart: 'Your cart is empty', emptyCartSub: 'Handmade pieces are waiting for you.', qty: 'Qty', remove: 'Remove',
      featured: 'New from the studio', related: 'You may also like', byCat: 'Shop by category', viewAll: 'View all', low: 'Only {n} left', inStock: 'In stock',
      shipTo: 'Ship to', name: 'Full name', addr: 'Street address', city: 'City', postal: 'Postal code', email: 'Email for order updates',
      pay: 'Payment method', payNow: 'Pay', duties: 'Import duties and taxes may be charged by your country on delivery and are paid by the recipient.',
      eta: 'Estimated delivery: {d} business days', placed: 'Thank you — your order is placed', orderNo: 'Order number', lookup: 'Look up', orderLookup: 'Track your order',
      lookupHint: 'Enter the order number from your confirmation.', notFound: 'No order found with that number.', recent: 'Orders on this device',
      required: 'Required', badEmail: 'Enter a valid email', heroT: 'Quiet objects for everyday tea', heroS: 'Wheel-thrown ceramics and tea from small Korean studios — packed with care, shipped to 10 countries.',
      shopNow: 'Shop the collection', handmade: 'Handmade — tone and size vary slightly per piece.', shipInfo: 'Tracked international shipping from Korea', safe: 'Double-boxed, breakage replaced', price: 'Price shown in',
      noPay: 'No payment method is available for this destination yet.', items: 'items', back: 'Back', details: 'Details', nothing: 'No products in this category yet.',
      st: { paid: 'Paid', preparing: 'Preparing', shipped: 'Shipped', delivered: 'Delivered', cancelled: 'Cancelled' }, trackNo: 'Tracking number' },
    ja: { shop: 'ショップ', all: 'すべて', story: 'ストーリー', track: '注文追跡', add: 'カートに入れる', sold: '売り切れ', cart: 'カート', checkout: 'ご購入手続き',
      sub: '小計', ship: '送料', total: '合計', free: '無料', freeLeft: 'あと{m}で送料無料', freeOk: '送料無料になりました',
      freeLeftKR: 'あと{m}で韓国内送料無料', freeOkKR: '韓国内送料無料になりました',
      dutiesKR: '韓国国内へのお届けのため、関税・通関書類は不要です。', krwNote: '韓国国内配送のご注文はウォン（₩）で決済されます。',
      country: '国・地域', gMain: 'メイン', gDetail: 'ディテール', gScale: 'サイズ', calcAtCo: 'ご購入手続きで計算',
      payNote: { intl_card: 'Visa・Mastercard・AMEX・JCB', intl_wallet: 'スマートフォン・ブラウザのウォレットで支払う', kr_card: '韓国発行のカード・分割払い可',
        kr_easy: '韓国の決済アプリで承認', kr_bank: '韓国の銀行口座から即時振替' },
      cont: '買い物を続ける', emptyCart: 'カートは空です', emptyCartSub: '手づくりの器がお待ちしています。', qty: '数量', remove: '削除',
      featured: '工房の新作', related: 'こちらもおすすめ', byCat: 'カテゴリーから探す', viewAll: 'すべて見る', low: '残り{n}点', inStock: '在庫あり',
      shipTo: 'お届け先', name: 'お名前', addr: '住所', city: '市区町村', postal: '郵便番号', email: '注文通知用メール',
      pay: 'お支払い方法', payNow: '支払う', duties: 'お届け時に関税・輸入税がかかる場合があり、受取人のご負担となります。',
      eta: 'お届け目安：{d}営業日', placed: 'ご注文ありがとうございます', orderNo: '注文番号', lookup: '照会', orderLookup: '注文状況の確認',
      lookupHint: '確認画面の注文番号を入力してください。', notFound: '該当する注文が見つかりません。', recent: 'この端末での注文',
      required: '必須項目です', badEmail: '正しいメールを入力してください', heroT: '毎日のお茶に、静かな器を', heroS: '韓国の小さな工房でろくろ成形した陶磁器とお茶。丁寧に梱包し10か国へお届けします。',
      shopNow: 'コレクションを見る', handmade: '手づくりのため、色味やサイズに個体差があります。', shipInfo: '韓国から追跡付き国際配送', safe: '二重梱包・破損時は交換', price: '表示通貨',
      noPay: 'このお届け先で利用できる決済方法はまだありません。', items: '点', back: '戻る', details: '詳細', nothing: 'このカテゴリーの商品はまだありません。',
      st: { paid: '決済完了', preparing: '発送準備中', shipped: '発送済み', delivered: '配達完了', cancelled: 'キャンセル' }, trackNo: '追跡番号' }
  };
  function t(k, vars) { var v = (T[S.lang] || T.en)[k]; if (vars) Object.keys(vars).forEach(function (x) { v = v.replace('{' + x + '}', vars[x]); }); return v; }

  var STATUS = { paid: ['결제완료', 'info'], preparing: ['배송준비', 'warn'], shipped: ['발송완료', 'brand'], delivered: ['배송완료', 'ok'], cancelled: ['취소', 'bad'] };
  var FLOW = ['paid', 'preparing', 'shipped', 'delivered'];
  var NEXT_LABEL = { preparing: '배송준비로 변경', shipped: '발송완료로 변경', delivered: '배송완료로 변경' };
  function stBadge(s) { return '<span class="badge ' + STATUS[s][1] + '">' + STATUS[s][0] + '</span>'; }

  /* ── 라우터 ── */
  function route() {
    var h = location.hash.replace(/^#/, '') || '/';
    var qi = h.indexOf('?'), q = {};
    if (qi >= 0) { h.slice(qi + 1).split('&').forEach(function (kv) { var a = kv.split('='); if (a[0]) q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ''); }); h = h.slice(0, qi); }
    var parts = h.split('/').filter(Boolean);
    return { path: h, parts: parts, q: q };
  }
  function go(h) { location.hash = h; }

  var lastPath = null;
  function render() {
    var r = route();
    var role = r.q.role || (r.parts[0] === 'shop' ? 'customer' : r.parts[0] === 'admin' ? 'admin' : '');
    $$('#roles button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-role') === role); });
    // 시연·캡처용: #/shop/...?lang=ja&cur=JPY 로 바로 전환 상태를 연다
    if (r.parts[0] === 'shop') {
      if (T[r.q.lang] && S.lang !== r.q.lang) { S.lang = r.q.lang; save(); }
      if (/^(USD|JPY|EUR|KRW)$/.test(r.q.cur || '') && S.cur !== r.q.cur) { S.cur = r.q.cur; save(); }
    }
    var v;
    if (r.parts[0] === 'shop') v = shopView(r);
    else if (r.parts[0] === 'admin') v = adminView(r);
    else v = introView();
    document.documentElement.lang = r.parts[0] === 'shop' ? (S.lang === 'ja' ? 'ja' : 'en') : 'ko';
    $('#app').innerHTML = v.html;
    if (v.mount) v.mount();
    if (lastPath !== r.path) window.scrollTo(0, 0);
    lastPath = r.path;
    setBarH();
  }
  function setBarH() { document.documentElement.style.setProperty('--bar-h', $('#demobar').offsetHeight + 'px'); }

  /* ═════════ 시안 안내(첫 화면) ═════════ */
  var REQS = [
    ['해외 고객을 주 대상으로 하는 자사몰을 추가로 구축', '#/shop', '해외 고객용 쇼핑몰 (영문·일문, USD·JPY·EUR)'],
    ['자사몰 페이지 기획과 화면 구성', '#/admin/pages', '운영자 › 화면 구성표'],
    ['UI 디자인', '#/shop/p/P105', '상품 상세 · 목록 · 메인 화면'],
    ['국내·해외 PG 연동', '#/shop/checkout', '결제 화면 (배송국가에 따라 국내/해외 결제수단 전환)'],
    ['국내·해외 PG 연동 (운영 설정)', '#/admin/settings', '운영자 › 결제·배송·환율 설정'],
    ['기능 점검', '#/admin/qa', '운영자 › 오픈 전 기능 점검표'],
    ['해외 고객이 직접 이용하는 고객용 서비스', '#/shop/track', '주문 조회 (송장번호·진행 단계)'],
    ['기존 아임웹 사이트를 확장하는 작업', '#/admin', '운영자 대시보드 (주문·국가별 매출) — 아임웹 쇼핑 기능 기준으로 설계']
  ];
  function introView() {
    var html = '<div class="wrap">' +
      '<div class="intro">' +
        '<div class="intro-hero"><div class="stack"><span class="badge brand">아임웹 해외 판매용 자사몰 · 제안 시안</span>' +
          '<h1>해외 고객이 고르고, 현지 통화로 결제하고, 배송을 조회하는 흐름까지 미리 만들어 봤습니다</h1>' +
          '<p class="muted">가상의 도자기·차 브랜드로 꾸민 시안입니다. 실제 구축은 기존 아임웹 사이트 안에서 진행하며, 이 화면은 페이지 구성과 결제·배송 흐름을 먼저 맞춰 보기 위한 것입니다.</p></div>' +
          '<div class="row" style="margin-top:20px"><a class="btn primary lg" href="#/shop">쇼핑몰 열어보기 ' + I.arrow + '</a><a class="btn lg" href="#/admin">운영자 화면</a></div>' +
          '<div class="art">' + art({ cat: 'decor', shape: 'jar', glaze: ['#f4f1ea', '#cdc3b0'], name: { en: 'Moon jar' } }) + '</div>' +
        '</div>' +
        '<div class="card"><h2>시연 가이드 — 이렇게 눌러 보세요</h2><ol class="steps">' +
          '<li><a href="#/shop">쇼핑몰</a> 오른쪽 위에서 <b>통화를 JPY로, 언어를 日本語</b>로 바꿔 보세요. 모든 가격·문구가 함께 바뀝니다.</li>' +
          '<li>상품을 골라 <b>장바구니</b>에 담고 결제로 이동 → 배송 국가를 바꾸면 <b>배송비와 결제수단</b>이 달라집니다(한국 선택 시 국내 결제).</li>' +
          '<li>[Pay]를 누르면 <b>테스트 결제창</b>이 뜹니다. 승인하면 주문번호가 발급됩니다.</li>' +
          '<li>상단 <b>운영자로 보기</b> → 주문관리에 방금 주문이 들어와 있습니다. 상태를 <b>발송완료</b>로 바꾸고 송장번호를 넣어 보세요.</li>' +
          '<li>다시 쇼핑몰 <a href="#/shop/track">주문 조회</a>에서 진행 단계와 송장번호가 바뀐 것을 확인하세요.</li>' +
        '</ol><p class="tiny" style="margin-top:8px">모든 변경은 이 브라우저에 저장됩니다. 상단 [데모 초기화]로 처음 상태로 되돌릴 수 있습니다.</p></div>' +
      '</div>' +
      '<div class="card" style="margin-top:24px"><h2>요구사항 ↔ 화면</h2><p class="small muted" style="margin:-6px 0 12px">발주서 문구를 그대로 옮기고, 시안에서 확인할 수 있는 화면을 연결했습니다.</p>' +
        '<table class="table rsp req"><thead><tr><th>발주 문구</th><th>확인할 화면</th><th></th></tr></thead><tbody>' +
        REQS.map(function (r) { return '<tr><td data-l="발주 문구">“' + esc(r[0]) + '”</td><td data-l="화면">' + esc(r[2]) + '</td><td data-l=""><a class="btn sm" href="' + r[1] + '">열기</a></td></tr>'; }).join('') +
        '</tbody></table></div>' +
      '<div class="grid g3" style="margin-top:24px">' +
        infoCard(I.globe, '통화·언어', '달러·엔·유로·원화로 가격 표시, 영문·일문 전환. 환율은 운영자 화면에서 직접 바꿀 수 있습니다.') +
        infoCard(I.card, '국내·해외 결제', '배송지가 해외면 해외 카드·간편결제, 한국이면 국내 결제수단만 보이도록 나눴습니다.') +
        infoCard(I.truck, '국가별 배송비', '권역(아시아·북미·유럽)과 무게로 배송비를 계산하고, 관부가세 안내를 결제 화면에 붙였습니다.') +
      '</div></div>';
    return { html: html };
  }
  function infoCard(ic, h, p) { return '<div class="card"><div class="row" style="color:var(--brand)"><span style="width:22px;height:22px;display:block">' + ic + '</span><h2 style="margin:0;color:var(--ink)">' + h + '</h2></div><p class="small muted" style="margin:8px 0 0">' + p + '</p></div>'; }

  /* ═════════ 고객 쇼핑몰 ═════════ */
  function cartCount() { return S.cart.reduce(function (s, c) { return s + c[1]; }, 0); }
  function visible() { return S.products.filter(function (p) { return p.overseas; }); }
  // 띠배너 문구: 결제 화면에서 배송국이 한국이면 원화·국내 기준으로 바꾼다
  function stripText(code) {
    var left = S.settings.freeShipKRW - lineSub(S.cart), kr = code === 'KR';
    if (left <= 0) return t(kr ? 'freeOkKR' : 'freeOk');
    return t(kr ? 'freeLeftKR' : 'freeLeft', { m: money(left, kr ? 'KRW' : S.cur) });
  }
  // 가로 스크롤 영역 + 오른쪽 화살표 힌트 (끝까지 스크롤하면 사라짐)
  function hscroll(cls, inner, tag) {
    tag = tag || 'div';
    return '<div class="hs"><' + tag + ' class="' + cls + ' hs-in">' + inner + '</' + tag + '><button type="button" class="hs-arrow" aria-label="Scroll">' + I.chev + '</button></div>';
  }
  function bindHScroll() {
    $$('.hs').forEach(function (w) {
      var el = $('.hs-in', w), ar = $('.hs-arrow', w);
      function upd() { w.classList.toggle('end', el.scrollLeft + el.clientWidth >= el.scrollWidth - 4); }
      el.addEventListener('scroll', upd, { passive: true });
      ar.onclick = function () { el.scrollBy({ left: Math.round(el.clientWidth * .6), behavior: 'smooth' }); };
      var on = $('.on', el); if (on && on.offsetLeft + on.offsetWidth > el.clientWidth) el.scrollLeft = on.offsetLeft - 16;
      upd();
    });
  }
  function shopShell(r, inner) {
    var sec = r.parts[1] || '';
    var shipC = sec === 'checkout' ? (r.q.country || (S.draft && S.draft.country) || '') : '';
    return '<div class="shop"><div class="ship-strip" id="shipStrip">' + esc(stripText(shipC)) + '</div>' +
      '<div class="store-head"><div class="store-head-in">' +
        '<a class="logo" href="#/shop">' + esc(S.brand.name) + '</a>' +
        hscroll('store-nav', '<a href="#/shop/list" class="' + (sec === 'list' || sec === 'p' ? 'on' : '') + '">' + esc(t('shop')) + '</a>' +
        S.categories.map(function (c) { return '<a href="#/shop/list?cat=' + c.id + '" class="' + (r.q.cat === c.id ? 'on' : '') + '">' + esc(c[S.lang] || c.en) + '</a>'; }).join('') +
        '<a href="#/shop/track" class="' + (sec === 'track' ? 'on' : '') + '">' + esc(t('track')) + '</a>', 'nav') +
        '<div class="store-tools"><select id="curSel" aria-label="Currency">' + ['USD', 'JPY', 'EUR', 'KRW'].map(function (c) { return '<option ' + (S.cur === c ? 'selected' : '') + '>' + c + '</option>'; }).join('') + '</select>' +
        '<select id="langSel" aria-label="Language"><option value="en"' + (S.lang === 'en' ? ' selected' : '') + '>English</option><option value="ja"' + (S.lang === 'ja' ? ' selected' : '') + '>日本語</option></select>' +
        '<a class="cart-btn" href="#/shop/cart" aria-label="Cart">' + I.bag + (cartCount() ? '<b>' + cartCount() + '</b>' : '') + '</a></div>' +
      '</div></div><div class="shop-wrap">' + inner + '</div></div>';
  }
  function bindShell() {
    $('#curSel').onchange = function () { S.cur = this.value; save(); render(); toast('Currency: ' + S.cur); };
    $('#langSel').onchange = function () { S.lang = this.value; save(); render(); };
    bindHScroll();
  }
  function pcard(p) {
    var tag = p.stock === 0 ? '<span class="badge bad tag">' + esc(t('sold')) + '</span>' : p.stock <= 5 ? '<span class="badge warn tag">' + esc(t('low', { n: p.stock })) + '</span>' : '';
    return '<a class="pcard" href="#/shop/p/' + p.id + '"><div class="ph">' + art(p) + tag + '</div><h3>' + esc(pname(p)) + '</h3><div class="price">' + esc(money(p.price)) + '</div></a>';
  }
  function shopView(r) {
    var sec = r.parts[1] || '', v;
    if (sec === '') v = shopHome();
    else if (sec === 'list') v = shopList(r);
    else if (sec === 'p') v = shopPDP(r.parts[2]);
    else if (sec === 'cart') v = shopCart();
    else if (sec === 'checkout') v = shopCheckout(r);
    else if (sec === 'done') v = shopDone(r.parts[2]);
    else if (sec === 'track') v = shopTrack(r);
    else v = { html: '<div class="empty">Page not found</div>' };
    return { html: shopShell(r, v.html), mount: function () { bindShell(); if (v.mount) v.mount(); } };
  }
  function shopHome() {
    var list = visible();
    var html = '<section class="hero"><div class="hero-copy"><span class="tiny" style="letter-spacing:.2em">HANDMADE IN KOREA</span><h1>' + esc(t('heroT')) + '</h1><p class="muted">' + esc(t('heroS')) + '</p>' +
      '<div><a class="btn primary lg" href="#/shop/list">' + esc(t('shopNow')) + ' ' + I.arrow + '</a></div></div><div class="hero-art">' + heroArt() + '</div></section>' +
      '<div class="section-h"><h2>' + esc(t('byCat')) + '</h2></div><div class="cats">' +
      S.categories.map(function (c) {
        var p = list.filter(function (x) { return x.cat === c.id; })[0];
        return '<a class="cat" href="#/shop/list?cat=' + c.id + '"><div class="ph">' + (p ? art(p) : '') + '</div><div><b>' + esc(c[S.lang] || c.en) + '</b><div class="tiny">' + list.filter(function (x) { return x.cat === c.id; }).length + ' ' + esc(t('items')) + '</div></div></a>';
      }).join('') + '</div>' +
      '<div class="section-h"><h2>' + esc(t('featured')) + '</h2><a class="small" href="#/shop/list">' + esc(t('viewAll')) + '</a></div>' +
      '<div class="products">' + list.slice(0, 8).map(pcard).join('') + '</div>' +
      '<div class="grid g3" style="margin-top:48px">' +
        [[I.truck, t('shipInfo')], [I.shield, t('safe')], [I.hand, t('handmade')]].map(function (x) { return '<div class="row small" style="gap:10px;color:var(--ink-2)"><span style="width:22px;height:22px;color:var(--brand);flex:none">' + x[0] + '</span>' + esc(x[1]) + '</div>'; }).join('') +
      '</div>';
    return { html: html };
  }
  function shopList(r) {
    var cat = r.q.cat || '', sort = r.q.sort || 'new';
    var list = visible().filter(function (p) { return !cat || p.cat === cat; });
    if (sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
    if (sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
    var c = catOf(cat);
    var html = '<div class="page-title"><div><h1 style="font-family:var(--serif);font-weight:500">' + esc(c ? (c[S.lang] || c.en) : t('all')) + '</h1><div class="tiny">' + list.length + ' ' + esc(t('items')) + ' · ' + esc(t('price')) + ' ' + S.cur + '</div></div>' +
      '<select class="input" id="sortSel" style="width:auto"><option value="new">New</option><option value="low"' + (sort === 'low' ? ' selected' : '') + '>Price: low → high</option><option value="high"' + (sort === 'high' ? ' selected' : '') + '>Price: high → low</option></select></div>' +
      '<div style="margin-bottom:20px">' + hscroll('tabs', '<a href="#/shop/list" class="' + (!cat ? 'on' : '') + '">' + esc(t('all')) + '</a>' +
      S.categories.map(function (x) { return '<a href="#/shop/list?cat=' + x.id + '" class="' + (cat === x.id ? 'on' : '') + '">' + esc(x[S.lang] || x.en) + '</a>'; }).join('')) + '</div>' +
      (list.length ? '<div class="products">' + list.map(pcard).join('') + '</div>' : '<div class="empty">' + I.box + esc(t('nothing')) + '</div>');
    return { html: html, mount: function () { $('#sortSel').onchange = function () { go('#/shop/list?' + (cat ? 'cat=' + cat + '&' : '') + 'sort=' + this.value); }; } };
  }
  function shopPDP(id) {
    var p = prod(id);
    if (!p || !p.overseas) return { html: '<div class="empty">' + I.box + 'This item is not available for international orders.<div style="margin-top:12px"><a class="btn" href="#/shop/list">' + esc(t('cont')) + '</a></div></div>' };
    var qty = 1, inCart = (S.cart.filter(function (c) { return c[0] === id; })[0] || [0, 0])[1];
    var z = zoneOf('US');
    var html = '<div class="crumb"><a href="#/shop/list">' + esc(t('shop')) + '</a> / <a href="#/shop/list?cat=' + p.cat + '">' + esc(catOf(p.cat)[S.lang]) + '</a></div>' +
      '<div class="pdp"><div class="gallery"><div class="ph" id="galMain">' + art(p) + '</div><div class="gal-thumbs">' +
        [['main', 'gMain'], ['detail', 'gDetail'], ['scale', 'gScale']].map(function (v, i) {
          return '<button type="button" class="gal-t' + (i === 0 ? ' on' : '') + '" data-view="' + v[0] + '" aria-label="' + esc(t(v[1])) + '"><span class="ph">' + artView(p, v[0]) + '</span><span class="tiny">' + esc(t(v[1])) + '</span></button>';
        }).join('') + '</div></div><div>' +
        '<h1>' + esc(pname(p)) + '</h1><div class="tiny" style="margin:4px 0 16px">' + (p.dims ? p.dims[0] + ' × ' + p.dims[1] + ' cm · ' : '') + p.weight + ' g</div>' +
        '<div class="price" style="font-size:24px">' + esc(money(p.price)) + (S.cur !== 'KRW' ? '<small>≈ ' + esc(money(p.price, 'KRW')) + '</small>' : '') + '</div>' +
        '<p class="muted">' + esc(p.desc[S.lang] || p.desc.en) + '</p>' +
        '<div class="row" style="margin:12px 0">' + (p.stock === 0 ? '<span class="badge bad">' + esc(t('sold')) + '</span>' : p.stock <= 5 ? '<span class="badge warn">' + esc(t('low', { n: p.stock })) + '</span>' : '<span class="badge ok">' + esc(t('inStock')) + '</span>') + '</div>' +
        '<div class="row" style="margin-top:16px"><div class="qty"><button id="qm" aria-label="minus">−</button><span id="qv">1</span><button id="qp" aria-label="plus">+</button></div>' +
        '<button class="btn primary lg" id="addBtn" style="flex:1"' + (p.stock - inCart <= 0 ? ' disabled' : '') + '>' + I.bag + esc(p.stock === 0 ? t('sold') : t('add')) + '</button></div>' +
        '<div class="info-list"><div>' + I.truck + '<span>' + esc(t('shipInfo')) + ' — ' + esc(t('eta', { d: z.days })) + ' (US)</span></div>' +
        '<div>' + I.shield + '<span>' + esc(t('safe')) + '</span></div><div>' + I.hand + '<span>' + esc(t('handmade')) + '</span></div>' +
        '<div>' + I.globe + '<span class="small muted">' + esc(t('duties')) + '</span></div></div>' +
      '</div></div>' +
      '<div class="section-h"><h2>' + esc(t('related')) + '</h2><a class="small" href="#/shop/list">' + esc(t('viewAll')) + '</a></div><div class="products">' + relatedOf(p).map(pcard).join('') + '</div>';
    return { html: html, mount: function () {
      var max = Math.max(1, p.stock - inCart);
      function upd() { $('#qv').textContent = qty; $('#qm').disabled = qty <= 1; $('#qp').disabled = qty >= max; }
      $('#qm').onclick = function () { qty = Math.max(1, qty - 1); upd(); };
      $('#qp').onclick = function () { qty = Math.min(max, qty + 1); upd(); };
      upd();
      $$('.gal-t').forEach(function (b) { b.onclick = function () { $('#galMain').innerHTML = artView(p, b.dataset.view); $$('.gal-t').forEach(function (x) { x.classList.toggle('on', x === b); }); }; });
      $('#addBtn').onclick = function () {
        var c = S.cart.filter(function (x) { return x[0] === id; })[0];
        if (c) c[1] += qty; else S.cart.push([id, qty]);
        save(); render(); toast((S.lang === 'ja' ? 'カートに追加しました' : 'Added to cart') + ' · ' + pname(p) + ' ×' + qty);
      };
    } };
  }
  // 같은 분류 우선, 모자라면 다른 분류로 채워 4개
  function relatedOf(p) {
    var others = visible().filter(function (x) { return x.id !== p.id && x.stock > 0; });
    var same = others.filter(function (x) { return x.cat === p.cat; });
    return same.concat(others.filter(function (x) { return x.cat !== p.cat; })).slice(0, 4);
  }
  function shopCart() {
    if (!S.cart.length) return { html: '<div class="empty">' + I.bag + '<h2 style="margin-bottom:6px">' + esc(t('emptyCart')) + '</h2><p>' + esc(t('emptyCartSub')) + '</p><a class="btn primary" href="#/shop/list">' + esc(t('cont')) + '</a></div>' };
    var sub = lineSub(S.cart), pct = Math.min(100, Math.round(sub / S.settings.freeShipKRW * 100)), left = S.settings.freeShipKRW - sub;
    var html = '<div class="page-title"><h1 style="font-family:var(--serif);font-weight:500">' + esc(t('cart')) + '</h1></div><div class="layout-2"><div>' +
      S.cart.map(function (c) {
        var p = prod(c[0]); if (!p) return '';
        return '<div class="cart-line"><a class="ph" href="#/shop/p/' + p.id + '">' + art(p) + '</a><div><b>' + esc(pname(p)) + '</b><div class="tiny">' + esc(money(p.price)) + ' · ' + p.weight + ' g</div>' +
          '<div class="row" style="margin-top:8px"><div class="qty"><button data-dec="' + p.id + '"' + (c[1] <= 1 ? ' disabled' : '') + '>−</button><span>' + c[1] + '</span><button data-inc="' + p.id + '"' + (c[1] >= p.stock ? ' disabled' : '') + '>+</button></div>' +
          '<button class="btn sm danger" data-rm="' + p.id + '">' + esc(t('remove')) + '</button></div></div><div class="price">' + esc(money(p.price * c[1])) + '</div></div>';
      }).join('') + '<div style="margin-top:16px"><a class="small" href="#/shop/list">← ' + esc(t('cont')) + '</a></div></div>' +
      '<div class="card summary"><div class="small" style="margin-bottom:6px">' + esc(stripText('')) + '</div><div class="progress"><i style="width:' + pct + '%"></i></div>' +
      '<div style="margin-top:16px"><div class="sum-row"><span>' + esc(t('sub')) + '</span><b>' + esc(money(sub)) + '</b></div><div class="sum-row"><span>' + esc(t('ship')) + '</span><span class="muted small">' + (left > 0 ? esc(t('calcAtCo')) : esc(t('free'))) + '</span></div></div>' +
      '<a class="btn primary block lg" style="margin-top:16px" href="#/shop/checkout">' + esc(t('checkout')) + ' ' + I.arrow + '</a></div></div>';
    return { html: html, mount: function () {
      $$('[data-inc]').forEach(function (b) { b.onclick = function () { var c = S.cart.filter(function (x) { return x[0] === b.dataset.inc; })[0]; c[1]++; save(); render(); }; });
      $$('[data-dec]').forEach(function (b) { b.onclick = function () { var c = S.cart.filter(function (x) { return x[0] === b.dataset.dec; })[0]; c[1] = Math.max(1, c[1] - 1); save(); render(); }; });
      $$('[data-rm]').forEach(function (b) { b.onclick = function () { S.cart = S.cart.filter(function (x) { return x[0] !== b.dataset.rm; }); save(); render(); toast(S.lang === 'ja' ? '削除しました' : 'Removed from cart'); }; });
    } };
  }
  function shopCheckout(r) {
    if (!S.cart.length) return { html: '<div class="empty">' + I.bag + '<h2 style="margin-bottom:6px">' + esc(t('emptyCart')) + '</h2><p>' + esc(t('emptyCartSub')) + '</p><a class="btn primary" href="#/shop/list">' + esc(t('cont')) + '</a></div>' };
    var f = S.draft || { country: S.lang === 'ja' ? 'JP' : 'US', name: '', addr: '', city: '', postal: '', email: '', pg: '' };
    if (r.q.country && S.countries.some(function (c) { return c.code === r.q.country; })) f = Object.assign({}, f, { country: r.q.country });
    var html = '<div class="page-title"><h1 style="font-family:var(--serif);font-weight:500">' + esc(t('checkout')) + '</h1></div><div class="layout-2"><form id="coForm" novalidate>' +
      '<div class="card"><h2>' + esc(t('shipTo')) + '</h2>' +
        '<label class="f"><span>' + esc(t('country')) + '</span><select class="input" name="country">' + S.countries.map(function (c) { return '<option value="' + c.code + '"' + (f.country === c.code ? ' selected' : '') + '>' + esc(c[S.lang] || c.en) + '</option>'; }).join('') + '</select></label>' +
        fld('name', t('name'), f.name) + fld('addr', t('addr'), f.addr) +
        '<div class="grid g2" style="gap:12px">' + fld('city', t('city'), f.city) + fld('postal', t('postal'), f.postal) + '</div>' + fld('email', t('email'), f.email, 'email') +
      '</div>' +
      '<div class="card"><h2>' + esc(t('pay')) + '</h2><div id="payOpts"></div><div class="notice" id="dutyNote" style="margin-top:8px"></div></div>' +
      '</form><div class="card summary" id="coSum"></div></div>';
    return { html: html, mount: function () {
      var form = $('#coForm');
      function readForm() { var d = {}; ['country', 'name', 'addr', 'city', 'postal', 'email'].forEach(function (k) { d[k] = form.elements[k].value.trim(); }); var pg = form.querySelector('input[name=pg]:checked'); d.pg = pg ? pg.value : ''; return d; }
      function refresh() {
        var d = readForm(); S.draft = d; save();
        var side = d.country === 'KR' ? 'kr' : 'intl';
        var opts = S.settings.pg.filter(function (p) { return p.side === side && p.on; });
        if (!opts.some(function (o) { return o.id === d.pg; })) d.pg = opts[0] ? opts[0].id : '';
        $('#payOpts').innerHTML = opts.length ? opts.map(function (o) { return '<label class="pay-opt' + (o.id === d.pg ? ' on' : '') + '"><input type="radio" name="pg" value="' + o.id + '"' + (o.id === d.pg ? ' checked' : '') + '>' + '<span class="pay-ic">' + I[PG_ICON[o.id] || 'card'] + '</span><span class="pay-tx">' + esc(o[S.lang] || o.en) + (t('payNote')[o.id] ? '<small>' + esc(t('payNote')[o.id]) + '</small>' : '') + '</span></label>'; }).join('') : '<div class="notice">' + esc(t('noPay')) + '</div>';
        $$('#payOpts input').forEach(function (i) { i.onchange = refresh; });
        // 국내 배송: 관세 안내 대신 국내 문구, 띠배너도 원화·국내 기준
        $('#dutyNote').textContent = side === 'kr' ? t('dutiesKR') : t('duties');
        $('#dutyNote').classList.toggle('ok-note', side === 'kr');
        $('#shipStrip').textContent = stripText(d.country);
        var sub = lineSub(S.cart), fee = shipFee(d.country, S.cart), z = zoneOf(d.country), cur = d.country === 'KR' ? 'KRW' : S.cur;
        $('#coSum').innerHTML = S.cart.map(function (c) { var p = prod(c[0]); return '<div class="row" style="flex-wrap:nowrap;margin-bottom:10px"><div class="thumb">' + art(p) + '</div><div style="flex:1;min-width:0" class="small">' + esc(pname(p)) + ' <span class="tiny">×' + c[1] + '</span></div><div class="small price">' + esc(money(p.price * c[1], cur)) + '</div></div>'; }).join('') +
          '<div class="sum-row"><span>' + esc(t('sub')) + '</span><b>' + esc(money(sub, cur)) + '</b></div>' +
          '<div class="sum-row"><span>' + esc(t('ship')) + ' <span class="tiny">(' + esc(country(d.country)[S.lang]) + ', ' + (weightOf(S.cart) / 1000).toFixed(2) + ' kg)</span></span><b>' + (fee === 0 ? esc(t('free')) : esc(money(fee, cur))) + '</b></div>' +
          '<div class="tiny">' + esc(t('eta', { d: z.days })) + '</div>' +
          '<div class="sum-row total"><span>' + esc(t('total')) + '</span><span>' + esc(money(sub + fee, cur)) + '</span></div>' +
          (cur !== 'KRW' ? '<div class="tiny" style="text-align:right">≈ ' + esc(money(sub + fee, 'KRW')) + '</div>' : '<div class="tiny" style="text-align:right">' + esc(t('krwNote')) + '</div>') +
          '<button class="btn primary block lg" id="payBtn" style="margin-top:14px"' + (opts.length ? '' : ' disabled') + '>' + I.shield + esc(t('payNow')) + ' ' + esc(money(sub + fee, cur)) + '</button>';
        $('#payBtn').onclick = function () { submit(d, fee, cur); };
      }
      function submit(d, fee, cur) {
        var ok = true;
        $$('.ferr', form).forEach(function (e) { e.remove(); });
        $$('.input', form).forEach(function (e) { e.classList.remove('err'); });
        ['name', 'addr', 'city', 'postal', 'email'].forEach(function (k) {
          var bad = !d[k] || (k === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d[k]));
          if (bad) { ok = false; var el = form.elements[k]; el.classList.add('err'); el.insertAdjacentHTML('afterend', '<div class="ferr">' + esc(k === 'email' && d[k] ? t('badEmail') : t('required')) + '</div>'); }
        });
        if (!ok) { form.querySelector('.err').focus(); return; }
        pgModal(d, fee, cur);
      }
      form.addEventListener('input', function (e) { if (e.target.name !== 'pg') { S.draft = readForm(); save(); } });
      form.elements.country.onchange = refresh;
      form.onsubmit = function (e) { e.preventDefault(); };
      refresh();
    } };
  }
  function fld(n, label, val, type) { return '<label class="f"><span>' + esc(label) + '</span><input class="input" name="' + n + '" type="' + (type || 'text') + '" value="' + esc(val) + '" autocomplete="off"></label>'; }
  function pgModal(d, fee, cur) {
    var pg = pgOf(d.pg), sub = lineSub(S.cart);
    var bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><div class="row between"><b>' + esc(pg.en) + '</b><span class="badge warn">TEST MODE</span></div>' +
      '<p class="small muted">PG 테스트 결제창(시안). 실제 구축 시 이 자리에 계약한 ' + (d.pg.indexOf('kr') === 0 ? '국내' : '해외') + ' PG사의 결제창이 열립니다. 실제 결제는 일어나지 않습니다.</p>' +
      '<div class="sum-row total"><span>' + esc(t('total')) + '</span><span>' + esc(money(sub + fee, cur)) + '</span></div>' +
      '<div class="grid g2" style="margin-top:16px;gap:8px"><button class="btn" id="pgFail">결제 실패 테스트</button><button class="btn primary" id="pgOk">승인 (테스트)</button></div></div>';
    document.body.appendChild(bg);
    function close() { bg.remove(); }
    bg.onclick = function (e) { if (e.target === bg) close(); };
    $('#pgFail', bg).onclick = function () { close(); toast(S.lang === 'ja' ? '決済に失敗しました。カートはそのままです。' : 'Payment declined (test). Your cart is kept.'); };
    $('#pgOk', bg).onclick = function () {
      var max = S.orders.reduce(function (m, o) { return Math.max(m, +o.id.split('-')[1]); }, 24000);
      var o = { id: 'HA-' + (max + 1), date: now(), name: d.name, country: d.country, cur: cur, pg: d.pg, email: d.email, addr: d.addr + ', ' + d.city + ' ' + d.postal,
        items: S.cart.map(function (c) { return [c[0], c[1], prod(c[0]).price]; }), ship: fee, status: 'paid', tracking: '' };
      S.orders.unshift(o);
      S.cart.forEach(function (c) { var p = prod(c[0]); p.stock = Math.max(0, p.stock - c[1]); });
      S.cart = []; S.draft = null; S.myOrders.unshift(o.id); save(); close();
      go('#/shop/done/' + o.id);
    };
  }
  function orderById(id) { return S.orders.filter(function (o) { return o.id === id; })[0]; }
  function tracker(o) {
    if (o.status === 'cancelled') return '<div class="notice" style="background:var(--bad-soft);color:var(--bad)">' + esc(t('st').cancelled) + '</div>';
    var idx = FLOW.indexOf(o.status);
    return '<div class="tracker">' + FLOW.map(function (s, i) { return '<div class="' + (i <= idx ? 'on' : '') + '"><i></i>' + esc(t('st')[s]) + '</div>'; }).join('') + '</div>';
  }
  function orderBox(o) {
    return '<div class="card"><div class="row between"><div><div class="tiny">' + esc(t('orderNo')) + '</div><b style="font-size:18px">' + esc(o.id) + '</b></div><div class="tiny">' + esc(o.date) + '</div></div>' + tracker(o) +
      (o.tracking ? '<div class="sum-row"><span>' + esc(t('trackNo')) + '</span><b>' + esc(o.tracking) + '</b></div>' : '') +
      o.items.map(function (it) { var p = prod(it[0]); return p ? '<div class="sum-row"><span>' + esc(pname(p)) + ' ×' + it[1] + '</span><span>' + esc(money((it[2] || p.price) * it[1], o.cur)) + '</span></div>' : ''; }).join('') +
      '<div class="sum-row"><span>' + esc(t('ship')) + ' · ' + esc(country(o.country)[S.lang]) + '</span><span>' + (o.ship ? esc(money(o.ship, o.cur)) : esc(t('free'))) + '</span></div>' +
      '<div class="sum-row total"><span>' + esc(t('total')) + '</span><span>' + esc(money(orderTotal(o), o.cur)) + '</span></div></div>';
  }
  function shopDone(id) {
    var o = orderById(id); if (!o) return { html: '<div class="empty">' + esc(t('notFound')) + '</div>' };
    return { html: '<div style="max-width:620px;margin:0 auto"><div class="empty" style="padding:24px 0"><span style="display:block;width:52px;height:52px;margin:0 auto 10px;color:var(--ok)">' + I.check + '</span><h1 style="font-family:var(--serif);font-weight:500;font-size:28px">' + esc(t('placed')) + '</h1><p class="muted small">' + esc(t('eta', { d: zoneOf(o.country).days })) + '</p></div>' + orderBox(o) +
      '<div class="row" style="margin-top:16px;justify-content:center"><a class="btn" href="#/shop/track?no=' + o.id + '">' + esc(t('orderLookup')) + '</a><a class="btn primary" href="#/shop/list">' + esc(t('cont')) + '</a></div></div>' };
  }
  function shopTrack(r) {
    var no = (r.q.no || '').toUpperCase(), o = no ? orderById(no) : null;
    var mine = S.myOrders.map(orderById).filter(Boolean);
    var html = '<div style="max-width:620px;margin:0 auto"><h1 style="font-family:var(--serif);font-weight:500;margin-bottom:6px">' + esc(t('orderLookup')) + '</h1><p class="muted small">' + esc(t('lookupHint')) + '</p>' +
      '<form id="trForm" class="row" style="flex-wrap:nowrap;margin:12px 0 20px"><input class="input" name="no" placeholder="HA-24027" value="' + esc(no) + '"><button class="btn primary">' + I.search + esc(t('lookup')) + '</button></form>' +
      (no ? (o ? orderBox(o) : '<div class="notice">' + esc(t('notFound')) + '</div>') : '') +
      (mine.length ? '<h2 style="font-size:15px;margin:24px 0 8px">' + esc(t('recent')) + '</h2>' + mine.map(function (m) { return '<a class="card row between" style="text-decoration:none;padding:14px 16px;margin-top:8px" href="#/shop/track?no=' + m.id + '"><div><b>' + m.id + '</b><div class="tiny">' + esc(m.date) + '</div></div><span class="badge ' + STATUS[m.status][1] + '">' + esc(t('st')[m.status]) + '</span></a>'; }).join('') : '') + '</div>';
    return { html: html, mount: function () { $('#trForm').onsubmit = function (e) { e.preventDefault(); go('#/shop/track?no=' + encodeURIComponent(this.elements.no.value.trim())); }; } };
  }

  /* ═════════ 운영자 ═════════ */
  var NAV = [['', '대시보드', I.home], ['orders', '주문 관리', I.list], ['products', '상품 관리', I.box], ['settings', '결제·배송·환율', I.gear], ['qa', '기능 점검', I.check], ['pages', '화면 구성', I.map]];
  function adminView(r) {
    var sec = r.parts[1] || '', v;
    if (sec === '') v = adDash();
    else if (sec === 'orders' && r.parts[2]) v = adOrder(r.parts[2]);
    else if (sec === 'orders') v = adOrders(r);
    else if (sec === 'products' && r.parts[2]) v = adProduct(r.parts[2]);
    else if (sec === 'products') v = adProducts();
    else if (sec === 'settings') v = adSettings();
    else if (sec === 'qa') v = adQA(r);
    else if (sec === 'pages') v = adPages();
    else v = { html: '<div class="empty">화면을 찾을 수 없습니다</div>' };
    var html = '<div class="admin"><aside class="side"><div class="t">' + esc(S.brand.name) + ' 운영</div>' +
      NAV.map(function (n) { return '<a href="#/admin' + (n[0] ? '/' + n[0] : '') + '" class="' + (sec === n[0] ? 'on' : '') + '">' + n[2] + n[1] + '</a>'; }).join('') +
      '</aside><section class="admin-main">' + v.html + '</section></div>';
    return { html: html, mount: v.mount };
  }
  function adDash() {
    var live = S.orders.filter(function (o) { return o.status !== 'cancelled'; });
    var rev = live.reduce(function (s, o) { return s + orderTotal(o); }, 0);
    var intl = live.filter(function (o) { return o.country !== 'KR'; }).reduce(function (s, o) { return s + orderTotal(o); }, 0);
    var todo = S.orders.filter(function (o) { return o.status === 'paid' || o.status === 'preparing'; }).length;
    var low = S.products.filter(function (p) { return p.stock <= 5; });
    var byC = {}; live.forEach(function (o) { byC[o.country] = (byC[o.country] || 0) + orderTotal(o); });
    var rows = Object.keys(byC).sort(function (a, b) { return byC[b] - byC[a]; }), mx = byC[rows[0]] || 1;
    var html = '<div class="page-title"><div><div class="crumb">운영자</div><h1>대시보드</h1></div><a class="btn" href="#/shop" >' + I.globe + '쇼핑몰 보기</a></div>' +
      '<div class="grid g4">' +
        kpi('처리 대기 주문', todo + '건', '결제완료 + 배송준비', '#/admin/orders?st=paid') +
        kpi('누적 매출 (취소 제외)', krw(rev), live.length + '건', '#/admin/orders') +
        kpi('해외 매출 비중', (rev ? Math.round(intl / rev * 100) : 0) + '%', '해외 ' + rows.filter(function (c) { return c !== 'KR'; }).length + '개국' + (byC.KR ? ' + 국내' : ''), '') +
        kpi('재고 부족 (5개 이하)', low.length + '개', '품절 ' + S.products.filter(function (p) { return p.stock === 0; }).length + '개', '#/admin/products') +
      '</div><div class="grid g2" style="margin-top:16px">' +
        '<div class="card"><h2>국가별 매출</h2><div class="bars">' + rows.map(function (c) { return '<div class="bar"><span>' + esc(country(c).ko) + '</span><div class="tr"><i style="width:' + Math.round(byC[c] / mx * 100) + '%"></i></div><span class="num small">' + krw(byC[c]) + '</span></div>'; }).join('') + '</div></div>' +
        '<div class="card"><div class="row between"><h2>최근 주문</h2><a class="small" href="#/admin/orders">전체 보기</a></div>' +
          S.orders.slice(0, 6).map(function (o) { return '<a class="row between" style="text-decoration:none;padding:9px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap" href="#/admin/orders/' + o.id + '"><div style="min-width:0"><b class="small">' + o.id + '</b> <span class="tiny">' + esc(o.name) + ' · ' + esc(country(o.country).ko) + '</span></div>' + stBadge(o.status) + '</a>'; }).join('') + '</div>' +
      '</div><div class="card" style="margin-top:16px"><h2>재고 확인 필요</h2>' + (low.length ? '<div class="grid g3">' + low.map(function (p) { return '<a class="row" style="text-decoration:none;flex-wrap:nowrap" href="#/admin/products/' + p.id + '"><div class="thumb">' + art(p) + '</div><div><b class="small">' + esc(p.name.ko) + '</b><div>' + (p.stock === 0 ? '<span class="badge bad">품절</span>' : '<span class="badge warn">' + p.stock + '개 남음</span>') + '</div></div></a>'; }).join('') + '</div>' : '<p class="muted small">재고가 부족한 상품이 없습니다.</p>') + '</div>';
    return { html: html };
  }
  function kpi(l, v, s, href) { return '<' + (href ? 'a href="' + href + '"' : 'div') + ' class="card kpi" style="text-decoration:none"><div class="small muted">' + l + '</div><div class="v">' + v + '</div><div class="tiny">' + s + '</div></' + (href ? 'a' : 'div') + '>'; }

  function adOrders(r) {
    var st = r.q.st || '', kw = (r.q.q || '').toLowerCase();
    var list = S.orders.filter(function (o) { return (!st || o.status === st) && (!kw || (o.id + ' ' + o.name).toLowerCase().indexOf(kw) >= 0); });
    var cnt = function (s) { return S.orders.filter(function (o) { return !s || o.status === s; }).length; };
    var html = '<div class="page-title"><div><div class="crumb">운영자</div><h1>주문 관리</h1></div>' +
      '<form id="oq" class="row" style="flex-wrap:nowrap"><input class="input" name="q" placeholder="주문번호·고객명 검색" value="' + esc(r.q.q || '') + '" style="width:220px"><button class="btn">' + I.search + '검색</button></form></div>' +
      '<div class="tabs" style="margin-bottom:16px"><a href="#/admin/orders" class="' + (!st ? 'on' : '') + '">전체 ' + cnt('') + '</a>' +
      Object.keys(STATUS).map(function (s) { return '<a href="#/admin/orders?st=' + s + '" class="' + (st === s ? 'on' : '') + '">' + STATUS[s][0] + ' ' + cnt(s) + '</a>'; }).join('') + '</div>' +
      (list.length ? '<div class="card" style="padding:8px 16px"><table class="table rsp"><thead><tr><th>주문번호</th><th>주문일시</th><th>고객 · 국가</th><th>결제수단</th><th class="num">결제금액</th><th>상태</th></tr></thead><tbody>' +
        list.map(function (o) { return '<tr class="click" data-href="#/admin/orders/' + o.id + '"><td data-l="주문번호"><b>' + o.id + '</b></td><td data-l="주문일시" class="small">' + esc(o.date) + '</td><td data-l="고객">' + esc(o.name) + ' <span class="tiny">' + esc(country(o.country).ko) + '</span></td><td data-l="결제" class="small">' + esc(pgOf(o.pg).ko) + '</td><td data-l="금액" class="num"><b>' + krw(orderTotal(o)) + '</b>' + (o.cur !== 'KRW' ? '<div class="tiny">' + esc(money(orderTotal(o), o.cur)) + '</div>' : '') + '</td><td data-l="상태">' + stBadge(o.status) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : '<div class="card empty">' + I.list + '해당하는 주문이 없습니다.</div>');
    return { html: html, mount: function () {
      $$('tr[data-href]').forEach(function (tr) { tr.onclick = function () { go(tr.dataset.href); }; });
      $('#oq').onsubmit = function (e) { e.preventDefault(); go('#/admin/orders?' + (st ? 'st=' + st + '&' : '') + 'q=' + encodeURIComponent(this.elements.q.value.trim())); };
    } };
  }
  function adOrder(id) {
    var o = orderById(id); if (!o) return { html: '<div class="card empty">주문을 찾을 수 없습니다. <a href="#/admin/orders">목록으로</a></div>' };
    var idx = FLOW.indexOf(o.status), next = FLOW[idx + 1];
    var html = '<div class="page-title"><div><div class="crumb"><a href="#/admin/orders">주문 관리</a> / ' + o.id + '</div><h1>' + o.id + ' ' + stBadge(o.status) + '</h1></div></div>' +
      '<div class="layout-2"><div><div class="card"><h2>주문 상품</h2>' +
        o.items.map(function (it) { var p = prod(it[0]); return p ? '<div class="row" style="flex-wrap:nowrap;padding:8px 0;border-bottom:1px solid var(--line)"><div class="thumb">' + art(p) + '</div><div style="flex:1"><b class="small">' + esc(p.name.ko) + '</b><div class="tiny">' + esc(p.name.en) + ' · ' + it[1] + '개</div></div><b class="small">' + krw((it[2] || p.price) * it[1]) + '</b></div>' : ''; }).join('') +
        '<div class="sum-row" style="margin-top:8px"><span>배송비 (' + esc(country(o.country).ko) + ')</span><span>' + (o.ship ? krw(o.ship) : '무료') + '</span></div>' +
        '<div class="sum-row total"><span>합계</span><span>' + krw(orderTotal(o)) + '</span></div>' + (o.cur !== 'KRW' ? '<div class="tiny" style="text-align:right">고객 결제 통화: ' + o.cur + ' ' + esc(money(orderTotal(o), o.cur)) + '</div>' : '') + '</div>' +
        '<div class="card"><h2>고객 · 결제</h2><div class="sum-row"><span class="muted">고객명</span><span>' + esc(o.name) + '</span></div><div class="sum-row"><span class="muted">배송 국가</span><span>' + esc(country(o.country).ko) + '</span></div>' +
        (o.addr ? '<div class="sum-row"><span class="muted">주소</span><span class="small">' + esc(o.addr) + '</span></div>' : '') +
        '<div class="sum-row"><span class="muted">결제수단</span><span>' + esc(pgOf(o.pg).ko) + '</span></div><div class="sum-row"><span class="muted">주문일시</span><span>' + esc(o.date) + '</span></div></div></div>' +
      '<div class="card summary"><h2>배송 처리</h2>' +
        '<div class="status-flow" style="margin-bottom:14px">' + FLOW.map(function (s, i) { return '<span class="badge ' + (o.status !== 'cancelled' && i <= idx ? STATUS[s][1] : '') + '">' + (i + 1) + '. ' + STATUS[s][0] + '</span>'; }).join('') + '</div>' +
        '<label class="f"><span>송장번호 (발송 시 필수)</span><input class="input" id="trk" value="' + esc(o.tracking) + '" placeholder="예: EX123456789KR"' + (o.status === 'cancelled' ? ' disabled' : '') + '></label>' +
        (next && o.status !== 'cancelled' ? '<button class="btn primary block" id="nextBtn">' + NEXT_LABEL[next] + '</button>' : '<p class="small muted">' + (o.status === 'cancelled' ? '취소된 주문입니다.' : '배송이 완료된 주문입니다.') + '</p>') +
        (o.status !== 'cancelled' && o.status !== 'delivered' ? '<button class="btn block" id="saveTrk" style="margin-top:8px">송장번호만 저장</button><button class="btn block danger" id="cancelBtn" style="margin-top:8px">주문 취소 (재고 복구)</button>' : '') +
        '<p class="tiny" style="margin-top:12px">변경 내용은 고객 주문 조회 화면에 바로 반영됩니다. <a href="#/shop/track?no=' + o.id + '">고객 화면에서 확인</a></p></div></div>';
    return { html: html, mount: function () {
      var nb = $('#nextBtn');
      if (nb) nb.onclick = function () {
        var tk = $('#trk').value.trim();
        if (next === 'shipped' && !tk) { $('#trk').classList.add('err'); $('#trk').focus(); toast('발송 처리하려면 송장번호를 입력하세요'); return; }
        o.tracking = tk; o.status = next; save(); render(); toast(o.id + ' → ' + STATUS[next][0]);
      };
      var sb = $('#saveTrk'); if (sb) sb.onclick = function () { o.tracking = $('#trk').value.trim(); save(); toast('송장번호를 저장했습니다'); };
      var cb = $('#cancelBtn'); if (cb) cb.onclick = function () {
        if (!confirm(o.id + ' 주문을 취소할까요? 재고가 복구됩니다.')) return;
        o.items.forEach(function (it) { var p = prod(it[0]); if (p) p.stock += it[1]; });
        o.status = 'cancelled'; save(); render(); toast('주문을 취소했습니다');
      };
    } };
  }

  function adProducts() {
    var html = '<div class="page-title"><div><div class="crumb">운영자</div><h1>상품 관리</h1><div class="tiny">해외 판매를 끄면 쇼핑몰에서 바로 숨겨집니다.</div></div><a class="btn primary" href="#/admin/products/new">' + I.plus + '상품 등록</a></div>' +
      '<div class="card" style="padding:8px 16px"><table class="table rsp"><thead><tr><th>상품</th><th>분류</th><th class="num">판매가</th><th class="num">재고</th><th>해외 판매</th><th></th></tr></thead><tbody>' +
      S.products.map(function (p) {
        return '<tr><td data-l="상품"><div class="row" style="flex-wrap:nowrap"><div class="thumb">' + art(p) + '</div><div style="text-align:left"><b class="small">' + esc(p.name.ko) + '</b><div class="tiny">' + esc(p.name.en) + '</div></div></div></td>' +
          '<td data-l="분류" class="small">' + esc(catOf(p.cat).ko) + '</td><td data-l="판매가" class="num"><b>' + krw(p.price) + '</b><div class="tiny">' + esc(money(p.price, 'USD')) + ' · ' + esc(money(p.price, 'JPY')) + '</div></td>' +
          '<td data-l="재고" class="num">' + (p.stock === 0 ? '<span class="badge bad">품절</span>' : p.stock <= 5 ? '<span class="badge warn">' + p.stock + '</span>' : p.stock) + '</td>' +
          '<td data-l="해외 판매"><label class="switch"><input type="checkbox" data-ov="' + p.id + '"' + (p.overseas ? ' checked' : '') + '><i></i></label></td>' +
          '<td data-l=""><a class="btn sm" href="#/admin/products/' + p.id + '">수정</a></td></tr>';
      }).join('') + '</tbody></table></div>';
    return { html: html, mount: function () {
      $$('[data-ov]').forEach(function (c) { c.onchange = function () { var p = prod(c.dataset.ov); p.overseas = c.checked; save(); toast(p.name.ko + ' · 해외 판매 ' + (c.checked ? '켜짐' : '꺼짐')); }; });
    } };
  }
  var GLAZES = [['#c9d8cf', '#7f9e8f'], ['#f4f1ea', '#d9d2c3'], ['#efe8dc', '#c8b9a2'], ['#b8c9d6', '#5f7b91'], ['#2f3a3f', '#141a1d'], ['#9a7b63', '#5c4536'], ['#d9c3b0', '#a5806a'], ['#c6d3b4', '#6f8358'], ['#d7c7a8', '#8d7a55']];
  var SHAPES = { bowl: '그릇', deepbowl: '깊은 그릇', cup: '찻잔', mug: '머그', jar: '항아리', vase: '화병', bottle: '병', plate: '접시', teapot: '다관', tin: '틴케이스', pouch: '봉투 포장', set: '선물 상자', teaset: '다기 세트' };
  function adProduct(id) {
    var isNew = id === 'new';
    var p = isNew ? { id: '', cat: 'table', shape: 'bowl', dims: [12, 7], glaze: GLAZES[0], price: 30000, stock: 10, weight: 400, overseas: true, name: { en: '', ja: '', ko: '' }, desc: { en: '', ja: '' } } : prod(id);
    if (!p) return { html: '<div class="card empty">상품을 찾을 수 없습니다.</div>' };
    var d = clone(p);
    var html = '<div class="page-title"><div><div class="crumb"><a href="#/admin/products">상품 관리</a> / ' + (isNew ? '새 상품' : esc(p.id)) + '</div><h1>' + (isNew ? '상품 등록' : '상품 수정') + '</h1></div></div>' +
      '<div class="layout-2"><form id="pf" novalidate><div class="card"><h2>기본 정보</h2>' +
        '<label class="f"><span>상품명 (한국어 · 관리용)</span><input class="input" name="ko" value="' + esc(d.name.ko) + '"></label>' +
        '<div class="grid g2" style="gap:12px"><label class="f"><span>상품명 (English)</span><input class="input" name="en" value="' + esc(d.name.en) + '"></label><label class="f"><span>상품명 (日本語)</span><input class="input" name="ja" value="' + esc(d.name.ja) + '"></label></div>' +
        '<label class="f"><span>상품 설명 (English)</span><textarea class="input" name="den" rows="3">' + esc(d.desc.en) + '</textarea></label>' +
        '<label class="f"><span>상품 설명 (日本語)</span><textarea class="input" name="dja" rows="3">' + esc(d.desc.ja) + '</textarea></label>' +
        '<div class="grid g2" style="gap:12px"><label class="f"><span>분류</span><select class="input" name="cat">' + S.categories.map(function (c) { return '<option value="' + c.id + '"' + (d.cat === c.id ? ' selected' : '') + '>' + c.ko + '</option>'; }).join('') + '</select></label>' +
        '<label class="f"><span>형태 (이미지 시안용)</span><select class="input" name="shape">' + Object.keys(SHAPES).map(function (k) { return '<option value="' + k + '"' + (d.shape === k ? ' selected' : '') + '>' + SHAPES[k] + '</option>'; }).join('') + '</select></label></div>' +
        '<div class="f" style="font-size:13px;font-weight:600;color:var(--ink-2)">유약 색</div><div class="swatches" id="sw">' + GLAZES.map(function (g, i) { return '<button type="button" data-g="' + i + '" style="background:linear-gradient(135deg,' + g[0] + ',' + g[1] + ')" class="' + (g[0] === d.glaze[0] ? 'on' : '') + '" aria-label="유약 ' + (i + 1) + '"></button>'; }).join('') + '</div>' +
      '</div><div class="card"><h2>가격 · 재고 · 배송</h2>' +
        '<div class="grid g3" style="gap:12px"><label class="f"><span>판매가 (원)</span><input class="input" name="price" type="number" min="0" step="1000" value="' + d.price + '"></label>' +
        '<label class="f"><span>재고</span><input class="input" name="stock" type="number" min="0" value="' + d.stock + '"></label>' +
        '<label class="f"><span>포장 무게 (g)</span><input class="input" name="weight" type="number" min="1" value="' + d.weight + '"></label></div>' +
        '<div class="small muted" style="margin-bottom:6px">해외 고객에게 보이는 가격 (현재 환율 기준)</div><div class="fx-preview" id="fx"></div>' +
        '<label class="row" style="margin-top:16px"><span class="switch"><input type="checkbox" name="overseas"' + (d.overseas ? ' checked' : '') + '><i></i></span><span class="small"><b>해외 판매</b> — 끄면 해외 쇼핑몰에 노출되지 않습니다</span></label>' +
      '</div></form><div class="card summary"><h2>미리보기</h2><div id="pv"></div><button class="btn primary block lg" id="psave" style="margin-top:14px">저장</button>' +
        (isNew ? '' : '<button class="btn block danger" id="pdel" style="margin-top:8px">상품 삭제</button>') + '</div></div>';
    return { html: html, mount: function () {
      var f = $('#pf');
      function read() {
        d.name = { ko: f.ko.value.trim(), en: f.en.value.trim(), ja: f.ja.value.trim() };
        d.desc = { en: f.den.value.trim(), ja: f.dja.value.trim() };
        d.cat = f.cat.value; d.shape = f.shape.value; d.price = Math.max(0, +f.price.value || 0); d.stock = Math.max(0, parseInt(f.stock.value, 10) || 0); d.weight = Math.max(1, +f.weight.value || 1); d.overseas = f.overseas.checked;
      }
      function preview() {
        read();
        $('#fx').innerHTML = ['USD', 'JPY', 'EUR'].map(function (c) { return '<div>' + c + '<b>' + esc(money(d.price, c)) + '</b></div>'; }).join('');
        $('#pv').innerHTML = '<div class="pcard"><div class="ph">' + art(Object.assign({}, d, { name: { en: d.name.en || 'New product' } })) + '</div><h3>' + esc(d.name.en || '(영문 상품명)') + '</h3><div class="price">' + esc(money(d.price, 'USD')) + '</div></div>';
      }
      f.addEventListener('input', preview); f.addEventListener('change', preview);
      $$('#sw button').forEach(function (b) { b.onclick = function () { d.glaze = GLAZES[+b.dataset.g]; $$('#sw button').forEach(function (x) { x.classList.toggle('on', x === b); }); preview(); }; });
      preview();
      $('#psave').onclick = function () {
        read();
        $$('.ferr', f).forEach(function (e) { e.remove(); }); $$('.input', f).forEach(function (e) { e.classList.remove('err'); });
        var miss = [];
        if (!d.name.ko) miss.push('ko'); if (!d.name.en) miss.push('en'); if (!d.price) miss.push('price');
        if (miss.length) { miss.forEach(function (k) { f[k].classList.add('err'); f[k].insertAdjacentHTML('afterend', '<div class="ferr">필수 항목입니다</div>'); }); f[miss[0]].focus(); toast('필수 항목을 입력하세요'); return; }
        if (!d.name.ja) d.name.ja = d.name.en;
        if (isNew) { var mx = S.products.reduce(function (m, x) { return Math.max(m, +x.id.slice(1)); }, 100); d.id = 'P' + (mx + 1); S.products.unshift(d); }
        else { Object.assign(p, d); }
        save(); go('#/admin/products'); toast((isNew ? '상품을 등록했습니다 · ' : '저장했습니다 · ') + d.name.ko);
      };
      var del = $('#pdel'); if (del) del.onclick = function () {
        if (!confirm(p.name.ko + ' 상품을 삭제할까요?')) return;
        S.products = S.products.filter(function (x) { return x.id !== p.id; }); S.cart = S.cart.filter(function (c) { return c[0] !== p.id; });
        save(); go('#/admin/products'); toast('상품을 삭제했습니다');
      };
    } };
  }

  function adSettings() {
    var st = S.settings;
    var html = '<div class="page-title"><div><div class="crumb">운영자</div><h1>결제 · 배송 · 환율</h1><div class="tiny">아임웹 쇼핑 설정(결제수단·해외배송·다중통화)에 들어갈 값을 미리 정리하는 화면입니다.</div></div><button class="btn primary" id="sSave">설정 저장</button></div>' +
      '<div class="grid g2"><div class="card"><h2>결제수단 (PG)</h2><p class="small muted" style="margin-top:-6px">배송지가 한국이면 국내 PG, 그 외 국가는 해외 PG가 노출됩니다.</p>' +
        ['intl', 'kr'].map(function (side) {
          return '<div class="tiny" style="margin:12px 0 4px;font-weight:600">' + (side === 'intl' ? '해외 고객용' : '국내 고객용') + '</div>' + st.pg.filter(function (p) { return p.side === side; }).map(function (p) {
            return '<label class="row between" style="padding:10px 0;border-bottom:1px solid var(--line);flex-wrap:nowrap"><span class="small"><b>' + esc(p.ko) + '</b><span class="tiny"> · 고객 표시: ' + esc(p.en) + '</span></span><span class="switch"><input type="checkbox" data-pg="' + p.id + '"' + (p.on ? ' checked' : '') + '><i></i></span></label>';
          }).join('');
        }).join('') + '</div>' +
      '<div class="card"><h2>환율 (1단위당 원)</h2><div class="grid g3" style="gap:12px">' + ['USD', 'JPY', 'EUR'].map(function (c) { return '<label class="f"><span>' + c + '</span><input class="input" type="number" step="0.1" min="0.1" data-rate="' + c + '" value="' + st.rates[c] + '"></label>'; }).join('') + '</div>' +
        '<label class="f"><span>무료배송 기준 금액 (원)</span><input class="input" type="number" step="10000" min="0" id="freeShip" value="' + st.freeShipKRW + '"></label>' +
        '<div class="small muted" id="rateEx"></div></div></div>' +
      '<div class="card"><h2>배송 권역 · 요금</h2><table class="table rsp"><thead><tr><th>권역</th><th>국가</th><th class="num">기본 요금 (원)</th><th class="num">0.5kg당 추가 (원)</th><th>소요일</th><th class="num">1.2kg 예시</th></tr></thead><tbody>' +
        st.zones.map(function (z, i) {
          return '<tr><td data-l="권역"><b>' + esc(z.name) + '</b></td><td data-l="국가" class="small">' + z.countries.map(function (c) { return country(c).ko; }).join(', ') + '</td>' +
            '<td data-l="기본 요금" class="num"><input class="input" style="width:110px;text-align:right" type="number" step="500" min="0" data-z="' + i + '" data-k="base" value="' + z.base + '"></td>' +
            '<td data-l="0.5kg당" class="num"><input class="input" style="width:100px;text-align:right" type="number" step="500" min="0" data-z="' + i + '" data-k="per500" value="' + z.per500 + '"></td>' +
            '<td data-l="소요일"><input class="input" style="width:80px" data-z="' + i + '" data-k="days" value="' + esc(z.days) + '"></td><td data-l="1.2kg 예시" class="num small" data-ex="' + i + '"></td></tr>';
        }).join('') + '</tbody></table></div>';
    return { html: html, mount: function () {
      var draft = clone(st);
      function ex() {
        $('#rateEx').innerHTML = '예) 38,000원 상품 → ' + ['USD', 'JPY', 'EUR'].map(function (c) { var v = 38000 / draft.rates[c]; return c === 'JPY' ? '¥' + Math.round(v).toLocaleString() : (c === 'USD' ? '$' : '€') + v.toFixed(2); }).join(' · ');
        draft.zones.forEach(function (z, i) { $('[data-ex="' + i + '"]').textContent = krw(z.base + z.per500 * 2); });
      }
      $$('[data-rate]').forEach(function (inp) { inp.oninput = function () { draft.rates[inp.dataset.rate] = Math.max(0.1, +inp.value || 0.1); ex(); }; });
      $$('[data-z]').forEach(function (inp) { inp.oninput = function () { var z = draft.zones[+inp.dataset.z]; z[inp.dataset.k] = inp.dataset.k === 'days' ? inp.value : Math.max(0, +inp.value || 0); ex(); }; });
      $('#freeShip').oninput = function () { draft.freeShipKRW = Math.max(0, +this.value || 0); };
      $$('[data-pg]').forEach(function (c) { c.onchange = function () { draft.pg.filter(function (p) { return p.id === c.dataset.pg; })[0].on = c.checked; }; });
      ex();
      $('#sSave').onclick = function () {
        if (!draft.pg.some(function (p) { return p.side === 'intl' && p.on; })) { toast('해외 결제수단을 하나 이상 켜 두어야 합니다'); return; }
        S.settings = draft; save(); render(); toast('설정을 저장했습니다 · 쇼핑몰 가격·배송비에 반영됩니다');
      };
    } };
  }

  function adQA(r) {
    var area = r.q.area || '', areas = [];
    S.qa.forEach(function (q) { if (areas.indexOf(q.area) < 0) areas.push(q.area); });
    var list = S.qa.filter(function (q) { return !area || q.area === area; });
    var done = S.qa.filter(function (q) { return q.done; }).length, pct = Math.round(done / (S.qa.length || 1) * 100);
    var html = '<div class="page-title"><div><div class="crumb">운영자</div><h1>오픈 전 기능 점검</h1><div class="tiny">결제·통화·배송·언어를 실제로 눌러 보고 체크합니다. 체크 상태는 저장됩니다.</div></div></div>' +
      '<div class="card"><div class="row between"><b>' + done + ' / ' + S.qa.length + ' 완료</b><span class="badge ' + (pct === 100 ? 'ok' : 'warn') + '">' + pct + '%</span></div><div class="progress" style="margin-top:10px"><i style="width:' + pct + '%"></i></div></div>' +
      '<div class="tabs" style="margin:16px 0"><a href="#/admin/qa" class="' + (!area ? 'on' : '') + '">전체</a>' + areas.map(function (a) { return '<a href="#/admin/qa?area=' + encodeURIComponent(a) + '" class="' + (area === a ? 'on' : '') + '">' + esc(a) + '</a>'; }).join('') + '</div>' +
      '<div class="card">' + (list.length ? list.map(function (q) { return '<label class="qa-item' + (q.done ? ' done' : '') + '"><input type="checkbox" data-qa="' + q.id + '"' + (q.done ? ' checked' : '') + '><div style="flex:1"><span class="badge" style="margin-right:6px">' + esc(q.area) + '</span><span class="txt">' + esc(q.text) + '</span></div></label>'; }).join('') : '<div class="empty">점검 항목이 없습니다.</div>') +
      '<form id="qaAdd" class="row" style="margin-top:14px;flex-wrap:nowrap"><select class="input" name="area" style="width:110px">' + areas.map(function (a) { return '<option' + (a === area ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('') + '</select><input class="input" name="text" placeholder="점검 항목 추가 (예: 일본 주소 입력 테스트)"><button class="btn primary" id="qaBtn" disabled>' + I.plus + '추가</button></form></div>';
    return { html: html, mount: function () {
      $$('[data-qa]').forEach(function (c) { c.onchange = function () { S.qa.filter(function (q) { return q.id === c.dataset.qa; })[0].done = c.checked; save(); render(); toast(c.checked ? '점검 완료로 표시했습니다' : '점검 전으로 되돌렸습니다'); }; });
      var f = $('#qaAdd');
      f.elements.text.oninput = function () { $('#qaBtn').disabled = !this.value.trim(); };
      f.onsubmit = function (e) { e.preventDefault(); var tx = f.elements.text.value.trim(); if (!tx) return; S.qa.push({ id: 'q' + Date.now(), area: f.elements.area.value, text: tx, done: false }); save(); render(); toast('점검 항목을 추가했습니다'); };
    } };
  }

  var PST = { plan: ['기획', ''], design: ['디자인', 'warn'], done: ['시안 완료', 'ok'] };
  var PLINK = { g1: '#/shop', g2: '#/shop/list', g3: '#/shop/p/P105', g4: '#/shop/cart', g5: '#/shop/checkout', g6: '#/shop/track' };
  function adPages() {
    var done = S.pages.filter(function (p) { return p.status === 'done'; }).length;
    var html = '<div class="page-title"><div><div class="crumb">운영자</div><h1>자사몰 화면 구성</h1><div class="tiny">기존 아임웹 사이트에 추가할 해외 쇼핑몰 페이지와 각 페이지의 구성 요소입니다. 단계를 바꾸면 저장됩니다.</div></div><span class="badge ok">시안 완료 ' + done + ' / ' + S.pages.length + '</span></div>' +
      '<div class="card" style="padding:8px 16px"><table class="table rsp"><thead><tr><th>페이지</th><th>구성 요소</th><th>진행 단계</th><th></th></tr></thead><tbody>' +
      S.pages.map(function (p) {
        return '<tr><td data-l="페이지"><b>' + esc(p.name) + '</b></td><td data-l="구성" class="small muted">' + esc(p.sections) + '</td>' +
          '<td data-l="단계"><select class="input" style="width:auto" data-pg="' + p.id + '">' + Object.keys(PST).map(function (k) { return '<option value="' + k + '"' + (p.status === k ? ' selected' : '') + '>' + PST[k][0] + '</option>'; }).join('') + '</select></td>' +
          '<td data-l="">' + (PLINK[p.id] ? '<a class="btn sm" href="' + PLINK[p.id] + '">화면 보기</a>' : '<span class="tiny">작성 예정</span>') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    return { html: html, mount: function () {
      $$('[data-pg]').forEach(function (s) { s.onchange = function () { S.pages.filter(function (p) { return p.id === s.dataset.pg; })[0].status = s.value; save(); render(); toast('진행 단계: ' + PST[s.value][0]); }; });
    } };
  }

  /* ── 전역 ── */
  $$('#roles button').forEach(function (b) { b.onclick = function () { go(b.getAttribute('data-role') === 'admin' ? '#/admin' : '#/shop'); }; });
  $('#resetBtn').onclick = function () {
    if (!confirm('데모 데이터를 처음 상태로 되돌릴까요?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    S = seedState(); save(); render(); toast('데모를 초기화했습니다');
  };
  window.addEventListener('hashchange', render);
  window.addEventListener('resize', setBarH);
  render();
})();
