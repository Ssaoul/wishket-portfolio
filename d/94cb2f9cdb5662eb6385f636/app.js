(function () {
  "use strict";

  /* ---------- 저장소 ---------- */
  var KEY = "ongard-demo-v2";
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.products) { db = clone(window.SEED); save(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
  function reset() { db = clone(window.SEED); save(); }

  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var byOrder = function (a, b) { return a.order - b.order; };
  var pub = function (list) { return list.filter(function (x) { return x.published; }).sort(byOrder); };
  var findP = function (id) { return db.products.find(function (p) { return p.id === id; }); };
  var findC = function (id) { return db.cases.find(function (c) { return c.id === id; }); };
  var findN = function (id) { return db.news.find(function (n) { return n.id === id; }); };
  var today = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
  var fmtDate = function (s) { return String(s || "").replace(/-/g, "."); };
  var newId = function (p) { return p + Date.now().toString(36); };

  /* ---------- 아이콘 ---------- */
  var P = {
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14-5l-2 2M4 4v4h4M4 13a8 8 0 0 0 14 5l2-2M20 20v-4h-4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    check: '<path d="M5 12l5 5 9-10"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    up: '<path d="M6 15l6-6 6 6"/>',
    down: '<path d="M6 9l6 6 6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    home: '<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    box: '<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>',
    star: '<path d="M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z"/>',
    news: '<path d="M4 5h13v14H4z"/><path d="M17 9h3v8a2 2 0 0 1-2 2M7 9h7M7 13h7M7 16h4"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M4 20h16"/>',
    building: '<path d="M4 21V5l8-2v18M12 8h8v13M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2M2 21h20"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'
  };
  function ic(n, s) {
    s = s || 18;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || P.box) + "</svg>";
  }

  /* ---------- 렌더된 시각 자료(실제 SVG 렌더, 이미지 파일 아님) ---------- */
  function seeded(str) {
    var h = 0; for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return function () { h = (h * 1103515245 + 12345) >>> 0; return (h % 1000) / 1000; };
  }
  /* 제품 썸네일: 제품 종류(아이콘)마다 다른 콘솔 화면을 실제로 그린다. 왼쪽=핵심 지표, 오른쪽=그 제품 고유의 화면 */
  var VIS = {
    shield: ["단말 현황", "1,284", "보호 중인 단말"],
    globe: ["웹 공격 차단", "3,412", "오늘 차단한 요청"],
    chart: ["통합 로그", "48", "연동된 장비"],
    key: ["접속 확인", "612", "오늘 허용된 접속"],
    doc: ["개인정보 점검", "86%", "부서 처리율"],
    search: ["설정 점검", "12", "고위험 항목"],
    refresh: ["백업 보관", "14/14", "최근 백업 성공"],
    eye: ["관제 현황", "24시간", "교대 관제"]
  };
  var SVT = function (x, y, s, fill, txt, w) { return '<text x="' + x + '" y="' + y + '" font-size="' + s + '" fill="' + fill + '" font-family="sans-serif"' + (w ? ' font-weight="' + w + '"' : "") + ">" + txt + "</text>"; };
  function visBody(kind, c, r) {
    var o = "", i, x, y;
    if (kind === "shield") { // 단말 격자: 대부분 정상, 일부 격리·확인 필요
      for (i = 0; i < 48; i++) { x = 150 + (i % 12) * 13; y = 44 + Math.floor(i / 12) * 13; var st = i === 17 ? "#f87171" : (i === 30 || i === 41) ? "#fbbf24" : c; o += '<rect x="' + x + '" y="' + y + '" width="10" height="10" rx="2" fill="' + st + '" opacity="' + (st === c ? 0.75 : 1) + '"/>'; }
      o += SVT(150, 112, 8, "#f87171", "● 격리 1") + SVT(196, 112, 8, "#fbbf24", "● 확인 필요 2") + SVT(262, 112, 8, "#94a3b8", "● 정상");
    } else if (kind === "globe") { // 공격 유형별 가로 막대
      [["SQL 인젝션", 0.92], ["XSS", 0.64], ["스캐너", 0.48], ["파일 업로드", 0.27], ["기타", 0.15]].forEach(function (a, k) {
        y = 42 + k * 15; o += SVT(150, y + 7, 8, "#cbd5e1", a[0]) + '<rect x="206" y="' + y + '" width="96" height="8" rx="4" fill="#fff" opacity=".08"/><rect x="206" y="' + y + '" width="' + (96 * a[1]) + '" height="8" rx="4" fill="' + c + '"/>';
      });
    } else if (kind === "chart") { // 로그 이벤트 스트림
      [["09:41", "#f87171", "방화벽 · 다수 국가 로그인 시도"], ["09:38", "#fbbf24", "DB 서버 · 권한 변경"], ["09:35", c, "업무 시스템 · 대량 조회"], ["09:31", "#4ade80", "VPN · 정상 접속 급증"], ["09:27", c, "메일 서버 · 첨부 차단"]].forEach(function (a, k) {
        y = 40 + k * 16; o += '<rect x="148" y="' + (y - 9) + '" width="160" height="13" rx="3" fill="#fff" opacity=".05"/><circle cx="155" cy="' + (y - 3) + '" r="2.6" fill="' + a[1] + '"/>' + SVT(161, y, 7.5, "#94a3b8", a[0]) + SVT(184, y, 7.5, "#e2e8f0", a[2]);
      });
    } else if (kind === "key") { // 접속 확인 단계
      [["사용자", "인증"], ["기기", "상태"], ["위치", "확인"], ["접속", "허용"]].forEach(function (a, k) {
        x = 166 + k * 40; var last = k === 3;
        o += (k ? '<line x1="' + (x - 28) + '" y1="66" x2="' + (x - 13) + '" y2="66" stroke="#475569" stroke-width="2"/>' : "") +
          '<circle cx="' + x + '" cy="66" r="13" fill="' + (last ? "#16a34a" : c) + '" opacity="' + (last ? 1 : 0.85) + '"/><path d="M' + (x - 5) + ' 66l3.5 3.5 6.5-7" stroke="#fff" stroke-width="2" fill="none"/>' +
          SVT(x - 12, 94, 8, "#cbd5e1", a[0]) + SVT(x - 8, 105, 8, "#94a3b8", a[1]);
      });
    } else if (kind === "doc") { // 부서별 처리율 도넛 + 목록
      var pct = 0.86, R = 26, L = 2 * Math.PI * R;
      o += '<circle cx="182" cy="74" r="' + R + '" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="9"/><circle cx="182" cy="74" r="' + R + '" fill="none" stroke="' + c + '" stroke-width="9" stroke-dasharray="' + (L * pct) + " " + L + '" transform="rotate(-90 182 74)" stroke-linecap="round"/>' + SVT(170, 78, 11, "#fff", "86%", 700);
      [["인사팀", "완료", "#4ade80"], ["재무팀", "완료", "#4ade80"], ["영업팀", "38건", "#fbbf24"], ["교육팀", "12건", "#fbbf24"]].forEach(function (a, k) { y = 52 + k * 15; o += SVT(222, y, 8, "#cbd5e1", a[0]) + SVT(272, y, 8, a[2], a[1], 700); });
    } else if (kind === "search") { // 회차별 위험도 누적 막대
      [[9, 22, 30], [7, 18, 31], [5, 15, 33], [3, 12, 30]].forEach(function (a, k) {
        x = 160 + k * 36; var base = 112, s = 0.9;
        [[a[2], "#334155"], [a[1], "#fbbf24"], [a[0], "#f87171"]].forEach(function (seg) { var h = seg[0] * s; base -= h; o += '<rect x="' + x + '" y="' + base + '" width="20" height="' + h + '" fill="' + seg[1] + '"/>'; });
        o += SVT(x + 1, 124, 7.5, "#94a3b8", (k + 1) + "회차");
      });
      o += SVT(160, 40, 8, "#f87171", "■ 상") + SVT(190, 40, 8, "#fbbf24", "■ 중") + SVT(220, 40, 8, "#94a3b8", "■ 하");
    } else if (kind === "refresh") { // 14일 백업 달력
      for (i = 0; i < 14; i++) { x = 152 + (i % 7) * 22; y = 48 + Math.floor(i / 7) * 26; o += '<rect x="' + x + '" y="' + y + '" width="18" height="20" rx="3" fill="' + c + '" opacity="' + (0.55 + r() * 0.4) + '"/>' + SVT(x + 4, y + 14, 8, "#fff", String(i + 1)); }
      o += SVT(152, 116, 8, "#cbd5e1", "잠금 보관 30일 · 다음 백업 02:00");
    } else { // 관제: 24시간 교대 타임라인
      [["A조", 0, 8], ["B조", 8, 16], ["C조", 16, 24]].forEach(function (a, k) { y = 46 + k * 18; o += SVT(150, y + 8, 8, "#cbd5e1", a[0]) + '<rect x="174" y="' + y + '" width="130" height="10" rx="3" fill="#fff" opacity=".06"/><rect x="' + (174 + a[1] * 130 / 24) + '" y="' + y + '" width="' + (8 * 130 / 24) + '" height="10" rx="3" fill="' + c + '"/>'; });
      [3, 11, 19].forEach(function (h) { o += '<circle cx="' + (174 + h * 130 / 24) + '" cy="108" r="3" fill="#fbbf24"/>'; });
      o += SVT(150, 111, 8, "#94a3b8", "알림") + SVT(174, 124, 7, "#64748b", "0시") + SVT(290, 124, 7, "#64748b", "24시");
    }
    return o;
  }
  function productVis(p) {
    var r = seeded(p.id + p.name), c = p.color || "#2563eb", kind = VIS[p.icon] ? p.icon : "shield", v = VIS[kind];
    return '<svg viewBox="0 0 320 150" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" role="img" aria-label="' + esc(p.name) + " " + v[0] + ' 화면 예시">' +
      '<rect width="320" height="150" fill="#0f2340"/>' +
      '<rect width="320" height="22" fill="#0b1a30"/><circle cx="12" cy="11" r="3" fill="#334155"/><circle cx="22" cy="11" r="3" fill="#334155"/><circle cx="32" cy="11" r="3" fill="#334155"/>' +
      SVT(44, 14.5, 8, "#94a3b8", esc(p.name) + " · " + v[0]) +
      '<rect x="12" y="30" width="124" height="108" rx="8" fill="#fff" opacity=".05"/>' +
      '<g transform="translate(22,40)" color="' + c + '">' + ic(p.icon, 20) + "</g>" +
      SVT(22, 90, 24, "#fff", v[1], 800) + SVT(22, 106, 9, "#94a3b8", v[2]) +
      '<rect x="22" y="118" width="100" height="5" rx="2.5" fill="#fff" opacity=".1"/><rect x="22" y="118" width="' + (55 + r() * 40) + '" height="5" rx="2.5" fill="' + c + '"/>' +
      visBody(kind, c, r) +
      "</svg>";
  }
  var indIcon = { "금융": "chart", "제조": "gear", "공공": "building", "교육": "doc", "유통·물류": "box", "IT·게임": "layout", "건설": "building" };
  /* 사례 커버: 첫 번째 성과 문장을 그대로 크게 보여 준다. "A → B" 형식이면 전·후 숫자로 나눠 표시 */
  function caseVis(c) {
    var p = (c.products || []).map(findP).filter(Boolean)[0], col = p ? p.color : "#2563eb";
    var res = String((c.results || [])[0] || ""), m = res.match(/^(.*?)\s*(\S+)\s*→\s*(.+)$/), kpi;
    if (m) { var to = m[3].split(" "), what = m[1] + (to.length > 1 ? " · " + to.slice(1).join(" ") : "");
      kpi = '<div><div class="cover__kpi"><span class="cover__from">' + esc(m[2]) + '</span><span class="cover__arrow">→</span><span class="cover__to">' + esc(to[0]) + '</span></div><div class="cover__what">' + esc(what) + "</div></div>"; }
    else kpi = '<div class="cover__line">' + esc(res) + "</div>";
    return '<div class="cover" style="--cv:' + col + '" role="img" aria-label="' + esc(c.industry + " 사례 핵심 성과: " + res) + '"><div class="cover__top"><span class="cover__ind">' + ic(indIcon[c.industry], 14) + esc(c.industry) + " · " + esc(c.client) + '</span><span class="cover__ic">' + ic(p ? p.icon : "shield", 18) + "</span></div>" + kpi + "</div>";
  }
  /* 도입 구성도: 고객 현장 → 사용 제품 → 운영 주체 */
  function caseFlow(c, prods) {
    var arr = '<span class="flow__arr">' + ic("arrow", 20) + "</span>";
    return '<div class="flow"><div class="flow__box"><b>고객 현장</b><span>' + esc(c.client) + "</span><span class=\"muted small\">" + esc(c.industry) + " 업종</span></div>" + arr +
      '<div class="flow__box flow__box--mid"><b>도입한 온가드 제품</b>' + (prods.length ? prods.map(function (p) { return '<span class="flow__chip"><span style="color:' + p.color + '">' + ic(p.icon, 16) + "</span>" + esc(p.name) + "</span>"; }).join("") : '<span class="muted small">-</span>') + "</div>" + arr +
      '<div class="flow__box"><b>운영</b><span>고객사 보안 담당자</span><span class="muted small">온가드 기술지원팀 정기 점검</span></div></div>';
  }
  function mcta(href, label, extra) {
    return '<div class="mcta"><a class="btn" href="' + href + '">' + esc(label) + "</a>" + (extra || "") + "</div>";
  }
  /* 일하는 방식: 실제로 쓰는 산출물 화면을 그대로 렌더 */
  function workCard(n, title, desc, vis) {
    return '<div class="card work"><div class="work__vis" aria-hidden="true">' + vis + '</div><div class="work__body"><h3>' + n + ". " + esc(title) + "</h3><p>" + esc(desc) + "</p></div></div>";
  }
  function wrow(dot, txt, right) { return '<div class="wrow"><i class="wdot" style="background:' + dot + '"></i><span>' + esc(txt) + '</span><span class="wtime">' + esc(right) + "</span></div>"; }
  function workVis(k) {
    if (k === "build") return '<b style="color:#7dd3fc">구축 체크리스트 · 진행 7/9</b>' + wrow("#4ade80", "현재 보안 장비·단말 현황 조사", "완료") + wrow("#4ade80", "시범 부서 20대 설치·정책 점검", "완료") + wrow("#4ade80", "전사 단계 배포 (3회 나눠서)", "완료") + wrow("#fbbf24", "담당자 교육 · 운영 안내서 전달", "진행 중") + wrow("#475569", "구축 완료 보고", "예정");
    if (k === "watch") return '<b style="color:#7dd3fc">이벤트 대응 기록 · 오늘</b>' + wrow("#f87171", "재무팀 PC · 의심 프로세스 격리", "09:41") + wrow("#fbbf24", "담당자 전화 안내 · 원인 확인 요청", "09:47") + wrow("#4ade80", "원인 파일 삭제 · 격리 해제", "10:20") + wrow("#4ade80", "사후 보고서 발송", "11:05");
    var bars = [42, 55, 38, 61, 47, 30], b = "";
    bars.forEach(function (v, i) { b += '<rect x="' + (8 + i * 40) + '" y="' + (70 - v) + '" width="24" height="' + v + '" rx="3" fill="' + (i === 5 ? "#2dd4bf" : "#2563eb") + '" opacity="' + (i === 5 ? 1 : 0.7) + '"/><text x="' + (12 + i * 40) + '" y="84" font-size="9" fill="#94a3b8" font-family="sans-serif">' + (7 + i) + "월</text>"; });
    return '<b style="color:#7dd3fc">월간 보고서 · 확인 필요 이벤트 추이</b><svg viewBox="0 0 250 90" width="100%" height="104">' + b + "</svg>" + wrow("#2dd4bf", "12월 점검 회의 안건 3건 정리", "D-5");
  }

  /* ---------- 라우터 ---------- */
  function parse() {
    var h = location.hash.replace(/^#/, "") || "/";
    var qi = h.indexOf("?"), path = qi >= 0 ? h.slice(0, qi) : h, q = {};
    if (qi >= 0) h.slice(qi + 1).split("&").forEach(function (kv) { var a = kv.split("="); if (a[0]) q[decodeURIComponent(a[0])] = decodeURIComponent(a[1] || ""); });
    return { path: path.replace(/\/+$/, "") || "/", seg: path.split("/").filter(Boolean), q: q };
  }
  function go(h) { location.hash = h; }
  var lastPath = null;

  function render() {
    var r = parse(), s = r.seg, html;
    var role = r.path === "/" ? "guide" : s[0] === "admin" ? "admin" : "visitor";
    document.querySelectorAll(".roles a").forEach(function (a) { a.classList.toggle("on", a.dataset.role === role); });

    if (r.path === "/") html = pageGuide();
    else if (s[0] === "admin") html = renderAdmin(s, r.q);
    else html = renderSite(s, r.q);

    document.getElementById("app").innerHTML = html;
    if (lastPath !== r.path) window.scrollTo(0, 0);
    lastPath = r.path;
    afterRender(r);
  }

  /* ---------- 공통: 토스트 ---------- */
  var toastT;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.innerHTML = ic("check", 18) + "<span>" + esc(msg) + "</span>";
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* =========================================================
     시연 안내 (첫 화면)
     ========================================================= */
  var REQS = [
    ["현재 아임웹으로 운영 중인 사이트 전체를 다시 기획·디자인", "#/site?role=visitor", "메인 화면 (전체 메뉴 구조)"],
    ["핵심은 제품 소개", "#/products?role=visitor", "제품 목록 → 제품 상세"],
    ["(핵심은) 사례 소개", "#/cases?role=visitor", "도입 사례 목록 → 사례 상세"],
    ["고객사가 직접 쉽게 업데이트할 수 있는 구조", "#/admin/products?role=admin", "담당자 화면 · 제품/사례/소식 관리"],
    ["(직접 업데이트) — 메인 문구·노출 항목", "#/admin/home?role=admin", "담당자 화면 · 메인 화면 설정"],
    ["B2B 기업 공식 홈페이지 (상담 유입)", "#/contact?role=visitor", "도입 문의 → 담당자 화면 · 문의 관리"],
    ["소프트웨어·보안 분야 B2B 기업", "#/company?role=visitor", "회사 소개 (연혁·인증·조직)"],
    ["퍼블리싱·반응형", "#/site?role=visitor", "모든 화면 모바일(390px)·PC 대응"]
  ];
  function pageGuide() {
    var newQ = db.inquiries.filter(function (q) { return q.status === "신규"; }).length;
    return '<div class="wrap guide">' +
      '<div class="guide__hero"><span class="badge">아임웹 기반 B2B 홈페이지 리뉴얼 · 제안용 시안</span>' +
      "<h1>보안 소프트웨어 기업 공식 홈페이지 시안</h1>" +
      '<p class="muted">제품 소개와 도입 사례를 중심으로 다시 짠 홈페이지입니다. 회사 담당자가 글쓰기처럼 직접 내용을 바꾸면 홈페이지에 바로 반영되는 흐름까지 눌러 볼 수 있습니다. 회사명 “' + esc(db.settings.companyName) + '”과 모든 내용은 가상입니다.</p></div>' +

      '<div class="roleswitch" style="margin-bottom:var(--s6)">' +
      '<a class="card rolecard" href="#/site?role=visitor"><div class="rolecard__ic">' + ic("globe", 26) + '</div><div><b>방문자로 보기</b><p class="muted small">고객사·잠재 고객이 보는 홈페이지</p></div></a>' +
      '<a class="card rolecard" href="#/admin?role=admin"><div class="rolecard__ic">' + ic("edit", 26) + '</div><div><b>담당자(관리자)로 보기</b><p class="muted small">제품·사례·소식을 직접 고치는 화면' + (newQ ? " · 새 문의 " + newQ + "건" : "") + "</p></div></a></div>" +

      '<div class="grid grid-2" style="align-items:start">' +
      '<section class="card card--pad"><h2 style="font-size:20px;margin-bottom:var(--s4)">시연 가이드 — 이렇게 눌러 보세요</h2><ol class="steps">' +
      '<li><span>메인에서 <b>제품 카드</b>를 눌러 기능·사양·관련 사례를 확인합니다.</span><a class="btn btn--line btn--sm" href="#/site?role=visitor">메인</a></li>' +
      '<li><span>도입 사례에서 <b>업종(금융·제조…)</b> 버튼으로 골라 봅니다.</span><a class="btn btn--line btn--sm" href="#/cases?role=visitor">사례</a></li>' +
      '<li><span><b>도입 문의</b>를 남기면 담당자 화면 ‘문의 관리’에 바로 들어옵니다.</span><a class="btn btn--line btn--sm" href="#/contact?role=visitor">문의</a></li>' +
      '<li><span>담당자로 전환해 <b>새 제품을 등록</b>하고 ‘홈페이지에 공개’를 켜면 제품 목록에 즉시 나타납니다.</span><a class="btn btn--line btn--sm" href="#/admin/products/new?role=admin">등록</a></li>' +
      '<li><span><b>메인 화면 설정</b>에서 큰 문구를 바꾸고 메인으로 돌아가 확인합니다.</span><a class="btn btn--line btn--sm" href="#/admin/home?role=admin">설정</a></li>' +
      '</ol><p class="muted small" style="margin-top:var(--s4)">고친 내용은 이 브라우저에 저장됩니다. 처음 상태로 돌리려면 맨 위 <b>데모 초기화</b>를 누르세요.</p></section>' +

      '<section class="card card--pad"><h2 style="font-size:20px;margin-bottom:var(--s4)">요구사항 ↔ 화면</h2>' +
      '<div class="table-wrap"><table class="table reqmap"><thead><tr><th>발주 문구</th><th>어느 화면에서 보나</th></tr></thead><tbody>' +
      REQS.map(function (q) { return '<tr><td class="t-main">' + esc(q[0]) + '</td><td data-label="화면"><a href="' + q[1] + '" style="color:var(--brand);font-weight:600">' + esc(q[2]) + " →</a></td></tr>"; }).join("") +
      "</tbody></table></div></section></div>" +

      '<section class="card card--pad" style="margin-top:var(--s5)"><h2 style="font-size:18px;margin-bottom:8px">아임웹으로 옮길 때</h2>' +
      '<p class="muted small">이 시안은 화면 구성과 흐름을 미리 보여드리기 위한 것입니다. 실제 구축은 아임웹 안에서 진행하며, 제품·사례·소식은 아임웹 게시판(갤러리형·목록형) 구조로 만들어 담당자가 아임웹 관리자 화면에서 글을 쓰듯 추가·수정하도록 구성합니다. 담당자용 사용 안내서도 함께 드립니다.</p></section>' +
      "</div>";
  }

  /* =========================================================
     방문자 사이트
     ========================================================= */
  var GNB = [["/site", "홈"], ["/products", "제품"], ["/cases", "도입 사례"], ["/news", "소식·자료"], ["/company", "회사 소개"]];
  function siteLayout(active, body) {
    var st = db.settings;
    return '<header class="site-h"><div class="wrap site-h__in">' +
      '<a class="logo" href="#/site"><span class="logo__mark">' + ic("shield", 18) + "</span>" + esc(st.companyName) + "</a>" +
      '<nav class="gnb" id="gnb">' + GNB.map(function (g) { return '<a href="#' + g[0] + '" class="' + (active === g[0] ? "on" : "") + '">' + g[1] + "</a>"; }).join("") +
      '<a href="#/contact" class="' + (active === "/contact" ? "on" : "") + '">도입 문의</a></nav>' +
      '<a class="btn btn--sm site-h__cta" href="#/contact">' + esc(st.ctaLabel) + "</a>" +
      '<button class="icon-btn menu-btn" type="button" data-act="menu" aria-label="메뉴 열기">' + ic("menu", 20) + "</button>" +
      "</div></header>" + body +
      '<footer class="footer"><div class="wrap footer__in"><div><b>' + esc(st.companyName) + '</b><p style="margin-top:6px">기업 보안 소프트웨어 · 보안 운영 서비스</p></div>' +
      '<div class="small">제안용 시안 · 회사명·제품·사례·수치는 모두 가상입니다.</div></div></footer>';
  }
  function renderSite(s, q) {
    var a = s[0], id = s[1];
    if (a === "site") return siteLayout("/site", pageHome());
    if (a === "products" && id) return siteLayout("/products", pageProduct(id));
    if (a === "products") return siteLayout("/products", pageProducts(q));
    if (a === "cases" && id) return siteLayout("/cases", pageCase(id));
    if (a === "cases") return siteLayout("/cases", pageCases(q));
    if (a === "news" && id) return siteLayout("/news", pageNewsItem(id));
    if (a === "news") return siteLayout("/news", pageNews(q));
    if (a === "company") return siteLayout("/company", pageCompany());
    if (a === "contact") return siteLayout("/contact", pageContact(q));
    return siteLayout("", notFound("#/site", "홈으로"));
  }
  function notFound(href, label) {
    return '<div class="wrap sec"><div class="empty">' + ic("search", 40) + "<b>페이지를 찾을 수 없습니다</b><p>삭제되었거나 비공개로 바뀐 내용일 수 있습니다.</p>" +
      '<p style="margin-top:var(--s4)"><a class="btn btn--line" href="' + href + '">' + label + "</a></p></div></div>";
  }
  function productCard(p) {
    return '<a class="card pcard" href="#/products/' + p.id + '"><div class="pcard__vis">' + productVis(p) + "</div>" +
      '<div class="pcard__body"><span class="badge badge--gray" style="align-self:flex-start">' + esc(p.category) + "</span><h3>" + esc(p.name) + "</h3><p>" + esc(p.summary) + '</p><span class="pcard__more">자세히 보기 →</span></div></a>';
  }
  function caseCard(c) {
    return '<a class="card ccard" href="#/cases/' + c.id + '"><div class="ccard__vis">' + caseVis(c) + "</div>" +
      '<div class="ccard__body"><div class="tags"><span class="badge">' + esc(c.industry) + '</span><span class="badge badge--gray">' + esc(c.client) + "</span></div><h3>" + esc(c.title) + "</h3>" +
      '<div class="ccard__result"><b>성과</b> · ' + esc(c.results[0] || "") + "</div></div></a>";
  }

  function pageHome() {
    var st = db.settings;
    var fp = pub(db.products).filter(function (p) { return p.featured; }).slice(0, 3);
    if (!fp.length) fp = pub(db.products).slice(0, 3);
    var fc = pub(db.cases).filter(function (c) { return c.featured; }).slice(0, 3);
    if (!fc.length) fc = pub(db.cases).slice(0, 3);
    var news = pub(db.news).sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 4);
    return '<section class="hero"><div class="wrap hero__in"><div>' +
      '<div class="hero__eyebrow">' + esc(st.heroEyebrow) + "</div><h1>" + esc(st.heroTitle) + '</h1><p class="hero__sub">' + esc(st.heroSub) + "</p>" +
      '<div class="hero__btns"><a class="btn btn--white" href="#/products">제품 둘러보기</a><a class="btn btn--ghost" href="#/contact">' + esc(st.ctaLabel) + "</a></div></div>" +
      '<div class="console" aria-label="통합 관리 화면 예시"><div class="console__top"><i></i><i></i><i></i><span>통합 보안 현황 · 예시 화면</span></div>' +
      '<div class="console__grid"><div class="kpi"><b>1,284</b><small>보호 중인 단말</small></div><div class="kpi"><b style="color:#fbbf24">7</b><small>확인 필요 이벤트</small></div><div class="kpi"><b style="color:#4ade80">정상</b><small>백업 상태</small></div></div>' +
      '<div class="console__chart">' + heroChart() + "</div>" +
      '<div class="console__list"><div><span>재무팀 PC-0412 · 의심 프로세스 격리</span><span style="color:#fbbf24">조치 완료</span></div><div><span>웹 서버 · 비정상 요청 차단</span><span style="color:#7dd3fc">자동 차단</span></div></div>' +
      "</div></div></section>" +
      '<section class="stats"><div class="wrap stats__in">' + st.stats.map(function (x) { return '<div class="stat"><b>' + esc(x.value) + "</b><span>" + esc(x.label) + "</span></div>"; }).join("") + "</div></section>" +

      '<section class="sec"><div class="wrap"><div class="sec__head"><div><div class="sec__eyebrow">제품 라인업</div><h2>주요 제품</h2><p class="sec__desc">필요한 영역부터 하나씩 도입하고, 한 콘솔에서 함께 관리합니다.</p></div><a class="btn btn--line" href="#/products">전체 제품 보기</a></div>' +
      (fp.length ? '<div class="grid grid-3">' + fp.map(productCard).join("") + "</div>" : emptyBox("공개된 제품이 없습니다", "담당자 화면에서 제품을 공개로 바꾸면 여기에 보입니다.")) +
      '<div class="tags" style="margin-top:var(--s5)">' + db.categories.map(function (c) { return '<a class="chip" href="#/products?cat=' + encodeURIComponent(c) + '">' + esc(c) + "</a>"; }).join("") + "</div>" +
      "</div></section>" +

      '<section class="sec sec--white"><div class="wrap"><div class="sec__head"><div><div class="sec__eyebrow">고객 이야기</div><h2>도입 사례</h2><p class="sec__desc">업종별로 어떤 문제를 어떻게 풀었는지 정리했습니다.</p></div><a class="btn btn--line" href="#/cases">전체 사례 보기</a></div>' +
      (fc.length ? '<div class="grid grid-3">' + fc.map(caseCard).join("") + "</div>" : emptyBox("공개된 사례가 없습니다", "")) +
      '<p class="muted small" style="margin-top:var(--s5)">도입 업종 · ' + st.clientTags.map(esc).join(" · ") + "</p>" +
      "</div></section>" +

      '<section class="sec"><div class="wrap"><div class="sec__head"><div><div class="sec__eyebrow">일하는 방식</div><h2>구축부터 운영까지 한 팀이</h2><p class="sec__desc">설치로 끝나지 않습니다. 같은 엔지니어 팀이 구축·관제·정기 보고까지 이어서 맡습니다.</p></div></div>' +
      '<div class="grid grid-3">' + workCard(1, "고객사 환경에 맞춘 구축", "시범 부서부터 나눠 설치해 업무가 멈추지 않게 합니다.", workVis("build")) + workCard(2, "이벤트 확인·대응 안내", "확인이 필요한 이벤트는 담당자에게 바로 알리고 조치까지 기록합니다.", workVis("watch")) + workCard(3, "월간 보고와 분기 점검", "한 달 동안의 변화를 숫자로 정리하고 다음 조치를 함께 정합니다.", workVis("report")) + "</div></div></section>" +

      '<section class="sec sec--white"><div class="wrap"><div class="sec__head"><div><div class="sec__eyebrow">새 소식</div><h2>소식·자료</h2></div><a class="btn btn--line" href="#/news">더 보기</a></div>' +
      newsList(news) + '<div class="cta" style="margin-top:var(--s7)"><div><h3>우리 회사에 맞는 구성이 궁금하다면</h3><p>규모와 현재 환경을 알려주시면 담당 엔지니어가 도입 범위를 함께 정리해 드립니다.</p></div><a class="btn btn--white" href="#/contact">' + esc(st.ctaLabel) + "</a></div>" +
      "</div></section>";
  }
  function heroChart() {
    var r = seeded("hero"), a = [], b = [];
    for (var i = 0; i <= 14; i++) { a.push((i * 22) + "," + (60 - r() * 34 - i)); b.push((i * 22) + "," + (72 - r() * 14)); }
    return '<svg viewBox="0 0 308 80" width="100%" height="90" preserveAspectRatio="none" aria-hidden="true">' +
      '<polyline points="' + b.join(" ") + '" fill="none" stroke="#334155" stroke-width="2"/>' +
      '<polyline points="0,80 ' + a.join(" ") + ' 308,80" fill="rgba(14,165,164,.18)" stroke="none"/>' +
      '<polyline points="' + a.join(" ") + '" fill="none" stroke="#2dd4bf" stroke-width="2.5"/></svg>' +
      '<div style="display:flex;justify-content:space-between;font-size:11px;color:#94a3b8;margin-top:4px"><span>최근 14일 차단 이벤트</span><span>— 차단 · — 기준선</span></div>';
  }
  function emptyBox(t, d, btn) {
    return '<div class="empty">' + ic("box", 40) + "<b>" + esc(t) + "</b><p>" + esc(d || "") + "</p>" + (btn || "") + "</div>";
  }
  function newsList(list) {
    if (!list.length) return emptyBox("등록된 소식이 없습니다", "");
    return '<ul class="nlist">' + list.map(function (n) {
      var cls = n.type === "보도자료" ? "" : n.type === "자료실" ? "badge--ok" : "badge--gray";
      return '<li><a href="#/news/' + n.id + '"><span><span class="badge ' + cls + '">' + esc(n.type) + "</span></span><b>" + esc(n.title) + (n.type === "자료실" ? ' <span class="pdf-mark">' + ic("download", 13) + "PDF</span>" : "") + '</b><span class="date">' + fmtDate(n.date) + "</span></a></li>";
    }).join("") + "</ul>";
  }

  function pageHead(crumb, title, desc) {
    return '<section class="page-head"><div class="wrap"><div class="crumb">' + crumb + "</div><h1>" + esc(title) + "</h1>" + (desc ? "<p>" + esc(desc) + "</p>" : "") + "</div></section>";
  }
  function pageProducts(q) {
    var cat = q.cat || "전체";
    return pageHead('<a href="#/site">홈</a> / 제품', "제품", "엔드포인트·네트워크·데이터 보안과 운영 서비스까지, 필요한 것부터 골라 도입할 수 있습니다.") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap"><div class="filters">' +
      ["전체"].concat(db.categories).map(function (c) { return '<a class="chip ' + (c === cat ? "on" : "") + '" href="#/products' + (c === "전체" ? "" : "?cat=" + encodeURIComponent(c)) + '">' + esc(c) + "</a>"; }).join("") +
      '<label class="search"><span class="sr-only">제품 검색</span>' + ic("search", 16) + '<input type="search" id="pSearch" placeholder="제품명·기능으로 찾기"></label></div>' +
      '<div id="results"></div></div></section>';
  }
  function productResults(cat, kw) {
    kw = (kw || "").trim().toLowerCase();
    var list = pub(db.products).filter(function (p) {
      if (cat && cat !== "전체" && p.category !== cat) return false;
      if (!kw) return true;
      return (p.name + p.summary + p.features.join(" ")).toLowerCase().indexOf(kw) >= 0;
    });
    if (!list.length) return emptyBox("조건에 맞는 제품이 없습니다", "다른 분류를 선택하거나 검색어를 바꿔 보세요.");
    return '<p class="muted small" style="margin-bottom:var(--s3)">' + list.length + "개 제품</p><div class=\"grid grid-3\">" + list.map(productCard).join("") + "</div>";
  }
  function pageProduct(id) {
    var p = findP(id);
    if (!p || !p.published) return notFound("#/products", "제품 목록으로");
    var rel = pub(db.cases).filter(function (c) { return c.products.indexOf(p.id) >= 0; });
    var others = pub(db.products).filter(function (x) { return x.category === p.category && x.id !== p.id; });
    return pageHead('<a href="#/site">홈</a> / <a href="#/products">제품</a> / ' + esc(p.category), p.name, p.summary) +
      mcta("#/contact?product=" + p.id, "이 제품 도입 문의", '<button class="btn btn--line" type="button" data-act="download" data-kind="product" data-id="' + p.id + '" aria-label="제품 소개서 받기">' + ic("download", 16) + "소개서</button>") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap detail"><div class="detail__main">' +
      '<div class="card pvis">' + productVis(p) + "</div>" +
      '<div class="card card--pad"><h2>어떤 제품인가요</h2><p style="color:var(--ink-2)">' + esc(p.description) + "</p></div>" +
      '<div class="card card--pad"><h2>주요 기능</h2><ul class="feat">' + p.features.map(function (f) { return "<li>" + ic("check", 18) + "<span>" + esc(f) + "</span></li>"; }).join("") + "</ul></div>" +
      '<div class="card card--pad"><h2>도입 형태·사양</h2><table class="spec"><tbody>' + p.specs.map(function (s) { return "<tr><th>" + esc(s[0]) + "</th><td>" + esc(s[1]) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div><h2 style="margin-bottom:var(--s4)">이 제품의 도입 사례</h2>' + (rel.length ? '<div class="grid grid-2">' + rel.map(caseCard).join("") + "</div>" : emptyBox("아직 공개된 사례가 없습니다", "사례가 등록되면 이곳에 자동으로 연결됩니다.")) + "</div>" +
      "</div>" +
      '<aside class="aside"><div class="card card--pad aside-cta"><span class="badge badge--gray">' + esc(p.category) + '</span><h3 style="margin:10px 0 6px;font-size:19px">' + esc(p.name) + '</h3><p class="muted small">최근 업데이트 ' + fmtDate(p.updated) + "</p>" +
      '<div style="display:grid;gap:8px;margin-top:var(--s4)"><a class="btn" href="#/contact?product=' + p.id + '">이 제품 도입 문의</a><button class="btn btn--line" type="button" data-act="download" data-kind="product" data-id="' + p.id + '">' + ic("download", 16) + "제품 소개서 받기</button></div></div>" +
      (others.length ? '<div class="card card--pad"><b style="font-size:14px">같은 분류 제품</b><div style="display:grid;gap:8px;margin-top:10px">' + others.map(function (o) { return '<a href="#/products/' + o.id + '" style="display:flex;justify-content:space-between;color:var(--brand);font-weight:600;font-size:14px">' + esc(o.name) + "<span>→</span></a>"; }).join("") + "</div></div>" : "") +
      "</aside></div></section>";
  }

  function pageCases(q) {
    var ind = q.ind || "전체";
    return pageHead('<a href="#/site">홈</a> / 도입 사례', "도입 사례", "업종별로 어떤 문제를 겪었고, 어떻게 풀었는지 정리했습니다. 고객사명은 익명으로 표기합니다.") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap"><div class="filters">' +
      ["전체"].concat(db.industries).map(function (c) { return '<a class="chip ' + (c === ind ? "on" : "") + '" href="#/cases' + (c === "전체" ? "" : "?ind=" + encodeURIComponent(c)) + '">' + esc(c) + "</a>"; }).join("") +
      '<label class="search"><span class="sr-only">사례 검색</span>' + ic("search", 16) + '<input type="search" id="cSearch" placeholder="제목·성과로 찾기"></label></div>' +
      '<div id="results"></div></div></section>';
  }
  function caseResults(ind, kw) {
    kw = (kw || "").trim().toLowerCase();
    var list = pub(db.cases).filter(function (c) {
      if (ind && ind !== "전체" && c.industry !== ind) return false;
      if (!kw) return true;
      return (c.title + c.client + c.results.join(" ")).toLowerCase().indexOf(kw) >= 0;
    });
    if (!list.length) return emptyBox("조건에 맞는 사례가 없습니다", "다른 업종을 선택해 보세요.");
    return '<p class="muted small" style="margin-bottom:var(--s3)">' + list.length + "건</p><div class=\"grid grid-3\">" + list.map(caseCard).join("") + "</div>";
  }
  function pageCase(id) {
    var c = findC(id);
    if (!c || !c.published) return notFound("#/cases", "사례 목록으로");
    var prods = c.products.map(findP).filter(function (p) { return p && p.published; });
    return pageHead('<a href="#/site">홈</a> / <a href="#/cases">도입 사례</a> / ' + esc(c.industry), c.title, c.client + " · " + c.period) +
      mcta("#/contact", "비슷한 고민 상담하기") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap detail"><div class="detail__main">' +
      '<div class="card case-hero">' + caseVis(c) + "</div>" +
      '<div class="card card--pad"><h2 style="font-size:18px;margin-bottom:var(--s4)">도입 구성</h2>' + caseFlow(c, prods) + '<p class="muted small" style="margin-top:var(--s3)">※ 실제 구축 시 고객사 동의를 받은 현장 사진을 이 자리에 함께 올릴 수 있습니다.</p></div>' +
      '<div class="card card--pad story">' +
      '<div class="story__step"><span class="story__num">1</span><div><h3>어떤 고민이 있었나요</h3><p style="color:var(--ink-2)">' + esc(c.challenge) + "</p></div></div>" +
      '<div class="story__step"><span class="story__num">2</span><div><h3>어떻게 풀었나요</h3><p style="color:var(--ink-2)">' + esc(c.solution) + "</p></div></div>" +
      '<div class="story__step"><span class="story__num">3</span><div><h3>무엇이 달라졌나요</h3><ul class="results" style="margin-top:8px">' + c.results.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div></div>" +
      '</div><p class="muted small">※ 성과는 해당 고객사 환경에서 측정한 값이며, 환경에 따라 달라질 수 있습니다.</p></div>' +
      '<aside class="aside"><div class="card card--pad"><table class="spec"><tbody><tr><th>업종</th><td>' + esc(c.industry) + "</td></tr><tr><th>고객</th><td>" + esc(c.client) + "</td></tr><tr><th>기간</th><td>" + esc(c.period) + "</td></tr></tbody></table>" +
      '<b style="display:block;font-size:14px;margin:var(--s4) 0 8px">사용한 제품</b><div style="display:grid;gap:8px">' +
      (prods.length ? prods.map(function (p) { return '<a href="#/products/' + p.id + '" class="card" style="padding:10px 12px;display:flex;gap:10px;align-items:center;box-shadow:none"><span style="color:' + p.color + '">' + ic(p.icon, 20) + '</span><span style="font-weight:600;font-size:14px">' + esc(p.name) + "</span></a>"; }).join("") : '<span class="muted small">-</span>') +
      '</div><a class="btn aside-cta" style="width:100%;margin-top:var(--s4)" href="#/contact">비슷한 고민 상담하기</a></div></aside></div></section>';
  }

  function pageNews(q) {
    var type = q.type || "전체";
    var list = pub(db.news).filter(function (n) { return type === "전체" || n.type === type; }).sort(function (a, b) { return b.date.localeCompare(a.date); });
    return pageHead('<a href="#/site">홈</a> / 소식·자료', "소식·자료", "공지, 보도자료, 내려받을 수 있는 자료를 모았습니다.") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap"><div class="filters">' +
      ["전체", "공지", "보도자료", "자료실"].map(function (t) { return '<a class="chip ' + (t === type ? "on" : "") + '" href="#/news' + (t === "전체" ? "" : "?type=" + encodeURIComponent(t)) + '">' + t + "</a>"; }).join("") +
      "</div>" + newsList(list) + "</div></section>";
  }
  function pageNewsItem(id) {
    var n = findN(id);
    if (!n || !n.published) return notFound("#/news", "소식 목록으로");
    var list = pub(db.news).sort(function (a, b) { return b.date.localeCompare(a.date); }), i = list.indexOf(n);
    var newer = list[i - 1], older = list[i + 1], rp = n.product ? findP(n.product) : null;
    var paras = String(n.body || "").split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var body = paras.map(function (s, k) {
      if (s.charAt(0) === "#") return "<h3>" + esc(s.slice(1).trim()) + "</h3>";
      return '<p class="' + (k === 0 && paras.length > 1 ? "article__lead" : "") + '" style="white-space:pre-line">' + esc(s) + "</p>";
    }).join("");
    var pg = function (lab, x) { return x ? '<a href="#/news/' + x.id + '"><em>' + lab + "</em><b>" + esc(x.title) + "</b></a>" : '<span class="pager__none"><em>' + lab + "</em><span>" + lab + " 글이 없습니다</span></span>"; };
    return pageHead('<a href="#/site">홈</a> / <a href="#/news">소식·자료</a> / ' + esc(n.type), n.title, "") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap" style="max-width:820px"><article class="card article">' +
      (rp && rp.published ? '<div class="article__vis">' + productVis(rp) + '</div><p class="article__cap">' + esc(rp.name) + " 관리 화면 (예시 데이터)</p>" : "") +
      '<div class="article__meta"><span class="badge' + (n.type === "자료실" ? " badge--ok" : n.type === "공지" ? " badge--gray" : "") + '">' + esc(n.type) + '</span><span class="muted small">' + fmtDate(n.date) + " · " + esc(db.settings.companyName) + "</span></div>" +
      '<div class="article__body">' + body +
      (n.type === "자료실" ? '<div class="filebox" style="margin-top:0"><span class="filebox__ic">' + ic("doc", 24) + '</span><div class="filebox__t"><b>' + esc(pdfName(n.title)) + '</b><span class="muted small">PDF · 1쪽 · 예시 자료</span></div><button class="btn" type="button" data-act="download" data-kind="news" data-id="' + n.id + '">' + ic("download", 16) + "내려받기</button></div>" : "") +
      (rp && rp.published ? '<p><a class="btn btn--line btn--sm" href="#/products/' + rp.id + '">' + esc(rp.name) + " 제품 보기 →</a></p>" : "") +
      "</div></article>" +
      '<nav class="pager" aria-label="이전·다음 글">' + pg("이전 글", older) + pg("다음 글", newer) + "</nav>" +
      '<p style="margin-top:var(--s5)"><a class="btn btn--line" href="#/news">목록으로</a></p></div></section>';
  }

  function pageCompany() {
    var hist = [["2026", "온가드 관제 서비스 준비, 공공기관 로그 통합 2단계 사업 수행"], ["2024", "온가드 액세스 출시 — 재택·외근 접속 관리"], ["2021", "온가드 로그센터·취약점 진단 출시"], ["2017", "온가드 WAF 출시"], ["2012", "회사 설립, 온가드 엔드포인트 첫 버전 공개"]];
    return pageHead('<a href="#/site">홈</a> / 회사 소개', "회사 소개", "기업이 보안을 ‘운영할 수 있게’ 만드는 소프트웨어를 만듭니다.") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap grid" style="gap:var(--s6)">' +
      '<div class="co-intro card"><div class="co-panel">' + db.settings.stats.map(function (x) { return "<div><b>" + esc(x.value) + "</b><span>" + esc(x.label) + "</span></div>"; }).join("") + '</div><div class="co-intro__txt"><div class="sec__eyebrow">회사 소개</div><h2 style="font-size:24px;margin-bottom:8px">개발과 기술 지원이 한 공간에서</h2><p class="muted">제품을 만드는 개발팀과 고객사를 지원하는 엔지니어 팀이 같은 층에서 일합니다. 현장에서 받은 문의가 다음 업데이트로 바로 이어지는 이유입니다.</p></div></div>' +
      '<div class="card card--pad"><h2 style="font-size:22px;margin-bottom:var(--s4)">이렇게 나눠 일합니다</h2><div class="grid grid-3">' +
      [["layout", "제품 개발", ["엔드포인트·네트워크", "데이터 보안", "관리 콘솔"]], ["user", "기술 지원", ["구축·설치", "정기 점검 방문", "담당자 교육"]], ["eye", "보안 관제", ["3교대 24시간", "이벤트 대응 안내", "월간 보고서"]]].map(function (t) {
        return '<div class="team"><div style="display:flex;gap:10px;align-items:center"><span class="rolecard__ic" style="width:40px;height:40px">' + ic(t[0], 20) + '</span><b style="font-size:17px">' + t[1] + "</b></div>" + t[2].map(function (x) { return '<div class="team__row">' + ic("check", 16) + "<span>" + x + "</span></div>"; }).join("") + "</div>";
      }).join("") + '</div><p class="muted small" style="margin-top:var(--s4)">※ 실제 구축 시 귀사 사무실·팀 사진을 이 자리에 함께 올릴 수 있습니다.</p></div>' +
      '<div class="grid grid-3">' + [["shield", "쓰기 쉬운 보안", "보안 전담 인력이 적은 기업도 한 화면에서 운영할 수 있게 만듭니다."], ["layout", "단계적 도입", "필요한 영역부터 도입하고 같은 콘솔로 확장합니다."], ["user", "가까운 기술 지원", "구축부터 운영까지 같은 엔지니어 팀이 함께합니다."]].map(function (v) {
        return '<div class="card card--pad"><div class="rolecard__ic" style="margin-bottom:var(--s3)">' + ic(v[0], 24) + '</div><h3 style="font-size:18px;margin-bottom:6px">' + v[1] + '</h3><p class="muted">' + v[2] + "</p></div>";
      }).join("") + "</div>" +
      '<div class="card card--pad"><h2 style="font-size:22px;margin-bottom:var(--s4)">연혁</h2><table class="spec"><tbody>' + hist.map(function (h) { return "<tr><th>" + h[0] + "</th><td>" + esc(h[1]) + "</td></tr>"; }).join("") + "</tbody></table></div>" +
      '<div class="card card--pad"><h2 style="font-size:22px;margin-bottom:var(--s4)">인증·등록 현황 <span class="badge badge--warn" style="vertical-align:middle">예시</span></h2><div class="tags">' +
      ["정보보호 관리체계 인증(가상)", "보안기능 확인서(가상)", "벤처기업 확인(가상)", "기업부설연구소(가상)", "소프트웨어 사업자 신고(가상)"].map(function (t) { return '<span class="badge badge--gray" style="padding:6px 12px;font-size:13px">' + t + "</span>"; }).join("") +
      '</div><p class="muted small" style="margin-top:var(--s3)">실제 구축 시 귀사의 인증서 이미지와 번호로 교체합니다.</p></div>' +
      "</div></section>";
  }

  function pageContact(q) {
    var opts = pub(db.products);
    return pageHead('<a href="#/site">홈</a> / 도입 문의', "도입 문의", "남겨주신 내용을 확인한 뒤 담당 엔지니어가 영업일 기준 1~2일 안에 연락드립니다.") +
      '<section class="sec" style="padding-top:var(--s6)"><div class="wrap" style="max-width:760px"><form class="card card--pad form" id="contactForm" novalidate>' +
      '<div class="form-row">' + field("name", "담당자 이름", '<input class="input" name="name" autocomplete="off" placeholder="예: 홍길동">', true) +
      field("company", "회사·기관", '<input class="input" name="company" autocomplete="off" placeholder="예: ○○제조">', true) + "</div>" +
      '<div class="form-row">' + field("email", "업무용 이메일", '<input class="input" type="email" name="email" disabled placeholder="name@회사도메인">', true, "시연용 칸 — 이 시안에서는 입력을 받지 않습니다.") +
      field("phone", "연락처", '<input class="input" type="tel" name="phone" disabled placeholder="010-0000-0000">', true, "시연용 칸 — 실제 구축 시 입력이 열립니다.") + "</div>" +
      '<div class="form-row">' + field("interest", "관심 제품", '<select class="select" name="interest"><option value="">선택해 주세요</option>' + opts.map(function (p) { return '<option value="' + p.id + '"' + (q.product === p.id ? " selected" : "") + ">" + esc(p.name) + "</option>"; }).join("") + '<option value="etc">아직 모르겠어요 (상담 필요)</option></select>', true) +
      field("size", "임직원 규모", '<select class="select" name="size"><option>10~49명</option><option>50~99명</option><option selected>100~499명</option><option>500명 이상</option></select>') + "</div>" +
      field("message", "문의 내용", '<textarea class="textarea" name="message" placeholder="현재 사용 중인 보안 제품, 단말 수, 고민하는 점을 적어 주시면 상담이 빨라집니다."></textarea>', true) +
      '<label class="check"><input type="checkbox" name="agree"> 문의 답변을 위한 개인정보 수집·이용에 동의합니다. (필수)</label>' +
      '<p class="muted small">시연용 화면이라 이메일·연락처 칸은 잠가 두었습니다. 실제 사이트에서는 이 두 칸으로 담당 엔지니어가 회신합니다.</p>' +
      '<div class="form-actions"><button class="btn" type="submit" id="contactSubmit" disabled>문의 남기기</button></div></form></div></section>';
  }
  function field(name, label, control, req, hint) {
    return '<div class="field" data-f="' + name + '"><label>' + esc(label) + (req ? '<span class="req">*</span>' : "") + "</label>" + control +
      (hint ? '<span class="hint">' + hint + "</span>" : "") + '<span class="errmsg">' + esc(label) + "을(를) 입력해 주세요.</span></div>";
  }

  /* =========================================================
     담당자(관리자) 화면
     ========================================================= */
  var SIDE = [
    ["/admin", "home", "대시보드"],
    ["/admin/home", "layout", "메인 화면 설정"],
    ["/admin/products", "box", "제품 관리"],
    ["/admin/cases", "star", "도입 사례 관리"],
    ["/admin/news", "news", "소식·자료 관리"],
    ["/admin/inquiries", "inbox", "문의 관리"]
  ];
  function adminLayout(active, body) {
    var newQ = db.inquiries.filter(function (q) { return q.status === "신규"; }).length;
    var isOn = function (p) { return p === active; };
    return '<div class="admin"><aside class="side"><a class="logo" href="#/admin"><span class="logo__mark">' + ic("shield", 18) + "</span>" + esc(db.settings.companyName) + '</a><div class="side__label">홈페이지 관리</div>' +
      SIDE.map(function (s) { return '<a href="#' + s[0] + '" class="' + (isOn(s[0]) ? "on" : "") + '">' + ic(s[1], 18) + s[2] + (s[0] === "/admin/inquiries" && newQ ? '<span class="cnt">' + newQ + "</span>" : "") + "</a>"; }).join("") +
      '<div class="side__label">바로가기</div><a href="#/site">' + ic("ext", 18) + "홈페이지 보기</a>" +
      '<div class="side__foot">담당자 화면 예시입니다. 실제로는 아임웹 관리자 화면의 게시판 글쓰기로 같은 일을 합니다.</div></aside>' +
      '<div class="admin__body"><nav class="mtabs" aria-label="관리 메뉴">' + SIDE.map(function (s) { return '<a href="#' + s[0] + '" class="' + (isOn(s[0]) ? "on" : "") + '">' + s[2] + (s[0] === "/admin/inquiries" && newQ ? " (" + newQ + ")" : "") + "</a>"; }).join("") + '<a href="#/site">홈페이지 보기</a></nav>' +
      '<main class="main">' + body + "</main></div></div>";
  }
  function head(title, desc, actions) {
    return '<div class="main__head"><div><h1>' + esc(title) + "</h1>" + (desc ? "<p>" + desc + "</p>" : "") + "</div>" + (actions ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + actions + "</div>" : "") + "</div>";
  }
  function renderAdmin(s, q) {
    var a = s[1], id = s[2];
    if (!a) return adminLayout("/admin", adminDash());
    if (a === "home") return adminLayout("/admin/home", adminHome());
    if (a === "products" && id) return adminLayout("/admin/products", productEditor(id));
    if (a === "products") return adminLayout("/admin/products", adminProducts());
    if (a === "cases" && id) return adminLayout("/admin/cases", caseEditor(id));
    if (a === "cases") return adminLayout("/admin/cases", adminCases());
    if (a === "news" && id) return adminLayout("/admin/news", newsEditor(id));
    if (a === "news") return adminLayout("/admin/news", adminNews());
    if (a === "inquiries") return adminLayout("/admin/inquiries", adminInquiries(q));
    return adminLayout("/admin", notFound("#/admin", "대시보드로"));
  }
  function pubBadge(on) { return on ? '<span class="badge badge--ok">공개</span>' : '<span class="badge badge--gray">비공개(작성 중)</span>'; }
  function statusBadge(s) { return '<span class="badge ' + (s === "신규" ? "badge--danger" : s === "상담 중" ? "badge--warn" : "badge--ok") + '">' + esc(s) + "</span>"; }

  function adminDash() {
    var newQ = db.inquiries.filter(function (q) { return q.status === "신규"; });
    var drafts = [].concat(
      db.products.filter(function (x) { return !x.published; }).map(function (x) { return ["제품", x.name, "#/admin/products/" + x.id]; }),
      db.cases.filter(function (x) { return !x.published; }).map(function (x) { return ["사례", x.title, "#/admin/cases/" + x.id]; }),
      db.news.filter(function (x) { return !x.published; }).map(function (x) { return ["소식", x.title, "#/admin/news/" + x.id]; })
    );
    var recentQ = db.inquiries.slice().sort(function (a, b) { return b.date.localeCompare(a.date); }).slice(0, 5);
    return head("안녕하세요, 홈페이지 담당자님", "오늘 확인할 일과 홈페이지 현황입니다.", '<a class="btn btn--line btn--sm" href="#/site">' + ic("ext", 16) + '홈페이지 보기</a><a class="btn btn--sm" href="#/admin/products/new">' + ic("plus", 16) + "제품 등록</a>") +
      '<div class="kpis">' +
      kpi("#/admin/inquiries", newQ.length, "새 문의", newQ.length ? "var(--danger)" : "") +
      kpi("#/admin/products", pub(db.products).length + " / " + db.products.length, "공개 제품 / 전체") +
      kpi("#/admin/cases", pub(db.cases).length + " / " + db.cases.length, "공개 사례 / 전체") +
      kpi("#/admin/news", drafts.length, "작성 중인 글") + "</div>" +
      '<div class="dash">' +
      '<section class="card card--pad"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--s3)"><h2 style="font-size:17px">최근 문의</h2><a class="small" style="color:var(--brand);font-weight:600" href="#/admin/inquiries">전체 →</a></div>' +
      (recentQ.length ? '<div class="qlist">' + recentQ.map(function (q) { var p = findP(q.interest); return '<a class="qrow" href="#/admin/inquiries"><span class="qrow__t"><b>' + esc(q.company) + " · " + esc(q.name) + '</b><span class="muted small" style="display:block">' + esc(p ? p.name : "상담 필요") + " · " + esc(q.message) + "</span></span>" + statusBadge(q.status) + "</a>"; }).join("") + "</div>" : emptyBox("아직 문의가 없습니다", "")) + "</section>" +
      '<section class="card card--pad"><h2 style="font-size:17px;margin-bottom:var(--s3)">공개 전 확인할 글</h2>' +
      (drafts.length ? '<div style="display:grid;gap:8px">' + drafts.map(function (d) { return '<a class="draft" href="' + d[2] + '"><span class="badge badge--gray">' + d[0] + '</span><span class="draft__t">' + esc(d[1]) + '</span><span class="muted small draft__go">편집 →</span></a>'; }).join("") + "</div>" : emptyBox("작성 중인 글이 없습니다", "모든 글이 공개 상태입니다.")) +
      '<div class="notice" style="margin:var(--s4) 0 0">' + ic("info", 18) + "<span>‘비공개’ 글은 홈페이지에 보이지 않습니다. 내용을 다 채운 뒤 ‘홈페이지에 공개’를 켜 주세요.</span></div></section></div>";
  }
  function kpi(href, v, label, color) {
    return '<a href="' + href + '"><div class="card"><b' + (color ? ' style="color:' + color + '"' : "") + ">" + v + "</b><span>" + label + "</span></div></a>";
  }

  /* 메인 화면 설정 */
  function adminHome() {
    var st = db.settings;
    return head("메인 화면 설정", "홈페이지 첫 화면의 큰 문구와 숫자를 바꿉니다. 저장하면 바로 반영됩니다.", '<a class="btn btn--line btn--sm" href="#/site">' + ic("ext", 16) + "메인 화면 보기</a>") +
      '<form class="card card--pad form" id="homeForm" novalidate>' +
      field("heroEyebrow", "작은 머리글", '<input class="input" name="heroEyebrow" value="' + esc(st.heroEyebrow) + '">') +
      field("heroTitle", "큰 문구", '<textarea class="textarea" name="heroTitle" style="min-height:80px">' + esc(st.heroTitle) + "</textarea>", true, "줄바꿈을 넣으면 화면에서도 줄이 바뀝니다.") +
      field("heroSub", "설명 문장", '<textarea class="textarea" name="heroSub" style="min-height:80px">' + esc(st.heroSub) + "</textarea>") +
      field("ctaLabel", "상담 버튼 글자", '<input class="input" name="ctaLabel" value="' + esc(st.ctaLabel) + '">', true) +
      '<div class="field"><label>숫자로 보는 회사 (4칸)</label><div class="statset">' +
      st.stats.map(function (x, i) {
        return '<fieldset class="statbox"><legend><span class="statbox__no">' + (i + 1) + "</span>" + (i + 1) + "번째 칸</legend>" +
          '<label class="statbox__f"><span>숫자</span><input class="input" name="sv' + i + '" value="' + esc(x.value) + '"></label>' +
          '<label class="statbox__f"><span>설명</span><input class="input" name="sl' + i + '" value="' + esc(x.label) + '"></label>' +
          '<span class="statbox__pv">미리보기 · <b>' + esc(x.value) + "</b> " + esc(x.label) + "</span></fieldset>";
      }).join("") +
      '</div><span class="hint">실제 수치로만 채워 주세요. 확인되지 않은 숫자는 넣지 않는 것을 권합니다.</span></div>' +
      '<div class="notice" style="margin:0">' + ic("info", 18) + '<span>메인에 보일 제품·사례는 <a href="#/admin/products" style="font-weight:700;text-decoration:underline">제품 관리</a>·<a href="#/admin/cases" style="font-weight:700;text-decoration:underline">사례 관리</a>의 ‘메인 노출’ 스위치로 고릅니다. (각 최대 3개)</span></div>' +
      '<div class="form-actions"><button class="btn" type="submit">저장하고 반영</button></div></form>';
  }

  /* 목록 공통 */
  function orderBtns(kind, item, i, len) {
    return '<span class="order"><button class="icon-btn" type="button" data-act="move" data-kind="' + kind + '" data-id="' + item.id + '" data-dir="-1" aria-label="위로" ' + (i === 0 ? "disabled" : "") + ">" + ic("up", 16) + '</button><button class="icon-btn" type="button" data-act="move" data-kind="' + kind + '" data-id="' + item.id + '" data-dir="1" aria-label="아래로" ' + (i === len - 1 ? "disabled" : "") + ">" + ic("down", 16) + "</button></span>";
  }
  function sw(kind, item, prop, label) {
    return '<label class="switch"><input type="checkbox" data-act="toggle" data-kind="' + kind + '" data-id="' + item.id + '" data-prop="' + prop + '"' + (item[prop] ? " checked" : "") + '><span class="switch__track"></span><span class="sr-only">' + label + "</span></label>";
  }
  function adminProducts() {
    var list = db.products.slice().sort(byOrder);
    return head("제품 관리", "순서 화살표로 홈페이지 노출 순서를 바꾸고, 스위치로 공개 여부를 정합니다.", '<a class="btn btn--sm" href="#/admin/products/new">' + ic("plus", 16) + "새 제품 등록</a>") +
      (list.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>순서</th><th>제품</th><th>분류</th><th>공개</th><th>메인 노출</th><th>수정일</th><th></th></tr></thead><tbody>' +
        list.map(function (p, i) {
          return '<tr><td data-label="순서">' + orderBtns("products", p, i, list.length) + '</td><td class="t-main"><div style="display:flex;gap:10px;align-items:center"><span style="width:34px;height:34px;border-radius:8px;display:grid;place-items:center;color:#fff;background:' + p.color + ';flex:none">' + ic(p.icon, 18) + '</span><div><div class="t-title">' + esc(p.name) + '</div><div class="t-sub">' + esc(p.summary) + "</div></div></div></td>" +
            '<td data-label="분류">' + esc(p.category) + '</td><td data-label="공개">' + sw("products", p, "published", "홈페이지 공개") + '</td><td data-label="메인 노출">' + sw("products", p, "featured", "메인 노출") + '</td><td data-label="수정일">' + fmtDate(p.updated) + "</td>" +
            '<td data-label="관리"><div class="row-actions"><a class="btn btn--line btn--sm" href="#/admin/products/' + p.id + '">' + ic("edit", 14) + '편집</a><button class="btn btn--danger btn--sm" type="button" data-act="del" data-kind="products" data-id="' + p.id + '">' + ic("trash", 14) + "</button></div></td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyBox("등록된 제품이 없습니다", "‘새 제품 등록’으로 첫 제품을 추가해 보세요.", '<p style="margin-top:12px"><a class="btn" href="#/admin/products/new">새 제품 등록</a></p>'));
  }
  function adminCases() {
    var list = db.cases.slice().sort(byOrder);
    return head("도입 사례 관리", "고민 → 해결 → 성과 순서로 적으면 홈페이지에 같은 모양으로 정리됩니다.", '<a class="btn btn--sm" href="#/admin/cases/new">' + ic("plus", 16) + "새 사례 등록</a>") +
      (list.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>순서</th><th>사례</th><th>업종</th><th>공개</th><th>메인 노출</th><th></th></tr></thead><tbody>' +
        list.map(function (c, i) {
          return '<tr><td data-label="순서">' + orderBtns("cases", c, i, list.length) + '</td><td class="t-main"><div class="t-title">' + esc(c.title) + '</div><div class="t-sub">' + esc(c.client) + " · " + esc(c.period) + "</div></td>" +
            '<td data-label="업종"><span class="badge">' + esc(c.industry) + '</span></td><td data-label="공개">' + sw("cases", c, "published", "홈페이지 공개") + '</td><td data-label="메인 노출">' + sw("cases", c, "featured", "메인 노출") + "</td>" +
            '<td data-label="관리"><div class="row-actions"><a class="btn btn--line btn--sm" href="#/admin/cases/' + c.id + '">' + ic("edit", 14) + '편집</a><button class="btn btn--danger btn--sm" type="button" data-act="del" data-kind="cases" data-id="' + c.id + '">' + ic("trash", 14) + "</button></div></td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyBox("등록된 사례가 없습니다", "", '<p style="margin-top:12px"><a class="btn" href="#/admin/cases/new">새 사례 등록</a></p>'));
  }
  function adminNews() {
    var list = db.news.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    return head("소식·자료 관리", "공지·보도자료·자료실 글을 씁니다. 최신 날짜 순으로 홈페이지에 보입니다.", '<a class="btn btn--sm" href="#/admin/news/new">' + ic("plus", 16) + "새 글 쓰기</a>") +
      (list.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>구분</th><th>제목</th><th>날짜</th><th>공개</th><th></th></tr></thead><tbody>' +
        list.map(function (n) {
          return '<tr><td data-label="구분"><span class="badge badge--gray">' + esc(n.type) + '</span></td><td class="t-main"><div class="t-title">' + esc(n.title) + '</div></td><td data-label="날짜">' + fmtDate(n.date) + '</td><td data-label="공개">' + sw("news", n, "published", "홈페이지 공개") + "</td>" +
            '<td data-label="관리"><div class="row-actions"><a class="btn btn--line btn--sm" href="#/admin/news/' + n.id + '">' + ic("edit", 14) + '편집</a><button class="btn btn--danger btn--sm" type="button" data-act="del" data-kind="news" data-id="' + n.id + '">' + ic("trash", 14) + "</button></div></td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyBox("등록된 글이 없습니다", "", '<p style="margin-top:12px"><a class="btn" href="#/admin/news/new">새 글 쓰기</a></p>'));
  }
  function adminInquiries(q) {
    var f = q.status || "전체";
    var all = db.inquiries.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
    var list = all.filter(function (x) { return f === "전체" || x.status === f; });
    var cnt = function (s) { return all.filter(function (x) { return x.status === s; }).length; };
    return head("문의 관리", "홈페이지 ‘도입 문의’로 들어온 내용입니다. 진행 상태를 바꿔 두면 팀원과 함께 보기 쉽습니다.") +
      '<div class="filters">' + ["전체", "신규", "상담 중", "완료"].map(function (s) { return '<a class="chip ' + (s === f ? "on" : "") + '" href="#/admin/inquiries' + (s === "전체" ? "" : "?status=" + encodeURIComponent(s)) + '">' + s + " " + (s === "전체" ? all.length : cnt(s)) + "</a>"; }).join("") + "</div>" +
      (list.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>접수일</th><th>회사 · 담당자</th><th>관심 제품</th><th>규모</th><th>상태</th></tr></thead><tbody>' +
        list.map(function (x) {
          var p = findP(x.interest);
          return '<tr><td data-label="접수일">' + fmtDate(x.date) + '</td><td class="t-main"><div class="t-title">' + esc(x.company) + " · " + esc(x.name) + '</div><div class="t-sub" style="white-space:normal;max-width:460px">' + esc(x.message) + "</div></td>" +
            '<td data-label="관심 제품">' + esc(p ? p.name : "상담 필요") + '</td><td data-label="규모">' + esc(x.size) + "</td>" +
            '<td data-label="상태"><select class="select" style="width:auto;padding:6px 10px" data-act="status" data-id="' + x.id + '" aria-label="진행 상태">' + ["신규", "상담 중", "완료"].map(function (s) { return "<option" + (s === x.status ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></td></tr>";
        }).join("") + "</tbody></table></div>"
        : emptyBox(f === "전체" ? "아직 들어온 문의가 없습니다" : "‘" + f + "’ 상태의 문의가 없습니다", "홈페이지 도입 문의에서 남긴 내용이 여기에 쌓입니다."));
  }

  /* 편집기 */
  var COLORS = ["#2563eb", "#0d9488", "#7c3aed", "#0891b2", "#db2777", "#ea580c", "#16a34a", "#475569"];
  var ICONS = ["shield", "globe", "chart", "key", "doc", "search", "refresh", "eye"];
  function productEditor(id) {
    var isNew = id === "new";
    var p = isNew ? { id: "", name: "", category: db.categories[0], summary: "", description: "", features: [], specs: [], published: true, featured: false, color: COLORS[0], icon: "shield" } : findP(id);
    if (!p) return notFound("#/admin/products", "제품 관리로");
    return head(isNew ? "새 제품 등록" : "제품 편집", '<a href="#/admin/products" style="color:var(--brand)">← 제품 관리</a>', !isNew && p.published ? '<a class="btn btn--line btn--sm" href="#/products/' + p.id + '">' + ic("ext", 16) + "홈페이지에서 보기</a>" : "") +
      '<div class="editor"><form class="card card--pad form" id="productForm" data-id="' + esc(p.id) + '" novalidate>' +
      '<div class="form-row">' + field("name", "제품 이름", '<input class="input" name="name" value="' + esc(p.name) + '" placeholder="예: 온가드 메일 보안">', true) +
      field("category", "분류", '<select class="select" name="category">' + db.categories.map(function (c) { return "<option" + (c === p.category ? " selected" : "") + ">" + esc(c) + "</option>"; }).join("") + "</select>") + "</div>" +
      field("summary", "한 줄 소개", '<input class="input" name="summary" value="' + esc(p.summary) + '" placeholder="목록 카드에 보이는 한 문장">', true) +
      field("description", "자세한 설명", '<textarea class="textarea" name="description">' + esc(p.description) + "</textarea>") +
      field("features", "주요 기능", '<textarea class="textarea" name="features" placeholder="한 줄에 하나씩">' + esc(p.features.join("\n")) + "</textarea>", false, "한 줄에 기능 하나씩 적으면 체크 목록으로 보입니다.") +
      field("specs", "도입 형태·사양", '<textarea class="textarea" name="specs" placeholder="항목 : 내용">' + esc(p.specs.map(function (s) { return s[0] + " : " + s[1]; }).join("\n")) + "</textarea>", false, "‘항목 : 내용’ 형식으로 한 줄씩 적으면 표로 정리됩니다.") +
      '<div class="form-row"><div class="field"><label>대표 색</label><div class="checks">' + COLORS.map(function (c) { return '<label class="check" title="' + c + '"><input type="radio" name="color" value="' + c + '"' + (c === p.color ? " checked" : "") + '><span style="width:22px;height:22px;border-radius:6px;background:' + c + '"></span></label>'; }).join("") + "</div></div>" +
      '<div class="field"><label>아이콘</label><div class="checks">' + ICONS.map(function (n) { return '<label class="check"><input type="radio" name="icon" value="' + n + '"' + (n === p.icon ? " checked" : "") + ">" + ic(n, 20) + "</label>"; }).join("") + "</div></div></div>" +
      '<div class="checks" style="gap:var(--s5)"><label class="switch"><input type="checkbox" name="published"' + (p.published ? " checked" : "") + '><span class="switch__track"></span>홈페이지에 공개</label>' +
      '<label class="switch"><input type="checkbox" name="featured"' + (p.featured ? " checked" : "") + '><span class="switch__track"></span>메인 화면에 노출</label></div>' +
      '<div class="form-actions"><a class="btn btn--line" href="#/admin/products">취소</a><button class="btn" type="submit">' + (isNew ? "등록하기" : "저장하기") + "</button></div></form>" +
      '<div class="preview"><div class="preview__label">홈페이지에 이렇게 보입니다 (미리보기)</div><div id="preview"></div></div></div>';
  }
  function readProductForm(f) {
    var fd = new FormData(f);
    return {
      name: (fd.get("name") || "").trim(), category: fd.get("category"), summary: (fd.get("summary") || "").trim(),
      description: (fd.get("description") || "").trim(),
      features: String(fd.get("features") || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean),
      specs: String(fd.get("specs") || "").split("\n").map(function (s) { var i = s.indexOf(":"); return i > 0 ? [s.slice(0, i).trim(), s.slice(i + 1).trim()] : null; }).filter(function (x) { return x && x[0]; }),
      color: fd.get("color") || COLORS[0], icon: fd.get("icon") || "shield",
      published: !!fd.get("published"), featured: !!fd.get("featured")
    };
  }
  function caseEditor(id) {
    var isNew = id === "new";
    var c = isNew ? { id: "", title: "", client: "", period: "", industry: db.industries[0], products: [], challenge: "", solution: "", results: [], published: true, featured: false } : findC(id);
    if (!c) return notFound("#/admin/cases", "사례 관리로");
    return head(isNew ? "새 사례 등록" : "사례 편집", '<a href="#/admin/cases" style="color:var(--brand)">← 도입 사례 관리</a>', !isNew && c.published ? '<a class="btn btn--line btn--sm" href="#/cases/' + c.id + '">' + ic("ext", 16) + "홈페이지에서 보기</a>" : "") +
      '<div class="editor"><form class="card card--pad form" id="caseForm" data-id="' + esc(c.id) + '" novalidate>' +
      field("title", "사례 제목", '<input class="input" name="title" value="' + esc(c.title) + '" placeholder="성과가 드러나는 한 문장">', true) +
      '<div class="form-row">' + field("client", "고객 표기", '<input class="input" name="client" value="' + esc(c.client) + '" placeholder="예: A 손해보험사">', true, "고객사 동의 전에는 익명으로 적어 주세요.") +
      field("industry", "업종", '<select class="select" name="industry">' + db.industries.map(function (x) { return "<option" + (x === c.industry ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + "</select>") + "</div>" +
      field("period", "수행 기간", '<input class="input" name="period" value="' + esc(c.period) + '" placeholder="예: 2025.03 ~ 2025.06">') +
      '<div class="field"><label>사용한 제품</label><div class="checks">' + db.products.slice().sort(byOrder).map(function (p) { return '<label class="check"><input type="checkbox" name="products" value="' + p.id + '"' + (c.products.indexOf(p.id) >= 0 ? " checked" : "") + ">" + esc(p.name) + "</label>"; }).join("") + '</div><span class="hint">체크한 제품의 상세 페이지에 이 사례가 자동으로 연결됩니다.</span></div>' +
      field("challenge", "① 어떤 고민이 있었나요", '<textarea class="textarea" name="challenge">' + esc(c.challenge) + "</textarea>", true) +
      field("solution", "② 어떻게 풀었나요", '<textarea class="textarea" name="solution">' + esc(c.solution) + "</textarea>") +
      field("results", "③ 무엇이 달라졌나요", '<textarea class="textarea" name="results" placeholder="한 줄에 성과 하나씩">' + esc(c.results.join("\n")) + "</textarea>", false, "고객사가 확인한 수치만 적어 주세요.") +
      '<div class="checks" style="gap:var(--s5)"><label class="switch"><input type="checkbox" name="published"' + (c.published ? " checked" : "") + '><span class="switch__track"></span>홈페이지에 공개</label>' +
      '<label class="switch"><input type="checkbox" name="featured"' + (c.featured ? " checked" : "") + '><span class="switch__track"></span>메인 화면에 노출</label></div>' +
      '<div class="form-actions"><a class="btn btn--line" href="#/admin/cases">취소</a><button class="btn" type="submit">' + (isNew ? "등록하기" : "저장하기") + "</button></div></form>" +
      '<div class="preview"><div class="preview__label">홈페이지에 이렇게 보입니다 (미리보기)</div><div id="preview"></div></div></div>';
  }
  function readCaseForm(f) {
    var fd = new FormData(f);
    var lines = function (k) { return String(fd.get(k) || "").split("\n").map(function (s) { return s.trim(); }).filter(Boolean); };
    return {
      title: (fd.get("title") || "").trim(), client: (fd.get("client") || "").trim(), period: (fd.get("period") || "").trim(),
      industry: fd.get("industry"), products: fd.getAll("products"),
      challenge: (fd.get("challenge") || "").trim(), solution: (fd.get("solution") || "").trim(), results: lines("results"),
      published: !!fd.get("published"), featured: !!fd.get("featured")
    };
  }
  function newsEditor(id) {
    var isNew = id === "new";
    var n = isNew ? { id: "", type: "공지", title: "", date: today(), body: "", published: true } : findN(id);
    if (!n) return notFound("#/admin/news", "소식 관리로");
    return head(isNew ? "새 글 쓰기" : "글 편집", '<a href="#/admin/news" style="color:var(--brand)">← 소식·자료 관리</a>') +
      '<form class="card card--pad form" id="newsForm" data-id="' + esc(n.id) + '" novalidate style="max-width:820px">' +
      '<div class="form-row">' + field("type", "구분", '<select class="select" name="type">' + ["공지", "보도자료", "자료실"].map(function (t) { return "<option" + (t === n.type ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select>") +
      field("date", "게시일", '<input class="input" type="date" name="date" value="' + esc(n.date) + '">', true) + "</div>" +
      field("title", "제목", '<input class="input" name="title" value="' + esc(n.title) + '">', true) +
      field("body", "본문", '<textarea class="textarea" name="body" style="min-height:180px">' + esc(n.body) + "</textarea>", true) +
      '<label class="switch"><input type="checkbox" name="published"' + (n.published ? " checked" : "") + '><span class="switch__track"></span>홈페이지에 공개</label>' +
      '<div class="form-actions"><a class="btn btn--line" href="#/admin/news">취소</a><button class="btn" type="submit">' + (isNew ? "등록하기" : "저장하기") + "</button></div></form>";
  }

  /* ---------- 검증 ---------- */
  function validate(form, names) {
    var ok = true, first = null;
    names.forEach(function (n) {
      var el = form.elements[n], fld = form.querySelector('[data-f="' + n + '"]');
      var bad = !el || !String(el.value || "").trim();
      if (fld) fld.classList.toggle("err", bad);
      if (bad) { ok = false; if (!first) first = el; }
    });
    if (first) first.focus();
    return ok;
  }
  function limitFeatured(list, item) {
    if (!item.featured) return true;
    var n = list.filter(function (x) { return x.featured && x.id !== item.id; }).length;
    return n < 3;
  }

  /* ---------- 렌더 후 바인딩 ---------- */
  function afterRender(r) {
    var s = r.seg;
    if (s[0] === "products" && !s[1]) {
      var box = document.getElementById("results"), inp = document.getElementById("pSearch");
      box.innerHTML = productResults(r.q.cat);
      inp.addEventListener("input", function () { box.innerHTML = productResults(r.q.cat, inp.value); });
    }
    if (s[0] === "cases" && !s[1]) {
      var box2 = document.getElementById("results"), inp2 = document.getElementById("cSearch");
      box2.innerHTML = caseResults(r.q.ind);
      inp2.addEventListener("input", function () { box2.innerHTML = caseResults(r.q.ind, inp2.value); });
    }
    var pf = document.getElementById("productForm");
    if (pf) {
      var upd = function () { var v = readProductForm(pf); v.id = pf.dataset.id || "preview"; v.name = v.name || "제품 이름"; v.summary = v.summary || "한 줄 소개가 여기에 보입니다."; document.getElementById("preview").innerHTML = productCard(v).replace(/href="[^"]*"/, 'href="javascript:void(0)"'); };
      pf.addEventListener("input", upd); pf.addEventListener("change", upd); upd();
    }
    var cf = document.getElementById("caseForm");
    if (cf) {
      var upd2 = function () { var v = readCaseForm(cf); v.id = cf.dataset.id || "preview"; v.title = v.title || "사례 제목"; v.client = v.client || "고객 표기"; if (!v.results.length) v.results = ["성과 첫 줄이 여기에 보입니다."]; document.getElementById("preview").innerHTML = caseCard(v).replace(/href="[^"]*"/, 'href="javascript:void(0)"'); };
      cf.addEventListener("input", upd2); cf.addEventListener("change", upd2); upd2();
    }
    var hf = document.getElementById("homeForm");
    if (hf) hf.addEventListener("input", function (e) {
      var box = e.target.closest(".statbox"); if (!box) return;
      var ins = box.querySelectorAll("input");
      box.querySelector(".statbox__pv").innerHTML = "미리보기 · <b>" + esc(ins[0].value) + "</b> " + esc(ins[1].value);
    });
    var ctf = document.getElementById("contactForm");
    if (ctf) {
      var btn = document.getElementById("contactSubmit");
      var chk = function () { btn.disabled = !ctf.elements.agree.checked; };
      ctf.addEventListener("change", chk); chk();
    }
  }

  /* ---------- 자료 내려받기: 브라우저에서 1쪽짜리 PDF를 만들어 저장 ---------- */
  function pdfName(title) { return String(title).replace(/\s*\(PDF\)\s*$/, "").replace(/[\\/:*?"<>|]/g, "") + ".pdf"; }
  function makePdf(title, sub, lines) {
    var W = 1240, H = 1754, cv = document.createElement("canvas"), g = cv.getContext("2d"), F = getComputedStyle(document.body).fontFamily;
    cv.width = W; cv.height = H;
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#0b1d33"; g.fillRect(0, 0, W, 220);
    g.fillStyle = "#7dd3fc"; g.font = "600 30px " + F; g.fillText(db.settings.companyName + " · " + sub, 100, 95);
    g.fillStyle = "#fff"; g.font = "800 52px " + F; g.fillText(title, 100, 170, W - 200);
    var y = 320;
    lines.forEach(function (ln) {
      var head = ln.charAt(0) === "#", txt = head ? ln.slice(1) : ln;
      g.font = (head ? "700 36px " : "400 30px ") + F; g.fillStyle = head ? "#0f172a" : "#334155";
      if (head) y += 20;
      var cur = "";
      for (var i = 0; i < txt.length; i++) {
        if (g.measureText(cur + txt[i]).width > W - 200) { g.fillText(cur, 100, y); y += 50; cur = ""; }
        cur += txt[i];
      }
      if (cur) { g.fillText(cur, 100, y); y += head ? 60 : 50; }
    });
    g.fillStyle = "#e2e8f0"; g.fillRect(100, H - 130, W - 200, 2);
    g.fillStyle = "#64748b"; g.font = "400 24px " + F; g.fillText("제안용 시안 · 모든 내용은 가상입니다. 실제 구축 시 귀사 자료로 교체됩니다.", 100, H - 80);
    var jpg = atob(cv.toDataURL("image/jpeg", 0.85).split(",")[1]);
    var content = "q 595 0 0 842 0 0 cm /Im0 Do Q";
    var objs = [
      "<< /Type /Catalog /Pages 2 0 R >>",
      "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>",
      "<< /Type /XObject /Subtype /Image /Width " + W + " /Height " + H + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpg.length + " >>\nstream\n" + jpg + "\nendstream",
      "<< /Length " + content.length + " >>\nstream\n" + content + "\nendstream"
    ];
    var out = "%PDF-1.4\n", offs = [];
    objs.forEach(function (o, i) { offs.push(out.length); out += (i + 1) + " 0 obj\n" + o + "\nendobj\n"; });
    var xref = out.length;
    out += "xref\n0 " + (objs.length + 1) + "\n0000000000 65535 f \n" + offs.map(function (o) { return String(o).padStart(10, "0") + " 00000 n \n"; }).join("") +
      "trailer\n<< /Size " + (objs.length + 1) + " /Root 1 0 R >>\nstartxref\n" + xref + "\n%%EOF";
    var bytes = new Uint8Array(out.length);
    for (var i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return new Blob([bytes], { type: "application/pdf" });
  }
  function downloadDoc(kind, id) {
    var title, sub, lines;
    if (kind === "product") {
      var p = findP(id); if (!p) return;
      title = p.name + " 소개서"; sub = "제품 소개서";
      lines = ["#" + p.summary, p.description, "#주요 기능"].concat(p.features.map(function (f) { return "· " + f; }), ["#도입 형태·사양"], p.specs.map(function (s) { return "· " + s[0] + " : " + s[1]; }));
    } else {
      var n = findN(id); if (!n) return;
      title = n.title.replace(/\s*\(PDF\)\s*$/, ""); sub = "자료실";
      lines = ["#자료 소개", n.body, "#이 자료에 담긴 내용"].concat(
        /점검표/.test(n.title) ? ["□ 핵심 데이터 백업 주기가 정해져 있다", "□ 백업본 중 하나는 수정·삭제가 불가능하게 보관된다", "□ 최근 6개월 안에 복구 훈련을 해 봤다", "□ 백업 실패 알림을 받는 담당자가 정해져 있다", "□ 복구 순서(어느 서버부터)가 문서로 정리돼 있다"]
          : ["· 제품군별 주요 기능 요약", "· 구축형·클라우드형 도입 형태 비교", "· 업종별 도입 사례 요약"]);
    }
    var a = document.createElement("a"), url = URL.createObjectURL(makePdf(title, sub, lines));
    a.href = url; a.download = pdfName(title); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast("‘" + pdfName(title) + "’ 파일을 내려받았습니다.");
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act]");
    if (!t) return;
    var act = t.dataset.act;
    if (act === "menu") { document.getElementById("gnb").classList.toggle("open"); return; }
    if (act === "download") { downloadDoc(t.dataset.kind, t.dataset.id); return; }
    if (act === "move") {
      var list = db[t.dataset.kind].slice().sort(byOrder), i = list.findIndex(function (x) { return x.id === t.dataset.id; }), j = i + Number(t.dataset.dir);
      if (j < 0 || j >= list.length) return;
      var tmp = list[i].order; list[i].order = list[j].order; list[j].order = tmp;
      if (list[i].order === list[j].order) { list.forEach(function (x, k) { x.order = k + 1; }); }
      save(); render(); toast("노출 순서를 바꿨습니다. 홈페이지에도 같은 순서로 보입니다.");
      return;
    }
    if (act === "del") {
      var kind = t.dataset.kind, item = db[kind].find(function (x) { return x.id === t.dataset.id; });
      if (!item || !confirm("‘" + (item.name || item.title) + "’을(를) 삭제할까요? 되돌릴 수 없습니다.")) return;
      db[kind] = db[kind].filter(function (x) { return x.id !== item.id; });
      if (kind === "products") db.cases.forEach(function (c) { c.products = c.products.filter(function (pid) { return pid !== item.id; }); });
      save(); render(); toast("삭제했습니다.");
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.dataset && t.dataset.act === "toggle") {
      var kind = t.dataset.kind, item = db[kind].find(function (x) { return x.id === t.dataset.id; });
      var prop = t.dataset.prop;
      if (prop === "featured" && t.checked && !limitFeatured(db[kind], { id: item.id, featured: true })) {
        t.checked = false; toast("메인 노출은 최대 3개까지입니다. 다른 항목을 먼저 끄세요."); return;
      }
      item[prop] = t.checked;
      if (item.updated !== undefined) item.updated = today();
      save();
      toast(prop === "published" ? (t.checked ? "홈페이지에 공개했습니다." : "비공개로 바꿨습니다. 홈페이지에서 숨겨집니다.") : (t.checked ? "메인 화면에 노출합니다." : "메인 화면에서 뺐습니다."));
      return;
    }
    if (t.dataset && t.dataset.act === "status") {
      var q = db.inquiries.find(function (x) { return x.id === t.dataset.id; });
      q.status = t.value; save(); render(); toast("상태를 ‘" + t.value + "’(으)로 바꿨습니다.");
    }
  });
  document.addEventListener("submit", function (e) {
    var f = e.target; e.preventDefault();
    if (f.id === "contactForm") {
      if (!validate(f, ["name", "company", "interest", "message"])) return;
      var fd = new FormData(f);
      db.inquiries.unshift({ id: newId("q"), date: today(), name: fd.get("name").trim(), company: fd.get("company").trim(), interest: fd.get("interest"), size: fd.get("size"), message: fd.get("message").trim(), status: "신규" });
      save();
      document.getElementById("app").querySelector(".sec .wrap").innerHTML = '<div class="card card--pad" style="text-align:center;padding:var(--s7) var(--s5)"><div class="rolecard__ic" style="margin:0 auto var(--s4);background:var(--ok-bg);color:var(--ok)">' + ic("check", 28) + '</div><h2 style="font-size:22px">문의가 접수되었습니다</h2><p class="muted" style="margin:8px 0 var(--s5)">담당 엔지니어가 확인 후 연락드립니다.</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><a class="btn btn--line" href="#/site">홈으로</a><a class="btn" href="#/admin/inquiries?role=admin">담당자 화면에서 확인하기 →</a></div></div>';
      toast("문의가 접수되었습니다.");
      return;
    }
    if (f.id === "homeForm") {
      if (!validate(f, ["heroTitle", "ctaLabel"])) return;
      var st = db.settings, el = f.elements;
      st.heroEyebrow = el.heroEyebrow.value.trim(); st.heroTitle = el.heroTitle.value.trim(); st.heroSub = el.heroSub.value.trim(); st.ctaLabel = el.ctaLabel.value.trim();
      st.stats = st.stats.map(function (x, i) { return { value: el["sv" + i].value.trim(), label: el["sl" + i].value.trim() }; });
      save(); toast("메인 화면에 반영했습니다."); go("#/site");
      return;
    }
    if (f.id === "productForm") {
      if (!validate(f, ["name", "summary"])) return;
      var v = readProductForm(f), id = f.dataset.id, p;
      if (id) p = findP(id); else { p = { id: newId("p"), order: Math.max.apply(null, db.products.map(function (x) { return x.order; }).concat(0)) + 1 }; db.products.push(p); }
      if (!limitFeatured(db.products, { id: p.id, featured: v.featured })) { v.featured = false; toast("메인 노출은 최대 3개라 이번엔 메인에서 제외했습니다."); }
      if (!v.description) v.description = v.summary;
      Object.assign(p, v, { updated: today() });
      save(); setTimeout(function () { toast(id ? "저장했습니다. 홈페이지에 바로 반영됩니다." : "새 제품을 등록했습니다." + (v.published ? " 제품 목록에서 확인해 보세요." : " (비공개)")); }, 30);
      go("#/admin/products");
      return;
    }
    if (f.id === "caseForm") {
      if (!validate(f, ["title", "client", "challenge"])) return;
      var cv = readCaseForm(f), cid = f.dataset.id, c;
      if (cid) c = findC(cid); else { c = { id: newId("c"), order: Math.max.apply(null, db.cases.map(function (x) { return x.order; }).concat(0)) + 1, date: today() }; db.cases.push(c); }
      if (!limitFeatured(db.cases, { id: c.id, featured: cv.featured })) cv.featured = false;
      Object.assign(c, cv);
      save(); setTimeout(function () { toast(cid ? "사례를 저장했습니다." : "새 사례를 등록했습니다."); }, 30);
      go("#/admin/cases");
      return;
    }
    if (f.id === "newsForm") {
      if (!validate(f, ["title", "date", "body"])) return;
      var nfd = new FormData(f), nid = f.dataset.id, n;
      if (nid) n = findN(nid); else { n = { id: newId("n") }; db.news.push(n); }
      Object.assign(n, { type: nfd.get("type"), date: nfd.get("date"), title: nfd.get("title").trim(), body: nfd.get("body").trim(), published: !!nfd.get("published") });
      save(); setTimeout(function () { toast("글을 저장했습니다."); }, 30);
      go("#/admin/news");
    }
  });
  document.addEventListener("input", function (e) {
    var fld = e.target.closest && e.target.closest(".field.err");
    if (fld && String(e.target.value).trim()) fld.classList.remove("err");
  });

  document.getElementById("resetBtn").addEventListener("click", function () {
    if (!confirm("등록·수정한 내용을 모두 지우고 처음 상태로 되돌릴까요?")) return;
    reset(); render(); toast("데모를 처음 상태로 되돌렸습니다.");
  });

  function syncBar() { document.documentElement.style.setProperty("--bar", document.querySelector(".demobar").offsetHeight + "px"); }
  window.addEventListener("resize", syncBar);
  syncBar();

  load();
  window.addEventListener("hashchange", render);
  render();
})();
