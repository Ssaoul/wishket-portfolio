/* 사진 아카이브 시안 — 해시 라우팅 + localStorage 저장 */
(function () {
  const KEY = 'photo-archive-demo-v2';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const won = (n) => Math.round(n).toLocaleString('ko-KR') + '원';
  const STATUSES = ['접수', '검토중', '촬영예정', '완료'];
  const PURPOSES = ['홈페이지 메인 배너', '보도자료·홍보물', '인쇄물(브로슈어·보고서)', 'SNS 콘텐츠', '행사 기록', '제품 촬영', '기타'];
  const USES = ['홈페이지', 'SNS', '인쇄물', '기록 보관'];

  /* ---------- 상태 ---------- */
  let db;
  function load() {
    try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) { db = null; }
    if (!db || !db.photos) db = clone(window.SEED);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { toast('브라우저 저장 공간이 부족합니다. 업로드한 사진 일부를 삭제해 주세요.'); }
  }
  load();

  const cat = (id) => (db.categories.find((c) => c.id === id) || { name: '-' }).name;
  const photo = (id) => db.photos.find((p) => p.id === id);
  const byNewest = (list) => [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
  const today = () => { const d = new Date(); return d.toISOString().slice(0, 10); };
  const nowStr = () => { const d = new Date(); return `${today()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };

  function img(p, cls = '') {
    const inner = p.img ? `<img src="${p.img}" alt="${esc(p.title)}">` : window.Scene.render(p.scene, p.tone);
    return `<div class="thumb ${cls}">${inner}</div>`;
  }

  /* ---------- 아이콘 ---------- */
  const I = {
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    down: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    photo: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m3 17 5-4 4 3 3-2 6 4"/></svg>',
    doc: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
    stack: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>',
  };

  /* ---------- 토스트 / 모달 ---------- */
  let tt;
  function toast(msg) {
    const t = $('#toast');
    t.innerHTML = I.check + `<span>${esc(msg)}</span>`;
    t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function modal(title, body, foot) {
    const m = $('#modal');
    m.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true"><div class="modal-head"><h2>${esc(title)}</h2><button class="x" data-close aria-label="닫기">×</button></div>
      <div class="modal-body">${body}</div>${foot ? `<div class="modal-foot">${foot}</div>` : ''}</div>`;
    m.hidden = false;
    $$('[data-close]', m).forEach((b) => (b.onclick = closeModal));
    m.onclick = (e) => { if (e.target === m) closeModal(); };
    return m;
  }
  function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

  function download(name, content, mime) {
    const a = document.createElement('a');
    if (typeof content === 'string' && /^(data:|assets\/)/.test(content)) a.href = content;
    else a.href = URL.createObjectURL(new Blob([content], { type: mime }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- 라우터 ---------- */
  function parse() {
    const h = location.hash.slice(1) || '/';
    const [p, qs] = h.split('?');
    return { path: p, parts: p.split('/').filter(Boolean), q: Object.fromEntries(new URLSearchParams(qs || '')) };
  }
  const VISITOR_NAV = [['#/', '홈', (r) => r.parts.length === 0], ['#/archive', '사진 찾기', (r) => ['archive', 'photo'].includes(r.parts[0])], ['#/request', '촬영 요청', (r) => r.parts[0] === 'request'], ['#/my-requests', '내 요청 내역', (r) => r.parts[0] === 'my-requests']];
  const ADMIN_NAV = [['#/admin', '대시보드', (r) => r.parts.length === 1], ['#/admin/requests', '요청서 취합', (r) => r.parts[1] === 'requests'], ['#/admin/photos', '사진 관리', (r) => r.parts[1] === 'photos'], ['#/admin/storage', '저장소·비용', (r) => r.parts[1] === 'storage']];

  function route() {
    const r = parse();
    const role = r.parts[0] === 'admin' ? 'admin' : 'visitor';
    $$('.roles a').forEach((a) => a.classList.toggle('on', a.dataset.role === role));
    const nav = role === 'admin' ? ADMIN_NAV : VISITOR_NAV;
    const newCnt = db.requests.filter((x) => x.status === '접수').length;
    $('#subnav').innerHTML = nav.map(([h, n, on]) => `<a href="${h}" class="${on(r) ? 'on' : ''}">${n}${h === '#/admin/requests' && newCnt ? `<span class="cnt">${newCnt}</span>` : ''}</a>`).join('');
    closeModal();
    const app = $('#app');
    const [a, b, c] = r.parts;
    let view;
    if (!a) view = Home;
    else if (a === 'archive') view = Archive;
    else if (a === 'photo') view = () => Detail(b);
    else if (a === 'request') view = RequestForm;
    else if (a === 'my-requests') view = MyRequests;
    else if (a === 'admin' && !b) view = Dashboard;
    else if (a === 'admin' && b === 'requests') view = AdminRequests;
    else if (a === 'admin' && b === 'photos' && c === 'new') view = () => PhotoForm(null);
    else if (a === 'admin' && b === 'photos' && r.parts[3] === 'edit') view = () => PhotoForm(c);
    else if (a === 'admin' && b === 'photos') view = AdminPhotos;
    else if (a === 'admin' && b === 'storage') view = Storage;
    else view = () => ({ html: `<div class="empty">${I.doc}<b>페이지를 찾을 수 없습니다</b><a class="btn" href="#/">홈으로</a></div>` });
    const out = view(r);
    app.innerHTML = out.html;
    if (out.bind) out.bind(app);
    if (!r.q.keep) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  $('#resetBtn').onclick = () => {
    if (!confirm('등록·수정한 내용을 모두 지우고 처음 상태로 되돌릴까요?')) return;
    localStorage.removeItem(KEY); load(); route(); toast('데모를 처음 상태로 되돌렸습니다');
  };

  /* ---------- 검색 ---------- */
  function searchPhotos(q, catId, sort) {
    const toks = (q || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    let list = db.photos.filter((p) => {
      if (catId && p.cat !== catId) return false;
      if (!toks.length) return true;
      const hay = [p.title, p.keywords.join(' '), cat(p.cat), p.place, p.by, p.id].join(' ').toLowerCase();
      return toks.every((t) => hay.includes(t));
    });
    if (sort === 'pop') list.sort((x, y) => y.downloads - x.downloads);
    else list.sort((x, y) => y.date.localeCompare(x.date));
    return { list, toks };
  }
  const topKeywords = (n = 10) => {
    const m = {};
    db.photos.forEach((p) => p.keywords.forEach((k) => (m[k] = (m[k] || 0) + p.downloads)));
    return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n).map((x) => x[0]);
  };
  function pcard(p, toks = []) {
    const kws = p.keywords.slice(0, 4).map((k) => `<span class="kw ${toks.some((t) => k.toLowerCase().includes(t)) ? 'hit' : ''}">${esc(k)}</span>`).join('');
    return `<a class="pcard" href="#/photo/${p.id}">${img(p)}<div class="meta"><div class="t">${esc(p.title)}</div>
      <div class="sub"><span>${cat(p.cat)}</span><span>${I.down.replace('16', '12').replace('16', '12')} ${p.downloads}</span></div>
      <div class="kws">${kws}</div></div></a>`;
  }

  /* ========== 이용자: 홈 ========== */
  function Home() {
    const heroP = photo('P-0118') || db.photos[0];
    const recent = [...db.photos].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
    const reqMap = [
      ['신규 홈페이지 구축', '#/', '지금 이 화면 (홈)'],
      ['사진을 카테고리별로 구분해 검색하고', '#/archive?cat=nature', '사진 찾기 → 카테고리'],
      ['검색은 키워드 기준입니다', '#/archive?q=야경', '사진 찾기 → 키워드 검색'],
      ['사진을 … 다운로드할 수 있습니다', '#/photo/P-0114', '사진 상세 → 크기 선택 후 내려받기'],
      ['사진촬영 요청서를 받고', '#/request', '촬영 요청 → 내 요청 내역'],
      ['관리자가 요청서를 일괄 취합할 수 있습니다', '#/admin/requests', '관리자 → 요청서 취합'],
      ['총 저장 용량 최소 50TB 이상의 클라우드 저장소를 구성합니다', '#/admin/storage', '관리자 → 저장소·비용 → 구성안'],
      ['구축 비용과 서버·인프라 비용을 나눠 적은 견적서', '#/admin/storage', '관리자 → 저장소·비용 → 견적 요약'],
      ['서버 비용이 커질 수 있다는 우려에 대해 저장 비용을 관리하는 방법', '#/admin/storage', '관리자 → 저장소·비용 → 비용 계산기'],
    ];
    const html = `
      <section class="card guide" aria-label="시연 안내">
        <div>
          <div class="guide-top"><h2>이렇게 눌러 보세요</h2><span class="badge">시연 가이드</span></div>
          <ol>
            <li>아래 검색창에 <a href="#/archive?q=야경">‘야경’</a>을 입력하거나, 카테고리를 눌러 사진을 찾습니다.</li>
            <li>사진을 열고 크기(원본·웹용·미리보기)를 골라 <b>내려받기</b> — 실제 파일이 저장되고 다운로드 수가 올라갑니다.</li>
            <li><a href="#/request">촬영 요청</a>에서 요청서를 제출합니다. <a href="#/my-requests">내 요청 내역</a>에 진행 단계가 보입니다.</li>
            <li>상단 <b>관리자로 보기</b> → <a href="#/admin/requests">요청서 취합</a>에서 여러 건을 체크하고 <b>일괄 취합</b>(엑셀용 파일 내려받기).</li>
            <li><a href="#/admin/storage">저장소·비용</a>에서 50TB 구성과 월 비용을 숫자로 바꿔 봅니다.</li>
          </ol>
        </div>
        <div>
          <h2>요구사항 ↔ 화면</h2>
          <div class="tbl-wrap" style="margin-top:12px"><table class="rt stack"><thead><tr><th>발주 문구</th><th>어느 화면</th></tr></thead><tbody>
          ${reqMap.map(([q, h, w]) => `<tr><td data-label="발주 문구">${esc(q)}</td><td data-label="화면"><a class="lnk" href="${h}">${esc(w)}</a></td></tr>`).join('')}
          </tbody></table></div>
        </div>
      </section>

      <section class="section hero">
        <div class="bgph">${img(heroP, 'hero-ph').replace('class="thumb hero-ph"', 'class="thumb hero-ph" style="position:absolute;inset:0;aspect-ratio:auto;border-radius:0"')}</div>
        <div class="hero-in">
          <h1>필요한 사진, 키워드 하나로 찾고 바로 내려받기</h1>
          <p>시안 표본 사진 ${db.photos.length}장 · 카테고리 ${db.categories.length}개 · 원본·웹용 크기 선택 다운로드</p>
          <form class="searchbar" id="heroSearch"><input type="search" name="q" placeholder="예: 바다 일몰, 행사 무대, 겨울 숲" aria-label="키워드 검색"><button class="btn" type="submit">${I.search} 검색</button></form>
          <div class="chips">${topKeywords(7).map((k) => `<a class="chip" href="#/archive?q=${encodeURIComponent(k)}">#${esc(k)}</a>`).join('')}</div>
        </div>
      </section>

      <section class="section">
        <div class="sec-head"><div><h2>카테고리로 둘러보기</h2></div><a class="btn btn-ghost btn-sm" href="#/archive">전체 보기</a></div>
        <div class="catgrid">${db.categories.map((c) => {
          const ps = db.photos.filter((p) => p.cat === c.id);
          return `<a class="catcard" href="#/archive?cat=${c.id}">${ps[0] ? img(ps[0]) : ''}<span class="scrim" aria-hidden="true"></span><span class="lbl">${c.name}<small>${ps.length}장</small></span></a>`;
        }).join('')}</div>
      </section>

      <section class="section">
        <div class="sec-head"><div><h2>최근 등록된 사진</h2></div></div>
        <div class="pgrid">${recent.map((p) => pcard(p)).join('')}</div>
      </section>

      <section class="section card" style="display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">
        <div><h2>원하는 사진이 없나요?</h2><p class="muted" style="margin-top:4px">촬영 요청서를 남기면 담당자가 모아서 일정을 잡습니다.</p></div>
        <a class="btn btn-warm btn-lg" href="#/request">촬영 요청하기</a>
      </section>`;
    return {
      html,
      bind() {
        $('#heroSearch').onsubmit = (e) => { e.preventDefault(); location.hash = '#/archive?q=' + encodeURIComponent(e.target.q.value.trim()); };
      },
    };
  }

  /* ========== 이용자: 사진 찾기 ========== */
  function Archive(r) {
    const st = { q: r.q.q || '', cat: r.q.cat || '', sort: r.q.sort || 'new' };
    const html = `
      <div class="page-head"><div><h1>사진 찾기</h1><p>카테고리를 고르고 키워드로 좁혀 보세요. 띄어쓰기로 여러 단어를 넣으면 모두 포함된 사진만 나옵니다.</p></div></div>
      <div class="grid-side">
        <aside class="card filters" style="padding:16px">
          <h3>카테고리</h3><div class="flist" id="catList"></div>
          <h3>정렬</h3><div class="flist" id="sortList">
            <button data-sort="new">최신 촬영순</button><button data-sort="pop">많이 받은 순</button></div>
        </aside>
        <div>
          <form class="searchline" id="sForm"><div class="inp">${I.search}<input type="search" id="sInput" value="${esc(st.q)}" placeholder="키워드 입력 (예: 호수 노을)" aria-label="키워드"></div><button class="btn" type="submit">검색</button></form>
          <div class="chips" id="sugg"><span class="muted small" style="align-self:center">자주 찾는 키워드</span>${topKeywords(8).map((k) => `<button type="button" class="chip" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
          <div class="resline" id="resline"></div>
          <div id="results"></div>
        </div>
      </div>`;
    function paint(app) {
      const { list, toks } = searchPhotos(st.q, st.cat, st.sort);
      $('#catList', app).innerHTML = [['', '전체', db.photos.length], ...db.categories.map((c) => [c.id, c.name, db.photos.filter((p) => p.cat === c.id).length])]
        .map(([id, n, k]) => `<button data-cat="${id}" class="${st.cat === id ? 'on' : ''}"><span>${n}</span><span class="muted">${k}</span></button>`).join('');
      $$('#sortList button', app).forEach((b) => b.classList.toggle('on', b.dataset.sort === st.sort));
      $('#resline', app).innerHTML = `<span><b>${list.length}</b>장${st.cat ? ` · ${cat(st.cat)}` : ''}${st.q ? ` · ‘${esc(st.q)}’ 검색 결과` : ''}</span>${st.q || st.cat ? '<button class="btn btn-ghost btn-sm" id="clr">조건 지우기</button>' : ''}`;
      $('#results', app).innerHTML = list.length
        ? `<div class="pgrid">${list.map((p) => pcard(p, toks)).join('')}</div>`
        : `<div class="empty">${I.photo}<b>‘${esc(st.q)}’에 맞는 사진이 없습니다</b><p>다른 키워드로 찾거나, 필요한 사진을 촬영 요청해 주세요.</p><a class="btn btn-warm" href="#/request?cat=${st.cat}&detail=${encodeURIComponent(st.q)}">이 키워드로 촬영 요청하기</a></div>`;
      const qs = new URLSearchParams(Object.entries(st).filter(([k, v]) => v && !(k === 'sort' && v === 'new'))).toString();
      history.replaceState(null, '', '#/archive' + (qs ? '?' + qs : ''));
      const clr = $('#clr', app); if (clr) clr.onclick = () => { st.q = ''; st.cat = ''; $('#sInput', app).value = ''; paint(app); };
    }
    return {
      html,
      bind(app) {
        paint(app);
        $('#catList', app).onclick = (e) => { const b = e.target.closest('button'); if (b) { st.cat = b.dataset.cat; paint(app); } };
        $('#sortList', app).onclick = (e) => { const b = e.target.closest('button'); if (b) { st.sort = b.dataset.sort; paint(app); } };
        let deb;
        $('#sInput', app).oninput = (e) => { clearTimeout(deb); deb = setTimeout(() => { st.q = e.target.value; paint(app); }, 200); };
        $('#sForm', app).onsubmit = (e) => { e.preventDefault(); st.q = $('#sInput', app).value; paint(app); };
        $('#sugg', app).onclick = (e) => { const b = e.target.closest('[data-k]'); if (b) { st.q = b.dataset.k; $('#sInput', app).value = st.q; paint(app); } };
      },
    };
  }

  /* ========== 이용자: 사진 상세 ========== */
  function Detail(id) {
    const p = photo(id);
    if (!p) return { html: `<div class="empty">${I.photo}<b>삭제되었거나 없는 사진입니다</b><a class="btn" href="#/archive">사진 찾기로</a></div>` };
    const sizes = [
      ['원본', `${p.w.toLocaleString()} × ${p.h.toLocaleString()}px`, `${p.mb}MB`, '인쇄물·대형 출력'],
      ['웹용', `1,920 × ${Math.round(1920 * p.h / p.w).toLocaleString()}px`, `${(p.mb * 0.06).toFixed(1)}MB`, '홈페이지·보도자료'],
      ['미리보기', `800 × ${Math.round(800 * p.h / p.w)}px`, `${Math.max(0.2, p.mb * 0.012).toFixed(1)}MB`, 'SNS·내부 공유'],
    ];
    const related = db.photos.filter((x) => x.id !== p.id && (x.cat === p.cat || x.keywords.some((k) => p.keywords.includes(k)))).slice(0, 4);
    const html = `
      <div class="row small muted" style="margin-bottom:12px"><a href="#/archive" style="text-decoration:none">사진 찾기</a> › <a href="#/archive?cat=${p.cat}" style="text-decoration:none">${cat(p.cat)}</a> › <span>${esc(p.id)}</span></div>
      <div class="detail">
        <div>${img(p)}</div>
        <div class="card">
          <span class="badge b-cat">${cat(p.cat)}</span>
          <h1 style="margin-top:8px">${esc(p.title)}</h1>
          <div class="chips" style="margin-top:10px">${p.keywords.map((k) => `<a class="kw" href="#/archive?q=${encodeURIComponent(k)}">#${esc(k)}</a>`).join('')}</div>
          <h3 style="margin-top:20px">크기 선택</h3>
          <div class="dl-opts" id="dlOpts">${sizes.map(([n, px, mb, use], i) => `<label><span class="l"><input type="radio" name="sz" value="${n}" ${i === 1 ? 'checked' : ''}><span><b>${n}</b> <span class="muted small">· ${use}</span><br><span class="small muted">${px}</span></span></span><span class="small">${mb}</span></label>`).join('')}</div>
          <button class="btn btn-lg" id="dlBtn" style="width:100%">${I.down} 내려받기</button>
          <p class="small muted" style="margin-top:8px;text-align:center">지금까지 <b id="dlCnt">${p.downloads}</b>회 다운로드됨</p>
          <dl class="kv"><dt>사진 번호</dt><dd>${esc(p.id)}</dd><dt>촬영일</dt><dd>${esc(p.date)}</dd><dt>촬영 장소</dt><dd>${esc(p.place)}</dd><dt>촬영자</dt><dd>${esc(p.by)}</dd><dt>원본 크기</dt><dd>${p.mb}MB</dd></dl>
          <a class="btn btn-ghost" style="width:100%;margin-top:16px" href="#/request?cat=${p.cat}&ref=${p.id}">이런 사진 추가 촬영 요청</a>
        </div>
      </div>
      ${related.length ? `<section class="section"><div class="sec-head"><h2>비슷한 사진</h2></div><div class="pgrid">${related.map((x) => pcard(x)).join('')}</div></section>` : ''}`;
    return {
      html,
      bind(app) {
        $('#dlBtn', app).onclick = () => {
          const sz = $('input[name=sz]:checked', app).value;
          const w = { 원본: p.w, 웹용: 1920, 미리보기: 800 }[sz], h = Math.round(w * p.h / p.w);
          const fname = `${p.id}_${p.title.replace(/\s+/g, '_')}_${sz}`;
          if (p.img) download(fname + '.jpg', p.img);
          else if (window.Scene.file(p.scene, p.tone)) download(fname + '.jpg', window.Scene.file(p.scene, p.tone));
          else download(fname + '.svg', window.Scene.render(p.scene, p.tone).replace('<svg class="ph "', `<svg width="${w}" height="${h}"`), 'image/svg+xml');
          p.downloads++;
          db.downloads.unshift({ photoId: p.id, size: sz, at: nowStr(), who: '이용자' });
          save();
          $('#dlCnt', app).textContent = p.downloads;
          toast(`‘${p.title}’ ${sz} 파일을 내려받았습니다`);
        };
      },
    };
  }

  /* ========== 이용자: 촬영 요청서 ========== */
  function RequestForm(r) {
    const ref = r.q.ref ? photo(r.q.ref) : null;
    const html = `
      <div class="page-head"><div><h1>사진 촬영 요청서</h1><p>필요한 사진을 알려 주세요. 접수된 요청은 담당자가 모아서 검토하고 일정을 안내합니다.</p></div></div>
      <form class="card form" id="rf" novalidate>
        <div class="field"><label for="f-name">요청자 이름 <span class="req">*</span></label><input type="text" id="f-name" name="name" placeholder="예: 김지현"><span class="err">이름을 입력해 주세요.</span></div>
        <div class="field"><label for="f-dept">소속 부서 <span class="req">*</span></label><input type="text" id="f-dept" name="dept" placeholder="예: 홍보팀"><span class="err">소속을 입력해 주세요.</span></div>
        <div class="field"><label for="f-purpose">촬영 목적 <span class="req">*</span></label><select id="f-purpose" name="purpose"><option value="">선택하세요</option>${PURPOSES.map((x) => `<option>${x}</option>`).join('')}</select><span class="err">목적을 골라 주세요.</span></div>
        <div class="field"><label for="f-cat">사진 분류 <span class="req">*</span></label><select id="f-cat" name="cat"><option value="">선택하세요</option>${db.categories.map((c) => `<option value="${c.id}" ${r.q.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select><span class="err">분류를 골라 주세요.</span></div>
        <div class="field"><label for="f-date">희망 촬영일 <span class="req">*</span></label><input type="date" id="f-date" name="wantDate" min="${today()}"><span class="err">오늘 이후 날짜를 골라 주세요.</span></div>
        <div class="field"><label for="f-cuts">필요한 컷 수</label><input type="number" id="f-cuts" name="cuts" min="1" max="500" placeholder="예: 10"><span class="hint">보정본 기준 대략적인 수량 (비워 두면 10컷으로 접수)</span></div>
        <div class="field full"><label for="f-place">촬영 장소</label><input type="text" id="f-place" name="place" placeholder="예: 사내 스튜디오, 서울 도심 일대"></div>
        <div class="field full"><span class="lab">어디에 쓰나요? (여러 개 선택)</span><div class="checks">${USES.map((u) => `<label><input type="checkbox" name="uses" value="${u}"> ${u}</label>`).join('')}</div></div>
        <div class="field full"><label for="f-detail">상세 요청 <span class="req">*</span></label><textarea id="f-detail" name="detail" placeholder="원하는 분위기, 구도(가로/세로), 꼭 들어가야 할 장면 등을 적어 주세요.">${esc(r.q.detail ? `‘${r.q.detail}’ 관련 사진이 필요합니다.` : '')}</textarea><span class="err">10자 이상 적어 주세요.</span></div>
        ${ref ? `<div class="field full"><span class="lab">참고 사진</span><div class="row">${img(ref).replace('class="thumb "', 'class="thumb" style="width:120px"')}<span class="small">${esc(ref.id)} · ${esc(ref.title)}</span></div></div>` : ''}
        <div class="form-actions"><a class="btn btn-ghost" href="#/">취소</a><button class="btn" type="submit">요청서 제출</button></div>
      </form>`;
    return {
      html,
      bind(app) {
        $('#rf', app).onsubmit = (e) => {
          e.preventDefault();
          const f = e.target, el = (n) => f.elements[n], v = (n) => el(n).value.trim();
          const checks = { name: !!v('name'), dept: !!v('dept'), purpose: !!v('purpose'), cat: !!v('cat'), wantDate: !!v('wantDate') && v('wantDate') >= today(), detail: v('detail').length >= 10 };
          let ok = true;
          Object.entries(checks).forEach(([n, good]) => { el(n).closest('.field').classList.toggle('invalid', !good); if (!good) ok = false; });
          if (!ok) { const first = $('.field.invalid input, .field.invalid select, .field.invalid textarea', f); first && first.focus(); toast('빨간 표시 항목을 확인해 주세요'); return; }
          const d = today().replace(/-/g, '').slice(2);
          const n = db.requests.filter((x) => x.id.includes(d)).length + 1;
          const req = {
            id: `REQ-${d}-${String(n + 10).padStart(2, '0')}`, name: v('name'), dept: v('dept'), purpose: v('purpose'), cat: v('cat'), wantDate: v('wantDate'),
            place: v('place') || '협의', cuts: Number(v('cuts')) || 10, uses: $$('input[name=uses]:checked', f).map((x) => x.value), detail: v('detail') + (ref ? ` (참고 사진 ${ref.id})` : ''),
            status: '접수', createdAt: today(), memo: '', mine: true, fresh: true,
          };
          db.requests.unshift(req); save();
          toast('촬영 요청서가 접수되었습니다');
          location.hash = '#/my-requests';
        };
      },
    };
  }

  function steps(st) {
    const i = STATUSES.indexOf(st);
    return `<div class="steps">${STATUSES.map((s, k) => `<span class="${k <= i ? 'done' : ''}">${s}</span>`).join('')}</div>`;
  }

  /* ========== 이용자: 내 요청 내역 ========== */
  function MyRequests() {
    const mine = byNewest(db.requests.filter((x) => x.mine));
    const html = `
      <div class="page-head"><div><h1>내 요청 내역</h1><p>이 브라우저에서 제출한 촬영 요청서의 진행 상황입니다.</p></div><a class="btn" href="#/request">${I.plus} 새 요청서</a></div>
      ${mine.length ? mine.map((q) => `<div class="card reqcard">
          <div><div class="row"><span class="badge b-${q.status}">${q.status}</span><span class="small muted">${esc(q.id)} · ${esc(q.createdAt)} 접수</span></div>
            <h3 style="margin-top:8px">${esc(q.purpose)} — ${cat(q.cat)} ${q.cuts}컷</h3>
            <p class="small" style="margin-top:4px;color:var(--ink-2)">${esc(q.detail)}</p>
            ${q.memo ? `<p class="note" style="margin-top:10px"><b>담당자 메모</b> · ${esc(q.memo)}</p>` : ''}
            ${steps(q.status)}</div>
          <div class="small muted" style="text-align:right">희망일<br><b style="color:var(--ink);font-size:15px">${esc(q.wantDate)}</b></div>
        </div>`).join('')
      : `<div class="empty">${I.doc}<b>아직 제출한 요청서가 없습니다</b><p>필요한 사진이 있으면 촬영 요청서를 남겨 주세요.</p><a class="btn btn-warm" href="#/request">촬영 요청하기</a></div>`}
      <p class="small muted" style="margin-top:16px">※ 관리자 화면에서 상태를 바꾸면 이곳에 바로 반영됩니다.</p>`;
    return { html };
  }

  /* ========== 관리자: 대시보드 ========== */
  function Dashboard() {
    const used = Object.values(db.storage.usedTB).reduce((a, b) => a + b, 0);
    const byStatus = Object.fromEntries(STATUSES.map((s) => [s, db.requests.filter((x) => x.status === s).length]));
    const totalDl = db.photos.reduce((a, p) => a + p.downloads, 0);
    const dlByCat = db.categories.map((c) => [c.name, db.photos.filter((p) => p.cat === c.id).reduce((a, p) => a + p.downloads, 0)]);
    const maxDl = Math.max(...dlByCat.map((x) => x[1]), 1);
    const top = [...db.photos].sort((a, b) => b.downloads - a.downloads).slice(0, 5);
    const html = `
      <div class="page-head"><div><h1>관리자 대시보드</h1><p>요청서·다운로드·저장 용량을 한눈에 봅니다.</p></div></div>
      <div class="kpis">
        <a class="kpi" href="#/admin/photos"><div class="k">등록된 사진 <span class="small">(시안 표본)</span></div><div class="v">${db.photos.length}<small> 장</small></div></a>
        <a class="kpi" href="#/admin/photos"><div class="k">누적 다운로드</div><div class="v">${totalDl.toLocaleString()}<small> 회</small></div></a>
        <a class="kpi alert" href="#/admin/requests"><div class="k">새로 접수된 요청서</div><div class="v">${byStatus['접수']}<small> 건</small></div></a>
        <a class="kpi" href="#/admin/storage"><div class="k">저장소 사용량</div><div class="v">${used.toFixed(1)}TB<small> / ${db.storage.capacityTB}TB (${((used / db.storage.capacityTB) * 100).toFixed(0)}%)</small></div></a>
      </div>
      <div class="grid2 section">
        <div class="card">
          <div class="sec-head"><h2>요청서 진행 현황</h2><a class="btn btn-ghost btn-sm" href="#/admin/requests">취합하러 가기</a></div>
          <div class="bars">${STATUSES.map((s) => `<div class="bar"><span><span class="badge b-${s}">${s}</span></span><div class="track"><div class="fill" style="width:${(byStatus[s] / Math.max(db.requests.length, 1)) * 100}%"></div></div><span class="num">${byStatus[s]}건</span></div>`).join('')}</div>
          <h3 style="margin-top:24px">최근 접수</h3>
          <div class="tbl-wrap" style="margin-top:8px"><table class="rt"><thead><tr><th>요청</th><th>접수일</th><th>희망 촬영일</th><th>상태</th></tr></thead><tbody>${byNewest(db.requests).slice(0, 6).map((q) => `<tr><td data-label="요청">${esc(q.purpose)}<div class="small muted">${esc(q.dept)} ${esc(q.name)}</div></td><td data-label="접수일" class="when">${esc(q.createdAt)}</td><td data-label="희망 촬영일" class="when">${esc(q.wantDate)}</td><td data-label="상태"><span class="badge b-${q.status}">${q.status}</span></td></tr>`).join('')}</tbody></table></div>
        </div>
        <div class="card">
          <div class="sec-head"><h2>카테고리별 다운로드</h2></div>
          <div class="bars">${dlByCat.map(([n, v]) => `<div class="bar"><span>${n}</span><div class="track"><div class="fill warm" style="width:${(v / maxDl) * 100}%"></div></div><span class="num">${v}회</span></div>`).join('')}</div>
          <h3 style="margin-top:24px">많이 받은 사진</h3>
          <div class="tbl-wrap" style="margin-top:8px"><table class="rt"><tbody>${top.map((p) => `<tr><td data-label="">${img(p)}</td><td data-label="사진"><a class="lnk" href="#/photo/${p.id}">${esc(p.title)}</a></td><td class="num" data-label="다운로드">${p.downloads}회</td></tr>`).join('')}</tbody></table></div>
        </div>
      </div>
      <div class="card section">
        <div class="sec-head"><h2>최근 다운로드 기록</h2></div>
        <div class="tbl-wrap"><table class="rt"><thead><tr><th>일시</th><th>사진</th><th>크기</th><th>내려받은 곳</th></tr></thead><tbody>
        ${db.downloads.slice(0, 8).map((d) => { const p = photo(d.photoId); return `<tr><td data-label="일시">${esc(d.at)}</td><td data-label="사진">${p ? esc(p.title) : esc(d.photoId)}</td><td data-label="크기">${esc(d.size)}</td><td data-label="내려받은 곳">${esc(d.who)}</td></tr>`; }).join('')}
        </tbody></table></div>
      </div>`;
    return { html };
  }

  /* ========== 관리자: 요청서 일괄 취합 ========== */
  function AdminRequests(r) {
    const st = { status: r.q.status || '', q: '', sel: new Set() };
    const html = `
      <div class="page-head"><div><h1>촬영 요청서 취합</h1><p>여러 요청서를 체크해 한 번에 모아 보고, 엑셀용 파일로 내려받거나 상태를 일괄 변경합니다.</p></div>
        <button class="btn btn-ghost" id="exportAll">${I.down} 전체 목록 내려받기</button></div>
      <div class="tabs" id="stTabs"></div>
      <div class="searchline"><div class="inp">${I.search}<input type="search" id="rq" placeholder="요청자·부서·내용으로 찾기" aria-label="요청서 검색"></div></div>
      <div id="bulk"></div>
      <div id="rlist"></div>`;
    const filtered = () => byNewest(db.requests.filter((x) => (!st.status || x.status === st.status) && (!st.q || [x.name, x.dept, x.purpose, x.detail, x.id, x.place].join(' ').includes(st.q))));
    function paint(app) {
      const list = filtered();
      $('#stTabs', app).innerHTML = [['', '전체', db.requests.length], ...STATUSES.map((s) => [s, s, db.requests.filter((x) => x.status === s).length])]
        .map(([v, n, k]) => `<button class="chip ${st.status === v ? 'on' : ''}" data-st="${v}">${n} ${k}</button>`).join('');
      const nSel = st.sel.size;
      $('#bulk', app).innerHTML = `<div class="bulkbar"><b>${nSel}건 선택</b><span style="flex:1"></span>
        <button class="btn btn-warm btn-sm" id="collect" ${nSel ? '' : 'disabled'}>${I.stack} 선택 건 일괄 취합</button>
        <select id="bulkSt" aria-label="바꿀 상태"><option value="">상태 변경…</option>${STATUSES.map((s) => `<option>${s}</option>`).join('')}</select>
        <button class="btn btn-ghost btn-sm" id="applySt" ${nSel ? '' : 'disabled'}>적용</button></div>`;
      const all = list.length && list.every((x) => st.sel.has(x.id));
      $('#rlist', app).innerHTML = list.length ? `<div class="tbl-wrap card" style="padding:0"><table class="rt"><thead><tr>
          <th><input type="checkbox" id="selAll" ${all ? 'checked' : ''} aria-label="모두 선택"></th><th>접수일</th><th>요청자</th><th>목적</th><th>분류</th><th>희망 촬영일</th><th class="num">컷 수</th><th>상태</th><th></th></tr></thead><tbody>
        ${list.map((q) => `<tr class="${st.sel.has(q.id) ? 'sel' : ''}">
          <td data-label="선택"><input type="checkbox" data-sel="${q.id}" ${st.sel.has(q.id) ? 'checked' : ''} aria-label="${esc(q.id)} 선택"></td>
          <td data-label="접수일">${esc(q.createdAt)}${q.fresh ? ' <span class="badge" style="background:#fff2c2;color:#6b4e00">새로 제출</span>' : ''}</td>
          <td data-label="요청자">${esc(q.name)} <span class="muted small">${esc(q.dept)}</span></td>
          <td data-label="목적">${esc(q.purpose)}</td><td data-label="분류">${cat(q.cat)}</td>
          <td data-label="희망 촬영일">${esc(q.wantDate)}</td><td class="num" data-label="컷 수">${q.cuts}</td>
          <td data-label="상태"><span class="badge b-${q.status}">${q.status}</span></td>
          <td data-label=""><button class="btn btn-ghost btn-sm" data-open="${q.id}">상세</button></td></tr>`).join('')}
        </tbody></table></div>`
        : `<div class="empty">${I.doc}<b>해당하는 요청서가 없습니다</b><p>다른 상태 탭을 눌러 보세요.</p></div>`;
      bindPaint(app);
    }
    function bindPaint(app) {
      const sa = $('#selAll', app);
      if (sa) sa.onchange = () => { filtered().forEach((x) => (sa.checked ? st.sel.add(x.id) : st.sel.delete(x.id))); paint(app); };
      $$('[data-sel]', app).forEach((c) => (c.onchange = () => { c.checked ? st.sel.add(c.dataset.sel) : st.sel.delete(c.dataset.sel); paint(app); }));
      $$('[data-open]', app).forEach((b) => (b.onclick = () => openReq(b.dataset.open, () => paint(app))));
      $('#collect', app).onclick = () => collect([...st.sel], () => { st.sel.clear(); paint(app); route(); });
      $('#applySt', app).onclick = () => {
        const s = $('#bulkSt', app).value;
        if (!s) { toast('바꿀 상태를 먼저 골라 주세요'); return; }
        db.requests.forEach((x) => st.sel.has(x.id) && (x.status = s));
        const n = st.sel.size; st.sel.clear(); save(); route(); toast(`${n}건을 ‘${s}’ 상태로 바꿨습니다`);
      };
    }
    return {
      html,
      bind(app) {
        paint(app);
        $('#stTabs', app).onclick = (e) => { const b = e.target.closest('[data-st]'); if (b) { st.status = b.dataset.st; paint(app); } };
        $('#rq', app).oninput = (e) => { st.q = e.target.value.trim(); paint(app); };
        $('#exportAll', app).onclick = () => { download(`촬영요청서_전체_${today()}.csv`, toCSV(db.requests), 'text/csv;charset=utf-8'); toast(`요청서 ${db.requests.length}건을 내려받았습니다`); };
      },
    };
  }

  function toCSV(list) {
    const head = ['요청번호', '접수일', '요청자', '부서', '목적', '분류', '희망촬영일', '장소', '컷수', '활용처', '상세요청', '상태', '담당자메모'];
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    return '﻿' + [head, ...list.map((x) => [x.id, x.createdAt, x.name, x.dept, x.purpose, cat(x.cat), x.wantDate, x.place, x.cuts, x.uses.join('/'), x.detail, x.status, x.memo])].map((r) => r.map(q).join(',')).join('\r\n');
  }

  function collect(ids, done) {
    const list = db.requests.filter((x) => ids.includes(x.id)).sort((a, b) => a.wantDate.localeCompare(b.wantDate));
    const cuts = list.reduce((a, x) => a + x.cuts, 0);
    const byCat = {};
    list.forEach((x) => (byCat[cat(x.cat)] = (byCat[cat(x.cat)] || 0) + 1));
    const span = list.length ? `${list[0].wantDate} ~ ${list[list.length - 1].wantDate}` : '-';
    const body = `
      <div class="sumgrid"><div class="box"><div class="small muted">요청서</div><div class="v">${list.length}건</div></div>
        <div class="box"><div class="small muted">필요한 컷 합계</div><div class="v">${cuts}컷</div></div>
        <div class="box"><div class="small muted">희망 촬영 기간</div><div class="v" style="font-size:15px;margin-top:4px">${span}</div></div></div>
      <div class="chips" style="margin-bottom:14px">${Object.entries(byCat).map(([k, v]) => `<span class="badge b-cat">${k} ${v}건</span>`).join('')}</div>
      <h3 style="margin-bottom:8px">희망일 순 촬영 일정표</h3>
      <div class="tbl-wrap"><table class="rt"><thead><tr><th>희망일</th><th>요청</th><th>장소</th><th class="num">컷</th><th>활용처</th></tr></thead><tbody>
      ${list.map((x) => `<tr><td data-label="희망일"><b>${esc(x.wantDate)}</b></td><td data-label="요청">${esc(x.purpose)} · ${cat(x.cat)}<div class="small muted">${esc(x.dept)} ${esc(x.name)}</div></td><td data-label="장소">${esc(x.place)}</td><td class="num" data-label="컷">${x.cuts}</td><td data-label="활용처">${esc(x.uses.join(', ') || '-')}</td></tr>`).join('')}
      </tbody></table></div>`;
    const m = modal(`선택한 요청서 ${list.length}건 취합`, body,
      `<button class="btn btn-ghost" data-close>닫기</button><button class="btn btn-ghost" id="mCsv">${I.down} 엑셀용 파일(CSV)</button><button class="btn" id="mReview">모두 ‘검토중’으로 변경</button>`);
    $('#mCsv', m).onclick = () => { download(`촬영요청서_취합_${list.length}건_${today()}.csv`, toCSV(list), 'text/csv;charset=utf-8'); toast(`${list.length}건 취합 파일을 내려받았습니다`); };
    $('#mReview', m).onclick = () => {
      list.forEach((x) => { if (x.status === '접수') x.status = '검토중'; });
      save(); closeModal(); toast(`접수 상태였던 요청서를 ‘검토중’으로 바꿨습니다`); done();
    };
  }

  function openReq(id, done) {
    const q = db.requests.find((x) => x.id === id);
    const body = `
      <div class="row" style="margin-bottom:12px"><span class="badge b-${q.status}">${q.status}</span><span class="small muted">${esc(q.id)} · ${esc(q.createdAt)} 접수</span></div>
      <dl class="kv" style="margin-top:0"><dt>요청자</dt><dd>${esc(q.name)} (${esc(q.dept)})</dd><dt>목적</dt><dd>${esc(q.purpose)}</dd><dt>분류</dt><dd>${cat(q.cat)}</dd>
        <dt>희망일</dt><dd>${esc(q.wantDate)}</dd><dt>장소</dt><dd>${esc(q.place)}</dd><dt>컷 수</dt><dd>${q.cuts}컷</dd><dt>활용처</dt><dd>${esc(q.uses.join(', ') || '-')}</dd><dt>상세</dt><dd>${esc(q.detail)}</dd></dl>
      ${steps(q.status)}
      <div class="form" style="margin-top:20px">
        <div class="field"><label for="mSt">상태</label><select id="mSt">${STATUSES.map((s) => `<option ${s === q.status ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
        <div class="field full"><label for="mMemo">담당자 메모 <span class="hint">(요청자 화면에도 보입니다)</span></label><textarea id="mMemo" style="min-height:80px" placeholder="예: 12/10 오전 작가 배정">${esc(q.memo)}</textarea></div>
      </div>`;
    const m = modal('요청서 상세', body, `<button class="btn btn-ghost" data-close>닫기</button><button class="btn" id="mSave">저장</button>`);
    $('#mSave', m).onclick = () => {
      q.status = $('#mSt', m).value; q.memo = $('#mMemo', m).value.trim();
      save(); closeModal(); toast('요청서를 저장했습니다'); done(); route();
    };
  }

  /* ========== 관리자: 사진 관리 ========== */
  function AdminPhotos() {
    const st = { q: '', cat: '' };
    const html = `
      <div class="page-head"><div><h1>사진 관리</h1><p>사진을 등록하고 키워드·분류를 정리합니다. 여기서 바꾼 내용은 이용자 검색에 바로 반영됩니다.</p></div><a class="btn" href="#/admin/photos/new">${I.plus} 사진 등록</a></div>
      <div class="searchline"><div class="inp">${I.search}<input type="search" id="pq" placeholder="제목·키워드로 찾기" aria-label="사진 검색"></div>
        <select id="pc" style="width:auto" aria-label="분류"><option value="">전체 분류</option>${db.categories.map((c) => `<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
      <div id="plist"></div>`;
    function paint(app) {
      const { list } = searchPhotos(st.q, st.cat, 'new');
      $('#plist', app).innerHTML = list.length ? `<div class="tbl-wrap card" style="padding:0"><table class="rt"><thead><tr><th></th><th>제목</th><th>분류</th><th>키워드</th><th>촬영일</th><th class="num">다운로드</th><th></th></tr></thead><tbody>
        ${list.map((p) => `<tr><td data-label="">${img(p)}</td><td data-label="제목"><a class="lnk" href="#/photo/${p.id}">${esc(p.title)}</a><div class="small muted">${esc(p.id)}</div></td>
          <td data-label="분류"><span class="badge b-cat">${cat(p.cat)}</span></td><td data-label="키워드"><span class="small">${esc(p.keywords.join(', '))}</span></td>
          <td data-label="촬영일">${esc(p.date)}</td><td class="num" data-label="다운로드">${p.downloads}</td>
          <td data-label=""><div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><a class="btn btn-ghost btn-sm" href="#/admin/photos/${p.id}/edit">수정</a><button class="btn btn-danger btn-sm" data-del="${p.id}">삭제</button></div></td></tr>`).join('')}
        </tbody></table></div>` : `<div class="empty">${I.photo}<b>조건에 맞는 사진이 없습니다</b><a class="btn" href="#/admin/photos/new">사진 등록</a></div>`;
      $$('[data-del]', app).forEach((b) => (b.onclick = () => {
        const p = photo(b.dataset.del);
        if (!confirm(`‘${p.title}’ 사진을 삭제할까요?`)) return;
        db.photos = db.photos.filter((x) => x.id !== p.id); save(); paint(app); toast('사진을 삭제했습니다');
      }));
    }
    return {
      html,
      bind(app) {
        paint(app);
        $('#pq', app).oninput = (e) => { st.q = e.target.value; paint(app); };
        $('#pc', app).onchange = (e) => { st.cat = e.target.value; paint(app); };
      },
    };
  }

  function PhotoForm(id) {
    const ed = id ? photo(id) : null;
    if (id && !ed) return { html: `<div class="empty">${I.photo}<b>없는 사진입니다</b><a class="btn" href="#/admin/photos">목록으로</a></div>` };
    const p = ed ? clone(ed) : { title: '', cat: '', scene: 'mountain', tone: 0, keywords: [], date: today(), place: '', by: '', w: 6000, h: 4000, mb: 30, downloads: 0, img: null };
    // 예시 사진 = 시드 18장과 같은 장면 세트 (실사 파일이 들어오면 함께 바뀐다)
    const opts = window.Scene.samples.map(([k, t]) => [k, t, (window.Scene.kinds.find((x) => x.k === k) || {}).name || k]);
    const html = `
      <div class="page-head"><div><h1>${ed ? '사진 정보 수정' : '사진 등록'}</h1><p>${ed ? esc(ed.id) : '사진 파일을 올리고 제목·분류·키워드를 넣어 주세요. 키워드는 이용자 검색에 쓰입니다.'}</p></div></div>
      <form class="card form" id="pf" novalidate>
        <div class="field full"><span class="lab">사진</span>
          <div class="row" style="align-items:flex-start;gap:16px">
            <div id="prev" style="width:220px">${img(p)}</div>
            <div style="flex:1;min-width:220px">
              <label class="btn btn-ghost" for="file" style="cursor:pointer">내 컴퓨터에서 사진 올리기</label><input type="file" id="file" accept="image/*" hidden>
              <p class="hint small muted" style="margin-top:6px">시안에서는 올린 사진을 브라우저에 작게 줄여 저장합니다. 실제 구축 시 원본은 클라우드 저장소로 올라갑니다.</p>
              <p class="small" style="margin:12px 0 6px;font-weight:600;color:var(--ink-2)">또는 예시 사진 고르기</p>
              <div class="picker" id="picker">${opts.map(([k, t, n]) => `<button type="button" data-k="${k}" data-t="${t}" title="${n}" class="${!p.img && p.scene === k && p.tone === t ? 'on' : ''}"><div class="thumb">${window.Scene.render(k, t)}</div></button>`).join('')}</div>
            </div>
          </div></div>
        <div class="field"><label for="p-title">제목 <span class="req">*</span></label><input type="text" id="p-title" name="title" value="${esc(p.title)}" placeholder="예: 겨울 아침 도심 전경"><span class="err">제목을 입력해 주세요.</span></div>
        <div class="field"><label for="p-cat">분류 <span class="req">*</span></label><select id="p-cat" name="cat"><option value="">선택하세요</option>${db.categories.map((c) => `<option value="${c.id}" ${p.cat === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select><span class="err">분류를 골라 주세요.</span></div>
        <div class="field full"><label for="p-kw">키워드 <span class="req">*</span></label><input type="text" id="p-kw" name="kw" value="${esc(p.keywords.join(', '))}" placeholder="쉼표로 구분 (예: 겨울, 도시, 아침)"><span class="hint" id="kwPrev"></span><span class="err">키워드를 1개 이상 넣어 주세요.</span></div>
        <div class="field"><label for="p-date">촬영일</label><input type="date" id="p-date" name="date" value="${esc(p.date)}"></div>
        <div class="field"><label for="p-place">촬영 장소</label><input type="text" id="p-place" name="place" value="${esc(p.place)}" placeholder="예: 서울 도심"></div>
        <div class="field"><label for="p-by">촬영자</label><input type="text" id="p-by" name="by" value="${esc(p.by)}" placeholder="예: 이도현"></div>
        <div class="form-actions"><a class="btn btn-ghost" href="#/admin/photos">취소</a><button class="btn" type="submit">${ed ? '저장' : '등록'}</button></div>
      </form>`;
    return {
      html,
      bind(app) {
        const kwPrev = () => { const ks = $('#p-kw', app).value.split(',').map((s) => s.trim()).filter(Boolean); $('#kwPrev', app).innerHTML = ks.map((k) => `<span class="kw">#${esc(k)}</span>`).join(' '); };
        kwPrev(); $('#p-kw', app).oninput = kwPrev;
        const repaint = () => { $('#prev', app).innerHTML = img(p); $$('#picker button', app).forEach((b) => b.classList.toggle('on', !p.img && b.dataset.k === p.scene && +b.dataset.t === p.tone)); };
        $('#picker', app).onclick = (e) => { const b = e.target.closest('button'); if (!b) return; p.scene = b.dataset.k; p.tone = +b.dataset.t; p.img = null; repaint(); };
        $('#file', app).onchange = (e) => {
          const f = e.target.files[0]; if (!f) return;
          const rd = new FileReader();
          rd.onload = () => {
            const im = new Image();
            im.onload = () => {
              const W = Math.min(800, im.width), H = Math.round(W * im.height / im.width);
              const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
              cv.getContext('2d').drawImage(im, 0, 0, W, H);
              p.img = cv.toDataURL('image/jpeg', 0.8); p.w = im.width; p.h = im.height; p.mb = +(f.size / 1048576).toFixed(1);
              if (!$('#p-title', app).value) $('#p-title', app).value = f.name.replace(/\.[^.]+$/, '');
              repaint(); toast('사진을 불러왔습니다');
            };
            im.src = rd.result;
          };
          rd.readAsDataURL(f);
        };
        $('#pf', app).onsubmit = (e) => {
          e.preventDefault();
          const f = e.target.elements, v = (n) => f[n].value.trim();
          const kws = v('kw').split(',').map((s) => s.trim()).filter(Boolean);
          const checks = { title: !!v('title'), cat: !!v('cat'), kw: kws.length > 0 };
          let ok = true;
          Object.entries(checks).forEach(([n, g]) => { f[n].closest('.field').classList.toggle('invalid', !g); if (!g) ok = false; });
          if (!ok) { toast('빨간 표시 항목을 확인해 주세요'); return; }
          Object.assign(p, { title: v('title'), cat: v('cat'), keywords: kws, date: v('date') || today(), place: v('place') || '-', by: v('by') || '-' });
          if (ed) { Object.assign(ed, p); }
          else {
            const max = Math.max(100, ...db.photos.map((x) => +x.id.slice(2) || 0));
            p.id = 'P-' + String(max + 1).padStart(4, '0');
            db.photos.unshift(p);
            db.storage.usedTB[p.cat] = +(db.storage.usedTB[p.cat] + p.mb / 1048576).toFixed(4);
          }
          save(); toast(ed ? '사진 정보를 저장했습니다' : `‘${p.title}’ 사진을 등록했습니다`);
          location.hash = '#/admin/photos';
        };
      },
    };
  }

  /* ========== 관리자: 저장소·비용 ========== */
  function Storage() {
    const s = db.storage;
    const used = Object.values(s.usedTB).reduce((a, b) => a + b, 0);
    const colors = ['#2d5a5e', '#5f8f93', '#a8794f', '#c9a37c', '#7c848b', '#b8c4c6'];
    const rules = [
      ['webCopy', '올릴 때 웹용·미리보기 사본 자동 생성', '이용자 대부분은 원본이 아닌 작은 사본을 받으므로, 전송량과 대기 시간이 줄어듭니다.'],
      ['toIA', '90일간 안 받은 원본은 저빈도 저장소로 이동', '자주 찾지 않는 원본은 보관 단가가 낮은 저장소로 자동 이동합니다.'],
      ['toArchive', '1년간 안 받은 원본은 장기 보관 저장소로 이동', '가장 저렴한 보관 등급. 꺼낼 때 수 시간이 걸릴 수 있어 오래된 원본에만 씁니다.'],
      ['dedupe', '같은 사진 중복 업로드 차단', '파일 지문(해시)으로 같은 사진이 두 번 저장되지 않게 막습니다.'],
    ];
    const html = `
      <div class="page-head"><div><h1>저장소 구성과 비용</h1><p>50TB 이상의 사진을 저장하고 내려받는 구조, 그리고 월 비용을 관리하는 방법입니다.</p></div></div>
      <div class="card">
        <div class="sec-head"><div><h2>저장소 사용량</h2><p class="muted small">구성 용량 ${s.capacityTB}TB (필요 시 증설 가능한 클라우드 저장소)</p></div><b style="font-size:20px">${used.toFixed(1)}TB <span class="muted small">/ ${s.capacityTB}TB · ${((used / s.capacityTB) * 100).toFixed(0)}%</span></b></div>
        <div class="gauge">${db.categories.map((c, i) => `<div style="width:${(s.usedTB[c.id] / s.capacityTB) * 100}%;background:${colors[i]}" title="${c.name}"></div>`).join('')}</div>
        <div class="legend">${db.categories.map((c, i) => `<span><i style="background:${colors[i]}"></i>${c.name} ${s.usedTB[c.id].toFixed(1)}TB</span>`).join('')}<span><i style="background:var(--bg);border:1px solid var(--line-2)"></i>남은 용량 ${(s.capacityTB - used).toFixed(1)}TB</span></div>
      </div>

      <div class="card">
        <h2>사진이 저장되고 내려받아지는 흐름</h2>
        <p class="muted small" style="margin:4px 0 16px">원본은 싸게 오래 보관하고, 자주 쓰는 작은 사본만 빠른 저장소에 둡니다.</p>
        <div class="flow">
          <div class="node"><span class="tier">1 · 업로드</span><b>관리자가 사진 등록</b><p>대용량 원본도 끊김 없이 나눠서 올림. 키워드·분류 입력.</p></div>
          <div class="node"><span class="tier">2 · 자동 변환</span><b>웹용·미리보기 사본 생성</b><p>원본의 약 3% 용량. 검색 화면과 대부분의 다운로드는 이 사본으로.</p></div>
          <div class="node"><span class="tier">3 · 계층 보관</span><b>원본은 등급별 저장소</b><p>최근 원본은 저빈도, 오래된 원본은 장기 보관 등급으로 자동 이동.</p></div>
          <div class="node"><span class="tier">4 · 전송</span><b>빠른 전송망(CDN)으로 내려받기</b><p>시간 제한이 있는 다운로드 링크로 무단 공유를 막음.</p></div>
        </div>
      </div>

      <div class="card" id="plan">
        <div class="sec-head" style="margin-bottom:0"><div><h2>50TB 저장소 구성안</h2><p class="muted small">어느 클라우드의 어느 저장 등급에 무엇을 두는지 — 기본안 기준</p></div><span class="badge b-cat">기본안 · AWS 서울 리전</span></div>
        <div class="tierlist">
          <div class="t"><span class="nm">원본 · 최근 90일</span><b>Amazon S3 Standard</b><p>막 올린 원본. 바로 열람·수정이 잦은 기간. 버킷 1개, 분류별 폴더.</p></div>
          <div class="t"><span class="nm">원본 · 90일~1년</span><b>S3 Standard-IA <span class="muted small">(저빈도)</span></b><p>가끔 받는 원본. 보관 단가가 표준의 약 절반, 꺼낼 때 소액 조회 요금.</p></div>
          <div class="t"><span class="nm">원본 · 1년 이상</span><b>S3 Glacier Flexible Retrieval</b><p>오래된 원본. 보관 단가가 가장 낮고, 요청 후 수 시간 안에 복원해 내려받기.</p></div>
          <div class="t"><span class="nm">웹용·미리보기 사본</span><b>S3 Standard + CloudFront</b><p>원본의 약 3% 용량. 검색 화면과 대부분의 다운로드는 CDN 캐시에서 바로.</p></div>
        </div>
        <p class="opt-note"><b>등급 이동은 자동</b> — 저장소의 수명 주기 규칙(Lifecycle)으로 날짜가 지나면 옮깁니다. 사람이 손댈 일이 없습니다.<br>
        <b>대안</b> — 국내 클라우드 업체의 오브젝트 스토리지(표준 + 아카이브 등급)로도 같은 구조를 만들 수 있습니다. 월 비용·계약 조건을 비교한 뒤 제안 단계에서 한 곳으로 확정합니다.<br>
        <b>홈페이지 서버</b> — 사진 파일은 저장소에서 직접 내려가므로, 웹 서버는 작은 사양 1대로 충분합니다.<br>
        <b>참고</b> — 이 화면의 금액은 가정 단가로 계산한 설계안이며, 과거 운영 실적이 아닙니다.</p>
      </div>

      <div class="grid2">
        <div class="card">
          <h2>비용 관리 규칙</h2>
          <p class="muted small" style="margin-top:4px">켜고 끄면 오른쪽 계산 결과가 바뀝니다.</p>
          <div style="margin-top:8px">${rules.map(([k, b, d]) => `<label class="toggle"><input type="checkbox" data-rule="${k}" ${s.rules[k] ? 'checked' : ''}><span><b>${b}</b><span>${d}</span></span></label>`).join('')}</div>
        </div>
        <div class="card">
          <h2>월 인프라 비용 계산기</h2>
          <p class="muted small" style="margin-top:4px">홈페이지 구축비(일회)와 별도로 매달 드는 비용입니다.</p>
          <div class="form" style="grid-template-columns:1fr;margin-top:12px" id="calc">
            <div class="field"><label>총 보관량 (TB)</label><div class="range-row"><input type="range" min="10" max="200" step="5" data-c="totalTB" value="${s.calc.totalTB}"><input type="number" data-c="totalTB" value="${s.calc.totalTB}"></div></div>
            <div class="field"><label>최근 1년 안에 찍은 원본 비율 (%)</label><div class="range-row"><input type="range" min="0" max="100" step="5" data-c="recentPct" value="${s.calc.recentPct}"><input type="number" data-c="recentPct" value="${s.calc.recentPct}"></div></div>
            <div class="field"><label>한 달 다운로드량 (TB)</label><div class="range-row"><input type="range" min="0" max="20" step="0.5" data-c="egressTB" value="${s.calc.egressTB}"><input type="number" step="0.5" data-c="egressTB" value="${s.calc.egressTB}"></div></div>
            <details><summary class="small" style="cursor:pointer;color:var(--accent);font-weight:600">단가 가정 바꾸기 (원/TB)</summary>
              <div class="form" style="margin-top:10px">
                <div class="field"><label>표준 저장 / 월</label><input type="number" data-c="priceStd" value="${s.calc.priceStd}"></div>
                <div class="field"><label>저빈도 저장 / 월</label><input type="number" data-c="priceIA" value="${s.calc.priceIA}"></div>
                <div class="field"><label>장기 보관 / 월</label><input type="number" data-c="priceArc" value="${s.calc.priceArc}"></div>
                <div class="field"><label>내려받기 전송</label><input type="number" data-c="priceEgress" value="${s.calc.priceEgress}"></div>
              </div></details>
          </div>
          <div class="calc-out" id="calcOut"></div>
          <p class="small muted" style="margin-top:12px">※ 단가는 계산 예시를 위한 가정값입니다. 실제 금액은 클라우드 업체·환율·약정에 따라 다르며, 제안 단계에서 업체별 견적으로 확정합니다.</p>
        </div>
      </div>

      <div class="card" id="quote">
        <div class="sec-head"><div><h2>견적 요약 — 구축비와 인프라비 분리</h2><p class="muted small">구축비는 한 번만, 인프라비는 쓰는 만큼 매달 클라우드 업체에 냅니다. 인프라비는 위 계산기 값과 연동됩니다.</p></div></div>
        <div class="tbl-wrap"><table class="rt quote" id="quoteTbl"></table></div>
      </div>`;
    function compute() {
      const c = s.calc, R = s.rules;
      const T = +c.totalTB || 0, rec = Math.min(100, Math.max(0, +c.recentPct || 0)) / 100, eg = +c.egressTB || 0;
      const naive = T * c.priceStd + eg * c.priceEgress;
      const copies = R.webCopy ? T * 0.03 : 0;
      const recent = T * rec, old = T * (1 - rec);
      let orig;
      if (!R.toIA && !R.toArchive) orig = T * c.priceStd;
      else if (R.toIA && !R.toArchive) orig = T * c.priceIA;
      else if (!R.toIA && R.toArchive) orig = recent * c.priceStd + old * c.priceArc;
      else orig = recent * c.priceIA + old * c.priceArc;
      const dedupe = R.dedupe ? 0.95 : 1;
      const egress = eg * (R.webCopy ? 0.35 : 1) * c.priceEgress;
      const smart = (orig * dedupe) + copies * c.priceStd + egress;
      return { naive, smart, store: orig * dedupe + copies * c.priceStd, egress, save: naive > 0 ? (1 - smart / naive) * 100 : 0 };
    }
    const BUILD = 3000000;
    function paintQuote(app, r) {
      const T = +s.calc.totalTB || 0;
      $('#quoteTbl', app).innerHTML = `<thead><tr><th>구분</th><th>항목</th><th>지불 방식</th><th class="amt">금액</th></tr></thead><tbody>
        <tr><td data-label="구분"><b>① 구축비</b></td><td data-label="항목">홈페이지·사진 아카이브·키워드 검색·촬영 요청서 취합·저장소 초기 구성</td><td data-label="지불 방식">일회</td><td class="amt" data-label="금액"><b>${won(BUILD)}</b></td></tr>
        <tr><td data-label="구분"><b>② 인프라비</b></td><td data-label="항목">사진 저장 ${T}TB (등급별 보관 + 웹용 사본)</td><td data-label="지불 방식">매월 · 실사용</td><td class="amt" data-label="금액">${won(r.store)}</td></tr>
        <tr class="sub-row"><td data-label=""></td><td data-label="항목">내려받기 전송 ${+s.calc.egressTB || 0}TB/월</td><td data-label="지불 방식">매월 · 실사용</td><td class="amt" data-label="금액">${won(r.egress)}</td></tr>
        </tbody><tfoot>
        <tr><td data-label="">합계</td><td data-label="항목">첫해 총액 = 구축비 + 인프라비 12개월</td><td data-label="월 인프라비">${won(r.smart)} / 월</td><td class="amt" data-label="첫해 총액">${won(BUILD + r.smart * 12)}</td></tr>
        </tfoot>`;
    }
    function paintCalc(app) {
      const r = compute();
      paintQuote(app, r);
      $('#calcOut', app).innerHTML = `
        <div class="box"><div class="small muted">모두 표준 저장소에 둘 때</div><div class="v">${won(r.naive)}</div><div class="small muted">/ 월</div></div>
        <div class="box good"><div class="small" style="color:var(--accent)">비용 관리 규칙 적용 시</div><div class="v" style="color:var(--accent)">${won(r.smart)}</div><div class="small muted">/ 월</div></div>
        <div style="grid-column:1/-1">${r.save > 0 ? `<span class="save-pill">예상 절감 약 ${r.save.toFixed(0)}% · 연 ${won((r.naive - r.smart) * 12)}</span>` : '<span class="muted small">규칙을 켜면 절감 효과가 표시됩니다.</span>'}</div>`;
    }
    return {
      html,
      bind(app) {
        paintCalc(app);
        $$('[data-c]', app).forEach((inp) => (inp.oninput = () => {
          s.calc[inp.dataset.c] = +inp.value;
          $$(`[data-c="${inp.dataset.c}"]`, app).forEach((o) => o !== inp && (o.value = inp.value));
          save(); paintCalc(app);
        }));
        $$('[data-rule]', app).forEach((c) => (c.onchange = () => { s.rules[c.dataset.rule] = c.checked; save(); paintCalc(app); toast('비용 관리 규칙을 저장했습니다'); }));
      },
    };
  }

  route();
})();
