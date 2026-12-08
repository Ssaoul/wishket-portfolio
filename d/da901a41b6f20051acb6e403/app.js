/* 쉬운폰 — 정적 프로토타입. 해시 라우팅 + localStorage. 외부 요청 없음. */
(function () {
  'use strict';

  var KEY = 'easyphone.demo';
  var app = document.getElementById('app');
  var timers = [];

  /* ───────── 상태 ───────── */
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function freshState() {
    var s = clone(window.SEED);
    s.release = clone(window.RELEASE);
    return s;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && s.version === window.SEED.version) return s;
      }
    } catch (e) { /* 손상 시 시드로 */ }
    return freshState();
  }
  var state = load();
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  save();

  function contactById(id) { return state.contacts.filter(function (c) { return c.id === id; })[0]; }
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function nowIso() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':00';
  }
  function fmtWhen(iso) {
    var d = new Date(iso);
    var days = ['일', '월', '화', '수', '목', '금', '토'];
    var h = d.getHours(), m = d.getMinutes();
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일(' + days[d.getDay()] + ') ' + (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m;
  }
  function addLog(entry) {
    entry.id = uid('l'); entry.at = nowIso();
    state.logs.unshift(entry);
    if (state.logs.length > 200) state.logs.length = 200;
    save();
  }

  /* ───────── 토스트 ───────── */
  var toastEl = document.getElementById('toast'), toastT;
  function toast(msg) {
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2400);
  }

  /* ───────── 아이콘 ───────── */
  function svg(d, extra) { return '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + d + '</svg>'; }
  var I = {
    call: svg('<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>'),
    video: svg('<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/>'),
    kakao: svg('<path d="M12 4c5 0 9 3.1 9 7s-4 7-9 7c-.9 0-1.8-.1-2.6-.3L5 20l1.2-3.6C4.2 15.1 3 13.2 3 11c0-3.9 4-7 9-7z"/>'),
    photo: svg('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>'),
    music: svg('<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>'),
    mic: svg('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8"/>'),
    back: svg('<path d="M15 18l-6-6 6-6"/>'),
    home: svg('<path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/>'),
    users: svg('<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M22 20c0-2.8-1.8-5-4.5-5.7"/>'),
    sliders: svg('<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>'),
    list: svg('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    flag: svg('<path d="M4 21V4h12l-2 4 2 4H4"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    edit: svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>'),
    trash: svg('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    check: svg('<path d="m5 12 5 5 9-10"/>'),
    x: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
    star: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
    starFill: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill="currentColor"/>'),
    up: svg('<path d="m6 15 6-6 6 6"/>'),
    down: svg('<path d="m6 9 6 6 6-6"/>'),
    play: svg('<path d="M7 4v16l13-8z" fill="currentColor"/>'),
    pause: svg('<path d="M7 4h4v16H7zM13 4h4v16h-4z" fill="currentColor"/>'),
    next: svg('<path d="M5 4v16l10-8zM18 4v16"/>'),
    prev: svg('<path d="M19 4v16L9 12zM6 4v16"/>'),
    endcall: svg('<path d="M3 15c5-5 13-5 18 0l-2 3-4-1v-3a10 10 0 0 0-6 0v3l-4 1z" fill="currentColor"/>'),
    search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'),
    inbox: svg('<path d="M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z"/>'),
    arrow: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    phone: svg('<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'),
    info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    volume: svg('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>'),
    flip: svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><path d="M9 13a3 3 0 0 1 5.2-2M15 13a3 3 0 0 1-5.2 2M14 9.5v1.7h-1.7M10 16.5v-1.7h1.7"/>')
  };
  var TILE_ICON = { call: I.call, video: I.video, kakao: I.kakao, photo: I.photo, music: I.music };
  var TILE_ROUTE = { call: '#/senior/contacts?type=call', video: '#/senior/contacts?type=video', kakao: '#/senior/kakao', photo: '#/senior/photos', music: '#/senior/music' };
  var KIND_LABEL = { call: '전화', video: '영상통화', music: '음악', photo: '사진', kakao: '카카오톡', voice: '음성 명령' };

  function avatar(c, size) {
    size = size || 56;
    return '<span class="avatar" style="width:' + size + 'px;height:' + size + 'px;background:' + esc(c.color) + ';font-size:' + Math.round(size * 0.4) + 'px">' + esc(c.name.slice(-2, -1) || c.name[0]) + esc(c.name.slice(-1)) + '</span>';
  }

  /* ───────── 사진: 실제로 그려지는 SVG 그림 (실사 파일이 없을 때) ───────── */
  /* 사람 한 명(뒷모습·옆모습 실루엣): x 중심, y 발끝, h 키 */
  function fig(x, y, h, shirt, hair, skin) {
    var r = h * 0.12, hy = y - h + r, f = function (n) { return n.toFixed(1); };
    return '<g><path d="M' + f(x - h * 0.17) + ' ' + f(y) + ' L' + f(x - h * 0.15) + ' ' + f(hy + r * 1.5) + ' Q' + f(x) + ' ' + f(hy + r * 0.8) + ' ' + f(x + h * 0.15) + ' ' + f(hy + r * 1.5) + ' L' + f(x + h * 0.17) + ' ' + f(y) + ' Z" fill="' + shirt + '"/>' +
      '<circle cx="' + f(x) + '" cy="' + f(hy) + '" r="' + f(r) + '" fill="' + (skin || '#e8c3a2') + '"/>' +
      '<path d="M' + f(x - r * 1.04) + ' ' + f(hy + r * 0.15) + ' A' + f(r * 1.04) + ' ' + f(r * 1.04) + ' 0 0 1 ' + f(x + r * 1.04) + ' ' + f(hy + r * 0.15) + ' Q' + f(x) + ' ' + f(hy - r * 0.35) + ' ' + f(x - r * 1.04) + ' ' + f(hy + r * 0.15) + 'Z" fill="' + (hair || '#3a3330') + '"/></g>';
  }
  function hasImg(file) { return (window.REAL_IMAGES || []).indexOf(file) >= 0; }
  function scene(kind) {
    var V = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img">';
    var defs = function (id, a, b) { return '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>'; };
    var dots = function (n, color, ymin, ymax, r, seed) {
      var s = '', x = seed || 7;
      for (var i = 0; i < n; i++) { x = (x * 9301 + 49297) % 233280; var px = x / 233280 * 400; x = (x * 9301 + 49297) % 233280; var py = ymin + x / 233280 * (ymax - ymin); s += '<circle cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" r="' + r + '" fill="' + color + '"/>'; }
      return s;
    };
    var GRAY = '#d6d1ca', DARK = '#3a3330';
    switch (kind) {
      case 'blossom': return V + defs('g1', '#cfe6f5', '#f6eef2') + '<rect width="400" height="300" fill="url(#g1)"/><path d="M0 220 Q200 190 400 225 V300 H0z" fill="#9cc48a"/><path d="M0 250 Q200 235 400 255 V300H0z" fill="#7fae6e"/><path d="M120 300 Q200 230 260 215" stroke="#d9cbb0" stroke-width="40" fill="none"/>' + [40, 110, 300, 360].map(function (x, i) { return '<rect x="' + (x - 4) + '" y="150" width="8" height="80" fill="#6b4f3a"/><circle cx="' + x + '" cy="135" r="' + (40 + i * 3) + '" fill="#f4c7d6"/><circle cx="' + (x + 20) + '" cy="150" r="28" fill="#efb3c7"/>'; }).join('') + dots(40, '#f7d9e3', 200, 300, 2.5, 3) +
        fig(168, 278, 112, '#7a8fa8', GRAY) + fig(204, 280, 124, '#c4683f', DARK) + fig(236, 282, 74, '#f2c14e', DARK) + '</svg>';
      case 'sunset': return V + defs('g2', '#f6b26b', '#f3d9a4') + '<rect width="400" height="300" fill="url(#g2)"/><circle cx="200" cy="170" r="48" fill="#f7855a"/><rect y="170" width="400" height="130" fill="#4f7a96"/><path d="M0 170h400" stroke="#f6c18f" stroke-width="3"/>' + [190, 205, 220, 238].map(function (y, i) { return '<rect x="' + (175 - i * 8) + '" y="' + y + '" width="' + (50 + i * 16) + '" height="3" fill="#f6b07f" opacity=".8"/>'; }).join('') + '<path d="M0 300V250q60-20 120 0t120 0 160 10v40z" fill="#d9c19a"/>' +
        fig(120, 290, 104, '#3b2e2a', '#3b2e2a', '#3b2e2a') + fig(148, 290, 98, '#3b2e2a', '#3b2e2a', '#3b2e2a') + fig(250, 292, 120, '#3b2e2a', '#3b2e2a', '#3b2e2a') + fig(280, 292, 112, '#3b2e2a', '#3b2e2a', '#3b2e2a') + fig(306, 294, 66, '#3b2e2a', '#3b2e2a', '#3b2e2a') + '</svg>';
      case 'garden': return V + defs('g3', '#d8ecf4', '#eef5e6') + '<rect width="400" height="300" fill="url(#g3)"/><rect x="230" y="80" width="140" height="110" fill="#efe4d0"/><path d="M220 85 300 40l80 45z" fill="#9b5c46"/><rect x="285" y="130" width="30" height="60" fill="#7d5a42"/><rect y="180" width="400" height="120" fill="#86b46e"/>' + dots(60, '#f2c14e', 200, 290, 5, 11) + dots(50, '#e46d6d', 205, 290, 5, 23) + dots(40, '#ffffff', 205, 290, 4, 41) +
        fig(130, 282, 118, '#8a6a9a', GRAY) + fig(172, 284, 66, '#4b8ad0', DARK) + '</svg>';
      case 'autumn': return V + defs('g4', '#e8eef0', '#f3e7d3') + '<rect width="400" height="300" fill="url(#g4)"/><path d="M0 150 Q100 90 200 140 T400 120 V300H0z" fill="#c8693c"/><path d="M0 190 Q120 140 240 180 T400 170 V300H0z" fill="#d98b3d"/><path d="M0 230 Q140 210 400 235 V300H0z" fill="#b5543a"/><path d="M150 300 Q210 250 260 230" stroke="#e8d6b6" stroke-width="34" fill="none"/>' + dots(70, '#f0b347', 160, 300, 3, 5) +
        fig(186, 290, 116, '#5b6b7a', GRAY) + fig(212, 291, 124, '#efe6d6', DARK) + '</svg>';
      case 'snow': return V + defs('g5', '#b9c8d6', '#e9eef3') + '<rect width="400" height="300" fill="url(#g5)"/><path d="M0 170 Q120 130 220 160 T400 150 V300H0z" fill="#f7f9fb"/>' + [[60, 170], [150, 185], [280, 175]].map(function (p) { return '<rect x="' + p[0] + '" y="' + p[1] + '" width="70" height="45" fill="#8b6a55"/><path d="M' + (p[0] - 8) + ' ' + p[1] + ' l43 -28 43 28z" fill="#ffffff" stroke="#d5dde5"/><rect x="' + (p[0] + 26) + '" y="' + (p[1] + 18) + '" width="16" height="16" fill="#f4d27a"/>'; }).join('') + '<rect y="235" width="400" height="65" fill="#ffffff"/>' + dots(80, '#ffffff', 0, 240, 2.2, 17) +
        '<circle cx="230" cy="262" r="26" fill="#fff" stroke="#d5dde5" stroke-width="2"/><circle cx="230" cy="222" r="18" fill="#fff" stroke="#d5dde5" stroke-width="2"/><circle cx="224" cy="219" r="2" fill="#333"/><circle cx="236" cy="219" r="2" fill="#333"/><path d="M230 224 l8 3 -8 2z" fill="#ee7a2f"/>' +
        fig(282, 290, 88, '#c23b3b', DARK) + '</svg>';
      case 'moon': return V + defs('g6', '#f3e2c4', '#e6cfa6') + '<rect width="400" height="300" fill="url(#g6)"/><rect x="250" y="30" width="110" height="90" fill="#25314f" stroke="#8a6a50" stroke-width="6"/><circle cx="305" cy="72" r="22" fill="#f8e9b0"/><path d="M305 30v90M250 75h110" stroke="#8a6a50" stroke-width="3"/>' +
        fig(80, 300, 150, '#3d7d55', DARK) + fig(140, 300, 140, '#b0573d', GRAY) + fig(200, 300, 142, '#4b5d8a', GRAY) + fig(262, 300, 148, '#7a5c8f', DARK) + fig(320, 300, 110, '#f2c14e', DARK) +
        '<rect x="20" y="222" width="360" height="22" rx="4" fill="#7a5238"/><rect x="30" y="244" width="340" height="56" fill="#8f6345"/>' +
        [70, 140, 210, 280, 340].map(function (x, i) { return '<ellipse cx="' + x + '" cy="220" rx="26" ry="7" fill="#fff"/>' + (i % 2 ? dots(6, '#cfe6b0', 212, 220, 4, x) : dots(5, '#f0c77a', 212, 220, 5, x)).replace(/cx="([\d.]+)"/g, function (m, cx) { return 'cx="' + (x - 18 + (parseFloat(cx) % 36)).toFixed(1) + '"'; }); }).join('') + '</svg>';
      case 'field': return V + defs('g7', '#a9d6ee', '#e6f3f7') + '<rect width="400" height="300" fill="url(#g7)"/><path d="M0 140 Q100 110 200 135 T400 125 V300H0z" fill="#6c9c5a"/><rect y="160" width="400" height="140" fill="#9ccb6c"/>' + [175, 200, 230, 265].map(function (y, i) { return '<path d="M0 ' + y + 'H400" stroke="#7fb45a" stroke-width="' + (2 + i) + '"/>'; }).join('') + '<circle cx="330" cy="60" r="24" fill="#fff4c4"/><path d="M0 300 L170 160" stroke="#c9b48a" stroke-width="10"/>' +
        fig(210, 276, 112, '#6c8fb0', GRAY) + fig(250, 278, 122, '#d9a441', DARK) + '<rect x="190" y="250" width="30" height="16" rx="3" fill="#a07a4a"/>' + '</svg>';
      case 'lake': return V + defs('g8', '#dfe8ea', '#f2f4f1') + '<rect width="400" height="300" fill="url(#g8)"/><path d="M0 150 Q80 90 160 140 T320 120 T400 130 V170H0z" fill="#a9bcbc"/><rect y="165" width="400" height="135" fill="#b9d0d3"/><path d="M0 165h400" stroke="#e9f0f0" stroke-width="4"/>' + [200, 225, 250].map(function (y) { return '<rect x="40" y="' + y + '" width="320" height="2" fill="#dbe7e8"/>'; }).join('') + '<rect y="120" width="400" height="40" fill="#ffffff" opacity=".45"/><path d="M250 210 h60 l-10 10 h-40z" fill="#7a5c48"/>' +
        '<path d="M0 240 Q200 225 400 245 V300H0z" fill="#9cbf7e"/><path d="M70 286 l150 0 l-20 -26 l-110 0z" fill="#e7d27a"/>' + fig(110, 282, 96, '#8a6a9a', GRAY) + fig(160, 284, 66, '#e46d8d', DARK) + '</svg>';
      case 'persimmon': return V + defs('g9', '#cfe3f0', '#f5efe3') + '<rect width="400" height="300" fill="url(#g9)"/><rect x="40" y="150" width="190" height="100" fill="#e8dcc6"/><path d="M20 155 135 95l115 60z" fill="#5f6b73"/><rect x="110" y="190" width="40" height="60" fill="#8a6a50"/><rect y="245" width="400" height="55" fill="#c9b994"/><path d="M320 300 V140" stroke="#5a4232" stroke-width="12"/><path d="M320 180 L270 120 M320 160 L370 110 M320 200 L380 170" stroke="#5a4232" stroke-width="6"/>' + dots(18, '#ee7a2f', 90, 200, 8, 13).replace(/cx="([\d.]+)"/g, function (m, x) { return 'cx="' + (260 + (parseFloat(x) % 130)).toFixed(1) + '"'; }) +
        '<path d="M250 175 L292 128" stroke="#8a6a50" stroke-width="4"/>' + fig(246, 284, 116, '#3d7d55', DARK) + fig(206, 286, 68, '#e0a030', DARK) + fig(172, 284, 108, '#7a8fa8', GRAY) + '</svg>';
    }
    return V + '</svg>';
  }
  /* 실사 사진(assets/img/<id>.jpg)이 등록돼 있으면 그 파일, 아니면 그림. 없는 파일은 요청하지 않는다. */
  function photoImg(p) {
    return '<span class="ph-img">' + (hasImg(p.id + '.jpg') ? '<img src="assets/img/' + esc(p.id) + '.jpg" alt="' + esc(p.title) + '">' : scene(p.scene)) + '</span>';
  }
  /* 영상통화 상대 화면·내 얼굴 창 — 실사 파일이 없으면 집 안 배경 + 인물 그림 */
  function videoFace(c, me) {
    var file = me ? 'selfie.jpg' : 'video-' + c.id + '.jpg';
    if (hasImg(file)) return '<img src="assets/img/' + file + '" alt="' + (me ? '내 얼굴' : esc(c.relation) + ' 화면') + '">';
    var wall = me ? ['#efe3cf', '#d9c6a6'] : ['#dfe6e9', '#b8c4ca'];
    var id = me ? 'vfMe' : 'vf' + esc(c.id);
    return '<svg viewBox="0 0 360 640" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + (me ? '내 얼굴 화면' : esc(c.relation) + ' 화면') + '">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + wall[0] + '"/><stop offset="1" stop-color="' + wall[1] + '"/></linearGradient></defs>' +
      '<rect width="360" height="640" fill="url(#' + id + ')"/>' +
      (me ? '<rect x="20" y="120" width="120" height="150" fill="#c9b18c" opacity=".6"/><circle cx="290" cy="150" r="40" fill="#fff6dc" opacity=".8"/>'
          : '<rect x="210" y="90" width="120" height="170" fill="#f4f7f8" stroke="#9aa8ae" stroke-width="6"/><path d="M270 90v170M210 175h120" stroke="#9aa8ae" stroke-width="4"/><rect x="24" y="300" width="70" height="140" rx="6" fill="#9b7b5c" opacity=".55"/>') +
      fig(180, 760, 600, me ? '#8a6a9a' : c.color, me ? '#d6d1ca' : '#3a3330') +
      '</svg>';
  }
  /* 받침에 따라 조사 고르기: josa('첫째 아들','이','가') → '첫째 아들이' */
  function josa(word, withBatchim, without) {
    var w = String(word || ''), code = w.charCodeAt(w.length - 1);
    var has = code >= 0xAC00 && code <= 0xD7A3 ? (code - 0xAC00) % 28 !== 0 : false;
    return w + (has ? withBatchim : without);
  }

  /* ───────── 음성 명령 해석 ───────── */
  function parseCommand(text) {
    var t = String(text || '').replace(/\s+/g, '');
    if (!t) return { ok: false };
    var wantVideo = /영상|얼굴/.test(t);
    var wantCall = /전화|통화|걸어|연결|걸자|걸까/.test(t);
    if (/사진/.test(t) && !wantVideo && !wantCall) return { ok: true, intent: 'photo' };
    if (/카톡|카카오|단체방|대화방|채팅방/.test(t)) {
      var room = null, roomLen = 0;
      (state.kakaoRooms || []).forEach(function (k) {
        k.aliases.concat([k.name]).forEach(function (a) {
          var key = a.replace(/\s+/g, '');
          if (key && t.indexOf(key) >= 0 && key.length > roomLen) { room = k; roomLen = key.length; }
        });
      });
      return room ? { ok: true, intent: 'kakaoRoom', room: room } : { ok: true, intent: 'kakao' };
    }
    var best = null, bestLen = 0;
    state.contacts.forEach(function (c) {
      c.aliases.concat([c.name]).forEach(function (a) {
        var k = a.replace(/\s+/g, '');
        if (k && t.indexOf(k) >= 0 && k.length > bestLen) { best = c; bestLen = k.length; }
      });
    });
    if (best) return { ok: true, intent: wantVideo ? 'video' : 'call', contact: best };
    if (/노래|음악|트로트|틀어|가곡/.test(t)) return { ok: true, intent: 'music' };
    if (wantCall || wantVideo) return { ok: false, reason: 'who' };
    return { ok: false };
  }

  /* ───────── 라우터 ───────── */
  function parseHash() {
    var h = location.hash.replace(/^#/, '') || '/';
    var q = {}, qi = h.indexOf('?');
    if (qi >= 0) {
      h.slice(qi + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); });
      h = h.slice(0, qi);
    }
    return { parts: h.split('/').filter(Boolean), q: q };
  }
  function go(hash) { location.hash = hash; }

  function render() {
    timers.forEach(clearInterval); timers = [];
    var r = parseHash(), p = r.parts;
    var role = p[0] === 'guardian' ? 'guardian' : p[0] === 'senior' ? 'senior' : (r.q.role || '');
    document.querySelectorAll('.roles a').forEach(function (a) { a.classList.toggle('on', a.getAttribute('data-role') === role); });
    var html;
    if (p[0] === 'senior') html = seniorShell(p[1] || 'home', p[2], r.q);
    else if (p[0] === 'guardian') html = guardianShell(p[1] || 'contacts', r.q);
    else html = landing();
    app.innerHTML = html;
    after(p, r.q);
    window.scrollTo(0, 0);
  }

  /* ───────── 랜딩 ───────── */
  var REQS = [
    { req: '실행하면 큰 버튼 몇 개만 보이는 안드로이드 앱', hash: '#/senior/home?role=senior', where: '어르신 홈 화면' },
    { req: '실행하면 큰 버튼 몇 개만 보이는 (안드로이드에서 실현 방법)', hash: '#/guardian/setup?role=guardian', where: '기본 홈 앱(런처) 지정 · 전화·마이크·연락처 권한 요청 흐름' },
    { req: '전화 … 쉽게 쓸 수 있도록', hash: '#/senior/contacts?type=call&role=senior', where: '전화 걸기(사진 대신 큰 이름 카드)' },
    { req: '영상통화', hash: '#/senior/contacts?type=video&role=senior', where: '영상통화 걸기' },
    { req: '「첫째 아들에게 전화 걸어 줘」처럼 말로 전화·영상통화를 거는 음성 명령', hash: '#/senior/voice?role=senior', where: '말로 하기 → 확인 → 통화' },
    { req: '(음성 명령) 못 알아들었을 때', hash: '#/senior/voice?say=' + encodeURIComponent('그 뭐냐… 저기') + '&role=senior', where: '다시 묻기 — 자주 거는 가족을 큰 버튼으로 제시' },
    { req: '사진', hash: '#/senior/photos?role=senior', where: '큰 사진첩' },
    { req: '카카오톡', hash: '#/senior/kakao?role=senior', where: '카카오톡 — 가족 단체방 바로 들어가기' },
    { req: '음악 듣기', hash: '#/senior/music?role=senior', where: '큰 버튼 음악 플레이어' },
    { req: '스마트폰 사용이 어려운 어르신이 … 쉽게', hash: '#/guardian/settings?role=guardian', where: '보호자 설정(글자 크기·버튼 구성·고대비)' },
    { req: '(음성 명령의 전제) 누구를 "첫째 아들"이라 부르는지', hash: '#/guardian/contacts?role=guardian', where: '가족 연락처 · 부르는 이름 관리' },
    { req: '(보호자) 화면 설정을 바꾸면 어르신 홈에 반영', hash: '#/guardian/settings?role=guardian', where: '설정 옆 미리보기 = 어르신 홈 그대로' },
    { req: '무료로 편하게 쓰도록 공개 배포(상용화)', hash: '#/guardian/plan?role=guardian', where: '30일 일정 · 구글 플레이 정책(권한 심사·비공개 테스트) · 배포 체크리스트' }
  ];
  function landing() {
    var voiceLogs = state.logs.filter(function (l) { return l.via === 'voice'; });
    var okRate = voiceLogs.length ? Math.round(voiceLogs.filter(function (l) { return l.ok; }).length / voiceLogs.length * 100) : 0;
    var onBtns = state.settings.homeButtons.filter(function (b) { return b.on; }).length;
    return '<div class="wrap">' +
      '<section class="hero">' +
        '<div class="card hero-copy"><span class="eyebrow">어르신용 큰 화면 · 음성 명령 안드로이드 앱</span>' +
          '<h1>켜면 큰 버튼 다섯 개.<br>"첫째 아들한테 전화 걸어 줘" 한마디면 됩니다.</h1>' +
          '<p>전화 · 영상통화 · 카카오톡 · 사진 · 음악만 남긴 간편 홈 화면입니다. 가족은 보호자 화면에서 연락처와 "부르는 이름"을 등록하고, 어르신은 말 한마디로 전화를 겁니다. 실제로 눌러 보고 저장되는 시안입니다.</p>' +
          '<div class="hero-cta"><a class="btn" href="#/senior/home?role=senior">' + I.home + '어르신 화면 열기</a><a class="btn btn-soft" href="#/senior/voice?role=senior">' + I.mic + '말로 전화 걸어 보기</a><a class="btn btn-ghost" href="#/guardian/contacts?role=guardian">' + I.users + '보호자 화면</a></div>' +
        '</div>' +
        '<div class="card guide"><h2>시연 가이드 — 이렇게 눌러 보세요</h2><ol>' +
          '<li><div><a href="#/senior/home?role=senior">어르신 화면</a>을 엽니다. 큰 버튼 다섯 개와 자주 거는 가족만 보입니다.</div></li>' +
          '<li><div>주황색 <a href="#/senior/voice?role=senior">말로 하기</a> → 마이크를 누르고 예시 문장 <b>"첫째 아들한테 전화 걸어 줘"</b>를 누릅니다.</div></li>' +
          '<li><div>"김민수 님께 전화를 걸까요?" → <b>네</b>. 통화 화면이 뜨고 기록이 남습니다.</div></li>' +
          '<li><div><a href="#/guardian/contacts?role=guardian">보호자 화면</a>에서 가족을 추가하고 부르는 이름(예: "작은딸")을 넣은 뒤, 다시 말로 불러 봅니다.</div></li>' +
          '<li><div><a href="#/guardian/settings?role=guardian">화면 설정</a>에서 글자를 "아주 크게"로 바꾸거나 버튼을 빼 보세요. 어르신 화면에 바로 반영됩니다.</div></li>' +
        '</ol></div>' +
      '</section>' +
      '<section class="stats">' +
        '<div class="stat"><b>' + state.contacts.length + '명</b><span>등록된 가족·지인</span></div>' +
        '<div class="stat"><b>' + onBtns + '개</b><span>홈 화면 큰 버튼</span></div>' +
        '<div class="stat"><b>' + voiceLogs.length + '회</b><span>음성 명령 시도 · 시안 내 시연 기록 기준</span></div>' +
        '<div class="stat"><b>' + okRate + '%</b><span>알아들은 비율 · 시안 내 시연 기록 기준</span></div>' +
      '</section>' +
      '<p class="muted stats-note">위 숫자는 이 시안 안에서 눌러 본 기록(가상 시드 포함)을 바로 집계한 값입니다. 실제 사용 성과가 아닙니다.</p>' +
      '<section class="card"><h2>요구사항 ↔ 화면 대응표</h2><p class="muted" style="margin:-6px 0 12px">왼쪽은 발주 문구 그대로, 오른쪽을 누르면 해당 화면이 열립니다.</p>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>발주 문구</th><th>구현 화면</th><th></th></tr></thead><tbody>' +
        REQS.map(function (r) { return '<tr><td class="req no-label">' + esc(r.req) + '</td><td data-label="화면">' + esc(r.where) + '</td><td class="no-label act" style="text-align:right"><a class="btn btn-soft btn-sm" href="' + r.hash + '">열기' + I.arrow + '</a></td></tr>'; }).join('') +
        '</tbody></table></div></section>' +
    '</div>';
  }

  /* ───────── 어르신 화면 ───────── */
  var SIDE = {
    home: ['버튼은 보호자가 고른 것만, 순서대로 보입니다.', '아래 "자주 거는 사람"은 한 번 누르면 바로 전화가 걸립니다.', '글자 크기·고대비는 보호자 설정에서 바꿉니다.'],
    voice: ['실제 앱은 안드로이드 기본 음성인식으로 듣습니다. 시안에서는 예시 문장을 누르거나 직접 입력해 "말한 것"으로 처리합니다.', '"큰아들", "민수", "장남"처럼 여러 호칭을 하나의 연락처로 알아듣습니다.', '"영상"·"얼굴"이 들어가면 영상통화, 아니면 일반 전화로 겁니다.', '걸기 전 "걸까요?" 확인은 보호자 화면 설정에서 끌 수 있습니다.', '못 알아들으면 다시 묻고 자주 거는 가족을 큰 버튼으로 보여 줍니다("그 뭐냐… 저기"를 눌러 보세요). 기록은 보호자 화면에 남습니다.'],
    contacts: ['사진 대신 큰 이름과 관계(첫째 아들 등)로 구분합니다.', '영상통화가 안 되는 분은 흐리게 표시합니다.'],
    confirm: ['잘못 걸리는 걸 막기 위해 한 번 더 묻습니다(보호자 설정에서 끌 수 있음).'],
    call: ['일반 전화 화면입니다. 누구에게 거는지 관계(첫째 아들)와 이름을 크게 보여 줍니다.', '"소리 크게"를 누르면 스피커로 바뀝니다 — 귀가 어두워도 잘 들리게.', '끊기는 빨간 큰 버튼 하나뿐입니다.', '실제 앱에서는 휴대폰 기본 전화로 바로 겁니다(전화 걸기 권한 필요 — 보호자 "안드로이드 설치·권한" 참고).', '통화 기록은 보호자 화면 "사용 기록"에서 확인됩니다.'],
    videoCall: ['연결되면 상대 화면이 크게, 내 얼굴은 오른쪽 위 작은 창에 보입니다.', '"소리 크게"와 "카메라 전환"(앞·뒤 카메라)을 손가락 하나로 누를 수 있게 크게 뒀습니다.', '실제 앱에서는 설치된 영상통화 앱으로 넘깁니다(어느 앱인지는 미팅에서 확정).', '시안의 얼굴 자리는 합성 그림입니다. 통화 기록은 보호자 "사용 기록"에 남습니다.'],
    photos: ['가족이 보낸 사진을 큰 화면으로 넘겨 봅니다.', '앞·뒤 버튼이 크게 있어 밀기 동작이 어려워도 됩니다.', '시안의 사진 자리는 그림으로 채웠습니다. 실제 앱에는 휴대폰 사진첩의 가족 사진이 들어갑니다.'],
    photo: ['사진을 화면 폭 가득 보여 주고, 제목·보낸 사람은 사진 아래 큰 글씨로 둡니다.', '앞·뒤 버튼으로 넘깁니다 — 밀기 동작이 어려워도 됩니다.'],
    music: ['재생/멈춤 하나만 크게. 목록에서 한 번 누르면 바로 재생됩니다.', '지금 재생 중인 곡은 진행 막대와 멈춤 표시로 바로 알 수 있습니다.', '말로 하기에서 "노래 틀어 줘"라고 해도 열립니다.'],
    kakao: ['카카오톡 첫 화면에서 방을 찾는 대신, 자주 쓰는 방에 바로 들어갑니다.', '방 목록은 보호자가 미리 골라 둡니다. "가족 단체방 열어 줘"라고 말해도 됩니다.', '실제 앱에서는 카카오톡의 "채팅방 바로가기"를 이용해 그 방을 엽니다(연결 방식은 미팅에서 확정).'],
    kakaoRoom: ['누르면 그 방이 바로 열립니다. 위의 진행 표시는 누르는 버튼이 아니라 "지금 어디까지 왔는지"입니다.', '잘못 눌렀으면 "처음으로".', '열린 기록은 보호자 화면 "사용 기록"에 남습니다.']
  };
  function seniorShell(page, id, q) {
    var s = state.settings;
    document.documentElement.style.setProperty('--senior-scale', s.textSize === 'xlarge' ? '1.15' : '1');
    var body;
    switch (page) {
      case 'voice': body = sVoice(); break;
      case 'contacts': body = sContacts(q.type === 'video' ? 'video' : 'call'); break;
      case 'confirm': body = sConfirm(id, q); break;
      case 'call':
        if (q.type === 'video') page = 'videoCall';
        body = sCall(id, q.type === 'video' ? 'video' : 'call', q.live === '1'); break;
      case 'photos': body = sPhotos(); break;
      case 'photo': body = sPhoto(id); break;
      case 'music':
        /* ?play=1 — 재생 중 상태로 바로 연다(한 번만; 이후 멈춤은 사용자 뜻대로) */
        if (q.play === '1' && !player.autoplayed) { player.autoplayed = true; player.playing = true; if (player.pos < 1) player.pos = 58; }
        body = sMusic(); break;
      case 'kakao': if (id) { page = 'kakaoRoom'; body = sKakaoRoom(id, q); } else body = sKakao(); break;
      default: page = 'home'; body = sHome();
    }
    var notes = SIDE[page] || SIDE.home;
    var noteList = '<ul>' + notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>';
    return '<div class="senior-stage">' +
      '<details class="m-note"><summary>' + I.info + '<span>이 화면에서 볼 것 <small>(' + notes.length + '가지 · 눌러서 펼치기)</small></span></summary>' + noteList + '</details>' +
      '<div class="phone' + (s.highContrast ? ' hc' : '') + '" id="phone"><div class="phone-status"><span id="sbTime"></span><span>쉬운폰</span></div><div class="phone-body">' + body + '</div></div>' +
      '<aside class="card side-note"><h3>이 화면에서 볼 것</h3>' + noteList + '</aside>' +
    '</div>';
  }
  function sHead(title, back) {
    return '<div class="s-head"><button class="s-back" data-go="' + (back || '#/senior/home') + '">' + I.back + '처음으로</button><span class="s-title">' + esc(title) + '</span></div>';
  }
  function homeTiles(s) {
    var on = s.homeButtons.filter(function (b) { return b.on; });
    return '<div class="tiles">' + on.map(function (b, i) {
      var wide = (on.length % 2 === 1 && i === on.length - 1) ? ' wide' : '';
      return '<button class="tile ' + b.key + wide + '" data-go="' + TILE_ROUTE[b.key] + '">' + TILE_ICON[b.key] + '<span>' + esc(b.label) + '</span></button>';
    }).join('') + '</div>';
  }
  function sHome() {
    var s = state.settings;
    var favs = state.contacts.filter(function (c) { return c.favorite; }).slice(0, 4);
    return '<div class="clock"><div class="time" id="clkTime"></div><div class="date" id="clkDate"></div></div>' +
      (state.setup && state.setup.mic === 'no' ? '' : '<button class="voice-cta" data-go="#/senior/voice">' + '<span class="mic">' + I.mic + '</span><span><b>말로 하기</b><small>"첫째 아들한테 전화 걸어 줘"</small></span></button>') +
      homeTiles(s) +
      (s.showFavorites && favs.length ? '<div class="fav-title">자주 거는 사람</div><div class="favs">' + favs.map(function (c) {
        return '<button class="fav" data-dial="' + c.id + '" data-type="call">' + avatar(c, 52) + '<span>' + esc(c.relation) + '</span></button>';
      }).join('') + '</div>' : '');
  }
  var SAMPLES = ['첫째 아들한테 전화 걸어 줘', '막내랑 영상통화 해 줘', '손녀 서윤이한테 전화', '가족 단체방 열어 줘', '노래 틀어 줘', '딸이 보낸 사진 보여 줘', '그 뭐냐… 저기'];
  function sVoice() {
    return sHead('말로 하기') +
      '<div class="voice-box" id="voiceBox">' +
        '<button class="mic-big" id="micBtn" aria-label="눌러서 말하기">' + I.mic + '</button>' +
        '<div class="voice-msg" id="voiceMsg">동그라미를 누르고<br>말씀하세요</div>' +
        '<div id="voiceHeard"></div>' +
        '<div id="voiceRetry" class="retry" hidden></div>' +
        '<div class="say-list" id="sayList" hidden><div class="demo-hint">시연용 — 아래 문장을 누르면 "말한 것"으로 처리됩니다</div>' +
          SAMPLES.map(function (t) { return '<button class="say" data-say="' + esc(t) + '">"' + esc(t) + '"</button>'; }).join('') +
          '<form class="demo-input" id="sayForm"><input type="text" id="sayInput" placeholder="예) 큰며느리" aria-label="말한 내용 직접 입력"><button class="btn" type="submit">말하기</button></form>' +
        '</div>' +
      '</div>';
  }
  function sContacts(type) {
    var list = state.contacts;
    return sHead(type === 'video' ? '영상통화' : '전화') +
      (list.length ? '<div class="clist">' + list.map(function (c) {
        var dis = type === 'video' && !c.video;
        return '<button class="crow" data-dial="' + c.id + '" data-type="' + type + '"' + (dis ? ' disabled' : '') + '>' + avatar(c, 60) +
          '<span><span class="nm">' + esc(c.relation) + '</span><span class="rl">' + esc(c.name) + (dis ? ' · 영상통화 안 됨' : '') + '</span></span>' +
          '<span class="go" style="background:' + (type === 'video' ? 'var(--t-video)' : 'var(--t-call)') + '">' + (type === 'video' ? I.video : I.call) + '</span></button>';
      }).join('') + '</div>'
      : '<div class="voice-box"><div class="voice-msg">등록된 가족이 없어요</div><div class="ph-meta">보호자 화면에서 가족을 등록해 주세요.</div></div>');
  }
  function sConfirm(id, q) {
    var c = contactById(id);
    if (!c) return sHead('확인') + '<div class="confirm"><div class="q">연락처를 찾을 수 없어요</div></div>';
    var type = q.type === 'video' ? 'video' : 'call';
    return sHead('확인', '#/senior/voice') +
      (q.heard ? '<div class="heard" style="text-align:center">"' + esc(q.heard) + '"</div>' : '') +
      '<div class="confirm">' + avatar(c, 110) +
        '<div class="q">' + esc(c.relation) + '<br>' + esc(c.name) + ' 님께<br>' + (type === 'video' ? '영상통화를' : '전화를') + ' 걸까요?</div>' +
        '<div class="yesno"><button class="big-btn yes" data-dial="' + c.id + '" data-type="' + type + '" data-via="voice" data-heard="' + esc(q.heard || '') + '" data-noconfirm="1">' + I.check + '네</button>' +
        '<button class="big-btn no" data-go="#/senior/voice">' + I.x + '아니요</button></div>' +
      '</div>';
  }
  function sCall(id, type, live) {
    var c = contactById(id);
    if (!c) return sHead('통화') + '<div class="confirm"><div class="q">연락처를 찾을 수 없어요</div></div>';
    var video = type === 'video';
    return '<div class="calling ' + type + (live ? ' live' : '') + '" id="callBox" data-live="' + (live ? 1 : 0) + '">' +
      (video ? '<div class="remote">' + videoFace(c, false) + '<span class="synth">합성 화면</span></div>' +
        '<div class="pip">' + videoFace(c, true) + '<span>나</span></div>' : '') +
      '<div class="call-info">' +
        '<div class="st">' + (video ? '영상통화' : '전화') + '</div>' +
        avatar(c, 140) +
        '<div class="who">' + esc(c.relation) + '</div><div class="st nm">' + esc(c.name) + '</div>' +
        '<div class="st" id="callState">' + (live ? '통화 중 0:00' : '연결하는 중…') + '</div>' +
      '</div>' +
      '<div class="spacer"></div>' +
      '<div class="call-ctrls">' +
        '<button class="call-ctrl" id="btnLoud" aria-pressed="false">' + I.volume + '<span>소리 크게</span></button>' +
        (video ? '<button class="call-ctrl" id="btnFlip">' + I.flip + '<span>카메라 전환</span></button>' : '') +
      '</div>' +
      '<button class="big-btn end" id="endCall">' + I.endcall + '끊기</button>' +
    '</div>';
  }
  function sPhotos() {
    return sHead('사진') + '<div class="photos">' + state.photos.map(function (p) {
      return '<button class="ph" data-go="#/senior/photo/' + p.id + '">' + photoImg(p) + '<span>' + esc(p.title) + '</span></button>';
    }).join('') + '</div>' +
      (hasImg('p1.jpg') ? '' : '<div class="synth-note">시안용 그림 · 실제 앱에는 휴대폰 사진첩의 가족 사진이 들어갑니다</div>');
  }
  function sPhoto(id) {
    var list = state.photos, i = 0;
    list.forEach(function (p, k) { if (p.id === id) i = k; });
    var p = list[i], prev = list[(i - 1 + list.length) % list.length], next = list[(i + 1) % list.length];
    var d = new Date(p.date);
    return sHead('', '#/senior/photos') +
      '<div class="ph-view">' + photoImg(p) + '</div>' +
      '<div class="ph-cap"><b>' + esc(p.title) + '</b><span class="ph-meta">' + esc(josa(p.from, '이', '가')) + ' 보낸 사진 · ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일</span></div>' +
      '<div class="ph-nav"><button class="big-btn" data-go="#/senior/photo/' + prev.id + '">' + I.prev + '앞 사진</button><button class="big-btn" data-go="#/senior/photo/' + next.id + '">뒤 사진' + I.next + '</button></div>' +
      '<div class="muted" style="text-align:center">' + (i + 1) + ' / ' + list.length + '</div>';
  }
  var player = { idx: 0, playing: false, pos: 0 };
  function mmss(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + (s % 60 < 10 ? '0' : '') + (s % 60); }
  function sMusic() {
    var t = state.music[player.idx];
    return sHead('음악') +
      '<div class="player' + (player.playing ? ' playing' : '') + '"><div class="art">' + I.music + '</div><div class="now">' + (player.playing ? '지금 듣는 중' : '멈춤') + '</div><div class="tt" id="mTitle">' + esc(t.title) + '</div><div class="gn" id="mGenre">' + esc(t.genre) + '</div>' +
        '<div class="bar"><i id="mBar"></i></div><div class="gn" id="mTime">' + mmss(player.pos) + ' / ' + mmss(t.length) + '</div>' +
        '<div class="ctrls"><button class="ctrl" id="mPrev" aria-label="이전 곡">' + I.prev + '</button><button class="ctrl main" id="mPlay" aria-label="재생/멈춤">' + (player.playing ? I.pause : I.play) + '</button><button class="ctrl" id="mNext" aria-label="다음 곡">' + I.next + '</button></div>' +
      '</div>' +
      '<div class="tracks">' + state.music.map(function (m, k) {
        return '<button class="track' + (k === player.idx ? ' on' : '') + '" data-track="' + k + '">' + (k === player.idx && player.playing ? I.pause : I.play) + '<span class="tn">' + esc(m.title) + '</span><span class="tg">' + esc(m.genre) + '</span></button>';
      }).join('') + '</div>';
  }
  function sKakao() {
    var rooms = state.kakaoRooms || [];
    return sHead('카카오톡') +
      '<div class="fav-title">어느 방에 들어갈까요?</div>' +
      (rooms.length ? '<div class="clist">' + rooms.map(function (k, i) {
        return '<button class="crow room' + (i === 0 ? ' first' : '') + '" data-go="#/senior/kakao/' + k.id + '">' +
          '<span class="room-ic">' + I.kakao + '</span>' +
          '<span><span class="nm">' + esc(k.name) + '</span><span class="rl">' + esc(k.sub) + '</span></span>' +
          '<span class="go" style="background:var(--t-kakao)">' + I.arrow + '</span></button>';
      }).join('') + '</div>'
      : '<div class="voice-box"><div class="voice-msg">등록된 방이 없어요</div><div class="ph-meta">보호자가 자주 쓰는 방을 골라 두면 여기에 보여요.</div></div>') +
      '<button class="big-btn no" id="openKakao" style="width:100%">' + I.kakao + '카카오톡 처음 화면 열기</button>';
  }
  function sKakaoRoom(id, q) {
    var k = (state.kakaoRooms || []).filter(function (r) { return r.id === id; })[0];
    if (!k) return sHead('카카오톡', '#/senior/kakao') + '<div class="confirm"><div class="q">방을 찾을 수 없어요</div></div>';
    return sHead('카카오톡', '#/senior/kakao') +
      (q.heard ? '<div class="heard" style="text-align:center">"' + esc(q.heard) + '"</div>' : '') +
      '<div class="kakao-box"><div class="kakao-icon">' + I.kakao + '</div>' +
        '<div class="voice-msg" id="roomMsg">\'' + esc(k.name) + '\'<br>방을 여는 중…</div>' +
        '<ol class="room-steps" id="roomSteps" aria-label="진행 상황"><li class="on"><i>' + I.check + '</i>카카오톡 실행</li><li><i>' + I.check + '</i>방으로 이동</li><li><i>' + I.check + '</i>대화 보기</li></ol>' +
        '<div class="ph-meta">' + esc(k.sub) + ' · 처음 화면을 거치지 않고 바로 들어갑니다.</div>' +
        '<button class="big-btn no" data-go="#/senior/home" style="width:100%">' + I.home + '처음으로</button>' +
      '</div>';
  }

  /* ───────── 보호자 화면 ───────── */
  function guardianShell(page, q) {
    var nav = [
      ['contacts', '가족 연락처', I.users], ['settings', '화면 설정', I.sliders], ['log', '사용 기록', I.list], ['setup', '안드로이드 설치·권한', I.phone], ['plan', '개발·배포 계획', I.flag]
    ];
    var body;
    switch (page) {
      case 'settings': body = gSettings(); break;
      case 'setup': body = gSetup(); break;
      case 'log': body = gLog(q); break;
      case 'plan': body = gPlan(); break;
      default: page = 'contacts'; body = gContacts(q);
    }
    return '<div class="wrap"><div class="g-layout"><nav class="g-nav" aria-label="보호자 메뉴">' +
      nav.map(function (n) { return '<a href="#/guardian/' + n[0] + '"' + (n[0] === page ? ' class="on"' : '') + '>' + n[2] + n[1] + '</a>'; }).join('') +
      '</nav><section>' + body + '</section></div></div>';
  }
  function gContacts(q) {
    var kw = (q.q || '').trim();
    var list = state.contacts.filter(function (c) {
      if (!kw) return true;
      return (c.name + c.relation + c.aliases.join(' ')).indexOf(kw) >= 0;
    });
    return '<div class="page-head"><div><h1>가족 연락처</h1><p>어르신이 "첫째 아들"이라고 부르면 누구에게 걸지 여기서 정합니다.</p></div>' +
      '<button class="btn" id="addContact">' + I.plus + '가족 추가</button></div>' +
      '<div class="toolbar"><form id="searchForm" style="flex:1;min-width:200px"><input type="search" id="searchInput" placeholder="이름·호칭으로 찾기" value="' + esc(kw) + '"></form></div>' +
      '<div class="table-wrap">' + (list.length ?
        '<table class="table"><thead><tr><th>이름 · 관계</th><th>이렇게 부르면 알아들어요</th><th>영상통화</th><th>홈 화면</th><th style="text-align:right">관리</th></tr></thead><tbody>' +
        list.map(function (c) {
          return '<tr><td class="no-label"><div class="who-cell">' + avatar(c, 40) + '<div><b>' + esc(c.name) + '</b><span class="muted">' + esc(c.relation) + '</span></div></div></td>' +
            '<td data-label="부르는 이름"><div class="chips">' + c.aliases.map(function (a) { return '<span class="chip">' + esc(a) + '</span>'; }).join('') + '</div></td>' +
            '<td data-label="영상통화">' + (c.video ? '<span class="badge ok">가능</span>' : '<span class="badge">전화만</span>') + '</td>' +
            '<td data-label="홈 화면"><button class="btn btn-ghost btn-sm" data-fav="' + c.id + '" title="홈 화면 자주 거는 사람">' + (c.favorite ? '<span style="color:var(--accent);display:flex">' + I.starFill + '</span>표시' : I.star + '숨김') + '</button></td>' +
            '<td data-label="관리"><div class="row-actions"><button class="btn btn-ghost btn-sm" data-edit="' + c.id + '">' + I.edit + '수정</button><button class="btn btn-ghost btn-sm btn-icon" data-del="' + c.id + '" aria-label="삭제">' + I.trash + '</button></div></td></tr>';
        }).join('') + '</tbody></table>'
        : '<div class="empty">' + I.inbox + '<b>' + (kw ? '"' + esc(kw) + '"에 맞는 가족이 없어요' : '아직 등록된 가족이 없어요') + '</b>' + (kw ? '다른 이름으로 찾아보세요.' : '"가족 추가"를 눌러 첫 연락처를 등록하세요.') + '</div>') +
      '</div><p class="muted" style="font-size:13px;margin-top:10px">실제 앱에서는 휴대폰 주소록의 연락처를 골라 연결합니다. 전화번호는 이 시안에 담지 않았습니다. 홈 화면에는 별표한 분 중 앞의 4명이 보입니다.</p>';
  }
  var COLORS = ['#2f6f73', '#b0573d', '#4b5d8a', '#7a5c8f', '#3d7d55', '#a8743a', '#8a4b5d', '#456b85'];
  function contactModal(c) {
    var isNew = !c;
    c = c || { name: '', relation: '', aliases: [], color: COLORS[state.contacts.length % COLORS.length], video: true, favorite: false };
    var wrap = document.createElement('div');
    wrap.className = 'modal-bg';
    wrap.innerHTML = '<form class="modal" id="cForm" novalidate><h2>' + (isNew ? '가족 추가' : '연락처 수정') + '</h2><div class="form">' +
      '<div class="field"><label for="fName">이름</label><input type="text" id="fName" value="' + esc(c.name) + '" placeholder="예) 김지은" maxlength="20"></div>' +
      '<div class="field"><label for="fRel">관계 (홈 화면에 크게 보이는 말)</label><input type="text" id="fRel" value="' + esc(c.relation) + '" placeholder="예) 둘째 딸" maxlength="12"></div>' +
      '<div class="field"><label for="fAlias">이렇게 부르면 알아듣게 (쉼표로 구분)</label><input type="text" id="fAlias" value="' + esc(c.aliases.join(', ')) + '" placeholder="예) 둘째 딸, 딸, 지은이"><small>어르신이 평소 부르는 말을 여러 개 넣을수록 잘 알아듣습니다.</small><div id="aliasWarn" class="muted" style="font-size:13px;margin-top:4px"></div></div>' +
      '<div class="field"><label>색상</label><div class="colors">' + COLORS.map(function (col, i) { return '<input type="radio" name="fColor" id="col' + i + '" value="' + col + '"' + (col === c.color ? ' checked' : '') + '><label for="col' + i + '" style="background:' + col + '" title="색상 ' + (i + 1) + '"></label>'; }).join('') + '</div></div>' +
      '<label class="switch"><input type="checkbox" id="fVideo"' + (c.video ? ' checked' : '') + '>영상통화 가능</label>' +
      '<label class="switch"><input type="checkbox" id="fFav"' + (c.favorite ? ' checked' : '') + '>홈 화면 "자주 거는 사람"에 표시</label>' +
      '</div><div class="modal-foot"><button type="button" class="btn btn-ghost" id="cCancel">취소</button><button type="submit" class="btn" id="cSave">저장</button></div></form>';
    document.body.appendChild(wrap);
    var $ = function (s) { return wrap.querySelector(s); };
    function aliasesOf() { return $('#fAlias').value.split(/[,，]/).map(function (a) { return a.trim(); }).filter(Boolean); }
    function validate() {
      var ok = $('#fName').value.trim() && $('#fRel').value.trim() && aliasesOf().length;
      $('#cSave').disabled = !ok;
      var dup = [];
      aliasesOf().forEach(function (a) { state.contacts.forEach(function (o) { if (o.id !== c.id && o.aliases.indexOf(a) >= 0) dup.push('"' + a + '"는 ' + o.name + ' 님에게도 있어요'); }); });
      $('#aliasWarn').innerHTML = dup.length ? '<span class="badge warn">겹침</span> ' + esc(dup.join(' · ')) + ' — 더 긴 호칭이 우선합니다.' : '';
    }
    wrap.addEventListener('input', validate); validate();
    $('#fName').focus();
    function close() { wrap.remove(); }
    $('#cCancel').onclick = close;
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    $('#cForm').onsubmit = function (e) {
      e.preventDefault(); if ($('#cSave').disabled) return;
      var rel = $('#fRel').value.trim(), al = aliasesOf();
      if (al.indexOf(rel) < 0) al.unshift(rel);
      var data = { name: $('#fName').value.trim(), relation: rel, aliases: al, color: (wrap.querySelector('input[name=fColor]:checked') || {}).value || COLORS[0], video: $('#fVideo').checked, favorite: $('#fFav').checked };
      if (isNew) { data.id = uid('c'); state.contacts.push(data); }
      else { Object.keys(data).forEach(function (k) { c[k] = data[k]; }); }
      save(); close(); render();
      toast(isNew ? data.name + ' 님을 추가했어요. 이제 "' + al[0] + '"(이)라고 부르면 됩니다.' : '저장했어요.');
    };
  }
  function gSettings() {
    var s = state.settings;
    var sw = function (id, on, title, sub) { return '<div class="set-row"><div><b>' + title + '</b><small>' + sub + '</small></div><label class="switch"><input type="checkbox" data-set="' + id + '"' + (on ? ' checked' : '') + ' aria-label="' + title + '"></label></div>'; };
    var colorOf = { call: 'var(--t-call)', video: 'var(--t-video)', kakao: 'var(--t-kakao)', photo: 'var(--t-photo)', music: 'var(--t-music)' };
    var prevScale = s.textSize === 'xlarge' ? '1.15' : '1';
    return '<div class="page-head"><div><h1>화면 설정</h1><p>바꾸는 즉시 저장되고 어르신 화면에 반영됩니다.</p></div><a class="btn btn-soft" href="#/senior/home?role=senior">' + I.home + '어르신 화면에서 확인</a></div>' +
      '<div class="two-col"><div class="grid">' +
        '<div class="card"><h2>보기 편하게</h2>' +
          '<div class="set-row"><div><b>글자 크기</b><small>버튼과 글자가 함께 커집니다</small></div><div class="seg"><button data-size="large"' + (s.textSize === 'large' ? ' class="on"' : '') + '>크게</button><button data-size="xlarge"' + (s.textSize === 'xlarge' ? ' class="on"' : '') + '>아주 크게</button></div></div>' +
          sw('highContrast', s.highContrast, '고대비 화면', '검은 바탕에 흰 글씨 — 눈이 침침할 때') +
          sw('showFavorites', s.showFavorites, '자주 거는 사람 표시', '홈 화면 아래 가족 4명') +
          sw('confirmBeforeCall', s.confirmBeforeCall, '말로 걸 때 한 번 더 묻기', '"김민수 님께 걸까요?" — 잘못 걸림 방지') +
        '</div>' +
        '<div class="card"><h2>홈 화면 큰 버튼</h2><p class="muted" style="margin:-6px 0 10px;font-size:14px">쓰지 않는 버튼은 끄면 화면이 더 단순해집니다. 최소 2개는 남겨야 해요.</p><div class="order-list">' +
          s.homeButtons.map(function (b, i) {
            return '<div class="order-item"><span class="dot" style="background:' + colorOf[b.key] + '">' + TILE_ICON[b.key] + '</span><b>' + esc(b.label) + '</b>' +
              '<button class="btn btn-ghost btn-sm btn-icon" data-move="' + i + '" data-dir="-1" aria-label="위로"' + (i === 0 ? ' disabled' : '') + '>' + I.up + '</button>' +
              '<button class="btn btn-ghost btn-sm btn-icon" data-move="' + i + '" data-dir="1" aria-label="아래로"' + (i === s.homeButtons.length - 1 ? ' disabled' : '') + '>' + I.down + '</button>' +
              '<label class="switch"><input type="checkbox" data-btn="' + i + '"' + (b.on ? ' checked' : '') + ' aria-label="' + esc(b.label) + ' 표시"></label></div>';
          }).join('') +
        '</div></div>' +
      '</div>' +
      '<div class="preview-col"><div class="applied card"><h2>지금 어르신 홈에 적용된 상태</h2>' +
        '<dl>' +
          '<dt>글자 크기</dt><dd>' + (s.textSize === 'xlarge' ? '아주 크게' : '크게') + '</dd>' +
          '<dt>고대비</dt><dd>' + (s.highContrast ? '켬' : '끔') + '</dd>' +
          '<dt>큰 버튼</dt><dd>' + s.homeButtons.filter(function (b) { return b.on; }).map(function (b) { return esc(b.label); }).join(' · ') + '</dd>' +
          '<dt>말로 걸 때 확인</dt><dd>' + (s.confirmBeforeCall ? '한 번 더 묻기' : '바로 걸기') + '</dd>' +
        '</dl><p class="muted">아래 미리보기는 어르신 홈 화면을 그대로 그린 것입니다. 왼쪽에서 바꾸면 즉시 바뀝니다.</p></div>' +
        '<div class="preview-mini"><div class="phone' + (s.highContrast ? ' hc' : '') + '" style="--senior-scale:' + prevScale + '"><div class="phone-status"><span>미리보기</span><span>쉬운폰</span></div><div class="phone-body">' + sHome() + '</div></div></div>' +
      '</div></div>';
  }
  /* 안드로이드에서 '켜면 큰 버튼만' 을 어떻게 실현하나 — 기본 홈 앱 지정 + 권한 요청 흐름 */
  var PERMS = [
    { key: 'call', title: '전화 걸기', ask: '쉬운폰에서 전화를 걸고 관리하도록 허용하시겠습니까?', why: '버튼 한 번·말 한마디로 바로 전화가 걸리게 합니다.', deny: '전화 화면만 열리고 번호가 입력된 상태에서 어르신이 통화 버튼을 한 번 더 눌러야 합니다.' },
    { key: 'mic', title: '마이크', ask: '쉬운폰에서 오디오를 녹음하도록 허용하시겠습니까?', why: '"첫째 아들한테 전화 걸어 줘"를 알아듣기 위해. 말로 하기 버튼을 누를 때만 듣습니다.', deny: '"말로 하기"가 숨겨지고 큰 버튼만으로 씁니다.' },
    { key: 'contacts', title: '연락처', ask: '쉬운폰에서 연락처에 액세스하도록 허용하시겠습니까?', why: '보호자가 휴대폰 주소록에서 가족을 골라 "부르는 이름"을 붙이기 위해.', deny: '보호자가 이름과 번호를 직접 입력해 등록합니다.' }
  ];
  function setupLabel(v) { return v === 'yes' ? '<span class="badge ok">허용됨</span>' : v === 'no' ? '<span class="badge warn">허용 안 함</span>' : '<span class="badge">아직 묻지 않음</span>'; }
  function gSetup() {
    var st = state.setup;
    var dialog = function (title, body, btns) {
      return '<div class="sys-dlg"><div class="sys-ic">' + I.phone + '</div><div class="sys-t">' + title + '</div>' + (body ? '<div class="sys-b">' + body + '</div>' : '') + '<div class="sys-btns">' + btns + '</div></div>';
    };
    var btn = function (key, val, label, main) { return '<button class="sys-btn' + (main ? ' main' : '') + (st[key] === val ? ' picked' : '') + '" data-setup="' + key + '" data-val="' + val + '">' + label + '</button>'; };
    return '<div class="page-head"><div><h1>안드로이드 설치·권한</h1><p>"실행하면 큰 버튼 몇 개만 보이는" 경험을 안드로이드에서 실제로 만드는 방법입니다.</p></div></div>' +
      '<div class="two-col">' +
        '<div class="card"><h2>제안: 기본 홈 앱(런처)으로 지정</h2>' +
          '<div class="opt rec"><span class="badge ok">권장</span><b>기본 홈 앱으로 지정</b><p>휴대폰을 켜거나 홈 버튼을 누르면 언제나 쉬운폰 큰 버튼 화면으로 돌아옵니다. 어르신이 복잡한 원래 화면에서 길을 잃지 않습니다.</p><p class="muted">되돌리기: 보호자 메뉴 → "원래 홈 화면으로" 또는 휴대폰 설정 → 애플리케이션 → 기본 앱 → 홈 앱.</p></div>' +
          '<div class="opt"><span class="badge">대안</span><b>일반 앱으로 두기</b><p>설치만 하고 바탕화면 아이콘으로 실행합니다. 부담이 적지만, 홈 버튼을 누르면 원래 복잡한 화면이 나옵니다.</p></div>' +
          '<p class="muted" style="font-size:14px;margin:10px 0 0">어느 쪽으로 할지는 미팅에서 정하고, 두 방식 모두 지원하도록 만듭니다(처음 실행 때 고를 수 있게).</p>' +
        '</div>' +
        '<div class="card"><h2>이 시안에서의 상태</h2><dl class="setup-state">' +
          '<dt>기본 홈 앱</dt><dd>' + (st.launcher === 'yes' ? '<span class="badge ok">쉬운폰으로 지정됨</span>' : st.launcher === 'no' ? '<span class="badge warn">일반 앱으로 사용</span>' : '<span class="badge">아직 묻지 않음</span>') + '</dd>' +
          PERMS.map(function (p) { return '<dt>' + p.title + ' 권한</dt><dd>' + setupLabel(st[p.key]) + '</dd>'; }).join('') +
        '</dl><p class="muted" style="font-size:14px">아래 휴대폰 화면의 버튼을 누르면 여기 상태가 바뀌고 저장됩니다.</p></div>' +
      '</div>' +
      '<h2 class="sec-title">처음 실행 흐름 — 어르신 폰에서 보이는 화면</h2>' +
      '<div class="setup-flow">' +
        '<div class="mini-phone"><div class="mp-step">1. 쉬운폰 안내</div><div class="mp-body">' +
          '<div class="mp-big">쉬운폰을<br>기본 화면으로<br>쓸까요?</div><div class="mp-sub">홈 버튼을 누르면 언제나 이 큰 버튼 화면으로 돌아옵니다.</div>' +
          dialog('쉬운폰을 기본 홈 앱으로 설정하시겠습니까?', '', btn('launcher', 'no', '취소') + btn('launcher', 'yes', '기본으로 설정', true)) +
          '<div class="mp-cap">↑ 안드로이드가 띄우는 확인 창(홈 앱 역할 요청)</div>' +
        '</div></div>' +
        PERMS.map(function (p, i) {
          return '<div class="mini-phone"><div class="mp-step">' + (i + 2) + '. ' + p.title + ' 허락받기</div><div class="mp-body">' +
            '<div class="mp-big">' + (p.key === 'call' ? '전화를 걸려면<br>허락이 필요해요' : p.key === 'mic' ? '말을 알아들으려면<br>허락이 필요해요' : '가족 연락처를<br>불러오려면') + '</div><div class="mp-sub">' + esc(p.why) + '</div>' +
            dialog(esc(p.ask), '', p.key === 'mic' ? btn('mic', 'yes', '앱 사용 중에만 허용', true) + btn('mic', 'no', '허용 안함') : btn(p.key, 'yes', '허용', true) + btn(p.key, 'no', '허용 안함')) +
            '<div class="mp-cap"><b>허용 안 하면</b> ' + esc(p.deny) + '</div>' +
          '</div></div>';
        }).join('') +
      '</div>' +
      '<div class="card" style="margin-top:16px"><h2>설계 원칙</h2><ul class="plain">' +
        '<li>권한은 <b>한꺼번에 묻지 않고</b>, 큰 글씨로 "왜 필요한지" 먼저 보여 준 뒤 안드로이드 확인 창을 띄웁니다.</li>' +
        '<li>처음 설치·권한 설정은 보호자가 함께 하는 것을 전제로, 보호자 화면에서 상태를 다시 확인·요청할 수 있게 합니다.</li>' +
        '<li>통화 기록·문자 읽기처럼 구글 플레이 심사가 까다로운 권한은 쓰지 않습니다(사용 기록은 앱 안에서 따로 남김).</li>' +
        '<li>보호자 화면 진입은 잠금(비밀번호)으로 막아, 어르신이 실수로 설정을 바꾸지 않게 합니다.</li>' +
      '</ul></div>';
  }
  function gLog(q) {
    var f = q.f || 'all';
    var list = state.logs.filter(function (l) {
      if (f === 'voice') return l.via === 'voice';
      if (f === 'fail') return !l.ok;
      if (f === 'calls') return l.kind === 'call' || l.kind === 'video';
      return true;
    });
    var tabs = [['all', '전체'], ['calls', '통화만'], ['voice', '말로 한 것'], ['fail', '못 알아들음']];
    var fails = state.logs.filter(function (l) { return !l.ok; }).length;
    return '<div class="page-head"><div><h1>사용 기록</h1><p>어르신이 무엇을 눌렀고, 말을 어떻게 알아들었는지 보호자가 확인합니다.</p></div>' +
      (fails ? '<span class="badge warn">못 알아들은 말 ' + fails + '건 — 호칭을 추가해 보세요</span>' : '') + '</div>' +
      '<div class="toolbar"><div class="seg">' + tabs.map(function (t) { return '<button data-logf="' + t[0] + '"' + (t[0] === f ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="table-wrap">' + (list.length ?
        '<table class="table"><thead><tr><th>언제</th><th>무엇을</th><th>누구에게</th><th>어떻게</th><th>결과</th></tr></thead><tbody>' +
        list.map(function (l) {
          var c = l.contactId ? contactById(l.contactId) : null;
          return '<tr><td data-label="언제">' + fmtWhen(l.at) + '</td>' +
            '<td data-label="무엇을"><span class="badge brand">' + (KIND_LABEL[l.kind] || l.kind) + '</span></td>' +
            '<td data-label="누구에게">' + (c ? esc(c.relation) + ' <span class="muted">' + esc(c.name) + '</span>' : (l.contactId ? '<span class="muted">삭제된 연락처</span>' : l.room ? esc(l.room) + ' <span class="muted">방</span>' : '—')) + '</td>' +
            '<td data-label="어떻게">' + (l.via === 'voice' ? '말로 "' + esc(l.heard) + '"' : '버튼') + '</td>' +
            '<td data-label="결과">' + (l.ok ? '<span class="badge ok">완료</span>' : '<span class="badge bad">못 알아들음</span>') + '</td></tr>';
        }).join('') + '</tbody></table>'
        : '<div class="empty">' + I.inbox + '<b>해당하는 기록이 없어요</b>어르신 화면에서 전화를 걸거나 말로 해 보면 여기에 쌓입니다.</div>') + '</div>';
  }
  function gPlan() {
    var done = state.release.filter(function (r) { return r.done; }).length;
    return '<div class="page-head"><div><h1>개발·배포 계획</h1><p>예상 기간 30일 기준. 이 시안의 화면을 그대로 안드로이드 앱으로 옮깁니다.</p></div></div>' +
      '<div class="two-col"><div class="card"><h2>4주 일정</h2><div class="timeline">' +
        window.PLAN.map(function (w) { return '<div class="wk"><div class="w">' + esc(w.week) + '</div><div><b>' + esc(w.title) + '</b><ul>' + w.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div></div>'; }).join('') +
      '</div></div>' +
      '<div class="grid"><div class="card"><h2>공개 배포 준비 (구글 플레이)</h2><div class="muted" style="font-size:14px">' + done + ' / ' + state.release.length + ' 완료</div><div class="progress"><i style="width:' + Math.round(done / state.release.length * 100) + '%"></i></div>' +
        state.release.map(function (r, i) { return '<label class="check' + (r.done ? ' done' : '') + '"><input type="checkbox" data-rel="' + i + '"' + (r.done ? ' checked' : '') + '><span>' + esc(r.label) + '</span></label>'; }).join('') +
      '</div><div class="card"><h2>공개 배포(상용화)에서 챙길 것</h2><ul class="plain">' +
        '<li><b>권한 심사</b> — 전화 걸기·마이크·연락처만 씁니다. 스토어 등록정보에 각 권한의 사용 목적을 적고, 개인정보 처리방침에 음성은 명령 인식에만 쓰고 저장하지 않는다는 범위를 밝힙니다.</li>' +
        '<li><b>비공개 테스트</b> — 구글 플레이 개인 개발자 계정은 공개 전에 일정 인원·기간의 비공개 테스트를 요구할 수 있습니다. 30일 일정 안에 들어가도록 2주차부터 테스트 트랙을 엽니다(계정 유형은 미팅에서 확인).</li>' +
        '<li><b>기기 범위</b> — 어르신 폰에 많은 저가형·구형 기기를 포함해 실기기로 확인하고, 지원 최소 안드로이드 버전을 정합니다.</li>' +
        '<li><b>무료 배포</b> — 광고·결제 없이 배포. 스토어 설명과 스크린샷도 큰 글씨로 만듭니다.</li>' +
      '</ul><a class="btn btn-soft btn-sm" href="#/guardian/setup">' + I.phone + '설치·권한 흐름 보기</a></div>' +
      '<div class="card"><h2>미팅에서 정할 것</h2><ul style="margin:0;padding-left:18px;color:var(--ink-2)">' +
        '<li>기본 홈 앱으로 쓸지, 일반 앱으로 둘지</li><li>영상통화를 어느 앱으로 연결할지</li><li>카카오톡 특정 방 바로가기를 보호자가 어떻게 등록할지</li><li>음성 명령을 항상 듣게 할지(배터리) / 버튼 눌렀을 때만 들을지</li><li>보호자 설정을 어르신 폰 안에 둘지, 가족 폰에서 원격으로 할지</li>' +
      '</ul></div></div></div>';
  }

  /* ───────── 동작 연결 ───────── */
  function startDial(id, type, via, heard, skipConfirm) {
    var c = contactById(id); if (!c) return;
    if (type === 'video' && !c.video) { toast(c.name + ' 님은 영상통화가 안 돼요. 일반 전화로 걸게요.'); type = 'call'; }
    if (via === 'voice' && state.settings.confirmBeforeCall && !skipConfirm) {
      go('#/senior/confirm/' + id + '?type=' + type + '&heard=' + encodeURIComponent(heard || '')); return;
    }
    addLog({ kind: type, contactId: id, via: via || 'button', heard: heard || '', ok: true });
    go('#/senior/call/' + id + '?type=' + type);
  }

  function handleSay(text) {
    var micBtn = document.getElementById('micBtn'), msg = document.getElementById('voiceMsg'), heardEl = document.getElementById('voiceHeard');
    if (micBtn) micBtn.classList.remove('listening');
    heardEl.innerHTML = '<div class="heard">"' + esc(text) + '"</div>';
    var r = parseCommand(text);
    var retry = document.getElementById('voiceRetry');
    if (retry) { retry.hidden = true; retry.innerHTML = ''; }
    if (!r.ok) {
      addLog({ kind: 'voice', contactId: null, via: 'voice', heard: text, ok: false });
      msg.innerHTML = r.reason === 'who' ? '누구에게 걸까요?' : '잘 못 알아들었어요.<br>누구에게 걸까요?';
      /* 다시 묻기: 자주 거는 가족을 큰 버튼으로 보여 주고, 다시 말할 수 있게 */
      var favs = state.contacts.filter(function (c) { return c.favorite; }).slice(0, 4);
      if (!favs.length) favs = state.contacts.slice(0, 4);
      if (retry) {
        retry.innerHTML = '<div class="retry-title">이 중에 계시면 눌러 주세요</div>' +
          '<div class="retry-list">' + favs.map(function (c) {
            return '<button class="crow" data-dial="' + c.id + '" data-type="call" data-via="voice" data-heard="' + esc(text) + '">' + avatar(c, 52) +
              '<span><span class="nm">' + esc(c.relation) + '</span><span class="rl">' + esc(c.name) + '</span></span><span class="go" style="background:var(--t-call)">' + I.call + '</span></button>';
          }).join('') + '</div>' +
          '<button class="big-btn no" id="againBtn" style="width:100%">' + I.mic + '다시 말하기</button>' +
          '<div class="ph-meta">"첫째 아들"처럼 부르는 이름으로 말씀하시면 더 잘 알아들어요.</div>';
        retry.hidden = false;
        var sl = document.getElementById('sayList'); if (sl) sl.hidden = true;
        document.getElementById('againBtn').onclick = function () {
          retry.hidden = true; heardEl.innerHTML = '';
          if (micBtn) micBtn.classList.add('listening');
          msg.innerHTML = '듣고 있어요…';
          if (sl) sl.hidden = false;
        };
      }
      return;
    }
    msg.textContent = '알아들었어요';
    setTimeout(function () {
      if (r.intent === 'call' || r.intent === 'video') startDial(r.contact.id, r.intent, 'voice', text);
      else if (r.intent === 'kakaoRoom') go('#/senior/kakao/' + r.room.id + '?heard=' + encodeURIComponent(text));
      else { addLog({ kind: r.intent, contactId: null, via: 'voice', heard: text, ok: true }); go(TILE_ROUTE[r.intent]); }
    }, 600);
  }

  function tickClock() {
    var d = new Date(), days = ['일', '월', '화', '수', '목', '금', '토'];
    var h = d.getHours(), m = d.getMinutes();
    var t = (h < 12 ? '오전 ' : '오후 ') + ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m;
    var a = document.getElementById('clkTime'), b = document.getElementById('clkDate'), sb = document.getElementById('sbTime');
    if (a) a.textContent = t;
    if (b) b.textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + days[d.getDay()] + '요일';
    if (sb) sb.textContent = ((h % 12) || 12) + ':' + (m < 10 ? '0' : '') + m;
  }

  function after(p, q) {
    if (p[0] === 'senior' || p[1] === 'settings') { tickClock(); timers.push(setInterval(tickClock, 10000)); }
    if (p[0] === 'senior' && p[1] === 'call') {
      var st = document.getElementById('callState'), box = document.getElementById('callBox');
      var sec = box && box.getAttribute('data-live') === '1' ? 3 : 0;
      timers.push(setInterval(function () {
        sec++;
        if (sec === 3 && box) box.classList.add('live');
        if (st) st.textContent = sec < 3 ? '연결하는 중…' : '통화 중 ' + mmss(sec - 3);
      }, 1000));
      var loud = document.getElementById('btnLoud'), flip = document.getElementById('btnFlip');
      if (!box) return;
      loud.onclick = function () {
        var on = loud.getAttribute('aria-pressed') !== 'true';
        loud.setAttribute('aria-pressed', on); loud.classList.toggle('on', on);
        loud.querySelector('span').textContent = on ? '소리 크게 켜짐' : '소리 크게';
        toast(on ? '스피커로 크게 들려요.' : '원래 소리로 돌렸어요.');
      };
      if (flip) flip.onclick = function () {
        var back = box.classList.toggle('flipped');
        toast(back ? '뒤 카메라로 바꿨어요. 보이는 걸 보여 주세요.' : '앞 카메라로 바꿨어요.');
      };
      document.getElementById('endCall').onclick = function () { toast('통화를 마쳤어요. 기록이 저장됐어요.'); go('#/senior/home'); };
    }
    if (p[0] === 'senior' && p[1] === 'music') bindMusic();
    if (p[0] === 'senior' && p[1] === 'kakao' && !p[2]) {
      document.getElementById('openKakao').onclick = function () { addLog({ kind: 'kakao', contactId: null, via: 'button', heard: '', ok: true }); toast('실제 앱에서는 여기서 카카오톡 첫 화면이 열립니다.'); };
    }
    if (p[0] === 'senior' && p[1] === 'kakao' && p[2]) {
      var room = (state.kakaoRooms || []).filter(function (r) { return r.id === p[2]; })[0];
      if (room) {
        addLog({ kind: 'kakao', contactId: null, via: q.heard ? 'voice' : 'button', heard: q.heard || '', ok: true, room: room.name });
        var steps = document.querySelectorAll('#roomSteps li'), n = 0;
        timers.push(setInterval(function () {
          n++;
          if (n < steps.length) steps[n].classList.add('on');
          if (n === steps.length - 1) {
            document.getElementById('roomMsg').innerHTML = '\'' + esc(room.name) + '\'<br>방에 들어왔어요';
            toast('실제 앱에서는 여기서 카카오톡 ' + room.name + ' 방이 열립니다.');
          }
        }, 700));
      }
    }
    if (p[0] === 'senior' && p[1] === 'voice') {
      var mic = document.getElementById('micBtn');
      mic.onclick = function () {
        mic.classList.add('listening');
        document.getElementById('voiceMsg').innerHTML = '듣고 있어요…';
        document.getElementById('voiceHeard').innerHTML = '';
        document.getElementById('sayList').hidden = false;
      };
      document.getElementById('sayForm').onsubmit = function (e) {
        e.preventDefault(); var v = document.getElementById('sayInput').value.trim(); if (v) handleSay(v);
      };
      /* ?say=… — 그 말을 한 상태로 바로 연다(시연·검수용 바로가기) */
      if (q.say) handleSay(q.say);
    }
    if (p[0] === 'guardian') {
      var sf = document.getElementById('searchForm');
      if (sf) {
        var si = document.getElementById('searchInput'), deb;
        sf.onsubmit = function (e) { e.preventDefault(); };
        si.oninput = function () { clearTimeout(deb); deb = setTimeout(function () { go('#/guardian/contacts' + (si.value.trim() ? '?q=' + encodeURIComponent(si.value.trim()) : '')); setTimeout(function () { var n = document.getElementById('searchInput'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 0); }, 300); };
      }
      var add = document.getElementById('addContact');
      if (add) add.onclick = function () { contactModal(null); };
    }
  }

  function bindMusic() {
    function paint() {
      var t = state.music[player.idx];
      var bar = document.getElementById('mBar'); if (!bar) return;
      bar.style.width = (player.pos / t.length * 100).toFixed(1) + '%';
      document.getElementById('mTime').textContent = mmss(player.pos) + ' / ' + mmss(t.length);
    }
    function select(i, play) { player.idx = (i + state.music.length) % state.music.length; player.pos = 0; player.playing = play; render(); }
    document.getElementById('mPlay').onclick = function () { player.playing = !player.playing; render(); };
    document.getElementById('mPrev').onclick = function () { select(player.idx - 1, player.playing); };
    document.getElementById('mNext').onclick = function () { select(player.idx + 1, player.playing); };
    document.querySelectorAll('[data-track]').forEach(function (b) {
      b.onclick = function () { var k = +b.getAttribute('data-track'); if (k === player.idx) { player.playing = !player.playing; render(); } else select(k, true); };
    });
    paint();
    if (player.playing) timers.push(setInterval(function () {
      player.pos++;
      if (player.pos >= state.music[player.idx].length) { select(player.idx + 1, true); return; }
      paint();
    }, 1000));
  }

  /* 위임 이벤트 */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-go],[data-dial],[data-say],[data-fav],[data-edit],[data-del],[data-size],[data-move],[data-logf],[data-setup]');
    if (!el || el.disabled) return;
    if (el.hasAttribute('data-setup')) {
      var sk = el.getAttribute('data-setup'), sv = el.getAttribute('data-val');
      state.setup[sk] = sv; save(); render();
      var msgs = { launcher: sv === 'yes' ? '이제 홈 버튼을 누르면 쉬운폰 화면이 나옵니다.' : '일반 앱으로 씁니다. 바탕화면 아이콘으로 실행해요.', mic: sv === 'yes' ? '마이크 허용 — "말로 하기"를 쓸 수 있어요.' : '마이크 거부 — 어르신 홈에서 "말로 하기"를 숨겼어요.', call: sv === 'yes' ? '전화 허용 — 누르면 바로 걸려요.' : '전화 거부 — 번호가 입력된 전화 화면까지만 열려요.', contacts: sv === 'yes' ? '연락처 허용 — 주소록에서 가족을 고를 수 있어요.' : '연락처 거부 — 보호자가 직접 입력해 등록해요.' };
      toast(msgs[sk]); return;
    }
    if (el.hasAttribute('data-go')) { go(el.getAttribute('data-go')); return; }
    if (el.hasAttribute('data-dial')) {
      startDial(el.getAttribute('data-dial'), el.getAttribute('data-type'), el.getAttribute('data-via') || 'button', el.getAttribute('data-heard') || '', !!el.getAttribute('data-noconfirm'));
      return;
    }
    if (el.hasAttribute('data-say')) { handleSay(el.getAttribute('data-say')); return; }
    if (el.hasAttribute('data-fav')) {
      var c = contactById(el.getAttribute('data-fav')); c.favorite = !c.favorite; save(); render();
      toast(c.favorite ? c.relation + ' — 홈 화면에 표시해요' : c.relation + ' — 홈 화면에서 숨겼어요'); return;
    }
    if (el.hasAttribute('data-edit')) { contactModal(contactById(el.getAttribute('data-edit'))); return; }
    if (el.hasAttribute('data-del')) {
      var d = contactById(el.getAttribute('data-del'));
      if (confirm(d.name + '(' + d.relation + ') 님을 삭제할까요?\n어르신이 이 호칭으로 부르면 더 이상 알아듣지 못합니다.')) {
        state.contacts = state.contacts.filter(function (x) { return x.id !== d.id; }); save(); render(); toast('삭제했어요.');
      }
      return;
    }
    if (el.hasAttribute('data-size')) { state.settings.textSize = el.getAttribute('data-size'); save(); render(); toast('글자 크기를 바꿨어요.'); return; }
    if (el.hasAttribute('data-move')) {
      var i = +el.getAttribute('data-move'), j = i + (+el.getAttribute('data-dir')), arr = state.settings.homeButtons;
      var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; save(); render(); toast('버튼 순서를 바꿨어요.'); return;
    }
    if (el.hasAttribute('data-logf')) { go('#/guardian/log?f=' + el.getAttribute('data-logf')); return; }
  });
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (el.hasAttribute('data-set')) {
      state.settings[el.getAttribute('data-set')] = el.checked; save(); render(); toast('저장했어요.');
    } else if (el.hasAttribute('data-btn')) {
      var b = state.settings.homeButtons[+el.getAttribute('data-btn')];
      var onCount = state.settings.homeButtons.filter(function (x) { return x.on; }).length;
      if (!el.checked && onCount <= 2) { el.checked = true; toast('버튼은 최소 2개가 필요해요.'); return; }
      b.on = el.checked; save(); render(); toast(b.label + ' 버튼을 ' + (b.on ? '보이게' : '숨기게') + ' 했어요.');
    } else if (el.hasAttribute('data-rel')) {
      state.release[+el.getAttribute('data-rel')].done = el.checked; save(); render();
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { var m = document.querySelector('.modal-bg'); if (m) m.remove(); }
  });

  document.getElementById('resetBtn').onclick = function () {
    if (!confirm('모든 변경을 지우고 처음 상태로 되돌릴까요?')) return;
    state = freshState(); player = { idx: 0, playing: false, pos: 0 }; save(); render(); toast('데모를 처음 상태로 되돌렸어요.');
  };

  window.addEventListener('hashchange', render);
  render();
})();
