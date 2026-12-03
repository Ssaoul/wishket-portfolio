/* 학원별 QR·링크 교재 주문몰 — 제안용 정적 시안 */
(function () {
  'use strict';
  const KEY = 'qrbook.v3';
  const $view = document.getElementById('view');

  /* ───────── 저장소 ───────── */
  function seedDB() {
    const d = JSON.parse(JSON.stringify(window.SEED));
    // 이 기기에서 주문한 것으로 표시할 시드 주문 2건(학부모 화면 '내 주문' 시연용)
    const mine = d.orders.filter((o) => o.academyId === 'a01' && o.payStatus === '결제완료').slice(0, 2);
    mine.forEach((o) => { o.feedback = null; });
    if (mine[0]) mine[0].shipStatus = '배송중';
    d.myOrders = mine.map((o) => o.no);
    d.cart = { academyId: null, courseId: null, items: {} }; // 첫 진입은 빈 장바구니
    d.seq = 200;
    d.ui = { academyId: 'a01' };
    return d;
  }
  function load() {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v && v.books) return v; } catch (e) { /* 무시 */ }
    return seedDB();
  }
  let DB = load();
  // 모든 목록의 기준 순서: 주문일시(분까지) 최신순. 새 주문은 맨 앞에 붙고, 저장할 때마다 다시 맞춘다.
  const byTimeDesc = (a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : b.no.localeCompare(a.no));
  const save = () => { DB.orders.sort(byTimeDesc); localStorage.setItem(KEY, JSON.stringify(DB)); };
  save();

  /* ───────── 유틸 ───────── */
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = (n) => (n || 0).toLocaleString('ko-KR') + '원';
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (iso, withTime) => { const d = new Date(iso); return d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate()) + (withTime === false ? '' : ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes())); };
  const maskName = (n) => (n.length <= 2 ? n[0] + '*' : n[0] + '*'.repeat(n.length - 2) + n[n.length - 1]);
  const maskPhone = (p) => p.replace(/^(\d{3})-?\d{3,4}-?(\d{4})$/, '$1-****-$2');
  const normPhone = (p) => { const d = String(p).replace(/\D/g, ''); return /^01\d{8,9}$/.test(d) ? d.slice(0, 3) + '-' + d.slice(3, d.length - 4) + '-' + d.slice(-4) : null; };
  const academy = (id) => DB.academies.find((a) => a.id === id);
  const academyByCode = (c) => DB.academies.find((a) => a.code === c);
  const book = (id) => DB.books.find((b) => b.id === id);
  const course = (id) => DB.courses.find((c) => c.id === id);
  const order = (no) => DB.orders.find((o) => o.no === no);
  const qty = (o) => o.items.reduce((t, i) => t + i.qty, 0);
  const paid = (o) => o.total + (o.shipFee || 0);
  // 화면·QR·복사에 쓰는 주소는 운영 형태. 도메인은 계약 후 총판 도메인으로 연결한다.
  // (시연 화면 이동은 상대 해시 '#/s/코드' 링크로 한다)
  const ORDER_HOST = 'order.edubook-dist.kr'; // 시연용 가상 도메인 — 계약 후 총판 도메인으로 교체
  const dispUrl = (code) => ORDER_HOST + '/s/' + code;
  const shopUrl = (code) => 'https://' + dispUrl(code);
  const levelOf = (g) => g[0]; // 초·중·고
  const SHIP = ['주문접수', '포장중', '배송중', '배송완료'];
  const SUBJECTS = ['국어', '영어', '수학', '과학', '사회'];
  const PAYS = ['신용카드', '카카오페이', '네이버페이', '토스페이', '계좌이체', '휴대폰결제'];
  const verified = () => sessionStorage.getItem('qrbook.phone');

  const I = {
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    qr: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM18 18h3v3h-3zM14 20h2M20 14v2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
    cart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 4h2.5l2.2 11h10.6L20.5 8H7"/><circle cx="9.5" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/></svg>',
    card: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/></svg>',
    truck: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 6h12v10H2zM14 9h4l3 3.5V16h-7z"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
    school: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>',
    chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 7.5h.01"/></svg>',
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 4v12M7 11l5 5 5-5M4 20h16"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2M7 14h10v7H7z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3L12 17.1l-5.7 3.1 1.2-6.3L2.8 9.5l6.4-.8z"/></svg>',
    refund: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9h12a4 4 0 0 1 0 8H9M4 9l4-4M4 9l4 4"/></svg>',
    msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M3 13l3-8h12l3 8v6H3zM3 13h5l1 2h6l1-2h5"/></svg>'
  };

  /* 교재 표지 — 실사 이미지(b.img)가 없으면 서지정보로 그린 SVG */
  function wrapTitle(t, max) {
    const out = []; let cur = '';
    t.split(' ').forEach((w) => {
      if ((cur + ' ' + w).trim().length > max && cur) { out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    });
    if (cur) out.push(cur);
    return out.slice(0, 4);
  }
  /* 출판사마다 시리즈 디자인이 다르고, 교재마다 색이 다르다(실제 서가처럼). b.img 가 있으면 실사 이미지를 쓴다. */
  const PAL = { b01: ['#e94f37', '#fff4e8', '#2b2b2b'], b02: ['#0f7c8c', '#e6f6f4', '#0d3b43'], b03: ['#3a5bd9', '#eef1ff', '#1b2559'], b04: ['#1d2b4f', '#e7c56b', '#ffffff'],
    b05: ['#6c3fb5', '#ffd84d', '#ffffff'], b06: ['#ff8a3d', '#fff1e3', '#3d2410'], b07: ['#2fa36b', '#eafaf1', '#13402a'], b08: ['#c2185b', '#fde7ef', '#4a0b24'],
    b09: ['#f2b705', '#fff9e0', '#3b2f00'], b10: ['#4caf8e', '#f1fbf6', '#173d30'], b11: ['#ff6f91', '#fff0f4', '#4a1626'], b12: ['#3b3b58', '#d9b45a', '#ffffff'],
    b13: ['#00897b', '#d6f5ef', '#ffffff'], b14: ['#7a3e2b', '#e9cf9e', '#ffffff'], b15: ['#2c3e50', '#5dade2', '#ffffff'] };
  const MOTIF = { 수학: ['π', '∑', 'x²', '√'], 영어: ['A', 'b', 'C', 'Ee'], 국어: ['가', '글', 'ㄱ', '말'], 과학: ['⚛', 'H₂O', '△', '∿'], 사회: ['◎', '▲', '■', '●'] };
  function hashPal(id) { let h = 0; String(id).split('').forEach((c) => { h = (h * 31 + c.charCodeAt(0)) % 360; }); return ['hsl(' + h + ',55%,42%)', 'hsl(' + h + ',60%,94%)', '#1b1b1b']; }
  function cover(b, cls) {
    if (b.img) return '<span class="cover ' + (cls || '') + '" aria-hidden="true"><img src="' + esc(b.img) + '" alt="" loading="lazy"></span>';
    const [c1, c2, c3] = PAL[b.id] || hashPal(b.id);
    const gid = 'cg' + b.id + (cls || '');
    const lines = wrapTitle(b.title, 7);
    const m = MOTIF[b.subject] || MOTIF.사회;
    const T = (x, y, s, fill, txt, w, anchor) => '<text x="' + x + '" y="' + y + '" font-size="' + s + '" font-weight="' + (w || 800) + '" fill="' + fill + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' font-family="Malgun Gothic,Apple SD Gothic Neo,sans-serif">' + esc(txt) + '</text>';
    const titleLines = (x, y0, s, fill, anchor) => lines.map((l, i) => T(x, y0 + i * (s + 4), s, fill, l, 800, anchor)).join('');
    let art = '';
    switch (b.publisher) {
      case '솔빛에듀': // 상단 흰 띠 + 하단 색 블록 + 큰 학년 숫자
        art = '<rect width="120" height="160" fill="' + c2 + '"/><rect y="92" width="120" height="68" fill="' + c1 + '"/>' +
          T(14, 22, 8, c1, '개념 기본서', 700) + titleLines(14, 44, 13, c3) +
          '<text x="108" y="150" font-size="54" font-weight="900" fill="rgba(255,255,255,.25)" text-anchor="end" font-family="Georgia,serif">' + esc(m[0]) + '</text>' +
          T(14, 112, 9, '#fff', b.grade + ' ' + b.subject, 700) + T(14, 150, 8, 'rgba(255,255,255,.9)', b.publisher, 600);
        break;
      case '다온학습': // 사선 띠 + 흰 라벨 박스
        art = '<rect width="120" height="160" fill="' + c1 + '"/><path d="M0 118 L120 70 L120 96 L0 144Z" fill="' + c2 + '" opacity=".35"/>' +
          '<rect x="10" y="20" width="100" height="' + (22 + lines.length * 17) + '" rx="6" fill="#fff"/>' + titleLines(18, 40, 13, c1) +
          T(12, 150, 8, '#fff', b.publisher + ' · ' + b.grade, 700) + '<circle cx="100" cy="134" r="13" fill="#fff" opacity=".9"/>' + T(100, 138, 10, c1, m[1], 800, 'middle');
        break;
      case '마루교육': // 짙은 바탕 + 금색 테두리 + 가운데 정렬
        art = '<rect width="120" height="160" fill="' + c1 + '"/><rect x="8" y="8" width="104" height="144" fill="none" stroke="' + c2 + '" stroke-width="1.2"/><rect x="11" y="11" width="98" height="138" fill="none" stroke="' + c2 + '" stroke-width=".5"/>' +
          T(60, 30, 8, c2, '— ' + b.subject + ' —', 600, 'middle') + titleLines(60, 62, 13, c3, 'middle') +
          '<line x1="44" y1="118" x2="76" y2="118" stroke="' + c2 + '"/>' + T(60, 138, 8, c2, b.publisher, 600, 'middle');
        break;
      case '한결출판': // 세로 2단 + 큰 원
        art = '<rect width="120" height="160" fill="' + c2 + '"/><rect width="46" height="160" fill="' + c1 + '"/><circle cx="84" cy="122" r="30" fill="' + c1 + '" opacity=".18"/><circle cx="84" cy="122" r="17" fill="' + c1 + '" opacity=".3"/>' +
          '<text x="23" y="40" font-size="20" font-weight="900" fill="#fff" text-anchor="middle" font-family="Georgia,serif">' + esc(m[2]) + '</text>' +
          T(23, 150, 7, '#fff', b.publisher, 700, 'middle') + T(52, 24, 7, c1, b.grade + ' ' + b.subject, 700) +
          lines.map((l, i) => T(52, 44 + i * 14, 10.5, '#222', l, 800)).join('');
        break;
      default: // 새봄북스 — 파스텔 + 둥근 도형
        art = '<rect width="120" height="160" fill="' + c2 + '"/><circle cx="98" cy="20" r="34" fill="' + c1 + '" opacity=".85"/><circle cx="18" cy="138" r="26" fill="' + c1 + '" opacity=".35"/><circle cx="60" cy="128" r="10" fill="' + c1 + '" opacity=".5"/>' +
          T(98, 26, 15, '#fff', m[3], 900, 'middle') + titleLines(12, 64, 13, c3) + T(12, 152, 8, c1, b.publisher, 700);
    }
    return '<span class="cover ' + (cls || '') + '" aria-hidden="true"><svg viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".06" stop-color="#fff" stop-opacity=".18"/><stop offset=".1" stop-color="#000" stop-opacity=".06"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient></defs>' +
      art + '<rect width="120" height="160" fill="url(#' + gid + ')"/></svg></span>';
  }

  /* 토스트·모달 */
  let toastT;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.innerHTML = I.check + '<span>' + esc(msg) + '</span>';
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('on'), 2600);
  }
  const $modal = document.getElementById('modal');
  let MA = {};
  function modal(html, actions, wide) {
    MA = actions || {};
    $modal.innerHTML = '<div class="modal-box ' + (wide ? 'wide' : '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    $modal.hidden = false;
    const f = $modal.querySelector('input,select,textarea,button');
    if (f) f.focus();
  }
  function closeModal() { $modal.hidden = true; $modal.innerHTML = ''; MA = {}; }
  $modal.addEventListener('click', (e) => {
    if (e.target === $modal) return closeModal();
    const el = e.target.closest('[data-m]');
    if (!el) return;
    if (el.dataset.m === 'close') return closeModal();
    if (MA[el.dataset.m]) MA[el.dataset.m](el, e);
  });
  $modal.addEventListener('input', (e) => { if (MA._input) MA._input(e.target); });
  $modal.addEventListener('change', (e) => { if (MA._change) MA._change(e.target); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$modal.hidden) closeModal(); });

  function download(name, text, type) {
    const blob = new Blob([text], { type: type || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function copy(text, msg) {
    const done = () => toast(msg || '복사했습니다');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => fallback());
    else fallback();
    function fallback() {
      const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) { /* 무시 */ }
      ta.remove(); done();
    }
  }
  const empty = (title, desc, icon) => '<div class="empty">' + (icon || I.inbox) + '<b>' + esc(title) + '</b>' + (desc ? '<p class="small">' + desc + '</p>' : '') + '</div>';
  // 마지막 단계 이름은 받는 방법에 따라 다르다: 학원 일괄 수령 = '학원 도착', 가정 택배 = '배송완료'.
  // 저장값은 '배송완료' 하나로 두고, 모든 화면(학부모·학원·관리자)이 이 함수로 같은 이름을 쓴다.
  const shipName = (s, delivery) => (s === '배송완료' && delivery === '학원 일괄 수령' ? '학원 도착' : s);
  const DONE_LABEL = '배송완료·학원 도착'; // 받는 방법이 섞인 집계·필터용
  const badgeShip = (s, delivery) => '<span class="badge ' + ({ 주문접수: 'b-warn', 포장중: 'b-accent', 배송중: 'b-info', 배송완료: 'b-ok', 주문취소: '' }[s] || '') + '">' + esc(delivery === '*' && s === '배송완료' ? DONE_LABEL : shipName(s, delivery)) + '</span>';
  const badgePay = (s) => '<span class="badge ' + ({ 결제완료: 'b-ok', 환불요청: 'b-bad', 환불완료: '' }[s] || '') + '">' + esc(s) + '</span>';
  const badgeStock = (s) => '<span class="badge ' + ({ 충분: 'b-ok', 소량: 'b-warn', 품절: 'b-bad' }[s] || '') + '">재고 ' + esc(s) + '</span>';
  const stars = (n) => '<span class="stars" aria-label="' + n + '점">' + '★'.repeat(n) + '<span style="color:#ddd">' + '★'.repeat(5 - n) + '</span></span>';

  /* ───────── 라우터 ───────── */
  let A = {}; // 현재 화면의 액션
  function parse() {
    const raw = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = raw.split('?');
    const q = {};
    (qs || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { path: path || '/', q };
  }
  const go = (h) => { location.hash = h; };
  function setQuery(q) {
    const { path } = parse();
    const s = Object.keys(q).filter((k) => q[k] != null && q[k] !== '').map((k) => k + '=' + encodeURIComponent(q[k])).join('&');
    history.replaceState(null, '', '#' + path + (s ? '?' + s : ''));
    render(true);
  }

  const routes = [
    [/^\/$/, home],
    [/^\/c$/, customerHome],
    [/^\/s\/([A-Za-z0-9]+)$/, shop],
    [/^\/s\/([A-Za-z0-9]+)\/book\/(\w+)$/, bookDetail],
    [/^\/cart$/, cartPage],
    [/^\/checkout$/, checkout],
    [/^\/done\/([\w-]+)$/, donePage],
    [/^\/my$/, myOrders],
    [/^\/lookup$/, lookup],
    [/^\/order\/([\w-]+)$/, orderDetail],
    [/^\/academy$/, academyHome],
    [/^\/admin$/, adminDash],
    [/^\/admin\/academies$/, adminAcademies],
    [/^\/admin\/academies\/(\w+)$/, adminAcademy],
    [/^\/admin\/books$/, adminBooks],
    [/^\/admin\/orders$/, adminOrders],
    [/^\/admin\/payments$/, adminPayments],
    [/^\/admin\/shipping$/, adminShipping]
  ];
  function roleOf(path, q) {
    if (q.role) return q.role;
    if (path === '/') return 'guide';
    if (path.startsWith('/admin')) return 'admin';
    if (path.startsWith('/academy')) return 'academy';
    return 'customer';
  }
  function renderTabs(role) {
    const tabs = [['guide', '#/', '안내', '안내'], ['customer', '#/c', '학부모·수강생', '학부모'], ['academy', '#/academy', '학원', '학원'], ['admin', '#/admin', '총판 관리자', '총판']];
    document.getElementById('roleTabs').innerHTML = tabs.map(([r, h, l, s]) => '<a href="' + h + '" class="' + (r === role ? 'on' : '') + '"' + (r === role ? ' aria-current="page"' : '') + ' title="' + l + '로 보기"><span class="lg">' + l + '</span><span class="sm">' + s + '</span></a>').join('');
  }
  function render(keepScroll) {
    const { path, q } = parse();
    const y = window.scrollY;
    A = {};
    let html = null;
    for (const [re, fn] of routes) {
      const m = path.match(re);
      if (m) { html = fn(q, ...m.slice(1)); break; }
    }
    if (html == null) html = '<div class="card">' + empty('화면을 찾을 수 없습니다', '<a href="#/">처음 화면으로</a>') + '</div>';
    $view.innerHTML = html;
    renderTabs(roleOf(path, q));
    if (A._mount) A._mount();
    if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', () => render(false));
  $view.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (el && A[el.dataset.a]) { e.preventDefault(); A[el.dataset.a](el, e); }
  });
  $view.addEventListener('change', (e) => { const el = e.target.closest('[data-c]'); if (el && A[el.dataset.c]) A[el.dataset.c](el, e); });
  $view.addEventListener('input', (e) => { const el = e.target.closest('[data-i]'); if (el && A[el.dataset.i]) A[el.dataset.i](el, e); });
  document.getElementById('resetBtn').addEventListener('click', () => {
    modal('<h2>데모를 처음 상태로 되돌릴까요?</h2><p class="muted">등록한 학원·교재, 주문, 배송 상태 변경이 모두 시드 데이터로 돌아갑니다.</p><div class="modal-f"><button class="btn btn-ghost" data-m="close">취소</button><button class="btn" data-m="ok">초기화</button></div>', {
      ok: () => { localStorage.removeItem(KEY); sessionStorage.removeItem('qrbook.phone'); DB = seedDB(); save(); closeModal(); go('#/'); render(); toast('데모를 초기화했습니다'); }
    });
  });

  /* ═════════ 안내(첫 화면) ═════════ */
  const REQS = [
    ['관리자', '거래 중인 학원을 등록하면 학원별 전용 주문 URL이 자동으로 생성됩니다.', '#/admin/academies', '학원 관리'],
    ['관리자', '학원마다 전용 주문 페이지로 들어가는 QR을 함께 제공합니다.', '#/admin/academies/a01', '학원 상세 · QR'],
    ['관리자', '출판사, 정가, 판매가, 재고 상태를 등록·수정합니다.', '#/admin/books', '교재 관리'],
    ['관리자', '학년·과목·교재를 학원별로 매칭합니다.', '#/admin/academies/a01', '학원 상세 · 강좌별 교재'],
    ['관리자', '학원명, 교재명, 수량, 수강생 이름, 연락처를 한눈에 보는 집계표', '#/admin/orders', '주문 집계'],
    ['관리자', '결제 내역을 상세히 조회·관리합니다.', '#/admin/payments', '결제·환불'],
    ['관리자', '배송 상태를 즉시 입력·관리합니다.', '#/admin/shipping', '배송 관리'],
    ['관리자', '배송 상태를 즉시 입력 (휴대폰 현장 입력)', '#/admin/shipping?mode=field', '배송 관리 · 현장 입력'],
    ['주문 웹', 'QR 스캔 또는 문자·카카오톡으로 받은 학원별 고유 링크로 접속 · 앱 설치와 로그인 없이 주문', '#/s/HB7K2Q', '학원 전용 주문 페이지'],
    ['주문 웹', '초·중·고 학년을 고르면 해당 학원·강좌의 지정 교재만 노출됩니다.', '#/s/HB7K2Q?grade=' + encodeURIComponent('중2') + '&course=c01', '학년·강좌 선택'],
    ['주문 웹', '주문 중 교재 상세 정보를 볼 수 있습니다.', '#/s/HB7K2Q/book/b01', '교재 상세'],
    ['주문 웹', '교재를 장바구니에 담고', '#/cart?fill=c01', '장바구니(수량 변경·삭제)'],
    ['주문 웹', '주문자·연락처를 입력해 일괄 주문합니다.', '#/checkout?fill=c01', '주문서'],
    ['주문 웹', '(설계 반영) 수강생 본인이 만 14세 미만이면 보호자 동의', '#/checkout?fill=c01&buyer=student&u14=1', '주문서 · 보호자 동의 분기'],
    ['결제', 'PG사 전자결제 연동 · 다양한 결제 수단을 지원합니다.', '#/checkout?fill=c01', '주문서 · 결제 수단'],
    ['주문 웹', '주문 내역이 자동 저장되고 다시 확인할 수 있습니다.', '#/my', '내 주문 내역'],
    ['주문 웹', '로그인 없이 주문한 수강생·학부모가 주문 내역을 다시 확인하는 방법', '#/lookup', '휴대폰 인증 주문 조회'],
    ['주문 웹', '주문 완료 후 간단한 피드백을 남길 수 있습니다.', '#/my', '내 주문 · 피드백'],
    ['결제', '결제 내역을 쉽게 조회합니다. / 환불을 처리합니다.', '#/admin/payments', '결제·환불'],
    ['핵심 과업', '학원·수강생 주문 집계와 배송 상태 관리', '#/admin', '대시보드']
  ];
  function home() {
    return '<section class="hero"><div><div class="kicker">학원별 QR·링크 교재 주문몰</div>' +
      '<h1>학원은 링크만 보내고,<br>학부모는 학년만 고르면 끝.</h1>' +
      '<p>학원마다 전용 주문 페이지와 QR이 자동으로 만들어집니다. 수강생·학부모는 앱 설치나 회원가입 없이 그 학원·그 반의 지정 교재만 보고 바로 결제합니다. 총판은 주문·결제·배송을 한 화면에서 관리합니다.</p>' +
      '<div class="row" style="margin-top:18px"><a class="btn btn-accent btn-lg" href="#/s/HB7K2Q">학부모 화면으로 주문해 보기</a><a class="btn btn-ghost btn-lg" href="#/admin">총판 관리자 화면</a></div></div>' +
      '<div class="hero-flow">' +
      '<div>' + I.qr + '<span><b>① QR·링크로 접속</b>학원이 문자·카톡·안내문으로 전달</span></div>' +
      '<div>' + I.school + '<span><b>② 학년·강좌 선택</b>그 반의 지정 교재만 표시</span></div>' +
      '<div>' + I.card + '<span><b>③ 장바구니 → 결제</b>카드·간편결제·계좌이체</span></div>' +
      '<div>' + I.truck + '<span><b>④ 총판 집계·배송</b>학원별·교재별 집계, 배송 상태 입력</span></div></div></section>' +

      '<div class="grid g2" style="margin-top:24px">' +
      '<section class="card"><div class="card-h"><h2>시연 가이드</h2><span class="muted small">약 3분</span></div><ol class="steps">' +
      '<li><div><b>학원 등록 → 링크·QR 자동 생성</b><p>총판 관리자 › 학원 관리에서 [학원 등록]. 등록 즉시 전용 주소와 QR이 생깁니다.</p></div><a class="btn btn-sm btn-ghost" href="#/admin/academies">열기</a></li>' +
      '<li><div><b>학부모로 주문하기</b><p>한별수학학원 링크로 들어가 <b>중2 → 중2 수학 정규반</b>을 고르고 교재를 담아 결제해 보세요.</p></div><a class="btn btn-sm btn-ghost" href="#/s/HB7K2Q">열기</a></li>' +
      '<li><div><b>로그인 없이 주문 다시 보기</b><p>내 주문에서 방금 주문 확인·피드백. 다른 기기라면 휴대폰 번호 인증으로 조회합니다.</p></div><a class="btn btn-sm btn-ghost" href="#/my">열기</a></li>' +
      '<li><div><b>총판이 집계·배송 처리</b><p>주문 집계표에서 방금 주문을 찾고, 배송 관리 › [현장 입력(휴대폰)]에서 버튼 한 번으로 [포장중]으로 바꿔 보세요.</p></div><a class="btn btn-sm btn-ghost" href="#/admin/shipping?mode=field">열기</a></li>' +
      '<li><div><b>환불 처리</b><p>결제·환불에서 [환불 요청] 건을 열어 환불을 처리하면 학부모 화면에도 바로 반영됩니다.</p></div><a class="btn btn-sm btn-ghost" href="#/admin/payments">열기</a></li>' +
      '</ol></section>' +
      '<section class="card"><div class="card-h"><h2>설계에 미리 반영한 것</h2></div><div class="stack small">' +
      '<div class="notice info">' + I.book + '<div><b>도서정가제 한도 검사</b><br>판매가를 정가의 10%보다 더 깎아 입력하면 저장되지 않습니다. 쿠폰·적립금 기능은 일부러 넣지 않았습니다.</div></div>' +
      '<div class="notice info">' + I.user + '<div><b>만 14세 미만 주문자 보호자 동의</b><br>수강생 본인이 주문하고 만 14세 미만이면 보호자 이름과 동의를 받아야 결제됩니다.</div></div>' +
      '<div class="notice info">' + I.lock + '<div><b>주문번호만으로는 조회되지 않게</b><br>다른 기기에서 조회할 땐 휴대폰 인증번호를 확인합니다. 주문한 기기에는 자동 저장됩니다.</div></div>' +
      '<div class="notice info">' + I.refund + '<div><b>7일 이내 취소·환불 창구</b><br>배송 전이면 학부모가 바로 취소, 배송 후에는 환불 요청 → 총판이 처리합니다.</div></div>' +
      '</div></section></div>' +

      '<section class="card" style="margin-top:24px"><details class="req-acc"' + (window.innerWidth > 720 ? ' open' : '') + '><summary><span><h2>요구사항 ↔ 화면 대응표</h2><span class="muted small">발주 문구 그대로 · 누르면 해당 화면으로 이동</span></span>' +
      '<span class="req-sum">' + ['관리자', '주문 웹', '결제', '핵심 과업'].map((k) => '<span class="badge b-info">' + k + ' ' + REQS.filter((r) => r[0] === k).length + '</span>').join('') + '<span class="req-toggle small"></span></span></summary>' +
      '<div class="table-wrap" style="margin-top:14px"><table class="t req-t"><thead><tr><th>구분</th><th>발주 요구사항</th><th>확인할 화면</th></tr></thead><tbody>' +
      REQS.map((r) => '<tr><td><span class="badge b-info">' + r[0] + '</span></td><td style="text-align:left">' + esc(r[1]) + '</td><td class="nowrap"><a href="' + r[2] + '">' + esc(r[3]) + ' →</a></td></tr>').join('') +
      '</tbody></table></div></details></section>';
  }

  /* ═════════ 고객: 시작 ═════════ */
  function customerHome() {
    const list = DB.academies.filter((a) => a.active);
    return '<div class="shop stack">' +
      '<div class="page-h"><div><div class="kicker">학부모·수강생 화면</div><h1>학원에서 받은 링크로 들어오세요</h1><p>실제로는 학원이 보낸 문자·카카오톡 링크나 안내문 QR로 바로 학원 전용 주문 페이지가 열립니다. 아래는 시연용 바로가기입니다.</p></div></div>' +
      '<nav class="quick-list card flat" aria-label="주문 확인">' +
      '<a href="#/my"><span class="qi">' + I.list + '</span><span class="qt"><b>내 주문 내역</b><span class="small muted">이 기기에서 주문한 내역 ' + DB.myOrders.length + '건</span></span><span class="chev">›</span></a>' +
      '<a href="#/lookup"><span class="qi">' + I.phone + '</span><span class="qt"><b>휴대폰으로 주문 조회</b><span class="small muted">다른 기기에서 주문했다면</span></span><span class="chev">›</span></a></nav>' +
      '<section class="card"><div class="card-h"><h3>시연용 학원 링크</h3><span class="muted small">실제로는 학원이 보낸 링크·QR로 바로 열립니다</span></div>' +
      list.map((a) => '<a href="#/s/' + a.code + '" class="row between" style="padding:10px 0;border-bottom:1px solid #efede6;color:inherit;flex-wrap:nowrap"><span class="row" style="flex-wrap:nowrap"><span class="qr-mini">' + qrSvg(shopUrl(a.code)) + '</span><span><b>' + esc(a.name) + '</b><br><span class="small muted">' + esc(a.area) + ' · 강좌 ' + DB.courses.filter((c) => c.academyId === a.id).length + '개</span></span></span><span class="code">/s/' + a.code + '</span></a>').join('') +
      '</section></div>';
  }

  /* ═════════ 고객: 학원 전용 주문 페이지 ═════════ */
  const cartCount = () => Object.values(DB.cart.items || {}).reduce((a, b) => a + b, 0);
  const cartTotal = () => Object.entries(DB.cart.items || {}).reduce((t, [id, n]) => t + book(id).salePrice * n, 0);
  function addToCart(ac, courseId, bookId, delta) {
    const doIt = () => {
      if (DB.cart.academyId !== ac.id) DB.cart = { academyId: ac.id, courseId, items: {} };
      DB.cart.courseId = courseId || DB.cart.courseId;
      const n = (DB.cart.items[bookId] || 0) + delta;
      if (n <= 0) delete DB.cart.items[bookId]; else DB.cart.items[bookId] = Math.min(n, 9);
      save(); render(true);
      if (delta > 0 && n === 1) toast('장바구니에 담았습니다');
    };
    if (DB.cart.academyId && DB.cart.academyId !== ac.id && cartCount() > 0) {
      modal('<h2>장바구니를 비울까요?</h2><p class="muted">장바구니에 <b>' + esc(academy(DB.cart.academyId).name) + '</b> 교재가 담겨 있습니다. 한 번에 한 학원의 교재만 주문할 수 있어요.</p><div class="modal-f"><button class="btn btn-ghost" data-m="close">취소</button><button class="btn" data-m="ok">비우고 담기</button></div>', { ok: () => { closeModal(); DB.cart = { academyId: ac.id, courseId, items: {} }; doIt(); } });
    } else doIt();
  }
  function cartBar() {
    if (!cartCount()) return '';
    const ac = academy(DB.cart.academyId);
    const ids = Object.keys(DB.cart.items);
    const first = book(ids[0]);
    return '<div class="cartbar"><div class="cartbar-in"><div class="sum"><span class="small muted">' + esc(ac ? ac.name : '') + ' · 담은 교재 <b style="color:var(--ink)">' + cartCount() + '권</b></span>' +
      '<div class="cartbar-t small">' + esc(first ? first.title : '') + (ids.length > 1 ? ' 외 ' + (ids.length - 1) + '종' : '') + '</div><b class="num">' + won(cartTotal()) + '</b></div><a class="btn btn-lg" href="#/cart">' + I.cart + '장바구니 <span class="cart-n">' + cartCount() + '</span></a></div></div>';
  }
  function shopHeader(ac) {
    return '<div class="shop-h"><div class="shop-logo">' + esc(ac.name[0]) + '</div><div style="flex:1"><div class="small muted">교재 주문 페이지</div><h1>' + esc(ac.name) + '</h1><div class="row small" style="gap:6px;margin-top:4px"><span class="badge">' + esc(ac.area) + '</span><span class="badge b-info">' + esc(ac.delivery) + '</span></div></div></div>';
  }
  function shop(q, code) {
    const ac = academyByCode(code);
    if (ac && q.fill && course(q.fill) && course(q.fill).academyId === ac.id) prefill(q);
    if (!ac) return '<div class="shop card">' + empty('주문 링크를 확인해 주세요', '주소가 잘못되었거나 만료된 링크입니다. 학원에 링크를 다시 요청해 주세요.', I.qr) + '</div>';
    if (!ac.active) return '<div class="shop stack">' + shopHeader(ac) + '<div class="card">' + empty('지금은 주문을 받지 않습니다', '이 학원의 교재 주문 기간이 아닙니다. 학원으로 문의해 주세요.', I.info) + '</div></div>';
    const courses = DB.courses.filter((c) => c.academyId === ac.id);
    const grades = [...new Set(courses.map((c) => c.grade))];
    const grade = q.grade && grades.includes(q.grade) ? q.grade : null;
    const level = q.level || (grade ? levelOf(grade) : (grades[0] ? levelOf(grades[0]) : '중'));
    const gCourses = grade ? courses.filter((c) => c.grade === grade) : [];
    const crs = gCourses.find((c) => c.id === q.course) || (gCourses.length === 1 ? gCourses[0] : null);
    const levelGrades = DB.GRADES.filter((g) => levelOf(g) === level);

    A.level = (el) => setQuery({ level: el.dataset.v });
    A.grade = (el) => setQuery({ level, grade: el.dataset.v });
    A.course = (el) => setQuery({ level, grade, course: el.dataset.v });
    A.add = (el) => addToCart(ac, crs && crs.id, el.dataset.v, +el.dataset.d);
    A.addAll = () => {
      const ids = crs.bookIds.filter((id) => book(id).stock !== '품절' && !(DB.cart.academyId === ac.id && DB.cart.items[id]));
      if (!ids.length) return toast('이미 모두 담았습니다');
      if (DB.cart.academyId !== ac.id) DB.cart = { academyId: ac.id, courseId: crs.id, items: {} };
      ids.forEach((id) => { DB.cart.items[id] = 1; });
      DB.cart.courseId = crs.id; save(); render(true); toast(ids.length + '권을 장바구니에 담았습니다');
    };

    let h = '<div class="shop">' + shopHeader(ac) +
      '<div class="notice info" style="margin-top:12px">' + I.info + '<div>회원가입·앱 설치 없이 주문할 수 있어요. 주문 내역은 이 기기에 자동 저장되고, 휴대폰 번호로도 다시 볼 수 있습니다.</div></div>' +
      '<div class="step-t"><i>1</i>학년을 골라 주세요</div>' +
      '<div class="seg" style="margin-bottom:10px">' + ['초', '중', '고'].map((l) => '<button type="button" class="' + (l === level ? 'on' : '') + '" data-a="level" data-v="' + l + '">' + ({ 초: '초등', 중: '중등', 고: '고등' })[l] + '</button>').join('') + '</div>' +
      '<div class="grade-btns">' + levelGrades.map((g) => {
        const has = grades.includes(g);
        return '<button type="button" class="pill ' + (g === grade ? 'on' : '') + '" data-a="grade" data-v="' + g + '"' + (has ? '' : ' disabled') + '>' + g.replace('초', '초등 ').replace('중', '중 ').replace('고', '고 ') + '학년' + (has ? '' : '<small>개설 강좌 없음</small>') + '</button>';
      }).join('') + '</div>';

    if (grade) {
      h += '<div class="step-t"><i>2</i>수강 중인 강좌(반)를 골라 주세요</div><div class="course-list">' +
        gCourses.map((c) => '<button type="button" class="pill ' + (crs && crs.id === c.id ? 'on' : '') + '" data-a="course" data-v="' + c.id + '"><span>' + esc(c.name) + '</span><span class="small">지정 교재 ' + c.bookIds.length + '권</span></button>').join('') + '</div>';
    }
    if (crs) {
      h += '<div class="step-t" style="justify-content:space-between"><span class="row" style="gap:8px"><i>3</i>지정 교재</span><button class="btn btn-sm btn-ghost" data-a="addAll">' + I.plus + '전부 담기</button></div>' +
        crs.bookIds.map((id) => {
          const b = book(id); const n = DB.cart.academyId === ac.id ? (DB.cart.items[id] || 0) : 0;
          const off = Math.round((1 - b.salePrice / b.listPrice) * 100);
          return '<article class="book"><a href="#/s/' + ac.code + '/book/' + b.id + '?from=' + crs.id + '">' + cover(b) + '</a><div><a href="#/s/' + ac.code + '/book/' + b.id + '?from=' + crs.id + '" style="color:inherit"><h3>' + esc(b.title) + '</h3></a>' +
            '<div class="meta">' + esc(b.publisher) + ' · ' + esc(b.subject) + ' · ' + esc(b.grade) + '</div>' +
            '<div class="price"><s>' + won(b.listPrice) + '</s><span class="pct">' + off + '%</span><b class="num">' + won(b.salePrice) + '</b></div>' +
            '<div class="book-actions">' + badgeStock(b.stock) + (b.stock === '품절' ? '<button class="btn btn-sm" disabled>품절</button>' :
              n ? '<span class="stepper"><button data-a="add" data-v="' + b.id + '" data-d="-1" aria-label="한 권 빼기">−</button><span class="num">' + n + '</span><button data-a="add" data-v="' + b.id + '" data-d="1" aria-label="한 권 더">+</button></span>' :
                '<button class="btn btn-sm" data-a="add" data-v="' + b.id + '" data-d="1">' + I.cart + '담기</button>') + '</div></div></article>';
        }).join('');
    } else if (grade) {
      h += '<p class="muted small" style="margin-top:12px">강좌를 고르면 그 반에서 쓰는 교재만 보여 드려요.</p>';
    } else {
      h += '<p class="muted small" style="margin-top:12px">학년을 고르면 이 학원에 개설된 강좌가 나옵니다.</p>';
    }
    return h + '<p class="small muted" style="margin-top:24px;text-align:center"><a href="#/my">내 주문 내역</a> · <a href="#/lookup">휴대폰으로 주문 조회</a></p></div>' + cartBar();
  }

  function bookDetail(q, code, id) {
    const ac = academyByCode(code), b = book(id);
    if (!ac || !b) return '<div class="shop card">' + empty('교재를 찾을 수 없습니다') + '</div>';
    const crs = course(q.from);
    const n = DB.cart.academyId === ac.id ? (DB.cart.items[id] || 0) : 0;
    A.add = (el) => addToCart(ac, crs && crs.id, b.id, +el.dataset.d);
    const back = crs ? '#/s/' + code + '?grade=' + encodeURIComponent(crs.grade) + '&course=' + crs.id : '#/s/' + code;
    const used = DB.courses.filter((c) => c.academyId === ac.id && c.bookIds.includes(b.id));
    return '<div class="shop stack"><a href="' + back + '" class="row small" style="gap:4px">' + I.back.replace('<svg', '<svg width="16" height="16"') + esc(ac.name) + ' 교재 목록</a>' +
      '<section class="card"><div style="display:flex;gap:18px;flex-wrap:wrap">' + cover(b, 'lg') +
      '<div style="flex:1;min-width:200px"><div class="small muted">' + esc(b.publisher) + '</div><h1 style="font-size:21px;margin:4px 0 10px">' + esc(b.title) + '</h1>' +
      '<div class="price"><s>' + won(b.listPrice) + '</s><span class="pct">' + Math.round((1 - b.salePrice / b.listPrice) * 100) + '%</span><b class="num" style="font-size:22px">' + won(b.salePrice) + '</b></div>' +
      '<div class="row" style="margin-top:10px">' + badgeStock(b.stock) + used.map((c) => '<span class="badge b-info">' + esc(c.name) + ' 지정</span>').join('') + '</div></div></div>' +
      '<p style="margin-top:18px">' + esc(b.desc) + '</p>' +
      '<div class="table-wrap" style="margin-top:16px"><table class="t"><tbody>' +
      [['출판사', b.publisher], ['과목', b.subject], ['대상', b.grade], ['쪽수', b.pages + '쪽'], ['ISBN', b.isbn], ['정가', won(b.listPrice)], ['판매가', won(b.salePrice)]].map((r) => '<tr><th style="width:110px">' + r[0] + '</th><td>' + esc(r[1]) + '</td></tr>').join('') +
      '</tbody></table></div>' +
      '<div style="margin-top:18px">' + (b.stock === '품절' ? '<button class="btn btn-block btn-lg" disabled>품절된 교재입니다</button>' :
        n ? '<div class="row between"><span>장바구니에 <b>' + n + '권</b></span><span class="stepper"><button data-a="add" data-d="-1">−</button><span class="num">' + n + '</span><button data-a="add" data-d="1">+</button></span></div>' :
          '<button class="btn btn-block btn-lg" data-a="add" data-d="1">' + I.cart + '장바구니에 담기</button>') + '</div></section></div>' + cartBar();
  }

  /* ═════════ 고객: 장바구니 ═════════ */
  function shipFeeOf(ac, total) { return ac.delivery === '가정 택배' && total < 30000 ? 3000 : 0; }
  // 시연 링크용: ?fill=강좌ID 로 열면 빈 장바구니에 그 반 지정 교재를 담아 둔다(이미 담긴 게 있으면 건드리지 않음).
  function prefill(q) {
    const c = q.fill && course(q.fill);
    if (!c || cartCount()) return;
    DB.cart = { academyId: c.academyId, courseId: c.id, items: {} };
    c.bookIds.filter((id) => book(id).stock !== '품절').forEach((id) => { DB.cart.items[id] = 1; });
    save();
  }
  function cartPage(q) {
    prefill(q);
    const ac = academy(DB.cart.academyId);
    if (!ac || !cartCount()) return '<div class="shop card">' + empty('장바구니가 비어 있습니다', '학원에서 받은 링크로 들어가 교재를 담아 주세요.<br><a href="#/c">학원 링크 찾기</a>', I.cart) + '</div>';
    const crs = course(DB.cart.courseId);
    A.add = (el) => addToCart(ac, null, el.dataset.v, +el.dataset.d);
    A.del = (el) => { delete DB.cart.items[el.dataset.v]; save(); render(true); toast('삭제했습니다'); };
    const total = cartTotal(), fee = shipFeeOf(ac, total);
    return '<div class="shop stack"><div class="page-h"><div><div class="kicker">장바구니</div><h1>' + esc(ac.name) + '</h1>' + (crs ? '<p>' + esc(crs.name) + '</p>' : '') + '</div><a class="btn btn-ghost btn-sm" href="#/s/' + ac.code + (crs ? '?grade=' + encodeURIComponent(crs.grade) + '&course=' + crs.id : '') + '">교재 더 담기</a></div>' +
      '<section>' + Object.entries(DB.cart.items).map(([id, n]) => {
        const b = book(id);
        return '<article class="book">' + cover(b) + '<div><h3>' + esc(b.title) + '</h3><div class="meta">' + esc(b.publisher) + ' · 권당 ' + won(b.salePrice) + '</div>' +
          '<div class="book-actions"><span class="stepper"><button data-a="add" data-v="' + id + '" data-d="-1" aria-label="한 권 빼기">−</button><span class="num">' + n + '</span><button data-a="add" data-v="' + id + '" data-d="1" aria-label="한 권 더">+</button></span><b class="num">' + won(b.salePrice * n) + '</b></div>' +
          '<button class="btn btn-sm btn-ghost" style="margin-top:8px" data-a="del" data-v="' + id + '">삭제</button></div></article>';
      }).join('') + '</section>' +
      '<section class="card"><div class="line"><span>교재 ' + cartCount() + '권</span><span class="num">' + won(total) + '</span></div>' +
      '<div class="line"><span>배송비 <span class="small muted">(' + esc(ac.delivery) + ')</span></span><span class="num">' + (fee ? won(fee) : '무료') + '</span></div>' +
      '<div class="line total"><span>결제 예정 금액</span><span class="num">' + won(total + fee) + '</span></div>' +
      (ac.delivery === '학원 일괄 수령' ? '<p class="small muted" style="margin-top:8px">교재는 학원으로 한꺼번에 배송되어 수업 시간에 받습니다.</p>' : '<p class="small muted" style="margin-top:8px">3만원 이상 주문 시 택배비 무료</p>') +
      '<a class="btn btn-block btn-lg" style="margin-top:14px" href="#/checkout">주문서 작성</a></section></div>';
  }

  /* ═════════ 고객: 주문서·결제 ═════════ */
  let draft = { student: '', buyerType: '학부모', buyer: '', phone: '', under14: false, consentG: false, addr: '', pay: '신용카드', agree: false };
  // 시연 링크용: ?buyer=student&u14=1 로 열면 '수강생 본인 + 만 14세 미만' 분기를 바로 보여 준다(링크당 한 번만 적용).
  let draftQ = '';
  function checkout(q) {
    prefill(q);
    const qk = (q.buyer || '') + '|' + (q.u14 || '');
    if (qk !== '|' && qk !== draftQ) {
      draftQ = qk;
      if (q.buyer === 'student') { draft.buyerType = '수강생 본인'; draft.under14 = q.u14 === '1'; if (!draft.student) draft.student = '박지호'; }
      if (q.buyer === 'parent') { draft.buyerType = '학부모'; draft.under14 = false; }
    }
    const ac = academy(DB.cart.academyId);
    if (!ac || !cartCount()) return '<div class="shop card">' + empty('주문할 교재가 없습니다', '<a href="#/c">학원 링크로 교재 담기</a>', I.cart) + '</div>';
    const crs = course(DB.cart.courseId);
    const total = cartTotal(), fee = shipFeeOf(ac, total);
    const minorPossible = crs && (levelOf(crs.grade) === '초' || crs.grade === '중1' || crs.grade === '중2');
    const isStudent = draft.buyerType === '수강생 본인';
    const needGuardian = isStudent && draft.under14;

    function invalid() {
      const e = [];
      if (!draft.student.trim()) e.push('수강생 이름');
      if (!isStudent && !draft.buyer.trim()) e.push('보호자 이름');
      if (!normPhone(draft.phone)) e.push('연락처');
      if (needGuardian && (!draft.buyer.trim() || !draft.consentG)) e.push('보호자 동의');
      if (ac.delivery === '가정 택배' && !draft.addr.trim()) e.push('배송지');
      if (!draft.agree) e.push('약관 동의');
      return e;
    }
    function refresh() {
      const e = invalid(); const btn = $view.querySelector('#payBtn');
      btn.disabled = e.length > 0;
      $view.querySelector('#payHint').textContent = e.length ? '입력 필요: ' + e.join(', ') : '';
      const pe = $view.querySelector('#phoneErr');
      pe.textContent = draft.phone && !normPhone(draft.phone) ? '휴대폰 번호 형식을 확인해 주세요 (예: 010-1234-5678)' : '';
    }
    A._mount = refresh;
    A.field = (el) => { draft[el.name] = el.type === 'checkbox' ? el.checked : el.value; refresh(); };
    A.toggle = (el) => { draft[el.name] = el.checked; render(true); };
    A.buyerType = (el) => { draft.buyerType = el.dataset.v; if (draft.buyerType === '학부모') draft.under14 = false; render(true); };
    A.pay = (el) => { draft.pay = el.dataset.v; render(true); };
    A.submit = () => {
      if (invalid().length) return;
      const amount = total + fee;
      modal('<div class="pg"><div class="pg-h"><span>전자결제 (시연용 결제창)</span><span>' + esc(draft.pay) + '</span></div><div class="pg-b"><div class="line"><span>상점</span><b>교재주문몰</b></div><div class="line"><span>상품</span><span>' + esc(book(Object.keys(DB.cart.items)[0]).title) + (Object.keys(DB.cart.items).length > 1 ? ' 외 ' + (Object.keys(DB.cart.items).length - 1) + '건' : '') + '</span></div><div class="line total"><span>결제 금액</span><span class="num">' + won(amount) + '</span></div>' +
        '<p class="small muted" style="margin-top:10px">실제 서비스에서는 이 자리에 PG사 결제창(카드사 인증·간편결제 앱)이 열립니다. 시연에서는 실제 결제가 일어나지 않습니다.</p></div></div>' +
        '<div class="modal-f"><button class="btn btn-ghost" data-m="close">취소</button><button class="btn" data-m="ok">' + won(amount) + ' 결제 승인</button></div>', {
        ok: () => {
          const now = new Date();
          const no = 'BK' + pad(now.getMonth() + 1) + pad(now.getDate()) + '-' + (DB.seq++);
          const o = {
            no, academyId: ac.id, courseId: DB.cart.courseId, studentName: draft.student.trim(), grade: crs ? crs.grade : '',
            buyerType: draft.buyerType, buyerName: isStudent ? (needGuardian ? draft.buyer.trim() + '(보호자)' : draft.student.trim()) : draft.buyer.trim(),
            phone: normPhone(draft.phone), guardianConsent: needGuardian ? true : undefined,
            items: Object.entries(DB.cart.items).map(([id, n]) => ({ bookId: id, qty: n, price: book(id).salePrice })),
            total, shipFee: fee, delivery: ac.delivery, addr: ac.delivery === '가정 택배' ? draft.addr.trim() : '',
            payMethod: draft.pay, payStatus: '결제완료', shipStatus: '주문접수', createdAt: now.toISOString(), feedback: null
          };
          DB.orders.unshift(o); DB.myOrders.unshift(no);
          DB.cart = { academyId: ac.id, courseId: null, items: {} };
          save(); closeModal();
          draft = Object.assign(draft, { student: '', buyer: '', under14: false, consentG: false, agree: false, addr: '' });
          go('#/done/' + no);
        }
      });
    };

    const f = (name, label, ph, type, req) => '<label class="f"><span>' + label + (req ? ' <em>*</em>' : '') + '</span><input type="' + (type || 'text') + '" name="' + name + '" value="' + esc(draft[name]) + '" placeholder="' + esc(ph) + '" data-i="field" autocomplete="off"></label>';
    return '<div class="shop stack"><div class="page-h"><div><div class="kicker">주문서</div><h1>' + esc(ac.name) + '</h1><p>' + (crs ? esc(crs.name) + ' · ' : '') + '교재 ' + cartCount() + '권</p></div><a class="btn btn-ghost btn-sm" href="#/cart">장바구니로</a></div>' +
      '<section class="card stack"><h3>누가 주문하나요?</h3>' +
      '<div class="seg">' + ['학부모', '수강생 본인'].map((t) => '<button type="button" class="' + (draft.buyerType === t ? 'on' : '') + '" data-a="buyerType" data-v="' + t + '">' + t + '</button>').join('') + '</div>' +
      f('student', '수강생 이름', '예) 김민준', 'text', true) +
      (isStudent ? '' : f('buyer', '보호자 이름', '예) 김정희', 'text', true)) +
      '<div>' + f('phone', needGuardian ? '보호자 연락처 (동의 확인·주문 조회용)' : '연락처 (주문 조회·배송 안내용)', '010-0000-0000', 'tel', true) + '<div class="err" id="phoneErr"></div></div>' +
      (isStudent ? '<label class="check"><input type="checkbox" name="under14" data-c="toggle"' + (draft.under14 ? ' checked' : '') + '><span>만 14세 미만입니다' + (minorPossible ? ' <span class="badge b-warn">' + esc(crs.grade) + ' 수강생은 해당될 수 있어요</span>' : '') + '</span></label>' : '') +
      (needGuardian ? '<div class="notice">' + I.user + '<div style="flex:1"><b>보호자 동의가 필요합니다</b><p style="margin:4px 0 10px">만 14세 미만은 개인정보 처리에 보호자 동의가 필요해요.</p>' + f('buyer', '보호자 이름', '예) 김정희', 'text', true) + '<label class="check" style="margin-top:8px"><input type="checkbox" name="consentG" data-c="field"' + (draft.consentG ? ' checked' : '') + '><span>보호자로서 자녀의 개인정보 수집·이용에 동의합니다</span></label></div></div>' : '') +
      '</section>' +
      '<section class="card stack"><h3>받는 방법</h3>' +
      (ac.delivery === '학원 일괄 수령' ? '<div class="notice info">' + I.school + '<div><b>학원에서 받기</b><br>' + esc(ac.name) + '으로 한꺼번에 배송되고, 수업 시간에 나눠 드립니다.</div></div>' :
        '<div class="notice info">' + I.truck + '<div><b>가정 택배</b><br>입력한 주소로 택배 발송됩니다.</div></div>' + f('addr', '배송지', '받으실 주소', 'text', true)) +
      '</section>' +
      '<section class="card stack"><h3>결제 수단</h3><div class="paybox">' + PAYS.map((p) => '<button type="button" class="pill ' + (draft.pay === p ? 'on' : '') + '" data-a="pay" data-v="' + p + '">' + p + '</button>').join('') + '</div></section>' +
      '<section class="card"><div class="line"><span>교재 금액</span><span class="num">' + won(total) + '</span></div><div class="line"><span>배송비</span><span class="num">' + (fee ? won(fee) : '무료') + '</span></div><div class="line total"><span>최종 결제 금액</span><span class="num">' + won(total + fee) + '</span></div>' +
      '<label class="check small" style="margin-top:14px"><input type="checkbox" name="agree" data-c="field"' + (draft.agree ? ' checked' : '') + '><span>주문 내용을 확인했으며, 주문·배송을 위한 개인정보(이름·연락처) 수집·이용에 동의합니다 (필수)</span></label>' +
      '<p class="small muted" style="margin-top:8px">배송 전에는 주문 내역에서 바로 취소할 수 있고, 받은 날부터 7일 안에 환불을 요청할 수 있습니다.</p>' +
      '<button class="btn btn-block btn-lg" id="payBtn" style="margin-top:14px" data-a="submit" disabled>' + won(total + fee) + ' 결제하기</button><p class="err" id="payHint" style="text-align:center"></p></section></div>';
  }

  /* ═════════ 고객: 완료·내 주문·조회·상세 ═════════ */
  function feedbackBox(o) {
    if (o.feedback) return '<div class="notice info">' + I.msg + '<div><b>남겨 주신 의견</b> ' + stars(o.feedback.score) + '<br>' + esc(o.feedback.text || '') + '</div></div>';
    let score = 0;
    A.rate = (el) => { score = +el.dataset.v; $view.querySelectorAll('.rate button').forEach((b) => b.classList.toggle('on', +b.dataset.v <= score)); $view.querySelector('#fbBtn').disabled = false; };
    A.fb = () => {
      o.feedback = { score, text: $view.querySelector('#fbText').value.trim(), at: new Date().toISOString() };
      save(); render(true); toast('의견을 보내 주셔서 감사합니다');
    };
    return '<div class="card flat" style="background:var(--surface-2)"><h3>주문은 편하셨나요?</h3><p class="small muted" style="margin:4px 0 10px">별점과 한 줄 의견을 남겨 주세요. 총판이 다음 학기 운영에 반영합니다.</p>' +
      '<div class="rate">' + [1, 2, 3, 4, 5].map((n) => '<button type="button" data-a="rate" data-v="' + n + '" aria-label="' + n + '점">' + I.star + '</button>').join('') + '</div>' +
      '<textarea id="fbText" style="margin-top:10px" placeholder="예) 학년만 고르니 필요한 책만 나와서 편했어요"></textarea>' +
      '<button class="btn" id="fbBtn" style="margin-top:10px" data-a="fb" disabled>의견 보내기</button></div>';
  }
  function itemsTable(o) {
    return o.items.map((it) => { const b = book(it.bookId); return '<div class="line"><span>' + esc(b ? b.title : '') + ' <span class="muted">× ' + it.qty + '</span></span><span class="num">' + won(it.price * it.qty) + '</span></div>'; }).join('');
  }
  function donePage(q, no) {
    const o = order(no);
    if (!o || !canSee(o)) return '<div class="shop card">' + empty('주문을 찾을 수 없습니다', '<a href="#/lookup">휴대폰으로 주문 조회</a>') + '</div>';
    const ac = academy(o.academyId);
    return '<div class="shop stack"><section class="card" style="text-align:center"><div class="done-mark">' + I.check + '</div><h1>주문이 완료되었습니다</h1><p class="muted" style="margin-top:6px">주문번호 <b class="code">' + esc(o.no) + '</b></p>' +
      '<p class="small muted" style="margin-top:8px">' + esc(o.phone) + ' 번호로 주문 안내 문자가 발송됩니다(시연에서는 발송되지 않음).</p></section>' +
      '<section class="card"><div class="card-h"><h3>' + esc(ac.name) + '</h3>' + badgePay(o.payStatus) + '</div>' + itemsTable(o) +
      '<div class="line total"><span>' + esc(o.payMethod) + ' 결제</span><span class="num">' + won(paid(o)) + '</span></div></section>' +
      '<div class="notice info">' + I.lock + '<div>이 주문은 <b>이 기기에 자동 저장</b>되었습니다. 다른 기기에서는 <a href="#/lookup">휴대폰 번호 인증</a>으로 다시 볼 수 있어요.</div></div>' +
      feedbackBox(o) +
      '<div class="grid g2"><a class="btn btn-ghost btn-lg" href="#/order/' + o.no + '">주문 상세 보기</a><a class="btn btn-lg" href="#/my">내 주문 내역</a></div></div>';
  }
  function canSee(o) { return DB.myOrders.includes(o.no) || (verified() && verified() === o.phone); }
  function timeline(o) {
    if (o.shipStatus === '주문취소') return '<p class="small muted">주문이 취소되었습니다.</p>';
    const idx = SHIP.indexOf(o.shipStatus);
    return '<div class="timeline">' + SHIP.map((s, i) => '<div class="tp ' + (i <= idx ? 'done' : '') + '"><div class="dot"></div>' + shipName(s, o.delivery) + '</div>').join('') + '</div>';
  }
  function myOrders() {
    const v = verified();
    const list = DB.orders.filter((o) => DB.myOrders.includes(o.no) || (v && o.phone === v));
    A.logout = () => { sessionStorage.removeItem('qrbook.phone'); render(true); toast('인증을 해제했습니다'); };
    return '<div class="shop stack"><div class="page-h"><div><div class="kicker">내 주문 내역</div><h1>주문 ' + list.length + '건</h1><p>' + (v ? '<b>' + esc(maskPhone(v)) + '</b> 인증으로 조회한 주문과 ' : '') + '이 기기에서 주문한 내역이 표시됩니다.</p></div>' +
      (v ? '<button class="btn btn-ghost btn-sm" data-a="logout">인증 해제</button>' : '<a class="btn btn-ghost btn-sm" href="#/lookup">' + I.phone + '휴대폰으로 조회</a>') + '</div>' +
      (list.length ? list.map((o) => {
        const ac = academy(o.academyId);
        return '<a class="card" href="#/order/' + o.no + '" style="display:block;color:inherit;text-decoration:none"><div class="row between"><span class="small muted">' + fmt(o.createdAt) + ' · ' + esc(o.no) + '</span><span class="row" style="gap:4px">' + badgePay(o.payStatus) + (o.payStatus === '결제완료' ? badgeShip(o.shipStatus, o.delivery) : '') + '</span></div>' +
          '<h3 style="margin-top:6px">' + esc(ac.name) + ' · ' + esc(o.studentName) + '</h3><p class="small muted">' + esc(book(o.items[0].bookId).title) + (o.items.length > 1 ? ' 외 ' + (o.items.length - 1) + '권' : '') + ' · <b class="num" style="color:var(--ink)">' + won(paid(o)) + '</b></p>' +
          (o.payStatus === '결제완료' ? timeline(o) : '') +
          (o.feedback ? '<p class="small" style="margin-top:6px">' + stars(o.feedback.score) + ' 의견 남김</p>' : (o.payStatus === '결제완료' ? '<p class="small" style="margin-top:6px;color:var(--accent)">' + I.msg.replace('<svg', '<svg width="14" height="14" style="vertical-align:-2px"') + ' 피드백 남기기 →</p>' : '')) + '</a>';
      }).join('') : '<div class="card">' + empty('아직 주문 내역이 없습니다', '다른 기기에서 주문했다면 <a href="#/lookup">휴대폰 번호로 조회</a>해 주세요.', I.list) + '</div>') + '</div>';
  }
  let lk = { phone: '', sent: null, code: '' };
  function lookup() {
    A.phone = (el) => { lk.phone = el.value; };
    A.code = (el) => { lk.code = el.value; };
    A.demo = () => { lk.phone = DB.orders.find((o) => !DB.myOrders.includes(o.no) && o.payStatus !== '환불완료').phone; render(true); };
    A.send = () => {
      const p = normPhone(lk.phone);
      if (!p) return toast('휴대폰 번호를 확인해 주세요');
      lk.phone = p; lk.sent = String(Math.floor(100000 + Math.random() * 900000)); lk.code = '';
      render(true); toast('인증번호를 보냈습니다');
    };
    A.verify = () => {
      if (lk.code.trim() !== lk.sent) return toast('인증번호가 맞지 않습니다');
      const n = DB.orders.filter((o) => o.phone === lk.phone).length;
      sessionStorage.setItem('qrbook.phone', lk.phone);
      lk = { phone: '', sent: null, code: '' };
      toast(n ? '주문 ' + n + '건을 찾았습니다' : '이 번호로 된 주문이 없습니다');
      go('#/my');
    };
    return '<div class="shop stack"><div class="page-h"><div><div class="kicker">주문 조회</div><h1>휴대폰 번호로 주문 찾기</h1><p>로그인 없이 주문하셨어도, 주문할 때 입력한 번호로 인증하면 주문·배송·환불 상태를 볼 수 있어요.</p></div></div>' +
      '<section class="card stack"><label class="f"><span>휴대폰 번호</span><div class="link-field"><input type="tel" value="' + esc(lk.phone) + '" placeholder="010-0000-0000" data-i="phone"' + (lk.sent ? ' readonly' : '') + '><button class="btn" data-a="send">' + (lk.sent ? '다시 받기' : '인증번호 받기') + '</button></div></label>' +
      (lk.sent ? '<div class="notice">' + I.msg + '<div><b>시연용 안내</b> · 실제로는 문자로 발송됩니다. 인증번호: <b class="code">' + lk.sent + '</b></div></div>' +
        '<label class="f"><span>인증번호 6자리</span><div class="link-field"><input type="text" inputmode="numeric" maxlength="6" value="' + esc(lk.code) + '" data-i="code" placeholder="6자리"><button class="btn" data-a="verify">확인</button></div></label>' : '<button class="btn btn-sm btn-ghost" data-a="demo">시연용 번호 채우기</button>') +
      '</section><div class="notice info">' + I.lock + '<div>주문번호만 알아서는 다른 사람의 주문을 볼 수 없도록, 반드시 휴대폰 인증을 거칩니다.</div></div></div>';
  }
  function orderDetail(q, no) {
    const o = order(no);
    if (!o) return '<div class="shop card">' + empty('주문을 찾을 수 없습니다') + '</div>';
    if (!canSee(o)) return '<div class="shop card">' + empty('본인 확인이 필요합니다', '주문할 때 입력한 휴대폰 번호로 인증해 주세요.<br><br><a class="btn" href="#/lookup">휴대폰 인증하기</a>', I.lock) + '</div>';
    const ac = academy(o.academyId), crs = course(o.courseId);
    const days = (Date.now() - new Date(o.createdAt).getTime()) / 86400000;
    const canCancel = o.payStatus === '결제완료' && o.shipStatus === '주문접수';
    const canRefund = o.payStatus === '결제완료' && !canCancel && days <= 14; // 받은 날부터 7일 — 시연에선 주문일 기준 넉넉히
    A.cancel = () => modal('<h2>주문을 취소할까요?</h2><p class="muted">아직 포장 전이라 바로 취소되고 ' + esc(o.payMethod) + '(으)로 ' + won(paid(o)) + '이 환불됩니다.</p><div class="modal-f"><button class="btn btn-ghost" data-m="close">닫기</button><button class="btn btn-danger" data-m="ok">주문 취소</button></div>', {
      ok: () => { o.payStatus = '환불완료'; o.shipStatus = '주문취소'; o.refundReason = '배송 전 고객 취소'; o.refundedAt = new Date().toISOString(); save(); closeModal(); render(true); toast('주문을 취소했습니다. 환불이 진행됩니다'); }
    });
    A.refund = () => modal('<h2>환불 요청</h2><p class="muted small">총판 확인 후 3영업일 안에 환불됩니다. 교재는 학원 또는 택배로 반납해 주세요.</p><label class="f" style="margin-top:12px"><span>사유</span><select id="rr"><option>반 변경으로 교재가 바뀌었어요</option><option>교재를 잘못 주문했어요</option><option>이미 가지고 있는 교재예요</option><option>파손·인쇄 불량</option></select></label><div class="modal-f"><button class="btn btn-ghost" data-m="close">닫기</button><button class="btn" data-m="ok">환불 요청</button></div>', {
      ok: () => { o.payStatus = '환불요청'; o.refundReason = $modal.querySelector('#rr').value; o.refundReqAt = new Date().toISOString(); save(); closeModal(); render(true); toast('환불 요청을 접수했습니다'); }
    });
    return '<div class="shop stack"><a href="#/my" class="row small" style="gap:4px">' + I.back.replace('<svg', '<svg width="16" height="16"') + '내 주문 내역</a>' +
      '<section class="card"><div class="row between"><span class="small muted">' + fmt(o.createdAt) + '</span>' + badgePay(o.payStatus) + '</div><h1 style="font-size:20px;margin-top:4px">주문번호 ' + esc(o.no) + '</h1>' +
      '<p class="muted small">' + esc(ac.name) + (crs ? ' · ' + esc(crs.name) : '') + ' · 수강생 ' + esc(o.studentName) + '</p>' + timeline(o) +
      (o.invoice ? '<p class="small" style="margin-top:8px">송장번호 <span class="code">' + esc(o.invoice) + '</span></p>' : '') + '</section>' +
      '<section class="card"><h3 style="margin-bottom:8px">주문 교재</h3>' + itemsTable(o) + '<div class="line"><span>배송비</span><span class="num">' + (o.shipFee ? won(o.shipFee) : '무료') + '</span></div><div class="line total"><span>결제 금액</span><span class="num">' + won(paid(o)) + '</span></div></section>' +
      '<section class="card"><h3 style="margin-bottom:8px">결제 정보</h3><div class="line"><span class="muted">결제 수단</span><span>' + esc(o.payMethod) + '</span></div><div class="line"><span class="muted">결제 일시</span><span>' + fmt(o.createdAt) + '</span></div><div class="line"><span class="muted">주문자</span><span>' + esc(o.buyerName) + ' (' + esc(o.buyerType) + ')</span></div><div class="line"><span class="muted">연락처</span><span>' + esc(maskPhone(o.phone)) + '</span></div><div class="line"><span class="muted">받는 방법</span><span>' + esc(o.delivery) + '</span></div>' +
      (o.payStatus !== '결제완료' ? '<div class="notice" style="margin-top:10px">' + I.refund + '<div><b>' + esc(o.payStatus) + '</b> · ' + esc(o.refundReason || '') + (o.refundedAt ? '<br>' + fmt(o.refundedAt) + ' 환불 처리' : '<br>총판 확인 후 환불됩니다') + '</div></div>' : '') +
      (canCancel ? '<button class="btn btn-danger btn-block" style="margin-top:12px" data-a="cancel">주문 취소 (배송 전 즉시 환불)</button>' : '') +
      (canRefund ? '<button class="btn btn-ghost btn-block" style="margin-top:12px" data-a="refund">' + I.refund + '환불 요청</button>' : '') + '</section>' +
      (o.payStatus === '결제완료' ? feedbackBox(o) : '') + '</div>';
  }

  /* ═════════ 학원 화면 ═════════ */
  function notice(ac) {
    return '[' + ac.name + '] 교재 주문 안내\n학년과 반을 고르면 수업 교재만 보여요. 회원가입 없이 바로 주문할 수 있습니다.\n▶ https://' + dispUrl(ac.code);
  }
  function urlField(ac) {
    return '<div class="url-field"><span class="url-lock">' + I.lock + '</span><span class="url-text"><span class="muted">https://</span>' + esc(ORDER_HOST) + '/s/<b>' + esc(ac.code) + '</b></span>' +
      '<button class="btn btn-ghost icon-btn" data-a="copyLink" title="링크 복사" aria-label="링크 복사">' + I.copy + '</button></div>' +
      '<div class="small muted url-note">학원마다 6자리 고유 코드가 붙습니다 · <a href="#/s/' + esc(ac.code) + '">시연 화면에서 열기 →</a></div>';
  }
  function academyHome() {
    const ac = academy(DB.ui.academyId) || DB.academies[0];
    const os = DB.orders.filter((o) => o.academyId === ac.id && o.payStatus !== '환불완료');
    const courses = DB.courses.filter((c) => c.academyId === ac.id);
    A.pickAc = (el) => { DB.ui.academyId = el.value; save(); render(true); };
    A.copyLink = () => copy('https://' + dispUrl(ac.code), '주문 링크를 복사했습니다');
    A.copyMsg = () => copy(notice(ac), '안내 문구를 복사했습니다. 문자·카톡에 붙여 넣으세요');
    return '<div class="page-h"><div><div class="kicker">학원 화면 (시연: 학원 선택)</div><h1>' + esc(ac.name) + '</h1><p>수강생에게 링크를 보내고, 우리 학원 교재 주문 현황을 확인합니다.</p></div>' +
      '<select data-c="pickAc" style="width:auto">' + DB.academies.map((a) => '<option value="' + a.id + '"' + (a.id === ac.id ? ' selected' : '') + '>' + esc(a.name) + '</option>').join('') + '</select></div>' +
      '<div class="grid split">' +
      '<section class="card" style="text-align:center"><h3>수강생에게 보낼 주문 링크</h3><div class="qr-box" style="margin:14px auto">' + qrSvg(shopUrl(ac.code)) + '</div>' +
      urlField(ac) +
      '<button class="btn btn-block" style="margin-top:10px" data-a="copyMsg">' + I.msg + '문자·카톡 안내 문구 복사</button>' +
      '<p class="small muted" style="margin-top:8px">QR은 교실 게시물·가정통신문에 인쇄해 쓰세요.</p></section>' +
      '<div class="stack"><div class="grid g3"><div class="card kpi"><div class="l">주문 학생</div><div class="v">' + new Set(os.map((o) => o.studentName)).size + '명</div></div><div class="card kpi"><div class="l">주문 교재</div><div class="v">' + os.reduce((t, o) => t + qty(o), 0) + '권</div></div><div class="card kpi"><div class="l">' + shipName('배송완료', ac.delivery) + '</div><div class="v">' + os.filter((o) => o.shipStatus === '배송완료').length + '건</div></div></div>' +
      '<section class="card"><div class="card-h"><h3>강좌별 주문 현황</h3></div>' + (courses.length ? '<div class="table-wrap"><table class="t cards"><thead><tr><th>강좌</th><th>지정 교재</th><th class="right">주문</th><th>배송 대기</th></tr></thead><tbody>' +
        courses.map((c) => { const co = os.filter((o) => o.courseId === c.id); return '<tr><td data-l="강좌"><b>' + esc(c.name) + '</b></td><td data-l="지정 교재">' + c.bookIds.map((id) => esc(book(id).title)).join(', ') + '</td><td data-l="주문" class="right num">' + co.length + '건</td><td data-l="배송 대기">' + co.filter((o) => o.shipStatus !== '배송완료').length + '건</td></tr>'; }).join('') + '</tbody></table></div>' : empty('개설된 강좌가 없습니다', '총판에 강좌·교재 등록을 요청하세요.')) + '</section>' +
      '<section class="card"><div class="card-h"><h3>주문한 수강생</h3><span class="small muted">개인정보 보호를 위해 이름 일부를 가립니다</span></div>' + (os.length ? '<div class="table-wrap"><table class="t cards"><thead><tr><th>주문일</th><th>수강생</th><th>강좌</th><th class="right">교재</th><th>상태</th></tr></thead><tbody>' +
        os.map((o) => '<tr><td data-l="주문일">' + fmt(o.createdAt, false) + '</td><td data-l="수강생">' + esc(maskName(o.studentName)) + '</td><td data-l="강좌">' + esc((course(o.courseId) || {}).name || '') + '</td><td data-l="교재" class="right">' + qty(o) + '권</td><td data-l="상태">' + badgeShip(o.shipStatus, o.delivery) + '</td></tr>').join('') + '</tbody></table></div>' : empty('아직 주문이 없습니다', '링크를 수강생·학부모에게 보내 보세요.')) + '</section></div></div>';
  }

  /* ═════════ 관리자 공통 ═════════ */
  function adminShell(cur, body) {
    const refundReq = DB.orders.filter((o) => o.payStatus === '환불요청').length;
    const waiting = DB.orders.filter((o) => o.payStatus === '결제완료' && o.shipStatus === '주문접수').length;
    const nav = [['', '대시보드', I.chart], ['academies', '학원 관리', I.school], ['books', '교재 관리', I.book], ['orders', '주문 집계', I.list], ['payments', '결제·환불', I.card, refundReq], ['shipping', '배송 관리', I.truck, waiting]];
    return '<div class="admin"><nav class="side" aria-label="관리자 메뉴"><div class="side-title">총판 백오피스</div>' +
      nav.map(([k, l, ic, c]) => '<a href="#/admin' + (k ? '/' + k : '') + '" class="' + (k === cur ? 'on' : '') + '">' + ic + l + (c ? '<span class="cnt">' + c + '</span>' : '') + '</a>').join('') +
      '</nav><div>' + body + '</div></div>';
  }
  const live = () => DB.orders.filter((o) => o.payStatus !== '환불완료');

  function adminDash() {
    const L = live();
    const sales = L.reduce((t, o) => t + paid(o), 0);
    const from = new Date(); from.setHours(0, 0, 0, 0); from.setDate(from.getDate() - 6); // 오늘 포함 7일
    const weekN = DB.orders.filter((o) => new Date(o.createdAt) >= from).length;
    const waiting = L.filter((o) => o.payStatus === '결제완료' && (o.shipStatus === '주문접수' || o.shipStatus === '포장중')).length;
    const refundReq = DB.orders.filter((o) => o.payStatus === '환불요청').length;
    const byAc = DB.academies.map((a) => ({ a, v: L.filter((o) => o.academyId === a.id).reduce((t, o) => t + paid(o), 0), n: L.filter((o) => o.academyId === a.id).length })).filter((x) => x.n).sort((x, y) => y.v - x.v);
    const max = Math.max(1, ...byAc.map((x) => x.v));
    const byBook = {};
    L.forEach((o) => o.items.forEach((it) => { byBook[it.bookId] = (byBook[it.bookId] || 0) + it.qty; }));
    const topBooks = Object.entries(byBook).sort((a, b) => b[1] - a[1]).slice(0, 6);
    const fbs = DB.orders.filter((o) => o.feedback).slice(0, 5);
    const avg = fbs.length ? (DB.orders.filter((o) => o.feedback).reduce((t, o) => t + o.feedback.score, 0) / DB.orders.filter((o) => o.feedback).length).toFixed(1) : '-';
    return adminShell('', '<div class="page-h"><div><div class="kicker">총판 관리자</div><h1>오늘의 주문 현황</h1><p>학원 ' + DB.academies.filter((a) => a.active).length + '곳 운영 중 · 교재 ' + DB.books.length + '종</p></div><a class="btn" href="#/admin/academies">' + I.plus + '학원 등록</a></div>' +
      '<div class="grid g4"><div class="card kpi"><div class="l">' + I.list.replace('<svg', '<svg width="15" height="15"') + '최근 7일 주문</div><div class="v">' + weekN + '건</div><div class="d">누적 ' + DB.orders.length + '건</div></div>' +
      '<div class="card kpi"><div class="l">' + I.card.replace('<svg', '<svg width="15" height="15"') + '결제 금액</div><div class="v">' + (sales / 10000).toFixed(1) + '만원</div><div class="d">환불 제외</div></div>' +
      '<a class="card kpi" href="#/admin/shipping" style="color:inherit"><div class="l">' + I.truck.replace('<svg', '<svg width="15" height="15"') + '배송 대기</div><div class="v">' + waiting + '건</div><div class="d">주문접수 ' + L.filter((o) => o.payStatus === '결제완료' && o.shipStatus === '주문접수').length + ' · 포장중 ' + L.filter((o) => o.payStatus === '결제완료' && o.shipStatus === '포장중').length + '</div></a>' +
      '<a class="card kpi ' + (refundReq ? 'alert' : '') + '" href="#/admin/payments?pay=' + encodeURIComponent('환불요청') + '" style="color:inherit"><div class="l">' + I.refund.replace('<svg', '<svg width="15" height="15"') + '환불 요청</div><div class="v">' + refundReq + '건</div><div class="d">처리 필요</div></a></div>' +
      '<div class="grid g2" style="margin-top:16px"><section class="card"><div class="card-h"><h3>학원별 주문 금액</h3><a class="small" href="#/admin/orders">집계표 →</a></div><div class="bars">' +
      byAc.map((x) => '<div class="bar-row"><span class="nowrap" style="overflow:hidden;text-overflow:ellipsis">' + esc(x.a.name) + '</span><div class="bar-track"><div class="bar-fill" style="width:' + (x.v / max * 100).toFixed(1) + '%"></div></div><span class="right num small">' + won(x.v) + '</span></div>').join('') + '</div></section>' +
      '<section class="card"><div class="card-h"><h3>교재별 주문 수량</h3><span class="small muted">출판사 발주 참고</span></div><div class="table-wrap"><table class="t"><tbody>' +
      topBooks.map(([id, n]) => '<tr><td>' + esc(book(id).title) + '<div class="small muted">' + esc(book(id).publisher) + '</div></td><td class="right num"><b>' + n + '</b>권</td><td class="right">' + badgeStock(book(id).stock) + '</td></tr>').join('') + '</tbody></table></div></section></div>' +
      '<div class="grid g2" style="margin-top:16px"><section class="card"><div class="card-h"><h3>최근 주문</h3><a class="small" href="#/admin/orders">전체 →</a></div><div class="table-wrap"><table class="t cards"><thead><tr><th>주문</th><th>학원</th><th>수강생</th><th class="right">금액</th><th>배송</th></tr></thead><tbody>' +
      DB.orders.slice(0, 6).map((o) => '<tr><td data-l="주문" class="small">' + fmt(o.createdAt) + '</td><td data-l="학원">' + esc(academy(o.academyId).name) + '</td><td data-l="수강생">' + esc(o.studentName) + '</td><td data-l="금액" class="right num">' + won(paid(o)) + '</td><td data-l="배송">' + (o.payStatus === '결제완료' ? badgeShip(o.shipStatus, o.delivery) : badgePay(o.payStatus)) + '</td></tr>').join('') + '</tbody></table></div></section>' +
      '<section class="card"><div class="card-h"><h3>주문 후 피드백</h3><span class="small">평균 <b>' + avg + '</b> / 5</span></div>' +
      (fbs.length ? fbs.map((o) => '<div style="padding:10px 0;border-bottom:1px solid #efede6"><div class="row between small">' + stars(o.feedback.score) + '<span class="muted">' + esc(academy(o.academyId).name) + ' · ' + fmt(o.createdAt, false) + '</span></div><p style="margin-top:4px">' + esc(o.feedback.text || '(의견 없음)') + '</p></div>').join('') : empty('아직 피드백이 없습니다')) + '</section></div>');
  }

  /* 학원 관리 */
  function genCode() {
    const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let c;
    do { c = Array.from({ length: 6 }, () => ch[Math.floor(Math.random() * ch.length)]).join(''); } while (academyByCode(c));
    return c;
  }
  function academyForm(ac) {
    const isNew = !ac;
    ac = ac || { name: '', area: '', delivery: '학원 일괄 수령' };
    modal('<h2>' + (isNew ? '학원 등록' : '학원 정보 수정') + '</h2>' + (isNew ? '<p class="small muted">등록하면 이 학원 전용 주문 주소와 QR이 바로 만들어집니다.</p>' : '') +
      '<div class="stack" style="margin-top:14px"><label class="f"><span>학원명 <em>*</em></span><input type="text" id="fName" value="' + esc(ac.name) + '" placeholder="예) 가람수학학원"></label><div class="err" id="fErr"></div>' +
      '<label class="f"><span>지역(동)</span><input type="text" id="fArea" value="' + esc(ac.area) + '" placeholder="예) 대치동"></label>' +
      '<label class="f"><span>교재 받는 방법</span><select id="fDel"><option' + (ac.delivery === '학원 일괄 수령' ? ' selected' : '') + '>학원 일괄 수령</option><option' + (ac.delivery === '가정 택배' ? ' selected' : '') + '>가정 택배</option></select></label></div>' +
      '<div class="modal-f"><button class="btn btn-ghost" data-m="close">취소</button><button class="btn" data-m="ok">' + (isNew ? '등록하고 링크 만들기' : '저장') + '</button></div>', {
      ok: () => {
        const name = $modal.querySelector('#fName').value.trim();
        if (!name) { $modal.querySelector('#fErr').textContent = '학원명을 입력해 주세요'; return; }
        if (DB.academies.some((a) => a.name === name && a.id !== ac.id)) { $modal.querySelector('#fErr').textContent = '이미 등록된 학원명입니다'; return; }
        const area = $modal.querySelector('#fArea').value.trim() || '미지정', delivery = $modal.querySelector('#fDel').value;
        if (isNew) {
          const id = 'a' + Date.now().toString(36);
          DB.academies.unshift({ id, code: genCode(), name, area, delivery, active: true, createdAt: new Date().toISOString().slice(0, 10) });
          save(); closeModal(); toast('전용 주문 링크와 QR이 만들어졌습니다'); go('#/admin/academies/' + id);
        } else {
          Object.assign(ac, { name, area, delivery }); save(); closeModal(); render(true); toast('저장했습니다');
        }
      }
    });
  }
  function adminAcademies(q) {
    const s = (q.q || '').trim();
    const list = DB.academies.filter((a) => !s || a.name.includes(s) || a.area.includes(s));
    A.add = () => academyForm();
    A.search = (el) => { clearTimeout(A._t); A._t = setTimeout(() => setQuery({ q: el.value }), 250); };
    A.toggleActive = (el) => { const a = academy(el.dataset.v); a.active = el.checked; save(); toast(a.name + (a.active ? ' 주문 받기 시작' : ' 주문 중지')); render(true); };
    A.copy = (el) => copy('https://' + dispUrl(el.dataset.v), '주문 링크를 복사했습니다');
    A._mount = () => { const i = $view.querySelector('#acSearch'); if (i && s) { i.focus(); i.setSelectionRange(s.length, s.length); } };
    return adminShell('academies', '<div class="page-h"><div><h1>학원(거래처) 관리</h1><p>학원을 등록하면 전용 주문 주소와 QR이 자동으로 만들어집니다.</p></div><button class="btn" data-a="add">' + I.plus + '학원 등록</button></div>' +
      '<div class="filters"><input type="search" id="acSearch" placeholder="학원명·지역 검색" value="' + esc(s) + '" data-i="search"><span class="small muted">' + list.length + '곳</span></div>' +
      (list.length ? '<div class="table-wrap"><table class="t cards"><thead><tr><th>QR</th><th>학원명</th><th>받는 방법</th><th class="right">강좌</th><th class="right">주문</th><th>전용 주문 주소</th><th>주문 받기</th><th></th></tr></thead><tbody>' +
        list.map((a) => {
          const n = DB.orders.filter((o) => o.academyId === a.id && o.payStatus !== '환불완료').length;
          return '<tr><td data-l="QR"><a class="qr-mini" href="#/admin/academies/' + a.id + '" title="QR 크게 보기">' + qrSvg(shopUrl(a.code)) + '</a></td>' +
            '<td data-l="학원명"><a href="#/admin/academies/' + a.id + '"><b>' + esc(a.name) + '</b></a><div class="small muted">' + esc(a.area) + ' · 등록 ' + esc(a.createdAt) + '</div></td>' +
            '<td data-l="받는 방법">' + esc(a.delivery) + '</td><td data-l="강좌" class="right num">' + DB.courses.filter((c) => c.academyId === a.id).length + '</td><td data-l="주문" class="right num">' + n + '건</td>' +
            '<td data-l="주문 주소"><span class="code">' + esc(dispUrl(a.code)) + '</span> <button class="btn btn-sm btn-ghost" data-a="copy" data-v="' + a.code + '">복사</button></td>' +
            '<td data-l="주문 받기"><label class="check"><input type="checkbox" data-c="toggleActive" data-v="' + a.id + '"' + (a.active ? ' checked' : '') + '><span class="small">' + (a.active ? '받는 중' : '중지') + '</span></label></td>' +
            '<td data-l=""><a class="btn btn-sm btn-ghost" href="#/admin/academies/' + a.id + '">관리</a></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="card">' + empty('검색 결과가 없습니다', '다른 이름으로 찾거나 새 학원을 등록해 주세요.') + '</div>'));
  }
  function adminAcademy(q, id) {
    const ac = academy(id);
    if (!ac) return adminShell('academies', '<div class="card">' + empty('학원을 찾을 수 없습니다', '<a href="#/admin/academies">학원 목록으로</a>') + '</div>');
    const courses = DB.courses.filter((c) => c.academyId === ac.id);
    const url = shopUrl(ac.code);
    A.edit = () => academyForm(ac);
    A.copyLink = () => copy('https://' + dispUrl(ac.code), '주문 링크를 복사했습니다');
    A.copyMsg = () => copy(notice(ac), '안내 문구를 복사했습니다');
    A.saveQr = () => download(ac.name + '_주문QR.svg', qrSvg(url).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" '), 'image/svg+xml');
    A.print = () => window.print();
    A.regen = () => modal('<h2>주문 주소를 새로 만들까요?</h2><p class="muted">기존 링크와 인쇄된 QR은 더 이상 열리지 않습니다. 링크가 외부로 퍼졌을 때만 사용하세요.</p><div class="modal-f"><button class="btn btn-ghost" data-m="close">취소</button><button class="btn btn-danger" data-m="ok">새로 만들기</button></div>', { ok: () => { ac.code = genCode(); save(); closeModal(); render(true); toast('새 주문 주소와 QR을 만들었습니다'); } });
    A.match = (el) => {
      const c = course(el.dataset.course);
      if (el.checked) { if (!c.bookIds.includes(el.dataset.v)) c.bookIds.push(el.dataset.v); } else c.bookIds = c.bookIds.filter((x) => x !== el.dataset.v);
      save(); render(true); toast(c.name + ' 지정 교재를 저장했습니다');
    };
    A.delCourse = (el) => {
      const c = course(el.dataset.c);
      modal('<h2>강좌를 삭제할까요?</h2><p class="muted">' + esc(c.name) + ' — 고객 주문 페이지에서도 사라집니다. 이미 들어온 주문은 그대로 남습니다.</p><div class="modal-f"><button class="btn btn-ghost" data-m="close">취소</button><button class="btn btn-danger" data-m="ok">삭제</button></div>', { ok: () => { DB.courses = DB.courses.filter((x) => x.id !== c.id); save(); closeModal(); render(true); toast('강좌를 삭제했습니다'); } });
    };
    A.addCourse = () => {
      const g = $view.querySelector('#ncGrade').value, n = $view.querySelector('#ncName').value.trim();
      if (!n) { $view.querySelector('#ncErr').textContent = '강좌(반) 이름을 입력해 주세요'; return; }
      DB.courses.push({ id: 'c' + Date.now().toString(36), academyId: ac.id, grade: g, name: n, bookIds: [] });
      save(); render(true); toast('강좌를 추가했습니다. 지정 교재를 골라 주세요');
    };
    const matchBlock = courses.length ? courses.map((c) => {
      const cand = DB.books.filter((b) => levelOf(b.grade) === levelOf(c.grade));
      return '<div class="match-course"><div class="row between"><div><span class="badge b-accent">' + esc(c.grade) + '</span> <b>' + esc(c.name) + '</b> <span class="small muted">지정 ' + c.bookIds.length + '권</span></div><button class="btn btn-sm btn-ghost" data-a="delCourse" data-c="' + c.id + '">삭제</button></div>' +
        '<div class="chips" style="margin-top:10px">' + cand.map((b) => { const on = c.bookIds.includes(b.id); return '<label class="chip-check ' + (on ? 'on' : '') + '"><input type="checkbox" data-c="match" data-v="' + b.id + '"' + (on ? ' checked' : '') + ' data-course="' + c.id + '">' + esc(b.subject) + ' · ' + esc(b.title) + (b.stock === '품절' ? ' <span class="badge b-bad">품절</span>' : '') + '</label>'; }).join('') + '</div></div>';
    }).join('') : empty('강좌가 없습니다', '아래에서 학년과 강좌(반)를 추가하면 고객 화면에 노출됩니다.');
    return adminShell('academies', '<a href="#/admin/academies" class="row small no-print" style="gap:4px;margin-bottom:10px">' + I.back.replace('<svg', '<svg width="16" height="16"') + '학원 목록</a>' +
      '<div class="page-h"><div><h1>' + esc(ac.name) + ' ' + (ac.active ? '<span class="badge b-ok">주문 받는 중</span>' : '<span class="badge">주문 중지</span>') + '</h1><p>' + esc(ac.area) + ' · ' + esc(ac.delivery) + ' · 등록 ' + esc(ac.createdAt) + '</p></div><div class="row no-print"><a class="btn btn-ghost" href="#/s/' + ac.code + '">고객 화면에서 보기</a><button class="btn btn-ghost" data-a="edit">정보 수정</button></div></div>' +
      '<div class="grid split">' +
      '<section class="card"><div class="poster"><div class="small muted">' + esc(ac.name) + '</div><h3>교재는 여기서 주문하세요</h3><p class="small muted">휴대폰 카메라로 찍으면 바로 열립니다</p><div class="qr-box" style="margin:14px auto 6px">' + qrSvg(url) + '</div><div class="small muted">회원가입·앱 설치 없이 주문</div></div>' +
      '<div class="f no-print" style="margin-top:14px"><span class="f-l">전용 주문 주소 (자동 생성)</span>' + urlField(ac) + '</div>' +
      '<div class="grid g2 no-print" style="margin-top:10px;gap:8px"><button class="btn btn-ghost btn-sm" data-a="saveQr">' + I.down + 'QR 저장</button><button class="btn btn-ghost btn-sm" data-a="print">' + I.print + '안내문 인쇄</button></div>' +
      '<button class="btn btn-block btn-sm no-print" style="margin-top:8px" data-a="copyMsg">' + I.msg + '문자·카톡 안내 문구 복사</button>' +
      '<button class="btn btn-sm no-print" style="margin-top:8px;background:none;color:var(--ink-3);border:0;width:100%" data-a="regen">주문 주소 새로 만들기</button></section>' +
      '<section class="card no-print"><div class="card-h"><h3>강좌별 지정 교재 매칭</h3><span class="small muted">체크하면 바로 저장 · 고객은 고른 반의 교재만 봅니다</span></div><div class="match-grid">' + matchBlock + '</div>' +
      '<div class="match-course" style="margin-top:12px;background:#fff"><b class="small">강좌(반) 추가</b><div class="row" style="margin-top:8px;flex-wrap:wrap"><select id="ncGrade" style="width:110px">' + DB.GRADES.map((g) => '<option>' + g + '</option>').join('') + '</select><input type="text" id="ncName" placeholder="예) 중2 수학 심화반" style="flex:1;min-width:160px"><button class="btn" data-a="addCourse">' + I.plus + '추가</button></div><div class="err" id="ncErr"></div></div></section></div>');
  }

  /* 교재 관리 */
  function bookForm(b) {
    const isNew = !b;
    b = b || { title: '', publisher: '', subject: '수학', grade: '중2', listPrice: '', salePrice: '', stock: '충분', isbn: '', pages: '', desc: '' };
    const check = () => {
      const lp = +$modal.querySelector('#bList').value, sp = +$modal.querySelector('#bSale').value;
      const e = $modal.querySelector('#bPriceErr'), ok = $modal.querySelector('[data-m=ok]');
      let msg = '';
      if (lp && sp) {
        if (sp > lp) msg = '판매가가 정가보다 높을 수 없습니다.';
        else if (sp < Math.ceil(lp * 0.9)) msg = '도서정가제: 정가의 10%를 넘게 할인할 수 없습니다. 최저 ' + won(Math.ceil(lp * 0.9)) + '.';
        else $modal.querySelector('#bPct').textContent = '할인율 ' + Math.round((1 - sp / lp) * 100) + '%';
      }
      if (msg) $modal.querySelector('#bPct').textContent = '';
      e.textContent = msg; ok.disabled = !!msg;
    };
    modal('<h2>' + (isNew ? '교재 등록' : '교재 수정') + '</h2><div class="grid g2" style="margin-top:12px">' +
      '<label class="f" style="grid-column:1/-1"><span>교재명 <em>*</em></span><input type="text" id="bTitle" value="' + esc(b.title) + '" placeholder="예) 개념쏙 중등수학 2-2"></label>' +
      '<label class="f"><span>출판사 <em>*</em></span><input type="text" id="bPub" value="' + esc(b.publisher) + '"></label>' +
      '<label class="f"><span>ISBN</span><input type="text" id="bIsbn" value="' + esc(b.isbn) + '" placeholder="979-11-..."></label>' +
      '<label class="f"><span>과목</span><select id="bSubj">' + SUBJECTS.map((s) => '<option' + (s === b.subject ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></label>' +
      '<label class="f"><span>대상 학년</span><select id="bGrade">' + DB.GRADES.map((g) => '<option' + (g === b.grade ? ' selected' : '') + '>' + g + '</option>').join('') + '</select></label>' +
      '<label class="f"><span>정가(원) <em>*</em></span><input type="number" id="bList" value="' + esc(b.listPrice) + '" min="0" step="100"></label>' +
      '<label class="f"><span>판매가(원) <em>*</em></span><input type="number" id="bSale" value="' + esc(b.salePrice) + '" min="0" step="100"><div class="hint" id="bPct"></div></label>' +
      '<div class="err" id="bPriceErr" style="grid-column:1/-1;margin-top:-8px"></div>' +
      '<label class="f"><span>재고 상태</span><select id="bStock">' + ['충분', '소량', '품절'].map((s) => '<option' + (s === b.stock ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></label>' +
      '<label class="f"><span>쪽수</span><input type="number" id="bPages" value="' + esc(b.pages) + '"></label>' +
      '<label class="f" style="grid-column:1/-1"><span>소개</span><textarea id="bDesc">' + esc(b.desc) + '</textarea></label></div><div class="err" id="bErr"></div>' +
      '<div class="modal-f"><button class="btn btn-ghost" data-m="close">취소</button><button class="btn" data-m="ok">' + (isNew ? '등록' : '저장') + '</button></div>', {
      _input: (t) => {
        if (t.id === 'bList' && !$modal.querySelector('#bSale').dataset.touched) { const lp = +t.value; $modal.querySelector('#bSale').value = lp ? Math.round(lp * 0.9 / 100) * 100 : ''; }
        if (t.id === 'bSale') t.dataset.touched = '1';
        check();
      },
      ok: () => {
        const v = (id) => $modal.querySelector(id).value.trim();
        if (!v('#bTitle') || !v('#bPub') || !+v('#bList') || !+v('#bSale')) { $modal.querySelector('#bErr').textContent = '교재명·출판사·정가·판매가는 꼭 입력해 주세요'; return; }
        const data = { title: v('#bTitle'), publisher: v('#bPub'), isbn: v('#bIsbn'), subject: v('#bSubj'), grade: v('#bGrade'), listPrice: +v('#bList'), salePrice: +v('#bSale'), stock: v('#bStock'), pages: +v('#bPages') || 0, desc: v('#bDesc') };
        if (isNew) DB.books.unshift(Object.assign({ id: 'b' + Date.now().toString(36) }, data)); else Object.assign(b, data);
        save(); closeModal(); render(true); toast(isNew ? '교재를 등록했습니다' : '교재 정보를 저장했습니다');
      }
    }, true);
    if (!isNew) $modal.querySelector('#bSale').dataset.touched = '1';
    check();
  }
  function adminBooks(q) {
    const subj = q.subj || '', stock = q.stock || '', s = (q.q || '').trim();
    const list = DB.books.filter((b) => (!subj || b.subject === subj) && (!stock || b.stock === stock) && (!s || b.title.includes(s) || b.publisher.includes(s)));
    A.add = () => bookForm();
    A.edit = (el) => bookForm(book(el.dataset.v));
    A.stock = (el) => { const b = book(el.dataset.v); b.stock = el.value; save(); render(true); toast(b.title + ' 재고: ' + b.stock); };
    A.f = (el) => setQuery(Object.assign({ subj, stock, q: s }, { [el.name]: el.value }));
    A.search = (el) => { clearTimeout(A._t); A._t = setTimeout(() => setQuery({ subj, stock, q: el.value }), 300); };
    A._mount = () => { const i = $view.querySelector('#bkSearch'); if (i && s) { i.focus(); i.setSelectionRange(s.length, s.length); } };
    return adminShell('books', '<div class="page-h"><div><h1>교재 관리</h1><p>출판사·정가·판매가·재고를 관리합니다. 판매가는 도서정가제 한도(정가의 90% 이상)를 자동으로 검사합니다.</p></div><button class="btn" data-a="add">' + I.plus + '교재 등록</button></div>' +
      '<div class="filters"><input type="search" id="bkSearch" placeholder="교재명·출판사" value="' + esc(s) + '" data-i="search">' +
      '<select name="subj" data-c="f"><option value="">과목 전체</option>' + SUBJECTS.map((x) => '<option' + (x === subj ? ' selected' : '') + '>' + x + '</option>').join('') + '</select>' +
      '<select name="stock" data-c="f"><option value="">재고 전체</option>' + ['충분', '소량', '품절'].map((x) => '<option' + (x === stock ? ' selected' : '') + '>' + x + '</option>').join('') + '</select><span class="small muted">' + list.length + '종</span></div>' +
      (list.length ? '<div class="table-wrap"><table class="t cards"><thead><tr><th></th><th>교재명</th><th>출판사</th><th>과목·학년</th><th class="right">정가</th><th class="right">판매가</th><th>재고</th><th class="right">지정 학원</th><th></th></tr></thead><tbody>' +
        list.map((b) => {
          const acs = new Set(DB.courses.filter((c) => c.bookIds.includes(b.id)).map((c) => c.academyId)).size;
          return '<tr><td data-l="" class="hide-m" style="width:46px">' + cover(b).replace('class="cover ', 'style="width:36px" class="cover ') + '</td><td data-l="교재명"><b>' + esc(b.title) + '</b><div class="small muted">' + esc(b.isbn || '') + '</div></td><td data-l="출판사">' + esc(b.publisher) + '</td><td data-l="과목·학년">' + esc(b.subject) + ' · ' + esc(b.grade) + '</td>' +
            '<td data-l="정가" class="right num">' + won(b.listPrice) + '</td><td data-l="판매가" class="right num"><b>' + won(b.salePrice) + '</b><div class="small muted">' + Math.round((1 - b.salePrice / b.listPrice) * 100) + '% 할인</div></td>' +
            '<td data-l="재고"><select data-c="stock" data-v="' + b.id + '">' + ['충분', '소량', '품절'].map((x) => '<option' + (x === b.stock ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></td>' +
            '<td data-l="지정 학원" class="right num">' + acs + '곳</td><td data-l=""><button class="btn btn-sm btn-ghost" data-a="edit" data-v="' + b.id + '">수정</button></td></tr>';
        }).join('') + '</tbody></table></div>' : '<div class="card">' + empty('조건에 맞는 교재가 없습니다', '필터를 바꾸거나 교재를 등록해 주세요.', I.book) + '</div>'));
  }

  /* 주문 집계 */
  function csv(rows) { return '﻿' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\r\n'); }
  function adminOrders(q) {
    const view = q.view || 'student', acId = q.ac || '', ship = q.ship || '', s = (q.q || '').trim(), incRefund = q.refund === '1';
    const os = DB.orders.filter((o) => (incRefund || o.payStatus !== '환불완료') && (!acId || o.academyId === acId) && (!ship || o.shipStatus === ship) && (!s || o.studentName.includes(s) || o.buyerName.includes(s) || o.phone.includes(s) || o.no.includes(s)));
    const cur = { view, ac: acId, ship, q: s, refund: incRefund ? '1' : '' };
    A.f = (el) => setQuery(Object.assign({}, cur, { [el.name]: el.type === 'checkbox' ? (el.checked ? '1' : '') : el.value }));
    A.view = (el) => setQuery(Object.assign({}, cur, { view: el.dataset.v }));
    A.search = (el) => { clearTimeout(A._t); A._t = setTimeout(() => setQuery(Object.assign({}, cur, { q: el.value })), 300); };
    A._mount = () => { const i = $view.querySelector('#oSearch'); if (i && s) { i.focus(); i.setSelectionRange(s.length, s.length); } };
    const lines = [];
    os.forEach((o) => o.items.forEach((it) => lines.push({ o, it, b: book(it.bookId), a: academy(o.academyId) })));
    const pivot = {};
    lines.forEach(({ a, b, it, o }) => { const k = a.id + '|' + b.id; pivot[k] = pivot[k] || { a, b, qty: 0, amt: 0, students: new Set() }; pivot[k].qty += it.qty; pivot[k].amt += it.qty * it.price; pivot[k].students.add(o.studentName); });
    const prows = Object.values(pivot).sort((x, y) => x.a.name.localeCompare(y.a.name) || y.qty - x.qty);
    A.csv = () => {
      const date = new Date().toISOString().slice(0, 10);
      if (view === 'student') download('주문집계_수강생별_' + date + '.csv', csv([['주문번호', '주문일시', '학원명', '강좌', '교재명', '출판사', '수량', '금액', '수강생', '주문자', '연락처', '결제상태', '배송상태']].concat(lines.map(({ o, it, b, a }) => [o.no, fmt(o.createdAt), a.name, (course(o.courseId) || {}).name || '', b.title, b.publisher, it.qty, it.qty * it.price, o.studentName, o.buyerName, o.phone, o.payStatus, o.shipStatus]))), 'text/csv;charset=utf-8');
      else download('주문집계_교재별_' + date + '.csv', csv([['학원명', '교재명', '출판사', '수량', '금액', '주문 학생 수']].concat(prows.map((r) => [r.a.name, r.b.title, r.b.publisher, r.qty, r.amt, r.students.size]))), 'text/csv;charset=utf-8');
      toast('엑셀(CSV) 파일을 내려받았습니다');
    };
    const totalQty = lines.reduce((t, l) => t + l.it.qty, 0), totalAmt = lines.reduce((t, l) => t + l.it.qty * l.it.price, 0);
    const body = view === 'student'
      ? (lines.length ? '<div class="table-wrap"><table class="t cards"><thead><tr><th>주문일</th><th>학원명</th><th>교재명</th><th class="right">수량</th><th>수강생</th><th>연락처</th><th>결제</th><th>배송</th></tr></thead><tbody>' +
        lines.map(({ o, it, b, a }) => '<tr><td data-l="주문일" class="small nowrap">' + fmt(o.createdAt) + '<div class="muted">' + esc(o.no) + '</div></td><td data-l="학원명">' + esc(a.name) + '</td><td data-l="교재명">' + esc(b.title) + '</td><td data-l="수량" class="right num"><b>' + it.qty + '</b></td><td data-l="수강생">' + esc(o.studentName) + ' <span class="small muted">' + esc(o.grade) + '</span></td><td data-l="연락처" class="num nowrap">' + esc(o.phone) + '</td><td data-l="결제">' + badgePay(o.payStatus) + '</td><td data-l="배송">' + badgeShip(o.shipStatus, o.delivery) + '</td></tr>').join('') +
        '</tbody><tfoot><tr><td data-l="합계" colspan="3">합계 (' + os.length + '건 주문)</td><td data-l="수량" class="right num">' + totalQty + '</td><td data-l="금액" colspan="4">' + won(totalAmt) + '</td></tr></tfoot></table></div>' : '<div class="card">' + empty('조건에 맞는 주문이 없습니다', '필터를 바꿔 보세요.') + '</div>')
      : (prows.length ? '<div class="table-wrap"><table class="t cards"><thead><tr><th>학원명</th><th>교재명</th><th>출판사</th><th class="right">수량</th><th class="right">주문 학생</th><th class="right">금액</th></tr></thead><tbody>' +
        prows.map((r) => '<tr><td data-l="학원명">' + esc(r.a.name) + '</td><td data-l="교재명">' + esc(r.b.title) + '</td><td data-l="출판사">' + esc(r.b.publisher) + '</td><td data-l="수량" class="right num"><b>' + r.qty + '</b>권</td><td data-l="주문 학생" class="right num">' + r.students.size + '명</td><td data-l="금액" class="right num">' + won(r.amt) + '</td></tr>').join('') +
        '</tbody><tfoot><tr><td data-l="합계" colspan="3">합계</td><td data-l="수량" class="right num">' + totalQty + '권</td><td data-l=""></td><td data-l="금액" class="right num">' + won(totalAmt) + '</td></tr></tfoot></table></div>' : '<div class="card">' + empty('조건에 맞는 주문이 없습니다') + '</div>');
    return adminShell('orders', '<div class="page-h"><div><h1>주문 집계</h1><p>학원명·교재명·수량·수강생·연락처를 한 표에서 봅니다. 교재별 합계는 출판사 발주와 학원별 분류에 씁니다.</p></div><button class="btn btn-ghost" data-a="csv">' + I.down + '엑셀(CSV) 내려받기</button></div>' +
      '<div class="seg" style="margin-bottom:14px"><button class="' + (view === 'student' ? 'on' : '') + '" data-a="view" data-v="student">수강생별 집계표</button><button class="' + (view === 'book' ? 'on' : '') + '" data-a="view" data-v="book">학원·교재별 합계</button></div>' +
      '<div class="filters"><select name="ac" data-c="f"><option value="">학원 전체</option>' + DB.academies.map((a) => '<option value="' + a.id + '"' + (a.id === acId ? ' selected' : '') + '>' + esc(a.name) + '</option>').join('') + '</select>' +
      '<select name="ship" data-c="f"><option value="">배송 상태 전체</option>' + SHIP.concat('주문취소').map((x) => '<option value="' + x + '"' + (x === ship ? ' selected' : '') + '>' + (x === '배송완료' ? DONE_LABEL : x) + '</option>').join('') + '</select>' +
      '<input type="search" id="oSearch" class="f-search" placeholder="이름·연락처·주문번호 검색" title="수강생·주문자 이름, 연락처, 주문번호로 찾습니다" value="' + esc(s) + '" data-i="search">' +
      '<label class="check small f-check"><input type="checkbox" name="refund" data-c="f"' + (incRefund ? ' checked' : '') + '><span>환불 완료 포함</span></label></div>' + body);
  }

  /* 결제·환불 */
  function payDetail(o) {
    const ac = academy(o.academyId);
    const canRefund = o.payStatus !== '환불완료';
    modal('<div class="row between"><h2>결제 상세</h2>' + badgePay(o.payStatus) + '</div>' +
      '<div class="line"><span class="muted">주문번호</span><span class="code">' + esc(o.no) + '</span></div>' +
      '<div class="line"><span class="muted">PG 거래번호</span><span class="code">T' + esc(o.no.replace(/\D/g, '')) + '0' + (o.no.length * 7) + '</span></div>' +
      '<div class="line"><span class="muted">결제 일시</span><span>' + fmt(o.createdAt) + '</span></div>' +
      '<div class="line"><span class="muted">결제 수단</span><span>' + esc(o.payMethod) + '</span></div>' +
      '<div class="line"><span class="muted">학원 / 수강생</span><span>' + esc(ac.name) + ' / ' + esc(o.studentName) + '</span></div>' +
      '<div class="line"><span class="muted">주문자</span><span>' + esc(o.buyerName) + ' · ' + esc(o.phone) + '</span></div>' +
      (o.guardianConsent ? '<div class="line"><span class="muted">보호자 동의</span><span class="badge b-ok">확인됨</span></div>' : '') +
      '<div style="border-top:1px solid var(--line);margin-top:8px;padding-top:8px">' + itemsTable(o) + '<div class="line"><span>배송비</span><span class="num">' + won(o.shipFee || 0) + '</span></div><div class="line total"><span>결제 금액</span><span class="num">' + won(paid(o)) + '</span></div></div>' +
      (o.payStatus === '환불요청' ? '<div class="notice" style="margin-top:10px">' + I.refund + '<div><b>환불 요청</b> · ' + esc(o.refundReason || '') + '</div></div>' : '') +
      (o.payStatus === '환불완료' ? '<div class="notice info" style="margin-top:10px">' + I.refund + '<div><b>환불 완료</b> ' + (o.refundedAt ? fmt(o.refundedAt) : '') + ' · ' + esc(o.refundReason || '') + '</div></div>' : '') +
      '<div class="modal-f"><button class="btn btn-ghost" data-m="close">닫기</button>' + (canRefund ? '<button class="btn ' + (o.payStatus === '환불요청' ? '' : 'btn-danger') + '" data-m="refund">' + won(paid(o)) + ' 환불 처리</button>' : '') + '</div>', {
      refund: () => {
        o.payStatus = '환불완료'; o.shipStatus = '주문취소'; o.refundedAt = new Date().toISOString(); o.refundReason = o.refundReason || '총판 직권 환불';
        save(); closeModal(); render(true); toast(won(paid(o)) + ' 환불을 처리했습니다 (' + o.payMethod + ' 취소)');
      }
    }, true);
  }
  function adminPayments(q) {
    const pay = q.pay || '', method = q.method || '', s = (q.q || '').trim();
    const os = DB.orders.filter((o) => (!pay || o.payStatus === pay) && (!method || o.payMethod === method) && (!s || o.no.includes(s) || o.buyerName.includes(s) || o.studentName.includes(s) || o.phone.includes(s)));
    const cur = { pay, method, q: s };
    A.f = (el) => setQuery(Object.assign({}, cur, { [el.name]: el.value }));
    A.search = (el) => { clearTimeout(A._t); A._t = setTimeout(() => setQuery(Object.assign({}, cur, { q: el.value })), 300); };
    A.open = (el) => payDetail(order(el.dataset.v));
    A._mount = () => { const i = $view.querySelector('#pSearch'); if (i && s) { i.focus(); i.setSelectionRange(s.length, s.length); } };
    const ok = DB.orders.filter((o) => o.payStatus !== '환불완료');
    const refunded = DB.orders.filter((o) => o.payStatus === '환불완료');
    const byM = PAYS.map((m) => ({ m, v: ok.filter((o) => o.payMethod === m).reduce((t, o) => t + paid(o), 0) })).filter((x) => x.v);
    const tot = byM.reduce((t, x) => t + x.v, 0) || 1;
    return adminShell('payments', '<div class="page-h"><div><h1>결제·환불 관리</h1><p>결제 내역을 상세히 조회하고, 환불 요청을 처리합니다. 실제 서비스에서는 PG사 취소 API로 카드 승인 취소가 함께 진행됩니다.</p></div></div>' +
      '<div class="grid g4"><div class="card kpi"><div class="l">결제 건수</div><div class="v">' + ok.length + '건</div></div><div class="card kpi"><div class="l">결제 금액</div><div class="v">' + (tot / 10000).toFixed(1) + '만원</div></div>' +
      '<div class="card kpi ' + (DB.orders.some((o) => o.payStatus === '환불요청') ? 'alert' : '') + '"><div class="l">환불 요청</div><div class="v">' + DB.orders.filter((o) => o.payStatus === '환불요청').length + '건</div></div><div class="card kpi"><div class="l">환불 완료</div><div class="v">' + won(refunded.reduce((t, o) => t + paid(o), 0)) + '</div><div class="d">' + refunded.length + '건</div></div></div>' +
      '<section class="card" style="margin:16px 0"><div class="card-h"><h3>결제 수단별 비중</h3></div><div class="bars">' + byM.map((x) => '<div class="bar-row"><span>' + x.m + '</span><div class="bar-track"><div class="bar-fill" style="width:' + (x.v / tot * 100).toFixed(1) + '%;background:var(--accent)"></div></div><span class="right small num">' + Math.round(x.v / tot * 100) + '%</span></div>').join('') + '</div></section>' +
      '<div class="filters"><select name="pay" data-c="f"><option value="">결제 상태 전체</option>' + ['결제완료', '환불요청', '환불완료'].map((x) => '<option' + (x === pay ? ' selected' : '') + '>' + x + '</option>').join('') + '</select>' +
      '<select name="method" data-c="f"><option value="">결제 수단 전체</option>' + PAYS.map((x) => '<option' + (x === method ? ' selected' : '') + '>' + x + '</option>').join('') + '</select>' +
      '<input type="search" id="pSearch" placeholder="주문번호·주문자·연락처" value="' + esc(s) + '" data-i="search"><span class="small muted">' + os.length + '건</span></div>' +
      (os.length ? '<div class="table-wrap"><table class="t cards"><thead><tr><th>주문번호</th><th>결제 일시</th><th>학원</th><th>주문자</th><th>결제 수단</th><th class="right">금액</th><th>상태</th><th></th></tr></thead><tbody>' +
        os.map((o) => '<tr><td data-l="주문번호" class="code" style="background:none">' + esc(o.no) + '</td><td data-l="결제 일시" class="small nowrap">' + fmt(o.createdAt) + '</td><td data-l="학원">' + esc(academy(o.academyId).name) + '</td><td data-l="주문자">' + esc(o.buyerName) + '<div class="small muted">' + esc(o.phone) + '</div></td><td data-l="결제 수단">' + esc(o.payMethod) + '</td><td data-l="금액" class="right num"><b>' + won(paid(o)) + '</b></td><td data-l="상태">' + badgePay(o.payStatus) + '</td><td data-l=""><button class="btn btn-sm ' + (o.payStatus === '환불요청' ? '' : 'btn-ghost') + '" data-a="open" data-v="' + o.no + '">' + (o.payStatus === '환불요청' ? '환불 처리' : '상세') + '</button></td></tr>').join('') + '</tbody></table></div>' : '<div class="card">' + empty('조건에 맞는 결제 내역이 없습니다') + '</div>'));
  }

  /* 배송 관리 */
  let sel = new Set();
  // 모바일(총판 현장 입력용): 표 대신 카드 + 한 번 탭으로 상태 변경
  function shipCards(os, always) {
    return '<div class="ship-cards ' + (always ? 'on' : 'show-m') + '">' + os.map((o) => {
      const idx = SHIP.indexOf(o.shipStatus);
      return '<article class="ship-card"><div class="row between" style="flex-wrap:nowrap"><label class="check small"><input type="checkbox" data-c="pick" data-v="' + o.no + '"' + (sel.has(o.no) ? ' checked' : '') + ' aria-label="선택"><span class="code">' + esc(o.no) + '</span></label>' + badgeShip(o.shipStatus, o.delivery) + '</div>' +
        '<div class="ship-who"><b>' + esc(o.studentName) + '</b> <span class="small muted">' + esc(o.grade) + '</span>' + (o.payStatus === '환불요청' ? ' <span class="badge b-bad">환불요청</span>' : '') +
        '<div class="small muted">' + esc(academy(o.academyId).name) + ' · 교재 ' + qty(o) + '권 · ' + esc(o.delivery) + '</div></div>' +
        '<div class="ship-steps" role="group" aria-label="배송 상태">' + SHIP.map((s, i) => '<button type="button" class="' + (i === idx ? 'on' : i < idx ? 'past' : '') + '" data-a="setShip" data-v="' + o.no + '" data-s="' + s + '"' + (i === idx ? ' aria-pressed="true"' : '') + '>' + shipName(s, o.delivery) + '</button>').join('') + '</div>' +
        (o.delivery === '가정 택배' ? '<input type="text" class="ship-inv" placeholder="송장번호 입력 (배송중 전 필수)" value="' + esc(o.invoice || '') + '" data-c="inv" data-v="' + o.no + '" inputmode="numeric" aria-label="송장번호">' : '') +
        '</article>';
    }).join('') + '</div>';
  }
  function adminShipping(q) {
    const st = q.st || '', acId = q.ac || '', field = q.mode === 'field';
    const base = DB.orders.filter((o) => o.payStatus === '결제완료' || o.payStatus === '환불요청');
    // 현장 입력 모드: 아직 끝나지 않은 건만, 휴대폰 한 손 조작용 카드로
    const os = base.filter((o) => (!st || o.shipStatus === st) && (!acId || o.academyId === acId) && (!field || st || o.shipStatus !== '배송완료'));
    sel = new Set([...sel].filter((no) => os.some((o) => o.no === no)));
    const cur = { st, ac: acId, mode: field ? 'field' : '' };
    // 가정 택배는 송장번호 없이 '배송중·배송완료'로 넘기지 않는다(데이터 앞뒤가 맞게)
    const needsInv = (o, to) => o.delivery === '가정 택배' && (to === '배송중' || to === '배송완료') && !o.invoice;
    const invAsk = (o) => {
      toast(o.studentName + ' 주문은 택배 건이라 송장번호를 먼저 입력해 주세요');
      // 카드(모바일)·표(PC) 중 지금 화면에 보이는 입력칸을 찾는다
      const i = [...$view.querySelectorAll('input[data-c="inv"][data-v="' + o.no + '"]')].find((x) => x.offsetParent);
      if (i) { i.focus(); i.classList.add('need'); }
    };
    const setTo = (o, to) => {
      if (o.shipStatus === to) return;
      if (needsInv(o, to)) { render(true); return invAsk(o); }
      o.shipStatus = to; o.shipAt = new Date().toISOString(); save(); render(true); toast(o.studentName + ' 주문 → ' + shipName(to, o.delivery));
    };
    A.f = (el) => setQuery(Object.assign({}, cur, { [el.name]: el.value }));
    A.st = (el) => setQuery(Object.assign({}, cur, { st: el.dataset.v === st ? '' : el.dataset.v }));
    A.mode = (el) => setQuery(Object.assign({}, cur, { mode: el.dataset.v, st: '' }));
    A.ship = (el) => setTo(order(el.dataset.v), el.value);
    A.setShip = (el) => setTo(order(el.dataset.v), el.dataset.s);
    A.inv = (el) => { const o = order(el.dataset.v); if ((o.invoice || '') === el.value.trim()) return; o.invoice = el.value.trim(); save(); el.classList.remove('need'); toast('송장번호를 저장했습니다'); };
    A.pick = (el) => { if (el.checked) sel.add(el.dataset.v); else sel.delete(el.dataset.v); render(true); };
    A.all = (el) => { sel = el.checked ? new Set(os.map((o) => o.no)) : new Set(); render(true); };
    A.bulk = () => {
      const to = $view.querySelector('#bulkTo').value;
      let n = 0, skip = 0;
      sel.forEach((no) => { const o = order(no); if (needsInv(o, to)) { skip++; return; } o.shipStatus = to; o.shipAt = new Date().toISOString(); n++; });
      sel = new Set(); save(); render(true);
      toast(n + '건을 [' + (to === '배송완료' ? DONE_LABEL : to) + ']로 바꿨습니다' + (skip ? ' · 송장번호 없는 택배 ' + skip + '건 제외' : ''));
    };
    const cnt = (s) => base.filter((o) => o.shipStatus === s && (!acId || o.academyId === acId)).length;
    const modeTabs = '<div class="seg mode-seg" style="margin-bottom:14px"><button class="' + (field ? '' : 'on') + '" data-a="mode" data-v="">전체 목록</button><button class="' + (field ? 'on' : '') + '" data-a="mode" data-v="field">' + I.phone.replace('<svg', '<svg width="15" height="15" style="vertical-align:-3px;margin-right:4px"') + '현장 입력(휴대폰)</button></div>';
    const fieldBody = '<div class="field-wrap"><div class="notice info" style="margin-bottom:12px">' + I.phone + '<div><b>현장에서 한 번 탭으로 입력</b><br>창고·학원 방문 중에 휴대폰으로 상태 버튼을 한 번 누르면 바로 저장되고 학부모 화면에 반영됩니다. 택배 건은 송장번호를 넣어야 [배송중]으로 넘어갑니다.</div></div>' +
      (os.length ? shipCards(os, true) : '<div class="card">' + empty('처리할 배송이 없습니다', '모든 주문이 배송완료·학원 도착 상태입니다.', I.truck) + '</div>') + '</div>';
    return adminShell('shipping', '<div class="page-h"><div><h1>배송 관리</h1><p>상태를 바꾸면 즉시 저장되고, 학부모의 주문 내역에도 바로 반영됩니다. 학원 일괄 수령 건의 마지막 단계는 <b>학원 도착</b>, 가정 택배는 <b>배송완료</b>로 표시됩니다.</p></div></div>' +
      '<div class="grid g4" style="margin-bottom:16px">' + SHIP.map((s) => '<button class="card kpi" style="text-align:left;cursor:pointer;font:inherit;' + (st === s ? 'border-color:var(--primary-2);box-shadow:0 0 0 2px var(--primary-soft)' : '') + '" data-a="st" data-v="' + s + '"><div class="l">' + badgeShip(s, '*') + '</div><div class="v">' + cnt(s) + '건</div></button>').join('') + '</div>' +
      modeTabs +
      '<div class="filters"><select name="ac" data-c="f"><option value="">학원 전체</option>' + DB.academies.map((a) => '<option value="' + a.id + '"' + (a.id === acId ? ' selected' : '') + '>' + esc(a.name) + '</option>').join('') + '</select>' +
      (st ? '<button class="btn btn-sm btn-ghost" data-a="st" data-v="' + st + '">' + esc(st === '배송완료' ? DONE_LABEL : st) + ' 필터 해제 ✕</button>' : '') + '<span class="small muted">' + (field && !st ? '처리 대기 ' : '') + os.length + '건</span></div>' +
      (field ? fieldBody + (sel.size ? bulkBar() : '') : shipList()));
    function bulkBar() { return '<div class="bulk"><b>' + sel.size + '건 선택</b><span>→</span><select id="bulkTo">' + SHIP.map((s) => '<option value="' + s + '">' + (s === '배송완료' ? DONE_LABEL : s) + '</option>').join('') + '</select><button class="btn btn-accent btn-sm" data-a="bulk">일괄 변경</button></div>'; }
    function shipList() { return '' +
      (os.length ? shipCards(os) : '') +
      (os.length ? '<div class="table-wrap hide-m"><table class="t cards"><thead><tr><th><input type="checkbox" data-c="all" aria-label="전체 선택"' + (sel.size && sel.size === os.length ? ' checked' : '') + '></th><th>주문</th><th>학원</th><th>수강생</th><th class="right">교재</th><th>받는 방법</th><th>배송 상태</th><th>송장번호</th></tr></thead><tbody>' +
        os.map((o) => '<tr><td data-l="선택"><input type="checkbox" data-c="pick" data-v="' + o.no + '"' + (sel.has(o.no) ? ' checked' : '') + ' aria-label="선택"></td><td data-l="주문" class="small nowrap">' + esc(o.no) + '<div class="muted">' + fmt(o.createdAt) + '</div></td><td data-l="학원">' + esc(academy(o.academyId).name) + '</td><td data-l="수강생">' + esc(o.studentName) + (o.payStatus === '환불요청' ? ' <span class="badge b-bad">환불요청</span>' : '') + '</td><td data-l="교재" class="right num">' + qty(o) + '권</td><td data-l="받는 방법" class="small">' + esc(o.delivery) + '</td>' +
          '<td data-l="배송 상태"><select data-c="ship" data-v="' + o.no + '">' + SHIP.map((s) => '<option value="' + s + '"' + (s === o.shipStatus ? ' selected' : '') + '>' + shipName(s, o.delivery) + '</option>').join('') + '</select></td>' +
          '<td data-l="송장번호">' + (o.delivery === '가정 택배' ? '<input type="text" class="inv-in" placeholder="송장 입력" value="' + esc(o.invoice || '') + '" data-c="inv" data-v="' + o.no + '" aria-label="송장번호">' : '<span class="small muted">학원 전달</span>') + '</td></tr>').join('') + '</tbody></table></div>' : '<div class="card">' + empty('해당 상태의 주문이 없습니다', '다른 상태를 눌러 보세요.', I.truck) + '</div>') +
      (sel.size ? bulkBar() : ''); }
  }

  render();
})();
