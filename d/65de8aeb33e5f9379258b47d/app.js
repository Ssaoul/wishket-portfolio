/* 참여형 농장 고객 웹플랫폼 — 제안용 시안 (순수 JS, 외부 요청 없음) */
(function () {
  'use strict';

  const KEY = 'farm-demo-v3';
  const DAY = window.DAY_MS;
  const CROPS = window.SEED.CROPS;
  const clone = (o) => JSON.parse(JSON.stringify(o));

  // ---------- 상태 ----------
  function seedState() {
    const s = clone(window.SEED);
    delete s.CROPS;
    s.role = 'guide';
    s.teamId = 'T01';
    s.checks = {};
    return s;
  }
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || seedState(); } catch (e) { S = seedState(); }
  let photoCache = null;
  const save = () => { photoCache = null; localStorage.setItem(KEY, JSON.stringify(S)); };

  const zoneById = (id) => S.zones.find((z) => z.id === id);
  const teamById = (id) => S.teams.find((t) => t.id === id);
  const devById = (id) => S.devices.find((d) => d.id === id);
  const myTeam = () => teamById(S.teamId) || S.teams[0];
  // 구역 열람 권한 — 고객 화면의 모든 주소가 이 한 곳을 거친다 (실서비스는 서버에서 같은 규칙)
  const canOpen = (t, zoneId) => !!(t && t.zoneId) && t.zoneId === zoneId;
  const uid = (p) => p + Date.now().toString(36) + Math.floor(Math.random() * 1000);

  // ---------- 유틸 ----------
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const W = ['일', '월', '화', '수', '목', '금', '토'];
  const pad = (n) => String(n).padStart(2, '0');
  function fmt(iso, withTime = true) {
    const d = new Date(iso);
    const s = `${d.getMonth() + 1}월 ${d.getDate()}일 (${W[d.getDay()]})`;
    return withTime ? `${s} ${pad(d.getHours())}:${pad(d.getMinutes())}` : s;
  }
  const fmtDay = (ymd) => fmt(ymd + 'T00:00:00', false);
  function rel(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.round(diff / 60000);
    if (m < 1) return '방금 전';
    if (m < 60) return `${m}분 전`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h}시간 전`;
    return `${Math.round(h / 24)}일 전`;
  }
  const sameDay = (a, b) => new Date(a).toDateString() === new Date(b).toDateString();
  const today = () => new Date().toISOString();
  const ymdOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const ymdAhead = (n) => ymdOf(new Date(Date.now() + n * DAY));
  const startOfDay = (v) => { const d = new Date(v); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const dayDiff = (from, to) => Math.round((startOfDay(to) - startOfDay(from)) / DAY);

  function stageOf(zone, whenIso) {
    if (!zone.plantedAt) return 0;
    const c = CROPS[zone.crop];
    const days = (new Date(whenIso || Date.now()) - new Date(zone.plantedAt)) / DAY;
    return Math.max(0, Math.min(1, days / c.days));
  }
  // 수확 규칙: 현장 수령 = 토·일, 택배 = 화·목 발송, 받는 날 3일 전까지 요청
  const HV_RULE = { '현장 수령': { days: [6, 0], label: '토·일' }, '택배': { days: [2, 4], label: '화·목' } };
  const HV_LEAD = 3;
  function hvCheck(method, ymd) {
    const d = new Date(ymd + 'T00:00:00');
    if (dayDiff(Date.now(), d) < HV_LEAD) return `받는 날 ${HV_LEAD}일 전까지 요청해 주세요 (가장 빠른 날 ${fmtDay(ymdAhead(HV_LEAD))})`;
    const r = HV_RULE[method];
    if (r && !r.days.includes(d.getDay())) return `${method === '택배' ? '택배는' : '현장 수령은'} ${r.label}요일만 가능합니다`;
    return '';
  }
  function nextOk(method) {
    for (let i = HV_LEAD; i < HV_LEAD + 8; i++) { const y = ymdAhead(i); if (!hvCheck(method, y)) return y; }
    return ymdAhead(HV_LEAD);
  }

  // ---------- 사진: 촬영 일정 × 구역 심은 날 × 폰 연결 상태로 자동 촬영분을 만들고, 수동 촬영분을 더함 ----------
  const SLOTS = [[7, 0], [12, 0], [16, 30]];
  function autoShots(z) {
    const dev = devById(z.deviceId);
    const nowT = Date.now();
    const start = z.plantedAt ? new Date(z.plantedAt).getTime() : startOfDay(nowT - 13 * DAY);
    const off = dev && dev.offlineSince ? new Date(dev.offlineSince).getTime() : null;
    const back = dev && dev.backAt ? new Date(dev.backAt).getTime() : Infinity;
    const out = [];
    for (let d = new Date(startOfDay(start)); d.getTime() <= nowT; d.setDate(d.getDate() + 1)) {
      SLOTS.forEach(([h, m]) => {
        const t = new Date(d); t.setHours(h, m, 0, 0);
        const tt = t.getTime();
        if (tt < start || tt > nowT) return;
        if (off != null && tt >= off && tt < back) return;
        const iso = t.toISOString();
        out.push({ id: `${z.id}@${iso.slice(0, 16)}`, zoneId: z.id, deviceId: z.deviceId, at: iso, source: 'auto' });
      });
    }
    return out;
  }
  function allPhotos(zoneId) {
    photoCache = photoCache || {};
    if (photoCache[zoneId]) return photoCache[zoneId];
    const z = zoneById(zoneId);
    const list = autoShots(z).concat(S.photos.filter((p) => p.zoneId === zoneId))
      .map((p) => ({ ...p, stage: stageOf(z, p.at), hidden: !!S.hidden[p.id], hideReason: S.hidden[p.id] || '' }))
      .sort((a, b) => b.at.localeCompare(a.at));
    return (photoCache[zoneId] = list);
  }
  const visiblePhotos = (zoneId) => allPhotos(zoneId).filter((p) => !p.hidden);
  const everyPhoto = () => S.zones.flatMap((z) => allPhotos(z.id)).sort((a, b) => b.at.localeCompare(a.at));
  const photoById = (id) => (zoneById(String(id).split('@')[0]) ? allPhotos(String(id).split('@')[0]).find((p) => p.id === id) : null);
  const lastShot = (d) => { const l = d.zones.map((zid) => allPhotos(zid)[0]).filter(Boolean).map((p) => p.at).sort().pop(); return l || null; };
  function stageLabel(st) {
    if (st < 0.2) return '모종 정착';
    if (st < 0.45) return '본잎 생장';
    if (st < 0.75) return '왕성한 생장';
    return '수확기';
  }
  // 실사 사진 묶음 키 — 작물 × 생육 4단계(모종·본잎·생장·수확기), 공석은 빈 이랑
  const stageIdx = (st) => (st < 0.2 ? 0 : st < 0.45 ? 1 : st < 0.75 ? 2 : 3);
  const daysSince = (iso) => dayDiff(iso, Date.now());

  const HV = {
    requested: { t: '접수됨', c: 'warn' },
    confirmed: { t: '일정 확정', c: 'info' },
    done: { t: '수확 완료', c: 'ok' },
    rejected: { t: '다음 기회로 안내', c: 'danger' },
    canceled: { t: '고객 취소', c: '' },
  };
  const DEV = {
    online: { t: '정상', c: 'ok' },
    low: { t: '배터리 부족', c: 'warn' },
    offline: { t: '연결 끊김', c: 'danger' },
  };
  const badge = (txt, c) => `<span class="badge ${c ? 'badge--' + c : ''}">${esc(txt)}</span>`;

  // ---------- 아이콘 ----------
  const I = {
    home: '<path d="M3 11 12 4l9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    photo: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M20 4v14h-6"/>',
    basket: '<path d="M3 10h18l-2 10H5z"/><path d="M8 10l4-6 4 6"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    dash: '<path d="M4 19V10M10 19V5M16 19v-7M22 19H2"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    leaf: '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15z"/><path d="M5 19l8-8"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  };
  const ico = (n, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
  const empty = (title, sub, icon = 'leaf') => `<div class="empty">${ico(icon, 40)}<b>${esc(title)}</b><span class="small">${esc(sub)}</span></div>`;

  // ---------- 농장 사진 장면 (현장 스마트폰 사진을 대신하는 시안용 렌더) ----------
  function rng(seedStr) {
    let h = 1779033703 ^ seedStr.length;
    for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
      return ((h ^= h >>> 16) >>> 0) / 4294967296;
    };
  }
  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v + amt)));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  function plantSVG(kind, crop, x, y, size, st, r) {
    let g = '';
    const leafC = () => shade(crop.color, (r() - 0.5) * 30);
    if (kind === 'leafy') {
      const n = 3 + Math.floor(st * 9);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 360 + r() * 25;
        const l = size * (0.55 + r() * 0.45);
        const fill = leafC();
        g += `<ellipse cx="${x}" cy="${y - l * 0.35}" rx="${l * 0.34}" ry="${l * 0.55}" fill="${fill}" stroke="${crop.accent}" stroke-opacity="${crop.accent === crop.color ? 0 : 0.7}" stroke-width="${Math.max(0.6, size * 0.05)}" transform="rotate(${a * 0.35 - 60 + (i % 2 ? 0 : 120 * (r() - 0.5))} ${x} ${y})"/>`;
      }
      g += `<ellipse cx="${x}" cy="${y - size * 0.2}" rx="${size * 0.18}" ry="${size * 0.14}" fill="${shade(crop.color, 35)}"/>`;
    } else if (kind === 'herb') {
      const h = size * 1.3;
      g += `<path d="M${x} ${y} L${x} ${y - h}" stroke="${shade(crop.color, -25)}" stroke-width="${size * 0.07}"/>`;
      const pairs = 1 + Math.floor(st * 5);
      for (let i = 0; i < pairs; i++) {
        const yy = y - h * (0.2 + (i / pairs) * 0.8);
        const s = size * (0.42 - i * 0.04);
        g += `<ellipse cx="${x - s * 0.7}" cy="${yy}" rx="${s * 0.75}" ry="${s * 0.45}" fill="${leafC()}" transform="rotate(-25 ${x - s * 0.7} ${yy})"/>`;
        g += `<ellipse cx="${x + s * 0.7}" cy="${yy}" rx="${s * 0.75}" ry="${s * 0.45}" fill="${leafC()}" transform="rotate(25 ${x + s * 0.7} ${yy})"/>`;
      }
    } else if (kind === 'tomato') {
      const h = size * 2.4;
      g += `<path d="M${x + size * 0.5} ${y + 2} L${x + size * 0.5} ${y - h * 1.08}" stroke="#a88a5c" stroke-width="${Math.max(1, size * 0.06)}"/>`;
      g += `<path d="M${x} ${y} Q${x + size * 0.2} ${y - h * 0.5} ${x} ${y - h}" stroke="${shade(crop.color, -20)}" stroke-width="${size * 0.08}" fill="none"/>`;
      const nodes = 3 + Math.floor(st * 4);
      for (let i = 0; i < nodes; i++) {
        const yy = y - h * ((i + 0.6) / (nodes + 0.4));
        const side = i % 2 ? 1 : -1;
        const s = size * 0.5;
        g += `<ellipse cx="${x + side * s * 0.7}" cy="${yy}" rx="${s * 0.8}" ry="${s * 0.35}" fill="${leafC()}" transform="rotate(${side * 20} ${x + side * s * 0.7} ${yy})"/>`;
        if (st > 0.55 && i < nodes - 2 && r() > 0.25) {
          const ripe = st > 0.75 && r() > 0.35;
          const fc = ripe ? crop.accent : '#8fb35a';
          for (let k = 0; k < 3; k++) g += `<circle cx="${x - side * size * (0.15 + k * 0.17)}" cy="${yy + size * 0.18 + k * size * 0.08}" r="${size * (crop.name === '꽈리고추' ? 0.1 : 0.13)}" fill="${fc}"/>`;
        }
      }
    } else if (kind === 'berry') {
      const n = 4 + Math.floor(st * 4);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r();
        const lx = x + Math.cos(a) * size * 0.45, ly = y - size * 0.25 + Math.sin(a) * size * 0.2;
        const fill = leafC();
        for (let k = -1; k <= 1; k++) g += `<ellipse cx="${lx + k * size * 0.16}" cy="${ly - size * 0.12}" rx="${size * 0.13}" ry="${size * 0.2}" fill="${fill}" transform="rotate(${k * 30} ${lx} ${ly})"/>`;
      }
      if (st > 0.4 && st <= 0.62) for (let k = 0; k < 3; k++) g += `<circle cx="${x + (r() - 0.5) * size}" cy="${y - size * 0.45 * r()}" r="${size * 0.07}" fill="#fff8ea"/>`;
      if (st > 0.6) for (let k = 0; k < 2 + Math.floor(st * 3); k++) {
        const fx = x + (r() - 0.5) * size * 1.1, fy = y + size * 0.02 - r() * size * 0.15;
        g += `<path d="M${fx - size * 0.1} ${fy - size * 0.08} Q${fx} ${fy + size * 0.22} ${fx + size * 0.1} ${fy - size * 0.08} Z" fill="${r() > 0.3 ? crop.accent : '#e9c46a'}"/>`;
      }
    }
    return `<ellipse cx="${x}" cy="${y + 1}" rx="${size * 0.55}" ry="${size * 0.12}" fill="#2b1d10" opacity=".25"/>` + g;
  }
  function sceneSVG(photo, { hud = true } = {}) {
    const zone = zoneById(photo.zoneId);
    const crop = CROPS[zone.crop];
    const d = new Date(photo.at);
    const hr = d.getHours();
    const light = hr < 10 ? ['#f6e7c8', '#d9e3cf'] : hr < 15 ? ['#eef4f2', '#d4e4d6'] : ['#f5d6a8', '#d9c9a5'];
    const layout = rng(zone.id);
    const jit = rng(photo.id);
    const st = photo.stage;
    const uidp = photo.id.replace(/[^a-z0-9]/gi, '');
    let s = `<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(zone.id)} 구역 ${zone.plantedAt ? esc(crop.name) : '휴경'} 사진 ${esc(fmt(photo.at))}">`;
    s += `<defs><linearGradient id="sk${uidp}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${light[0]}"/><stop offset="1" stop-color="${light[1]}"/></linearGradient>`;
    s += `<linearGradient id="so${uidp}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a2e"/><stop offset="1" stop-color="#4a3220"/></linearGradient>`;
    s += `<radialGradient id="vg${uidp}" cx=".5" cy=".55" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>`;
    s += `<rect width="400" height="300" fill="url(#sk${uidp})"/>`;
    // 하우스 골조
    for (let i = -4; i <= 4; i++) { const x = 200 + i * 60; s += `<line x1="${x}" y1="0" x2="${200 + i * 22}" y2="128" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>`; }
    s += `<path d="M-20 60 Q200 -10 420 60" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none"/><path d="M-20 108 Q200 70 420 108" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" fill="none"/>`;
    // 멀리 보이는 이웃 구역
    s += `<rect x="0" y="122" width="400" height="22" fill="#7d6448"/>`;
    for (let i = 0; i < 26; i++) s += `<ellipse cx="${8 + i * 15.5 + layout() * 5}" cy="${126 + layout() * 4}" rx="${5 + layout() * 3}" ry="${3 + layout() * 2}" fill="${shade('#5d8a45', (layout() - 0.5) * 30)}" opacity=".8"/>`;
    s += `<rect x="0" y="140" width="400" height="8" fill="#c9b48e"/>`;
    // 내 구역 화단
    s += `<polygon points="30,150 370,150 410,300 -10,300" fill="url(#so${uidp})"/>`;
    s += `<polygon points="30,150 370,150 374,158 26,158" fill="#a9845a"/>`;
    for (let i = 0; i < 40; i++) s += `<circle cx="${layout() * 400}" cy="${158 + layout() * 140}" r="${0.8 + layout() * 1.4}" fill="#2f2013" opacity=".4"/>`;
    // 점적 호스
    [178, 222, 278].forEach((yy) => { s += `<path d="M${10 + (300 - yy) * 0.1} ${yy + 6} L${390 - (300 - yy) * 0.1} ${yy + 6}" stroke="#1d1d1d" stroke-opacity=".55" stroke-width="${1 + (yy - 170) / 60}"/>`; });
    // 작물
    const rowsDef = [{ y: 182, sc: 0.55, n: 5 }, { y: 228, sc: 0.78, n: 4 }, { y: 286, sc: 1.05, n: 3 }];
    rowsDef.forEach((row) => {
      const half = 170 + (row.y - 150) * 0.28;
      for (let k = 0; k < row.n; k++) {
        const x = 200 - half + ((k + 0.5) / row.n) * half * 2 + (layout() - 0.5) * 14;
        if (!zone.plantedAt) { layout(); continue; } // 공석 구역 = 빈 이랑
        // 생육이 낮을 땐 작은 모종, 높을수록 크게 — 처음/최근 사진 차이가 한눈에 보이도록 비선형으로 키움
        const grow = 0.1 + 1.05 * Math.pow(st, 0.8) * (0.9 + jit() * 0.16);
        const size = 46 * row.sc * grow;
        const py = row.y + (layout() - 0.5) * 6;
        if (st < 0.15) s += `<ellipse cx="${x}" cy="${py + 1}" rx="${9 * row.sc}" ry="${3 * row.sc}" fill="#3a2716" opacity=".55"/>`; // 모종 심은 자리
        s += plantSVG(crop.kind, crop, x, py, size, st, jit);
      }
    });
    s += `<rect width="400" height="300" fill="url(#vg${uidp})"/>`;
    if (hud) {
      const dn = zone.plantedAt ? dayDiff(zone.plantedAt, photo.at) : null;
      s += `<g font-family="Consolas, monospace" font-size="12" fill="#fff" style="paint-order:stroke" stroke="#000" stroke-opacity=".45" stroke-width="2.5">`;
      s += `<circle cx="16" cy="18" r="4" fill="#e04a3a" stroke="none"/><text x="26" y="22">${zone.id} · ${photo.deviceId}</text>`;
      s += `<text x="392" y="22" text-anchor="end">${dn == null ? '휴경' : `D+${dn} · ${Math.round(st * 100)}%`}</text>`;
      s += `<text x="392" y="290" text-anchor="end">${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(hr)}:${pad(d.getMinutes())}</text>`;
      s += `<text x="8" y="290" font-size="9" fill-opacity=".85">시안용 렌더</text></g>`;
    }
    return s + '</svg>';
  }
  // 실사 사진(photos.js 의 PHOTO_SET)이 있으면 그걸 쓰고, 구역마다 구도·좌우·시간대 빛을 달리해 같은 장면 반복을 피한다
  const PHOTO_SET = window.PHOTO_SET || {};
  function realPhoto(p) {
    const z = zoneById(p.zoneId);
    const key = z.teamId && z.plantedAt ? `${z.crop}-${stageIdx(p.stage)}` : 'empty';
    const src = PHOTO_SET[key];
    if (!src) return '';
    const r = rng(z.id);
    const flip = r() > 0.5 ? -1 : 1;
    const sc = 1.06 + r() * 0.1;
    const ox = Math.round(30 + r() * 40), oy = Math.round(35 + r() * 30);
    const hr = new Date(p.at).getHours();
    const tone = hr < 10 ? 'brightness(1.02) saturate(.92) sepia(.08)' : hr < 15 ? 'brightness(1.04) saturate(1.02)' : 'brightness(.96) saturate(1.05) sepia(.18)';
    const d = new Date(p.at);
    const dn = z.plantedAt ? dayDiff(z.plantedAt, p.at) : null;
    return `<img src="${src}" alt="${esc(z.id)} 구역 ${z.plantedAt ? esc(CROPS[z.crop].name) : '빈 이랑'} 사진 ${esc(fmt(p.at))}" loading="lazy" decoding="async"
      style="object-position:${ox}% ${oy}%;transform:scale(${sc.toFixed(3)}) scaleX(${flip});filter:${tone}">
      <span class="hud hud--tl"><i></i>${z.id} · ${p.deviceId}</span><span class="hud hud--tr">${dn == null ? '공석' : `D+${dn}`}</span>
      <span class="hud hud--br">${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(hr)}:${pad(d.getMinutes())}</span><span class="hud hud--bl">예시 사진 · AI 생성</span>`;
  }
  const hasRealPhotos = () => Object.keys(PHOTO_SET).length > 0;
  const photoBox = (p, extra = '') => `<div class="photo ${p.hidden ? 'is-hidden' : ''}" data-action="view-photo" data-id="${p.id}" style="cursor:zoom-in">${realPhoto(p) || sceneSVG(p)}${p.hidden ? `<span class="photo__hidden">${ico('lock', 13)} 숨긴 사진${p.hideReason ? ' · ' + esc(p.hideReason) : ''}<small>고객에게 안 보임</small></span>` : ''}${extra}</div>`;

  // ---------- 공통 UI ----------
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('is-on'), 2600);
  }
  function openModal(html, wide) {
    const m = document.getElementById('modal');
    m.innerHTML = `<div class="modal__box ${wide ? 'modal__box--wide' : ''}" role="dialog" aria-modal="true">${html}</div>`;
    m.hidden = false;
    const f = m.querySelector('input, select, textarea, button');
    if (f) f.focus();
  }
  function closeModal() { const m = document.getElementById('modal'); m.hidden = true; m.innerHTML = ''; }

  function viewPhoto(id, list) {
    const p = photoById(id);
    if (!p) return;
    const ids = list || (p.hidden ? allPhotos(p.zoneId) : visiblePhotos(p.zoneId)).map((x) => x.id);
    const idx = ids.indexOf(id);
    const z = zoneById(p.zoneId);
    openModal(`
      <div class="row"><h3>${esc(z.id)} 구역 · ${z.plantedAt ? esc(CROPS[z.crop].name) : '휴경(공석)'}</h3><span class="spacer"></span><button class="btn btn--ghost btn--sm" data-action="close">닫기</button></div>
      ${photoBox(p)}
      <div class="row small muted"><span>${esc(fmt(p.at))} · ${p.source === 'auto' ? '촬영폰 자동 촬영' : '[지금 촬영]으로 촬영'} (${esc(p.deviceId)})</span><span class="spacer"></span><span>${z.plantedAt ? `심은 지 ${dayDiff(z.plantedAt, p.at)}일 · 생육 ${Math.round(p.stage * 100)}% · ${stageLabel(p.stage)}` : '배정 전 빈 구역'}</span></div>
      <div class="modal__foot">
        <button class="btn btn--ghost" data-action="photo-nav" data-id="${ids[idx + 1] || ''}" ${ids[idx + 1] ? '' : 'disabled'}>← 이전 사진</button>
        <button class="btn btn--ghost" data-action="photo-nav" data-id="${ids[idx - 1] || ''}" ${idx > 0 ? '' : 'disabled'}>다음 사진 →</button>
      </div>`, true);
    viewPhoto._list = ids;
  }

  // ---------- 라우팅 ----------
  function parseHash() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const q = {};
    (qs || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); q[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { parts: path.split('/').filter(Boolean), q };
  }
  const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

  const CUST_NAV = [
    ['home', '내 구역', 'home'], ['photos', '농장 사진', 'photo'], ['journal', '성장일지', 'book'], ['harvest', '수확 요청', 'basket'],
  ];
  const ADMIN_NAV = [
    ['dash', '운영 현황', 'dash'], ['zones', '구역 관리', 'grid'], ['teams', '고객(팀) 관리', 'users'], ['devices', '촬영폰 관리', 'phone'],
    ['content', '성장일지·공지', 'edit'], ['harvest', '수확 요청 처리', 'basket'], ['access', '권한 분리 검수', 'lock'],
  ];

  function render() {
    photoCache = null;
    const { parts, q } = parseHash();
    if (q.role && ['customer', 'admin', 'guide'].includes(q.role) && S.role !== q.role) { S.role = q.role; save(); }
    if (q.team && teamById(q.team)) { S.teamId = q.team; save(); }
    const area = parts[0] || '';
    let role = area === 'c' ? 'customer' : area === 'a' ? 'admin' : 'guide';
    if (S.role !== role) { S.role = role; save(); }

    document.querySelectorAll('#roleTabs button').forEach((b) => b.classList.toggle('is-active', b.dataset.role === role));
    const layout = document.getElementById('layout');
    const main = document.getElementById('app');
    const side = document.getElementById('sidenav');
    const tabbar = document.getElementById('tabbar');
    layout.classList.toggle('has-side', role === 'admin');
    main.classList.toggle('is-customer', role === 'customer');
    tabbar.classList.toggle('is-on', role === 'customer');

    const page = parts[1] || (role === 'admin' ? 'dash' : 'home');
    // 시연용 바로가기: #/a/access?autocheck=1 이면 들어올 때 자동 점검을 한 번 실행
    if (role === 'admin' && page === 'access' && q.autocheck && render._ac !== location.hash) { render._ac = location.hash; runAudit(); }
    if (role === 'admin') {
      const pending = S.harvests.filter((h) => h.status === 'requested').length;
      const cur = ADMIN_NAV.find(([k]) => page === k || (page === 'zone' && k === 'zones')) || ADMIN_NAV[0];
      // 휴대폰: 현재 메뉴 이름 + 메뉴 버튼 → 7개 메뉴를 한 번에 펼침 (가로 스크롤로 숨기지 않음)
      side.classList.remove('is-open');
      side.innerHTML = `<button type="button" class="sidenav__toggle" data-action="nav-toggle" aria-expanded="false" aria-controls="adminMenu">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
          <span>운영자 메뉴</span><b>${ico(cur[2], 16)}${cur[1]}</b>${pending ? `<span class="count">${pending}</span>` : ''}</button>
        <div class="sidenav__title">운영자 메뉴</div><div class="sidenav__list" id="adminMenu">` + ADMIN_NAV.map(([k, t, i]) =>
        `<a href="#/a/${k}" class="${cur[0] === k ? 'is-active' : ''}">${ico(i)}${t}${k === 'harvest' && pending ? `<span class="count">${pending}</span>` : ''}</a>`).join('') + '</div>';
    } else side.innerHTML = '';
    tabbar.innerHTML = role === 'customer' ? `<div class="tabbar__inner">` + CUST_NAV.map(([k, t, i]) => `<a href="#/c/${k}" class="${page === k ? 'is-active' : ''}">${ico(i, 22)}${t}</a>`).join('') + '</div>' : '';

    let html;
    try {
      if (role === 'guide') html = pGuide();
      // PC(960px↑)에서는 하단 탭바 대신 화면 위쪽 탭으로 이동한다 (CSS로 전환)
      else if (role === 'customer') html = `<nav class="ctabs" aria-label="고객 메뉴">${CUST_NAV.map(([k, t, i]) => `<a href="#/c/${k}" class="${(C[page] ? page : 'home') === k ? 'is-active' : ''}">${ico(i, 18)}${t}</a>`).join('')}</nav>` + (C[page] || C.home)(q);
      else html = (A[page] || A.dash)(parts, q);
    } catch (e) { console.error(e); html = `<div class="card">${empty('화면을 그리지 못했습니다', '데모 초기화를 눌러 주세요', 'alert')}</div>`; }
    main.innerHTML = html;
    if (render._h !== location.hash) { window.scrollTo(0, 0); render._h = location.hash; }
  }

  // ---------- 시연 안내 (첫 화면) ----------
  const REQS = [
    ['고객 40팀이 자기 재배구역 … 웹에서 확인', '#/c/home?role=customer', '고객 › 내 구역'],
    ['실제 농장 사진', '#/c/photos?role=customer', '고객 › 농장 사진'],
    ['성장일지', '#/c/journal?role=customer', '고객 › 성장일지'],
    ['수확 요청 현황', '#/c/harvest?role=customer', '고객 › 수확 요청'],
    ['농장에 설치한 스마트폰이 자동으로 찍은 사진이 고객 웹페이지까지 실제로 이어지고', '#/a/devices?role=admin', '운영자 › 촬영폰 관리'],
    ['운영자가 장비 … 관리', '#/a/devices?role=admin', '운영자 › 촬영폰 관리'],
    ['콘텐츠 … 관리', '#/a/content?role=admin', '운영자 › 성장일지·공지'],
    ['고객 … 관리', '#/a/teams?role=admin', '운영자 › 고객(팀) 관리'],
    ['구역을 함께 관리', '#/a/zones?role=admin', '운영자 › 구역 관리'],
    ['40개 고객 구역의 데이터·권한이 분리된 상태를 현장에서 검수', '#/a/access?role=admin&team=T01&try=B-02', '운영자 › 권한 분리 검수'],
  ];
  function pGuide() {
    const t = myTeam();
    return `<div class="stack">
      <section class="card guide">
        <h1>참여형 농장 고객 웹플랫폼 — 고도화 시안</h1>
        <p style="margin-top:6px">고객 40팀은 휴대폰으로 내 구역을 보고, 운영자는 한 화면에서 구역·고객·촬영폰·일지를 관리합니다. 아래 순서대로 눌러 보세요.</p>
        <ol>
          <li><a href="#/c/home?role=customer">고객으로 보기</a> → ${esc(t.name)}님의 <b>${esc(t.zoneId)} 구역</b>에서 오늘 아침 자동으로 찍힌 사진과 생육 단계를 확인합니다.</li>
          <li><a href="#/a/devices?role=admin">운영자 › 촬영폰 관리</a>에서 <b>CAM-01 [지금 촬영]</b>을 누릅니다. A-01~A-05 구역에 사진 5장이 올라갑니다.</li>
          <li>다시 <a href="#/c/photos?role=customer">고객 › 농장 사진</a>을 열면 방금 찍힌 사진이 맨 앞에 와 있습니다. (촬영 → 구역 분류 → 고객 화면 연결)</li>
          <li><a href="#/c/harvest?role=customer">고객 › 수확 요청</a>에서 날짜를 골라 요청 → <a href="#/a/harvest?role=admin">운영자 › 수확 요청 처리</a>에서 [일정 확정] → 고객 화면 상태가 바뀝니다.</li>
          <li><a href="#/a/access?role=admin">운영자 › 권한 분리 검수</a>에서 팀을 바꿔 가며 다른 구역이 차단되는지 확인하고, [자동 점검 실행]으로 현장 검수표를 채웁니다.</li>
        </ol>
        <p class="small" style="margin-top:12px;opacity:.85">고객 화면은 휴대폰 우선으로 설계했습니다. 휴대폰에서는 하단 탭, PC에서는 상단 탭과 2단 화면으로 펼쳐 보입니다.</p>
      </section>

      <section class="card">
        <div class="card__head"><h2>요구사항 ↔ 화면</h2><span class="small muted">발주 문구 그대로</span></div>
        <div class="table-wrap"><table class="tbl responsive">
          <thead><tr><th>발주 문구</th><th>어느 화면</th><th></th></tr></thead>
          <tbody>${REQS.map(([r, h, n]) => `<tr><td data-label="발주 문구">“${esc(r)}”</td><td data-label="화면">${esc(n)}</td><td class="actions"><a class="btn btn--ghost btn--sm" href="${h}">열기</a></td></tr>`).join('')}</tbody>
        </table></div>
      </section>

      <div class="grid-2">
        <section class="card">
          <h3>시안에서 보여 드리는 것</h3>
          <ul class="small" style="margin:8px 0 0;padding-left:18px;display:grid;gap:4px">
            <li>${S.zones.length}개 구역 · ${S.zones.filter((z) => z.teamId).length}팀 배정(${S.zones.filter((z) => !z.teamId).length}구역 공석) · 촬영폰 ${S.devices.length}대 · 사진 ${everyPhoto().length.toLocaleString()}장(하루 3번 × 심은 날부터)의 가상 데이터</li>
            <li>등록·수정·체크는 이 브라우저에 저장되어 다른 화면에도 바로 반영됩니다</li>
            <li>${hasRealPhotos() ? '사진은 현장 폰 사진 자리에 넣은 <b>AI 생성 예시 사진</b>입니다. 작물 8종 × 생육 4단계로 다르고, 구역·촬영 시각마다 구도와 빛이 달라집니다' : '사진은 현장 폰 사진 자리에 넣은 <b>시안용 렌더</b>입니다. 작물·생육 단계·촬영 시각에 따라 달라집니다'}</li>
          </ul>
        </section>
        <section class="card">
          <h3>실제 납품에서는 이렇게 이어집니다</h3>
          <ul class="small" style="margin:8px 0 0;padding-left:18px;display:grid;gap:4px">
            <li>개발 중인 Next.js 코드를 받아 같은 구조 위에 화면·API를 추가합니다</li>
            <li>촬영폰은 정해진 시각에 찍어 업로드 → 서버가 폰·구역 매핑으로 자동 분류합니다</li>
            <li>구역 권한은 화면이 아니라 <b>서버에서</b> 매 요청마다 확인합니다 (주소를 바꿔도 다른 구역 차단)</li>
            <li>완료 기준은 시연이 아니라 <a href="#/a/access?role=admin">현장 검수표</a>의 전 항목 통과입니다</li>
          </ul>
        </section>
      </div>
    </div>`;
  }

  // ---------- 고객 화면 ----------
  function teamSwitch() {
    return `<div class="team-switch">${ico('users', 16)}<span>보는 팀</span>
      <select data-action="switch-team" aria-label="보는 팀 바꾸기">${S.teams.filter((t) => t.zoneId).map((t) => `<option value="${t.id}" ${t.id === S.teamId ? 'selected' : ''}>${esc(t.name)} · ${t.zoneId}</option>`).join('')}</select></div>`;
  }
  function denied(zid) {
    return `<div class="stack">${teamSwitch()}<div class="card">${empty('이 구역은 볼 수 없습니다', `${zid} 구역은 다른 팀의 구역입니다. 우리 팀 구역만 열람할 수 있어요.`, 'lock')}
      <div class="row" style="justify-content:center"><a class="btn" href="#/c/home">내 구역으로</a></div></div></div>`;
  }
  const C = {};
  C.home = (q) => {
    const t = myTeam();
    if (q.zone && !canOpen(t, q.zone)) return denied(q.zone);
    const z = zoneById(t.zoneId);
    if (!z) return `<div class="stack">${teamSwitch()}<div class="card">${empty('아직 배정된 구역이 없습니다', '운영자가 구역을 배정하면 여기에 나타납니다')}</div></div>`;
    const crop = CROPS[z.crop];
    const ph = visiblePhotos(z.id);
    const latest = ph[0];
    const st = stageOf(z);
    const todayN = ph.filter((p) => sameDay(p.at, today())).length;
    const weekN = ph.filter((p) => Date.now() - new Date(p.at) < 7 * DAY).length;
    const logs = S.journal.filter((j) => j.zoneId === z.id).sort((a, b) => b.at.localeCompare(a.at));
    const notice = S.journal.filter((j) => !j.zoneId).sort((a, b) => b.at.localeCompare(a.at))[0];
    const hv = S.harvests.filter((h) => h.zoneId === z.id && ['requested', 'confirmed'].includes(h.status)).sort((a, b) => a.date.localeCompare(b.date))[0];
    const expect = new Date(new Date(z.plantedAt).getTime() + crop.days * 0.8 * DAY);
    const dev = devById(z.deviceId);
    return `<div class="stack">
      ${teamSwitch()}
      <div>
        <p class="small muted">${esc(t.name)}님, 안녕하세요</p>
        <h1>${esc(z.id)} 구역 · ${esc(crop.name)}</h1>
      </div>
      <div class="c-split"><div class="stack">
      <section class="card hero-photo" style="padding:10px">
        ${latest ? photoBox(latest) : empty('아직 사진이 없습니다', '촬영폰이 첫 사진을 올리면 여기에 보입니다', 'camera')}
        <div class="row small" style="padding:8px 4px 2px">
          ${latest ? `<span>${ico('camera', 15)} ${rel(latest.at)} 자동 촬영</span>` : ''}
          <span class="spacer"></span>
          ${dev.status === 'offline' ? badge('촬영폰 점검 중', 'danger') : badge(`오늘 ${todayN}장`, 'ok')}
        </div>
      </section>
      <section class="card">
        <div class="card__head"><h3>생육 단계</h3>${badge(stageLabel(st), 'ok')}</div>
        <div class="progress"><i style="width:${Math.round(st * 100)}%"></i></div>
        <div class="steps"><span>심은 날</span><span>본잎</span><span>생장</span><span>수확</span></div>
        <div class="grid-3" style="margin-top:12px;grid-template-columns:repeat(3,1fr)">
          <div class="kpi"><span class="kpi__label">심은 지</span><span class="kpi__value">${daysSince(z.plantedAt)}일</span></div>
          <div class="kpi"><span class="kpi__label">이번 주 사진</span><span class="kpi__value">${weekN}장</span></div>
          <div class="kpi"><span class="kpi__label">수확 예상</span><span class="kpi__value" style="font-size:16px;padding-top:6px">${expect < new Date() ? '지금 가능' : fmt(expect.toISOString(), false)}</span></div>
        </div>
        <p class="small muted" style="margin-top:10px">심은 날 ${fmt(z.plantedAt, false)} · 그날부터 하루 3번 자동 촬영</p>
      </section>
      </div><div class="stack">
      <section class="card">
        <div class="card__head"><h3>수확 요청</h3><a href="#/c/harvest">전체 보기 ›</a></div>
        ${hv ? `<div class="row"><b>${fmtDay(hv.date)}</b><span class="muted small">${esc(hv.slot)} · ${esc(hv.method)}</span><span class="spacer"></span>${badge(HV[hv.status].t, HV[hv.status].c)}</div><p class="small muted" style="margin-top:4px">${esc(hv.items)}</p>`
        : `<div class="row"><span class="muted small">진행 중인 요청이 없습니다</span><span class="spacer"></span><a class="btn btn--sm" href="#/c/harvest">수확 요청하기</a></div>`}
      </section>
      <section class="card">
        <div class="card__head"><h3>최근 성장일지</h3><a href="#/c/journal">전체 보기 ›</a></div>
        ${logs[0] ? `<h4>${esc(logs[0].title)}</h4><p class="small" style="margin-top:2px">${esc(logs[0].body)}</p><p class="small muted" style="margin-top:4px">${logs[0].author === 'admin' ? '농장 운영자' : '우리 팀'} · ${rel(logs[0].at)}</p>` : '<p class="small muted">아직 일지가 없습니다</p>'}
      </section>
      ${notice ? `<div class="callout"><b>농장 공지</b> · ${esc(notice.title)}<br>${esc(notice.body)}</div>` : ''}
      </div></div>
    </div>`;
  };

  C.photos = (q) => {
    const t = myTeam();
    if (q.zone && !canOpen(t, q.zone)) return denied(q.zone);
    const z = zoneById(t.zoneId);
    if (!z) return C.home(q);
    const ph = visiblePhotos(z.id);
    const filt = q.f || 'all';
    const list = ph.filter((p) => { const h = new Date(p.at).getHours(); return filt === 'all' || (filt === 'am' ? h < 10 : filt === 'noon' ? h >= 10 && h < 15 : h >= 15); });
    const dev = devById(z.deviceId);
    // 오늘부터 심은 날까지 하루 단위로 — 빈 날도 이유와 함께 보여 준다
    const totalDays = daysSince(z.plantedAt) + 1;
    const showDays = q.more ? totalDays : Math.min(7, totalDays);
    const days = [];
    for (let i = 0; i < showDays; i++) {
      const dayT = startOfDay(Date.now()) - i * DAY;
      days.push([dayT, list.filter((p) => startOfDay(p.at) === dayT)]);
    }
    const qs = (o) => { const s = Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}=${v}`).join('&'); return s ? '?' + s : ''; };
    const asc = ph.slice().reverse();
    const marks = asc.length > 3 ? [0, Math.round((asc.length - 1) / 3), Math.round(((asc.length - 1) * 2) / 3), asc.length - 1].map((i) => asc[i]) : asc;
    const gapNote = (dayT) => {
      if (dev.offlineSince && dayT >= startOfDay(dev.offlineSince)) return '촬영폰 점검 중 — 연결되면 다시 올라옵니다';
      if (dayT === startOfDay(Date.now())) return '오늘 첫 촬영(07:00) 전입니다';
      return filt === 'all' ? '이 날은 사진이 없습니다' : '이 시간대 사진이 없습니다';
    };
    return `<div class="stack">
      ${teamSwitch()}
      <div class="page-head"><div><h1>농장 사진</h1><p>${esc(z.id)} 구역 촬영폰(${esc(z.deviceId)})이 매일 07:00 · 12:00 · 16:30 자동으로 찍어 올립니다 · 심은 날부터 ${ph.length}장</p></div></div>
      ${marks.length > 1 ? `<section class="card"><div class="card__head"><h3>얼마나 자랐을까</h3><span class="small muted">심은 날 → 오늘<span class="only-m"> · 옆으로 넘겨 보기 ›</span></span></div>
        <div class="grow-strip">${marks.map((p, i) => `<figure style="margin:0">${photoBox(p)}<figcaption class="small grow-cap"><b>${i === 0 ? '심은 날' : i === marks.length - 1 ? '최근' : 'D+' + dayDiff(z.plantedAt, p.at)}</b><span class="muted">${fmt(p.at, false)}</span><span class="grow-cap__stage">${stageLabel(p.stage)} · ${Math.round(p.stage * 100)}%</span></figcaption></figure>`).join('')}</div></section>` : ''}
      <div class="chipbar">${[['all', '전체'], ['am', '아침 07:00'], ['noon', '낮 12:00'], ['pm', '저녁 16:30']].map(([k, n]) => `<a class="chip ${filt === k ? 'is-active' : ''}" href="#/c/photos${qs({ f: k === 'all' ? '' : k, more: q.more })}" style="text-decoration:none">${n}</a>`).join('')}</div>
      <div class="days">${days.map(([dayT, arr]) => `<section class="day"><h3 class="day__head">${esc(fmt(new Date(dayT).toISOString(), false))} <span class="muted small">${arr.length}장 · D+${dayDiff(z.plantedAt, dayT)}</span></h3>
        ${arr.length ? `<div class="photo-grid day-grid ${arr.length > 3 ? 'is-scroll' : ''}">${arr.map((p) => `<figure>${photoBox(p)}<figcaption><span>${pad(new Date(p.at).getHours())}:${pad(new Date(p.at).getMinutes())}</span><span>${p.source === 'auto' ? '자동' : '지금 촬영'}</span></figcaption></figure>`).join('')}</div>`
        : `<div class="gap-note">${ico('camera', 15)} ${gapNote(dayT)}</div>`}</section>`).join('')}</div>
      ${showDays < totalDays ? `<a class="btn btn--ghost btn--block" href="#/c/photos${qs({ f: filt === 'all' ? '' : filt, more: 1 })}">이전 사진 더 보기 (심은 날까지 ${totalDays - showDays}일 더)</a>` : ''}
    </div>`;
  };

  C.journal = (q) => {
    const t = myTeam();
    if (q.zone && !canOpen(t, q.zone)) return denied(q.zone);
    const z = zoneById(t.zoneId);
    if (!z) return C.home(q);
    const items = S.journal.filter((j) => j.zoneId === z.id || !j.zoneId).sort((a, b) => b.at.localeCompare(a.at));
    return `<div class="stack">
      ${teamSwitch()}
      <div class="page-head"><div><h1>성장일지</h1><p>${esc(z.id)} 구역 · ${fmt(z.plantedAt, false)} 정식부터 운영자의 관리 기록과 우리 팀 메모가 함께 쌓입니다</p></div></div>
      <div class="c-split c-split--side">
      <form class="card stack" data-form="memo" style="gap:10px;align-self:start">
        <div class="field"><label for="m-title">우리 팀 메모 남기기</label><input id="m-title" name="title" type="text" maxlength="40" placeholder="예) 주말에 아이와 물 주기" required></div>
        <div class="field"><textarea name="body" maxlength="300" placeholder="오늘 본 것, 궁금한 점을 적어 두세요. 운영자도 함께 봅니다." required></textarea></div>
        <div class="row"><span class="small muted">우리 팀과 운영자만 볼 수 있습니다</span><span class="spacer"></span><button class="btn" type="submit">저장</button></div>
      </form>
      <section class="card">
        ${items.length ? `<ul class="timeline">${items.map((j) => `<li><span class="tl-dot ${!j.zoneId ? 'is-all' : j.author === 'customer' ? 'is-customer' : ''}"></span><div>
          <div class="row"><h4>${esc(j.title)}</h4>${!j.zoneId ? badge('농장 공지', 'info') : j.author === 'customer' ? badge('우리 팀', 'earth') : badge('운영자', 'ok')}</div>
          <p>${esc(j.body)}</p><span class="meta">${fmt(j.at)}${j.zoneId ? ` · D+${dayDiff(z.plantedAt, j.at)}` : ''}</span></div></li>`).join('')}</ul>` : empty('아직 일지가 없습니다', '첫 메모를 남겨 보세요', 'book')}
      </section>
      </div>
    </div>`;
  };

  C.harvest = (q) => {
    const t = myTeam();
    if (q.zone && !canOpen(t, q.zone)) return denied(q.zone);
    const z = zoneById(t.zoneId);
    if (!z) return C.home(q);
    const mine = S.harvests.filter((h) => h.zoneId === z.id && h.teamId === t.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const st = stageOf(z);
    return `<div class="stack">
      ${teamSwitch()}
      <div class="page-head"><div><h1>수확 요청</h1><p>${esc(z.id)} 구역 · ${esc(CROPS[z.crop].name)} · 현재 ${stageLabel(st)}</p></div></div>
      ${st < 0.6 ? `<div class="callout callout--warn">아직 수확 전 단계입니다. 요청은 받을 수 있지만, 운영자가 작물 상태를 보고 날짜를 조정할 수 있어요.</div>` : ''}
      <div class="c-split">
      <form class="card stack" data-form="harvest" style="gap:14px;align-self:start">
        <h3>새 수확 요청</h3>
        <div class="field"><label for="h-date">희망 날짜</label><input id="h-date" name="date" type="date" min="${ymdAhead(HV_LEAD)}" value="${nextOk('현장 수령')}" required><span class="hint">받는 날 ${HV_LEAD}일 전까지 · 현장 수령 토·일 / 택배 화·목 발송 (오늘 요청하면 ${fmtDay(ymdAhead(HV_LEAD))}부터)</span></div>
        <div class="field"><span class="label">받는 방법</span><div class="choices">
          <label class="choice"><input type="radio" name="method" value="현장 수령" checked><span>농장에서 직접 수확</span></label>
          <label class="choice"><input type="radio" name="method" value="택배"><span>택배로 받기</span></label></div></div>
        <div class="field"><span class="label">방문 시간 (직접 수확 시)</span><div class="choices">
          <label class="choice"><input type="radio" name="slot" value="오전 10~12시" checked><span>오전 10~12시</span></label>
          <label class="choice"><input type="radio" name="slot" value="오후 2~4시"><span>오후 2~4시</span></label></div></div>
        <div class="field"><label for="h-items">수확할 양</label><input id="h-items" name="items" type="text" maxlength="40" value="익은 것 위주로 한 봉지" required></div>
        <div class="field"><label for="h-note">운영자에게 한마디 (선택)</label><input id="h-note" name="note" type="text" maxlength="60" placeholder="예) 아이와 같이 따고 싶어요"></div>
        <button class="btn btn--block" type="submit">${ico('basket', 16)} 수확 요청 보내기</button>
      </form>
      <section class="card">
        <div class="card__head"><h3>우리 팀 요청 현황</h3><span class="small muted">${mine.length}건</span></div>
        ${mine.length ? `<div class="stack" style="gap:10px">${mine.map((h) => `<div class="card card--flat" style="padding:12px">
          <div class="row"><b>${fmtDay(h.date)}</b><span class="small muted">${h.method === '택배' ? '택배' : esc(h.slot)}</span><span class="spacer"></span>${badge(HV[h.status].t, HV[h.status].c)}</div>
          <p class="small" style="margin-top:4px">${esc(h.items)}</p>
          ${h.note && h.status === 'rejected' ? `<p class="small" style="margin-top:4px;color:var(--c-danger)">운영자: ${esc(h.note)}</p>` : h.note ? `<p class="small muted" style="margin-top:4px">메모: ${esc(h.note)}</p>` : ''}
          ${h.reply ? `<p class="small" style="margin-top:4px;color:var(--c-info)">운영자: ${esc(h.reply)}</p>` : ''}
          ${h.status === 'requested' ? `<div class="row" style="margin-top:8px;justify-content:flex-end"><button class="btn btn--danger btn--sm" data-action="hv-cancel" data-id="${h.id}">요청 취소</button></div>` : ''}
        </div>`).join('')}</div>` : empty('아직 요청이 없습니다', '첫 수확을 요청해 보세요', 'basket')}
      </section>
      </div>
    </div>`;
  };

  // ---------- 운영자 화면 ----------
  const A = {};
  function zoneMap(opts = {}) {
    const rows = ['A', 'B', 'C', 'D'];
    const pendingZones = new Set(S.harvests.filter((h) => h.status === 'requested').map((h) => h.zoneId));
    let html = '<div class="zonemap">';
    // 동마다 한 묶음: 동 이름은 그 동의 첫 줄 위 제목 (휴대폰에서 10칸이 5칸×2줄로 꺾여도 이름이 줄 사이에 끼지 않음)
    rows.forEach((r) => {
      html += `<div class="zrow"><div class="zrow__label">${r}동</div><div class="zrow__cells">`;
      S.zones.filter((z) => z.row === r).forEach((z) => {
        const t = teamById(z.teamId);
        const dev = devById(z.deviceId);
        let cls = '';
        if (opts.allowed) cls = z.id === opts.allowed ? 'is-allowed' : 'is-blocked';
        else if (!t) cls = 'is-vacant';
        else if (dev.status === 'offline') cls = 'is-offline';
        else if (pendingZones.has(z.id)) cls = 'is-harvest';
        const href = opts.allowed ? `#/a/access?team=${esc(opts.teamId)}&try=${z.id}` : `#/a/zone/${z.id}`;
        html += `<a class="zone-cell ${cls}" href="${href}" title="${z.id} ${t ? esc(t.name) : '공석'}"><b>${z.id.slice(2)}</b><span>${t ? esc(t.name.slice(0, 3)) : '공석'}</span></a>`;
      });
      html += '</div></div>';
    });
    html += '</div>';
    if (!opts.allowed) html += `<div class="legend"><span><i style="background:var(--c-primary-50)"></i>운영 중</span><span><i style="background:var(--c-warn-50)"></i>수확 요청 대기</span><span><i style="background:var(--c-danger-50)"></i>촬영폰 끊김</span><span><i style="background:#f3f0e7"></i>공석</span></div>`;
    else html += `<div class="legend"><span><i style="background:var(--c-primary)"></i>열람 가능</span><span><i style="background:#efede6"></i>차단</span></div>`;
    return html;
  }

  A.dash = () => {
    const assigned = S.zones.filter((z) => z.teamId).length;
    const all = everyPhoto();
    const todayP = all.filter((p) => sameDay(p.at, today()));
    // 촬영 수와 고객 게시 수를 나눠 센다 — 공석 구역 촬영분·숨긴 사진은 고객에게 게시되지 않는다 (권한 검수표와 같은 기준)
    const todayVacant = todayP.filter((p) => !zoneById(p.zoneId).teamId).length;
    const todayHidden = todayP.filter((p) => p.hidden && zoneById(p.zoneId).teamId).length;
    const todayPosted = todayP.filter((p) => !p.hidden && zoneById(p.zoneId).teamId);
    const okDev = S.devices.filter((d) => d.status !== 'offline').length;
    const pending = S.harvests.filter((h) => h.status === 'requested');
    const alerts = [];
    S.devices.filter((d) => d.status === 'offline').forEach((d) => { const ls = lastShot(d); alerts.push(['danger', `${d.id} ${d.name} 연결 끊김 — ${ls ? rel(ls) : '-'} 마지막 촬영. ${d.zones.join(', ')} 고객 화면에 새 사진이 없습니다.`, '#/a/devices']); });
    S.devices.filter((d) => d.status === 'low').forEach((d) => alerts.push(['warn', `${d.id} 배터리 ${d.battery}% — 충전기 연결을 확인해 주세요.`, '#/a/devices']));
    if (pending.length) alerts.push(['warn', `처리 대기 수확 요청 ${pending.length}건 — 가장 빠른 희망일 ${fmtDay(pending.map((h) => h.date).sort()[0])}`, '#/a/harvest']);
    S.zones.filter((z) => !z.teamId).forEach((z) => alerts.push(['info', `${z.id} 구역 공석 — 신규 팀 배정 가능`, `#/a/zone/${z.id}`]));
    const recent = all.slice(0, 10);
    return `<div class="stack">
      <div class="page-head"><div><h1>운영 현황</h1><p>${fmt(today(), false)} 기준</p></div></div>
      <div class="grid-4">
        <a class="card kpi" href="#/a/zones" style="text-decoration:none;color:inherit"><span class="kpi__label">배정된 구역</span><span class="kpi__value">${assigned}<span class="muted" style="font-size:15px"> / ${S.zones.length}</span></span><span class="kpi__sub">고객 ${S.teams.filter((t) => t.zoneId).length}팀</span></a>
        <a class="card kpi" href="#/a/devices" style="text-decoration:none;color:inherit"><span class="kpi__label">오늘 고객 게시 사진</span><span class="kpi__value">${todayPosted.length}장<span class="muted" style="font-size:15px"> / 촬영 ${todayP.length}장</span></span><span class="kpi__sub">${todayVacant ? `공석 ${todayVacant}장` : ''}${todayVacant && todayHidden ? ' · ' : ''}${todayHidden ? `숨김 ${todayHidden}장` : ''}${todayVacant || todayHidden ? ' 게시 안 함' : '촬영분 모두 게시'}</span></a>
        <a class="card kpi" href="#/a/devices" style="text-decoration:none;color:inherit"><span class="kpi__label">촬영폰 연결</span><span class="kpi__value">${okDev}<span class="muted" style="font-size:15px"> / ${S.devices.length}</span></span><span class="kpi__sub">${S.devices.length - okDev ? `${S.devices.length - okDev}대 확인 필요` : '모두 정상'}</span></a>
        <a class="card kpi" href="#/a/harvest" style="text-decoration:none;color:inherit"><span class="kpi__label">처리 대기 수확 요청</span><span class="kpi__value">${pending.length}건</span><span class="kpi__sub">일정 확정 ${S.harvests.filter((h) => h.status === 'confirmed').length}건</span></a>
      </div>
      <div class="grid-2">
        <section class="card"><div class="card__head"><h3>확인할 일</h3><span class="small muted">${alerts.length}건</span></div>
          ${alerts.length ? `<div class="stack" style="gap:8px">${alerts.map(([c, m, h]) => `<a class="callout ${c === 'info' ? '' : 'callout--' + c}" href="${h}" style="text-decoration:none;display:block">${esc(m)}</a>`).join('')}</div>` : empty('지금 확인할 일이 없습니다', '모든 구역이 정상입니다')}
        </section>
        <section class="card"><div class="card__head"><h3>구역 지도</h3><a href="#/a/zones">구역 관리 ›</a></div>${zoneMap()}</section>
      </div>
      <section class="card"><div class="card__head"><h3>방금 올라온 사진</h3><span class="small muted">촬영폰 → 구역 자동 분류</span></div>
        <div class="strip">${recent.map((p) => { const t = teamById(zoneById(p.zoneId).teamId); return `<figure style="margin:0">${photoBox(p)}<figcaption class="small muted" style="padding-top:4px">${p.zoneId} · ${pad(new Date(p.at).getHours())}:${pad(new Date(p.at).getMinutes())} · ${p.hidden ? '숨김 · 게시 안 함' : t ? esc(t.name.split(' ')[0]) : '공석 · 게시 안 함'}</figcaption></figure>`; }).join('')}</div>
      </section>
    </div>`;
  };

  A.zones = (parts, q) => {
    const f = q.f || 'all';
    const pendingZones = new Set(S.harvests.filter((h) => h.status === 'requested').map((h) => h.zoneId));
    const list = S.zones.filter((z) => f === 'all' || (f === 'vacant' ? !z.teamId : f === 'harvest' ? pendingZones.has(z.id) : f === 'offline' ? devById(z.deviceId).status === 'offline' : true));
    return `<div class="stack">
      <div class="page-head"><div><h1>구역 관리</h1><p>40개 구역의 작물·담당 팀·촬영폰을 한곳에서 봅니다. 칸을 누르면 상세로 이동합니다.</p></div></div>
      <section class="card">${zoneMap()}</section>
      <section class="card">
        <div class="chipbar">${[['all', '전체'], ['harvest', '수확 요청 대기'], ['offline', '촬영폰 끊김'], ['vacant', '공석']].map(([k, n]) => `<a class="chip ${f === k ? 'is-active' : ''}" style="text-decoration:none" href="#/a/zones${k === 'all' ? '' : '?f=' + k}">${n}</a>`).join('')}</div>
        ${list.length ? `<div class="table-wrap"><table class="tbl responsive"><thead><tr><th>구역</th><th>작물</th><th>담당 팀</th><th>생육</th><th>촬영폰</th><th>최근 사진</th><th></th></tr></thead><tbody>
        ${list.map((z) => { const t = teamById(z.teamId); const d = devById(z.deviceId); const lp = allPhotos(z.id)[0]; const st = stageOf(z); return `<tr>
          <td data-label="구역"><b>${z.id}</b></td><td data-label="작물">${t && z.plantedAt ? esc(CROPS[z.crop].name) : '<span class="muted">-</span>'}</td>
          <td data-label="담당 팀">${t ? esc(t.name) : badge('공석')}</td>
          <td data-label="생육">${t && z.plantedAt ? `${stageLabel(st)} <span class="muted small">${Math.round(st * 100)}%</span>` : '<span class="muted">-</span>'}</td>
          <td data-label="촬영폰">${d.id} ${d.status !== 'online' ? badge(DEV[d.status].t, DEV[d.status].c) : ''}</td>
          <td data-label="최근 사진">${!t ? `${badge('게시 안 함')} <span class="muted small">공석</span>` : lp ? rel(lp.at) : '-'}</td>
          <td class="actions"><a class="btn btn--ghost btn--sm" href="#/a/zone/${z.id}">상세</a></td></tr>`; }).join('')}
        </tbody></table></div>` : empty('조건에 맞는 구역이 없습니다', '다른 필터를 골라 보세요', 'grid')}
      </section>
    </div>`;
  };

  A.zone = (parts, q) => {
    const z = zoneById(parts[2]);
    if (!z) return `<div class="card">${empty('구역을 찾을 수 없습니다', '구역 관리에서 다시 골라 주세요', 'grid')}</div>`;
    const t = teamById(z.teamId);
    const ph = allPhotos(z.id);
    const logs = S.journal.filter((j) => j.zoneId === z.id).sort((a, b) => b.at.localeCompare(a.at));
    const hvs = S.harvests.filter((h) => h.zoneId === z.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const freeTeams = S.teams.filter((x) => !x.zoneId || x.id === z.teamId);
    const st = stageOf(z);
    const crop = CROPS[z.crop];
    const expect = z.plantedAt ? new Date(new Date(z.plantedAt).getTime() + crop.days * 0.8 * DAY) : null;
    const phShow = q.more ? ph : ph.slice(0, 12);
    const hvBtns = (h) => h.status === 'requested' ? `<button class="btn btn--sm" data-action="hv-confirm" data-id="${h.id}">일정 확정</button><button class="btn btn--danger btn--sm" data-action="hv-reject" data-id="${h.id}">다음 기회로 안내</button>`
      : h.status === 'confirmed' ? `<button class="btn btn--sm" data-action="hv-done" data-id="${h.id}">수확 완료</button>` : '';
    return `<div class="stack">
      <div class="page-head"><div><a href="#/a/zones" class="small" style="text-decoration:none">‹ 구역 관리</a><h1 style="margin-top:4px">${z.id} 구역 <span class="muted" style="font-size:16px;font-weight:500">${z.plantedAt ? esc(crop.name) + ' · ' + fmt(z.plantedAt, false) + ' 심음 · D+' + daysSince(z.plantedAt) : '휴경(공석)'} · ${esc(z.area)}</span></h1></div>
        <a class="btn btn--ghost" href="#/c/home?role=customer${t ? '&team=' + t.id : ''}">${ico('home', 16)} 이 팀 화면으로 보기</a></div>
      <div class="grid-2">
        <form class="card stack" data-form="zone" data-id="${z.id}" style="gap:12px">
          <h3>구역 정보</h3>
          <div class="field"><label for="z-team">담당 팀</label><select id="z-team" name="teamId"><option value="">공석으로 두기</option>${freeTeams.map((x) => `<option value="${x.id}" ${x.id === z.teamId ? 'selected' : ''}>${esc(x.name)}${x.zoneId ? '' : ' (미배정)'}</option>`).join('')}</select><span class="hint">한 구역에는 한 팀만 배정됩니다. 배정된 팀만 이 구역 사진·일지를 볼 수 있습니다.</span></div>
          <div class="grid-2" style="grid-template-columns:1fr 1fr;gap:10px">
            <div class="field"><label for="z-crop">작물</label><select id="z-crop" name="crop">${Object.entries(CROPS).map(([k, c]) => `<option value="${k}" ${k === z.crop ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
            <div class="field"><label for="z-plant">심은 날</label><input id="z-plant" type="date" name="plantedAt" value="${z.plantedAt ? ymdOf(new Date(z.plantedAt)) : ''}"></div>
          </div>
          <div class="field"><label for="z-dev">촬영폰</label><select id="z-dev" name="deviceId">${S.devices.map((d) => `<option value="${d.id}" ${d.id === z.deviceId ? 'selected' : ''}>${d.id} · ${esc(d.name)}</option>`).join('')}</select></div>
          <div class="row"><span class="spacer"></span><button class="btn" type="submit">저장</button></div>
        </form>
        <form class="card stack" data-form="log" data-zone="${z.id}" style="gap:10px">
          <h3>성장일지 쓰기</h3>
          <div class="field"><label for="l-title">제목</label><input id="l-title" name="title" type="text" maxlength="40" placeholder="예) 웃거름 주기" required></div>
          <div class="field"><label for="l-body">내용</label><textarea id="l-body" name="body" maxlength="300" placeholder="오늘 한 관리, 고객이 알면 좋은 점" required></textarea></div>
          <div class="row"><span class="small muted">${t ? esc(t.name) + ' 고객 화면에 바로 보입니다' : '공석 구역 — 배정 후 보입니다'}</span><span class="spacer"></span><button class="btn" type="submit">일지 올리기</button></div>
        </form>
      </div>
      <section class="card"><div class="card__head"><h3>사진 ${ph.length}장 <span class="small muted" style="font-weight:400">하루 3번 · ${ph.filter((p) => p.hidden).length}장 숨김</span></h3><span class="small muted">흐리거나 잘못 찍힌 사진은 숨기면 고객 화면에서 빠집니다</span></div>
        ${ph.length ? `<div class="photo-grid">${phShow.map((p) => `<figure>${photoBox(p)}
          <figcaption><span>${fmt(p.at).replace(/^\d+월 /, '')}</span><button class="btn btn--ghost btn--sm" style="padding:1px 8px" data-action="toggle-photo" data-id="${p.id}">${p.hidden ? '다시 보이기' : '숨기기'}</button></figcaption></figure>`).join('')}</div>
          ${phShow.length < ph.length ? `<a class="btn btn--ghost btn--block" style="margin-top:10px" href="#/a/zone/${z.id}?more=1">사진 전체 보기 (${ph.length - phShow.length}장 더)</a>` : ''}` : empty('사진이 없습니다', '촬영폰 관리에서 촬영을 실행해 보세요', 'camera')}
      </section>
      <div class="grid-2">
        <section class="card"><div class="card__head"><h3>이 구역 일지</h3><span class="small muted">${logs.length}건</span></div>
          ${logs.length ? `<ul class="timeline">${logs.map((j) => `<li><span class="tl-dot ${j.author === 'customer' ? 'is-customer' : ''}"></span><div><div class="row"><h4>${esc(j.title)}</h4>${j.author === 'customer' ? badge('고객 메모', 'earth') : ''}</div><p>${esc(j.body)}</p><span class="meta">${fmt(j.at)}${z.plantedAt ? ' · D+' + dayDiff(z.plantedAt, j.at) : ''}</span></div></li>`).join('')}</ul>` : empty('아직 일지가 없습니다', '위에서 첫 일지를 써 보세요', 'book')}
        </section>
        <section class="card stack" style="gap:12px;align-content:start"><div class="card__head" style="margin:0"><h3>수확 요청 · 이력</h3><a href="#/a/harvest">처리 화면 ›</a></div>
          ${z.plantedAt ? `<div class="hv-summary">
            <div><span class="kpi__label">생육</span><b>${stageLabel(st)} ${Math.round(st * 100)}%</b></div>
            <div><span class="kpi__label">수확 예상</span><b>${expect < new Date() ? '지금 가능' : fmt(expect.toISOString(), false)}</b></div>
            <div><span class="kpi__label">진행 중</span><b>${hvs.filter((h) => ['requested', 'confirmed'].includes(h.status)).length}건</b></div>
            <div><span class="kpi__label">지금까지 수확</span><b>${hvs.filter((h) => h.status === 'done').length}회</b></div>
          </div><div class="progress"><i style="width:${Math.round(st * 100)}%"></i></div>` : ''}
          ${hvs.length ? `<div class="stack" style="gap:8px">${hvs.map((h) => `<div class="hv-item">
            <div class="row"><b>${fmtDay(h.date)}</b><span class="small muted">${h.method === '택배' ? '택배' : esc(h.method + ' · ' + h.slot)}</span><span class="spacer"></span>${badge(HV[h.status].t, HV[h.status].c)}</div>
            <p class="small" style="margin-top:2px">${esc(h.items)} <span class="muted">· ${fmt(h.createdAt, false)} 접수</span></p>
            ${h.reply || h.note ? `<p class="small muted" style="margin-top:2px">${h.reply ? '안내: ' + esc(h.reply) : (h.status === 'rejected' ? '안내: ' : '고객 메모: ') + esc(h.note)}</p>` : ''}
            ${hvBtns(h) ? `<div class="row" style="justify-content:flex-end;margin-top:6px">${hvBtns(h)}</div>` : ''}</div>`).join('')}</div>` : empty('요청이 없습니다', t ? '고객이 수확 요청을 보내면 여기에서 바로 처리합니다' : '공석 구역입니다', 'basket')}
          <p class="small muted">현장 수령 토·일 · 택배 화·목 발송 · 받는 날 ${HV_LEAD}일 전까지 접수</p>
        </section>
      </div>
    </div>`;
  };

  A.teams = (parts, q) => {
    const kw = (q.q || '').trim();
    const list = S.teams.filter((t) => !kw || t.name.includes(kw) || (t.zoneId || '').includes(kw.toUpperCase()));
    return `<div class="stack">
      <div class="page-head"><div><h1>고객(팀) 관리</h1><p>참여 팀 ${S.teams.length}팀 · 구역 미배정 ${S.teams.filter((t) => !t.zoneId).length}팀</p></div>
        <button class="btn" data-action="team-new">${ico('plus', 16)} 팀 추가</button></div>
      <section class="card">
        <form data-form="team-search" class="row" style="margin-bottom:12px"><input type="text" name="q" value="${esc(kw)}" placeholder="팀 이름 또는 구역(A-01)으로 찾기" style="max-width:320px"><button class="btn btn--ghost" type="submit">찾기</button>${kw ? '<a class="btn btn--ghost" href="#/a/teams">초기화</a>' : ''}</form>
        ${list.length ? `<div class="table-wrap"><table class="tbl responsive"><thead><tr><th>팀</th><th>인원</th><th>구역</th><th>회원 유형</th><th>참여 시작</th><th>메모</th><th></th></tr></thead><tbody>
        ${list.map((t) => `<tr><td data-label="팀"><b>${esc(t.name)}</b></td><td data-label="인원">${t.members}명</td>
          <td data-label="구역">${t.zoneId ? `<a href="#/a/zone/${t.zoneId}">${t.zoneId}</a>` : badge('미배정', 'warn')}</td>
          <td data-label="회원 유형">${badge(t.plan, t.plan === '연간 회원' ? 'earth' : '')}</td>
          <td data-label="참여 시작">${fmt(t.joinedAt, false)}</td><td data-label="메모" class="small muted">${esc(t.memo) || '-'}</td>
          <td class="actions"><button class="btn btn--ghost btn--sm" data-action="team-edit" data-id="${t.id}">수정</button></td></tr>`).join('')}
        </tbody></table></div>` : empty('찾는 팀이 없습니다', '다른 이름으로 찾아보세요', 'users')}
      </section>
    </div>`;
  };
  function teamModal(t) {
    const isNew = !t;
    t = t || { name: '', members: 2, plan: '시즌 회원', zoneId: '', memo: '' };
    const zones = S.zones.filter((z) => !z.teamId || z.id === t.zoneId);
    openModal(`<form class="stack" data-form="team" data-id="${isNew ? '' : t.id}" style="gap:12px">
      <h3>${isNew ? '새 팀 추가' : '팀 정보 수정'}</h3>
      <div class="field"><label for="t-name">팀 이름</label><input id="t-name" name="name" type="text" maxlength="20" value="${esc(t.name)}" placeholder="예) 김하늘 가족" required></div>
      <div class="grid-2" style="grid-template-columns:1fr 1fr;gap:10px">
        <div class="field"><label for="t-mem">인원</label><input id="t-mem" name="members" type="number" min="1" max="10" value="${t.members}"></div>
        <div class="field"><label for="t-plan">회원 유형</label><select id="t-plan" name="plan">${['시즌 회원', '연간 회원'].map((p) => `<option ${p === t.plan ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label for="t-zone">재배 구역</label><select id="t-zone" name="zoneId"><option value="">나중에 배정</option>${zones.map((z) => `<option value="${z.id}" ${z.id === t.zoneId ? 'selected' : ''}>${z.id} · ${CROPS[z.crop].name}${z.teamId ? '' : ' (공석)'}</option>`).join('')}</select><span class="hint">공석 구역만 고를 수 있습니다</span></div>
      <div class="field"><label for="t-memo">운영 메모</label><input id="t-memo" name="memo" type="text" maxlength="40" value="${esc(t.memo)}"></div>
      <div class="modal__foot"><button type="button" class="btn btn--ghost" data-action="close">취소</button><button class="btn" type="submit">저장</button></div>
    </form>`);
  }

  A.devices = () => {
    const recent = everyPhoto().slice(0, 8);
    return `<div class="stack">
      <div class="page-head"><div><h1>촬영폰 관리</h1><p>구역마다 설치한 스마트폰이 정해진 시각에 찍어 올리고, 사진은 구역별로 자동 분류돼 해당 팀 화면에 게시됩니다</p></div></div>
      <section class="card"><div class="pipe">
        <div class="is-on"><b>① 촬영</b>설치된 폰이 07:00·12:00·16:30 자동 촬영</div>
        <div class="is-on"><b>② 업로드</b>폰 → 서버 전송, 실패 시 재전송</div>
        <div class="is-on"><b>③ 구역 분류</b>폰 ID ↔ 구역 매핑으로 자동 분류</div>
        <div class="is-on"><b>④ 고객 게시</b>그 구역 팀 화면에만 표시</div>
      </div><p class="small muted" style="margin-top:10px">시안에서는 [지금 촬영]이 ①~④를 한 번에 흉내 냅니다. 누른 뒤 고객 화면에서 바로 확인해 보세요.</p></section>
      <div class="grid-2">${S.devices.map((d) => { const st = DEV[d.status]; return `<section class="card">
        <div class="card__head"><div class="row">${ico('phone')}<b>${d.id}</b><span class="small muted">${esc(d.name)}</span></div>${badge(st.t, st.c)}</div>
        <div class="grid-3" style="grid-template-columns:repeat(3,1fr);gap:8px">
          <div class="kpi"><span class="kpi__label">배터리</span><span class="kpi__value" style="font-size:18px;color:${d.battery < 30 ? 'var(--c-warn)' : 'inherit'}">${d.battery}%</span></div>
          <div class="kpi"><span class="kpi__label">마지막 촬영</span><span class="kpi__value" style="font-size:15px;padding-top:3px">${lastShot(d) ? rel(lastShot(d)) : '-'}</span></div>
          <div class="kpi"><span class="kpi__label">담당 구역</span><span class="kpi__value" style="font-size:15px;padding-top:3px">${d.zones.length}곳</span></div>
        </div>
        <p class="small muted" style="margin:10px 0">${d.zones.join(' · ')} · 촬영 ${d.schedule.join(', ')}</p>
        <div class="row">
          ${d.status === 'offline' ? `<button class="btn btn--ghost btn--sm" data-action="dev-reconnect" data-id="${d.id}">재연결 확인</button>` : ''}
          ${d.status === 'low' ? `<button class="btn btn--ghost btn--sm" data-action="dev-charge" data-id="${d.id}">충전 완료 표시</button>` : ''}
          <span class="spacer"></span>
          <button class="btn btn--sm" data-action="dev-shot" data-id="${d.id}" ${d.status === 'offline' ? 'disabled title="연결이 끊긴 폰은 촬영할 수 없습니다"' : ''}>${ico('camera', 15)} 지금 촬영</button>
        </div></section>`; }).join('')}</div>
      <section class="card"><div class="card__head"><h3>최근 업로드 기록</h3></div>
        <div class="table-wrap"><table class="tbl responsive"><thead><tr><th>시각</th><th>촬영폰</th><th>분류된 구역</th><th>게시 대상</th><th>상태</th></tr></thead><tbody>
        ${recent.map((p) => { const z = zoneById(p.zoneId); const t = teamById(z.teamId); return `<tr><td data-label="시각">${fmt(p.at)}</td><td data-label="촬영폰">${p.deviceId}</td><td data-label="구역"><a href="#/a/zone/${p.zoneId}">${p.zoneId}</a></td><td data-label="게시 대상">${t ? esc(t.name) : '공석(게시 안 함)'}</td><td data-label="상태">${p.hidden ? badge('숨긴 사진', 'danger') : t ? badge('게시됨', 'ok') : badge('게시 안 함')}</td></tr>`; }).join('')}
        </tbody></table></div></section>
    </div>`;
  };

  A.content = (parts, q) => {
    const f = q.f || 'all';
    const list = S.journal.filter((j) => f === 'all' || (f === 'notice' ? !j.zoneId : f === 'customer' ? j.author === 'customer' : j.zoneId && j.author === 'admin')).sort((a, b) => b.at.localeCompare(a.at));
    return `<div class="stack">
      <div class="page-head"><div><h1>성장일지·공지</h1><p>전체 공지는 모든 팀에, 구역 일지는 그 구역 팀에게만 보입니다</p></div></div>
      <form class="card stack" data-form="post" style="gap:12px">
        <h3>새 글 쓰기</h3>
        <div class="field"><label for="p-target">누구에게</label><select id="p-target" name="zoneId"><option value="">전체 공지 (모든 팀)</option>${S.zones.filter((z) => z.teamId).map((z) => `<option value="${z.id}">${z.id} 구역 · ${esc(teamById(z.teamId).name)}</option>`).join('')}</select></div>
        <div class="field"><label for="p-title">제목</label><input id="p-title" name="title" type="text" maxlength="40" required placeholder="예) 이번 주말 수확 체험 안내"></div>
        <div class="field"><label for="p-body">내용</label><textarea id="p-body" name="body" maxlength="400" required placeholder="고객이 읽기 쉬운 말로 적어 주세요"></textarea></div>
        <div class="row"><span class="spacer"></span><button class="btn" type="submit">올리기</button></div>
      </form>
      <section class="card">
        <div class="chipbar">${[['all', '전체'], ['notice', '전체 공지'], ['zone', '구역 일지'], ['customer', '고객 메모']].map(([k, n]) => `<a class="chip ${f === k ? 'is-active' : ''}" style="text-decoration:none" href="#/a/content${k === 'all' ? '' : '?f=' + k}">${n}</a>`).join('')}</div>
        ${list.length ? `<div class="table-wrap"><table class="tbl responsive"><thead><tr><th>대상</th><th>제목</th><th>쓴 사람</th><th>작성</th><th></th></tr></thead><tbody>
        ${list.map((j) => `<tr><td data-label="대상">${j.zoneId ? `<a href="#/a/zone/${j.zoneId}">${j.zoneId}</a>` : badge('전체 공지', 'info')}</td>
          <td data-label="제목"><b>${esc(j.title)}</b><div class="small muted">${esc(j.body.slice(0, 50))}${j.body.length > 50 ? '…' : ''}</div></td>
          <td data-label="쓴 사람">${j.author === 'customer' ? badge('고객', 'earth') : '운영자'}</td><td data-label="작성">${rel(j.at)}</td>
          <td class="actions"><button class="btn btn--danger btn--sm" data-action="post-del" data-id="${j.id}">삭제</button></td></tr>`).join('')}
        </tbody></table></div>` : empty('글이 없습니다', '위에서 첫 글을 올려 보세요', 'book')}
      </section>
    </div>`;
  };

  A.harvest = (parts, q) => {
    const f = q.f || 'requested';
    const list = S.harvests.filter((h) => f === 'all' || h.status === f).sort((a, b) => a.date.localeCompare(b.date));
    const cnt = (s) => S.harvests.filter((h) => h.status === s).length;
    return `<div class="stack">
      <div class="page-head"><div><h1>수확 요청 처리</h1><p>확정·완료로 바꾸면 고객 화면 상태가 함께 바뀝니다 · 현장 수령 토·일, 택배 화·목, 받는 날 ${HV_LEAD}일 전까지 접수</p></div></div>
      <section class="card">
        <div class="chipbar">${[['requested', `접수됨 ${cnt('requested')}`], ['confirmed', `일정 확정 ${cnt('confirmed')}`], ['done', `수확 완료 ${cnt('done')}`], ['rejected', `다음 기회로 안내 ${cnt('rejected')}`], ['all', '전체']].map(([k, n]) => `<a class="chip ${f === k ? 'is-active' : ''}" style="text-decoration:none" href="#/a/harvest?f=${k}">${n}</a>`).join('')}</div>
        ${list.length ? `<div class="table-wrap"><table class="tbl responsive"><thead><tr><th>희망일</th><th>구역·팀</th><th>방법</th><th>수확할 양</th><th>메모</th><th>상태</th><th></th></tr></thead><tbody>
        ${list.map((h) => { const t = teamById(h.teamId); return `<tr><td data-label="희망일"><b>${fmtDay(h.date)}</b></td>
          <td data-label="구역·팀"><a href="#/a/zone/${h.zoneId}">${h.zoneId}</a> ${t ? esc(t.name) : ''}</td>
          <td data-label="방법">${esc(h.method)}${h.method === '현장 수령' ? `<div class="small muted">${esc(h.slot)}</div>` : ''}</td>
          <td data-label="수확할 양">${esc(h.items)}</td><td data-label="메모" class="small muted">${esc(h.reply || h.note) || '-'}</td>
          <td data-label="상태">${badge(HV[h.status].t, HV[h.status].c)}</td>
          <td class="actions">${h.status === 'requested' ? `<button class="btn btn--sm" data-action="hv-confirm" data-id="${h.id}">일정 확정</button> <button class="btn btn--danger btn--sm" data-action="hv-reject" data-id="${h.id}">다음 기회로 안내</button>` : h.status === 'confirmed' ? `<button class="btn btn--sm" data-action="hv-done" data-id="${h.id}">수확 완료</button>` : ''}</td></tr>`; }).join('')}
        </tbody></table></div>` : empty('이 상태의 요청이 없습니다', '다른 상태를 골라 보세요', 'basket')}
      </section>
    </div>`;
  };

  // 고객 화면이 실제로 쓰는 것과 같은 규칙으로, 팀마다 받게 되는 데이터를 계산
  function customerView(t) {
    return {
      photos: t.zoneId ? visiblePhotos(t.zoneId) : [],
      journal: S.journal.filter((j) => !j.zoneId || j.zoneId === t.zoneId),
      harvests: S.harvests.filter((h) => h.zoneId === t.zoneId && h.teamId === t.id),
    };
  }
  // 40구역 × 전 팀을 실제 데이터로 점검. 항목별 [통과 여부, 근거]
  function autoAudit() {
    const teams = S.teams.filter((t) => t.zoneId);
    const views = teams.map((t) => [t, customerView(t)]);
    const r = {};
    let allow = 0, block = 0, leakUrl = 0;
    teams.forEach((t) => S.zones.forEach((z) => { const ok = canOpen(t, z.id); if (ok) { allow++; if (z.id !== t.zoneId) leakUrl++; } else block++; }));
    r['x-url'] = [leakUrl === 0, `${teams.length}팀 × ${S.zones.length}구역 = ${(teams.length * S.zones.length).toLocaleString()}조합 · 허용 ${allow} · 차단 ${block.toLocaleString()} · 잘못 열림 ${leakUrl}`];
    const jLeak = views.reduce((n, [t, v]) => n + v.journal.filter((j) => j.zoneId && j.zoneId !== t.zoneId).length, 0);
    const noticeN = S.journal.filter((j) => !j.zoneId).length;
    const noticeMiss = views.filter(([, v]) => v.journal.filter((j) => !j.zoneId).length !== noticeN).length;
    r['x-journal'] = [jLeak === 0 && noticeMiss === 0, `다른 구역 일지 노출 ${jLeak}건 · 전체 공지 ${noticeN}건이 ${teams.length - noticeMiss}/${teams.length}팀에 표시`];
    const hLeak = views.reduce((n, [t, v]) => n + v.harvests.filter((h) => h.teamId !== t.id).length, 0);
    r['x-harvest'] = [hLeak === 0, `수확 요청 ${S.harvests.length}건 중 다른 팀 노출 ${hLeak}건`];
    const hiddenIds = Object.keys(S.hidden);
    const hLeakP = views.reduce((n, [, v]) => n + v.photos.filter((p) => p.hidden).length, 0);
    r['x-hide'] = [hLeakP === 0, `숨긴 사진 ${hiddenIds.length}장 · 고객 화면 노출 ${hLeakP}장`];
    const vac = S.zones.filter((z) => !z.teamId).map((z) => z.id);
    const vLeak = views.reduce((n, [, v]) => n + v.photos.filter((p) => vac.includes(p.zoneId)).length, 0);
    r['x-vacant'] = [vLeak === 0, `공석 ${vac.join(', ') || '없음'} · 고객 노출 ${vLeak}장`];
    S.devices.forEach((d) => {
      const zs = d.zones.filter((zid) => zoneById(zid).teamId);
      const miss = zs.filter((zid) => { const t = teamById(zoneById(zid).teamId); const p = customerView(t).photos[0]; return !p || !sameDay(p.at, today()); });
      r[`dev-${d.id}`] = [!miss.length && d.status !== 'offline', miss.length ? `오늘 사진 없음: ${miss.join(', ')}${d.status === 'offline' ? ' — 촬영폰 연결 끊김' : ''}` : `${zs.length}개 팀 화면에 오늘 사진 표시 확인`];
    });
    return r;
  }
  function runAudit() {
    const r = autoAudit();
    const nowIso = new Date().toISOString();
    let n = 0;
    Object.entries(r).forEach(([k, [ok]]) => { if (ok) { if (!S.checks[k] || S.checks[k].by === 'auto') { S.checks[k] = { at: nowIso, by: 'auto' }; n++; } } else if (S.checks[k] && S.checks[k].by === 'auto') delete S.checks[k]; });
    S.auditAt = nowIso;
    save();
    return [n, Object.values(r).filter(([ok]) => !ok).length];
  }
  function checklist() {
    const audit = autoAudit();
    const items = [
      ['x-url', '다른 구역 주소를 직접 입력해도 차단 화면이 뜸'],
      ['x-journal', '구역 일지는 그 구역 팀에게만, 전체 공지는 모든 팀에게 보임'],
      ['x-harvest', '수확 요청은 요청한 팀과 운영자에게만 보임'],
      ['x-hide', '운영자가 숨긴 사진이 고객 화면에서 빠짐'],
      ['x-vacant', '공석 구역 사진은 어떤 고객에게도 게시되지 않음'],
      ...S.devices.map((d) => [`dev-${d.id}`, `${d.id} 촬영 → ${d.zones[0]}~${d.zones[d.zones.length - 1]} 각 팀 화면에 사진 표시`]),
    ];
    const done = items.filter(([k]) => S.checks[k]).length;
    return `<section class="card"><div class="card__head"><h3>현장 검수표</h3><div class="row"><span class="small muted">${done} / ${items.length} 통과${S.auditAt ? ` · 자동 점검 ${rel(S.auditAt)}` : ''}</span><button class="btn btn--sm" data-action="audit">${ico('lock', 14)} 자동 점검 실행</button></div></div>
      <div class="progress" style="margin-bottom:12px"><i style="width:${Math.round((done / items.length) * 100)}%"></i></div>
      <div class="stack" style="gap:6px">${items.map(([k, t]) => { const c = S.checks[k]; const [ok, why] = audit[k] || [false, '']; return `<label class="check-row ${c ? 'is-on' : ''}">
        <input type="checkbox" data-action="check" data-key="${k}" ${c ? 'checked' : ''}>
        <span class="check-row__body"><span class="small"><b>${esc(t)}</b></span><span class="small ${ok ? 'muted' : ''}" style="${ok ? '' : 'color:var(--c-danger)'}">${ok ? '✓' : '✕'} ${esc(why)}</span></span>
        <span class="check-row__meta">${c ? `${badge(c.by === 'auto' ? '자동 점검 통과' : '현장 확인', c.by === 'auto' ? 'ok' : 'earth')}<span class="small muted">${fmt(c.at).replace(/\(.\) /, '')}</span>` : ok ? badge('확인 전') : badge('조치 필요', 'danger')}</span></label>`; }).join('')}</div>
      <p class="small muted" style="margin-top:10px">발주 완료 기준: “40개 고객 구역의 데이터·권한이 분리된 상태를 현장에서 검수”. [자동 점검 실행]은 모든 팀의 고객 화면 데이터를 실제로 계산해 확인하고, 통과한 항목만 체크합니다. 현장에서 눈으로 본 항목은 직접 체크하면 ‘현장 확인’으로 남습니다.</p></section>`;
  }
  A.access = (parts, q) => {
    const t = teamById(q.team) || myTeam();
    const tryZ = q.try ? zoneById(q.try) : null;
    const v = customerView(t);
    const visible = { photos: v.photos.length, logs: v.journal.length, hv: v.harvests.length };
    const blockedPhotos = everyPhoto().length - allPhotos(t.zoneId).length;
    return `<div class="stack">
      <div class="page-head"><div><h1>권한 분리 검수</h1><p>팀 하나를 골라, 그 팀이 볼 수 있는 것과 없는 것을 확인합니다</p></div></div>
      <div class="grid-2">
        <section class="card stack" style="gap:12px">
          <div class="field"><label for="acc-team">확인할 팀</label><select id="acc-team" data-action="acc-team">${S.teams.filter((x) => x.zoneId).map((x) => `<option value="${x.id}" ${x.id === t.id ? 'selected' : ''}>${esc(x.name)} · ${x.zoneId}</option>`).join('')}</select></div>
          ${zoneMap({ allowed: t.zoneId, teamId: t.id })}
          <p class="small muted">다른 칸을 누르면 그 구역에 접근을 시도합니다.</p>
        </section>
        <section class="card stack" style="gap:12px">
          <h3>${esc(t.name)} 팀이 볼 수 있는 것</h3>
          <div class="grid-3" style="grid-template-columns:repeat(3,1fr)">
            <div class="kpi"><span class="kpi__label">사진</span><span class="kpi__value">${visible.photos}</span></div>
            <div class="kpi"><span class="kpi__label">일지·공지</span><span class="kpi__value">${visible.logs}</span></div>
            <div class="kpi"><span class="kpi__label">수확 요청</span><span class="kpi__value">${visible.hv}</span></div>
          </div>
          <div class="callout">다른 ${S.zones.length - 1}개 구역의 사진 ${blockedPhotos.toLocaleString()}장, 다른 팀 일지 ${S.journal.filter((j) => j.zoneId && j.zoneId !== t.zoneId).length}건·수확 요청 ${S.harvests.length - v.harvests.length}건은 목록에도, 주소로도 열리지 않습니다.</div>
          ${tryZ ? (canOpen(t, tryZ.id)
            ? `<div class="callout" style="background:var(--c-primary-50);border-color:#cddfc3;color:var(--c-primary-600)"><b>${tryZ.id} 접근 허용</b> — 이 팀의 구역입니다.</div>`
            : `<div class="callout callout--danger"><b>${tryZ.id} 접근 차단</b> — ${esc(t.name)} 팀은 ${tryZ.id} 구역 데이터를 받을 수 없습니다. (실서비스: 서버가 403 응답)</div>`) : ''}
          <div class="row"><a class="btn btn--ghost" href="#/c/home?role=customer&team=${t.id}">이 팀 고객 화면 열기</a>
            <a class="btn btn--ghost" href="#/c/photos?role=customer&team=${t.id}&zone=${t.zoneId === 'B-02' ? 'A-01' : 'B-02'}">다른 구역 주소로 열어 보기</a></div>
        </section>
      </div>
      ${checklist()}
    </div>`;
  };

  // ---------- 이벤트 ----------
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    const roleBtn = e.target.closest('#roleTabs button');
    if (roleBtn) { const r = roleBtn.dataset.role; go(r === 'customer' ? '#/c/home' : r === 'admin' ? '#/a/dash' : '#/'); return; }
    if (e.target.id === 'resetBtn') {
      if (confirm('데모 데이터를 처음 상태로 되돌릴까요? 지금까지 바꾼 내용은 사라집니다.')) { S = seedState(); save(); closeModal(); go('#/'); toast('처음 데이터로 되돌렸습니다'); }
      return;
    }
    if (e.target.id === 'modal') { closeModal(); return; }
    if (!el) return;
    const a = el.dataset.action, id = el.dataset.id;
    if (a === 'nav-toggle') { const sd = document.getElementById('sidenav'); const on = sd.classList.toggle('is-open'); el.setAttribute('aria-expanded', String(on)); }
    else if (a === 'close') closeModal();
    else if (a === 'view-photo') { const inModal = el.closest('.modal'); if (!inModal) viewPhoto(id); }
    else if (a === 'photo-nav' && id) viewPhoto(id, viewPhoto._list);
    else if (a === 'toggle-photo') {
      e.stopPropagation();
      const hide = !S.hidden[id];
      if (hide) S.hidden[id] = '운영자 숨김'; else delete S.hidden[id];
      save(); render();
      toast(hide ? '사진을 숨겼습니다 — 고객 화면에서 빠집니다' : '사진을 다시 게시했습니다');
    } else if (a === 'dev-shot') {
      const d = devById(id);
      const nowIso = new Date().toISOString();
      let n = 0;
      d.zones.forEach((zid) => {
        const z = zoneById(zid);
        S.photos.push({ id: `${zid}@x${Date.now().toString(36)}`, zoneId: zid, deviceId: d.id, at: nowIso, source: 'manual' });
        if (z.teamId) n++;
      });
      d.battery = Math.max(5, d.battery - 1);
      save(); render();
      toast(`${d.id} 촬영 완료 — 사진 ${d.zones.length}장 업로드, ${n}개 팀 화면에 게시`);
    } else if (a === 'audit') {
      const [n, fail] = runAudit(); render();
      toast(`자동 점검 완료 — ${n}개 항목 통과 기록${fail ? `, ${fail}개 항목 조치 필요` : ''}`);
    } else if (a === 'dev-reconnect') {
      const d = devById(id); d.status = d.battery < 30 ? 'low' : 'online'; d.backAt = new Date().toISOString(); save(); render(); toast(`${d.id} 연결을 다시 확인했습니다 — 다음 촬영 시각부터 사진이 올라옵니다`);
    } else if (a === 'dev-charge') {
      const d = devById(id); d.battery = 100; d.status = 'online'; save(); render(); toast(`${d.id} 배터리 100%로 표시했습니다`);
    } else if (a === 'hv-cancel') {
      if (!confirm('이 수확 요청을 취소할까요?')) return;
      S.harvests.find((h) => h.id === id).status = 'canceled'; save(); render(); toast('요청을 취소했습니다');
    } else if (a === 'hv-confirm') {
      const h = S.harvests.find((x) => x.id === id);
      openModal(`<form class="stack" data-form="hv-confirm" data-id="${h.id}" style="gap:12px"><h3>${h.zoneId} 수확 일정 확정</h3>
        <div class="field"><label for="c-date">확정 날짜</label><input id="c-date" type="date" name="date" value="${h.date}" required></div>
        <div class="field"><label for="c-reply">고객에게 전할 말</label><input id="c-reply" type="text" name="reply" maxlength="60" value="${h.method === '택배' ? '수확 후 당일 발송합니다' : '농장 입구에서 바구니 받아 가세요'}"></div>
        <div class="modal__foot"><button type="button" class="btn btn--ghost" data-action="close">취소</button><button class="btn" type="submit">확정</button></div></form>`);
    } else if (a === 'hv-reject') {
      const h = S.harvests.find((x) => x.id === id);
      openModal(`<form class="stack" data-form="hv-reject" data-id="${h.id}" style="gap:12px"><h3>${h.zoneId} · 다음 기회로 안내</h3><p class="small muted">이번 요청은 진행하지 않고, 고객에게 다시 요청할 시기를 알려 드립니다.</p>
        <div class="field"><label for="r-note">안내 문구</label><input id="r-note" type="text" name="note" maxlength="60" value="아직 수확 전이라 다음 주로 다시 잡아 주세요" required></div>
        <div class="modal__foot"><button type="button" class="btn btn--ghost" data-action="close">취소</button><button class="btn btn--danger" type="submit">보내기</button></div></form>`);
    } else if (a === 'hv-done') {
      S.harvests.find((h) => h.id === id).status = 'done'; save(); render(); toast('수확 완료로 바꿨습니다');
    } else if (a === 'post-del') {
      if (!confirm('이 글을 삭제할까요? 고객 화면에서도 사라집니다.')) return;
      S.journal = S.journal.filter((j) => j.id !== id); save(); render(); toast('삭제했습니다');
    } else if (a === 'team-new') teamModal(null);
    else if (a === 'team-edit') teamModal(teamById(id));
  });

  document.addEventListener('change', (e) => {
    const a = e.target.dataset.action;
    if (a === 'switch-team') { S.teamId = e.target.value; save(); render(); toast(`${myTeam().name} 팀 화면으로 바꿨습니다`); }
    else if (a === 'acc-team') go(`#/a/access?team=${e.target.value}`);
    else if (a === 'check') {
      const k = e.target.dataset.key;
      if (e.target.checked) S.checks[k] = { at: new Date().toISOString(), by: 'field' }; else delete S.checks[k];
      save(); render(); toast(e.target.checked ? '현장 확인으로 기록했습니다' : '체크를 해제했습니다');
    } else if (e.target.name === 'method' && e.target.closest('form[data-form="harvest"]')) {
      const di = document.getElementById('h-date');
      if (di && hvCheck(e.target.value, di.value)) { di.value = nextOk(e.target.value); toast(`${e.target.value} 가능한 가장 빠른 날(${fmtDay(di.value)})로 바꿨습니다`); }
    }
  });

  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(f).entries());
    const kind = f.dataset.form;
    const nowIso = new Date().toISOString();
    if (kind === 'memo') {
      const t = myTeam();
      S.journal.push({ id: uid('J'), zoneId: t.zoneId, author: 'customer', title: v.title.trim(), body: v.body.trim(), at: nowIso });
      save(); render(); toast('메모를 저장했습니다 — 운영자 화면에도 보입니다');
    } else if (kind === 'harvest') {
      const t = myTeam();
      const bad = hvCheck(v.method, v.date);
      if (bad) { toast(bad); return; }
      S.harvests.push({ id: uid('H'), zoneId: t.zoneId, teamId: t.id, status: 'requested', date: v.date, slot: v.method === '택배' ? '-' : v.slot, method: v.method, items: v.items.trim(), note: (v.note || '').trim(), createdAt: nowIso });
      save(); render(); toast('수확 요청을 보냈습니다 — 운영자가 확인하면 상태가 바뀝니다');
    } else if (kind === 'hv-confirm') {
      const h = S.harvests.find((x) => x.id === f.dataset.id); h.status = 'confirmed'; h.date = v.date; h.reply = v.reply;
      save(); closeModal(); render(); toast('일정을 확정했습니다 — 고객 화면에 반영됐습니다');
    } else if (kind === 'hv-reject') {
      const h = S.harvests.find((x) => x.id === f.dataset.id); h.status = 'rejected'; h.note = v.note;
      save(); closeModal(); render(); toast('안내를 보냈습니다');
    } else if (kind === 'zone') {
      const z = zoneById(f.dataset.id);
      const prev = z.teamId;
      if (prev && prev !== v.teamId) teamById(prev).zoneId = null;
      if (v.teamId) { const nt = teamById(v.teamId); if (nt.zoneId && nt.zoneId !== z.id) zoneById(nt.zoneId).teamId = null; nt.zoneId = z.id; }
      z.teamId = v.teamId || null;
      z.crop = v.crop;
      if (v.plantedAt) z.plantedAt = new Date(v.plantedAt + 'T10:00:00').toISOString();
      else if (z.teamId && !z.plantedAt) z.plantedAt = new Date().toISOString();
      if (v.deviceId !== z.deviceId) {
        devById(z.deviceId).zones = devById(z.deviceId).zones.filter((x) => x !== z.id);
        devById(v.deviceId).zones.push(z.id); devById(v.deviceId).zones.sort();
        z.deviceId = v.deviceId;
      }
      save(); render(); toast(`${z.id} 구역 정보를 저장했습니다`);
    } else if (kind === 'log' || kind === 'post') {
      const zid = kind === 'log' ? f.dataset.zone : (v.zoneId || null);
      S.journal.push({ id: uid('J'), zoneId: zid, author: 'admin', title: v.title.trim(), body: v.body.trim(), at: nowIso });
      save(); render(); toast(zid ? `${zid} 구역 팀 화면에 올렸습니다` : '전체 공지를 올렸습니다');
    } else if (kind === 'team') {
      const id = f.dataset.id;
      let t = id ? teamById(id) : null;
      if (!t) { t = { id: uid('T'), joinedAt: nowIso, zoneId: null }; S.teams.push(t); }
      t.name = v.name.trim(); t.members = Number(v.members) || 1; t.plan = v.plan; t.memo = v.memo.trim();
      if ((v.zoneId || null) !== t.zoneId) {
        if (t.zoneId) zoneById(t.zoneId).teamId = null;
        t.zoneId = v.zoneId || null;
        if (t.zoneId) { const nz = zoneById(t.zoneId); nz.teamId = t.id; if (!nz.plantedAt) nz.plantedAt = nowIso; }
      }
      save(); closeModal(); render(); toast(id ? '팀 정보를 저장했습니다' : `${t.name} 팀을 추가했습니다`);
    } else if (kind === 'team-search') {
      go(`#/a/teams${v.q ? '?q=' + encodeURIComponent(v.q) : ''}`);
    }
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  window.addEventListener('hashchange', () => { closeModal(); render(); });
  render();
})();
