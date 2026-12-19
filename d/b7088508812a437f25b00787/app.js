/* 온음 코인노래 — 프랜차이즈 웹사이트 리뉴얼 시안 (정적 프로토타입) */
(function () {
  'use strict';

  /* ───────── 저장소 ───────── */
  const KEY = 'onum.demo.v3';
  const RKEY = 'onum.role';
  const CKEY = 'onum.cta';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  let db = load();
  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && d.version === window.SEED.version) return d;
    } catch (e) { /* 시드로 */ }
    return clone(window.SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(db)); }
  function resetAll() { db = clone(window.SEED); save(); sessionStorage.removeItem(CKEY); }

  const ROLES = { customer: '이용객', owner: '예비 점주', admin: '본사 관리자' };
  const ROLE_HOME = { customer: '#/home', owner: '#/franchise', admin: '#/admin' };
  let role = ROLES[localStorage.getItem(RKEY)] ? localStorage.getItem(RKEY) : 'customer';
  function setRole(r) { role = r; localStorage.setItem(RKEY, r); }

  /* ───────── 유틸 ───────── */
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const won = (n) => Number(n).toLocaleString('ko-KR') + '원';
  const man = (n) => (n >= 10000 ? (n / 10000).toFixed(1).replace(/\.0$/, '') + '억' : Math.round(n).toLocaleString('ko-KR') + '만') + '원';
  const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);
  function rel(iso) {
    const d = new Date(iso); const diff = (Date.now() - d) / 36e5;
    if (diff < 1) return '방금 전';
    if (diff < 24) return Math.floor(diff) + '시간 전';
    if (diff < 48) return '어제';
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
  }
  const fmtDate = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const todayStr = () => fmtDate(new Date());

  const SRC = { hero: '메인 첫 화면 버튼', header: '상단 메뉴 버튼', floating: 'PC 떠 있는 버튼', mobileBar: '모바일 하단 바', storeDetail: '매장 상세 버튼', franchisePage: '창업 안내 본문 버튼', brandPage: '브랜드 화면 하단 배너', direct: '직접 접속' };
  const STATUS = ['신규', '연락완료', '상담예약', '종료'];
  const statusCls = (s) => ({ '신규': 'badge--cta', '연락완료': 'badge--violet', '상담예약': 'badge--warn', '종료': '' }[s] || '');
  const storeStatusCls = (s) => ({ '영업중': 'badge--ok', '오픈예정': 'badge--violet', '리뉴얼중': 'badge--warn' }[s] || '');
  const REGIONS = ['서울', '경기', '인천', '충청', '전라', '경상', '강원', '제주'];

  /* ───────── 아이콘 ───────── */
  const sv = (p, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
  const I = {
    store: sv('<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9h18"/><path d="M10 20v-6h4v6"/>'),
    pin: sv('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    mic: sv('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>'),
    chat: sv('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>'),
    coin: sv('<circle cx="12" cy="12" r="9"/><path d="M9 9.5h4.5a2 2 0 0 1 0 4H9V8m0 5.5V16"/>'),
    clock: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    users: sv('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14a5 5 0 0 1 3.5 6"/>'),
    check: sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    checkCircle: sv('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'),
    chev: sv('<path d="M9 6l6 6-6 6"/>'),
    back: sv('<path d="M15 6l-6 6 6 6"/>'),
    menu: sv('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    close: sv('<path d="M6 6l12 12M18 6L6 18"/>'),
    search: sv('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>'),
    info: sv('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
    plus: sv('<path d="M12 5v14M5 12h14"/>'),
    edit: sv('<path d="M4 20h4L19 9l-4-4L4 16v4z"/>'),
    trash: sv('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
    chart: sv('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
    inbox: sv('<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 3h6l1-3h5"/>'),
    home: sv('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>'),
    megaphone: sv('<path d="M3 10v4l13 5V5L3 10z"/><path d="M7 15l1 5h3l-1-4"/><path d="M19 9a3 3 0 0 1 0 6"/>'),
    building: sv('<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3"/>'),
    doc: sv('<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>'),
    shield: sv('<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>'),
    wave: sv('<path d="M2 12h2M6 8v8M10 5v14M14 8v8M18 10v4M22 12h-2"/>'),
    map: sv('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
    spark: sv('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>'),
    wrench: sv('<path d="M14.5 6.5a4 4 0 0 0 5 5L12 19l-3 1 1-3 7.5-7.5"/><path d="M14.5 6.5L17 4l3 3-2.5 2.5"/>'),
    door: sv('<path d="M5 21V3h11v18"/><path d="M16 5h3v16M3 21h18M13 12h.01"/>'),
    calendar: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
    external: sv('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>')
  };
  const LOGO = '<svg class="logo__mark" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#22285a"/><path d="M12 22V10.5l10-2v11" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9.8" cy="22" r="3" fill="#f0533f"/><circle cx="19.8" cy="19.6" r="3" fill="#f0533f"/></svg>';

  /* ───────── 이미지 ─────────
     사진은 img/ 아래 파일(img/ASSETS.md 목록)이 있으면 그 위에 덮이고,
     없으면 아래 렌더 장면이 그대로 보인다. 파일만 넣으면 코드 수정 없이 교체된다. */
  const photo = (src, label) => `<span class="ph" style="background-image:url('img/${src}')"${label ? ` role="img" aria-label="${esc(label)}"` : ''}></span>`;
  const FONT = 'Malgun Gothic, Apple SD Gothic Neo, sans-serif';
  const PALS = [['#1c2050', '#4b47b5'], ['#14304a', '#2f6f9a'], ['#2c1c48', '#7a49a8'], ['#163a40', '#2f8079'], ['#3a1f36', '#a84a68'], ['#24283f', '#5f659e']];
  const NEON = ['#ff8a9a', '#7fe3ff', '#ffc46b', '#c3a6ff', '#7dffc0', '#ff9ed8'];
  const idNum = (id) => parseInt(String(id).replace(/\D/g, ''), 10) || 1;

  // 룸 내부 장면 (320×160 좌표) — 1~2인/커플/대형/녹음 부스
  function roomScene(v, gid, a, b, acc, no) {
    const big = v === 'large' || v === 'couple';
    const scr = big ? [70, 22, 180, 88] : [96, 28, 128, 74];
    const sofa = {
      solo: `<rect x="34" y="102" width="84" height="30" rx="9" fill="#33386f"/><rect x="34" y="92" width="84" height="16" rx="8" fill="#454b92"/><rect x="44" y="104" width="30" height="12" rx="5" fill="${acc}" opacity=".35"/>`,
      couple: `<rect x="20" y="102" width="132" height="32" rx="12" fill="#4e2a55"/><rect x="20" y="90" width="132" height="18" rx="9" fill="#6a3a72"/><rect x="34" y="104" width="46" height="14" rx="6" fill="#ffb4c8" opacity=".5"/><rect x="90" y="104" width="46" height="14" rx="6" fill="#ffb4c8" opacity=".5"/>`,
      large: `<rect x="4" y="102" width="206" height="32" rx="10" fill="#28436a"/><rect x="4" y="90" width="206" height="18" rx="9" fill="#365a8a"/><rect x="4" y="70" width="28" height="64" rx="9" fill="#365a8a"/><g fill="${acc}" opacity=".3"><rect x="44" y="104" width="34" height="12" rx="5"/><rect x="90" y="104" width="34" height="12" rx="5"/><rect x="136" y="104" width="34" height="12" rx="5"/></g>`
    }[v];
    const mic = (x, c) => `<line x1="${x}" y1="66" x2="${x}" y2="136" stroke="#d5d7ea" stroke-width="2.6"/><ellipse cx="${x}" cy="137" rx="13" ry="3" fill="#cfd2e6"/><rect x="${x - 5}" y="50" width="10" height="20" rx="5" fill="${c}"/><path d="M${x - 5} 56h10M${x - 5} 60h10" stroke="rgba(255,255,255,.5)" stroke-width="1"/>`;
    if (v === 'booth') {
      const foam = Array.from({ length: 36 }, (_, i) => { const x = 8 + (i % 9) * 22, y = 18 + Math.floor(i / 9) * 22; return `<path d="M${x} ${y}h18v18h-18z" fill="${i % 2 ? 'rgba(0,0,0,.22)' : 'rgba(255,255,255,.06)'}"/>`; }).join('');
      return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="320" height="160" fill="url(#${gid})"/>${foam}
<rect x="206" y="8" width="108" height="122" rx="6" fill="rgba(170,215,255,.10)" stroke="rgba(255,255,255,.35)"/><path d="M226 8l-12 122M262 8l-12 122" stroke="rgba(255,255,255,.12)" stroke-width="6"/>
<rect x="0" y="130" width="320" height="30" fill="rgba(0,0,0,.4)"/>
<line x1="112" y1="70" x2="112" y2="138" stroke="#d5d7ea" stroke-width="3"/><ellipse cx="112" cy="139" rx="16" ry="3.5" fill="#cfd2e6"/>
<rect x="100" y="34" width="24" height="40" rx="12" fill="#c7cbe0"/><path d="M100 46h24M100 52h24M100 58h24" stroke="#8b90ad" stroke-width="1.5"/>
<circle cx="80" cy="52" r="17" fill="none" stroke="#222" stroke-width="3" opacity=".7"/><circle cx="80" cy="52" r="15" fill="rgba(30,30,40,.25)"/>
<rect x="148" y="86" width="44" height="28" rx="3" fill="#0b0d24" stroke="rgba(255,255,255,.4)"/><path d="M154 104l6-6 6 4 6-9 6 5 6-3" fill="none" stroke="${acc}" stroke-width="2"/>
<rect x="158" y="114" width="24" height="4" fill="#9aa0be"/>
<path d="M30 112c10-12 22-12 30 0" fill="none" stroke="#222" stroke-width="4" opacity=".8"/><rect x="24" y="110" width="10" height="14" rx="4" fill="#2a2a34"/><rect x="56" y="110" width="10" height="14" rx="4" fill="#2a2a34"/>
<g transform="translate(276 28)"><rect x="-18" y="-10" width="36" height="20" rx="4" fill="#0b0d24" stroke="${acc}"/><text x="0" y="5" text-anchor="middle" font-size="11" font-weight="700" fill="${acc}" font-family="${FONT}">REC</text></g>`;
    }
    return `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
<linearGradient id="${gid}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a37a8"/><stop offset=".6" stop-color="#7a4fc4"/><stop offset="1" stop-color="${acc}"/></linearGradient>
<radialGradient id="${gid}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${acc}" stop-opacity=".35"/><stop offset="1" stop-color="${acc}" stop-opacity="0"/></radialGradient></defs>
<rect width="320" height="160" fill="url(#${gid})"/>
<g fill="rgba(255,255,255,.035)">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${i * 42}" y="0" width="20" height="160"/>`).join('')}</g>
<rect x="0" y="0" width="320" height="9" fill="rgba(0,0,0,.35)"/><line x1="0" y1="11" x2="320" y2="11" stroke="${acc}" stroke-width="2.5" opacity=".9"/>
<ellipse cx="160" cy="70" rx="150" ry="70" fill="url(#${gid}g)"/>
<rect x="${scr[0] - 6}" y="${scr[1] - 6}" width="${scr[2] + 12}" height="${scr[3] + 12}" rx="5" fill="#0a0c22" stroke="rgba(255,255,255,.28)"/>
<rect x="${scr[0]}" y="${scr[1]}" width="${scr[2]}" height="${scr[3]}" fill="url(#${gid}s)"/>
<rect x="${scr[0] + 12}" y="${scr[1] + 10}" width="${scr[2] * 0.35}" height="5" rx="2.5" fill="#fff" opacity=".6"/>
<rect x="${scr[0] + 12}" y="${scr[1] + 20}" width="${scr[2] * 0.22}" height="4" rx="2" fill="#fff" opacity=".3"/>
<rect x="${scr[0] + 16}" y="${scr[1] + scr[3] - 22}" width="${scr[2] - 32}" height="6" rx="3" fill="#fff" opacity=".45"/>
<rect x="${scr[0] + 16}" y="${scr[1] + scr[3] - 22}" width="${(scr[2] - 32) * 0.58}" height="6" rx="3" fill="#ffd6cc"/>
<rect x="${scr[0] + 30}" y="${scr[1] + scr[3] - 12}" width="${scr[2] - 60}" height="4" rx="2" fill="#fff" opacity=".3"/>
<rect x="${scr[0] - 32}" y="${scr[1] + 4}" width="18" height="34" rx="3" fill="#0f1130"/><circle cx="${scr[0] - 23}" cy="${scr[1] + 14}" r="4" fill="#2a2e60"/><circle cx="${scr[0] - 23}" cy="${scr[1] + 28}" r="6" fill="#2a2e60"/>
<rect x="${scr[0] + scr[2] + 14}" y="${scr[1] + 4}" width="18" height="34" rx="3" fill="#0f1130"/><circle cx="${scr[0] + scr[2] + 23}" cy="${scr[1] + 14}" r="4" fill="#2a2e60"/><circle cx="${scr[0] + scr[2] + 23}" cy="${scr[1] + 28}" r="6" fill="#2a2e60"/>
<rect x="0" y="128" width="320" height="32" fill="rgba(0,0,0,.38)"/>
${sofa}
<rect x="158" y="118" width="64" height="7" rx="3" fill="rgba(235,236,248,.75)"/><rect x="164" y="125" width="4" height="12" fill="rgba(235,236,248,.5)"/><rect x="212" y="125" width="4" height="12" fill="rgba(235,236,248,.5)"/>
<rect x="170" y="112" width="18" height="6" rx="2" fill="#1b1d38"/><rect x="194" y="110" width="12" height="8" rx="2" fill="${acc}" opacity=".8"/>
${mic(268, '#f0533f')}${v === 'large' ? mic(292, '#5a55c9') : ''}
<g transform="translate(296 30)"><rect x="-16" y="-11" width="32" height="22" rx="4" fill="#0b0d24" stroke="rgba(255,255,255,.3)"/><text x="0" y="5" text-anchor="middle" font-size="12" font-weight="700" fill="${acc}" font-family="${FONT}">${esc(no)}</text></g>`;
  }
  // 매장 썸네일: 매장마다 장면(복도·룸·외관·로비)과 색이 겹치지 않게 고른다
  function storeArt(s) {
    const n = idNum(s.id);
    const scene = ['front', 'room', 'lobby', 'corridor'][n % 4];
    const [a, b] = PALS[Math.floor((n - 1) / 4) % PALS.length];
    const acc = NEON[(n * 5) % NEON.length];
    const gid = 'sg' + esc(s.id);
    const name = esc(s.name);
    let body = '';
    if (scene === 'room') {
      const v = (s.tags || []).includes('대형룸') ? 'large' : (s.tags || []).includes('커플룸') ? 'couple' : 'solo';
      body = roomScene(v, gid, a, b, acc, String((n * 3) % 20 + 1).padStart(2, '0'));
    } else if (scene === 'front') {
      const lit = (i) => ((i * 7 + n * 3) % 5 < 3);
      const wins = Array.from({ length: 12 }, (_, i) => `<rect x="${44 + (i % 6) * 40}" y="${16 + Math.floor(i / 6) * 22}" width="30" height="14" rx="1.5" fill="${lit(i) ? '#ffe2a8' : 'rgba(255,255,255,.12)'}" opacity="${lit(i) ? 0.75 : 1}"/>`).join('');
      body = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="#0c0e22"/></linearGradient></defs>
<rect width="320" height="160" fill="url(#${gid})"/>
<rect x="30" y="6" width="260" height="154" fill="rgba(255,255,255,.07)"/><rect x="30" y="6" width="260" height="154" fill="none" stroke="rgba(255,255,255,.12)"/>
${wins}
<rect x="62" y="64" width="196" height="34" rx="4" fill="#0a0c22" stroke="${acc}" stroke-width="2"/>
<rect x="62" y="64" width="196" height="34" rx="4" fill="none" stroke="${acc}" stroke-width="6" opacity=".18"/>
<text x="160" y="83" text-anchor="middle" font-size="15" font-weight="800" fill="${acc}" font-family="${FONT}">온음 코인노래</text>
<text x="160" y="94" text-anchor="middle" font-size="8" fill="#e8e9f6" font-family="${FONT}">${name}</text>
<rect x="116" y="106" width="88" height="6" fill="${acc}" opacity=".85"/>
<rect x="126" y="112" width="68" height="40" fill="rgba(170,210,255,.16)" stroke="rgba(255,255,255,.4)"/><line x1="160" y1="112" x2="160" y2="152" stroke="rgba(255,255,255,.4)"/>
<rect x="134" y="120" width="20" height="26" fill="rgba(255,230,190,.25)"/>
<rect x="0" y="152" width="320" height="8" fill="rgba(0,0,0,.45)"/>
<g transform="translate(232 124)"><path d="M0 28L8 0h28l8 28" fill="#f4f4fa"/><text x="22" y="13" text-anchor="middle" font-size="7" font-weight="800" fill="#22285a" font-family="${FONT}">3곡</text><text x="22" y="22" text-anchor="middle" font-size="6.5" font-weight="700" fill="#f0533f" font-family="${FONT}">1,000원</text></g>
<line x1="14" y1="40" x2="14" y2="152" stroke="#6b6f8f" stroke-width="3"/><path d="M14 40h14" stroke="#6b6f8f" stroke-width="3"/><ellipse cx="28" cy="44" rx="7" ry="3" fill="#ffe7b0"/><ellipse cx="28" cy="60" rx="22" ry="16" fill="#ffe7b0" opacity=".08"/>`;
    } else if (scene === 'lobby') {
      const tiles = Array.from({ length: 9 }, (_, i) => `<line x1="${160 + (i - 4) * 18}" y1="108" x2="${160 + (i - 4) * 70}" y2="160" stroke="rgba(255,255,255,.08)"/>`).join('');
      const doors = [0, 1, 2, 3].map((k) => `<rect x="${168 + k * 36}" y="40" width="26" height="68" rx="2" fill="rgba(255,255,255,.08)" stroke="rgba(255,255,255,.18)"/><rect x="${174 + k * 36}" y="46" width="14" height="8" rx="1" fill="#0b0d24"/><text x="${181 + k * 36}" y="52.5" text-anchor="middle" font-size="6" font-weight="700" fill="${acc}" font-family="${FONT}">${String(k + n % 5 + 1).padStart(2, '0')}</text><circle cx="${190 + k * 36}" cy="76" r="1.6" fill="#ddd"/>`).join('');
      const kiosk = (x) => `<rect x="${x}" y="52" width="34" height="78" rx="5" fill="#e9eaf3"/><rect x="${x + 4}" y="58" width="26" height="36" rx="2" fill="#262a66"/><rect x="${x + 8}" y="64" width="18" height="4" rx="1" fill="#fff" opacity=".7"/><rect x="${x + 8}" y="72" width="8" height="8" rx="1" fill="${acc}"/><rect x="${x + 18}" y="72" width="8" height="8" rx="1" fill="#7a76e0"/><rect x="${x + 8}" y="83" width="18" height="6" rx="1.5" fill="#f0533f"/><rect x="${x + 10}" y="100" width="14" height="3" rx="1" fill="#9aa0be"/><rect x="${x + 2}" y="130" width="30" height="4" fill="#c5c7d8"/>`;
      body = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="320" height="160" fill="url(#${gid})"/>
<rect x="0" y="108" width="320" height="52" fill="rgba(0,0,0,.32)"/>${tiles}
<text x="80" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="none" stroke="${acc}" stroke-width="5" opacity=".2" font-family="${FONT}">온음</text>
<text x="80" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="${acc}" font-family="${FONT}">온음</text>
<text x="80" y="47" text-anchor="middle" font-size="7" fill="#e3e4f4" letter-spacing="2" font-family="${FONT}">${name}</text>
${doors}${kiosk(40)}${kiosk(86)}
<ellipse cx="80" cy="140" rx="70" ry="6" fill="${acc}" opacity=".12"/>`;
    } else {
      const doors = [0, 1, 2].map((k) => {
        const x1 = 14 + k * 34, x2 = x1 + 22, t1 = 44 + k * 9, t2 = t1 + 7;
        const rx1 = 306 - k * 34, rx2 = rx1 - 22;
        const pl = (x, y) => `<rect x="${x - 6}" y="${y}" width="12" height="7" rx="1" fill="#0b0d24"/><circle cx="${x}" cy="${y + 3.5}" r="1.5" fill="${(k + n) % 2 ? acc : '#7dffc0'}"/>`;
        return `<polygon points="${x1},${t1} ${x2},${t2} ${x2},${182 - t2} ${x1},${182 - t1}" fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.22)"/>${pl((x1 + x2) / 2, t1 - 2)}<polygon points="${rx1},${t1} ${rx2},${t2} ${rx2},${182 - t2} ${rx1},${182 - t1}" fill="rgba(255,255,255,.10)" stroke="rgba(255,255,255,.22)"/>${pl((rx1 + rx2) / 2, t1 - 2)}`;
      }).join('');
      body = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
<rect width="320" height="160" fill="url(#${gid})"/>
<polygon points="0,0 120,52 120,108 0,160" fill="rgba(0,0,0,.12)"/><polygon points="320,0 200,52 200,108 320,160" fill="rgba(0,0,0,.18)"/><polygon points="0,160 120,108 200,108 320,160" fill="rgba(0,0,0,.3)"/>
<rect x="120" y="52" width="80" height="56" fill="rgba(255,255,255,.06)"/>
<line x1="0" y1="10" x2="120" y2="56" stroke="${acc}" stroke-width="2.5" opacity=".9"/><line x1="320" y1="10" x2="200" y2="56" stroke="${acc}" stroke-width="2.5" opacity=".9"/>
${doors}
<rect x="132" y="62" width="56" height="20" rx="3" fill="#0a0c22" stroke="${acc}"/><text x="160" y="75.5" text-anchor="middle" font-size="9" font-weight="800" fill="${acc}" font-family="${FONT}">온음</text>
<polygon points="146,160 152,108 168,108 174,160" fill="${acc}" opacity=".07"/>`;
    }
    return `<svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${body}</svg>`;
  }
  const ROOM_KINDS = { solo: ['#1c2050', '#4b47b5', '#ff8a9a', '03'], couple: ['#2c1c48', '#8a4fb0', '#ff9ed8', '11'], large: ['#14304a', '#2f6f9a', '#7fe3ff', '18'], booth: ['#163a40', '#2f8079', '#7dffc0', ''] };
  function roomArt(kind) {
    const [a, b, acc, no] = ROOM_KINDS[kind];
    return `<svg viewBox="0 0 320 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${roomScene(kind, 'rk-' + kind, a, b, acc, no)}</svg>${photo(`rooms/${kind}.webp`, '')}`;
  }
  // 매장 위치 약도 — 길 이름·역 출구·도보 경로가 그려진 정적 지도
  const ROADS = ['중앙로', '문화로', '시장길', '학원로', '공원로', '역앞길', '대학로', '호수로'];
  function mapArt(s) {
    const n = idNum(s.id);
    const r1 = ROADS[n % ROADS.length], r2 = ROADS[(n + 3) % ROADS.length], r3 = ROADS[(n + 5) % ROADS.length];
    const park = (s.tags || []).includes('주차 가능');
    const blk = (x, y, w, h, f = '#e4e6dc') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${f}"/>`;
    const bld = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#d9dbe4" stroke="#cbcdd8"/>`;
    return `<svg viewBox="0 0 640 320" role="img" aria-label="온음 ${esc(s.name)} 위치 약도">
<rect width="640" height="320" fill="#f2f1ea"/>
${n % 2 ? '<path d="M0 300 C120 270 220 312 360 286 S560 250 640 270 V320 H0z" fill="#cfe3f2"/>' : '<path d="M470 0 C500 60 560 80 640 90 V0z" fill="#cfe3f2"/>'}
${blk(16, 16, 180, 100)}${blk(216, 16, 200, 100)}${blk(436, 16, 188, 100)}${blk(16, 168, 180, 112)}${blk(216, 168, 200, 112, '#d5ead2')}${blk(436, 168, 188, 112)}
${bld(28, 28, 60, 34)}${bld(96, 28, 88, 34)}${bld(28, 72, 156, 34)}${bld(228, 28, 52, 76)}${bld(352, 28, 52, 76)}${bld(448, 28, 80, 40)}${bld(536, 28, 76, 76)}${bld(448, 76, 80, 28)}${bld(28, 180, 72, 88)}${bld(108, 180, 76, 40)}${bld(108, 228, 76, 40)}${bld(448, 180, 164, 40)}${bld(448, 228, 76, 40)}
<rect x="292" y="40" width="48" height="64" rx="3" fill="#cdc9f3" stroke="#a9a4e8"/>
<g fill="#b9d8b2"><circle cx="250" cy="210" r="12"/><circle cx="290" cy="236" r="16"/><circle cx="360" cy="206" r="13"/><circle cx="388" cy="250" r="10"/></g>
<text x="316" y="270" text-anchor="middle" font-size="11" fill="#5f8a58" font-family="${FONT}">근린공원</text>
<path d="M0 142 H640" stroke="#fff" stroke-width="30"/><path d="M0 142 H640" stroke="#f3d27a" stroke-width="1.5" stroke-dasharray="14 10"/>
<path d="M206 0 V320" stroke="#fff" stroke-width="16"/><path d="M426 0 V320" stroke="#fff" stroke-width="16"/>
<text x="96" y="146" text-anchor="middle" font-size="11" font-weight="700" fill="#8a8d9e" font-family="${FONT}">${r1}</text>
<text x="560" y="146" text-anchor="middle" font-size="11" font-weight="700" fill="#8a8d9e" font-family="${FONT}">${r1}</text>
<text transform="translate(210 60) rotate(90)" font-size="10" font-weight="700" fill="#8a8d9e" font-family="${FONT}">${r2}</text>
<text transform="translate(430 230) rotate(90)" font-size="10" font-weight="700" fill="#8a8d9e" font-family="${FONT}">${r3}</text>
<g transform="translate(150 142)"><rect x="-44" y="-11" width="88" height="22" rx="11" fill="#2f6f9a"/><text x="0" y="4" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" font-family="${FONT}">역 2번 출구</text></g>
<g transform="translate(500 158)"><rect x="-9" y="-9" width="18" height="18" rx="4" fill="#3aa266"/><text x="0" y="4" text-anchor="middle" font-size="10" font-weight="800" fill="#fff" font-family="${FONT}">B</text><text x="14" y="4" font-size="10" fill="#4d7a5b" font-family="${FONT}">버스 정류장</text></g>
${park ? `<g transform="translate(566 188)"><rect x="-10" y="-10" width="20" height="20" rx="4" fill="#3b6fd0"/><text x="0" y="4.5" text-anchor="middle" font-size="12" font-weight="800" fill="#fff" font-family="${FONT}">P</text><text x="-14" y="26" font-size="10" fill="#3b5f9e" font-family="${FONT}">공영주차장</text></g>` : ''}
<path d="M194 142 H260 V112 H316 V96" fill="none" stroke="#f0533f" stroke-width="3.5" stroke-dasharray="2 7" stroke-linecap="round"/>
<g transform="translate(246 120)"><rect x="-34" y="-10" width="68" height="20" rx="10" fill="#fff" stroke="#f0533f"/><text x="0" y="4" text-anchor="middle" font-size="10" font-weight="700" fill="#d5402d" font-family="${FONT}">도보 약 3분</text></g>
<g transform="translate(316 92)"><ellipse cx="0" cy="2" rx="10" ry="3.5" fill="rgba(0,0,0,.18)"/><path d="M0 0 c-13 -16 -20 -25 -20 -36 a20 20 0 0 1 40 0 c0 11 -7 20 -20 36z" fill="#f0533f"/><circle cx="0" cy="-36" r="7.5" fill="#fff"/></g>
<g transform="translate(316 30)"><rect x="-62" y="-16" width="124" height="28" rx="8" fill="#22285a"/><text x="0" y="3" text-anchor="middle" font-size="12.5" font-weight="800" fill="#fff" font-family="${FONT}">온음 ${esc(s.name)}</text></g>
<g transform="translate(606 34)"><circle r="15" fill="#fff" stroke="#d3d2de"/><path d="M0 -10 L5 4 L0 1 L-5 4z" fill="#f0533f"/><text y="12" text-anchor="middle" font-size="7" font-weight="700" fill="#474d6b" font-family="${FONT}">N</text></g>
<g transform="translate(24 300)"><path d="M0 0h60" stroke="#474d6b" stroke-width="2"/><path d="M0 -4v4M60 -4v4" stroke="#474d6b" stroke-width="2"/><text x="66" y="3" font-size="10" fill="#474d6b" font-family="${FONT}">100m</text></g>
</svg>`;
  }

  /* ───────── 공통 조각 ───────── */
  const empty = (title, desc, action = '') => `<div class="empty">${I.inbox}<b>${esc(title)}</b><p>${esc(desc)}</p>${action ? '<div style="margin-top:16px">' + action + '</div>' : ''}</div>`;
  // 하위 페이지 히어로: 카테고리마다 배경색·포인트 그림·배경 사진(img/hero/<cat>.webp)을 달리한다
  const HERO_CAT = { '브랜드': 'brand', '매장 찾기': 'stores', '요금·이용': 'price', '창업 안내': 'fr', '고객센터': 'support', '제안': 'proposal' };
  const HERO_DECO = {
    brand: `<svg viewBox="0 0 320 200"><g fill="#fff">${[38, 70, 112, 150, 96, 128, 170, 120, 80, 136, 100, 60, 90, 44].map((h, i) => `<rect x="${i * 22 + 6}" y="${(200 - h) / 2}" width="12" height="${h}" rx="6"/>`).join('')}</g></svg>`,
    stores: `<svg viewBox="0 0 320 200"><g fill="none" stroke="#fff" stroke-width="3" opacity=".7"><path d="M0 60H320M0 140H320M90 0V200M220 0V200"/></g><path d="M40 170 C90 120 150 160 220 90 S290 60 300 30" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="3 10" stroke-linecap="round"/>${[[90, 60], [220, 140], [300, 30], [40, 170]].map(([x, y]) => `<path transform="translate(${x} ${y})" d="M0 0c-10-12-15-19-15-27a15 15 0 0 1 30 0c0 8-5 15-15 27z" fill="#fff"/>`).join('')}</svg>`,
    price: `<svg viewBox="0 0 320 200"><g fill="none" stroke="#fff" stroke-width="5">${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="110" cy="${160 - i * 22}" rx="56" ry="16"/>`).join('')}<rect x="190" y="40" width="110" height="64" rx="10"/><circle cx="190" cy="72" r="12"/><circle cx="300" cy="72" r="12"/><path d="M215 62h60M215 82h40"/></g></svg>`,
    fr: `<svg viewBox="0 0 320 200"><g fill="none" stroke="#fff" stroke-width="3"><rect x="20" y="20" width="280" height="160"/><path d="M20 90H300M90 20V90M160 20V90M230 20V90M60 90V180M140 120H300M140 90V180M220 120V180"/><path d="M120 180a20 20 0 0 1 20-20" /></g><g fill="#fff">${[[55, 55], [125, 55], [195, 55], [265, 55]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g></svg>`,
    support: `<svg viewBox="0 0 320 200"><g fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"><path d="M30 30h150a16 16 0 0 1 16 16v54a16 16 0 0 1-16 16H80l-30 24v-24H30a16 16 0 0 1-16-16V46a16 16 0 0 1 16-16z"/><path d="M150 96h126a16 16 0 0 1 16 16v44a16 16 0 0 1-16 16h-8v22l-26-22h-92a16 16 0 0 1-16-16"/></g><g fill="#fff"><circle cx="70" cy="73" r="7"/><circle cx="104" cy="73" r="7"/><circle cx="138" cy="73" r="7"/></g></svg>`,
    proposal: `<svg viewBox="0 0 320 200"><g fill="none" stroke="#fff" stroke-width="3"><rect x="20" y="20" width="280" height="160" rx="10"/><path d="M20 56H300M90 56V180M160 56V180M230 56V180"/></g><g fill="#fff"><rect x="30" y="72" width="54" height="16" rx="8"/><rect x="74" y="104" width="80" height="16" rx="8"/><rect x="150" y="136" width="74" height="16" rx="8"/><rect x="220" y="160" width="70" height="12" rx="6"/></g></svg>`
  };
  function pageHero(eyebrow, title, lead, crumbs, catOverride) {
    const cat = catOverride || HERO_CAT[eyebrow] || 'stores';
    return `<section class="page-hero page-hero--${cat}"><span class="page-hero__ph" aria-hidden="true"></span><div class="wrap">
${crumbs ? `<div class="crumbs">${crumbs.map((c) => (c[1] ? `<a href="${c[1]}">${esc(c[0])}</a>` : `<span>${esc(c[0])}</span>`)).join('<span>›</span>')}</div>` : ''}
<span class="eyebrow">${esc(eyebrow)}</span><h1 class="h1">${title}</h1>${lead ? `<p class="lead">${lead}</p>` : ''}
</div><span class="page-hero__deco" aria-hidden="true">${HERO_DECO[cat] || ''}</span></section>`;
  }
  function subnav(items, cur) {
    return `<nav class="subnav" aria-label="하위 메뉴"><div class="wrap">${items.map(([h, t]) => `<a href="${h}" class="${h === cur ? 'is-on' : ''}">${esc(t)}</a>`).join('')}</div></nav>`;
  }
  const SUB = {
    brand: [['#/brand', '브랜드 이야기'], ['#/brand/space', '공간·시설']],
    price: [['#/price', '요금 안내'], ['#/guide', '이용 안내']],
    fr: [['#/franchise', '왜 온음인가'], ['#/franchise/cost', '창업 비용'], ['#/franchise/process', '개설 절차'], ['#/franchise/apply', '창업 상담 신청']],
    support: [['#/support/notice', '공지·이벤트'], ['#/support/faq', '자주 묻는 질문'], ['#/support/inquiry', '이용 문의']]
  };
  function storeCard(s) {
    return `<a class="card card--link store-card" href="#/stores/${esc(s.id)}">
<div class="store-card__thumb">${storeThumb(s)}<span class="badge ${storeStatusCls(s.status)}">${esc(s.status)}</span></div>
<div class="store-card__body"><div class="card__title">${esc(s.name)}</div>
<div class="small muted store-card__addr" title="${esc(s.area)}">${I.pin.replace('<svg', '<svg width="14" height="14"')}<span>${esc(s.area)}</span></div>
<div class="small store-card__meta"><span>룸 ${esc(s.rooms)}개</span><span>${esc(s.hours)}</span></div>
<div class="store-card__tags">${(s.tags || []).slice(0, 2).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}${(s.tags || []).length > 2 ? `<span class="tag" title="${esc(s.tags.slice(2).join(', '))}">+${s.tags.length - 2}</span>` : ''}</div></div></a>`;
  }
  // 매장 사진(img/stores/<id>.webp)이 있으면 위에 덮이고, 없으면 매장별 렌더 장면
  function storeThumb(s) {
    return storeArt(s) + photo(`stores/${esc(s.photo || s.id + '.webp')}`, `온음 ${s.name} 매장 사진`);
  }
  const openStores = () => db.stores.filter((s) => s.status === '영업중');
  // 매장 수는 화면마다 이 함수 하나로 계산한다 (메인·매장 찾기·창업 안내가 같은 숫자를 쓰도록)
  function storeCounts(list = db.stores) {
    const by = (st) => list.filter((s) => s.status === st).length;
    const open = list.filter((s) => s.status === '영업중');
    return { total: list.length, open: open.length, renewal: by('리뉴얼중'), soon: by('오픈예정'), regions: REGIONS.filter((r) => open.some((s) => s.region === r)) };
  }
  const countLine = (c) => `영업 중 ${c.open}곳` + (c.renewal ? ` · 리뉴얼 중 ${c.renewal}곳` : '') + (c.soon ? ` · 오픈 예정 ${c.soon}곳` : '');
  // 주 버튼(주황)은 보고 있는 방문자 유형의 문의 — 이용객은 '이용 문의', 예비 점주는 '창업 상담 신청'
  const isOwner = () => role === 'owner';
  const inqBtn = (src, cls) => `<a class="btn ${cls}" href="#/support/inquiry" data-cta="${src}">${I.chat} 이용 문의</a>`;
  const frBtn = (src, cls) => `<a class="btn ${cls}" href="#/franchise/apply" data-cta="${src}">${I.building} 창업 상담 신청</a>`;
  // [보조, 주] 순서 — 주 버튼이 오른쪽(시선 끝)에 온다
  const ctaPair = (src, mainCls, subCls) => (isOwner() ? inqBtn(src, subCls) + frBtn(src, mainCls) : frBtn(src, subCls) + inqBtn(src, mainCls));
  function contactBand(src) {
    return `<div class="cta-band"><div><h2 class="h2">궁금한 점은 바로 남겨 주세요</h2><p>매장 이용 문의는 매장에서, 창업 상담은 본사 담당자가 확인한 뒤 연락드립니다.</p></div>
<div class="row">${ctaPair(src, 'btn--cta btn--lg', 'btn--lg btn--white')}</div></div>`;
  }
  function ctaBand(src) {
    return `<div class="cta-band"><div><h2 class="h2">창업 상담은 30초면 신청돼요</h2><p>이름·연락처·희망 지역만 남겨 주세요. 수익을 약속하지 않고, 상권과 비용을 있는 그대로 보여 드립니다.</p></div>
<a class="btn btn--cta btn--lg" href="#/franchise/apply" data-cta="${src}">${I.chat} 창업 상담 신청</a></div>`;
  }

  /* ───────── 헤더/푸터/고정 CTA ───────── */
  const GNB = [['#/brand', '브랜드', /^\/brand/], ['#/stores', '매장 찾기', /^\/stores/], ['#/price', '요금·이용', /^\/(price|guide)/], ['#/franchise', '창업 안내', /^\/franchise/], ['#/support/notice', '고객센터', /^\/support/]];
  function renderHeader(path) {
    const el = $('#siteHeader');
    el.innerHTML = `<div class="site-header__in">
<a class="logo" href="#/home">${LOGO}온음 <small>코인노래연습장</small></a>
<nav class="gnb" aria-label="주 메뉴">${GNB.map(([h, t, re]) => `<a href="${h}" class="${re.test(path) ? 'is-on' : ''} ${h === '#/franchise' ? 'gnb__fr' : ''}">${t}</a>`).join('')}</nav>
<div class="header-cta">${isOwner()
      ? '<a class="btn btn--line btn--sm" href="#/support/inquiry" data-cta="header">이용 문의</a><a class="btn btn--cta btn--sm" href="#/franchise/apply" data-cta="header">창업 상담 신청</a>'
      : '<a class="btn btn--line btn--sm" href="#/franchise/apply" data-cta="header">창업 상담</a><a class="btn btn--cta btn--sm" href="#/support/inquiry" data-cta="header">이용 문의</a>'}</div>
<button class="menu-btn" id="menuBtn" type="button" aria-label="전체 메뉴" aria-expanded="false">${I.menu}</button></div>
<div class="drawer" id="drawer">${GNB.map(([h, t]) => {
      const key = { '#/brand': 'brand', '#/price': 'price', '#/franchise': 'fr', '#/support/notice': 'support' }[h];
      return `<a href="${h}">${t}</a>` + (key ? SUB[key].map(([sh, st]) => `<a class="sub" href="${sh}">${st}</a>`).join('') : '');
    }).join('')}</div>`;
    $('#menuBtn').addEventListener('click', () => {
      const d = $('#drawer'); const on = !d.classList.contains('is-open');
      d.classList.toggle('is-open', on); $('#menuBtn').setAttribute('aria-expanded', on);
      $('#menuBtn').innerHTML = on ? I.close : I.menu;
    });
  }
  function renderFooter() {
    $('#siteFooter').innerHTML = `<div class="wrap"><div><b>온음 코인노래연습장</b> (가칭 · 시안용 가상 브랜드)<br>이용 안내 · 창업 상담은 사이트 문의로 접수됩니다.<br>청소년 이용시간: 오전 9시 ~ 오후 10시</div>
<div class="row" style="align-items:flex-start;gap:24px"><a href="#/stores">매장 찾기</a><a href="#/franchise">창업 안내</a><a href="#/support/faq">자주 묻는 질문</a><a href="#/support/inquiry">이용 문의</a></div></div>`;
  }
  function renderFixedCta(show) {
    const f = $('#floatingCta'), m = $('#mobileBar');
    f.classList.toggle('is-hidden', !show); m.classList.toggle('is-hidden', !show);
    m.classList.toggle('is-owner', role === 'owner');
    if (!show) return;
    f.innerHTML = role === 'owner'
      ? `<a class="btn btn--cta btn--lg" href="#/franchise/apply" data-cta="floating">${I.chat} 창업 상담 신청 · 30초</a>`
      : `<a class="btn btn--line" href="#/franchise/apply" data-cta="floating">${I.building} 창업 상담 신청</a><a class="btn btn--cta btn--lg" href="#/support/inquiry" data-cta="floating">${I.chat} 이용 문의</a>`;
    m.innerHTML = role === 'owner'
      ? `<a href="#/franchise/cost">${I.coin}창업 비용</a><a href="#/franchise/process">${I.calendar}개설 절차</a><a class="is-cta" href="#/franchise/apply" data-cta="mobileBar">${I.chat}창업 상담</a>`
      : `<a href="#/stores">${I.pin}매장 찾기</a><a href="#/franchise/apply" data-cta="mobileBar">${I.building}창업 상담</a><a class="is-cta" href="#/support/inquiry" data-cta="mobileBar">${I.chat}이용 문의</a>`;
  }
  function renderRoleTabs() {
    $$('.roletab').forEach((b) => { const on = b.dataset.role === role; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
  }

  /* ───────── 토스트 · 모달 ───────── */
  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.innerHTML = I.checkCircle + '<span>' + esc(msg) + '</span>';
    t.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2400);
  }
  function openModal({ title, body, foot, onMount }) {
    const m = $('#modal');
    m.innerHTML = `<div class="modal__box" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal__head"><h3 class="h3">${esc(title)}</h3><button class="icon-btn" data-close type="button" aria-label="닫기">${I.close}</button></div><div class="modal__body">${body}</div>${foot ? `<div class="modal__foot">${foot}</div>` : ''}</div>`;
    m.hidden = false;
    m.onclick = (e) => { if (e.target === m || e.target.closest('[data-close]')) closeModal(); };
    if (onMount) onMount(m);
    const f = $('input,select,textarea,button.btn', m); if (f) f.focus();
  }
  function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
  function confirmModal(title, msg, okLabel, onOk) {
    openModal({ title, body: `<p>${esc(msg)}</p>`, foot: `<button class="btn btn--line" data-close type="button">취소</button><button class="btn btn--cta" id="mOk" type="button">${esc(okLabel)}</button>`,
      onMount: (m) => $('#mOk', m).addEventListener('click', () => { closeModal(); onOk(); }) });
  }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#modal').hidden) closeModal(); });

  /* ───────── 문의 버튼 추적 ───────── */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-cta]');
    if (!a) return;
    const s = a.dataset.cta;
    db.stats.clicks[s] = (db.stats.clicks[s] || 0) + 1; save();
    sessionStorage.setItem(CKEY, s);
  });

  /* ═════════ 화면: 시연 안내 ═════════ */
  const SCREENS = [
    ['브랜드', [['#/home', '메인'], ['#/brand', '브랜드 이야기'], ['#/brand/space', '공간·시설']]],
    ['매장 찾기', [['#/stores', '매장 목록·검색'], ['#/stores/s01', '매장 상세']]],
    ['요금·이용', [['#/price', '요금 안내'], ['#/guide', '이용 안내']]],
    ['창업 안내', [['#/franchise', '왜 온음인가'], ['#/franchise/cost', '창업 비용'], ['#/franchise/process', '개설 절차'], ['#/franchise/apply', '창업 상담 신청']]],
    ['고객센터', [['#/support/notice', '공지·이벤트'], ['#/support/notice/n10', '공지 상세'], ['#/support/faq', '자주 묻는 질문'], ['#/support/inquiry', '이용 문의'], ['#/done', '접수 완료']]],
    ['본사 관리', [['#/admin?role=admin', '문의 현황'], ['#/admin/inquiries?role=admin', '문의함'], ['#/admin/inquiries/q012?role=admin', '문의 상세'], ['#/admin/stores?role=admin', '매장 관리'], ['#/admin/prices?role=admin', '요금 관리'], ['#/admin/notices?role=admin', '공지 관리']]]
  ];
  const REQS = [
    ['기존 웹사이트 화면 약 20장 UI/UX 리뉴얼', '#/home', '6개 카테고리로 나눈 22개 화면을 새로 그렸고, 아래 화면 목록에서 하나씩 열어 볼 수 있습니다.'],
    ['눈에 띄는 문의 버튼 배치 및 시각적 강조', '#/home', '상단 메뉴, 첫 화면, PC 화면 오른쪽 아래 떠 있는 버튼까지 세 곳에 문의 버튼을 항상 보이게 두었습니다.'],
    ['모바일 문의 접근 동선 개선', '#/franchise/apply', '휴대폰 화면 아래에 고정된 버튼을 누르면 이름·연락처·지역·동의 네 칸만 채우는 신청서로 바로 갑니다.'],
    ['PC·모바일 반응형 퍼블리싱', '#/stores', '휴대폰(390px)과 PC(1280px) 모두에서 깨지지 않고, 휴대폰에서는 표가 카드 모양으로 바뀝니다.'],
    ['문의 방식: 채팅, 자동 답변 등 특정 방식은 정하지 않았으며', '#/support/inquiry', '문의 내용을 적는 동안 관련된 자주 묻는 질문의 답을 먼저 보여 주어, 기다리지 않고 해결할 수 있게 했습니다.'],
    ['문의가 잘 들어오도록 하는 화면 구성과 문의 버튼 배치 제안', '#/admin?role=admin', '문의 버튼마다 몇 번 눌렸고 그중 몇 건이 실제 접수됐는지 관리 화면에서 비교해 볼 수 있습니다.'],
    ['기존 사이트에 퍼블리싱 결과를 적용하는 방식', '#/proposal', '지금 사이트에 얹는 방법 세 가지와 30일 진행 일정을 정리해, 착수 전에 함께 고를 수 있게 했습니다.'],
    ['매장 이용 안내와 가맹 창업 모집 (두 방문자 동선)', '#/home', '첫 화면에서 ‘노래 부르러 오신 분’과 ‘창업을 알아보는 분’이 각자 필요한 화면으로 바로 나뉘어 갑니다.'],
    ['매장 목록과 요금처럼 자주 바뀌는 정보', '#/admin/stores?role=admin', '본사가 관리 화면에서 매장과 요금을 직접 고치면 사이트에 바로 반영됩니다.'],
    ['가맹 모집 화면 허위·과장 정보제공 금지', '#/franchise/cost', '수익을 약속하는 문구 없이, 룸 수에 따른 창업 비용 범위만 보여 줍니다.']
  ];
  function viewGuide() {
    let n = 0;
    return {
      title: '시연 안내',
      html: `<section class="guide-hero"><div class="wrap">
<span class="eyebrow">프랜차이즈 웹사이트 리뉴얼 · 제안용 시안</span>
<h1 class="h1">문의가 잘 들어오는 코인노래방 프랜차이즈 사이트</h1>
<p class="lead">기존 사이트의 화면 구성을 유지하면서 <b>이용객과 예비 점주의 길을 나누고</b>, 어느 화면에서든 <b>문의 버튼이 손 닿는 곳</b>에 있도록 다시 그렸습니다. 버튼을 눌러 보면 실제로 저장되고 관리자 화면에 바로 나타납니다.</p>
<div class="row" style="margin-top:20px"><a class="btn btn--cta btn--lg" href="#/home?role=customer">사이트 둘러보기 ${I.chev}</a><a class="btn btn--line btn--lg" href="#/proposal">적용 방식·일정 제안</a></div>
</div></section>
<section class="section"><div class="wrap grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));align-items:start">
<div class="card"><h2 class="h3">이렇게 눌러 보세요</h2><p class="small muted" style="margin:4px 0 16px">휴대폰으로 열면 하단 고정 바가, PC에서는 오른쪽 아래 떠 있는 버튼이 보입니다.</p>
<div class="guide-steps">
${[
        ['메인에서 문의 버튼 위치 확인', '상단 · 첫 화면 · 화면 아래(모바일) 어디서든 한 번에 신청서로 갑니다.', '#/home?role=customer'],
        ['“창업을 알아보고 계신가요?” → 창업 비용', '룸 수를 바꾸면 비용 범위가 바로 계산됩니다.', '#/franchise/cost?role=owner'],
        ['창업 상담 신청서 접수', '필수 4칸만 채우면 신청 버튼이 켜집니다.', '#/franchise/apply?role=owner'],
        ['본사 관리자로 보기 → 문의함', '방금 접수한 건이 맨 위에 있습니다. 상태를 ‘연락완료’로 바꿔 보세요.', '#/admin/inquiries?role=admin'],
        ['매장 관리에서 매장 추가·상태 변경', '매장 찾기 화면에 바로 반영됩니다.', '#/admin/stores?role=admin']
      ].map((s, i) => `<div class="guide-step"><span class="guide-step__n">${i + 1}</span><div style="flex:1"><b>${s[0]}</b><p class="small muted">${s[1]}</p></div><a class="go small" href="${s[2]}">열기 ›</a></div>`).join('')}
</div></div>
<div class="card" style="padding:0;overflow:hidden"><div style="padding:20px 24px 8px"><h2 class="h3">요구사항 ↔ 화면</h2><p class="small muted">발주서 문구 그대로 옮겼습니다.</p></div>
<div class="table-wrap req-table" style="border:0;border-radius:0"><table class="table"><thead><tr><th>발주 문구</th><th>이 시안의 답</th><th></th></tr></thead><tbody>
${REQS.map((r) => `<tr><td class="td-main">“${esc(r[0])}”</td><td class="td-text" data-label="이 시안의 답">${esc(r[2])}</td><td data-label="화면"><a class="btn btn--line btn--xs" href="${r[1]}">화면 보기</a></td></tr>`).join('')}
</tbody></table></div>
<div class="req-list faq">${REQS.map((r, i) => `<details><summary><span class="q">${i + 1}</span><span class="req-list__t">${esc(r[0])}</span></summary><div class="a">${esc(r[2])}<div style="margin-top:10px"><a class="btn btn--line btn--xs" href="${r[1]}">화면 보기 ›</a></div></div></details>`).join('')}</div>
<p class="small muted req-list__hint">항목을 누르면 이 시안의 답과 화면 바로가기가 펼쳐집니다.</p></div>
</div></section>
<section class="section--tight" style="padding-top:0"><div class="wrap"><div class="card card--flat demo-notes"><h2 class="h3">시연 참고</h2><ul>
<li>창업 안내의 숫자(영업 중 매장·오픈 준비·권역)는 매장 관리 데이터에서 자동으로 계산됩니다. 권역은 매장 찾기의 지역 구분과 같습니다(충청 = 충남·대전, 전라 = 전북 등).</li>
<li>매장·룸 사진 자리는 지금 시안용 렌더 이미지입니다. 실제 사이트에는 본사가 보유한 매장 사진(또는 촬영본)이 들어가며, 파일만 바꾸면 화면 구성은 그대로 유지됩니다.</li>
<li>매장 상세의 약도는 정적 이미지입니다. 실제 사이트에서는 사용 중인 지도 서비스로 연결합니다.</li>
<li>‘이용객으로 보기’에서는 주황색 주 버튼이 <b>이용 문의</b>, ‘예비 점주로 보기’에서는 <b>창업 상담 신청</b>으로 바뀝니다.</li>
</ul></div></div></section>
<section class="section--tight" style="padding-top:0"><div class="wrap"><div class="section__head"><div><span class="eyebrow">화면 목록</span><h2 class="h2">6개 카테고리 · 22장</h2></div><span class="small muted">발주 기준 약 20장 + 관리 화면</span></div>
${SCREENS.map(([cat, list]) => `<div style="margin-bottom:18px"><div class="small" style="font-weight:700;margin-bottom:8px">${cat}</div><div class="screen-list">${list.map(([h, t]) => `<a href="${h}"><span class="n">${String(++n).padStart(2, '0')}</span>${t}</a>`).join('')}</div></div>`).join('')}
</div></section>`
    };
  }

  function viewProposal() {
    return {
      title: '적용 방식·일정 제안',
      html: `${pageHero('제안', '기존 사이트에 어떻게 얹을지, 착수 전에 정합니다', '납품은 끝났는데 반영이 멈추는 일을 막기 위해, 현재 사이트의 관리도구를 확인한 뒤 아래 세 가지 중 하나를 함께 고릅니다.', [['시연 안내', '#/'], ['적용 방식·일정', '']])}
<section class="section"><div class="wrap">
<div class="grid grid-3">
${[
        ['A안', '기존 관리도구 템플릿에 이식', '지금 쓰는 홈페이지 빌더·관리도구의 템플릿에 새 HTML·CSS를 옮겨 넣습니다. 본사가 쓰던 수정 방식이 그대로 유지됩니다.', '관리도구가 템플릿 편집을 허용할 때'],
        ['B안', '새 정적 페이지로 교체', '퍼블리싱 결과를 그대로 올리고, 자주 바뀌는 매장·요금·공지만 간단한 관리 화면에서 고칩니다.', '현재 관리도구가 낡아 바꾸고 싶을 때'],
        ['C안', '문의 동선부터 단계 적용', '1차로 문의 버튼·모바일 하단 바·신청서만 먼저 반영하고, 나머지 화면은 순서대로 교체합니다.', '운영 중단 없이 빠르게 효과를 보고 싶을 때']
      ].map((c) => `<div class="card"><span class="badge badge--violet">${c[0]}</span><h3 class="h3" style="margin-top:10px">${c[1]}</h3><p class="muted" style="margin-top:6px">${c[2]}</p><p class="small" style="margin-top:12px"><b>추천 상황</b> · ${c[3]}</p></div>`).join('')}
</div>
<div class="section__head" style="margin-top:48px"><div><span class="eyebrow">일정</span><h2 class="h2">30일 진행안</h2></div></div>
<div class="steps">
${[
        ['1주차', '현황 확인', '기존 화면 20장 목록화, 관리도구 확인, 적용 방식 합의, 현재 문의 건수 기준값 기록'],
        ['2주차', '디자인 시안', '메인·문의 동선 먼저 확정 후 나머지 화면 전개. 모집 문구 검토 포함'],
        ['3주차', '퍼블리싱', 'PC·모바일 반응형 퍼블리싱, 문의 버튼 위치별 집계 연결'],
        ['4주차', '적용·점검', '합의한 방식으로 반영, 기기별 점검, 수정 반영 후 인계']
      ].map((s, i) => `<div class="step ${i === 0 ? 'step--hl' : ''}"><span class="step__n">${i + 1}</span><h4>${s[0]} · ${s[1]}</h4><p>${s[2]}</p></div>`).join('')}
</div>
<div class="notice-box" style="margin-top:24px">${I.info}<div>결과물: 화면 디자인 파일 + 퍼블리싱 소스코드. 새 기능은 더하지 않고 기존 화면을 다시 그립니다. 이 시안의 관리 화면은 ‘자주 바뀌는 정보를 본사가 직접 고치는 모습’을 보여 드리기 위한 예시입니다.</div></div>
</div></section>`
    };
  }

  /* ═════════ 화면: 사이트 ═════════ */
  function viewHome() {
    const open = openStores();
    const h24 = open.filter((s) => s.open24).length;
    const rooms = open.reduce((a, s) => a + Number(s.rooms || 0), 0);
    const notices = db.notices.slice().sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date)).slice(0, 4);
    const priceTop = db.prices.slice(0, 3).concat(db.prices.filter((p) => p.group === '심야').slice(0, 1));
    return {
      title: '메인',
      html: `<section class="hero"><div class="hero__in">
<div><span class="eyebrow" style="color:#b9b6ff">전국 영업 중 ${open.length}곳 · 24시간 무인 운영</span>
<h1>문 열면 바로,<br><em>내 노래</em>가 시작되는 곳</h1>
<p>키오스크로 결제하고 바로 들어가는 코인노래연습장. 가까운 매장을 찾거나, 창업 상담을 신청해 보세요.</p>
<div class="row" style="margin-top:28px"><a class="btn btn--lg btn--white" href="#/stores">${I.pin} 가까운 매장 찾기</a>${isOwner() ? frBtn('hero', 'btn--cta btn--lg') : inqBtn('hero', 'btn--cta btn--lg')}</div>
<div class="hero__stats"><div><b>${open.length}곳</b><span>지금 영업 중</span></div><div><b>${h24}곳</b><span>24시간 매장</span></div><div><b>${rooms}개</b><span>운영 중인 룸</span></div></div></div>
<div class="hero__art"><div class="hero__visual">
<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="translate(-20 0) scale(1.125 1.25)">${roomScene('large', 'hero-room', '#1b1f4d', '#3d3a9a', '#ff9e90', '07')}</g></svg>
${photo('hero/room.webp', '온음 매장 대형룸 사진')}
${open[0] ? `<a class="hero__float hero__float--a" href="#/stores/${esc(open[0].id)}"><span class="dot"></span><div><b>${esc(open[0].name)}</b><span>룸 ${esc(open[0].rooms)}개 · ${esc(open[0].hours)}</span></div></a>` : ''}
${db.prices[0] ? `<div class="hero__float hero__float--b"><span>${esc(db.prices[0].unit)}</span><b>${won(db.prices[0].price)}</b><span>키오스크 간편결제</span></div>` : ''}
<a class="hero__float hero__float--c" href="#/support/inquiry" data-cta="hero">${I.chat} 궁금한 점은 이용 문의</a>
</div></div></div></section>
<section class="split"><div class="wrap"><div class="grid">
<div class="split-card"><span class="split-card__icon">${I.mic}</span><div><h3>노래 부르러 오셨나요?</h3><p>가까운 매장과 요금을 바로 확인하세요.</p><div class="row"><a class="btn btn--primary btn--sm" href="#/stores">매장 찾기</a><a class="btn btn--line btn--sm" href="#/price">요금 보기</a></div></div></div>
<div class="split-card split-card--owner"><span class="split-card__icon">${I.building}</span><div><h3>창업을 알아보고 계신가요?</h3><p>비용 구성과 개설 절차를 먼저 보고, 편할 때 상담을 신청하세요.</p><div class="row"><a class="btn btn--cta btn--sm" href="#/franchise/apply" data-cta="hero">창업 상담 신청</a><a class="btn btn--line btn--sm" href="#/franchise/cost">창업 비용 보기</a></div></div></div>
</div></div></section>
<section class="section"><div class="wrap">
<div class="section__head"><div><span class="eyebrow">매장 찾기</span><h2 class="h2">가까운 온음</h2></div><a class="btn btn--line btn--sm" href="#/stores">전체 매장 ${I.chev}</a></div>
<div class="grid grid-4">${open.slice(0, 4).map(storeCard).join('') || empty('영업 중인 매장이 없어요', '관리 화면에서 매장을 추가해 보세요.')}</div>
</div></section>
<section class="section" style="background:var(--surface);border-top:1px solid var(--line);border-bottom:1px solid var(--line)"><div class="wrap">
<div class="section__head"><div><span class="eyebrow">요금</span><h2 class="h2">부담 없이, 곡 단위로</h2></div><a class="btn btn--line btn--sm" href="#/price">요금 전체 ${I.chev}</a></div>
<div class="grid grid-4 keep-2">${priceTop.map((p) => `<div class="card card--flat price-card"><span class="badge ${p.group === '심야' ? 'badge--navy' : 'badge--violet'}">${esc(p.group)}</span><div class="price">${won(p.price)}<small>/ ${esc(p.unit)}</small></div><div class="small muted">${esc(p.name)} · ${esc(p.note)}</div></div>`).join('')}</div>
</div></section>
<section class="section"><div class="wrap grid grid-2" style="align-items:start">
<div><div class="section__head"><div><span class="eyebrow">소식</span><h2 class="h2">공지·이벤트</h2></div><a class="btn btn--line btn--sm" href="#/support/notice">더 보기 ${I.chev}</a></div>
<div class="list">${notices.map((n) => `<a class="list__item" href="#/support/notice/${esc(n.id)}"><span class="badge ${n.pinned ? 'badge--cta' : ''}">${esc(n.cat)}</span><span class="list__title">${esc(n.title)}</span><span class="small muted">${esc(n.date.slice(5).replace('-', '.'))}</span></a>`).join('')}</div></div>
<div><div class="section__head"><div><span class="eyebrow">이용 안내</span><h2 class="h2">처음 오셨다면</h2></div></div>
<div class="grid grid-2">${[[I.coin, '키오스크 결제', '곡·시간 단위로 골라 결제'], [I.door, '바로 입장', '배정된 룸 번호로 이동'], [I.clock, '청소년 이용', '오전 9시 ~ 오후 10시'], [I.shield, '안전 관리', '무인 관제 · 화재 안전 설비']].map((x) => `<div class="card card--flat benefit"><span class="benefit__icon">${x[0]}</span><div><b>${x[1]}</b><p class="small muted">${x[2]}</p></div></div>`).join('')}</div></div>
</div></section>
<section class="section--tight" style="padding-top:0"><div class="wrap">${isOwner() ? ctaBand('hero') : contactBand('hero')}</div></section>`
    };
  }

  function viewBrand() {
    const open = openStores();
    return {
      title: '브랜드 이야기',
      html: `${pageHero('브랜드', '혼자서도, 둘이서도<br>부담 없이 부르는 노래', '온음은 가볍게 들러 몇 곡 부르고 가는 동네 노래방을 지향합니다.', [['홈', '#/home'], ['브랜드', '']])}${subnav(SUB.brand, '#/brand')}
<section class="section"><div class="wrap">
<div class="grid grid-3">${[[I.coin, '가볍게', '곡 단위 결제로 3곡만 불러도 괜찮아요. 시간 요금도 고를 수 있습니다.'], [I.spark, '깨끗하게', '룸마다 정기 소독 일정을 지키고, 마이크 커버를 비치합니다.'], [I.shield, '안전하게', '무인 관제와 화재 안전 설비를 갖추고, 청소년 이용시간을 지킵니다.']].map((v) => `<div class="card benefit"><span class="benefit__icon">${v[0]}</span><div><h3 class="h3">${v[1]}</h3><p class="muted" style="margin-top:4px">${v[2]}</p></div></div>`).join('')}</div>
<div class="section__head" style="margin-top:48px"><div><span class="eyebrow">걸어온 길</span><h2 class="h2">첫 매장부터 지금까지</h2></div></div>
<div class="list timeline">${[['2018', '첫 매장 오픈'], ['2020', '키오스크 결제 전 매장 도입'], ['2022', '무인 관제 운영 방식 정착'], ['2026', `영업 중인 매장 ${open.length}곳`, '시안 데이터 기준']].map((t) => `<div class="list__item"><b style="width:64px;flex:none;color:var(--violet)">${t[0]}</b><span class="list__title">${esc(t[1])}</span>${t[2] ? `<span class="tag">${esc(t[2])}</span>` : ''}</div>`).join('')}</div>
<div style="margin-top:48px">${contactBand('brandPage')}</div>
</div></section>`
    };
  }

  function viewSpace() {
    const kinds = [['solo', '1~2인 룸', '혼자 또는 둘이 가볍게. 가장 많은 룸 형태입니다.'], ['couple', '커플룸', '좌석이 넓고 화면이 큰 2인 전용 룸.'], ['large', '대형룸', '최대 6인까지. 모임 뒤 들르기 좋아요.'], ['booth', '녹음 부스', '일부 매장. 부른 노래를 녹음해 들어볼 수 있어요.']];
    return {
      title: '공간·시설',
      html: `${pageHero('브랜드', '공간·시설', '매장마다 룸 구성은 조금씩 다릅니다. 매장 상세에서 확인해 주세요.', [['홈', '#/home'], ['브랜드', '#/brand'], ['공간·시설', '']])}${subnav(SUB.brand, '#/brand/space')}
<section class="section"><div class="wrap"><div class="grid grid-4">${kinds.map((k) => `<div class="card store-card"><div class="store-card__thumb room-thumb">${roomArt(k[0])}</div><div class="store-card__body"><div class="card__title">${k[1]}</div><p class="small muted">${k[2]}</p></div></div>`).join('')}</div>
<div class="section__head" style="margin-top:48px"><div><span class="eyebrow">시설</span><h2 class="h2">모든 매장 공통</h2></div></div>
<div class="grid grid-3">${[[I.coin, '키오스크 결제', '카드·간편결제. 현금은 매장별 상이'], [I.shield, '무인 관제', '출입·기기 상태를 원격으로 점검'], [I.wave, '음향 설비', '룸별 음향 조정, 정기 점검'], [I.spark, '정기 소독', '룸·마이크 정기 소독'], [I.info, '호출 버튼', '룸 안에서 바로 도움 요청'], [I.door, '화재 안전 설비', '피난 안내도·소화기 비치']].map((x) => `<div class="card card--flat benefit"><span class="benefit__icon">${x[0]}</span><div><b>${x[1]}</b><p class="small muted">${x[2]}</p></div></div>`).join('')}</div>
</div></section>`
    };
  }

  const storeFilter = { region: '전체', q: '', h24: false };
  function viewStores() {
    const regions = ['전체'].concat(REGIONS.filter((r) => db.stores.some((s) => s.region === r)));
    return {
      title: '매장 찾기',
      html: `${pageHero('매장 찾기', '가까운 온음 매장', '지역을 고르거나 매장 이름·동네로 찾아보세요.', [['홈', '#/home'], ['매장 찾기', '']])}
<section class="section"><div class="wrap">
<div class="toolbar"><div class="chips" id="regionChips">${regions.map((r) => `<button type="button" class="chip ${storeFilter.region === r ? 'is-on' : ''}" data-region="${r}">${r}</button>`).join('')}</div>
<div class="search">${I.search}<input type="search" id="storeQ" placeholder="매장명·동네 검색 (예: 영통)" value="${esc(storeFilter.q)}" aria-label="매장 검색"></div>
<label class="switch"><input type="checkbox" id="h24" ${storeFilter.h24 ? 'checked' : ''}> 24시간만</label></div>
<p class="small muted" id="storeCount" style="margin-bottom:12px"></p>
<div class="grid grid-3 store-list" id="storeGrid"></div>
</div></section>`,
      after() {
        const draw = () => {
          const q = storeFilter.q.trim();
          const list = db.stores.filter((s) => (storeFilter.region === '전체' || s.region === storeFilter.region) && (!storeFilter.h24 || s.open24) && (!q || (s.name + s.area).includes(q)));
          $('#storeCount').textContent = `${list.length}곳 표시 · ${countLine(storeCounts(list))}`;
          $('#storeGrid').innerHTML = list.length ? list.map(storeCard).join('') : `<div style="grid-column:1/-1" class="card">${empty('조건에 맞는 매장이 없어요', '지역이나 검색어를 바꿔 보세요.', '<button class="btn btn--line btn--sm" id="clearF" type="button">조건 초기화</button>')}</div>`;
          const c = $('#clearF'); if (c) c.onclick = () => { storeFilter.region = '전체'; storeFilter.q = ''; storeFilter.h24 = false; render(); };
        };
        $('#regionChips').addEventListener('click', (e) => {
          const b = e.target.closest('[data-region]'); if (!b) return;
          storeFilter.region = b.dataset.region;
          $$('#regionChips .chip').forEach((x) => x.classList.toggle('is-on', x === b)); draw();
        });
        $('#storeQ').addEventListener('input', (e) => { storeFilter.q = e.target.value; draw(); });
        $('#h24').addEventListener('change', (e) => { storeFilter.h24 = e.target.checked; draw(); });
        draw();
      }
    };
  }

  function viewStore(id) {
    const s = db.stores.find((x) => x.id === id);
    if (!s) return viewNotFound('매장을 찾을 수 없어요', '삭제되었거나 주소가 바뀌었을 수 있어요.');
    const near = db.stores.filter((x) => x.region === s.region && x.id !== s.id).slice(0, 3);
    return {
      title: s.name,
      html: `${pageHero(s.region, esc('온음 ' + s.name), esc(s.area), [['홈', '#/home'], ['매장 찾기', '#/stores'], [s.name, '']])}
<section class="section"><div class="wrap detail">
<div class="stack">
<div class="mapbox">${mapArt(s)}<div class="mapbox__foot">${I.pin.replace('<svg', '<svg width="16" height="16"')}<span><b>오시는 길</b> · 역 2번 출구에서 도보 약 3분, ${esc((s.area.split('·')[1] || '').trim() || '건물 안내판 참고')}</span></div></div>
<div class="card"><h2 class="h3">이 매장의 요금</h2><p class="small muted" style="margin-bottom:12px">본사 기본 요금 · 매장 이벤트는 공지에서 확인</p>
<div class="table-wrap"><table class="table"><thead><tr><th>구분</th><th>이름</th><th class="num">요금</th><th>비고</th></tr></thead><tbody>
${db.prices.map((p) => `<tr><td class="td-main">${esc(p.name)}</td><td data-label="구분">${esc(p.group)}</td><td class="num" data-label="요금">${won(p.price)} / ${esc(p.unit)}</td><td data-label="비고">${esc(p.note)}</td></tr>`).join('')}
</tbody></table></div></div>
${near.length ? `<div><h2 class="h3" style="margin:16px 0 12px">같은 지역 다른 매장</h2><div class="grid grid-3">${near.map(storeCard).join('')}</div></div>` : ''}
</div>
<aside class="card sticky-side">
<div class="row" style="justify-content:space-between"><h2 class="h3">${esc(s.name)}</h2><span class="badge ${storeStatusCls(s.status)}">${esc(s.status)}</span></div>
<dl class="kv" style="margin:16px 0 20px"><dt>위치</dt><dd>${esc(s.area)}</dd><dt>운영시간</dt><dd>${esc(s.hours)}</dd><dt>룸</dt><dd>${esc(s.rooms)}개</dd><dt>오픈</dt><dd>${esc(s.opened)}</dd><dt>시설</dt><dd>${(s.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join(' ') || '-'}</dd></dl>
<a class="btn btn--cta btn--block btn--lg" href="#/support/inquiry?store=${esc(s.id)}" data-cta="storeDetail">${I.chat} 이 매장에 문의하기</a>
<p class="small muted" style="margin-top:10px;text-align:center">결제·분실물·단체 이용 문의를 남기면 매장에서 확인 후 연락드려요.</p>
<div class="notice-box notice-box--warn" style="margin-top:16px">${I.clock}<div>청소년은 오전 9시 ~ 오후 10시까지 이용할 수 있어요.</div></div>
</aside></div></section>`
    };
  }

  function viewPrice() {
    const groups = [...new Set(db.prices.map((p) => p.group))];
    return {
      title: '요금 안내',
      html: `${pageHero('요금·이용', '요금 안내', '모든 매장 공통 기본 요금입니다. 매장별 이벤트는 공지에서 확인하세요.', [['홈', '#/home'], ['요금·이용', '']])}${subnav(SUB.price, '#/price')}
<section class="section"><div class="wrap">
${groups.length ? groups.map((g) => `<div style="margin-bottom:32px"><h2 class="h3" style="margin-bottom:12px">${esc(g)}</h2><div class="grid grid-3">${db.prices.filter((p) => p.group === g).map((p) => `<div class="card price-card"><div class="small muted" style="font-weight:700">${esc(p.name)}</div><div class="price">${won(p.price)}<small>/ ${esc(p.unit)}</small></div><div class="small muted">${esc(p.note)}</div></div>`).join('')}</div></div>`).join('') : `<div class="card">${empty('등록된 요금이 없어요', '관리 화면에서 요금을 등록하면 여기에 나타납니다.')}</div>`}
<div class="notice-box">${I.info}<div>심야 요금은 성인만 이용할 수 있어요. 남은 곡은 같은 날 같은 룸에서만 이어서 쓸 수 있습니다.</div></div>
</div></section>`
    };
  }

  function viewGuideUse() {
    return {
      title: '이용 안내',
      html: `${pageHero('요금·이용', '이용 안내', '처음 오셔도 키오스크 안내를 따라가면 됩니다.', [['홈', '#/home'], ['요금·이용', '#/price'], ['이용 안내', '']])}${subnav(SUB.price, '#/guide')}
<section class="section"><div class="wrap">
<div class="steps">${[['키오스크에서 결제', '곡 단위·시간 단위 중 선택'], ['룸 번호 확인', '화면에 표시된 룸으로 이동'], ['노래 시작', '리모컨으로 곡 예약'], ['퇴실', '남은 곡은 당일 같은 룸에서만']].map((s, i) => `<div class="step"><span class="step__n">${i + 1}</span><h4>${s[0]}</h4><p>${s[1]}</p></div>`).join('')}</div>
<div class="grid grid-2" style="margin-top:32px">
<div class="card"><h2 class="h3">꼭 지켜 주세요</h2><ul style="margin:12px 0 0;padding-left:18px;color:var(--ink-2)"><li>청소년 이용시간은 오전 9시 ~ 오후 10시입니다.</li><li>주류는 반입·판매하지 않습니다.</li><li>냄새가 나는 음식은 가지고 들어올 수 없어요.</li><li>룸 안에서는 금연입니다.</li></ul></div>
<div class="card"><h2 class="h3">도움이 필요하면</h2><p class="muted" style="margin-top:8px">룸 안의 호출 버튼을 누르거나, 아래에서 이용 문의를 남겨 주세요.</p><a class="btn btn--primary" style="margin-top:16px" href="#/support/inquiry" data-cta="header">${I.chat} 이용 문의 남기기</a></div>
</div></div></section>`
    };
  }

  function viewFranchise() {
    const cnt = storeCounts();
    return {
      title: '창업 안내',
      html: `${pageHero('창업 안내', '무인으로 운영하는 코인노래방,<br>상권 검토부터 함께합니다', '창업을 결정하기 전에 필요한 정보를 먼저 보여 드립니다. 상담 신청은 언제든 부담 없이 하세요.', [['홈', '#/home'], ['창업 안내', '']])}${subnav(SUB.fr, '#/franchise')}
<section class="section"><div class="wrap">
<div class="grid grid-2">${[[I.map, '상권 검토부터', '희망 지역만 알려 주시면 후보 점포의 유동 인구와 주변 매장 현황을 함께 살펴봅니다.'], [I.wrench, '설비 일괄 공급', '반주기·음향·키오스크·무인 관제 설비를 한 번에 구성합니다.'], [I.shield, '무인 운영 설계', '상주 인력 없이 운영할 수 있도록 출입·결제·기기 점검 방식을 갖춥니다.'], [I.users, '개점 후 운영 지원', '운영 교육, 정기 점검 일정, 신곡 업데이트 안내를 이어서 드립니다.']].map((b) => `<div class="card benefit"><span class="benefit__icon">${b[0]}</span><div><h3 class="h3">${b[1]}</h3><p class="muted" style="margin-top:4px">${b[2]}</p></div></div>`).join('')}</div>
<div class="grid grid-3" style="margin-top:24px">${[[cnt.open + '곳', '영업 중인 매장', cnt.renewal ? `리뉴얼 중 ${cnt.renewal}곳 별도` : ''], [cnt.soon + '곳', '오픈 준비 중', ''], [cnt.regions.length + '개 권역', '영업 중인 권역', cnt.regions.join('·')]].map((k) => `<div class="card card--flat kpi"><div class="kpi__value">${k[0]}</div><div class="kpi__label">${k[1]}</div>${k[2] ? `<div class="kpi__sub">${esc(k[2])}</div>` : ''}</div>`).join('')}</div><div class="notice-box notice-box--cta" style="margin-top:24px">${I.info}<div>이 페이지에는 예상 수익이나 매출을 약속하는 문구를 쓰지 않습니다. 예상매출액은 계약 단계에서 산출 근거와 함께 서면(예상매출액 산정서)으로 안내합니다.</div></div>
<div style="margin-top:40px">${ctaBand('franchisePage')}</div>
<div class="section__head" style="margin-top:48px"><div><span class="eyebrow">자주 묻는 질문</span><h2 class="h2">창업 전에 많이 물어보세요</h2></div><a class="btn btn--line btn--sm" href="#/support/faq">전체 보기 ${I.chev}</a></div>
<div class="list faq">${db.faqs.filter((f) => f.cat === '창업').slice(0, 4).map((f) => `<details><summary><span class="q">Q</span>${esc(f.q)}</summary><div class="a">${esc(f.a)}</div></details>`).join('')}</div>
</div></section>`
    };
  }

  function costRows(r) {
    return [
      ['가맹비·교육비', '영업표지 사용, 개점 전 운영 교육', 1000, 1000],
      ['인테리어', `룸 ${r}개 기준 시공`, r * 450, r * 550],
      ['반주기·음향 설비', '룸별 반주기·스피커·마이크', r * 280, r * 320],
      ['키오스크·무인 관제', '결제 키오스크, 출입·기기 원격 점검', 1200, 1500],
      ['간판·사인물', '외부 간판, 층별 안내', 300, 500]
    ];
  }
  function viewCost() {
    return {
      title: '창업 비용',
      html: `${pageHero('창업 안내', '창업 비용 구성', '점포 조건에 따라 달라지는 비용을 항목별로 보여 드립니다. 아래 금액은 모두 시안용 예시입니다.', [['홈', '#/home'], ['창업 안내', '#/franchise'], ['창업 비용', '']])}${subnav(SUB.fr, '#/franchise/cost')}
<section class="section"><div class="wrap form-shell">
<div class="stack">
<div class="card"><div class="row" style="justify-content:space-between"><label for="roomR" class="h3">룸 수를 정해 보세요</label><b id="roomV" style="font-size:22px;color:var(--violet)">16개</b></div>
<input type="range" id="roomR" min="8" max="24" value="16" style="width:100%;margin-top:14px;accent-color:#5a55c9" aria-label="룸 수">
<div class="row small muted" style="justify-content:space-between"><span>8개</span><span>24개</span></div></div>
<div class="table-wrap"><table class="table"><thead><tr><th>항목</th><th>내용</th><th class="num">예시 금액</th></tr></thead><tbody id="costBody"></tbody></table></div>
<p class="small muted">보증금·임대료·권리금 등 점포 비용은 포함하지 않았습니다. 실제 금액은 정보공개서로 안내합니다.</p>
</div>
<aside class="card sticky-side"><span class="eyebrow">예시 합계 (점포 비용 제외)</span><div id="costSum" style="font-size:28px;font-weight:800;letter-spacing:-0.02em"></div>
<div class="notice-box notice-box--cta" style="margin:16px 0">${I.info}<div>예상 매출·수익은 이 사이트에 쓰지 않습니다. 계약 단계에서 산출 근거와 함께 서면으로 안내합니다.</div></div>
<a class="btn btn--cta btn--block btn--lg" href="#/franchise/apply" data-cta="franchisePage">${I.chat} 이 조건으로 상담 신청</a></aside>
</div></section>`,
      after() {
        const draw = () => {
          const r = Number($('#roomR').value); $('#roomV').textContent = r + '개';
          const rows = costRows(r);
          $('#costBody').innerHTML = rows.map((x) => `<tr><td class="td-main">${x[0]}</td><td data-label="내용">${esc(x[1])}</td><td class="num" data-label="예시 금액">${x[2] === x[3] ? man(x[2]) : man(x[2]) + ' ~ ' + man(x[3])}</td></tr>`).join('');
          const lo = rows.reduce((a, x) => a + x[2], 0), hi = rows.reduce((a, x) => a + x[3], 0);
          $('#costSum').textContent = man(lo) + ' ~ ' + man(hi);
          sessionStorage.setItem('onum.rooms', r);
        };
        const saved = sessionStorage.getItem('onum.rooms'); if (saved) $('#roomR').value = saved;
        $('#roomR').addEventListener('input', draw); draw();
      }
    };
  }

  function viewProcess() {
    const steps = [['상담 신청', '이름·연락처·희망 지역'], ['상권·후보지 검토', '후보 점포 현장 확인'], ['정보공개서 제공', '비용·계약 조건 공개 문서'], ['숙려기간 14일', '자문을 받으면 7일. 이 기간에는 계약하지 않아요'], ['가맹 계약', '예상매출액 산정서 서면 제공'], ['인테리어·설비 시공', '룸 구성·설비 설치'], ['교육·개점', '운영 교육 후 오픈']];
    return {
      title: '개설 절차',
      html: `${pageHero('창업 안내', '상담부터 개점까지', '후보지 확정 기간에 따라 달라지며, 법으로 정한 숙려기간을 지킵니다.', [['홈', '#/home'], ['창업 안내', '#/franchise'], ['개설 절차', '']])}${subnav(SUB.fr, '#/franchise/process')}
<section class="section"><div class="wrap">
<div class="steps">${steps.map((s, i) => `<div class="step ${i === 3 ? 'step--hl' : ''}"><span class="step__n">${i + 1}</span><h4>${s[0]}</h4><p>${s[1]}</p></div>`).join('')}</div>
<div class="notice-box" style="margin-top:24px">${I.info}<div><b>숙려기간이란?</b> 정보공개서를 받은 날부터 14일(변호사·가맹거래사 자문 시 7일)이 지나야 가맹금 수령과 계약이 가능합니다. 충분히 검토할 수 있도록 일정을 안내해 드립니다.</div></div>
<div style="margin-top:40px">${ctaBand('franchisePage')}</div>
</div></section>`
    };
  }

  /* ── 신청서 공통 ── */
  function typeSwitch(cur) {
    return `<div class="type-switch" role="tablist" aria-label="문의 종류"><a href="#/franchise/apply" class="${cur === 'franchise' ? 'is-on' : ''}">창업 상담</a><a href="#/support/inquiry" class="${cur === 'customer' ? 'is-on' : ''}">이용 문의</a></div>`;
  }
  function seg(name, opts, val) {
    return `<div class="seg" role="radiogroup">${opts.map((o, i) => `<input type="radio" name="${name}" id="${name}${i}" value="${esc(o)}" ${o === val ? 'checked' : ''}><label for="${name}${i}">${esc(o)}</label>`).join('')}</div>`;
  }
  function submitInquiry(rec) {
    const src = sessionStorage.getItem(CKEY) || 'direct';
    const num = db.inquiries.reduce((m, q) => Math.max(m, parseInt(q.id.slice(1), 10) || 0), 0) + 1;
    const id = 'q' + String(num).padStart(3, '0');
    const masked = rec.contact.replace(/\D/g, '').replace(/^(\d{3})(\d{3,4})(\d{4})$/, '$1-****-$3') || rec.contact;
    db.inquiries.unshift(Object.assign({ id, status: '신규', createdAt: new Date().toISOString(), memo: '', source: src, device: window.innerWidth < 720 ? '모바일' : 'PC', region: '', budget: '', store: '' }, rec, { contact: masked }));
    db.stats.submits[src] = (db.stats.submits[src] || 0) + 1;
    save(); sessionStorage.removeItem(CKEY);
    location.hash = '#/done?id=' + id;
    setTimeout(() => toast('접수됐어요. 담당자가 확인 후 연락드립니다.'), 50);
  }
  function wireForm(form, required, onValid) {
    const btn = $('button[type=submit]', form);
    const bar = $('.progress > i', form);
    const valOf = (n) => { const el = form.elements[n]; if (!el) return ''; if (el.type === 'checkbox') return el.checked ? 'y' : ''; return (el.value || '').trim(); };
    const rules = { contact: (v) => v.replace(/\D/g, '').length >= 9 };
    const ok = (n) => !!valOf(n) && (!rules[n] || rules[n](valOf(n)));
    const check = () => {
      const done = required.filter(ok).length;
      if (bar) bar.style.width = Math.round((done / required.length) * 100) + '%';
      btn.disabled = done !== required.length;
      const st = $('#formState', form); if (st) st.textContent = done === required.length ? '신청할 준비가 됐어요' : `필수 ${required.length - done}개 남았어요`;
    };
    form.addEventListener('input', check); form.addEventListener('change', check);
    required.forEach((n) => {
      const el = form.elements[n]; if (!el || el.type === 'checkbox') return;
      el.addEventListener('blur', () => { const f = el.closest('.field'); if (f) f.classList.toggle('has-err', !ok(n)); });
      el.addEventListener('input', () => { const f = el.closest('.field'); if (f && ok(n)) f.classList.remove('has-err'); });
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault(); check(); if (btn.disabled) return;
      const data = {}; Array.from(form.elements).forEach((el) => { if (!el.name) return; if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; } else if (el.type !== 'checkbox') data[el.name] = el.value.trim(); });
      onValid(data);
    });
    check();
  }

  function viewApply(query) {
    const rooms = sessionStorage.getItem('onum.rooms');
    return {
      title: '창업 상담 신청', noCta: true,
      html: `${pageHero('창업 안내', '창업 상담 신청', '필수 4칸이면 끝나요. 나머지는 상담 때 이야기 나눠도 됩니다.', [['홈', '#/home'], ['창업 안내', '#/franchise'], ['상담 신청', '']])}${subnav(SUB.fr, '#/franchise/apply')}
<section class="section"><div class="wrap form-shell">
<form class="card form" id="frForm" novalidate>
${typeSwitch('franchise')}
<div><div class="row small" style="justify-content:space-between;margin-bottom:6px"><b id="formState"></b><span class="muted">필수 <span class="req" style="color:var(--cta)">*</span></span></div><div class="progress"><i style="width:0"></i></div></div>
<div class="grid grid-2">
<div class="field"><label for="f-name">이름<span class="req">*</span></label><input type="text" id="f-name" name="name" autocomplete="name" placeholder="홍길동"><div class="err">이름을 적어 주세요.</div></div>
<div class="field"><label for="f-contact">연락처<span class="req">*</span></label><input type="tel" id="f-contact" name="contact" inputmode="tel" autocomplete="tel" placeholder="숫자만 입력"><div class="err">연락 가능한 번호를 적어 주세요.</div></div>
</div>
<div class="field"><label for="f-region">희망 지역<span class="req">*</span></label><input type="text" id="f-region" name="region" placeholder="예: 경기 수원, 서울 관악"><div class="err">희망 지역을 적어 주세요.</div><div class="hint">아직 점포가 없어도 괜찮아요.</div></div>
<div class="field"><span class="label">예상 창업 예산</span>${seg('budget', ['1억 ~ 1억 5천', '1억 5천 ~ 2억', '2억 이상', '아직 모르겠어요'], '')}</div>
<div class="field"><span class="label">점포 보유 여부</span>${seg('hasStore', ['점포 있음', '알아보는 중', '없음'], '')}</div>
<div class="field"><span class="label">연락 받기 편한 시간</span>${seg('time', ['오전', '오후', '저녁', '언제든'], '언제든')}</div>
<div class="field"><label for="f-msg">더 남길 말 (선택)</label><textarea id="f-msg" name="message" placeholder="궁금한 점을 자유롭게 적어 주세요.">${rooms ? `창업 비용 화면에서 룸 ${esc(rooms)}개 기준으로 확인했습니다.` : ''}</textarea></div>
<label class="check"><input type="checkbox" name="agree"> <span>상담을 위한 개인정보(이름·연락처·지역) 수집·이용에 동의합니다. <span class="muted">상담 종료 후 파기</span><span class="req" style="color:var(--cta)">*</span></span></label>
<button class="btn btn--cta btn--lg btn--block" type="submit" disabled>${I.chat} 창업 상담 신청하기</button>
</form>
<aside class="stack sticky-side"><div class="card"><h2 class="h3">신청하면 이렇게 진행돼요</h2>
<div class="guide-steps" style="margin-top:12px">${[['담당자 연락', '남겨 주신 시간대에 연락드려요'], ['상권·후보지 검토', '희망 지역 기준으로 함께 확인'], ['정보공개서 안내', '비용·조건을 서면으로 먼저']].map((s, i) => `<div class="guide-step"><span class="guide-step__n" style="background:var(--navy)">${i + 1}</span><div><b>${s[0]}</b><p class="small muted">${s[1]}</p></div></div>`).join('')}</div></div>
<div class="notice-box">${I.shield}<div>신청만으로 계약이 진행되지 않아요. 정보공개서를 받은 뒤 14일의 숙려기간이 있습니다.</div></div></aside>
</div></section>`,
      after() {
        wireForm($('#frForm'), ['name', 'contact', 'region', 'agree'], (d) => submitInquiry({ type: 'franchise', name: d.name, contact: d.contact, region: d.region, budget: d.budget || '미선택', message: [d.hasStore, d.time ? '연락 희망: ' + d.time : '', d.message].filter(Boolean).join(' · ') }));
      }
    };
  }

  function viewInquiry(query) {
    const pre = query.store ? db.stores.find((s) => s.id === query.store) : null;
    return {
      title: '이용 문의', noCta: true,
      html: `${pageHero('고객센터', '이용 문의', '결제·시설·분실물·단체 이용 등 무엇이든 남겨 주세요.', [['홈', '#/home'], ['고객센터', '#/support/notice'], ['이용 문의', '']])}${subnav(SUB.support, '#/support/inquiry')}
<section class="section"><div class="wrap form-shell">
<form class="card form" id="cuForm" novalidate>
${typeSwitch('customer')}
<div><div class="row small" style="justify-content:space-between;margin-bottom:6px"><b id="formState"></b></div><div class="progress"><i style="width:0"></i></div></div>
<div class="field"><span class="label">문의 종류</span>${seg('kind', ['결제·곡', '시설', '분실물', '단체 이용', '기타'], '결제·곡')}</div>
<div class="field"><label for="c-store">이용한 매장<span class="req">*</span></label><select id="c-store" name="store"><option value="">매장을 골라 주세요</option>${db.stores.map((s) => `<option ${pre && pre.id === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}</select><div class="err">매장을 골라 주세요.</div></div>
<div class="field"><label for="c-msg">내용<span class="req">*</span></label><textarea id="c-msg" name="message" placeholder="언제, 몇 번 룸에서 어떤 일이 있었는지 적어 주시면 빨리 확인할 수 있어요."></textarea><div class="err">내용을 적어 주세요.</div></div>
<div id="faqSuggest"></div>
<div class="grid grid-2">
<div class="field"><label for="c-name">이름<span class="req">*</span></label><input type="text" id="c-name" name="name" autocomplete="name"><div class="err">이름을 적어 주세요.</div></div>
<div class="field"><label for="c-contact">연락처<span class="req">*</span></label><input type="tel" id="c-contact" name="contact" inputmode="tel" placeholder="숫자만 입력"><div class="err">연락 가능한 번호를 적어 주세요.</div></div>
</div>
<label class="check"><input type="checkbox" name="agree"> <span>답변을 위한 개인정보 수집·이용에 동의합니다.<span class="req" style="color:var(--cta)">*</span></span></label>
<button class="btn btn--primary btn--lg btn--block" type="submit" disabled>${I.chat} 문의 남기기</button>
</form>
<aside class="stack sticky-side"><div class="card"><h2 class="h3">먼저 확인해 보세요</h2><div class="list faq" style="margin-top:12px">${db.faqs.filter((f) => f.cat !== '창업').slice(0, 4).map((f) => `<details><summary><span class="q">Q</span>${esc(f.q)}</summary><div class="a">${esc(f.a)}</div></details>`).join('')}</div></div>
<div class="notice-box">${I.info}<div>창업 관련 문의는 <a href="#/franchise/apply" style="text-decoration:underline"><b>창업 상담 신청</b></a>으로 남기시면 담당 부서로 바로 전달돼요.</div></div></aside>
</div></section>`,
      after() {
        const KW = { f1: ['예약', '대기'], f2: ['청소년', '학생', '나이'], f3: ['음식', '음료', '먹'], f4: ['남은', '이어서'], f5: ['결제', '곡이', '안 들어', '덜'], f10: ['분실', '두고', '잃어', '지갑'] };
        $('#c-msg').addEventListener('input', (e) => {
          const v = e.target.value; const hit = Object.keys(KW).filter((k) => KW[k].some((w) => v.includes(w))).map((k) => db.faqs.find((f) => f.id === k)).filter(Boolean).slice(0, 2);
          $('#faqSuggest').innerHTML = hit.length ? `<div class="notice-box">${I.spark}<div><b>혹시 이 답을 찾으세요?</b>${hit.map((f) => `<p style="margin-top:6px"><b>${esc(f.q)}</b> ${esc(f.a)}</p>`).join('')}<p class="small" style="margin-top:6px;opacity:.8">해결되지 않았다면 그대로 문의를 남겨 주세요.</p></div></div>` : '';
        });
        if (pre && !sessionStorage.getItem(CKEY)) sessionStorage.setItem(CKEY, 'storeDetail');
        wireForm($('#cuForm'), ['store', 'message', 'name', 'contact', 'agree'], (d) => submitInquiry({ type: 'customer', name: d.name, contact: d.contact, store: d.store, message: `[${d.kind}] ${d.message}` }));
      }
    };
  }

  function viewDone(query) {
    const q = db.inquiries.find((x) => x.id === query.id) || db.inquiries[0];
    if (!q) return viewNotFound('접수 내역이 없어요', '신청서를 먼저 작성해 주세요.');
    const fr = q.type === 'franchise';
    return {
      title: '접수 완료', noCta: true,
      html: `<section class="section"><div class="wrap" style="max-width:640px">
<div class="card" style="text-align:center;padding:40px 24px">
<div style="width:64px;height:64px;margin:0 auto 16px;border-radius:50%;background:var(--ok-soft);color:var(--ok);display:grid;place-items:center">${I.check.replace('<svg', '<svg width="32" height="32"')}</div>
<h1 class="h2">${fr ? '창업 상담 신청이' : '이용 문의가'} 접수됐어요</h1>
<p class="muted" style="margin-top:8px">${fr ? '담당자가 남겨 주신 시간대에 연락드립니다.' : '매장에서 확인한 뒤 연락드립니다.'}</p>
<dl class="kv" style="text-align:left;margin:24px auto 0;max-width:380px"><dt>접수 번호</dt><dd>${esc(q.id.toUpperCase())}</dd><dt>이름</dt><dd>${esc(q.name)}</dd><dt>연락처</dt><dd>${esc(q.contact)}</dd><dt>${fr ? '희망 지역' : '매장'}</dt><dd>${esc(fr ? q.region : q.store)}</dd></dl>
<div class="row" style="justify-content:center;margin-top:28px"><a class="btn btn--line" href="#/home">홈으로</a><a class="btn btn--primary" href="#/admin/inquiries/${esc(q.id)}?role=admin">본사 관리자 화면에서 확인 ${I.chev}</a></div>
</div>
<p class="small muted" style="text-align:center;margin-top:12px">시안 안내: 오른쪽 버튼은 시연용입니다. 실제 사이트에는 노출되지 않아요.</p>
</div></section>`
    };
  }

  const noticeFilter = { cat: '전체' };
  function viewNotice() {
    const cats = ['전체', '공지', '이벤트', '신규 오픈', '신곡'];
    return {
      title: '공지·이벤트',
      html: `${pageHero('고객센터', '공지·이벤트', '', [['홈', '#/home'], ['고객센터', '']])}${subnav(SUB.support, '#/support/notice')}
<section class="section"><div class="wrap"><div class="toolbar"><div class="chips" id="nChips">${cats.map((c) => `<button type="button" class="chip ${noticeFilter.cat === c ? 'is-on' : ''}" data-c="${c}">${c}</button>`).join('')}</div></div><div id="nList"></div></div></section>`,
      after() {
        const draw = () => {
          const list = db.notices.filter((n) => noticeFilter.cat === '전체' || n.cat === noticeFilter.cat).sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date));
          $('#nList').innerHTML = list.length ? `<div class="list">${list.map((n) => `<a class="list__item" href="#/support/notice/${esc(n.id)}">${n.pinned ? '<span class="badge badge--cta">고정</span>' : ''}<span class="badge">${esc(n.cat)}</span><span class="list__title">${esc(n.title)}</span><span class="small muted">${esc(n.date)}</span></a>`).join('')}</div>` : `<div class="card">${empty('해당 분류의 글이 없어요', '다른 분류를 골라 보세요.')}</div>`;
        };
        $('#nChips').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; noticeFilter.cat = b.dataset.c; $$('#nChips .chip').forEach((x) => x.classList.toggle('is-on', x === b)); draw(); });
        draw();
      }
    };
  }
  function viewNoticeDetail(id) {
    const n = db.notices.find((x) => x.id === id);
    if (!n) return viewNotFound('글을 찾을 수 없어요', '삭제되었을 수 있어요.');
    return {
      title: n.title,
      html: `${subnav(SUB.support, '#/support/notice')}<section class="section"><div class="wrap" style="max-width:820px">
<a href="#/support/notice" class="small muted row" style="gap:4px;margin-bottom:16px">${I.back.replace('<svg', '<svg width="16" height="16"')} 목록으로</a>
<article class="card"><div class="row"><span class="badge">${esc(n.cat)}</span><span class="small muted">${esc(n.date)}</span></div><h1 class="h2" style="margin-top:12px">${esc(n.title)}</h1><hr style="border:0;border-top:1px solid var(--line);margin:20px 0"><p style="white-space:pre-line;color:var(--ink-2)">${esc(n.body)}</p></article>
</div></section>`
    };
  }
  const faqFilter = { cat: '전체' };
  function viewFaq() {
    return {
      title: '자주 묻는 질문',
      html: `${pageHero('고객센터', '자주 묻는 질문', '', [['홈', '#/home'], ['고객센터', '#/support/notice'], ['FAQ', '']])}${subnav(SUB.support, '#/support/faq')}
<section class="section"><div class="wrap"><div class="toolbar"><div class="chips" id="fChips">${['전체', '이용', '결제', '창업'].map((c) => `<button type="button" class="chip ${faqFilter.cat === c ? 'is-on' : ''}" data-c="${c}">${c}</button>`).join('')}</div></div>
<div class="list faq" id="fList"></div>
<div class="card row" style="margin-top:24px;justify-content:space-between"><div><b>찾는 답이 없나요?</b><p class="small muted">문의를 남기면 확인 후 연락드려요.</p></div><div class="row">${ctaPair('header', 'btn--cta', 'btn--line')}</div></div>
</div></section>`,
      after() {
        const draw = () => { $('#fList').innerHTML = db.faqs.filter((f) => faqFilter.cat === '전체' || f.cat === faqFilter.cat).map((f) => `<details><summary><span class="q">Q</span>${esc(f.q)}<span class="badge" style="margin-left:8px">${esc(f.cat)}</span></summary><div class="a">${esc(f.a)}</div></details>`).join(''); };
        $('#fChips').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; faqFilter.cat = b.dataset.c; $$('#fChips .chip').forEach((x) => x.classList.toggle('is-on', x === b)); draw(); });
        draw();
      }
    };
  }

  function viewNotFound(t = '페이지를 찾을 수 없어요', d = '주소를 다시 확인해 주세요.') {
    return { title: t, html: `<section class="section"><div class="wrap"><div class="card">${empty(t, d, '<a class="btn btn--primary" href="#/home">홈으로</a>')}</div></div></section>` };
  }

  /* ═════════ 화면: 본사 관리 ═════════ */
  function adminShell(cur, inner) {
    const newCnt = db.inquiries.filter((q) => q.status === '신규').length;
    const nav = [['#/admin', '문의 현황', I.chart, 'dash'], ['#/admin/inquiries', '문의함', I.inbox, 'inq'], ['#/admin/stores', '매장 관리', I.store, 'stores'], ['#/admin/prices', '요금 관리', I.coin, 'prices'], ['#/admin/notices', '공지 관리', I.megaphone, 'notices']];
    return `<div class="admin"><aside class="admin__side"><a class="logo" href="#/admin">${LOGO}온음 본사</a>
${nav.map(([h, t, ic, k]) => `<a class="anav ${cur === k ? 'is-on' : ''}" href="${h}">${ic}${t}${k === 'inq' && newCnt ? `<span class="count">${newCnt}</span>` : ''}</a>`).join('')}
<a class="anav" href="#/home" style="margin-top:16px">${I.external}사이트 보기</a></aside>
<div class="admin__main">${inner}</div></div>`;
  }
  function gate() {
    return { title: '관리자 화면', html: `<section class="section"><div class="wrap" style="max-width:560px"><div class="card">${empty('본사 관리자 화면입니다', '시안에서는 로그인 대신 역할을 바꿔서 볼 수 있어요.', '<button class="btn btn--primary" type="button" id="toAdmin">본사 관리자로 보기</button>')}</div></div></section>`,
      after() { $('#toAdmin').onclick = () => { setRole('admin'); render(); }; } };
  }

  function viewAdminDash() {
    const week = db.inquiries.filter((q) => Date.now() - new Date(q.createdAt) < 7 * 864e5);
    const frNew = db.inquiries.filter((q) => q.type === 'franchise' && q.status === '신규').length;
    const cuNew = db.inquiries.filter((q) => q.type === 'customer' && q.status === '신규').length;
    const st = db.stats; const keys = Object.keys(SRC).filter((k) => st.clicks[k] || st.submits[k]);
    const tc = keys.reduce((a, k) => a + (st.clicks[k] || 0), 0), ts = keys.reduce((a, k) => a + (st.submits[k] || 0), 0);
    const maxC = Math.max(1, ...keys.map((k) => st.clicks[k] || 0));
    const rows = keys.map((k) => ({ k, c: st.clicks[k] || 0, s: st.submits[k] || 0 })).sort((a, b) => b.c - a.c);
    const fr = db.inquiries.filter((q) => q.type === 'franchise');
    return {
      title: '문의 현황',
      html: adminShell('dash', `<div class="admin__head"><div><h1 class="h2">문의 현황</h1><p class="small muted">리뉴얼 전 기준값을 기록해 두고, 오픈 후 같은 지표로 비교합니다.</p></div><a class="btn btn--line btn--sm" href="#/admin/inquiries">문의함 열기 ${I.chev}</a></div>
<div class="grid grid-4 keep-2">
<div class="card kpi"><div class="kpi__label">최근 7일 문의</div><div class="kpi__value">${week.length}건</div><div class="kpi__sub">창업 ${week.filter((q) => q.type === 'franchise').length} · 이용 ${week.filter((q) => q.type === 'customer').length}</div></div>
<div class="card kpi"><div class="kpi__label">창업 상담 · 미처리</div><div class="kpi__value" style="color:var(--cta-dark)">${frNew}건</div><div class="kpi__sub">신규 상태로 남은 건</div></div>
<div class="card kpi"><div class="kpi__label">이용 문의 · 미처리</div><div class="kpi__value">${cuNew}건</div><div class="kpi__sub">매장 전달 필요</div></div>
<div class="card kpi"><div class="kpi__label">버튼 클릭 → 접수</div><div class="kpi__value">${pct(ts, tc)}%</div><div class="kpi__sub">클릭 ${tc} · 접수 ${ts}</div></div>
</div>
<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));margin-top:16px;align-items:start">
<div class="card"><div class="row" style="justify-content:space-between;margin-bottom:16px"><h2 class="h3">문의 버튼 위치별 성과</h2><div class="legend"><span><i style="background:#c9c7ef"></i>클릭</span><span><i style="background:var(--violet)"></i>접수</span></div></div>
<div class="bars">${rows.map((r) => `<div class="bar-row"><span>${SRC[r.k]}</span><div class="bar-track" title="클릭 ${r.c} · 접수 ${r.s}"><i class="c" style="width:${(r.c / maxC) * 100}%"></i><i class="s" style="width:${(r.s / maxC) * 100}%"></i></div><span class="small" style="text-align:right"><b>${r.s}</b>/${r.c} · ${pct(r.s, r.c)}%</span></div>`).join('')}</div>
<p class="small muted" style="margin-top:14px">사이트의 문의 버튼을 누르면 이 숫자가 실제로 올라갑니다.</p></div>
<div class="card"><h2 class="h3" style="margin-bottom:16px">창업 상담 진행 단계</h2>
<div class="bars">${STATUS.map((s) => { const c = fr.filter((q) => q.status === s).length; return `<div class="bar-row"><span><span class="badge ${statusCls(s)}">${s}</span></span><div class="bar-track"><i class="s" style="width:${fr.length ? (c / fr.length) * 100 : 0}%;background:var(--navy)"></i></div><span class="small" style="text-align:right"><b>${c}</b>건</span></div>`; }).join('')}</div>
<p class="small muted" style="margin-top:14px">정보공개서 제공 후 14일 숙려기간이 지나야 계약할 수 있어요. 문의 상세에서 계약 가능일을 계산합니다.</p></div>
</div>
<div class="card" style="margin-top:16px;padding:0;overflow:hidden"><div style="padding:18px 20px"><h2 class="h3">최근 문의</h2></div>${inqTable(db.inquiries.slice(0, 5))}</div>`)
    };
  }
  function inqTable(list) {
    if (!list.length) return `<div class="card" style="border:0">${empty('조건에 맞는 문의가 없어요', '필터를 바꾸거나 사이트에서 문의를 남겨 보세요.')}</div>`;
    return `<div class="table-wrap" style="border-left:0;border-right:0;border-radius:0"><table class="table"><thead><tr><th>이름</th><th>유형</th><th>지역·매장</th><th>들어온 버튼</th><th>접수</th><th>상태</th></tr></thead><tbody>
${list.map((q) => `<tr class="is-click" data-href="#/admin/inquiries/${esc(q.id)}" tabindex="0"><td class="td-main">${esc(q.name)} <span class="small muted">${esc(q.contact)}</span></td><td data-label="유형"><span class="badge ${q.type === 'franchise' ? 'badge--navy' : 'badge--violet'}">${q.type === 'franchise' ? '창업 상담' : '이용 문의'}</span></td><td data-label="지역·매장">${esc(q.type === 'franchise' ? q.region : q.store)}</td><td data-label="들어온 버튼">${esc(SRC[q.source] || q.source)} <span class="small muted">· ${esc(q.device)}</span></td><td data-label="접수">${rel(q.createdAt)}</td><td data-label="상태"><span class="badge ${statusCls(q.status)}">${esc(q.status)}</span></td></tr>`).join('')}
</tbody></table></div>`;
  }
  document.addEventListener('click', (e) => { const tr = e.target.closest('tr[data-href]'); if (tr) location.hash = tr.dataset.href; });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const tr = e.target.closest && e.target.closest('tr[data-href]'); if (tr) location.hash = tr.dataset.href; } });

  const inqFilter = { type: 'all', status: 'all', q: '' };
  function viewAdminInquiries() {
    return {
      title: '문의함',
      html: adminShell('inq', `<div class="admin__head"><div><h1 class="h2">문의함</h1><p class="small muted">창업 상담과 이용 문의를 나눠 받아, 담당자가 바로 갈라 응대합니다.</p></div></div>
<div class="toolbar"><div class="chips" id="tChips">${[['all', '전체'], ['franchise', '창업 상담'], ['customer', '이용 문의']].map(([k, t]) => `<button type="button" class="chip ${inqFilter.type === k ? 'is-on' : ''}" data-t="${k}">${t}</button>`).join('')}</div>
<select id="sSel" style="width:auto" aria-label="상태"><option value="all">모든 상태</option>${STATUS.map((s) => `<option ${inqFilter.status === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
<div class="search">${I.search}<input type="search" id="iQ" placeholder="이름·지역·내용 검색" value="${esc(inqFilter.q)}" aria-label="문의 검색"></div></div>
<p class="small muted" id="iCount" style="margin-bottom:8px"></p>
<div class="card" style="padding:0;overflow:hidden" id="iList"></div>`),
      after() {
        const draw = () => {
          const q = inqFilter.q.trim();
          const list = db.inquiries.filter((x) => (inqFilter.type === 'all' || x.type === inqFilter.type) && (inqFilter.status === 'all' || x.status === inqFilter.status) && (!q || [x.name, x.region, x.store, x.message].join(' ').includes(q)));
          $('#iCount').textContent = `${list.length}건`;
          $('#iList').innerHTML = inqTable(list);
        };
        $('#tChips').addEventListener('click', (e) => { const b = e.target.closest('[data-t]'); if (!b) return; inqFilter.type = b.dataset.t; $$('#tChips .chip').forEach((x) => x.classList.toggle('is-on', x === b)); draw(); });
        $('#sSel').addEventListener('change', (e) => { inqFilter.status = e.target.value; draw(); });
        $('#iQ').addEventListener('input', (e) => { inqFilter.q = e.target.value; draw(); });
        draw();
      }
    };
  }

  function viewAdminInquiry(id) {
    const q = db.inquiries.find((x) => x.id === id);
    if (!q) return { title: '문의 없음', html: adminShell('inq', `<div class="card">${empty('문의를 찾을 수 없어요', '데모 초기화로 지워졌을 수 있어요.', '<a class="btn btn--primary" href="#/admin/inquiries">문의함으로</a>')}</div>`) };
    const fr = q.type === 'franchise';
    const contractDay = (d) => { if (!d) return ''; const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + 14); return fmtDate(x); };
    return {
      title: '문의 상세',
      html: adminShell('inq', `<a href="#/admin/inquiries" class="small muted row" style="gap:4px;margin-bottom:12px">${I.back.replace('<svg', '<svg width="16" height="16"')} 문의함</a>
<div class="admin__head"><div class="row"><h1 class="h2">${esc(q.name)}</h1><span class="badge ${fr ? 'badge--navy' : 'badge--violet'}">${fr ? '창업 상담' : '이용 문의'}</span><span class="badge ${statusCls(q.status)}" id="stBadge">${esc(q.status)}</span></div><span class="small muted">${esc(q.id.toUpperCase())} · ${new Date(q.createdAt).toLocaleString('ko-KR')}</span></div>
<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(320px,1fr));align-items:start">
<div class="card"><h2 class="h3" style="margin-bottom:14px">접수 내용</h2>
<dl class="kv"><dt>연락처</dt><dd>${esc(q.contact)}</dd>${fr ? `<dt>희망 지역</dt><dd>${esc(q.region)}</dd><dt>예산</dt><dd>${esc(q.budget || '-')}</dd>` : `<dt>매장</dt><dd>${esc(q.store)}</dd>`}<dt>들어온 버튼</dt><dd>${esc(SRC[q.source] || q.source)}</dd><dt>기기</dt><dd>${esc(q.device)}</dd><dt>내용</dt><dd style="font-weight:500;white-space:pre-line">${esc(q.message || '-')}</dd></dl></div>
<div class="card stack"><h2 class="h3">처리</h2>
<div class="field"><span class="label">진행 상태</span><div class="seg" id="stSeg">${STATUS.map((s, i) => `<input type="radio" name="st" id="st${i}" value="${s}" ${q.status === s ? 'checked' : ''}><label for="st${i}">${s}</label>`).join('')}</div></div>
${fr ? `<div class="field"><label for="disc">정보공개서 제공일</label><input type="date" id="disc" value="${esc(q.discDate || '')}" style="width:100%;padding:10px 14px;border:1px solid var(--line-2);border-radius:10px"><div class="hint" id="discHint">${q.discDate ? `계약 가능일: <b>${contractDay(q.discDate)}</b> 이후 (14일 숙려기간)` : '제공일을 넣으면 계약 가능일을 계산해요.'}</div></div>` : ''}
<div class="field"><label for="memo">응대 메모</label><textarea id="memo" placeholder="통화 내용, 다음 연락 일정 등">${esc(q.memo)}</textarea></div>
<div class="row" style="justify-content:flex-end"><button class="btn btn--primary" id="saveInq" type="button">저장</button></div></div>
</div>`),
      after() {
        const disc = $('#disc');
        if (disc) disc.addEventListener('change', () => { $('#discHint').innerHTML = disc.value ? `계약 가능일: <b>${contractDay(disc.value)}</b> 이후 (14일 숙려기간)` : '제공일을 넣으면 계약 가능일을 계산해요.'; });
        $('#saveInq').addEventListener('click', () => {
          const st = ($('input[name=st]:checked') || {}).value || q.status;
          q.status = st; q.memo = $('#memo').value.trim(); if (disc) q.discDate = disc.value;
          save(); render(); toast('처리 내용을 저장했어요');
        });
      }
    };
  }

  function storeForm(s) {
    s = s || { name: '', region: '경기', area: '', rooms: 14, status: '영업중', open24: true, hours: '24시간', opened: todayStr().slice(0, 7), tags: [] };
    const TAGS = ['대형룸', '커플룸', '녹음 부스', '무인 운영', '주차 가능'];
    return `<form id="sForm" class="form" novalidate>
<div class="field"><label for="s-name">매장명<span class="req">*</span></label><input type="text" id="s-name" name="name" value="${esc(s.name)}" placeholder="예: 매탄점"><div class="err">매장명을 적어 주세요.</div></div>
<div class="grid grid-2"><div class="field"><label for="s-region">지역</label><select id="s-region" name="region">${REGIONS.map((r) => `<option ${s.region === r ? 'selected' : ''}>${r}</option>`).join('')}</select></div>
<div class="field"><label for="s-rooms">룸 수</label><input type="number" id="s-rooms" name="rooms" min="1" max="60" value="${esc(s.rooms)}"></div></div>
<div class="field"><label for="s-area">위치 설명<span class="req">*</span></label><input type="text" id="s-area" name="area" value="${esc(s.area)}" placeholder="예: 수원시 영통구 · 상가 2층"><div class="err">위치 설명을 적어 주세요.</div></div>
<div class="field"><span class="label">상태</span>${seg('status', ['영업중', '오픈예정', '리뉴얼중'], s.status)}</div>
<div class="grid grid-2"><div class="field"><label for="s-hours">운영시간</label><input type="text" id="s-hours" name="hours" value="${esc(s.hours)}"></div>
<div class="field"><span class="label">&nbsp;</span><label class="switch"><input type="checkbox" name="open24" ${s.open24 ? 'checked' : ''}> 24시간 매장</label></div></div>
<div class="field"><span class="label">시설</span><div class="row" style="gap:12px">${TAGS.map((t) => `<label class="check"><input type="checkbox" name="tag" value="${t}" ${(s.tags || []).includes(t) ? 'checked' : ''}>${t}</label>`).join('')}</div></div>
</form>`;
  }
  function openStoreModal(s) {
    openModal({
      title: s ? '매장 수정' : '매장 추가', body: storeForm(s),
      foot: `<button class="btn btn--line" data-close type="button">취소</button><button class="btn btn--primary" id="sSave" type="button">${s ? '저장' : '추가'}</button>`,
      onMount(m) {
        const f = $('#sForm', m);
        f.addEventListener('submit', (e) => e.preventDefault());
        $('#sSave', m).addEventListener('click', () => {
          const name = f.elements.name.value.trim(), area = f.elements.area.value.trim();
          f.elements.name.closest('.field').classList.toggle('has-err', !name);
          f.elements.area.closest('.field').classList.toggle('has-err', !area);
          if (!name || !area) return;
          const data = { name, area, region: f.elements.region.value, rooms: Math.max(1, parseInt(f.elements.rooms.value, 10) || 1), status: (f.querySelector('input[name=status]:checked') || {}).value || '영업중', open24: f.elements.open24.checked, hours: f.elements.hours.value.trim() || '-', tags: $$('input[name=tag]:checked', f).map((x) => x.value) };
          if (s) Object.assign(s, data);
          else { const num = db.stores.reduce((mx, x) => Math.max(mx, parseInt(x.id.slice(1), 10) || 0), 0) + 1; db.stores.unshift(Object.assign({ id: 's' + String(num).padStart(2, '0'), opened: todayStr().slice(0, 7) }, data)); }
          save(); closeModal(); render(); toast(s ? '매장 정보를 저장했어요 · 매장 찾기에 반영됨' : '매장을 추가했어요 · 매장 찾기에 반영됨');
        });
      }
    });
  }
  function viewAdminStores() {
    return {
      title: '매장 관리',
      html: adminShell('stores', `<div class="admin__head"><div><h1 class="h2">매장 관리</h1><p class="small muted">개점·폐점·운영시간이 바뀌면 여기서 고치세요. 매장 찾기·메인 숫자에 바로 반영됩니다.</p></div><div class="row"><a class="btn btn--line btn--sm" href="#/stores">${I.external} 매장 찾기 보기</a><button class="btn btn--primary btn--sm" id="addStore" type="button">${I.plus} 매장 추가</button></div></div>
${db.stores.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>매장명</th><th>지역</th><th class="num">룸</th><th>운영시간</th><th>상태</th><th></th></tr></thead><tbody>
${db.stores.map((s) => `<tr><td class="td-main">${esc(s.name)}<div class="small muted" style="font-weight:400">${esc(s.area)}</div></td><td data-label="지역">${esc(s.region)}</td><td class="num" data-label="룸">${esc(s.rooms)}</td><td data-label="운영시간">${esc(s.hours)}</td><td data-label="상태"><span class="badge ${storeStatusCls(s.status)}">${esc(s.status)}</span></td><td data-label="관리"><div class="row" style="gap:4px;justify-content:flex-end"><button class="btn btn--line btn--xs" data-edit="${esc(s.id)}" type="button">수정</button><button class="btn btn--danger btn--xs" data-del="${esc(s.id)}" type="button">삭제</button></div></td></tr>`).join('')}
</tbody></table></div>` : `<div class="card">${empty('등록된 매장이 없어요', '매장 추가로 첫 매장을 등록해 보세요.')}</div>`}`),
      after() {
        $('#addStore').onclick = () => openStoreModal(null);
        $$('[data-edit]').forEach((b) => (b.onclick = () => openStoreModal(db.stores.find((s) => s.id === b.dataset.edit))));
        $$('[data-del]').forEach((b) => (b.onclick = () => { const s = db.stores.find((x) => x.id === b.dataset.del); confirmModal('매장 삭제', `‘${s.name}’을(를) 목록에서 지울까요? 매장 찾기에서도 사라집니다.`, '삭제', () => { db.stores = db.stores.filter((x) => x.id !== s.id); save(); render(); toast('매장을 삭제했어요'); }); }));
      }
    };
  }

  function viewAdminPrices() {
    return {
      title: '요금 관리',
      html: adminShell('prices', `<div class="admin__head"><div><h1 class="h2">요금 관리</h1><p class="small muted">금액·비고를 고치고 저장하면 요금 안내·매장 상세·메인에 바로 반영됩니다.</p></div><a class="btn btn--line btn--sm" href="#/price">${I.external} 요금 안내 보기</a></div>
<div class="table-wrap"><table class="table"><thead><tr><th>구분</th><th>이름</th><th>단위</th><th class="num">요금(원)</th><th>비고</th></tr></thead><tbody>
${db.prices.map((p) => `<tr><td class="td-main">${esc(p.name)}</td><td data-label="구분">${esc(p.group)}</td><td data-label="단위">${esc(p.unit)}</td><td data-label="요금(원)" class="num"><input type="number" min="0" step="500" data-p="${esc(p.id)}" data-k="price" value="${esc(p.price)}" style="max-width:130px;text-align:right" aria-label="${esc(p.name)} 요금"></td><td data-label="비고"><input type="text" data-p="${esc(p.id)}" data-k="note" value="${esc(p.note)}" aria-label="${esc(p.name)} 비고"></td></tr>`).join('')}
</tbody></table></div>
<div class="row" style="justify-content:flex-end;margin-top:16px"><span class="small muted" id="dirty"></span><button class="btn btn--line" id="pUndo" type="button" disabled>되돌리기</button><button class="btn btn--primary" id="pSave" type="button" disabled>변경 저장</button></div>`),
      after() {
        const inputs = $$('[data-p]');
        const changed = () => inputs.filter((i) => { const p = db.prices.find((x) => x.id === i.dataset.p); return String(p[i.dataset.k]) !== i.value.trim(); });
        const upd = () => { const c = changed().length; $('#pSave').disabled = !c; $('#pUndo').disabled = !c; $('#dirty').textContent = c ? `${c}곳 변경됨` : ''; };
        inputs.forEach((i) => i.addEventListener('input', upd));
        $('#pUndo').onclick = () => render();
        $('#pSave').onclick = () => {
          inputs.forEach((i) => { const p = db.prices.find((x) => x.id === i.dataset.p); p[i.dataset.k] = i.dataset.k === 'price' ? Math.max(0, parseInt(i.value, 10) || 0) : i.value.trim(); });
          save(); render(); toast('요금을 저장했어요 · 사이트에 반영됨');
        };
      }
    };
  }

  function viewAdminNotices() {
    const list = db.notices.slice().sort((a, b) => b.date.localeCompare(a.date));
    return {
      title: '공지 관리',
      html: adminShell('notices', `<div class="admin__head"><div><h1 class="h2">공지 관리</h1><p class="small muted">새 매장 오픈·이벤트·운영시간 변경을 직접 올리세요. ‘상단 고정’은 메인에도 먼저 보입니다.</p></div><button class="btn btn--primary btn--sm" id="addN" type="button">${I.plus} 공지 작성</button></div>
${list.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>제목</th><th>분류</th><th>날짜</th><th>상단 고정</th><th></th></tr></thead><tbody>
${list.map((n) => `<tr><td class="td-main"><a href="#/support/notice/${esc(n.id)}">${esc(n.title)}</a></td><td data-label="분류"><span class="badge">${esc(n.cat)}</span></td><td data-label="날짜">${esc(n.date)}</td><td data-label="상단 고정"><label class="switch"><input type="checkbox" data-pin="${esc(n.id)}" ${n.pinned ? 'checked' : ''} aria-label="상단 고정"></label></td><td data-label="관리"><button class="btn btn--danger btn--xs" data-deln="${esc(n.id)}" type="button">삭제</button></td></tr>`).join('')}
</tbody></table></div>` : `<div class="card">${empty('공지가 없어요', '공지 작성으로 첫 글을 올려 보세요.')}</div>`}`),
      after() {
        $$('[data-pin]').forEach((c) => c.addEventListener('change', () => { const n = db.notices.find((x) => x.id === c.dataset.pin); n.pinned = c.checked; save(); toast(c.checked ? '상단에 고정했어요' : '고정을 풀었어요'); }));
        $$('[data-deln]').forEach((b) => (b.onclick = () => confirmModal('공지 삭제', '이 공지를 지울까요?', '삭제', () => { db.notices = db.notices.filter((x) => x.id !== b.dataset.deln); save(); render(); toast('공지를 삭제했어요'); })));
        $('#addN').onclick = () => openModal({
          title: '공지 작성',
          body: `<form class="form" id="nForm" novalidate><div class="field"><span class="label">분류</span>${seg('cat', ['공지', '이벤트', '신규 오픈', '신곡'], '공지')}</div>
<div class="field"><label for="n-title">제목<span class="req">*</span></label><input type="text" id="n-title" name="title"><div class="err">제목을 적어 주세요.</div></div>
<div class="field"><label for="n-body">내용<span class="req">*</span></label><textarea id="n-body" name="body"></textarea><div class="err">내용을 적어 주세요.</div></div>
<label class="check"><input type="checkbox" name="pinned"> 상단 고정</label>
<div class="notice-box notice-box--warn">${I.info}<div>창업 모집 공지에는 예상 수익·매출을 단정하는 표현을 쓰지 마세요.</div></div></form>`,
          foot: '<button class="btn btn--line" data-close type="button">취소</button><button class="btn btn--primary" id="nSave" type="button">올리기</button>',
          onMount(m) {
            const f = $('#nForm', m);
            $('#nSave', m).onclick = () => {
              const title = f.elements.title.value.trim(), body = f.elements.body.value.trim();
              f.elements.title.closest('.field').classList.toggle('has-err', !title);
              f.elements.body.closest('.field').classList.toggle('has-err', !body);
              if (!title || !body) return;
              const num = db.notices.reduce((mx, x) => Math.max(mx, parseInt(x.id.slice(1), 10) || 0), 0) + 1;
              db.notices.unshift({ id: 'n' + String(num).padStart(2, '0'), cat: (f.querySelector('input[name=cat]:checked') || {}).value || '공지', title, body, date: todayStr(), pinned: f.elements.pinned.checked });
              save(); closeModal(); render(); toast('공지를 올렸어요 · 고객센터에 반영됨');
            };
          }
        });
      }
    };
  }

  /* ───────── 라우터 ───────── */
  const routes = [
    [/^\/$/, viewGuide, { plain: true }],
    [/^\/proposal$/, viewProposal, { plain: true }],
    [/^\/home$/, viewHome],
    [/^\/brand$/, viewBrand],
    [/^\/brand\/space$/, viewSpace],
    [/^\/stores$/, viewStores],
    [/^\/stores\/([\w-]+)$/, viewStore],
    [/^\/price$/, viewPrice],
    [/^\/guide$/, viewGuideUse],
    [/^\/franchise$/, viewFranchise],
    [/^\/franchise\/cost$/, viewCost],
    [/^\/franchise\/process$/, viewProcess],
    [/^\/franchise\/apply$/, viewApply],
    [/^\/support\/notice$/, viewNotice],
    [/^\/support\/notice\/([\w-]+)$/, viewNoticeDetail],
    [/^\/support\/faq$/, viewFaq],
    [/^\/support\/inquiry$/, viewInquiry],
    [/^\/done$/, viewDone],
    [/^\/admin$/, viewAdminDash, { admin: true }],
    [/^\/admin\/inquiries$/, viewAdminInquiries, { admin: true }],
    [/^\/admin\/inquiries\/([\w-]+)$/, viewAdminInquiry, { admin: true }],
    [/^\/admin\/stores$/, viewAdminStores, { admin: true }],
    [/^\/admin\/prices$/, viewAdminPrices, { admin: true }],
    [/^\/admin\/notices$/, viewAdminNotices, { admin: true }]
  ];
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/';
    const i = h.indexOf('?');
    const path = (i < 0 ? h : h.slice(0, i)) || '/';
    const query = {}; new URLSearchParams(i < 0 ? '' : h.slice(i + 1)).forEach((v, k) => { query[k] = v; });
    return { path, query };
  }
  let lastPath = null;
  function render() {
    const { path, query } = parseHash();
    if (query.role && ROLES[query.role]) setRole(query.role);
    let fn = null, opts = {}, params = [];
    for (const [re, f, o] of routes) { const m = path.match(re); if (m) { fn = f; opts = o || {}; params = m.slice(1); break; } }
    let v;
    if (!fn) v = viewNotFound();
    else if (opts.admin && role !== 'admin') v = gate();
    else v = params.length ? fn(params[0], query) : fn(query);
    const isAdmin = opts.admin && role === 'admin';
    document.body.classList.toggle('is-admin', !!isAdmin);
    $('#siteHeader').style.display = isAdmin ? 'none' : '';
    $('#siteFooter').classList.toggle('is-hidden', !!isAdmin);
    if (!isAdmin) { renderHeader(path); renderFooter(); }
    renderFixedCta(!isAdmin && !opts.plain && !v.noCta && !!fn && !(opts.admin));
    renderRoleTabs();
    $('#app').innerHTML = v.html;
    document.title = (v.title ? v.title + ' · ' : '') + '온음 코인노래 (시안)';
    if (v.after) v.after();
    if (path !== lastPath) { window.scrollTo(0, 0); lastPath = path; }
  }

  /* ───────── 상단 바 ───────── */
  $$('.roletab').forEach((b) => b.addEventListener('click', () => {
    setRole(b.dataset.role);
    const target = ROLE_HOME[b.dataset.role];
    if (location.hash.split('?')[0] === target) render(); else location.hash = target;
    toast(ROLES[b.dataset.role] + '(으)로 보는 중');
  }));
  $('#resetBtn').addEventListener('click', () => confirmModal('데모 초기화', '등록·수정한 내용을 모두 지우고 처음 시드 데이터로 되돌립니다.', '초기화', () => {
    resetAll(); storeFilter.region = '전체'; storeFilter.q = ''; storeFilter.h24 = false; inqFilter.type = 'all'; inqFilter.status = 'all'; inqFilter.q = '';
    sessionStorage.removeItem('onum.rooms'); render(); toast('시드 데이터로 되돌렸어요');
  }));

  window.addEventListener('hashchange', render);
  render();
})();
