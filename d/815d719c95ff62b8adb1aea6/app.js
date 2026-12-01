/* 중고차 검수 리포트 — 제안용 시안. 데이터는 이 브라우저(localStorage)에만 저장됩니다. */
(function () {
  'use strict';
  const KEY = 'carcheck-demo-v2';
  const UIKEY = 'carcheck-demo-ui2';
  const REPORT_HOST = 'https://report.carcheck.example'; // 표시용 가상 도메인(실제 구축 시 발주처 도메인)
  const clone = o => JSON.parse(JSON.stringify(o));
  const $ = s => document.querySelector(s);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let db; // 아래 '시작'에서 불러온다 (도우미 함수 정의 이후)
  let ui = Object.assign({ role: 'staff', staffId: 's1', branch: 'all' }, JSON.parse(localStorage.getItem(UIKEY) || '{}'));

  function load() {
    let d;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { d = null; }
    if (!d) { d = clone(window.SEED); freezeMissingSnaps(d); }
    if (!d.hq) d.hq = clone(window.SEED.hq);
    return d;
  }
  function freezeMissingSnaps(d) {
    d.cars.forEach(c => {
      if (!c.report) return;
      if (!c.report.snap) { c.report.snap = snapshot(c, d.scoreConfig, d); c.report.snap.at = c.report.issuedAt; }
      // 시연 날짜와 무관하게 시드 리포트가 '만료'로 보이지 않게
      if (!c.report.revoked && c.report.expiresAt < today()) c.report.expiresAt = addDays(today(), 30);
    });
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); return true; }
    catch (e) { toast('저장 공간이 부족합니다. 사진 수를 줄여 주세요.', 'warn'); return false; }
  }
  function saveUI() { localStorage.setItem(UIKEY, JSON.stringify(ui)); }

  /* ---------- 도우미 ---------- */
  const branchName = id => (db.branches.find(b => b.id === id) || {}).name || '-';
  const staffOf = id => db.staff.find(s => s.id === id) || { name: '-', branch: '' };
  const carOf = id => db.cars.find(c => c.id === id);
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const nowStr = () => { const d = new Date(); return today() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
  const addDays = (ds, n) => { const d = new Date(ds + 'T00:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const won = n => n ? n.toLocaleString('ko-KR') + '만원' : '-';
  const km = n => n != null && n !== '' ? Number(n).toLocaleString('ko-KR') + 'km' : '-';
  const maskName = n => n ? n[0] + '*' + n.slice(2) : '';
  const token = () => { const a = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < 8; i++) s += a[Math.floor(Math.random() * a.length)]; return s; };
  const reportURL = t => REPORT_HOST + '/r/' + t;

  function toast(msg, kind) {
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.textContent = msg;
    $('#toasts').appendChild(el);
    setTimeout(() => el.classList.add('out'), 2400);
    setTimeout(() => el.remove(), 2800);
  }

  const ICON = {
    car: '<svg viewBox="0 0 24 24" class="ic"><path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11m-14 0h14m-14 0a2 2 0 0 0-2 2v3h2m14-5a2 2 0 0 1 2 2v3h-2M5 16v2m14-2v2M7.5 14h.01M16.5 14h.01"/></svg>',
    camera: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 8h3l2-2.5h6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" class="ic"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    link: '<svg viewBox="0 0 24 24" class="ic"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    send: '<svg viewBox="0 0 24 24" class="ic"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',
    chart: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/></svg>',
    users: '<svg viewBox="0 0 24 24" class="ic"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" class="ic"><path d="M12 5v14M5 12h14"/></svg>',
    back: '<svg viewBox="0 0 24 24" class="ic"><path d="M15 5l-7 7 7 7"/></svg>',
    eye: '<svg viewBox="0 0 24 24" class="ic"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    copy: '<svg viewBox="0 0 24 24" class="ic"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
    lock: '<svg viewBox="0 0 24 24" class="ic"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    msg: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
    info: '<svg viewBox="0 0 24 24" class="ic"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>',
    reset: '<svg viewBox="0 0 24 24" class="ic"><path d="M4 4v6h6M4.5 15a8 8 0 1 0 1.9-8.3L4 10"/></svg>'
  };

  /* ---------- 점수 계산 (설정 데이터 기반 — 기준이 바뀌어도 코드 수정 없음) ---------- */
  function panelState(p, cfg) {
    if (!p || (p.t == null && !p.replaced)) return 'na';
    if (p.replaced) return 'replace';
    if (p.t >= cfg.sheetMin) return 'sheet';
    if (p.t >= cfg.paintMin) return 'paint';
    return 'ok';
  }
  const PANEL_LABEL = { ok: '정상', paint: '재도색 의심', sheet: '판금 의심', replace: '교환', na: '미측정' };

  function computeScore(car, cfg, d) {
    d = d || db; cfg = cfg || d.scoreConfig;
    const ded = [], rows = [];
    let caution = 0, bad = 0, frameBad = false, missing = 0;
    d.categories.forEach(cat => {
      let pts = 0, n = 0;
      cat.items.forEach(it => {
        const r = car.items[it.id];
        if (!r || !r.result) { missing++; return; }
        if (r.result === 'caution') { caution++; n++; pts += cfg.caution * cat.weight; }
        if (r.result === 'bad') { bad++; n++; pts += cfg.bad * cat.weight; if (cat.id === 'frame') frameBad = true; }
      });
      rows.push({ label: cat.name, pts, note: n ? `${n}건 × 가중치 ${cat.weight}` : '이상 없음' });
      if (pts) ded.push({ label: cat.name, pts });
    });
    const cnt = { paint: 0, sheet: 0, replace: 0, na: 0 };
    d.panels.forEach(p => { const s = panelState(car.panels[p.id], cfg); if (cnt[s] != null) cnt[s]++; });
    const panelPts = cnt.paint * cfg.paintPenalty + cnt.sheet * cfg.sheetPenalty + cnt.replace * cfg.replacePenalty;
    rows.push({ label: '외판 판금·도색·교환', pts: panelPts, note: panelPts ? `재도색 ${cnt.paint} · 판금 ${cnt.sheet} · 교환 ${cnt.replace}` : '이상 없음' });
    if (panelPts) ded.push({ label: '외판 판금·도색·교환', pts: panelPts });
    const total = ded.reduce((a, b) => a + b.pts, 0);
    const score = Math.max(0, Math.min(100, Math.round(cfg.base - total)));
    const g = cfg.grades.slice().sort((a, b) => b.min - a.min).find(x => score >= x.min) || cfg.grades[cfg.grades.length - 1];
    // 미입력이 남아 있으면 '임시' 점수 — 등급은 확정하지 않는다
    const provisional = missing > 0 || cnt.na > 0;
    return { score, grade: g.label, gradeText: g.text, ded, rows, caution, bad, frameBad, missing, cnt, provisional };
  }
  const missText = s => [s.missing ? `점검 ${s.missing}개` : '', s.cnt.na ? `도막 ${s.cnt.na}곳` : ''].filter(Boolean).join(' · ') + ' 미입력';
  // 미입력 칸을 만점으로 세지 않는다 — 입력이 끝나기 전에는 점수 대신 남은 칸 수만 보여 준다
  const missCount = s => s.missing + s.cnt.na;
  const scoreText = s => s.provisional ? `점수 —` : `${s.score}점 · ${s.grade}`;
  const scoreLbl = s => s.provisional ? '입력을 마치면 점수·등급 표시' : '실시간 종합 점수';
  const scoreMiss = s => s.provisional ? `미입력 ${missCount(s)}` : '모든 항목 입력됨';
  function snapshot(car, cfg, d) {
    const s = computeScore(car, cfg, d);
    return { score: s.score, grade: s.grade, gradeText: s.gradeText, version: cfg.version, at: today() };
  }

  function status(car) {
    const r = car.report;
    if (r && r.revoked) return { key: 'revoked', label: '주소 회수' };
    if (r && r.token && r.expiresAt < today()) return { key: 'expired', label: '기간 만료' };
    if (r && r.sent && r.sent.length) return { key: 'sent', label: '알림톡 발송' };
    if (r && r.token) return { key: 'issued', label: '주소 발급' };
    if (car.done) return { key: 'done', label: '검수 완료' };
    return { key: 'draft', label: '입력 중' };
  }
  const badge = car => { const s = status(car); return `<span class="badge st-${s.key}">${s.label}</span>`; };

  function progress(car) {
    const totalItems = db.categories.reduce((a, c) => a + c.items.length, 0);
    const doneItems = Object.values(car.items).filter(x => x && x.result).length;
    const doneP = db.panels.filter(p => { const v = car.panels[p.id]; return v && (v.t != null || v.replaced); }).length;
    const basic = !!(car.model && car.plate && car.year && car.km !== '' && car.km != null);
    return { totalItems, doneItems, doneP, totalP: db.panels.length, photos: car.photos.length, basic,
      ok: basic && car.photos.length >= 3 && doneItems === totalItems && doneP === db.panels.length };
  }

  /* ---------- 일러스트 (현장 촬영 사진 자리) ---------- */
  function shade(hex, f) {
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = v => Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)));
    return '#' + [m(r), m(g), m(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }
  // 차체 형태별 측면 실루엣 — [차체, 앞유리, 뒷유리, 앞바퀴 x, 뒷바퀴 x, 바퀴 반지름, 바닥 y]
  const SIDE = {
    sedan: ['M40 205 Q38 175 70 168 L120 160 Q150 120 185 116 L265 116 Q295 118 320 158 L352 166 Q370 172 368 205 Z',
      'M135 160 Q160 126 188 124 L222 124 L222 160 Z', 'M230 124 L262 124 Q285 127 305 160 L230 160 Z', 105, 300, 27, 205],
    suv: ['M36 212 Q34 170 62 162 L108 154 Q128 104 158 98 L304 98 Q330 100 346 152 L362 160 Q374 168 372 212 Z',
      'M124 152 Q142 112 164 108 L226 108 L226 152 Z', 'M234 108 L300 108 Q320 112 334 152 L234 152 Z', 106, 302, 31, 212],
    hatch: ['M58 205 Q56 175 86 168 L128 160 Q156 118 192 114 L296 114 Q322 118 334 152 L344 168 Q354 176 352 205 Z',
      'M143 160 Q166 124 194 122 L242 122 L242 160 Z', 'M250 122 L294 122 Q314 126 326 160 L250 160 Z', 118, 294, 26, 205]
  };
  function illus(view, color, kind) {
    color = color || '#9aa3ad';
    const sd = SIDE[kind] || SIDE.sedan, tall = kind === 'suv' ? 16 : 0;
    const dk = shade(color, -0.35), lt = shade(color, 0.35);
    const bg = `<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9edf1"/><stop offset=".62" stop-color="#d9dfe5"/><stop offset=".63" stop-color="#b9c1c9"/><stop offset="1" stop-color="#a7b0b9"/></linearGradient><linearGradient id="bd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".55" stop-color="${color}"/><stop offset="1" stop-color="${dk}"/></linearGradient><linearGradient id="gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a5866"/><stop offset="1" stop-color="#202a33"/></linearGradient></defs><rect width="400" height="300" fill="url(#bg)"/><rect x="0" y="0" width="400" height="12" fill="#f6f8fa" opacity=".7"/>`;
    const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1b1f24"/><circle cx="${x}" cy="${y}" r="${r * .58}" fill="#9aa2ab"/><circle cx="${x}" cy="${y}" r="${r * .5}" fill="#c4cad0"/>${[0, 72, 144, 216, 288].map(a => `<rect x="${x - 2}" y="${y - r * .48}" width="4" height="${r * .4}" fill="#7d858e" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle cx="${x}" cy="${y}" r="${r * .12}" fill="#5c646d"/>`;
    let body = '';
    if (view === 'side') {
      const [bp, g1, g2, w1, w2, wr, gy] = sd;
      body = `<ellipse cx="200" cy="${gy + 27}" rx="172" ry="10" fill="#000" opacity=".2"/>
      <path d="${bp}" fill="url(#bd)"/>
      <path d="${g1}" fill="url(#gl)"/><path d="${g2}" fill="url(#gl)"/>
      ${kind === 'suv' ? `<rect x="156" y="92" width="150" height="4" rx="2" fill="#2a2f35"/><path d="M40 198 L370 198 L370 212 L40 212 Z" fill="#2a2f35" opacity=".45"/>` : ''}
      <path d="M48 120 Q200 108 352 120" stroke="#fff" stroke-width="6" opacity=".08" fill="none"/>
      <path d="M45 182 L365 182" stroke="${dk}" stroke-width="1.5" opacity=".5"/><rect x="200" y="168" width="18" height="3" rx="1.5" fill="${dk}"/><rect x="282" y="168" width="18" height="3" rx="1.5" fill="${dk}"/>
      <path d="M350 172 l14 3 v8 h-14z" fill="#f3e3b5"/><path d="M42 176 l10 -2 v10 h-10z" fill="#b8352b"/>
      ${wheel(w1, gy, wr)}${wheel(w2, gy, wr)}`;
    } else if (view === 'front' || view === 'rear') {
      const rear = view === 'rear', t = tall;
      body = `<ellipse cx="200" cy="240" rx="${140 + t}" ry="10" fill="#000" opacity=".2"/>
      <rect x="${78 - t / 2}" y="200" width="${34 + t / 2}" height="40" rx="6" fill="#1b1f24"/><rect x="288" y="200" width="${34 + t / 2}" height="40" rx="6" fill="#1b1f24"/>
      <path d="M${70 - t / 2} 215 Q${66 - t / 2} 170 92 160 L118 ${110 - t * 1.6} Q125 ${98 - t * 1.6} 140 ${98 - t * 1.6} L260 ${98 - t * 1.6} Q275 ${98 - t * 1.6} 282 ${110 - t * 1.6} L308 160 Q${334 + t / 2} 170 ${330 + t / 2} 215 Z" fill="url(#bd)"/>
      <path d="M128 150 L143 ${110 - t * 1.4} L257 ${110 - t * 1.4} L272 150 Z" fill="url(#gl)"/>
      ${t ? `<rect x="132" y="${92 - t * 1.6}" width="136" height="4" rx="2" fill="#2a2f35"/>` : ''}
      ${rear ? `<rect x="84" y="166" width="52" height="16" rx="4" fill="#b8352b"/><rect x="264" y="166" width="52" height="16" rx="4" fill="#b8352b"/><rect x="170" y="184" width="60" height="18" rx="2" fill="#f4f5f6" stroke="${dk}"/>`
        : `<path d="M84 168 h52 l-6 14 h-44z" fill="#f3e9c8"/><path d="M316 168 h-52 l6 14 h44z" fill="#f3e9c8"/><rect x="150" y="174" width="100" height="20" rx="6" fill="#262c33"/>${[0, 1, 2, 3].map(i => `<rect x="156" y="${178 + i * 4}" width="88" height="1.6" fill="#59626c"/>`).join('')}<rect x="172" y="200" width="56" height="14" rx="2" fill="#f4f5f6" stroke="${dk}"/>`}
      <rect x="74" y="205" width="252" height="8" rx="4" fill="${dk}" opacity=".6"/>`;
    } else if (view === 'interior') {
      body = `<rect width="400" height="300" fill="#2a2f35"/><path d="M0 0 H400 V120 Q300 90 200 92 Q100 90 0 120 Z" fill="#cfd8e0"/><path d="M0 0 H400 V120 Q300 90 200 92 Q100 90 0 120 Z" fill="#9fb3c4" opacity=".5"/>
      <path d="M0 125 Q200 95 400 125 L400 175 L0 175 Z" fill="#3a4047"/><rect x="160" y="128" width="80" height="44" rx="5" fill="#13171b"/><rect x="166" y="134" width="68" height="32" rx="3" fill="#2c4a63"/>
      <circle cx="105" cy="200" r="58" fill="none" stroke="#15181c" stroke-width="14"/><circle cx="105" cy="200" r="16" fill="#15181c"/>
      <path d="M215 300 L222 210 Q225 190 245 186 L330 186 Q352 190 355 210 L362 300 Z" fill="#4b525b"/><path d="M240 200 h95" stroke="#5b636d" stroke-width="3"/><path d="M232 236 h112" stroke="#5b636d" stroke-width="3"/>
      <rect x="0" y="175" width="400" height="6" fill="#1f2328"/>`;
    } else if (view === 'engine') {
      body = `<rect width="400" height="300" fill="#2e3237"/><rect x="40" y="50" width="320" height="210" rx="14" fill="#1d2024"/>
      <rect x="120" y="85" width="160" height="90" rx="10" fill="#3c4148"/><rect x="138" y="100" width="124" height="20" rx="4" fill="#4c535b"/>${[0, 1, 2, 3].map(i => `<circle cx="${158 + i * 28}" cy="150" r="9" fill="#2a2e33"/>`).join('')}
      <rect x="60" y="80" width="46" height="60" rx="6" fill="#2b3036"/><rect x="66" y="74" width="14" height="10" rx="2" fill="#c8a23a"/><rect x="84" y="74" width="14" height="10" rx="2" fill="#b33a2a"/>
      <rect x="296" y="78" width="46" height="70" rx="8" fill="#d9dde2" opacity=".85"/><rect x="300" y="110" width="38" height="34" rx="4" fill="#6fa3c9" opacity=".7"/>
      <path d="M110 205 Q200 185 290 205" stroke="#4a5058" stroke-width="10" fill="none"/><circle cx="200" cy="225" r="16" fill="#c8a23a"/><circle cx="200" cy="225" r="7" fill="#2e3237"/>
      <rect x="40" y="40" width="320" height="10" fill="${color}"/>`;
    } else {
      body = `<rect width="400" height="300" fill="#c6ccd2"/><rect y="230" width="400" height="70" fill="#8e969e"/>
      <path d="M0 0 H400 V120 Q330 60 200 60 Q70 60 0 120 Z" fill="url(#bd)"/>
      <circle cx="200" cy="185" r="112" fill="#17191c"/>${[...Array(24)].map((_, i) => `<rect x="197" y="74" width="6" height="14" rx="1" fill="#24272b" transform="rotate(${i * 15} 200 185)"/>`).join('')}
      <circle cx="200" cy="185" r="74" fill="#a8b0b8"/><circle cx="200" cy="185" r="66" fill="#d3d8dd"/>${[0, 60, 120, 180, 240, 300].map(a => `<path d="M192 185 L196 124 h8 L208 185 Z" fill="#9aa2ab" transform="rotate(${a} 200 185)"/>`).join('')}<circle cx="200" cy="185" r="16" fill="#6e767f"/>`;
    }
    // 한 화면에 그림이 여러 장이라 그라디언트 id 가 겹치면 모든 차가 첫 차 색으로 칠해진다 → 그림마다 고유 id
    const n = ++illusSeq;
    return `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(VIEW[view] || '사진')}">${bg}${body}</svg>`
      .replace(/(id="|url\(#)(bg|bd|gl)(?=[")])/g, '$1$2_' + n);
  }
  let illusSeq = 0;
  const VIEW = { side: '측면', front: '전면', rear: '후면', interior: '실내', engine: '엔진룸', tire: '타이어', custom: '현장 사진' };
  // 시드 사진: data.js 의 photoFiles['<차종>-<부위>'] 에 실사 파일(img/…)이 있으면 그걸 쓰고, 없으면 그림으로 대신한다
  const synthTag = '<g class="synth"><rect x="8" y="8" width="74" height="20" rx="5" fill="#000" opacity=".45"/><text x="45" y="22" fill="#fff" font-size="11" text-anchor="middle">합성 이미지</text></g>';
  function photoHTML(p, car) {
    if (p.src) return `<img src="${p.src}" alt="${esc(p.label || '현장 사진')}" loading="lazy">`;
    const f = (window.SEED.photoFiles || {})[car.body + '-' + p.view] || (window.SEED.photoFiles || {})[p.view];
    if (f) return `<span class="synth-wrap"><img src="${f}" alt="${esc(VIEW[p.view] || '사진')} (합성 데이터)" loading="lazy"><em class="synth-lb">합성 데이터</em></span>`;
    return illus(p.view, car.color, car.body).replace('</svg>', synthTag + '</svg>');
  }

  /* ---------- 판금·도막 차체 도면 ---------- */
  const PANEL_GEO = {
    hood: [58, 50, 84, 74], roof: [64, 176, 72, 104], trunk: [60, 318, 80, 40],
    lf_fender: [26, 54, 28, 72], rf_fender: [146, 54, 28, 72],
    lf_door: [24, 134, 32, 74], rf_door: [144, 134, 32, 74],
    lr_door: [24, 212, 32, 70], rr_door: [144, 212, 32, 70],
    lr_quarter: [26, 286, 28, 70], rr_quarter: [146, 286, 28, 70]
  };
  function carMap(car, cfg, selected) {
    cfg = cfg || db.scoreConfig;
    const parts = db.panels.map(p => {
      const [x, y, w, h] = PANEL_GEO[p.id]; const v = car.panels[p.id] || {};
      const s = panelState(v, cfg);
      const txt = v.replaced ? '교환' : (v.t != null ? v.t : '–');
      return `<g class="pn pn-${s}${selected === p.id ? ' sel' : ''}" data-panel="${p.id}" tabindex="0" role="button" aria-label="${p.name} ${PANEL_LABEL[s]} ${v.t != null ? v.t + '마이크로미터' : ''}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/><text x="${x + w / 2}" y="${y + h / 2 + 4}">${txt}</text></g>`;
    }).join('');
    return `<svg viewBox="0 0 200 400" class="carmap" aria-label="차체 부위별 도막 수치">
      <rect x="20" y="22" width="160" height="356" rx="48" class="cm-body"/>
      <rect x="54" y="26" width="92" height="20" rx="8" class="cm-bumper"/><rect x="54" y="360" width="92" height="16" rx="8" class="cm-bumper"/>
      <path d="M62 130 H138 L132 172 H68 Z" class="cm-glass"/><path d="M68 284 H132 L136 314 H64 Z" class="cm-glass"/>
      <text x="100" y="17" class="cm-dir">앞</text><text x="100" y="396" class="cm-dir">뒤</text>
      ${parts}</svg>`;
  }
  const legend = () => { const c = db.scoreConfig; return `<div class="legend"><span><i class="lg lg-ok"></i>정상 (${c.paintMin}µm 미만)</span><span><i class="lg lg-paint"></i>재도색 의심 (${c.paintMin}~${c.sheetMin - 1})</span><span><i class="lg lg-sheet"></i>판금 의심 (${c.sheetMin}µm 이상)</span><span><i class="lg lg-replace"></i>교환</span></div>`; };

  function ring(score, grade, size, prov) {
    size = size || 120; const r = 52, c = 2 * Math.PI * r; const off = c * (1 - score / 100);
    const col = score >= 90 ? 'var(--ok)' : score >= 80 ? 'var(--accent)' : score >= 70 ? 'var(--warn)' : 'var(--bad)';
    // 입력 미완료면 점수를 그리지 않는다(빈 칸을 만점으로 읽지 않게)
    return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="ring" role="img" aria-label="${prov ? '입력 미완료, 점수 미산정' : '종합 점수 ' + score + '점 ' + grade + '등급'}"><circle cx="60" cy="60" r="${r}" class="ring-bg"/>${prov ? '' : `<circle cx="60" cy="60" r="${r}" class="ring-fg" stroke="${col}" stroke-dasharray="${c}" stroke-dashoffset="${off}" transform="rotate(-90 60 60)"/>`}<text x="60" y="60" class="ring-num">${prov ? '—' : score}</text><text x="60" y="80" class="ring-g">${prov ? '입력 중' : grade + ' 등급'}</text></svg>`;
  }

  /* ---------- 라우터 ---------- */
  function parse() {
    const h = location.hash.slice(1) || '/';
    const [path, qs] = h.split('?');
    return { parts: path.split('/').filter(Boolean), q: new URLSearchParams(qs || '') };
  }
  const go = h => { location.hash = h; };

  function render() {
    const { parts, q } = parse();
    if (q.get('role') && ['staff', 'admin', 'customer'].includes(q.get('role'))) { ui.role = q.get('role'); saveUI(); }
    let html = '';
    const [a, b, c] = parts;
    if (a === 'admin' && b === 'score') applyTry(q);
    if (!a) html = viewHome();
    else if (a === 'login') html = viewLogin();
    else if (a === 'staff' && b === 'edit' && c) html = viewStaffEdit(c, q.get('step') || 'basic');
    else if (a === 'staff') html = viewStaffList();
    else if (a === 'admin' && b === 'car' && c) html = viewAdminCar(c);
    else if (a === 'admin' && b === 'score') html = viewAdminScore();
    else if (a === 'admin' && b === 'staff') html = viewAdminStaff();
    else if (a === 'admin') html = viewAdminDash();
    else if (a === 'customer') html = viewInbox();
    else if (a === 'r' && b) html = viewReport(b) + demoChip();
    else html = empty('페이지를 찾을 수 없습니다', '상단 메뉴에서 다시 선택해 주세요.');
    document.body.dataset.role = ui.role;
    document.body.classList.toggle('is-report', a === 'r');
    renderTop(a);
    $('#app').innerHTML = html;
    $('#app').focus({ preventScroll: true });
    after(parts, q);
  }

  // 점수 기준 미리보기 링크(#/admin/score?try=frame:3) — 가중치 하나를 바꾼 상태로 바로 연다(한 번만 적용)
  function applyTry(q) {
    const t = q.get('try'); if (!t || ui.tryKey === location.hash) return;
    ui.tryKey = location.hash;
    const [cid, w] = t.split(':'); const i = db.categories.findIndex(x => x.id === cid);
    if (i < 0 || isNaN(+w)) return;
    ui.draftCfg = clone(db.scoreConfig); ui.draftCats = clone(db.categories);
    ui.draftCats[i].weight = +w; ui.tryNote = `${db.categories[i].name} 가중치 ${db.categories[i].weight} → ${w}`;
  }

  function renderTop(sec) {
    const tabs = [['staff', '직원(현장)', '#/staff'], ['admin', '관리자', '#/admin'], ['customer', '고객', '#/customer']];
    $('#roleTabs').innerHTML = tabs.map(([k, l, h]) => `<a href="${h}?role=${k}" class="rt${ui.role === k && sec ? ' on' : ''}">${l}로 보기</a>`).join('');
    const sub = {
      staff: [['#/staff', '우리 지점 검수'], ['#/login', '직원 로그인']],
      admin: [['#/admin', '차량·리포트 관리'], ['#/admin/score', '점수 기준 설정'], ['#/admin/staff', '지점·직원'], ['#/login', '로그인']],
      customer: [['#/customer', '받은 알림톡']]
    }[ui.role] || [];
    const cur = '#' + (location.hash.slice(1).split('?')[0] || '/');
    $('#subNav').innerHTML = sec ? sub.map(([h, l]) => `<a href="${h}?role=${ui.role}" class="${cur === h || (h !== '#/admin' && cur.startsWith(h + '/')) || (h === '#/admin' && cur.startsWith('#/admin/car')) ? 'on' : ''}">${l}</a>`).join('') : '';
    $('#subNav').hidden = !sec;
    $('#homeLink').classList.toggle('on', !sec);
  }

  const empty = (t, d, act) => `<div class="empty">${ICON.info}<b>${t}</b><p>${d}</p>${act || ''}</div>`;

  /* ---------- 첫 화면 ---------- */
  function viewHome() {
    const reqs = [
      ['직원별 로그인', '#/login?role=staff', '직원 로그인 (소속 지점 자동 필터)'],
      ['관리자 페이지 · 지점별로 검수 데이터를 나눠 관리', '#/admin?role=admin', '관리자 › 차량·리포트 관리 (지점 필터)'],
      ['차량별 검수 항목 입력과 사진 등록 · 직원이 스마트폰으로 바로 촬영해 올림', '#/staff/edit/C1004?role=staff&step=photos', '직원 › 검수 입력 › 사진'],
      ['검수 결과에 따른 종합 점수 자동 계산', '#/staff/edit/C1004?role=staff&step=items', '직원 › 검수 입력 › 점검 항목 (입력을 마치면 하단에 점수)'],
      ['부위별 판금·도막 측정 수치 입력과 표시', '#/staff/edit/C1004?role=staff&step=panel', '직원 › 검수 입력 › 판금·도막'],
      ['고객용 모바일 리포트 자동 생성', '#/r/mS7k2Qa9?role=customer', '고객 › 검수 리포트'],
      ['차량별 고유 URL 발급 · 관리자가 차량별로 직접 발급', '#/admin/car/C1007?role=admin', '관리자 › 차량 상세 › 리포트 주소'],
      ['카카오 알림톡 발송', '#/admin/car/C1009?role=admin', '관리자 › 차량 상세 › 알림톡 보내기'],
      ['종합 점수 산정 기준이 정해진 뒤에도 쉽게 반영할 수 있는 구조', '#/admin/score?role=admin', '관리자 › 점수 기준 설정']
    ];
    return `<section class="wrap">
      <div class="hero">
        <div><p class="eyebrow">중고차 검수 결과 고객용 모바일 리포트</p>
        <h1>현장에서 찍고 입력하면,<br>고객 휴대폰에 리포트가 도착합니다.</h1>
        <p class="lead">직원 입력 화면 · 관리자 페이지 · 고객용 리포트 세 화면이 하나의 데이터로 이어져 있습니다. 여기서 입력·발급·발송한 내용은 이 브라우저에 실제로 저장되고, 다른 화면에 바로 반영됩니다.</p></div>
        <div class="hero-stats">${['직원', '관리자', '고객'].map((l, i) => `<a class="hs" href="${['#/staff?role=staff', '#/admin?role=admin', '#/customer?role=customer'][i]}"><b>${l}</b><span>${['스마트폰으로 검수 입력', '지점별 관리·주소 발급·발송', '모바일 리포트 열람'][i]}</span></a>`).join('')}</div>
      </div>
      <div class="grid2">
        <div class="card guide"><h2>시연 가이드 — 이렇게 눌러 보세요</h2><ol>
          <li><a href="#/login?role=staff"><b>직원 로그인</b></a>에서 계정(비밀번호 1234)으로 들어가면 내 지점 차량만 보입니다. '입력 중'인 <a href="#/staff/edit/C1004?role=staff&step=items">레온 C3</a>를 열고 점검 항목을 채워 보세요. 화면 아래 '미입력' 개수가 줄고, 다 채우면 그 자리에 종합 점수와 등급이 나타납니다(빈 칸을 만점으로 계산하지 않습니다).</li>
          <li><b>판금·도막</b> 탭에서 도어 수치를 320으로 입력하면 차체 도면 색이 '판금 의심'으로 바뀝니다. 사진 탭에서는 휴대폰 카메라로 바로 촬영해 올릴 수 있습니다.</li>
          <li>모든 칸을 채우고 <b>검수 완료</b>를 누르면 관리자 화면에 '검수 완료'로 나타납니다.</li>
          <li><b>관리자로 보기</b> → 차량을 열고 <b>고유 주소 발급</b> → <b>알림톡 보내기</b>.</li>
          <li><b>고객으로 보기</b> → 받은 알림톡에서 <b>리포트 보기</b>를 누르면 고객 화면이 열립니다. 점수 기준을 바꿔 본 뒤 비교해 보세요.</li>
        </ol><p class="muted small">처음 상태로 돌리려면 오른쪽 위 <b>데모 초기화</b>를 누르세요.</p></div>
        <div class="card"><h2>요구사항 ↔ 화면</h2>
          <table class="tbl req"><thead><tr><th>발주 문구</th><th>확인할 화면</th></tr></thead><tbody>
          ${reqs.map(r => `<tr><td data-label="발주 문구">${r[0]}</td><td data-label="화면"><a href="${r[1]}">${r[2]} →</a></td></tr>`).join('')}
          </tbody></table></div>
      </div>
      <div class="card note"><h2>점수 기준이 아직 정해지지 않았다는 우려에 대해</h2>
        <p>점검 항목, 분류별 가중치, '주의'·'불량' 감점, 도막 판정 기준(µm), 등급 구간을 모두 <b>설정 데이터</b>로 분리했습니다. 내부 회의에서 기준이 정해지면 <a href="#/admin/score?role=admin">점수 기준 설정</a> 화면에서 숫자만 바꾸면 되고, 입력 화면·리포트 화면은 손대지 않습니다. 이미 고객에게 보낸 리포트는 <b>발급 시점의 점수와 기준 버전이 고정</b>되어 있어, 나중에 기준이 바뀌어도 "그때 무엇을 고지했는지"가 남습니다.</p></div>
    </section>`;
  }

  /* ---------- 직원 로그인 ---------- */
  const accounts = () => db.staff.concat([db.hq]);
  function viewLogin() {
    return `<section class="wrap login-wrap">
      <form class="card login" id="loginForm" autocomplete="off">
        <div class="lg-head"><span class="lg-logo">${ICON.lock}</span><div><h1>직원 로그인</h1><p class="muted small">로그인하면 내 소속 지점의 차량만 보입니다.</p></div></div>
        ${field('아이디', `<input id="lgId" required placeholder="예: masan.doyun" autocapitalize="off" value="${esc(ui.lastLogin || '')}">`)}
        ${field('비밀번호', '<input id="lgPw" type="password" required placeholder="비밀번호">')}
        <button class="btn primary block lg" id="lgBtn">로그인</button>
        <p class="small muted lg-hint">시연용 비밀번호는 모두 <b>1234</b> 입니다. 아래 계정을 누르면 아이디가 채워집니다.</p>
        <ul class="acct">${accounts().map(s => `<li><button type="button" data-acct="${s.login}"><b>${esc(s.name)}</b><span>${s.branch ? branchName(s.branch) : '전 지점'} · ${esc(s.role)}</span><code>${s.login}</code></button></li>`).join('')}</ul>
      </form>
      <div class="card login-side"><h2>계정별로 보이는 범위</h2>
        <table class="tbl"><thead><tr><th>권한</th><th>보이는 데이터</th><th>할 수 있는 일</th></tr></thead><tbody>
          <tr><td data-label="권한"><span class="badge st-draft">검수 담당</span></td><td data-label="보이는 데이터">내 지점 차량</td><td data-label="할 수 있는 일">검수 입력 · 사진 등록</td></tr>
          <tr><td data-label="권한"><span class="badge st-issued">지점장</span></td><td data-label="보이는 데이터">내 지점 차량 · 리포트</td><td data-label="할 수 있는 일">주소 발급 · 알림톡 발송</td></tr>
          <tr><td data-label="권한"><span class="badge st-sent">본사</span></td><td data-label="보이는 데이터">전 지점</td><td data-label="할 수 있는 일">점수 기준 · 직원 관리</td></tr>
        </tbody></table>
        <p class="small muted">실제 구축 시 비밀번호는 암호화해 저장하고, 5회 틀리면 잠깁니다. 퇴사자 계정은 관리자가 바로 막을 수 있습니다.</p></div>
    </section>`;
  }
  function doLogin(id, pw) {
    const acc = accounts().find(s => s.login === id.trim());
    if (!acc || pw !== '1234') { toast('아이디 또는 비밀번호가 맞지 않습니다', 'warn'); return; }
    ui.lastLogin = acc.login;
    if (acc.role === '검수 담당') { ui.role = 'staff'; ui.staffId = acc.id; ui.lockBranch = null; saveUI(); toast(`${acc.name} 님, ${branchName(acc.branch)} 차량만 표시합니다`); go('#/staff?role=staff'); }
    else if (acc.role === '지점장') { ui.role = 'admin'; ui.branch = acc.branch; ui.lockBranch = acc.branch; saveUI(); toast(`${acc.name} 지점장님, ${branchName(acc.branch)} 데이터만 표시합니다`); go('#/admin?role=admin'); }
    else { ui.role = 'admin'; ui.branch = 'all'; ui.lockBranch = null; saveUI(); toast('본사 계정 — 전 지점을 봅니다'); go('#/admin?role=admin'); }
  }

  /* ---------- 직원: 목록 ---------- */
  function viewStaffList() {
    const me = staffOf(ui.staffId);
    // 이름은 '우리 지점 검수' — 같은 지점 동료가 검수한 차량도 함께 보인다. '내가 검수한 차량'은 필터로 좁힌다
    const branchList = db.cars.filter(c => c.branch === me.branch);
    const mine = branchList.filter(c => c.staff === me.id);
    const list = ui.mineOnly ? mine : branchList;
    const drafts = list.filter(c => !c.done);
    return `<section class="wrap narrow">
      <div class="pagehead"><div><h1>우리 지점 검수</h1><p class="muted">${branchName(me.branch)} 차량 전체 · 같은 지점 동료가 검수한 차량도 보입니다</p></div>
        <label class="who">접속한 직원<select id="whoSel">${db.staff.map(s => `<option value="${s.id}" ${s.id === ui.staffId ? 'selected' : ''}>${s.name} (${branchName(s.branch)})</option>`).join('')}</select></label></div>
      <div class="chips"><button class="chip${ui.mineOnly ? '' : ' on'}" data-mine="0">${branchName(me.branch)} 전체 <span>${branchList.length}</span></button><button class="chip${ui.mineOnly ? ' on' : ''}" data-mine="1">내가 검수한 차량 <span>${mine.length}</span></button></div>
      <button class="btn primary block lg" id="newCar">${ICON.plus} 새 차량 검수 시작</button>
      ${drafts.length ? `<h2 class="sec">입력 중 <span class="cnt">${drafts.length}</span></h2>${drafts.map(carCard).join('')}` : ''}
      <h2 class="sec">검수 완료 <span class="cnt">${list.length - drafts.length}</span></h2>
      ${list.filter(c => c.done).map(carCard).join('') || empty('아직 완료한 검수가 없습니다', '새 차량 검수를 시작해 보세요.')}
    </section>`;
  }
  function carCard(c) {
    const p = progress(c); const s = computeScore(c);
    const thumb = c.photos[0] ? photoHTML(c.photos[0], c) : `<div class="nophoto">${ICON.camera}</div>`;
    return `<a class="carcard" href="#/staff/edit/${c.id}?role=staff&step=${c.done ? 'review' : 'basic'}">
      <div class="thumb">${thumb}</div>
      <div class="cc-body"><div class="cc-top"><b>${esc(c.model || '차량명 미입력')}</b>${badge(c)}</div>
      <p class="muted small">${esc(c.plate || '번호 미입력')} · ${c.year || '-'}년 · ${km(c.km)} · 검수 ${staffOf(c.staff).name}</p>
      ${c.done ? `<p class="small">종합 <b>${s.score}점</b> (${s.grade}) · 사진 ${p.photos}장</p>`
        : `<div class="prog"><span style="width:${Math.round(((p.basic ? 1 : 0) + Math.min(p.photos, 3) / 3 + p.doneItems / p.totalItems + p.doneP / p.totalP) / 4 * 100)}%"></span></div><p class="small muted">사진 ${p.photos}장 · 항목 ${p.doneItems}/${p.totalItems} · 도막 ${p.doneP}/${p.totalP}</p>`}
      </div></a>`;
  }

  /* ---------- 직원: 검수 입력 ---------- */
  const STEPS = [['basic', '기본 정보'], ['photos', '사진'], ['items', '점검 항목'], ['panel', '판금·도막'], ['review', '확인']];
  function viewStaffEdit(id, step) {
    const c = carOf(id);
    if (!c) return empty('차량을 찾을 수 없습니다', '목록에서 다시 선택해 주세요.', '<a class="btn" href="#/staff?role=staff">목록으로</a>');
    const locked = !!(c.report && c.report.token && !c.report.revoked);
    const p = progress(c);
    const stepDone = { basic: p.basic, photos: p.photos >= 3, items: p.doneItems === p.totalItems, panel: p.doneP === p.totalP, review: c.done };
    let body = '';
    if (step === 'basic') {
      body = `<div class="card form">
        ${field('차량명(모델·트림)', `<input data-f="model" value="${esc(c.model)}" placeholder="예: 아스텔 S5 2.0 프리미엄">`)}
        <div class="row2">${field('차량 번호', `<input data-f="plate" value="${esc(c.plate)}" placeholder="예: 12가 3456">`)}
        ${field('연식', `<input data-f="year" type="number" inputmode="numeric" value="${esc(c.year)}" placeholder="2021">`)}</div>
        <div class="row2">${field('주행거리(km)', `<input data-f="km" type="number" inputmode="numeric" value="${esc(c.km)}" placeholder="48200">`)}
        ${field('연료', `<select data-f="fuel">${['가솔린', '디젤', '하이브리드', 'LPG', '전기'].map(f => `<option ${c.fuel === f ? 'selected' : ''}>${f}</option>`).join('')}</select>`)}</div>
        <div class="row2">${field('차종', `<select data-f="body">${[['sedan', '세단'], ['suv', 'SUV'], ['hatch', '해치백']].map(([k, l]) => `<option value="${k}" ${c.body === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`)}
        ${field('색상', `<input data-f="colorName" value="${esc(c.colorName)}" placeholder="실버">`)}</div>
        <div class="row2">
        ${field('판매 가격(만원)', `<input data-f="price" type="number" inputmode="numeric" value="${esc(c.price)}" placeholder="2190">`)}</div>
        ${field('검수 메모 (고객 리포트에 표시)', `<textarea data-f="memo" rows="3" placeholder="예: 실내 클리닝 완료, 앞 타이어 교체 예정">${esc(c.memo)}</textarea>`)}
      </div>`;
    } else if (step === 'photos') {
      body = `<div class="card">
        <label class="upload ${c.photos.length >= 30 ? 'disabled' : ''}">${ICON.camera}<b>카메라로 촬영 / 사진 선택</b><span>여러 장을 한 번에 고를 수 있어요. 올리기 전에 자동으로 줄여서(약 900px) 전송 실패를 줄입니다.</span>
          <input type="file" id="photoIn" accept="image/*" capture="environment" multiple></label>
        <p class="small muted">권장 촬영 순서: 측면 → 전면 → 후면 → 실내 → 엔진룸 → 타이어 (최소 3장)</p>
        ${c.photos.length ? `<div class="pgrid">${c.photos.map((ph, i) => `<figure class="ph">${photoHTML(ph, c)}<figcaption>${esc(ph.label || VIEW[ph.view])}</figcaption>
          <button class="ph-del" data-delphoto="${i}" aria-label="사진 삭제" ${locked ? 'disabled' : ''}>${ICON.trash}</button></figure>`).join('')}</div>`
        : empty('아직 사진이 없습니다', '위 버튼을 눌러 차량을 촬영해 주세요.')}
      </div>`;
    } else if (step === 'items') {
      // 분류별 진행 — 기본은 '처음으로 덜 끝난 분류'만 펼치고, 직원이 직접 여닫은 건 기억한다
      const prog = db.categories.map(cat => ({ cat, n: cat.items.filter(it => c.items[it.id] && c.items[it.id].result).length }));
      const firstOpen = (prog.find(x => x.n < x.cat.items.length) || {}).cat;
      const isOpen = cat => { const k = c.id + ':' + cat.id; return ui.catOpen && k in ui.catOpen ? ui.catOpen[k] : firstOpen === cat; };
      body = `<div class="card itemprog"><div class="ip-top"><b>점검 진행 ${p.doneItems}/${p.totalItems}</b><span class="muted small">분류를 눌러 펼치거나 접을 수 있어요</span></div>
        <div class="prog"><span style="width:${Math.round(p.doneItems / p.totalItems * 100)}%"></span></div>
        <div class="ip-chips">${prog.map(({ cat, n }) => `<button type="button" class="ipc${n === cat.items.length ? ' full' : ''}" data-jump="${cat.id}">${n === cat.items.length ? ICON.check : ''}${cat.name} <b>${n}/${cat.items.length}</b></button>`).join('')}</div></div>`
        + prog.map(({ cat, n }) => `<details class="card cat" id="cat-${cat.id}" data-cat="${cat.id}" ${isOpen(cat) ? 'open' : ''}><summary><span class="cat-n">${cat.name}</span><span class="cat-p${n === cat.items.length ? ' full' : ''}">${n}/${cat.items.length}</span><span class="muted small cat-w">가중치 ×${cat.weight}</span></summary>
        ${cat.items.map(it => { const r = c.items[it.id] || {}; return `<div class="item">
          <div class="item-n">${it.name}</div>
          <div class="seg" role="radiogroup" aria-label="${it.name}">${[['good', '양호'], ['caution', '주의'], ['bad', '불량']].map(([k, l]) => `<button class="sg sg-${k}${r.result === k ? ' on' : ''}" data-item="${it.id}" data-res="${k}" role="radio" aria-checked="${r.result === k}">${l}</button>`).join('')}</div>
          ${r.result && r.result !== 'good' ? `<input class="item-note" data-note="${it.id}" value="${esc(r.note)}" placeholder="상태 설명 (고객에게 보입니다)">` : ''}
        </div>`; }).join('')}
        <button class="btn ghost sm" data-allgood="${cat.id}">${ICON.check} 나머지 모두 양호</button></details>`).join('');
    } else if (step === 'panel') {
      body = `<div class="card panelwrap"><div class="pw-map" id="pwMap">${carMap(c, null, ui.selPanel)}${legend()}</div>
        <div class="pw-list"><p class="small muted">도막측정기 수치(µm)를 입력하세요. 도면을 누르면 해당 칸으로 이동합니다.</p>
        ${db.panels.map(p => { const v = c.panels[p.id] || {}; return `<div class="pin" id="pin-${p.id}"><label for="pt-${p.id}">${p.name}</label>
          <input id="pt-${p.id}" type="number" inputmode="numeric" data-pt="${p.id}" value="${v.t == null ? '' : v.t}" placeholder="µm">
          <label class="chk"><input type="checkbox" data-rep="${p.id}" ${v.replaced ? 'checked' : ''}>교환</label></div>`; }).join('')}
        </div></div>`;
    } else {
      const s = computeScore(c);
      const checks = [['기본 정보', p.basic], ['사진 3장 이상', p.photos >= 3], [`점검 항목 ${p.doneItems}/${p.totalItems}`, p.doneItems === p.totalItems], [`도막 측정 ${p.doneP}/${p.totalP}`, p.doneP === p.totalP]];
      body = `<div class="card review"><div class="rv-top">${ring(s.score, s.grade, 120, s.provisional)}<div><h3>${esc(c.model || '차량명 미입력')}</h3><p class="muted">${esc(c.plate)} · ${branchName(c.branch)} · 검수 ${staffOf(c.staff).name}</p>
        <p class="small">주의 ${s.caution}건 · 불량 ${s.bad}건 · 재도색 의심 ${s.cnt.paint} · 판금 의심 ${s.cnt.sheet} · 교환 ${s.cnt.replace}</p></div></div>
        <ul class="checks">${checks.map(([l, ok]) => `<li class="${ok ? 'ok' : 'no'}">${ok ? ICON.check : ICON.info}${l}</li>`).join('')}</ul>
        ${c.done ? `<div class="notice ok">${ICON.check} ${c.doneAt} 검수 완료되었습니다. 관리자가 고객용 주소를 발급할 수 있습니다.</div>` : ''}
        ${locked ? `<div class="notice">${ICON.lock} 고객용 주소가 발급된 차량이라 수정이 잠겨 있습니다. 수정이 필요하면 관리자에게 요청하세요.</div>` : ''}
        <button class="btn primary block lg" id="finish" ${!p.ok || c.done ? 'disabled' : ''}>${c.done ? '검수 완료됨' : p.ok ? '검수 완료 — 관리자에게 넘기기' : '빈 칸을 채우면 완료할 수 있어요'}</button>
        ${c.done && !locked ? `<button class="btn ghost block" id="reopen">다시 수정하기</button>` : ''}
      </div>`;
    }
    const s = computeScore(c);
    return `<section class="wrap narrow edit${locked ? ' locked' : ''}">
      <div class="pagehead"><a class="back" href="#/staff?role=staff">${ICON.back} 목록</a><div class="ph-r">${badge(c)}<span class="saved muted small" id="saved">자동 저장</span></div></div>
      <h1 class="edit-t">${esc(c.model || '새 차량')} <span class="muted">${esc(c.plate)}</span></h1>
      <nav class="steps">${STEPS.map(([k, l], i) => `<a href="#/staff/edit/${c.id}?role=staff&step=${k}" class="${k === step ? 'on' : ''} ${stepDone[k] ? 'done' : ''}"><i>${stepDone[k] ? '✓' : i + 1}</i>${l}</a>`).join('')}</nav>
      <fieldset ${locked && step !== 'review' ? 'disabled' : ''}>${body}</fieldset>
      ${step === 'review' ? '' /* 확인 화면은 카드가 점수·완료 상태를 이미 보여 준다 — 같은 내용을 바로 반복하지 않는다 */
        : `<div class="scorebar${s.provisional ? ' prov' : ''}" id="scoreBar"><div class="sb-main"><span class="muted small" id="liveLbl">${scoreLbl(s)}</span><b id="liveScore">${scoreText(s)}</b></div>
        <span class="small sb-miss" id="liveMiss" title="${esc(s.provisional ? missText(s) : '')}">${scoreMiss(s)}</span>
        <a class="btn primary sm" href="#/staff/edit/${c.id}?role=staff&step=${STEPS[STEPS.findIndex(x => x[0] === step) + 1][0]}">다음</a></div>`}
    </section>`;
  }
  const field = (l, input) => `<label class="fld"><span>${l}</span>${input}</label>`;

  function resizeImage(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 900, sc = Math.min(1, max / Math.max(img.width, img.height));
          const cv = document.createElement('canvas'); cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
          cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
          res(cv.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = rej; img.src = fr.result;
      };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }

  function liveUpdate(c) {
    const s = computeScore(c);
    const el = $('#liveScore'); if (el) el.textContent = scoreText(s);
    const bar = $('#scoreBar'); if (bar) bar.classList.toggle('prov', s.provisional);
    const lb = $('#liveLbl'); if (lb) lb.textContent = scoreLbl(s);
    const ms = $('#liveMiss'); if (ms) { ms.textContent = scoreMiss(s); ms.title = s.provisional ? missText(s) : ''; }
    const sv = $('#saved'); if (sv) { sv.textContent = '저장됨 ' + nowStr().slice(11); sv.classList.add('flash'); setTimeout(() => sv.classList.remove('flash'), 600); }
  }

  /* ---------- 관리자: 대시보드 ---------- */
  function viewAdminDash() {
    if (ui.lockBranch) ui.branch = ui.lockBranch;
    const all = db.cars.filter(c => ui.branch === 'all' || c.branch === ui.branch);
    const views = all.reduce((a, c) => a + (c.report ? c.report.views : 0), 0);
    // 요약 카드 = 표의 상태 배지와 같은 기준. 카드를 누르면 그 상태만 걸러 본다
    const STS = [['draft', '입력 중', '현장 직원이 입력하는 중'], ['done', '검수 완료', '주소 발급 대기'], ['issued', '주소 발급', '알림톡 보내기 전'],
      ['sent', '알림톡 발송', '고객에게 보낸 리포트'], ['closed', '회수·만료', '고객이 더 볼 수 없음']];
    const keyOf = c => { const k = status(c).key; return k === 'revoked' || k === 'expired' ? 'closed' : k; };
    const stCnt = k => all.filter(c => keyOf(c) === k).length;
    if (ui.stFilter && !STS.some(x => x[0] === ui.stFilter)) ui.stFilter = null;
    const list = ui.stFilter ? all.filter(c => keyOf(c) === ui.stFilter) : all;
    const chipSrc = ui.lockBranch ? db.branches.filter(b => b.id === ui.lockBranch).map(b => [b.id, b.name]) : [['all', '전체 지점']].concat(db.branches.map(b => [b.id, b.name]));
    return `<section class="wrap">
      <div class="pagehead"><div><h1>차량·리포트 관리</h1><p class="muted">지점별로 검수 데이터를 나눠 봅니다. 지점장은 자기 지점만, 본사는 전체를 봅니다.</p></div></div>
      ${ui.lockBranch ? `<div class="notice">${ICON.lock} 지점장 계정으로 로그인해 <b>${branchName(ui.lockBranch)}</b> 데이터만 보입니다.<button class="btn sm" id="unlockBranch">본사 보기로 전환</button></div>` : ''}
      <div class="chips">${chipSrc.map(([k, l]) => `<button class="chip${ui.branch === k ? ' on' : ''}" data-branch="${k}">${l} <span>${k === 'all' ? db.cars.length : db.cars.filter(c => c.branch === k).length}</span></button>`).join('')}</div>
      <div class="kpis k6">
        ${STS.map(([k, l, d]) => `<button type="button" class="kpi st-k-${k}${ui.stFilter === k ? ' on' : ''}${k === 'done' && stCnt(k) ? ' hl' : ''}" data-stf="${k}" aria-pressed="${ui.stFilter === k}"><span>${l}</span><b>${stCnt(k)}</b><small>${d}</small></button>`).join('')}
        ${kpi('고객 열람', views + '회', '발급된 리포트 누적')}
      </div>
      ${ui.stFilter ? `<div class="filterbar small">상태 <b>${STS.find(x => x[0] === ui.stFilter)[1]}</b> ${list.length}대만 보는 중 <button class="btn sm ghost" data-stf="">전체 보기</button></div>` : ''}
      <div class="card flush">${list.length ? `<table class="tbl cars"><thead><tr><th>차량</th><th>지점 · 검수자</th><th>종합 점수</th><th>상태</th><th>열람</th><th></th></tr></thead><tbody>
        ${list.slice().sort((a, b) => b.id.localeCompare(a.id)).map(c => { const s = computeScore(c); return `<tr>
          <td data-label="차량"><a href="#/admin/car/${c.id}?role=admin" class="strong">${esc(c.model || '차량명 미입력')}</a><div class="muted small">${esc(c.plate)} · ${c.year || '-'}년 · ${km(c.km)}</div></td>
          <td data-label="지점·검수자">${branchName(c.branch)} · ${staffOf(c.staff).name}</td>
          <td data-label="종합 점수">${c.done ? `<b>${s.score}</b> <span class="grade g-${s.grade.replace('+', 'p')}">${s.grade}</span>` : `<span class="muted">입력 중</span>`}</td>
          <td data-label="상태">${badge(c)}</td>
          <td data-label="열람">${c.report ? c.report.views + '회' : '-'}</td>
          <td data-label=""><a class="btn sm" href="#/admin/car/${c.id}?role=admin">관리</a></td></tr>`; }).join('')}
        </tbody></table>` : ui.stFilter ? empty('이 상태의 차량이 없습니다', '다른 요약 카드를 누르거나 전체 보기로 돌아가세요.')
          : empty('이 지점에는 차량이 없습니다', '직원 화면에서 새 검수를 시작하면 여기에 나타납니다.')}</div>
    </section>`;
  }
  const kpi = (l, v, d, cls) => `<div class="kpi ${cls || ''}"><span>${l}</span><b>${v}</b><small>${d}</small></div>`;

  /* ---------- 관리자: 차량 상세 ---------- */
  function viewAdminCar(id) {
    const c = carOf(id);
    if (!c) return empty('차량을 찾을 수 없습니다', '', '<a class="btn" href="#/admin?role=admin">목록으로</a>');
    const s = computeScore(c); const r = c.report; const cfg = db.scoreConfig;
    const st = status(c).key;
    let urlCard;
    if (!c.done) urlCard = `<div class="notice">${ICON.info} 현장 검수가 끝나야 고객용 주소를 발급할 수 있습니다.</div><button class="btn primary block" disabled>${ICON.link} 고유 주소 발급</button>`;
    else if (!r || !r.token) urlCard = `<p class="small muted">발급하는 순간의 점수와 기준 버전이 리포트에 고정됩니다.</p>
      <label class="fld"><span>공개 기간</span><select id="expSel"><option value="14">14일</option><option value="30" selected>30일</option><option value="60">60일</option></select></label>
      <button class="btn primary block" id="issue">${ICON.link} 고유 주소 발급</button>`;
    else {
      const stale = r.snap && r.snap.version !== cfg.version;
      urlCard = `<div class="urlbox ${r.revoked ? 'off' : ''}"><code id="urlTxt">${esc(reportURL(r.token))}</code><button class="btn sm" id="copyUrl" ${r.revoked ? 'disabled' : ''}>${ICON.copy} 복사</button></div>
        <p class="small muted">고객에게 나가는 주소입니다. 끝의 8자리가 차량마다 다르게 발급되어 다른 차량 리포트를 짐작해 열 수 없습니다.</p>
        <dl class="kv"><dt>발급일</dt><dd>${r.issuedAt}</dd><dt>공개 기간</dt><dd>${r.expiresAt}까지</dd><dt>고객 열람</dt><dd>${r.views}회</dd>
        <dt>고지 점수</dt><dd>${r.snap ? `${r.snap.score}점 (${r.snap.grade}) · 기준 v${r.snap.version} · ${r.snap.at} 고정` : '-'}</dd></dl>
        ${stale && !r.revoked ? `<div class="notice warn">${ICON.info} 점수 기준이 v${cfg.version}로 바뀌었습니다. 지금 기준이면 ${s.score}점입니다. 고객 화면은 발급 당시 점수(${r.snap.score}점)를 그대로 보여 줍니다.<button class="btn sm" id="reissue">현재 기준으로 갱신</button></div>` : ''}
        ${r.revoked ? `<div class="notice">${ICON.lock} 주소가 회수되어 고객이 열면 '종료된 리포트' 안내가 보입니다.</div><button class="btn block" id="reopenUrl">주소 다시 열기</button>`
          : `<div class="btnrow"><a class="btn" href="#/r/${r.token}?role=customer">${ICON.eye} 고객 화면 보기</a><button class="btn primary" id="openSend">${ICON.send} 알림톡 보내기</button></div>
          <button class="btn ghost danger block" id="revoke">${ICON.lock} 판매 완료 · 주소 회수</button>`}
        ${r.sent && r.sent.length ? `<h4>발송 기록</h4><ul class="log">${r.sent.slice().reverse().map(x => `<li><span>${x.at}</span><b>${esc(x.name)}</b> ${esc(x.phone)} <em class="badge st-sent">발송 성공</em></li>`).join('')}</ul>` : ''}`;
    }
    return `<section class="wrap">
      <div class="pagehead"><a class="back" href="#/admin?role=admin">${ICON.back} 차량 목록</a>${badge(c)}</div>
      <div class="grid2 car-detail">
        <div>
          <div class="card cd-head"><div class="cd-photo">${c.photos[0] ? photoHTML(c.photos[0], c) : `<div class="nophoto">${ICON.camera}</div>`}</div>
            <div><h1>${esc(c.model || '차량명 미입력')}</h1><p class="muted">${esc(c.plate)} · ${c.year || '-'}년 · ${km(c.km)} · ${esc(c.fuel)} · ${esc(c.colorName || '')}</p>
            <p>${branchName(c.branch)} · 검수 ${staffOf(c.staff).name}${c.doneAt ? ' · ' + c.doneAt : ''} · 판매가 ${won(c.price)}</p></div></div>
          <div class="card"><div class="score-split">${ring(s.score, s.grade, 110, s.provisional)}<div class="ded"><h3>점수 구성 <span class="muted small">기준 v${cfg.version}</span></h3>
            <ul><li class="base"><span>기본 점수</span><b>${cfg.base}</b></li>
            ${s.rows.map(d => `<li class="${d.pts ? 'neg' : 'zero'}"><span>${d.label}<small>${d.note}</small></span><b>${d.pts ? '-' + (Math.round(d.pts * 10) / 10) : '0'}</b></li>`).join('')}
            <li class="total"><span>종합 점수</span><b>${s.provisional ? `— <small class="muted">(미입력 ${missCount(s)})</small>` : s.score + '점 · ' + s.grade}</b></li></ul>
            <p class="small muted">${s.provisional ? missText(s) + ' — 입력이 끝나면 점수·등급이 정해집니다 · ' : ''}<a href="#/admin/score?role=admin">기준 바꾸기</a></p></div></div></div>
          <div class="card"><h3>판금·도막</h3><div class="mini-map">${carMap(c)}${legend()}</div></div>
        </div>
        <div>
          <div class="card sticky"><h3>${ICON.link} 고객용 리포트 주소</h3>${urlCard}</div>
          <div class="card"><h3>사진 ${c.photos.length}장</h3><div class="pgrid sm">${c.photos.map(ph => `<figure class="ph">${photoHTML(ph, c)}<figcaption>${esc(ph.label || VIEW[ph.view])}</figcaption></figure>`).join('') || '<p class="muted">사진 없음</p>'}</div></div>
        </div>
      </div>
      <dialog id="sendDlg" class="dlg"><form method="dialog" id="sendForm">
        <h3>${ICON.send} 알림톡 보내기</h3>
        <div class="row2">${field('고객 이름', '<input id="cName" required placeholder="홍길동">')}${field('휴대폰 번호', '<input id="cPhone" required inputmode="numeric" placeholder="숫자만 입력" pattern="[0-9\\-]{10,13}">')}</div>
        <div class="kakao"><div class="kk-h">알림톡 미리보기</div><div class="kk-b"><b>차량 검수 리포트 안내</b>
          <p><span id="pvName">고객</span>님, 문의하신 차량의 검수 리포트가 준비되었습니다.</p>
          <p>■ 차량: ${esc(c.model)}<br>■ 차량 번호: ${esc(c.plate)}<br>■ 종합 점수: ${r && r.snap ? r.snap.score + '점(' + r.snap.grade + ')' : '-'}<br>■ 열람 기간: ${r ? r.expiresAt : '-'}까지</p>
          <span class="kk-btn">리포트 보기</span></div></div>
        <p class="small muted">시안에서는 실제로 발송하지 않고 '고객' 화면의 받은 알림톡에 쌓입니다. 실제 구축 시 승인된 템플릿으로 발송 대행사 API에 연결합니다. 번호는 가려서 저장됩니다.</p>
        <div class="btnrow end"><button type="button" class="btn" id="cancelSend">취소</button><button class="btn primary" id="doSend" value="send">보내기</button></div>
      </form></dialog>
    </section>`;
  }

  /* ---------- 관리자: 점수 기준 ---------- */
  function viewAdminScore() {
    const cfg = ui.draftCfg || db.scoreConfig;
    const cats = ui.draftCats || db.categories;
    const preview = db.cars.filter(c => c.done).map(c => {
      const now = computeScore(c, db.scoreConfig);
      const nx = computeScore(c, cfg, { categories: cats, panels: db.panels });
      return { c, now, nx };
    }).sort((x, y) => Math.abs(y.nx.score - y.now.score) - Math.abs(x.nx.score - x.now.score));
    const changed = preview.filter(x => x.nx.score !== x.now.score).length;
    const gradeChanged = preview.filter(x => x.nx.grade !== x.now.grade).length;
    const n = (k, step, min) => `<input type="number" step="${step || 1}" min="${min || 0}" data-cfg="${k}" value="${cfg[k]}">`;
    return `<section class="wrap">
      <div class="pagehead"><div><h1>점수 기준 설정</h1><p class="muted">내부 회의에서 기준이 정해지면 숫자만 바꾸세요. 입력 화면과 고객 리포트는 그대로 둡니다. 현재 <b>v${db.scoreConfig.version}</b> (${db.scoreConfig.updatedAt})</p></div></div>
      <div class="grid2 score-grid">
        <div>
          <div class="card"><h3>분류별 가중치</h3><p class="small muted">'주의'·'불량' 감점에 곱해집니다. 골격처럼 중요한 분류일수록 크게.</p>
            ${cats.map((c, i) => { const was = db.categories[i] && db.categories[i].weight; const ch = ui.draftCats && was !== c.weight;
              return `<div class="wrow${ch ? ' chg' : ''}"><span>${c.name} <em class="muted small">${ch ? `지금 ×${was} → 변경` : c.items.length + '개 항목'}</em></span><input type="range" min="0" max="3" step="0.1" data-w="${i}" value="${c.weight}"><output>×${c.weight}</output></div>`; }).join('')}</div>
          <div class="card"><h3>감점 기준</h3><div class="cfg-grid">
            <label class="fld"><span>기본 점수</span>${n('base')}</label>
            <label class="fld"><span>'주의' 1건 감점</span>${n('caution', 0.5)}</label>
            <label class="fld"><span>'불량' 1건 감점</span>${n('bad', 0.5)}</label>
            <label class="fld"><span>재도색 의심 기준(µm 이상)</span>${n('paintMin', 5)}</label>
            <label class="fld"><span>판금 의심 기준(µm 이상)</span>${n('sheetMin', 5)}</label>
            <label class="fld"><span>재도색 1곳 감점</span>${n('paintPenalty', 0.5)}</label>
            <label class="fld"><span>판금 1곳 감점</span>${n('sheetPenalty', 0.5)}</label>
            <label class="fld"><span>교환 1곳 감점</span>${n('replacePenalty', 0.5)}</label></div></div>
          <div class="card"><h3>등급 구간</h3><div class="cfg-grid g4">${cfg.grades.map((g, i) => `<label class="fld"><span>${g.label} (${g.text})</span><input type="number" data-grade="${i}" value="${g.min}" ${g.min === 0 && i === cfg.grades.length - 1 ? 'disabled' : ''}></label>`).join('')}</div>
            <p class="small muted">점수가 해당 숫자 이상이면 그 등급입니다.</p></div>
        </div>
        <div>
          <div class="card sticky"><h3>바꾸면 이렇게 달라집니다</h3>
            ${ui.draftCfg ? `<div class="notice warn">${ICON.info} 저장 전 미리보기${ui.tryNote ? ` · <b>${esc(ui.tryNote)}</b>` : ''} — 점수가 바뀌는 차량 <b>${changed}대</b>${gradeChanged ? `, 등급이 바뀌는 차량 <b>${gradeChanged}대</b>` : ''}</div>`
              : `<p class="small muted">왼쪽에서 가중치나 감점을 바꾸면 차량별 점수 변화가 여기에 바로 보입니다.</p>`}
            <table class="tbl cmp"><thead><tr><th>차량</th><th>지금</th><th>변경 후</th></tr></thead><tbody>
            ${preview.map(({ c, now, nx }) => `<tr class="${nx.score !== now.score ? 'chg' : ui.draftCfg ? 'same' : ''}"><td data-label="차량">${esc(c.model)}<div class="muted small">${branchName(c.branch)}</div></td><td data-label="지금">${now.score} (${now.grade})</td>
              <td data-label="변경 후"><b>${nx.score} (${nx.grade})</b> ${nx.score !== now.score ? `<span class="delta ${nx.score > now.score ? 'up' : 'down'}">${nx.score > now.score ? '+' : ''}${nx.score - now.score}</span>` : ''}${nx.grade !== now.grade ? ' <span class="badge st-warn">등급 변경</span>' : ''}</td></tr>`).join('')}
            </tbody></table>
            <label class="fld"><span>변경 사유 (이력에 남습니다)</span><input id="cfgNote" placeholder="예: 11월 정기 회의 결과 반영" value="${esc(ui.draftCfg && ui.tryNote ? ui.tryNote : '')}"></label>
            <div class="btnrow"><button class="btn" id="cfgCancel" ${ui.draftCfg ? '' : 'disabled'}>되돌리기</button><button class="btn primary" id="cfgSave" ${ui.draftCfg ? '' : 'disabled'}>v${db.scoreConfig.version + 1}로 저장</button></div>
            <p class="small muted">이미 고객에게 발급한 리포트는 발급 당시 점수를 유지합니다(고지 기록 보존). 관리자가 차량별로 '갱신'할 수 있습니다.</p>
            <h4>변경 이력</h4><ul class="log">${db.scoreConfig.history.slice().reverse().map(h => `<li><span>v${h.version} · ${h.at}</span><b>${esc(h.by)}</b> ${esc(h.note)}</li>`).join('')}</ul>
          </div>
        </div>
      </div></section>`;
  }

  /* ---------- 관리자: 지점·직원 ---------- */
  function viewAdminStaff() {
    return `<section class="wrap">
      <div class="pagehead"><div><h1>지점·직원</h1><p class="muted">직원마다 계정을 주고, 소속 지점 데이터만 보이게 합니다. <a href="#/login?role=staff">직원 로그인 화면 보기</a></p></div></div>
      <div class="kpis">${db.branches.map(b => { const cs = db.cars.filter(c => c.branch === b.id); return kpi(b.name, cs.length + '대', `직원 ${db.staff.filter(s => s.branch === b.id).length}명 · 발급 ${cs.filter(c => c.report && c.report.token).length}건`); }).join('')}</div>
      <div class="grid2">
        <div class="card flush"><table class="tbl"><thead><tr><th>이름</th><th>지점</th><th>권한</th><th>담당 차량</th></tr></thead><tbody>
          ${db.staff.map(s => `<tr><td data-label="이름"><b>${esc(s.name)}</b></td><td data-label="지점">${branchName(s.branch)}</td><td data-label="권한"><span class="badge ${s.role === '지점장' ? 'st-issued' : 'st-draft'}">${esc(s.role)}</span></td><td data-label="담당 차량">${db.cars.filter(c => c.staff === s.id).length}대</td></tr>`).join('')}
        </tbody></table></div>
        <form class="card form" id="staffForm"><h3>직원 추가</h3>
          ${field('이름', '<input id="sfName" required placeholder="예: 오세린">')}
          ${field('지점', `<select id="sfBranch">${db.branches.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}</select>`)}
          ${field('권한', '<select id="sfRole"><option>검수 담당</option><option>지점장</option></select>')}
          <button class="btn primary block">추가</button>
          <p class="small muted">실제 구축 시 아이디·비밀번호 로그인과 권한(검수 담당/지점장/본사)으로 나눕니다.</p></form>
      </div></section>`;
  }

  /* ---------- 고객: 받은 알림톡 ---------- */
  function viewInbox() {
    const msgs = [];
    db.cars.forEach(c => (c.report && c.report.sent || []).forEach(m => msgs.push({ c, m })));
    msgs.sort((a, b) => b.m.at.localeCompare(a.m.at));
    return `<section class="wrap inbox-wrap">
      <div class="inbox-intro"><h1>받은 알림톡</h1><p class="muted">관리자가 보낸 알림톡이 <b>고객 휴대폰</b>에 이렇게 도착합니다. '리포트 보기'를 누르면 고객용 모바일 리포트가 열립니다.</p>
        <ul class="small muted inbox-pts"><li>로그인·앱 설치 없이 주소 하나로 열립니다.</li><li>주소는 차량마다 따로 발급되고, 판매가 끝나면 회수할 수 있습니다.</li><li>시안에서는 실제로 발송하지 않습니다.</li></ul></div>
      <div class="phone" aria-label="고객 휴대폰 화면"><div class="phone-in">
        <div class="ph-status"><span>9:41</span><span class="ph-ic"><i></i><i></i><i></i></span></div>
        <div class="ph-chat-h">${ICON.back}<b>검수리포트 알림톡</b><span class="ph-ch">채널</span></div>
        <div class="ph-chat">
        ${msgs.length ? msgs.map(({ c, m }) => `<div class="kakao inbox"><div class="kk-h">${m.at} · ${esc(m.name)}님 앞</div><div class="kk-b"><b>차량 검수 리포트 안내</b>
          <p>${esc(m.name)}님, 문의하신 차량의 검수 리포트가 준비되었습니다.</p><p>■ 차량: ${esc(c.model)}<br>■ 차량 번호: ${esc(c.plate)}<br>■ 열람 기간: ${c.report.expiresAt}까지</p>
          <a class="kk-btn" href="#/r/${c.report.token}?role=customer">리포트 보기</a></div></div>`).join('')
          : empty('받은 알림톡이 없습니다', '관리자 화면에서 알림톡을 보내면 여기에 도착합니다.', '<a class="btn" href="#/admin?role=admin">관리자로 보기</a>')}
        </div></div></div>
    </section>`;
  }

  /* ---------- 고객: 리포트 ---------- */
  // 고객 주소 화면에는 상단 데모 바를 숨기고(실제 고객이 보는 첫인상 그대로), 시연용 이동은 작은 칩으로만 둔다
  function demoChip() {
    return `<details class="demo-chip"><summary>${ICON.info}<span>제안용 시안 · 가상 데이터</span></summary>
      <nav aria-label="시연 이동"><a href="#/">시작 화면</a><a href="#/customer?role=customer">받은 알림톡</a><a href="#/staff?role=staff">직원(현장)로 보기</a><a href="#/admin?role=admin">관리자로 보기</a></nav></details>`;
  }
  function viewReport(tk) {
    const c = db.cars.find(x => x.report && x.report.token === tk);
    if (!c) return `<section class="report">${empty('리포트를 찾을 수 없습니다', '주소가 정확한지 확인해 주세요. 판매처에 다시 요청할 수 있습니다.')}</section>`;
    const r = c.report;
    if (r.revoked || r.expiresAt < today()) return `<section class="report">${empty(r.revoked ? '열람이 종료된 리포트입니다' : '열람 기간이 지났습니다', '판매가 완료되었거나 공개 기간이 끝났습니다. 궁금한 점은 판매 담당자에게 문의해 주세요.')}</section>`;
    const cfgNow = db.scoreConfig;
    const s = computeScore(c);
    const snap = r.snap || snapshot(c, cfgNow);
    const flagged = [];
    db.categories.forEach(cat => cat.items.forEach(it => { const v = c.items[it.id]; if (v && v.result !== 'good') flagged.push({ cat: cat.name, it, v }); }));
    return `<section class="report">
      <div class="rp-gallery" id="gal">${c.photos.map((ph, i) => `<figure class="rp-slide" data-i="${i}">${photoHTML(ph, c)}</figure>`).join('')}</div>
      <div class="rp-dots">${c.photos.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}<span class="rp-count">사진 ${c.photos.length}장</span></div>
      <div class="rp-head"><p class="eyebrow">${branchName(c.branch)} 검수 리포트</p><h1>${esc(c.model)}</h1>
        <p class="muted">${esc(c.plate)} · ${c.year}년 · ${km(c.km)} · ${esc(c.fuel)} · ${esc(c.colorName || '')}</p>
        <p class="rp-price">${won(c.price)}</p></div>
      <div class="rp-card rp-score">${ring(snap.score, snap.grade, 132)}<div><b class="rp-gt">${snap.gradeText}</b>
        <p class="small muted">점검 ${db.categories.reduce((a, x) => a + x.items.length, 0)}개 항목과 외판 ${db.panels.length}곳 도막 측정 결과로 계산한 점수입니다.</p>
        <div class="rp-verrow"><span class="rp-ver">점수 기준 v${snap.version}</span><span class="small muted">${snap.at || r.issuedAt} 고지</span></div></div></div>
      <div class="rp-sum">
        <div class="${s.frameBad ? 'bad' : 'ok'}"><span>골격</span><b>${s.frameBad ? '수리 흔적' : '이상 없음'}</b></div>
        <div class="${s.cnt.sheet + s.cnt.replace ? 'warn' : 'ok'}"><span>판금·교환</span><b>${s.cnt.sheet + s.cnt.replace}곳</b></div>
        <div class="${s.cnt.paint ? 'warn' : 'ok'}"><span>재도색 의심</span><b>${s.cnt.paint}곳</b></div>
        <div class="${s.caution + s.bad ? 'warn' : 'ok'}"><span>확인 필요</span><b>${s.caution + s.bad}건</b></div>
      </div>
      ${flagged.length ? `<div class="rp-card"><h2>확인이 필요한 부분</h2><ul class="flags">${flagged.map(f => `<li><span class="badge ${f.v.result === 'bad' ? 'st-bad' : 'st-warn'}">${f.v.result === 'bad' ? '불량' : '주의'}</span><div><b>${f.it.name}</b><small>${f.cat}${f.v.note ? ' · ' + esc(f.v.note) : ''}</small></div></li>`).join('')}</ul></div>` : ''}
      <div class="rp-card"><h2>판금·도막 측정</h2><p class="small muted">도막측정기로 외판 도장 두께(µm)를 잰 값입니다. 숫자가 크면 수리 후 다시 칠했을 가능성이 있습니다.</p>
        <div class="mini-map">${carMap(c)}</div>${legend()}
        <table class="tbl pt">${db.panels.map(p => { const v = c.panels[p.id] || {}; const st = panelState(v, cfgNow); return `<tr><td>${p.name}</td><td>${v.t != null ? v.t + 'µm' : '-'}</td><td><span class="pill pn-t-${st}">${PANEL_LABEL[st]}</span></td></tr>`; }).join('')}</table></div>
      <div class="rp-card"><h2>항목별 점검 결과</h2>${db.categories.map(cat => { const items = cat.items.map(it => c.items[it.id] || {}); const good = items.filter(x => x.result === 'good').length;
        return `<details class="acc"><summary><span>${cat.name}</span><span class="muted small">양호 ${good}/${cat.items.length}</span></summary><ul class="res">${cat.items.map(it => { const v = c.items[it.id] || {}; return `<li><span>${it.name}</span><em class="r-${v.result || 'na'}">${{ good: '양호', caution: '주의', bad: '불량' }[v.result] || '-'}</em></li>`; }).join('')}</ul></details>`; }).join('')}</div>
      ${c.memo ? `<div class="rp-card"><h2>검수자 메모</h2><p>${esc(c.memo)}</p></div>` : ''}
      <div class="rp-card rp-meta"><dl class="kv"><dt>검수 지점</dt><dd>${branchName(c.branch)}</dd><dt>검수자</dt><dd>${maskName(staffOf(c.staff).name)}</dd><dt>검수일</dt><dd>${c.doneAt || '-'}</dd><dt>리포트 발급</dt><dd>${r.issuedAt} · 점수 기준 v${snap.version}</dd><dt>열람 가능</dt><dd>${r.expiresAt}까지</dd></dl>
        <p class="small muted">이 리포트는 판매처가 자체적으로 점검한 결과이며, 법정 성능·상태점검기록부를 대신하지 않습니다. 계약 시 성능·상태점검기록부를 꼭 함께 확인해 주세요.</p></div>
    </section>`;
  }

  /* ---------- 이벤트 연결 ---------- */
  function after(parts, q) {
    const [a, b, c] = parts;
    if (a === 'login') {
      document.querySelectorAll('[data-acct]').forEach(el => el.onclick = () => { $('#lgId').value = el.dataset.acct; $('#lgPw').value = ''; $('#lgPw').focus(); });
      $('#loginForm').onsubmit = e => { e.preventDefault(); doLogin($('#lgId').value, $('#lgPw').value); };
    }
    if (a === 'admin' && !b && $('#unlockBranch')) $('#unlockBranch').onclick = () => { ui.lockBranch = null; ui.branch = 'all'; saveUI(); render(); };
    if (a === 'staff' && !b) {
      $('#whoSel').onchange = e => { ui.staffId = e.target.value; saveUI(); render(); };
      document.querySelectorAll('[data-mine]').forEach(el => el.onclick = () => { ui.mineOnly = el.dataset.mine === '1'; saveUI(); render(); });
      $('#newCar').onclick = () => {
        const me = staffOf(ui.staffId);
        const id = 'C' + (db.nextCarNo++);
        const items = {}; db.categories.forEach(cc => cc.items.forEach(it => { items[it.id] = null; }));
        const panels = {}; db.panels.forEach(p => { panels[p.id] = { t: null, replaced: false }; });
        db.cars.push({ id, model: '', plate: '', year: '', km: '', fuel: '가솔린', body: 'sedan', color: '#9aa3ad', colorName: '', price: '', branch: me.branch, staff: me.id, inspectedAt: null, memo: '', items, panels, photos: [], done: false, doneAt: null, report: null });
        save(); toast('새 검수를 만들었습니다'); go(`#/staff/edit/${id}?role=staff&step=basic`);
      };
    }
    if (a === 'staff' && b === 'edit') bindEdit(carOf(c), q.get('step') || 'basic');
    if (a === 'admin' && !b) {
      document.querySelectorAll('[data-branch]').forEach(el => el.onclick = () => { ui.branch = el.dataset.branch; saveUI(); render(); });
      document.querySelectorAll('[data-stf]').forEach(el => el.onclick = () => { const k = el.dataset.stf; ui.stFilter = !k || ui.stFilter === k ? null : k; saveUI(); render(); });
    }
    if (a === 'admin' && b === 'car') bindCar(carOf(c));
    if (a === 'admin' && b === 'score') bindScore();
    if (a === 'admin' && b === 'staff') $('#staffForm').onsubmit = e => {
      e.preventDefault(); const name = $('#sfName').value.trim(); if (!name) return;
      const login = 'staff' + String(Date.now()).slice(-4);
      db.staff.push({ id: 's' + Date.now(), name, branch: $('#sfBranch').value, role: $('#sfRole').value, login }); save(); toast(`${name} 님을 추가했습니다 (아이디 ${login})`); render();
    };
    if (a === 'r' && b) {
      const car = db.cars.find(x => x.report && x.report.token === b);
      const k = 'viewed-' + b;
      if (car && !car.report.revoked && !sessionStorage.getItem(k)) { car.report.views++; sessionStorage.setItem(k, '1'); save(); }
      const gal = $('#gal');
      if (gal) gal.onscroll = () => { const i = Math.round(gal.scrollLeft / gal.clientWidth); document.querySelectorAll('.rp-dots i').forEach((d, j) => d.classList.toggle('on', i === j)); };
    }
  }

  function bindEdit(c, step) {
    if (!c) return;
    const touch = () => { save(); liveUpdate(c); };
    document.querySelectorAll('[data-f]').forEach(el => el.addEventListener('input', () => {
      const k = el.dataset.f; let v = el.value;
      if (['year', 'km', 'price'].includes(k)) v = v === '' ? '' : Number(v);
      c[k] = v; touch();
      if (k === 'model' || k === 'plate') $('.edit-t').innerHTML = `${esc(c.model || '새 차량')} <span class="muted">${esc(c.plate)}</span>`;
    }));
    const pin = $('#photoIn');
    if (pin) pin.onchange = async () => {
      const files = [...pin.files]; if (!files.length) return;
      toast(`사진 ${files.length}장을 줄이는 중…`);
      let n = 0;
      for (const f of files) {
        try { const src = await resizeImage(f); c.photos.push({ view: 'custom', src, label: '현장 사진 ' + (c.photos.length + 1) }); if (!save()) { c.photos.pop(); break; } n++; }
        catch (e) { toast(f.name + ' 을(를) 읽지 못했습니다', 'warn'); }
      }
      if (n) toast(`사진 ${n}장을 올렸습니다`);
      render();
    };
    document.querySelectorAll('[data-delphoto]').forEach(el => el.onclick = e => { e.preventDefault(); c.photos.splice(+el.dataset.delphoto, 1); save(); toast('사진을 삭제했습니다'); render(); });
    document.querySelectorAll('[data-res]').forEach(el => el.onclick = () => {
      const cur = c.items[el.dataset.item] || { note: '' };
      c.items[el.dataset.item] = { result: el.dataset.res, note: el.dataset.res === 'good' ? '' : (cur.note || '') };
      save(); render();
    });
    document.querySelectorAll('[data-note]').forEach(el => el.addEventListener('input', () => { c.items[el.dataset.note].note = el.value; touch(); }));
    document.querySelectorAll('details[data-cat] > summary').forEach(sm => sm.onclick = () => {
      const d = sm.parentElement; ui.catOpen = ui.catOpen || {}; ui.catOpen[c.id + ':' + d.dataset.cat] = !d.open;
    });
    document.querySelectorAll('[data-jump]').forEach(el => el.onclick = () => {
      const d = $('#cat-' + el.dataset.jump); if (!d) return;
      ui.catOpen = ui.catOpen || {}; ui.catOpen[c.id + ':' + el.dataset.jump] = true; d.open = true;
      d.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    document.querySelectorAll('[data-allgood]').forEach(el => el.onclick = () => {
      const cat = db.categories.find(x => x.id === el.dataset.allgood);
      cat.items.forEach(it => { if (!c.items[it.id] || !c.items[it.id].result) c.items[it.id] = { result: 'good', note: '' }; });
      save(); toast(cat.name + ' 나머지를 양호로 채웠습니다'); render();
    });
    const redrawMap = () => { const m = $('#pwMap'); if (m) { m.innerHTML = carMap(c, null, ui.selPanel) + legend(); bindMap(); } };
    const bindMap = () => document.querySelectorAll('#pwMap [data-panel]').forEach(g => {
      const pick = () => { ui.selPanel = g.dataset.panel; redrawMap(); const inp = $('#pt-' + g.dataset.panel); if (inp) { inp.scrollIntoView({ block: 'center', behavior: 'smooth' }); inp.focus({ preventScroll: true }); } };
      g.onclick = pick; g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); } };
    });
    bindMap();
    document.querySelectorAll('[data-pt]').forEach(el => {
      el.addEventListener('input', () => { const v = el.value === '' ? null : Math.max(0, Number(el.value)); c.panels[el.dataset.pt].t = v; touch(); redrawMap(); });
      el.addEventListener('focus', () => { ui.selPanel = el.dataset.pt; redrawMap(); });
    });
    document.querySelectorAll('[data-rep]').forEach(el => el.onchange = () => { c.panels[el.dataset.rep].replaced = el.checked; touch(); redrawMap(); });
    const fin = $('#finish');
    if (fin) fin.onclick = () => { c.done = true; c.doneAt = today(); c.inspectedAt = c.doneAt; save(); toast('검수 완료! 관리자 화면에 전달되었습니다'); render(); };
    const ro = $('#reopen');
    if (ro) ro.onclick = () => { c.done = false; c.doneAt = null; save(); toast('다시 수정할 수 있습니다'); go(`#/staff/edit/${c.id}?role=staff&step=items`); };
  }

  function bindCar(c) {
    if (!c) return;
    const issue = $('#issue');
    if (issue) issue.onclick = () => {
      const days = +$('#expSel').value;
      c.report = { token: token(), issuedAt: today(), expiresAt: addDays(today(), days), revoked: false, snap: snapshot(c, db.scoreConfig), views: 0, sent: [] };
      save(); toast('고유 주소를 발급했습니다'); render();
    };
    const cp = $('#copyUrl');
    if (cp) cp.onclick = () => {
      const t = $('#urlTxt').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('주소를 복사했습니다'), () => {
        const rg = document.createRange(); rg.selectNodeContents($('#urlTxt')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(rg); toast('주소를 선택했습니다. 길게 눌러 복사하세요');
      });
    };
    const rv = $('#revoke');
    if (rv) rv.onclick = () => { if (!confirm('주소를 회수하면 고객이 더 이상 리포트를 볼 수 없습니다. 회수할까요?')) return; c.report.revoked = true; save(); toast('주소를 회수했습니다'); render(); };
    const ru = $('#reopenUrl');
    if (ru) ru.onclick = () => { c.report.revoked = false; if (c.report.expiresAt < today()) c.report.expiresAt = addDays(today(), 30); save(); toast('주소를 다시 열었습니다'); render(); };
    const re = $('#reissue');
    if (re) re.onclick = () => { c.report.snap = snapshot(c, db.scoreConfig); save(); toast('현재 기준으로 고객 화면을 갱신했습니다'); render(); };
    const os = $('#openSend'), dlg = $('#sendDlg');
    if (os && dlg) {
      os.onclick = () => { dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); setTimeout(() => $('#cName').focus(), 50); };
      $('#cancelSend').onclick = () => { dlg.close ? dlg.close() : dlg.removeAttribute('open'); };
      $('#cName').oninput = e => { $('#pvName').textContent = e.target.value || '고객'; };
      $('#doSend').onclick = e => {
        const name = $('#cName').value.trim(), ph = $('#cPhone').value.replace(/\D/g, '');
        if (!name || ph.length < 10) { e.preventDefault(); toast('이름과 휴대폰 번호(숫자 10~11자리)를 입력해 주세요', 'warn'); return; }
        e.preventDefault();
        c.report.sent.push({ at: nowStr(), name: name[0] + '○○', phone: ph.slice(0, 3) + '-****-' + ph.slice(-4), ok: true });
        save(); dlg.close ? dlg.close() : dlg.removeAttribute('open'); toast('알림톡을 보냈습니다 (시안: 실제 발송 없음)'); render();
      };
    }
  }

  function bindScore() {
    const ensure = () => { ui.tryNote = null; if (!ui.draftCfg) { ui.draftCfg = clone(db.scoreConfig); ui.draftCats = clone(db.categories); } };
    const rerender = () => { const y = scrollY; render(); scrollTo(0, y); };
    document.querySelectorAll('[data-w]').forEach(el => {
      el.oninput = () => { el.nextElementSibling.textContent = '×' + el.value; };
      el.onchange = () => { ensure(); ui.draftCats[+el.dataset.w].weight = Number(el.value); rerender(); };
    });
    document.querySelectorAll('[data-cfg]').forEach(el => el.onchange = () => { ensure(); ui.draftCfg[el.dataset.cfg] = Number(el.value); rerender(); });
    document.querySelectorAll('[data-grade]').forEach(el => el.onchange = () => { ensure(); ui.draftCfg.grades[+el.dataset.grade].min = Number(el.value); rerender(); });
    const cancel = $('#cfgCancel');
    cancel.onclick = () => { ui.draftCfg = null; ui.draftCats = null; ui.tryNote = null; toast('변경을 되돌렸습니다'); rerender(); };
    $('#cfgSave').onclick = () => {
      const d = ui.draftCfg; if (!d) return;
      if (d.sheetMin <= d.paintMin) { toast('판금 기준은 재도색 기준보다 커야 합니다', 'warn'); return; }
      const v = db.scoreConfig.version + 1;
      d.version = v; d.updatedAt = today();
      d.history = db.scoreConfig.history.concat([{ version: v, at: today(), by: '관리자', note: $('#cfgNote').value.trim() || '기준 수정' }]);
      db.scoreConfig = d; db.categories = ui.draftCats;
      ui.draftCfg = null; ui.draftCats = null; ui.tryNote = null;
      save(); toast(`점수 기준 v${v}를 저장했습니다`); rerender();
    };
  }

  /* ---------- 시작 ---------- */
  $('#resetBtn').onclick = () => {
    if (!confirm('입력·발급·발송한 내용을 모두 지우고 처음 상태로 되돌릴까요?')) return;
    localStorage.removeItem(KEY); sessionStorage.clear();
    db = load(); Object.assign(ui, { draftCfg: null, draftCats: null, tryNote: null, tryKey: null, lockBranch: null, catOpen: null, branch: 'all', stFilter: null, mineOnly: false }); saveUI(); save(); toast('데모를 처음 상태로 되돌렸습니다'); render();
  };
  db = load();
  window.addEventListener('hashchange', render);
  save();
  render();
})();
