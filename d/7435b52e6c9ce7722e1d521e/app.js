(function () {
  'use strict';

  var KEY = 'nicepay-console-demo-v2';
  var TODAY = window.DEMO_TODAY;

  // ---------- state ----------
  function fresh() {
    var s = JSON.parse(JSON.stringify(window.SEED));
    s.events.sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; });
    s.memberId = 'm01';
    s.seq = 2050;
    s.lastRun = null;
    // 원인 진단에서 찾은 문제의 수정 적용 여부 (적용 전/후 토글)
    s.fix = { sign: false, rls: false, signAt: null, rlsAt: null };
    return s;
  }
  var S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  // ---------- helpers ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function won(n) { return Number(n || 0).toLocaleString('ko-KR') + '원'; }
  function md(s) { if (!s) return '-'; var p = s.slice(0, 10).split('-'); return Number(p[1]) + '월 ' + Number(p[2]) + '일'; }
  function ymd(dt) { return dt.getUTCFullYear() + '-' + String(dt.getUTCMonth() + 1).padStart(2, '0') + '-' + String(dt.getUTCDate()).padStart(2, '0'); }
  function addMonths(s, n) {
    var p = s.split('-').map(Number);
    var dt = new Date(Date.UTC(p[0], p[1] - 1 + n, 1));
    var last = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate();
    dt.setUTCDate(Math.min(p[2], last));
    return ymd(dt);
  }
  function addDays(s, n) { var p = s.split('-').map(Number); return ymd(new Date(Date.UTC(p[0], p[1] - 1, p[2] + n))); }
  function stamp() { var d = new Date(); return TODAY + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function member(id) { return S.members.find(function (m) { return m.id === id; }); }
  function plan(id) { return S.plans.find(function (p) { return p.id === id; }); }
  function eventById(id) { return S.events.find(function (e) { return e.id === id; }); }
  function memberEvents(id) { return S.events.filter(function (e) { return e.memberId === id; }); }
  function isPayment(e) { return e.type === 'approve' || e.type === 'renew'; }
  function unapplied() { return S.events.filter(function (e) { return !e.applied && e.result === 'success'; }); }
  function refundReqs() { return S.members.filter(function (m) { return m.refundRequest && m.refundRequest.status === 'requested'; }); }
  function dueToday() { return S.members.filter(function (m) { return m.nextBillingAt && m.nextBillingAt <= TODAY && (((m.status === 'active' || m.status === 'past_due') && m.autoRenew) || m.status === 'canceling'); }); }
  function lastPaid(m) { return memberEvents(m.id).find(function (e) { return isPayment(e) && e.result === 'success' && e.applied && !e.refunded && !e.voided; }); }
  function evCard(e) { var m = member(e.memberId); var l = e.last4 || (m && m.card && m.card.last4); return l ? '****' + l : ''; }

  var STATUS = { none: ['미가입', ''], pending: ['미반영(결제 확인 중)', 'warn'], active: ['이용 중', 'ok'], canceling: ['해지 예약', 'info'], past_due: ['결제 실패·재시도', 'bad'], ended: ['종료', ''] };
  var TYPE = { billkey: '카드 등록', approve: '첫 결제', renew: '갱신 결제', void: '결제 취소', refund: '환불', cancel: '자동결제 해지', resume: '해지 취소', expire: '이용 종료' };
  var DIAG = { todo: ['확인 필요', ''], checking: ['점검 중', 'warn'], found: ['원인 발견', 'bad'], fixed: ['수정 적용', 'ok'], ok: ['정상', 'ok'] };
  var FIX = {
    sign: { item: 'd2', title: '서명 생성 키 교체', what: '모바일 결제 경로(Workers 기본 환경)의 서명 키를 운영 키로 바꾸고 재배포', before: '휴대폰에서 카드 등록 시 “서명 검증 실패”', after: '휴대폰·PC 모두 운영 키로 서명' },
    rls: { item: 'd7', title: 'Supabase 쓰기 키 교체', what: '결과 통보 처리 코드가 서버 전용 키로 이용권을 저장하도록 변경', before: '승인돼도 이용권이 “결제 확인 중”에 멈춤', after: '승인 즉시 이용권 열림 · 밀린 건 재처리 가능' }
  };

  // 회원 화면은 생활 언어만: 운영자의 '미반영(결제 확인 중)' = 회원의 '결제 확인 중'
  function stLabel(k) { return k === 'pending' ? '결제 확인 중' : STATUS[k][0]; }
  function badge(map, k) { var v = map[k] || [k, '']; return '<span class="badge ' + v[1] + '"><span class="dot"></span>' + esc(v[0]) + '</span>'; }
  function resultBadge(e) { return e.result === 'success' ? '<span class="badge ok">성공</span>' : '<span class="badge bad">실패</span>'; }
  function appliedBadge(e) {
    if (e.result !== 'success') return '<span class="muted small">해당 없음</span>';
    return e.applied ? '<span class="badge pri">반영됨</span>' : '<span class="badge warn" title="결제는 승인됐지만 이용권에 안 들어간 건 · 회원 화면에는 “결제 확인 중”으로 보임">미반영(결제 확인 중)</span>';
  }
  function effectText(e) {
    if (e.result === 'success' && !e.applied) return '이용권 안 열림 — 재처리 필요';
    return e.effect || '';
  }
  function fixState(k) { return S.fix[k] ? '<span class="badge ok">수정 후</span>' : '<span class="badge bad">수정 전</span>'; }
  function envBadge(e) { return e.env === 'live' ? '<span class="badge info">운영</span>' : '<span class="badge">테스트</span>'; }

  var ICON = {
    check: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12.5l4.2 4L19 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warn: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 4l9 16H3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4M12 17v.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    empty: '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><rect x="4" y="5" width="16" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4 10h16M9 14h6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    card: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M2.5 10h19" stroke="currentColor" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l10-6.5z" fill="currentColor"/></svg>',
    redo: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.4-5.7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M20 4v4h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  function empty(title, sub) { return '<div class="empty">' + ICON.empty + '<strong>' + esc(title) + '</strong>' + esc(sub || '') + '</div>'; }

  // ---------- toast / modal ----------
  function toast(msg, kind) {
    var el = document.createElement('div');
    el.className = 'toast ' + (kind || 'ok');
    el.innerHTML = (kind === 'bad' ? ICON.warn : ICON.check) + '<span>' + esc(msg) + '</span>';
    $('#toasts').appendChild(el);
    setTimeout(function () { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; }, 2600);
    setTimeout(function () { el.remove(); }, 3000);
  }
  function modal(opts) {
    return new Promise(function (resolve) {
      var bg = document.createElement('div');
      bg.className = 'modal-bg';
      bg.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><h2>' + esc(opts.title) + '</h2><div class="muted">' + (opts.html || esc(opts.body || '')) + '</div>' +
        (opts.input ? '<div class="field" style="margin-top:12px"><label for="mIn">' + esc(opts.input) + '</label><textarea id="mIn" placeholder="' + esc(opts.placeholder || '') + '"></textarea></div>' : '') +
        '<div class="actions"><button type="button" class="btn btn-ghost" data-m="no">취소</button><button type="button" class="btn ' + (opts.danger ? 'btn-danger' : '') + '" data-m="yes">' + esc(opts.ok || '확인') + '</button></div></div>';
      document.body.appendChild(bg);
      var input = $('#mIn', bg);
      (input || $('[data-m=yes]', bg)).focus();
      function close(v) { bg.remove(); document.removeEventListener('keydown', onKey); resolve(v); }
      function onKey(e) { if (e.key === 'Escape') close(null); }
      document.addEventListener('keydown', onKey);
      bg.addEventListener('click', function (e) {
        if (e.target === bg || e.target.dataset.m === 'no') close(null);
        if (e.target.dataset.m === 'yes') close(input ? input.value.trim() || '사유 미입력' : true);
      });
    });
  }

  // ---------- domain ----------
  function addEvent(ev) {
    ev.id = 'ev-' + (S.seq++);
    ev.at = ev.at || stamp();
    if (!ev.last4) { var m = member(ev.memberId); if (m && m.card) ev.last4 = m.card.last4; }
    S.events.unshift(ev);
    return ev;
  }
  function endMember(m, day) { m.status = 'ended'; m.autoRenew = false; m.nextBillingAt = null; m.endedAt = day; }
  function applyEvent(ev) {
    var m = member(ev.memberId);
    var p = m && plan(m.plan);
    if (!m) return;
    var day = ev.at.slice(0, 10);
    var months = p ? p.months : 1;
    var fx = '';
    if (ev.result === 'success') {
      if (ev.type === 'billkey') fx = '결제 키 저장';
      if (ev.type === 'approve') { m.status = 'active'; m.nextBillingAt = addMonths(day, months); m.failCount = 0; m.autoRenew = true; fx = '이용 시작 · 다음 결제 ' + md(m.nextBillingAt); }
      if (ev.type === 'renew') { m.nextBillingAt = addMonths(m.status === 'past_due' || !m.nextBillingAt ? day : m.nextBillingAt, months); m.status = 'active'; m.failCount = 0; fx = '연장 · 다음 결제 ' + md(m.nextBillingAt); }
      if (ev.type === 'cancel') { m.autoRenew = false; if (m.status === 'active' || m.status === 'past_due') m.status = 'canceling'; fx = md(m.nextBillingAt) + '까지 이용 후 종료'; }
      if (ev.type === 'resume') { m.autoRenew = true; m.status = 'active'; fx = '자동결제 재개 · 다음 결제 ' + md(m.nextBillingAt); }
      if (ev.type === 'refund') { endMember(m, day); var src = eventById(ev.refOf); if (src) src.refunded = true; fx = '즉시 종료'; }
      if (ev.type === 'void') {
        var orig = eventById(ev.refOf);
        if (orig) orig.voided = true;
        if (orig && orig.type === 'renew' && m.nextBillingAt) {
          // 갱신분 취소: 이번 기간을 되돌리고, 되돌린 결제일이 지났으면 종료
          m.nextBillingAt = addMonths(m.nextBillingAt, -months);
          if (m.nextBillingAt <= TODAY) { endMember(m, day); fx = '이번 기간 회수 · 즉시 종료'; }
          else fx = '이번 기간 회수 · 다음 결제 ' + md(m.nextBillingAt);
        } else { endMember(m, day); fx = '이용권 회수 · 즉시 종료'; }
      }
      if (ev.type === 'expire') { endMember(m, day); fx = '이용 종료'; }
    } else if (ev.type === 'renew') {
      m.failCount = (m.failCount || 0) + 1;
      if (m.failCount >= 3) { endMember(m, day); fx = '3회 연속 실패 · 이용 종료'; }
      else { m.status = 'past_due'; m.nextBillingAt = addDays(TODAY, 1); fx = '재시도 ' + md(m.nextBillingAt) + ' · 연속 실패 ' + m.failCount + '회'; }
    } else fx = '변동 없음';
    ev.applied = true;
    ev.effect = fx;
  }
  function renewOne(m) {
    if (m.status === 'canceling') {
      var x = addEvent({ type: 'expire', memberId: m.id, amount: 0, result: 'success', reason: '해지 예약에 따라 결제하지 않고 이용 종료', env: 'live', tid: '-' });
      applyEvent(x); return x;
    }
    var p = plan(m.plan);
    var ok = !(m.card && m.card.flag === 'limit');
    var ev = addEvent({ type: 'renew', memberId: m.id, amount: p.price, result: ok ? 'success' : 'fail', reason: ok ? '승인 완료' : '카드 한도 초과', env: 'live', tid: ok ? 'TX-LV-' + (90000 + S.seq) : '-' });
    applyEvent(ev);
    return ev;
  }
  function refund(m, reason) {
    var src = lastPaid(m);
    if (!src) return null;
    var ev = addEvent({ type: 'refund', memberId: m.id, amount: src.amount, result: 'success', reason: reason || '운영자 직권 환불', env: 'live', tid: src.tid, refOf: src.id });
    applyEvent(ev);
    if (m.refundRequest && m.refundRequest.status === 'requested') m.refundRequest.status = 'done';
    return ev;
  }
  // 결제 취소: 승인 당일(매입 전) 승인 자체를 취소. 환불은 이용 중 결제를 돌려주는 것.
  function voidable(m) { var lp = lastPaid(m); return lp && lp.at.slice(0, 10) === TODAY ? lp : null; }
  function voidPay(m, reason) {
    var src = voidable(m);
    if (!src) return null;
    var ev = addEvent({ type: 'void', memberId: m.id, amount: src.amount, result: 'success', reason: reason || '운영자 결제 당일 승인 취소', env: 'live', tid: src.tid, refOf: src.id });
    applyEvent(ev);
    if (m.refundRequest && m.refundRequest.status === 'requested') m.refundRequest.status = 'done';
    return ev;
  }
  function setFix(k, on) {
    S.fix[k] = on;
    S.fix[k + 'At'] = on ? stamp() : null;
    var d = S.diagnosis.find(function (x) { return x.id === FIX[k].item; });
    if (d) d.status = on ? 'fixed' : 'found';
  }

  // ---------- router ----------
  function parse() {
    var h = location.hash.replace(/^#/, '') || '/admin/home';
    var q = {};
    var i = h.indexOf('?');
    if (i >= 0) { h.slice(i + 1).split('&').forEach(function (kv) { var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); }); h = h.slice(0, i); }
    return { path: h, parts: h.split('/').filter(Boolean), q: q };
  }
  function go(h) { location.hash = h; }

  var ADMIN_NAV = [
    ['#/admin/home', '현황', 'home', '현황'],
    ['#/admin/diagnosis', '원인 진단', 'diagnosis', '진단'],
    ['#/admin/events', '결제 기록', 'events', '결제기록'],
    ['#/admin/members', '회원 이용권', 'members', '이용권'],
    ['#/admin/renewals', '갱신 결제', 'renewals', '갱신']
  ];
  var CNT_LABEL = { events: '이용권 미반영', members: '환불 요청 대기', renewals: '오늘 갱신 대상' };
  function navFade() {
    var nav = $('#subnav');
    nav.classList.toggle('more', nav.scrollWidth - nav.clientWidth - nav.scrollLeft > 4);
  }

  function render() {
    var r = parse();
    var role = r.parts[0] === 'me' ? 'member' : 'admin';
    if (r.q.role === 'member' && role !== 'member') { go('#/me/home'); return; }
    if (r.q.member && member(r.q.member)) { S.memberId = r.q.member; save(); }
    $$('.role-tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.role === role); b.setAttribute('aria-selected', b.dataset.role === role); });

    var app = $('#app');
    var sub = r.parts[1] || 'home';
    var nav = $('#subnav');
    if (role === 'admin') {
      var cnt = { events: unapplied().length, members: refundReqs().length, renewals: dueToday().length };
      var active = sub === 'event' ? 'events' : sub === 'member' ? 'members' : sub;
      nav.innerHTML = ADMIN_NAV.map(function (n) {
        return '<a href="' + n[0] + '" class="' + (active === n[2] ? 'on' : '') + '"><span class="l-full">' + n[1] + '</span><span class="l-short">' + n[3] + '</span>' + (cnt[n[2]] ? '<span class="count" title="' + CNT_LABEL[n[2]] + ' ' + cnt[n[2]] + '건" aria-label="' + CNT_LABEL[n[2]] + ' ' + cnt[n[2]] + '건">' + cnt[n[2]] + '</span>' : '') + '</a>';
      }).join('');
      nav.style.display = '';
      var onTab = $('a.on', nav);
      if (onTab) nav.scrollLeft = Math.max(0, onTab.offsetLeft - nav.clientWidth / 2 + onTab.offsetWidth / 2);
      navFade();
      app.className = '';
    } else {
      nav.innerHTML = '';
      nav.style.display = 'none';
      app.className = 'narrow';
    }

    var fn = role === 'admin'
      ? ({ home: pAdminHome, diagnosis: pDiagnosis, events: pEvents, event: pEvent, members: pMembers, member: pMember, renewals: pRenewals })[sub]
      : ({ home: pMeHome, subscribe: pSubscribe, history: pHistory })[sub];
    if (!fn) { app.innerHTML = '<div class="card">' + empty('화면을 찾을 수 없습니다', '상단 메뉴에서 다시 선택해 주세요.') + '</div>'; return; }
    app.onclick = null;
    app.innerHTML = fn(r);
    if (fn.bind) fn.bind(r);
    document.title = (role === 'admin' ? '운영자 · ' : '회원 · ') + '정기결제 점검 콘솔';
  }

  // ---------- admin: home ----------
  var REQS = [
    ['정기결제가 운영 상점에서 동작하지 않는 원인을 진단', '#/admin/diagnosis', '원인 진단'],
    ['운영 상점에서 카드 등록과 정기결제 승인이 되고', '#/me/subscribe?role=member', '회원 · 구독 시작'],
    ['결제·갱신·취소·환불 결과가', '#/admin/events', '결제 기록 (유형별 필터)'],
    ['회원 이용권에 맞게 반영되면 완료', '#/admin/members', '회원 이용권'],
    ['갱신(정기 자동결제)', '#/admin/renewals', '갱신 결제'],
    ['사용자: 서비스 회원(정기결제 이용자)', '#/me/home?role=member', '회원 · 내 이용권'],
    ['사용 환경: 웹 브라우저, Cloudflare Workers 서버, Supabase', '#/admin/diagnosis', '원인 진단 · 구성도']
  ];

  // compact: 휴대폰용 — 폭을 줄이고 11/30 부터만 그려 글자가 실제 11px 로 보이게
  function chart(compact) {
    var days = S.daily.slice(compact ? 1 : 0);
    var t = S.events.filter(function (e) { return isPayment(e) && e.at.slice(0, 10) === TODAY; });
    days.push({ d: TODAY, ok: t.filter(function (e) { return e.result === 'success'; }).length, fail: t.filter(function (e) { return e.result === 'fail'; }).length, today: true });
    var W = compact ? 340 : 640, H = compact ? 210 : 230, L = 26, B = 30, T = 24, R = 6;
    var max = Math.max.apply(null, days.map(function (d) { return d.ok + d.fail; }).concat([4]));
    max = Math.ceil(max / 2) * 2;
    var bw = (W - L - R) / days.length;
    var y = function (v) { return H - B - (v / max) * (H - B - T); };
    var g = '';
    for (var v = 0; v <= max; v += max / 2) {
      g += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e3e8ee"/><text x="' + (L - 6) + '" y="' + (y(v) + 4) + '" text-anchor="end" font-size="11" fill="#7a8794">' + v + '</text>';
    }
    days.forEach(function (d, i) {
      var x = L + i * bw + bw * 0.18, w = bw * 0.64;
      var yo = y(d.ok), yf = y(d.ok + d.fail);
      var tip = md(d.d) + ' · 성공 ' + d.ok + '건 / 실패 ' + d.fail + '건';
      g += '<g class="bar" tabindex="0" data-tip="' + tip + '"><title>' + tip + '</title><rect class="hit" x="' + (L + i * bw) + '" y="' + T + '" width="' + bw + '" height="' + (H - B - T) + '" fill="transparent"/>';
      if (d.ok) g += '<rect x="' + x + '" y="' + yo + '" width="' + w + '" height="' + (H - B - yo) + '" fill="#3f8f6b" rx="2"/>';
      if (d.fail) g += '<rect x="' + x + '" y="' + yf + '" width="' + w + '" height="' + (yo - yf - (d.ok ? 1 : 0)) + '" fill="#cc5a5a" rx="2"/>';
      g += '</g>';
      if (compact ? (days.length - 1 - i) % 2 === 0 : (i % 2 === 0 || d.today)) {
        var p = d.d.split('-');
        g += '<text x="' + (x + w / 2) + '" y="' + (H - B + 16) + '" text-anchor="middle" font-size="11" fill="' + (d.today ? '#1f5f8b' : '#7a8794') + '" font-weight="' + (d.today ? 700 : 400) + '">' + (d.today ? '오늘' : Number(p[1]) + '/' + Number(p[2])) + '</text>';
      }
      if (d.d === '2026-12-01') {
        var lx = L + i * bw;
        g += '<line x1="' + lx + '" x2="' + lx + '" y1="' + (T - 8) + '" y2="' + (H - B) + '" stroke="#1f5f8b" stroke-dasharray="4 3"/><text x="' + (lx + 5) + '" y="' + (T - 10 + 12) + '" font-size="11" fill="#1f5f8b" font-weight="600">운영 상점 전환</text>';
      }
    });
    return '<svg class="' + (compact ? 'only-m' : 'only-pc') + '" viewBox="0 0 ' + W + ' ' + H + '" width="100%" role="img" aria-label="일자별 결제 성공·실패 건수">' + g + '</svg>';
  }

  function pAdminHome() {
    var act = S.members.filter(function (m) { return m.status === 'active' || m.status === 'canceling'; }).length;
    var ua = unapplied().length;
    var last7 = S.daily.slice(-6);
    var okN = last7.reduce(function (a, d) { return a + d.ok; }, 0), failN = last7.reduce(function (a, d) { return a + d.fail; }, 0);
    S.events.forEach(function (e) { if (isPayment(e) && e.at.slice(0, 10) === TODAY) { if (e.result === 'success') okN++; else failN++; } });
    var rate = okN + failN ? Math.round(okN / (okN + failN) * 100) : 0;
    var found = S.diagnosis.filter(function (d) { return d.status === 'found'; }).length;
    var todos = [];
    if (ua) todos.push(['bad', '결제는 승인됐는데 이용권이 안 열린 회원 ' + ua + '명' + (S.fix.rls ? '' : ' (권한 수정 후 재처리)'), S.fix.rls ? '#/admin/events?applied=no' : '#/admin/diagnosis', S.fix.rls ? '재처리하기' : '수정하러 가기']);
    if (refundReqs().length) todos.push(['warn', '회원 환불 요청 ' + refundReqs().length + '건 대기', '#/admin/member/' + refundReqs()[0].id, '확인하기']);
    if (dueToday().length) todos.push(['info', '오늘 갱신 결제 대상 ' + dueToday().length + '명', '#/admin/renewals', '실행하기']);
    if (found) todos.push(['bad', '원인 진단에서 찾은 문제 ' + found + '건', '#/admin/diagnosis', '보기']);

    return '' +
      '<div class="page-head"><div><h1>운영 현황</h1><p class="muted">나이스페이 정기결제가 운영 상점에서 왜 막히는지 찾고, 결제 결과가 회원 이용권에 제대로 반영되는지 한 화면에서 봅니다.</p></div></div>' +
      '<div class="grid g-2 top">' +
        '<section class="card tint guide"><div class="card-head"><h2>시연 가이드 — 이렇게 눌러 보세요</h2></div><ol>' +
          '<li><span><b>진단</b> · <a href="#/admin/diagnosis">원인 진단</a>에서 빨간 <b>원인 발견</b> 2건과 테스트/운영 설정 비교표를 봅니다.</span></li>' +
          '<li><span><b>증상 재현</b> · <a href="#/me/subscribe?role=member&member=m01">회원으로 보기 → 김하늘</a> 카드 등록 → 수정 전이라 <b>서명 검증 실패</b>로 막힙니다.</span></li>' +
          '<li><span><b>수정 → 검증</b> · 원인 진단의 <b>수정 적용 전/후</b>를 “수정 후”로 바꾸고 김하늘로 다시 등록 → 결제와 이용권이 바로 열립니다.</span></li>' +
          '<li><span><b>밀린 건 정리</b> · <a href="#/admin/events?applied=no">결제 기록 · 미반영</a>에서 <b>일괄 재처리</b>로 수정 전 승인된 3명의 이용권을 엽니다.</span></li>' +
          '<li><span><b>정책 확인</b> · <a href="#/admin/renewals">갱신 결제</a> 실행(해지 예약은 결제 안 함), <a href="#/admin/member/m09">오승우</a> 환불 요청 승인.</span></li>' +
        '</ol>' +
        '<div class="fixbar"><span class="small muted">현재 서버 상태</span><span class="row small">서명 키 ' + fixState('sign') + ' Supabase 권한 ' + fixState('rls') + '</span><a class="small" href="#/admin/diagnosis?at=fix">바꾸기 →</a></div>' +
        '</section>' +
        '<section class="card flush"><div class="card-head"><h2>요구사항 ↔ 화면</h2><span class="muted small">발주 문구 그대로</span></div>' +
          '<table class="table rwd"><thead><tr><th>발주 문구</th><th>확인 화면</th></tr></thead><tbody>' +
          REQS.map(function (q) { return '<tr><td class="lead" data-label="발주 문구">“' + esc(q[0]) + '”</td><td data-label="확인 화면"><a href="' + q[1] + '">' + esc(q[2]) + ' →</a></td></tr>'; }).join('') +
          '</tbody></table></section>' +
      '</div>' +
      '<div class="grid g-4" style="margin-top:16px">' +
        kpi('이용 중 회원', act + '명', '해지 예약 포함', '') +
        kpi('이용권 미반영', ua + '건', '승인됐지만 이용권이 안 열림', ua ? 'bad' : 'ok') +
        kpi('오늘 갱신 대상', dueToday().length + '명', '매일 08:00 자동 실행', '') +
        kpi('최근 7일 결제 성공률', rate + '%', '성공 ' + okN + ' · 실패 ' + failN + '건', rate < 60 ? 'bad' : 'ok') +
      '</div>' +
      '<div class="grid g-side" style="margin-top:16px">' +
        '<section class="card chart-host"><div class="card-head"><h2>일자별 결제 시도 (첫 결제 + 갱신)</h2><div class="legend"><span><i style="background:#3f8f6b"></i>성공</span><span><i style="background:#cc5a5a"></i>실패</span></div></div>' + chart() + chart(true) +
          '<p class="muted small" style="margin-top:6px">12월 1일 운영 상점으로 바꾼 뒤 실패가 급증했습니다. <span class="only-pc-i">막대에 마우스를 올리면 건수가 보입니다.</span><span class="only-m-i">막대를 누르면 건수가 보입니다.</span></p><div class="chart-tip" id="chartTip" role="status" aria-live="polite"></div></section>' +
        '<section class="card"><div class="card-head"><h2>지금 처리할 일</h2></div>' +
          '<p class="small muted" style="margin-bottom:6px">상단 탭의 빨간 숫자 = 결제 기록: 이용권 미반영 · 회원 이용권: 환불 요청 대기 · 갱신 결제: 오늘 갱신 대상</p>' +
          (todos.length ? todos.map(function (t) { return '<div class="list-item"><span><span class="badge ' + t[0] + '"><span class="dot"></span></span> ' + esc(t[1]) + '</span><a class="btn btn-ghost btn-sm" href="' + t[2] + '">' + t[3] + '</a></div>'; }).join('') : empty('처리할 일이 없습니다', '모든 결제 결과가 이용권에 반영됐습니다.')) +
        '</section>' +
      '</div>';
  }
  // 터치 환경: SVG <title> 은 탭으로 안 뜨므로 막대를 누르면 직접 툴팁을 띄운다
  pAdminHome.bind = function () {
    var tipEl = $('#chartTip');
    function show(g) {
      $$('.bar.sel').forEach(function (x) { x.classList.remove('sel'); });
      g.classList.add('sel');
      var r = g.getBoundingClientRect(), host = tipEl.parentNode.getBoundingClientRect();
      tipEl.textContent = g.dataset.tip;
      tipEl.style.display = 'block';
      var left = r.left + r.width / 2 - host.left - tipEl.offsetWidth / 2;
      tipEl.style.left = Math.max(4, Math.min(left, host.width - tipEl.offsetWidth - 4)) + 'px';
      tipEl.style.top = Math.max(4, r.top - host.top - tipEl.offsetHeight + 18) + 'px';
    }
    $$('.bar').forEach(function (g) {
      g.addEventListener('click', function () { show(g); });
      g.addEventListener('focus', function () { show(g); });
    });
  };
  function kpi(l, v, s, cls) { return '<div class="card kpi"><div class="label">' + l + '</div><div class="value ' + cls + '">' + v + '</div><div class="sub">' + s + '</div></div>'; }

  // ---------- admin: diagnosis ----------
  function pDiagnosis() {
    var c = { todo: 0, checking: 0, found: 0, fixed: 0, ok: 0 };
    S.diagnosis.forEach(function (d) { c[d.status]++; });
    c.ok += c.fixed;
    var n = S.diagnosis.length;
    var badAreas = S.diagnosis.filter(function (d) { return d.status === 'found'; }).map(function (d) { return d.area; });
    function node(t, s, areas) { var bad = areas.some(function (a) { return badAreas.indexOf(a) >= 0; }); return '<div class="node ' + (bad ? 'bad' : '') + '"><b>' + t + '</b><span class="muted">' + s + '</span>' + (bad ? '<div><span class="badge bad" style="margin-top:4px">문제 발견</span></div>' : '') + '</div>'; }
    var arrow = '<div class="arrow">' + ICON.arrow + '</div>';
    return '' +
      '<div class="page-head"><div><h1>원인 진단</h1><p class="muted">테스트 상점에서는 되던 정기결제가 운영 상점에서 막히는 이유를 하나씩 확인합니다. 상태와 메모는 바로 저장됩니다.</p></div></div>' +
      '<section class="card"><div class="spread"><h2>진행 상황</h2><span class="muted small">' + (c.found + c.ok) + ' / ' + n + ' 항목 결론</span></div>' +
        '<div class="progress" style="margin:10px 0 8px"><span style="width:' + (c.found / n * 100) + '%;background:#cc5a5a"></span><span style="width:' + (c.ok / n * 100) + '%;background:#3f8f6b"></span><span style="width:' + (c.checking / n * 100) + '%;background:#e0a540"></span></div>' +
        '<div class="legend"><span><i style="background:#cc5a5a"></i>원인 발견 ' + c.found + '</span><span><i style="background:#3f8f6b"></i>정상·수정 적용 ' + c.ok + '</span><span><i style="background:#e0a540"></i>점검 중 ' + c.checking + '</span><span><i style="background:#e6ebf0"></i>확인 필요 ' + c.todo + '</span></div></section>' +
      fixPanel() +
      '<section class="card" style="margin-top:16px"><div class="card-head"><h2>결제 흐름 구성도</h2><span class="muted small">원인 발견 항목이 있는 구간은 붉게 표시</span></div>' +
        '<div class="flow">' +
          node('회원 브라우저', '플랜 선택 · 카드 입력', ['이용권 규칙']) + arrow +
          node('Workers 서버', '서명 생성 · 요청', ['설정값', '요청 형식', '네트워크']) + arrow +
          node('나이스페이 운영 상점', '카드 등록 · 승인', ['상점 계약']) + arrow +
          node('결과 통보', 'Workers 수신', ['결과 통보', '응답 처리']) + arrow +
          node('Supabase', '이용권 저장', ['DB 반영']) +
        '</div></section>' +
      '<section class="card flush" style="margin-top:16px"><div class="card-head"><h2>테스트 / 운영 설정 비교</h2><span class="muted small">값은 일부 가려서 표시</span></div>' +
        '<table class="table rwd"><thead><tr><th>항목</th><th>테스트 상점</th><th>운영 상점</th><th>판정</th></tr></thead><tbody>' +
        S.configCompare.map(function (r) {
          var fixed = r.fix && S.fix[r.fix];
          var live = fixed ? r.liveFixed : r.live;
          var v = fixed ? '<span class="badge ok">수정 적용</span> <span class="small muted">' + esc(r.memo) + ' → 교체함</span>'
            : r.verdict === 'diff' ? '<span class="badge ok">구분 정상</span> <span class="small muted">테스트·운영 값이 서로 다름</span>'
            : r.verdict === 'same' ? '<span class="badge ok">일치</span> <span class="small muted">두 상점이 같아야 정상</span>'
            : '<span class="badge bad">확인 필요</span> <span class="small" style="color:var(--c-bad)">' + esc(r.memo) + '</span>';
          return '<tr><td class="lead" data-label="항목">' + esc(r.key) + '</td><td data-label="테스트" class="mono">' + esc(r.test) + '</td><td data-label="운영" class="mono">' + esc(live) + '</td><td data-label="판정">' + v + '</td></tr>';
        }).join('') + '</tbody></table></section>' +
      '<section class="card" style="margin-top:16px"><div class="card-head"><h2>점검 항목</h2><div class="filters" id="dFilter"><span class="seg">' +
        ['all:전체', 'found:원인 발견', 'fixed:수정 적용', 'checking:점검 중', 'todo:확인 필요', 'ok:정상'].map(function (s, i) { var p = s.split(':'); return '<button type="button" data-f="' + p[0] + '" class="' + (i === 0 ? 'on' : '') + '">' + p[1] + '</button>'; }).join('') +
        '</span></div></div><div id="dList">' + diagList('all') + '</div></section>';
  }
  function diagList(f) {
    var list = S.diagnosis.filter(function (d) { return f === 'all' || d.status === f; });
    if (!list.length) return empty('해당 상태의 항목이 없습니다', '다른 상태를 선택해 보세요.');
    // 휴대폰: '원인 발견'만 펼치고 나머지는 접는다 (사용자가 연 항목은 기억)
    var mobile = window.matchMedia('(max-width: 640px)').matches;
    return list.map(function (d) {
      var open = !mobile || d.status === 'found' || diagOpen[d.id];
      var ctl = d.fix
        ? '<span class="row small"><span class="muted">수정</span><span class="seg" aria-label="수정 적용 전/후"><button type="button" data-fx="' + d.fix + '" data-on="0" class="' + (S.fix[d.fix] ? '' : 'on') + '">적용 전</button><button type="button" data-fx="' + d.fix + '" data-on="1" class="' + (S.fix[d.fix] ? 'on' : '') + '">적용 후</button></span></span>'
        : '<span class="seg only-pc-i" aria-label="상태 변경">' + Object.keys(DIAG).filter(function (k) { return k !== 'fixed'; }).map(function (k) { return '<button type="button" data-st="' + k + '" class="' + (d.status === k ? 'on' : '') + '">' + DIAG[k][0] + '</button>'; }).join('') + '</span>' +
          '<label class="only-m-i diag-sel"><span class="muted small">상태</span><select data-stsel aria-label="상태 변경">' + Object.keys(DIAG).filter(function (k) { return k !== 'fixed'; }).map(function (k) { return '<option value="' + k + '"' + (d.status === k ? ' selected' : '') + '>' + DIAG[k][0] + '</option>'; }).join('') + '</select></label>';
      return '<details class="diag ' + d.status + '" data-id="' + d.id + '"' + (open ? ' open' : '') + '>' +
        '<summary><span class="row"><span class="badge">' + esc(d.area) + '</span>' + badge(DIAG, d.status) + '</span><h3>' + esc(d.title) + '</h3></summary>' +
        '<div class="diag-ctl">' + ctl + '</div>' +
        '<p class="how"><b>확인 방법</b> · ' + esc(d.how) + '</p>' +
        '<textarea data-note placeholder="' + esc(d.ph || '확인 결과를 메모하세요') + '">' + esc(d.note) + '</textarea>' +
        '<div class="spread" style="margin-top:6px">' + (d.link ? '<a class="small" href="' + d.link + '">관련 결제 기록 보기 →</a>' : '<span></span>') + '<button type="button" class="btn btn-ghost btn-sm" data-savenote>메모 저장</button></div>' +
        '</details>';
    }).join('');
  }
  var diagOpen = {};
  function fixPanel() {
    function row(k) {
      var f = FIX[k], on = S.fix[k], since = S.fix[k + 'At'];
      var verify;
      if (k === 'sign') {
        var before = S.events.filter(function (e) { return e.type === 'billkey' && e.env === 'live' && e.result === 'fail'; }).length;
        var after = on ? S.events.filter(function (e) { return e.type === 'billkey' && e.env === 'live' && e.at >= since; }) : [];
        var aOk = after.filter(function (e) { return e.result === 'success'; }).length;
        verify = on
          ? (after.length ? '수정 후 운영 카드 등록 ' + after.length + '건 중 성공 ' + aOk + '건' : '수정 후 아직 카드 등록 시도가 없습니다') + ' · <a href="#/me/subscribe?role=member&member=m01">김하늘로 검증하기 →</a>'
          : '운영 카드 등록 실패 ' + before + '건 (서명 검증 실패) · <a href="#/me/subscribe?role=member&member=m01">김하늘로 재현하기 →</a>';
      } else {
        var ua = unapplied().length;
        var pays = on ? S.events.filter(function (e) { return isPayment(e) && e.result === 'success' && e.at >= since; }) : [];
        verify = on
          ? (pays.length ? '수정 후 승인 ' + pays.length + '건 중 이용권 반영 ' + pays.filter(function (e) { return e.applied; }).length + '건' : '수정 후 새 승인 없음') + (ua ? ' · 수정 전 미반영 ' + ua + '건 남음 <a href="#/admin/events?applied=no">재처리 →</a>' : ' · 미반영 0건')
          : '승인됐지만 이용권이 안 열린 ' + ua + '건 · 수정 전에는 재처리해도 같은 권한 오류가 납니다';
      }
      return '<div class="fixrow ' + (on ? 'on' : '') + '"><div class="fx-main"><div class="row"><b>' + f.title + '</b>' + fixState(k) + '</div>' +
        '<p class="small muted">' + f.what + '</p><p class="small"><span class="muted">' + (on ? '수정 후' : '수정 전') + ' 증상 ·</span> ' + (on ? f.after : f.before) + '</p><p class="small fx-verify">' + verify + '</p></div>' +
        '<span class="seg" aria-label="수정 적용 전/후"><button type="button" data-fx="' + k + '" data-on="0" class="' + (on ? '' : 'on') + '">적용 전</button><button type="button" data-fx="' + k + '" data-on="1" class="' + (on ? 'on' : '') + '">적용 후</button></span></div>';
    }
    return '<section class="card" id="fix" style="margin-top:16px"><div class="card-head"><h2>수정 적용 전/후 · 검증</h2><span class="muted small">진단 → 수정 → 검증 순서로 시연합니다. 바꾸면 회원 화면 결과도 달라집니다.</span></div>' + row('sign') + row('rls') + '</section>';
  }
  function bindFix(root) {
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-fx]'); if (!b) return;
      var k = b.dataset.fx, on = b.dataset.on === '1';
      if (S.fix[k] === on) return;
      setFix(k, on); save();
      toast(FIX[k].title + ' — ' + (on ? '수정 후 상태로 바꿨습니다' : '수정 전 상태로 되돌렸습니다'));
      render();
    });
  }
  pDiagnosis.bind = function (r) {
    bindFix($('#fix'));
    bindFix($('#dList'));
    if (r.q.at === 'fix') setTimeout(function () { var f = $('#fix'); if (f) f.scrollIntoView(); }, 30);
    var filter = 'all';
    $('#dFilter').addEventListener('click', function (e) {
      var b = e.target.closest('[data-f]'); if (!b) return;
      filter = b.dataset.f;
      $$('#dFilter [data-f]').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('#dList').innerHTML = diagList(filter);
    });
    $('#dList').addEventListener('click', function (e) {
      var art = e.target.closest('.diag'); if (!art) return;
      var d = S.diagnosis.find(function (x) { return x.id === art.dataset.id; });
      var st = e.target.closest('[data-st]');
      if (st) { d.note = $('[data-note]', art).value; d.status = st.dataset.st; save(); toast('“' + DIAG[d.status][0] + '”(으)로 바꿨습니다'); render(); return; }
      if (e.target.closest('[data-savenote]')) { d.note = $('[data-note]', art).value; save(); toast('메모를 저장했습니다'); }
    });
    $('#dList').addEventListener('change', function (e) {
      if (!e.target.matches('[data-stsel]')) return;
      var art = e.target.closest('.diag');
      var d = S.diagnosis.find(function (x) { return x.id === art.dataset.id; });
      d.note = $('[data-note]', art).value; d.status = e.target.value; diagOpen[d.id] = true; save();
      toast('“' + DIAG[d.status][0] + '”(으)로 바꿨습니다'); render();
    });
    $('#dList').addEventListener('toggle', function (e) {
      if (e.target.matches && e.target.matches('details.diag')) diagOpen[e.target.dataset.id] = e.target.open;
    }, true);
  };

  // ---------- admin: events ----------
  var EV_FILTERS = [
    ['type', '유형', [['', '전체 유형']].concat(Object.keys(TYPE).map(function (k) { return [k, TYPE[k]]; }))],
    ['result', '결과', [['', '전체 결과'], ['success', '성공'], ['fail', '실패']]],
    ['applied', '반영', [['', '반영 전체'], ['no', '미반영만'], ['yes', '반영됨']]],
    ['env', '상점', [['', '테스트+운영'], ['live', '운영 상점'], ['test', '테스트 상점']]]
  ];
  function pEvents(r) {
    var q = r.q;
    var list = S.events.filter(function (e) {
      if (q.type && e.type !== q.type) return false;
      if (q.result && e.result !== q.result) return false;
      if (q.env && e.env !== q.env) return false;
      if (q.applied === 'no' && !(e.result === 'success' && !e.applied)) return false;
      if (q.applied === 'yes' && !(e.result === 'success' && e.applied)) return false;
      return true;
    });
    var ua = unapplied();
    return '' +
      '<div class="page-head"><div><h1>결제 기록</h1><p class="muted">카드 등록·결제·갱신·취소·환불·해지 결과를 시간순으로 봅니다. “미반영”은 결제는 됐는데 회원 이용권에 안 들어간 건입니다(회원 화면에는 “결제 확인 중”으로 보임).</p>' +
        '<p class="muted small" style="margin-top:6px"><b>결제 취소</b> = 승인 당일(정산 전) 승인 자체를 없앰 · <b>환불</b> = 이용 중 결제를 돌려줌 · <b>자동결제 해지</b> = 다음 결제부터 안 함</p></div></div>' +
      (ua.length ? '<div class="card alert" style="margin-bottom:16px"><div class="spread"><div><b>이용권 미반영 ' + ua.length + '건</b><p class="muted small">원인: 결과 통보 처리 시 Supabase 쓰기 권한 거부(원인 진단 7번). ' + (S.fix.rls ? '권한을 수정했으니 재처리하면 이용권이 열립니다.' : '<a href="#/admin/diagnosis?at=fix">권한 수정을 먼저 적용</a>해야 재처리할 수 있습니다.') + '</p></div><button type="button" class="btn" id="bulkRe"' + (S.fix.rls ? '' : ' disabled title="Supabase 권한 수정 적용 후 가능"') + '>' + ICON.redo + ' 미반영 일괄 재처리</button></div></div>' : '') +
      '<section class="card flush"><div class="card-head"><div class="filters" id="evFilters">' +
        EV_FILTERS.map(function (f) { return '<select data-k="' + f[0] + '" aria-label="' + f[1] + '">' + f[2].map(function (o) { return '<option value="' + o[0] + '"' + ((q[f[0]] || '') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }).join('') +
        '</div><span class="muted small">' + list.length + '건</span></div>' +
        (list.length ? '<table class="table ev-table only-pc" style="margin-top:12px"><thead><tr><th>시각</th><th>유형</th><th>회원</th><th class="r">금액</th><th>결과</th><th>사유</th><th>상점</th><th>이용권</th></tr></thead><tbody>' +
          list.map(function (e) {
            var m = member(e.memberId);
            return '<tr class="click" data-href="#/admin/event/' + e.id + '"><td class="lead num nw" data-label="시각">' + esc(e.at) + '</td><td class="nw" data-label="유형">' + TYPE[e.type] + '</td><td class="nw" data-label="회원">' + esc(m.name) + '</td><td class="r num nw" data-label="금액">' + (e.amount ? (e.type === 'void' || e.type === 'refund' ? '−' : '') + won(e.amount) : '-') + '</td><td class="nw" data-label="결과">' + resultBadge(e) + '</td><td data-label="사유" class="small ellip" title="' + esc(e.reason) + '"><span>' + esc(e.reason) + '</span></td><td class="nw" data-label="상점">' + envBadge(e) + '</td><td class="ev-fxcol" data-label="이용권">' + appliedBadge(e) + (effectText(e) ? '<div class="small muted" style="margin-top:3px">' + esc(effectText(e)) + '</div>' : '') + '</td></tr>';
          }).join('') + '</tbody></table>' +
          '<div class="ev-list only-m">' + list.map(function (e) {
            var m = member(e.memberId);
            return '<a class="ev-item" href="#/admin/event/' + e.id + '"><div class="ev-l1"><span class="num">' + esc(e.at.slice(5)) + '</span> · <b>' + TYPE[e.type] + '</b> · ' + esc(m.name) + '<span class="ev-amt num">' + (e.amount ? (e.type === 'void' || e.type === 'refund' ? '−' : '') + won(e.amount) : '') + '</span></div>' +
              '<div class="ev-l2">' + resultBadge(e) + (e.result === 'success' ? appliedBadge(e) : '') + '<span class="small muted ev-fx">' + esc(e.result === 'fail' ? e.reason : effectText(e)) + '</span></div></a>';
          }).join('') + '</div>'
          : empty('조건에 맞는 기록이 없습니다', '필터를 바꾸거나 초기화해 보세요.')) +
      '</section>';
  }
  pEvents.bind = function (r) {
    $('#evFilters').addEventListener('change', function () {
      var p = $$('#evFilters select').filter(function (s) { return s.value; }).map(function (s) { return s.dataset.k + '=' + s.value; });
      go('#/admin/events' + (p.length ? '?' + p.join('&') : ''));
    });
    var b = $('#bulkRe');
    if (b) b.addEventListener('click', function () {
      var list = unapplied();
      list.slice().reverse().forEach(applyEvent);
      save(); toast(list.length + '건을 재처리해 이용권을 열었습니다'); render();
    });
  };

  // 나이스페이 응답·결과 통보 필드명 그대로 + 한글 설명 (값은 가상)
  function iso(at) { return '"' + at.replace(' ', 'T') + ':00.000+0900"'; }
  function q(v) { return '"' + v + '"'; }
  function orderOf(ev) { if (ev.orderId) return ev.orderId; if (ev.refOf && eventById(ev.refOf)) return orderOf(eventById(ev.refOf)); return 'ORD-' + ev.id.slice(3); }
  function payloadOf(e, m) {
    var ok = e.result === 'success';
    var sign = e.reason.indexOf('서명') >= 0;
    var p = plan(m.plan);
    var last4 = e.last4 || (m.card && m.card.last4) || '0000';
    var cardName = m.card ? m.card.issuer : '가상카드 C';
    var rc = [ok ? q('0000') : q(sign ? 'F100' : 'F311'), ok ? '결과 코드 · 0000 = 성공' : '결과 코드 · 0000 외 = 실패 (가상 코드)'];
    var rm = [q(ok ? '정상 처리되었습니다.' : sign ? '서명 검증에 실패했습니다.' : '카드 한도가 초과되었습니다.'), '결과 메시지'];
    if (e.type === 'billkey') return { src: 'POST /v1/subscribe/regist 응답 · 카드 등록(결제 키 발급)', rows: [
      ['resultCode'].concat(rc), ['resultMsg'].concat(rm),
      ['tid', ok ? q(e.tid) : 'null', '거래 번호'],
      ['orderId', q(orderOf(e)), '우리 주문 번호'],
      ['bid', ok ? q(m.card ? m.card.bid.replace('BK', 'BIKY') : 'BIKY••••') : 'null', '결제 키 (정기결제에 사용 · 가림)'],
      ['authDate', ok ? iso(e.at) : 'null', '등록 시각'],
      ['cardCode', q('0' + ((last4.charCodeAt(0) % 8) + 1)), '카드사 코드'],
      ['cardName', q(cardName), '카드사 이름']
    ] };
    if (e.type === 'approve' || e.type === 'renew') return { src: 'POST /v1/subscribe/{bid}/payments 응답 + 결과 통보(웹훅) · ' + TYPE[e.type], rows: [
      ['resultCode'].concat(rc), ['resultMsg'].concat(rm),
      ['tid', ok ? q(e.tid) : 'null', '거래 번호'],
      ['orderId', q(orderOf(e)), '우리 주문 번호 · 중복 확인 기준'],
      ['status', q(ok ? (e.voided ? 'cancelled' : 'paid') : 'failed'), ok ? (e.voided ? '이후 취소됨' : '결제 완료') : '결제 실패'],
      [ok ? 'paidAt' : 'failedAt', iso(e.at), ok ? '승인 시각' : '실패 시각'],
      ['payMethod', q('card'), '결제 수단'],
      ['amount', String(e.amount), '결제 금액(원)'],
      ['goodsName', q(p ? p.name : '이용권'), '상품명'],
      ['currency', q('KRW'), '통화'],
      ['mallUserId', q(m.userId), '우리 회원 ID → 이용권 연결 키'],
      ['signature', q('9f2c••••(가림)'), '위·변조 확인용 서명'],
      ['card', '{', '카드 정보', 0],
      ['cardCode', q('0' + ((last4.charCodeAt(0) % 8) + 1)), '카드사 코드', 1],
      ['cardName', q(cardName), '카드사 이름', 1],
      ['cardNum', q('5361••******' + last4), '카드 번호 (가림)', 1],
      ['cardQuota', '0', '할부 개월 · 0 = 일시불', 1],
      ['', '}', '', 0]
    ] };
    if (e.type === 'void' || e.type === 'refund') {
      var orig = eventById(e.refOf) || e;
      var ctid = e.tid + '-C1';
      return { src: 'POST /v1/payments/{tid}/cancel 응답 · ' + (e.type === 'void' ? '결제 취소(승인 당일 전액)' : '환불(취소 API로 처리)'), rows: [
        ['resultCode', q('0000'), '결과 코드 · 0000 = 성공'], ['resultMsg', q('정상 처리되었습니다.'), '결과 메시지'],
        ['tid', q(e.tid), '원래 결제 거래 번호'],
        ['cancelledTid', q(ctid), '취소 거래 번호'],
        ['orderId', q(orderOf(e)), '원래 주문 번호'],
        ['status', q('cancelled'), '전액 취소됨'],
        ['amount', String(orig.amount), '원래 결제 금액'],
        ['balanceAmt', '0', '취소 후 남은 금액'],
        ['cancelledAt', iso(e.at), '취소 시각'],
        ['cancels', '[{', '취소 내역', 0],
        ['tid', q(ctid), '', 1], ['amount', String(e.amount), '취소 금액', 1], ['reason', q(e.reason), '취소 사유 (우리가 보낸 값)', 1],
        ['', '}]', '', 0]
      ] };
    }
    return { src: '우리 서버 내부 기록 · 결제 대행사와 통신 없음', rows: [
      ['event', q(e.type), TYPE[e.type]],
      ['mallUserId', q(m.userId), '회원 ID'],
      ['autoRenew', String(e.type === 'resume'), '자동결제 여부'],
      ['accessUntil', m.nextBillingAt || m.endedAt ? q(m.nextBillingAt || m.endedAt) : 'null', '이용 가능 마지막 날'],
      ['recordedAt', iso(e.at), '기록 시각']
    ] };
  }
  function renderPayload(rows) {
    var html = '<div class="code payload"><div class="pl"><code>{</code></div>';
    rows.forEach(function (r, i) {
      var v = r[1], d = (r[3] || 0) + 1;
      var next = rows[i + 1];
      var opening = v === '{' || v === '[{';
      var comma = opening || !next || /^[}\]]/.test(next[1]) ? '' : ',';
      html += '<div class="pl" style="padding-left:' + (d * 14) + 'px"><code>' + (r[0] ? '<span class="pk">"' + esc(r[0]) + '"</span>: ' : '') + '<span class="pv">' + esc(v) + '</span>' + comma + '</code>' + (r[2] ? '<span class="pl-note">' + esc(r[2]) + '</span>' : '') + '</div>';
    });
    return html + '<div class="pl"><code>}</code></div></div>';
  }

  function pEvent(r) {
    var e = eventById(r.parts[2]);
    if (!e) return '<a class="crumb" href="#/admin/events">← 결제 기록</a><div class="card">' + empty('기록을 찾을 수 없습니다', '데모를 초기화했다면 목록에서 다시 선택해 주세요.') + '</div>';
    var m = member(e.memberId);
    var steps = [['결과 수신', true], ['서명 확인', e.result === 'success' || e.reason.indexOf('서명') < 0], ['이용권 저장', e.result !== 'success' || e.applied]];
    var pl = payloadOf(e, m);
    return '<a class="crumb" href="#/admin/events">← 결제 기록</a>' +
      '<div class="page-head"><div><h1>' + TYPE[e.type] + ' · ' + esc(m.name) + '</h1><p class="muted num">' + esc(e.at) + ' · ' + e.id + '</p></div><div class="row">' + resultBadge(e) + envBadge(e) + appliedBadge(e) + '</div></div>' +
      '<div class="grid g-side top"><section class="card"><div class="card-head" style="margin-bottom:6px"><h2>받은 내용</h2><span class="muted small">가상 값 · 민감값 가림</span></div><p class="mono small muted" style="margin-bottom:10px">' + esc(pl.src) + '</p>' + renderPayload(pl.rows) + '<p class="small muted" style="margin-top:8px">왼쪽은 결제 대행사 응답 필드 그대로, 오른쪽 회색 글씨는 한글 설명입니다.</p></section>' +
      '<section class="stack"><div class="card"><h2 style="margin-bottom:12px">처리 단계</h2><ul class="timeline">' +
        steps.map(function (s) { return '<li class="' + (s[1] ? '' : 'fail') + '">' + s[0] + ' — ' + (s[1] ? '<span style="color:var(--c-ok)">완료</span>' : '<span style="color:var(--c-bad)">실패</span>') + '</li>'; }).join('') +
        '</ul>' + (e.note && (!e.applied || e.dup) ? '<div class="callout bad small">' + esc(e.note) + '</div>' : '') +
        (e.result === 'success' && !e.applied ? '<button type="button" class="btn btn-block" style="margin-top:12px" id="reOne"' + (S.fix.rls ? '' : ' disabled') + '>' + ICON.redo + ' 이용권에 다시 반영</button>' + (S.fix.rls ? '' : '<p class="small muted" style="margin-top:6px">Supabase 권한 수정을 <a href="#/admin/diagnosis?at=fix">먼저 적용</a>해야 재처리할 수 있습니다.</p>') : '') +
        (e.refunded ? '<div class="callout small" style="margin-top:8px">이 결제는 환불 처리됐습니다.</div>' : '') +
        (e.voided ? '<div class="callout small" style="margin-top:8px">이 결제는 결제 취소됐습니다' + (e.dup ? ' (중복 승인분).' : '.') + '</div>' : '') +
      '</div><div class="card"><h2 style="margin-bottom:10px">회원</h2><dl class="kv"><dt>이름</dt><dd>' + esc(m.name) + ' <span class="muted mono">' + m.userId + '</span></dd><dt>이번 처리 영향</dt><dd>' + esc(effectText(e) || '-') + '</dd><dt>현재 이용권</dt><dd>' + badge(STATUS, m.status) + '</dd><dt>다음 결제일</dt><dd>' + md(m.nextBillingAt) + '</dd></dl><a class="btn btn-ghost btn-sm" style="margin-top:12px" href="#/admin/member/' + m.id + '">회원 이용권 보기 →</a></div></section></div>';
  }
  pEvent.bind = function (r) {
    var b = $('#reOne');
    if (b) b.addEventListener('click', function () { var e = eventById(r.parts[2]); applyEvent(e); save(); toast(member(e.memberId).name + ' 회원 이용권을 열었습니다'); render(); });
  };

  // ---------- admin: members ----------
  var memberFilter = { q: '', st: '' };
  function pMembers() {
    return '<div class="page-head"><div><h1>회원 이용권</h1><p class="muted">결제 결과가 회원별 이용 상태·다음 결제일에 맞게 들어갔는지 확인합니다.</p></div></div>' +
      '<section class="card flush"><div class="card-head"><div class="filters"><input type="text" id="mq" placeholder="이름 또는 회원 ID 검색" style="width:220px" value="' + esc(memberFilter.q) + '">' +
      '<span class="seg" id="mst">' + [['', '전체']].concat(Object.keys(STATUS).map(function (k) { return [k, STATUS[k][0]]; })).map(function (o) { return '<button type="button" data-st="' + o[0] + '" class="' + (memberFilter.st === o[0] ? 'on' : '') + '">' + o[1] + '</button>'; }).join('') + '</span></div></div>' +
      '<div id="mList" style="margin-top:12px">' + memberTable() + '</div></section>';
  }
  function memberTable() {
    var q = memberFilter.q.toLowerCase();
    var list = S.members.filter(function (m) { return (!memberFilter.st || m.status === memberFilter.st) && (!q || m.name.toLowerCase().indexOf(q) >= 0 || m.userId.indexOf(q) >= 0); });
    if (!list.length) return empty('조건에 맞는 회원이 없습니다', '검색어나 상태를 바꿔 보세요.');
    return '<table class="table rwd"><thead><tr><th>회원</th><th>플랜</th><th>이용권</th><th>자동결제</th><th>다음 결제일</th><th>카드</th><th>알림</th></tr></thead><tbody>' +
      list.map(function (m) {
        var p = plan(m.plan);
        var flags = [];
        if (m.refundRequest && m.refundRequest.status === 'requested') flags.push('<span class="badge warn">환불 요청</span>');
        if (memberEvents(m.id).some(function (e) { return e.result === 'success' && !e.applied; })) flags.push('<span class="badge bad">미반영</span>');
        return '<tr class="click" data-href="#/admin/member/' + m.id + '"><td class="lead" data-label="회원">' + esc(m.name) + ' <span class="muted mono" style="font-weight:400">' + m.userId + '</span></td><td data-label="플랜">' + (p ? p.name : '-') + '</td><td data-label="이용권">' + badge(STATUS, m.status) + '</td><td data-label="자동결제">' + (m.autoRenew ? '켜짐' : '<span class="muted">꺼짐</span>') + '</td><td data-label="다음 결제일" class="num">' + md(m.nextBillingAt) + '</td><td data-label="카드" class="mono">' + (m.card ? '****' + m.card.last4 : '-') + '</td><td data-label="알림">' + (flags.join(' ') || '<span class="muted small">-</span>') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  pMembers.bind = function () {
    $('#mq').addEventListener('input', function (e) { memberFilter.q = e.target.value; $('#mList').innerHTML = memberTable(); });
    $('#mst').addEventListener('click', function (e) {
      var b = e.target.closest('[data-st]'); if (!b) return;
      memberFilter.st = b.dataset.st;
      $$('#mst button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('#mList').innerHTML = memberTable();
    });
  };

  function pMember(r) {
    var m = member(r.parts[2]);
    if (!m) return '<a class="crumb" href="#/admin/members">← 회원 이용권</a><div class="card">' + empty('회원을 찾을 수 없습니다', '') + '</div>';
    var p = plan(m.plan);
    var evs = memberEvents(m.id);
    var lp = lastPaid(m);
    var rr = m.refundRequest && m.refundRequest.status === 'requested' ? m.refundRequest : null;
    var canRenew = (m.status === 'active' || m.status === 'past_due') && m.card;
    return '<a class="crumb" href="#/admin/members">← 회원 이용권</a>' +
      '<div class="page-head"><div><h1>' + esc(m.name) + ' <span class="muted mono" style="font-size:14px;font-weight:400">' + m.userId + '</span></h1></div>' + badge(STATUS, m.status) + '</div>' +
      (rr ? '<div class="card alert" style="margin-bottom:16px"><div class="spread"><div><b>회원이 보낸 환불 요청</b> <span class="muted small">' + esc(rr.at) + '</span><p>“' + esc(rr.reason) + '”</p>' + (lp ? '<p class="muted small">대상 결제: ' + md(lp.at) + ' ' + won(lp.amount) + ' · 승인하면 이용권이 즉시 종료되고 회원에게 결과가 보입니다.</p>' : '') + '</div><div class="row"><button type="button" class="btn btn-ghost" data-act="reject">요청 반려</button><button type="button" class="btn btn-danger" data-act="approveRefund"' + (lp ? '' : ' disabled') + '>요청 승인 · 환불</button></div></div></div>' : '') +
      '<div class="grid g-side"><section class="stack"><div class="card"><h2 style="margin-bottom:12px">이용권</h2><dl class="kv">' +
        '<dt>플랜</dt><dd>' + (p ? p.name + ' · ' + won(p.price) : '-') + '</dd><dt>상태</dt><dd>' + badge(STATUS, m.status) + '</dd><dt>시작일</dt><dd>' + md(m.startedAt) + '</dd>' +
        '<dt>다음 결제일</dt><dd>' + md(m.nextBillingAt) + (m.status === 'canceling' ? ' <span class="muted small">(이날 이용 종료)</span>' : '') + '</dd><dt>자동결제</dt><dd>' + (m.autoRenew ? '켜짐' : '꺼짐') + '</dd>' +
        (m.failCount ? '<dt>연속 실패</dt><dd style="color:var(--c-bad)">' + m.failCount + '회 (3회면 이용 종료)</dd>' : '') + (m.endedAt ? '<dt>종료일</dt><dd>' + md(m.endedAt) + '</dd>' : '') +
      '</dl></div>' +
      '<div class="card"><h2 style="margin-bottom:12px">결제 이력</h2>' + (evs.length ? '<ul class="timeline">' + evs.map(function (e) {
        return '<li class="' + (e.result === 'fail' ? 'fail' : '') + '"><a href="#/admin/event/' + e.id + '"><b>' + TYPE[e.type] + '</b></a> ' + (e.amount ? won(e.amount) + ' ' : '') + resultBadge(e) + (e.result === 'success' && !e.applied ? ' <span class="badge warn">미반영</span>' : '') + (e.refunded ? ' <span class="badge">환불됨</span>' : '') + (e.voided ? ' <span class="badge">취소됨</span>' : '') + '<div class="muted small num">' + esc(e.at) + ' · ' + esc(e.reason) + (effectText(e) ? ' → ' + esc(effectText(e)) : '') + '</div></li>';
      }).join('') + '</ul>' : empty('결제 이력이 없습니다', '회원이 카드를 등록하면 여기에 쌓입니다.')) + '</div></section>' +
      '<section class="stack"><div class="card"><h2 style="margin-bottom:12px">등록 카드</h2>' + (m.card ? '<div class="card-visual"><div class="issuer">' + esc(m.card.issuer) + '</div><div style="margin-top:14px">**** **** **** ' + m.card.last4 + '</div><div class="issuer" style="margin-top:8px">결제 키 ' + esc(m.card.bid) + '</div></div>' +
        '<div class="field" style="margin-top:12px"><label for="flag">시연용 카드 상태</label><select id="flag"><option value="ok"' + (m.card.flag === 'ok' ? ' selected' : '') + '>정상 — 갱신 성공</option><option value="limit"' + (m.card.flag === 'limit' ? ' selected' : '') + '>한도 초과 — 갱신 실패</option></select><span class="hint">갱신 결제 결과를 시연하기 위한 설정입니다.</span></div>' : empty('등록된 카드가 없습니다', '')) + '</div>' +
      '<div class="card"><h2 style="margin-bottom:12px">운영자 조치</h2><div class="stack">' +
        '<button type="button" class="btn btn-ghost btn-block" data-act="renew"' + (canRenew ? '' : ' disabled') + '>' + ICON.play + ' 지금 갱신 결제 시도</button>' +
        '<button type="button" class="btn btn-ghost btn-block" data-act="cancel"' + (m.autoRenew && m.status !== 'ended' ? '' : ' disabled') + '>자동결제 해지 (다음 결제일까지 이용)</button>' +
        (voidable(m) && m.status !== 'ended' ? '<button type="button" class="btn btn-ghost btn-block" data-act="void">오늘 결제 승인 취소 (' + won(voidable(m).amount) + ')</button><p class="small muted" style="margin-top:4px">승인 당일에만 가능 · 승인 자체가 없어지고 이용권은 회수됩니다.</p>' : '') +
        (rr ? '<p class="small muted">환불은 위 <b>회원 환불 요청</b>에서 승인·반려합니다.</p>'
          : '<button type="button" class="btn btn-ghost btn-block txt-bad" data-act="refund"' + (lp && m.status !== 'ended' ? '' : ' disabled') + '>운영자 직권 환불 (요청 없이)</button><p class="small muted" style="margin-top:4px">회원 요청 없이 운영자가 판단해 환불합니다. 사유를 남겨야 합니다.</p>') +
      '</div></div></section></div>';
  }
  pMember.bind = function (r) {
    var m = member(r.parts[2]); if (!m) return;
    var f = $('#flag');
    if (f) f.addEventListener('change', function () { m.card.flag = f.value; save(); toast('카드 상태를 바꿨습니다'); });
    $('#app').onclick = function (e) {
      var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
      var a = b.dataset.act;
      if (a === 'renew') { var ev = renewOne(m); save(); toast(ev.result === 'success' ? '갱신 결제 성공 · 다음 결제일 ' + md(m.nextBillingAt) : '갱신 실패: ' + ev.reason, ev.result === 'success' ? 'ok' : 'bad'); render(); }
      if (a === 'cancel') modal({ title: '자동결제를 해지할까요?', body: m.name + ' 회원은 ' + md(m.nextBillingAt) + '까지 이용할 수 있고, 이후 결제되지 않습니다.', ok: '해지' }).then(function (y) { if (!y) return; applyEvent(addEvent({ type: 'cancel', memberId: m.id, amount: 0, result: 'success', reason: '운영자 해지 처리', env: 'live', tid: '-' })); save(); toast('자동결제를 해지했습니다'); render(); });
      if (a === 'approveRefund') {
        var lp = lastPaid(m);
        modal({ title: '회원 환불 요청을 승인할까요?', body: md(lp.at) + ' 결제한 ' + won(lp.amount) + '을 환불하고, 이용권은 오늘 바로 종료됩니다. 회원 화면에 “환불 완료”가 표시됩니다.', ok: '요청 승인 · 환불', danger: true }).then(function (y) {
          if (!y) return; refund(m, '회원 요청 환불: ' + m.refundRequest.reason); save(); toast(won(lp.amount) + ' 환불 완료 · 이용권 종료'); render();
        });
      }
      if (a === 'refund') {
        var lp2 = lastPaid(m);
        modal({ title: '운영자 직권 환불', body: md(lp2.at) + ' 결제한 ' + won(lp2.amount) + '을 회원 요청 없이 환불하고, 이용권을 오늘 종료합니다.', input: '환불 사유 (기록에 남음)', placeholder: '예: 서비스 장애로 이용하지 못한 기간 보상', ok: '직권 환불', danger: true }).then(function (v) {
          if (!v) return; refund(m, '운영자 직권 환불: ' + v); save(); toast(won(lp2.amount) + ' 직권 환불 완료 · 이용권 종료'); render();
        });
      }
      if (a === 'void') {
        var vp = voidable(m);
        modal({ title: '오늘 결제를 승인 취소할까요?', body: md(vp.at) + ' ' + won(vp.amount) + ' 승인을 취소합니다. 카드 청구 자체가 없어지고, 이 결제로 열린 이용권은 회수됩니다.', ok: '승인 취소', danger: true }).then(function (y) {
          if (!y) return; var ev = voidPay(m); save(); toast('결제 취소 완료 · ' + ev.effect); render();
        });
      }
      if (a === 'reject') modal({ title: '환불 요청 반려', input: '반려 사유 (회원에게 보임)', placeholder: '예: 이용 기록이 있어 환불 대상이 아닙니다' }).then(function (v) { if (!v) return; m.refundRequest.status = 'rejected'; m.refundRequest.answer = v; save(); toast('환불 요청을 반려했습니다'); render(); });
    };
  };

  // ---------- admin: renewals ----------
  function pRenewals() {
    var due = dueToday();
    var upcoming = S.members.filter(function (m) { return m.nextBillingAt && m.nextBillingAt > TODAY && m.nextBillingAt <= addDays(TODAY, 14); }).sort(function (a, b) { return a.nextBillingAt < b.nextBillingAt ? -1 : 1; });
    var lr = S.lastRun;
    return '<div class="page-head"><div><h1>갱신 결제</h1><p class="muted">Workers 예약 실행이 매일 08:00 에 결제일이 된 회원을 자동 결제합니다. 실패하면 다음 날 다시 시도하고, 3번 연속 실패하면 이용을 종료합니다.</p></div>' +
      '<button type="button" class="btn" id="runAll"' + (due.length ? '' : ' disabled') + '>' + ICON.play + ' 오늘 갱신 실행 (' + due.length + '명)</button></div>' +
      (lr ? '<div class="callout ' + (lr.fail ? '' : 'ok') + '" style="margin-bottom:16px">마지막 실행 ' + esc(lr.at) + ' — 성공 ' + lr.ok + '건 · 실패 ' + lr.fail + '건 · 이용 종료 ' + lr.end + '건. <a href="#/admin/events?type=renew">결제 기록 보기 →</a></div>' : '') +
      '<section class="card flush"><div class="card-head"><h2>오늘(' + md(TODAY) + ') 대상</h2></div>' +
      (due.length ? '<table class="table rwd" style="margin-top:12px"><thead><tr><th>회원</th><th>플랜</th><th class="r">금액</th><th>현재 상태</th><th>예상 결과</th></tr></thead><tbody>' + due.map(function (m) {
        var p = plan(m.plan);
        var guess = m.status === 'canceling' ? '<span class="badge info">결제 안 함 · 오늘 이용 종료</span>' : (m.card && m.card.flag === 'limit' ? '<span class="badge bad">한도 초과로 실패 예상</span>' : '<span class="badge ok">결제 예상</span>');
        return '<tr class="click" data-href="#/admin/member/' + m.id + '"><td class="lead" data-label="회원">' + esc(m.name) + '</td><td data-label="플랜">' + p.name + '</td><td class="r num" data-label="금액">' + (m.status === 'canceling' ? '-' : won(p.price)) + '</td><td data-label="현재 상태">' + badge(STATUS, m.status) + (m.failCount ? ' <span class="small muted">실패 ' + m.failCount + '회</span>' : '') + '</td><td data-label="예상 결과">' + guess + '</td></tr>';
      }).join('') + '</tbody></table>' : empty('오늘 갱신할 회원이 없습니다', '다음 결제일이 된 회원이 생기면 여기에 표시됩니다.')) + '</section>' +
      '<section class="card flush" style="margin-top:16px"><div class="card-head"><h2>앞으로 14일 — 결제·종료 예정</h2></div>' +
      (upcoming.length ? '<table class="table rwd" style="margin-top:12px"><thead><tr><th>날짜</th><th>회원</th><th>플랜</th><th>상태</th><th>이날 처리</th></tr></thead><tbody>' + upcoming.map(function (m) {
        var p = plan(m.plan);
        var what = m.status === 'canceling' || !m.autoRenew
          ? '<span class="badge info">결제 안 함 · ' + md(m.nextBillingAt) + ' 이용 종료</span>'
          : '<span class="badge ok">' + won(p.price) + ' 자동 결제</span>' + (m.card && m.card.flag === 'limit' ? ' <span class="small" style="color:var(--c-bad)">한도 초과 카드</span>' : '');
        return '<tr class="click" data-href="#/admin/member/' + m.id + '"><td class="lead num" data-label="날짜">' + md(m.nextBillingAt) + '</td><td data-label="회원">' + esc(m.name) + '</td><td data-label="플랜">' + p.name + '</td><td data-label="상태">' + badge(STATUS, m.status) + '</td><td data-label="이날 처리">' + what + '</td></tr>';
      }).join('') + '</tbody></table>' : empty('예정된 갱신이 없습니다', '')) +
      '<p class="small muted" style="padding:10px 16px 14px">해지 예약 회원은 갱신 대상에서 빠지고, 그날 결제 없이 이용만 끝납니다.</p></section>';
  }
  pRenewals.bind = function () {
    var b = $('#runAll');
    if (b) b.addEventListener('click', function () {
      var res = { ok: 0, fail: 0, end: 0 };
      dueToday().forEach(function (m) { var ev = renewOne(m); if (ev.type === 'expire' || m.status === 'ended') res.end++; else if (ev.result === 'success') res.ok++; else res.fail++; });
      res.at = stamp(); S.lastRun = res; save();
      toast('갱신 실행 완료 — 성공 ' + res.ok + ' · 실패 ' + res.fail + ' · 종료 ' + res.end, res.fail ? 'bad' : 'ok');
      render();
    });
  };

  // ---------- member ----------
  function me() { return member(S.memberId) || S.members[0]; }
  function meTabs(on) {
    return '<div class="tabbar">' + [['home', '내 이용권'], ['subscribe', '구독·카드'], ['history', '결제 내역']].map(function (t) { return '<a href="#/me/' + t[0] + '" class="' + (on === t[0] ? 'on' : '') + '">' + t[1] + '</a>'; }).join('') + '</div>';
  }
  function memberPicker() {
    return '<div class="field" style="margin-bottom:14px"><label for="who">체험할 회원 (시연용)</label><select id="who">' + S.members.map(function (m) { return '<option value="' + m.id + '"' + (m.id === S.memberId ? ' selected' : '') + '>' + esc(m.name) + ' — ' + stLabel(m.status) + '</option>'; }).join('') + '</select></div>';
  }
  function bindPicker() { var w = $('#who'); if (w) w.addEventListener('change', function () { S.memberId = w.value; sub = null; save(); var r = parse(); if (Object.keys(r.q).length) go('#' + r.path); else render(); }); }

  function pMeHome() {
    var m = me(), p = plan(m.plan);
    var lp = lastPaid(m);
    var rr = m.refundRequest;
    var hero;
    if (m.status === 'none' || (m.status === 'ended')) {
      hero = '<div class="plan-hero"><span class="badge">' + stLabel(m.status) + '</span><div class="big">' + (m.status === 'ended' ? '이용이 종료됐어요' : '아직 구독 중이 아니에요') + '</div><p class="muted">카드를 등록하면 지금 첫 결제가 되고 이용권이 바로 열려요. 이후 매달 같은 날 자동 결제됩니다.</p><a class="btn btn-block" style="margin-top:16px;background:#fff;color:#1f5f8b" href="#/me/subscribe">구독 시작하기</a></div>';
    } else {
      var msg = { active: '다음 결제일 ' + md(m.nextBillingAt), pending: '결제 확인 중이에요. 잠시 후 이용권이 열립니다.', canceling: md(m.nextBillingAt) + '까지 이용 후 종료', past_due: '결제가 실패했어요. ' + md(m.nextBillingAt) + '에 다시 시도합니다.' }[m.status];
      hero = '<div class="plan-hero"><span class="badge">' + stLabel(m.status) + '</span><div class="big">' + (p ? p.name : '') + '</div><p class="muted">' + msg + '</p>' + (p ? '<p style="margin-top:8px;font-weight:600">' + won(p.price) + (p.months === 12 ? ' / 년' : ' / 월') + '</p>' : '') + '</div>';
    }
    return '<p class="phone-note">회원 화면 · 휴대폰 기준</p>' + memberPicker() + meTabs('home') + hero +
      (m.status === 'pending' ? '<div class="callout" style="margin-top:12px">결제는 접수됐지만 이용권 반영이 늦어지고 있어요. 운영팀이 확인 중입니다.</div>' : '') +
      (m.status === 'past_due' ? '<div class="callout bad" style="margin-top:12px">카드 한도나 유효기간을 확인해 주세요. <a href="#/me/subscribe">카드 바꾸기 →</a></div>' : '') +
      (rr ? '<div class="callout ' + (rr.status === 'rejected' ? 'bad' : rr.status === 'done' ? 'ok' : '') + '" style="margin-top:12px">환불 요청 ' + ({ requested: '접수됨 · 운영팀 확인 중', done: '완료 · 결제 수단으로 환불됩니다', rejected: '반려 · ' + esc(rr.answer || '') })[rr.status] + '</div>' : '') +
      '<section class="card" style="margin-top:16px"><div class="spread" style="margin-bottom:10px"><h2>결제 카드</h2><a class="small" href="#/me/subscribe">' + (m.card ? '카드 바꾸기' : '카드 등록') + '</a></div>' +
        (m.card ? '<div class="card-visual"><div class="issuer">' + esc(m.card.issuer) + '</div><div style="margin-top:14px">**** **** **** ' + m.card.last4 + '</div></div><p class="muted small" style="margin-top:8px">카드번호는 저장하지 않고, 결제 대행사가 발급한 결제 키만 보관합니다.</p>' : empty('등록된 카드가 없어요', '구독을 시작할 때 등록합니다.')) + '</section>' +
      '<section class="card" style="margin-top:16px"><div class="spread" style="margin-bottom:6px"><h2>최근 결제</h2><a class="small" href="#/me/history">전체 보기</a></div>' +
        (lp ? '<div class="list-item"><span>' + TYPE[lp.type] + '<div class="muted small">' + md(lp.at) + '</div></span><b class="num">' + won(lp.amount) + '</b></div>' : empty('결제 내역이 없어요', '')) + '</section>';
  }
  pMeHome.bind = bindPicker;

  var sub = null; // 구독 진행 상태(화면 내 임시)
  function pSubscribe() {
    var m = me();
    if (!sub || sub.mid !== m.id) sub = { mid: m.id, step: 1, plan: m.plan || 'pro', outcome: 'ok', errs: {} };
    var hasSub = ['active', 'canceling', 'past_due', 'pending'].indexOf(m.status) >= 0;
    var stepsBar = '<div class="steps">' + ['플랜 선택', '카드 등록', '결과'].map(function (t, i) { var n = i + 1; return '<span class="' + (sub.step === n ? 'on' : sub.step > n ? 'done' : '') + '">' + n + '. ' + t + '</span>'; }).join('') + '</div>';
    var body;
    if (sub.step === 1) {
      body = (hasSub ? '<div class="callout" style="margin-bottom:12px">이미 ' + plan(m.plan).name + ' 이용 중이에요. 카드를 바꾸면 다음 결제부터 새 카드로 결제됩니다.</div>' : '') +
        '<section class="card"><h2 style="margin-bottom:12px">' + (hasSub ? '플랜 확인' : '플랜을 골라 주세요') + '</h2><div id="plans">' + S.plans.map(function (p) {
          return '<label class="plan-opt ' + (sub.plan === p.id ? 'on' : '') + '"><span class="price num">' + won(p.price) + '</span><input type="radio" name="plan" value="' + p.id + '"' + (sub.plan === p.id ? ' checked' : '') + (hasSub && p.id !== m.plan ? ' disabled' : '') + '><b>' + p.name + '</b><div class="muted small">' + p.desc + '</div></label>';
        }).join('') + '</div><button type="button" class="btn btn-block" style="margin-top:16px" id="next1">다음 — 카드 등록</button></section>';
    } else if (sub.step === 2) {
      var e = sub.errs;
      var f = sub.form || {};
      body = '<section class="card"><div class="spread" style="margin-bottom:12px"><h2>카드 등록</h2><span class="muted small">' + plan(sub.plan).name + ' · ' + won(plan(sub.plan).price) + '</span></div>' +
        '<form id="cardForm" novalidate class="stack">' +
          fieldHtml('cno', '카드번호', 'tel', '숫자 16자리', f.cno, e.cno, 19) +
          '<div class="grid g-2" style="grid-template-columns:1fr 1fr;gap:12px">' + fieldHtml('exp', '유효기간', 'tel', 'MM/YY', f.exp, e.exp, 5) + fieldHtml('pw', '비밀번호 앞 2자리', 'password', '••', f.pw, e.pw, 2) + '</div>' +
          fieldHtml('birth', '생년월일 6자리', 'tel', '예: 900101', f.birth, e.birth, 6) +
          '<div class="field"><label for="outcome">시연용 카드</label><select id="outcome"><option value="ok">정상 카드</option><option value="limit">한도 초과 카드</option></select><span class="hint">실제 결제는 일어나지 않습니다. 상점 인증 결과는 위 “서버 상태”(수정 전/후)에 따라 정해집니다.</span></div>' +
          '<p class="muted small">등록 즉시 첫 달 요금이 결제되고, 이후 매 결제일에 자동 결제됩니다. 언제든 해지할 수 있어요.</p>' +
          '<div class="row" style="flex-wrap:nowrap"><button type="button" class="btn btn-ghost" id="back2">이전</button><button type="submit" class="btn btn-block" id="payBtn">카드 등록하고 결제</button></div>' +
        '</form></section>';
    } else {
      var r = sub.result;
      body = '<section class="card" style="text-align:center">' +
        (r.ok ? '<div style="color:var(--c-ok)">' + ICON.check.replace(/18/g, '44') + '</div><h2 style="margin:6px 0">구독이 시작됐어요</h2><p class="muted">' + plan(sub.plan).name + ' 이용권이 열렸습니다.<br>다음 결제일은 <b>' + md(m.nextBillingAt) + '</b>입니다.</p>'
              : r.pending ? '<div style="color:var(--c-warn)">' + ICON.warn.replace(/18/g, '44') + '</div><h2 style="margin:6px 0">결제는 됐는데 이용권이 아직이에요</h2><p class="muted">' + esc(r.reason) + '</p><p class="muted small" style="margin-top:6px">운영자 화면에서 Supabase 권한을 “수정 후”로 바꾸고 재처리하면 열립니다.</p>'
              : '<div style="color:var(--c-bad)">' + ICON.warn.replace(/18/g, '44') + '</div><h2 style="margin:6px 0">' + (r.signFail ? '카드를 등록하지 못했어요' : '결제하지 못했어요') + '</h2><p class="muted">' + esc(r.reason) + '</p><p class="muted small" style="margin-top:6px">요금은 청구되지 않았고 이용권도 바뀌지 않았어요.' + (r.signFail ? ' 운영자 화면에서 서명 키를 “수정 후”로 바꾼 뒤 다시 시도해 보세요.' : '') + '</p>') +
        '<div class="divider"></div><ul class="timeline" style="text-align:left">' + r.steps.map(function (s) { return '<li class="' + (s[1] ? '' : 'fail') + '">' + s[0] + '</li>'; }).join('') + '</ul>' +
        '<div class="stack" style="margin-top:12px">' + (r.ok || r.pending ? '<a class="btn btn-block" href="#/me/home">내 이용권 보기</a>' : '<button type="button" class="btn btn-block" id="retry">다시 시도</button>') +
        (r.signFail || r.pending ? '<a class="btn btn-ghost btn-block" href="#/admin/diagnosis?at=fix">운영자 · 수정 적용 전/후 바꾸기 →</a>' : '') +
        '<a class="btn btn-ghost btn-block" href="#/admin/member/' + m.id + '">운영자 화면에서 확인 →</a></div></section>';
    }
    var srv = '<div class="callout ' + (S.fix.sign && S.fix.rls ? 'ok' : '') + ' small" style="margin-bottom:12px"><b>시연용 서버 상태</b> · 서명 키 ' + fixState('sign') + ' Supabase 권한 ' + fixState('rls') + '<br>' +
      (!S.fix.sign ? '지금은 수정 전이라 휴대폰 카드 등록이 <b>서명 검증 실패</b>로 막힙니다.' : !S.fix.rls ? '카드 등록·결제는 되지만, 이용권 저장이 권한 오류로 늦어집니다.' : '수정 후 상태 — 카드 등록 → 결제 → 이용권이 바로 이어집니다.') +
      ' <a href="#/admin/diagnosis?at=fix">운영자 화면에서 바꾸기 →</a></div>';
    return '<p class="phone-note">회원 화면 · 휴대폰 기준</p>' + memberPicker() + meTabs('subscribe') + srv + stepsBar + body;
  }
  function fieldHtml(id, label, type, ph, val, err, max) {
    return '<div class="field"><label for="' + id + '">' + label + '</label><input type="' + type + '" id="' + id + '" inputmode="numeric" autocomplete="off" maxlength="' + max + '" placeholder="' + ph + '" value="' + esc(val || '') + '" class="' + (err ? 'invalid' : '') + '">' + (err ? '<span class="err">' + err + '</span>' : '') + '</div>';
  }
  pSubscribe.bind = function () {
    bindPicker();
    var m = me();
    var plans = $('#plans');
    if (plans) plans.addEventListener('change', function (e) { sub.plan = e.target.value; $$('.plan-opt').forEach(function (l) { l.classList.toggle('on', $('input', l).checked); }); });
    var n1 = $('#next1'); if (n1) n1.addEventListener('click', function () { sub.step = 2; render(); });
    var b2 = $('#back2'); if (b2) b2.addEventListener('click', function () { sub.step = 1; render(); });
    var rt = $('#retry'); if (rt) rt.addEventListener('click', function () { sub.step = 2; sub.errs = {}; render(); });
    var form = $('#cardForm');
    if (!form) return;
    $('#outcome').value = sub.outcome;
    var cno = $('#cno');
    cno.addEventListener('input', function () { var d = cno.value.replace(/\D/g, '').slice(0, 16); cno.value = d.replace(/(\d{4})(?=\d)/g, '$1 '); });
    var exp = $('#exp');
    exp.addEventListener('input', function () { var d = exp.value.replace(/\D/g, '').slice(0, 4); exp.value = d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d; });
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var v = { cno: cno.value.replace(/\D/g, ''), exp: exp.value, pw: $('#pw').value, birth: $('#birth').value };
      var errs = {};
      if (v.cno.length !== 16) errs.cno = '카드번호 16자리를 입력해 주세요';
      var mm = Number(v.exp.slice(0, 2));
      if (!/^\d{2}\/\d{2}$/.test(v.exp) || mm < 1 || mm > 12) errs.exp = 'MM/YY 형식으로 입력해 주세요';
      if (!/^\d{2}$/.test(v.pw)) errs.pw = '숫자 2자리';
      if (!/^\d{6}$/.test(v.birth)) errs.birth = '숫자 6자리를 입력해 주세요';
      sub.outcome = $('#outcome').value;
      sub.form = { cno: cno.value, exp: v.exp, birth: v.birth };
      sub.errs = errs;
      if (Object.keys(errs).length) { render(); toast('입력 내용을 확인해 주세요', 'bad'); return; }
      $('#payBtn').disabled = true;
      $('#payBtn').textContent = '처리 중…';
      setTimeout(function () { doSubscribe(m, v); }, 500);
    });
  };
  function doSubscribe(m, v) {
    var p = plan(sub.plan);
    var o = sub.outcome;
    var steps = [];
    var issuers = ['가상카드 A', '가상카드 B', '가상카드 C'];
    var signFail = !S.fix.sign;
    var bk = addEvent({ type: 'billkey', memberId: m.id, amount: 0, result: signFail ? 'fail' : 'success', reason: signFail ? '상점 인증 정보 불일치(서명 검증 실패) · 모바일 경로' : '카드 등록 완료 (모바일 경로)', env: 'live', tid: signFail ? '-' : 'BK-LV-' + (56000 + S.seq), last4: v.cno.slice(-4) });
    applyEvent(bk);
    var result = { ok: false, steps: steps };
    if (bk.result === 'fail') {
      steps.push(['카드 등록 요청 — 실패: 상점 인증 오류', false]);
      result.reason = '카드 등록 단계에서 상점 인증이 거부됐어요. (운영자 화면 · 원인 진단 2번: 모바일 경로 서명 키가 테스트 값)';
      result.signFail = true;
    } else {
      steps.push(['카드 등록 — 결제 키 발급 완료', true]);
      var hadSub = ['active', 'canceling', 'past_due', 'pending'].indexOf(m.status) >= 0 && m.plan === sub.plan;
      m.card = { issuer: issuers[Number(v.cno[0]) % 3], last4: v.cno.slice(-4), bid: 'BK••••' + String(S.seq).slice(-3), flag: o === 'limit' ? 'limit' : 'ok' };
      if (hadSub && m.status !== 'past_due') {
        steps.push(['다음 결제부터 새 카드로 결제', true]);
        result.ok = true; result.cardOnly = true;
      } else {
        m.plan = sub.plan; if (!hadSub) m.startedAt = TODAY;
        var ap = addEvent({ type: hadSub ? 'renew' : 'approve', memberId: m.id, amount: p.price, result: o === 'limit' ? 'fail' : 'success', reason: o === 'limit' ? '카드 한도 초과' : '승인 완료', env: 'live', tid: o === 'limit' ? '-' : 'TX-LV-' + (90000 + S.seq) });
        if (ap.result === 'success' && !S.fix.rls) {
          // 수정 전: 승인은 됐지만 결과 통보 처리에서 Supabase 저장이 RLS 에 막힘
          ap.applied = false; ap.note = '결과 통보 처리 중 Supabase 이용권 저장 권한 거부(RLS)';
          if (!hadSub) { m.status = 'pending'; m.autoRenew = true; m.nextBillingAt = null; }
          steps.push([won(p.price) + ' 결제 승인', true]);
          steps.push(['결과 통보 수신 → 이용권 저장 실패 (권한 거부)', false]);
          result.pending = true;
          result.reason = '결제는 승인됐지만 이용권 저장이 권한 오류로 막혔어요. (원인 진단 7번)';
        } else if (ap.result === 'success') {
          applyEvent(ap);
          steps.push([won(p.price) + ' 결제 승인', true]);
          steps.push(['결과 통보 수신 → 이용권 저장 완료', true]);
          result.ok = true;
        } else {
          if (hadSub) applyEvent(ap); else { ap.applied = true; ap.effect = '변동 없음'; }
          steps.push(['결제 승인 — 실패: 카드 한도 초과', false]);
          result.reason = '카드 한도가 부족해 결제가 승인되지 않았어요. 다른 카드로 다시 시도해 주세요.';
        }
      }
    }
    sub.result = result; sub.step = 3; sub.form = null;
    save();
    toast(result.ok ? (result.cardOnly ? '카드를 바꿨어요' : '구독이 시작됐어요') : result.pending ? '승인됐지만 이용권 반영 대기' : result.signFail ? '카드 등록 실패 — 서명 검증 실패' : '결제하지 못했어요', result.ok ? 'ok' : 'bad');
    render();
  }

  function pHistory() {
    var m = me(), p = plan(m.plan);
    var pays = memberEvents(m.id);
    var lp = lastPaid(m);
    var rr = m.refundRequest;
    var canRefund = lp && (m.status === 'active' || m.status === 'canceling') && !(rr && rr.status === 'requested');
    return '<p class="phone-note">회원 화면 · 휴대폰 기준</p>' + memberPicker() + meTabs('history') +
      '<section class="card"><h2 style="margin-bottom:6px">결제 내역</h2>' +
      (pays.length ? pays.map(function (e) {
        var back = e.type === 'refund' || e.type === 'void';
        var tag = e.result === 'success' ? (e.applied ? '<span class="badge ok">성공</span>' : '<span class="badge warn">확인 중</span>') : '<span class="badge bad">실패</span>';
        if (e.refunded) tag += ' <span class="badge">환불됨</span>';
        if (e.voided) tag += ' <span class="badge">취소됨</span>';
        var card = evCard(e);
        var sub2 = esc(e.at) + (card && e.type !== 'cancel' && e.type !== 'resume' && e.type !== 'expire' ? ' · 카드 ' + card : '') + (e.result === 'fail' ? ' · ' + esc(e.reason) : '');
        return '<div class="list-item"><span><span class="row" style="gap:6px">' + TYPE[e.type] + ' ' + tag + '</span><div class="muted small num">' + sub2 + '</div></span><b class="num" style="' + (back ? 'color:var(--c-ok)' : e.result === 'fail' ? 'color:var(--c-muted);text-decoration:line-through' : '') + '">' + (e.amount ? (back ? '+' : '') + won(e.amount) : '<span class="muted small" style="font-weight:400">-</span>') + '</b></div>';
      }).join('') : empty('결제 내역이 없어요', '구독을 시작하면 여기에 표시됩니다.')) + '</section>' +
      '<section class="card" style="margin-top:16px"><h2 style="margin-bottom:12px">구독 관리</h2>' +
        (p && m.status !== 'ended' && m.status !== 'none' ? '<dl class="kv" style="margin-bottom:14px"><dt>플랜</dt><dd>' + p.name + '</dd><dt>상태</dt><dd><span class="badge ' + STATUS[m.status][1] + '"><span class="dot"></span>' + esc(stLabel(m.status)) + '</span></dd><dt>' + (m.status === 'canceling' ? '이용 종료일' : '다음 결제일') + '</dt><dd>' + md(m.nextBillingAt) + '</dd></dl>' : '') +
        '<div class="stack">' +
          (m.status === 'canceling' ? '<button type="button" class="btn btn-block" data-act="resume">해지 취소 — 계속 이용하기</button>'
            : '<button type="button" class="btn btn-ghost btn-block" data-act="cancel"' + (m.autoRenew && (m.status === 'active' || m.status === 'past_due') ? '' : ' disabled') + '>자동결제 해지</button>') +
          '<button type="button" class="btn btn-ghost btn-block" data-act="refundReq"' + (canRefund ? '' : ' disabled') + '>최근 결제 환불 요청</button>' +
          (rr && rr.status === 'requested' ? '<p class="muted small">환불 요청이 접수돼 운영팀이 확인 중이에요.</p>' : '<p class="muted small">해지하면 다음 결제일까지 이용할 수 있어요. 환불은 승인 즉시 이용이 종료됩니다.</p>') +
        '</div></section>';
  }
  pHistory.bind = function () {
    bindPicker();
    var m = me();
    $('#app').onclick = function (e) {
      var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
      var a = b.dataset.act;
      if (a === 'cancel') modal({ title: '자동결제를 해지할까요?', body: md(m.nextBillingAt) + '까지는 계속 이용할 수 있고, 그 뒤로는 결제되지 않아요.', ok: '해지하기' }).then(function (y) {
        if (!y) return; applyEvent(addEvent({ type: 'cancel', memberId: m.id, amount: 0, result: 'success', reason: '회원이 자동결제 해지 신청', env: 'live', tid: '-' })); save(); toast('자동결제를 해지했어요'); render();
      });
      if (a === 'resume') { applyEvent(addEvent({ type: 'resume', memberId: m.id, amount: 0, result: 'success', reason: '회원이 해지 취소', env: 'live', tid: '-' })); save(); toast('다시 자동결제돼요'); render(); }
      if (a === 'refundReq') modal({ title: '환불 요청', html: esc(md(lastPaid(m).at) + ' 결제 ' + won(lastPaid(m).amount)) + '을 환불 요청합니다.<br>승인되면 이용이 바로 종료돼요.', input: '요청 사유', placeholder: '예: 실수로 결제했어요', ok: '요청 보내기' }).then(function (v) {
        if (!v) return; m.refundRequest = { at: stamp(), reason: v, status: 'requested' }; save(); toast('환불 요청을 보냈어요 · 운영자 화면에 표시됩니다'); render();
      });
    };
  };

  // ---------- global events ----------
  document.addEventListener('click', function (e) {
    var tr = e.target.closest('tr[data-href]');
    if (tr && !e.target.closest('a,button')) go(tr.dataset.href);
  });
  $$('.role-tabs button').forEach(function (b) {
    b.addEventListener('click', function () { go(b.dataset.role === 'admin' ? '#/admin/home' : '#/me/home'); });
  });
  $('#resetBtn').addEventListener('click', function () {
    modal({ title: '데모를 초기화할까요?', body: '등록·결제·메모 등 지금까지 바꾼 내용이 모두 지워지고 처음 상태로 돌아갑니다.', ok: '초기화', danger: true }).then(function (y) {
      if (!y) return; S = fresh(); sub = null; window.scrollTo(0, 0); memberFilter = { q: '', st: '' }; save(); toast('처음 상태로 되돌렸습니다'); render();
    });
  });
  $('#subnav').addEventListener('scroll', navFade, { passive: true });
  window.addEventListener('resize', navFade);
  window.addEventListener('hashchange', function () { $('#app').onclick = null; render(); window.scrollTo(0, 0); });
  if (!location.hash) location.replace('#/admin/home');
  render();
})();
