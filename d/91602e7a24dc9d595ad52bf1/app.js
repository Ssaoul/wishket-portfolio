/* 링크서랍 제안 시안 — 순수 JS, 해시 라우팅, localStorage 저장 */
(function () {
  'use strict';
  const KEY = 'linkdrawer-demo';
  const FREE_LINKS = 20, FREE_COLS = 6, MAX_DEVICES = 3;
  const TODAY = new Date('2026-12-24T15:00');
  const clone = (o) => JSON.parse(JSON.stringify(o));

  let S = load();
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === SEED.v) return s;
    } catch (e) { /* 손상된 저장값은 시드로 */ }
    return clone(SEED);
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }

  /* ---------- 유틸 ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p) => p + Math.random().toString(36).slice(2, 8);
  const pad = (n) => String(n).padStart(2, '0');
  const nowISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };
  function fmtDate(iso) { if (!iso) return '-'; const d = new Date(iso); return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`; }
  function rel(iso) {
    if (!iso) return '아직 안 열어 봄';
    const diff = (Math.max(Date.now(), TODAY.getTime()) - new Date(iso).getTime()) / 60000;
    if (diff < 1) return '방금';
    if (diff < 60) return Math.round(diff) + '분 전';
    if (diff < 60 * 24) return Math.round(diff / 60) + '시간 전';
    if (diff < 60 * 24 * 30) return Math.round(diff / 1440) + '일 전';
    return fmtDate(iso);
  }
  const t = (k) => (I18N[S.settings.lang] || I18N.ko)[k] || I18N.ko[k];
  const lang = () => LANGS.find((l) => l.code === S.settings.lang) || LANGS[0];
  const isPremium = () => S.sub.status === 'active' || S.sub.status === 'canceling';
  const colById = (id) => S.collections.find((c) => c.id === id);
  const linkUrl = (l) => l.url || SOURCES[l.source].scheme + (l.source === 'web' ? 'example.invalid/' : '') + l.code;

  let toastTimer;
  function toast(msg, kind) {
    const el = $('#toast');
    el.textContent = msg;
    el.className = 'toast show' + (kind ? ' ' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = 'toast'), 2400);
  }

  /* ---------- 아이콘 ---------- */
  const P = {
    link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>',
    crown: '<path d="M4 18h16M5 15l-1.5-8 5 3.5L12 5l3.5 5.5 5-3.5L19 15z"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    share: '<path d="M12 3v12M7 8l5-5 5 5"/><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',
    open: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    device: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-4.5"/>',
    rocket: '<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M14 4c3-1 6-1 6-1s0 3-1 6l-7 7-5-5z"/><circle cx="15" cy="9" r="1.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2"/>',
    fold: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/>',
    tablet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M11 18h2"/>',
    db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    cloud: '<path d="M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>'
  };
  const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ---------- 썸네일 일러스트 (인라인 SVG, 원본 앱 유형별) ---------- */
  function hash(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  /* 콘텐츠 미리보기 장면 — 원본 콘텐츠의 대표 이미지를 흉내 낸 일러스트 (p = gradient id 접두어) */
  const lg = (id, a, b, vert = true) => `<linearGradient id="${id}" x1="0" y1="0" x2="${vert ? 0 : 1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const SCENES = {
    camp: (p) => `<defs>${lg(p + 's', '#2b3a5c', '#c9876a')}${lg(p + 'g', '#eef2f6', '#cdd6e0')}</defs><rect width="100" height="100" fill="url(#${p}s)"/><circle cx="74" cy="22" r="1" fill="#fff"/><circle cx="18" cy="14" r=".8" fill="#fff"/><circle cx="46" cy="10" r=".7" fill="#fff"/><path d="M0 58l18-20 14 12 20-24 22 22 10-8 16 14v46H0z" fill="#46526e"/><path d="M0 66l24-10 22 6 26-8 28 8v38H0z" fill="url(#${p}g)"/><g fill="#2f4a3a"><path d="M10 70l5-16 5 16z"/><path d="M84 68l4-13 4 13z"/><path d="M90 72l4-14 4 14z"/></g><path d="M34 82l16-26 16 26z" fill="#d9792e"/><path d="M46 82l4-10 4 10z" fill="#ffd98a"/><path d="M50 56l16 26" stroke="#a6551d" stroke-width="1.2"/><ellipse cx="50" cy="83" rx="22" ry="2.5" fill="#000" opacity=".12"/><circle cx="74" cy="79" r="2.6" fill="#ffb347"/><path d="M71 82h6" stroke="#5a3b22" stroke-width="1.5"/>`,
    coast: (p) => `<defs>${lg(p + 's', '#8fc3e8', '#dcefff')}${lg(p + 'w', '#2a86b8', '#1c5f8c')}</defs><rect width="100" height="100" fill="url(#${p}s)"/><circle cx="80" cy="18" r="7" fill="#fff6d8"/><path d="M0 44h100v56H0z" fill="url(#${p}w)"/><path d="M0 46h100" stroke="#fff" stroke-width=".6" opacity=".6"/><path d="M58 100c4-20 14-34 42-46v46z" fill="#3c3f3f"/><path d="M64 100c4-17 14-29 36-38" fill="none" stroke="#7c7f80" stroke-width="7"/><path d="M64 100c4-17 14-29 36-38" fill="none" stroke="#fff" stroke-width=".8" stroke-dasharray="3 3"/><path d="M0 72c10-6 22-6 30 0" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/><path d="M8 84c10-5 20-5 28 0" fill="none" stroke="#fff" stroke-width="1" opacity=".4"/><path d="M80 52l2-10 2 10M86 50l2-9 2 9" fill="#3f6b3c"/>`,
    potato: (p) => `<defs>${lg(p + 't', '#a77a52', '#7d5638')}<radialGradient id="${p}c" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#f6c96b"/><stop offset="1" stop-color="#c47d2c"/></radialGradient></defs><rect width="100" height="100" fill="url(#${p}t)"/><g stroke="#6b4a30" stroke-width=".6" opacity=".5"><path d="M0 20h100M0 45h100M0 70h100M0 92h100"/></g><ellipse cx="50" cy="56" rx="38" ry="30" fill="#f4f1ea"/><ellipse cx="50" cy="56" rx="30" ry="23" fill="#e9e4d9"/><g fill="url(#${p}c)"><path d="M30 52c4-8 14-8 16-2s-10 9-16 2z"/><path d="M48 46c6-6 15-3 15 3s-12 6-15-3z"/><path d="M38 64c5-6 15-4 15 2s-12 6-15-2z"/><path d="M56 60c5-5 14-2 13 4s-11 5-13-4z"/><path d="M44 54c3-4 9-3 9 1s-7 4-9-1z"/></g><g fill="#3f7a3a"><circle cx="40" cy="48" r="1.2"/><circle cx="58" cy="55" r="1.2"/><circle cx="48" cy="66" r="1.1"/><circle cx="62" cy="48" r="1"/></g><path d="M84 18c4 0 6 3 6 6l-10 50" stroke="#c9c9c9" stroke-width="2.4" fill="none"/>`,
    jazz: (p) => `<defs><radialGradient id="${p}l" cx=".75" cy=".2" r=".9"><stop offset="0" stop-color="#e7a95a"/><stop offset=".5" stop-color="#5a3a52"/><stop offset="1" stop-color="#231a2e"/></radialGradient></defs><rect width="100" height="100" fill="url(#${p}l)"/><circle cx="42" cy="58" r="30" fill="#141217"/><g fill="none" stroke="#2c2a31" stroke-width=".8"><circle cx="42" cy="58" r="25"/><circle cx="42" cy="58" r="20"/><circle cx="42" cy="58" r="15"/></g><circle cx="42" cy="58" r="9" fill="#c8553d"/><circle cx="42" cy="58" r="1.6" fill="#141217"/><path d="M84 18v30l-12 18" stroke="#b9b4ae" stroke-width="2.4" fill="none" stroke-linecap="round"/><circle cx="84" cy="18" r="4" fill="#8d8781"/><path d="M14 18c8-6 18-6 24 0" stroke="#f3cf8e" stroke-width="1" fill="none" opacity=".5"/>`,
    osaka: (p) => `<defs>${lg(p + 's', '#2c3e72', '#e48a6b')}</defs><rect width="100" height="100" fill="url(#${p}s)"/><g fill="#1f2640"><path d="M0 60h12V44h8v16h6V36h10v24h6V50h8v10h4V40h10v20h6V46h10v14h20v40H0z"/></g><path d="M40 36l5-6 5 6z" fill="#1f2640"/><g fill="#ffd27a" opacity=".85"><rect x="14" y="48" width="2" height="2"/><rect x="28" y="40" width="2" height="2"/><rect x="32" y="46" width="2" height="2"/><rect x="62" y="44" width="2" height="2"/><rect x="66" y="52" width="2" height="2"/><rect x="80" y="50" width="2" height="2"/></g><rect y="66" width="100" height="34" fill="#243256"/><g stroke="#ffd27a" stroke-width="1" opacity=".5"><path d="M14 72h6M30 78h8M62 74h6M78 82h10"/></g>`,
    brunch: (p) => `<defs>${lg(p + 't', '#e9dccb', '#d8c6ad')}</defs><rect width="100" height="100" fill="url(#${p}t)"/><circle cx="40" cy="56" r="28" fill="#fbfaf6"/><circle cx="40" cy="56" r="21" fill="#f2eee6"/><ellipse cx="36" cy="54" rx="12" ry="8" fill="#d99a4e"/><ellipse cx="34" cy="52" rx="8" ry="4" fill="#f0c27a" opacity=".7"/><circle cx="48" cy="60" r="6" fill="#fff"/><circle cx="48" cy="60" r="3" fill="#f5b52e"/><g fill="#5c9a4a"><circle cx="30" cy="64" r="2.5"/><circle cx="26" cy="60" r="2"/></g><circle cx="80" cy="28" r="12" fill="#fbfaf6"/><circle cx="80" cy="28" r="8.5" fill="#8a5a3a"/><path d="M76 27c2-2 6-2 8 0" stroke="#e9cfae" stroke-width="1.3" fill="none"/><path d="M76 82l16-20" stroke="#b9b2a7" stroke-width="2.2" stroke-linecap="round"/>`,
    shelf: (p) => `<defs>${lg(p + 'w', '#f1ece4', '#e2dace')}</defs><rect width="100" height="100" fill="url(#${p}w)"/><g fill="#b48a5e"><rect x="12" y="38" width="76" height="4" rx="1"/><rect x="12" y="68" width="76" height="4" rx="1"/></g><g><rect x="18" y="20" width="5" height="18" fill="#46679c"/><rect x="24" y="22" width="4" height="16" fill="#c98d22"/><rect x="29" y="18" width="5" height="20" fill="#8b9aa8"/><rect x="35" y="24" width="4" height="14" fill="#cf5f4c" transform="rotate(10 37 31)"/></g><path d="M66 38h12l-2-10h-8z" fill="#e4e0d8"/><g fill="#4f8a4a"><ellipse cx="68" cy="24" rx="5" ry="3" transform="rotate(-30 68 24)"/><ellipse cx="76" cy="22" rx="5" ry="3" transform="rotate(25 76 22)"/><ellipse cx="72" cy="18" rx="3" ry="5"/></g><rect x="20" y="54" width="14" height="14" rx="2" fill="#d8cbb5"/><rect x="40" y="58" width="10" height="10" rx="5" fill="#b9578a" opacity=".7"/><path d="M60 68V52h18v16" fill="none" stroke="#6b7383" stroke-width="1.6"/><path d="M84 68c0-12-4-18-8-20" stroke="#4f8a4a" stroke-width="1.5" fill="none"/>`,
    buds: (p) => `<defs>${lg(p + 'b', '#e9edf2', '#c8d0da')}${lg(p + 'c', '#ffffff', '#dfe3e8')}</defs><rect width="100" height="100" fill="url(#${p}b)"/><ellipse cx="50" cy="80" rx="30" ry="5" fill="#000" opacity=".08"/><rect x="26" y="44" width="48" height="34" rx="16" fill="url(#${p}c)"/><path d="M26 58h48" stroke="#c3c9d1" stroke-width="1"/><circle cx="50" cy="66" r="1.5" fill="#8fd18f"/><g fill="#fdfdfd" stroke="#cfd5dc" stroke-width=".8"><path d="M30 30c0-6 10-6 10 0v4c0 3-2 5-5 5s-5-2-5-5z"/><rect x="33" y="36" width="4" height="12" rx="2"/><path d="M60 28c0-6 10-6 10 0v4c0 3-2 5-5 5s-5-2-5-5z"/><rect x="63" y="34" width="4" height="12" rx="2"/></g>`,
    ice: (p) => `<defs>${lg(p + 's', '#0f2340', '#3b6d86')}</defs><rect width="100" height="100" fill="url(#${p}s)"/><path d="M0 34c20-12 40 6 60-6s30-4 40-10" stroke="#7ef0c0" stroke-width="5" fill="none" opacity=".45"/><path d="M0 62l22-14 16 10 20-18 18 16 24-8v52H0z" fill="#dbe9f2"/><path d="M0 74l100-8v34H0z" fill="#f4f9fc"/><rect x="60" y="62" width="16" height="8" fill="#c8553d"/><path d="M60 62l8-5 8 5z" fill="#9e3f2d"/>`,
    planter: (p) => `<defs>${lg(p + 's', '#cfe3ef', '#f4f1e8')}</defs><rect width="100" height="100" fill="url(#${p}s)"/><rect x="0" y="70" width="100" height="30" fill="#bfae95"/><path d="M14 58h72l-4 24H18z" fill="#a8774f"/><path d="M14 58h72" stroke="#8a5f3e" stroke-width="2"/><g stroke="#4f8a4a" stroke-width="2" fill="none" stroke-linecap="round"><path d="M28 58v-14M28 48c-6-2-8-6-8-8M28 46c6-2 8-6 8-8"/><path d="M50 58V40M50 46c-6-2-9-6-9-10M50 44c6-2 9-6 9-10"/><path d="M72 58v-12M72 50c-5-2-7-5-7-7M72 48c5-2 7-5 7-7"/></g><circle cx="59" cy="34" r="3" fill="#cf5f4c"/>`,
    lamp: (p) => `<defs><radialGradient id="${p}g" cx=".65" cy=".35" r=".6"><stop offset="0" stop-color="#ffe2a8"/><stop offset="1" stop-color="#6b5a4e"/></radialGradient></defs><rect width="100" height="100" fill="url(#${p}g)"/><rect y="74" width="100" height="26" fill="#4a3f38"/><path d="M8 74V58c0-6 4-8 10-8h34c6 0 10 2 10 8v16z" fill="#7e8f8a"/><rect x="12" y="62" width="46" height="12" rx="3" fill="#94a49f"/><path d="M68 30h16l5 14H63z" fill="#f6e3bd"/><path d="M76 44v30M70 74h12" stroke="#2e2925" stroke-width="2"/>`,
    chair: (p) => `<defs>${lg(p + 's', '#a9cbe0', '#e8f0e4')}</defs><rect width="100" height="100" fill="url(#${p}s)"/><path d="M0 66l30-10 70 6v38H0z" fill="#9db57c"/><path d="M34 40h32v22H34z" fill="#2f5d50"/><path d="M30 62h40v6H30z" fill="#244a40"/><g stroke="#1d1f22" stroke-width="2.2" stroke-linecap="round"><path d="M32 40l6 44M68 40l-6 44M36 84l28-18M64 84L36 66"/></g>`,
    noodle: (p) => `<defs>${lg(p + 't', '#3b3632', '#2a2623')}</defs><rect width="100" height="100" fill="url(#${p}t)"/><ellipse cx="50" cy="54" rx="38" ry="32" fill="#e9e1d4"/><ellipse cx="50" cy="52" rx="30" ry="24" fill="#c9b79a"/><g fill="none" stroke="#7a6046" stroke-width="1.4" opacity=".8"><path d="M26 52c8-8 16 8 24 0s16 8 24 0"/><path d="M28 58c8-8 16 8 24 0s14 6 20 0"/><path d="M30 46c8-6 14 6 22 0s14 6 20 0"/></g><g fill="#5c9a4a"><path d="M40 40l8 2-6 4z"/><path d="M56 42l7-2-3 6z"/></g><g fill="#f1efe8"><circle cx="48" cy="50" r="1"/><circle cx="54" cy="56" r="1"/><circle cx="44" cy="58" r="1"/></g><path d="M80 14l-20 30M86 16l-20 30" stroke="#c9a77c" stroke-width="2"/>`,
    beach: (p) => `<defs>${lg(p + 's', '#9ed0ee', '#e6f4fb')}</defs><rect width="100" height="100" fill="url(#${p}s)"/><rect y="46" width="100" height="22" fill="#3d93c4"/><path d="M0 66c20-4 40 4 60 0s30-2 40 0v34H0z" fill="#ead9b4"/><path d="M0 66c20-4 40 4 60 0s30-2 40 0" stroke="#fff" stroke-width="1.5" fill="none"/><g fill="#2f5a3a"><path d="M8 66l4-22 4 22z"/><path d="M16 66l3-16 3 16z"/></g><g fill="#a58a6a"><circle cx="46" cy="82" r="1"/><circle cx="52" cy="86" r="1"/><circle cx="58" cy="82" r="1"/><circle cx="64" cy="86" r="1"/></g>`
  };

  let sceneSeq = 0;
  function thumb(l, cls = '') {
    const src = SOURCES[l.source] || SOURCES.web;
    if (l.scene && SCENES[l.scene]) {
      const p = 'sc' + (++sceneSeq);
      return `<svg class="thumb ${cls}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(l.title || src.kind)} 미리보기">${SCENES[l.scene](p)}</svg>`;
    }
    const h = hash(l.id + l.code), c = src.color;
    const ox = 20 + (h % 60), oy = 15 + ((h >>> 4) % 50);
    const w = 'rgba(255,255,255,.92)', w2 = 'rgba(255,255,255,.55)';
    const art = {
      video: `<rect x="18" y="24" width="64" height="42" rx="6" fill="${w}"/><path d="M45 36v18l15-9z" fill="${c}"/><rect x="18" y="72" width="64" height="4" rx="2" fill="${w2}"/><rect x="18" y="72" width="${20 + (h % 40)}" height="4" rx="2" fill="${w}"/>`,
      sns: `<g fill="${w2}"><rect x="20" y="20" width="18" height="18" rx="3"/><rect x="41" y="20" width="18" height="18" rx="3"/><rect x="62" y="20" width="18" height="18" rx="3"/><rect x="20" y="41" width="18" height="18" rx="3"/><rect x="62" y="41" width="18" height="18" rx="3"/><rect x="20" y="62" width="18" height="18" rx="3"/><rect x="41" y="62" width="18" height="18" rx="3"/><rect x="62" y="62" width="18" height="18" rx="3"/></g><path d="M50 57c-6-4.5-9-7.5-9-11a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3.5-3 6.5-9 11z" fill="${w}"/>`,
      shop: `<path d="M28 38h44l-4 40H32z" fill="${w}"/><path d="M40 40v-6a10 10 0 0 1 20 0v6" fill="none" stroke="${w}" stroke-width="4"/><rect x="40" y="52" width="20" height="4" rx="2" fill="${c}" opacity=".6"/>`,
      news: `<rect x="20" y="20" width="60" height="60" rx="5" fill="${w}"/><rect x="27" y="27" width="46" height="12" rx="2" fill="${c}" opacity=".7"/><g fill="${c}" opacity=".35"><rect x="27" y="45" width="21" height="4"/><rect x="27" y="53" width="21" height="4"/><rect x="27" y="61" width="16" height="4"/><rect x="52" y="45" width="21" height="22" rx="2"/></g>`,
      map: `<g stroke="${w2}" stroke-width="1.5"><path d="M0 33h100M0 66h100M33 0v100M66 0v100"/></g><path d="M12 82C30 70 34 50 52 52s28-18 34-34" fill="none" stroke="${w}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><path d="M70 14c-7 0-12 5-12 11 0 8 12 19 12 19s12-11 12-19c0-6-5-11-12-11z" fill="${w}"/><circle cx="70" cy="25" r="4" fill="${c}"/>`,
      recipe: `<path d="M20 52h60c0 16-13 28-30 28S20 68 20 52z" fill="${w}"/><rect x="16" y="49" width="68" height="6" rx="3" fill="${w}"/><g fill="none" stroke="${w2}" stroke-width="3.5" stroke-linecap="round"><path d="M38 42c-3-4 3-7 0-12"/><path d="M50 42c-3-4 3-7 0-12"/><path d="M62 42c-3-4 3-7 0-12"/></g>`,
      music: `<g fill="${w2}">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const k = (h >>> i) % 5; return `<rect x="${16 + i * 9}" y="${70 - k * 6}" width="5" height="${Math.max(0, 10 + k * 6)}" rx="2"/>`; }).join('')}</g><path d="M44 24v28a7 7 0 1 1-4-6.3V28l26-5v22a7 7 0 1 1-4-6.3V27.5z" fill="${w}"/>`,
      blog: `<rect x="26" y="16" width="48" height="66" rx="5" fill="${w}"/><g fill="${c}" opacity=".4"><rect x="33" y="26" width="34" height="5" rx="2"/><rect x="33" y="37" width="28" height="3" rx="1.5"/><rect x="33" y="44" width="31" height="3" rx="1.5"/><rect x="33" y="51" width="24" height="3" rx="1.5"/></g><path d="M58 76l4-12 14-14 8 8-14 14z" fill="${w2}"/>`,
      web: `<circle cx="50" cy="50" r="28" fill="none" stroke="${w}" stroke-width="4"/><path d="M22 50h56M50 22c9 8 12 18 12 28s-3 20-12 28c-9-8-12-18-12-28s3-20 12-28z" fill="none" stroke="${w}" stroke-width="3"/>`
    }[l.source] || '';
    return `<svg class="thumb ${cls}" viewBox="0 0 100 100" role="img" aria-label="${esc(src.kind)} 썸네일"><defs><linearGradient id="g${esc(l.id)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".72"/></linearGradient></defs><rect width="100" height="100" fill="url(#g${esc(l.id)})"/><circle cx="${ox}" cy="${oy}" r="34" fill="#fff" opacity=".08"/>${art}</svg>`;
  }

  /* ---------- 라우터 ---------- */
  function parse() {
    const raw = location.hash.slice(1) || '/';
    const [p, q] = raw.split('?');
    return { parts: p.split('/').filter(Boolean), query: Object.fromEntries(new URLSearchParams(q || '')) };
  }
  const go = (h) => { if (location.hash === h) render(); else location.hash = h; };

  function render() {
    const { parts, query } = parse();
    if (query.device && ['phone', 'fold', 'tablet'].includes(query.device)) { S.ui.device = query.device; save(); }
    if (query.preview === 'premium') { S.ui.devPreview = true; save(); }
    if (query.lang && LANGS.some((l) => l.code === query.lang)) { S.settings.lang = query.lang; save(); }
    const role = parts[0] === 'app' ? 'user' : parts[0] === 'admin' ? 'admin' : 'overview';
    $$('#roleTabs a').forEach((a) => a.classList.toggle('active', a.dataset.role === role));
    closeSheet();
    const view = $('#view');
    view.className = 'view-' + role;
    let html;
    if (role === 'user') html = renderApp(parts[1] || 'links', parts[2], query);
    else if (role === 'admin') html = renderAdmin(parts[1] || 'dashboard', query);
    else html = renderOverview();
    view.innerHTML = html;
    bind(role, parts, query);
    window.scrollTo(0, 0);
    const body = $('.app-body'); if (body) body.scrollTop = 0;
  }

  /* =====================================================
     개요 (시연 가이드 + 요구사항 대응표)
     ===================================================== */
  const REQS = [
    { req: '여러 앱과 웹에 흩어져 있는 콘텐츠의 링크를 한곳에 저장하고', hash: '#/app/share?role=user', where: '사용자 › 다른 앱에서 공유해 저장' },
    { req: '(링크를) 한곳에 저장', hash: '#/app/add?role=user', where: '사용자 › 링크 붙여넣어 저장' },
    { req: '분류해', hash: '#/app/collections?role=user', where: '사용자 › 컬렉션 · 태그' },
    { req: '한 번 눌러 원본 앱에서 다시 여는', hash: '#/app/link/l1?role=user', where: '사용자 › 링크 상세 › 원본 앱에서 열기' },
    { req: '링크를 모아 두고 다시 찾아보는 일반 사용자', hash: '#/app/links?role=user', where: '사용자 › 내 링크 (검색·필터·정렬)' },
    { req: '구독 결제', hash: '#/app/premium?role=user', where: '사용자 › 구독 (결제·복원·해지)' },
    { req: '10개국', hash: '#/app/settings?role=user&lang=ja', where: '사용자 › 설정 › 언어 10개 · 국가별 가격 (일본어로 바꾼 화면)' },
    { req: 'iOS·Android 스마트폰, 태블릿, 폴더블', hash: '#/app/links?role=user&device=tablet', where: '사용자 화면 옆 기기 전환 (폰·폴더블·태블릿)' },
    { req: '자료는 기기 안에 저장하고', hash: '#/app/settings?role=user', where: '사용자 › 설정 › 내 자료 보관 위치' },
    { req: '서버는 구독 확인과 기기 연동에만 사용', hash: '#/app/devices?role=user&preview=premium', where: '사용자 › 기기 연동 (프리미엄 미리보기)' },
    { req: 'iOS와 Android 실기기에서 검수 기준대로 작동하고', hash: '#/admin/qa?role=admin', where: '운영자 › 실기기 검수표' },
    { req: '두 스토어에 정식 출시되면 완료', hash: '#/admin/release?role=admin', where: '운영자 › 출시 체크리스트' }
  ];

  function renderOverview() {
    const steps = [
      { t: '다른 앱에서 링크 저장', d: '영상·쇼핑 앱 화면에서 [공유] → [링크서랍]을 눌러 저장해 보세요.', h: '#/app/share?role=user' },
      { t: '컬렉션으로 분류', d: '방금 저장한 링크가 목록 맨 위에 있습니다. 컬렉션·태그로 나눠 보세요.', h: '#/app/links?role=user' },
      { t: '한 번 눌러 원본 앱에서 열기', d: '링크의 [열기]를 누르면 원래 앱으로 이동합니다. 열어 본 횟수가 기록됩니다.', h: '#/app/link/l1?role=user' },
      { t: '언어를 바꿔 10개국 확인', d: '설정 › 언어에서 日本語를 눌러 보세요. 하단 메뉴 이름과 구독 가격(¥)이 함께 바뀝니다. 같은 화면에서 내 자료가 기기 안에 있는지도 보입니다.', h: '#/app/settings?role=user' },
      { t: '구독 결제 → 운영자 화면에서 확인', d: '구독하면 저장 한도가 풀리고 기기를 연결할 수 있습니다. 방금 한 구독은 운영자 구독 목록 맨 위에 나타납니다.', h: '#/app/premium?role=user' }
    ];
    return `<div class="page wrap">
      <section class="hero">
        <div>
          <p class="eyebrow">링크 저장·관리 앱 · 제안 시안</p>
          <h1>흩어진 링크를 한곳에 모으고,<br>한 번 눌러 원래 앱에서 다시 엽니다.</h1>
          <p class="lead">발주 내용의 핵심 흐름 <b>저장 → 분류 → 원본 열기 → 구독 결제</b>를 실제로 눌러 볼 수 있게 만들었습니다. 저장·수정·체크한 내용은 이 브라우저에 보관되어 다른 화면에도 그대로 반영됩니다.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="#/app/share?role=user">${ic('share')} 시연 시작하기</a>
            <a class="btn" href="#/admin/qa?role=admin">${ic('shield')} 검수표 보기</a>
          </div>
        </div>
        <div class="hero-stack" aria-hidden="true">
          ${S.links.slice(0, 3).map((l, i) => `<div class="hero-card hc${i}">${thumb(l)}<div><b>${esc(l.title)}</b><small>${esc(SOURCES[l.source].app)}</small></div></div>`).join('')}
        </div>
      </section>

      <div class="grid-2">
        <section class="card">
          <h2 class="card-title">${ic('rocket')} 시연 가이드 — 이렇게 눌러 보세요</h2>
          <ol class="steps">
            ${steps.map((s, i) => `<li><span class="step-no">${i + 1}</span><div><b>${s.t}</b><p>${s.d}</p><a class="link-btn" href="${s.h}">이 화면 열기 →</a></div></li>`).join('')}
          </ol>
        </section>
        <section class="card">
          <h2 class="card-title">${ic('db')} 이 시안이 정한 원칙</h2>
          <ul class="principles">
            <li><b>내 링크는 내 기기 안에만.</b> 링크·메모·태그·컬렉션은 기기에 저장합니다. 서버에는 구독 상태와 연결된 기기 목록만 갑니다.</li>
            <li><b>원본 앱이 없으면 웹으로.</b> 앱이 설치돼 있지 않아도 링크가 죽지 않도록 브라우저로 대신 엽니다.</li>
            <li><b>무료로도 충분히 써 볼 수 있게.</b> 링크 ${FREE_LINKS}개·컬렉션 ${FREE_COLS}개까지 무료, 넘으면 구독 안내.</li>
            <li><b>10개 언어 · 국가별 가격.</b> 설정에서 언어를 바꾸면 메뉴와 구독 가격 표기가 함께 바뀝니다.</li>
            <li><b>완료 기준을 화면으로.</b> 실기기 검수표와 두 스토어 출시 체크리스트로 진행 상황을 함께 봅니다.</li>
          </ul>
        </section>
      </div>

      <section class="card">
        <h2 class="card-title">${ic('list')} 요구사항 ↔ 화면 대응표</h2>
        <p class="muted small">왼쪽은 발주 문구 그대로입니다. 오른쪽을 누르면 해당 화면이 열립니다.</p>
        <table class="table rtable req-table">
          <thead><tr><th>발주 문구</th><th>확인할 화면</th></tr></thead>
          <tbody>${REQS.map((r) => `<tr><td data-label="발주 문구">“${esc(r.req)}”</td><td data-label="확인할 화면"><a href="${r.hash}"><span>${esc(r.where)}</span><span aria-hidden="true">→</span></a></td></tr>`).join('')}</tbody>
        </table>
      </section>

      <section class="card note">
        <h2 class="card-title">시안과 실제 앱의 차이</h2>
        <p class="small">이 시안은 웹으로 흐름을 보여 주기 위한 것입니다. 실제 앱에서는 각 OS의 <b>공유 메뉴 연동</b>, <b>원본 앱 바로가기(딥링크)</b>, <b>스토어 정식 결제와 서버 영수증 확인</b>을 붙입니다. 기기 간 자료를 어떻게 옮길지(서버를 거치지 않는 방식 등)는 미팅에서 함께 정할 항목으로 남겨 두었습니다.</p>
      </section>
    </div>`;
  }

  /* =====================================================
     사용자 앱
     ===================================================== */
  const TABS = [
    { id: 'links', icon: 'link', key: 'links' },
    { id: 'collections', icon: 'folder', key: 'cols' },
    { id: 'add', icon: 'plus', key: 'add', main: true },
    { id: 'premium', icon: 'crown', key: 'premium' },
    { id: 'settings', icon: 'gear', key: 'settings' }
  ];
  const SCREEN_NOTES = {
    links: ['내 링크', '저장한 링크를 검색·필터·정렬로 다시 찾습니다. 카드의 [열기]는 원본 앱으로 바로 이동합니다.'],
    add: ['링크 저장', '주소를 붙여넣으면 어느 앱의 링크인지 자동으로 알아봅니다. 이미 저장한 링크는 알려 줍니다.'],
    link: ['링크 상세', '원본 앱 열기, 즐겨찾기, 컬렉션·태그·메모 수정, 삭제를 한 화면에서 합니다.'],
    collections: ['컬렉션', '주제별 서랍입니다. 만들고·이름을 바꾸고·지울 수 있고, 지운 서랍의 링크는 미분류로 옮겨집니다.'],
    share: ['공유로 저장', '실제 앱에서는 다른 앱의 [공유] 메뉴에 링크서랍이 나타납니다. 그 흐름을 재현했습니다.'],
    premium: ['구독', '국가별 가격으로 월간·연간 구독. 결제 → 서버 영수증 확인 → 즉시 활성화까지 흉내 냅니다.'],
    settings: ['설정', '언어 10개, 내 자료 보관 위치, 원본 앱 설치 상태(열기 대체 동작 시연용), 백업 내보내기.'],
    devices: ['기기 연동', '구독을 여러 기기에서 함께 씁니다. 서버에는 기기 목록만 저장됩니다.']
  };

  function renderApp(screen, id, query) {
    let inner = '', title = '';
    switch (screen) {
      case 'add': title = t('add'); inner = viewAdd(query); break;
      case 'link': title = ''; inner = viewDetail(id); break;
      case 'collections': title = t('cols'); inner = viewCollections(); break;
      case 'share': title = ''; inner = viewShare(); break;
      case 'premium': title = t('premium'); inner = viewPremium(); break;
      case 'settings': title = t('settings'); inner = viewSettings(); break;
      case 'devices': title = '기기 연동'; inner = viewDevices(); break;
      default: screen = 'links'; title = t('myLinks'); inner = viewLinks(query);
    }
    const tab = screen === 'link' || screen === 'share' ? 'links' : screen === 'devices' ? 'settings' : screen;
    const note = SCREEN_NOTES[screen] || SCREEN_NOTES.links;
    const dev = S.ui.device;
    return `<div class="app-stage">
      <aside class="stage-side">
        <div class="card">
          <p class="eyebrow">지금 보는 화면</p>
          <h2 class="side-title">${note[0]}</h2>
          <p class="small">${note[1]}</p>
        </div>
        <div class="card">
          <p class="eyebrow">기기 크기로 보기</p>
          <div class="seg" role="group" aria-label="기기 전환">
            ${[['phone', '스마트폰'], ['fold', '폴더블 펼침'], ['tablet', '태블릿']].map(([k, n]) => `<button type="button" class="${dev === k ? 'on' : ''}" data-device="${k}">${ic(k)}${n}</button>`).join('')}
          </div>
          <p class="small muted">폭이 넓어지면 목록이 여러 줄로 펼쳐지고, 태블릿에서는 메뉴가 왼쪽으로 옮겨집니다.</p>
        </div>
        <div class="card">
          <p class="eyebrow">바로 가기</p>
          <div class="quick">
            <a href="#/app/share?role=user">${ic('share')} 다른 앱에서 공유</a>
            <a href="#/app/devices?role=user">${ic('device')} 기기 연동</a>
            <a href="#/admin/subs?role=admin">${ic('chart')} 운영자 구독 목록</a>
          </div>
        </div>
      </aside>
      <div class="device dev-${dev}">
        <div class="app">
          ${title ? `<div class="app-top"><h1>${esc(title)}</h1>${isPremium() ? `<span class="badge badge-premium">${ic('crown')}프리미엄</span>` : screen === 'devices' && S.ui.devPreview ? `<span class="badge badge-premium">${ic('crown')}프리미엄(미리보기)</span>` : `<a class="badge" href="#/app/premium?role=user">무료 플랜</a>`}</div>` : ''}
          <div class="app-body">${inner}</div>
          <nav class="app-nav" aria-label="앱 메뉴">
            ${TABS.map((x) => `<a href="#/app/${x.id}?role=user" class="${x.main ? 'nav-main ' : ''}${tab === x.id ? 'on' : ''}">${ic(x.icon)}<span>${esc(t(x.key))}</span></a>`).join('')}
          </nav>
        </div>
      </div>
    </div>`;
  }

  /* ---- 내 링크 ---- */
  function filteredLinks(colId) {
    const q = (S.ui.q || '').trim().toLowerCase();
    let arr = S.links.slice();
    if (colId === 'none') arr = arr.filter((l) => !l.col);
    else if (colId) arr = arr.filter((l) => l.col === colId);
    const f = S.ui.filter;
    if (f === 'fav') arr = arr.filter((l) => l.fav);
    else if (f === 'unread') arr = arr.filter((l) => l.unread);
    else if (f && f.startsWith('src:')) arr = arr.filter((l) => l.source === f.slice(4));
    if (q) arr = arr.filter((l) => [l.title, l.memo, l.tags.join(' '), SOURCES[l.source].app, (colById(l.col) || {}).name].join(' ').toLowerCase().includes(q));
    const s = S.ui.sort;
    if (s === 'opened') arr.sort((a, b) => (b.last || '').localeCompare(a.last || ''));
    else if (s === 'most') arr.sort((a, b) => b.opens - a.opens);
    else if (s === 'title') arr.sort((a, b) => a.title.localeCompare(b.title, 'ko'));
    else arr.sort((a, b) => b.saved.localeCompare(a.saved));
    return arr;
  }

  function linkCard(l) {
    const src = SOURCES[l.source], col = colById(l.col);
    return `<article class="lcard" data-id="${l.id}">
      <a class="lcard-main" href="#/app/link/${l.id}?role=user">
        ${thumb(l)}
        <div class="lcard-text">
          <h3>${esc(l.title)}</h3>
          <p class="meta meta-line"><span class="src-dot" style="background:${src.color}"></span><span class="meta-txt">${esc(src.app)} · ${col ? esc(col.name) : '미분류'}</span></p>
          ${l.unread ? '<p class="unread-row"><span class="unread">안 본 링크</span></p>' : ''}
          ${l.tags.length ? `<p class="tags">${l.tags.map((x) => `<span>#${esc(x)}</span>`).join('')}</p>` : ''}
        </div>
      </a>
      <div class="lcard-actions">
        <button type="button" class="icon-btn ${l.fav ? 'fav' : ''}" data-fav="${l.id}" aria-label="즐겨찾기">${ic('star')}</button>
        <button type="button" class="btn btn-primary btn-sm" data-open="${l.id}">${ic('open')}열기</button>
      </div>
    </article>`;
  }

  function listHTML(colId) {
    const arr = filteredLinks(colId);
    if (!arr.length) {
      return `<div class="empty">${ic('search', 'big')}<b>${S.links.length ? '조건에 맞는 링크가 없어요' : '아직 저장한 링크가 없어요'}</b><p>${S.links.length ? '검색어나 필터를 바꿔 보세요.' : '다른 앱의 공유 메뉴나 [저장] 버튼으로 첫 링크를 담아 보세요.'}</p>${S.links.length ? '<button type="button" class="btn btn-sm" data-clearfilter>필터 지우기</button>' : '<a class="btn btn-primary btn-sm" href="#/app/add?role=user">링크 저장하기</a>'}</div>`;
    }
    return `<p class="count muted small">${arr.length}개</p><div class="link-grid">${arr.map(linkCard).join('')}</div>`;
  }

  function viewLinks(query) {
    const colId = query.col || '';
    const col = colId === 'none' ? { name: '미분류' } : colById(colId);
    const srcs = [...new Set(S.links.map((l) => l.source))];
    const chips = [['all', '전체'], ['fav', '즐겨찾기'], ['unread', '안 본 링크'], ...srcs.map((s) => ['src:' + s, SOURCES[s].app])];
    const recent = S.links.filter((l) => l.last).sort((a, b) => b.last.localeCompare(a.last)).slice(0, 4);
    return `
      ${col ? `<div class="crumb"><a href="#/app/collections?role=user">${ic('back')}컬렉션</a><b>${esc(col.name)}</b></div>` : ''}
      <label class="search">${ic('search')}<input id="q" type="search" placeholder="${esc(t('search'))}" value="${esc(S.ui.q)}"></label>
      ${!col && recent.length && !S.ui.q ? `<section class="recent"><h2 class="sec-title">최근 열어 본 링크</h2><div class="recent-row">${recent.map((l) => `<button type="button" class="recent-item" data-open="${l.id}">${thumb(l)}<span>${esc(l.title)}</span><small>${rel(l.last)}</small></button>`).join('')}</div></section>` : ''}
      <div class="chips" role="group" aria-label="필터">${chips.map(([k, n]) => `<button type="button" class="chip ${S.ui.filter === k ? 'on' : ''}" data-filter="${k}">${esc(n)}</button>`).join('')}</div>
      <div class="list-head">
        <span class="muted small">총 ${S.links.length}개 저장${isPremium() ? '' : ` · 무료 ${FREE_LINKS}개까지`}</span>
        <select id="sort" aria-label="정렬">
          ${[['recent', '최근 저장순'], ['opened', '최근 열어 본 순'], ['most', '많이 연 순'], ['title', '제목순']].map(([k, n]) => `<option value="${k}" ${S.ui.sort === k ? 'selected' : ''}>${n}</option>`).join('')}
        </select>
      </div>
      <div id="list" data-col="${esc(colId)}">${listHTML(colId)}</div>`;
  }

  /* ---- 원본 앱에서 열기 ---- */
  function openOriginal(id) {
    const l = S.links.find((x) => x.id === id); if (!l) return;
    const src = SOURCES[l.source];
    const installed = S.settings.installed[l.source] !== false;
    sheet(`<div class="open-flow">
      <div class="open-icons"><span class="app-ico me">${ic('link')}</span><span class="dots"><i></i><i></i><i></i></span><span class="app-ico" style="background:${src.color}">${ic(l.source === 'web' ? 'globe' : 'open')}</span></div>
      <p class="muted small" id="openMsg">‘${esc(src.app)}’ 앱을 여는 중…</p>
    </div>`, '원본 앱에서 열기');
    setTimeout(() => {
      l.opens += 1; l.last = nowISO(); l.unread = false; save();
      const body = $('.sheet-body'); if (!body) return;
      body.innerHTML = installed
        ? `<div class="sim-app" style="--c:${src.color}">
             <div class="sim-bar">${esc(src.app)} <small>(시뮬레이션)</small></div>
             ${thumb(l, 'sim-thumb')}
             <h3>${esc(l.title)}</h3>
             <p class="small muted">원본 앱의 이 콘텐츠 화면이 바로 열렸습니다.</p>
             <code class="addr">${esc(linkUrl(l))}</code>
           </div>
           <p class="small">실제 앱에서는 이 순간 링크서랍을 벗어나 ‘${esc(src.app)}’ 앱의 해당 화면으로 넘어갑니다. 열어 본 횟수 ${l.opens}회로 기록했습니다.</p>
           <button type="button" class="btn btn-primary btn-block" data-close>링크서랍으로 돌아오기</button>`
        : `<div class="fallback">${ic('globe', 'big')}<h3>‘${esc(src.app)}’ 앱이 설치돼 있지 않아요</h3>
             <p class="small">그래서 같은 콘텐츠를 <b>웹 브라우저</b>로 대신 열었습니다. 링크가 막히지 않게 하는 대체 동작입니다.</p>
             <p class="small muted">설정 › 원본 앱 설치 상태에서 바꿔 볼 수 있어요.</p></div>
           <button type="button" class="btn btn-primary btn-block" data-close>확인</button>`;
      $('[data-close]', body).addEventListener('click', () => { closeSheet(); render(); });
    }, 900);
  }

  /* ---- 링크 저장 ---- */
  function detectSource(url) {
    const u = url.trim().toLowerCase();
    for (const [k, s] of Object.entries(SOURCES)) if (k !== 'web' && u.startsWith(s.scheme.split('/')[0] + '//')) return k;
    if (/^https?:\/\//.test(u) || /\.[a-z]{2,}(\/|$)/.test(u)) return 'web';
    return null;
  }
  const EXAMPLES = [
    { source: 'video', code: 'T63HK', title: '자취 3년차 냉장고 정리법' },
    { source: 'news', code: 'N88WS', title: '내년부터 달라지는 생활 제도 정리' },
    { source: 'map', code: 'P07BS', title: '부산 영도 해안 산책길' },
    { source: 'music', code: 'S12LF', title: '집중할 때 듣는 로파이 모음' }
  ];

  function viewAdd(query) {
    const pre = query.col || '';
    return `<form id="addForm" class="form" novalidate>
      <div class="field">
        <label for="url">링크 주소</label>
        <input id="url" name="url" placeholder="다른 앱에서 복사한 링크를 붙여넣으세요" autocomplete="off">
        <div class="examples"><span class="muted small">예시 붙여넣기:</span>${EXAMPLES.map((e, i) => `<button type="button" class="chip sm" data-ex="${i}">${esc(SOURCES[e.source].app)}</button>`).join('')}</div>
        <p id="detect" class="detect"></p>
        <p class="err" id="urlErr"></p>
      </div>
      <div class="field">
        <label for="title">제목</label>
        <input id="title" name="title" placeholder="무엇에 관한 링크인가요?">
        <p class="err" id="titleErr"></p>
      </div>
      <div class="field">
        <label>컬렉션</label>
        <div class="chips wrap-chips" id="colPick">
          <button type="button" class="chip ${pre ? '' : 'on'}" data-col="">미분류</button>
          ${S.collections.map((c) => `<button type="button" class="chip ${pre === c.id ? 'on' : ''}" data-col="${c.id}"><span class="src-dot" style="background:${c.color}"></span>${esc(c.name)}</button>`).join('')}
        </div>
      </div>
      <div class="field">
        <label for="tags">태그 <span class="muted small">(쉼표로 구분)</span></label>
        <input id="tags" name="tags" placeholder="예: 여행, 주말">
      </div>
      <div class="field">
        <label for="memo">메모</label>
        <textarea id="memo" name="memo" rows="2" placeholder="나중에 왜 저장했는지 떠올릴 한 줄"></textarea>
      </div>
      <label class="check"><input type="checkbox" id="favIn"> 즐겨찾기에 추가</label>
      <p class="muted small">${isPremium() ? '프리미엄: 저장 개수 제한 없음' : `무료 플랜: ${S.links.length}/${FREE_LINKS}개 사용 중`} · 이 링크는 이 기기 안에만 저장됩니다.</p>
      <button class="btn btn-primary btn-block" type="submit" id="saveBtn" disabled>${ic('check')}저장하기</button>
    </form>`;
  }

  function findDup(url) {
    const u = url.trim().toLowerCase();
    return S.links.find((l) => linkUrl(l).toLowerCase() === u);
  }
  function overLinkLimit() {
    if (isPremium() || S.links.length < FREE_LINKS) return false;
    paywall(`무료 플랜은 링크 ${FREE_LINKS}개까지 저장할 수 있어요.`);
    return true;
  }
  function addLink({ source, code, url, title, col, tags, memo, fav, scene }) {
    const l = { id: uid('l'), title, source, code, url, col: col || null, tags: tags || [], memo: memo || '', saved: nowISO(), opens: 0, last: null, fav: !!fav, unread: true };
    if (scene) l.scene = scene;
    S.links.unshift(l); save();
    return l;
  }

  /* ---- 상세 ---- */
  function viewDetail(id) {
    const l = S.links.find((x) => x.id === id);
    if (!l) return `<div class="empty">${ic('link', 'big')}<b>링크를 찾을 수 없어요</b><p>삭제되었거나 데모 초기화로 사라진 링크입니다.</p><a class="btn btn-sm" href="#/app/links?role=user">내 링크로</a></div>`;
    const src = SOURCES[l.source], col = colById(l.col);
    return `<div class="detail">
      <div class="crumb"><a href="#/app/links?role=user">${ic('back')}${esc(t('myLinks'))}</a></div>
      <div class="detail-hero">${thumb(l, 'hero-thumb')}</div>
      <h1 class="detail-title">${esc(l.title)}</h1>
      <p class="meta"><span class="src-dot" style="background:${src.color}"></span>${esc(src.app)} · ${esc(src.kind)}</p>
      <code class="addr">${esc(linkUrl(l))}</code>
      <button type="button" class="btn btn-primary btn-block btn-lg" data-open="${l.id}">${ic('open')}${esc(t('open'))}</button>
      <div class="stats">
        <div><small>저장한 날</small><b>${fmtDate(l.saved)}</b></div>
        <div><small>열어 본 횟수</small><b>${l.opens}회</b></div>
        <div><small>마지막 열람</small><b>${rel(l.last)}</b></div>
      </div>
      <div class="toggle-row">
        <button type="button" class="btn ${l.fav ? 'btn-on' : ''}" data-fav="${l.id}">${ic('star')}${l.fav ? '즐겨찾기됨' : '즐겨찾기'}</button>
        <button type="button" class="btn ${l.unread ? '' : 'btn-on'}" data-read="${l.id}">${ic('check')}${l.unread ? '봤어요로 표시' : '본 링크'}</button>
      </div>
      <details class="edit-fold card-in">
        <summary>${ic('edit')}<span class="ef-title">분류·메모 고치기</span><small class="ef-sum">${col ? esc(col.name) : '미분류'}${l.tags.length ? ' · ' + l.tags.map((x) => '#' + esc(x)).join(' ') : ''}</small></summary>
      <form id="editForm" class="form" novalidate>
        <div class="field"><label for="eTitle">제목</label><input id="eTitle" value="${esc(l.title)}"><p class="err" id="eErr"></p></div>
        <div class="field"><label for="eCol">컬렉션</label>
          <select id="eCol"><option value="">미분류</option>${S.collections.map((c) => `<option value="${c.id}" ${l.col === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></div>
        <div class="field"><label for="eTags">태그 (쉼표로 구분)</label><input id="eTags" value="${esc(l.tags.join(', '))}"></div>
        <div class="field"><label for="eMemo">메모</label><textarea id="eMemo" rows="2">${esc(l.memo)}</textarea></div>
        <div class="row-end"><button type="button" class="btn btn-danger-ghost" data-del="${l.id}">${ic('trash')}삭제</button><button type="submit" class="btn btn-primary">변경 저장</button></div>
      </form>
      </details>
    </div>`;
  }

  /* ---- 컬렉션 ---- */
  const COLORS = ['#36906a', '#d4733a', '#c98d22', '#46679c', '#b9578a', '#3a8695', '#7357b8', '#cf5f4c'];
  function viewCollections() {
    const none = S.links.filter((l) => !l.col);
    const card = (c, items, isNone) => `<article class="ccard">
      <a class="ccard-main" href="#/app/links?role=user&col=${isNone ? 'none' : c.id}">
        <div class="ccard-thumbs">${items.slice(0, 3).map((l) => thumb(l)).join('') || `<div class="ccard-empty">${ic('folder')}</div>`}</div>
        <div><h3><span class="src-dot" style="background:${c.color}"></span>${esc(c.name)}</h3><p class="muted small">링크 ${items.length}개</p></div>
      </a>
      ${isNone ? '' : `<div class="ccard-actions"><button type="button" class="icon-btn" data-rename="${c.id}" aria-label="이름 바꾸기">${ic('edit')}</button><button type="button" class="icon-btn" data-delcol="${c.id}" aria-label="삭제">${ic('trash')}</button></div>`}
    </article>`;
    const tagCount = {};
    S.links.forEach((l) => l.tags.forEach((x) => (tagCount[x] = (tagCount[x] || 0) + 1)));
    const tags = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 14);
    return `<form id="colForm" class="inline-form">
        <input id="colName" placeholder="새 컬렉션 이름 (예: 연말 선물)" maxlength="20" aria-label="새 컬렉션 이름">
        <button class="btn btn-primary" type="submit">${ic('plus')}만들기</button>
      </form>
      <p class="muted small">${isPremium() ? '프리미엄: 컬렉션 개수 제한 없음' : `무료 플랜: ${S.collections.length}/${FREE_COLS}개 사용 중`}</p>
      ${S.collections.length ? `<div class="col-grid">${S.collections.map((c) => card(c, S.links.filter((l) => l.col === c.id))).join('')}${none.length ? card({ name: '미분류', color: '#9aa3ae' }, none, true) : ''}</div>`
        : `<div class="empty">${ic('folder', 'big')}<b>컬렉션이 없어요</b><p>위에서 첫 컬렉션을 만들어 보세요.</p></div>`}
      <section><h2 class="sec-title">자주 쓴 태그</h2>
        <div class="chips wrap-chips">${tags.length ? tags.map(([x, n]) => `<button type="button" class="chip" data-tag="${esc(x)}">#${esc(x)} <small>${n}</small></button>`).join('') : '<span class="muted small">아직 태그가 없어요</span>'}</div>
      </section>`;
  }

  /* ---- 다른 앱에서 공유 (시뮬레이션) ---- */
  function viewShare() {
    const i = Number(S.ui.shareIdx || 0), s = SHARE_SAMPLES[i] || SHARE_SAMPLES[0], src = SOURCES[s.source];
    const fake = { id: 'share' + i, source: s.source, code: s.code, scene: s.scene, title: s.title };
    const saved = findDup(src.scheme + s.code);
    return `<div class="share-sim">
      <p class="sim-label">${ic('share')} 다른 앱에서 링크 저장하기 · 시뮬레이션</p>
      <div class="chips" role="group" aria-label="다른 앱 고르기">${SHARE_SAMPLES.map((x, k) => `<button type="button" class="chip ${k === i ? 'on' : ''}" data-sample="${k}">${esc(SOURCES[x.source].app)}</button>`).join('')}</div>
      <div class="ext-app" style="--c:${src.color}">
        <div class="ext-bar"><b>${esc(src.app)}</b><small>${esc(src.kind)} · 링크서랍과 무관한 다른 앱</small></div>
        ${thumb(fake, 'ext-thumb')}
        <h3>${esc(s.title)}</h3>
        <p class="muted small">${esc(s.meta)}</p>
        <button type="button" class="btn btn-block ext-share" id="extShare">${ic('share')}공유</button>
      </div>
      ${saved ? `<p class="notice">이 콘텐츠는 이미 링크서랍에 있어요. <a href="#/app/link/${saved.id}?role=user">저장된 링크 보기 →</a></p>` : ''}
      <div class="os-preview" aria-hidden="true">
        <p class="os-preview-label">[공유]를 누르면 이렇게 열립니다 · 미리보기</p>
        <div class="os-sheet">
          <div class="os-grip"></div>
          <div class="os-head">${thumb(fake, 'os-thumb')}<div><b>${esc(s.title)}</b><small>${esc(src.app)}</small></div></div>
          <div class="os-targets">
            <span><i style="background:#8a94a3">${ic('list')}</i>메모</span>
            <span><i style="background:#8a94a3">${ic('edit')}</i>메시지</span>
            <span class="hl"><i class="me">${ic('link')}</i>링크서랍</span>
            <span><i style="background:#8a94a3">${ic('link')}</i>링크 복사</span>
          </div>
        </div>
      </div>
      <ol class="flow-steps" aria-label="저장 흐름">
        <li class="on"><span>1</span><b>[공유] 누르기</b><small>보던 앱 그대로</small></li>
        <li><span>2</span><b>링크서랍 선택</b><small>공유 메뉴에 표시</small></li>
        <li><span>3</span><b>컬렉션 골라 저장</b><small>앱 전환 없이 끝</small></li>
      </ol>
    </div>`;
  }

  function shareSheet() {
    const s = SHARE_SAMPLES[Number(S.ui.shareIdx || 0)], src = SOURCES[s.source];
    sheet(`<div class="share-targets">
      <button type="button" class="target" disabled><span class="app-ico" style="background:#8a94a3">${ic('list')}</span>메모</button>
      <button type="button" class="target" disabled><span class="app-ico" style="background:#8a94a3">${ic('edit')}</span>메시지</button>
      <button type="button" class="target hl" id="toDrawer"><span class="app-ico me">${ic('link')}</span>링크서랍</button>
      <button type="button" class="target" disabled><span class="app-ico" style="background:#8a94a3">${ic('link')}</span>링크 복사</button>
    </div><p class="small muted center">시연에서는 ‘링크서랍’만 동작합니다.</p>`, '공유하기');
    $('#toDrawer').addEventListener('click', () => {
      const url = src.scheme + s.code, dup = findDup(url);
      if (dup) { closeSheet(); toast('이미 저장된 링크예요'); go(`#/app/link/${dup.id}?role=user`); return; }
      if (overLinkLimit()) return;
      let pick = '';
      sheet(`<div class="quick-save">
        <p class="small muted">링크서랍에 저장</p>
        <h3>${esc(s.title)}</h3>
        <p class="meta"><span class="src-dot" style="background:${src.color}"></span>${esc(src.app)}에서 가져옴</p>
        <label class="small">컬렉션 고르기</label>
        <div class="chips wrap-chips" id="qsCols"><button type="button" class="chip on" data-col="">미분류</button>${S.collections.map((c) => `<button type="button" class="chip" data-col="${c.id}">${esc(c.name)}</button>`).join('')}</div>
        <button type="button" class="btn btn-primary btn-block" id="qsSave">${ic('check')}저장</button>
      </div>`, '링크서랍');
      $$('#qsCols .chip').forEach((b) => b.addEventListener('click', () => { pick = b.dataset.col; $$('#qsCols .chip').forEach((x) => x.classList.toggle('on', x === b)); }));
      $('#qsSave').addEventListener('click', () => {
        const l = addLink({ source: s.source, code: s.code, title: s.title, col: pick, tags: [], scene: s.scene });
        sheet(`<div class="done">${ic('check', 'big ok')}<h3>저장했어요</h3><p class="small muted">원래 보던 ‘${esc(src.app)}’ 앱으로 돌아가도 링크는 서랍에 남아 있습니다.</p>
          <a class="btn btn-primary btn-block" href="#/app/link/${l.id}?role=user">링크서랍에서 보기</a><button type="button" class="btn btn-block" data-close>계속 둘러보기</button></div>`, '링크서랍');
        $('[data-close]').addEventListener('click', () => { closeSheet(); render(); });
        toast('링크서랍에 저장됨', 'ok');
      });
    });
  }

  /* ---- 구독 ---- */
  function paywall(reason) {
    sheet(`<div class="paywall-mini">${ic('crown', 'big gold')}<h3>${esc(reason)}</h3><p class="small muted">프리미엄을 구독하면 저장 개수 제한이 없어지고, 다른 기기도 연결할 수 있어요.</p>
      <a class="btn btn-primary btn-block" href="#/app/premium?role=user">구독 알아보기</a><button type="button" class="btn btn-block" data-close>나중에</button></div>`, '저장 한도에 도달했어요');
    $('[data-close]').addEventListener('click', closeSheet);
  }

  function viewPremium() {
    const L = lang();
    const sub = S.sub;
    const meter = (used, max, name) => `<div class="meter"><div class="meter-top"><span>${name}</span><b>${used}${isPremium() ? '개 · 무제한' : ` / ${max}개`}</b></div><div class="bar"><i style="width:${isPremium() ? 100 : Math.min(100, (used / max) * 100)}%"></i></div></div>`;
    const status = isPremium()
      ? `<section class="card-in premium-on">
          <div class="row-between"><b>${ic('crown')} 프리미엄 ${sub.plan === 'yearly' ? '연간' : '월간'} 이용 중</b><span class="badge ${sub.status === 'canceling' ? 'badge-warn' : 'badge-ok'}">${sub.status === 'canceling' ? '해지 예약됨' : '자동 갱신'}</span></div>
          <p class="small">${sub.store === 'ios' ? 'iOS 스토어' : 'Android 스토어'} 결제 · 시작 ${fmtDate(sub.since)} · ${sub.status === 'canceling' ? '이용 종료' : '다음 결제'} ${fmtDate(sub.expires)}</p>
          <p class="small muted">구독 확인은 서버가 스토어 영수증으로 처리합니다. 링크 내용은 서버로 보내지 않습니다.</p>
          <div class="row-end">
            ${sub.status === 'canceling' ? '<button type="button" class="btn btn-sm" id="resume">해지 취소</button><button type="button" class="btn btn-sm btn-danger-ghost" id="expire">데모: 만료 처리</button>' : '<button type="button" class="btn btn-sm btn-danger-ghost" id="cancelSub">구독 해지</button>'}
          </div>
        </section>`
      : '';
    return `${status}
      <section class="card-in">
        <h2 class="sec-title">사용량</h2>
        ${meter(S.links.length, FREE_LINKS, '저장한 링크')}
        ${meter(S.collections.length, FREE_COLS, '컬렉션')}
        ${meter(S.devices.length, isPremium() ? MAX_DEVICES : 1, '연결된 기기')}
      </section>
      ${isPremium() ? '' : `
      <section class="card-in">
        <h2 class="sec-title">${ic('crown')} 프리미엄으로 할 수 있는 것</h2>
        <ul class="benefits">
          <li>${ic('check')}링크·컬렉션 저장 개수 제한 없음</li>
          <li>${ic('check')}기기 최대 ${MAX_DEVICES}대 연결 (폰·태블릿·폴더블)</li>
          <li>${ic('check')}백업 파일 내보내기·가져오기</li>
        </ul>
        <p class="small muted">표시 가격: ${esc(L.cname)} 기준 (${esc(L.label)}) · 설정에서 언어를 바꾸면 해당 국가 가격으로 바뀝니다.</p>
        <div class="plans" role="radiogroup" aria-label="플랜">
          <label class="plan"><input type="radio" name="plan" value="monthly"><span><b>월간</b><strong>${esc(L.monthly)}</strong><small>매월 자동 갱신</small></span></label>
          <label class="plan"><input type="radio" name="plan" value="yearly" checked><span><b>연간</b><strong>${esc(L.yearly)}</strong><small>월간보다 약 38% 저렴</small></span><em>추천</em></label>
        </div>
        <div class="field"><label>결제할 스토어</label>
          <div class="seg seg-full" id="storePick"><button type="button" class="on" data-store="ios">iOS 스토어</button><button type="button" data-store="android">Android 스토어</button></div>
        </div>
        <button type="button" class="btn btn-primary btn-block btn-lg" id="buy">구독 시작하기</button>
        <button type="button" class="btn btn-ghost btn-block" id="restore">이전 구매 복원</button>
        <p class="tiny muted">구독은 언제든 스토어 설정에서 해지할 수 있으며, 해지해도 결제한 기간이 끝날 때까지 이용할 수 있습니다.</p>
      </section>`}`;
  }

  function startPurchase(plan, store) {
    const L = lang();
    sheet(`<div class="store-sheet">
      <p class="sim-label">${store === 'ios' ? 'iOS' : 'Android'} 스토어 결제 확인 · 시뮬레이션</p>
      <div class="row-between"><b>링크서랍 프리미엄 (${plan === 'yearly' ? '연간' : '월간'})</b><b>${esc(plan === 'yearly' ? L.yearly : L.monthly)}</b></div>
      <p class="small muted">실제 결제는 이루어지지 않습니다.</p>
      <ol class="progress-steps" id="pSteps"><li>결제 승인</li><li>서버에서 영수증 확인</li><li>구독 활성화</li></ol>
      <button type="button" class="btn btn-primary btn-block" id="confirmPay">구독하기</button>
    </div>`, '결제');
    $('#confirmPay').addEventListener('click', (e) => {
      e.target.disabled = true; e.target.textContent = '처리 중…';
      const lis = $$('#pSteps li');
      lis.forEach((li, i) => setTimeout(() => li.classList.add('done'), 500 * (i + 1)));
      setTimeout(() => {
        const since = nowISO(), exp = new Date(); exp.setMonth(exp.getMonth() + (plan === 'yearly' ? 12 : 1));
        S.sub = { status: 'active', plan, store, since, expires: exp.toISOString().slice(0, 16), everPaid: true };
        upsertMyAdminRecord('active', 'ok');
        save(); closeSheet(); toast('프리미엄이 활성화됐어요', 'ok'); render();
      }, 1800);
    });
  }

  function upsertMyAdminRecord(status, receipt) {
    let rec = S.adminSubs.find((r) => r.me);
    if (!rec) { rec = { id: 'sme', me: true, user: 'user-DEMO (지금 시연 중인 사용자)' }; S.adminSubs.unshift(rec); }
    Object.assign(rec, { country: lang().country, store: S.sub.store, plan: S.sub.plan, status, started: (S.sub.since || nowISO()).slice(0, 10), receipt, devices: S.devices.length });
  }

  /* ---- 기기 연동 ---- */
  function viewDevices() {
    const info = `<section class="card-in split-info">
      <div>${ic('device')}<b>이 기기에 저장</b><p class="small">링크 · 제목 · 메모 · 태그 · 컬렉션</p></div>
      <div>${ic('cloud')}<b>서버에 저장</b><p class="small">구독 상태 · 연결된 기기 목록</p></div>
    </section>`;
    const preview = !isPremium() && S.ui.devPreview;
    if (!isPremium() && !preview) {
      return `${info}<div class="empty locked">${ic('lock', 'big')}<b>기기 연동은 프리미엄 기능이에요</b><p>구독하면 태블릿·폴더블 등 최대 ${MAX_DEVICES}대에서 같은 구독을 쓸 수 있어요.</p><a class="btn btn-primary btn-sm" href="#/app/premium?role=user">구독 알아보기</a><button type="button" class="btn btn-sm" id="devPreview">${ic('crown')}시연: 프리미엄 상태로 미리보기</button></div>`;
    }
    const list = preview ? PREVIEW_DEVICES : S.devices;
    return `${info}
      ${preview ? `<div class="notice preview-bar"><div class="pv-text"><b class="pv-label">${ic('crown')}미리보기 중</b><p>구독한 뒤의 화면 예시입니다. 실제 저장은 되지 않아요.</p></div><button type="button" class="btn btn-sm" id="devPreviewOff">미리보기 끄기</button></div>` : ''}
      <section class="card-in">
        <div class="row-between"><h2 class="sec-title">연결된 기기 ${list.length}/${MAX_DEVICES}</h2></div>
        <ul class="dev-list">${list.map((d) => `<li>${ic(d.type === '태블릿' ? 'tablet' : d.type === '폴더블' ? 'fold' : 'phone')}<div><b>${esc(d.name)}</b><small>${esc(d.type)} · ${esc(d.os)} · ${fmtDate(d.linked)} 연결</small></div>${d.self ? '<span class="badge">이 기기</span>' : `<button type="button" class="btn btn-sm btn-danger-ghost" ${preview ? 'data-pvunlink' : `data-unlink="${d.id}"`}>해제</button>`}</li>`).join('')}</ul>
        <button type="button" class="btn btn-primary btn-block" id="addDev" ${list.length >= MAX_DEVICES ? 'disabled' : ''}>${ic('plus')}${list.length >= MAX_DEVICES ? `최대 ${MAX_DEVICES}대에 도달했어요` : '다른 기기 연결하기'}</button>
        ${list.length >= MAX_DEVICES ? `<p class="tiny muted center">새 기기를 연결하려면 위 목록에서 하나를 해제하세요.</p>` : ''}
      </section>
      ${preview ? `<a class="btn btn-primary btn-block" href="#/app/premium?role=user">${ic('crown')}실제로 구독해 보기</a>` : ''}
      <p class="tiny muted">기기 간에 링크 자료를 옮기는 방식(서버를 거치지 않는 직접 전송 등)은 개인정보 범위를 고려해 미팅에서 확정할 항목입니다.</p>`;
  }

  const PREVIEW_DEVICES = [
    { id: 'p0', name: '이 기기', type: '스마트폰', os: 'iOS', linked: '2026-12-01', self: true },
    { id: 'p1', name: '거실 태블릿', type: '태블릿', os: 'iPadOS', linked: '2026-12-09' },
    { id: 'p2', name: '출근용 폴더블', type: '폴더블', os: 'Android', linked: '2026-12-18' }
  ];

  function addDeviceFlow() {
    const code = String(100000 + Math.floor(Math.random() * 899999));
    sheet(`<div class="pair">
      <p class="small">새 기기에서 <b>링크서랍 › 설정 › 기기 연동 › 코드 입력</b>을 열고 아래 숫자를 입력하세요.</p>
      <div class="code">${code.slice(0, 3)} ${code.slice(3)}</div>
      <p class="tiny muted center">10분 동안 유효 · 서버는 이 코드로 두 기기를 같은 구독에 묶기만 합니다.</p>
      <div class="field"><label for="devType">시연: 연결할 기기</label>
        <select id="devType"><option value="태블릿|Android">태블릿 (Android)</option><option value="폴더블|Android">폴더블 (Android)</option><option value="태블릿|iPadOS">태블릿 (iPadOS)</option><option value="스마트폰|Android">스마트폰 (Android)</option></select></div>
      <button type="button" class="btn btn-primary btn-block" id="pairDone">시연: 새 기기에서 코드 입력 완료</button>
    </div>`, '기기 연결 코드');
    $('#pairDone').addEventListener('click', () => {
      const [type, os] = $('#devType').value.split('|');
      S.devices.push({ id: uid('d'), name: `내 ${type}`, type, os, linked: nowISO().slice(0, 10) });
      upsertMyAdminRecord(S.sub.status === 'canceling' ? 'canceled' : 'active', 'ok');
      save(); closeSheet(); toast('기기를 연결했어요', 'ok'); render();
    });
  }

  /* ---- 설정 ---- */
  function viewSettings() {
    return `<section class="card-in">
        <h2 class="sec-title">${ic('globe')}언어 · 국가</h2>
        <select id="langSel" aria-label="언어">${LANGS.map((l) => `<option value="${l.code}" ${S.settings.lang === l.code ? 'selected' : ''}>${esc(l.label)} — ${esc(l.cname)}</option>`).join('')}</select>
        <div class="chips wrap-chips lang-quick" role="group" aria-label="자주 쓰는 언어">${['ko', 'en', 'ja', 'de', 'th'].map((c) => { const x = LANGS.find((l) => l.code === c); return `<button type="button" class="chip ${S.settings.lang === c ? 'on' : ''}" data-lang="${c}">${esc(x.label)}</button>`; }).join('')}</div>
        <div class="lang-now">
          <p class="eyebrow">지금 바뀐 것 · ${esc(lang().label)} (${esc(lang().cname)})</p>
          <div class="lang-now-row"><small>하단 메뉴</small><b>${['links', 'cols', 'add', 'premium', 'settings'].map((k) => esc(t(k))).join(' · ')}</b></div>
          <div class="lang-now-row"><small>구독 가격</small><b>월 ${esc(lang().monthly)} · 연 ${esc(lang().yearly)}</b></div>
        </div>
        <p class="tiny muted">메뉴 이름과 구독 가격 표기가 함께 바뀝니다. 저장한 링크 제목은 저장한 그대로 둡니다. 시안에서는 메뉴 위주로 번역했습니다.</p>
      </section>
      <section class="card-in">
        <h2 class="sec-title">${ic('db')}내 자료 보관 위치</h2>
        <div class="split-info">
          <div>${ic('device')}<b>이 기기 안</b><p class="small">링크 ${S.links.length}개 · 컬렉션 ${S.collections.length}개 · 메모·태그</p></div>
          <div>${ic('cloud')}<b>서버</b><p class="small">구독 상태(${isPremium() ? '프리미엄' : '무료'}) · 연결 기기 ${S.devices.length}대</p></div>
        </div>
        <p class="tiny muted">인터넷이 끊겨도 저장·검색·열기는 그대로 됩니다. 운영자 화면에서도 링크 내용은 보이지 않습니다.</p>
        <button type="button" class="btn btn-sm" id="exportBtn">${ic('share')}백업 파일 내보내기</button>
      </section>
      <section class="card-in">
        <h2 class="sec-title">${ic('open')}원본 앱 설치 상태 <span class="tiny muted">(시연용)</span></h2>
        <p class="tiny muted">꺼 두면 그 앱의 링크를 열 때 브라우저로 대신 여는 동작을 볼 수 있습니다.</p>
        <ul class="switch-list">${Object.entries(SOURCES).filter(([k]) => k !== 'web').map(([k, s]) => `<li><span><span class="src-dot" style="background:${s.color}"></span>${esc(s.app)} <small class="muted">${esc(s.kind)}</small></span><label class="switch"><input type="checkbox" data-inst="${k}" ${S.settings.installed[k] !== false ? 'checked' : ''}><i></i></label></li>`).join('')}</ul>
      </section>
      <section class="card-in links-col">
        <a href="#/app/devices?role=user">${ic('device')}기기 연동 <span class="muted small">${S.devices.length}대</span></a>
        <a href="#/app/premium?role=user">${ic('crown')}구독 관리 <span class="muted small">${isPremium() ? '프리미엄' : '무료'}</span></a>
      </section>`;
  }

  /* =====================================================
     운영자
     ===================================================== */
  const ST = { active: ['이용 중', 'ok'], trial: ['무료 체험', 'info'], grace: ['결제 재시도', 'warn'], canceled: ['해지 예약', 'muted'], refunded: ['환불', 'danger'] };
  const RC = { ok: ['확인 완료', 'ok'], pending: ['확인 대기', 'info'], failed: ['확인 실패', 'danger'] };
  const countryName = (c) => (LANGS.find((l) => l.country === c) || {}).cname || c;

  function renderAdmin(screen, query) {
    const nav = [['dashboard', 'chart', '현황'], ['subs', 'crown', '구독 관리'], ['qa', 'shield', '실기기 검수표'], ['release', 'rocket', '출시 체크리스트']];
    if (!nav.some((n) => n[0] === screen)) screen = 'dashboard';
    const body = { dashboard: adminDash, subs: () => adminSubs(query), qa: adminQA, release: adminRelease }[screen]();
    return `<div class="admin wrap">
      <nav class="admin-nav" aria-label="운영자 메뉴">${nav.map(([k, i, n]) => `<a href="#/admin/${k}?role=admin" class="${screen === k ? 'on' : ''}">${ic(i)}${n}</a>`).join('')}</nav>
      <div class="admin-main">${body}</div>
    </div>`;
  }

  function qaStats() {
    let pass = 0, fail = 0, total = 0;
    S.qa.items.forEach((it) => S.qa.devices.forEach((d) => { total++; const v = (S.qa.matrix[it.id] || {})[d.id]; if (v === 'pass') pass++; if (v === 'fail') fail++; }));
    return { pass, fail, total, pct: Math.round((pass / total) * 100) };
  }
  function relStats() {
    const all = [...S.qa.release.ios, ...S.qa.release.android];
    return { done: all.filter((x) => x.done).length, total: all.length };
  }

  function adminDash() {
    const subs = S.adminSubs;
    const live = subs.filter((s) => s.status === 'active' || s.status === 'grace' || s.status === 'canceled');
    const mrr = live.reduce((a, s) => a + (s.plan === 'yearly' ? Math.round(29000 / 12) : 3900), 0);
    const byCountry = {};
    live.forEach((s) => (byCountry[s.country] = (byCountry[s.country] || 0) + 1));
    const rows = Object.entries(byCountry).sort((a, b) => b[1] - a[1]);
    const max = Math.max(1, ...rows.map((r) => r[1]));
    const ios = live.filter((s) => s.store === 'ios').length, and = live.filter((s) => s.store === 'android').length;
    const trials = subs.filter((s) => s.status === 'trial').length;
    // 결제·영수증 문제만 — 무료 체험의 '확인 대기'는 정상 흐름이라 제외
    const issues = subs.filter((s) => s.receipt === 'failed' || s.status === 'grace');
    const q = qaStats(), r = relStats();
    const barH = 26, chartH = rows.length * (barH + 10);
    return `<h1 class="page-title">운영 현황</h1>
      <p class="muted small">운영자에게는 <b>구독과 기기 정보만</b> 보입니다. 사용자가 저장한 링크 내용은 서버에 없으므로 여기에도 없습니다.</p>
      <div class="kpis">
        <div class="kpi"><small>유료 구독 중</small><b>${live.length}<em>명</em></b><span>무료 체험 ${trials}명 별도 · 환불 제외</span></div>
        <div class="kpi"><small>월 환산 매출 (추정)</small><b>₩${mrr.toLocaleString()}</b><span>원화 기준 가격으로 단순 환산</span></div>
        <div class="kpi"><small>연결된 기기</small><b>${subs.reduce((a, s) => a + (s.devices || 0), 0)}<em>대</em></b><span>구독자 1명당 최대 ${MAX_DEVICES}대</span></div>
        <div class="kpi ${issues.length ? 'warn' : ''}"><small>확인 필요</small><b>${issues.length}<em>건</em></b><span>영수증 확인 실패·결제 재시도</span></div>
      </div>
      <div class="grid-2">
        <section class="card">
          <h2 class="card-title">국가별 유료 구독 <small class="muted">(체험·환불 제외 · 합계 ${live.length}명)</small></h2>
          <svg class="hbar" viewBox="0 0 420 ${chartH}" role="img" aria-label="국가별 구독 수 막대그래프">
            ${rows.map(([c, n], i) => { const y = i * (barH + 10), w = Math.max(6, (n / max) * 280); return `<text x="0" y="${y + 18}" class="lbl">${esc(countryName(c))}</text><rect x="70" y="${y}" width="${w}" height="${barH}" rx="5" class="bar-fill"/><text x="${76 + w}" y="${y + 18}" class="val">${n}</text>`; }).join('')}
          </svg>
        </section>
        <section class="card">
          <h2 class="card-title">스토어별 유료 구독 <small class="muted">(합계 ${live.length}명)</small></h2>
          <div class="store-split"><div style="flex:${ios || 1}" class="s-ios">iOS ${ios}</div><div style="flex:${and || 1}" class="s-and">Android ${and}</div></div>
          <h2 class="card-title mt">완료 기준 진행</h2>
          <div class="meter"><div class="meter-top"><span>실기기 검수 통과</span><b>${q.pass}/${q.total} · ${q.pct}%</b></div><div class="bar"><i style="width:${q.pct}%"></i></div></div>
          ${q.fail ? `<p class="small"><span class="badge badge-danger">실패 ${q.fail}건</span> <a href="#/admin/qa?role=admin">검수표에서 보기 →</a></p>` : ''}
          <div class="meter"><div class="meter-top"><span>스토어 출시 준비</span><b>${r.done}/${r.total}</b></div><div class="bar"><i style="width:${Math.round((r.done / r.total) * 100)}%"></i></div></div>
          <h2 class="card-title mt">최근 7일 신규 구독</h2>
          ${weekChart(subs)}
        </section>
      </div>
      <section class="card">
        <h2 class="card-title">확인이 필요한 구독 <small class="muted">(영수증 확인 실패·결제 재시도)</small></h2>
        ${issues.length ? `<ul class="issue-list">${issues.map((s) => `<li><b>${esc(s.user)}</b><span>${esc(countryName(s.country))} · ${s.store === 'ios' ? 'iOS' : 'Android'}</span>${badge(ST[s.status])}${badge(RC[s.receipt])}</li>`).join('')}</ul><a class="link-btn" href="#/admin/subs?role=admin">구독 관리에서 처리 →</a>`
          : `<div class="empty">${ic('check', 'big ok')}<b>확인할 구독이 없어요</b></div>`}
        ${trials ? `<p class="tiny muted">무료 체험 ${trials}명의 영수증 ‘확인 대기’는 정상 상태라 이 목록에 넣지 않았습니다.</p>` : ''}
      </section>`;
  }
  function weekChart(subs) {
    const days = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(TODAY); d.setDate(d.getDate() - i); days.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`); }
    const counts = days.map((d) => subs.filter((s) => s.started === d).length);
    const max = Math.max(2, ...counts), H = 70, base = 84, bw = 30, gap = (420 - bw * 7) / 6;
    const total = counts.reduce((a, b) => a + b, 0);
    return `<svg class="vbar" viewBox="0 0 420 104" role="img" aria-label="최근 7일 신규 구독 ${total}건">
      <path d="M0 ${base}.5H420" class="axis"/>
      ${counts.map((n, i) => { const x = i * (bw + gap), h = Math.max(0, (n / max) * H); return `<rect x="${x}" y="${base - Math.max(3, h)}" width="${bw}" height="${Math.max(3, h)}" rx="4" class="${n ? 'bar-fill' : 'bar-zero'}"/>${n ? `<text x="${x + bw / 2}" y="${base - h - 6}" class="val" text-anchor="middle">${n}</text>` : ''}<text x="${x + bw / 2}" y="${base + 16}" class="lbl" text-anchor="middle">${Number(days[i].slice(8))}일</text>`; }).join('')}
    </svg><p class="tiny muted">무료 체험 포함 ${total}건 · 시연 중 구독하면 오늘 칸이 올라갑니다.</p>`;
  }
  const badge = (x) => `<span class="badge badge-${x[1]}">${x[0]}</span>`;

  function adminSubs() {
    const f = S.ui.adm || { status: '', store: '', q: '' };
    const arr = S.adminSubs.filter((s) => (!f.status || s.status === f.status) && (!f.store || s.store === f.store) && (!f.q || (s.user + countryName(s.country)).toLowerCase().includes(f.q.toLowerCase())));
    return `<h1 class="page-title">구독 관리</h1>
      <p class="muted small">스토어 영수증을 서버에서 확인한 결과입니다. 사용자 식별은 익명 ID만 사용합니다.</p>
      <div class="filters">
        <input id="aq" type="search" placeholder="ID·국가 검색" value="${esc(f.q)}" aria-label="검색">
        <select id="aStatus" aria-label="상태"><option value="">전체 상태</option>${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${f.status === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select>
        <select id="aStore" aria-label="스토어"><option value="">전체 스토어</option><option value="ios" ${f.store === 'ios' ? 'selected' : ''}>iOS</option><option value="android" ${f.store === 'android' ? 'selected' : ''}>Android</option></select>
      </div>
      ${arr.length ? `<table class="table rtable">
        <thead><tr><th>사용자 ID</th><th>국가</th><th>스토어</th><th>플랜</th><th>상태</th><th>시작일</th><th>영수증 확인</th><th>기기</th><th></th></tr></thead>
        <tbody>${arr.map((s) => `<tr class="${s.me ? 'me' : ''}">
          <td data-label="사용자 ID"><b>${esc(s.user)}</b></td>
          <td data-label="국가">${esc(countryName(s.country))}</td>
          <td data-label="스토어">${s.store === 'ios' ? 'iOS' : 'Android'}</td>
          <td data-label="플랜">${s.plan === 'yearly' ? '연간' : '월간'}</td>
          <td data-label="상태">${badge(ST[s.status])}</td>
          <td data-label="시작일">${fmtDate(s.started)}</td>
          <td data-label="영수증 확인">${badge(RC[s.receipt])}</td>
          <td data-label="기기">${s.devices}대</td>
          <td data-label="">${s.receipt !== 'ok' ? `<button type="button" class="btn btn-sm" data-verify="${s.id}">다시 확인</button>` : ''}</td>
        </tr>`).join('')}</tbody></table>`
        : `<div class="empty">${ic('search', 'big')}<b>조건에 맞는 구독이 없어요</b><button type="button" class="btn btn-sm" data-aclear>필터 지우기</button></div>`}`;
  }

  function adminQA() {
    const q = qaStats();
    const label = { pass: '통과', fail: '실패', '': '미검수' };
    let lastGroup = '';
    return `<h1 class="page-title">실기기 검수표</h1>
      <p class="muted small">발주 완료 기준 “iOS와 Android 실기기에서 검수 기준대로 작동”을 항목 × 기기로 쪼갰습니다. 칸을 누르면 <b>미검수 → 통과 → 실패</b> 순으로 바뀌고 저장됩니다.</p>
      <div class="kpis kpis-3">
        <div class="kpi"><small>통과</small><b>${q.pass}</b><span>/ ${q.total}칸</span></div>
        <div class="kpi ${q.fail ? 'warn' : ''}"><small>실패</small><b>${q.fail}</b><span>칸</span></div>
        <div class="kpi"><small>진행률</small><b>${q.pct}%</b><span>통과 기준</span></div>
      </div>
      <div class="qa-wrap"><table class="table qa-table">
        <thead><tr><th>검수 항목</th>${S.qa.devices.map((d) => `<th>${esc(d.name)}</th>`).join('')}</tr></thead>
        <tbody>${S.qa.items.map((it) => {
          const g = it.group !== lastGroup ? `<tr class="grp"><td colspan="${S.qa.devices.length + 1}">${esc(it.group)}</td></tr>` : '';
          lastGroup = it.group;
          return g + `<tr><td class="qa-name"><span class="tiny muted">${esc(it.group)}</span>${esc(it.name)}</td>${S.qa.devices.map((d) => { const v = (S.qa.matrix[it.id] || {})[d.id] || ''; return `<td data-label="${esc(d.name)}"><button type="button" class="qa-cell st-${v || 'none'}" data-qa="${it.id}|${d.id}" aria-label="${esc(it.name)} ${esc(d.name)} ${label[v]}">${v === 'pass' ? ic('check') : v === 'fail' ? '✕' : '–'}<span>${label[v]}</span></button></td>`; }).join('')}</tr>`;
        }).join('')}</tbody></table></div>`;
  }

  function adminRelease() {
    const col = (key, name) => {
      const list = S.qa.release[key], done = list.filter((x) => x.done).length;
      return `<section class="card">
        <div class="row-between"><h2 class="card-title">${name}</h2><span class="badge ${done === list.length ? 'badge-ok' : ''}">${done === list.length ? '출시 완료' : `${done}/${list.length}`}</span></div>
        <div class="bar"><i style="width:${Math.round((done / list.length) * 100)}%"></i></div>
        <ul class="checklist">${list.map((x) => `<li><label class="check"><input type="checkbox" data-rel="${key}|${x.id}" ${x.done ? 'checked' : ''}><span>${esc(x.name)}</span></label></li>`).join('')}</ul>
      </section>`;
    };
    const q = qaStats();
    return `<h1 class="page-title">출시 체크리스트</h1>
      <p class="muted small">발주 완료 기준 “두 스토어에 정식 출시되면 완료”. 체크하면 현황 화면의 진행 막대에도 반영됩니다.</p>
      ${q.fail ? `<p class="notice warn">실기기 검수에 실패 ${q.fail}칸이 남아 있어요. 심사 제출 전에 정리하는 것을 권합니다. <a href="#/admin/qa?role=admin">검수표 →</a></p>` : ''}
      <div class="grid-2">${col('ios', 'iOS 스토어')}${col('android', 'Android 스토어')}</div>`;
  }

  /* ---------- 시트(모달) ---------- */
  function sheet(html, title) {
    $('#sheetRoot').innerHTML = `<div class="sheet-back" data-sclose></div><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title || '')}"><div class="sheet-head"><b>${esc(title || '')}</b><button type="button" class="icon-btn" data-sclose aria-label="닫기">✕</button></div><div class="sheet-body">${html}</div></div>`;
    $$('#sheetRoot [data-sclose]').forEach((b) => b.addEventListener('click', closeSheet));
  }
  function closeSheet() { $('#sheetRoot').innerHTML = ''; }
  function confirmSheet(title, msg, okText, onOk) {
    sheet(`<p>${msg}</p><div class="row-end"><button type="button" class="btn" data-sclose2>취소</button><button type="button" class="btn btn-danger" id="okBtn">${esc(okText)}</button></div>`, title);
    $('[data-sclose2]').addEventListener('click', closeSheet);
    $('#okBtn').addEventListener('click', () => { closeSheet(); onOk(); });
  }

  /* ---------- 이벤트 바인딩 ---------- */
  function bind(role, parts) {
    $$('[data-device]').forEach((b) => b.addEventListener('click', () => {
      S.ui.device = b.dataset.device; save();
      const [p, q] = location.hash.split('?');
      const sp = new URLSearchParams(q || '');
      if (sp.has('device')) { sp.delete('device'); go(p + '?' + sp.toString()); } else render();
    }));
    $$('[data-open]').filter((b) => !b.closest('#list')).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openOriginal(b.dataset.open); }));
    $$('[data-fav]').filter((b) => !b.closest('#list')).forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault();
      const l = S.links.find((x) => x.id === b.dataset.fav); l.fav = !l.fav; save();
      toast(l.fav ? '즐겨찾기에 추가했어요' : '즐겨찾기에서 뺐어요'); render();
    }));
    if (role === 'user') bindUser(parts[1] || 'links', parts[2]);
    if (role === 'admin') bindAdmin(parts[1] || 'dashboard');
  }

  function refreshList() {
    const list = $('#list');
    if (list) { list.innerHTML = listHTML(list.dataset.col); bindListItems(); }
    else render();
  }
  function bindListItems() {
    $$('#list [data-open]').forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); openOriginal(b.dataset.open); }));
    $$('#list [data-fav]').forEach((b) => b.addEventListener('click', (e) => {
      e.preventDefault();
      const l = S.links.find((x) => x.id === b.dataset.fav); l.fav = !l.fav; save();
      toast(l.fav ? '즐겨찾기에 추가했어요' : '즐겨찾기에서 뺐어요'); refreshList();
    }));
    $$('#list [data-clearfilter]').forEach((b) => b.addEventListener('click', () => { S.ui.q = ''; S.ui.filter = 'all'; save(); render(); }));
  }

  function bindUser(screen, id) {
    if (screen === 'links' || !['add', 'link', 'collections', 'share', 'premium', 'settings', 'devices'].includes(screen)) {
      const q = $('#q');
      q && q.addEventListener('input', () => { S.ui.q = q.value; save(); refreshList(); });
      $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
        S.ui.filter = b.dataset.filter; save();
        $$('[data-filter]').forEach((x) => x.classList.toggle('on', x === b)); refreshList();
      }));
      const so = $('#sort'); so && so.addEventListener('change', () => { S.ui.sort = so.value; save(); refreshList(); });
      bindListItems();
    }

    if (screen === 'add') {
      const url = $('#url'), title = $('#title'), btn = $('#saveBtn');
      let col = (parse().query.col) || '', exampleTitle = '';
      const upd = () => {
        const src = detectSource(url.value), dup = url.value && findDup(url.value);
        const d = $('#detect');
        if (dup) d.innerHTML = `<span class="warn-text">이미 저장된 링크예요.</span> <a href="#/app/link/${dup.id}?role=user">저장된 링크 보기 →</a>`;
        else if (src) d.innerHTML = `<span class="src-dot" style="background:${SOURCES[src].color}"></span>${src === 'web' ? '웹페이지 링크 — 브라우저로 엽니다' : `‘${esc(SOURCES[src].app)}’ 링크로 인식 — 누르면 이 앱에서 열립니다`}`;
        else d.innerHTML = url.value ? '<span class="muted">어느 앱 링크인지 알 수 없어요. 링크 주소가 맞는지 확인해 주세요.</span>' : '';
        btn.disabled = !(url.value.trim() && title.value.trim());
      };
      url.addEventListener('input', () => { if (exampleTitle && title.value === exampleTitle) { title.value = ''; exampleTitle = ''; } upd(); });
      title.addEventListener('input', upd);
      $$('[data-ex]').forEach((b) => b.addEventListener('click', () => {
        const e = EXAMPLES[b.dataset.ex]; url.value = SOURCES[e.source].scheme + e.code; title.value = exampleTitle = e.title; upd();
        $('#urlErr').textContent = $('#titleErr').textContent = '';
      }));
      $$('#colPick .chip').forEach((b) => b.addEventListener('click', () => { col = b.dataset.col; $$('#colPick .chip').forEach((x) => x.classList.toggle('on', x === b)); }));
      $('#addForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const src = detectSource(url.value);
        $('#urlErr').textContent = !url.value.trim() ? '링크 주소를 넣어 주세요.' : !src ? '링크 형식이 아니에요.' : '';
        $('#titleErr').textContent = title.value.trim() ? '' : '제목을 넣어 주세요.';
        if (!src || !title.value.trim()) return;
        const dup = findDup(url.value);
        if (dup) { toast('이미 저장된 링크예요'); go(`#/app/link/${dup.id}?role=user`); return; }
        if (overLinkLimit()) return;
        const raw = url.value.trim();
        addLink({ source: src, code: raw.split('/').pop() || raw, url: raw, title: title.value.trim(), col, tags: $('#tags').value.split(',').map((x) => x.trim()).filter(Boolean), memo: $('#memo').value.trim(), fav: $('#favIn').checked });
        S.ui.filter = 'all'; S.ui.q = ''; S.ui.sort = 'recent'; save();
        toast('링크를 저장했어요', 'ok'); go('#/app/links?role=user');
      });
    }

    if (screen === 'link') {
      const l = S.links.find((x) => x.id === id); if (!l) return;
      $$('[data-read]').forEach((b) => b.addEventListener('click', () => { l.unread = !l.unread; save(); toast(l.unread ? '안 본 링크로 표시했어요' : '본 링크로 표시했어요'); render(); }));
      $('#editForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const tt = $('#eTitle').value.trim();
        if (!tt) { $('#eErr').textContent = '제목은 비워 둘 수 없어요.'; return; }
        Object.assign(l, { title: tt, col: $('#eCol').value || null, tags: $('#eTags').value.split(',').map((x) => x.trim()).filter(Boolean), memo: $('#eMemo').value.trim() });
        save(); toast('변경 내용을 저장했어요', 'ok'); render();
      });
      $('[data-del]').addEventListener('click', () => confirmSheet('링크 삭제', `‘${esc(l.title)}’ 링크를 지울까요? 이 기기에서 바로 삭제됩니다.`, '삭제', () => {
        S.links = S.links.filter((x) => x.id !== l.id); save(); toast('링크를 삭제했어요'); go('#/app/links?role=user');
      }));
    }

    if (screen === 'collections') {
      $('#colForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('#colName').value.trim();
        if (!name) { toast('컬렉션 이름을 넣어 주세요', 'err'); return; }
        if (S.collections.some((c) => c.name === name)) { toast('같은 이름의 컬렉션이 있어요', 'err'); return; }
        if (!isPremium() && S.collections.length >= FREE_COLS) { paywall(`무료 플랜은 컬렉션 ${FREE_COLS}개까지 만들 수 있어요.`); return; }
        S.collections.push({ id: uid('c'), name, color: COLORS[S.collections.length % COLORS.length] }); save();
        toast(`‘${name}’ 컬렉션을 만들었어요`, 'ok'); render();
      });
      $$('[data-rename]').forEach((b) => b.addEventListener('click', () => {
        const c = colById(b.dataset.rename);
        sheet(`<form id="rnForm" class="form"><div class="field"><label for="rn">새 이름</label><input id="rn" value="${esc(c.name)}" maxlength="20"></div><button class="btn btn-primary btn-block" type="submit">저장</button></form>`, '컬렉션 이름 바꾸기');
        $('#rn').focus();
        $('#rnForm').addEventListener('submit', (e) => { e.preventDefault(); const v = $('#rn').value.trim(); if (!v) return; c.name = v; save(); toast('이름을 바꿨어요', 'ok'); render(); });
      }));
      $$('[data-delcol]').forEach((b) => b.addEventListener('click', () => {
        const c = colById(b.dataset.delcol), n = S.links.filter((l) => l.col === c.id).length;
        confirmSheet('컬렉션 삭제', `‘${esc(c.name)}’ 컬렉션을 지울까요?${n ? ` 안에 있던 링크 ${n}개는 지워지지 않고 <b>미분류</b>로 옮겨집니다.` : ''}`, '삭제', () => {
          S.links.forEach((l) => { if (l.col === c.id) l.col = null; });
          S.collections = S.collections.filter((x) => x.id !== c.id); save(); toast('컬렉션을 삭제했어요'); render();
        });
      }));
      $$('[data-tag]').forEach((b) => b.addEventListener('click', () => { S.ui.q = b.dataset.tag; S.ui.filter = 'all'; save(); go('#/app/links?role=user'); }));
    }

    if (screen === 'share') {
      $$('[data-sample]').forEach((b) => b.addEventListener('click', () => { S.ui.shareIdx = Number(b.dataset.sample); save(); render(); }));
      $('#extShare').addEventListener('click', shareSheet);
    }

    if (screen === 'premium') {
      let store = 'ios';
      $$('#storePick button').forEach((b) => b.addEventListener('click', () => { store = b.dataset.store; $$('#storePick button').forEach((x) => x.classList.toggle('on', x === b)); }));
      const buy = $('#buy'); buy && buy.addEventListener('click', () => startPurchase($('input[name=plan]:checked').value, store));
      const rs = $('#restore'); rs && rs.addEventListener('click', () => {
        if (!S.sub.everPaid || !S.sub.plan) { toast('이 계정으로 복원할 구독이 없어요'); return; }
        S.sub.status = 'active'; const exp = new Date(); exp.setMonth(exp.getMonth() + 1); S.sub.expires = exp.toISOString().slice(0, 16);
        upsertMyAdminRecord('active', 'ok'); save(); toast('구독을 복원했어요', 'ok'); render();
      });
      const cs = $('#cancelSub'); cs && cs.addEventListener('click', () => confirmSheet('구독 해지', `해지해도 ${fmtDate(S.sub.expires)}까지는 프리미엄을 쓸 수 있어요. 해지할까요?`, '해지', () => {
        S.sub.status = 'canceling'; upsertMyAdminRecord('canceled', 'ok'); save(); toast('해지를 예약했어요'); render();
      }));
      const rm = $('#resume'); rm && rm.addEventListener('click', () => { S.sub.status = 'active'; upsertMyAdminRecord('active', 'ok'); save(); toast('해지를 취소했어요', 'ok'); render(); });
      const ex = $('#expire'); ex && ex.addEventListener('click', () => {
        S.sub.status = 'free'; S.devices = S.devices.filter((d) => d.self);
        S.adminSubs = S.adminSubs.filter((r) => !r.me); save(); toast('구독이 만료되어 무료 플랜으로 돌아왔어요'); render();
      });
    }

    if (screen === 'devices') {
      const ad = $('#addDev'); ad && ad.addEventListener('click', addDeviceFlow);
      const pv = $('#devPreview'); pv && pv.addEventListener('click', () => { S.ui.devPreview = true; save(); render(); });
      const pvo = $('#devPreviewOff'); pvo && pvo.addEventListener('click', () => { S.ui.devPreview = false; save(); render(); });
      $$('[data-pvunlink]').forEach((b) => b.addEventListener('click', () => toast('미리보기에서는 실제로 해제되지 않아요')));
      $$('[data-unlink]').forEach((b) => b.addEventListener('click', () => {
        const d = S.devices.find((x) => x.id === b.dataset.unlink);
        confirmSheet('기기 연결 해제', `‘${esc(d.name)}’의 연결을 끊을까요? 그 기기에 저장된 링크는 그 기기에 그대로 남습니다.`, '해제', () => {
          S.devices = S.devices.filter((x) => x.id !== d.id); upsertMyAdminRecord('active', 'ok'); save(); toast('연결을 해제했어요'); render();
        });
      }));
    }

    if (screen === 'settings') {
      const setLang = (code) => {
        S.settings.lang = code; save();
        const rec = S.adminSubs.find((r) => r.me); if (rec) { rec.country = lang().country; save(); }
        toast(`${lang().label} · ${lang().cname} 가격으로 바꿨어요`, 'ok'); go('#/app/settings?role=user');
      };
      $('#langSel').addEventListener('change', (e) => setLang(e.target.value));
      $$('[data-lang]').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
      $$('[data-inst]').forEach((c) => c.addEventListener('change', () => {
        S.settings.installed[c.dataset.inst] = c.checked; save();
        toast(`${SOURCES[c.dataset.inst].app}: ${c.checked ? '설치됨' : '설치 안 됨'}으로 바꿨어요`);
      }));
      $('#exportBtn').addEventListener('click', () => {
        const data = { app: '링크서랍', exported: nowISO(), collections: S.collections, links: S.links.map((l) => ({ title: l.title, source: l.source, url: linkUrl(l), col: l.col, tags: l.tags, memo: l.memo, saved: l.saved, fav: l.fav })) };
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
        a.download = 'linkdrawer-backup.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        toast('백업 파일을 내보냈어요', 'ok');
      });
    }
  }

  function bindAdmin(screen) {
    if (screen === 'subs') {
      S.ui.adm = S.ui.adm || { status: '', store: '', q: '' };
      const upd = () => { S.ui.adm = { q: $('#aq').value, status: $('#aStatus').value, store: $('#aStore').value }; save(); };
      const aq = $('#aq');
      if (aq) {
        aq.addEventListener('change', () => { upd(); render(); });
        aq.addEventListener('keydown', (e) => { if (e.key === 'Enter') { upd(); render(); } });
        $('#aStatus').addEventListener('change', () => { upd(); render(); });
        $('#aStore').addEventListener('change', () => { upd(); render(); });
      }
      $$('[data-aclear]').forEach((b) => b.addEventListener('click', () => { S.ui.adm = { status: '', store: '', q: '' }; save(); render(); }));
      $$('[data-verify]').forEach((b) => b.addEventListener('click', () => {
        const s = S.adminSubs.find((x) => x.id === b.dataset.verify);
        b.disabled = true; b.textContent = '확인 중…';
        setTimeout(() => {
          s.receipt = 'ok'; if (s.status === 'grace') s.status = 'active';          save(); toast(`${s.user} 영수증 확인 완료`, 'ok'); render();
        }, 700);
      }));
    }
    if (screen === 'qa') {
      $$('[data-qa]').forEach((b) => b.addEventListener('click', () => {
        const [it, d] = b.dataset.qa.split('|');
        S.qa.matrix[it] = S.qa.matrix[it] || {};
        const cur = S.qa.matrix[it][d] || '';
        S.qa.matrix[it][d] = cur === '' ? 'pass' : cur === 'pass' ? 'fail' : '';
        save(); render();
      }));
    }
    if (screen === 'release') {
      $$('[data-rel]').forEach((c) => c.addEventListener('change', () => {
        const [k, id] = c.dataset.rel.split('|');
        const x = S.qa.release[k].find((y) => y.id === id); x.done = c.checked; save();
        const list = S.qa.release[k];
        toast(list.every((y) => y.done) ? `${k === 'ios' ? 'iOS' : 'Android'} 스토어 출시 완료!` : '체크리스트를 저장했어요', 'ok');
        render();
      }));
    }
  }

  /* ---------- 시작 ---------- */
  $('#resetBtn').addEventListener('click', () => confirmSheet('데모 초기화', '저장·수정·체크한 내용을 모두 지우고 처음 시드 데이터로 되돌릴까요?', '초기화', () => {
    localStorage.removeItem(KEY); S = clone(SEED); save(); toast('처음 상태로 되돌렸어요', 'ok'); render();
  }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
  window.addEventListener('hashchange', render);
  render();
})();
