(function () {
  'use strict';

  var KEY = 'icestock-demo-v3', RKEY = 'icestock-role', SKEY = 'icestock-staff-store';
  var db;
  var role = localStorage.getItem(RKEY) || 'admin';
  var staffStore = localStorage.getItem(SKEY) || 's2';
  var cur = { parts: ['home'] };

  // 화면별 필터·임시 입력 상태 (저장 전 값)
  var ui = { stockStore: 'all', stockCat: 'all', stockQ: '', stockLow: false, histStore: 'all', histType: 'all', prodCat: 'all', prodQ: '', focusPid: null };
  var draft = { store: 's1', type: 'in', reason: '판매', to: '', memo: '', qty: {}, cat: 'all', q: '' };

  var $app = document.getElementById('app');
  var $top = document.getElementById('topbar');

  /* ── 저장소 ─────────────────────────────── */
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.products || !db.stock) { db = window.makeSeed(); save(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }

  /* ── 유틸 ─────────────────────────────── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v) { return Number(v || 0).toLocaleString('ko-KR'); }
  function store(id) { return db.stores.find(function (s) { return s.id === id; }); }
  function storeName(id) { var s = store(id); return s ? s.name : '-'; }
  function prod(id) { return db.products.find(function (p) { return p.id === id; }); }
  function qtyOf(sid, pid) { return (db.stock[sid] && db.stock[sid][pid]) || 0; }
  function activeProducts() { return db.products.filter(function (p) { return p.active; }); }
  function status(q, safety) {
    if (q <= 0) return { k: 'zero', t: '품절' };
    if (q < safety) return { k: 'low', t: '부족' };
    return { k: 'ok', t: '충분' };
  }
  function badge(st) { return '<span class="badge b-' + st.k + '">' + st.t + '</span>'; }
  var TYPE = { in: '입고', out: '출고', move: '매장 이동' };
  function typeBadge(t) { return '<span class="badge b-' + t + '">' + ic(t === 'in' ? 'in' : t === 'out' ? 'out' : 'swap', 12) + TYPE[t] + '</span>'; }
  function pad(x) { return String(x).padStart(2, '0'); }
  function fmtTs(iso) { var d = new Date(iso); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function isToday(iso) { return new Date(iso).toDateString() === new Date().toDateString(); }
  function catLabel(c) { return c === 'ice' ? '아이스크림' : '과자'; }
  // 상품 그림: 모양(art)·대표색(color)으로 그린 작은 일러스트. 새로 등록한 상품은 분류 기본 모양.
  function artSvg(art, c) {
    var D = '#3b2a20', W = '#fff';
    var A = {
      cone: '<path d="M13 19h14l-7 16z" fill="#d9a35b"/><path d="M15 22l9 6M14.5 25l6 4.5M25 22l-9 6M25.5 25l-6 4.5" stroke="#b07a35" stroke-width="1"/><circle cx="20" cy="14" r="8" fill="' + c + '"/><path d="M12.5 17c2.5 2.5 12.5 2.5 15 0v2h-15z" fill="' + c + '"/><circle cx="17" cy="11" r="1.6" fill="' + W + '" opacity=".7"/>',
      bar: '<rect x="18.5" y="26" width="3" height="10" rx="1.2" fill="#d9b27c"/><rect x="12" y="5" width="16" height="23" rx="7" fill="' + c + '"/><path d="M14 12h12M14 17h12M14 22h12" stroke="' + W + '" stroke-opacity=".25" stroke-width="1.4"/><rect x="14.5" y="7.5" width="3" height="9" rx="1.5" fill="' + W + '" opacity=".3"/>',
      cup: '<path d="M10 17h20l-2.6 16a2 2 0 0 1-2 1.7H14.6a2 2 0 0 1-2-1.7z" fill="' + W + '" stroke="#d6dcdb"/><path d="M11.2 24h17.6" stroke="' + c + '" stroke-width="3"/><path d="M10 17c0-6 4.5-9.5 10-9.5S30 11 30 17z" fill="' + c + '"/><circle cx="16" cy="12.5" r="1.5" fill="' + W + '" opacity=".6"/>',
      pint: '<ellipse cx="20" cy="9" rx="10" ry="3.4" fill="' + c + '"/><path d="M10 9v21c0 2 4.5 3.6 10 3.6S30 32 30 30V9c0 2-4.5 3.4-10 3.4S10 11 10 9z" fill="' + W + '" stroke="#d6dcdb"/><path d="M10 17c0 2 4.5 3.4 10 3.4S30 19 30 17v7c0 2-4.5 3.4-10 3.4S10 26 10 24z" fill="' + c + '"/>',
      chips: '<path d="M11 6h18l-1.5 3 1.5 3v16l-1.5 3 1.5 3H11l1.5-3-1.5-3V12l1.5-3z" fill="' + c + '"/><ellipse cx="20" cy="20" rx="6" ry="5" fill="#f7dd8a"/><path d="M15 20c2-1 8-1 10 0" stroke="#c99a2e" stroke-width="1"/><path d="M13 9h14" stroke="' + W + '" stroke-opacity=".35" stroke-width="1.2"/>',
      giftbox: '<rect x="8" y="15" width="24" height="18" rx="2" fill="' + c + '"/><rect x="7" y="11" width="26" height="6" rx="1.5" fill="' + c + '"/><rect x="18" y="11" width="4" height="22" fill="#f0c75e"/><path d="M20 11c-2-5-8-5-6-1M20 11c2-5 8-5 6-1" stroke="#f0c75e" stroke-width="2" fill="none"/><circle cx="13" cy="25" r="2.2" fill="#f1d9a3"/><circle cx="27" cy="25" r="2.2" fill="#f1d9a3"/>',
      wafer: '<g transform="rotate(-12 20 20)"><rect x="7" y="13" width="26" height="14" rx="1.5" fill="#e2b779"/><path d="M7 17.6h26M7 22.3h26" stroke="' + c + '" stroke-width="2.4"/><path d="M12 13v14M17 13v14M22 13v14M27 13v14" stroke="#c99654" stroke-width=".8"/></g>',
      popcorn: '<circle cx="14" cy="11" r="4" fill="#fbe7b0"/><circle cx="20" cy="9" r="4.4" fill="#f4cf75"/><circle cx="26" cy="11" r="4" fill="#fbe7b0"/><circle cx="17" cy="14" r="3.6" fill="#f4cf75"/><circle cx="23" cy="14" r="3.6" fill="#fbe7b0"/><path d="M10 15h20l-2.5 19h-15z" fill="' + W + '"/><path d="M14 15l1.2 19M20 15v19M26 15l-1.2 19" stroke="' + c + '" stroke-width="3"/>',
      stick: '<g fill="' + c + '"><rect x="11" y="9" width="4" height="23" rx="2" transform="rotate(-10 13 20)"/><rect x="17" y="7" width="4" height="25" rx="2"/><rect x="23" y="9" width="4" height="23" rx="2" transform="rotate(10 25 20)"/></g><path d="M18 12v14" stroke="#e8a46a" stroke-width="1"/>',
      rice: '<ellipse cx="17" cy="23" rx="9" ry="8" fill="#ead6a4"/><ellipse cx="24" cy="16" rx="9" ry="8" fill="' + c + '"/><g fill="' + W + '" opacity=".75"><ellipse cx="21" cy="14" rx="1.3" ry=".8"/><ellipse cx="26" cy="13" rx="1.3" ry=".8"/><ellipse cx="24" cy="18" rx="1.3" ry=".8"/><ellipse cx="28" cy="18" rx="1.3" ry=".8"/></g><g fill="' + D + '" opacity=".2"><ellipse cx="14" cy="24" rx="1.2" ry=".7"/><ellipse cx="18" cy="27" rx="1.2" ry=".7"/></g>'
    };
    return '<svg viewBox="0 0 40 40" width="100%" height="100%">' + (A[art] || A.cup) + '</svg>';
  }
  function thumb(p) {
    var art = p.art || (p.cat === 'ice' ? 'cup' : 'chips');
    var c = p.color || (p.cat === 'ice' ? '#7cc0dc' : '#d9a24b');
    return '<span class="thumb t-' + p.cat + '" aria-hidden="true">' + artSvg(art, c) + '</span>';
  }
  function sumItems(items) { return items.reduce(function (a, b) { return a + b.qty; }, 0); }
  function itemsSummary(items) {
    var first = prod(items[0].pid);
    var name = first ? first.name : '삭제된 상품';
    return name + (items.length > 1 ? ' 외 ' + (items.length - 1) + '품목' : '') + ' · 총 ' + n(sumItems(items)) + '개';
  }
  function storeTotal(sid) { return activeProducts().reduce(function (a, p) { return a + qtyOf(sid, p.id); }, 0); }
  function lowList(sid) {
    var out = [];
    db.stores.forEach(function (s) {
      if (sid && s.id !== sid) return;
      activeProducts().forEach(function (p) {
        var q = qtyOf(s.id, p.id);
        if (q < p.safety) out.push({ s: s, p: p, q: q, ratio: q / p.safety });
      });
    });
    return out.sort(function (a, b) { return a.ratio - b.ratio; });
  }
  function byName() { return role === 'staff' ? (store(staffStore) || {}).manager || '직원' : '대표'; }
  function sortedLogs() { return db.logs.slice().sort(function (a, b) { return new Date(b.ts) - new Date(a.ts); }); }
  // 직원은 '오늘 · 본인이 · 우리 매장에' 넣은 건만 직접 취소한다. 나머지는 대표에게 요청.
  function staffCanCancel(l) { return l.store === staffStore && l.by === byName() && isToday(l.ts); }
  function revertNote(l) {
    var t = n(sumItems(l.items));
    if (l.type === 'out') return esc(storeName(l.store)) + ' 재고에 ' + t + '개 다시 더함';
    if (l.type === 'in') return esc(storeName(l.store)) + ' 재고에서 ' + t + '개 다시 뺌';
    return esc(storeName(l.to)) + ' → ' + esc(storeName(l.store)) + ' ' + t + '개 되돌림';
  }

  var I = {
    home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    box: '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    swap: '<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    tag: '<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
    store: '<path d="M3 9l2-5h14l2 5M4 9v11h16V9M3 9h18M9 20v-6h6v6"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    check: '<path d="M5 12l5 5L20 7"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    in: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>',
    out: '<path d="M12 20V8M6 14l6-6 6 6M4 4h16"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    snow: '<path d="M12 2v20M4.9 6l14.2 12M19.1 6L4.9 18"/><path d="M9 4l3 2 3-2M9 20l3-2 3 2"/>',
    cookie: '<circle cx="12" cy="12" r="9"/><circle cx="9" cy="9" r="1"/><circle cx="15" cy="10" r="1"/><circle cx="10" cy="15" r="1"/><circle cx="15.5" cy="15" r="1"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    chart: '<path d="M3 3v18h18"/><path d="M8 17V11M13 17V7M18 17v-4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    map: '<path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3z"/><path d="M9 3v15M15 6v15"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    chev: '<path d="M6 9l6 6 6-6"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'
  };
  function ic(name, s) { s = s || 18; return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[name] + '</svg>'; }

  function toast(msg, link) {
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = ic('check') + '<span>' + msg + '</span>' + (link ? '<a href="' + link.href + '">' + link.text + '</a>' : '');
    document.getElementById('toasts').appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 3400);
    setTimeout(function () { t.remove(); }, 3800);
  }
  function modal(title, body, okText, onOk, danger) {
    var root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-bg" data-act="mclose"><div class="modal" role="dialog" aria-modal="true"><h3>' + title + '</h3><p>' + body + '</p>' +
      '<div class="form-actions"><button class="btn ghost" data-act="mclose">닫기</button><button class="btn ' + (danger ? 'danger' : '') + '" data-act="mok">' + okText + '</button></div></div></div>';
    root._ok = onOk;
    root.querySelector('[data-act="mok"]').focus();
  }
  function closeModal() { var r = document.getElementById('modal-root'); r.innerHTML = ''; r._ok = null; }
  function emptyState(icon, title, desc, btn) {
    return '<div class="empty"><div class="ic-wrap">' + ic(icon, 22) + '</div><b>' + title + '</b><p>' + desc + '</p>' + (btn || '') + '</div>';
  }

  /* ── 재고 반영 ─────────────────────────────── */
  function applyLog(log, sign) {
    log.items.forEach(function (it) {
      var q = it.qty * sign;
      if (log.type === 'in') db.stock[log.store][it.pid] = qtyOf(log.store, it.pid) + q;
      else if (log.type === 'out') db.stock[log.store][it.pid] = qtyOf(log.store, it.pid) - q;
      else {
        db.stock[log.store][it.pid] = qtyOf(log.store, it.pid) - q;
        db.stock[log.to][it.pid] = qtyOf(log.to, it.pid) + q;
      }
    });
  }
  function canReverse(log) {
    return log.items.every(function (it) {
      if (log.type === 'in') return qtyOf(log.store, it.pid) >= it.qty;
      if (log.type === 'move') return qtyOf(log.to, it.pid) >= it.qty;
      return true;
    });
  }

  /* ── 라우터 ─────────────────────────────── */
  function parse() {
    var raw = location.hash.replace(/^#/, '') || '/start';
    var i = raw.indexOf('?');
    var path = i < 0 ? raw : raw.slice(0, i);
    return { parts: path.split('/').filter(Boolean), params: new URLSearchParams(i < 0 ? '' : raw.slice(i + 1)) };
  }
  function go(h) { if (location.hash === h) route(); else location.hash = h; }

  function route() {
    var r = parse(), p = r.params;
    if (p.get('role') === 'staff' || p.get('role') === 'admin') { role = p.get('role'); localStorage.setItem(RKEY, role); }
    var ps = p.get('store');
    var validStore = ps && db.stores.some(function (s) { return s.id === ps; });
    if (role === 'staff' && validStore) { staffStore = ps; localStorage.setItem(SKEY, staffStore); }
    if (!store(staffStore)) staffStore = db.stores[0].id;
    cur = r;
    var page = r.parts[0] || 'home';

    if (page === 'stock') {
      if (validStore || ps === 'all') ui.stockStore = ps; else if (role === 'staff') ui.stockStore = staffStore;
      if (role === 'staff' && ui.stockStore === 'all') ui.stockStore = staffStore;
      if (p.get('low') === '1') ui.stockLow = true;
    }
    if (page === 'history') {
      if (validStore) ui.histStore = ps; else if (role === 'staff') ui.histStore = staffStore;
      if (p.get('type') && TYPE[p.get('type')]) ui.histType = p.get('type');
    }
    if (page === 'entry') {
      var target = role === 'staff' ? staffStore : (validStore ? ps : draft.store);
      if (target !== draft.store) { draft.store = target; draft.qty = {}; }
      if (p.get('type') && TYPE[p.get('type')]) draft.type = p.get('type');
      if (p.get('pid') && prod(p.get('pid'))) { ui.focusPid = p.get('pid'); draft.cat = 'all'; draft.q = ''; }
    }
    paint();
    window.scrollTo(0, 0);
  }

  function paint() {
    var page = cur.parts[0] || 'home';
    renderTop(page);
    var html;
    switch (page) {
      case 'start': html = vStart(); break;
      case 'home': html = role === 'admin' ? vDash() : vStaffHome(); break;
      case 'stock': html = vStock(); break;
      case 'entry': html = vEntry(); break;
      case 'history': html = vHistory(); break;
      case 'products':
        html = role !== 'admin' ? vAdminOnly('상품 관리') : (cur.parts[1] ? vProductForm(cur.parts[1]) : vProducts()); break;
      case 'stores': html = role !== 'admin' ? vAdminOnly('매장 관리') : vStores(); break;
      default: html = emptyState('alert', '없는 화면입니다', '주소를 다시 확인해 주세요.', '<a class="btn" href="#/home">첫 화면으로</a>');
    }
    $app.innerHTML = html;
    if (page === 'entry' && ui.focusPid) {
      var row = $app.querySelector('.erow[data-pid="' + ui.focusPid + '"]');
      if (row) {
        row.classList.add('flash');
        setTimeout(function () { row.scrollIntoView({ block: 'center' }); var inp = row.querySelector('input'); if (inp) inp.focus({ preventScroll: true }); }, 30);
      }
      ui.focusPid = null;
    }
  }

  /* ── 상단 바 ─────────────────────────────── */
  function renderTop(page) {
    var nav = role === 'admin'
      ? [['home', '대시보드', 'home', '홈'], ['stock', '재고 현황', 'box', '재고'], ['entry', '입출고 입력', 'swap', '입력'], ['history', '입출고 내역', 'list', '내역'], ['products', '상품 관리', 'tag', '상품'], ['stores', '매장 관리', 'store', '매장']]
      : [['home', '오늘 할 일', 'home', '홈'], ['entry', '입출고 입력', 'swap', '입력'], ['stock', '재고 현황', 'box', '재고'], ['history', '입출고 내역', 'list', '내역']];
    var staffSel = role === 'staff'
      ? '<label class="staff-store"><span>근무 매장</span><select data-act="staffstore" aria-label="근무 매장">' +
        db.stores.map(function (s) { return '<option value="' + s.id + '"' + (s.id === staffStore ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') +
        '</select></label>'
      : '';
    $top.innerHTML =
      '<div class="tb-row">' +
        '<a class="brand" href="#/home"><span class="logo">' + ic('box', 20) + '</span><span><b>세 매장 재고판</b><small>제안용 시안 · 모든 데이터는 가상입니다</small></span></a>' +
        '<div class="tb-right">' +
          '<div class="roles" role="tablist" aria-label="역할 전환">' +
            '<button role="tab" data-act="role" data-role="admin" class="' + (role === 'admin' ? 'on' : '') + '" aria-selected="' + (role === 'admin') + '">대표로 보기</button>' +
            '<button role="tab" data-act="role" data-role="staff" class="' + (role === 'staff' ? 'on' : '') + '" aria-selected="' + (role === 'staff') + '"><span class="hide-m">매장 </span>직원으로 보기</button>' +
          '</div>' + staffSel +
          '<button class="btn ghost sm btn-reset" data-act="reset" title="처음 데이터로 되돌리기">' + ic('reset', 15) + '<span>데모 초기화</span></button>' +
        '</div>' +
      '</div>' +
      '<nav class="nav n' + nav.length + '" aria-label="주 메뉴">' + nav.map(function (x) {
        return '<a href="#/' + x[0] + '" class="' + (page === x[0] ? 'on' : '') + '"' + (page === x[0] ? ' aria-current="page"' : '') + '>' + ic(x[2], 16) + '<span class="l-full">' + x[1] + '</span><span class="l-short">' + x[3] + '</span></a>';
      }).join('') + '</nav>';
  }

  /* ── 시연 가이드 · 요구사항 대응표 ─────────────────────────────── */
  var REQS = [
    ['매장 3곳의 재고를 한곳에서 조회하고 관리', '#/stock', '재고 현황 (세 매장 나란히)'],
    ['매장별 재고 현황을 확인', '#/home', '대시보드 매장 카드 → 매장별 재고'],
    ['입고·출고 수량을 직접 입력해 재고를 관리', '#/entry', '입출고 입력'],
    ['처음 구축할 때 판매 상품을 미리 등록해 두고', '#/products', '상품 관리 (등록·수정)'],
    ['그 뒤로는 수량만 입력해 편하게 쓰는 구조', '#/entry?role=staff', '직원용 입출고 입력 (휴대폰)'],
    ['내부용 웹 시스템', '#/home?role=staff', '대표/직원 화면 분리']
  ];
  function guideCard(forStaff) {
    // 직원 화면에서는 이미 직원으로 보고 있으므로 '직원으로 보기' 단계 없이 바로 입력부터
    var steps = forStaff ? [
      ['위 <b>출고 입력</b>을 누르고 상품 2~3개에 수량만 넣은 뒤 <b>저장</b>합니다.', '#/entry?type=out', '출고 입력 열기'],
      ['아래 탭의 <b>재고</b>에서 방금 넣은 만큼 숫자가 줄어든 것을 확인합니다.', '#/stock', '재고 보기'],
      ['<b>내역</b>에서 오늘 내가 넣은 건은 <b>⋯ → 입력 취소</b>로 되돌릴 수 있습니다.', '#/history', '내역 보기'],
      ['맨 위 <b>대표로 보기</b>를 누르면 세 매장을 한꺼번에 보는 대표 화면으로 바뀝니다.', '#/home?role=admin', '대표 화면 열기']
    ] : [
      ['위에서 <b>매장 직원으로 보기</b>를 누릅니다. 휴대폰에서 쓰는 직원 화면으로 바뀝니다.', '#/home?role=staff&store=s2', '직원 화면 열기'],
      ['<b>출고 입력</b>을 누르고 상품 2~3개에 수량만 넣은 뒤 <b>저장</b>합니다.', '#/entry?role=staff&store=s2&type=out', '출고 입력 열기'],
      ['<b>재고 현황</b>에서 방금 넣은 만큼 숫자가 줄어든 것을 확인합니다.', '#/stock?role=staff&store=s2', '재고 현황 보기'],
      ['<b>대표로 보기</b>로 돌아와 대시보드의 부족 알림과 <b>입출고 내역</b>을 확인합니다.', '#/history?role=admin', '내역 보기'],
      ['<b>상품 관리</b>에서 새 상품을 등록하면 입력 화면에 바로 나타납니다.', '#/products/new?role=admin', '상품 등록 열기']
    ];
    return '<section class="card guide"><div class="card-h"><h2>' + ic('check') + '시연 가이드 — 이렇게 눌러 보세요</h2><span class="sub">' + (forStaff ? '직원 화면 · 약 1분' : '약 2분') + '</span></div><ol>' +
      steps.map(function (s) { return '<li><div>' + s[0] + '</div><a href="' + s[1] + '">' + s[2] + ' →</a></li>'; }).join('') +      '</ol></section>';
  }
  function reqCard() {
    return '<section class="card flush"><div class="card-h"><h2>' + ic('list') + '요구사항 ↔ 화면</h2><span class="sub">발주 문구 그대로</span></div>' +
      '<div class="table-wrap"><table class="rt req"><thead><tr><th>발주 문구</th><th>확인할 화면</th></tr></thead><tbody>' +
      REQS.map(function (r) { return '<tr><td class="head" data-label="발주 문구">“' + r[0] + '”</td><td data-label="화면"><a href="' + r[1] + '">' + r[2] + ' →</a></td></tr>'; }).join('') +
      '</tbody></table></div></section>';
  }

  /* ── 시작 화면 (누구로 볼지 고르기) ─────────────────────────────── */
  function vStart() {
    var low = lowList().length;
    return '<div class="start">' +
      '<div class="start-head"><h1>누구로 시작할까요?</h1><p>세 매장의 아이스크림·과자 재고를 한곳에서 보는 내부용 시스템입니다. 실제로는 로그인으로 나뉘고, 시안에서는 버튼으로 바꿔 봅니다.</p></div>' +
      '<div class="grid g-2 start-pick">' +
        '<a class="card pick" href="#/home?role=admin"><span class="pick-ic admin">' + ic('chart', 24) + '</span><div><h2>대표(본사)로 보기</h2>' +
          '<p>세 매장 재고를 나란히 비교하고, 상품 등록·입출고 내역 확인·잘못 넣은 건 취소까지 합니다.</p>' +
          '<ul><li>' + ic('check', 14) + '세 매장 재고 한눈에 · 부족 ' + low + '건 알림</li><li>' + ic('check', 14) + '상품 등록·수정, 매장 관리</li><li>' + ic('check', 14) + '입출고 내역 확인·취소</li></ul>' +
          '<span class="btn">대표 화면 열기' + ic('arrow', 16) + '</span></div></a>' +
        '<a class="card pick" href="#/home?role=staff&store=s2"><span class="pick-ic staff">' + ic('user', 24) + '</span><div><h2>매장 직원으로 보기</h2>' +
          '<p>휴대폰으로 우리 매장의 입고·출고 수량만 넣습니다. 상품은 이미 등록돼 있어요.</p>' +
          '<ul><li>' + ic('check', 14) + '수량만 넣고 저장 (휴대폰용)</li><li>' + ic('check', 14) + '우리 매장 재고·부족 상품</li><li>' + ic('check', 14) + '오늘 내가 넣은 건 직접 취소</li></ul>' +
          '<span class="btn ghost">직원 화면 열기 (역앞점)' + ic('arrow', 16) + '</span></div></a>' +
      '</div>' +
      '<p class="start-foot muted">처음이라면 <a href="#/home?role=admin">대표 화면</a>의 <b>시연 가이드</b>를 따라 2분 정도 눌러 보세요.</p>' +
      '</div>';
  }

  /* ── 대표 대시보드 ─────────────────────────────── */
  function vDash() {
    var low = lowList();
    var zero = low.filter(function (x) { return x.q <= 0; }).length;
    var todayIn = 0, todayOut = 0;
    db.logs.forEach(function (l) {
      if (l.canceled || !isToday(l.ts)) return;
      if (l.type === 'in') todayIn += sumItems(l.items);
      if (l.type === 'out') todayOut += sumItems(l.items);
    });
    var total = db.stores.reduce(function (a, s) { return a + storeTotal(s.id); }, 0);

    var kpis = '<div class="kpis">' +
      kpi('tag', '판매 중인 상품', activeProducts().length, '종') +
      kpi('box', '세 매장 총 재고', n(total), '개') +
      kpi('alert', '부족·품절', low.length, '건 (품절 ' + zero + ')', low.length > 0) +
      kpi('in', '오늘 입고', n(todayIn), '개') +
      kpi('out', '오늘 출고', n(todayOut), '개') + '</div>';

    var storesHtml = '<div class="grid g-3">' + db.stores.map(function (s) {
      var ice = 0, snack = 0;
      activeProducts().forEach(function (p) { if (p.cat === 'ice') ice += qtyOf(s.id, p.id); else snack += qtyOf(s.id, p.id); });
      var t = ice + snack || 1;
      var lc = lowList(s.id).length;
      return '<a class="card store-card" href="#/stock?store=' + s.id + '">' +
        '<div class="top"><div><h3>' + esc(s.name) + '</h3><div class="mgr">담당 ' + esc(s.manager) + '</div></div>' +
        (lc ? '<span class="badge b-low">' + ic('alert', 12) + '부족 ' + lc + '</span>' : '<span class="badge b-ok">이상 없음</span>') + '</div>' +
        '<div class="total">' + n(ice + snack) + '<small> 개 보유</small></div>' +
        '<div class="split"><i class="s-ice" style="width:' + (ice / t * 100).toFixed(1) + '%"></i><i class="s-snack" style="width:' + (snack / t * 100).toFixed(1) + '%"></i></div>' +
        '<div class="legend"><span><i style="background:var(--ice)"></i>아이스크림 ' + n(ice) + '</span><span><i style="background:#d9a24b"></i>과자 ' + n(snack) + '</span><span style="margin-left:auto">재고 보기 →</span></div>' +
        '</a>';
    }).join('') + '</div>';

    var lowHtml = low.length
      ? '<ul class="mini-list">' + low.slice(0, 7).map(function (x) {
          return '<li>' + thumb(x.p) + '<div class="grow"><b>' + esc(x.p.name) + '</b><span>' + esc(x.s.name) + ' · 현재 ' + n(x.q) + x.p.unit + ' / 기준 ' + x.p.safety + x.p.unit + '</span></div>' +
            badge(status(x.q, x.p.safety)) + '<a class="btn ghost sm" href="#/entry?store=' + x.s.id + '&type=in&pid=' + x.p.id + '">입고</a></li>';
        }).join('') + '</ul>' + (low.length > 7 ? '<div style="margin-top:10px"><a href="#/stock?low=1">부족 ' + low.length + '건 전체 보기 →</a></div>' : '')
      : emptyState('check', '모든 상품이 기준 수량 이상입니다', '부족해지면 여기에 바로 표시됩니다.');

    var recent = sortedLogs().slice(0, 5);
    var recentHtml = recent.length
      ? '<ul class="mini-list">' + recent.map(function (l) {
          return '<li class="' + (l.canceled ? 'is-canceled' : '') + '">' + typeBadge(l.type) + '<div class="grow"><b>' + esc(storeName(l.store)) + (l.type === 'move' ? ' → ' + esc(storeName(l.to)) : '') + '</b><span>' + esc(itemsSummary(l.items)) + '</span></div>' +
            (l.canceled ? '<span class="badge b-cancel">취소됨</span>' : l.cancelReq ? '<span class="badge b-low">취소 요청</span>' : '') +
            '<span class="faint num" style="font-size:12px">' + fmtTs(l.ts) + '</span></li>';
        }).join('') + '</ul>'
      : emptyState('list', '아직 입력된 내역이 없습니다', '입출고를 입력하면 여기에 쌓입니다.');

    return '<div class="page-head"><div><h1>대시보드</h1><p>세 매장의 재고를 한 화면에서 봅니다.</p></div>' +
      '<a class="btn" href="#/entry">' + ic('plus', 16) + '입출고 입력</a></div>' +
      '<div class="grid g-main g-top" style="margin-bottom:16px">' + guideCard() + reqCard() + '</div>' +
      kpis + '<div style="height:16px"></div>' + storesHtml +
      '<div class="grid g-main" style="margin-top:16px">' +
        '<div class="stack"><section class="card"><div class="card-h"><h2>' + ic('chart') + '최근 7일 입고·출고</h2><div class="legend" style="margin:0"><span><i style="background:var(--in)"></i>입고</span><span><i style="background:var(--out)"></i>출고</span></div></div>' + chart7() + '</section>' +
        '<section class="card"><div class="card-h"><h2>' + ic('clock') + '최근 입력</h2><a class="sub" href="#/history">전체 내역 →</a></div>' + recentHtml + '</section></div>' +
        '<section class="card"><div class="card-h"><h2>' + ic('alert') + '채워야 할 상품</h2><span class="sub">기준 수량보다 적은 순</span></div>' + lowHtml + '</section>' +
      '</div>';
  }
  function kpi(icon, k, v, unit, alert) {
    return '<div class="kpi' + (alert ? ' alert' : '') + '"><div class="k">' + ic(icon, 15) + k + '</div><div class="v">' + v + '<small>' + unit + '</small></div></div>';
  }
  function chart7() {
    var days = [], t = new Date(); t.setHours(0, 0, 0, 0);
    for (var i = 6; i >= 0; i--) { var d = new Date(t); d.setDate(d.getDate() - i); days.push({ d: d, in: 0, out: 0 }); }
    db.logs.forEach(function (l) {
      if (l.canceled || l.type === 'move') return;
      var d = new Date(l.ts); d.setHours(0, 0, 0, 0);
      var slot = days.find(function (x) { return x.d.getTime() === d.getTime(); });
      if (slot) slot[l.type] += sumItems(l.items);
    });
    var max = Math.max.apply(null, [10].concat(days.map(function (x) { return Math.max(x.in, x.out); })));
    // 눈금은 0·50·100·150 처럼 딱 떨어지는 값으로 (최대 5칸)
    var step = [5, 10, 20, 25, 50, 100, 200, 250, 500, 1000].find(function (st) { return Math.ceil(max / st) <= 5; }) || 1000;
    var ticks = Math.max(1, Math.ceil(max / step)), top = ticks * step;
    var mob = window.innerWidth <= 760;
    var W = mob ? 360 : 640, H = mob ? 250 : 240, pl = mob ? 34 : 40, pr = 6, pt = 20, pb = 30, ch = H - pt - pb, cw = (W - pl - pr) / 7, bw = Math.min(22, cw * (mob ? 0.36 : 0.3));
    var s = '<svg class="chart' + (mob ? ' m' : '') + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="최근 7일 입고·출고 수량 막대 그래프">';
    for (var k = 0; k <= ticks; k++) {
      var y = pt + ch * (1 - k / ticks);
      s += '<line class="grid-l" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '"/>';
      s += '<text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end">' + step * k + '</text>';
    }
    days.forEach(function (x, idx) {
      var cx = pl + cw * idx + cw / 2;
      [['in', cx - bw - 2, 'var(--in)'], ['out', cx + 2, 'var(--out)']].forEach(function (b) {
        var v = x[b[0]], h = v / top * ch, y = pt + ch - h;
        if (mob) b[1] = b[0] === 'in' ? cx - bw - 1 : cx + 1;
        if (v > 0) {
          s += '<rect x="' + b[1] + '" y="' + y + '" width="' + bw + '" height="' + h + '" rx="3" fill="' + b[2] + '"><title>' + TYPE[b[0]] + ' ' + v + '개</title></rect>';
          s += '<text class="v-l" x="' + (b[1] + bw / 2) + '" y="' + (y - 4) + '" text-anchor="middle">' + v + '</text>';
        } else {
          // 0 은 '데이터 없음'과 구분되게 바닥에 얇은 막대 + 0 라벨
          s += '<rect x="' + b[1] + '" y="' + (pt + ch - 2) + '" width="' + bw + '" height="2" rx="1" fill="' + b[2] + '" opacity=".45"><title>' + TYPE[b[0]] + ' 0개</title></rect>';
          s += '<text class="v-l zero" x="' + (b[1] + bw / 2) + '" y="' + (pt + ch - 6) + '" text-anchor="middle">0</text>';
        }
      });
      var label = idx === 6 ? '오늘' : (x.d.getMonth() + 1) + '/' + x.d.getDate();
      s += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle"' + (idx === 6 ? ' style="font-weight:700;fill:var(--text)"' : '') + '>' + label + '</text>';
    });
    return s + '</svg>';
  }

  /* ── 직원 홈 ─────────────────────────────── */
  function vStaffHome() {
    var s = store(staffStore);
    var low = lowList(s.id);
    var today = db.logs.filter(function (l) { return !l.canceled && isToday(l.ts) && (l.store === s.id || l.to === s.id); });
    return '<div class="card" style="margin-bottom:16px"><div class="hello"><div class="av">' + esc(s.manager.slice(-2)) + '</div><div><h1 style="font-size:19px">' + esc(s.name) + ' · ' + esc(s.manager) + ' 님</h1><p class="muted">상품은 이미 등록돼 있어요. 수량만 입력하면 됩니다.</p></div></div></div>' +
      '<div class="big-actions" style="margin-bottom:16px">' +
        '<a class="big-act in" href="#/entry?type=in">' + ic('in', 24) + '<b>입고 입력</b><span>물건이 들어왔을 때</span></a>' +
        '<a class="big-act out" href="#/entry?type=out">' + ic('out', 24) + '<b>출고 입력</b><span>판매·폐기했을 때</span></a>' +
        '<a class="big-act move" href="#/entry?type=move">' + ic('swap', 24) + '<b>매장 이동</b><span>다른 매장으로 보낼 때</span></a>' +
      '</div>' +
      '<div class="grid g-2">' +
        '<section class="card"><div class="card-h"><h2>' + ic('alert') + '우리 매장 부족 상품</h2><a class="sub" href="#/stock">재고 전체 →</a></div>' +
          (low.length ? '<ul class="mini-list">' + low.map(function (x) {
            return '<li>' + thumb(x.p) + '<div class="grow"><b>' + esc(x.p.name) + '</b><span>현재 ' + x.q + x.p.unit + ' / 기준 ' + x.p.safety + x.p.unit + '</span></div>' + badge(status(x.q, x.p.safety)) + '</li>';
          }).join('') + '</ul>' : emptyState('check', '부족한 상품이 없습니다', '모든 상품이 기준 수량 이상이에요.')) +
        '</section>' +
        '<section class="card"><div class="card-h"><h2>' + ic('clock') + '오늘 우리 매장 입력</h2><a class="sub" href="#/history">내역 →</a></div>' +
          (today.length ? '<ul class="mini-list">' + today.map(function (l) {
            return '<li>' + typeBadge(l.type) + '<div class="grow"><b>' + esc(itemsSummary(l.items)) + '</b><span>' + fmtTs(l.ts) + ' · ' + esc(l.by) + (l.type === 'move' ? ' · ' + esc(storeName(l.store)) + '→' + esc(storeName(l.to)) : '') + '</span></div></li>';
          }).join('') + '</ul>' : emptyState('list', '오늘 입력한 내역이 없습니다', '위 버튼으로 첫 입력을 해 보세요.', '<a class="btn sm" href="#/entry?type=out">출고 입력</a>')) +
        '</section>' +
      '</div><div style="margin-top:16px">' + guideCard(true) + '</div>';
  }

  /* ── 재고 현황 ─────────────────────────────── */
  function vStock() {
    var tabsHtml;
    if (role === 'staff' && (ui.stockStore === 'all' || !store(ui.stockStore))) ui.stockStore = staffStore;
    if (role === 'staff') {
      // 직원: 우리 매장이 기본. 다른 매장은 매장 이동 판단용으로 '조회만' 가능
      var others = db.stores.filter(function (s) { return s.id !== staffStore; });
      tabsHtml = '<div class="toolbar"><div class="chips">' +
        '<button class="chip ' + (ui.stockStore === staffStore ? 'on' : '') + '" data-act="sstore" data-v="' + staffStore + '">' + ic('store', 14) + ' 우리 매장 · ' + esc(storeName(staffStore)) + '</button></div>' +
        '<span class="chip-sep"></span><span class="ro-label">' + ic('eye', 14) + '다른 매장 (조회만)</span><div class="chips">' +
        others.map(function (s) { return '<button class="chip ro ' + (ui.stockStore === s.id ? 'on' : '') + '" data-act="sstore" data-v="' + s.id + '">' + esc(s.name) + '</button>'; }).join('') +
        '</div></div>' +
        (ui.stockStore !== staffStore ? '<div class="notice">' + ic('eye', 16) + '<span><b>' + esc(storeName(ui.stockStore)) + '</b> 재고는 매장 이동을 정할 때 참고용으로 <b>조회만</b> 할 수 있어요. 입고·출고 입력은 우리 매장(' + esc(storeName(staffStore)) + ')만 가능합니다.</span></div>' : '');
    } else {
      var storeTabs = [['all', '세 매장 전체']].concat(db.stores.map(function (s) { return [s.id, s.name]; }));
      tabsHtml = '<div class="toolbar"><div class="chips">' + storeTabs.map(function (t) {
        return '<button class="chip ' + (ui.stockStore === t[0] ? 'on' : '') + '" data-act="sstore" data-v="' + t[0] + '">' + esc(t[1]) + '</button>';
      }).join('') + '</div></div>';
    }
    return '<div class="page-head"><div><h1>재고 현황</h1><p>' + (ui.stockStore === 'all' ? '세 매장 재고를 나란히 비교합니다.' : esc(storeName(ui.stockStore)) + '의 상품별 재고입니다.') + '</p></div>' +
      '<a class="btn" href="#/entry' + (ui.stockStore !== 'all' && role === 'admin' ? '?store=' + ui.stockStore : '') + '">' + ic('plus', 16) + (role === 'staff' ? '우리 매장 입력' : '입출고 입력') + '</a></div>' +
      tabsHtml +
      '<div class="toolbar"><div class="chips">' + [['all', '전체 분류'], ['ice', '아이스크림'], ['snack', '과자']].map(function (c) {
        return '<button class="chip ' + (ui.stockCat === c[0] ? 'on' : '') + '" data-act="scat" data-v="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div>' +
      '<label class="switch"><input type="checkbox" data-act="slow"' + (ui.stockLow ? ' checked' : '') + '>부족·품절만</label>' +
      '<div class="search grow">' + ic('search', 16) + '<input type="search" data-act="sq" placeholder="상품명 검색" value="' + esc(ui.stockQ) + '" aria-label="상품명 검색"></div></div>' +
      '<section class="card flush"><div class="table-wrap" id="stockResult">' + stockTable() + '</div></section>';
  }
  function stockTable() {
    var list = activeProducts().filter(function (p) {
      if (ui.stockCat !== 'all' && p.cat !== ui.stockCat) return false;
      if (ui.stockQ && p.name.indexOf(ui.stockQ.trim()) < 0) return false;
      if (ui.stockLow) {
        var ids = ui.stockStore === 'all' ? db.stores.map(function (s) { return s.id; }) : [ui.stockStore];
        if (!ids.some(function (id) { return qtyOf(id, p.id) < p.safety; })) return false;
      }
      return true;
    });
    if (!list.length) return emptyState('search', '조건에 맞는 상품이 없습니다', '검색어나 필터를 바꿔 보세요.', '<button class="btn ghost sm" data-act="sclear">필터 지우기</button>');

    function qcell(sid, p) {
      var q = qtyOf(sid, p.id), st = status(q, p.safety);
      return '<span class="qcell"><span class="q ' + (st.k !== 'ok' ? 'q-' + st.k : '') + '">' + n(q) + '</span>' + (st.k !== 'ok' ? badge(st) : '') + '</span>';
    }
    if (ui.stockStore === 'all') {
      // 부족한 매장이 많은 상품부터 (같으면 원래 순서). 한눈에 비교가 목적이라 채울 것이 위로 온다.
      function shortCount(p) { return db.stores.filter(function (s) { return qtyOf(s.id, p.id) < p.safety; }).length; }
      list = list.map(function (p, i) { return { p: p, i: i, k: shortCount(p) }; })
        .sort(function (a, b) { return b.k - a.k || a.i - b.i; }).map(function (x) { return x.p; });
      var nShort = list.filter(function (p) { return shortCount(p) > 0; }).length;
      return '<div class="cmp-note">' + ic('alert', 14) + '부족한 상품 <b>' + nShort + '개</b>를 위에 모았습니다 · 숫자는 매장별 현재 재고</div>' +
        '<table class="rt cmp"><thead><tr><th>상품</th>' + db.stores.map(function (s) { return '<th class="r">' + esc(s.name) + '</th>'; }).join('') + '<th class="r">합계</th><th class="r">기준 수량</th></tr></thead><tbody>' +
        list.map(function (p) {
          var tot = db.stores.reduce(function (a, s) { return a + qtyOf(s.id, p.id); }, 0);
          return '<tr><td class="head"><div class="pcell">' + thumb(p) + '<div><b>' + esc(p.name) + '</b><span>' + catLabel(p.cat) + ' · ' + p.storage + ' · ' + p.unit +
              '</span><span class="m-only">기준 ' + p.safety + p.unit + ' · 합계 ' + n(tot) + '</span></div></div></td>' +
            db.stores.map(function (s) { return '<td class="r sq" data-label="' + esc(s.name) + '">' + qcell(s.id, p) + '</td>'; }).join('') +
            '<td class="r num hide-m" data-label="합계"><b>' + n(tot) + '</b></td><td class="r num muted hide-m" data-label="기준 수량(매장별)">' + p.safety + '</td></tr>';
        }).join('') + '</tbody></table>';
    }
    var sid = ui.stockStore;
    return '<table class="rt one"><thead><tr><th>상품</th><th class="r">현재 재고</th><th class="r">기준 수량</th><th>상태</th><th class="r">바로 입력</th></tr></thead><tbody>' +
      list.map(function (p) {
        var q = qtyOf(sid, p.id), st = status(q, p.safety);
        var pct = Math.min(100, q / (p.safety * 2) * 100);
        var canEnter = role === 'admin' || sid === staffStore;
        var lk = function (t) { return '#/entry?type=' + t + '&pid=' + p.id + (role === 'admin' ? '&store=' + sid : ''); };
        return '<tr><td class="head"><div class="pcell">' + thumb(p) + '<div><b>' + esc(p.name) + '</b><span>' + catLabel(p.cat) + ' · ' + p.storage + '<span class="m-only-i"> · 기준 ' + p.safety + p.unit + '</span></span></div></div></td>' +
          '<td class="r qty-td" data-label="현재 재고"><span class="qcell"><span class="meter ' + st.k + '"><i style="width:' + pct + '%"></i></span><span class="q ' + (st.k !== 'ok' ? 'q-' + st.k : '') + '">' + n(q) + '</span> ' + p.unit + '<span class="m-only-i">' + badge(st) + '</span></span></td>' +
          '<td class="r num muted hide-m" data-label="기준 수량">' + p.safety + p.unit + '</td>' +
          '<td class="hide-m" data-label="상태">' + badge(st) + '</td>' +
          '<td class="r act-td" data-label="바로 입력">' + (canEnter ? '<div class="row-actions"><a class="btn ghost sm" href="' + lk('in') + '">입고</a><a class="btn ghost sm" href="' + lk('out') + '">출고</a></div>' : '<span class="badge b-gray">' + ic('eye', 12) + '조회만</span>') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }

  /* ── 입출고 입력 ─────────────────────────────── */
  function vEntry() {
    var sid = draft.store;
    var storeField = role === 'staff'
      ? '<div class="store-fixed">' + ic('store', 18) + esc(storeName(sid)) + '<span>근무 매장 (상단에서 변경)</span></div>'
      : '<div class="seg" role="radiogroup" aria-label="매장 선택">' + db.stores.map(function (s) {
          return '<button data-act="estore" data-v="' + s.id + '" class="' + (s.id === sid ? 'on' : '') + '" aria-pressed="' + (s.id === sid) + '">' + esc(s.name) + '</button>';
        }).join('') + '</div>';
    var typeSeg = '<div class="seg type" role="radiogroup" aria-label="구분">' + ['in', 'out', 'move'].map(function (t) {
      return '<button data-act="etype" data-v="' + t + '" class="' + (draft.type === t ? 'on' : '') + '" aria-pressed="' + (draft.type === t) + '">' + ic(t === 'move' ? 'swap' : t, 16) + TYPE[t] + '</button>';
    }).join('') + '</div>';
    var extra = '';
    if (draft.type === 'out') {
      extra = '<div class="field"><span class="lbl">출고 사유</span><div class="chips">' + ['판매', '폐기', '기타'].map(function (r) {
        return '<button class="chip ' + (draft.reason === r ? 'on' : '') + '" data-act="ereason" data-v="' + r + '">' + r + '</button>';
      }).join('') + '</div></div>';
    } else if (draft.type === 'move') {
      var others = db.stores.filter(function (s) { return s.id !== sid; });
      if (!others.some(function (s) { return s.id === draft.to; })) draft.to = '';
      extra = '<div class="field"><label for="eto">받는 매장</label><select id="eto" data-act="eto"><option value="">받는 매장을 고르세요</option>' +
        others.map(function (s) { return '<option value="' + s.id + '"' + (draft.to === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select></div>';
    } else {
      extra = '<div class="field"><span class="lbl">입고 방식</span><p class="muted" style="padding-top:6px">납품·보충으로 들어온 수량을 더합니다.</p></div>';
    }

    return '<div class="page-head"><div><h1>입출고 입력</h1><p>상품은 미리 등록돼 있어요. <b>수량만 넣고 저장</b>하면 재고에 바로 반영됩니다.</p></div></div>' +
      '<section class="card" style="margin-bottom:16px"><div class="entry-setup">' +
        '<div class="field full"><span class="lbl">' + (draft.type === 'move' ? '보내는 매장' : '매장') + '</span>' + storeField + '</div>' +
        '<div class="field"><span class="lbl">구분</span>' + typeSeg + '</div>' + extra +
        '<div class="field full"><label for="ememo">메모 (선택)</label><input type="text" id="ememo" data-act="ememo" maxlength="60" placeholder="예: 오전 납품분, 포장 파손 등" value="' + esc(draft.memo) + '"></div>' +
      '</div></section>' +
      '<div class="toolbar"><div class="chips">' + [['all', '전체'], ['ice', '아이스크림'], ['snack', '과자']].map(function (c) {
        return '<button class="chip ' + (draft.cat === c[0] ? 'on' : '') + '" data-act="ecat" data-v="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div><div class="search grow">' + ic('search', 16) + '<input type="search" data-act="eq" placeholder="상품명으로 찾기" value="' + esc(draft.q) + '" aria-label="상품명으로 찾기"></div></div>' +
      '<div class="entry-list" id="entryList">' + entryList() + '</div>' +
      '<div class="savebar" id="savebar">' + saveBar() + '</div>';
  }
  function entryList() {
    var list = activeProducts().filter(function (p) {
      if (draft.cat !== 'all' && p.cat !== draft.cat) return false;
      if (draft.q && p.name.indexOf(draft.q.trim()) < 0) return false;
      return true;
    });
    if (!activeProducts().length) return '<div class="card">' + emptyState('tag', '등록된 상품이 없습니다', '대표 화면의 상품 관리에서 먼저 상품을 등록해 주세요.', role === 'admin' ? '<a class="btn sm" href="#/products/new">상품 등록</a>' : '') + '</div>';
    if (!list.length) return '<div class="card">' + emptyState('search', '찾는 상품이 없습니다', '검색어를 바꿔 보세요.') + '</div>';
    return list.map(rowHtml).join('');
  }
  function rowState(p) {
    var cur = qtyOf(draft.store, p.id), q = draft.qty[p.id] || 0;
    var after = draft.type === 'in' ? cur + q : cur - q;
    var bad = draft.type !== 'in' && q > cur;
    return { cur: cur, q: q, after: after, bad: bad };
  }
  function afterHtml(p, rs) {
    if (!rs.q) return '';
    if (rs.bad) return '<div class="after bad">' + ic('alert', 12) + ' 현재 재고(' + rs.cur + ')보다 많이 뺄 수 없어요</div>';
    var tail = draft.type === 'move' && draft.to ? ' · ' + esc(storeName(draft.to)) + ' ' + (qtyOf(draft.to, p.id) + rs.q) + p.unit : '';
    return '<div class="after ' + draft.type + '">저장하면 ' + rs.cur + ' → ' + rs.after + p.unit + tail + '</div>';
  }
  function rowHtml(p) {
    var rs = rowState(p), st = status(rs.cur, p.safety);
    return '<div class="erow' + (rs.q ? ' on' : '') + (rs.bad ? ' err' : '') + '" data-pid="' + p.id + '">' + thumb(p) +
      '<div class="einfo"><b>' + esc(p.name) + '</b><div class="meta">현재 <b class="num">' + rs.cur + '</b>' + p.unit + ' · 기준 ' + p.safety + (st.k !== 'ok' ? ' ' + badge(st) : '') + '</div><div class="after-wrap">' + afterHtml(p, rs) + '</div></div>' +
      '<div class="step"><button data-act="dec" aria-label="' + esc(p.name) + ' 1개 빼기">−</button>' +
      '<input type="number" inputmode="numeric" min="0" max="9999" data-act="qty" value="' + (rs.q || '') + '" placeholder="0" aria-label="' + esc(p.name) + ' 수량">' +
      '<button data-act="inc" aria-label="' + esc(p.name) + ' 1개 더하기">+</button><button class="ten" data-act="inc10" aria-label="' + esc(p.name) + ' 10개 더하기">+10</button></div></div>';
  }
  function draftItems() {
    return Object.keys(draft.qty).filter(function (k) { return draft.qty[k] > 0 && prod(k) && prod(k).active; }).map(function (k) { return { pid: k, qty: draft.qty[k] }; });
  }
  function saveBar() {
    var items = draftItems();
    var bad = items.filter(function (it) { return rowState(prod(it.pid)).bad; }).length;
    var needTo = draft.type === 'move' && !draft.to;
    var total = sumItems(items);
    var msg = bad ? '<span class="bad">재고보다 많은 품목 ' + bad + '개를 고쳐 주세요</span>'
      : needTo && items.length ? '<span class="bad">받는 매장을 골라 주세요</span>'
      : '<span>' + esc(storeName(draft.store)) + ' · ' + TYPE[draft.type] + (draft.type === 'out' ? '(' + draft.reason + ')' : '') + (draft.type === 'move' && draft.to ? ' → ' + esc(storeName(draft.to)) : '') + '</span>';
    var dis = !items.length || bad || needTo;
    var cls = draft.type === 'in' ? '' : draft.type;
    return '<div class="sum"><b>' + (items.length ? items.length + '품목 · ' + n(total) + '개' : '수량을 입력해 주세요') + '</b>' + msg + '</div>' +
      (items.length ? '<button class="btn ghost" data-act="eclear">비우기</button>' : '') +
      '<button class="btn ' + cls + '" data-act="esave"' + (dis ? ' disabled' : '') + '>' + ic('check', 16) + TYPE[draft.type] + ' 저장</button>';
  }
  function refreshRow(pid) {
    var row = $app.querySelector('.erow[data-pid="' + pid + '"]');
    var p = prod(pid);
    if (!row || !p) return;
    var rs = rowState(p);
    row.classList.toggle('on', !!rs.q);
    row.classList.toggle('err', rs.bad);
    row.querySelector('.after-wrap').innerHTML = afterHtml(p, rs);
    var inp = row.querySelector('input');
    if (document.activeElement !== inp) inp.value = rs.q || '';
  }
  function refreshEntryAll() {
    Object.keys(draft.qty).forEach(refreshRow);
    var sb = document.getElementById('savebar'); if (sb) sb.innerHTML = saveBar();
  }
  function setQty(pid, v) {
    v = Math.max(0, Math.min(9999, Math.floor(Number(v) || 0)));
    if (v) draft.qty[pid] = v; else delete draft.qty[pid];
    refreshRow(pid);
    var sb = document.getElementById('savebar'); if (sb) sb.innerHTML = saveBar();
  }
  function saveEntry() {
    var items = draftItems();
    if (!items.length) return;
    if (items.some(function (it) { return rowState(prod(it.pid)).bad; })) return;
    if (draft.type === 'move' && !draft.to) return;
    var log = {
      id: 'L' + Date.now(), ts: new Date().toISOString(), store: draft.store, type: draft.type,
      reason: draft.type === 'out' ? draft.reason : draft.type === 'in' ? '납품' : '',
      to: draft.type === 'move' ? draft.to : null, items: items, memo: draft.memo.trim(), by: byName()
    };
    applyLog(log, 1);
    db.logs.unshift(log);
    save();
    var msg = esc(storeName(log.store)) + ' ' + TYPE[log.type] + ' ' + items.length + '품목 · ' + n(sumItems(items)) + '개를 저장했어요';
    draft.qty = {}; draft.memo = '';
    paint();
    toast(msg, { href: '#/history', text: '내역 보기' });
  }

  /* ── 입출고 내역 ─────────────────────────────── */
  function vHistory() {
    var list = sortedLogs().filter(function (l) {
      if (ui.histStore !== 'all' && l.store !== ui.histStore && l.to !== ui.histStore) return false;
      if (ui.histType !== 'all' && l.type !== ui.histType) return false;
      return true;
    });
    var todayCount = list.filter(function (l) { return isToday(l.ts) && !l.canceled; }).length;
    var todayCanceled = list.filter(function (l) { return isToday(l.ts) && l.canceled; }).length;
    var reqCount = role === 'admin' ? db.logs.filter(function (l) { return l.cancelReq && !l.canceled; }).length : 0;
    return '<div class="page-head"><div><h1>입출고 내역</h1><p>누가 언제 무엇을 넣고 뺐는지 모두 남습니다. ' +
      (role === 'admin' ? '잘못 넣은 건은 오른쪽 <b>⋯ → 입력 취소</b>로 재고를 되돌립니다.' : '오늘 내가 넣은 건은 <b>⋯ → 입력 취소</b>, 그 밖의 건은 <b>⋯ → 대표에게 취소 요청</b>을 보냅니다.') + '</p></div>' +
      '<div class="chips">' + (reqCount ? '<span class="badge b-low">' + ic('alert', 12) + '취소 요청 ' + reqCount + '건</span>' : '') + '<span class="badge b-gray">오늘 ' + todayCount + '건' + (todayCanceled ? ' (취소 ' + todayCanceled + '건 제외)' : '') + '</span></div></div>' +
      '<div class="toolbar"><select data-act="hstore" style="width:auto;min-width:150px" aria-label="매장 필터"><option value="all">모든 매장</option>' +
        db.stores.map(function (s) { return '<option value="' + s.id + '"' + (ui.histStore === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') + '</select>' +
        '<div class="chips">' + [['all', '전체'], ['in', '입고'], ['out', '출고'], ['move', '매장 이동']].map(function (t) {
          return '<button class="chip ' + (ui.histType === t[0] ? 'on' : '') + '" data-act="htype" data-v="' + t[0] + '">' + t[1] + '</button>';
        }).join('') + '</div></div>' +
      '<section class="card flush"><div class="table-wrap">' + (list.length
        ? '<table class="rt hist"><thead><tr><th>일시</th><th>매장</th><th>구분</th><th>내용 <span class="th-hint">' + ic('chev', 12) + '눌러서 품목 보기</span></th><th>입력자</th><th class="r">관리</th></tr></thead><tbody>' +
          list.map(histRow).join('') + '</tbody></table>'
        : emptyState('list', '조건에 맞는 내역이 없습니다', '매장이나 구분 필터를 바꿔 보세요.', '<a class="btn sm" href="#/entry">입출고 입력하기</a>')) +
      '</div></section>';
  }
  function histRow(l) {
    var where = esc(storeName(l.store)) + (l.type === 'move' ? ' → ' + esc(storeName(l.to)) : '');
    var content = '<details class="items"><summary class="items-sum"><span class="sum-t">' + esc(itemsSummary(l.items)) + '</span><span class="chev">' + ic('chev', 14) + '</span></summary><ul>' +
      l.items.map(function (it) { var p = prod(it.pid); return '<li><span>' + esc(p ? p.name : '삭제된 상품') + '</span><b class="num">' + it.qty + (p ? p.unit : '') + '</b></li>'; }).join('') + '</ul></details>';
    var notes = '';
    if (l.memo) notes += '<div class="memo">메모: ' + esc(l.memo) + '</div>';
    if (l.canceled) notes += '<div class="undo-note">' + ic('undo', 13) + '재고 되돌림 · ' + revertNote(l) + '</div>';
    else if (l.cancelReq) notes += '<div class="req-note">' + ic('alert', 13) + esc(l.cancelReq.by) + ' 님 취소 요청 (' + fmtTs(l.cancelReq.ts) + ')' + (l.cancelReq.note ? ': ' + esc(l.cancelReq.note) : '') + '</div>';

    // 취소는 늘 보이는 빨간 버튼 대신 ⋯ 메뉴 안에 둔다 (잘못 누름 방지). 누르면 확인 창이 한 번 더 뜬다.
    function more(item) {
      return '<div class="more"><button type="button" class="more-btn" data-act="more" aria-haspopup="menu" aria-expanded="false" aria-label="이 입력 더보기">' + ic('more', 18) + '</button>' +
        '<div class="more-menu" role="menu">' + item + '</div></div>';
    }
    var manage;
    if (l.canceled) {
      manage = '<div class="cancel-info"><span class="badge b-cancel">' + ic('undo', 12) + '취소됨</span><small>' + (l.canceledAt ? fmtTs(l.canceledAt) + ' · ' : '') + esc(l.canceledBy || '') + '</small></div>';
    } else if (role === 'admin' && l.cancelReq) {
      // 직원 요청은 대표가 처리해야 하니 눈에 띄게 둔다 (누르면 확인 창)
      manage = '<button class="btn ghost sm" data-act="lcancel" data-id="' + l.id + '">' + ic('alert', 14) + '요청 확인</button>';
    } else if (role === 'admin' || staffCanCancel(l)) {
      manage = more('<button type="button" role="menuitem" class="danger" data-act="lcancel" data-id="' + l.id + '">' + ic('undo', 15) + '입력 취소 (재고 되돌림)</button>');
    } else if (l.cancelReq) {
      manage = '<span class="badge b-low">요청 보냄</span>';
    } else if (l.store === staffStore || l.to === staffStore) {
      manage = more('<button type="button" role="menuitem" data-act="lrequest" data-id="' + l.id + '">' + ic('alert', 15) + '대표에게 취소 요청</button>');
    } else {
      manage = '<span class="faint" style="font-size:12px">다른 매장 입력</span>';
    }
    return '<tr class="' + (l.canceled ? 'canceled' : '') + '"><td class="head num" data-label="일시"><b>' + fmtTs(l.ts) + '</b>' + (isToday(l.ts) ? ' <span class="badge b-gray">오늘</span>' : '') + '</td>' +
      '<td data-label="매장">' + where + '</td>' +
      '<td data-label="구분">' + typeBadge(l.type) + (l.reason && l.type === 'out' ? ' <span class="faint" style="font-size:12px">' + esc(l.reason) + '</span>' : '') + '</td>' +
      '<td class="content-td" data-label="내용">' + content + notes + '</td>' +
      '<td data-label="입력자">' + esc(l.by) + '</td>' +
      '<td class="r" data-label="관리">' + manage + '</td></tr>';
  }
  function cancelLog(id) {
    var l = db.logs.find(function (x) { return x.id === id; });
    if (!l || l.canceled) return;
    if (role === 'staff' && !staffCanCancel(l)) return;
    if (!canReverse(l)) { toast('이미 다른 입력으로 재고가 줄어서 되돌릴 수 없어요. 반대 입력으로 맞춰 주세요.'); return; }
    modal('이 입력을 취소할까요?', esc(storeName(l.store)) + ' ' + TYPE[l.type] + ' · ' + esc(itemsSummary(l.items)) + '<br>취소하면 재고가 입력 전으로 되돌아갑니다 (' + revertNote(l) + '). 내역에는 "취소됨"으로 남습니다.', '입력 취소', function () {
      applyLog(l, -1); l.canceled = true; l.canceledAt = new Date().toISOString(); l.canceledBy = byName(); delete l.cancelReq;
      save(); paint(); toast('입력을 취소하고 재고를 되돌렸어요');
    }, true);
  }
  function requestCancel(id) {
    var l = db.logs.find(function (x) { return x.id === id; });
    if (!l || l.canceled || l.cancelReq) return;
    modal('대표에게 취소를 요청할까요?', esc(storeName(l.store)) + ' ' + TYPE[l.type] + ' · ' + esc(itemsSummary(l.items)) + '<br>대표 화면의 입출고 내역에 "취소 요청"으로 표시되고, 대표가 확인 후 취소합니다.', '취소 요청 보내기', function () {
      l.cancelReq = { by: byName(), ts: new Date().toISOString(), note: '' };
      save(); paint(); toast('대표에게 취소 요청을 보냈어요');
    });
  }

  /* ── 상품 관리 ─────────────────────────────── */
  function vProducts() {
    return '<div class="page-head"><div><h1>상품 관리</h1><p>처음 한 번만 등록해 두면, 직원은 <b>수량만</b> 입력합니다.</p></div>' +
      '<a class="btn" href="#/products/new">' + ic('plus', 16) + '상품 등록</a></div>' +
      '<div class="toolbar"><div class="chips">' + [['all', '전체'], ['ice', '아이스크림'], ['snack', '과자']].map(function (c) {
        return '<button class="chip ' + (ui.prodCat === c[0] ? 'on' : '') + '" data-act="pcat" data-v="' + c[0] + '">' + c[1] + '</button>';
      }).join('') + '</div><div class="search grow">' + ic('search', 16) + '<input type="search" data-act="pq" placeholder="상품명 검색" value="' + esc(ui.prodQ) + '" aria-label="상품명 검색"></div></div>' +
      '<section class="card flush"><div class="table-wrap" id="prodResult">' + prodTable() + '</div></section>';
  }
  function prodTable() {
    var list = db.products.filter(function (p) {
      if (ui.prodCat !== 'all' && p.cat !== ui.prodCat) return false;
      if (ui.prodQ && p.name.indexOf(ui.prodQ.trim()) < 0) return false;
      return true;
    });
    if (!list.length) return emptyState('tag', '상품이 없습니다', '검색어를 바꾸거나 새 상품을 등록해 보세요.', '<a class="btn sm" href="#/products/new">상품 등록</a>');
    return '<table class="rt"><thead><tr><th>상품</th><th>분류</th><th>보관</th><th class="r">판매가</th><th class="r">기준 수량</th><th class="r">세 매장 합계</th><th>상태</th><th class="r">관리</th></tr></thead><tbody>' +
      list.map(function (p) {
        var tot = db.stores.reduce(function (a, s) { return a + qtyOf(s.id, p.id); }, 0);
        return '<tr class="' + (p.active ? '' : 'dim') + '"><td class="head"><div class="pcell">' + thumb(p) + '<div><b>' + esc(p.name) + '</b><span>단위: ' + esc(p.unit) + '</span></div></div></td>' +
          '<td data-label="분류"><span class="badge b-' + p.cat + '">' + catLabel(p.cat) + '</span></td>' +
          '<td data-label="보관">' + esc(p.storage) + '</td>' +
          '<td class="r num" data-label="판매가">' + n(p.price) + '원</td>' +
          '<td class="r num" data-label="기준 수량">' + p.safety + p.unit + '</td>' +
          '<td class="r num" data-label="세 매장 합계"><b>' + n(tot) + '</b></td>' +
          '<td data-label="상태">' + (p.active ? '<span class="badge b-ok">판매 중</span>' : '<span class="badge b-gray">판매 중지</span>') + '</td>' +
          '<td class="r" data-label="관리"><a class="btn ghost sm" href="#/products/' + p.id + '">' + ic('edit', 14) + '수정</a></td></tr>';
      }).join('') + '</tbody></table>';
  }
  function vProductForm(id) {
    var isNew = id === 'new';
    var p = isNew ? { name: '', cat: 'ice', storage: '냉동', unit: '개', price: '', safety: 10, active: true } : prod(id);
    if (!p) return emptyState('tag', '상품을 찾을 수 없습니다', '이미 지워졌거나 주소가 잘못됐어요.', '<a class="btn" href="#/products">상품 목록</a>');
    function opt(list, v) { return list.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + o + '</option>'; }).join(''); }
    var stockFields = db.stores.map(function (s) {
      return '<div class="field"><label for="st_' + s.id + '">' + esc(s.name) + '</label>' +
        (isNew ? '<input type="number" id="st_' + s.id + '" name="st_' + s.id + '" min="0" inputmode="numeric" placeholder="0">'
               : '<input type="text" readonly value="' + qtyOf(s.id, p.id) + ' ' + esc(p.unit) + '">') + '</div>';
    }).join('');
    return '<div class="page-head"><div><h1>' + (isNew ? '상품 등록' : '상품 수정') + '</h1><p>' + (isNew ? '한 번 등록하면 세 매장 입력 화면에 바로 나타납니다.' : esc(p.name) + '의 정보를 바꿉니다.') + '</p></div>' +
      '<a class="btn ghost" href="#/products">목록으로</a></div>' +
      '<form class="card" id="prodForm" data-id="' + esc(id) + '" novalidate style="max-width:820px">' +
        '<div class="form-grid">' +
          '<div class="field full" id="f_name"><label for="pname">상품명 <span style="color:var(--danger)">*</span></label><input type="text" id="pname" name="name" maxlength="30" value="' + esc(p.name) + '" placeholder="예: 블루베리 요거트바"><span class="err-msg"></span></div>' +
          '<div class="field"><span class="lbl">분류</span><div class="seg" id="pcatSeg">' + [['ice', '아이스크림'], ['snack', '과자']].map(function (c) {
            return '<button type="button" data-act="fcat" data-v="' + c[0] + '" class="' + (p.cat === c[0] ? 'on' : '') + '">' + ic(c[0] === 'ice' ? 'snow' : 'cookie', 16) + c[1] + '</button>';
          }).join('') + '</div><input type="hidden" name="cat" value="' + p.cat + '"></div>' +
          '<div class="field"><label for="pstorage">보관 방법</label><select id="pstorage" name="storage">' + opt(['냉동', '냉장', '상온'], p.storage) + '</select></div>' +
          '<div class="field"><label for="punit">세는 단위</label><select id="punit" name="unit">' + opt(['개', '봉', '통', '상자', '박스'], p.unit) + '</select></div>' +
          '<div class="field" id="f_price"><label for="pprice">판매가 (원)</label><input type="number" id="pprice" name="price" min="0" inputmode="numeric" value="' + esc(p.price) + '" placeholder="1500"><span class="err-msg"></span></div>' +
          '<div class="field full" id="f_safety"><label for="psafety">기준 수량</label><input type="number" id="psafety" name="safety" min="0" inputmode="numeric" value="' + esc(p.safety) + '"><span class="hint">매장 재고가 이 숫자보다 적으면 대시보드에 ‘부족’으로 알려 줍니다.</span><span class="err-msg"></span></div>' +
          '<div class="field full"><span class="lbl">' + (isNew ? '매장별 시작 재고 (지금 있는 수량)' : '매장별 현재 재고') + '</span>' +
            (isNew ? '' : '<span class="hint">재고 수량은 입출고 입력에서 바뀝니다. 기록이 남도록 여기서는 직접 고치지 않습니다.</span>') +
            '<div class="grid g-3" style="gap:12px">' + stockFields + '</div></div>' +
          (isNew ? '' : '<div class="field full"><label class="switch"><input type="checkbox" name="active"' + (p.active ? ' checked' : '') + '>판매 중 (끄면 입력 화면·재고 현황에서 숨겨집니다)</label></div>') +
        '</div>' +
        '<div class="form-actions"><a class="btn ghost" href="#/products">취소</a><button class="btn" type="submit">' + ic('check', 16) + (isNew ? '등록하기' : '저장하기') + '</button></div>' +
      '</form>';
  }
  function submitProduct(form) {
    var id = form.getAttribute('data-id'), isNew = id === 'new';
    var fd = new FormData(form);
    var name = String(fd.get('name') || '').trim();
    var price = fd.get('price') === '' ? 0 : Number(fd.get('price'));
    var safety = Number(fd.get('safety'));
    var ok = true;
    function setErr(fid, msg) { var f = form.querySelector('#' + fid); f.classList.toggle('invalid', !!msg); f.querySelector('.err-msg').textContent = msg || ''; if (msg) ok = false; }
    var dup = db.products.some(function (p) { return p.name === name && p.id !== id; });
    setErr('f_name', !name ? '상품명을 입력해 주세요.' : dup ? '같은 이름의 상품이 이미 있어요.' : '');
    setErr('f_price', price < 0 || isNaN(price) ? '0 이상의 숫자로 입력해 주세요.' : '');
    setErr('f_safety', fd.get('safety') === '' || safety < 0 || isNaN(safety) ? '0 이상의 숫자로 입력해 주세요.' : '');
    if (!ok) { var first = form.querySelector('.invalid input'); if (first) first.focus(); return; }
    var data = { name: name, cat: fd.get('cat'), storage: fd.get('storage'), unit: fd.get('unit'), price: Math.round(price), safety: Math.round(safety) };
    if (isNew) {
      var max = db.products.reduce(function (a, p) { return Math.max(a, parseInt(p.id.slice(1), 10) || 0); }, 0);
      var nid = 'p' + String(max + 1).padStart(2, '0');
      data.id = nid; data.active = true;
      db.products.push(data);
      db.stores.forEach(function (s) { db.stock[s.id][nid] = Math.max(0, Math.floor(Number(fd.get('st_' + s.id)) || 0)); });
    } else {
      var p = prod(id);
      Object.assign(p, data);
      p.active = !!fd.get('active');
    }
    save();
    toast(isNew ? '‘' + esc(name) + '’을(를) 등록했어요. 입력 화면에 바로 나타납니다.' : '‘' + esc(name) + '’ 정보를 저장했어요', isNew ? { href: '#/entry', text: '입력 화면 보기' } : null);
    go('#/products');
  }

  /* ── 매장 관리 ─────────────────────────────── */
  function vStores() {
    return '<div class="page-head"><div><h1>매장 관리</h1><p>매장 이름과 담당 직원을 바꾸면 모든 화면에 바로 반영됩니다.</p></div></div>' +
      '<div class="grid g-3">' + db.stores.map(function (s) {
        var lc = lowList(s.id).length;
        var cnt = db.logs.filter(function (l) { return !l.canceled && (l.store === s.id || l.to === s.id); }).length;
        return '<form class="card store-form" data-store="' + s.id + '" novalidate>' +
          '<h3>' + ic('store', 18) + esc(s.name) + '</h3>' +
          '<div class="store-stats"><div><b class="num">' + n(storeTotal(s.id)) + '</b>보유 수량</div><div><b class="num">' + lc + '</b>부족 품목</div><div><b class="num">' + cnt + '</b>입출고 기록</div></div>' +
          '<div class="stack">' +
            '<div class="field" id="sn_' + s.id + '"><label>매장 이름</label><input type="text" name="name" maxlength="15" value="' + esc(s.name) + '"><span class="err-msg">매장 이름을 입력해 주세요.</span></div>' +
            '<div class="field"><label>담당 직원</label><input type="text" name="manager" maxlength="10" value="' + esc(s.manager) + '"></div>' +
            '<div class="field"><label>운영 메모</label><textarea name="memo" rows="2" maxlength="80">' + esc(s.memo) + '</textarea></div>' +
          '</div>' +
          '<div class="form-actions"><a class="btn ghost sm" href="#/stock?store=' + s.id + '">재고 보기</a><button class="btn sm" type="submit">저장</button></div>' +
        '</form>';
      }).join('') + '</div>';
  }
  function submitStore(form) {
    var s = store(form.getAttribute('data-store'));
    var fd = new FormData(form);
    var name = String(fd.get('name') || '').trim();
    var f = form.querySelector('#sn_' + s.id);
    f.classList.toggle('invalid', !name);
    if (!name) return;
    s.name = name; s.manager = String(fd.get('manager') || '').trim() || s.manager; s.memo = String(fd.get('memo') || '').trim();
    save(); paint(); toast('‘' + esc(name) + '’ 정보를 저장했어요');
  }

  function vAdminOnly(name) {
    return '<div class="card">' + emptyState('store', name + '은(는) 대표 전용 화면입니다', '직원 화면에서는 수량 입력과 재고 확인만 할 수 있어요.', '<button class="btn" data-act="role" data-role="admin">대표로 보기</button>') + '</div>';
  }

  /* ── 이벤트 ─────────────────────────────── */
  function closeMenus(except) {
    document.querySelectorAll('.more.open').forEach(function (m) {
      if (m === except) return;
      m.classList.remove('open'); m.querySelector('.more-btn').setAttribute('aria-expanded', 'false');
    });
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    closeMenus(el && el.getAttribute('data-act') === 'more' ? el.parentNode : null);
    if (!el) return;
    var act = el.getAttribute('data-act'), v = el.getAttribute('data-v');
    switch (act) {
      case 'more':
        var box = el.parentNode, open = !box.classList.contains('open');
        box.classList.toggle('open', open); el.setAttribute('aria-expanded', String(open));
        if (open) box.querySelector('[role=menuitem]').focus();
        break;
      case 'role':
        role = el.getAttribute('data-role'); localStorage.setItem(RKEY, role);
        if (role === 'staff') { draft.store = staffStore; draft.qty = {}; }
        go('#/home'); break;
      case 'reset':
        modal('데모를 처음 상태로 되돌릴까요?', '지금까지 입력·등록한 내용이 지워지고 처음 시드 데이터로 돌아갑니다.', '초기화', function () {
          localStorage.removeItem(KEY); load();
          draft.qty = {}; draft.memo = ''; draft.to = ''; ui.stockLow = false; ui.stockQ = ''; ui.prodQ = ''; draft.q = '';
          paint(); toast('데모 데이터를 처음 상태로 되돌렸어요');
        }, true); break;
      case 'mclose': if (e.target === el) closeModal(); break;
      case 'mok': var r = document.getElementById('modal-root'), fn = r._ok; closeModal(); if (fn) fn(); break;
      case 'sstore': ui.stockStore = v; paint(); break;
      case 'scat': ui.stockCat = v; paint(); break;
      case 'sclear': ui.stockCat = 'all'; ui.stockQ = ''; ui.stockLow = false; paint(); break;
      case 'estore': if (v !== draft.store) { draft.store = v; draft.qty = {}; } paint(); break;
      case 'etype': draft.type = v; paint(); break;
      case 'ereason': draft.reason = v; paint(); break;
      case 'ecat': draft.cat = v; document.getElementById('entryList').innerHTML = entryList();
        $app.querySelectorAll('[data-act="ecat"]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-v') === v); }); break;
      case 'dec': case 'inc': case 'inc10':
        var pid = el.closest('.erow').getAttribute('data-pid');
        var q = draft.qty[pid] || 0;
        setQty(pid, act === 'dec' ? q - 1 : act === 'inc' ? q + 1 : q + 10); break;
      case 'eclear': draft.qty = {}; paint(); break;
      case 'esave': saveEntry(); break;
      case 'htype': ui.histType = v; paint(); break;
      case 'pcat': ui.prodCat = v; paint(); break;
      case 'lcancel': cancelLog(el.getAttribute('data-id')); break;
      case 'lrequest': requestCancel(el.getAttribute('data-id')); break;
      case 'fcat':
        var seg = el.parentNode;
        seg.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b === el); });
        seg.parentNode.querySelector('input[name=cat]').value = v;
        var stSel = document.getElementById('pstorage');
        if (stSel) stSel.value = v === 'ice' ? '냉동' : '상온';
        break;
    }
  });
  document.addEventListener('input', function (e) {
    var act = e.target.getAttribute('data-act');
    if (act === 'qty') { setQty(e.target.closest('.erow').getAttribute('data-pid'), e.target.value); }
    else if (act === 'sq') { ui.stockQ = e.target.value; document.getElementById('stockResult').innerHTML = stockTable(); }
    else if (act === 'eq') { draft.q = e.target.value; document.getElementById('entryList').innerHTML = entryList(); }
    else if (act === 'pq') { ui.prodQ = e.target.value; document.getElementById('prodResult').innerHTML = prodTable(); }
    else if (act === 'ememo') { draft.memo = e.target.value; }
  });
  document.addEventListener('change', function (e) {
    var act = e.target.getAttribute('data-act');
    if (act === 'staffstore') {
      staffStore = e.target.value; localStorage.setItem(SKEY, staffStore);
      draft.store = staffStore; draft.qty = {};
      ui.stockStore = staffStore; ui.histStore = staffStore;
      paint(); toast(storeName(staffStore) + ' 직원 화면으로 바꿨어요');
    } else if (act === 'slow') { ui.stockLow = e.target.checked; document.getElementById('stockResult').innerHTML = stockTable(); }
    else if (act === 'hstore') { ui.histStore = e.target.value; paint(); }
    else if (act === 'eto') { draft.to = e.target.value; refreshEntryAll(); }
    else if (act === 'qty') { e.target.value = draft.qty[e.target.closest('.erow').getAttribute('data-pid')] || ''; }
  });
  document.addEventListener('submit', function (e) {
    e.preventDefault();
    if (e.target.id === 'prodForm') submitProduct(e.target);
    else if (e.target.classList.contains('store-form')) submitStore(e.target);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); closeMenus(); }
    if (e.key === 'Enter' && e.target.getAttribute && e.target.getAttribute('data-act') === 'qty') { e.preventDefault(); e.target.blur(); }
  });
  window.addEventListener('hashchange', route);
  // 차트는 화면 폭에 맞춰 다시 그린다 (모바일에서 글자가 작아지지 않게)
  var wasMob = window.innerWidth <= 760;
  window.addEventListener('resize', function () {
    var m = window.innerWidth <= 760;
    if (m !== wasMob) { wasMob = m; if ((cur.parts[0] || 'home') === 'home' && role === 'admin') paint(); }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); paint(); } });

  load();
  route();
})();
