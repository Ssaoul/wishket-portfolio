/* 한잔지도 — 제안용 시안. 해시 라우팅 + localStorage 저장. */
(function () {
  const LS = 'hanjan-map-demo-v3';
  let S = load();
  let mapInst = null, prevHash = '';

  function load() {
    try { const v = JSON.parse(localStorage.getItem(LS)); if (v && v.v === 3) return v; } catch (e) { }
    const s = buildSeed(); try { localStorage.setItem(LS, JSON.stringify(s)); } catch (e) { } return s;
  }
  function save() {
    try { localStorage.setItem(LS, JSON.stringify(S)); return true; }
    catch (e) { toast('저장 공간이 가득 찼어요. 상단 “데모 초기화” 후 다시 시도해 주세요.', 'error'); return false; }
  }
  const uid = p => p + (++S.seq) + Date.now().toString(36).slice(-3);

  /* ── 공통 도우미 ── */
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const P = {
    home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z', map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z', plus: 'M12 5v14M5 12h14',
    heart: 'M12 20s-7-4.4-9.3-9A5 5 0 0 1 12 6a5 5 0 0 1 9.3 5c-2.3 4.6-9.3 9-9.3 9z', msg: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z',
    user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', pin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4', x: 'M6 6l12 12M18 6 6 18', edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
    eyeoff: 'M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c5 0 9 6 9 6a17 17 0 0 1-2.6 3.2M6.6 6.6C4.3 8.1 3 12 3 12s4 6 9 6a9 9 0 0 0 4.4-1.1',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', check: 'M5 12l5 5L20 7',
    flag: 'M5 21V4M5 4h11l-2 4 2 4H5', camera: 'M4 7h3l2-3h6l2 3h3v13H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    coffee: 'M4 8h13v5a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6zM17 9h1.5a2.5 2.5 0 0 1 0 5H17M8 2v3M12 2v3',
    refresh: 'M20 11A8 8 0 0 0 5.3 6.3L3 9M3 4v5h5M4 13a8 8 0 0 0 14.7 4.7L21 15M21 20v-5h-5', trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
    shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z', layers: 'M12 3 2 8l10 5 10-5zM2 13l10 5 10-5', inbox: 'M3 13h5l1 3h6l1-3h5M5 5h14l2 8v6H3v-6z',
    lock: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4', upload: 'M12 16V4M7 9l5-5 5 5M4 20h16', send: 'M4 12 20 4l-6 16-3-7z', left: 'M15 6l-6 6 6 6',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01', db: 'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3zM4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    store: 'M3 9l2-5h14l2 5M3 9h18v2a3 3 0 0 1-6 0 3 3 0 0 1-6 0 3 3 0 0 1-6 0zM5 13v8h14v-8M10 21v-5h4v5', phone: 'M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 18h2'
  };
  const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
  const rel = iso => {
    const d = (Date.now() - new Date(iso)) / 1000;
    if (d < 60) return '방금'; if (d < 3600) return Math.floor(d / 60) + '분 전'; if (d < 86400) return Math.floor(d / 3600) + '시간 전';
    if (d < 86400 * 2) return '어제'; if (d < 86400 * 7) return Math.floor(d / 86400) + '일 전'; const t = new Date(iso); return `${t.getMonth() + 1}월 ${t.getDate()}일`;
  };
  /* 날짜 하나로 통일해 보여 줄 때: 오늘 · 어제 · 11월 15일 */
  const day = iso => {
    const t = new Date(iso), n = new Date(), d0 = new Date(n.getFullYear(), n.getMonth(), n.getDate()), diff = Math.round((d0 - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5);
    return diff <= 0 ? '오늘' : diff === 1 ? '어제' : `${t.getMonth() + 1}월 ${t.getDate()}일`;
  };
  const user = id => S.users.find(u => u.id === id) || { id, name: '알 수 없음', color: '#999' };
  const cafeOf = id => S.cafes.find(c => c.id === id);
  const photoOf = id => S.photos.find(p => p.id === id);
  const av = (u, cls = '') => `<span class="av ${cls}" style="background:${u.color}" aria-hidden="true">${esc(u.name[0])}</span>`;
  const imgSrc = p => p.img || Scenes.url(p.scene, p.tone, p.v || 0);
  const img = (p, alt) => `<img src="${imgSrc(p)}" alt="${esc(alt || (cafeOf(p.cafeId)?.name + ' 사진'))}" loading="lazy">`;
  const openCafes = () => S.cafes.filter(c => c.status === 'open');
  const visible = () => S.photos.filter(p => !p.hidden && (p.visibility === 'public' || p.userId === S.me) && cafeOf(p.cafeId)?.status === 'open');
  const publicPhotos = () => visible().filter(p => p.visibility === 'public');
  const counts = () => publicPhotos().reduce((m, p) => (m[p.cafeId] = (m[p.cafeId] || 0) + 1, m), {});
  const cafePhotos = cid => visible().filter(p => p.cafeId === cid && (p.visibility === 'public' || p.userId === S.me)).sort(byNew);
  const byNew = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
  /* 받침 유무로 조사 고르기: josa('카페', '을', '를') → '카페를' */
  const josa = (w, a, b) => { const c = String(w).trim().slice(-1).charCodeAt(0); const has = c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 > 0 : false; return w + (has ? a : b); };
  const fadeScroll = el => { if (!el) return; const upd = () => el.classList.toggle('fade', el.scrollWidth - el.clientWidth - el.scrollLeft > 4); el.addEventListener('scroll', upd, { passive: true }); upd(); requestAnimationFrame(upd); };
  const emptyState =(icon, title, text, action = '') => `<div class="empty-state"><div class="ico">${ic(icon)}</div><b>${title}</b>${text}${action ? `<div>${action}</div>` : ''}</div>`;

  function toast(msg, type = 'ok') {
    const t = document.createElement('div'); t.className = 'toast ' + type;
    t.innerHTML = (type === 'ok' ? ic('check') : '') + `<span>${esc(msg)}</span>`;
    $('#toasts').appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  function modal(title, body, foot, onMount) {
    const root = $('#modal-root');
    root.innerHTML = `<div class="modal-bg"><div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
      <div class="modal-head"><h2>${esc(title)}</h2><button class="icon-btn" data-close aria-label="닫기">${ic('x')}</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div></div>`;
    const close = () => { root.innerHTML = ''; document.removeEventListener('keydown', onKey); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    root.querySelector('.modal-bg').addEventListener('click', e => { if (e.target.classList.contains('modal-bg') || e.target.closest('[data-close]')) close(); });
    onMount && onMount(root.querySelector('.modal'), close);
  }
  function confirmBox(title, text, okLabel, cb, danger) {
    modal(title, `<p style="margin:0">${text}</p>`, `<button class="btn ghost" data-close>취소</button><button class="btn ${danger ? 'danger' : 'primary'}" id="ok">${okLabel}</button>`,
      (m, close) => $('#ok', m).onclick = () => { close(); cb(); });
  }

  /* ── 라우터 ── */
  function parse() {
    const h = location.hash.replace(/^#/, '') || '/home';
    const [path, qs] = h.split('?'); const q = Object.fromEntries(new URLSearchParams(qs || ''));
    return { parts: path.split('/').filter(Boolean), q, path };
  }
  const go = h => { if (location.hash === h) render(); else location.hash = h; };

  function render() {
    const { parts, q } = parse();
    if (q.role && q.role !== S.role && ['user', 'admin'].includes(q.role)) { S.role = q.role; save(); }
    if (mapInst) { mapInst.destroy(); mapInst = null; }
    $('#modal-root').innerHTML = '';
    shell(parts);
    const v = $('#view'); const [a, b, c] = parts;
    try {
      if (a === 'home' || !a) home(v);
      else if (a === 'map') mapPage(v, q);
      else if (a === 'cafe' && b) cafePage(v, b);
      else if (a === 'feed') feedPage(v, q);
      else if (a === 'photo' && b) photoPage(v, b);
      else if (a === 'upload') uploadPage(v, q);
      else if (a === 'me') myMap(v, S.me, q);
      else if (a === 'user' && b) myMap(v, b, q);
      else if (a === 'admin') {
        if (S.role !== 'admin') return adminGate(v);
        if (b === 'requests') adminRequests(v); else if (b === 'reports') adminReports(v); else if (b === 'roadmap') roadmap(v); else adminCafes(v, q);
      } else v.innerHTML = emptyState('map', '없는 화면이에요', '<p>주소를 다시 확인해 주세요.</p>', '<a class="btn primary" href="#/home">처음으로</a>');
    } catch (e) { console.error(e); v.innerHTML = emptyState('x', '화면을 불러오지 못했어요', `<p class="small">${esc(e.message)}</p>`); }
    window.scrollTo(0, 0);
  }

  function shell(parts) {
    const admin = S.role === 'admin', a = parts[0] || 'home', b = parts[1];
    const pending = S.cafes.filter(c => c.status === 'pending').length, rep = S.reports.filter(r => r.status === 'open').length;
    const nav = admin
      ? [['#/home', 'home', '안내', a === 'home'], ['#/admin/cafes', 'db', '카페 데이터', a === 'admin' && (!b || b === 'cafes')], ['#/admin/requests', 'inbox', `제보 승인${pending ? ` (${pending})` : ''}`, b === 'requests'], ['#/admin/reports', 'shield', `신고 처리${rep ? ` (${rep})` : ''}`, b === 'reports'], ['#/admin/roadmap', 'layers', '확장 구조', b === 'roadmap'], ['#/map', 'map', '이용자 지도', a === 'map']]
      : [['#/home', 'home', '안내', a === 'home'], ['#/map', 'map', '카페 지도', a === 'map' || a === 'cafe'], ['#/feed', 'grid', '사진 피드', a === 'feed' || a === 'photo'], ['#/upload', 'plus', '사진 올리기', a === 'upload', 'fab'], ['#/me', 'user', '나의 지도', a === 'me' || (a === 'user' && b === S.me)]];
    $('#topbar').innerHTML = `<div class="row">
      <a class="brand" href="#/home"><span class="logo">${ic('coffee', 'sm')}</span>한잔지도</a>
      <span class="disclaimer">제안용 시안 · 모든 데이터는 가상입니다</span><span class="spacer"></span>
      <div class="roles" role="tablist" aria-label="역할 전환">
        <button role="tab" data-role="user" class="${!admin ? 'on' : ''}" aria-selected="${!admin}">이용자로 보기</button>
        <button role="tab" data-role="admin" class="${admin ? 'on' : ''}" aria-selected="${admin}">운영자로 보기</button>
      </div>
      <button class="reset" id="reset" title="모든 데이터를 처음 상태로">${ic('refresh', 'sm')}<span>데모 초기화</span></button>
    </div><nav class="topnav" aria-label="메뉴">${nav.map(n => `<a href="${n[0]}" class="${n[3] ? 'on' : ''}">${ic(n[1], 'sm')}${n[2]}</a>`).join('')}</nav>`;
    const tabs = admin ? nav.slice(1, 6) : nav;
    $('#tabbar').innerHTML = tabs.map(n => `<a href="${n[0]}" class="${n[3] ? 'on' : ''} ${n[4] || ''}">${ic(n[1])}<span>${n[2].replace(/ \(\d+\)/, '')}</span></a>`).join('');
    $$('[data-role]').forEach(btn => btn.onclick = () => {
      S.role = btn.dataset.role; save();
      toast(S.role === 'admin' ? '운영자 화면으로 전환했어요' : '이용자 화면으로 전환했어요');
      go(S.role === 'admin' ? '#/admin/cafes' : '#/map');
    });
    $('#reset').onclick = () => confirmBox('데모 초기화', '올린 사진, 좋아요, 댓글, 등록한 카페를 모두 지우고 처음 상태로 되돌립니다.', '초기화', () => {
      const role = S.role; S = buildSeed(); S.role = role; save(); toast('처음 상태로 되돌렸어요'); render();
    }, true);
  }

  /* ── 홈: 시연 가이드 + 요구사항 대응표 ── */
  function home(v) {
    const pp = publicPhotos().sort(byNew);
    const mine = new Set(visible().filter(p => p.userId === S.me).map(p => p.cafeId));
    const likes = pp.reduce((a, p) => a + p.likes.length, 0), cmts = pp.reduce((a, p) => a + p.comments.length, 0);
    /* 첫 화면 사진 6칸은 장면이 겹치지 않게 고른다(같은 메뉴 사진이 나란히 붙지 않도록) */
    const heroPics = []; [...pp].sort((a, b) => b.likes.length - a.likes.length || byNew(a, b)).forEach(p => { if (heroPics.length < 6 && !heroPics.some(h => h.scene === p.scene || h.cafeId === p.cafeId)) heroPics.push(p); });
    pp.forEach(p => { if (heroPics.length < 6 && !heroPics.includes(p)) heroPics.push(p); });
    const reqs = [
      ['전국 카페의 위치와 주소를 기본 데이터로 넣어 지도에 표시합니다.', '#/map', '카페 지도'],
      ['사용자가 카페에서 찍은 사진을 올려 지도 위 카페에 남깁니다.', '#/upload', '사진 올리기'],
      ['사용자마다 자신이 사진을 남긴 카페를 나만의 지도처럼 모아 봅니다.', '#/me', '나의 지도'],
      ['사용자 간 사진 좋아요와 댓글 기능을 제공합니다.', '#/feed', '사진 피드 · 사진 상세'],
      ['휴대폰에서도 사용할 수 있는 웹 기반으로 만듭니다.', '#/map', '모든 화면 (폭 390px 대응)'],
      ['서비스는 프랜차이즈가 아닌 개인 카페를 중심으로 합니다.', '#/admin/cafes?role=admin', '운영자 › 카페 데이터 (일괄 등록 시 지점명 자동 제외)'],
      ['나중에 카페 입점·미리 주문과 앱 출시로 넓힐 때를 고려한 구조', '#/admin/roadmap?role=admin', '운영자 › 확장 구조'],
      ['결제 기능은 이번 범위에서 제외합니다.', '#/cafe/c1', '카페 상세 (입점·주문 자리만 예고)']
    ];
    v.innerHTML = `
    <section class="hero">
      <div class="hero-main">
        <div class="eyebrow">개인 카페 사진 지도 커뮤니티</div>
        <h1>다녀온 개인 카페를 사진으로 지도에 남기고,<br>서로 좋아요·댓글로 나누는 웹</h1>
        <p>프랜차이즈가 아닌 동네 카페를 중심으로, 나만의 카페 지도를 쌓아 가는 서비스의 시안입니다.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn accent" href="#/map">${ic('map', 'sm')}카페 지도 열기</a><a class="btn ghost" href="#/upload">${ic('camera', 'sm')}사진 남겨 보기</a></div>
      </div>
      <div class="hero-strip">${heroPics.map(p => `<a href="#/photo/${p.id}" aria-label="${esc(cafeOf(p.cafeId).name)} 사진">${img(p)}</a>`).join('')}</div>
    </section>
    <div class="stats">
      <div class="stat"><b>${openCafes().length}곳</b><span>지도 속 카페</span></div>
      <div class="stat"><b>${pp.length}장</b><span>공유된 사진</span></div>
      <div class="stat"><b>${likes}개</b><span>좋아요</span></div>
      <div class="stat"><b>${cmts}개</b><span>댓글</span></div>
      <div class="stat"><b>${mine.size}곳</b><span>내가 다녀온 곳</span></div>
    </div>
    <div class="grid g2 stack" style="align-items:start">
      <section class="card"><h2>시연 가이드 — 이렇게 눌러 보세요</h2>
        <ol class="steps">
          ${[['카페 지도에서 “서울”을 누르고 핀을 눌러 보세요', '숫자 묶음을 누르면 확대되고, 핀을 누르면 카페 카드가 열립니다.', '#/map'],
        ['“사진 남기기”로 예시 사진을 골라 올려 보세요', '카페를 고르고 한 줄 기록을 쓰면 바로 저장됩니다. 실제 사진 파일도 올릴 수 있어요.', '#/upload'],
        ['“나의 지도”에서 방금 남긴 카페에 도장이 찍혔는지 확인', '다녀온 카페가 번호 도장으로 지도에 모입니다.', '#/me'],
        ['사진 피드에서 하트와 댓글을 남겨 보세요', '사진을 두 번 눌러도 좋아요가 됩니다. 새로고침해도 그대로 남아 있어요.', '#/feed'],
        ['상단 “운영자로 보기” → 제보 승인·신고 처리', '승인한 카페는 이용자 지도에 바로 나타나고, 숨긴 사진은 피드에서 사라집니다.', '#/admin/requests?role=admin']]
        .map((s, i) => `<li><span class="n">${i + 1}</span><span class="t"><b>${s[0]}</b><span>${s[1]}</span></span><a class="btn ghost sm" href="${s[2]}">열기</a></li>`).join('')}
        </ol>
        <p class="small muted" style="margin:12px 0 0">처음 상태로 되돌리려면 상단 “데모 초기화”를 누르세요.</p>
      </section>
      <section class="card"><h2>요구사항 ↔ 화면</h2>
        <ul class="req-list"><li class="head"><span>발주 문구</span><span>확인할 화면</span></li>
          ${reqs.map(r => `<li><span class="req-quote">${esc(r[0])}</span><a href="${r[1]}">${esc(r[2])}</a></li>`).join('')}
        </ul>
      </section>
    </div>`;
  }

  /* ── 카페 지도 ── */
  function mapPage(v, q) {
    const st = mapPage.st || (mapPage.st = { region: 'all', kw: '', onlyPhoto: false });
    if (q.cafe) { st.region = 'all'; st.kw = ''; }
    let selected = q.cafe || null;
    v.innerHTML = `<div class="page-head"><div><h1>카페 지도</h1><p>전국 개인 카페 ${openCafes().length}곳 · 핀을 누르면 그 카페에 남겨진 사진을 볼 수 있어요</p></div>
      <a class="btn primary" href="#/upload">${ic('camera', 'sm')}사진 남기기</a></div>
      <div class="map-tools">
        <div class="map-find">
          <div class="search">${ic('search', 'sm')}<input class="input" id="kw" placeholder="카페 이름이나 동네 (예: 성수, 바다)" value="${esc(st.kw)}" aria-label="카페 검색"></div>
          <label class="only"><input type="checkbox" id="onlyPhoto" ${st.onlyPhoto ? 'checked' : ''}> 사진이 있는 카페만</label>
        </div>
        <div class="chips" id="regions">${REGION_GROUPS.map(g => `<button class="chip ${st.region === g.key ? 'on' : ''}" data-r="${g.key}">${g.label}</button>`).join('')}</div>
      </div>
      <div class="map-page">
        <div class="map-box" id="mapbox"></div>
        <aside class="map-side">
          <div class="list-head" id="lhead"></div>
          <div class="map-list-wrap" id="lwrap"><div class="map-list" id="list"></div><span class="list-more">아래로 내려 더 보기</span></div>
          <p class="small muted" style="margin:0">찾는 카페가 없나요? <a href="#" id="suggest">카페 제보하기</a></p>
        </aside>
      </div>`;
    const cnt = counts();
    const filtered = () => {
      const g = REGION_GROUPS.find(g => g.key === st.region), kw = st.kw.trim().toLowerCase();
      return openCafes().filter(c => (!g.regions || g.regions.includes(c.region))
        && (!kw || [c.name, c.area, c.addr, c.region, ...c.tags].join(' ').toLowerCase().includes(kw))
        && (!st.onlyPhoto || cnt[c.id]));
    };
    const box = $('#mapbox');
    const sheet = () => {
      $('.sheet', box)?.remove(); $$('.cafe-row').forEach(r => r.classList.toggle('on', r.dataset.id === selected));
      if (!selected) return; const c = cafeOf(selected); const ph = cafePhotos(c.id);
      const el = document.createElement('div'); el.className = 'sheet';
      el.innerHTML = `<div class="sheet-head"><div><h3>${esc(c.name)}</h3><div class="small muted">${ic('pin', 'sm')} ${esc(c.addr)}</div></div><button class="icon-btn" aria-label="닫기" data-x>${ic('x')}</button></div>
        <div class="strip">${ph.length ? ph.slice(0, 6).map(p => `<a href="#/photo/${p.id}">${img(p)}</a>`).join('') : '<div class="none">아직 사진이 없어요. 첫 번째 사진을 남겨 보세요!</div>'}</div>
        <div style="display:flex;gap:8px"><a class="btn ghost sm" style="flex:1" href="#/cafe/${c.id}">카페 보기 · 사진 ${ph.length}장</a><a class="btn primary sm" style="flex:1" href="#/upload?cafe=${c.id}">${ic('camera', 'sm')}여기에 사진 남기기</a></div>`;
      el.querySelector('[data-x]').onclick = () => { selected = null; mapInst.set({ selectedId: null }); sheet(); };
      box.appendChild(el);
      /* 카드가 핀을 덮지 않게: 핀을 카드 위쪽 남은 영역 가운데로 옮긴다 */
      mapInst && mapInst.focus(selected, null, el.offsetHeight + 16);
    };
    const endCheck = () => { const l = $('#list'); $('#lwrap').classList.toggle('end', l.scrollHeight - l.clientHeight - l.scrollTop < 8); };
    const list = () => {
      const cs = filtered().sort((a, b) => (cnt[b.id] || 0) - (cnt[a.id] || 0));
      $('#list').innerHTML = cs.length ? cs.map(c => { const ph = cafePhotos(c.id)[0];
        return `<button class="cafe-row ${c.id === selected ? 'on' : ''}" data-id="${c.id}"><span class="thumb">${ph ? img(ph) : ic('coffee')}</span><span class="meta"><b>${esc(c.name)}</b><span>${esc(c.region)} ${esc(c.area)} · 사진 ${cnt[c.id] || 0}장</span><br>${c.tags.slice(0, 2).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</span></button>`; }).join('')
        : emptyState('search', '조건에 맞는 카페가 없어요', '<p class="small">다른 동네 이름으로 찾거나 지역을 “전국”으로 바꿔 보세요.</p>');
      $('#lhead').innerHTML = `<span>카페 <b>${cs.length}</b>곳${cs.length < openCafes().length ? ` <span class="muted">(전체 ${openCafes().length}곳 중)</span>` : ''}</span><span>사진 많은 순</span>`;
      endCheck();
      $$('.cafe-row').forEach(r => r.onclick =() => { selected = r.dataset.id; mapInst.set({ selectedId: selected }); sheet(); if (innerWidth < 1000) box.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    };
    mapInst = new CafeMap(box, { cafes: filtered(), counts: cnt, selectedId: selected, onSelect: id => { selected = id; sheet(); } });
    const refresh = fit => { const cs = filtered(); mapInst.set({ cafes: cs }); if (fit) mapInst.fitCafes(cs); list(); };
    list(); sheet();
    $('#list').addEventListener('scroll', endCheck, { passive: true }); requestAnimationFrame(endCheck);
    fadeScroll($('#regions'));
    $('#regions').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; st.region = b.dataset.r; $$('#regions .chip').forEach(x => x.classList.toggle('on', x === b)); selected = null; mapInst.set({ selectedId: null }); sheet(); refresh(true); };
    $('#kw').oninput = e => { st.kw = e.target.value; refresh(false); };
    $('#kw').onkeydown = e => { if (e.key === 'Enter') refresh(true); };
    $('#onlyPhoto').onchange = e => { st.onlyPhoto = e.target.checked; refresh(false); };
    $('#suggest').onclick = e => { e.preventDefault(); suggestCafe(); };
  }

  function suggestCafe(prefill = '') {
    modal('카페 제보하기', `<p class="small muted" style="margin-top:0">지도에 없는 개인 카페를 알려 주세요. 운영자가 확인한 뒤 지도에 올립니다.</p>
      <label class="field"><span>카페 이름<em>*</em></span><input class="input" id="s-name" value="${esc(prefill)}" maxlength="30"></label>
      <div class="grid g2" style="gap:10px"><label class="field"><span>시·도<em>*</em></span><select class="input" id="s-region">${REGIONS.map(r => `<option>${r}</option>`).join('')}</select></label>
      <label class="field"><span>동네<em>*</em></span><input class="input" id="s-area" placeholder="예: 연희동" maxlength="20"></label></div>
      <label class="field"><span>한 줄 소개</span><input class="input" id="s-tag" placeholder="예: 디저트가 맛있는 작은 카페" maxlength="40"></label>`,
      `<button class="btn ghost" data-close>취소</button><button class="btn primary" id="s-ok" disabled>제보 보내기</button>`, (m, close) => {
        const ok = $('#s-ok', m), chk = () => ok.disabled = !($('#s-name', m).value.trim() && $('#s-area', m).value.trim());
        $$('input', m).forEach(i => i.oninput = chk); chk();
        ok.onclick = () => {
          const region = $('#s-region', m).value, base = REGION_CENTER[region] || [36.5, 127.8];
          S.cafes.push({ id: uid('c'), name: $('#s-name', m).value.trim(), region, area: $('#s-area', m).value.trim(), addr: `${region} ${$('#s-area', m).value.trim()} 일대`,
            lat: +(base[0] + (Math.random() - .5) * .04).toFixed(4), lng: +(base[1] + (Math.random() - .5) * .04).toFixed(4), tags: $('#s-tag', m).value.trim() ? [$('#s-tag', m).value.trim()] : [],
            status: 'pending', source: '이용자 제보', reportedBy: S.me, createdAt: new Date().toISOString() });
          save(); close(); toast('제보를 보냈어요. 운영자 확인 후 지도에 올라가요'); shell(parse().parts);
        };
      });
  }
  const REGION_CENTER = { 서울: [37.56, 126.98], 부산: [35.16, 129.06], 대구: [35.87, 128.6], 인천: [37.46, 126.7], 광주: [35.15, 126.88], 대전: [36.35, 127.39], 울산: [35.54, 129.31], 경기: [37.28, 127.0], 강원: [37.75, 128.5], 충북: [36.64, 127.49], 충남: [36.5, 126.9], 전북: [35.82, 127.12], 전남: [34.9, 126.8], 경북: [36.0, 129.0], 경남: [35.2, 128.3], 제주: [33.45, 126.55] };

  /* ── 카페 상세 ── */
  function cafePage(v, id) {
    const c = cafeOf(id);
    if (!c || c.status !== 'open') return v.innerHTML = emptyState('coffee', '지도에 없는 카페예요', '<p>운영자 확인 중이거나 숨겨진 카페입니다.</p>', '<a class="btn primary" href="#/map">지도로 가기</a>');
    const ph = cafePhotos(id), people = new Set(ph.map(p => p.userId)), likes = ph.reduce((a, p) => a + p.likes.length, 0);
    v.innerHTML = `<a class="back" href="#/map?cafe=${c.id}">${ic('left', 'sm')}지도로</a>
      <div class="card"><div class="cafe-head"><div>
        <h1>${esc(c.name)}</h1><div class="muted small">${ic('pin', 'sm')} ${esc(c.addr)}</div>
        <div style="margin-top:8px">${c.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}<span class="badge green">개인 카페</span></div>
        <div class="kpis"><div><b>${ph.length}</b><span>사진</span></div><div><b>${people.size}</b><span>다녀간 사람</span></div><div><b>${likes}</b><span>받은 좋아요</span></div></div>
      </div><div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn ghost" href="#/map?cafe=${c.id}">${ic('map', 'sm')}지도에서 보기</a><a class="btn primary" href="#/upload?cafe=${c.id}">${ic('camera', 'sm')}여기에 사진 남기기</a></div></div>
      <div class="notice" style="margin-top:14px">${ic('store')}<div><b>아직 입점 전인 카페예요.</b> 입점하면 이 자리에 메뉴와 “미리 주문” 버튼이 붙습니다. (이번 범위에서는 자리만 예고, 결제 제외)</div></div></div>
      <div class="card"><h2>이 카페에 남겨진 사진</h2>${ph.length ? `<div class="photo-grid">${ph.map(tile).join('')}</div>`
      : emptyState('camera', '아직 사진이 없어요', '<p>이 카페의 첫 사진을 남겨 주세요.</p>', `<a class="btn primary" href="#/upload?cafe=${c.id}">사진 남기기</a>`)}</div>`;
  }
  const tile = p => `<a class="photo-tile" href="#/photo/${p.id}">${img(p)}${p.visibility === 'private' ? `<span class="lock">${ic('lock', 'sm')}나만 보기</span>` : ''}
    <span class="ov"><span class="nm">${esc(user(p.userId).name)}</span><span>${ic('heart', 'sm')}${p.likes.length} ${ic('msg', 'sm')}${p.comments.length}</span></span></a>`;

  /* ── 피드 ── */
  function feedPage(v, q) {
    const sort = q.sort === 'hot' ? 'hot' : 'new';
    const list = publicPhotos().sort(sort === 'hot' ? (a, b) => (b.likes.length + b.comments.length * 2) - (a.likes.length + a.comments.length * 2) || byNew(a, b) : byNew);
    v.innerHTML = `<div class="page-head"><div><h1>사진 피드</h1><p>다른 사람들이 남긴 카페 사진에 좋아요와 댓글을 남겨 보세요</p></div>
      <div class="chips"><a class="chip ${sort === 'new' ? 'on' : ''}" href="#/feed">최신</a><a class="chip ${sort === 'hot' ? 'on' : ''}" href="#/feed?sort=hot">인기</a></div></div>
      ${list.length ? `<div class="feed">${list.map(post).join('')}</div>` : emptyState('grid', '아직 공유된 사진이 없어요', '<p>첫 사진을 올려 보세요.</p>', '<a class="btn primary" href="#/upload">사진 올리기</a>')}`;
    bindPosts(v);
  }
  function post(p) {
    const u = user(p.userId), c = cafeOf(p.cafeId), liked = p.likes.includes(S.me);
    return `<article class="post" data-id="${p.id}">
      <div class="post-head">${av(u)}<div class="who"><a href="#/user/${u.id}">${esc(u.name)}</a><a class="cafe" href="#/cafe/${c.id}">${ic('pin', 'sm')}${esc(c.name)} · ${esc(c.area)}</a></div><span class="time">${rel(p.createdAt)}</span></div>
      <div class="post-img" data-dbl>${img(p)}<div class="pop">${ic('heart')}</div></div>
      <div class="post-actions"><button class="icon-btn like-btn ${liked ? 'on' : ''}" data-like aria-pressed="${liked}" aria-label="좋아요">${ic('heart')}<b>${p.likes.length}</b></button>
        <a class="icon-btn" href="#/photo/${p.id}" aria-label="댓글">${ic('msg')}<b>${p.comments.length}</b></a><span class="spacer" style="flex:1"></span>
        <a class="icon-btn small" href="#/map?cafe=${c.id}">${ic('map', 'sm')}지도</a></div>
      <div class="post-body">${p.menu ? `<span class="menu">${esc(p.menu)}</span>` : ''}<p>${esc(p.caption)}</p>
        ${p.comments.slice(-2).map(m => `<div class="cmt"><b>${esc(user(m.userId).name)}</b>${esc(m.text)}</div>`).join('')}
        <a class="more" href="#/photo/${p.id}">${p.comments.length > 2 ? `댓글 ${p.comments.length}개 모두 보기` : '댓글 달기'}</a></div>
    </article>`;
  }
  function toggleLike(p, force) {
    const i = p.likes.indexOf(S.me);
    if (i >= 0 && force !== true) p.likes.splice(i, 1); else if (i < 0) p.likes.push(S.me);
    save(); return p.likes.includes(S.me);
  }
  function bindPosts(root) {
    $$('.post', root).forEach(el => {
      const p = photoOf(el.dataset.id), btn = $('[data-like]', el);
      const paint = on => { btn.classList.toggle('on', on); btn.setAttribute('aria-pressed', on); $('b', btn).textContent = p.likes.length; };
      btn.onclick = () => paint(toggleLike(p));
      $('[data-dbl]', el).ondblclick = () => { paint(toggleLike(p, true)); const pop = $('.pop', el); pop.classList.remove('go'); void pop.offsetWidth; pop.classList.add('go'); };
      $('[data-dbl]', el).onclick = e => { if (e.detail === 1) setTimeout(() => { if (!el._dbl) location.hash = '#/photo/' + p.id; }, 260); };
      $('[data-dbl]', el).addEventListener('dblclick', () => { el._dbl = true; setTimeout(() => el._dbl = false, 400); });
    });
  }

  /* ── 사진 상세 (좋아요·댓글·신고) ── */
  function photoPage(v, id) {
    const p = photoOf(id);
    if (!p || p.hidden || (p.visibility === 'private' && p.userId !== S.me)) return v.innerHTML = emptyState('eyeoff', '볼 수 없는 사진이에요', '<p>삭제되었거나 운영 정책에 따라 숨겨진 사진입니다.</p>', '<a class="btn primary" href="#/feed">피드로</a>');
    const u = user(p.userId), c = cafeOf(p.cafeId), mine = p.userId === S.me;
    const draw = () => {
      const liked = p.likes.includes(S.me);
      v.innerHTML = `<a class="back" href="${prevHash && !prevHash.startsWith('#/photo/') && !prevHash.startsWith('#/upload') ? prevHash : '#/feed'}">${ic('left', 'sm')}뒤로</a>
      <div class="detail"><div class="detail-img">${img(p)}</div>
      <div class="card" style="margin:0">
        <div class="post-head" style="padding:0 0 12px">${av(u)}<div class="who"><a href="#/user/${u.id}">${esc(u.name)}</a><div class="small muted">${esc(u.bio)}</div></div><span class="time">${rel(p.createdAt)}</span></div>
        <a href="#/cafe/${c.id}" class="visit" style="margin-bottom:12px">${ic('pin')}<span class="meta"><b>${esc(c.name)}</b><span>${esc(c.addr)}</span></span>${ic('map', 'sm')}</a>
        ${p.menu ? `<span class="tag">${esc(p.menu)}</span>` : ''}${p.visibility === 'private' ? '<span class="badge">나만 보기</span>' : ''}
        <p style="margin:6px 0 10px">${esc(p.caption)}</p>
        <div style="display:flex;gap:6px;align-items:center;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:6px 0">
          <button class="icon-btn like-btn ${liked ? 'on' : ''}" id="like" aria-pressed="${liked}">${ic('heart')}<b>좋아요 ${p.likes.length}</b></button>
          <span class="small muted" style="flex:1">${p.likes.slice(-3).map(x => esc(user(x).name)).join(', ')}${p.likes.length ? '님이 좋아해요' : ''}</span>
          ${mine ? `<button class="icon-btn small" id="del" style="color:var(--red)">${ic('trash', 'sm')}삭제</button>` : `<button class="icon-btn small" id="report">${ic('flag', 'sm')}신고</button>`}
        </div>
        <div class="comments" id="cmts">${p.comments.length ? p.comments.map(m => { const cu = user(m.userId);
        return `<div class="comment">${av(cu, 'sm')}<div class="bubble"><b>${esc(cu.name)}</b> <span class="time">${rel(m.at)}</span>${m.userId === S.me ? ` <button class="icon-btn small" data-delc="${m.id}" aria-label="댓글 삭제" style="padding:0 4px;float:right">${ic('x', 'sm')}</button>` : ''}<div>${esc(m.text)}</div></div></div>`; }).join('')
        : '<p class="small muted" style="margin:0">첫 댓글을 남겨 보세요.</p>'}</div>
        <form class="comment-form" id="cf">${av(user(S.me), 'sm')}<input class="input" id="ct" placeholder="댓글을 남겨 보세요" maxlength="200" aria-label="댓글"><button class="btn primary" id="cs" disabled aria-label="등록">${ic('send', 'sm')}</button></form>
      </div></div>
      <div class="card"><h2>${esc(c.name)}의 다른 사진</h2>${(() => { const o = cafePhotos(c.id).filter(x => x.id !== p.id); return o.length ? `<div class="photo-grid">${o.map(tile).join('')}</div>` : `<p class="muted small" style="margin:0">아직 다른 사진이 없어요.</p>`; })()}</div>`;
      $('#like').onclick = () => { toggleLike(p); draw(); };
      $('#ct').oninput = e => $('#cs').disabled = !e.target.value.trim();
      $('#cf').onsubmit = e => { e.preventDefault(); const t = $('#ct').value.trim(); if (!t) return;
        p.comments.push({ id: uid('m'), userId: S.me, text: t, at: new Date().toISOString() }); if (save()) toast('댓글을 남겼어요'); draw(); $('#cmts').scrollTop = 1e6; };
      $$('[data-delc]').forEach(b => b.onclick = () => { p.comments = p.comments.filter(m => m.id !== b.dataset.delc); save(); toast('댓글을 지웠어요'); draw(); });
      $('#del') && ($('#del').onclick = () => confirmBox('사진 삭제', '이 사진과 달린 좋아요·댓글이 함께 지워집니다.', '삭제', () => {
        S.photos = S.photos.filter(x => x.id !== p.id); save(); toast('사진을 지웠어요'); go('#/me'); }, true));
      $('#report') && ($('#report').onclick = () => reportPhoto(p));
    };
    draw();
  }
  function reportPhoto(p) {
    const reasons = ['카페와 관계없는 사진 같아요', '광고성 글로 보여요', '다른 사람이 알아볼 수 있는 얼굴이 있어요', '불쾌한 내용이에요'];
    modal('사진 신고', `<p class="small muted" style="margin-top:0">신고는 운영자에게 전달되며, 확인 후 처리됩니다.</p>${reasons.map((r, i) => `<label style="display:flex;gap:8px;padding:8px 0;cursor:pointer"><input type="radio" name="rr" value="${esc(r)}" ${i ? '' : 'checked'}>${esc(r)}</label>`).join('')}`,
      `<button class="btn ghost" data-close>취소</button><button class="btn danger" id="rok">신고하기</button>`, (m, close) => $('#rok', m).onclick = () => {
        S.reports.push({ id: uid('r'), photoId: p.id, userId: S.me, reason: $('input[name=rr]:checked', m).value, at: new Date().toISOString(), status: 'open' });
        save(); close(); toast('신고를 접수했어요'); shell(parse().parts);
      });
  }

  /* ── 사진 올리기 ── */
  function uploadPage(v, q) {
    const f = { cafeId: q.cafe && cafeOf(q.cafe)?.status === 'open' ? q.cafe : '', img: null, scene: null, tone: 0, menu: '', caption: '', visibility: 'public', kw: '' };
    v.innerHTML = `<div class="page-head"><div><h1>사진 올리기</h1><p>카페에서 찍은 사진을 그 카페 위치에 남겨요. 남긴 카페는 “나의 지도”에 모입니다.</p></div></div>
    <div class="upload">
      <div class="card" style="margin:0">
        <div class="drop" id="drop" tabindex="0" role="button" aria-label="사진 고르기"><div class="hint">${ic('camera')}<b>사진을 고르거나 끌어다 놓으세요</b>휴대폰에서는 바로 촬영도 할 수 있어요.<br>아래 예시 사진을 누르면 이 자리에 미리보기가 떠요.</div></div>
        <input type="file" id="file" accept="image/*" class="sr">
        <p class="small muted" style="margin:14px 0 0">카페 사진이 없다면 예시 사진으로 체험해 보세요</p>
        <div class="samples" id="samples">${Scenes.list.map((s, i) => `<button type="button" data-s="${s}" data-t="${(i + 1) % 4}" aria-label="예시 사진: ${Scenes.names[s]}"><img src="${Scenes.url(s, (i + 1) % 4)}" alt=""><span>${Scenes.names[s]}</span></button>`).join('')}</div>
      </div>
      <form class="card" id="uf" style="margin:0" novalidate>
        <div class="field"><span>어느 카페인가요?<em>*</em></span>
          <div class="search">${ic('search', 'sm')}<input class="input" id="ckw" placeholder="카페 이름이나 동네로 찾기" aria-label="카페 찾기"></div>
          <div class="cafe-pick" id="pick"></div><small>찾는 카페가 없으면 <a href="#" id="sg">카페 제보하기</a></small></div>
        <label class="field"><span>마신 메뉴</span><input class="input" id="menu" maxlength="30" placeholder="예: 플랫화이트"></label>
        <label class="field"><span>한 줄 기록<em>*</em></span><textarea class="input" id="cap" maxlength="200" placeholder="이 카페에서 어떤 시간을 보냈나요?"></textarea><div class="counter"><span id="cc">0</span>/200</div></label>
        <div class="field"><span>공개 범위</span><div class="seg"><label><input type="radio" name="vis" value="public" checked>모두에게 공개</label><label><input type="radio" name="vis" value="private">나만 보기</label></div>
          <small>“나만 보기”로 올리면 피드에는 보이지 않고 나의 지도에만 남아요.</small></div>
        <button class="btn primary block" id="submit" disabled>${ic('upload', 'sm')}지도에 남기기</button>
        <p class="small muted" id="why" style="text-align:center;margin:8px 0 0"></p>
      </form>
    </div>`;
    const drop = $('#drop'), file = $('#file');
    const check = () => {
      const miss = [!f.img && !f.scene && '사진', !f.cafeId && '카페', !f.caption.trim() && '한 줄 기록'].filter(Boolean);
      $('#submit').disabled = !!miss.length; $('#why').textContent = miss.length ? `${josa(miss.join(', '), '을', '를')} 채우면 올릴 수 있어요` : '';
    };
    const showImg = src => { drop.classList.add('has'); drop.innerHTML = `<img src="${src}" alt="고른 사진 미리보기"><button type="button" class="btn ghost sm change">다시 고르기</button>`; };
    const pick = () => {
      const kw = f.kw.trim().toLowerCase();
      const cs = openCafes().filter(c => !kw || (c.name + c.area + c.region + c.addr).toLowerCase().includes(kw));
      const sel = f.cafeId && cafeOf(f.cafeId);
      const ordered = sel ? [sel, ...cs.filter(c => c.id !== sel.id)] : cs;
      $('#pick').innerHTML = ordered.length ? ordered.map(c => `<button type="button" data-c="${c.id}" class="${c.id === f.cafeId ? 'on' : ''}">${ic(c.id === f.cafeId ? 'check' : 'pin', 'sm')}${esc(c.name)}<small>${esc(c.region)} ${esc(c.area)}</small></button>`).join('')
        : `<div class="small muted" style="padding:12px">“${esc(f.kw)}”에 맞는 카페가 없어요.</div>`;
      $$('#pick [data-c]').forEach(b => b.onclick = () => { f.cafeId = b.dataset.c; pick(); check(); });
    };
    drop.onclick = e => { file.click(); };
    drop.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } };
    ['dragover', 'dragenter'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => e.dataTransfer.files[0] && readFile(e.dataTransfer.files[0]));
    file.onchange = () => file.files[0] && readFile(file.files[0]);
    function readFile(fl) {
      if (!/^image\//.test(fl.type)) return toast('사진 파일만 올릴 수 있어요', 'error');
      const r = new FileReader(); r.onload = () => { const im = new Image(); im.onload = () => {
        const m = 720, k = Math.min(1, m / Math.max(im.width, im.height)), cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k); cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        f.img = cv.toDataURL('image/jpeg', .78); f.scene = null; $$('#samples button').forEach(b => b.classList.remove('on')); showImg(f.img); check();
      }; im.onerror = () => toast('사진을 읽지 못했어요', 'error'); im.src = r.result; }; r.readAsDataURL(fl);
    }
    $('#samples').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; f.scene = b.dataset.s; f.tone = +b.dataset.t; f.img = null;
      $$('#samples button').forEach(x => x.classList.toggle('on', x === b)); showImg(Scenes.url(f.scene, f.tone)); check(); };
    $('#ckw').oninput = e => { f.kw = e.target.value; pick(); };
    $('#menu').oninput = e => f.menu = e.target.value;
    $('#cap').oninput = e => { f.caption = e.target.value; $('#cc').textContent = f.caption.length; check(); };
    $$('input[name=vis]').forEach(r => r.onchange = () => f.visibility = r.value);
    $('#sg').onclick = e => { e.preventDefault(); suggestCafe(f.kw); };
    $('#uf').onsubmit = e => {
      e.preventDefault(); if ($('#submit').disabled) return;
      const p = { id: uid('p'), cafeId: f.cafeId, userId: S.me, scene: f.scene || 'latte', tone: f.tone, img: f.img || undefined, menu: f.menu.trim(), caption: f.caption.trim(), createdAt: new Date().toISOString(), likes: [], comments: [], visibility: f.visibility, hidden: false };
      S.photos.push(p);
      if (!save()) { S.photos.pop(); return; }
      const first = S.photos.filter(x => x.userId === S.me && x.cafeId === f.cafeId).length === 1;
      toast(first ? `${cafeOf(f.cafeId).name}에 첫 도장을 찍었어요!` : '사진을 지도에 남겼어요');
      go('#/photo/' + p.id);
    };
    pick(); check();
  }

  /* ── 나의 지도 / 다른 사용자 지도 ── */
  function myMap(v, uidv, q) {
    const u = S.users.find(x => x.id === uidv);
    if (!u) return v.innerHTML = emptyState('user', '없는 사용자예요', '', '<a class="btn primary" href="#/feed">피드로</a>');
    const self = uidv === S.me, tab = q.tab === 'liked' && self ? 'liked' : 'photos';
    const ph = visible().filter(p => p.userId === uidv && (self || p.visibility === 'public')).sort(byNew);
    const firstVisit = {}; [...ph].reverse().forEach(p => { if (!firstVisit[p.cafeId]) firstVisit[p.cafeId] = p; });
    const order = Object.keys(firstVisit).sort((a, b) => new Date(firstVisit[a].createdAt) - new Date(firstVisit[b].createdAt));
    const stamps = Object.fromEntries(order.map((id, i) => [id, i + 1]));
    const cafes = order.map(cafeOf);
    const regions = cafes.reduce((m, c) => (m[c.region] = (m[c.region] || 0) + 1, m), {});
    const got = ph.reduce((a, p) => a + p.likes.length, 0);
    v.innerHTML = `<div class="card"><div class="profile">${av(u, 'lg')}<div style="flex:1"><h1>${self ? '나의 지도' : esc(u.name) + '님의 지도'}</h1><div class="muted small">${esc(u.name)} · ${esc(u.bio)}</div>
      <div class="kpis"><div><b>${order.length}곳</b><span>다녀온 카페</span></div><div><b>${ph.length}장</b><span>남긴 사진</span></div><div><b>${got}</b><span>받은 좋아요</span></div></div></div>
      ${self ? `<a class="btn primary" href="#/upload">${ic('camera', 'sm')}사진 남기기</a>` : ''}</div>
      ${Object.keys(regions).length ? `<div class="region-bar">${Object.entries(regions).map(([r, n]) => `<span class="badge accent">${esc(r)} ${n}곳</span>`).join('')}</div>` : ''}</div>
      ${order.length ? `<div class="mymap" style="margin-top:16px"><div class="map-box" id="mymapbox"></div>
        <div class="card" style="margin:0"><h2>다녀온 순서</h2><div class="visit-list">${order.map((id, i) => { const c = cafeOf(id), last = ph.find(p => p.cafeId === id), n = ph.filter(p => p.cafeId === id).length;
          return `<a class="visit" href="#/cafe/${id}" data-cafe="${id}"><span class="num">${i + 1}</span>${img(last)}<span class="meta"><b>${esc(c.name)}</b><span>${esc(c.region)} ${esc(c.area)} · 사진 ${n}장 · ${day(firstVisit[id].createdAt)} 첫 방문</span></span></a>`; }).join('')}</div></div></div>`
      : `<div class="card">${emptyState('map', self ? '아직 도장이 없어요' : '아직 남긴 사진이 없어요', self ? '<p>카페에서 찍은 사진을 올리면 이 지도에 번호 도장이 찍혀요.</p>' : '', self ? '<a class="btn primary" href="#/upload">첫 사진 남기기</a>' : '')}</div>`}
      <div class="tabs" role="tablist"><button class="${tab === 'photos' ? 'on' : ''}" data-tab="photos">${self ? '내가 남긴 사진' : '남긴 사진'} ${ph.length}</button>${self ? `<button class="${tab === 'liked' ? 'on' : ''}" data-tab="liked">좋아요한 사진 ${publicPhotos().filter(p => p.likes.includes(S.me)).length}</button>` : ''}</div>
      <div id="tabbody"></div>`;
    const body = () => {
      const list = tab === 'liked' ? publicPhotos().filter(p => p.likes.includes(S.me)).sort(byNew) : ph;
      $('#tabbody').innerHTML = list.length ? `<div class="photo-grid">${list.map(tile).join('')}</div>` : emptyState('heart', tab === 'liked' ? '좋아요한 사진이 없어요' : '사진이 없어요', tab === 'liked' ? '<p>피드에서 마음에 드는 사진에 하트를 눌러 보세요.</p>' : '', tab === 'liked' ? '<a class="btn primary" href="#/feed">피드 보기</a>' : '');
    };
    body();
    $$('[data-tab]').forEach(b => b.onclick = () => go(`#/${self ? 'me' : 'user/' + uidv}${b.dataset.tab === 'liked' ? '?tab=liked' : ''}`));
    if (order.length) {
      mapInst = new CafeMap($('#mymapbox'), { cafes, counts: {}, stamps, onSelect: id => { if (id) $$('.visit').forEach(x => x.style.outline = x.dataset.cafe === id ? '2px solid var(--accent)' : ''); } });
    }
  }

  /* ── 운영자 ── */
  function adminGate(v) {
    v.innerHTML = `<div class="card">${emptyState('shield', '운영자 화면이에요', '<p>상단 “운영자로 보기”를 누르면 카페 데이터·제보·신고를 관리할 수 있어요.</p>', '<button class="btn primary" id="toAdmin">운영자로 보기</button>')}</div>`;
    $('#toAdmin').onclick = () => { S.role = 'admin'; save(); render(); };
  }
  function adminCafes(v, q) {
    const st = adminCafes.st || (adminCafes.st = { kw: '', filter: 'all' });
    const all = S.cafes, cnt = S.photos.reduce((m, p) => (m[p.cafeId] = (m[p.cafeId] || 0) + 1, m), {});
    const n = s => all.filter(c => c.status === s).length;
    v.innerHTML = `<div class="page-head"><div><h1>카페 데이터</h1><p>지도에 표시할 전국 개인 카페의 이름·위치·주소를 관리합니다</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" id="bulk">${ic('db', 'sm')}일괄 등록</button><button class="btn primary" id="add">${ic('plus', 'sm')}카페 추가</button></div></div>
      <div class="admin-stats"><div class="stat"><b>${all.length}</b><span>전체 카페</span></div><div class="stat"><b>${n('open')}</b><span>지도에 공개</span></div><div class="stat"><b>${n('pending')}</b><span>제보 확인 대기</span></div><div class="stat"><b>${n('hidden')}</b><span>숨김</span></div></div>
      <div class="notice warm" style="margin-bottom:12px">${ic('db')}<div>실제 구축 시에는 <b>공공 인허가 데이터(휴게음식점 중 커피 업종)</b>를 기본 데이터로 일괄 등록하고, 주소를 좌표로 바꿔 지도에 올립니다. 지점명(○○점)이 붙은 프랜차이즈는 자동으로 걸러 개인 카페 중심으로 유지합니다.</div></div>
      <div class="toolbar"><div class="search">${ic('search', 'sm')}<input class="input" id="akw" placeholder="이름·지역·동네 검색" value="${esc(st.kw)}"></div>
        <div class="chips">${[['all', '전체'], ['open', '공개'], ['pending', '대기'], ['hidden', '숨김']].map(f => `<button class="chip ${st.filter === f[0] ? 'on' : ''}" data-f="${f[0]}">${f[1]}</button>`).join('')}</div></div>
      <div class="table-wrap" id="tbl"></div>`;
    const badge = s => ({ open: '<span class="badge green">공개</span>', pending: '<span class="badge accent">확인 대기</span>', hidden: '<span class="badge">숨김</span>' }[s]);
    const table = () => {
      const kw = st.kw.trim().toLowerCase();
      const rows = all.filter(c => (st.filter === 'all' || c.status === st.filter) && (!kw || (c.name + c.region + c.area + c.addr).toLowerCase().includes(kw)));
      $('#tbl').innerHTML = rows.length ? `<table class="table rwd"><thead><tr><th>카페</th><th>주소</th><th>좌표</th><th>출처</th><th>사진</th><th>상태</th><th></th></tr></thead><tbody>
        ${rows.map(c => `<tr><td data-label="" class="first"><b>${esc(c.name)}</b><div class="small muted">${esc(c.region)} · ${esc(c.area)}</div>${c.note ? `<div class="row-note">${esc(c.note)}</div>` : ''}</td><td data-label="주소">${esc(c.addr)}</td>
        <td data-label="좌표" class="coord">${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}</td><td data-label="출처"><span class="small">${esc(c.source)}</span></td><td data-label="사진">${cnt[c.id] || 0}장</td><td data-label="상태">${badge(c.status)}</td>
        <td data-label=""><div class="row-actions"><button class="btn ghost sm" data-edit="${c.id}">${ic('edit', 'sm')}수정</button>
        ${c.status === 'open' ? `<button class="btn ghost sm" data-st="${c.id}:hidden">${ic('eyeoff', 'sm')}숨김</button>` : `<button class="btn ghost sm" data-st="${c.id}:open">${ic('eye', 'sm')}공개</button>`}</div></td></tr>`).join('')}</tbody></table>`
        : emptyState('search', '해당하는 카페가 없어요', '<p class="small">검색어나 상태 필터를 바꿔 보세요.</p>');
      $$('[data-edit]').forEach(b => b.onclick = () => cafeForm(cafeOf(b.dataset.edit)));
      $$('[data-st]').forEach(b => b.onclick = () => { const [id, s] = b.dataset.st.split(':'); cafeOf(id).status = s; if (s === 'open') delete cafeOf(id).note; save(); toast(s === 'open' ? '지도에 공개했어요' : '지도에서 숨겼어요'); adminCafes(v, q); shell(parse().parts); });
    };
    table();
    $('#akw').oninput = e => { st.kw = e.target.value; table(); };
    $$('[data-f]').forEach(b => b.onclick = () => { st.filter = b.dataset.f; $$('[data-f]').forEach(x => x.classList.toggle('on', x === b)); table(); });
    $('#add').onclick = () => cafeForm(null);
    $('#bulk').onclick = bulkImport;
  }
  function cafeForm(c) {
    const isNew = !c; c = c || { name: '', region: '서울', area: '', addr: '', lat: 37.5665, lng: 126.978, tags: [], status: 'open' };
    let mm;
    modal(isNew ? '카페 추가' : '카페 정보 수정', `
      <label class="field"><span>카페 이름<em>*</em></span><input class="input" id="f-name" value="${esc(c.name)}" maxlength="30"></label>
      <div class="grid g2" style="gap:10px"><label class="field"><span>시·도</span><select class="input" id="f-region">${REGIONS.map(r => `<option ${r === c.region ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
      <label class="field"><span>동네<em>*</em></span><input class="input" id="f-area" value="${esc(c.area)}" maxlength="20"></label></div>
      <label class="field"><span>주소 (동네 단위)<em>*</em></span><input class="input" id="f-addr" value="${esc(c.addr)}" maxlength="60"></label>
      <div class="grid g2" style="gap:10px"><label class="field"><span>위도</span><input class="input" id="f-lat" type="number" step="0.0001" value="${c.lat}"></label><label class="field"><span>경도</span><input class="input" id="f-lng" type="number" step="0.0001" value="${c.lng}"></label></div>
      <div class="mini-map" id="f-map"></div><small class="muted small">좌표를 바꾸면 위치 미리보기가 바로 움직여요. 실제 구축 시 주소를 입력하면 좌표가 자동으로 채워집니다.</small>
      <label class="field" style="margin-top:14px"><span>특징 태그</span><input class="input" id="f-tags" value="${esc(c.tags.join(', '))}" placeholder="쉼표로 구분 (예: 디저트, 조용한)"></label>
      <p class="small" id="f-err" style="color:var(--red);margin:0"></p>`,
      `<button class="btn ghost" data-close>취소</button><button class="btn primary" id="f-ok">${isNew ? '추가하기' : '저장하기'}</button>`, (m, close) => {
        const read = () => ({ name: $('#f-name', m).value.trim(), region: $('#f-region', m).value, area: $('#f-area', m).value.trim(), addr: $('#f-addr', m).value.trim(), lat: parseFloat($('#f-lat', m).value), lng: parseFloat($('#f-lng', m).value), tags: $('#f-tags', m).value.split(',').map(s => s.trim()).filter(Boolean) });
        const valid = d => !d.name ? '카페 이름을 입력해 주세요' : !d.area ? '동네를 입력해 주세요' : !d.addr ? '주소를 입력해 주세요' : !(d.lat >= 33 && d.lat <= 38.7 && d.lng >= 124.5 && d.lng <= 131) ? '좌표가 국내 범위를 벗어났어요' : '';
        const preview = () => { const d = read(); if (valid(d) === '좌표가 국내 범위를 벗어났어요') return; mm.set({ cafes: [{ id: 'tmp', name: d.name || '새 카페', lat: d.lat, lng: d.lng }], selectedId: 'tmp' }); mm.focus('tmp', 2.4); };
        setTimeout(() => { mm = new CafeMap($('#f-map', m), { cafes: [{ id: 'tmp', name: c.name || '새 카페', lat: c.lat, lng: c.lng }], selectedId: 'tmp', compact: true }); setTimeout(() => mm.focus('tmp', 2.4), 30); }, 0);
        ['#f-lat', '#f-lng', '#f-name'].forEach(s => $(s, m).addEventListener('input', () => mm && preview()));
        $('#f-ok', m).onclick = () => {
          const d = read(), err = valid(d); $('#f-err', m).textContent = err; if (err) return;
          if (isNew) S.cafes.push({ id: uid('c'), ...d, status: 'open', source: '운영자 등록', createdAt: new Date().toISOString() }); else Object.assign(c, d);
          save(); mm && mm.destroy(); close(); toast(isNew ? '카페를 추가했어요. 이용자 지도에 바로 보입니다' : '카페 정보를 저장했어요'); render();
        };
      });
  }
  function bulkImport() {
    const sample = '바람결 커피, 서울, 해방촌, 37.5430, 126.9860\n골목 끝 다방, 부산, 광안리, 35.1530, 129.1180\n어느체인 강남역점, 서울, 강남, 37.4980, 127.0280\n숲속 로스터리, 강원, 춘천, 37.8810, 127.7300\n바다마루 커피, 경남, 통영, 34.8440, 128.4330';
    const isChain = name => /\S+점$/.test(name.split(/\s+/).pop() || '') && name.split(/\s+/).length > 1;
    const parseRows = txt => txt.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const [name, region, area, lat, lng] = l.split(',').map(s => s && s.trim());
      const la = parseFloat(lat), lo = parseFloat(lng);
      if (!name || !REGIONS.includes(region) || !area || !(la >= 33 && la <= 38.7 && lo >= 124.5 && lo <= 131)) return { l, st: 'bad', why: '형식·지역·좌표 확인 필요' };
      if (isChain(name)) return { l, st: 'skip', why: '지점명이 붙은 프랜차이즈로 보여 제외' };
      if (S.cafes.some(c => c.name === name && c.region === region)) return { l, st: 'skip', why: '이미 등록된 카페' };
      return { l, st: 'ok', c: { name, region, area, addr: `${region} ${area} 일대`, lat: la, lng: lo } };
    });
    modal('카페 일괄 등록', `<p class="small muted" style="margin-top:0">한 줄에 한 곳씩 “이름, 시·도, 동네, 위도, 경도”로 붙여 넣으세요. 실제 서비스에서는 공공데이터 파일을 그대로 올리면 같은 규칙으로 걸러집니다.</p>
      <textarea class="input" id="b-txt" style="min-height:150px;font-family:ui-monospace,Consolas,monospace;font-size:13px">${sample}</textarea>
      <label class="small" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" checked disabled> 지점명(○○점)이 붙은 이름은 프랜차이즈로 보고 제외</label>
      <div class="import-preview" id="b-prev"></div>`,
      `<button class="btn ghost" data-close>취소</button><button class="btn primary" id="b-ok">등록하기</button>`, (m, close) => {
        const prev = () => { const rows = parseRows($('#b-txt', m).value), ok = rows.filter(r => r.st === 'ok').length;
          $('#b-prev', m).innerHTML = `<div class="small" style="margin-bottom:6px"><b class="ok">등록 ${ok}건</b> · <b class="skip">제외 ${rows.filter(r => r.st === 'skip').length}건</b> · <b class="bad">오류 ${rows.filter(r => r.st === 'bad').length}건</b></div>
          ${rows.map(r => `<div class="small ${r.st}">${r.st === 'ok' ? '✓' : r.st === 'skip' ? '–' : '!'} ${esc(r.l)}${r.why ? ` <span class="muted">(${r.why})</span>` : ''}</div>`).join('')}`;
          $('#b-ok', m).disabled = !ok; $('#b-ok', m).textContent = `${ok}곳 등록하기`; };
        $('#b-txt', m).oninput = prev; prev();
        $('#b-ok', m).onclick = () => { const rows = parseRows($('#b-txt', m).value).filter(r => r.st === 'ok');
          rows.forEach(r => S.cafes.push({ id: uid('c'), ...r.c, tags: [], status: 'open', source: '일괄 등록', createdAt: new Date().toISOString() }));
          save(); close(); toast(`${rows.length}곳을 지도에 올렸어요`); render(); };
      });
  }
  function adminRequests(v) {
    const list = S.cafes.filter(c => c.status === 'pending').sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    v.innerHTML = `<div class="page-head"><div><h1>제보 승인</h1><p>이용자가 알려 준 카페를 확인하고 지도에 올립니다</p></div></div>
      ${list.length ? `<div class="table-wrap"><table class="table rwd"><thead><tr><th>카페</th><th>위치</th><th>제보한 사람</th><th>제보 시각</th><th></th></tr></thead><tbody>
      ${list.map(c => `<tr><td data-label="" class="first"><b>${esc(c.name)}</b><div class="small muted">${c.tags.map(esc).join(', ')}</div></td><td data-label="위치">${esc(c.addr)}<div class="coord">${c.lat.toFixed(4)}, ${c.lng.toFixed(4)}</div></td>
      <td data-label="제보">${esc(user(c.reportedBy).name)}</td><td data-label="시각">${rel(c.createdAt)}</td>
      <td data-label=""><div class="row-actions"><button class="btn primary sm" data-ok="${c.id}">${ic('check', 'sm')}승인</button><button class="btn ghost sm" data-edit="${c.id}">${ic('edit', 'sm')}위치 수정</button><button class="btn danger sm" data-no="${c.id}">반려</button></div></td></tr>`).join('')}
      </tbody></table></div>` : `<div class="card">${emptyState('inbox', '확인할 제보가 없어요', '<p>이용자가 “카페 제보하기”로 보낸 카페가 여기에 모입니다.</p>', '<a class="btn ghost" href="#/admin/cafes">카페 데이터 보기</a>')}</div>`}
      ${historyTable('최근 처리 내역', (S.log || []).filter(l => l.kind === 'request').sort((a, b) => new Date(b.at) - new Date(a.at)).slice(0, 8).map(l =>
        [`<div><b>${esc(l.name)}</b><div class="small muted">${esc(l.where)}</div></div>`, esc(user(l.by).name), l.result === 'ok' ? '<span class="badge green">승인 · 지도에 공개</span>' : '<span class="badge">반려</span>', `<span class="small">${esc(l.note || '')}</span>`, day(l.at)]),
        ['카페', '제보한 사람', '결과', '메모', '처리일'])}`;
    const logIt = (c, result, note) => { S.log = S.log || []; S.log.push({ id: uid('l'), kind: 'request', name: c.name, where: c.addr, by: c.reportedBy, result, at: new Date().toISOString(), note }); };
    $$('[data-ok]').forEach(b => b.onclick = () => { const c = cafeOf(b.dataset.ok); c.status = 'open'; logIt(c, 'ok', '확인 후 승인'); save(); toast(`${josa(c.name, '을', '를')} 지도에 올렸어요`); render(); });
    $$('[data-no]').forEach(b => b.onclick = () => confirmBox('제보 반려', '이 제보를 지웁니다. 지도에는 올라가지 않아요.', '반려', () => { logIt(cafeOf(b.dataset.no), 'no', '운영자 반려'); S.cafes = S.cafes.filter(c => c.id !== b.dataset.no); save(); toast('제보를 반려했어요'); render(); }, true));
    $$('[data-edit]').forEach(b => b.onclick = () => cafeForm(cafeOf(b.dataset.edit)));
  }
  /* 처리 완료 이력 표 — 모바일에서는 카드형으로 바뀐다(.table.rwd) */
  function historyTable(title, rows, heads) {
    return `<section class="history"><div class="history-head"><h2>${title}</h2><span class="small muted">최근 ${rows.length}건</span></div>
      ${rows.length ? `<div class="table-wrap"><table class="table rwd"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>
      ${rows.map(r => `<tr>${r.map((cell, i) => `<td data-label="${i ? heads[i] : ''}"${i ? '' : ' class="first"'}>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
      : `<div class="card">${emptyState('check', '아직 처리한 내역이 없어요', '')}</div>`}</section>`;
  }
  function adminReports(v) {
    const open = S.reports.filter(r => r.status === 'open'), done = S.reports.filter(r => r.status !== 'open').sort((a, b) => new Date(b.doneAt || b.at) - new Date(a.doneAt || a.at)).slice(0, 8);
    const card = r => { const p = photoOf(r.photoId); if (!p) return ''; const c = cafeOf(p.cafeId);
      return `<div class="card report-card">${img(p)}<div class="meta"><div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><b>${esc(r.reason)}</b>${r.status === 'open' ? '<span class="badge red">처리 대기</span>' : r.status === 'hidden' ? '<span class="badge">숨김 처리</span>' : '<span class="badge green">문제 없음</span>'}</div>
        <div class="small muted">${esc(c?.name || '')} · 올린 사람 ${esc(user(p.userId).name)} · 신고 ${esc(user(r.userId).name)} · ${rel(r.at)}</div><p class="small" style="margin:6px 0">“${esc(p.caption)}”</p>
        ${r.status === 'open' ? `<div class="row-actions"><button class="btn danger sm" data-hide="${r.id}">${ic('eyeoff', 'sm')}사진 숨기기</button><button class="btn ghost sm" data-keep="${r.id}">${ic('check', 'sm')}문제 없음</button><a class="btn ghost sm" href="#/photo/${p.id}">사진 보기</a></div>` : ''}</div></div>`; };
    v.innerHTML = `<div class="page-head"><div><h1>신고 처리</h1><p>이용자가 신고한 사진을 확인합니다. 숨긴 사진은 피드·지도·카페 화면에서 사라집니다.</p></div></div>
      ${open.length ? open.map(card).join('') : `<div class="card">${emptyState('shield', '처리할 신고가 없어요', '<p>새 신고가 들어오면 상단 메뉴에 숫자로 표시돼요.</p>')}</div>`}
      ${historyTable('처리 완료 이력', done.map(r => { const p = photoOf(r.photoId), c = p && cafeOf(p.cafeId);
        return [`<span class="hist-photo">${p ? img(p) : ''}<span><b>${esc(r.reason)}</b><span class="small muted">${esc(c?.name || '')} · 올린 사람 ${esc(p ? user(p.userId).name : '')}</span></span></span>`,
          esc(user(r.userId).name), r.status === 'hidden' ? '<span class="badge">사진 숨김</span>' : '<span class="badge green">문제 없음 · 유지</span>', `<span class="small">${esc(r.note || '')}</span>`, day(r.doneAt || r.at)]; }),
        ['신고 내용', '신고한 사람', '처리 결과', '메모', '처리일'])}`;
    const now = () => new Date().toISOString();
    $$('[data-hide]').forEach(b => b.onclick = () => { const r = S.reports.find(x => x.id === b.dataset.hide); photoOf(r.photoId).hidden = true; S.reports.filter(x => x.photoId === r.photoId && x.status === 'open').forEach(x => { x.status = 'hidden'; x.doneAt = now(); x.note = x === r ? '운영자 확인 · 숨김' : '같은 사진 중복 신고 · 함께 처리'; }); save(); toast('사진을 숨겼어요'); render(); });
    $$('[data-keep]').forEach(b => b.onclick = () => { Object.assign(S.reports.find(x => x.id === b.dataset.keep), { status: 'kept', doneAt: now(), note: '운영자 확인 · 유지' }); save(); toast('문제 없음으로 처리했어요'); render(); });
  }
  function roadmap(v) {
    const phases = [
      ['이번 범위 · 약 30일', '웹 오픈', true, ['전국 카페 기본 데이터 + 지도 표시', '사진 올리기 · 나의 지도(도장)', '좋아요 · 댓글 · 신고', '휴대폰 화면 우선 설계', '운영자: 카페 데이터·제보·신고 관리']],
      ['다음 단계', '카페 입점', false, ['사장님 계정과 “내 카페” 연결', '메뉴·영업시간 등록', '입점 카페 배지 · 지도 필터']],
      ['그다음', '미리 주문', false, ['입점 카페에 한해 메뉴 담기 → 주문', '결제 연동(이번 범위 제외)', '사장님 주문 접수 화면']],
      ['방향이 잡히면', '앱 출시', false, ['같은 서버·데이터를 그대로 사용', '안드로이드·iOS 화면만 새로', '사진 촬영 → 바로 올리기, 알림']]
    ];
    v.innerHTML = `<div class="page-head"><div><h1>확장 구조</h1><p>입점·미리 주문·앱으로 넓힐 때 다시 만들지 않도록, 이번에 데이터 구조를 미리 나눠 둡니다</p></div></div>
      <div class="grid g4 stack">${phases.map((p, i) => `<div class="phase ${p[2] ? 'now' : ''}"><span class="badge ${p[2] ? 'brand' : ''}">${i + 1}단계 · ${p[0]}</span><h3>${p[1]}</h3><ul>${p[3].map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>
      <div class="card" style="margin-top:16px"><h2>데이터를 이렇게 나눠 둡니다</h2>
        <div class="model">
          <div class="entity"><b>카페</b>이름 · 주소 · 좌표 · 출처 · 상태<br><span class="badge green" style="margin-top:6px">이번에 구축</span></div>
          <div class="entity"><b>사용자</b>닉네임 · 소개<br><span class="badge green" style="margin-top:6px">이번에 구축</span></div>
          <div class="entity"><b>사진</b>카페 · 올린 사람 · 메뉴 · 기록 · 공개 범위<br><span class="badge green" style="margin-top:6px">이번에 구축</span></div>
          <div class="entity"><b>좋아요 · 댓글 · 신고</b>사진에 연결<br><span class="badge green" style="margin-top:6px">이번에 구축</span></div>
          <div class="entity future"><b>사장님 · 입점</b>카페에 “주인” 연결만 추가<br><span class="badge" style="margin-top:6px">자리만 마련</span></div>
          <div class="entity future"><b>메뉴 · 주문</b>입점 카페에 붙임<br><span class="badge" style="margin-top:6px">다음 단계</span></div>
        </div>
        <p class="small muted" style="margin:12px 0 0">화면(웹)과 데이터(서버)를 처음부터 나눠 두면, 앱을 만들 때 서버는 그대로 두고 화면만 새로 만들 수 있습니다. 카페 정보에 “입점 여부” 칸을 미리 두어, 입점이 시작돼도 기존 사진·도장 기록이 그대로 이어집니다.</p>
      </div>
      <div class="grid g2 stack" style="margin-top:16px">
        <div class="card" style="margin:0"><h2>지도·카페 데이터 방향</h2><ul class="small" style="margin:0;padding-left:18px;color:var(--ink-2)">
          <li>지도: 국내 주소·장소 검색 정확도가 높은 국내 지도 API (무료 사용량 범위에서 시작)</li>
          <li>카페 기본 데이터: 공공 인허가 데이터에서 커피 업종을 골라 일괄 등록, 폐업은 정기 갱신으로 반영</li>
          <li>주소 → 좌표 변환 후 저장, 화면에서는 가까운 핀을 숫자로 묶어 표시</li>
          <li>프랜차이즈 걸러내기: 지점명 규칙 + 운영자 확인</li></ul></div>
        <div class="card preview-order" style="margin:0" aria-label="미리 주문 화면 미리보기(동작 안 함)"><h2>${ic('lock', 'sm')} 미리 주문 — 다음 단계 화면 예고</h2>
          <div class="visit" style="margin-bottom:8px"><span class="meta"><b>플랫화이트</b><span>입점 카페가 등록한 메뉴</span></span><span class="badge">담기</span></div>
          <div class="visit"><span class="meta"><b>버터 크루아상</b><span>픽업 시간 선택 → 주문</span></span><span class="badge">담기</span></div>
          <p class="small muted" style="margin:10px 0 0">이번 범위에서는 동작하지 않는 예고 화면입니다 (결제 제외).</p></div>
      </div>`;
  }

  window.addEventListener('hashchange', e => { prevHash = e.oldURL.includes('#') ? '#' + e.oldURL.split('#')[1] : ''; render(); });
  window.addEventListener('storage', e => { if (e.key === LS) { S = load(); render(); } });
  if (!location.hash) history.replaceState(null, '', '#/home');
  render();
})();
