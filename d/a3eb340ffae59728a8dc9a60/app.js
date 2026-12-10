/* 하루동시 — 제안용 정적 프로토타입
 * 해시 라우팅 + localStorage 저장. 서버·AI·결제는 화면 흐름만 재현(시연용)하며
 * 실제 서비스에서 어디가 서버 처리인지 화면 옆 안내에 적어 두었다. */
(function () {
  'use strict';
  const KEY = 'haru-dongsi-demo-v1';
  const TODAY = window.TODAY;
  const view = document.getElementById('view');
  let S = load();
  let cleanups = [];

  /* ───────── 저장 ───────── */
  function fresh() { const s = JSON.parse(JSON.stringify(window.SEED)); s.v = 1; s.draft = null; return s; }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return s; } catch (e) { /* 손상 시 시드로 */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch (e) {
      // 브라우저 저장 공간이 부족하면 녹음 원본부터 덜어 내고 다시 저장
      S.records.forEach(r => ['mom', 'dad'].forEach(w => { if (r.recordings[w]) r.recordings[w].data = null; }));
      try { localStorage.setItem(KEY, JSON.stringify(S)); toast('시연 브라우저 저장 공간이 부족해 녹음 소리 원본은 빼고 저장했어요'); return true; } catch (e2) {
        toast('저장 공간이 부족합니다. 데모 초기화 후 다시 시도해 주세요'); return false;
      }
    }
  }
  function resetUsageIfNewDay() { if (S.usage.date !== TODAY) S.usage = { date: TODAY, count: 0 }; }

  /* ───────── 유틸 ───────── */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => [...(root || document).querySelectorAll(sel)];
  const pad = n => String(n).padStart(2, '0');
  function nowStr() { const d = new Date(); return `${TODAY} ${pad(d.getHours())}:${pad(d.getMinutes())}`; }
  function fmtDate(d) { const [y, m, dd] = d.split('-').map(Number); const dow = '일월화수목금토'[new Date(y, m - 1, dd).getDay()]; return `${m}월 ${dd}일 (${dow})`; }
  function fmtWon(n) { return n.toLocaleString('ko-KR') + '원'; }
  function fmtDur(s) { return `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}`; }
  function token() { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789'; let t = ''; const a = new Uint32Array(12); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.random() * 1e9); a.forEach(v => t += c[v % c.length]); return t; }
  function uid(p) { return p + Date.now().toString(36) + Math.floor(Math.random() * 1e4); }
  const hasBatchim = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
  const callName = n => hasBatchim(n) ? n + '이' : n; // 도윤 → 도윤이, 서아 → 서아
  function ageMonths(birth, date) { const [by, bm] = birth.split('-').map(Number); const [y, m] = date.split('-').map(Number); return Math.max(0, (y - by) * 12 + (m - bm)); }
  function ageLabel(birth, date) { const m = ageMonths(birth, date || TODAY); return m < 36 ? `${m}개월` : `${m}개월 · 만 ${Math.floor(m / 12)}세`; }
  const kidById = id => S.kids.find(k => k.id === id);
  const KID_COLORS = ['#D9779A', '#4F86B5', '#E0A24E'];
  const kidColor = id => KID_COLORS[Math.max(0, S.kids.findIndex(k => k.id === id)) % 3];
  const recById = id => S.records.find(r => r.id === id);
  const sortedRecords = () => [...S.records].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const isPaid = () => S.plan.type === 'annual';
  function remaining() { resetUsageIfNewDay(); return Math.max(0, S.freeLimit - S.usage.count); }
  // 예시 장면 사진: assets/photos/<장면>.jpg (AI 실사 → Magnific 업스케일 → 800px 최적화). 파일이 없으면 일러스트로 대체
  function sceneImg(key) { const k = window.SCENES.some(s => s.key === key) ? key : 'park'; return `<img class="scene-photo" src="assets/photos/${k}.jpg" alt="예시 장면 사진" onerror="this.outerHTML=window.sceneArt('${k}')">`; }
  function photoHTML(r) { return r.photo ? `<img src="${r.photo}" alt="기록 사진">` : sceneImg(r.scene); }
  function poemHTML(t) { return t.split('\n').map(l => l.trim() ? `<span class="ln">${esc(l)}</span>` : '').join('\n'); }

  /* ───────── 아이콘 ───────── */
  const P = {
    home: '<path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    kid: '<circle cx="12" cy="9" r="4"/><path d="M5 20c1-4 4-6 7-6s6 2 7 6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    chev: '<path d="M9 5l7 7-7 7"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    play: '<path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/>',
    share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" fill="currentColor"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    redo: '<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5"/>',
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20 16l-5-5-9 8.5"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .7 3.2 2.5 3.6 5.5"/>',
    list: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
    kakao: '<path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 6l-1 3.6 4.1-2.7c.6.1 1.1.1 1.7.1 5 0 9-3.1 9-7s-4-7-9-7z" fill="currentColor" stroke="none"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 3 2.5 15 0 18M12 3c-2.5 3-2.5 15 0 18"/>'
  };
  const ic = (n, s) => `<svg width="${s || 20}" height="${s || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

  /* ───────── 토스트·모달 ───────── */
  let toastTimer;
  function toast(msg) { const t = $('#toast'); t.innerHTML = ic('check', 16) + `<span>${esc(msg)}</span>`; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }
  function modal(html, mount) { const m = $('#modal'); m.innerHTML = `<div class="modal-box" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; mount && mount(m); }
  function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal' || e.target.closest('[data-close]')) closeModal(); });

  /* ───────── AI 동시 생성 (시연용 규칙 엔진) ─────────
   * 실제 서비스: 앱 → 우리 서버 → 외부 AI API. AI 키는 서버에만 있고 화면 코드에는 없다.
   * 프롬프트·생성 규칙은 발주처가 제공한다. 이 시안은 같은 입력(사진 장면·메모·아이가 한 말·월령)으로
   * 결과가 바뀌는 흐름만 보여 준다. */
  const BANK = {
    snow: { w: /눈|겨울|눈사람/, t: ['하얀 손님', '첫눈 오는 날', '눈송이 친구'], s: ['하얀 눈이 소복소복\n{n} 손등에 내려앉아요', '눈송이가 살금살금\n{n}를 찾아왔어요', '뽀드득 뽀드득\n작은 발자국이 길을 내요'] },
    leaves: { w: /낙엽|단풍|가을|나뭇잎/, t: ['바스락 길', '낙엽 이불', '가을 발자국'], s: ['노란 잎, 빨간 잎\n길 위에 소복이 누웠어요', '바스락 바스락\n{n} 발밑에서 노래해요', '가을바람이 살랑\n{n} 머리를 쓰다듬어요'] },
    bath: { w: /목욕|욕조|물놀이|비눗/, t: ['둥실둥실', '비눗방울 나라', '첨벙첨벙'], s: ['첨벙첨벙\n물방울이 춤을 춰요', '비눗방울 하나\n{n} 코끝에 톡', '따뜻한 물속에\n웃음이 동동 떠다녀요'] },
    book: { w: /책|그림책|동화|읽/, t: ['책장 넘기는 손', '이야기 나라', '잠들기 전 한 장'], s: ['그림책 속 친구들이\n{n}를 기다려요', '한 장 넘기면 숲\n또 한 장 넘기면 바다', '작은 손가락이 사르륵\n이야기 문을 열어요'] },
    kitchen: { w: /밥|먹|숟가락|이유식|간식|죽|과일/, t: ['냠냠 한 숟갈', '맛있는 시간', '작은 숟가락'], s: ['숟가락 꼭 쥐고\n냠, 냠', '입에 한 번\n볼에 한 번', '그릇이 비워질 때마다\n{n} 키가 한 뼘씩 자라요'] },
    rain: { w: /비|웅덩이|장화|우산/, t: ['같이 뛰는 물', '비 오는 날 산책', '토독토독'], s: ['토독토독\n우산 위에 빗방울 노크', '장화가 첨벙\n웅덩이가 깜짝', '{n}가 뛰면\n물방울도 따라 뛰어요'] },
    beach: { w: /바다|모래|파도|해변/, t: ['파도랑 놀아요', '모래성', '바다 술래잡기'], s: ['쏴아 쏴아\n파도가 인사해요', '모래를 토닥토닥\n작은 성을 지어요', '바다는 오늘\n{n}랑 술래잡기를 했대요'] },
    night: { w: /잠|밤|달|별|자기 전/, t: ['달님 안녕', '꿈나라 기차', '별빛 이불'], s: ['깜깜한 창밖에\n동그란 달님이 떴어요', '별들이 하나둘\n{n} 이불 위에 내려와요', '눈을 감으면\n꿈나라 기차가 출발해요'] },
    flower: { w: /꽃|발표|공연|무대|노래/, t: ['꽃처럼 웃는 날', '작은 무대', '노래하는 꽃'], s: ['콩닥콩닥\n작은 가슴이 북을 쳐요', '꽃다발 품에 안고\n얼굴이 발그레', '{n} 목소리가\n꽃잎처럼 퍼져 나가요'] },
    cake: { w: /생일|케이크|촛불|축하/, t: ['촛불 하나', '축하해', '생일 노래'], s: ['케이크 위에 작은 불빛\n하나, 둘, 셋', '후— 하고 불면\n소원이 날아가요', '모두 함께 짝짝짝\n{n} 웃음이 제일 커요'] },
    steps: { w: /걸음|걷|서 있|일어/, t: ['한 걸음 두 걸음', '아장아장', '작은 탐험가'], s: ['아장아장\n한 걸음, 또 한 걸음', '바닥이 출렁출렁\n그래도 {n}는 씩씩해요', '두 팔 벌린 품까지\n작은 여행이 끝났어요'] },
    park: { w: /놀이터|그네|미끄럼|공원|산책/, t: ['그네 타요', '놀이터 바람', '하늘까지 슝'], s: ['앞으로 슝\n뒤로 슝', '바람이 {n}를\n살살 밀어 주어요', '미끄럼틀 위에서\n하늘이 가까워졌어요'] }
  };
  const SAID = ['"{q}"\n{n} 목소리가 반짝 빛났어요', '"{q}"\n그 말이 하루 내내 귓가에 맴돌아요', '"{q}"\n작은 입에서 큰 마음이 나왔어요'];
  const CLOSE = ['오늘 하루가\n{n} 웃음으로 동그래졌어요', '엄마 아빠 마음에\n오늘이 꼭 저장되었어요', '내일도 {n}랑\n이렇게 웃고 싶어요', '오늘의 {n}를\n오래오래 기억할게요'];
  const STORY = {
    '생일': ['그날은 {n}가 한 살 더 자라는 날이었어요.', '케이크 위 촛불이 반짝, 모두의 얼굴도 반짝였지요.'],
    '첫걸음': ['그날 {n}는 처음으로 두 발로 길을 떠났어요.', '한 걸음은 조심조심, 두 걸음은 용기 내어.'],
    '첫 말': ['그날 {n}의 입에서 처음으로 또렷한 말이 나왔어요.', '온 집 안이 그 한마디에 귀를 기울였지요.'],
    '첫 등원': ['그날 {n}는 작은 가방을 메고 새로운 곳으로 갔어요.', '낯선 문 앞에서 숨을 한 번 크게 쉬었지요.'],
    '기타': ['그날은 아주 특별한 일이 일어난 날이었어요.', '{n}는 조금 떨렸지만 끝까지 해냈어요.']
  };
  function hash(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
  function guessScene(memo) { for (const k in BANK) if (BANK[k].w.test(memo)) return k; return null; }
  function generate(input, variant) {
    const kid = kidById(input.kidId); const n = callName(kid.nick);
    const fill = s => s.replace(/\{n\}/g, n).replace(/\{q\}/g, input.said || '');
    const months = ageMonths(kid.birth, TODAY);
    const sk = guessScene(input.memo) || input.scene || 'park';
    const b = BANK[sk] || BANK.park;
    const h = hash(input.memo + sk) + variant * 7;
    if (input.special) {
      const type = STORY[input.specialType] ? input.specialType : '기타';
      const parts = [`옛날 옛날, 아주 가까운 곳에 ${n}라는 아이가 살았어요.`, STORY[type].map(fill).join('\n'), fill(b.s[h % b.s.length]).replace('\n', ' ') + '.'];
      if (input.said) parts.push(`${n}가 말했어요. "${input.said}"`);
      parts.push(['엄마와 아빠는 그 순간을 오래오래 기억하기로 했답니다.', '그날 밤, 집 안에는 따뜻한 웃음이 오래 남았답니다.', '그렇게 오늘은 우리 가족의 특별한 하루가 되었답니다.'][variant % 3]);
      return { kind: '동화', title: `${n}의 ${input.specialType || '특별한'} 이야기`.replace('특별한 이야기', '특별한 날'), poem: parts.join('\n\n') };
    }
    const st = [fill(b.s[h % b.s.length])];
    if (input.said) st.push(fill(SAID[(h + 1) % SAID.length]));
    else if (months >= 24) st.push(fill(b.s[(h + 1) % b.s.length]));
    if (months >= 24 || input.said) st.push(fill(CLOSE[(h + variant) % CLOSE.length]));
    else st.push(fill(CLOSE[(h + variant) % 2]));
    return { kind: '동시', title: b.t[(h + variant) % b.t.length], poem: st.join('\n\n') };
  }
  function logGen(kidId, kind, result, note) {
    const kid = kidById(kidId);
    S.genLogs.unshift({ id: uid('g'), at: nowStr(), user: S.user.name, kidAge: kid ? ageMonths(kid.birth, TODAY) + '개월' : '-', kind, result, ms: result === '한도 초과' ? 0 : 2400 + Math.floor(Math.random() * 1800), note: note || '' });
  }
  function useQuota() { resetUsageIfNewDay(); S.usage.count += 1; }

  /* ───────── 라우터 ───────── */
  function parse() {
    const h = location.hash.slice(1) || '/'; const [p, q] = h.split('?');
    return { parts: p.split('/').filter(Boolean), query: Object.fromEntries(new URLSearchParams(q || '')) };
  }
  function go(hash) { if (location.hash === hash) render(); else location.hash = hash; }
  function firstShareToken() { const r = sortedRecords().find(r => r.share && r.share.active); return r ? r.share.token : 'none'; }

  function renderRoles(sec) {
    const tabs = [['guide', '#/', '시연 안내'], ['app', '#/app', '부모 앱'], ['share', '#/share/' + firstShareToken(), '가족 공유 화면'], ['admin', '#/admin', '관리자']];
    $('#roles').innerHTML = tabs.map(t => `<a href="${t[1]}" class="${t[0] === sec ? 'on' : ''}">${t[2]}</a>`).join('');
  }

  function render() {
    cleanups.forEach(f => { try { f(); } catch (e) { } }); cleanups = [];
    stopPlayer(); closeModal();
    const { parts, query } = parse();
    const sec = parts[0] || 'guide';
    renderRoles(sec === 'app' || sec === 'share' || sec === 'admin' ? sec : 'guide');
    let out;
    if (sec === 'app') out = routeApp(parts.slice(1), query);
    else if (sec === 'share') out = pageShare(parts[1]);
    else if (sec === 'admin') out = pageAdmin(parts[1] || 'members', query);
    else out = pageGuide();
    view.innerHTML = out.html;
    out.mount && out.mount();
    window.scrollTo(0, 0); onScroll();
  }
  window.addEventListener('hashchange', render);
  const onScroll = () => document.documentElement.classList.toggle('scrolled', window.scrollY > 4);
  window.addEventListener('scroll', onScroll, { passive: true });

  function routeApp(p, q) {
    const open = ['login', 'consent'];
    if (!S.user.loggedIn && !open.includes(p[0])) return pageLogin();
    if (S.user.loggedIn && S.kids.length === 0 && p[0] !== 'kids' && !open.includes(p[0]) && p[0] !== 'settings') return pageKidForm(null, true);
    switch (p[0]) {
      case undefined: return pageHome();
      case 'login': return pageLogin();
      case 'consent': return pageConsent();
      case 'kids': return p[1] ? pageKidForm(p[1] === 'new' ? null : p[1]) : pageKids();
      case 'new': return pageNew(q);
      case 'r': { const r = recById(p[1]); if (!r) return pageMissing(); return p[2] === 'record' ? pageRecorder(r, q.who === 'dad' ? 'dad' : 'mom', q.state) : pageDetail(r, q.from); }
      case 'browse': return pageBrowse(q);
      case 'plan': return pagePlan();
      case 'checkout': return pageCheckout();
      case 'paid': return pagePaid(q);
      case 'settings': return pageSettings(q);
      default: return pageMissing();
    }
  }

  /* ───────── 부모 앱 프레임 ───────── */
  const NOTES = {
    home: ['홈', ['오늘 남은 무료 생성 횟수가 항상 보입니다(무료 하루 3회).', '녹음이 빠진 기록을 먼저 보여 줘 "부모 목소리" 완성을 돕습니다.', '위 아이 칩으로 아이별로 바꿔 볼 수 있습니다.']],
    new: ['기록 작성 · AI 동시', ['사진은 올릴 때 기기 안에서 줄이고(압축) 위치정보(EXIF)를 지운 뒤 올립니다.', 'AI는 화면이 아니라 서버에서만 부릅니다. 화면 코드에 AI 키가 없습니다.', '「특별한 순간」을 켜면 짧은 동화 형식으로 만들어집니다.', '무료 하루 생성 횟수를 넘기면 이용권 안내로 이어집니다.']],
    detail: ['기록 상세', ['동시는 직접 고치거나 다시 만들 수 있습니다.', '엄마·아빠 목소리를 각각 1개씩 남기고, 다시 녹음하면 교체됩니다.', '공유 링크는 추측할 수 없는 주소로 만들고, 언제든 해제할 수 있습니다.']],
    record: ['부모 직접 녹음', ['동시를 크게 띄워 읽으며 녹음합니다.', '녹음 → 미리 듣기 → 저장 순서. 저장 전에는 기존 녹음이 지워지지 않습니다.', '실서비스: iOS·안드로이드 공통 녹음 형식(AAC)으로 저장, 전화·알림으로 끊기면 자동으로 멈추고 이어서 다시 녹음하도록 안내합니다.', '이 시안은 브라우저 마이크가 있으면 실제로 녹음되고, 없으면 시연용 녹음으로 진행됩니다.']],
    browse: ['모아보기', ['달력과 타임라인 두 가지로 봅니다.', '아이별, 특별한 순간만 골라 보는 필터가 있습니다.']],
    kids: ['아이 프로필', ['이름·호칭·태어난 년월을 입력합니다.', '계정당 최대 3명까지 등록됩니다.', '월령은 태어난 년월로 자동 계산되어 동시 난이도에 반영됩니다.']],
    plan: ['연간 이용권', ['토스페이먼츠 결제창 흐름을 재현했습니다.', '실서비스: 결제 승인은 서버에서 최종 확인한 뒤에만 이용 권한을 켭니다(화면 조작으로 권한을 얻을 수 없게).']],
    settings: ['설정 · 탈퇴', ['동의는 항목별로, 동의한 시각과 함께 저장됩니다.', '탈퇴하면 사진·글·녹음·공유 링크가 한 번에 삭제됩니다. 관리자 화면의 삭제 이력에 남습니다.']],
    login: ['가입', ['카카오 로그인 → 항목별 동의 → 아이 프로필 등록 순서입니다.', '만 14세 미만 아이 정보는 보호자(법정대리인) 동의를 따로 받습니다.']]
  };
  function appFrame(body, o) {
    o = o || {};
    const head = o.title ? `<div class="app-head">${o.back ? `<a class="back" href="${o.back}" aria-label="뒤로">${ic('back', 22)}</a>` : ''}<h1>${esc(o.title)}</h1>${o.right || ''}</div>` : '';
    const tabs = o.noTabs ? '' : `<nav class="tabbar" aria-label="앱 메뉴">
      <a href="#/app" class="${o.tab === 'home' ? 'on' : ''}">${ic('home', 22)}홈</a>
      <a href="#/app/browse" class="${o.tab === 'browse' ? 'on' : ''}">${ic('cal', 22)}모아보기</a>
      <a href="#/app/new" aria-label="기록하기"><span class="plus">${ic('plus', 24)}</span></a>
      <a href="#/app/kids" class="${o.tab === 'kids' ? 'on' : ''}">${ic('kid', 22)}아이</a>
      <a href="#/app/settings" class="${o.tab === 'settings' ? 'on' : ''}">${ic('gear', 22)}설정</a></nav>`;
    const n = NOTES[o.note];
    const side = n ? `<aside class="side-note"><div class="card"><h3>${ic('spark', 16)} 이 화면에서 볼 것 — ${n[0]}</h3><ul>${n[1].map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
      <div class="card${o.preview ? ' is-preview' : ''}"><h3>${ic('shield', 16)} 지금 시연 상태${o.preview ? ` <span class="badge badge-warn">미리보기</span>` : ''}</h3><dl class="kv"><dt>아이</dt><dd>${S.kids.length}명</dd><dt>기록</dt><dd>${S.records.length}건</dd><dt>이용권</dt><dd>${o.planText || (isPaid() ? `연간 · ~${esc(S.plan.until)}` : `무료 · 오늘 ${remaining()}회 남음`)}</dd></dl>${o.preview ? `<p class="muted" style="font-size:11.5px;margin-top:8px">${esc(o.preview)}</p>` : ''}</div></aside>` : '';
    return `<div class="app-stage"><div class="phone${tabs ? ' has-tabs' : ''}">${head}<div class="phone-body">${body}</div>${tabs}</div>${side}</div>`;
  }

  /* ───────── 로그인 · 동의 ───────── */
  function pageLogin() {
    const body = `<div style="text-align:center;padding:48px 8px 24px">
      <div class="photo" style="aspect-ratio:1;max-width:220px;margin:0 auto;border-radius:50%">${sceneImg('book')}</div>
      <h2 style="font-size:24px;margin-top:24px">하루 한 장, 한두 줄이면<br>동시가 되고 목소리로 남아요</h2>
      <p class="sub" style="margin-top:10px">아이 사진과 짧은 메모를 남기면 나이에 맞는 동시를 만들어 드려요. 엄마·아빠가 직접 읽어 녹음해 두세요.</p>
      <button class="btn btn-kakao btn-lg btn-block" style="margin-top:32px" data-act="kakao">${ic('kakao', 20)} 카카오로 시작하기</button>
      <p class="muted" style="margin-top:12px">시연에서는 실제 카카오 계정에 연결하지 않습니다.</p></div>`;
    return { html: appFrame(body, { noTabs: true, note: 'login' }) };
  }
  function pageConsent() {
    const c = S.user.consents;
    const first = !S.user.loggedIn;
    const body = `<h2 style="font-size:21px;margin:8px 0 4px">${first ? '서비스 이용을 위해<br>동의가 필요해요' : '동의 항목 확인'}</h2>
      <p class="sub">아이 사진과 부모 목소리를 다루기 때문에 항목마다 따로 동의를 받고, 동의한 시각을 함께 저장해요.</p>
      <div class="card mt" style="padding:6px 16px">
        <label class="check" style="border-bottom:1px solid var(--line)"><input type="checkbox" id="cAll"><b>모두 동의하기</b></label>
        ${Object.entries(c).map(([k, v]) => `<label class="check"><input type="checkbox" data-c="${k}" ${v.agreed ? 'checked' : ''}><span class="grow">${v.required ? '<span class="badge badge-primary">필수</span>' : '<span class="badge">선택</span>'} ${esc(v.label)}${k === 'child' ? '<span class="help" style="display:block">만 14세 미만 아동의 정보는 법정대리인 동의가 필요합니다.</span>' : ''}${v.at && !first ? `<span class="help" style="display:block">저장된 상태: ${v.agreed ? '동의' : '미동의'} · ${esc(v.at)}</span>` : ''}</span></label>`).join('')}
      </div>
      <button class="btn btn-primary btn-lg btn-block mt" id="cGo" disabled>${first ? '동의하고 시작하기' : '변경 내용 저장'}</button>`;
    return {
      html: appFrame(body, { title: first ? '' : '동의 항목', back: first ? '' : '#/app/settings', noTabs: first, note: 'login' }),
      mount() {
        const boxes = $$('[data-c]'); const all = $('#cAll'); const btn = $('#cGo');
        const sync = () => { all.checked = boxes.every(b => b.checked); btn.disabled = !boxes.every(b => b.checked || !c[b.dataset.c].required); };
        boxes.forEach(b => b.addEventListener('change', sync));
        all.addEventListener('change', () => { boxes.forEach(b => b.checked = all.checked); sync(); });
        sync();
        btn.addEventListener('click', () => {
          const at = nowStr();
          boxes.forEach(b => { const k = b.dataset.c; if (c[k].agreed !== b.checked || first) c[k] = { ...c[k], agreed: b.checked, at }; });
          if (first) { S.user.loggedIn = true; S.user.withdrawn = false; S.user.joinedAt = TODAY; }
          save(); toast('동의 항목을 항목별로 저장했어요');
          go(first ? '#/app/kids/new' : '#/app/settings');
        });
      }
    };
  }

  /* ───────── 홈 ───────── */
  function kidChips(active, act) {
    return `<div class="chips"><button class="chip ${active === 'all' ? 'on' : ''}" data-act="${act}" data-v="all">전체</button>${S.kids.map(k => `<button class="chip ${active === k.id ? 'on' : ''}" data-act="${act}" data-v="${k.id}">${esc(k.nick)}</button>`).join('')}</div>`;
  }
  function recCard(r, from) {
    const k = kidById(r.kidId);
    const v = r.recordings;
    return `<a class="rec-card" href="#/app/r/${r.id}${from ? '?from=' + from : ''}"><div class="thumb">${photoHTML(r)}</div><div class="grow">
      <div class="row between"><span class="t">${esc(r.title)}</span>${r.special ? `<span style="color:var(--accent)">${ic('star', 16)}</span>` : ''}</div>
      <div class="m">${esc(r.memo)}</div>
      <div class="meta"><span class="badge" style="color:${kidColor(r.kidId)}">${esc(k ? k.nick : '')}</span><span class="badge">${fmtDate(r.date)}</span>
      ${v.mom ? '<span class="badge badge-mom">엄마 목소리</span>' : ''}${v.dad ? '<span class="badge badge-dad">아빠 목소리</span>' : ''}${!v.mom && !v.dad ? '<span class="badge badge-warn">녹음 전</span>' : ''}</div></div></a>`;
  }
  function pageHome() {
    const ak = S.activeKid !== 'all' && !kidById(S.activeKid) ? 'all' : S.activeKid;
    const recs = sortedRecords().filter(r => ak === 'all' || r.kidId === ak);
    const waiting = recs.filter(r => !r.recordings.mom || !r.recordings.dad).slice(0, 3);
    const names = (ak === 'all' ? S.kids : [kidById(ak)]).map(k => callName(k.nick)).join('·');
    const rem = remaining();
    const quota = isPaid() ? `<div class="quota">${ic('shield', 22)}<div class="grow"><b>연간 이용권 사용 중</b><div class="muted">${esc(S.plan.until)}까지 · 동시 생성 제한 없음</div></div></div>`
      : `<a class="quota" href="#/app/plan" style="color:inherit"><div class="grow"><div class="row between"><b style="font-size:14px">오늘 무료 생성 ${rem}회 남음</b><span class="muted">하루 ${S.freeLimit}회</span></div><div class="bar"><i style="width:${(rem / S.freeLimit) * 100}%"></i></div></div><span class="badge badge-accent">이용권 보기</span></a>`;
    const body = `<p class="muted">${fmtDate(TODAY)}</p>
      <div class="hello" style="margin:2px 0 14px">${esc(S.user.name)}님, 오늘 ${esc(names)}의<br>하루는 어땠나요?</div>
      ${kidChips(ak, 'homeKid')}
      <div class="mt">${quota}</div>
      <a class="cta mt" href="#/app/new"><span class="ic">${ic('camera', 24)}</span><span class="grow"><b>오늘 기록 남기기</b><span>사진 1장 + 한두 줄이면 동시가 돼요</span></span>${ic('chev', 20)}</a>
      <div class="sec-t">목소리를 기다리는 동시 <span class="muted">${waiting.length}건</span></div>
      ${waiting.length ? waiting.map(r => `<div class="rec-card" style="align-items:center"><div class="thumb" style="width:56px;height:56px">${photoHTML(r)}</div><div class="grow"><a href="#/app/r/${r.id}?from=home" style="color:inherit"><b style="font-size:14px">${esc(r.title)}</b></a><div class="muted">${!r.recordings.mom && !r.recordings.dad ? '엄마·아빠 녹음 전' : !r.recordings.mom ? '엄마 녹음 전' : '아빠 녹음 전'}</div></div><a class="btn btn-line btn-sm" href="#/app/r/${r.id}/record?who=${!r.recordings.mom ? 'mom' : 'dad'}">${ic('mic', 16)} 녹음</a></div>`).join('')
        : `<div class="empty" style="padding:20px">모든 동시에 엄마·아빠 목소리가 담겼어요</div>`}
      <div class="sec-t">최근 기록 <a href="#/app/browse?view=timeline">전체 보기</a></div>
      ${recs.length ? recs.slice(0, 4).map(r => recCard(r, 'home')).join('') : `<div class="empty"><div class="ei">${ic('image', 26)}</div><b>아직 기록이 없어요</b>오늘의 사진 한 장으로 첫 동시를 만들어 보세요.<div class="mt"><a class="btn btn-primary btn-sm" href="#/app/new">첫 기록 남기기</a></div></div>`}`;
    return { html: appFrame(body, { tab: 'home', note: 'home' }) };
  }

  /* ───────── 기록 작성 + AI 생성 ───────── */
  function newDraft() { return { kidId: S.activeKid !== 'all' && kidById(S.activeKid) ? S.activeKid : S.kids[0].id, scene: null, photo: null, photoInfo: null, memo: '', said: '', special: false, specialType: '첫걸음', stage: 'input', gens: 0, title: '', poem: '', kind: '동시' }; }
  function pageNew(q) {
    if (!S.draft || !kidById(S.draft.kidId)) { S.draft = newDraft(); save(); }
    let d = S.draft;
    const pv = (q && q.preview) || '';
    // ?preview=result — 「AI 동시 만들기」 직후 결과 화면을 바로 연다. 쓰던 초안이 없을 때만 예시 입력을 채운다(횟수는 쓰지 않음)
    if (pv === 'result' && d.stage !== 'result' && !d.memo.trim()) {
      Object.assign(d, sampleDraft(d.kidId)); Object.assign(d, generate(d, 0)); d.stage = 'result'; d.gens = 1; save();
    }
    // ?preview=generating — 생성 중 화면(저장하지 않는 미리보기)
    if (pv === 'generating') d = Object.assign({}, d, d.memo.trim() ? {} : sampleDraft(d.kidId), { stage: 'input' });
    // ?preview=limit — 무료 한도를 다 쓴 날의 화면을 바로 보여 준다(저장된 횟수는 건드리지 않음)
    const preview = pv === 'limit' && !isPaid();
    if (d.stage === 'result' && !preview && pv !== 'generating') return pageNewResult(d);
    const rem = preview ? 0 : remaining();
    const blocked = !isPaid() && rem === 0;
    const hasPhoto = d.photo || d.scene;
    const limitCard = blocked ? `<div class="card" style="box-shadow:none;border-color:#F0D9A8;background:var(--warn-50);margin-bottom:16px">
        <div class="row" style="align-items:flex-start;gap:12px"><span style="color:var(--warn)">${ic('alert', 22)}</span><div class="grow">
          <b style="font-size:15.5px">오늘 무료 생성 ${S.freeLimit}회를 모두 썼어요</b>
          <p class="sub mt-s" style="color:#7A5410">내일 0시에 다시 ${S.freeLimit}회가 채워져요. 연간 이용권이면 지금 바로 이어서 만들 수 있어요.</p>
          <div class="quota mt-s" style="background:var(--surface)"><div class="grow"><div class="row between"><b style="font-size:13.5px">오늘 ${S.freeLimit}/${S.freeLimit}회 사용</b><span class="muted">남은 횟수 0회</span></div><div class="bar"><i style="width:100%;background:var(--warn)"></i></div></div></div>
          <div class="btn-row mt-s"><a class="btn btn-accent btn-sm" href="#/app/plan">연간 이용권 보기</a><a class="btn btn-ghost btn-sm" href="#/app">내일 만들기</a></div>
          ${preview ? '<p class="muted mt-s" style="font-size:11.5px">시연 미리보기 — 실제 남은 횟수는 바뀌지 않았어요.</p>' : ''}</div></div></div>` : '';
    const body = `${limitCard}
      <div class="field"><div class="label">누구의 기록인가요?</div>
        <div class="chips">${S.kids.map(k => `<button class="chip ${d.kidId === k.id ? 'on' : ''}" data-act="dKid" data-v="${k.id}">${esc(k.nick)} · ${ageLabel(k.birth).split(' ·')[0]}</button>`).join('')}</div></div>
      <div class="field"><div class="label">사진 1장 <span class="opt">갤러리 또는 촬영</span></div>
        ${hasPhoto ? `<div class="photo">${d.photo ? `<img src="${d.photo}" alt="선택한 사진">` : sceneImg(d.scene)}<span class="lock">${ic('lock', 12)} 비공개 저장</span></div>
          ${d.photoInfo ? `<div class="privacy-line">${ic('shield', 15)} ${esc(d.photoInfo)}</div>` : `<div class="privacy-line">${ic('shield', 15)} 예시 장면 · 실제 사진은 올릴 때 압축하고 위치정보를 지워요</div>`}
          <button class="btn btn-ghost btn-sm mt-s" data-act="dPhotoClear">사진 바꾸기</button>`
        : `<div class="pick"><div class="btn-row"><label class="btn btn-line">${ic('image', 18)} 갤러리<input type="file" accept="image/*" id="fGal" hidden></label><label class="btn btn-line">${ic('camera', 18)} 촬영<input type="file" accept="image/*" capture="environment" id="fCam" hidden></label></div>
          <p class="muted" style="margin:14px 0 8px">또는 시연용 예시 장면 고르기</p>
          <div class="scene-grid">${window.SCENES.map(s => `<button type="button" data-act="dScene" data-v="${s.key}" aria-label="${s.label}" title="${s.label}">${sceneImg(s.key)}</button>`).join('')}</div></div>`}
      </div>
      <label class="field"><div class="label">한두 줄 메모 <span class="opt"><span id="mCnt">${d.memo.length}</span>/80</span></div>
        <textarea class="textarea" id="dMemo" maxlength="80" placeholder="예) 장화 신고 웅덩이마다 점프">${esc(d.memo)}</textarea></label>
      <label class="field"><div class="label">아이가 한 말 <span class="opt">선택</span></div>
        <input class="input" id="dSaid" maxlength="40" placeholder="예) 물이 나랑 같이 뛰어!" value="${esc(d.said)}"></label>
      <div class="field card" style="padding:14px 16px;box-shadow:none">
        <div class="row between"><div><b>${ic('star', 16)} 특별한 순간</b><div class="muted">생일·첫걸음 같은 날은 짧은 동화로 만들어요</div></div>
        <label class="switch"><input type="checkbox" id="dSpecial" ${d.special ? 'checked' : ''}><span></span></label></div>
        ${d.special ? `<div class="chips mt-s">${['생일', '첫걸음', '첫 말', '첫 등원', '기타'].map(t => `<button class="chip ${d.specialType === t ? 'on' : ''}" data-act="dType" data-v="${t}">${t}</button>`).join('')}</div>` : ''}
      </div>
      ${blocked ? `<div class="notice mt">${ic('alert', 18)}<span>오늘 무료 생성을 모두 써서 지금은 만들 수 없어요. 적어 둔 내용은 그대로 남아요.</span></div>` : ''}
      <button class="btn btn-primary btn-lg btn-block mt" id="dGo" ${blocked ? 'disabled' : ''}>${ic('spark', 18)} AI 동시 만들기</button>
      <p class="muted" style="text-align:center;margin-top:8px">${isPaid() ? '연간 이용권 · 생성 제한 없음' : `무료 · 오늘 ${rem}회 남음`}</p>
      <p id="dErr" class="err" style="text-align:center"></p>`;
    return {
      html: appFrame(body, preview
        ? { title: '오늘 기록', back: '#/app', tab: 'new', note: 'new', planText: `무료 · 오늘 ${S.freeLimit}/${S.freeLimit}회 사용 · 0회 남음`, preview: '한도를 다 쓴 날의 화면입니다. 실제 남은 횟수는 바뀌지 않았어요.' }
        : { title: '오늘 기록', back: '#/app', tab: 'new', note: 'new' }),
      mount() {
        if (pv === 'generating') { showGenerating(d, true); return; }
        const memo = $('#dMemo'), said = $('#dSaid');
        memo.addEventListener('input', () => { d.memo = memo.value; $('#mCnt').textContent = memo.value.length; save(); });
        said.addEventListener('input', () => { d.said = said.value; save(); });
        $('#dSpecial').addEventListener('change', e => { d.special = e.target.checked; save(); render(); });
        ['#fGal', '#fCam'].forEach(s => { const f = $(s); f && f.addEventListener('change', () => f.files[0] && compressPhoto(f.files[0])); });
        $('#dGo').addEventListener('click', () => {
          if (!(d.photo || d.scene)) return $('#dErr').textContent = '사진을 1장 골라 주세요.';
          if (!d.memo.trim()) return $('#dErr').textContent = '한두 줄 메모를 적어 주세요.';
          runGenerate(false);
        });
      }
    };
  }
  function compressPhoto(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 900; const s = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        // 캔버스로 다시 그리면 위치정보(EXIF) 같은 메타데이터는 따라오지 않는다
        const url = c.toDataURL('image/jpeg', 0.72);
        const outKB = Math.round(url.length * 0.75 / 1024); const inKB = Math.round(file.size / 1024);
        S.draft.photo = url; S.draft.scene = guessScene(S.draft.memo) || 'park';
        S.draft.photoInfo = `압축 ${inKB >= 1024 ? (inKB / 1024).toFixed(1) + 'MB' : inKB + 'KB'} → ${outKB}KB · ${c.width}×${c.height} · 위치정보 제거됨 · 비공개 저장`;
        save(); toast('사진을 압축하고 위치정보를 지웠어요'); render();
      };
      img.onerror = () => toast('이 사진 형식은 읽을 수 없어요. 다른 사진을 골라 주세요');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }
  // 시연용 예시 입력 (부모가 실제로 쓸 법한 한 줄)
  function sampleDraft(kidId) {
    const k = kidById(kidId) || S.kids[0];
    return { kidId: k.id, scene: 'snow', photo: null, photoInfo: null, memo: '첫눈 오는 날, 장갑 끼고 베란다에서 눈송이를 받아 봄', said: '눈이 손에서 숨었어!', special: false, specialType: '첫걸음' };
  }
  // 생성 중 화면. previewOnly 면 결과를 저장하지 않고 단계만 보여 준다.
  function showGenerating(src, previewOnly) {
    const k = kidById(src.kidId) || S.kids[0];
    modal(`<div style="text-align:center;padding:10px 0"><div class="spinner"></div><h3 style="margin-top:18px">${src.special ? '짧은 동화' : '동시'}를 짓고 있어요</h3>
      <p class="muted">보통 3~5초 걸려요 · ${esc(k.nick)} ${esc(ageLabel(k.birth).split(' ·')[0])} 기준</p>
      <ul class="gen-steps"><li id="gs1">${ic('check', 16)} 사진 비공개 저장 (위치정보 제거)</li><li id="gs2">${ic('check', 16)} 서버에서 AI 호출 (키는 서버에만)</li><li id="gs3">${ic('check', 16)} ${esc(k.nick)} 월령에 맞게 다듬기</li></ul>
      ${previewOnly ? `<p class="muted mt-s" style="font-size:11.5px">시연 미리보기 — 생성 횟수를 쓰지 않아요.</p><a class="btn btn-primary btn-sm mt-s" href="#/app/new?preview=result">결과 화면 보기 ${ic('chev', 14)}</a>` : ''}</div>`);
    // 미리보기는 2단계까지만 진행된 상태로 멈춰 '생성 중'을 보여 준다
    (previewOnly ? [1, 2] : [1, 2, 3]).forEach(i => setTimeout(() => { const el = $('#gs' + i); el && el.classList.add('done'); }, i * 420));
  }
  function runGenerate(isRe, targetRec) {
    const src = targetRec || S.draft;
    if (!isPaid() && remaining() === 0) {
      logGen(src.kidId, src.special ? '동화' : '동시', '한도 초과', `무료 하루 ${S.freeLimit}회 도달`); save();
      modal(`<h3>오늘 무료 생성을 모두 썼어요</h3><p class="sub">무료로는 하루 ${S.freeLimit}회까지 만들 수 있어요. 연간 이용권이면 제한 없이 만들 수 있어요.</p>
        <div class="btn-row mt"><button class="btn btn-ghost" data-close>닫기</button><a class="btn btn-accent" href="#/app/plan">이용권 보기</a></div>`);
      return;
    }
    showGenerating(src, false);
    setTimeout(() => {
      useQuota();
      if (targetRec) {
        targetRec._v = (targetRec._v || 0) + 1;
        const g = generate(targetRec, targetRec._v);
        Object.assign(targetRec, g);
        logGen(targetRec.kidId, g.kind, '다시 만들기', '기록 상세에서 다시 만들기');
        save(); closeModal(); render(); toast('새로 만든 동시로 바꿨어요');
      } else {
        const d = S.draft; d.gens += 1;
        const g = generate(d, d.gens - 1);
        Object.assign(d, g); d.stage = 'result';
        logGen(d.kidId, g.kind, isRe ? '다시 만들기' : '성공', d.special ? '특별한 순간: ' + d.specialType : (isRe ? d.gens + '번째 생성' : ''));
        save(); closeModal(); render();
      }
    }, 1500);
  }
  function pageNewResult(d) {
    const kid = kidById(d.kidId);
    const body = `<div class="photo" style="aspect-ratio:16/10">${d.photo ? `<img src="${d.photo}" alt="">` : sceneImg(d.scene)}</div>
      <div class="row mt-s wrap"><span class="badge" style="color:${kidColor(d.kidId)}">${esc(kid.nick)} · ${ageLabel(kid.birth)}</span><span class="badge badge-ai">${ic('spark', 12)} AI가 만든 ${d.kind}</span>${d.special ? `<span class="badge badge-accent">${ic('star', 12)} ${esc(d.specialType)}</span>` : ''}</div>
      <div class="poem-card mt">
        <label class="label" for="rTitle">제목</label><input class="input" id="rTitle" value="${esc(d.title)}" maxlength="30">
        <label class="label mt" for="rPoem">본문 <span class="opt">마음에 안 드는 부분은 직접 고쳐 주세요</span></label>
        <textarea class="textarea poem" id="rPoem" rows="${Math.min(14, d.poem.split('\n').length + 2)}" style="font-size:15.5px;line-height:1.8">${esc(d.poem)}</textarea>
        <div class="ai-note">${ic('spark', 14)} 이 글은 AI로 생성되었습니다. 저장하면 화면에 'AI 생성' 표시가 함께 남아요.</div>
      </div>
      <div class="btn-row mt"><button class="btn btn-line" id="rRe">${ic('redo', 18)} 다시 만들기</button><button class="btn btn-primary" id="rSave">${ic('check', 18)} 저장하기</button></div>
      <p class="muted" style="text-align:center;margin-top:8px">${isPaid() ? '연간 이용권 · 생성 제한 없음' : `다시 만들기도 1회로 세요 · 오늘 ${remaining()}회 남음`}</p>
      <button class="btn btn-ghost btn-sm btn-block mt" id="rBack">입력 내용 고치기</button>`;
    return {
      html: appFrame(body, { title: '동시가 만들어졌어요', back: '#/app', tab: 'new', note: 'new' }),
      mount() {
        const t = $('#rTitle'), p = $('#rPoem');
        t.addEventListener('input', () => { d.title = t.value; save(); });
        p.addEventListener('input', () => { d.poem = p.value; save(); });
        $('#rRe').addEventListener('click', () => runGenerate(true));
        $('#rBack').addEventListener('click', () => { d.stage = 'input'; save(); render(); });
        $('#rSave').addEventListener('click', () => {
          if (!d.title.trim() || !d.poem.trim()) return toast('제목과 본문을 채워 주세요');
          const r = { id: uid('r'), kidId: d.kidId, date: TODAY, scene: d.scene || 'park', photo: d.photo, memo: d.memo.trim(), said: d.said.trim(), special: d.special, specialType: d.special ? d.specialType : '', kind: d.kind, title: d.title.trim(), poem: d.poem.trim(), recordings: { mom: null, dad: null }, share: null };
          S.records.unshift(r); S.draft = null;
          if (save()) { toast('기록을 저장했어요. 이제 목소리를 남겨 보세요'); go('#/app/r/' + r.id); }
        });
      }
    };
  }

  /* ───────── 기록 상세 ───────── */
  function voiceRow(r, who) {
    const v = r.recordings[who]; const label = who === 'mom' ? '엄마' : '아빠';
    if (!v) return `<div class="voice ${who} empty"><span class="who">${label}</span><div class="grow"><b>${label} 목소리</b><div class="muted">아직 녹음하지 않았어요</div></div><a class="btn btn-primary btn-sm" href="#/app/r/${r.id}/record?who=${who}">${ic('mic', 16)} 녹음하기</a></div>`;
    return `<div class="voice ${who}"><button class="play" data-act="play" data-rec="${r.id}" data-who="${who}" data-key="${r.id}-${who}" aria-label="${label} 녹음 재생">${ic('play', 18)}</button><div class="grow"><div class="row between"><b>${label} 목소리</b><span class="muted">${fmtDur(v.dur)}</span></div><div class="prog"><i data-prog="${r.id}-${who}"></i></div><div class="muted" style="font-size:11.5px;margin-top:4px">${esc(v.at)} 녹음${v.data ? '' : ' · 시연용 녹음'}</div></div>
      <a class="icon-btn" href="#/app/r/${r.id}/record?who=${who}" title="다시 녹음" aria-label="${label} 다시 녹음">${ic('redo', 16)}</a></div>`;
  }
  function pageDetail(r, from) {
    // 출발한 탭을 유지한다. 출발지를 모르면(안내 링크 등) 어느 탭도 켜지 않는다.
    const origin = from === 'home' || from === 'browse' ? from : '';
    const k = kidById(r.kidId);
    const sh = r.share;
    const body = `<div class="photo">${photoHTML(r)}<span class="lock">${ic('lock', 12)} 비공개 저장</span></div>
      <div class="row mt-s wrap"><span class="badge" style="color:${kidColor(r.kidId)}">${esc(k.nick)} · ${ageLabel(k.birth, r.date)}</span><span class="badge">${fmtDate(r.date)}</span>${r.special ? `<span class="badge badge-accent">${ic('star', 12)} ${esc(r.specialType)}</span>` : ''}</div>
      <p class="mt-s" style="font-size:14.5px">${esc(r.memo)}</p>
      ${r.said ? `<div class="said mt-s">아이가 한 말 · "${esc(r.said)}"</div>` : ''}
      <div class="poem-card mt" id="poemBox">
        <div class="row between"><div class="poem-title">${esc(r.title)}</div><span class="badge badge-ai">${ic('spark', 12)} AI ${esc(r.kind)}</span></div>
        <div class="poem" id="poemText">${poemHTML(r.poem)}</div>
        <div class="ai-note">${ic('spark', 14)} AI로 생성한 뒤 부모가 확인한 글입니다.</div>
        <div class="btn-row mt"><button class="btn btn-ghost btn-sm" data-act="editPoem">${ic('edit', 15)} 직접 고치기</button><button class="btn btn-ghost btn-sm" data-act="regen" data-v="${r.id}">${ic('redo', 15)} 다시 만들기</button></div>
      </div>
      <div class="sec-t">부모 목소리 <span class="muted">엄마·아빠 각 1개</span></div>
      ${voiceRow(r, 'mom')}${voiceRow(r, 'dad')}
      <div class="sec-t">가족에게 공유</div>
      <div class="card" style="padding:16px;box-shadow:none">
        <div class="row between"><div><b>공유 링크</b><div class="muted">${sh && sh.active ? '켜짐 · 링크를 받은 사람은 앱 없이 볼 수 있어요' : sh ? '해제됨 · 예전 링크로는 더 이상 열리지 않아요' : '아직 만들지 않았어요'}</div></div>
        <label class="switch"><input type="checkbox" id="shareT" ${sh && sh.active ? 'checked' : ''}><span></span></label></div>
        ${sh && sh.active ? `<div class="linkbox mt-s">${ic('link', 15)} 하루동시 공유 주소 /s/${esc(sh.token)}</div>
          <div class="btn-row mt-s"><button class="btn btn-kakao btn-sm" data-act="kakaoShare" data-v="${r.id}">${ic('kakao', 16)} 카카오톡 공유</button><a class="btn btn-line btn-sm" href="#/share/${sh.token}">${ic('globe', 16)} 공유 화면 열기</a></div>` : ''}
      </div>
      <button class="btn btn-danger-line btn-block mt" data-act="delRec" data-v="${r.id}">${ic('trash', 16)} 이 기록 삭제</button>`;
    return {
      html: appFrame(body, { title: r.title, back: origin === 'browse' ? '#/app/browse' : '#/app', tab: origin, note: 'detail' }),
      mount() {
        $('#shareT').addEventListener('change', e => {
          if (e.target.checked) { r.share = { token: token(), active: true, at: nowStr() }; toast('추측할 수 없는 새 공유 링크를 만들었어요'); }
          else { r.share.active = false; toast('공유 링크를 해제했어요'); }
          save(); render();
        });
      }
    };
  }

  /* ───────── 재생기 ───────── */
  let player = null; let simNotified = false;
  function stopPlayer() {
    if (!player) return;
    clearInterval(player.iv); if (player.audio) player.audio.pause();
    if (player.btn && player.btn.isConnected) player.btn.innerHTML = ic('play', 18);
    if (player.prog) player.prog.style.width = '0%';
    $$('.ln.hl').forEach(e => e.classList.remove('hl'));
    player = null;
  }
  function playVoice(btn, v, poemSel) {
    const key = btn.dataset.key;
    if (player && player.key === key) return stopPlayer();
    stopPlayer();
    const prog = $(`[data-prog="${key}"]`); const lines = $$((poemSel || '#poemText') + ' .ln');
    let audio = null;
    if (v.data) { audio = new Audio(v.data); audio.play().catch(() => { }); }
    else if (!simNotified) { simNotified = true; toast('시연용 녹음이라 소리 없이 읽는 위치만 따라가요'); }
    const start = Date.now(); const dur = v.dur * 1000;
    btn.innerHTML = ic('pause', 18);
    player = { key, btn, prog, audio };
    player.iv = setInterval(() => {
      const p = audio ? (audio.currentTime * 1000) / dur : (Date.now() - start) / dur;
      if (p >= 1 || (audio && audio.ended)) return stopPlayer();
      if (prog) prog.style.width = Math.min(100, p * 100) + '%';
      const idx = Math.floor(p * lines.length); lines.forEach((l, i) => l.classList.toggle('hl', i === idx));
    }, 100);
  }

  /* ───────── 녹음 화면 ───────── */
  function pageRecorder(r, who, demo) {
    const label = who === 'mom' ? '엄마' : '아빠'; const had = !!r.recordings[who];
    demo = ['rec', 'preview', 'perm', 'interrupted'].includes(demo) ? demo : '';
    const steps = [['준비', !demo || demo === 'perm'], ['녹음 중', demo === 'rec'], ['미리 듣기', demo === 'preview' || demo === 'interrupted'], ['저장', false]];
    const body = `<div class="seg" style="margin-bottom:10px"><a class="${who === 'mom' ? 'on' : ''}" href="#/app/r/${r.id}/record?who=mom">엄마 녹음</a><a class="${who === 'dad' ? 'on' : ''}" href="#/app/r/${r.id}/record?who=dad">아빠 녹음</a></div>
      <ol class="rec-steps" id="recSteps">${steps.map((s, i) => `<li class="${s[1] ? 'on' : ''}" data-step="${i}"><span>${i + 1}</span>${s[0]}</li>`).join('')}</ol>
      ${demo === 'perm' ? `<div class="perm-sheet" role="dialog" aria-label="마이크 권한 요청"><div class="perm-ic">${ic('mic', 26)}</div><b>엄마·아빠 목소리를 녹음하려면<br>마이크 사용을 허용해 주세요</b>
        <p class="sub mt-s">녹음은 이 기록에만 비공개로 저장되고, 공유를 켠 가족만 들을 수 있어요. 휴대폰이 한 번 더 묻는 창에서 「허용」을 눌러 주세요.</p>
        <div class="btn-row mt"><a class="btn btn-ghost" href="#/app/r/${r.id}">나중에</a><a class="btn btn-primary" href="#/app/r/${r.id}/record?who=${who}">계속하기</a></div>
        <p class="muted mt-s" style="font-size:11.5px">거절했다면: 휴대폰 설정 → 하루동시 → 마이크를 켜면 바로 이어서 녹음할 수 있어요.</p></div>` : ''}
      ${had ? `<div class="notice" style="margin-bottom:12px">${ic('alert', 18)}<span>이미 ${label} 녹음이 있어요. 새로 저장하면 기존 녹음과 <b>교체</b>돼요. 저장하기 전까지는 기존 녹음이 그대로 남아요.</span></div>` : ''}
      <div class="rec-stage"><div class="poem-title">${esc(r.title)}</div><div class="poem" id="recPoem">${poemHTML(r.poem)}</div></div>
      <div style="text-align:center;margin-top:18px">
        <div class="wave" id="wave">${'<i></i>'.repeat(32)}</div>
        <div class="timer" id="timer">0:00</div>
        <div class="muted" id="recState">버튼을 누르고 천천히 읽어 주세요 (최대 1분 30초)</div>
        <div style="margin:18px 0 8px"><button class="rec-btn" id="recBtn" aria-label="녹음 시작">${ic('mic', 30)}</button></div>
        <div id="recAfter" hidden><div class="voice ${who}" style="text-align:left"><button class="play" id="pvBtn" data-key="preview" aria-label="미리 듣기">${ic('play', 18)}</button><div class="grow"><b>미리 듣기</b><div class="prog"><i data-prog="preview"></i></div></div></div>
          <div class="btn-row mt"><button class="btn btn-line" id="reRec">${ic('redo', 16)} 다시 녹음</button><button class="btn btn-primary" id="saveRec">${ic('check', 16)} ${had ? '교체해서 저장' : '저장하기'}</button></div></div>
        <p class="mode-note" id="modeNote"></p>
      </div>
      <div class="rec-safe mt"><b>${ic('shield', 15)} 녹음이 끊기지 않게</b><ul>
        <li>처음 한 번만 마이크 권한을 물어요. 거절하면 설정으로 바로 안내해요.</li>
        <li>전화·알람이 오거나 화면이 꺼지면 자동으로 멈추고, 거기까지 저장하거나 다시 녹음할 수 있어요.</li>
        <li>아이폰·안드로이드 모두에서 재생되는 같은 형식으로 저장해요.</li></ul></div>`;
    return {
      html: appFrame(body, { title: `${label} 목소리 녹음`, back: '#/app/r/' + r.id, noTabs: true, note: 'record' }),
      mount() { mountRecorder(r, who, demo); }
    };
  }
  function mountRecorder(r, who, demo) {
    const btn = $('#recBtn'), timer = $('#timer'), stateEl = $('#recState'), bars = $$('#wave i'), wave = $('#wave');
    let state = 'idle', t0 = 0, dur = 0, iv = null, mr = null, chunks = [], stream = null, data = null, ctx = null, analyser = null, sim = false;
    const MAX = 90;
    const setStep = n => $$('#recSteps li').forEach(li => li.classList.toggle('on', Number(li.dataset.step) === n));
    function tick() {
      dur = (Date.now() - t0) / 1000; timer.textContent = fmtDur(Math.floor(dur));
      if (analyser) { const a = new Uint8Array(analyser.frequencyBinCount); analyser.getByteFrequencyData(a); bars.forEach((b, i) => b.style.height = (6 + (a[i * 2] || 0) / 255 * 50) + 'px'); }
      else bars.forEach(b => b.style.height = (8 + Math.random() * 42) + 'px');
      if (dur >= MAX) stop();
    }
    async function start() {
      stopPlayer(); data = null; chunks = []; sim = false;
      try {
        if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('nomedia');
        stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        mr = new MediaRecorder(stream);
        mr.ondataavailable = e => e.data.size && chunks.push(e.data);
        mr.onstop = () => { const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' }); const fr = new FileReader(); fr.onload = () => { data = fr.result; }; fr.readAsDataURL(blob); };
        mr.start();
        try { ctx = new (window.AudioContext || window.webkitAudioContext)(); analyser = ctx.createAnalyser(); analyser.fftSize = 128; ctx.createMediaStreamSource(stream).connect(analyser); } catch (e) { analyser = null; }
        $('#modeNote').textContent = '이 브라우저의 마이크로 실제 녹음 중입니다.';
      } catch (e) {
        sim = true;
        $('#modeNote').textContent = '마이크를 쓸 수 없는 환경이라 시연용 녹음으로 진행합니다. (실서비스에서는 처음 한 번 마이크 권한을 묻고, 거절하면 설정으로 안내합니다)';
      }
      state = 'rec'; t0 = Date.now(); wave.classList.add('live'); setStep(1);
      btn.classList.add('stop'); btn.innerHTML = ic('stop', 28); btn.setAttribute('aria-label', '녹음 멈추기');
      stateEl.textContent = '녹음 중… 다 읽으면 멈춤을 눌러 주세요';
      $('#recAfter').hidden = true;
      iv = setInterval(tick, 80);
    }
    function stop(reason) {
      if (state !== 'rec') return;
      clearInterval(iv); state = 'done'; wave.classList.remove('live');
      if (mr && mr.state !== 'inactive') mr.stop();
      if (stream) stream.getTracks().forEach(t => t.stop());
      if (ctx) ctx.close().catch(() => { });
      dur = Math.max(1, Math.round(dur));
      bars.forEach(b => b.style.height = '6px');
      btn.classList.remove('stop'); btn.innerHTML = ic('mic', 30); btn.setAttribute('aria-label', '녹음 시작');
      stateEl.textContent = reason || `${fmtDur(dur)} 녹음했어요. 미리 들어 보고 저장해 주세요`;
      stateEl.classList.toggle('warn-text', !!reason);
      $('#recAfter').hidden = false; setStep(2);
    }
    btn.addEventListener('click', () => state === 'rec' ? stop() : start());
    $('#reRec').addEventListener('click', () => { stopPlayer(); start(); });
    $('#pvBtn').addEventListener('click', e => playVoice(e.currentTarget, { dur, data }, '#recPoem'));
    $('#saveRec').addEventListener('click', () => {
      stopPlayer();
      r.recordings[who] = { at: nowStr(), dur, data: sim ? null : data };
      if (save()) { toast(`${who === 'mom' ? '엄마' : '아빠'} 목소리를 저장했어요`); go('#/app/r/' + r.id); }
    });
    // 전화·알림 등으로 화면이 가려지면 녹음을 안전하게 멈춘다
    const onHide = () => { if (document.hidden && state === 'rec') stop('화면이 가려져 녹음을 안전하게 멈췄어요. 여기까지 저장하거나 다시 녹음할 수 있어요'); };
    document.addEventListener('visibilitychange', onHide);
    cleanups.push(() => { document.removeEventListener('visibilitychange', onHide); clearInterval(iv); if (stream) stream.getTracks().forEach(t => t.stop()); if (ctx) ctx.close().catch(() => { }); });

    // 상태 미리보기(?state=rec|preview|interrupted) — 마이크를 켜지 않고 각 단계 화면을 바로 보여 준다
    const demoNote = '시연 미리보기 화면이에요. 가운데 버튼을 누르면 이 브라우저 마이크로 실제 녹음해 볼 수 있어요.';
    if (demo === 'rec') {
      sim = true; state = 'rec'; t0 = Date.now() - 17000; wave.classList.add('live'); setStep(1);
      btn.classList.add('stop'); btn.innerHTML = ic('stop', 28); btn.setAttribute('aria-label', '녹음 멈추기');
      stateEl.textContent = '녹음 중… 다 읽으면 멈춤을 눌러 주세요';
      const lines = $$('#recPoem .ln'); if (lines[2]) lines[2].classList.add('hl');
      $('#modeNote').textContent = '시연용 녹음 진행 화면이에요 (마이크는 켜지 않았어요).';
      tick(); iv = setInterval(tick, 80);
    } else if (demo === 'preview' || demo === 'interrupted') {
      sim = true; state = 'rec'; dur = demo === 'preview' ? 24 : 11;
      t0 = Date.now() - dur * 1000;
      stop(demo === 'interrupted' ? '전화가 와서 녹음을 안전하게 멈췄어요. 0:11까지 저장하거나 처음부터 다시 녹음할 수 있어요' : '');
      timer.textContent = fmtDur(dur);
      $('#modeNote').textContent = demoNote;
    }
  }

  /* ───────── 모아보기 (달력·타임라인) ───────── */
  function pageBrowse(q) {
    const viewMode = q.view === 'timeline' ? 'timeline' : 'calendar';
    const kid = q.kid && kidById(q.kid) ? q.kid : 'all';
    const special = q.special === '1';
    const month = /^\d{4}-\d{2}$/.test(q.m || '') ? q.m : TODAY.slice(0, 7);
    const qs = o => { const x = Object.assign({ view: viewMode, kid, special: special ? '1' : '', m: month }, o); return '#/app/browse?' + Object.entries(x).filter(([, v]) => v && v !== 'all').map(([k, v]) => k + '=' + v).join('&'); };
    const list = sortedRecords().filter(r => (kid === 'all' || r.kidId === kid) && (!special || r.special));
    const filters = `<div class="seg"><a class="${viewMode === 'calendar' ? 'on' : ''}" href="${qs({ view: 'calendar' })}">달력</a><a class="${viewMode === 'timeline' ? 'on' : ''}" href="${qs({ view: 'timeline' })}">타임라인</a></div>
      <div class="chips mt">${[['all', '전체 아이']].concat(S.kids.map(k => [k.id, k.nick])).map(([id, n]) => `<a class="chip ${kid === id ? 'on' : ''}" href="${qs({ kid: id })}">${esc(n)}</a>`).join('')}
      <a class="chip ${special ? 'on' : ''}" href="${qs({ special: special ? '' : '1' })}">${ic('star', 13)} 특별한 순간만</a></div>`;
    let main = '';
    if (viewMode === 'calendar') {
      const [y, m] = month.split('-').map(Number);
      const first = new Date(y, m - 1, 1).getDay(); const days = new Date(y, m, 0).getDate();
      const prev = m === 1 ? `${y - 1}-12` : `${y}-${pad(m - 1)}`; const next = m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;
      const inMonth = list.filter(r => r.date.startsWith(month));
      let cells = '일월화수목금토'.split('').map(d => `<div class="dow">${d}</div>`).join('') + '<div class="d blank"></div>'.repeat(first);
      for (let d = 1; d <= days; d++) {
        const ds = `${month}-${pad(d)}`; const rs = inMonth.filter(r => r.date === ds); const r = rs[0];
        cells += r ? `<a class="d has ${ds === TODAY ? 'today' : ''}" href="#/app/r/${r.id}?from=browse" title="${esc(r.title)}"><span class="ph">${photoHTML(r)}</span><span class="n">${d}</span>${rs.some(x => x.special) ? `<span class="star" style="color:#F2C14E">${ic('star', 14)}</span>` : ''}</a>`
          : `<div class="d ${ds === TODAY ? 'today' : ''}"><span class="n">${d}</span></div>`;
      }
      main = `<div class="card mt" style="padding:14px"><div class="cal-h"><a class="icon-btn" href="${qs({ m: prev })}" aria-label="이전 달">${ic('back', 16)}</a><b>${y}년 ${m}월</b><a class="icon-btn" href="${qs({ m: next })}" aria-label="다음 달">${ic('chev', 16)}</a></div><div class="cal">${cells}</div></div>
        <div class="sec-t">${m}월 기록 <span class="muted">${inMonth.length}건</span></div>
        ${inMonth.length ? inMonth.map(r => recCard(r, 'browse')).join('') : emptyFilter(special)}`;
    } else {
      const groups = {}; list.forEach(r => { const k = r.date.slice(0, 7); (groups[k] = groups[k] || []).push(r); });
      main = list.length ? Object.keys(groups).map(k => `<div class="tl-month">${Number(k.slice(0, 4))}년 ${Number(k.slice(5))}월 · ${groups[k].length}건</div>${groups[k].map(r => recCard(r, 'browse')).join('')}`).join('') : `<div class="mt">${emptyFilter(special)}</div>`;
    }
    return { html: appFrame(filters + main, { title: '모아보기', tab: 'browse', note: 'browse' }) };
  }
  function emptyFilter(special) { return `<div class="empty"><div class="ei">${ic(special ? 'star' : 'cal', 24)}</div><b>${special ? '표시한 특별한 순간이 없어요' : '이 기간에는 기록이 없어요'}</b>${special ? '기록할 때 「특별한 순간」을 켜면 여기 모여요.' : '다른 달을 보거나 새 기록을 남겨 보세요.'}</div>`; }

  /* ───────── 아이 프로필 ───────── */
  function pageKids() {
    const full = S.kids.length >= 3;
    const body = `<p class="sub">계정당 아이는 최대 3명까지 등록할 수 있어요. <b>${S.kids.length}/3</b></p>
      <div class="mt">${S.kids.length ? S.kids.map(k => { const n = S.records.filter(r => r.kidId === k.id).length; return `<a class="kid" href="#/app/kids/${k.id}" style="color:inherit"><span class="avatar" style="background:${kidColor(k.id)}">${esc(k.nick.slice(0, 1))}</span><div class="grow"><b>${esc(k.name)}</b> <span class="muted">· ${esc(k.nick)}</span><div class="muted">${k.birth.replace('-', '년 ')}월생 · ${ageLabel(k.birth)} · 기록 ${n}건</div></div>${ic('chev', 18)}</a>`; }).join('') : `<div class="empty"><div class="ei">${ic('kid', 24)}</div><b>등록된 아이가 없어요</b>아이를 등록하면 나이에 맞는 동시를 만들어 드려요.</div>`}</div>
      ${full ? `<div class="notice mt">${ic('alert', 18)}<span>최대 3명까지 등록할 수 있어요. 새로 등록하려면 기존 프로필을 정리해 주세요.</span></div>` : ''}
      <a class="btn btn-primary btn-lg btn-block mt ${full ? 'is-disabled' : ''}" ${full ? 'aria-disabled="true" tabindex="-1" style="pointer-events:none"' : 'href="#/app/kids/new"'}>${ic('plus', 18)} 아이 추가하기</a>`;
    return { html: appFrame(body, { title: '아이 프로필', tab: 'kids', note: 'kids' }) };
  }
  function pageKidForm(id, required) {
    const k = id ? kidById(id) : null;
    if (id && !k) return pageMissing();
    if (!k && S.kids.length >= 3) return pageKids();
    const [by, bm] = k ? k.birth.split('-') : ['', ''];
    const thisYear = Number(TODAY.slice(0, 4)); const years = Array.from({ length: thisYear - 2012 + 1 }, (_, i) => thisYear - i);
    const body = `${required ? '<h2 style="font-size:21px;margin:8px 0 4px">아이를 소개해 주세요</h2><p class="sub">나이에 맞는 동시를 만들기 위해 필요해요.</p>' : ''}
      <div class="card mt" style="box-shadow:none">
        <label class="field"><div class="label">이름</div><input class="input" id="kName" maxlength="10" placeholder="예) 이서아" value="${esc(k ? k.name : '')}"></label>
        <label class="field"><div class="label">호칭 <span class="opt">동시에서 부르는 이름</span></div><input class="input" id="kNick" maxlength="8" placeholder="예) 서아, 콩이" value="${esc(k ? k.nick : '')}"></label>
        <div class="field"><div class="label" id="kBirthL">태어난 년월</div><div class="ym" role="group" aria-labelledby="kBirthL">
          <select class="select${by ? '' : ' is-empty'}" id="kYear" aria-label="태어난 해"><option value="">년도</option>${years.map(y => `<option value="${y}" ${String(y) === by ? 'selected' : ''}>${y}년</option>`).join('')}</select>
          <select class="select${bm ? '' : ' is-empty'}" id="kMonth" aria-label="태어난 달"><option value="">월</option>${Array.from({ length: 12 }, (_, i) => pad(i + 1)).map(m => `<option value="${m}" ${m === bm ? 'selected' : ''}>${Number(m)}월</option>`).join('')}</select>
        </div><p class="help">월령에 맞춰 동시의 낱말과 길이를 고릅니다.</p></div>
        <p class="err" id="kErr"></p>
      </div>
      <button class="btn btn-primary btn-lg btn-block mt" id="kSave">${k ? '변경 내용 저장' : '등록하기'}</button>
      ${k ? `<button class="btn btn-danger-line btn-block mt" data-act="delKid" data-v="${k.id}">${ic('trash', 16)} 이 아이 프로필 삭제</button>` : ''}`;
    return {
      html: appFrame(body, { title: k ? '아이 정보 수정' : '아이 등록', back: required ? '' : '#/app/kids', tab: 'kids', noTabs: required, note: 'kids' }),
      mount() {
        ['#kYear', '#kMonth'].forEach(s => $(s).addEventListener('change', e => e.target.classList.toggle('is-empty', !e.target.value)));
        $('#kSave').addEventListener('click', () => {
          const yv = $('#kYear').value, mv = $('#kMonth').value;
          const name = $('#kName').value.trim(), nick = $('#kNick').value.trim(), birth = yv && mv ? `${yv}-${mv}` : '';
          const e = !name ? '이름을 적어 주세요.' : !nick ? '호칭을 적어 주세요.' : !/^\d{4}-\d{2}$/.test(birth) ? '태어난 년월을 골라 주세요.' : birth > TODAY.slice(0, 7) ? '앞으로의 날짜는 고를 수 없어요.' : '';
          if (e) return $('#kErr').textContent = e;
          if (k) Object.assign(k, { name, nick, birth }); else S.kids.push({ id: uid('k'), name, nick, birth });
          save(); toast(k ? '아이 정보를 저장했어요' : `${nick} 프로필을 등록했어요`);
          go(required ? '#/app' : '#/app/kids');
        });
      }
    };
  }

  /* ───────── 이용권 · 결제 ───────── */
  function pagePlan() {
    const body = isPaid() ? `<div class="card" style="text-align:center;box-shadow:none"><div class="success-ic">${ic('shield', 34)}</div><h2 style="font-size:19px">연간 이용권 사용 중</h2><p class="sub mt-s">${esc(S.plan.until)}까지 · 동시 생성 제한 없음</p>
        <dl class="kv mt" style="text-align:left"><dt>결제일</dt><dd>${esc(S.plan.paidAt)}</dd><dt>주문번호</dt><dd>${esc(S.plan.orderId)}</dd><dt>금액</dt><dd>${fmtWon(S.price)}</dd></dl></div>`
      : `<p class="sub">오늘 무료로 <b>${remaining()}회</b> 더 만들 수 있어요.</p>
      <div class="plan-card mt"><div class="row between"><b>무료</b><span class="badge">지금 사용 중</span></div><div class="price">0원</div>
        <ul><li>${ic('check', 16)} 동시 생성 하루 ${S.freeLimit}회</li><li>${ic('check', 16)} 엄마·아빠 녹음</li><li>${ic('check', 16)} 모아보기 · 가족 공유</li></ul></div>
      <div class="plan-card best mt"><div class="row between"><b>연간 이용권</b><span class="badge badge-primary">추천</span></div><div class="price">${fmtWon(S.price)} <span class="muted" style="font-size:14px;font-weight:600">/ 1년</span></div>
        <div class="muted">한 달 약 ${fmtWon(Math.round(S.price / 12 / 10) * 10)}</div>
        <ul><li>${ic('check', 16)} 동시·동화 생성 제한 없음</li><li>${ic('check', 16)} 특별한 순간 동화 우선 생성</li><li>${ic('check', 16)} 연말 동시집 제작 시 기록 그대로 연결(다음 단계)</li></ul>
        <a class="btn btn-primary btn-lg btn-block mt" href="#/app/checkout">연간 이용권 시작하기</a></div>
      <p class="muted mt" style="text-align:center">가격은 시연용 가정값입니다. 실제 가격은 발주처가 정합니다.</p>`;
    return { html: appFrame(body, { title: '이용권', back: '#/app', tab: 'settings', note: 'plan' }) };
  }
  function pageCheckout() {
    if (isPaid()) return pagePlan();
    // 뒤에 흐리게 깔린 것은 우리 앱(이용권 화면), 아래에서 올라온 시트가 토스페이먼츠 결제창(외부)이다
    const body = `<div class="pay-behind" aria-hidden="true"><p class="sub">하루동시 연간 이용권</p><div class="plan-card best mt-s"><b>연간 이용권</b><div class="price">${fmtWon(S.price)} <span class="muted" style="font-size:14px">/ 1년</span></div><div class="muted">동시·동화 생성 제한 없음</div></div></div>
      <div class="pay-overlay"><div class="pay-sheet ext" role="dialog" aria-label="토스페이먼츠 결제창">
      <div class="ext-bar"><span class="ext-tag">외부 결제창</span><span>하루동시 앱 밖, 토스페이먼츠 화면이에요</span><a class="ext-x" href="#/app/plan" aria-label="결제창 닫기">${ic('x', 16)}</a></div>
      <div class="ph"><span>토스페이먼츠 (시연)</span><span>${ic('lock', 13)} 안전결제</span></div>
      <div style="padding:16px"><div class="sum-row"><span>상품</span><b>하루동시 연간 이용권</b></div><div class="sum-row"><span>이용 기간</span><span>결제일부터 1년</span></div>
      <div class="sum-row total"><span>결제 금액</span><span>${fmtWon(S.price)}</span></div>
      <div class="label mt">결제 수단</div>
      <div class="pay-method">${['카드', '토스페이', '계좌이체'].map((m, i) => `<label><input type="radio" name="pm" value="${m}" ${i === 0 ? 'checked' : ''}><span>${m}</span></label>`).join('')}</div>
      <label class="check mt-s"><input type="checkbox" id="payAgree"><span>주문 내용을 확인했으며 결제에 동의합니다. <span class="help" style="display:block">연간 이용권은 결제 후 7일 이내, 생성 이용 이력이 없으면 전액 환불됩니다(시연용 문구).</span></span></label>
      <button class="btn btn-lg btn-block mt-s btn-pg" id="payGo" disabled>${fmtWon(S.price)} 결제하기</button>
      <p class="muted mt-s" style="text-align:center;font-size:11.5px">시연에서는 실제 결제가 일어나지 않습니다. 결제가 끝나면 하루동시 앱으로 돌아갑니다.</p></div></div></div>`;
    return {
      html: appFrame(body, { title: '결제', back: '#/app/plan', noTabs: true, note: 'plan' }),
      mount() {
        $('#payAgree').addEventListener('change', e => $('#payGo').disabled = !e.target.checked);
        $('#payGo').addEventListener('click', () => {
          const method = ($('input[name=pm]:checked') || {}).value || '카드';
          modal(`<div style="text-align:center;padding:10px 0"><div class="spinner"></div><h3 style="margin-top:18px">결제를 확인하고 있어요</h3><p class="muted">서버에서 결제 승인을 최종 확인한 뒤 이용 권한을 켭니다</p></div>`);
          setTimeout(() => {
            const orderId = 'ORD-' + TODAY.replace(/-/g, '') + '-' + token().slice(0, 6).toUpperCase();
            const [y, m, d] = TODAY.split('-').map(Number); const until = `${y + 1}-${pad(m)}-${pad(d - 1 || 1)}`;
            S.plan = { type: 'annual', until, paidAt: nowStr(), orderId };
            S.payments.unshift({ id: uid('p'), at: nowStr(), user: S.user.name, amount: S.price, method, status: '완료' });
            save(); closeModal(); go('#/app/paid?order=' + orderId);
          }, 1400);
        });
      }
    };
  }
  function pagePaid(q) {
    // 결제 없이 이 주소로 바로 들어오면(캡처·안내 링크) 결제 직후 화면을 미리보기로 보여 준다. 권한은 켜지지 않는다.
    const paid = isPaid();
    const [y, m, d] = TODAY.split('-').map(Number);
    const until = paid ? S.plan.until : `${y + 1}-${pad(m)}-${pad(d - 1 || 1)}`;
    const order = q.order || (paid ? S.plan.orderId : 'ORD-' + TODAY.replace(/-/g, '') + '-DEMO01');
    const body = `<div style="text-align:center;padding:40px 8px">${paid ? '' : '<div class="preview-flag">시연 미리보기 · 결제 직후 화면</div>'}<div class="success-ic">${ic('check', 36)}</div><h2 style="font-size:22px">결제가 완료됐어요</h2>
      <p class="sub mt-s">연간 이용권이 바로 켜졌어요.<br>오늘부터 동시를 제한 없이 만들 수 있어요.</p>
      <div class="card mt" style="text-align:left;box-shadow:none"><dl class="kv"><dt>주문번호</dt><dd>${esc(order)}</dd><dt>이용 기간</dt><dd>~ ${esc(until)}</dd><dt>금액</dt><dd>${fmtWon(S.price)}</dd><dt>이용 권한</dt><dd><span class="badge badge-primary">${ic('check', 12)} 동시 생성 제한 해제</span></dd></dl></div>
      <div class="info mt" style="text-align:left">${ic('shield', 14)} 결제 승인은 서버가 토스페이먼츠에 최종 확인한 뒤에만 권한을 켭니다. 화면을 조작해서는 권한을 얻을 수 없어요.</div>
      ${paid ? '' : `<p class="muted mt-s">시연 미리보기 — 실제로 결제해 보려면 <a href="#/app/checkout">결제 화면</a>에서 진행하세요.</p>`}
      <a class="btn btn-primary btn-lg btn-block mt" href="#/app/new">${ic('spark', 18)} 동시 만들러 가기</a><a class="btn btn-ghost btn-block mt-s" href="#/app">홈으로</a></div>`;
    return { html: appFrame(body, paid ? { noTabs: true, note: 'plan' }
      : { noTabs: true, note: 'plan', planText: `연간 · ~${esc(until)}`, preview: '결제 직후 화면을 미리 보고 있어요. 결제 화면에서 실제로 결제하면 이 상태가 저장됩니다.' }) };
  }

  /* ───────── 설정 · 탈퇴 ───────── */
  function pageSettings(q) {
    const c = S.user.consents;
    const body = `<div class="kid"><span class="avatar" style="background:var(--primary)">${esc(S.user.name.slice(0, 1))}</span><div class="grow"><b>${esc(S.user.name)}</b><div class="muted">카카오 계정으로 로그인 · ${esc(S.user.joinedAt)} 가입</div></div></div>
      <div class="sec-t">이용권</div>
      <a class="kid" href="#/app/plan" style="color:inherit">${ic('card', 22)}<div class="grow"><b>${isPaid() ? '연간 이용권' : '무료'}</b><div class="muted">${isPaid() ? esc(S.plan.until) + '까지' : `오늘 ${remaining()}회 남음 · 하루 ${S.freeLimit}회`}</div></div>${ic('chev', 18)}</a>
      <div class="sec-t">동의 내역 <a href="#/app/consent">변경</a></div>
      <div class="card" style="padding:4px 16px;box-shadow:none">${Object.values(c).map(v => `<div class="row between" style="padding:10px 0;border-bottom:1px solid var(--line)"><div class="grow"><div style="font-size:14px">${esc(v.label)}</div><div class="muted" style="font-size:11.5px">${esc(v.at || '-')}</div></div>${v.agreed ? '<span class="badge badge-primary">동의</span>' : '<span class="badge">미동의</span>'}</div>`).join('')}</div>
      <div class="sec-t">계정</div>
      <a class="kid" href="#/app/kids" style="color:inherit">${ic('kid', 22)}<div class="grow"><b>아이 프로필 관리</b><div class="muted">${S.kids.length}/3명</div></div>${ic('chev', 18)}</a>
      <button class="btn btn-ghost btn-block mt" data-act="logout">로그아웃</button>
      <button class="btn btn-danger-line btn-block mt-s" data-act="withdraw">${ic('trash', 16)} 탈퇴하기</button>`;
    // ?preview=withdraw — 탈퇴 확인(일괄 삭제 목록) 창을 바로 연다. 확인 체크 전에는 아무것도 지워지지 않는다
    return { html: appFrame(body, { title: '설정', tab: 'settings', note: 'settings' }), mount() { if (q && q.preview === 'withdraw') ACT.withdraw(); } };
  }
  function countAssets() {
    const photos = S.records.length; const voices = S.records.reduce((n, r) => n + (r.recordings.mom ? 1 : 0) + (r.recordings.dad ? 1 : 0), 0);
    const links = S.records.filter(r => r.share).length; return { photos, texts: S.records.length, voices, links };
  }

  /* ───────── 가족 공유 웹페이지 ───────── */
  function pageShare(tk) {
    const r = S.records.find(x => x.share && x.share.token === tk);
    if (!r || !r.share.active) {
      return { html: `<div class="share-page"><div class="empty" style="margin-top:40px"><div class="ei">${ic('lock', 26)}</div><b>열 수 없는 링크예요</b>공유가 해제되었거나 주소가 올바르지 않아요.<br>기록을 보낸 가족에게 다시 요청해 주세요.</div>
        <p class="web-note">${ic('shield', 14)} 해제된 링크로는 사진·동시·녹음이 다시 열리지 않습니다.</p>${S.user.loggedIn && firstShareToken() !== 'none' ? `<div style="text-align:center" class="mt"><a class="btn btn-line btn-sm" href="#/share/${firstShareToken()}">공유 중인 다른 기록 보기</a></div>` : ''}</div>` };
    }
    const k = kidById(r.kidId) || { nick: '아이', birth: TODAY.slice(0, 7) };
    const html = `<div class="share-page">
      <div class="share-top"><div class="from">${esc(S.user.name.slice(0, 1))}○○님이 보낸 ${esc(callName(k.nick))}의 하루</div><h1>${esc(r.title)}</h1><div class="muted">${fmtDate(r.date)} · ${ageLabel(k.birth, r.date)}</div></div>
      <div class="photo">${photoHTML(r)}</div>
      ${r.said ? `<div class="said mt">"${esc(r.said)}"</div>` : ''}
      <div class="poem-card mt"><div class="poem" id="poemText" style="font-size:17.5px">${poemHTML(r.poem)}</div><div class="ai-note">${ic('spark', 14)} 이 ${esc(r.kind)}은 AI로 생성되었습니다.</div></div>
      <div class="sec-t">부모 목소리로 듣기</div>
      ${['mom', 'dad'].map(w => { const v = r.recordings[w]; const l = w === 'mom' ? '엄마' : '아빠'; return v ? `<div class="voice ${w}"><button class="play" data-act="play" data-rec="${r.id}" data-who="${w}" data-key="${r.id}-${w}" aria-label="${l} 목소리 재생">${ic('play', 18)}</button><div class="grow"><div class="row between"><b>${l}가 읽어 줘요</b><span class="muted">${fmtDur(v.dur)}</span></div><div class="prog"><i data-prog="${r.id}-${w}"></i></div></div></div>` : ''; }).join('') || `<div class="empty" style="padding:20px">아직 녹음된 목소리가 없어요</div>`}
      <p class="web-note">${ic('globe', 14)} 앱을 설치하지 않고 웹에서 보고 있어요 · 사진 저장·다운로드는 막혀 있어요</p>
    </div>`;
    return { html };
  }

  /* ───────── 관리자 ───────── */
  function memberRows() {
    return S.members.map(m => m.id === 'u-demo' ? Object.assign({}, m, { name: S.user.name + ' (시연 계정)', kids: S.kids.length, records: S.records.length, plan: S.plan.type, status: S.user.withdrawn ? '탈퇴 · 일괄 삭제' : '정상', last: TODAY }) : m);
  }
  function pageAdmin(tab, q) {
    const members = memberRows();
    const todayLogs = S.genLogs.filter(l => l.at.startsWith(TODAY));
    const kpis = [['전체 회원', members.filter(m => !m.status.startsWith('탈퇴')).length + '명'], ['연간 이용권', members.filter(m => m.plan === 'annual').length + '명'], ['오늘 생성', todayLogs.filter(l => l.result !== '한도 초과').length + '회'], ['오늘 한도 초과', todayLogs.filter(l => l.result === '한도 초과').length + '회']];
    const tabs = [['members', '회원'], ['logs', '생성 로그'], ['payments', '결제 · 삭제 이력']];
    let main = '';
    if (tab === 'logs') {
      const f = q.result || 'all';
      const rows = S.genLogs.filter(l => f === 'all' || l.result === f);
      const cls = { '성공': 'badge-primary', '다시 만들기': 'badge-ai', '한도 초과': 'badge-warn', '실패': 'badge-danger' };
      main = `<div class="chips" style="margin-bottom:12px">${['all', '성공', '다시 만들기', '한도 초과', '실패'].map(x => `<a class="chip ${f === x ? 'on' : ''}" href="#/admin/logs${x === 'all' ? '' : '?result=' + encodeURIComponent(x)}">${x === 'all' ? '전체' : x}</a>`).join('')}</div>
        ${rows.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>시각</th><th>회원</th><th>아이 월령</th><th>형식</th><th>결과</th><th>소요</th><th>비고</th></tr></thead><tbody>
        ${rows.map(l => `<tr><td data-l="시각">${esc(l.at)}</td><td data-l="회원">${esc(l.user)}</td><td data-l="아이 월령">${esc(l.kidAge)}</td><td data-l="형식">${esc(l.kind)}</td><td data-l="결과"><span class="badge ${cls[l.result] || ''}">${esc(l.result)}</span></td><td data-l="소요">${l.ms ? (l.ms / 1000).toFixed(1) + '초' : '-'}</td><td data-l="비고">${esc(l.note || '-')}</td></tr>`).join('')}</tbody></table></div>`
        : `<div class="empty"><div class="ei">${ic('list', 24)}</div><b>해당 조건의 로그가 없어요</b>다른 결과로 골라 보세요.</div>`}
        <p class="muted mt">생성 로그에는 프롬프트 결과 본문·사진을 남기지 않고, 횟수·시간·결과만 남깁니다(비용·오류 확인용).</p>`;
    } else if (tab === 'payments') {
      main = `<h3 style="font-size:15px;margin-bottom:10px">이용권 결제</h3>
        <div class="table-wrap"><table class="table"><thead><tr><th>결제 시각</th><th>회원</th><th>금액</th><th>수단</th><th>상태</th></tr></thead><tbody>
        ${S.payments.map(p => `<tr><td data-l="결제 시각">${esc(p.at)}</td><td data-l="회원">${esc(p.user)}</td><td data-l="금액">${fmtWon(p.amount)}</td><td data-l="수단">${esc(p.method)}</td><td data-l="상태"><span class="badge badge-primary">${esc(p.status)}</span></td></tr>`).join('')}</tbody></table></div>
        <h3 style="font-size:15px;margin:24px 0 10px">탈퇴 · 일괄 삭제 이력</h3>
        ${S.deletions.length ? `<div class="table-wrap"><table class="table"><thead><tr><th>처리 시각</th><th>대상</th><th>사진</th><th>글</th><th>녹음</th><th>결과</th></tr></thead><tbody>
        ${S.deletions.map(d => `<tr><td data-l="처리 시각">${esc(d.at)}</td><td data-l="대상">${esc(d.user)}</td><td data-l="사진">${d.photos}건</td><td data-l="글">${d.texts}건</td><td data-l="녹음">${d.voices}건</td><td data-l="결과"><span class="badge badge-danger">${esc(d.status)}</span></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">삭제 이력이 없어요</div>`}`;
    } else {
      main = `<div class="row" style="margin-bottom:12px"><input class="input" id="mSearch" placeholder="이름으로 찾기" style="max-width:320px"></div>
        <div class="table-wrap"><table class="table"><thead><tr><th>회원</th><th>가입일</th><th>아이</th><th>기록</th><th>이용권</th><th>최근 접속</th><th>상태</th></tr></thead><tbody id="mBody">${memberTable(members)}</tbody></table></div>
        <p id="mEmpty" class="empty mt" hidden>찾는 이름의 회원이 없어요</p>
        <p class="muted mt">관리자 화면에서는 아이 사진·녹음 원본을 열 수 없습니다. 회원 상태와 숫자만 봅니다.</p>`;
    }
    const html = `<div class="page"><div class="page-h row between wrap"><div><h1>관리자</h1><p>회원과 AI 생성 로그를 확인합니다. (최소 기능)</p></div><span class="badge">기준 ${fmtDate(TODAY)}</span></div>
      <div class="grid-4">${kpis.map(k => `<div class="card kpi"><div class="l">${k[0]}</div><div class="v">${k[1]}</div></div>`).join('')}</div>
      <div class="chips" style="margin:22px 0 14px">${tabs.map(t => `<a class="chip ${tab === t[0] ? 'on' : ''}" href="#/admin${t[0] === 'members' ? '' : '/' + t[0]}">${t[1]}</a>`).join('')}</div>
      ${main}</div>`;
    return {
      html, mount() {
        const s = $('#mSearch'); if (!s) return;
        s.addEventListener('input', () => { const v = s.value.trim(); const rows = members.filter(m => m.name.includes(v)); $('#mBody').innerHTML = memberTable(rows); $('#mEmpty').hidden = rows.length > 0; });
      }
    };
  }
  function memberTable(rows) {
    return rows.map(m => `<tr><td data-l="회원"><b>${esc(m.name)}</b></td><td data-l="가입일">${esc(m.joined)}</td><td data-l="아이">${m.kids}명</td><td data-l="기록">${m.records}건</td><td data-l="이용권">${m.plan === 'annual' ? '<span class="badge badge-primary">연간</span>' : '<span class="badge">무료</span>'}</td><td data-l="최근 접속">${esc(m.last)}</td><td data-l="상태"><span class="badge ${m.status.startsWith('탈퇴') ? 'badge-danger' : m.status === '정상' ? '' : 'badge-warn'}">${esc(m.status)}</span></td></tr>`).join('');
  }

  /* ───────── 시연 안내 (첫 화면) ───────── */
  const REQS = [
    ['카카오 로그인', '#/app/login', '로그인'],
    ['이용약관·개인정보·아이 정보 보호자 동의 · 동의는 항목별로 저장합니다.', '#/app/consent', '동의 항목'],
    ['아이 프로필 등록 · 이름, 호칭, 태어난 년월을 입력합니다. · 계정당 최대 3명까지 등록합니다.', '#/app/kids', '아이 프로필'],
    ['사진 1장(갤러리 또는 촬영), 한두 줄 메모, 아이가 한 말(선택)을 입력합니다.', '#/app/new', '오늘 기록'],
    ['사진은 업로드할 때 압축하고 위치정보(EXIF)를 지운 뒤 비공개로 저장합니다.', '#/app/new', '오늘 기록 (사진 올리기)'],
    ['외부 AI API를 연동해 동시를 생성하고, 결과를 수정하거나 다시 만들어 저장합니다.', '#/app/new?preview=result', '생성 결과 · 고치기/다시 만들기'],
    ['생일·첫걸음 같은 「특별한 순간」을 표시하면 짧은 동화 형식으로 생성합니다.', '#/app/r/r11', '특별한 순간 기록'],
    ['동시 본문을 크게 띄운 화면에서 녹음하고, 미리 들은 뒤 저장합니다.', '#/app/r/r10/record?who=mom&state=rec', '녹음 화면 (녹음 중)'],
    ['기록 1개당 엄마·아빠 녹음을 각 1개 남기고, 다시 녹음하면 교체합니다.', '#/app/r/r12', '기록 상세 · 부모 목소리'],
    ['달력·타임라인 보기 · 아이별, 특별한 순간만 골라 보는 필터가 있습니다.', '#/app/browse', '모아보기'],
    ['카카오톡으로 공유하면 앱 설치 없이 사진·동시·녹음을 재생할 수 있는 웹페이지가 열립니다.', '#/share/b4TnW8cHs2Ze', '가족 공유 화면'],
    ['공유 링크를 해제할 수 있습니다.', '#/share/Hd3rQ9mVw6Ty', '해제된 링크 (접근 차단)'],
    ['토스페이먼츠 연동 연간 이용권 결제 · 결제가 완료되면 이용 권한을 활성화합니다.', '#/app/checkout', '토스페이먼츠 결제'],
    ['무료 사용자의 하루 생성 횟수 제한', '#/app/new?preview=limit', '무료 한도 초과 안내'],
    ['탈퇴·삭제 시 사진·글·녹음 일괄 삭제', '#/app/settings?preview=withdraw', '탈퇴 · 일괄 삭제 확인'],
    ['최소한의 관리자 기능 · 회원과 생성 로그를 조회합니다.', '#/admin/logs', '관리자 · 생성 로그']
  ];
  function pageGuide() {
    const shareTk = firstShareToken();
    const core = [
      ['spark', '기록 → AI 동시', '사진 1장과 한 줄을 쓰면 아이 나이에 맞는 동시가 나와요. 고치거나 다시 만들 수 있어요.', '#/app/new?preview=result', '만들어진 동시 보기', '#/app/new', '직접 써 보기'],
      ['mic', '엄마·아빠 녹음', '동시를 크게 띄운 화면에서 읽고, 미리 듣고, 저장해요. 다시 녹음하면 바뀌어요.', '#/app/r/r10/record?who=mom&state=rec', '녹음 화면 보기', '#/app/r/r10/record?who=mom&state=preview', '미리 듣기'],
      ['share', '가족 공유', '카톡으로 받은 가족이 앱 없이 사진·동시·목소리를 봐요. 링크는 언제든 끌 수 있어요.', '#/share/' + (shareTk === 'none' ? 'b4TnW8cHs2Ze' : shareTk), '가족이 보는 화면', '#/share/Hd3rQ9mVw6Ty', '해제된 링크']
    ];
    const html = `<div class="page">
      <section class="hero hero-compact"><span class="badge badge-primary">육아 기록 앱 · 1차 버전 시안</span>
        <h1>사진 한 장과 한두 줄이 동시가 되고, 엄마·아빠 목소리로 남습니다</h1>
        <p>핵심 시연 3가지부터 눌러 보세요. 각각 30초면 충분합니다.</p></section>
      <div class="core-grid">${core.map((c, i) => `<div class="core-card"><div class="core-n">${i + 1}</div><div class="core-ic">${ic(c[0], 22)}</div><h2>${c[1]}</h2><p>${c[2]}</p>
        <div class="btn-row"><a class="btn btn-primary btn-sm" href="${c[3]}">${c[4]} ${ic('chev', 14)}</a><a class="btn btn-ghost btn-sm" href="${c[5]}">${c[6]}</a></div></div>`).join('')}</div>
      <p class="muted" style="margin:-4px 0 20px">그 밖에: <a href="#/app/checkout">이용권 결제</a> · <a href="#/app/new?preview=limit">무료 하루 한도</a> · <a href="#/app/browse">달력 모아보기</a> · <a href="#/admin/logs">관리자 생성 로그</a></p>
      <div class="grid-2">
        <div class="card"><div class="card-h"><h2>${ic('spark', 18)} 시연 가이드 — 이렇게 눌러 보세요</h2></div>
          <ol class="steps">
            <li><div class="grow"><b>오늘 기록 남기기</b><span class="sub">부모 앱 홈 → <a href="#/app/new">오늘 기록</a>에서 예시 장면을 고르고 한 줄 메모를 쓴 뒤 「AI 동시 만들기」. 「특별한 순간」을 켜면 동화로 바뀝니다.</span></div></li>
            <li><div class="grow"><b>고치거나 다시 만들고 저장</b><span class="sub">마음에 들게 고쳐 저장하면 홈·모아보기에 바로 나타납니다. 무료는 하루 ${S.freeLimit}회 — 넘기면 이용권 안내가 뜹니다.</span></div></li>
            <li><div class="grow"><b>엄마·아빠 목소리 녹음</b><span class="sub">저장한 기록에서 「녹음하기」. 동시가 크게 뜬 화면에서 녹음 → 미리 듣기 → 저장. 다시 녹음하면 교체됩니다.</span></div></li>
            <li><div class="grow"><b>가족에게 공유하고 해제해 보기</b><span class="sub"><a href="#/app/r/r12">기록 상세</a>의 공유 스위치 → 「공유 화면 열기」로 앱 없이 보는 화면 확인 → 스위치를 끄면 같은 링크가 열리지 않습니다.</span></div></li>
            <li><div class="grow"><b>이용권 결제와 관리자 확인</b><span class="sub"><a href="#/app/plan">이용권</a>을 결제하면 생성 제한이 풀리고, <a href="#/admin/logs">관리자 · 생성 로그</a>와 결제 이력에 방금 한 일이 쌓입니다.</span></div></li>
          </ol>
          <p class="muted mt">상단 「데모 초기화」를 누르면 처음 상태로 돌아갑니다.</p></div>
        <div class="card"><div class="card-h"><h2>${ic('shield', 18)} 아이 사진·부모 목소리 보호 — 화면에서 확인되는 것</h2></div>
          <ul class="steps" style="list-style:none">
            ${[['항목별 동의 + 동의 시각 저장', '보호자(법정대리인) 동의를 따로 받습니다.', '#/app/consent'], ['사진 압축 + 위치정보 제거 + 비공개 저장', '올릴 때 기기에서 처리한 결과를 바로 보여 줍니다.', '#/app/new'], ['AI는 서버에서만 호출', '화면 코드에 AI 키가 없습니다. 무료 횟수 제한으로 비용도 묶습니다.', '#/admin/logs'], ['추측할 수 없는 공유 주소 + 즉시 해제', '해제한 링크는 다시 열리지 않습니다.', '#/share/Hd3rQ9mVw6Ty'], ['탈퇴 시 사진·글·녹음·공유 링크 일괄 삭제', '삭제 건수가 관리자 이력에 남습니다.', '#/app/settings']].map(x => `<li style="padding-left:0"><div class="grow"><b><a href="${x[2]}">${x[0]}</a></b><span class="sub">${x[1]}</span></div></li>`).join('')}
          </ul></div>
      </div>
      <div class="card mt"><div class="card-h"><h2>${ic('list', 18)} 요구사항 ↔ 화면</h2><span class="muted">발주 문구 그대로 · 눌러서 바로 확인</span></div>
        <div class="table-wrap"><table class="table req-table"><thead><tr><th style="width:56px">#</th><th>발주서 문구</th><th>확인할 화면</th></tr></thead><tbody>
        ${REQS.map((r, i) => `<tr><td><span class="req-n">${i + 1}</span></td><td class="full req-q">${esc(r[0])}<span class="req-to">→ ${esc(r[2])}</span></td><td><a class="btn btn-line btn-sm" href="${r[1]}" aria-label="${esc(r[2])} 화면 열기"><span class="lbl">${esc(r[2])}</span> ${ic('chev', 14)}</a></td></tr>`).join('')}
        </tbody></table></div></div>
      <div class="grid-2 mt">
        <div class="card"><div class="card-h"><h2>1차로 만들 범위 (제안)</h2></div>
          <ul style="margin:0;padding-left:18px;color:var(--text-2);font-size:14px;line-height:1.9"><li>카카오 로그인 · 항목별 동의 · 아이 프로필(최대 3명)</li><li>기록 작성 · AI 동시/동화 생성 · 수정·다시 만들기</li><li>엄마·아빠 녹음 (이 서비스의 핵심이라 초반에 먼저 만들어 기기별로 검증)</li><li>달력·타임라인 · 카카오톡 공유 웹페이지 · 링크 해제</li><li>연간 이용권 결제 · 무료 하루 횟수 제한 · 탈퇴 일괄 삭제 · 최소 관리자</li></ul></div>
        <div class="card"><div class="card-h"><h2>다음 단계로 미룰 범위 (제안)</h2></div>
          <ul style="margin:0;padding-left:18px;color:var(--text-2);font-size:14px;line-height:1.9"><li>연말 동시집(QR 실물 책) 주문 연결</li><li>가족 초대 · 조부모 계정 · 댓글</li><li>기록 알림(푸시) · 월간 리포트</li><li>관리자 통계 대시보드 · 프롬프트 버전 관리 화면</li></ul>
          <p class="muted mt">범위는 미팅에서 기획서(화면 목록·기능 명세)를 보고 함께 확정합니다.</p></div>
      </div>
    </div>`;
    return { html };
  }

  function pageMissing() { return { html: appFrame(`<div class="empty" style="margin-top:30px"><div class="ei">${ic('alert', 24)}</div><b>찾는 기록이 없어요</b>삭제되었거나 주소가 바뀌었어요.<div class="mt"><a class="btn btn-primary btn-sm" href="#/app">홈으로</a></div></div>`, { title: '안내', tab: 'home' }) }; }

  /* ───────── 클릭 동작 ───────── */
  const ACT = {
    kakao() {
      const c = S.user.consents; const ok = Object.values(c).every(v => !v.required || v.agreed);
      if (ok && !S.user.withdrawn) { S.user.loggedIn = true; save(); toast('카카오 계정으로 로그인했어요'); go('#/app'); }
      else go('#/app/consent');
    },
    homeKid(el) { S.activeKid = el.dataset.v; save(); render(); },
    dKid(el) { S.draft.kidId = el.dataset.v; save(); render(); },
    dType(el) { S.draft.specialType = el.dataset.v; save(); render(); },
    dScene(el) { S.draft.scene = el.dataset.v; S.draft.photo = null; S.draft.photoInfo = null; save(); render(); },
    dPhotoClear() { S.draft.scene = null; S.draft.photo = null; S.draft.photoInfo = null; save(); render(); },
    play(el) { const r = recById(el.dataset.rec); if (r && r.recordings[el.dataset.who]) playVoice(el, r.recordings[el.dataset.who]); },
    regen(el) { const r = recById(el.dataset.v); modal(`<h3>동시를 다시 만들까요?</h3><p class="sub">지금 글은 새로 만든 글로 바뀌어요. ${isPaid() ? '' : `무료 생성 1회를 씁니다 (오늘 ${remaining()}회 남음).`}${r.recordings.mom || r.recordings.dad ? '<br><b>이미 남긴 녹음은 그대로 두지만, 글과 맞지 않을 수 있어요.</b>' : ''}</p><div class="btn-row mt"><button class="btn btn-ghost" data-close>취소</button><button class="btn btn-primary" id="regenGo">다시 만들기</button></div>`, () => $('#regenGo').addEventListener('click', () => runGenerate(true, r))); },
    editPoem() {
      const r = recById(parse().parts[2]);
      $('#poemBox').innerHTML = `<label class="label" for="eT">제목</label><input class="input" id="eT" maxlength="30" value="${esc(r.title)}"><label class="label mt" for="eP">본문</label><textarea class="textarea" id="eP" rows="${Math.min(14, r.poem.split('\n').length + 2)}" style="font-family:var(--font-poem);font-size:15.5px;line-height:1.8">${esc(r.poem)}</textarea><div class="btn-row mt"><button class="btn btn-ghost" id="eCancel">취소</button><button class="btn btn-primary" id="eSave">저장</button></div>`;
      $('#eCancel').addEventListener('click', render);
      $('#eSave').addEventListener('click', () => { const t = $('#eT').value.trim(), p = $('#eP').value.trim(); if (!t || !p) return toast('제목과 본문을 채워 주세요'); r.title = t; r.poem = p; save(); toast('고친 내용을 저장했어요'); render(); });
    },
    kakaoShare(el) {
      const r = recById(el.dataset.v); const k = kidById(r.kidId);
      modal(`<h3>카카오톡으로 공유</h3><p class="sub" style="margin-bottom:12px">가족은 이렇게 받아요. 앱을 설치하지 않아도 열립니다.</p>
        <div class="kakao-preview"><div class="kakao-bubble"><div class="kb-img">${photoHTML(r)}</div><div class="kb-t">${esc(callName(k.nick))}의 하루 · ${esc(r.title)}</div><div class="kb-d">사진과 동시, 엄마·아빠 목소리를 들어 보세요</div><div class="kb-btn">기록 보기</div></div></div>
        <div class="linkbox mt">${ic('link', 15)} 하루동시 공유 주소 /s/${esc(r.share.token)}</div>
        <p class="help">12자리 무작위 주소라 짐작으로 열 수 없고, 공유를 끄면 바로 막힙니다.</p>
        <div class="btn-row mt"><button class="btn btn-kakao" id="kSend">${ic('kakao', 16)} 보내기</button><a class="btn btn-line" href="#/share/${r.share.token}">공유 화면 열기</a></div>`,
        () => $('#kSend').addEventListener('click', () => { closeModal(); toast('실서비스에서는 여기서 카카오톡 친구 선택 창이 열려요'); }));
    },
    delRec(el) {
      const r = recById(el.dataset.v);
      modal(`<h3>이 기록을 삭제할까요?</h3><p class="sub">사진, 동시, 엄마·아빠 녹음${r.share ? ', 공유 링크' : ''}가 함께 삭제되고 되돌릴 수 없어요.</p><div class="btn-row mt"><button class="btn btn-ghost" data-close>취소</button><button class="btn btn-danger" id="delGo">삭제</button></div>`,
        () => $('#delGo').addEventListener('click', () => { S.records = S.records.filter(x => x.id !== r.id); save(); toast('기록과 녹음을 함께 삭제했어요'); go('#/app'); }));
    },
    delKid(el) {
      const k = kidById(el.dataset.v); const n = S.records.filter(r => r.kidId === k.id).length;
      modal(`<h3>${esc(k.nick)} 프로필을 삭제할까요?</h3><p class="sub">${n ? `이 아이의 기록 <b>${n}건</b>(사진·동시·녹음)도 함께 삭제돼요.` : '등록된 기록은 없어요.'}</p><div class="btn-row mt"><button class="btn btn-ghost" data-close>취소</button><button class="btn btn-danger" id="dkGo">삭제</button></div>`,
        () => $('#dkGo').addEventListener('click', () => { S.records = S.records.filter(r => r.kidId !== k.id); S.kids = S.kids.filter(x => x.id !== k.id); if (S.activeKid === k.id) S.activeKid = 'all'; save(); toast('프로필과 기록을 삭제했어요'); go('#/app/kids'); }));
    },
    logout() { S.user.loggedIn = false; save(); toast('로그아웃했어요'); go('#/app/login'); },
    withdraw() {
      const c = countAssets();
      modal(`<h3>탈퇴하면 모두 삭제돼요</h3><p class="sub">아래 자료가 한 번에, 되돌릴 수 없게 삭제됩니다.</p>
        <div class="info mt"><dl class="kv"><dt>사진</dt><dd>${c.photos}장</dd><dt>글(메모·동시)</dt><dd>${c.texts}건</dd><dt>녹음</dt><dd>${c.voices}개</dd><dt>공유 링크</dt><dd>${c.links}개 (즉시 막힘)</dd><dt>아이 프로필</dt><dd>${S.kids.length}명</dd></dl></div>
        <label class="check"><input type="checkbox" id="wAgree"><span>위 내용을 확인했고 탈퇴에 동의합니다.</span></label>
        <div class="btn-row"><button class="btn btn-ghost" data-close>취소</button><button class="btn btn-danger" id="wGo" disabled>탈퇴하고 삭제</button></div>`,
        () => {
          $('#wAgree').addEventListener('change', e => $('#wGo').disabled = !e.target.checked);
          $('#wGo').addEventListener('click', () => {
            S.deletions.unshift({ at: nowStr(), user: S.user.name + ' (시연 계정)', photos: c.photos, texts: c.texts, voices: c.voices, status: '일괄 삭제 완료' });
            S.records = []; S.kids = []; S.draft = null; S.activeKid = 'all';
            S.plan = { type: 'free', until: null, paidAt: null, orderId: null };
            Object.keys(S.user.consents).forEach(k => S.user.consents[k] = { ...S.user.consents[k], agreed: false, at: null });
            S.user.loggedIn = false; S.user.withdrawn = true;
            save(); closeModal(); toast('탈퇴 처리했어요. 사진·글·녹음을 모두 삭제했습니다'); go('#/app/login');
          });
        });
    }
  };
  document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || !ACT[el.dataset.act]) return; e.preventDefault(); ACT[el.dataset.act](el, e); });

  $('#resetBtn').addEventListener('click', () => {
    modal(`<h3>데모를 처음 상태로 되돌릴까요?</h3><p class="sub">이 브라우저에서 추가·수정한 기록, 녹음, 결제 내역이 모두 지워지고 시드 데이터로 돌아갑니다.</p><div class="btn-row mt"><button class="btn btn-ghost" data-close>취소</button><button class="btn btn-primary" id="rsGo">초기화</button></div>`,
      () => $('#rsGo').addEventListener('click', () => { S = fresh(); save(); closeModal(); toast('데모를 처음 상태로 되돌렸어요'); go('#/'); }));
  });

  resetUsageIfNewDay();
  render();
})();
