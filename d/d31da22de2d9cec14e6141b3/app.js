/* 세움모터스(가칭) 기업 홈페이지 시안 — 순수 JS, 해시 라우팅, localStorage 저장 */
(function () {
  'use strict';

  const KEY = 'seum-demo-v3';
  const ROLE_KEY = 'seum-demo-role';
  const STAFF_KEY = 'seum-demo-staff-branch';
  const SLOTS = ['10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
  const STATUSES = ['접수', '연락 완료', '방문 예정', '완료', '취소'];
  const TYPES = [
    { id: '시승', desc: '원하는 차를 30분간 직접 운전' },
    { id: '구매 상담', desc: '트림·할부·보조금 상담' },
    { id: '견적 문의', desc: '조건별 견적서를 받아보기' },
  ];
  const REGIONS = ['서울', '경기', '인천', '대전·충청', '대구·경북', '부산·경남', '광주·전라'];

  /* ───────── 저장소 ───────── */
  let S = load();
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* 손상 시 시드로 */ }
    const s = window.DEMO_SEED();
    localStorage.setItem(KEY, JSON.stringify(s));
    return s;
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function reset() {
    S = window.DEMO_SEED();
    save();
  }

  let role = localStorage.getItem(ROLE_KEY) || 'customer';
  let staffBranch = localStorage.getItem(STAFF_KEY) || 'gangnam';
  function setRole(r) { role = r; localStorage.setItem(ROLE_KEY, r); }

  /* ───────── 유틸 ───────── */
  const $ = (sel, el) => (el || document).querySelector(sel);
  const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const model = (id) => S.models.find((m) => m.id === id);
  const branch = (id) => S.branches.find((b) => b.id === id);
  const won = (man) => man.toLocaleString('ko-KR') + '만원';
  const pad = (n) => String(n).padStart(2, '0');
  function ymd(date) { return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()); }
  function addDays(n) { return new Date(Date.now() + n * 86400000); }
  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  function fmtDate(s) {
    if (!s) return '-';
    const t = new Date(s.length === 10 ? s + 'T00:00:00' : s);
    return (t.getMonth() + 1) + '월 ' + t.getDate() + '일 (' + DOW[t.getDay()] + ')';
  }
  function ago(iso) {
    const diff = (Date.now() - new Date(iso).getTime()) / 60000;
    if (diff < 1) return '방금 전';
    if (diff < 60) return Math.floor(diff) + '분 전';
    if (diff < 1440) return Math.floor(diff / 60) + '시간 전';
    if (diff < 1440 * 7) return Math.floor(diff / 1440) + '일 전';
    return fmtDate(iso);
  }
  /* 접수 시각: 상대 시간('13시간 전')은 오늘/어제가 헷갈려서 날짜 기준으로 쓴다 */
  function when(iso) {
    const t = new Date(iso), hm = pad(t.getHours()) + ':' + pad(t.getMinutes());
    const diff = (Date.now() - t.getTime()) / 60000;
    if (ymd(t) === ymd(new Date())) return diff < 60 ? (diff < 1 ? '방금' : Math.floor(diff) + '분 전') : '오늘 ' + hm;
    if (ymd(t) === ymd(addDays(-1))) return '어제 ' + hm;
    return (t.getMonth() + 1) + '월 ' + t.getDate() + '일';
  }
  function isSunday(s) { return new Date(s + 'T00:00:00').getDay() === 0; }

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? c + (255 - c) * amt : c * (1 + amt))));
    r = f(r); g = f(g); b = f(b);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  /* ───────── 아이콘 ───────── */
  const I = {
    pin: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    car: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 17h14v-4l-2-5H7l-2 5z"/><circle cx="7.5" cy="17.5" r="1.5"/><circle cx="16.5" cy="17.5" r="1.5"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    info: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
    park: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/></svg>',
    heart: '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>',
    play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z"/></svg>',
    sync: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 11a8 8 0 0 0-14.6-4.5M4 13a8 8 0 0 0 14.6 4.5"/><path d="M5 3v4h4M19 21v-4h-4"/></svg>',
    shield: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
    users: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.2 2.5 3.6 5.2"/></svg>',
    key: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/></svg>',
    inbox: '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 2h6l1-2h5"/></svg>',
    edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
    plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    mark: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#d6b88a" stroke-width="2.2"><path d="M4 16c3-6 6-9 8-9s5 3 8 9"/><path d="M8 16h8"/></svg>',
  };
  function chIco(ch, size) {
    const s = size || 11;
    const g = {
      ig: '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/></svg>',
      yt: '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="#fff"><path d="M9 7v10l8-5z"/></svg>',
      blog: '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M6 4h9l3 3v13H6z"/><path d="M9 11h6M9 15h6"/></svg>',
    }[ch];
    return '<span class="ch-ico ch-' + ch + '">' + g + '</span>';
  }
  const CH_NAME = { ig: '인스타그램', yt: '유튜브', blog: '블로그' };

  /* ───────── 차량 비주얼 ─────────
     images.js 에 실사(Magnific 업스케일) 파일이 등록돼 있으면 사진을, 없으면 차종별 실루엣을 그린다.
     렌더는 차종이 한눈에 구분되도록 실제 제원 비율(전고·지상고·휠 크기·후드 길이)로 그린다. */
  const IMG = window.DEMO_IMAGES || { models: {}, posts: {} };
  const SHAPE = { arden: 'sedanl', terramax: 'suvl', volta5: 'cuv', volta3: 'ehatch' };
  const shapeOf = (m) => SHAPE[m.id] || m.body;
  /* 측면 프로파일 — 실제 제원 비율(1px ≈ 12.5mm)로 잡았다.
     x: 뒤 범퍼에서 앞쪽으로, y: 지면에서 위로. [x, y, 모서리 둥글기]
     전고·지상고·휠 크기·후드 길이가 달라 실루엣만으로 세단/해치백/SUV/미니밴이 갈린다. */
  const PROFILES = {
    sedan: { L: 392, r: 27, wheels: [78, 314], clr: 11, head: 64, tail: 60,
      body: [[0, 14, 4], [0, 52, 10], [6, 70, 10], [82, 76, 14], [134, 112, 24], [156, 116, 20], [232, 116, 24], [258, 110, 14], [298, 82, 12], [372, 72, 16], [390, 58, 10], [392, 30, 6], [388, 12, 4], [6, 11, 4]],
      win: [[92, 80, 4], [136, 109, 14], [230, 111, 12], [252, 106, 8], [288, 82, 4]], pillars: [186], ex: '' },
    sedanl: { L: 404, r: 28, wheels: [78, 324], clr: 11, head: 64, tail: 60,
      body: [[0, 14, 4], [0, 54, 10], [6, 72, 10], [80, 78, 14], [136, 114, 24], [160, 118, 20], [240, 118, 24], [266, 112, 14], [308, 84, 12], [384, 74, 16], [402, 60, 10], [404, 30, 6], [400, 12, 4], [6, 11, 4]],
      win: [[90, 82, 4], [138, 111, 14], [238, 113, 12], [260, 108, 8], [298, 84, 4]], pillars: [126, 194], ex: 'chrome' },
    hatch: { L: 330, r: 26, wheels: [62, 268], clr: 12, head: 62, tail: 82,
      body: [[0, 16, 4], [0, 58, 10], [8, 94, 12], [24, 110, 14], [44, 114, 16], [186, 114, 22], [212, 108, 14], [250, 80, 12], [312, 68, 16], [328, 56, 10], [330, 26, 6], [326, 13, 4], [6, 12, 4]],
      win: [[26, 84, 6], [38, 106, 10], [184, 108, 12], [206, 103, 8], [238, 82, 4]], pillars: [128], ex: 'spoiler' },
    ehatch: { L: 336, r: 27, wheels: [60, 278], clr: 12, head: 70, tail: 92,
      body: [[0, 16, 4], [0, 64, 10], [4, 112, 12], [14, 122, 12], [34, 124, 14], [214, 124, 22], [236, 118, 14], [274, 86, 12], [326, 76, 18], [336, 60, 10], [336, 26, 6], [332, 13, 4], [6, 12, 4]],
      win: [[14, 86, 4], [18, 116, 8], [212, 118, 12], [232, 112, 8], [262, 86, 4]], pillars: [104, 186], ex: 'roof aero ev' },
    suv: { L: 384, r: 31, wheels: [74, 306], clr: 18, head: 80, tail: 96,
      body: [[0, 24, 4], [0, 84, 10], [4, 130, 10], [14, 138, 10], [230, 138, 22], [256, 132, 14], [292, 98, 12], [368, 88, 16], [384, 72, 10], [384, 32, 6], [378, 20, 4], [8, 18, 4]],
      win: [[12, 94, 4], [16, 128, 8], [226, 130, 12], [250, 124, 8], [282, 96, 4]], pillars: [104, 182], ex: 'rails clad' },
    suvl: { L: 404, r: 32, wheels: [76, 328], clr: 19, head: 84, tail: 100,
      body: [[0, 24, 4], [0, 90, 10], [2, 138, 10], [12, 146, 10], [264, 146, 20], [288, 140, 12], [320, 102, 12], [392, 92, 14], [404, 74, 8], [404, 32, 6], [398, 20, 4], [8, 19, 4]],
      win: [[10, 100, 4], [12, 136, 8], [260, 138, 12], [282, 132, 8], [310, 100, 4]], pillars: [84, 158, 232], ex: 'rails clad chrome' },
    cuv: { L: 376, r: 31, wheels: [70, 302], clr: 16, head: 76, tail: 90,
      body: [[0, 22, 4], [0, 70, 10], [6, 96, 12], [44, 124, 24], [86, 130, 24], [222, 130, 24], [248, 124, 14], [286, 92, 12], [362, 82, 16], [376, 66, 10], [376, 28, 6], [370, 17, 4], [8, 16, 4]],
      win: [[30, 96, 6], [70, 122, 16], [220, 124, 12], [242, 118, 8], [276, 94, 4]], pillars: [150], ex: 'clad aero ev' },
    van: { L: 412, r: 28, wheels: [72, 346], clr: 13, head: 70, tail: 104,
      body: [[0, 16, 4], [0, 96, 10], [4, 148, 10], [14, 158, 12], [300, 158, 22], [328, 152, 14], [388, 86, 12], [404, 76, 10], [412, 58, 8], [412, 26, 6], [406, 14, 4], [6, 13, 4]],
      win: [[10, 100, 4], [12, 148, 8], [296, 150, 12], [322, 144, 8], [376, 90, 4]], pillars: [96, 196, 282], ex: 'slide' },
  };
  const VW = 440, VH = 180, GND = 172;
  /* 다각형 꼭짓점을 둥글린 path */
  function roundPath(pts) {
    const n = pts.length;
    let d = '';
    for (let i = 0; i < n; i++) {
      const p = pts[i], a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
      const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
      const r = Math.min(p[2] || 0, la / 2, lb / 2);
      const p1 = [p[0] + (a[0] - p[0]) / la * r, p[1] + (a[1] - p[1]) / la * r];
      const p2 = [p[0] + (b[0] - p[0]) / lb * r, p[1] + (b[1] - p[1]) / lb * r];
      d += (i ? 'L' : 'M') + p1[0].toFixed(1) + ',' + p1[1].toFixed(1) + 'Q' + p[0].toFixed(1) + ',' + p[1].toFixed(1) + ' ' + p2[0].toFixed(1) + ',' + p2[1].toFixed(1);
    }
    return d + 'Z';
  }
  let gid = 0;
  function carSVG(shapeKey, color, cls) {
    const P = PROFILES[shapeKey] || PROFILES.sedan;
    const id = 'g' + (++gid);
    const x0 = (VW - P.L) / 2;
    const X = (x) => x0 + x, Y = (y) => GND - y;
    const tr = (pts) => pts.map(([x, y, r]) => [X(x), Y(y), r]);
    const ex = P.ex.split(' ');
    const light = parseInt(color.slice(1, 3), 16) > 200;
    const hi = shade(color, 0.42), mid = color, low = shade(color, -0.42), edge = shade(color, light ? -0.3 : -0.5);
    const bodyD = roundPath(tr(P.body)), winD = roundPath(tr(P.win));
    const top = Math.max(...P.body.map((p) => p[1]));
    const winTop = Math.max(...P.win.map((p) => p[1])), winBot = Math.min(...P.win.map((p) => p[1]));
    const belt = winBot - 3;
    const cy = GND - P.r;
    let s = '<svg class="car ' + (cls || '') + '" viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="차량 측면 렌더">' +
      '<defs>' +
      '<linearGradient id="' + id + 'b" x1="0" y1="' + Y(top) + '" x2="0" y2="' + Y(P.clr) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="' + hi + '"/><stop offset=".38" stop-color="' + mid + '"/><stop offset=".62" stop-color="' + shade(color, -0.12) + '"/><stop offset="1" stop-color="' + low + '"/></linearGradient>' +
      '<linearGradient id="' + id + 'r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".28"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="' + id + 'w" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4c6079"/><stop offset=".5" stop-color="#18212c"/><stop offset="1" stop-color="#2a3646"/></linearGradient>' +
      '<radialGradient id="' + id + 'rim" cx=".42" cy=".38"><stop offset="0" stop-color="#eef1f4"/><stop offset=".7" stop-color="#9aa3ad"/><stop offset="1" stop-color="#5d666f"/></radialGradient>' +
      '<radialGradient id="' + id + 's"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".7" stop-color="#000" stop-opacity=".12"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="' + id + 'cb"><path d="' + bodyD + '"/></clipPath><clipPath id="' + id + 'cw"><path d="' + winD + '"/></clipPath>' +
      '</defs>' +
      '<ellipse cx="' + (VW / 2) + '" cy="' + (GND + 1) + '" rx="' + (P.L / 2 + 14) + '" ry="7" fill="url(#' + id + 's)"/>' +
      '<path d="' + bodyD + '" fill="url(#' + id + 'b)" stroke="' + edge + '" stroke-width="1"/>';
    // 차체 위 반사광 · 하단 그늘
    s += '<g clip-path="url(#' + id + 'cb)"><rect x="0" y="' + Y(belt + 2) + '" width="' + VW + '" height="' + (belt - P.clr - 26 > 0 ? 14 : 8) + '" fill="url(#' + id + 'r)"/>' +
      '<rect x="0" y="' + Y(P.clr + 16) + '" width="' + VW + '" height="16" fill="#000" opacity=".16"/>' +
      (ex.includes('clad') ? '<rect x="0" y="' + Y(P.clr + 18) + '" width="' + VW + '" height="18" fill="#1e2228"/>' : '') +
      (ex.includes('roof') ? '<rect x="0" y="' + Y(top + 2) + '" width="' + VW + '" height="' + (top - winTop + 2) + '" fill="#15191f"/>' : '') +
      // 휠하우스(차체 안쪽만 파이게)
      P.wheels.map((wx) => '<circle cx="' + X(wx) + '" cy="' + cy + '" r="' + (P.r + (ex.includes('clad') ? 7 : 4)) + '" fill="' + (ex.includes('clad') ? '#1e2228' : edge) + '"/>' +
        '<circle cx="' + X(wx) + '" cy="' + cy + '" r="' + (P.r + 2) + '" fill="#0c0f13"/>').join('') + '</g>';
    // 유리 · 필러 · 유리 반사
    s += '<path d="' + winD + '" fill="url(#' + id + 'w)"/><g clip-path="url(#' + id + 'cw)">' +
      P.pillars.map((px) => '<rect x="' + (X(px) - 3.5) + '" y="' + Y(winTop + 4) + '" width="7" height="' + (winTop - winBot + 8) + '" fill="#0d1116"/>').join('') +
      '<path d="M' + X(P.win[0][0] + 40) + ',' + Y(winBot) + ' L' + X(P.win[0][0] + 70) + ',' + Y(winTop) + ' L' + X(P.win[0][0] + 92) + ',' + Y(winTop) + ' L' + X(P.win[0][0] + 62) + ',' + Y(winBot) + 'Z" fill="#fff" opacity=".10"/></g>' +
      (ex.includes('chrome') ? '<path d="' + winD + '" fill="none" stroke="#c9ced4" stroke-width="1.6"/>' : '');
    // 루프랙
    if (ex.includes('rails')) {
      const a = X(P.win[1][0] + 14), b = X(P.pillars[P.pillars.length - 1] + 30);
      s += '<rect x="' + a + '" y="' + (Y(top) - 6) + '" width="' + (b - a) + '" height="4" rx="2" fill="#1a1e24"/><rect x="' + (a + 6) + '" y="' + (Y(top) - 3) + '" width="5" height="4" fill="#1a1e24"/><rect x="' + (b - 11) + '" y="' + (Y(top) - 3) + '" width="5" height="4" fill="#1a1e24"/>';
    }
    if (ex.includes('spoiler')) s += '<path d="M' + X(14) + ',' + Y(112) + ' L' + X(46) + ',' + Y(117) + '" stroke="#15191f" stroke-width="4" stroke-linecap="round"/>';
    // 도어 라인 · 손잡이 · 숄더 하이라이트
    const doorX = P.pillars.concat([P.win[P.win.length - 1][0] - 6]);
    s += doorX.map((px) => '<path d="M' + (X(px) + 1) + ',' + Y(belt) + ' L' + (X(px) + 3) + ',' + Y(P.clr + 10) + '" stroke="' + edge + '" stroke-width="1.1" opacity=".75"/>').join('') +
      P.pillars.map((px) => '<rect x="' + (X(px) - 26) + '" y="' + (Y(belt) + 9) + '" width="14" height="3" rx="1.5" fill="' + shade(color, light ? -0.35 : 0.25) + '"/>').join('') +
      '<path d="M' + X(10) + ',' + (Y(belt) + 4) + ' L' + X(P.L - 30) + ',' + (Y(belt) + 4) + '" stroke="#fff" stroke-opacity=".32" stroke-width="1.6"/>';
    if (ex.includes('slide')) s += '<path d="M' + X(P.pillars[0] + 6) + ',' + (Y(belt) + 3) + ' L' + X(P.pillars[1] - 4) + ',' + (Y(belt) + 3) + '" stroke="#20252b" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M' + X(P.pillars[0] + 6) + ',' + Y(P.clr + 22) + ' L' + X(P.pillars[1] + 70) + ',' + Y(P.clr + 22) + '" stroke="' + edge + '" stroke-width="1" opacity=".6"/>';
    // 사이드미러
    const wf = P.win[P.win.length - 1];
    s += '<path d="M' + (X(wf[0]) - 4) + ',' + (Y(wf[1]) - 2) + ' l10,-6 l8,0 l0,8 l-14,2 z" fill="' + (ex.includes('roof') || ex.includes('clad') ? '#15191f' : low) + '"/>';
    // 램프
    s += ex.includes('ev')
      ? '<rect x="' + (X(P.L) - 26) + '" y="' + Y(P.head + 2) + '" width="26" height="3" rx="1.5" fill="#f6f3ea"/>'
      : '<path d="M' + (X(P.L) - 24) + ',' + Y(P.head + 4) + ' L' + (X(P.L) - 2) + ',' + Y(P.head + 1) + ' L' + (X(P.L) - 1) + ',' + Y(P.head - 6) + ' L' + (X(P.L) - 22) + ',' + Y(P.head - 4) + 'Z" fill="#f4f1e6" stroke="#9aa1a9" stroke-width=".8"/>';
    s += '<rect x="' + (X(0) - 1) + '" y="' + Y(P.tail + 3) + '" width="' + (ex.includes('ev') ? 30 : 12) + '" height="' + (ex.includes('ev') ? 3 : 8) + '" rx="1.5" fill="#b8261b"/>';
    // 바퀴
    s += P.wheels.map((wx) => {
      const cx = X(wx), r = P.r;
      let g = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#16191e"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 3) + '" fill="none" stroke="#262a30" stroke-width="1.5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.66).toFixed(1) + '" fill="url(#' + id + 'rim)"/>';
      if (ex.includes('aero')) {
        g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.6).toFixed(1) + '" fill="#2b3038" opacity=".55"/>';
        for (let i = 0; i < 4; i++) { const a = (i * 90 + 20) * Math.PI / 180; g += '<path d="M' + (cx + Math.cos(a) * r * 0.22).toFixed(1) + ',' + (cy + Math.sin(a) * r * 0.22).toFixed(1) + ' A' + (r * 0.5).toFixed(1) + ',' + (r * 0.5).toFixed(1) + ' 0 0 1 ' + (cx + Math.cos(a + 1.1) * r * 0.58).toFixed(1) + ',' + (cy + Math.sin(a + 1.1) * r * 0.58).toFixed(1) + '" stroke="#dfe3e8" stroke-width="2.6" fill="none" stroke-linecap="round"/>'; }
      } else {
        for (let i = 0; i < 5; i++) {
          const a = (i * 72 - 90) * Math.PI / 180;
          [-0.13, 0.13].forEach((o) => { g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a + o) * r * 0.62).toFixed(1) + '" y2="' + (cy + Math.sin(a + o) * r * 0.62).toFixed(1) + '" stroke="#5a626c" stroke-width="2.2" stroke-linecap="round"/>'; });
        }
      }
      return g + '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.15).toFixed(1) + '" fill="#3c434c"/>';
    }).join('');
    return s + '</svg>';
  }
  /* 차량 1대 비주얼: 실사 우선, 없으면 비율 렌더.
     images.js 의 models[id] 는 경로 1개(기본색) 또는 { '#색상': 경로 } 로 색상별 사진을 받는다. */
  function carVisual(m, color) {
    const ent = IMG.models && IMG.models[m.id];
    const c = color || m.color;
    const src = !ent ? '' : typeof ent === 'string' ? (c === m.color ? ent : '') : ent[c] || '';
    if (src) return '<img class="car-photo" src="' + esc(src) + '" alt="' + esc(m.name) + ' ' + esc(m.segment) + ' 외관 (AI 생성 이미지)" loading="lazy">';
    return carSVG(shapeOf(m), c);
  }
  function stage(m, dark, color) {
    return '<div class="car-stage' + (dark ? ' car-stage--dark' : '') + '">' + carVisual(m, color) + '</div>';
  }
  function postMedia(p) {
    const m = model(p.model) || S.models[0];
    const src = IMG.posts && IMG.posts[p.photo || p.id];
    return '<div class="post__media">' +
      (src ? '<img class="post__photo" src="' + esc(src) + '" alt="' + esc(p.title) + ' (AI 생성 이미지)" loading="lazy">' : sceneSVG(p.scene || 'showroom', m, p.channel)) +
      '<span class="post__ch">' + chIco(p.channel) + CH_NAME[p.channel] + '</span>' +
      (p.channel === 'yt' ? '<div class="post__play"><span>' + I.play + '</span></div>' : '') + '</div>';
  }

  /* 게시물 성격별 장면 — 매장 오픈·실내·정보글·출고·골목·충전·이벤트·겨울 */
  function carIn(m, x, y, w, color) {
    return carSVG(shapeOf(m), color || m.color, 'inner').replace('<svg class="car inner"', '<svg class="car inner" x="' + x + '" y="' + y + '" width="' + w + '" height="' + (w * VH / VW).toFixed(1) + '"');
  }
  function person(x, y, s, shirt) {
    return '<g transform="translate(' + x + ',' + y + ') scale(' + s + ')"><circle cx="0" cy="-34" r="8" fill="#3a2f2a"/><circle cx="0" cy="-31" r="7" fill="#e4c7ad"/>' +
      '<path d="M-12,0 L-12,-14 C-12,-21 -7,-24 0,-24 C7,-24 12,-21 12,-14 L12,0 Z" fill="' + shirt + '"/></g>';
  }
  function sceneSVG(scene, m, ch) {
    const id = 's' + (++gid);
    const open = '<svg class="scene" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="게시물 썸네일 일러스트">';
    let g = '';
    if (scene === 'showroom') {
      g = '<defs><linearGradient id="' + id + 'w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfaf4"/><stop offset="1" stop-color="#e9dfcf"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="#d9cfc1"/>' +
        [0, 1, 2, 3].map((i) => '<rect x="' + (14 + i * 76) + '" y="18" width="66" height="104" fill="url(#' + id + 'w)"/>').join('') +
        '<rect y="122" width="320" height="78" fill="#cfc6b8"/><rect y="122" width="320" height="3" fill="#b9ae9e"/>' +
        '<path d="M0,14 Q80,34 160,14 Q240,34 320,14" fill="none" stroke="#8b6a45" stroke-width="1.2"/>' +
        [20, 44, 68, 92, 116, 140, 180, 204, 228, 252, 276, 300].map((x, i) => '<path d="M' + (x - 6) + ',' + (14 + Math.sin(x / 51) * 9 + 6) + ' l6,12 l6,-12 z" fill="' + ['#b08a57', '#1e3f6b', '#c9604f'][i % 3] + '"/>').join('') +
        carIn(m, 22, 92, 170) + carIn(S.models.find((x) => x.id === 'terra') || m, 176, 100, 140, '#e8e6e1') +
        person(206, 128, 0.9, '#1e3f6b') + person(226, 130, 0.8, '#8b939c');
    } else if (scene === 'interior') {
      g = '<rect width="320" height="200" fill="#2a2420"/><path d="M0,0 L320,0 L300,70 L20,70 Z" fill="#cfd8de"/><path d="M20,70 L300,70 L320,0" fill="none" stroke="#1b1714" stroke-width="6"/>' +
        [[60, 92, 200, '#5a4a3f'], [44, 122, 232, '#6b584a'], [26, 152, 268, '#7b6656']].map(([x, y, w, c]) =>
          '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="40" rx="12" fill="' + c + '"/>' +
          '<rect x="' + (x + w / 2 - 2) + '" y="' + y + '" width="4" height="40" fill="#2a2420" opacity=".5"/>' +
          '<rect x="' + (x + 14) + '" y="' + (y - 14) + '" width="' + (w / 2 - 28) + '" height="20" rx="8" fill="' + c + '"/><rect x="' + (x + w / 2 + 14) + '" y="' + (y - 14) + '" width="' + (w / 2 - 28) + '" height="20" rx="8" fill="' + c + '"/>').join('') +
        person(160, 120, 1, '#34557f') + '<rect x="0" y="186" width="320" height="14" fill="#1b1714"/>';
    } else if (scene === 'info') {
      g = '<rect width="320" height="200" fill="#e3ebe7"/><circle cx="270" cy="40" r="60" fill="#d3e1da"/>' +
        '<rect x="34" y="26" width="168" height="150" rx="10" fill="#fff"/><rect x="50" y="42" width="90" height="8" rx="4" fill="#2f7a55"/>' +
        [0, 1, 2, 3, 4].map((i) => '<rect x="' + (56 + i * 26) + '" y="' + (150 - [52, 78, 40, 92, 64][i]) + '" width="16" height="' + [52, 78, 40, 92, 64][i] + '" rx="3" fill="' + (i === 3 ? '#1e3f6b' : '#9fb4c9') + '"/>').join('') +
        '<rect x="50" y="152" width="136" height="2" fill="#d5dbe1"/>' +
        '<rect x="214" y="96" width="82" height="80" rx="10" fill="#fff"/><circle cx="255" cy="126" r="16" fill="#b08a57"/><path d="M247,126 l6,6 l10,-12" stroke="#fff" stroke-width="3" fill="none"/>' +
        '<rect x="228" y="152" width="54" height="6" rx="3" fill="#d5dbe1"/><rect x="236" y="162" width="38" height="5" rx="2.5" fill="#e6eaee"/>';
    } else if (scene === 'delivery') {
      g = '<defs><radialGradient id="' + id + 'l" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff6e0" stop-opacity=".9"/><stop offset=".6" stop-color="#fff6e0" stop-opacity="0"/></radialGradient></defs>' +
        '<rect width="320" height="200" fill="#1f2530"/><path d="M110,0 L210,0 L300,150 L20,150 Z" fill="url(#' + id + 'l)"/><rect y="150" width="320" height="50" fill="#2b313c"/>' +
        carIn(m, 70, 86, 180) +
        '<path d="M160,88 C140,70 128,84 160,96 C192,84 180,70 160,88 Z" fill="#c9604f"/><rect x="157" y="94" width="6" height="58" fill="#c9604f" opacity=".85"/>' +
        person(52, 160, 1, '#b08a57') + person(272, 160, 1, '#5b8bd0') + person(290, 166, 0.7, '#d9b44a') +
        [[30, 30], [90, 20], [250, 26], [290, 54], [60, 60], [220, 12]].map(([x, y], i) => '<rect x="' + x + '" y="' + y + '" width="5" height="9" transform="rotate(' + (i * 37) + ' ' + x + ' ' + y + ')" fill="' + ['#d6b88a', '#c9604f', '#5b8bd0'][i % 3] + '"/>').join('');
    } else if (scene === 'street') {
      g = '<rect width="320" height="200" fill="#cfe0ec"/>' +
        '<path d="M0,40 L110,70 L110,170 L0,200 Z" fill="#b9a58f"/><path d="M320,30 L210,68 L210,170 L320,200 Z" fill="#a89580"/>' +
        [0, 1, 2].map((i) => '<rect x="' + (18 + i * 30) + '" y="' + (78 + i * 6) + '" width="16" height="22" fill="#e9eef2" opacity=".8"/><rect x="' + (234 + i * 26) + '" y="' + (84 - i * 6) + '" width="14" height="20" fill="#e9eef2" opacity=".8"/>').join('') +
        '<path d="M110,170 L210,170 L320,200 L0,200 Z" fill="#8c8f93"/><path d="M160,172 L160,200" stroke="#f2e3a6" stroke-width="2" stroke-dasharray="6 6"/>' +
        carIn(m, 108, 128, 104) +
        '<ellipse cx="160" cy="162" rx="70" ry="22" fill="none" stroke="#5b8bd0" stroke-width="1.6" stroke-dasharray="4 4"/>';
    } else if (scene === 'charging') {
      g = '<rect width="320" height="200" fill="#e7edf2"/><rect y="150" width="320" height="50" fill="#cfd8e0"/>' +
        '<rect x="24" y="44" width="46" height="74" rx="8" fill="#fff" stroke="#c3ccd6"/><rect x="34" y="56" width="26" height="16" rx="3" fill="#1e3f6b"/>' +
        '<path d="M48,82 l-6,12 h8 l-4,12 l12,-16 h-8 l4,-8 z" fill="#2f7a55"/>' +
        '<path d="M47,118 C60,170 120,150 140,128" fill="none" stroke="#2a2f36" stroke-width="4" stroke-linecap="round"/>' +
        carIn(m, 110, 84, 196) + '<rect x="0" y="150" width="320" height="2" fill="#b7c2cc"/>';
    } else if (scene === 'event') {
      g = '<rect width="320" height="200" fill="#efe6da"/>' +
        '<rect x="60" y="80" width="110" height="84" rx="6" fill="#1e3f6b"/><rect x="52" y="66" width="126" height="22" rx="5" fill="#264d80"/>' +
        '<rect x="108" y="66" width="14" height="98" fill="#d6b88a"/><path d="M115,66 C96,40 80,56 115,66 C150,56 134,40 115,66 Z" fill="#d6b88a"/>' +
        '<rect x="196" y="54" width="90" height="100" rx="8" fill="#fff"/><rect x="196" y="54" width="90" height="24" rx="8" fill="#c9604f"/>' +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => '<rect x="' + (206 + (i % 3) * 26) + '" y="' + (88 + Math.floor(i / 3) * 20) + '" width="18" height="12" rx="3" fill="' + (i === 4 ? '#b08a57' : '#e8ebef') + '"/>').join('') +
        [[24, 30], [290, 24], [40, 180], [300, 176], [170, 20]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3" fill="#fff"/>').join('');
    } else if (scene === 'winter') {
      g = '<rect width="320" height="200" fill="#dfe8f0"/><path d="M0,110 C60,80 120,96 180,84 C240,72 290,92 320,86 L320,200 L0,200 Z" fill="#f7fafc"/>' +
        '<path d="M0,150 C100,140 220,140 320,150 L320,186 C220,176 100,176 0,186 Z" fill="#9aa4ae"/>' +
        carIn(m, 90, 110, 150) +
        Array.from({ length: 22 }, (_, i) => '<circle cx="' + ((i * 47) % 320) + '" cy="' + ((i * 29) % 110) + '" r="' + (1.5 + (i % 3)) + '" fill="#fff"/>').join('') +
        '<rect x="272" y="30" width="12" height="60" rx="6" fill="#fff" stroke="#9fb4c9"/><circle cx="278" cy="92" r="10" fill="#5b8bd0"/><rect x="275" y="58" width="6" height="34" fill="#5b8bd0"/>';
    } else if (scene === 'evplug') {
      // 충전구 클로즈업 — 차체 패널 + 열린 충전 도어 + 커넥터, 뒤는 흐린 보케
      g = '<defs><filter id="' + id + 'bl"><feGaussianBlur stdDeviation="6"/></filter>' +
        '<linearGradient id="' + id + 'p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + shade(m.color, 0.45) + '"/><stop offset=".5" stop-color="' + m.color + '"/><stop offset="1" stop-color="' + shade(m.color, -0.45) + '"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="#1d2b33"/><g filter="url(#' + id + 'bl)">' +
        [[40, 40, 18, '#e9c27a'], [96, 26, 12, '#7fb8c9'], [150, 50, 22, '#f2e3b8'], [230, 30, 16, '#9fd3a8'], [286, 58, 20, '#e9c27a'], [20, 90, 10, '#7fb8c9']].map(([x, y, r, c]) => '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '" opacity=".55"/>').join('') + '</g>' +
        '<path d="M-10,96 C80,78 220,74 330,88 L330,200 L-10,200 Z" fill="url(#' + id + 'p)"/>' +
        '<path d="M-10,112 C90,96 220,92 330,104" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>' +
        '<rect x="150" y="112" width="62" height="50" rx="12" fill="#14181d"/><path d="M150,124 l-30,-26 l0,46 l30,10z" fill="' + shade(m.color, -0.2) + '"/>' +
        '<circle cx="181" cy="137" r="15" fill="#2a3038"/><circle cx="181" cy="137" r="17" fill="none" stroke="#3fd08a" stroke-width="2.4"/>' +
        '<path d="M188,130 C230,118 250,104 270,70 L292,82 C276,118 246,140 196,146 Z" fill="#2c3138"/><path d="M270,70 C290,40 300,10 330,-4" stroke="#1e2227" stroke-width="10" fill="none" stroke-linecap="round"/>' +
        '<rect x="246" y="92" width="16" height="6" rx="3" fill="#3fd08a" transform="rotate(-50 254 95)"/>';
    } else if (scene === 'office') {
      // 해질녘 사무 건물 앞 미니밴
      g = '<defs><linearGradient id="' + id + 'k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3a5a"/><stop offset=".6" stop-color="#c98a62"/><stop offset="1" stop-color="#f0c48e"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="url(#' + id + 'k)"/>' +
        '<rect x="40" y="18" width="200" height="132" fill="#2b3444"/><rect x="240" y="54" width="70" height="96" fill="#344055"/>' +
        Array.from({ length: 40 }, (_, i) => { const cx = 50 + (i % 8) * 24, cy = 28 + Math.floor(i / 8) * 24; return '<rect x="' + cx + '" y="' + cy + '" width="16" height="14" fill="' + ((i * 7) % 5 < 3 ? '#f6d48f' : '#45526a') + '" opacity=".92"/>'; }).join('') +
        Array.from({ length: 12 }, (_, i) => '<rect x="' + (248 + (i % 3) * 20) + '" y="' + (62 + Math.floor(i / 3) * 20) + '" width="12" height="12" fill="' + (i % 4 ? '#f6d48f' : '#45526a') + '" opacity=".85"/>').join('') +
        '<rect y="150" width="320" height="50" fill="#5b5752"/><rect y="150" width="320" height="4" fill="#8a847b"/>' +
        '<path d="M22,150 L22,96 M298,150 L298,96" stroke="#1d2129" stroke-width="3"/><circle cx="22" cy="94" r="5" fill="#ffe7a8"/><circle cx="298" cy="94" r="5" fill="#ffe7a8"/>' +
        carIn(m, 56, 88, 220);
    } else if (scene === 'flatlay') {
      // 책상 위 운전면허증·차 키·노트 (위에서 본 구도)
      g = '<defs><linearGradient id="' + id + 'd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8875a"/><stop offset="1" stop-color="#8a5f3b"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="url(#' + id + 'd)"/>' +
        Array.from({ length: 9 }, (_, i) => '<path d="M-10,' + (12 + i * 24) + ' C90,' + (4 + i * 24) + ' 220,' + (22 + i * 24) + ' 330,' + (10 + i * 24) + '" stroke="#6f4a2c" stroke-opacity=".25" stroke-width="1.4" fill="none"/>').join('') +
        '<g transform="rotate(-8 92 104)"><rect x="34" y="40" width="118" height="140" rx="4" fill="#fbfaf6"/><rect x="34" y="40" width="10" height="140" fill="#2f4a6b"/>' +
        [0, 1, 2, 3, 4, 5, 6].map((i) => '<rect x="56" y="' + (62 + i * 15) + '" width="' + [80, 70, 84, 60, 76, 52, 70][i] + '" height="3" rx="1.5" fill="#c9cfd6"/>').join('') +
        [0, 1, 2].map((i) => '<path d="M54,' + (60 + i * 15) + ' l4,4 l7,-8" stroke="#2f7a55" stroke-width="2" fill="none"/>').join('') + '</g>' +
        '<g transform="rotate(10 222 70)"><rect x="176" y="40" width="98" height="62" rx="6" fill="#dfe9f2"/><rect x="186" y="52" width="26" height="34" rx="3" fill="#a9bccd"/><circle cx="199" cy="64" r="7" fill="#7f95ab"/><path d="M189,86 c2,-10 18,-10 20,0z" fill="#7f95ab"/>' +
        [0, 1, 2, 3].map((i) => '<rect x="220" y="' + (54 + i * 10) + '" width="' + [44, 36, 40, 28][i] + '" height="4" rx="2" fill="#a9bccd"/>').join('') + '</g>' +
        '<g transform="rotate(-24 230 150)"><rect x="206" y="128" width="40" height="64" rx="16" fill="#1d2127"/><circle cx="226" cy="146" r="6" fill="#3a414a"/><circle cx="226" cy="164" r="6" fill="#3a414a"/><circle cx="226" cy="122" r="9" fill="none" stroke="#c9ced4" stroke-width="3"/></g>' +
        '<rect x="270" y="120" width="6" height="80" rx="3" fill="#2a3a55" transform="rotate(18 273 160)"/>' +
        '<circle cx="292" cy="28" r="22" fill="#f3efe7"/><circle cx="292" cy="28" r="16" fill="#5a3a22"/>';
    } else if (scene === 'rearseat') {
      // 세단 뒷좌석 — 창밖 빛 + 리클라이닝 시트
      g = '<defs><linearGradient id="' + id + 'o" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f7f1e2"/><stop offset="1" stop-color="#c9d9e4"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="#3a2e27"/><path d="M14,20 L170,14 L178,96 L20,104 Z" fill="url(#' + id + 'o)"/><path d="M14,20 L170,14 L178,96 L20,104 Z" fill="none" stroke="#1d1713" stroke-width="7"/>' +
        '<path d="M30,84 C60,70 120,66 168,74" stroke="#9fb48e" stroke-width="10" opacity=".55" fill="none"/>' +
        '<path d="M150,190 C150,120 170,70 214,48 C236,38 256,44 260,62 C266,96 250,140 246,190 Z" fill="#c9b49a"/>' +
        '<path d="M214,48 C226,22 262,20 268,46 C262,56 240,58 214,48 Z" fill="#b9a487"/>' +
        [0, 1, 2].map((i) => '<path d="M' + (176 + i * 22) + ',' + (80 + i * 4) + ' C' + (170 + i * 22) + ',120 ' + (172 + i * 22) + ',160 ' + (176 + i * 22) + ',190" stroke="#a8927a" stroke-width="1.4" fill="none"/>').join('') +
        '<path d="M60,200 L80,150 L150,150 L150,200 Z" fill="#2a221d"/><rect x="84" y="146" width="60" height="10" rx="5" fill="#d6b88a" opacity=".7"/>' +
        '<rect x="0" y="0" width="320" height="6" fill="#d6b88a" opacity=".55"/>';
    } else if (scene === 'unveil') {
      // 출고 센터 — 스포트라이트 아래 천을 걷는 순간
      g = '<defs><radialGradient id="' + id + 'l" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff4d6" stop-opacity=".85"/><stop offset=".55" stop-color="#fff4d6" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="' + id + 'c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9e4dc"/><stop offset=".5" stop-color="#b7ad9f"/><stop offset="1" stop-color="#f4efe6"/></linearGradient></defs>' +
        '<rect width="320" height="200" fill="#151a22"/><path d="M120,0 L200,0 L310,168 L10,168 Z" fill="url(#' + id + 'l)"/><rect y="164" width="320" height="36" fill="#232a35"/>' +
        '<ellipse cx="160" cy="166" rx="130" ry="10" fill="#0b0e13" opacity=".6"/>' + carIn(m, 40, 74, 240) +
        '<path d="M40,150 C50,96 90,70 150,66 C176,64 196,74 204,84 C190,110 170,128 160,162 L44,166 Z" fill="url(#' + id + 'c)"/>' +
        '<path d="M70,150 C80,118 104,96 138,88 M100,158 C110,128 130,110 160,100" stroke="#8f8576" stroke-width="1.4" fill="none" opacity=".7"/>' +
        person(286, 168, 1, '#2f4a6b') + person(26, 168, 0.95, '#b08a57');
    }
    // 사진 질감 — 비네팅 + 미세한 입자
    g += '<defs><radialGradient id="' + id + 'vg" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>' +
      '<filter id="' + id + 'gr" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".09"/></feComponentTransfer></filter></defs>' +
      '<rect width="320" height="200" fill="url(#' + id + 'vg)"/><rect width="320" height="200" filter="url(#' + id + 'gr)"/>';
    return open + g + '</svg>';
  }

  /* ───────── 토스트 · 모달 ───────── */
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = I.check + '<span>' + esc(msg) + '</span>';
    $('#toastWrap').appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; }, 2400);
    setTimeout(() => el.remove(), 2800);
  }
  function openModal(title, body, foot) {
    const m = $('#modal');
    m.innerHTML = '<div class="modal__box" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<div class="modal__head"><h3 class="h3">' + esc(title) + '</h3><button class="icon-btn" data-close aria-label="닫기">' + I.close + '</button></div>' +
      '<div class="modal__body">' + body + '</div>' + (foot ? '<div class="modal__foot">' + foot + '</div>' : '') + '</div>';
    m.hidden = false;
    m.onclick = (e) => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); };
    return m;
  }
  function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  /* ───────── 라우터 ───────── */
  function parseHash() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, qs] = h.split('?');
    const q = {};
    (qs || '').split('&').filter(Boolean).forEach((kv) => {
      const [k, v] = kv.split('=');
      q[decodeURIComponent(k)] = decodeURIComponent(v || '');
    });
    return { parts: (path || '').split('/').filter(Boolean), q };
  }
  function go(hash) { location.hash = hash; }

  const ADMIN_ROUTES = ['admin'];
  function render() {
    const { parts, q } = parseHash();
    if (q.role && ['customer', 'admin', 'staff'].includes(q.role)) setRole(q.role);
    if (q.branch && role === 'staff' && branch(q.branch)) { staffBranch = q.branch; localStorage.setItem(STAFF_KEY, staffBranch); }
    const isAdminPath = ADMIN_ROUTES.includes(parts[0]);
    // 역할과 화면이 어긋나면 화면 쪽에 맞춘다
    if (isAdminPath && role === 'customer') setRole('admin');
    if (!isAdminPath && role !== 'customer') setRole('customer');
    if (role === 'staff' && isAdminPath && ['branches', 'sns'].includes(parts[1])) setRole('admin');

    const app = $('#app');
    let html;
    const key = parts.join('/');
    try {
      if (!isAdminPath) {
        switch (parts[0] || 'home') {
          case 'home': html = vHome(); break;
          case 'about': html = vAbout(); break;
          case 'models': html = parts[1] ? vModel(parts[1]) : vModels(q); break;
          case 'branches': html = parts[1] ? vBranch(parts[1]) : vBranches(q); break;
          case 'booking':
            if (parts[1] === 'done') html = vDone(parts[2]);
            else if (parts[1] === 'check') html = vCheck(q);
            else html = vBooking(q);
            break;
          case 'news': html = parts[1] ? vPost(parts[1]) : vNews(q); break;
          default: html = vNotFound();
        }
      } else {
        switch (parts[1] || 'dashboard') {
          case 'dashboard': html = vDash(); break;
          case 'leads': html = parts[2] ? vLead(parts[2]) : vLeads(q); break;
          case 'branches': html = vAdminBranches(); break;
          case 'sns': html = vAdminSns(); break;
          default: html = vNotFound();
        }
      }
    } catch (err) {
      console.error(err);
      html = vNotFound();
    }
    renderChrome(parts);
    app.innerHTML = html;
    bind(parts, q);
    if (render.lastKey !== key) window.scrollTo(0, 0);
    render.lastKey = key;
  }
  window.addEventListener('hashchange', render);

  /* ───────── 상단 · 하단 공통 ───────── */
  function renderChrome(parts) {
    $('#roleTabs').innerHTML = [
      ['customer', '고객(방문자)', '로 보기'], ['admin', '본사 관리자', '로 보기'], ['staff', '대리점 직원', '으로 보기'],
    ].map(([r, l, s]) => '<button class="role-tab" role="tab" aria-selected="' + (role === r) + '" data-role="' + r + '">' + l + '<span class="hide-sm">' + s + '</span></button>').join('');

    const cur = parts[0] || 'home';
    let nav, cta = '';
    if (role === 'customer') {
      nav = [['#/home', '홈', 'home'], ['#/about', '회사소개', 'about'], ['#/models', '차량 라인업', 'models'], ['#/branches', '전시장<span class="hide-sm">·대리점</span> 찾기', 'branches'], ['#/news', '소식', 'news'], ['#/booking/check', '신청 조회', 'check']];
      cta = '<a class="btn btn--primary btn--sm header-cta" href="#/booking">시승·상담 신청</a>';
    } else if (role === 'admin') {
      nav = [['#/admin', '대시보드', 'dashboard'], ['#/admin/leads', '신청 관리', 'leads'], ['#/admin/branches', '대리점 관리', 'branches'], ['#/admin/sns', 'SNS 연동', 'sns']];
      cta = '<a class="btn btn--line btn--sm header-cta" href="#/home?role=customer">홈페이지 보기</a>';
    } else {
      nav = [['#/admin', '오늘 할 일', 'dashboard'], ['#/admin/leads', '우리 지점 신청', 'leads']];
      cta = '<label class="row small" style="gap:6px;margin-left:auto;flex-wrap:nowrap"><span class="muted">근무 지점</span><select class="input" id="staffSel" style="width:auto;padding:6px 30px 6px 10px">' +
        S.branches.map((b) => '<option value="' + b.id + '"' + (b.id === staffBranch ? ' selected' : '') + '>' + esc(b.name) + '</option>').join('') + '</select></label>';
    }
    const active = (k) => {
      if (role === 'customer') return k === (cur === 'booking' && parts[1] === 'check' ? 'check' : cur);
      return k === (parts[1] || 'dashboard');
    };
    const sub = role === 'customer' ? '' : '<span class="badge badge--navy" style="margin-left:2px">' + (role === 'admin' ? '관리자' : '대리점') + '</span>';
    $('#siteHeader').innerHTML = '<div class="site-header__inner">' +
      '<a class="brand" href="' + (role === 'customer' ? '#/home' : '#/admin') + '"><span class="brand__mark">' + I.mark + '</span>' + esc(S.company.name) + '<small>' + esc(S.company.suffix) + '</small>' + sub + '</a>' +
      '<div class="nav-wrap" id="navWrap"><nav class="nav" aria-label="주 메뉴" style="--cols:' + (nav.length > 4 ? 3 : nav.length) + '">' + nav.map(([h, l, k]) => '<a href="' + h + '"' + (active(k) ? ' class="is-active" aria-current="page"' : '') + '>' + l + '</a>').join('') + '</nav></div>' + cta + '</div>';
    // 모바일: 가로 메뉴가 넘치면 오른쪽 페이드로 '더 있음'을 알리고, 현재 메뉴를 보이는 곳으로 당긴다
    const nw = $('#navWrap'), nv = nw.querySelector('.nav');
    const edge = () => {
      nw.classList.toggle('is-more', nv.scrollWidth - nv.clientWidth - nv.scrollLeft > 4);
      nw.classList.toggle('is-less', nv.scrollLeft > 4);
    };
    nv.addEventListener('scroll', edge, { passive: true });
    const act = nv.querySelector('.is-active');
    if (act && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = Math.max(0, act.offsetLeft - nv.clientWidth / 2 + act.offsetWidth / 2);
    requestAnimationFrame(edge);

    const isBooking = cur === 'booking';
    $('#mobileCta').className = 'mobile-cta' + (role === 'customer' && !isBooking ? ' is-on' : '');
    $('#mobileCta').innerHTML = '<a class="btn btn--line" href="#/branches">가까운 전시장</a><a class="btn btn--primary" href="#/booking">시승·상담 신청</a>';

    $('#siteFooter').innerHTML = '<div class="wrap"><div><b>' + esc(S.company.name) + ' ' + esc(S.company.suffix) + '</b><p class="mt1">완성차 브랜드 공식 딜러 · ' + S.branches.filter((b) => b.visible).length + '개 전시장·대리점 운영</p>' +
      '<p class="mt1">사업자 정보·대표 연락처는 실제 구축 시 반영됩니다.</p></div>' +
      '<div><b>공식 채널</b><div class="footer-sns">' + chIco('ig', 13) + chIco('yt', 13) + chIco('blog', 13) + '</div><p class="mt1">SNS 새 글은 홈페이지 ‘소식’에 자동으로 표시됩니다.</p></div>' +
      '<div><b>바로가기</b><p class="mt1"><a href="#/booking">시승·상담 신청</a> · <a href="#/booking/check">신청 조회</a> · <a href="#/branches">전시장 찾기</a></p><p class="mt1">개인정보 처리방침 · 이용약관 (구축 시 작성)</p></div></div>';
  }

  /* ───────── 고객 화면 ───────── */
  function visiblePosts() {
    return S.posts.filter((p) => p.visible && S.sns.channels[p.channel].connected)
      .sort((a, b) => (b.pinned - a.pinned) || (new Date(b.at) - new Date(a.at)));
  }
  function postCard(p) {
    return '<a class="card post" href="#/news/' + p.id + '">' + postMedia(p) +
      '<div class="post__body">' + (p.pinned ? '<span class="badge badge--new" style="align-self:flex-start">상단 고정</span>' : '') +
      '<div class="post__title">' + esc(p.title) + '</div><p class="post__text">' + esc(p.text) + '</p>' +
      '<div class="post__meta"><span>' + ago(p.at) + '</span><span class="row" style="gap:4px">' + I.heart + p.likes.toLocaleString() + '</span></div></div></a>';
  }
  function modelCard(m) {
    return '<a class="card model-card" href="#/models/' + m.id + '">' + (m.isNew ? '<span class="badge badge--new model-card__new">NEW</span>' : '') + stage(m) +
      '<div class="model-card__body"><span class="model-card__name">' + esc(m.name) + '</span>' +
      '<span class="small muted model-card__seg">' + esc(m.segment) + '<span class="model-card__fuel"> · ' + (m.fuel.length > 2 ? m.fuel[0] + ' 외 ' + (m.fuel.length - 1) + '종' : m.fuel.join(' / ')) + '</span></span>' +
      '<p class="small model-card__tag">' + esc(m.tagline) + '</p>' +
      '<div class="model-card__price">' + won(m.price) + ' <small>부터</small></div></div></a>';
  }

  function vHome() {
    const vis = S.branches.filter((b) => b.visible);
    const hero = S.models.find((m) => m.id === 'terra');
    const posts = visiblePosts().slice(0, S.sns.showOnHome);
    const reqs = REQS;
    return '<section class="hero"><div class="wrap hero__inner"><div>' +
      '<div class="eyebrow" style="color:#d6b88a">OFFICIAL DEALER</div>' +
      '<h1>' + esc(S.company.slogan) + '</h1>' +
      '<p>' + esc(S.company.name) + '는 완성차 브랜드의 공식 딜러사입니다. 가까운 전시장을 찾고, 원하는 날짜에 시승과 상담을 바로 신청하세요.</p>' +
      '<div class="hero__ctas"><a class="btn btn--light btn--lg" href="#/booking">시승·상담 신청</a><a class="btn btn--outline-light btn--lg" href="#/branches">전시장 찾기</a></div>' +
      '<div class="hero__stats"><div><b>' + vis.length + '곳</b><span>전시장·대리점</span></div><div><b>' + S.models.length + '종</b><span>판매 차종</span></div><div><b>' + vis.reduce((n, b) => n + b.testDrive.length, 0) + '대</b><span>시승차 운영</span></div></div>' +
      '</div><div class="hero__visual"><div class="hero__floor"></div>' +
      (IMG.hero ? '<img class="hero__photo" src="' + esc(IMG.hero) + '" alt="' + esc(hero.name) + ' 외관 (AI 생성 이미지)">' : carSVG(shapeOf(hero), '#c9ced6')) + '</div></div></section>' +

      '<div class="wrap hero__finder"><form class="card finder" id="finder"><div class="field"><label for="fRegion">지역</label><select class="input" id="fRegion"><option value="">전체 지역</option>' + REGIONS.map((r) => '<option>' + r + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="fModel">타보고 싶은 차</label><select class="input" id="fModel"><option value="">전체 차종</option>' + S.models.map((m) => '<option value="' + m.id + '">' + esc(m.name) + ' · ' + esc(m.segment) + '</option>').join('') + '</select></div>' +
      '<button class="btn btn--primary" type="submit">' + I.search + '시승 가능한 전시장 찾기</button></form></div>' +

      '<section class="section--tight"><div class="wrap"><details class="proposal"' + (window.innerWidth > 860 ? ' open' : '') + '>' +
      '<summary><span><b>제안 안내</b> · 시연 가이드와 요구사항 대응표</span><span class="proposal__hint">펼치기</span></summary><div class="guide">' +
      '<div class="card"><div class="card__body"><div class="eyebrow">시연 가이드</div><h2 class="h3">이렇게 눌러 보세요 (약 2분)</h2><ol class="guide__steps">' +
      // 모바일은 짧은 문구(.g-s)만, PC는 긴 문구(.g-l)
      '<li><span class="g-l"><a href="#/branches">전시장 찾기</a>에서 지역을 고르고 지도 핀을 눌러 보세요.</span><span class="g-s"><a href="#/branches">전시장 찾기</a> → 지역 선택</span></li>' +
      '<li><span class="g-l">마음에 드는 전시장에서 <b>‘이 전시장에서 시승’</b> → 날짜·시간을 고르고 신청하세요. 이미 찬 시간은 ‘마감’으로 막혀 있습니다.</span><span class="g-s">‘이 전시장에서 시승’ → 시간 고르고 신청</span></li>' +
      '<li><span class="g-l">상단 <b>‘본사 관리자로 보기’</b>로 바꾸면 방금 신청이 <a href="#/admin/leads?role=admin">신청 관리</a> 맨 위에 와 있습니다. 상태를 ‘연락 완료’로 바꿔 보세요.</span><span class="g-s">‘본사 관리자’ → <a href="#/admin/leads?role=admin">신청 관리</a>에서 상태 변경</span></li>' +
      '<li><span class="g-l">다시 고객으로 돌아와 <a href="#/booking/check">신청 조회</a>에서 상태가 바뀐 것을 확인하세요.</span><span class="g-s"><a href="#/booking/check">신청 조회</a>에서 바뀐 상태 확인</span></li>' +
      '<li><span class="g-l"><a href="#/admin/sns?role=admin">SNS 연동</a>에서 ‘지금 새 글 확인’을 누르면 홈 ‘소식’에 새 글이 바로 나타납니다.</span><span class="g-s"><a href="#/admin/sns?role=admin">SNS 연동</a> → ‘지금 새 글 확인’</span></li></ol>' +
      '<p class="small muted mt2 g-l">모든 변경은 이 브라우저에 저장됩니다. 처음 상태로 돌리려면 상단 ‘데모 초기화’.</p></div></div>' +
      '<div class="card"><div class="card__body"><div class="eyebrow">요구사항 ↔ 화면</div><h2 class="h3">발주 내용이 어디에 구현됐나</h2>' +
      '<table class="table table--cards mt2"><thead><tr><th>발주 문구</th><th>화면</th></tr></thead><tbody>' +
      reqs.map((r) => '<tr><td data-th="발주 문구" style="text-align:left">“' + esc(r.req) + '”</td><td data-th="화면"><a class="link nowrap" href="' + r.hash + '">' + esc(r.name) + ' →</a></td></tr>').join('') +
      '</tbody></table></div></div></div></details></div></section>' +

      '<section class="section"><div class="wrap"><div class="section__head"><div><div class="eyebrow">Line-up</div><h2 class="h2">판매 차종</h2><p class="lead">세단부터 전기차까지, 전시장에서 직접 보고 타볼 수 있습니다.</p></div><a class="btn btn--line btn--sm" href="#/models">전체 라인업 ' + I.arrow + '</a></div>' +
      '<div class="grid grid-4 lineup-home">' + S.models.filter((m) => m.isNew).concat(S.models.filter((m) => !m.isNew)).slice(0, 4).map(modelCard).join('') + '</div></div></section>' +

      '<section class="section" style="background:#fff;border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div class="wrap"><div class="section__head"><div><div class="eyebrow">Showroom</div><h2 class="h2">전국 ' + vis.length + '개 전시장·대리점</h2><p class="lead">지역별로 시승 가능한 차종이 다릅니다. 가까운 곳을 먼저 확인하세요.</p></div><a class="btn btn--line btn--sm" href="#/branches">지도에서 보기 ' + I.arrow + '</a></div>' +
      '<div class="grid grid-3">' + REGIONS.filter((r) => vis.some((b) => b.region === r)).slice(0, 6).map((r) => {
        const bs = vis.filter((b) => b.region === r);
        return '<a class="card card__body" href="#/branches?region=' + encodeURIComponent(r) + '" style="display:block"><div class="row between"><b>' + r + '</b><span class="badge badge--navy">' + bs.length + '곳</span></div><p class="small muted mt1">' + bs.map((b) => esc(b.name)).join(' · ') + '</p></a>';
      }).join('') + '</div></div></section>' +

      '<section class="section"><div class="wrap"><div class="section__head"><div><div class="eyebrow">News</div><h2 class="h2">공식 SNS 소식</h2><p class="lead">인스타그램·유튜브·블로그에 올린 새 글이 이곳에 자동으로 표시됩니다.</p></div>' +
      '<div class="row"><span class="live"><span class="dot"></span>자동 연동 중 · 마지막 확인 ' + ago(S.sns.lastSync) + '</span><a class="btn btn--line btn--sm" href="#/news">소식 전체</a></div></div>' +
      (posts.length ? '<div class="feed">' + posts.map(postCard).join('') + '</div>' : emptyBox('아직 표시할 소식이 없어요', 'SNS 연동이 켜져 있으면 새 글이 올라오는 대로 이곳에 나타납니다.')) +
      '</div></section>' +

      '<section class="section--tight"><div class="wrap"><div class="card"><div class="card__body row between"><div><h2 class="h3">처음 차를 알아보시나요?</h2><p class="muted small mt1">원하는 차종과 날짜만 고르면 담당 상담사가 확인 후 연락드립니다. 신청은 1분이면 끝납니다.</p></div>' +
      '<a class="btn btn--primary" href="#/booking">시승·상담 신청하기</a></div></div></div></section>';
  }

  const REQS = [
    { req: '새로 설립한 자동차 판매 법인의 기업 홈페이지', hash: '#/about', name: '회사소개' },
    { req: '방문자가 산하 대리점 위치를 확인', hash: '#/branches', name: '전시장·대리점 찾기(지도)' },
    { req: '시승·상담을 신청할 수 있으며', hash: '#/booking', name: '시승·상담 신청' },
    { req: '회사가 운영하는 SNS의 새 글이 홈페이지에 자동으로 표시', hash: '#/news', name: '소식(자동 피드)' },
    { req: '다른 자동차 브랜드 딜러사의 기업 홈페이지와 비슷한 구성', hash: '#/models', name: '차량 라인업·상세' },
    { req: '산하에 여러 대리점을 두고 있습니다', hash: '#/admin/branches?role=admin', name: '대리점 관리(관리자)' },
    { req: '시승·상담 신청 (접수 후 처리)', hash: '#/admin/leads?role=admin', name: '신청 관리(관리자)' },
    { req: 'SNS 연동', hash: '#/admin/sns?role=admin', name: 'SNS 연동 설정(관리자)' },
  ];

  function vAbout() {
    const vis = S.branches.filter((b) => b.visible);
    return '<section class="about-hero"><div class="wrap"><div class="eyebrow" style="color:#d6b88a">About us</div><h1>새로 시작하는 공식 딜러,<br>' + esc(S.company.name) + '</h1>' +
      '<p>' + esc(S.company.name) + '는 ' + S.company.founded + '년 설립된 자동차 판매 법인으로, 완성차 브랜드의 공식 딜러로서 ' + vis.length + '개 전시장·대리점을 운영합니다. 차를 고르는 순간부터 출고 이후까지 한 곳에서 안내해 드립니다.</p></div></section>' +
      '<section class="section"><div class="wrap"><div class="grid grid-3 values">' +
      [[I.shield, '공식 딜러의 신뢰', '브랜드가 정한 판매·출고 기준에 맞춰 상담하고, 계약 조건을 서면으로 투명하게 안내합니다.'],
        [I.users, '한 명의 담당자', '첫 상담부터 출고까지 같은 상담사가 이어서 챙깁니다. 신청 내역은 언제든 조회할 수 있습니다.'],
        [I.key, '타보고 결정하기', '전시장마다 시승차를 운영합니다. 원하는 시간에 직접 운전해 보고 결정하세요.']]
        .map(([ic, t, d]) => '<div class="card"><div class="card__body"><span class="ico">' + ic + '</span><h3>' + t + '</h3><p class="muted small">' + d + '</p></div></div>').join('') +
      '</div>' +
      '<div class="grid grid-2 mt5"><div><div class="eyebrow">History</div><h2 class="h2">걸어온 길</h2><ul class="history mt3">' +
      '<li><b>2026. 상반기</b>법인 설립 · 공식 딜러 계약 체결</li><li><b>2026. 하반기</b>강남 플래그십 전시장 개점, 수도권 전시장 순차 개점</li><li><b>2026. 12</b>대전·대구·부산 거점 전시장 운영 시작</li><li><b>2027. 1분기</b>광주 대리점 개점 예정</li></ul></div>' +
      '<div><div class="eyebrow">Network</div><h2 class="h2">지역별 네트워크</h2><div class="card mt3"><table class="table"><thead><tr><th>지역</th><th>전시장·대리점</th></tr></thead><tbody>' +
      REGIONS.map((r) => { const bs = vis.filter((b) => b.region === r); return bs.length ? '<tr><td>' + r + '</td><td>' + bs.map((b) => '<a class="link" href="#/branches/' + b.id + '">' + esc(b.name) + '</a>').join(', ') + '</td></tr>' : ''; }).join('') +
      '</tbody></table></div></div></div></div></section>';
  }

  function vModels(q) {
    const body = q.body || '';
    const fuel = q.fuel || '';
    const list = S.models.filter((m) => (!body || m.body === body) && (!fuel || m.fuel.includes(fuel)));
    const bodyOpts = [['', '전체'], ['sedan', '세단'], ['suv', 'SUV'], ['hatch', '해치백'], ['van', '미니밴']];
    const fuelOpts = ['', '가솔린', '하이브리드', '디젤', 'LPG', '전기'];
    return '<div class="wrap"><div class="crumbs"><a href="#/home">홈</a>/<span>차량 라인업</span></div>' +
      '<div class="section--tight"><h1 class="h2">차량 라인업</h1><p class="lead">가격은 기본 트림 기준 가상 금액입니다. 정확한 조건은 상담 시 안내드립니다.</p>' +
      '<div class="toolbar mt3"><div class="chips">' + bodyOpts.map(([v, l]) => '<button class="chip' + (body === v ? ' is-on' : '') + '" data-q="body" data-v="' + v + '">' + l + '</button>').join('') + '</div>' +
      '<select class="input" data-qsel="fuel" style="width:auto">' + fuelOpts.map((f) => '<option value="' + f + '"' + (f === fuel ? ' selected' : '') + '>' + (f || '연료 전체') + '</option>').join('') + '</select></div>' +
      (list.length ? '<div class="grid grid-4">' + list.map(modelCard).join('') + '</div>' : emptyBox('조건에 맞는 차종이 없어요', '필터를 바꾸거나 전체로 다시 보세요.', '<a class="btn btn--line btn--sm" href="#/models">필터 초기화</a>')) +
      '</div></div>';
  }

  function vModel(id) {
    const m = model(id);
    if (!m) return vNotFound();
    const vis = S.branches.filter((b) => b.visible);
    const bs = vis.filter((b) => b.testDrive.includes(m.id));
    const noTd = vis.filter((b) => !b.testDrive.includes(m.id));
    const rivals = S.models.filter((x) => x.id !== m.id && x.body === m.body).concat(S.models.filter((x) => x.id !== m.id && x.body !== m.body && Math.abs(x.price - m.price) < 800)).slice(0, 2);
    const related = visiblePosts().filter((p) => p.model === m.id).slice(0, 2);
    return '<div class="wrap"><div class="crumbs"><a href="#/home">홈</a>/<a href="#/models">차량 라인업</a>/<span>' + esc(m.name) + '</span></div>' +
      '<div class="section--tight"><div class="model-hero"><div><div class="car-stage" id="modelStage" style="padding:24px 12px 8px">' + carVisual(m) + '</div>' +
      '<div class="row mt2"><span class="small muted">색상</span><div class="swatches">' + m.colors.map((c, i) => '<button class="swatch' + (i === 0 ? ' is-on' : '') + '" style="background:' + c + '" data-color="' + c + '" aria-label="색상 ' + (i + 1) + '"></button>').join('') + '</div></div></div>' +
      '<div><div class="row">' + (m.isNew ? '<span class="badge badge--new">NEW</span>' : '') + '<span class="badge">' + esc(m.segment) + '</span></div>' +
      '<h1 style="font-size:36px;letter-spacing:.02em;margin-top:8px">' + esc(m.name) + '</h1><p class="muted mt1">' + esc(m.tagline) + '</p>' +
      '<p class="mt2" style="font-size:22px;font-weight:800">' + won(m.price) + ' <span class="small muted" style="font-weight:500">부터 · 가상 금액</span></p>' +
      '<ul class="ticks mt3">' + m.highlights.map((h) => '<li>' + I.check + esc(h) + '</li>').join('') + '</ul>' +
      '<div class="row mt4"><a class="btn btn--primary btn--lg" href="#/booking?model=' + m.id + '&type=시승">이 차 시승 신청</a><a class="btn btn--line btn--lg" href="#/booking?model=' + m.id + '&type=견적 문의">견적 받기</a></div></div></div>' +
      '<div class="grid grid-2 mt5" style="align-items:start"><div><h2 class="h3">주요 제원 <span class="small muted" style="font-weight:400">(제안용 가상 수치)</span></h2><div class="spec mt2">' +
      Object.entries(m.specs).map(([k, v]) => '<div>' + esc(k) + '</div><div>' + esc(v) + '</div>').join('') + '<div>연료</div><div>' + m.fuel.join(', ') + '</div></div>' +
      (rivals.length ? '<h2 class="h3 mt5">함께 비교해 보는 차종</h2><div class="compare mt2">' + rivals.map((r) => '<a class="card compare__item" href="#/models/' + r.id + '">' + stage(r) +
        '<div><b>' + esc(r.name) + '</b><span class="small muted">' + esc(r.segment) + ' · ' + won(r.price) + '부터</span></div></a>').join('') + '</div>' : '') +
      (related.length ? '<h2 class="h3 mt5">' + esc(m.name) + ' 관련 소식</h2><div class="stack mt2">' + related.map((p) => '<a class="card related" href="#/news/' + p.id + '">' + postMedia(p) +
        '<div><b>' + esc(p.title) + '</b><span class="small muted">' + CH_NAME[p.channel] + ' · ' + ago(p.at) + '</span></div></a>').join('') + '</div>' : '') + '</div>' +
      '<div><h2 class="h3">시승 가능한 전시장 ' + bs.length + '곳 <span class="small muted" style="font-weight:400">/ 전체 ' + vis.length + '곳</span></h2>' +
      '<p class="small muted mt1">' + esc(m.name) + ' 시승차는 전시장마다 보유 여부가 다릅니다.</p><div class="stack mt2">' +
      (bs.length ? bs.map((b) => '<div class="card branch-card"><div><div class="branch-card__title">' + esc(b.name) + '<span class="badge badge--ok">시승차 있음</span></div><div class="branch-card__meta"><span>' + I.pin + esc(b.area) + '</span></div></div><a class="btn btn--line btn--sm" href="#/booking?model=' + m.id + '&branch=' + b.id + '&type=시승">여기서 시승</a></div>').join('')
        : emptyBox('현재 시승차를 운영하는 곳이 없어요', '구매 상담을 신청하시면 시승 가능 일정을 따로 안내드립니다.')) +
      '</div>' +
      (noTd.length ? '<div class="card card__body mt3"><b class="small">시승차가 없는 전시장 ' + noTd.length + '곳</b><p class="small muted mt1">' + noTd.map((b) => esc(b.name)).join(' · ') + '</p>' +
        '<p class="small mt2">이 전시장들에서도 실물 상담·견적은 가능합니다. <a class="link" style="color:var(--primary);font-weight:600" href="#/booking?model=' + m.id + '&type=구매 상담">구매 상담 신청 →</a></p></div>' : '') +
      '</div></div></div></div>';
  }

  /* 남한 개략 지도(시안용). zoom 을 주면 해당 지점 주변만 가로형으로 확대한다. */
  const KOREA = 'M66,88 L84,82 L100,76 L118,70 L136,64 L156,57 L178,50 L200,44 L222,38 L232,46 L238,62 L244,82 L250,104 L255,128 L259,152 L263,176 L268,200 L274,222 L272,242 L266,262 L258,280 L250,294 L240,304 L226,310 L212,316 L198,312 L184,320 L168,316 L154,324 L140,318 L124,328 L108,320 L94,330 L80,322 L66,328 L60,314 L68,300 L58,288 L66,274 L60,258 L74,246 L66,232 L74,218 L60,206 L52,192 L64,182 L74,172 L64,160 L72,148 L58,136 L66,124 L60,114 L70,104 L62,96 Z';
  function mapSVG(list, activeId, zoom) {
    const vb = zoom ? [Math.max(0, zoom.x - 80), Math.max(0, zoom.y - 48), 160, 96] : [20, 20, 280, 370];
    const labels = zoom ? '' : '<text class="map__sea" x="292" y="176" text-anchor="end">동해</text><text class="map__sea" x="28" y="232">서해</text><text class="map__sea" x="176" y="352">남해</text>' +
      '<text class="map__city" x="112" y="88">서울</text><text class="map__city" x="140" y="196">대전</text><text class="map__city" x="214" y="232">대구</text><text class="map__city" x="240" y="292">부산</text><text class="map__city" x="96" y="284">광주</text>';
    const r = zoom ? 0.55 : 1;
    return '<div class="map' + (zoom ? ' map--zoom' : '') + '"><svg viewBox="' + vb.join(' ') + '" role="img" aria-label="전시장 위치 지도">' +
      '<defs><pattern id="mapgrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#d5dee8" stroke-width=".6"/></pattern></defs>' +
      '<rect width="320" height="400" fill="url(#mapgrid)"/>' +
      '<path class="map__land" d="' + KOREA + '"/><ellipse class="map__land" cx="96" cy="372" rx="24" ry="10"/>' +
      [[46, 300, 3], [52, 318, 2.5], [86, 340, 3], [120, 340, 2.5], [200, 330, 2.5], [268, 96, 2]].map(([x, y, rr]) => '<circle class="map__land" cx="' + x + '" cy="' + y + '" r="' + rr + '"/>').join('') +
      // 확대 지도: 도로·강은 핀과 라벨(핀 오른쪽 위) 영역을 비켜 그린다
      (zoom ? '<path d="M' + (zoom.x - 80) + ',' + (zoom.y + 30) + ' C' + (zoom.x - 30) + ',' + (zoom.y + 24) + ' ' + (zoom.x + 20) + ',' + (zoom.y + 38) + ' ' + (zoom.x + 80) + ',' + (zoom.y + 32) + '" stroke="#9fc0de" stroke-width="5" fill="none"/>' +
        '<path d="M' + (zoom.x - 46) + ',' + (zoom.y - 48) + ' L' + (zoom.x - 30) + ',' + (zoom.y + 48) + ' M' + (zoom.x - 80) + ',' + (zoom.y + 14) + ' L' + (zoom.x + 80) + ',' + (zoom.y + 18) + ' M' + (zoom.x + 54) + ',' + (zoom.y - 48) + ' L' + (zoom.x + 58) + ',' + (zoom.y + 48) + '" stroke="#e3d9c4" stroke-width="2.4" fill="none"/>' : '') +
      labels +
      list.map((b) => '<g class="map__pin' + (b.id === activeId ? ' is-on' : '') + '" data-pin="' + b.id + '" tabindex="0" role="button" aria-label="' + esc(b.name) + '">' +
        '<circle class="halo" cx="' + b.x + '" cy="' + b.y + '" r="' + ((b.id === activeId ? 14 : 10) * r) + '"/><circle class="core" cx="' + b.x + '" cy="' + b.y + '" r="' + (5.5 * r) + '"/>' +
        (b.id === activeId || list.length <= 4 ? '<text x="' + (b.x + 9 * r) + '" y="' + (b.y - 8 * r) + '"' + (zoom ? ' style="font-size:6px;stroke-width:2px"' : '') + '>' + esc(b.name) + '</text>' : '') + '</g>').join('') +
      '</svg></div><p class="map__legend">개략 위치(시안용) · 구축 시 지도 서비스 연동</p>';
  }

  function vBranches(q) {
    const region = q.region || '';
    const mid = q.model || '';
    const kw = (q.q || '').trim();
    const list = S.branches.filter((b) => b.visible && (!region || b.region === region) && (!mid || b.testDrive.includes(mid)) &&
      (!kw || (b.name + b.area + b.region).includes(kw)));
    const activeId = q.sel && list.some((b) => b.id === q.sel) ? q.sel : '';
    const planned = S.branches.filter((b) => !b.visible && (!region || b.region === region));
    const regionChip = (r) => {
      const n = S.branches.filter((b) => b.visible && (!r || b.region === r)).length;
      const soon = r && !n && S.branches.some((b) => !b.visible && b.region === r);
      return '<button class="chip' + (region === r ? ' is-on' : '') + (soon ? ' chip--soon' : '') + '" data-q="region" data-v="' + r + '">' + (r || '전체') +
        (soon ? '<span class="chip__soon">개점 예정</span>' : '<small>' + n + '</small>') + '</button>';
    };
    const emptyMsg = region && planned.length && !S.branches.some((b) => b.visible && b.region === region)
      ? emptyBox(region + ' 지역은 개점 준비 중이에요', planned.map((b) => b.name + ' — ' + b.intro.replace(/\s*\(.*\)$/, '')).join(' / ') + ' 개점 전에도 가까운 전시장에서 상담을 받으실 수 있습니다.', '<a class="btn btn--line btn--sm" href="#/branches">전체 전시장 보기</a> <a class="btn btn--primary btn--sm" href="#/booking?type=구매 상담">구매 상담 신청</a>')
      : emptyBox('조건에 맞는 전시장이 없어요', '다른 지역을 고르거나 차종 조건을 풀어 보세요.', '<a class="btn btn--line btn--sm" href="#/branches">조건 초기화</a>');
    return '<div class="wrap"><div class="crumbs"><a href="#/home">홈</a>/<span>전시장·대리점 찾기</span></div>' +
      '<div class="section--tight"><h1 class="h2">전시장·대리점 찾기</h1><p class="lead">지역과 타보고 싶은 차를 고르면 시승 가능한 곳만 보여드립니다.</p>' +
      '<div class="toolbar mt3"><div class="chips">' + ['', ...REGIONS].map(regionChip).join('') + '</div></div>' +
      '<div class="toolbar"><div class="searchbox">' + I.search + '<input class="input" id="branchKw" placeholder="전시장 이름·지역 검색" value="' + esc(kw) + '"></div>' +
      '<select class="input" data-qsel="model" style="width:auto"><option value="">시승 차종 전체</option>' + S.models.map((m) => '<option value="' + m.id + '"' + (m.id === mid ? ' selected' : '') + '>' + esc(m.name) + ' 시승 가능</option>').join('') + '</select>' +
      '<span class="small muted">' + list.length + '곳</span></div>' +
      '<div class="branch-layout"><div class="stack" id="branchList">' +
      (list.length ? list.map((b) => '<div class="card branch-card' + (b.id === activeId ? ' is-on' : '') + '" data-branch="' + b.id + '"><div>' +
        '<div class="branch-card__title"><a href="#/branches/' + b.id + '">' + esc(b.name) + '</a><span class="badge' + (b.kind.includes('플래그십') ? ' badge--new' : '') + '">' + esc(b.kind) + '</span></div>' +
        '<div class="branch-card__meta"><span>' + I.pin + esc(b.area) + '</span><span>' + I.clock + '평일 09–19시 · 토 10–17시</span><span>' + I.car + '시승차 ' + b.testDrive.length + '종</span></div>' +
        '<div class="chips mt1">' + b.services.map((s) => '<span class="badge badge--muted">' + esc(s) + '</span>').join('') + '</div></div>' +
        '<div class="branch-card__actions"><a class="btn btn--primary btn--sm" href="#/booking?branch=' + b.id + (mid ? '&model=' + mid : '') + '">이 전시장에서 시승</a><a class="btn btn--line btn--sm" href="#/branches/' + b.id + '">상세 보기</a></div></div>').join('')
        : '<div class="card">' + emptyMsg + '</div>') +
      '</div><div class="branch-map card" style="padding:10px">' + mapSVG(list, activeId) + '</div></div></div></div>';
  }

  function bookedSlots(branchId, date, exceptId) {
    return S.leads.filter((l) => l.branch === branchId && l.date === date && l.type === '시승' && l.status !== '취소' && l.id !== exceptId).map((l) => l.time);
  }

  function vBranch(id) {
    const b = branch(id);
    if (!b || !b.visible) return vNotFound();
    const days = [];
    for (let i = 1; days.length < 6; i++) { const t = addDays(i); if (t.getDay() !== 0) days.push(ymd(t)); }
    return '<div class="wrap"><div class="crumbs"><a href="#/home">홈</a>/<a href="#/branches">전시장·대리점 찾기</a>/<span>' + esc(b.name) + '</span></div>' +
      '<div class="section--tight"><div class="grid grid-2" style="align-items:start"><div>' +
      '<span class="badge' + (b.kind.includes('플래그십') ? ' badge--new' : '') + '">' + esc(b.kind) + '</span><h1 class="h2 mt1">' + esc(b.name) + '</h1><p class="muted mt1">' + esc(b.intro) + '</p>' +
      '<dl class="kv mt4"><dt>위치</dt><dd>' + esc(b.area) + ' <span class="small muted">(상세 주소는 구축 시 반영)</span></dd><dt>운영 시간</dt><dd>' + esc(b.hours) + '</dd><dt>주차</dt><dd>' + esc(b.parking) + '</dd><dt>제공 서비스</dt><dd><div class="chips">' + b.services.map((s) => '<span class="badge badge--navy">' + esc(s) + '</span>').join('') + '</div></dd><dt>상담사</dt><dd>' + b.staff.map(esc).join(', ') + '</dd></dl>' +
      '<div class="row mt4"><a class="btn btn--primary" href="#/booking?branch=' + b.id + '">이 전시장에서 시승·상담 신청</a></div></div>' +
      '<div class="stack"><div class="card" style="padding:10px">' + mapSVG([b], b.id, b) + '</div>' +
      '<div class="card card__body"><div class="mini-stats"><div><b>' + b.testDrive.length + '종</b><span>시승차</span></div><div><b>' + b.staff.length + '명</b><span>상담사</span></div><div><b>약 30분</b><span>시승 소요</span></div></div>' +
      '<p class="small muted mt2">방문 전 신청하시면 원하는 차를 미리 준비해 두고, 대기 없이 바로 시승하실 수 있습니다.</p></div></div></div>' +
      '<h2 class="h3 mt5">이 전시장의 시승차 ' + b.testDrive.length + '종</h2><div class="grid grid-4 mt2">' +
      b.testDrive.map((mid) => { const m = model(mid); return '<a class="card model-card" href="#/booking?branch=' + b.id + '&model=' + m.id + '&type=시승">' + stage(m) + '<div class="model-card__body"><span class="model-card__name" style="font-size:16px">' + esc(m.name) + '</span><span class="small muted">' + esc(m.segment) + '</span><span class="small" style="color:var(--primary);font-weight:600">이 차로 시승 신청 →</span></div></a>'; }).join('') + '</div>' +
      '<h2 class="h3 mt5">다가오는 시승 가능 시간</h2><p class="small muted">이미 예약된 시간은 회색으로 표시됩니다. 일요일은 휴무입니다.</p><div class="card mt2"><table class="table table--cards slot-table"><thead><tr><th>날짜</th><th>남은 시간</th><th></th></tr></thead><tbody>' +
      days.map((dt) => { const bk = bookedSlots(b.id, dt); const left = SLOTS.length - bk.length; return '<tr><td data-th="날짜" class="nowrap"><b>' + fmtDate(dt) + '</b></td><td data-th="남은 시간"><div class="chips">' + SLOTS.map((s) => '<span class="badge ' + (bk.includes(s) ? 'badge--muted" style="text-decoration:line-through' : 'badge--ok') + '">' + s + '</span>').join('') + '</div></td><td data-th=""><a class="btn btn--line btn--sm" href="#/booking?branch=' + b.id + '&date=' + dt + '">' + left + '개 남음 · 신청</a></td></tr>'; }).join('') +
      '</tbody></table></div></div></div>';
  }

  /* 신청 폼의 진행 상태(화면 재그림 간 유지) */
  let draft = null;
  function freshDraft(q) {
    let d = ymd(addDays(1));
    if (isSunday(d)) d = ymd(addDays(2));
    return {
      type: TYPES.some((t) => t.id === q.type) ? q.type : '시승',
      model: model(q.model) ? q.model : '',
      branch: branch(q.branch) && branch(q.branch).visible ? q.branch : '',
      date: q.date || d, time: '', name: '', phone: '', note: '', agree: false, mkt: false,
    };
  }
  function vBooking(q) {
    const sig = JSON.stringify(q);
    if (!draft || draft._sig !== sig) { draft = freshDraft(q); draft._sig = sig; }
    return '<div class="wrap"><div class="crumbs"><a href="#/home">홈</a>/<span>시승·상담 신청</span></div>' +
      '<div class="section--tight"><h1 class="h2">시승·상담 신청</h1><p class="lead">신청하시면 담당 상담사가 확인 후 일정을 확정해 연락드립니다.</p>' +
      '<div class="booking mt4"><form class="card card__body" id="bookingForm" novalidate>' + bookingFormInner() + '</form>' +
      '<aside class="card card__body summary" id="bookingSummary">' + bookingSummary() + '</aside></div></div></div>';
  }
  function bookingFormInner() {
    const d = draft;
    const visB = S.branches.filter((b) => b.visible);
    const bList = d.model ? visB.filter((b) => b.testDrive.includes(d.model) || d.type !== '시승') : visB;
    const bk = d.branch && d.date ? bookedSlots(d.branch, d.date) : [];
    const sunday = d.date && isSunday(d.date);
    const minDate = ymd(addDays(1));
    const maxDate = ymd(addDays(60));
    let n = 0;
    const step = (title, inner, note) => '<div class="step"><div class="step__head"><span class="step__no">' + (++n) + '</span><span class="step__title">' + title + '</span>' + (note ? '<span class="small muted">' + note + '</span>' : '') + '</div>' + inner + '</div>';
    return step('무엇을 원하세요?', '<div class="type-pick">' + TYPES.map((t) => '<button type="button" class="pick' + (d.type === t.id ? ' is-on' : '') + '" data-set="type" data-v="' + t.id + '"><b>' + t.id + '</b><small>' + t.desc + '</small></button>').join('') + '</div>') +
      step('차종 선택', '<div class="pick-grid">' + S.models.map((m) => '<button type="button" class="pick' + (d.model === m.id ? ' is-on' : '') + '" data-set="model" data-v="' + m.id + '">' + stage(m) + '<b>' + esc(m.name) + '</b><small>' + esc(m.segment) + '</small></button>').join('') + '</div>' +
        '<div class="field' + (errs.model ? ' has-err' : '') + '" style="margin:6px 0 0"><span class="err">' + (errs.model || '') + '</span></div>', d.type === '시승' ? '' : '(선택 · 미정이면 비워 두세요)') +
      step('전시장 선택', '<div class="field' + (errs.branch ? ' has-err' : '') + '"><select class="input" data-input="branch"><option value="">전시장을 선택하세요</option>' +
        REGIONS.map((r) => { const bs = bList.filter((b) => b.region === r); return bs.length ? '<optgroup label="' + r + '">' + bs.map((b) => '<option value="' + b.id + '"' + (b.id === d.branch ? ' selected' : '') + '>' + esc(b.name) + ' · ' + esc(b.area) + '</option>').join('') + '</optgroup>' : ''; }).join('') +
        '</select>' + (d.type === '시승' && d.model ? '<span class="hint">' + esc(model(d.model).name) + ' 시승차가 있는 ' + bList.length + '곳만 보여드려요.</span>' : '') + '<span class="err">' + (errs.branch || '') + '</span></div>') +
      step('희망 날짜·시간', '<div class="field" style="max-width:240px"><input class="input" type="date" data-input="date" min="' + minDate + '" max="' + maxDate + '" value="' + esc(d.date) + '"></div>' +
        (!d.branch ? '<p class="small muted">전시장을 먼저 고르면 남은 시간이 표시됩니다.</p>' :
          sunday ? '<div class="notice">' + I.info + '<span>일요일은 전시장 휴무입니다. 다른 날짜를 골라 주세요.</span></div>' :
            '<div class="chips">' + SLOTS.map((s) => { const full = d.type === '시승' && bk.includes(s); return '<button type="button" class="chip' + (d.time === s ? ' is-on' : '') + '" data-set="time" data-v="' + s + '"' + (full ? ' disabled title="이미 예약된 시간"' : '') + '>' + s + (full ? '<small>마감</small>' : '') + '</button>'; }).join('') + '</div>') +
        '<div class="field' + (errs.time ? ' has-err' : '') + '" style="margin:6px 0 0"><span class="err">' + (errs.time || '') + '</span></div>', '평일 09–19시 · 토 10–17시') +
      step('연락받을 정보', '<div class="grid grid-2"><div class="field' + (errs.name ? ' has-err' : '') + '"><label>이름<span class="req">*</span></label><input class="input" data-input="name" value="' + esc(d.name) + '" placeholder="홍길동" autocomplete="name"><span class="err">' + (errs.name || '') + '</span></div>' +
        '<div class="field' + (errs.phone ? ' has-err' : '') + '"><label>휴대폰 번호<span class="req">*</span></label><input class="input" data-input="phone" inputmode="numeric" value="' + esc(d.phone) + '" placeholder="숫자만 입력" autocomplete="tel"><span class="err">' + (errs.phone || '') + '</span></div></div>' +
        '<div class="field"><label>궁금한 점 (선택)</label><textarea class="input" data-input="note" placeholder="예) 아이 카시트를 달아볼 수 있을까요?">' + esc(d.note) + '</textarea></div>' +
        '<div class="field' + (errs.agree ? ' has-err' : '') + '"><label class="check"><input type="checkbox" data-input="agree"' + (d.agree ? ' checked' : '') + '><span><b>[필수]</b> 상담 연락을 위한 개인정보(이름·휴대폰 번호) 수집·이용에 동의합니다. 상담 완료 후 1년 보관 뒤 파기합니다.</span></label><span class="err">' + (errs.agree || '') + '</span></div>' +
        '<label class="check"><input type="checkbox" data-input="mkt"' + (d.mkt ? ' checked' : '') + '><span>[선택] 시승 이벤트·신차 소식 알림을 받겠습니다.</span></label>') +
      '<div class="mt4"><button class="btn btn--primary btn--lg btn--block" type="submit">신청하기</button><p class="small muted mt1" style="text-align:center">신청 후 접수번호가 발급되며, ‘신청 조회’에서 진행 상태를 볼 수 있습니다.</p></div>';
  }
  function bookingSummary() {
    const d = draft;
    const m = model(d.model), b = branch(d.branch);
    return '<h2 class="h3">신청 내용</h2>' + (m ? '<div class="mt2">' + stage(m) + '</div>' : '') +
      '<dl class="mt3"><dt>신청 유형</dt><dd>' + esc(d.type) + '</dd><dt>차종</dt><dd>' + (m ? esc(m.name) + ' <span class="muted small">' + esc(m.segment) + '</span>' : '<span class="muted">선택 전</span>') + '</dd>' +
      '<dt>전시장</dt><dd>' + (b ? esc(b.name) : '<span class="muted">선택 전</span>') + '</dd><dt>희망 일시</dt><dd>' + (d.date ? fmtDate(d.date) : '') + ' ' + (d.time || '<span class="muted">시간 선택 전</span>') + '</dd></dl>' +
      '<div class="notice notice--info mt3">' + I.info + '<span>시승 시 운전면허증을 지참해 주세요. 시승은 약 30분, 정해진 코스로 진행됩니다.</span></div>';
  }
  let errs = {};
  function validate() {
    const d = draft; errs = {};
    if (d.type === '시승' && !d.model) errs.model = '시승할 차종을 골라 주세요.';
    if (!d.branch) errs.branch = '전시장을 선택해 주세요.';
    if (!d.time) errs.time = isSunday(d.date) ? '일요일은 휴무입니다. 다른 날짜를 골라 주세요.' : '희망 시간을 선택해 주세요.';
    if (d.type === '시승' && d.time && bookedSlots(d.branch, d.date).includes(d.time)) errs.time = '방금 다른 고객이 예약한 시간입니다. 다른 시간을 골라 주세요.';
    if (!d.name || d.name.trim().length < 2) errs.name = '이름을 2자 이상 입력해 주세요.';
    const ph = (d.phone || '').replace(/\D/g, '');
    if (!/^01[016789]\d{7,8}$/.test(ph)) errs.phone = '휴대폰 번호를 정확히 입력해 주세요. (예: 01012345678)';
    if (!d.agree) errs.agree = '개인정보 수집·이용에 동의해야 신청할 수 있어요.';
    return Object.keys(errs).length === 0;
  }
  function fmtPhone(p) {
    const n = p.replace(/\D/g, '');
    return n.length === 11 ? n.slice(0, 3) + '-' + n.slice(3, 7) + '-' + n.slice(7) : n.slice(0, 3) + '-' + n.slice(3, 6) + '-' + n.slice(6);
  }
  function submitBooking() {
    if (!validate()) {
      refreshBooking();
      const first = $('.has-err');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const d = draft;
    const now = new Date();
    // 접수번호 = 접수일(MMDD) + 그날 순번
    const day = 'R-' + pad(now.getMonth() + 1) + pad(now.getDate()) + '-';
    const id = day + pad(S.leads.filter((l) => l.id.startsWith(day)).length + 1);
    S.leads.unshift({ id, type: d.type, model: d.model, branch: d.branch, date: d.date, time: d.time, name: d.name.trim(), phone: fmtPhone(d.phone),
      note: d.note.trim(), mkt: d.mkt, status: '접수', assignee: '', memo: '', createdAt: now.toISOString(), source: '홈페이지', fresh: true });
    S.myLeads.unshift(id);
    save();
    draft = null; errs = {};
    toast('신청이 접수됐어요. 접수번호 ' + id);
    go('#/booking/done/' + id);
  }
  function refreshBooking() {
    const f = $('#bookingForm');
    if (!f) return;
    f.innerHTML = bookingFormInner();
    $('#bookingSummary').innerHTML = bookingSummary();
  }

  function vDone(id) {
    // 'latest' 또는 생략 → 이 기기에서 마지막으로 신청한 건
    if (!id || id === 'latest') id = S.myLeads[0];
    const l = S.leads.find((x) => x.id === id);
    if (!l) return vNotFound();
    const m = model(l.model), b = branch(l.branch);
    return '<div class="wrap" style="max-width:640px"><div class="done-hero"><div class="ok-ico">' + I.check.replace('16', '30').replace('16', '30') + '</div>' +
      '<h1 class="h2">신청이 접수되었습니다</h1><p class="muted mt1">' + esc(b.name) + ' 담당 상담사가 확인 후 연락드립니다.</p><span class="receipt-no">' + esc(l.id) + '</span><p class="small muted mt1">접수번호와 이름으로 진행 상태를 조회할 수 있어요.</p></div>' +
      '<div class="card card__body"><dl class="kv"><dt>신청 유형</dt><dd>' + esc(l.type) + '</dd><dt>차종</dt><dd>' + (m ? esc(m.name) : '상담 시 결정') + '</dd><dt>전시장</dt><dd>' + esc(b.name) + '</dd><dt>희망 일시</dt><dd>' + fmtDate(l.date) + ' ' + l.time + '</dd><dt>연락처</dt><dd>' + esc(l.name) + ' · ' + esc(l.phone) + '</dd></dl></div>' +
      '<div class="row mt4" style="justify-content:center"><a class="btn btn--primary" href="#/booking/check?no=' + l.id + '&name=' + encodeURIComponent(l.name) + '">진행 상태 보기</a><a class="btn btn--line" href="#/home">홈으로</a></div>' +
      '<div class="notice mt4">' + I.info + '<span>시연 팁: 상단 ‘본사 관리자로 보기’ 또는 ‘대리점 직원으로 보기’(근무 지점: ' + esc(b.name) + ')로 바꾸면 이 신청이 바로 보입니다.</span></div></div>';
  }

  function statusTimeline(l) {
    if (l.status === '취소') return '<ol class="timeline"><li class="is-done">접수</li><li class="is-cancel">취소됨</li></ol>';
    const steps = ['접수', '연락 완료', '방문 예정', '완료'];
    const idx = steps.indexOf(l.status);
    return '<ol class="timeline">' + steps.map((s, i) => '<li class="' + (i <= idx ? 'is-done' : '') + '">' + s + '</li>').join('') + '</ol>';
  }
  function vCheck(q) {
    // ?mine=1 → 이 기기의 가장 최근 신청을 바로 조회 (시연·QA 링크용)
    const my0 = q.mine ? S.leads.find((l) => l.id === S.myLeads[0]) : null;
    const no = (my0 ? my0.id : q.no || '').trim().toUpperCase();
    const nm = (my0 ? my0.name : q.name || '').trim();
    const searched = !!(no || nm);
    const found = searched ? S.leads.find((l) => l.id === no && l.name === nm) : null;
    // 조회에 성공한 건은 이 기기 내역에 남겨, 다음에 번호 없이도 바로 보이게 한다
    if (found && !S.myLeads.includes(found.id)) { S.myLeads.unshift(found.id); save(); }
    const mine = S.myLeads.map((id) => S.leads.find((l) => l.id === id)).filter(Boolean);
    const ex = S.leads.slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))[0];
    const row = (l) => {
      const m = model(l.model), b = branch(l.branch);
      return '<a class="card hist-row' + (l === found ? ' is-on' : '') + '" href="#/booking/check?no=' + l.id + '&name=' + encodeURIComponent(l.name) + '">' +
        '<div><b>' + esc(l.id) + '</b>' + (l === found ? ' <span class="badge badge--navy">방금 조회</span>' : '') +
        '<span class="small muted">' + esc(l.type) + ' · ' + (m ? esc(m.name) + ' · ' : '') + esc(b ? b.name : '') + ' · ' + fmtDate(l.date) + ' ' + l.time + '</span></div>' + statusBadge(l.status) + '</a>';
    };
    return '<div class="wrap" style="max-width:760px"><div class="crumbs"><a href="#/home">홈</a>/<span>신청 조회</span></div>' +
      '<div class="section--tight"><h1 class="h2">신청 조회</h1><p class="lead">접수번호와 신청자 이름을 입력하세요. 예) ' + esc(ex.id) + ' / ' + esc(ex.name) + '</p>' +
      '<form class="card card__body mt3" id="checkForm"><div class="grid grid-2"><div class="field"><label for="cNo">접수번호</label><input class="input" id="cNo" value="' + esc(no) + '" placeholder="R-월일-순번"></div>' +
      '<div class="field"><label for="cName">이름</label><input class="input" id="cName" value="' + esc(nm) + '" placeholder="신청자 이름"></div></div><button class="btn btn--primary" type="submit">조회하기</button>' +
      '<p class="small muted mt2">접수번호는 ‘R-접수 월일-그날 순번’입니다. 예) 12월 7일 세 번째 신청 → R-1207-03</p></form>' +
      (searched ? (found ? leadStatusCard(found) : '<div class="card mt3">' + emptyBox('일치하는 신청이 없어요', '접수번호와 이름을 다시 확인해 주세요. 대소문자는 구분하지 않습니다.') + '</div>') : '') +
      '<h2 class="h3 mt5">이 기기에서 신청·조회한 내역 <span class="small muted" style="font-weight:400">' + mine.length + '건</span></h2>' +
      (found ? '<p class="small muted mt1">위에서 조회한 ' + esc(found.id) + '을(를) 이 기기 내역에 저장했어요. 다음엔 번호 없이 이 목록에서 바로 열 수 있습니다.</p>' : '') +
      (mine.length ? '<div class="stack mt2">' + mine.map(row).join('') + '</div>'
        : '<div class="card mt2">' + emptyBox('아직 신청 내역이 없어요', '시승·상담을 신청하면 여기에서 바로 진행 상태를 볼 수 있습니다.', '<a class="btn btn--primary btn--sm" href="#/booking">신청하러 가기</a>') + '</div>') +
      '</div></div>';
  }
  function leadStatusCard(l) {
    const m = model(l.model), b = branch(l.branch);
    return '<div class="card card__body mt3"><div class="row between"><div><b>' + esc(l.id) + '</b> <span class="muted small">' + esc(l.type) + '</span></div>' + statusBadge(l.status) + '</div>' +
      '<p class="small muted mt1">' + (m ? esc(m.name) + ' · ' : '') + esc(b ? b.name : '') + ' · ' + fmtDate(l.date) + ' ' + l.time + '</p>' + statusTimeline(l) +
      (l.assignee ? '<p class="small mt3">담당 상담사: <b>' + esc(l.assignee) + '</b></p>' : '<p class="small muted mt3">담당 상담사 배정 중입니다.</p>') + '</div>';
  }

  function vNews(q) {
    const ch = q.ch || '';
    const list = visiblePosts().filter((p) => !ch || p.channel === ch);
    return '<div class="wrap"><div class="crumbs"><a href="#/home">홈</a>/<span>소식</span></div>' +
      '<div class="section--tight"><div class="section__head"><div><h1 class="h2">공식 SNS 소식</h1><p class="lead">공식 채널에 새 글이 올라오면 이곳에 자동으로 모입니다.</p></div><span class="live"><span class="dot"></span>마지막 확인 ' + ago(S.sns.lastSync) + '</span></div>' +
      '<div class="toolbar"><div class="chips">' + [['', '전체'], ['ig', '인스타그램'], ['yt', '유튜브'], ['blog', '블로그']].map(([v, l]) => '<button class="chip' + (ch === v ? ' is-on' : '') + '" data-q="ch" data-v="' + v + '">' + l + '</button>').join('') + '</div></div>' +
      (list.length ? '<div class="feed">' + list.map(postCard).join('') + '</div>' : emptyBox('이 채널에는 아직 표시할 글이 없어요', '채널 연동이 꺼져 있거나 숨김 처리된 글만 있을 수 있어요.')) + '</div></div>';
  }
  function vPost(id) {
    const p = S.posts.find((x) => x.id === id);
    if (!p || !p.visible) return vNotFound();
    const m = model(p.model);
    return '<div class="wrap" style="max-width:760px"><div class="crumbs"><a href="#/home">홈</a>/<a href="#/news">소식</a>/<span>' + esc(p.title) + '</span></div>' +
      '<div class="section--tight"><div class="card post">' + postMedia(p) + '<div class="card__body"><div class="row small muted">' + chIco(p.channel) + CH_NAME[p.channel] + ' · ' + ago(p.at) + ' · ' + I.heart + ' ' + p.likes.toLocaleString() + '</div>' +
      '<h1 class="h2 mt2">' + esc(p.title) + '</h1><p class="mt2">' + esc(p.text) + '</p>' +
      '<div class="notice notice--info mt4">' + I.info + '<span>실제 홈페이지에서는 이 자리에서 원본 게시물(사진·영상)이 그대로 열리고, ‘원문 보기’로 해당 SNS로 이동합니다.</span></div>' +
      (m ? '<div class="row mt4"><a class="btn btn--primary" href="#/models/' + m.id + '">' + esc(m.name) + ' 자세히 보기</a><a class="btn btn--line" href="#/booking?model=' + m.id + '">이 차 시승 신청</a></div>' : '') + '</div></div></div></div>';
  }

  function vNotFound() {
    return '<div class="wrap">' + emptyBox('찾는 화면이 없어요', '주소가 바뀌었거나 비공개로 전환된 항목일 수 있어요.', '<a class="btn btn--primary btn--sm" href="' + (role === 'customer' ? '#/home' : '#/admin') + '">처음으로</a>') + '</div>';
  }
  function emptyBox(t, d, extra) {
    return '<div class="empty">' + I.inbox + '<b>' + esc(t) + '</b><p class="small">' + esc(d) + '</p>' + (extra ? '<div class="mt2">' + extra + '</div>' : '') + '</div>';
  }

  /* ───────── 관리자 화면 ───────── */
  const STATUS_CLS = { '접수': 'badge--warn', '연락 완료': 'badge--info', '방문 예정': 'badge--navy', '완료': 'badge--ok', '취소': 'badge--danger' };
  const STATUS_COLOR = { '접수': '#d9a441', '연락 완료': '#5b8bd0', '방문 예정': '#1e3f6b', '완료': '#2f7a55', '취소': '#c9604f' };
  function statusBadge(s) { return '<span class="badge ' + STATUS_CLS[s] + '"><span class="dot"></span>' + s + '</span>'; }
  function scopedLeads() { return role === 'staff' ? S.leads.filter((l) => l.branch === staffBranch) : S.leads; }

  function vDash() {
    const leads = scopedLeads();
    const today = ymd(new Date());
    const todayNew = leads.filter((l) => ymd(new Date(l.createdAt)) === today).length;
    const waitList = leads.filter((l) => l.status === '접수');
    const waiting = waitList.length;
    const waitOld = waitList.filter((l) => ymd(new Date(l.createdAt)) !== today).length;
    const week = ymd(addDays(7));
    const upcoming = leads.filter((l) => l.type === '시승' && l.status !== '취소' && l.status !== '완료' && l.date >= today && l.date <= week);
    const handled = leads.filter((l) => l.status !== '접수').length;
    const rate = leads.length ? Math.round(handled / leads.length * 100) : 0;
    const title = role === 'staff' ? esc(branch(staffBranch).name) + ' — 오늘 할 일' : '대시보드';
    const groups = role === 'staff' ? [branch(staffBranch)] : S.branches.filter((b) => S.leads.some((l) => l.branch === b.id));
    const max = Math.max(1, ...groups.map((b) => leads.filter((l) => l.branch === b.id).length));
    return '<div class="wrap"><div class="admin-head"><div><h1>' + title + '</h1><p class="muted small">홈페이지로 들어온 시승·상담 신청을 한눈에 봅니다.</p></div><a class="btn btn--primary btn--sm" href="#/admin/leads?status=접수">연락 대기 ' + waiting + '건 처리하기</a></div>' +
      '<div class="kpis"><div class="card kpi"><span>오늘(0시 이후) 접수</span><b>' + todayNew + '</b><small>건 · 목록의 ‘오늘’·‘분 전’ 표시 건</small></div><div class="card kpi"><span>연락 대기 (상태 ‘접수’)</span><b style="color:var(--warn)">' + waiting + '</b><small>건 · 오늘 접수 ' + (waiting - waitOld) + ' + 이전 미처리 ' + waitOld + '</small></div>' +
      '<div class="card kpi"><span>7일 내 시승 예정</span><b>' + upcoming.length + '</b><small>건</small></div><div class="card kpi"><span>연락 처리율</span><b>' + rate + '%</b><small>전체 ' + leads.length + '건 중 ' + handled + '건</small></div></div>' +
      '<div class="grid grid-2 mt3" style="align-items:start"><div class="card card__body"><h2 class="h3">' + (role === 'staff' ? '상태별 신청' : '전시장별 신청 현황') + '</h2><div class="bars mt3">' +
      groups.map((b) => { const ls = leads.filter((l) => l.branch === b.id); return '<div class="bar"><span>' + esc(b.name.replace(' 전시장', '').replace(' 대리점', '')) + '</span><div class="bar__track" style="width:' + Math.max(8, ls.length / max * 100) + '%">' +
        STATUSES.map((s) => { const c = ls.filter((l) => l.status === s).length; return c ? '<span class="bar__fill" style="flex:' + c + ';background:' + STATUS_COLOR[s] + '" title="' + s + ' ' + c + '건"></span>' : ''; }).join('') + '</div><b>' + ls.length + '</b></div>'; }).join('') +
      '</div><div class="legend">' + STATUSES.map((s) => '<span><i style="background:' + STATUS_COLOR[s] + '"></i>' + s + '</span>').join('') + '</div></div>' +
      '<div class="card card__body"><div class="row between"><h2 class="h3">다가오는 시승</h2><a class="small" style="color:var(--primary)" href="#/admin/leads">전체 →</a></div>' +
      (upcoming.length ? '<table class="table table--cards mt2"><thead><tr><th>일시</th><th>고객</th><th>차종</th><th>상태</th></tr></thead><tbody>' +
        upcoming.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6).map((l) => '<tr class="is-link" data-href="#/admin/leads/' + l.id + '"><td data-th="일시">' + fmtDate(l.date) + ' ' + l.time + '</td><td data-th="고객">' + esc(l.name) + '</td><td data-th="차종">' + esc((model(l.model) || {}).name || '-') + '</td><td data-th="상태">' + statusBadge(l.status) + '</td></tr>').join('') + '</tbody></table>'
        : emptyBox('7일 내 예정된 시승이 없어요', '새 신청이 들어오면 여기에 표시됩니다.')) + '</div></div>' +
      '<div class="card card__body mt3"><div class="row between"><h2 class="h3">최근 들어온 신청</h2><a class="small" style="color:var(--primary)" href="#/admin/leads">신청 관리 →</a></div>' + leadsTable(leads.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)) + '</div></div>';
  }

  function leadsTable(list) {
    if (!list.length) return emptyBox('조건에 맞는 신청이 없어요', '필터를 바꾸거나 고객 화면에서 새로 신청해 보세요.');
    return '<table class="table table--cards mt2"><thead><tr><th>접수번호</th><th>접수</th><th>유형</th><th>고객</th><th>차종</th>' + (role === 'staff' ? '' : '<th>전시장</th>') + '<th>희망 일시</th><th>담당</th><th>상태</th></tr></thead><tbody>' +
      list.map((l) => '<tr class="is-link" data-href="#/admin/leads/' + l.id + '"><td data-th="접수번호"><a class="link" href="#/admin/leads/' + l.id + '">' + esc(l.id) + '</a>' + (l.fresh ? ' <span class="badge badge--new">신규</span>' : '') + '</td><td data-th="접수" class="nowrap">' + when(l.createdAt) + '</td><td data-th="유형">' + esc(l.type) + '</td><td data-th="고객">' + esc(l.name) + '</td><td data-th="차종">' + esc((model(l.model) || {}).name || '미정') + '</td>' +
        (role === 'staff' ? '' : '<td data-th="전시장">' + esc((branch(l.branch) || {}).name || '-') + '</td>') + '<td data-th="희망 일시" class="nowrap">' + fmtDate(l.date) + ' ' + l.time + '</td><td data-th="담당">' + (l.assignee ? esc(l.assignee) : '<span class="muted">미배정</span>') + '</td><td data-th="상태">' + statusBadge(l.status) + '</td></tr>').join('') + '</tbody></table>';
  }

  function vLeads(q) {
    const st = q.status || '', ty = q.type || '', br = role === 'staff' ? staffBranch : (q.br || ''), kw = (q.q || '').trim();
    const base = scopedLeads();
    const list = base.filter((l) => (!st || l.status === st) && (!ty || l.type === ty) && (!br || l.branch === br) &&
      (!kw || (l.id + l.name + l.phone + ((model(l.model) || {}).name || '')).toLowerCase().includes(kw.toLowerCase())))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return '<div class="wrap"><div class="admin-head"><div><h1>' + (role === 'staff' ? esc(branch(staffBranch).name) + ' 신청' : '신청 관리') + '</h1><p class="muted small">고객이 홈페이지에서 남긴 신청입니다. 눌러서 연락 결과를 기록하세요.</p></div>' +
      '<button class="btn btn--line btn--sm" id="csvBtn">목록 내려받기(CSV)</button></div>' +
      '<div class="card card__body"><div class="toolbar"><div class="chips">' + [''].concat(STATUSES).map((s) => { const c = base.filter((l) => !s || l.status === s).length; return '<button class="chip' + (st === s ? ' is-on' : '') + '" data-q="status" data-v="' + s + '">' + (s || '전체') + ' <small>' + c + '</small></button>'; }).join('') + '</div></div>' +
      '<div class="toolbar"><div class="searchbox">' + I.search + '<input class="input" id="leadKw" placeholder="이름·접수번호·차종 검색" value="' + esc(kw) + '"></div>' +
      '<select class="input" data-qsel="type" style="width:auto"><option value="">유형 전체</option>' + TYPES.map((t) => '<option' + (t.id === ty ? ' selected' : '') + '>' + t.id + '</option>').join('') + '</select>' +
      (role === 'staff' ? '' : '<select class="input" data-qsel="br" style="width:auto"><option value="">전시장 전체</option>' + S.branches.map((b) => '<option value="' + b.id + '"' + (b.id === br ? ' selected' : '') + '>' + esc(b.name) + '</option>').join('') + '</select>') +
      '<span class="small muted">' + list.length + '건</span></div>' +
      '<div class="table-card">' + leadsTable(list) + '</div></div></div>';
  }

  function vLead(id) {
    // '@latest' → 가장 최근에 들어온 신청 (접수번호가 날짜에 따라 바뀌므로 시연 링크용 별칭)
    if (id === '@latest') { const s = scopedLeads().slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0]; id = s ? s.id : ''; }
    const l = S.leads.find((x) => x.id === id);
    if (!l || (role === 'staff' && l.branch !== staffBranch)) return vNotFound();
    vLead.cur = l.id;
    if (l.fresh) { l.fresh = false; save(); }
    const m = model(l.model), b = branch(l.branch);
    return '<div class="wrap" style="max-width:900px"><div class="crumbs"><a href="#/admin">대시보드</a>/<a href="#/admin/leads">신청 관리</a>/<span>' + esc(l.id) + '</span></div>' +
      '<div class="admin-head"><div><h1>' + esc(l.name) + ' 고객 · ' + esc(l.type) + '</h1><p class="muted small">' + esc(l.id) + ' · ' + when(l.createdAt) + ' 접수 · 유입: ' + esc(l.source) + '</p></div>' + statusBadge(l.status) + '</div>' +
      '<div class="grid grid-2" style="align-items:start"><div class="card card__body"><h2 class="h3">신청 내용</h2><dl class="kv mt3"><dt>연락처</dt><dd><b>' + esc(l.phone) + '</b></dd><dt>차종</dt><dd>' + (m ? esc(m.name) + ' <span class="muted small">' + esc(m.segment) + '</span>' : '미정') + '</dd>' +
      '<dt>전시장</dt><dd>' + esc(b.name) + '</dd><dt>희망 일시</dt><dd>' + fmtDate(l.date) + ' ' + l.time + '</dd><dt>고객 메모</dt><dd>' + (l.note ? esc(l.note) : '<span class="muted">없음</span>') + '</dd><dt>알림 수신</dt><dd>' + (l.mkt ? '동의' : '미동의') + '</dd></dl>' +
      (m ? '<div class="mt3">' + stage(m) + '</div>' : '') + '</div>' +
      '<form class="card card__body" id="leadForm"><h2 class="h3">처리 기록</h2><div class="field mt3"><span class="label">진행 상태</span><div class="status-btns">' + STATUSES.map((s) => '<button type="button" class="chip' + (l.status === s ? ' is-on' : '') + '" data-status="' + s + '">' + s + '</button>').join('') + '</div><span class="hint">상태를 바꾸면 고객의 ‘신청 조회’ 화면에도 바로 반영됩니다.</span></div>' +
      '<div class="field"><label for="lAssign">담당 상담사</label><select class="input" id="lAssign"><option value="">미배정</option>' + b.staff.map((s) => '<option' + (s === l.assignee ? ' selected' : '') + '>' + esc(s) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label for="lTime">확정 일시 조정</label><div class="row" style="flex-wrap:nowrap"><input class="input" type="date" id="lDate" value="' + l.date + '"><select class="input" id="lTime" style="max-width:120px">' + SLOTS.map((s) => '<option' + (s === l.time ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div></div>' +
      '<div class="field"><label for="lMemo">상담 메모 (내부용)</label><textarea class="input" id="lMemo" placeholder="통화 결과, 고객 관심 트림 등">' + esc(l.memo) + '</textarea></div>' +
      '<div class="row between"><a class="btn btn--ghost btn--sm" href="#/admin/leads">목록으로</a><button class="btn btn--primary" type="submit">저장</button></div></form></div></div>';
  }

  function vAdminBranches() {
    return '<div class="wrap"><div class="admin-head"><div><h1>대리점 관리</h1><p class="muted small">여기서 바꾼 정보가 고객용 ‘전시장 찾기’에 바로 반영됩니다.</p></div><button class="btn btn--primary btn--sm" id="addBranch">' + I.plus + '전시장 추가</button></div>' +
      '<div class="card card__body table-card"><table class="table table--cards"><thead><tr><th>이름</th><th>지역</th><th>시승차</th><th>상담사</th><th>이번 주 신청</th><th>홈페이지 공개</th><th></th></tr></thead><tbody>' +
      S.branches.map((b) => { const c = S.leads.filter((l) => l.branch === b.id && l.status !== '취소').length; return '<tr><td data-th="이름"><b>' + esc(b.name) + '</b><div class="small muted">' + esc(b.kind) + '</div></td><td data-th="지역">' + esc(b.area) + '</td><td data-th="시승차">' + b.testDrive.length + '종</td><td data-th="상담사">' + b.staff.length + '명</td><td data-th="이번 주 신청">' + c + '건</td>' +
        '<td data-th="홈페이지 공개"><label class="switch"><input type="checkbox" data-vis="' + b.id + '"' + (b.visible ? ' checked' : '') + '><span class="switch__track"></span><span class="small">' + (b.visible ? '공개' : '비공개') + '</span></label></td>' +
        '<td data-th=""><button class="btn btn--line btn--sm" data-edit="' + b.id + '">' + I.edit + '수정</button></td></tr>'; }).join('') + '</tbody></table></div></div>';
  }
  function branchModal(b) {
    const isNew = !b;
    b = b || { id: '', name: '', kind: '전시장', region: '서울', area: '', hours: '평일 09:00–19:00 · 토 10:00–17:00 · 일 휴무', services: ['시승', '구매 상담'], testDrive: [], parking: '', staff: [], visible: true, intro: '' };
    const svc = ['시승', '구매 상담', '출고 센터', '법인 상담', '전기차 상담'];
    openModal(isNew ? '전시장 추가' : b.name + ' 수정',
      '<form id="branchForm" novalidate><div class="grid grid-2"><div class="field"><label>이름<span class="req">*</span></label><input class="input" name="name" value="' + esc(b.name) + '" placeholder="예) 일산 전시장"><span class="err">이름을 입력해 주세요.</span></div>' +
      '<div class="field"><label>구분</label><select class="input" name="kind">' + ['플래그십 전시장', '전시장', '대리점'].map((k) => '<option' + (k === b.kind ? ' selected' : '') + '>' + k + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>지역</label><select class="input" name="region">' + REGIONS.map((r) => '<option' + (r === b.region ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>위치 표기<span class="req">*</span></label><input class="input" name="area" value="' + esc(b.area) + '" placeholder="예) 경기 고양시 일대"><span class="err">위치를 입력해 주세요.</span></div></div>' +
      '<div class="field"><label>운영 시간</label><input class="input" name="hours" value="' + esc(b.hours) + '"></div>' +
      '<div class="field"><label>소개 문구</label><textarea class="input" name="intro" style="min-height:70px">' + esc(b.intro) + '</textarea></div>' +
      '<div class="field"><span class="label">제공 서비스</span><div class="chips">' + svc.map((s) => '<label class="check" style="margin-right:10px"><input type="checkbox" name="svc" value="' + s + '"' + (b.services.includes(s) ? ' checked' : '') + '>' + s + '</label>').join('') + '</div></div>' +
      '<div class="field"><span class="label">보유 시승차</span><div class="chips">' + S.models.map((m) => '<label class="check" style="margin-right:10px"><input type="checkbox" name="td" value="' + m.id + '"' + (b.testDrive.includes(m.id) ? ' checked' : '') + '>' + esc(m.name) + '</label>').join('') + '</div></div>' +
      '<div class="field"><label>상담사 (쉼표로 구분)</label><input class="input" name="staff" value="' + esc(b.staff.join(', ')) + '" placeholder="예) 김하늘, 이준호"></div>' +
      '<label class="check"><input type="checkbox" name="visible"' + (b.visible ? ' checked' : '') + '>홈페이지에 공개</label></form>',
      '<button class="btn btn--ghost" data-close>취소</button><button class="btn btn--primary" id="branchSave">저장</button>');
    $('#branchSave').onclick = () => {
      const f = $('#branchForm');
      const val = (n) => f.elements[n].value.trim();
      let ok = true;
      ['name', 'area'].forEach((n) => { const fld = f.elements[n].closest('.field'); const bad = !val(n); fld.classList.toggle('has-err', bad); if (bad) ok = false; });
      if (!ok) return;
      const data = {
        name: val('name'), kind: val('kind'), region: val('region'), area: val('area'), hours: val('hours'), intro: val('intro') || val('name') + '입니다.',
        services: $$('input[name=svc]:checked', f).map((i) => i.value), testDrive: $$('input[name=td]:checked', f).map((i) => i.value),
        staff: val('staff').split(',').map((s) => s.trim()).filter(Boolean), visible: f.elements.visible.checked,
      };
      if (isNew) {
        const anchor = S.branches.find((x) => x.region === data.region) || S.branches[0];
        S.branches.push(Object.assign({ id: 'b' + Date.now().toString(36), parking: '구축 시 입력', x: anchor.x + 8, y: anchor.y + 6 }, data));
      } else {
        Object.assign(branch(b.id), data);
      }
      save(); closeModal(); render();
      toast(isNew ? '전시장을 추가했어요. 고객 화면 ‘전시장 찾기’에 바로 보입니다.' : '전시장 정보를 저장했어요.');
    };
  }

  function vAdminSns() {
    const sns = S.sns;
    const sorted = S.posts.slice().sort((a, b) => new Date(b.at) - new Date(a.at));
    return '<div class="wrap"><div class="admin-head"><div><h1>SNS 연동</h1><p class="muted small">공식 SNS에 글을 올리면 홈페이지 ‘소식’에 자동으로 표시됩니다. 따로 홈페이지에 다시 올릴 필요가 없어요.</p></div>' +
      '<button class="btn btn--primary btn--sm" id="syncBtn">' + I.sync + '지금 새 글 확인</button></div>' +
      '<div class="grid grid-2" style="align-items:start"><div class="card card__body"><h2 class="h3">연결된 채널</h2>' +
      Object.entries(sns.channels).map(([k, c]) => '<div class="ch-row">' + chIco(k, 16) + '<div class="ch-row__name"><b>' + c.name + '</b><small>' + (c.connected ? '공식 계정 연결됨 · 새 글 자동 수집' : '연결 해제됨 · 홈페이지에 표시 안 함') + '</small></div>' +
        '<label class="switch"><input type="checkbox" data-ch="' + k + '"' + (c.connected ? ' checked' : '') + '><span class="switch__track"></span></label></div>').join('') + '</div>' +
      '<div class="card card__body"><h2 class="h3">표시 규칙</h2><div class="ch-row"><div class="ch-row__name"><b>새 글 바로 게시</b><small>끄면 새 글이 ‘검토 대기’로 들어오고, 관리자가 노출을 켜야 보입니다.</small></div><label class="switch"><input type="checkbox" id="autoPub"' + (sns.autoPublish ? ' checked' : '') + '><span class="switch__track"></span></label></div>' +
      '<div class="ch-row"><div class="ch-row__name"><b>홈 화면에 보여줄 개수</b><small>최신순, 상단 고정 글이 먼저</small></div><select class="input" id="showN" style="width:auto">' + [3, 6, 9].map((n) => '<option' + (n === sns.showOnHome ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div>' +
      '<p class="small muted mt2">마지막 확인: ' + ago(sns.lastSync) + ' · 대기 중인 새 글(시연용) ' + S.snsQueue.length + '건</p>' +
      '<div class="notice notice--info mt2">' + I.info + '<span>실제 구축 시에는 각 SNS가 제공하는 공식 연동 기능으로 10분마다 자동 확인합니다. 이 시안에서는 ‘지금 새 글 확인’ 버튼으로 그 동작을 재현합니다.</span></div></div></div>' +
      '<div class="card card__body mt3"><div class="row between"><h2 class="h3">가져온 게시물 ' + S.posts.length + '건</h2><a class="small" style="color:var(--primary)" href="#/home?role=customer">홈에서 확인 →</a></div>' +
      (sorted.length ? '<table class="table table--cards mt2"><thead><tr><th>채널</th><th>제목</th><th>게시</th><th>상단 고정</th><th>홈페이지 노출</th></tr></thead><tbody>' +
        sorted.map((p) => '<tr><td data-th="채널"><span class="row" style="gap:6px;flex-wrap:nowrap">' + chIco(p.channel) + CH_NAME[p.channel] + '</span></td><td data-th="제목"><b>' + esc(p.title) + '</b>' + (p.fresh ? ' <span class="badge badge--new">새 글</span>' : '') + (!p.visible ? ' <span class="badge badge--warn">검토 대기</span>' : '') + '</td><td data-th="게시" class="nowrap">' + ago(p.at) + '</td>' +
          '<td data-th="상단 고정"><label class="switch"><input type="checkbox" data-pin-post="' + p.id + '"' + (p.pinned ? ' checked' : '') + '><span class="switch__track"></span></label></td>' +
          '<td data-th="홈페이지 노출"><label class="switch"><input type="checkbox" data-vis-post="' + p.id + '"' + (p.visible ? ' checked' : '') + '><span class="switch__track"></span></label></td></tr>').join('') + '</tbody></table>'
        : emptyBox('가져온 게시물이 없어요', '‘지금 새 글 확인’을 눌러 보세요.')) + '</div></div>';
  }
  function syncSns() {
    const connected = (p) => S.sns.channels[p.channel].connected;
    const take = S.snsQueue.filter(connected).slice(0, 2);
    S.sns.lastSync = new Date().toISOString();
    S.posts.forEach((p) => { p.fresh = false; });
    if (!take.length) { save(); render(); toast('새로 올라온 글이 없어요. (마지막 확인 시각 갱신)'); return; }
    take.forEach((t, i) => {
      S.snsQueue = S.snsQueue.filter((x) => x.id !== t.id);
      S.posts.push(Object.assign({}, t, { id: 'p' + Date.now().toString(36) + i, photo: t.id, at: new Date(Date.now() - i * 60000).toISOString(), likes: 0, visible: S.sns.autoPublish, pinned: false, fresh: true }));
    });
    save(); render();
    toast('새 글 ' + take.length + '건을 가져왔어요. ' + (S.sns.autoPublish ? '홈페이지에 바로 표시됩니다.' : '검토 후 노출을 켜 주세요.'));
  }

  function downloadCsv() {
    const rows = [['접수번호', '접수일시', '유형', '고객', '연락처', '차종', '전시장', '희망일', '시간', '담당', '상태', '메모']];
    scopedLeads().forEach((l) => rows.push([l.id, new Date(l.createdAt).toLocaleString('ko-KR'), l.type, l.name, l.phone, (model(l.model) || {}).name || '', (branch(l.branch) || {}).name || '', l.date, l.time, l.assignee, l.status, l.memo]));
    const csv = '﻿' + rows.map((r) => r.map((c) => '"' + String(c || '').replace(/"/g, '""') + '"').join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = '시승상담신청_' + ymd(new Date()) + '.csv';
    a.click();
    toast('신청 목록을 내려받았어요.');
  }

  /* ───────── 이벤트 바인딩 ───────── */
  let refocus = null;
  function setQuery(k, v) {
    const { parts, q } = parseHash();
    if (v) q[k] = v; else delete q[k];
    delete q.role;
    const qs = Object.entries(q).map(([a, b]) => encodeURIComponent(a) + '=' + encodeURIComponent(b)).join('&');
    go('#/' + parts.join('/') + (qs ? '?' + qs : ''));
  }

  function bind(parts, q) {
    $$('[data-q]').forEach((b) => b.addEventListener('click', () => setQuery(b.dataset.q, b.dataset.v)));
    $$('[data-qsel]').forEach((s) => s.addEventListener('change', () => setQuery(s.dataset.qsel, s.value)));
    $$('tr[data-href]').forEach((tr) => tr.addEventListener('click', (e) => { if (!e.target.closest('a,button,input,label')) go(tr.dataset.href); }));

    const finder = $('#finder');
    if (finder) finder.addEventListener('submit', (e) => {
      e.preventDefault();
      const r = $('#fRegion').value, m = $('#fModel').value;
      go('#/branches' + ((r || m) ? '?' + [r && 'region=' + encodeURIComponent(r), m && 'model=' + m].filter(Boolean).join('&') : ''));
    });

    // 대리점 검색 · 지도 핀
    const kw = $('#branchKw');
    if (kw) {
      let t;
      kw.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { refocus = 'branchKw'; setQuery('q', kw.value.trim()); }, 350); });
    }
    $$('[data-pin]').forEach((g) => {
      const act = () => {
        if (parts[1]) return;
        $$('.map__pin').forEach((x) => x.classList.remove('is-on'));
        $$('.branch-card').forEach((x) => x.classList.toggle('is-on', x.dataset.branch === g.dataset.pin));
        g.classList.add('is-on');
        const card = $('.branch-card[data-branch="' + g.dataset.pin + '"]');
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      };
      g.addEventListener('click', act);
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
    });
    $$('.branch-card[data-branch]').forEach((c) => c.addEventListener('mouseenter', () => {
      $$('.map__pin').forEach((x) => x.classList.toggle('is-on', x.dataset.pin === c.dataset.branch));
    }));

    // 차량 색상 바꾸기
    $$('[data-color]').forEach((sw) => sw.addEventListener('click', () => {
      const m = model(parts[1]);
      $('#modelStage').innerHTML = carVisual(m, sw.dataset.color);
      $$('[data-color]').forEach((x) => x.classList.toggle('is-on', x === sw));
    }));

    // 신청 폼
    const bf = $('#bookingForm');
    if (bf) {
      bf.addEventListener('click', (e) => {
        const b = e.target.closest('[data-set]');
        if (!b || b.disabled) return;
        const k = b.dataset.set, v = b.dataset.v;
        draft[k] = (k === 'model' && draft.model === v && draft.type !== '시승') ? '' : v;
        if (k === 'model' || k === 'type') {
          const br = branch(draft.branch);
          if (br && draft.type === '시승' && draft.model && !br.testDrive.includes(draft.model)) { draft.branch = ''; draft.time = ''; toast('선택한 전시장에는 이 차의 시승차가 없어 전시장을 다시 골라 주세요.'); }
        }
        if (k === 'type' && v === '시승' && draft.time && bookedSlots(draft.branch, draft.date).includes(draft.time)) draft.time = '';
        delete errs[k];
        refreshBooking();
      });
      bf.addEventListener('change', (e) => {
        const el = e.target.closest('[data-input]');
        if (!el) return;
        const k = el.dataset.input;
        draft[k] = el.type === 'checkbox' ? el.checked : el.value;
        if (k === 'branch' || k === 'date') draft.time = '';
        delete errs[k];
        if (k === 'branch' || k === 'date' || k === 'agree') refreshBooking();
        else $('#bookingSummary').innerHTML = bookingSummary();
      });
      bf.addEventListener('input', (e) => {
        const el = e.target.closest('[data-input]');
        if (el && el.type !== 'checkbox' && el.type !== 'date' && el.tagName !== 'SELECT') draft[el.dataset.input] = el.value;
      });
      bf.addEventListener('submit', (e) => { e.preventDefault(); submitBooking(); });
    }

    const cf = $('#checkForm');
    if (cf) cf.addEventListener('submit', (e) => {
      e.preventDefault();
      go('#/booking/check?no=' + encodeURIComponent($('#cNo').value.trim().toUpperCase()) + '&name=' + encodeURIComponent($('#cName').value.trim()));
    });

    // 관리자 — 신청 상세
    const lf = $('#leadForm');
    if (lf) {
      const l = S.leads.find((x) => x.id === vLead.cur);
      let st = l.status;
      $$('[data-status]', lf).forEach((b) => b.addEventListener('click', () => {
        st = b.dataset.status;
        $$('[data-status]', lf).forEach((x) => x.classList.toggle('is-on', x === b));
      }));
      lf.addEventListener('submit', (e) => {
        e.preventDefault();
        const nd = $('#lDate').value, nt = $('#lTime').value;
        if (l.type === '시승' && st !== '취소' && (nd !== l.date || nt !== l.time) && bookedSlots(l.branch, nd, l.id).includes(nt)) {
          toast('그 시간에는 이미 다른 시승이 있어요. 다른 시간을 골라 주세요.');
          return;
        }
        const changed = st !== l.status;
        Object.assign(l, { status: st, assignee: $('#lAssign').value, date: nd, time: nt, memo: $('#lMemo').value.trim() });
        if (st !== '접수' && !l.assignee && role === 'staff') l.assignee = branch(l.branch).staff[0];
        save(); render();
        toast(changed ? '상태를 ‘' + st + '’(으)로 바꿨어요. 고객 조회 화면에도 반영됩니다.' : '처리 기록을 저장했어요.');
      });
    }
    const csv = $('#csvBtn');
    if (csv) csv.addEventListener('click', downloadCsv);
    const lk = $('#leadKw');
    if (lk) {
      let t;
      lk.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { refocus = 'leadKw'; setQuery('q', lk.value.trim()); }, 350); });
    }
    if (refocus) {
      const k = document.getElementById(refocus);
      refocus = null;
      if (k) { k.focus(); k.setSelectionRange(k.value.length, k.value.length); }
    }

    // 관리자 — 대리점
    $$('[data-vis]').forEach((cb) => cb.addEventListener('change', () => {
      const b = branch(cb.dataset.vis); b.visible = cb.checked; save(); render();
      toast(b.name + (b.visible ? '을(를) 홈페이지에 공개했어요.' : '을(를) 홈페이지에서 숨겼어요.'));
    }));
    $$('[data-edit]').forEach((btn) => btn.addEventListener('click', () => branchModal(branch(btn.dataset.edit))));
    const ab = $('#addBranch');
    if (ab) ab.addEventListener('click', () => branchModal(null));

    // 관리자 — SNS
    const sb = $('#syncBtn');
    if (sb) sb.addEventListener('click', syncSns);
    $$('[data-ch]').forEach((cb) => cb.addEventListener('change', () => {
      const c = S.sns.channels[cb.dataset.ch]; c.connected = cb.checked; save(); render();
      toast(c.name + (c.connected ? ' 연결을 켰어요.' : ' 연결을 껐어요. 해당 글이 홈페이지에서 빠집니다.'));
    }));
    const ap = $('#autoPub');
    if (ap) ap.addEventListener('change', () => { S.sns.autoPublish = ap.checked; save(); toast(ap.checked ? '새 글을 바로 게시합니다.' : '새 글은 검토 후 게시합니다.'); });
    const sn = $('#showN');
    if (sn) sn.addEventListener('change', () => { S.sns.showOnHome = +sn.value; save(); toast('홈 화면에 ' + sn.value + '개를 보여줍니다.'); });
    $$('[data-vis-post]').forEach((cb) => cb.addEventListener('change', () => {
      const p = S.posts.find((x) => x.id === cb.dataset.visPost); p.visible = cb.checked; save(); render();
      toast(p.visible ? '홈페이지에 노출했어요.' : '홈페이지에서 숨겼어요.');
    }));
    $$('[data-pin-post]').forEach((cb) => cb.addEventListener('change', () => {
      const p = S.posts.find((x) => x.id === cb.dataset.pinPost); p.pinned = cb.checked; save(); render();
      toast(p.pinned ? '상단에 고정했어요.' : '상단 고정을 풀었어요.');
    }));

    const ss = $('#staffSel');
    if (ss) ss.addEventListener('change', () => { staffBranch = ss.value; localStorage.setItem(STAFF_KEY, staffBranch); if (parts[2]) go('#/admin/leads'); else render(); toast(branch(staffBranch).name + ' 직원 화면으로 바꿨어요.'); });
  }

  /* ───────── 전역 버튼 ───────── */
  document.getElementById('roleTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-role]');
    if (!b) return;
    const r = b.dataset.role;
    setRole(r);
    const target = r === 'customer' ? '#/home' : '#/admin?role=' + r;
    if (location.hash === target) render(); else go(target);
  });
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (!confirm('모든 변경을 지우고 처음 시드 데이터로 되돌릴까요?')) return;
    reset(); draft = null; errs = {};
    render();
    toast('데모를 처음 상태로 되돌렸어요.');
  });

  if (!location.hash) location.replace('#/home');
  render();
})();
