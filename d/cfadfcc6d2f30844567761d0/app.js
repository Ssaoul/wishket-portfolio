/* 품질 고도화 템플릿 콘솔 — 제안용 시안 (순수 JS, 외부 요청 없음) */
(function () {
  'use strict';
  const KEY = 'aiq-template-demo';
  const CK = Object.fromEntries(SEED.checkers.map(c => [c.id, c]));
  const DS = Object.fromEntries(SEED.datasets.map(d => [d.id, d]));
  const FIG = Object.fromEntries(SEED.figures.map(f => [f.id, f]));
  const clone = o => JSON.parse(JSON.stringify(o));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = s => document.querySelector(s);

  let S = load();
  function fresh() { const s = clone(SEED.state); s.v = SEED.v; return s; }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === SEED.v) return s; } catch (e) { /* 손상 시 시드로 */ }
    return fresh();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 저장 불가(사생활 모드 등) — 화면 상태는 유지 */ } }

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function now() {
    const d = new Date(); const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  function addRun(bundle, kind, result, ok) { S.runs.unshift({ id: 'r-' + (++S.seq), at: now(), bundle, kind, result, ok }); }

  /* ---------- 채점 판정 ---------- */
  function pass(id, v) { const c = CK[id]; return v != null && (c.op === '<=' ? v <= c.target : v >= c.target); }
  function fmt(id, v) {
    if (v == null) return '—';
    const c = CK[id];
    if (c.unit === '%') return Math.round(v) + '%';
    if (c.unit === '개') return (+v).toFixed(1) + '개';
    if (c.unit === '건/20') return `${v}/20건`;
    return v + c.unit;
  }
  function tgt(id) { const c = CK[id]; return (c.op === '<=' ? '≤ ' : '≥ ') + fmt(id, c.target); }
  const B = id => S.bundles.find(b => b.id === id);
  function passOf(b, vals) { return vals ? b.rubric.filter(id => pass(id, vals[id])).length : 0; }
  function passCount(b) { return passOf(b, b.after); }
  function allPass(b) { return !!b.after && passCount(b) === b.rubric.length; }
  // 행정서식은 발주 기준(통과율 95% 이상) 그대로 '평가 세트 20건 중 통과 건수'가 주 지표, 문항 묶음은 종합 점수
  const isForm = b => b.kind === '서식';
  const maxOf = b => isForm(b) ? b.evalSet.length : 100;
  const pct = (b, v = b.score) => b.before ? Math.round(v / maxOf(b) * 100) : 0;
  const PASS_PCT = 95;
  function mainMetric(b) {
    if (!b.before) return '평가 전';
    return isForm(b) ? `통과 ${b.score}/${maxOf(b)}건 (${pct(b)}%)` : `${b.score}점`;
  }
  const fromTo = (b, a, c) => b && isForm(b) ? `통과 ${a}→${c}건` : `${a}→${c}점`;
  const critLine = b => isForm(b) ? `기준 ${PASS_PCT}% (${CK.pass_rate.target}건 이상) · 세부 검사 ${passCount(b)}/${b.rubric.length} 충족` : `합격 기준 ${passCount(b)}/${b.rubric.length} 통과`;
  // 통과율 막대 — 서식은 95% 기준선 표시
  const metricBar = b => meter(b.before ? pct(b) : 0, allPass(b) ? 'ok' : 'warn', isForm(b) ? PASS_PCT : null);
  const wide = () => window.innerWidth > 560;
  const STATUS = {
    approved: ['승인됨', 'ok'], pending: ['승인 대기', 'info'], tuning: ['고도화 중', 'warn'],
    new: ['평가 전', 'violet'], rejected: ['반려 · 재고도화', 'bad']
  };
  const statusBadge = b => `<span class="badge ${STATUS[b.status][1]}">${STATUS[b.status][0]}</span>`;
  function bumpVersion(b) {
    const m = /^v(\d+)(?:\.(\d+))?$/.exec(b.version) || [0, 1, 0];
    b.version = `v${m[1]}.${(+(m[2] || 0)) + 1}`;
  }

  /* ---------- 아이콘 ---------- */
  const ICON = {
    home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
    box: 'M3 7l9-4 9 4-9 4-9-4zm0 0v10l9 4 9-4V7M12 11v10',
    plus: 'M12 5v14M5 12h14',
    play: 'M7 4l13 8-13 8z',
    loop: 'M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4',
    table: 'M3 5h18v14H3zM3 10h18M9 5v14',
    check: 'M4 12l5 5L20 6',
    image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9.5a1.5 1.5 0 1 0 0-.01',
    book: 'M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4zM5 16a4 4 0 0 1 4-4h10',
    clock: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
    doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
    q: 'M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'
  };
  const ic = (n, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" aria-hidden="true"><path d="${ICON[n]}" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  /* ---------- 라우터 ---------- */
  function parse() {
    const h = location.hash.slice(1) || '/home';
    const [p, q] = h.split('?');
    return { parts: p.split('/').filter(Boolean), query: Object.fromEntries(new URLSearchParams(q || '')) };
  }
  let timers = [];
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }

  function route(keep) {
    if (keep !== true) { clearTimers(); busy = false; if (G.phase >= 0 && G.phase < 4) G.phase = -1; if (X.phase < 4) X.phase = 4; }
    const { parts, query } = parse();
    if (query.role && (query.role === 'operator' || query.role === 'reviewer') && S.role !== query.role) { S.role = query.role; save(); }
    const r = parts[0] || 'home';
    const views = { home, bundles, bundle, 'new-bundle': newBundle, generate, optimize, scores, approvals, figures, figure, manual, runs };
    const fn = views[r] || home;
    $('#view').innerHTML = fn(parts, query);
    if (fn.after) fn.after(parts, query);
    renderChrome(r);
    centerMenus();
    window.scrollTo(0, 0);
  }
  // 모바일: 가로 스크롤 메뉴에서 현재 항목을 화면 안으로 옮기고, 양쪽에 더 있으면 ‹ › 페이드 표시.
  // 상단 메뉴·탭 모두 현재 항목을 가운데로 — 라벨이 페이드에 가려 잘리지 않게.
  // ‹ › 페이드가 붙으면 스크롤 폭이 바뀌므로 표시를 갱신한 뒤 한 번 더 맞춘다.
  function centerMenus() {
    const center = () => document.querySelectorAll('.sidenav, .tabs').forEach(el => {
      const on = el.querySelector('.on');
      if (on && el.scrollWidth > el.clientWidth) {
        const r = on.getBoundingClientRect(), p = el.getBoundingClientRect();
        const target = el.scrollLeft + (r.left - p.left) - (el.clientWidth - r.width) / 2;
        el.scrollLeft = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, target));
      }
    });
    center(); updScroll(); center(); updScroll();
    requestAnimationFrame(() => { center(); updScroll(); });
  }
  function updScroll() {
    document.querySelectorAll('.sidenav, .tabs').forEach(el => {
      el.classList.toggle('more', el.scrollWidth - el.clientWidth - el.scrollLeft > 6);
      el.classList.toggle('more-l', el.scrollLeft > 6);
    });
  }
  document.addEventListener('scroll', e => { if (e.target.classList && (e.target.classList.contains('sidenav') || e.target.classList.contains('tabs'))) updScroll(); }, true);
  window.addEventListener('resize', updScroll);
  // 다시 그릴 때 탭·메뉴의 가로 스크롤 위치를 유지한다 (가운데 정렬은 화면 이동 때만)
  function rerender() {
    const y = window.scrollY;
    const sl = [...document.querySelectorAll('.sidenav, .tabs')].map(el => el.scrollLeft);
    route(true);
    document.querySelectorAll('.sidenav, .tabs').forEach((el, i) => { if (sl[i] != null) el.scrollLeft = sl[i]; });
    updScroll();
    window.scrollTo(0, y);
  }

  function renderChrome(r) {
    document.querySelectorAll('.roles button').forEach(b => b.classList.toggle('on', b.dataset.role === S.role));
    const pend = S.approvals.filter(a => a.status === 'pending').length;
    const op = [
      ['grp', '살펴보기'], ['home', '홈', 'home'], ['bundles', '묶음 목록', 'box'], ['scores', '점수표', 'table'],
      ['grp', '운영'], ['generate', '생성·채점 실행', 'play'], ['optimize', '자동 고도화', 'loop'], ['new-bundle', '새 묶음 추가', 'plus'], ['figures', '그림 자료', 'image'],
      ['grp', '검수·기록'], ['approvals', '승인함', 'check'], ['runs', '실행 기록', 'clock'], ['manual', '새 묶음 절차서', 'book']
    ];
    const rv = [
      ['grp', '검수'], ['home', '홈', 'home'], ['approvals', '승인함', 'check'], ['scores', '점수표', 'table'],
      ['grp', '참고'], ['bundles', '묶음 목록', 'box'], ['figures', '그림 자료', 'image'], ['runs', '실행 기록', 'clock']
    ];
    const map = { bundle: 'bundles', figure: 'figures' };
    const cur = map[r] || r;
    $('#nav').innerHTML = (S.role === 'reviewer' ? rv : op).map(n => n[0] === 'grp'
      ? `<div class="grp">${n[1]}</div>`
      : `<a href="#/${n[0]}" class="${cur === n[0] ? 'on' : ''}">${ic(n[2])}${n[1]}${n[0] === 'approvals' && pend ? `<span class="cnt">${pend}</span>` : ''}</a>`).join('');
  }

  /* ---------- 공통 조각 ---------- */
  function meter(v, cls = '', mark = null) { return `<div class="meter ${cls}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i>${mark != null ? `<em style="left:${mark}%" title="기준 ${mark}%"></em>` : ''}</div>`; }
  function scoreTable(b, opts = {}) {
    if (!b.before) return `<div class="empty">${ic('table', 34)}<b>아직 평가 전입니다</b>평가 세트를 한 번 실행하면 항목별 점수표가 만들어집니다.</div>`;
    // opts.from: 비교 기준 값(기본 = 고도화 전) · opts.fromLabel / opts.toLabel: 열 이름
    const from = opts.from || b.before, fromL = opts.fromLabel || '고도화 전', toL = opts.toLabel || '현재';
    const badge = ok => ok ? '<span class="badge ok">통과</span>' : '<span class="badge bad">미달</span>';
    const rows = b.rubric.map(id => {
      const ok = pass(id, b.after[id]);
      const moved = opts.from && from[id] !== b.after[id];
      return `<tr class="${ok ? '' : 'hl'}">
        <td data-label="합격 기준"><div><b>${esc(CK[id].name)}</b><div class="small muted">${CK[id].how}</div></div></td>
        <td class="num" data-label="${esc(fromL)}">${fmt(id, from[id])}</td>
        <td class="num" data-label="${esc(toL)}">${moved ? `<b class="up">${fmt(id, b.after[id])}</b>` : fmt(id, b.after[id])}</td>
        <td class="num" data-label="기준">${tgt(id)}</td>
        <td data-label="결과">${badge(ok)}</td></tr>`;
    }).join('');
    const full = `<div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>합격 기준</th><th class="num">${esc(fromL)}</th><th class="num">${esc(toL)}</th><th class="num">기준</th><th>결과</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    if (!opts.compact) return full;
    // 모바일 — 기준·현재·결과 3열 축약표 (한 화면에 8행이 다 보이게)
    const mini = `<table class="tbl mini-score"><thead><tr><th>기준</th><th class="num">${esc(toL)}</th><th>결과</th></tr></thead><tbody>${b.rubric.map(id => {
      const ok = pass(id, b.after[id]);
      const moved = opts.from && from[id] !== b.after[id];
      return `<tr class="${ok ? '' : 'hl'}"><td><b>${esc(CK[id].name)}</b><div class="small muted">기준 ${tgt(id)}</div></td><td class="num">${fmt(id, b.after[id])}${moved ? `<div class="small muted">${esc(fromL.replace(/\(.*\)/, ''))} ${fmt(id, from[id])}</div>` : ''}</td><td>${badge(ok)}</td></tr>`;
    }).join('')}</tbody></table>`;
    return `<div class="only-wide">${full}</div><div class="only-narrow tbl-wrap">${mini}</div>`;
  }
  function chips(list, cur, hrefFn) {
    return `<div class="row">${list.map(b => `<a class="btn sm ${b.id === cur ? '' : 'ghost'}" href="${hrefFn(b)}">${esc(b.name)}</a>`).join('')}</div>`;
  }
  // ' · ' 로 나뉜 결과 문구를 조각 단위로만 줄바꿈 (숫자와 단위가 갈라지지 않게)
  const segs = s => String(s).split(' · ').map(x => `<span class="nw">${esc(x)}</span>`).join(' · ');
  const kindIco = b => b.codeChange === 0 ? 'n' : (b.kind === '서식' ? 'f' : 'q');

  /* ---------- 홈 ---------- */
  // 요구사항 대응표 묶음 — [제목, 시작, 끝] (home() 의 reqs 순서 기준)
  const REQ_GROUPS = [
    ['2-1 공통 엔진 (분석·자료 찾기·생성·채점)', 0, 6],
    ['2-2 자동 고도화 반복 도구', 6, 9],
    ['2-3~2-5 묶음 3개 (한국사·행정서식·세 번째 과목)', 9, 18],
    ['2-6 그림 자료 자동 추출·삽입', 18, 22]
  ];
  function home() {
    const pend = S.approvals.filter(a => a.status === 'pending').length;
    const passed = S.bundles.filter(allPass).length;
    const figN = SEED.figures.length;
    const reviewer = S.role === 'reviewer';
    const third = B('world-history');
    const steps = [
      ['묶음 하나가 ‘데이터 + 설정 파일’인지 확인', '한국사 묶음의 설정 파일을 열어 지시문·검색 조건·합격 기준이 어디 있는지 봅니다.', '#/bundle/kor-history?tab=config&role=operator'],
      ['한국사 20문항 — 자료 찾기 → 고쳐 쓰기 전·후', '1단계에서 검색된 기출 8건과 출제 분포, 걸린 문항만 고쳐 쓴 전·후, 20문항 전체 상세(카드를 누르면 해당 문항으로 이동)를 봅니다.', '#/generate?bundle=kor-history&role=operator'],
      ['행정서식 — 양식 원본 vs 생성 결과 → 고도화 → 승인', '서식 5종의 원본 양식과 생성 결과를 나란히 비교한 뒤, 자동 고도화에서 ‘남은 후보 모두 실행’ → 통과 20/20건 → 승인 요청 → 검수 담당으로 승인.', '#/bundle/admin-forms?tab=layout&form=f5&role=operator'],
      ['세 번째 묶음(세계사) — 엔진 코드 0줄', '데이터 + 설정 파일만으로 추가해 생성·채점·점수표·승인까지 끝난 결과를 봅니다. 네 번째(사회·문화)는 직접 추가해 보세요.', third ? '#/bundle/world-history?tab=overview&role=operator' : '#/new-bundle?role=operator'],
      ['수학·과학 그림 — 기출 PDF 추출 → 변형 문항 삽입', '기출 페이지에서 그림 영역을 잘라 문항 번호·단원 이름표로 저장하고, 수학Ⅱ 미분·물리학Ⅰ 역학 변형 20문항에 다시 그려 넣는 과정을 봅니다.', '#/figures?tab=extract&role=operator']
    ];
    const reqs = [
      ['묶음 구조: 과목·서식 = 데이터 + 설정 파일 한 묶음', '#/bundle/kor-history?tab=config', '묶음 상세 › 설정 파일'],
      ['데이터 분석: 출제 통계·패턴 추출', '#/bundle/kor-history?tab=data', '묶음 상세 › 원본 데이터 분석 (시대·성취기준·연도별 분포)'],
      ['자료 찾기: RAG 기반 검색', '#/generate?bundle=kor-history', '생성·채점 실행 › 1단계 자료 찾기 결과 (기출 8건·분포)'],
      ['생성 및 고쳐 쓰기: 생성 후 채점에서 걸린 항목만 고쳐 쓰기', '#/generate?bundle=kor-history', '생성·채점 실행 › 고쳐 쓰기 전·후'],
      ['자동 채점: 규칙 검사 + LLM 채점, 점수표 산출', '#/bundle/kor-history?tab=rubric', '묶음 상세 › 합격 기준'],
      ['(사전 질문 2) RAG 정확도를 숫자로', '#/generate?bundle=kor-history', '생성·채점 실행 › 자료 찾기 Recall@8 · MRR (전 → 후)'],
      ['평가 세트 실행: 평가 세트를 돌려 점수가 낮은 항목 탐지', '#/optimize?bundle=admin-forms', '자동 고도화 › 점수 낮은 항목'],
      ['설정 변경 시도 / 설정 채택: 점수가 오른 설정만 남김', '#/optimize?bundle=kor-history', '자동 고도화 › 시도 기록'],
      ['승인: 사람은 결과 점수표만 보고 승인', '#/approvals?role=reviewer', '승인함 (검수 담당)'],
      ['같은 조건으로 연달아 2번 생성해 2번 모두 기준 충족', '#/generate?bundle=kor-history', '생성·채점 실행 › 2회 연속'],
      ['행정서식 묶음 (대표 서식 5종 × 입력 예시 4개, 20건)', '#/bundle/admin-forms?tab=evalset', '행정서식 › 평가 세트 20건'],
      ['양식 재현: 양식의 칸·순서·표 구조 그대로 유지', '#/bundle/admin-forms?tab=layout&form=f5', '행정서식 › 양식 원본 vs 생성 결과 (회의록 · 표 3개)'],
      ['합격 기준: 통과율 95% 이상', '#/scores?bundle=admin-forms', '점수표 › 행정서식 (통과 건수 / 기준 95%)'],
      ['묶음 추가: 코드 수정 0, 데이터 + 설정 파일만으로 추가', '#/bundle/world-history?tab=overview', '세계사 묶음 › 엔진 코드 0줄'],
      ['묶음 추가: 코드 수정 0, 데이터 + 설정 파일만으로 추가 — 직접 해 보기', '#/new-bundle?fill=ds-social&role=operator', '새 묶음 추가 › 데이터 선택 → 설정 채움 → 검사기 고르기'],
      ['동작 시연: 생성·채점·점수표까지 실행 (세 번째 묶음)', '#/generate?bundle=world-history', '생성·채점 실행 › 세계사'],
      ['새 묶음 추가 절차서: 데이터 넣는 형식, 설정 쓰는 법, 한 줄 실행 명령', '#/manual', '새 묶음 절차서'],
      ['실패 원인 분석 보고서', '#/bundle/kor-history?tab=report', '묶음 상세 › 실패 원인 보고서 (hwpx)'],
      ['그림 추출: 기출 PDF에서 문항 그림을 문항 단위로 자동 추출', '#/figures?tab=extract', '그림 자료 › 기출 PDF 그림 추출'],
      ['그림 저장: 문항 번호·단원 이름표와 함께 DB 저장', '#/figures', `그림 자료 › 라이브러리 (${figN}개)`],
      ['재조판: 수치·표시가 바뀌면 그림도 그에 맞게 다시 그려 삽입', '#/figure/fig-01', '그림 상세 › 수치 바꾸기'],
      ['그림이 필요한 문항 100% 삽입, 화면과 한글(hwpx) 출력에 같은 그림', '#/figures?tab=insert&v=m3', '그림 자료 › 변형 문항 삽입 (화면 = hwpx)']
    ];
    // 최근 실행은 한 묶음이 독차지하지 않게 묶음당 최대 2건
    const recent = [];
    S.runs.forEach(r => { if (recent.length < 4 && recent.filter(x => x.bundle === r.bundle).length < 2) recent.push(r); });
    return `
    <div class="page-head"><div><h1>${reviewer ? '검수할 점수표가 여기 모입니다' : '품질 고도화 현황'}</h1>
      <p>과목·서식 하나 = 데이터 + 설정 파일 한 묶음. 공통 엔진이 분석 → 생성 → 채점 → 고쳐 쓰기를 하고, 사람은 점수표만 보고 승인합니다.</p></div></div>
    <div class="grid g4">
      <div class="card kpi"><div class="lbl">등록된 묶음</div><div class="val">${S.bundles.length}<small>개</small></div><div class="sub">문항 ${S.bundles.filter(b => b.kind === '문항').length} · 서식 ${S.bundles.filter(b => b.kind === '서식').length}</div></div>
      <div class="card kpi"><div class="lbl">합격 기준 모두 통과</div><div class="val">${passed}<small>/ ${S.bundles.length}</small></div><div class="sub">항목별 기준 전부 충족한 묶음</div></div>
      <div class="card kpi"><div class="lbl">승인 대기</div><div class="val">${pend}<small>건</small></div><div class="sub">${pend ? '<a href="#/approvals">승인함 열기 →</a>' : '대기 중인 요청 없음'}</div></div>
      <div class="card kpi"><div class="lbl">추출된 그림 자료</div><div class="val">${figN}<small>개</small></div><div class="sub">수학 ${SEED.figures.filter(f => f.subject === '수학').length} · 과학 ${SEED.figures.filter(f => f.subject === '과학').length} · <a href="#/figures">라이브러리에서 ${figN}개 보기 →</a></div></div>
    </div>
    <div class="grid g2 mt">
      <div class="card guide">
        <div class="card-head"><h2>시연 가이드 — 이렇게 눌러 보세요</h2><span class="badge info">약 3분</span></div>
        <ol class="steps">${steps.map(s => `<li><div><b>${s[0]}</b><span>${s[1]}</span></div><a class="btn sm ghost" href="${s[2]}">열기</a></li>`).join('')}</ol>
        <p class="small muted mt-s">처음 상태로 돌리려면 오른쪽 위 ‘데모 초기화’를 누르세요.</p>
      </div>
      <div class="card">
        <div class="card-head"><h2>묶음별 현재 점수</h2><a href="#/scores" class="small">점수표 전체 →</a></div>
        ${S.bundles.map(b => `<div class="mt-s"><div class="row"><a href="#/bundle/${b.id}"><b>${esc(b.name)}</b></a> ${statusBadge(b)}${b.codeChange === 0 ? '<span class="badge violet">코드 수정 0</span>' : ''}<span class="spacer"></span>
          <span class="small">${!b.before ? '평가 전' : isForm(b) ? `통과 <b>${b.score}/${maxOf(b)}건 (${pct(b)}%)</b> <span class="muted">/ 기준 ${PASS_PCT}%</span>` : `${b.scoreBefore}<span class="arrow">→</span><b>${b.score}점</b>`}</span></div>
          ${metricBar(b)}<div class="small muted">${isForm(b) ? `평가 세트 20건 중 모든 검사를 통과한 건수 · 세부 검사 ${passCount(b)}/${b.rubric.length} 충족` : `합격 기준 ${passCount(b)}/${b.rubric.length} 통과 · ${esc(b.target)}`}</div></div>`).join('')}
        <hr class="sep">
        <h3>최근 실행</h3>
        <ul class="runlist mt-s">${recent.map(r => `<li><div class="row"><b class="nw">${esc((B(r.bundle) || {}).name || r.bundle)}</b><span class="badge">${esc(r.kind)}</span><span class="spacer"></span><span class="small muted nw">${r.at}</span></div>
          <div class="small">${segs(r.result)}</div></li>`).join('')}</ul>
        <a href="#/runs" class="small">실행 기록 전체 →</a>
      </div>
    </div>
    <div class="card mt">
      <div class="card-head"><div><h2>요구사항 ↔ 화면 대응표</h2><p>발주서 문구 그대로, 시안의 어느 화면에서 확인할 수 있는지 정리했습니다.${wide() ? '' : ' 묶음 이름을 누르면 펼쳐집니다.'}</p></div></div>
      ${REQ_GROUPS.map(([title, from, to]) => {
        const g = reqs.slice(from, to);
        return `<details class="reqgrp" ${wide() ? 'open' : ''}><summary><b>${esc(title)}</b><span class="spacer"></span><span class="badge">${g.length}개</span></summary>
        <div class="tbl-wrap"><table class="tbl reqtbl"><thead><tr><th style="width:60%">발주서 요구사항</th><th>확인 화면</th></tr></thead><tbody>
        ${g.map(r => `<tr><td>${esc(r[0])}</td><td><a href="${r[1]}">${esc(r[2])} →</a></td></tr>`).join('')}
        </tbody></table></div></details>`;
      }).join('')}
    </div>`;
  }

  /* ---------- 묶음 목록 ---------- */
  function bundles() {
    const op = S.role === 'operator';
    return `
    <div class="page-head"><div><h1>묶음 목록</h1><p>각 묶음은 같은 공통 엔진을 씁니다. 다른 것은 데이터와 설정 파일뿐입니다.</p></div>
      ${op ? `<a class="btn" href="#/new-bundle">${ic('plus', 16)}새 묶음 추가</a>` : ''}</div>
    <div class="grid g3">
      ${S.bundles.map(b => `<a class="card bundle-card" href="#/bundle/${b.id}" style="color:inherit;text-decoration:none">
        <div class="top"><div class="bundle-ico ${kindIco(b)}">${ic(b.kind === '서식' ? 'doc' : 'q', 22)}</div>
          <div style="min-width:0"><h3>${esc(b.name)}</h3><div class="small muted">${esc(b.target)}</div></div></div>
        <div class="row">${statusBadge(b)}<span class="badge">${esc(b.version)}</span>${b.codeChange === 0 ? '<span class="badge violet">엔진 코드 수정 0줄</span>' : ''}</div>
        <div class="files"><span class="file">bundle.yaml</span><span class="file">data/</span><span class="file kr">합격 기준</span><span class="file">evalset.jsonl</span></div>
        <div><div class="row small"><span>${isForm(b) ? '평가 세트 통과' : '종합 점수'}</span><span class="spacer"></span><b>${mainMetric(b)}</b>${isForm(b) && b.before ? `<span class="muted">/ 기준 ${PASS_PCT}%</span>` : ''}</div>${metricBar(b)}
          <div class="small muted mt-s">${isForm(b) ? `세부 검사 ${passCount(b)}/${b.rubric.length} 충족` : `합격 기준 ${passCount(b)}/${b.rubric.length} 통과`} · 데이터: ${esc(b.dataset)}</div></div>
      </a>`).join('')}
      ${op ? `<a class="card add-card" href="#/new-bundle"><div>${ic('plus', 30)}<h3 class="mt-s">새 묶음 추가</h3><p class="small muted">데이터 고르고 설정만 채우면 됩니다<br>코드 수정 없음</p></div></a>` : ''}
    </div>`;
  }

  /* ---------- 묶음 상세 ---------- */
  function yaml(b) {
    const L = [];
    const c = (k, v, cm, ind = 0) => L.push(`${'  '.repeat(ind)}<span class="k">${k}</span>: ${v === '' ? '' : `<span class="${typeof v === 'number' ? 'n' : 's'}">${esc(typeof v === 'string' && /[:#]/.test(v) ? '"' + v + '"' : v)}</span>`}${cm ? `  <span class="c"># ${esc(cm)}</span>` : ''}`);
    // 키는 엔진이 읽는 이름이라 영문 그대로 두고, 모든 키에 우리말 설명을 붙인다
    L.push(`<span class="c"># ${esc(b.name)} — 이 파일과 data/ 폴더가 묶음의 전부입니다</span>`);
    c('id', b.id, '묶음 폴더 이름'); c('name', b.name, '화면에 보이는 이름'); c('kind', b.kind === '서식' ? 'form' : 'question', `종류: ${b.kind}`);
    c('data', '', '원본 데이터'); c('source', `bundles/${b.id}/data/`, b.dataset, 1);
    c('format', '', '형식 규칙'); c('count', b.config.count, '한 번에 만들 문항·서식 수', 1);
    if (b.config.choices) c('choices', b.config.choices, '선지 수', 1);
    c('format_rules', `bundles/${b.id}/format.md`, '시험지·양식 형식 정본', 1);
    c('retrieve', '', '자료 찾기'); c('top_k', b.config.topK, '자료 찾기 상위 N건', 1); c('filter', b.config.retrievalFilter, '검색 조건', 1);
    c('generate', '', '생성'); c('prompt', b.config.prompt, '지시문', 1); c('examples', b.config.examples, '예시 수', 1); c('temperature', b.config.temperature, '생성 온도 · 낮을수록 안정적', 1);
    L.push('<span class="k">rubric</span>:  <span class="c"># 합격 기준 — 검사기는 공통 엔진에 있고 여기선 고르기만</span>');
    b.rubric.forEach(id => L.push(`  - <span class="k">check</span>: <span class="s">${id}</span>  <span class="k">pass</span>: <span class="s">"${CK[id].op} ${CK[id].target}"</span>  <span class="c"># ${esc(CK[id].name)}</span>`));
    c('evalset', `bundles/${b.id}/evalset.jsonl`, `평가 세트 · ${evalDesc(b)}`);
    return L.join('\n');
  }
  function bars(list, unit) {
    const max = Math.max(...list.map(x => x[1]));
    return `<div class="bars">${list.map(([k, v]) => `<div class="bar-row"><span>${esc(k)}</span>${meter(v / max * 100)}<span class="small" style="text-align:right">${v.toLocaleString()}${unit}</span></div>`).join('')}</div>`;
  }
  // 시대 × 연도 출제 수 — 진할수록 많이 출제
  function heat(h) {
    const max = Math.max(...h.rows.flatMap(r => r[1]));
    return `<div class="heat-wrap"><table class="heat"><thead><tr><th></th>${h.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
      ${h.rows.map(([l, vs]) => `<tr><th>${esc(l)}</th>${vs.map(v => `<td style="background:rgba(43,90,140,${(0.08 + 0.72 * v / max).toFixed(2)});color:${v / max > 0.6 ? '#fff' : 'var(--text)'}">${v}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
  }
  function bundle(parts, q) {
    const b = B(parts[1]);
    if (!b) return `<div class="card empty">${ic('box', 34)}<b>묶음을 찾을 수 없습니다</b><a href="#/bundles">묶음 목록으로</a></div>`;
    const tab = q.tab || 'overview';
    const op = S.role === 'operator';
    const T = [['overview', '개요·점수표'], ...(isForm(b) ? [['layout', '양식 재현 대조']] : []), ['config', '설정 파일'], ['data', '원본 데이터 분석'], ['rubric', '합격 기준'], ['evalset', '평가 세트'], ['report', '실패 원인 보고서']];
    let body = '';
    if (tab === 'report') body = report(b);
    else if (tab === 'layout' && isForm(b)) body = layoutTab(b, q.form);
    else if (tab === 'overview' || tab === 'layout') {
      body = `<div class="grid g3">
        ${isForm(b)
          ? `<div class="card kpi"><div class="lbl">평가 세트 통과 (주 지표)</div><div class="val">${b.before ? `${b.score}<small>/ ${maxOf(b)}건 · ${pct(b)}%</small>` : '—'}</div><div class="sub">${b.before ? `기준 ${PASS_PCT}% (${CK.pass_rate.target}건 이상) · 고도화 전 ${b.scoreBefore}건` : '평가 세트 실행 필요'}</div>${b.before ? metricBar(b) : ''}</div>`
          : `<div class="card kpi"><div class="lbl">종합 점수</div><div class="val">${b.before ? `${b.score}<small>점</small>` : '—'}</div><div class="sub">${b.before ? `고도화 전 ${b.scoreBefore}점` : '평가 세트 실행 필요'}</div></div>`}
        <div class="card kpi"><div class="lbl">${isForm(b) ? '세부 검사' : '합격 기준'}</div><div class="val">${passCount(b)}<small>/ ${b.rubric.length} ${isForm(b) ? '충족' : '통과'}</small></div><div class="sub">${allPass(b) ? '모두 통과' : '미달 항목은 아래 노란 줄'}</div></div>
        <div class="card kpi"><div class="lbl">엔진 코드 변경</div><div class="val">${b.codeChange === 0 ? '0<small>줄</small>' : '—'}</div><div class="sub">${b.codeChange === 0 ? '데이터 + 설정 파일만으로 추가됨' : esc(b.added)}</div></div>
      </div>
      ${b.codeChange === 0 ? zeroProof(b) : ''}
      <div class="card mt"><div class="card-head"><div><h2>점수표 (전·후)</h2><p>${evalDesc(b)}을 돌린 결과입니다.</p></div>
        ${op ? `<div class="row"><button class="btn ghost sm" data-act="evaluate" data-id="${b.id}">${ic('play', 14)}평가 세트 실행</button>${b.before ? `<a class="btn sm" href="#/optimize?bundle=${b.id}">${ic('loop', 14)}자동 고도화</a>` : ''}</div>` : ''}</div>
        <div id="evalArea">${scoreTable(b)}</div>
        ${b.dirty ? '<div class="callout warn mt">설정이 바뀌었습니다. 평가 세트를 다시 실행해 점수를 확인하세요.</div>' : ''}
      </div>`;
    } else if (tab === 'config') {
      body = `<div class="grid g2">
        <div class="card"><div class="card-head"><div><h2>설정 바꾸기</h2><p>코드가 아니라 이 값들만 바꿉니다. 저장하면 버전이 올라갑니다.</p></div></div>
          <div class="field"><label for="c-prompt">지시문 (AI에게 주는 작성 규칙)</label><textarea id="c-prompt" ${op ? '' : 'disabled'}>${esc(b.config.prompt)}</textarea></div>
          <div class="grid g3" style="gap:10px">
            <div class="field"><label for="c-ex">예시 수</label><input id="c-ex" type="number" min="0" max="12" value="${b.config.examples}" ${op ? '' : 'disabled'}></div>
            <div class="field"><label for="c-topk">자료 찾기 상위</label><input id="c-topk" type="number" min="1" max="20" value="${b.config.topK}" ${op ? '' : 'disabled'}></div>
            <div class="field"><label for="c-temp">온도</label><input id="c-temp" type="number" step="0.1" min="0" max="1" value="${b.config.temperature}" ${op ? '' : 'disabled'}></div>
          </div>
          <div class="field"><label for="c-filter">검색 조건</label><input id="c-filter" type="text" value="${esc(b.config.retrievalFilter)}" ${op ? '' : 'disabled'}></div>
          ${op ? `<button class="btn" data-act="saveConfig" data-id="${b.id}">설정 저장</button>` : '<p class="small muted">검수 담당은 읽기만 가능합니다.</p>'}
          ${b.changes && b.changes.length ? `<hr class="sep"><h3>변경 이력</h3><ul class="small">${b.changes.slice(-5).reverse().map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
        </div>
        <div class="card"><div class="card-head"><div><h2>설정 파일 미리보기</h2><p><code>bundles/${b.id}/bundle.yaml</code> · ${esc(b.version)}</p></div></div>
          <pre class="code">${yaml(b)}</pre>
          <div class="callout mt">공통 엔진(분석·자료 찾기·생성·채점·고쳐 쓰기)은 이 파일을 읽기만 합니다. 과목 이름이 엔진 코드에 한 줄도 없습니다.</div>
        </div></div>`;
    } else if (tab === 'data') {
      const a = b.analysis;
      const form = isForm(b);
      body = `<div class="grid g4 data-kpi">
          <div class="card kpi"><div class="lbl">원본 데이터</div><div class="val">${a.total.toLocaleString()}<small>건</small></div><div class="sub">${esc(b.dataset)}</div></div>
          <div class="card kpi"><div class="lbl">${form ? '서식 종류' : '시대·단원'}</div><div class="val">${a.byEra.length}<small>개</small></div><div class="sub">가장 많음: ${esc(a.byEra.slice().sort((x, y) => y[1] - x[1])[0][0])}</div></div>
          <div class="card kpi"><div class="lbl">${form ? '업무 분류' : '성취기준 코드'}</div><div class="val">${(a.byStd || []).length}<small>개</small></div><div class="sub">이름표 기준 자동 집계</div></div>
          <div class="card kpi"><div class="lbl">추출한 패턴</div><div class="val">${a.pattern.length}<small>개</small></div><div class="sub">지시문·검사 기준의 근거</div></div></div>
        <div class="grid g2 mt">
        <div class="card"><div class="card-head"><div><h2>${form ? '서식 종류별 문서 수' : '시대·단원별 출제 분포'}</h2><p>원본 ${a.total.toLocaleString()}건 자동 집계</p></div></div>${bars(a.byEra, '건')}</div>
        ${a.byStd ? `<div class="card"><div class="card-head"><div><h2>${form ? '업무 분류별 문서 수' : '성취기준별 출제 분포'}</h2><p>${form ? '학교 업무 분류 이름표 기준' : '기출 DB의 성취기준 코드 이름표 기준'}</p></div></div>${bars(a.byStd, '건')}</div>` : ''}
        ${a.heat ? `<div class="card"><div class="card-head"><div><h2>연도별 출제 통계</h2><p>${esc(a.heat.title)} · 진할수록 많이 출제</p></div></div>${heat(a.heat)}</div>` : ''}
        <div class="card"><div class="card-head"><h2>${form ? '양식 구조 유형' : '출제 유형 비율'}</h2></div>${bars(a.byType, '%')}
          <hr class="sep"><h3>자동 추출한 출제 패턴</h3><ul class="small">${a.pattern.map(p => `<li>${esc(p)}</li>`).join('')}</ul>
          <p class="small muted">이 패턴은 생성 지시문과 오답 검사 기준을 정할 때 근거로 쓰입니다.</p></div></div>`;
    } else if (tab === 'rubric') {
      body = `<div class="card"><div class="card-head"><div><h2>합격 기준 (채점 항목)</h2><p>규칙 검사는 코드로 정확히, 판단이 필요한 항목은 LLM이 채점합니다.</p></div></div>
        <div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>항목</th><th>채점 방식</th><th>기준</th><th>무엇을 보나</th></tr></thead><tbody>
        ${b.rubric.map(id => `<tr><td data-label="항목"><div><b>${esc(CK[id].name)}</b><div class="small muted"><code>${id}</code></div></div></td><td data-label="방식"><span class="badge ${CK[id].how === '규칙 검사' ? 'info' : 'violet'}">${CK[id].how}</span></td><td data-label="기준" class="num">${tgt(id)}</td><td data-label="설명" class="small">${esc(CK[id].desc)}</td></tr>`).join('')}
        </tbody></table></div>
        <div class="callout mt">검사기 ${SEED.checkers.length}종은 공통 엔진에 있습니다. 새 묶음은 이 중에서 고르고 기준값만 적습니다.</div></div>`;
    } else {
      body = `<div class="card"><div class="card-head"><div><h2>평가 세트 — ${evalDesc(b)}</h2><p>입력 + 기대 결과. 전체 ${b.evalSet.length}건을 모두 표시합니다. 자동 고도화는 이 세트로 점수를 잽니다.</p></div><span class="file">evalset.jsonl</span></div>
        <div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th class="nw">번호</th><th>입력 조건</th><th>기대 결과</th>${isForm(b) ? '<th class="nw">양식 대조</th>' : ''}</tr></thead><tbody>
        ${b.evalSet.map(e => { const ft = isForm(b) && b.formTypes.find(f => baseName(f) === e.form); return `<tr><td data-label="번호"><code>${e.id}</code></td><td data-label="입력">${esc(e.input)}</td><td data-label="기대 결과">${esc(e.expect)}</td>${ft ? `<td data-label="양식 대조"><a class="nw" href="#/bundle/${b.id}?tab=layout&form=${ft.id}">원본 vs 생성 →</a></td>` : ''}</tr>`; }).join('')}
        </tbody></table></div></div>`;
    }
    return `<div class="crumb"><a href="#/bundles">묶음 목록</a> › ${esc(b.name)}</div>
      <div class="page-head"><div><div class="row"><h1>${esc(b.name)}</h1>${statusBadge(b)}<span class="badge">${esc(b.version)}</span>${b.codeChange === 0 ? '<span class="badge violet">엔진 코드 수정 0줄</span>' : ''}</div>
      <p>${esc(b.target)} · 데이터: ${esc(b.dataset)}</p></div>
      <div class="row">${op ? `<a class="btn ghost" href="#/generate?bundle=${b.id}">${ic('play', 15)}생성 실행</a>` : ''}</div></div>
      <div class="tabs">${T.map(t => `<a href="#/bundle/${b.id}?tab=${t[0]}" class="${tab === t[0] ? 'on' : ''}">${t[1]}</a>`).join('')}</div>${body}`;
  }

  function evalDesc(b) {
    return b.kind === '서식' ? `평가 세트 ${b.evalSet.length}건 (대표 서식 5종 × 입력 예시 4개)`
      : `평가 세트 ${b.evalSet.length}개 조건 (조건마다 ${b.config.count}문항 생성 · 총 ${b.evalSet.length * b.config.count}문항 채점)`;
  }
  function zeroProof(b) {
    return `<div class="card mt"><div class="card-head"><div><h2>엔진 코드 수정 0줄 — 증빙</h2><p>이 묶음은 ‘새 묶음 추가’ 화면에서 데이터 + 설정 파일만으로 추가했습니다.</p></div><span class="zero">엔진 코드 변경 <b>0</b>줄</span></div>
      <div class="grid g2">
        <pre class="code"><span class="c">$ git diff --stat main -- engine/</span>
<span class="c"># (출력 없음 — 엔진 변경 0줄)</span>
<span class="c">$ git status --short bundles/</span>
<span class="s">A  bundles/${esc(b.id)}/bundle.yaml</span>
<span class="s">A  bundles/${esc(b.id)}/format.md</span>
<span class="s">A  bundles/${esc(b.id)}/data/source.yaml</span>
<span class="s">A  bundles/${esc(b.id)}/evalset.jsonl</span></pre>
        <ol class="small" style="margin:0;padding-left:18px">
          <li>새 묶음 추가 — ${esc(b.dataset)} 선택, 설정 채움, 검사기 ${b.rubric.length}종 선택</li>
          <li>평가 세트 실행 — 첫 점수 ${b.scoreBefore}점</li>
          <li>자동 고도화 ${b.trials.length}회 — 오른 설정 ${b.trials.filter(t => t.adopted).length}개만 남김 → ${b.score}점</li>
          <li>같은 조건 2회 연속 생성 — 2회 모두 통과 (<a href="#/generate?bundle=${b.id}">결과 보기</a>)</li>
          <li>검수 담당이 점수표만 보고 ${b.status === 'approved' ? '승인 완료' : '승인 대기'}</li>
        </ol></div></div>`;
  }
  function report(b) {
    if (!b.before) return `<div class="card empty">${ic('doc', 34)}<b>아직 보고서가 없습니다</b>평가 세트를 한 번 실행하면 실패 원인 분석 보고서가 만들어집니다.</div>`;
    const fails = b.rubric.filter(id => !pass(id, b.before[id]));
    const next = id => (b.candidates || []).find(c => c.effects && id in c.effects);
    const rows = fails.map(id => {
      const ok = pass(id, b.after[id]);
      const fix = (b.fixes && b.fixes[id]) || '자동 고도화에서 채택된 설정';
      const n = next(id);
      return `<tr><td data-label="실패 유형"><b>${esc(CK[id].name)}</b></td><td class="num" data-label="고도화 전">${fmt(id, b.before[id])}</td><td class="num" data-label="현재">${fmt(id, b.after[id])}</td>
        <td data-label="원인" class="small">${esc(CK[id].cause)}</td>
        <td data-label="해결" class="small"><div>${ok ? `<span class="badge ok">해결</span> ${esc(fix)}` : `<span class="badge warn">미해결</span> ${n ? `다음 후보: ${esc(n.change)}` : '추가 후보 필요'}`}</div></td></tr>`;
    }).join('');
    const solved = fails.filter(id => pass(id, b.after[id])).length;
    return `<div class="card"><div class="card-head"><div><h2>실패 원인 분석 보고서</h2><p>고도화 전 평가에서 걸린 항목을 원인별로 묶고, 어떤 설정 변경으로 풀었는지 적습니다. ${evalDesc(b)} 기준.</p></div>
        <div class="row"><span class="badge ${solved === fails.length ? 'ok' : 'warn'}">원인 ${fails.length}개 중 ${solved}개 해결</span><button class="btn sm" data-act="exportHwpx" data-id="${b.id}">${ic('doc', 14)}한글(hwpx)로 내보내기</button></div></div>
      ${fails.length ? `<div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>실패 유형</th><th class="num">고도화 전</th><th class="num">현재</th><th>원인</th><th>해결한 설정 변경</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="callout ok">고도화 전 평가에서도 걸린 항목이 없습니다.</div>'}
      </div>
      <div class="card mt"><div class="card-head"><div><h2>한글(hwpx) 출력 미리보기</h2><p>보고서는 운영 중인 한글(hwpx) 출력 기능으로 그대로 내보냅니다. 새 출력 코드를 만들지 않습니다.</p></div><span class="file">reports/${esc(b.id)}-${esc(b.version)}.hwpx</span></div>
        <div class="paper"><div style="text-align:center;font-weight:700;font-size:17px">${esc(b.name)} 실패 원인 분석 보고서</div>
          <p class="small" style="text-align:center;margin:4px 0 12px">설정 ${esc(b.version)} · ${isForm(b) ? `평가 세트 ${fromTo(b, b.scoreBefore, b.score)} (기준 ${PASS_PCT}%)` : `종합 ${b.scoreBefore}점 → ${b.score}점`} · ${critLine(b)}</p>
          <table class="formsheet"><tbody>${fails.map((id, i) => `<tr><th>${i + 1}. ${esc(CK[id].name)}</th><td>${esc(CK[id].cause)} → ${pass(id, b.after[id]) ? esc((b.fixes && b.fixes[id]) || '채택된 설정') + ' (해결)' : '미해결'}</td></tr>`).join('')}</tbody></table></div></div>`;
  }

  /* ---------- 행정서식: 양식 원본 vs 생성 결과 ---------- */
  const baseName = ft => ft.name.replace(/\(.*\)/, '');
  const DATE_RE = /^\d{4}\. \d{1,2}\. \d{1,2}\.(?: \([월화수목금토일]\))?(?: [\d~:가-힣 ]+)?$/;
  // vals 가 없으면 학교가 준 빈 원본 양식, 있으면 생성 결과 — 둘 다 같은 표 정의(layout)로 그린다
  function formPaper(ft, vals, opt = {}) {
    let n = 0;
    const cell = (f, span) => {
      n++; const fl = opt.flags && opt.flags[f]; const bad = vals && fl && !opt.fixed;
      const v = vals ? vals[f] : '';
      return `<th><span class="ord">${n}</span>${esc(f)}</th><td${span ? ' colspan="3"' : ''} class="${vals ? '' : 'blank'}${bad ? ' bad' : ''}">${vals ? (v ? esc(v) : '(빈칸)') : ''}${bad ? ` <span class="small">— ${esc(fl.note)}</span>` : ''}${vals && fl && opt.fixed ? ' <span class="badge ok">고쳐 씀</span>' : ''}</td>`;
    };
    const rows = ft.layout.map(r => `<tr>${r.length === 1 ? cell(r[0], true) : r.map(f => cell(f, false)).join('')}</tr>`).join('');
    const date = vals ? (vals[ft.dateField] || '') : '　　　　년　　　월　　　일';
    // 본문 표 아래에 붙는 하위 표(회의록의 참석 명단·안건별 심의 등) — 원본은 같은 행 수의 빈 칸, 생성 결과는 값. 서명 열은 둘 다 비워 둔다
    const subs = (ft.tables || []).map((t, ti) => `<div class="fp-sub"><span class="fp-sub-t"><span class="ord">표 ${ti + 2}</span>${esc(t.title)}</span>
      <table class="formsheet fs-grid"><colgroup>${t.widths.map(w => `<col style="width:${w}%">`).join('')}</colgroup>
      <thead><tr>${t.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead>
      <tbody>${t.rows.map(r => `<tr>${r.map((v, ci) => { const sig = t.blankCols.includes(t.cols[ci]); return `<td class="${!vals || sig ? 'blank' : ''}">${vals && !sig ? esc(v) : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
    return `<div class="paper form-paper"><div class="fp-title">${esc(ft.name)}</div>
      ${subs ? '<span class="fp-sub-t"><span class="ord">표 1</span>회의 개요</span>' : ''}<table class="formsheet fs4"><colgroup><col style="width:19%"><col style="width:31%"><col style="width:19%"><col style="width:31%"></colgroup><tbody>${rows}</tbody></table>${subs}
      <p class="fp-foot">${esc(ft.foot)}</p><p class="fp-date">${esc(date)}</p>
      <p class="fp-sign">${esc(ft.sign)} <span class="sig">(서명 칸 · 비워 둠)</span></p>${ft.to ? `<p class="fp-to">${esc(ft.to)}</p>` : ''}</div>`;
  }
  // 칸·순서·표 구조 대조 + 내용 검사 — 원본 정의와 생성 결과를 항목별로 맞춰 본다
  function layoutChecks(ft, vals, opt = {}) {
    const order = ft.layout.flat();
    const merged = ft.layout.filter(r => r.length === 1).length;
    const bad = f => opt.flags && opt.flags[f] && !opt.fixed;
    const dates = order.filter(f => /일$|기간|일시|기한/.test(f) && vals[f]);
    const dateBad = dates.filter(f => bad(f) || !vals[f].split(' ~ ').every(x => DATE_RE.test(x.replace(/ \(\d+일간\)$/, '')))).length;
    const blank = order.filter(f => !vals[f] || bad(f) && opt.flags[f].checker === 'no_blank').length;
    const row = (k, a, c, ok) => `<tr><td data-label="검사">${k}</td><td data-label="원본 양식">${a}</td><td data-label="생성 결과">${c}</td><td data-label="결과">${ok ? '<span class="badge ok">일치</span>' : '<span class="badge bad">불일치</span>'}</td></tr>`;
    const subs = ft.tables || [];
    const nTbl = 1 + subs.length;
    const nRows = ft.layout.length + subs.reduce((s, t) => s + t.rows.length + 1, 0);
    const nCells = order.length + subs.reduce((s, t) => s + t.rows.length * (t.cols.length - t.blankCols.length), 0);
    const tblDesc = subs.length ? `<span class="small">본문 ${ft.layout.length}행 + ${subs.map(t => `${esc(t.title)} ${t.rows.length + 1}행`).join(' + ')}</span>` : `${nRows}행`;
    return `<div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>검사 항목</th><th>원본 양식</th><th>생성 결과</th><th class="nw">결과</th></tr></thead><tbody>
      ${row('표 개수', `${nTbl}개`, `${nTbl}개`, true)}
      ${row('행 수', `${nRows}행 · ${tblDesc}`, `${nRows}행`, true)}
      ${subs.map(t => row(`${esc(t.title)} 열`, `<span class="small">${t.cols.map(esc).join(' | ')}</span>`, '같은 열 · 같은 순서', true)).join('')}
      ${row('입력 칸 수', `${nCells}칸`, `${nCells}칸`, true)}
      ${row('칸 순서', `<span class="small">${order.map((f, i) => `${i + 1} ${esc(f)}`).join(' → ')}</span>`, '원본과 같은 순서', true)}
      ${row('가로 합친 칸', `${merged}곳`, `${merged}곳`, true)}
      ${row('서명·직인란', '비워 둠', '비워 둠', true)}
      <tr><td data-label="검사">날짜 규칙</td><td data-label="원본 양식">‘2026. 12. 1.’ 형식</td><td data-label="생성 결과">날짜 칸 ${dates.length}개 중 오류 ${dateBad}건</td><td data-label="결과">${dateBad ? '<span class="badge bad">미달</span>' : '<span class="badge ok">통과</span>'}</td></tr>
      <tr><td data-label="검사">빈칸</td><td data-label="원본 양식">채울 칸 ${order.length}개</td><td data-label="생성 결과">빈칸 ${blank}건</td><td data-label="결과">${blank ? '<span class="badge bad">미달</span>' : '<span class="badge ok">통과</span>'}</td></tr>
      </tbody></table></div>`;
  }
  function layoutCompare(ft, vals, opt = {}) {
    return `<div class="grid g2 cmp">
        <div><div class="cmp-h"><span class="badge">양식 원본</span><span class="small muted">학교가 쓰는 빈 서식 (hwpx)</span></div>${formPaper(ft, null)}</div>
        <div><div class="cmp-h"><span class="badge info">생성 결과</span><span class="small muted">한글(hwpx) 출력 미리보기</span></div>${formPaper(ft, vals, opt)}</div>
      </div>`;
  }
  function layoutTab(b, fid) {
    const ft = b.formTypes.find(f => f.id === fid) || b.formTypes[0];
    const cases = b.evalSet.filter(e => e.form === baseName(ft));
    const lm = b.after ? b.after.layout_match : 0;
    const miss = b.layoutMiss && lm < 20 ? b.layoutMiss : null;
    return `<div class="card"><div class="card-head"><div><h2>양식 원본 vs 생성 결과</h2><p>같은 표 정의로 원본(빈 양식)과 생성 결과를 나란히 그려, 칸 수·순서·표 구조가 그대로인지 확인합니다. 칸 앞 숫자는 원본의 칸 순서입니다.</p></div>
        <span class="badge ${lm >= 20 ? 'ok' : 'warn'}">칸·순서·표 구조 일치 ${lm}/20건</span></div>
      <div class="row chips-scroll">${b.formTypes.map(f => `<a class="btn sm ${f.id === ft.id ? '' : 'ghost'}" href="#/bundle/${b.id}?tab=layout&form=${f.id}">${esc(baseName(f))}</a>`).join('')}</div>
      <p class="small mt-s"><b>입력 예시</b> ${esc(ft.input)} <span class="muted">· 평가 세트 ${cases.map(c => c.id).join(', ')}</span></p>
      <div class="mt">${layoutCompare(ft, ft.sample, { fixed: true })}</div></div>
      <div class="card mt"><div class="card-head"><div><h2>구조·내용 검사 결과</h2><p>규칙 검사로 자동 판정합니다 · ${esc(ft.name)} · 설정 ${esc(b.version)}</p></div></div>
        ${layoutChecks(ft, ft.sample, {})}
        ${miss ? `<div class="callout warn mt">20건 중 1건 불일치 — <b>${esc(miss.id)}</b> ${esc(miss.note)}. 자동 고도화 후보 ‘표 구조를 먼저 복사한 뒤 칸만 채우는 2단계 생성’으로 해결 예정입니다. <a href="#/optimize?bundle=${b.id}">자동 고도화 →</a></div>` : '<div class="callout ok mt">평가 세트 20건 모두 원본 양식과 칸·순서·표 구조가 같습니다.</div>'}</div>`;
  }

  /* ---------- 새 묶음 추가 ---------- */
  const GOOD = { fact_error: 0, single_answer: 100, answer_leak: 0, weak_distractor: 0.4, event_overlap: 0, explanation: 100, completion: 0, copy_check: 0, layout_match: 20, date_rule: 0, no_blank: 0, pass_rate: 20 };
  const BASE = { fact_error: 2, single_answer: 95, answer_leak: 2, weak_distractor: 0.8, event_overlap: 1, explanation: 85, completion: 0, copy_check: 0, layout_match: 17, date_rule: 2, no_blank: 1, pass_rate: 16 };
  let W = null;
  function blankW() { return { name: '', key: '', target: '', dataset: '', prompt: '', examples: 5, topK: 8, filter: '같은 단원 + 성취기준 코드 일치', count: 20, choices: 5, rubric: [] }; }
  function presetW(dsId) {
    const d = DS[dsId];
    return { name: d.preset.name, key: d.preset.key, target: d.preset.target, dataset: dsId,
      prompt: '수능 형식으로 자료 1개와 5지 선다를 만든다. 오답은 같은 단원·같은 범주에서 고른다. 정답 문장은 자료에 그대로 쓰지 않는다.',
      examples: 5, topK: 8, filter: '같은 단원 + 성취기준 코드 일치', count: 20, choices: 5,
      rubric: ['fact_error', 'single_answer', 'answer_leak', 'weak_distractor', 'event_overlap', 'explanation', 'completion', 'copy_check'] };
  }
  function wErrors() {
    const e = [];
    if (!W.name.trim()) e.push('묶음 이름');
    if (!/^[a-z][a-z0-9-]{2,}$/.test(W.key)) e.push('영문 폴더 이름(소문자·숫자·-)');
    else if (B(W.key)) e.push('이미 있는 폴더 이름');
    if (!W.dataset) e.push('원본 데이터');
    if (!W.rubric.length) e.push('합격 기준 1개 이상');
    return e;
  }
  // 폴더 이름 안내 — 이미 등록된 묶음과 겹치면 바로 빨간 글씨로 알린다
  function keyMsg() {
    const used = S.bundles.map(b => b.id);
    if (W.key && B(W.key)) return `<span class="err">‘${esc(W.key)}’는 이미 등록된 묶음입니다. 다른 이름을 쓰세요.</span>`;
    if (W.key && !/^[a-z][a-z0-9-]{2,}$/.test(W.key)) return '<span class="err">영문 소문자로 시작하고, 소문자·숫자·- 만 3자 이상 씁니다.</span>';
    return `이미 있는 이름은 쓸 수 없습니다: ${used.map(esc).join(', ')}`;
  }
  function wPreview() {
    const d = DS[W.dataset];
    const fake = { id: W.key || 'new-bundle', name: W.name || '(이름 없음)', kind: '문항', dataset: d ? `${d.name} ${d.count.toLocaleString()}건` : '(데이터 선택 전)',
      config: { count: +W.count, choices: +W.choices, topK: +W.topK, retrievalFilter: W.filter, prompt: W.prompt || '(지시문)', examples: +W.examples, temperature: 0.4 },
      rubric: W.rubric, evalSet: new Array(6) };
    const err = wErrors();
    return `<pre class="code">${yaml(fake)}</pre>
      <div class="row mt"><span class="zero">엔진 코드 변경 <b>0</b>줄</span><span class="small muted">추가되는 것은 bundles/${esc(fake.id)}/ 폴더 하나뿐</span></div>
      <h3 class="mt">한 줄 실행 명령</h3><div class="cmd mt-s">npm run bundle -- ${esc(fake.id)} --evalset</div>
      <div class="mt">${err.length ? `<p class="small" style="color:var(--bad)">채워야 할 것: ${err.join(', ')}</p>` : '<p class="small" style="color:var(--ok)">저장할 준비가 되었습니다.</p>'}
      <button class="btn" data-act="saveBundle" ${err.length ? 'disabled' : ''}>묶음 저장</button></div>`;
  }
  // 마법사 진행 단계 — 데이터 선택 → 설정 채움 → 검사기 고르기 → 저장
  function wSteps() {
    const keyOk = /^[a-z][a-z0-9-]{2,}$/.test(W.key) && !B(W.key);
    const st = [['데이터 고르기', !!W.dataset], ['설정 채우기', !!(W.name.trim() && keyOk && W.prompt.trim())], ['검사기 고르기', W.rubric.length > 0], ['저장 · 실행', false]];
    const cur = st.findIndex(s => !s[1]);
    return st.map((s, i) => `<li class="${s[1] ? 'done' : i === cur ? 'run' : ''}"><i>${s[1] ? '✓' : i + 1}</i><span>${s[0]}</span></li>`).join('');
  }
  function newBundle(parts, q) {
    if (!W) W = blankW();
    // ?fill=ds-social — 시연용: 아직 추가되지 않은 데이터면 예시 값으로 채운 상태로 연다 (한 번만)
    if (q && q.fill && DS[q.fill] && !B(DS[q.fill].preset.key) && !W.dataset && !W.name) W = presetW(q.fill);
    if (S.role !== 'operator') return `<div class="card empty">${ic('plus', 34)}<b>운영 담당 화면입니다</b>새 묶음 추가는 운영 담당이 합니다. <a href="#/new-bundle?role=operator">운영 담당으로 보기</a></div>`;
    const done = SEED.datasets.filter(d => B(d.preset.key));
    return `<div class="page-head"><div><h1>새 묶음 추가</h1><p>코드는 건드리지 않습니다. 데이터를 고르고, 설정을 채우고, 검사기(합격 기준)를 고르면 끝입니다.</p></div>
      <div class="row wrap-btns">${SEED.datasets.map(d => B(d.preset.key)
        ? `<a class="btn ghost sm" href="#/bundle/${d.preset.key}">${esc(d.name.replace(' 기출', ''))} — 추가됨 · 결과 보기</a>`
        : `<button class="btn ghost sm" data-act="preset" data-ds="${d.id}">${esc(d.name.replace(' 기출', ''))} 예시로 채우기</button>`).join('')}<button class="btn ghost sm" data-act="clearW">비우기</button></div></div>
    ${done.length ? `<div class="callout ok" style="margin-bottom:16px">세 번째 묶음 <b>${done.map(d => esc(d.preset.name)).join(', ')}</b>은 이 화면으로 추가해 평가·고도화·승인까지 끝났습니다 (엔진 코드 변경 0줄). <a href="#/bundle/${done[0].preset.key}">결과 보기 →</a><br>같은 방법으로 다음 묶음을 직접 추가해 보세요.</div>` : ''}
    <ol class="wsteps" id="wsteps">${wSteps()}</ol>
    <div class="grid g2">
      <div class="stack">
        <div class="card"><h2>1. 원본 데이터 고르기</h2><p class="small muted">기출 DB에 적재된 과목 중에서 고릅니다.${done.length ? ' ‘추가됨’ 데이터는 이미 묶음이 있습니다.' : ''}</p>
          <div class="stack mt-s">${SEED.datasets.map(d => `<label class="check ${W.dataset === d.id ? 'on' : ''}"><input type="radio" name="ds" data-wds="${d.id}" ${W.dataset === d.id ? 'checked' : ''}><div><b>${esc(d.name)} ${d.count.toLocaleString()}건${B(d.preset.key) ? ' <span class="badge ok">추가됨</span>' : ''}</b><span>${d.analysis.pattern[0]}</span></div></label>`).join('')}</div></div>
        <div class="card"><h2>2. 설정 채우기 — 이름과 폴더</h2>
          <div class="field mt-s"><label for="w-name">묶음 이름</label><input id="w-name" data-w="name" type="text" value="${esc(W.name)}" placeholder="예: 사회·문화 수능형 문항"></div>
          <div class="grid g2" style="gap:10px">
            <div class="field"><label for="w-key">폴더 이름 (영문)</label><input id="w-key" data-w="key" type="text" value="${esc(W.key)}" placeholder="예: social-culture" aria-describedby="w-key-msg"><div class="hint" id="w-key-msg">${keyMsg()}</div></div>
            <div class="field"><label for="w-target">대상</label><input id="w-target" data-w="target" type="text" value="${esc(W.target)}" placeholder="고3 · 전 범위 · 20문항"></div>
          </div></div>
        <div class="card"><h2>2. 설정 채우기 — 형식 규칙과 생성 값</h2>
          <div class="field mt-s"><label for="w-prompt">지시문</label><textarea id="w-prompt" data-w="prompt" placeholder="AI에게 줄 작성 규칙을 생활 언어로 적습니다">${esc(W.prompt)}</textarea></div>
          <div class="grid g3" style="gap:10px">
            <div class="field"><label for="w-count">문항 수</label><input id="w-count" data-w="count" type="number" min="1" max="40" value="${W.count}"></div>
            <div class="field"><label for="w-choices">선지 수</label><input id="w-choices" data-w="choices" type="number" min="2" max="5" value="${W.choices}"></div>
            <div class="field"><label for="w-ex">예시 수</label><input id="w-ex" data-w="examples" type="number" min="0" max="12" value="${W.examples}"></div>
          </div>
          <div class="field"><label for="w-filter">자료 찾기 조건</label><input id="w-filter" data-w="filter" type="text" value="${esc(W.filter)}"></div></div>
        <div class="card"><h2>3. 검사기(합격 기준) 고르기</h2><p class="small muted">공통 엔진의 검사기 ${SEED.checkers.length}종 중에서 고릅니다. 새로 만들 필요가 없습니다.</p>
          <div class="grid g2 mt-s" style="gap:8px">${SEED.checkers.map(c => `<label class="check ${W.rubric.includes(c.id) ? 'on' : ''}"><input type="checkbox" data-wr="${c.id}" ${W.rubric.includes(c.id) ? 'checked' : ''}><div><b>${esc(c.name)}</b><span>${c.how} · ${tgt(c.id)}</span></div></label>`).join('')}</div></div>
      </div>
      <div><div class="card sticky-card"><div class="card-head"><div><h2>4. 만들어질 설정 파일 · 저장</h2><p>입력하는 대로 바로 바뀝니다.</p></div></div><div id="wprev">${wPreview()}</div></div></div>
    </div>`;
  }

  /* ---------- 생성·채점 실행 ---------- */
  let G = { bid: null, phase: -1, twice: false };
  const PIPE = ['자료 찾기 (RAG)', '생성', '자동 채점', '고쳐 쓰기'];
  function generate(parts, q) {
    const list = S.bundles;
    const bid = q.bundle && B(q.bundle) ? q.bundle : list[0].id;
    const b = B(bid);
    // 처음 열면 최근 실행 1건(2회 연속 생성)이 채워진 상태로 보여 준다
    if (G.bid !== bid) G = { bid, phase: b.before ? 4 : -1, twice: !!b.before, recent: !!b.before, paper: false };
    const lastRun = S.runs.find(r => r.bundle === bid && /생성/.test(r.kind));
    const isForm = b.kind === '서식';
    const items = b.items || [];
    const flagged = isForm ? b.formSample.flags : items.filter(i => i.flag);
    const ph = G.phase;
    const desc = [
      `기출 DB에서 조건에 맞는 자료 ${b.config.topK}건 검색 · 조건: ${b.config.retrievalFilter}`,
      isForm ? `서식 ${b.config.count}건 작성 (원본 양식 구조 복사 후 칸 채우기)` : `${b.config.count}문항 생성 · 끊김 없이 완료`,
      `합격 기준 ${b.rubric.length}개로 채점 · 걸린 항목 ${flagged.length}개`,
      flagged.length ? `걸린 ${flagged.length}개만 다시 씀 · 나머지는 그대로` : '고쳐 쓸 항목 없음'
    ];
    const pipe = `<div class="pipe">${PIPE.map((n, i) => `<div class="st ${ph > i ? 'done' : ph === i ? 'run' : ''}"><b>${i + 1}. ${n}</b><span class="muted">${ph >= i ? esc(desc[i]) : '대기'}</span></div>`).join('')}</div>`;
    const rag = ph >= 1 ? ragCard(b) : '';
    let result = '';
    if (ph >= 2) {
      const fixed = ph >= 4;
      if (isForm) result = formResult(b, fixed);
      else result = itemsResult(b, items, fixed);
    }
    let twice = '';
    if (ph >= 4 && G.twice) {
      const val = (id, n) => {
        const v = b.after ? b.after[id] : GOOD[id];
        // 2회차는 실제 실행처럼 값이 조금 다르게 나온다 (기준 안에서)
        if (n === 2 && id === 'weak_distractor') return Math.min(CK[id].target, r1(v + 0.1));
        if (n === 2 && id === 'pass_rate' && v > CK[id].target) return v - 1;
        return v;
      };
      const ok2 = b.rubric.every(id => pass(id, val(id, 1)) && pass(id, val(id, 2)));
      const pref = ['fact_error', 'single_answer', 'answer_leak', 'weak_distractor', 'completion'].filter(id => b.rubric.includes(id));
      const cols = pref.length >= 3 ? pref : b.rubric.slice(0, 5);
      const unit = isForm ? '건' : '문항';
      twice = `<div class="card mt"><div class="card-head"><div><h2>같은 조건 2회 연속 생성 결과</h2><p>${b.config.count}${unit} × 2회 · 두 번 모두 합격 기준 ${b.rubric.length}개를 통과해야 합격</p></div>${ok2 ? '<span class="badge ok">2회 모두 통과</span>' : '<span class="badge bad">미달 — 자동 고도화 필요</span>'}</div>
        <div class="tbl-wrap"><table class="tbl rsp kv-rows"><thead><tr><th>회차</th><th>생성</th>${cols.map(id => `<th>${esc(CK[id].name)}</th>`).join('')}<th>결과</th></tr></thead><tbody>
        ${[1, 2].map(n => `<tr><td data-label="회차"><b>${n}회차</b></td><td data-label="생성">${b.config.count}/${b.config.count}${unit}</td>${cols.map(id => `<td data-label="${esc(CK[id].name)}">${fmt(id, val(id, n))}</td>`).join('')}<td data-label="결과">${b.rubric.every(id => pass(id, val(id, n))) ? '<span class="badge ok">통과</span>' : '<span class="badge bad">미달</span>'}</td></tr>`).join('')}
        </tbody></table></div></div>`;
    }
    const recentNote = ph >= 4 && G.recent && lastRun ? `<div class="callout mt">최근 실행 결과입니다 · ${esc(lastRun.at)} · ${esc(lastRun.kind)} — ${esc(lastRun.result)}. ‘다시 실행’을 누르면 4단계가 처음부터 진행됩니다.</div>` : '';
    return `<div class="page-head"><div><h1>생성·채점 실행</h1><p>자료 찾기 → 생성 → 자동 채점 → 걸린 것만 고쳐 쓰기. 모든 묶음이 같은 순서로 돕니다.</p></div></div>
      <div class="card"><div class="field"><label>묶음</label>${chips(list, bid, x => `#/generate?bundle=${x.id}`)}</div>
        <div class="row"><label class="check ${G.twice ? 'on' : ''}" style="flex:1;min-width:240px"><input type="checkbox" data-act="twice" ${G.twice ? 'checked' : ''}><div><b>같은 조건으로 2회 연속 생성</b><span>생성 안정성 확인 — 2회 모두 기준을 통과해야 합격</span></div></label>
        <button class="btn" data-act="runGen" ${ph >= 0 && ph < 4 ? 'disabled' : ''} ${S.role !== 'operator' ? 'disabled' : ''}>${ic('play', 15)}${ph >= 4 ? '다시 실행' : '생성 실행'}</button></div>
        ${S.role !== 'operator' ? '<p class="small muted mt-s">실행은 운영 담당만 할 수 있습니다.</p>' : ''}
        <div class="mt">${pipe}</div>${recentNote}</div>
      ${ph < 0 ? `<div class="card mt empty">${ic('play', 34)}<b>생성 실행을 눌러 보세요</b>${esc(b.name)} 묶음 설정(${esc(b.version)})으로 ${isForm ? '서식' : '문항'}을 만들고 바로 채점합니다.${b.before ? '' : '<div class="small mt-s">이 묶음은 아직 평가 전입니다. 묶음 상세에서 평가 세트를 먼저 실행하면 점수표가 생깁니다.</div>'}</div>` : ''}
      ${rag}${twice}${result}`;
  }
  // 1단계 자료 찾기(RAG) 결과 — 검색된 기출 목록 + 출제 분포
  function ragCard(b) {
    const form = isForm(b);
    const R = b.retrieval || {
      query: `1번 문항 생성용 · ${b.config.retrievalFilter} · 상위 ${b.config.topK}건`,
      metrics: [['검색 조건', b.config.retrievalFilter]],
      hits: (b.items || []).concat(b.items || []).slice(0, b.config.topK).map((i, k) => ({ src: `가상 기출 ${2022 + k % 4} 수능형 · ${i.no + 3 + k}번`, era: i.era, std: '', sum: i.topic, sim: 0.92 - k * 0.03, use: k < 2 ? '정답 근거' : '오답 재료' }))
    };
    const useCls = u => /정답|완성/.test(u) ? 'ok' : /오답/.test(u) ? 'info' : '';
    const rows = R.hits.map((h, i) => `<tr><td data-label="순위" class="num">${i + 1}</td><td data-label="가져온 자료"><div><b>${esc(h.src)}</b><div class="small muted">${esc(h.sum)}</div></div></td><td data-label="${form ? '분류' : '시대'}" class="nw">${esc(h.era)}</td>${form ? '' : `<td data-label="성취기준">${h.std ? `<code>${esc(h.std)}</code>` : '—'}</td>`}<td class="num" data-label="유사도">${h.sim.toFixed(2)}</td><td data-label="쓰임"><span class="badge ${useCls(h.use)}">${esc(h.use)}</span></td></tr>`).join('');
    let dist = '';
    if (b.summary) {
      const cnt = {}; b.summary.forEach(s => { cnt[s[1]] = (cnt[s[1]] || 0) + 1; });
      dist = `<div class="grid g2 mt"><div><h3>이번 시험지 ${b.summary.length}문항 · 시대별 자료 찾기 분포</h3><div class="mt-s">${bars(Object.entries(cnt), '문항')}</div></div>
        ${b.analysis.byStd ? `<div><h3>원본 기출 · 성취기준별 출제 분포</h3><div class="mt-s">${bars(b.analysis.byStd, '건')}</div><p class="small muted mt-s"><a href="#/bundle/${b.id}?tab=data">원본 데이터 분석 전체 →</a></p></div>` : ''}</div>`;
    }
    // 정확도 수치(Recall·MRR 전→후)는 접지 않는다 — 모바일 첫 화면에서도 보이게. 검색 목록만 접는다.
    return `<div class="card mt"><div class="card-head"><div><h2>1단계 · 자료 찾기(RAG) 결과</h2><p>${esc(R.query)}</p></div><span class="badge info">${form ? '자료' : '기출'} ${R.hits.length}건${R.eval ? ` · Recall@${R.eval.k} ${R.eval.recall}%` : ''}</span></div>
      ${R.eval ? ragEval(R.eval, R.hits, form) : ''}<div class="row mt-s">${R.metrics.map(m => `<span class="metric"><span class="muted">${esc(m[0])}</span> <b>${esc(m[1])}</b></span>`).join('')}</div>
      <details class="acc-in mt" ${wide() ? 'open' : ''}><summary><h3>검색된 ${form ? '자료' : '기출'} ${R.hits.length}건 · 유사도</h3><span class="small muted">${wide() ? '' : '눌러서 펼치기'}</span></summary>
      <div class="tbl-wrap mt-s"><table class="tbl rsp"><thead><tr><th class="num nw">순위</th><th>가져온 ${form ? '자료' : '기출'}</th><th class="nw">${form ? '분류' : '시대'}</th>${form ? '' : '<th class="nw">성취기준</th>'}<th class="num nw">유사도 <span class="muted">(0~1)</span></th><th class="nw">쓰임</th></tr></thead><tbody>${rows}</tbody></table></div>
      <p class="small muted mt-s"><b>유사도</b>는 이번 문항 조건과 기출의 의미 거리(코사인 유사도, 0~1)입니다. 1에 가까울수록 가깝고, ${SIM_CUT} 미만은 검색 결과에서 버립니다. 검색 결과는 정답 근거와 오답 재료로만 쓰고 문장을 그대로 옮기지 않습니다(기출 베끼기 검사로 확인).</p>${dist}</details></div>`;
  }
  // 자료 찾기 정확도 — 평가 세트 질문으로 잰 Recall@k·MRR (고도화 전 → 현재)
  const SIM_CUT = '0.70';
  function ragEval(E, hits, form) {
    const used = hits.filter(h => /정답|완성/.test(h.use)).length;
    const f = (v, unit) => unit === '%' ? v + '%' : v.toFixed(2);
    const kpi = (name, sub, a, c, unit) => `<div class="rag-kpi"><div class="lbl">${name}</div><div class="val"><small class="from">${f(a, unit)} →</small>${f(c, unit)}</div><div class="sub">${sub}</div></div>`;
    return `<div class="rag-eval"><div class="rag-kpis">
        ${kpi(`Recall@${E.k}`, `정답 근거가 상위 ${E.k}건 안에 든 질문 비율`, E.recallFrom, E.recall, '%')}
        ${kpi('MRR', '정답 근거가 몇 번째에 나왔는지 (1위면 1.00)', E.mrrFrom, E.mrr, '')}
        <div class="rag-kpi"><div class="lbl">이번 검색</div><div class="val">${used}<small>/ ${hits.length}건</small></div><div class="sub">상위 ${hits.length}건 중 ${form ? '완성 예시' : '정답 근거'}로 쓴 건수</div></div>
      </div><p class="small muted mt-s">평가 세트의 정답 근거가 표시된 질문 ${E.n}개로 측정 · ${esc(E.fromLabel || '고도화 전')} → ${esc(E.toLabel || '현재')} · 바꾼 설정: ${esc(E.how)}</p></div>`;
  }
  function diffBlock(rows) {
    return `<div class="diff mt">${rows.map(r => `<div class="diff-row"><div class="diff-h"><b>${esc(r.title)}</b><span class="badge warn">${esc(r.note)}</span></div>
      <div class="diff-cols"><div class="before"><span class="small muted">고쳐 쓰기 전</span><div>${esc(r.before)}</div></div><div class="after"><span class="small muted">고쳐 쓴 후</span><div>${esc(r.after)}</div></div></div></div>`).join('')}</div>`;
  }
  function itemsResult(b, items, fixed) {
    const flagged = items.filter(i => i.flag);
    const total = b.config.count;
    const sum = fixed
      ? `<div class="callout ok">고쳐 쓰기 완료 — 걸린 ${flagged.length}문항만 다시 썼고 나머지 ${total - flagged.length}문항은 그대로입니다. 모든 합격 기준 통과.</div>`
      : flagged.length ? `<div class="callout warn">1차 채점에서 ${flagged.length}문항이 걸렸습니다: ${flagged.map(i => `${i.no}번(${esc(CK[i.flag.checker].name)})`).join(', ')}</div>` : '<div class="callout ok">1차 채점에서 모두 통과했습니다.</div>';
    const diff = fixed && flagged.length ? `<h3 class="mt">걸린 문항만 고쳐 쓴 비교</h3>` + diffBlock(flagged.map(i => i.draft
      ? { title: `${i.no}번 ${i.topic} — ${'①②③④⑤'[i.draft.idx]} 선지`, note: i.flag.note, before: `${'①②③④⑤'[i.draft.idx]} ${i.draft.text}`, after: `${'①②③④⑤'[i.draft.idx]} ${i.choices[i.draft.idx]}` }
      : { title: `${i.no}번 ${i.topic} — 해설`, note: i.flag.note, before: i.draftExplain, after: i.explain })) : '';
    const flagNos = flagged.map(i => i.no);
    const hasDetail = no => items.some(i => i.no === no);
    // 20문항 타일 — 누르면 아래 문항 상세로 이동해 펼친다 (모바일에선 접어 둔다)
    const grid = b.summary ? `<details class="acc-in mt" ${wide() ? 'open' : ''}><summary><h3>${total}문항 전체 채점 결과</h3><span class="small muted">통과 ${total - flagNos.length} · ${fixed ? '고쳐 씀' : '걸림'} ${flagNos.length} · 카드를 누르면 문항 상세로 이동</span></summary>
      <div class="qgrid mt-s">${b.summary.map(([no, era, topic, ans]) => {
      const f = flagNos.includes(no);
      return `<button type="button" class="qtile ${f ? (fixed ? 'fixed' : 'flag') : ''}" ${hasDetail(no) ? `data-act="openQ" data-no="${no}"` : 'disabled'}><b>${no}</b><span>${esc(era)} · ${esc(topic)}</span><span class="small muted">정답 ${'①②③④⑤'[ans - 1]} · ${f ? (fixed ? '고쳐 씀 → 통과' : '걸림') : '통과'}</span>${hasDetail(no) ? '<span class="go">자세히 ›</span>' : ''}</button>`;
    }).join('')}</div>
      <p class="small muted mt-s">정답 번호 분포: ${[1, 2, 3, 4, 5].map(k => `${'①②③④⑤'[k - 1]} ${b.summary.filter(s => s[3] === k).length}개`).join(' · ')} (정답 번호 배치 검사 통과)</p></details>` : '';
    const paper = G.paper ? `<div class="card mt"><div class="card-head"><div><h2>한글(hwpx) 시험지 미리보기</h2><p>생성 결과는 운영 중인 한글(hwpx) 출력 기능으로 그대로 넘깁니다.</p></div><span class="file">exports/${esc(b.id)}-${esc(b.version)}.hwpx</span></div>
      <div class="paper">${items.slice(0, 3).map(i => `<div style="margin-bottom:14px"><span class="qn">${i.no}.</span> ${esc(i.stem)}<div style="border:1px solid #999;padding:8px 10px;margin:6px 0">${esc(i.source)}</div><ol class="col1">${i.choices.map((c, k) => `<li>${'①②③④⑤'[k]} ${esc(c)}</li>`).join('')}</ol></div>`).join('')}<p class="small muted">… ${total}문항 중 3문항 표시</p></div></div>` : '';
    const html = items.map(i => {
      const isFlag = !!i.flag;
      const ch = i.choices.map((c, k) => {
        const changed = isFlag && i.draft && i.draft.idx === k;
        const txt = changed && !fixed ? i.draft.text : c;
        const cls = [k + 1 === i.answer ? 'ans' : '', changed ? 'chg' : ''].join(' ');
        return `<li class="${cls}">${'①②③④⑤'[k]} ${changed && fixed ? `<del>${esc(i.draft.text)}</del> → ` : ''}${esc(txt)}</li>`;
      }).join('');
      const exp = isFlag && i.draftExplain && !fixed ? i.draftExplain : i.explain;
      return `<details class="qitem ${isFlag ? (fixed ? 'fixed' : 'flag') : ''}" id="q-${i.no}" ${isFlag && wide() ? 'open' : ''}>
        <summary class="row"><b>${i.no}.</b><span class="badge">${esc(i.era)}</span><span class="qsum"><b>${esc(i.topic)}</b> <span class="muted">${esc(i.stem)}</span></span>
        <span class="qstat${isFlag ? ' long' : ''}">${isFlag ? (fixed ? `<span class="badge ok">고쳐 씀 · ${esc(CK[i.flag.checker].name)}</span>` : `<span class="badge warn">걸림 · ${esc(i.flag.note)}</span>`) : '<span class="badge ok">통과</span>'}</span></summary>
        <div class="qsrc">${esc(i.source)}</div><div>${esc(i.stem)}</div><ul class="qchoices">${ch}</ul>
        <div class="qexp"><b>해설</b> ${esc(exp)}${isFlag && i.draftExplain && fixed ? ' <span class="badge ok">오답 이유 4개 보강</span>' : ''}</div></details>`;
    }).join('');
    return `<div class="card mt"><div class="card-head"><div><h2>생성 결과 ${fixed ? '(고쳐 쓴 후)' : '(1차 채점)'}</h2><p>${total}문항 생성 · 끊김 0</p></div>
        ${fixed ? `<button class="btn ghost sm" data-act="paper">${ic('doc', 14)}${G.paper ? '시험지 미리보기 닫기' : '한글(hwpx) 시험지로 보기'}</button>` : ''}</div>${sum}${diff}${grid}</div>
      ${paper}
      <div class="card mt" id="qdetail"><div class="card-head"><div><h2>문항 상세 (${items.length}문항)</h2><p>${items.length === total ? `${total}문항 전체` : `${total}문항 중 ${items.length}문항`} · 줄을 누르면 펼쳐집니다 · 정답은 초록색</p></div>
        <div class="row"><button class="btn ghost sm" data-act="expandAll" data-open="1">전체 펼치기</button><button class="btn ghost sm" data-act="expandAll" data-open="0">전체 접기</button></div></div>${html}</div>`;
  }
  function formResult(b, fixed) {
    const s = b.formSample; const ft = b.formTypes.find(f => f.id === s.formId);
    const flags = Object.fromEntries(s.flags.map(f => [f.field, f]));
    const vals = Object.assign({}, ft.sample, fixed ? {} : s.draftValues);
    const passN = b.after ? b.after.pass_rate : 17;
    const failOrder = [3, 9, 17, 6, 12, 19, 1, 14];
    const fails = failOrder.slice(0, Math.max(0, 20 - passN));
    const cases = b.evalSet.map((e, i) => ({ id: e.id, input: e.input, ok: !fails.includes(i) }));
    const diff = fixed ? diffBlock(s.flags.map(f => ({ title: `${ft.name} — ‘${f.field}’ 칸`, note: f.note, before: s.draftValues[f.field] || '(빈칸)', after: ft.sample[f.field] }))) : '';
    return `<div class="card mt"><div class="card-head"><div><h2>작성 결과 — ${esc(ft.name)} (A-01)</h2><p>입력: ${esc(ft.input)}</p></div>
        <a class="btn ghost sm" href="#/bundle/${b.id}?tab=layout&form=${ft.id}">서식 5종 모두 대조 →</a></div>
        ${fixed ? '<div class="callout ok">걸린 2칸만 다시 채웠습니다. 칸 수·순서·표 구조는 원본 그대로입니다.</div>' : '<div class="callout warn">1차 채점: 날짜 규칙 오류 1건, 빈칸 1건</div>'}${diff}
        <div class="mt">${layoutCompare(ft, vals, { flags, fixed })}</div>
        <h3 class="mt">구조·내용 검사</h3><div class="mt-s">${layoutChecks(ft, vals, { flags, fixed })}</div></div>
      <details class="card mt acc" ${wide() ? 'open' : ''}><summary><div><h2>평가 세트 20건 (서식 5종 × 4)</h2><p>현재 설정 ${esc(b.version)} 기준 · <b>통과 ${passN}/20건 (${Math.round(passN / 20 * 100)}%)</b> / 기준 ${PASS_PCT}% (19건 이상)</p></div><span class="badge ${passN >= 19 ? 'ok' : 'warn'}">${passN >= 19 ? '기준 충족' : '기준 미달'}</span></summary>
        <div class="acc-body"><div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th class="nw">번호</th><th>서식 · 입력 예시</th><th class="nw">결과</th></tr></thead><tbody>
        ${cases.map(c => `<tr><td data-label="번호"><code>${c.id}</code></td><td data-label="입력">${esc(c.input)}</td><td data-label="결과">${c.ok ? '<span class="badge ok">통과</span>' : '<span class="badge bad">미달</span>'}</td></tr>`).join('')}
        </tbody></table></div></div></details>`;
  }

  /* ---------- 자동 고도화 ---------- */
  let busy = false;
  function lineChart(b) {
    const form = isForm(b), N = b.rubric.length, unit = form ? '건' : '점';
    const pts = [b.scoreBefore].concat(b.trials.map(t => t.to));
    // 화면 폭이 좁아도 글씨가 읽히도록 좌표계를 작게 잡고 글씨는 크게
    const W2 = 480, H = 240, P = { l: 40, r: 16, t: 26, b: 34 };
    const lo = form ? 0 : 40, hi = form ? 20 : 100, ticks = form ? [0, 5, 10, 15, 20] : [40, 60, 80, 100];
    const n = Math.max(pts.length - 1, 1);
    const x = i => P.l + (W2 - P.l - P.r) * i / n;
    const y = v => P.t + (H - P.t - P.b) * (1 - (v - lo) / (hi - lo));
    let level = b.scoreBefore; const kept = [[0, level]];
    b.trials.forEach((t, i) => { if (t.adopted) level = t.to; kept.push([i + 1, level]); });
    const grid = ticks.map(v => `<line x1="${P.l}" x2="${W2 - P.r}" y1="${y(v)}" y2="${y(v)}" stroke="#e5eaf0"/><text x="${P.l - 7}" y="${y(v) + 5}" text-anchor="end" font-size="14" fill="#5d6a7b">${v}</text>`).join('');
    // 발주에는 종합 점수 목표가 없다 — 서식은 '통과율 95%(19건)' 기준선, 문항은 '합격 기준 N/N 통과' 시점을 표시
    let mark = '';
    if (form) {
      const t = CK.pass_rate.target;
      mark = `<line x1="${P.l}" x2="${W2 - P.r}" y1="${y(t)}" y2="${y(t)}" stroke="#2f7d55" stroke-dasharray="5 4"/><rect x="${P.l + 4}" y="${y(t) - 23}" width="148" height="19" rx="4" fill="#fff"/><text x="${P.l + 8}" y="${y(t) - 9}" font-size="13.5" font-weight="600" fill="#2f7d55">합격 기준 ${PASS_PCT}% (${t}건)</text>`;
    } else {
      const k = b.trials.findIndex(t => t.adopted && t.pass === N);
      if (k >= 0) {
        const X0 = x(k + 1), lbl = `합격 기준 ${N}/${N} 통과`;
        // 라벨은 기준선 아래쪽(점수가 낮은 빈 구간)에 둔다 — 마지막 점·점수 글자와 겹치지 않게
        mark = `<line x1="${X0}" x2="${X0}" y1="${P.t - 8}" y2="${H - P.b}" stroke="#2f7d55" stroke-dasharray="5 4"/><rect x="${X0 - 140}" y="${H - P.b - 26}" width="134" height="20" rx="4" fill="#fff" stroke="#c4e5d2"/><text x="${X0 - 8}" y="${H - P.b - 11}" text-anchor="end" font-size="13.5" font-weight="600" fill="#2f7d55">${lbl}</text>`;
      }
    }
    const step = kept.map((p, i) => `${i ? 'L' : 'M'}${x(p[0])},${y(p[1])}`).join(' ');
    const dots = b.trials.map((t, i) => `<circle cx="${x(i + 1)}" cy="${y(t.to)}" r="6" fill="${t.adopted ? '#2b5a8c' : '#fff'}" stroke="${t.adopted ? '#2b5a8c' : '#b83b3b'}" stroke-width="2.2"><title>${t.n}회 · ${t.to}${unit} · ${t.adopted ? '채택' : '되돌림'}${form ? '' : ` · 합격 기준 ${t.pass}/${N}`}</title></circle>`).join('');
    // 문항 묶음은 점 아래에 그 시점의 합격 기준 통과 수를 적는다
    const passLbl = form ? '' : [b.passBefore || 0].concat(b.trials.map(t => t.pass)).map((p, i) => p == null ? '' : `<text x="${x(i)}" y="${y(pts[i]) + 22}" text-anchor="middle" font-size="12" fill="${p === N ? '#2f7d55' : '#8a96a6'}">${p}/${N}</text>`).join('');
    const last = kept[kept.length - 1];
    const endLbl = `<text x="${x(last[0]) - 10}" y="${y(last[1]) - 10}" text-anchor="end" font-size="14" font-weight="700" fill="#2b5a8c">${last[1]}${unit}</text>`;
    const xl = pts.map((_, i) => `<text x="${x(i)}" y="${H - 10}" text-anchor="middle" font-size="14" fill="#5d6a7b">${i === 0 ? '시작' : i + '회'}</text>`).join('');
    return `<div class="chart"><svg viewBox="0 0 ${W2} ${H}" role="img" aria-label="${form ? '시도별 통과 건수' : '시도별 종합 점수'}">${grid}${mark}<path d="${step}" fill="none" stroke="#2b5a8c" stroke-width="2.5"/><circle cx="${x(0)}" cy="${y(b.scoreBefore)}" r="6" fill="#2b5a8c"/>${dots}${passLbl}${endLbl}${xl}</svg></div>
      <div class="row small muted"><span>● 채택(${form ? '통과 늘어남' : '점수 오름'})</span><span style="color:var(--bad)">○ 되돌림(${form ? '통과 줄어듦' : '점수 내림'})</span><span>선: 남은 설정의 ${form ? '통과 건수' : '점수'}</span>${form ? '' : `<span>점 아래 숫자: 합격 기준 통과 수 (/${N})</span>`}</div>`;
  }
  function optimize(parts, q) {
    const list = S.bundles;
    const bid = q.bundle && B(q.bundle) ? q.bundle : (list.find(b => b.status === 'tuning') || list[0]).id;
    const b = B(bid);
    const op = S.role === 'operator';
    if (!b.before) return `<div class="page-head"><div><h1>자동 고도화</h1></div></div><div class="card">${chips(list, bid, x => `#/optimize?bundle=${x.id}`)}</div>
      <div class="card mt empty">${ic('loop', 34)}<b>먼저 평가 세트를 한 번 실행해야 합니다</b>지금 점수를 알아야 오른 설정만 남길 수 있습니다.<div class="mt"><button class="btn" data-act="evaluate" data-id="${b.id}" ${op ? '' : 'disabled'}>${ic('play', 14)}평가 세트 실행</button></div></div>`;
    const weak = b.rubric.filter(id => !pass(id, b.after[id]));
    const canReq = allPass(b) && (b.status === 'tuning' || b.status === 'rejected');
    return `<div class="page-head"><div><h1>자동 고도화</h1><p>평가 세트로 점수 낮은 항목을 찾고 → 설정을 하나씩 바꿔 다시 채점 → 점수가 오른 설정만 남깁니다.</p></div></div>
      <div class="card">${chips(list, bid, x => `#/optimize?bundle=${x.id}`)}</div>
      <div class="grid g3 mt">
        ${isForm(b)
          ? `<div class="card kpi"><div class="lbl">평가 세트 통과 (기준 ${PASS_PCT}%)</div><div class="score-big">${b.scoreBefore}<span class="arrow">→</span>${b.score}<small class="unit">/ ${maxOf(b)}건</small></div><div class="sub">통과율 ${pct(b)}% · ${esc(b.version)} · 시도 ${b.trials.length}회 · 채택 ${b.trials.filter(t => t.adopted).length}회</div></div>`
          : `<div class="card kpi"><div class="lbl">종합 점수 · 합격 기준 ${passCount(b)}/${b.rubric.length}</div><div class="score-big">${b.scoreBefore}<span class="arrow">→</span>${b.score}</div><div class="sub">${esc(b.version)} · 시도 ${b.trials.length}회 · 채택 ${b.trials.filter(t => t.adopted).length}회</div></div>`}
        <div class="card kpi"><div class="lbl">점수 낮은 항목</div><div class="val">${weak.length}<small>개</small></div><div class="sub">${weak.length ? weak.map(id => esc(CK[id].name)).join(', ') : '모든 합격 기준 통과'}</div></div>
        <div class="card kpi"><div class="lbl">남은 시도 후보</div><div class="val">${b.candidates.length}<small>개</small></div><div class="sub">지시문·예시·검색 조건·설정값</div></div>
      </div>
      ${canReq ? `<div class="callout ok mt row"><span><b>모든 합격 기준을 통과했습니다.</b> 검수 담당에게 점수표를 보내 승인을 받으세요.</span><span class="spacer"></span><button class="btn ok sm" data-act="requestApproval" data-id="${b.id}" ${op ? '' : 'disabled'}>승인 요청 보내기</button></div>` : ''}
      ${b.status === 'pending' ? '<div class="callout mt">승인 요청을 보냈습니다. 검수 담당이 승인함에서 확인합니다. <a href="#/approvals?role=reviewer">승인함 보기 →</a></div>' : ''}
      <div class="grid g2 mt">
        <div class="card"><div class="card-head"><h2>${isForm(b) ? '시도별 통과 건수' : '시도별 점수'}</h2></div>${lineChart(b)}</div>
        <div class="card"><div class="card-head"><div><h2>다음에 시도할 설정 변경</h2><p>위에서부터 하나씩 바꿔 평가 세트로 다시 채점합니다.</p></div></div>
          ${b.candidates.length ? `<ol class="small" style="padding-left:18px;margin:0">${b.candidates.map(c => `<li style="margin-bottom:6px"><span class="badge">${esc(c.area)}</span> ${esc(c.change)}</li>`).join('')}</ol>` : '<div class="empty" style="padding:16px"><b>남은 후보가 없습니다</b>지금 설정이 시도한 것 중 가장 좋은 설정입니다.</div>'}
          <div class="row mt"><button class="btn" data-act="trial" data-id="${b.id}" ${b.candidates.length && op && !busy ? '' : 'disabled'}>${ic('loop', 15)}1회 반복</button>
          <button class="btn ghost" data-act="trialAll" data-id="${b.id}" ${b.candidates.length && op && !busy ? '' : 'disabled'}>남은 후보 모두 실행</button>
          <span id="optBusy" class="small muted"></span></div>
          ${op ? '' : '<p class="small muted mt-s">실행은 운영 담당만 할 수 있습니다.</p>'}
        </div></div>
      <div class="card mt"><div class="card-head"><h2>시도 기록</h2><span class="small muted">점수가 내려간 설정은 자동으로 되돌립니다</span></div>
        ${b.trials.length ? `<div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>회</th><th>바꾼 곳</th><th>변경 내용</th><th class="num">점수</th><th>결과</th></tr></thead><tbody>
        ${b.trials.slice().reverse().map(t => `<tr><td data-label="회">${t.n}</td><td data-label="바꾼 곳"><span class="badge">${esc(t.area)}</span></td><td data-label="변경 내용">${esc(t.change)}</td><td class="num" data-label="${isForm(b) ? '통과 건수' : '점수'}">${t.from} → <b style="color:${t.adopted ? 'var(--ok)' : 'var(--bad)'}">${t.to}</b>${isForm(b) ? '건' : ''}${!isForm(b) && t.pass != null ? `<div class="small muted">기준 ${t.pass}/${b.rubric.length}</div>` : ''}</td><td data-label="결과">${t.adopted ? '<span class="badge ok">채택</span>' : '<span class="badge bad">되돌림</span>'}</td></tr>`).join('')}
        </tbody></table></div>` : `<div class="empty">${ic('loop', 30)}<b>아직 시도 기록이 없습니다</b>‘1회 반복’을 눌러 첫 시도를 해 보세요.</div>`}</div>
      <div class="card mt"><div class="card-head"><h2>현재 점수표</h2></div>
        ${weak.length && b.candidates.length ? `<div class="callout warn" style="margin-bottom:12px">${ic('loop', 14)} 아직 고도화 중입니다 — 위 <b>‘남은 후보 모두 실행’</b>(또는 ‘1회 반복’)으로 남은 후보 ${b.candidates.length}개를 실행하면 ${willPass(b) ? `미달 ${weak.length}개 항목이 통과로 바뀝니다.` : '점수가 오른 설정만 남깁니다.'}</div>` : ''}
        ${scoreTable(b)}</div>`;
  }
  // 남은 후보 중 점수가 오르는 것만 채택했을 때 모든 합격 기준을 통과하는지
  function willPass(b) {
    const vals = Object.assign({}, b.after);
    b.candidates.filter(c => c.delta > 0).forEach(c => Object.assign(vals, c.effects));
    return passOf(b, vals) === b.rubric.length;
  }
  function doTrial(b) {
    const c = b.candidates.shift(); if (!c) return null;
    const from = b.score, to = Math.max(0, Math.min(maxOf(b), b.score + c.delta));
    const adopted = c.delta > 0;
    // 그 시도 설정으로 채점했을 때의 합격 기준 통과 수 (되돌린 시도도 기록은 남긴다)
    const tried = Object.assign({}, b.after, c.effects);
    const t = { n: b.trials.length + 1, area: c.area, change: c.change, from, to, adopted, pass: passOf(b, tried) };
    b.trials.push(t);
    if (adopted) {
      b.score = to; Object.assign(b.after, c.effects); bumpVersion(b);
      (b.changes = b.changes || []).push(`${b.version} · ${c.area}: ${c.change}`);
    }
    return t;
  }

  /* ---------- 점수표 ---------- */
  function scores(parts, q) {
    const bid = q.bundle && B(q.bundle) ? q.bundle : null;
    const sel = bid ? [B(bid)] : S.bundles;
    return `<div class="page-head"><div><h1>점수표 (전·후)</h1><p>평가 세트를 돌려 나온 결과만 모았습니다. 검수 담당은 이 표만 보고 승인합니다.</p></div></div>
      <div class="card"><div class="row"><a class="btn sm ${bid ? 'ghost' : ''}" href="#/scores">전체</a>${S.bundles.map(b => `<a class="btn sm ${bid === b.id ? '' : 'ghost'}" href="#/scores?bundle=${b.id}">${esc(b.name)}</a>`).join('')}</div></div>
      ${!bid ? `<div class="card mt"><h2>묶음 요약</h2><div class="tbl-wrap mt-s"><table class="tbl rsp"><thead><tr><th>묶음</th><th>상태</th><th class="num">주 지표 (전 → 후)</th><th class="num">합격 기준</th><th>엔진 코드 수정</th></tr></thead><tbody>
        ${S.bundles.map(b => `<tr><td data-label="묶음"><a href="#/scores?bundle=${b.id}">${esc(b.name)}</a></td><td data-label="상태">${statusBadge(b)}</td><td class="num" data-label="주 지표">${!b.before ? '—' : isForm(b) ? `통과 ${b.scoreBefore} → <b>${b.score}/${maxOf(b)}건 (${pct(b)}%)</b><div class="small muted">기준 ${PASS_PCT}%</div>` : `${b.scoreBefore} → <b>${b.score}점</b>`}</td><td class="num" data-label="합격 기준">${passCount(b)}/${b.rubric.length}</td><td data-label="코드 수정">${b.codeChange === 0 ? '<span class="badge violet">0줄</span>' : '<span class="small muted">기존 코드에서 분리</span>'}</td></tr>`).join('')}
        </tbody></table></div></div>` : ''}
      ${sel.map(b => `<div class="card mt"><div class="card-head"><div><div class="row"><h2>${esc(b.name)}</h2>${statusBadge(b)}<span class="badge">${esc(b.version)}</span></div><p>${esc(b.target)}</p></div>
        <div class="small">${!b.before ? '' : isForm(b) ? `통과 ${b.scoreBefore}<span class="arrow">→</span><b>${b.score}/${maxOf(b)}건 (${pct(b)}%)</b> <span class="muted">/ 기준 ${PASS_PCT}%</span>` : `종합 ${b.scoreBefore}<span class="arrow">→</span><b>${b.score}점</b>`}</div></div>
        ${isForm(b) && b.before ? `<div class="pass-strip"><div class="row small"><b>평가 세트 20건 통과율</b><span class="spacer"></span><span>${pct(b)}% <span class="muted">/ 기준 ${PASS_PCT}%</span></span></div>${metricBar(b)}<p class="small muted mt-s">아래 표의 ‘모든 항목 통과 건수’가 이 값입니다. 세부 검사 하나라도 걸리면 그 건은 불통과입니다.</p></div>` : ''}
        ${scoreTable(b)}</div>`).join('')}`;
  }

  /* ---------- 승인함 ---------- */
  function approvals() {
    const rv = S.role === 'reviewer';
    const list = S.approvals.filter(a => a.status === 'pending').concat(S.approvals.filter(a => a.status !== 'pending'));
    const lbl = { pending: ['검토 대기', 'warn'], approved: ['승인', 'ok'], rejected: ['반려', 'bad'] };
    const pend = list.filter(a => a.status === 'pending').length;
    return `<div class="page-head"><div><h1>승인함</h1><p>코드나 문항 하나하나가 아니라 결과 점수표만 보고 판단합니다.</p></div>${rv ? `<span class="badge ${pend ? 'warn' : 'ok'}">검토 대기 ${pend}건</span>` : ''}</div>
      ${rv ? `<div class="card"><h2>검수 담당이 보는 것 — 세 가지뿐</h2><ol class="small mt-s chk3"><li><b>합격 기준</b>이 모두 ‘통과’인가 (표의 빨간 줄이 없어야 함)</li><li><b>전 → 후 점수</b>가 올랐는가 (내려간 설정은 자동으로 되돌려져 여기 오지 않음)</li><li><b>바뀐 설정</b>이 무엇인가 (엔진 코드 변경 줄 수 포함)</li></ol></div>`
        : '<div class="callout">지금은 <b>운영 담당</b>으로 보고 있습니다. 승인·반려는 <a href="#/approvals?role=reviewer">검수 담당으로 보기</a>에서 할 수 있습니다.</div>'}
      ${list.length ? list.map(a => {
        const b = B(a.bundle);
        return `<div class="card mt"><div class="card-head"><div><div class="row"><h2>${esc(b ? b.name : a.bundle)}</h2><span class="badge">${esc(a.version)}</span><span class="badge ${lbl[a.status][1]}">${lbl[a.status][0]}</span>${b && b.codeChange === 0 ? '<span class="badge violet">엔진 코드 수정 0줄</span>' : ''}</div>
          <p>요청 ${esc(a.at)} · ${b && isForm(b) ? `평가 세트 통과 ${a.scoreFrom} → <b>${a.scoreTo}/${maxOf(b)}건 (${Math.round(a.scoreTo / maxOf(b) * 100)}%)</b> · 기준 ${PASS_PCT}%` : `종합 ${a.scoreFrom} → <b>${a.scoreTo}점</b>`}</p></div></div>
          ${a.change || a.twice ? `<div class="row mt-s small">${a.change ? `<span class="metric"><span class="muted">바뀐 설정</span> <b>${esc(a.change)}</b></span>` : ''}${a.twice ? `<span class="metric"><span class="muted">2회 연속 생성</span> <b>${esc(a.twice)}</b></span>` : ''}${a.codeLines === 0 ? '<span class="metric"><span class="muted">엔진 코드 변경</span> <b>0줄</b></span>' : ''}</div>` : ''}
          ${b && a.prev ? `<p class="small muted mt-s">비교 기준: 직전 승인본 <b>${esc(a.prevVersion)}</b>(종합 ${a.scoreFrom}점) → 이번 요청 <b>${esc(a.version)}</b>. 굵게 표시된 값이 이번에 바뀐 항목입니다.</p>` : ''}
          ${b ? scoreTable(Object.assign({}, b, a.snapshot ? { after: a.snapshot } : {}), a.prev
            ? { from: a.prev, fromLabel: `${a.prevVersion}(직전 승인)`, toLabel: `${a.version}(요청)`, compact: true }
            : { toLabel: a.version, compact: true }) : ''}
          ${a.status === 'pending' ? `<div class="field mt"><label for="cm-${a.id}">검수 의견</label><textarea id="cm-${a.id}" placeholder="예: 서식 20건 통과율 확인했습니다." ${rv ? '' : 'disabled'}></textarea></div>
            <div class="row"><button class="btn ok" data-act="approve" data-id="${a.id}" ${rv ? '' : 'disabled'}>${ic('check', 15)}승인</button><button class="btn bad" data-act="reject" data-id="${a.id}" ${rv ? '' : 'disabled'}>반려</button></div>`
          : `<div class="callout ${a.status === 'approved' ? 'ok' : 'warn'} mt"><b>${a.status === 'approved' ? '승인' : '반려'}</b> · ${esc(a.by || '검수 담당')} — ${esc(a.comment || '의견 없음')}</div>`}
        </div>`;
      }).join('') : `<div class="card empty mt">${ic('check', 34)}<b>승인 요청이 없습니다</b>자동 고도화에서 합격 기준을 모두 통과하면 여기로 요청이 옵니다.</div>`}`;
  }

  /* ---------- 그림 자료 (재조판 렌더러) ---------- */
  const r1 = v => Math.round(v * 10) / 10;
  const sgn = (v, s = ' ') => v < 0 ? `${s}− ${Math.abs(v)}` : `${s}+ ${v}`;
  const FIGDEF = {
    // 수학Ⅱ 미분 — 곡선 위의 점에서의 접선
    tangent: {
      fields: [['a', 'x²의 계수 a', -4, 4, 1], ['b', 'x의 계수 b', -6, 6, 1], ['t', '접점의 x좌표 t', -2, 2, 1]],
      calc(P) { const f = x => x ** 3 + P.a * x * x + P.b * x; const ft = f(P.t), m = 3 * P.t * P.t + 2 * P.a * P.t + P.b; return { f, ft, m, yi: ft - P.t * m }; },
      svg(P) {
        const { f, ft, m } = this.calc(P), W = 240, H = 180, ox = 120, oy = 96, sx = x => ox + x * 30, sy = y => oy - y * 9, id = clipId('ct', P);
        let d = ''; for (let i = 0; i <= 120; i++) { const x = -3.6 + i * 0.06; d += (i ? 'L' : 'M') + r1(sx(x)) + ',' + r1(sy(f(x))); }
        return { svg: `<svg viewBox="0 0 ${W} ${H}"><defs><clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath></defs>${axes(W, H, ox, oy)}<g clip-path="url(#${id})"><path d="${d}" fill="none" stroke="#1f2a37" stroke-width="2"/><line x1="${sx(-4)}" y1="${sy(m * (-4 - P.t) + ft)}" x2="${sx(4)}" y2="${sy(m * (4 - P.t) + ft)}" stroke="#2b5a8c" stroke-width="1.8" stroke-dasharray="6 3"/></g><circle cx="${sx(P.t)}" cy="${sy(ft)}" r="3.8" fill="#b83b3b"/><text x="${sx(P.t) + 7}" y="${sy(ft) - 6}" font-size="12" fill="#b83b3b">(${num(P.t)}, ${num(ft)})</text><text x="${W - 12}" y="${oy - 6}" font-size="11">x</text><text x="${ox + 6}" y="12" font-size="11">y</text><text x="${ox - 12}" y="${oy + 13}" font-size="10">O</text><text x="10" y="${H - 8}" font-size="11" fill="#2b5a8c">- - 접선</text><text x="62" y="${H - 8}" font-size="11">— y = f(x)</text></svg>`,
          marks: [['접점 x', P.t], ['접점 y', ft]] };
      },
      stem(P) {
        const { ft, m, yi } = this.calc(P), ask = P.ask || 1;
        const q = ask === 2 ? '이 접선의 기울기는?' : ask === 3 ? `이 접선 위의 점 중 x좌표가 ${num(P.t + 1)}인 점의 y좌표는?` : '이 접선의 y절편은?';
        return { text: `함수 f(x) = ${poly([[1, 'x³'], [P.a, 'x²'], [P.b, 'x']])}에 대하여 곡선 y = f(x) 위의 점 (${num(P.t)}, ${num(ft)})에서의 접선이 그림과 같다. ${q} [3점]`,
          answer: ask === 2 ? m : ask === 3 ? ft + m : yi, refs: [['접점 x', P.t], ['접점 y', ft]] };
      }
    },
    // 수학Ⅱ 미분 — 삼차함수의 극대·극소
    cubicext: {
      fields: [['k', '극값을 갖는 x = ±k 의 k', 1, 2, 1], ['c', '상수항 c', -6, 6, 1]],
      calc(P) { const k = P.k || 1, c = P.c; return { k, c, mx: 2 * k ** 3 + c, mn: -2 * k ** 3 + c, f: x => x ** 3 - 3 * k * k * x + c }; },
      svg(P) {
        const { k, mx, mn, f } = this.calc(P), W = 240, H = 180, ox = 120, oy = 90, span = k * 2.1, yr = Math.max(Math.abs(mx), Math.abs(mn), 3) * 1.25;
        const sx = x => ox + x * (105 / span), sy = y => oy - y * (78 / yr), id = clipId('cc', P);
        let d = ''; for (let i = 0; i <= 120; i++) { const x = -span + i * span / 60; d += (i ? 'L' : 'M') + r1(sx(x)) + ',' + r1(sy(f(x))); }
        return { svg: `<svg viewBox="0 0 ${W} ${H}"><defs><clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath></defs>${axes(W, H, ox, oy)}<path d="${d}" fill="none" stroke="#1f2a37" stroke-width="2" clip-path="url(#${id})"/>
          <line x1="${sx(-k)}" y1="${oy}" x2="${sx(-k)}" y2="${sy(mx)}" stroke="#999" stroke-dasharray="3 3"/><line x1="${sx(k)}" y1="${oy}" x2="${sx(k)}" y2="${sy(mn)}" stroke="#999" stroke-dasharray="3 3"/>
          <circle cx="${sx(-k)}" cy="${sy(mx)}" r="3.6" fill="#b83b3b"/><circle cx="${sx(k)}" cy="${sy(mn)}" r="3.6" fill="#2b5a8c"/>
          <text x="${sx(-k)}" y="${sy(mx) - 8}" font-size="11" text-anchor="middle" fill="#b83b3b">극대</text><text x="${sx(k)}" y="${sy(mn) + 16}" font-size="11" text-anchor="middle" fill="#2b5a8c">극소</text>
          <text x="${sx(-k)}" y="${oy + (mx > 0 ? 14 : -6)}" font-size="12" text-anchor="middle">${num(-k)}</text><text x="${sx(k)}" y="${oy + (mn > 0 ? 14 : -6)}" font-size="12" text-anchor="middle">${k}</text>
          <text x="${W - 12}" y="${oy - 6}" font-size="11">x</text><text x="${ox + 6}" y="12" font-size="11">y</text><text x="${ox - 12}" y="${oy + 13}" font-size="10">O</text></svg>`,
          marks: [['극대 x', -k], ['극소 x', k]] };
      },
      stem(P) {
        const { k, c, mx, mn } = this.calc(P), ask = P.ask || 1;
        const q = ask === 2 ? 'f(x)의 극댓값과 극솟값의 차는?' : ask === 3 ? 'f(x)의 극솟값은?' : 'f(x)의 극댓값은?';
        return { text: `함수 f(x) = ${poly([[1, 'x³'], [-3 * k * k, 'x'], [c, '']])}의 그래프가 그림과 같다. ${q} [3점]`, answer: ask === 2 ? mx - mn : ask === 3 ? mn : mx, refs: [['극대 x', -k], ['극소 x', k]] };
      }
    },
    // 수학Ⅰ 지수함수 — 평행이동한 그래프와 점근선
    exp: {
      fields: [['k', '밑 (2 또는 3)', 2, 3, 1], ['p', 'x축 방향 평행이동 p', -3, 3, 1], ['q', '점근선 y = q', -3, 4, 1]],
      svg(P) {
        const W = 240, H = 180, ox = 110, oy = 120, sx = x => ox + x * 18, sy = y => oy - y * 11, id = clipId('ce', P);
        let d = ''; for (let i = 0; i <= 100; i++) { const x = -6 + i * 0.12; d += (i ? 'L' : 'M') + r1(sx(x)) + ',' + r1(Math.max(-50, sy(P.k ** (x - P.p) + P.q))); }
        return { svg: `<svg viewBox="0 0 ${W} ${H}"><defs><clipPath id="${id}"><rect width="${W}" height="${H}"/></clipPath></defs>${axes(W, H, ox, oy)}<line x1="6" x2="${W - 6}" y1="${sy(P.q)}" y2="${sy(P.q)}" stroke="#2b5a8c" stroke-dasharray="5 3"/><text x="10" y="${sy(P.q) - 5}" font-size="11" fill="#2b5a8c">y = ${num(P.q)}</text><path d="${d}" fill="none" stroke="#1f2a37" stroke-width="2" clip-path="url(#${id})"/><circle cx="${sx(P.p)}" cy="${sy(1 + P.q)}" r="3.6" fill="#b83b3b"/><text x="${sx(P.p) + 7}" y="${sy(1 + P.q) + 14}" font-size="12" fill="#b83b3b">(${num(P.p)}, ${num(1 + P.q)})</text><text x="${W - 12}" y="${oy - 6}" font-size="11">x</text><text x="${ox + 6}" y="12" font-size="11">y</text><text x="${ox - 12}" y="${oy + 13}" font-size="10">O</text></svg>`,
          marks: [['점근선', P.q], ['지나는 점 x', P.p], ['지나는 점 y', 1 + P.q]] };
      },
      stem(P) {
        const e = 'x' + (P.p ? (P.p < 0 ? '+' : '-') + Math.abs(P.p) : '');
        return { text: `함수 y = ${P.k}${sup(e)}${P.q ? (P.q < 0 ? ' − ' : ' + ') + Math.abs(P.q) : ''}의 그래프가 그림과 같다. 이 그래프가 점 (${num(P.p + 1)}, m)을 지날 때, m의 값은? [3점]`,
          answer: P.k + P.q, refs: [['점근선', P.q], ['지나는 점 x', P.p], ['지나는 점 y', 1 + P.q]] };
      }
    },
    triangle: {
      fields: [['a', '변 a의 길이', 2, 12, 1], ['b', '변 b의 길이', 2, 12, 1], ['c', '끼인각 C (도)', 30, 150, 30]],
      svg(P) {
        const ang = P.c * Math.PI / 180, ax = P.b * Math.cos(ang), ay = P.b * Math.sin(ang);
        const xs = [0, P.a, ax], ys = [0, 0, ay];
        const minx = Math.min(...xs), maxx = Math.max(...xs), maxy = Math.max(...ys);
        const s = Math.min(180 / (maxx - minx), 120 / maxy);
        const X = x => 30 + (x - minx) * s, Y = y => 150 - y * s;
        return { svg: `<svg viewBox="0 0 240 180"><polygon points="${X(0)},${Y(0)} ${X(P.a)},${Y(0)} ${X(ax)},${Y(ay)}" fill="#eef3f9" stroke="#1f2a37" stroke-width="2"/><path d="M${X(0) + 18},${Y(0)} A18 18 0 0 0 ${X(0) + 18 * Math.cos(ang)},${Y(0) - 18 * Math.sin(ang)}" fill="none" stroke="#b83b3b"/><text x="${X(0) + 20}" y="${Y(0) - 8}" font-size="11" fill="#b83b3b">${P.c}°</text><text x="${(X(0) + X(P.a)) / 2}" y="${Y(0) + 16}" font-size="12" text-anchor="middle">${P.a}</text><text x="${(X(0) + X(ax)) / 2 - 10}" y="${(Y(0) + Y(ay)) / 2}" font-size="12" text-anchor="end">${P.b}</text><text x="${X(0) - 12}" y="${Y(0) + 4}" font-size="12">C</text><text x="${X(P.a) + 4}" y="${Y(0) + 4}" font-size="12">B</text><text x="${X(ax)}" y="${Y(ay) - 6}" font-size="12">A</text></svg>`, marks: [['변 CB', P.a], ['변 CA', P.b], ['각 C', P.c]] };
      },
      stem(P) {
        const k = P.a * P.b, rt = { 30: [4, ''], 150: [4, ''], 90: [2, ''], 60: [4, '√3'], 120: [4, '√3'], 45: [4, '√2'], 135: [4, '√2'] }[P.c] || [4, ''];
        return { text: `그림과 같이 CB = ${P.a}, CA = ${P.b}, ∠C = ${P.c}°인 삼각형 ABC의 넓이는? [3점]`, answer: `${r1(k / rt[0])}${rt[1]}`, refs: [['변 CB', P.a], ['변 CA', P.b], ['각 C', P.c]] };
      }
    },
    vt: {
      fields: [['v0', '처음 속도 (m/s)', 0, 12, 1], ['acc', '가속도 (m/s²)', -3, 3, 1], ['t', '시간 (s)', 2, 6, 1]],
      svg(P) {
        const vT = P.v0 + P.acc * P.t, vmax = Math.max(P.v0, vT, 1), sx = t => 40 + t * (150 / P.t), sy = v => 150 - v * (120 / vmax);
        return { svg: `<svg viewBox="0 0 240 180"><line x1="40" y1="150" x2="225" y2="150" stroke="#555"/><line x1="40" y1="155" x2="40" y2="15" stroke="#555"/><text x="236" y="166" font-size="11" text-anchor="end">시간(s)</text><text x="44" y="14" font-size="11">속도(m/s)</text>
          <polygon points="${sx(0)},150 ${sx(0)},${sy(P.v0)} ${sx(P.t)},${sy(vT)} ${sx(P.t)},150" fill="#e8f0f9"/><line x1="${sx(0)}" y1="${sy(P.v0)}" x2="${sx(P.t)}" y2="${sy(vT)}" stroke="#1f2a37" stroke-width="2.2"/>
          <line x1="40" y1="${sy(P.v0)}" x2="${sx(0)}" y2="${sy(P.v0)}" stroke="#999" stroke-dasharray="3 3"/><text x="34" y="${sy(P.v0) + 4}" font-size="12" text-anchor="end">${P.v0}</text>
          <line x1="40" y1="${sy(vT)}" x2="${sx(P.t)}" y2="${sy(vT)}" stroke="#999" stroke-dasharray="3 3"/><text x="34" y="${sy(vT) + 4}" font-size="12" text-anchor="end">${vT}</text>
          <line x1="${sx(P.t)}" y1="150" x2="${sx(P.t)}" y2="${sy(vT)}" stroke="#999" stroke-dasharray="3 3"/><text x="${sx(P.t)}" y="166" font-size="12" text-anchor="middle">${P.t}</text><text x="34" y="164" font-size="11">0</text></svg>`, marks: [['처음 속도', P.v0], ['나중 속도', vT], ['시간', P.t]] };
      },
      stem(P) {
        const vT = P.v0 + P.acc * P.t, ask = P.ask || 1;
        const q = ask === 2 ? '이 물체의 가속도의 크기는?' : '이 동안 물체가 이동한 거리는?';
        return { text: `그림은 직선 위를 운동하는 물체의 속도를 시간에 따라 나타낸 것이다. 0초부터 ${P.t}초까지 속도가 ${P.v0} m/s에서 ${vT} m/s로 일정하게 변했을 때, ${q} [2점]`,
          answer: ask === 2 ? `${Math.abs(P.acc)} m/s²` : `${r1((P.v0 + vT) / 2 * P.t)} m`, refs: [['처음 속도', P.v0], ['나중 속도', vT], ['시간', P.t]], warn: vT < 0 ? '나중 속도가 음수 — 방향이 바뀌는 문항은 발문 조건을 다시 확인해야 합니다' : '' };
      }
    },
    // 물리학Ⅰ 역학 — 빨라졌다가 느려지는 운동
    vt2: {
      fields: [['v', '최대 속력 (m/s)', 2, 12, 1], ['t1', '빨라지는 시간 (s)', 1, 6, 1], ['t2', '느려지는 시간 (s)', 1, 6, 1]],
      svg(P) {
        const T = P.t1 + P.t2, sx = t => 40 + t * (150 / T), sy = v => 150 - v * (115 / P.v);
        return { svg: `<svg viewBox="0 0 240 180"><line x1="40" y1="150" x2="225" y2="150" stroke="#555"/><line x1="40" y1="155" x2="40" y2="15" stroke="#555"/><text x="236" y="166" font-size="11" text-anchor="end">시간(s)</text><text x="44" y="14" font-size="11">속도(m/s)</text>
          <polygon points="${sx(0)},150 ${sx(P.t1)},${sy(P.v)} ${sx(T)},150" fill="#e8f0f9"/><polyline points="${sx(0)},150 ${sx(P.t1)},${sy(P.v)} ${sx(T)},150" fill="none" stroke="#1f2a37" stroke-width="2.2"/>
          <line x1="40" y1="${sy(P.v)}" x2="${sx(P.t1)}" y2="${sy(P.v)}" stroke="#999" stroke-dasharray="3 3"/><line x1="${sx(P.t1)}" y1="150" x2="${sx(P.t1)}" y2="${sy(P.v)}" stroke="#999" stroke-dasharray="3 3"/>
          <text x="34" y="${sy(P.v) + 4}" font-size="12" text-anchor="end">${P.v}</text><text x="${sx(P.t1)}" y="166" font-size="12" text-anchor="middle">${P.t1}</text><text x="${sx(T)}" y="166" font-size="12" text-anchor="middle">${T}</text><text x="34" y="164" font-size="11">0</text></svg>`,
          marks: [['최대 속력', P.v], ['빨라진 시간', P.t1], ['멈춘 시각', T]] };
      },
      stem(P) {
        const ask = P.ask || 1, T = P.t1 + P.t2;
        const q = ask === 2 ? '느려지는 동안 물체의 가속도의 크기는?' : '물체가 이동한 전체 거리는?';
        return { text: `그림은 정지해 있던 물체가 직선 위에서 ${P.t1}초 동안 일정하게 빨라져 속력이 ${P.v} m/s가 된 뒤, 일정하게 느려져 ${T}초에 멈출 때까지 속도를 시간에 따라 나타낸 것이다. ${q} [2점]`,
          answer: ask === 2 ? `${r1(P.v / P.t2)} m/s²` : `${r1(P.v * T / 2)} m`, refs: [['최대 속력', P.v], ['빨라진 시간', P.t1], ['멈춘 시각', T]] };
      }
    },
    // 물리학Ⅰ 역학 — 도르래로 연결된 두 물체 (뉴턴 운동 법칙)
    pulley: {
      fields: [['mA', '수평면 위 물체 A (kg)', 1, 8, 1], ['mB', '매달린 물체 B (kg)', 1, 8, 1]],
      svg(P) {
        return { svg: `<svg viewBox="0 0 240 180"><rect x="14" y="70" width="168" height="8" fill="#d9dee6" stroke="#555"/><line x1="26" y1="78" x2="26" y2="170" stroke="#555" stroke-width="3"/><line x1="170" y1="78" x2="170" y2="170" stroke="#555" stroke-width="3"/>
          <rect x="58" y="38" width="56" height="32" fill="#e8f0f9" stroke="#1f2a37" stroke-width="1.8"/><text x="86" y="52" font-size="12" text-anchor="middle" font-weight="700">A</text><text x="86" y="65" font-size="11" text-anchor="middle">${P.mA} kg</text>
          <line x1="114" y1="53" x2="190" y2="53" stroke="#1f2a37" stroke-width="1.5"/><line x1="182" y1="70" x2="190" y2="62" stroke="#555" stroke-width="2"/><circle cx="190" cy="62" r="9" fill="#fff" stroke="#1f2a37" stroke-width="1.8"/><circle cx="190" cy="62" r="2" fill="#1f2a37"/>
          <line x1="199" y1="62" x2="199" y2="118" stroke="#1f2a37" stroke-width="1.5"/><rect x="183" y="118" width="32" height="34" fill="#fdf2df" stroke="#1f2a37" stroke-width="1.8"/><text x="199" y="133" font-size="12" text-anchor="middle" font-weight="700">B</text><text x="199" y="146" font-size="10.5" text-anchor="middle">${P.mB} kg</text>
          <text x="40" y="100" font-size="10.5" fill="#637083">마찰 없는 수평면</text></svg>`, marks: [['A 질량', P.mA], ['B 질량', P.mB]] };
      },
      stem(P) {
        const a = 10 * P.mB / (P.mA + P.mB), ask = P.ask || 1;
        const q = ask === 2 ? '실이 A를 당기는 힘의 크기는?' : 'A의 가속도의 크기는?';
        return { text: `그림과 같이 마찰이 없는 수평면 위의 물체 A(${P.mA} kg)와 실로 연결된 물체 B(${P.mB} kg)를 가만히 놓았다. ${q} (단, 중력 가속도는 10 m/s²이고, 도르래와 실의 질량은 무시한다.) [2점]`,
          answer: ask === 2 ? `${r1(P.mA * a)} N` : `${r1(a)} m/s²`, refs: [['A 질량', P.mA], ['B 질량', P.mB]] };
      }
    },
    // 물리학Ⅰ 역학 — 운동량 보존 (충돌 후 한 덩어리)
    collide: {
      fields: [['m1', '물체 A 질량 (kg)', 1, 6, 1], ['v1', 'A의 처음 속력 (m/s)', 2, 12, 1], ['m2', '정지한 물체 B 질량 (kg)', 1, 6, 1]],
      svg(P) {
        return { svg: `<svg viewBox="0 0 240 180"><line x1="10" y1="130" x2="230" y2="130" stroke="#555" stroke-width="2"/>${[20, 50, 80, 110, 140, 170, 200].map(x => `<line x1="${x}" y1="130" x2="${x - 8}" y2="138" stroke="#999"/>`).join('')}
          <rect x="26" y="92" width="52" height="38" fill="#e8f0f9" stroke="#1f2a37" stroke-width="1.8"/><text x="52" y="108" font-size="12" text-anchor="middle" font-weight="700">A</text><text x="52" y="122" font-size="11" text-anchor="middle">${P.m1} kg</text>
          <line x1="84" y1="111" x2="130" y2="111" stroke="#b83b3b" stroke-width="2"/><path d="M130,106 L139,111 L130,116 Z" fill="#b83b3b"/><text x="110" y="100" font-size="12" text-anchor="middle" fill="#b83b3b">${P.v1} m/s</text>
          <rect x="160" y="92" width="52" height="38" fill="#fdf2df" stroke="#1f2a37" stroke-width="1.8"/><text x="186" y="108" font-size="12" text-anchor="middle" font-weight="700">B</text><text x="186" y="122" font-size="11" text-anchor="middle">${P.m2} kg</text><text x="186" y="84" font-size="11" text-anchor="middle" fill="#637083">정지</text></svg>`,
          marks: [['A 질량', P.m1], ['A 속력', P.v1], ['B 질량', P.m2]] };
      },
      stem(P) {
        return { text: `그림과 같이 마찰이 없는 수평면에서 질량 ${P.m1} kg인 물체 A가 ${P.v1} m/s의 속력으로 운동하여 정지해 있던 질량 ${P.m2} kg인 물체 B와 충돌한 뒤, 한 덩어리가 되어 운동하였다. 충돌 후 한 덩어리의 속력은? [2점]`,
          answer: `${r1(P.m1 * P.v1 / (P.m1 + P.m2))} m/s`, refs: [['A 질량', P.m1], ['A 속력', P.v1], ['B 질량', P.m2]] };
      }
    },
    circuit: {
      fields: [['V', '전원 전압 (V)', 3, 24, 1], ['r1', '저항 R₁ (Ω)', 1, 10, 1], ['r2', '저항 R₂ (Ω)', 1, 10, 1]],
      svg(P) {
        const zig = (x, y, horiz) => { let d = `M${x},${y}`; for (let i = 0; i < 6; i++) d += horiz ? ` l5,${i % 2 ? 8 : -8}` : ` l${i % 2 ? 8 : -8},5`; return d + (horiz ? ' l5,0' : ' l0,5'); };
        return { svg: `<svg viewBox="0 0 240 180"><path d="M40,40 L95,40 M140,40 L200,40 L200,70 M200,110 L200,150 L40,150 L40,105 M40,85 L40,40" fill="none" stroke="#1f2a37" stroke-width="2"/><path d="${zig(105, 40, true)}" fill="none" stroke="#1f2a37" stroke-width="2"/><path d="M95,40 L105,40" stroke="#1f2a37" stroke-width="2"/><path d="${zig(200, 70, false)}" fill="none" stroke="#1f2a37" stroke-width="2"/><line x1="26" y1="85" x2="54" y2="85" stroke="#1f2a37" stroke-width="2.5"/><line x1="32" y1="105" x2="48" y2="105" stroke="#1f2a37" stroke-width="4"/><text x="118" y="26" font-size="12" text-anchor="middle">R₁ = ${P.r1} Ω</text><text x="186" y="94" font-size="12" text-anchor="end">R₂ = ${P.r2} Ω</text><text x="58" y="100" font-size="12">${P.V} V</text></svg>`, marks: [['전압', P.V], ['R₁', P.r1], ['R₂', P.r2]] };
      },
      stem(P) { return { text: `그림과 같이 저항 R₁(${P.r1} Ω)과 R₂(${P.r2} Ω)를 ${P.V} V 전원에 직렬로 연결하였다. R₁ 양단에 걸리는 전압은? [2점]`, answer: `${r1(P.V * P.r1 / (P.r1 + P.r2))} V`, refs: [['전압', P.V], ['R₁', P.r1], ['R₂', P.r2]] }; }
    }
  };
  // 같은 매개변수면 같은 id — 화면과 hwpx 미리보기에 같은 SVG 문자열이 들어가게
  function clipId(p, P) { return p + Object.values(P).join('_').replace(/[^0-9a-z_]/gi, 'm'); }
  const num = v => v < 0 ? `−${Math.abs(v)}` : `${v}`;
  // [[계수, 'x³'], ...] → 'x³ − 3x² + 2x'
  function poly(terms) {
    let s = '';
    terms.forEach(([c, t]) => {
      if (!c) return;
      const a = Math.abs(c), body = t ? (a === 1 ? t : a + t) : String(a);
      s += s ? (c < 0 ? ' − ' : ' + ') + body : (c < 0 ? '−' : '') + body;
    });
    return s || '0';
  }
  const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '-': '⁻', x: 'ˣ' };
  const sup = s => [...s].map(c => SUP[c] || c).join('');
  function axes(W, H, ox, oy) { return `<line x1="6" y1="${oy}" x2="${W - 6}" y2="${oy}" stroke="#888"/><line x1="${ox}" y1="6" x2="${ox}" y2="${H - 6}" stroke="#888"/>`; }
  function choicesFor(ans) {
    const m = /^(-?[\d.]+)(.*)$/.exec(String(ans)); if (!m) return [ans];
    const n = +m[1], u = m[2]; const set = [n];
    [2, -2, 4, 1, -1, 6, -4, 3].forEach(d => { if (set.length < 5 && !set.includes(r1(n + d))) set.push(r1(n + d)); });
    set.sort((a, b) => a - b);
    return set.map(v => num(v) + u);
  }
  const figParams = f => S.figureEdits[f.id] || f.params;
  function figBlock(f, P) { return FIGDEF[f.type].svg(P).svg; }

  // 변형 문항 시연 — 수학 1개 단원(수학Ⅱ 미분) · 과학 1개 단원(물리학Ⅰ 역학과 에너지) 각 10문항
  const BASE_OF = { tangent: 'fig-01', cubicext: 'fig-02', vt: 'fig-05', vt2: 'fig-06', pulley: 'fig-07', collide: 'fig-08' };
  const VARIANTS = (() => {
    const m = [['tangent', { a: 0, b: -3, t: 1, ask: 1 }], ['cubicext', { k: 1, c: 2, ask: 1 }], ['tangent', { a: -3, b: 2, t: 2, ask: 2 }], ['tangent', { a: 0, b: -1, t: -1, ask: 1 }], ['cubicext', { k: 2, c: 0, ask: 2 }],
      ['tangent', { a: 1, b: -2, t: 1, ask: 3 }], ['cubicext', { k: 1, c: -1, ask: 3 }], ['tangent', { a: -1, b: 0, t: 2, ask: 1 }], ['cubicext', { k: 2, c: 5, ask: 1 }], ['tangent', { a: 0, b: -4, t: -2, ask: 2 }]];
    const s = [['vt', { v0: 2, acc: 2, t: 4, ask: 1 }], ['vt2', { v: 8, t1: 2, t2: 4, ask: 1 }], ['pulley', { mA: 3, mB: 2, ask: 1 }], ['collide', { m1: 2, v1: 6, m2: 1 }], ['vt', { v0: 12, acc: -2, t: 5, ask: 1 }],
      ['vt2', { v: 6, t1: 3, t2: 2, ask: 2 }], ['pulley', { mA: 2, mB: 3, ask: 2 }], ['vt', { v0: 0, acc: 3, t: 4, ask: 2 }], ['collide', { m1: 1, v1: 8, m2: 3 }], ['vt2', { v: 10, t1: 5, t2: 5, ask: 1 }]];
    const mk = p => (v, i) => ({ id: p + (i + 1), base: BASE_OF[v[0]], params: v[1] });
    return { m: m.map(mk('m')), s: s.map(mk('s')) };
  })();
  const shortSrc = f => { const m = /(학평|모평).*?(\d+쪽) · (\d+번)/.exec(f.source); return m ? `${m[1]} ${m[2]} ${m[3]}` : f.source; };

  function figures(parts, q) {
    const tab = q.tab || 'library';
    const sub = q.subject || '';
    const T = `<div class="tabs"><a href="#/figures?tab=extract" class="${tab === 'extract' ? 'on' : ''}">① 기출 PDF 그림 추출</a><a href="#/figures" class="${tab === 'library' ? 'on' : ''}">② 저장된 그림 라이브러리</a><a href="#/figures?tab=insert" class="${tab === 'insert' ? 'on' : ''}">③ 변형 문항 자동 삽입</a></div>`;
    const head = `<div class="page-head"><div><h1>그림 자료</h1><p>기출 PDF에서 문항 그림을 문항 단위로 잘라 문항 번호·단원 이름표와 함께 저장하고, 새 변형 문항에 맞춰 다시 그려 넣습니다.</p></div></div>`;
    if (tab === 'extract') return head + T + extractTab(q);
    if (tab === 'library') {
      const list = SEED.figures.filter(f => !sub || f.subject === sub);
      return head + T + `<div class="row" style="margin-bottom:14px">${['', '수학', '과학'].map(s => `<a class="btn sm ${sub === s ? '' : 'ghost'}" href="#/figures${s ? '?subject=' + encodeURIComponent(s) : ''}">${s || '전체'}</a>`).join('')}<span class="spacer"></span><span class="small muted">그림 ${list.length}개 · 가상 기출 세트에서 추출</span></div>
        <div class="fig-grid">${list.map(f => `<a class="card fig-card" href="#/figure/${f.id}"><div class="fig-thumb">${figBlock(f, figParams(f))}</div>
          <div class="row"><span class="badge info">${f.subject}</span><span class="badge">${f.kind}</span><span class="badge">${f.no}번</span>${S.figureEdits[f.id] ? '<span class="badge violet">수치 변경됨</span>' : ''}</div>
          <div><b>${esc(f.unit)}</b><div class="small muted">${esc(f.source)} · <code>${esc(f.std)}</code></div></div></a>`).join('')}</div>`;
    }
    const all = [['수학 · 수학Ⅱ 미분 (접선·극대·극소)', VARIANTS.m], ['과학 · 물리학Ⅰ 역학과 에너지 (운동·뉴턴 법칙·운동량)', VARIANTS.s]];
    const pick = [...VARIANTS.m, ...VARIANTS.s].find(v => v.id === (q.v || 'm3')) || VARIANTS.m[2];
    const pf = FIG[pick.base];
    const preview = previewPair(pf, pick.params, pick.id.toUpperCase());
    const usedIds = [...new Set([...VARIANTS.m, ...VARIANTS.s].map(v => v.base))].sort();
    const unused = SEED.figures.filter(f => !usedIds.includes(f.id));
    const useNote = `<div class="callout mt">라이브러리 그림 <b>${SEED.figures.length}개</b> 중 단원 이름표가 맞는 <b>${usedIds.length}개</b>(${usedIds.map(id => `<a href="#/figure/${id}"><code>${id}</code></a>`).join(' ')})를 검색해 다시 그려 넣었습니다. ${unused.length ? `나머지 ${unused.length}개(${unused.map(f => `<code>${f.id}</code> ${esc(f.unit.split(' (')[0])}`).join(', ')})는 이번 시연 단원과 달라 검색에서 빠졌습니다.` : ''}</div>`;
    return head + T + `<div class="grid g4">
        <div class="card kpi"><div class="lbl">그림이 필요한 문항</div><div class="val">20<small>문항</small></div><div class="sub">수학 10 · 과학 10</div></div>
        <div class="card kpi"><div class="lbl">그림 삽입</div><div class="val">20<small>/ 20</small></div><div class="sub">삽입률 100%</div></div>
        <div class="card kpi"><div class="lbl">그림·발문 수치 일치</div><div class="val">20<small>/ 20</small></div><div class="sub">그림 값과 발문 값 대조</div></div>
        <div class="card kpi"><div class="lbl">화면 = 한글(hwpx)</div><div class="val">같음</div><div class="sub">같은 그림 원본을 양쪽에 사용</div></div></div>${useNote}
      <div class="card mt"><div class="card-head"><div><h2>미리보기 — ${pick.id.toUpperCase()} · 화면과 한글(hwpx) 출력</h2><p>${esc(pf.unit)} · 아래 표에서 ‘미리보기’를 누르면 다른 문항으로 바뀝니다.</p></div><span class="badge ok">같은 그림</span></div>${preview}</div>
      ${all.map(([title, vs]) => `<div class="card mt"><div class="card-head"><h2>${title} 변형 10문항</h2><span class="badge ok">삽입 10/10</span></div>
        <div class="tbl-wrap"><table class="tbl rsp fixed"><colgroup><col style="width:64px"><col style="width:132px"><col><col style="width:132px"><col style="width:96px"><col style="width:104px"></colgroup>
        <thead><tr><th class="nw">번호</th><th class="nw">그림</th><th>변형 문항 발문</th><th class="nw">가져온 기출 그림</th><th class="nw">수치 일치</th><th></th></tr></thead><tbody>
        ${vs.map(v => { const f = FIG[v.base]; const st = FIGDEF[f.type].stem(v.params); return `<tr class="${pick.id === v.id ? 'sel' : ''}"><td data-label="번호"><b>${v.id.toUpperCase()}</b></td><td data-label="그림"><div class="fig-thumb" style="width:108px">${figBlock(f, v.params)}</div></td><td data-label="발문" class="small">${esc(st.text)}<div class="muted mt-s">정답 ${esc(String(st.answer))}</div></td><td data-label="기출 그림" class="small"><code>${f.id}</code><div class="muted">${esc(shortSrc(f))}</div><span class="badge info">다시 그림</span></td><td data-label="수치 일치"><span class="badge ok">일치</span></td><td data-label=""><a class="btn sm ghost" href="#/figures?tab=insert&v=${v.id}">미리보기</a></td></tr>`; }).join('')}
        </tbody></table></div></div>`).join('')}`;
  }

  /* 기출 PDF 페이지에서 그림 영역을 찾아 잘라 내고, 문항 번호·단원 이름표를 붙여 저장하는 과정 */
  let X = { page: 'p-math', phase: 4 };
  const XSTEPS = [['PDF 페이지를 이미지로 바꾸기', '300dpi로 변환, 2단 편집 인식'], ['그림 영역 찾기', '그래프·도형·좌표·실험 장치·표를 상자로 표시'], ['문항 번호와 짝짓기', '그림 위쪽 가장 가까운 문항 번호에 연결, 그림 없는 문항은 건너뜀'], ['단원 이름표 붙여 DB 저장', '기출 DB의 성취기준 코드로 단원 이름표를 붙임']];
  function extractTab(q) {
    const pg = SEED.pdfPages.find(p => p.id === (q.page || X.page)) || SEED.pdfPages[0];
    if (X.page !== pg.id) X = { page: pg.id, phase: 4 };
    const ph = X.phase;
    const figItems = pg.items.filter(i => i.fig);
    const ch5 = list => `<div class="pq-ch">${list.map((c, k) => `<span>${'①②③④⑤'[k]} ${esc(c)}</span>`).join('')}</div>`;
    const pageHtml = pg.items.map(it => {
      if (it.text) return `<div class="pq"><b>${it.no}.</b> ${esc(it.text)}${ch5(it.choices)}${ph >= 3 ? '<span class="pq-skip">그림 없음 · 건너뜀</span>' : ''}</div>`;
      const f = FIG[it.fig]; const st = FIGDEF[f.type].stem(f.params);
      return `<div class="pq"><b>${it.no}.</b> ${esc(st.text)}<div class="crop ${ph >= 2 ? 'on' : ''} ${ph >= 4 ? 'saved' : ''}">${ph >= 2 ? `<span class="crop-lbl">${ph >= 3 ? `${it.no}번 · ${esc(f.unit.split(' (')[0])}` : '그림 영역'}</span>` : ''}${figBlock(f, f.params)}</div>${ch5(choicesFor(st.answer))}</div>`;
    }).join('');
    const steps = XSTEPS.map((s, i) => `<li class="${ph > i ? 'done' : ph === i ? 'run' : ''}"><b>${i + 1}. ${s[0]}</b><span>${s[1]}</span></li>`).join('');
    const rows = figItems.map(it => { const f = FIG[it.fig]; return `<tr><td data-label="그림"><div class="fig-thumb" style="width:84px">${figBlock(f, f.params)}</div></td><td data-label="문항 번호"><b>${it.no}번</b><div class="small muted">${pg.page}쪽</div></td><td data-label="단원 이름표"><div><b class="small">${esc(f.unit)}</b><div><code>${esc(f.std)}</code></div></div></td><td data-label="종류">${esc(f.kind)}</td><td data-label="영역 (x, y, 폭×높이)" class="small nw">${f.bbox[0]}, ${f.bbox[1]} · ${f.bbox[2]}×${f.bbox[3]}</td><td data-label="저장"><a href="#/figure/${f.id}"><code>${f.id}</code></a> <span class="badge ok">저장됨</span></td></tr>`; }).join('');
    const f1 = FIG[figItems[0].fig];
    // 전체 추출 현황 — 홈 KPI(그림 9개)와 같은 숫자. 시연 페이지는 그중 한 쪽일 뿐임을 밝힌다
    const bySrc = {}; SEED.figures.forEach(f => { const k = f.source.replace(/ · \d+번$/, ''); (bySrc[k] = bySrc[k] || []).push(f); });
    const cnt = s => SEED.figures.filter(f => f.subject === s).length;
    const total = `<div class="card" style="margin-bottom:14px"><div class="card-head"><div><h2>지금까지 추출된 그림 ${SEED.figures.length}개 <span class="muted small">수학 ${cnt('수학')} · 과학 ${cnt('과학')}</span></h2><p>가상 기출 시험지 ${Object.keys(bySrc).length}개 쪽에서 추출 · 아래 시연은 그중 ${esc(pg.subject)} ${pg.page}쪽(그림 ${figItems.length}개)입니다.</p></div><a class="btn sm ghost" href="#/figures">라이브러리에서 ${SEED.figures.length}개 모두 보기 →</a></div>
      <div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>기출 PDF 쪽</th><th class="num nw">그림</th><th>저장된 그림</th></tr></thead><tbody>
      ${Object.entries(bySrc).map(([k, fs]) => `<tr class="${fs.some(f => f.page === pg.id) ? 'sel' : ''}"><td data-label="기출 PDF 쪽">${esc(k)}${fs.some(f => f.page === pg.id) ? ' <span class="badge info">이 페이지</span>' : ''}</td><td class="num" data-label="그림">${fs.length}개</td><td data-label="저장된 그림">${fs.map(f => `<a href="#/figure/${f.id}"><code>${f.id}</code></a> <span class="small muted">${f.no}번</span>`).join(' · ')}</td></tr>`).join('')}
      <tr><td data-label="기출 PDF 쪽"><b>합계</b></td><td class="num" data-label="그림"><b>${SEED.figures.length}개</b></td><td data-label="저장된 그림" class="small muted">홈의 ‘추출된 그림 자료’와 같은 수</td></tr>
      </tbody></table></div></div>`;
    return total + `<div class="row" style="margin-bottom:14px">${SEED.pdfPages.map(p => `<a class="btn sm ${p.id === pg.id ? '' : 'ghost'}" href="#/figures?tab=extract&page=${p.id}">${esc(p.subject)} · ${p.page}쪽</a>`).join('')}<span class="spacer"></span>
        <button class="btn" data-act="extract" ${ph < 4 || S.role !== 'operator' ? 'disabled' : ''}>${ic('play', 15)}이 페이지 다시 추출</button></div>
      <div class="grid ex">
        <div class="card"><div class="card-head"><div><h2>기출 PDF 원본</h2><p>${esc(pg.title)} · ${pg.page}쪽 · 점선 상자 = 자동으로 찾은 그림 영역</p></div><span class="file">exams/2025-mock-${pg.subject === '수학' ? 'math' : 'phys1'}.pdf</span></div>
          <div class="pdfpage"><div class="pdf-head"><span>${esc(pg.title)}</span><span>${pg.page}</span></div><div class="pdf-cols">${pageHtml}</div></div></div>
        <div class="stack">
          <div class="card"><div class="card-head"><h2>추출 단계</h2>${ph >= 4 ? `<span class="badge ok">그림 ${figItems.length}개 저장</span>` : '<span class="badge info">진행 중</span>'}</div><ol class="xsteps">${steps}</ol></div>
          <div class="card"><div class="card-head"><h2>DB에 저장된 기록 (예: ${f1.no}번)</h2></div>
<pre class="code">{ <span class="k">"id"</span>: <span class="s">"${f1.id}"</span>, <span class="k">"exam"</span>: <span class="s">"${esc(pg.title.split(' · ')[0])}"</span>,
  <span class="k">"page"</span>: <span class="n">${pg.page}</span>, <span class="k">"no"</span>: <span class="n">${f1.no}</span>,  <span class="c">// 문항 번호</span>
  <span class="k">"unit"</span>: <span class="s">"${esc(f1.unit)}"</span>,  <span class="c">// 단원 이름표</span>
  <span class="k">"std"</span>: <span class="s">"${esc(f1.std)}"</span>, <span class="k">"kind"</span>: <span class="s">"${esc(f1.kind)}"</span>,
  <span class="k">"bbox"</span>: [<span class="n">${f1.bbox.join('</span>, <span class="n">')}</span>], <span class="k">"file"</span>: <span class="s">"figures/${f1.id}.svg"</span> }</pre></div>
        </div></div>
      <div class="card mt"><div class="card-head"><div><h2>잘라 낸 그림 — 문항 번호·단원 이름표</h2><p>그림 ${figItems.length}개 저장 · 그림 없는 문항 ${pg.items.length - figItems.length}개 건너뜀 · 저장된 그림은 ‘변형 문항 자동 삽입’에서 검색됩니다.</p></div></div>
        ${ph >= 4 ? `<div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th class="nw">그림</th><th class="nw">문항 번호</th><th>단원 이름표</th><th class="nw">종류</th><th class="nw">영역 (x, y, 폭×높이)</th><th class="nw">저장</th></tr></thead><tbody>${rows}</tbody></table></div>`
          : `<div class="empty">${ic('image', 30)}<b>추출 중입니다</b>${esc(XSTEPS[Math.max(0, ph)][0])}…</div>`}</div>`;
  }
  function previewPair(f, P, label) {
    const st = FIGDEF[f.type].stem(P); const ch = choicesFor(st.answer);
    const svg = figBlock(f, P);
    return `<div class="grid g2"><div><h3>웹 화면</h3><div class="screen-frame mt-s"><div class="small muted">${esc(label)} · ${esc(f.unit)}</div><p class="mt-s">${esc(st.text)}</p><div class="fig">${svg}</div>
        <div class="row small">${ch.map((c, i) => `<span>${'①②③④⑤'[i]} ${esc(c)}</span>`).join('')}</div></div></div>
      <div><h3>한글(hwpx) 출력 미리보기</h3><div class="paper mt-s"><span class="qn">${esc(label)}.</span> ${esc(st.text)}<div class="fig">${svg}</div><ol>${ch.map((c, i) => `<li>${'①②③④⑤'[i]} ${esc(c)}</li>`).join('')}</ol></div></div></div>
      ${sameFile(f, P, label)}
      <p class="small muted mt-s">두 화면은 같은 그림 원본(SVG)을 씁니다. 정답: ${esc(st.answer)}</p>`;
  }
  // 화면과 한글(hwpx)이 같은 그림 파일을 쓴다는 증빙 — 같은 원본에서 만든 파일의 지문(해시)을 나란히 보여 준다
  function sameFile(f, P, label) {
    const key = `${f.id}_${/^[a-z0-9]+$/i.test(label) ? label.toLowerCase() : 'v1'}`;
    let h = 2166136261; for (const c of FIGDEF[f.type].svg(P).svg) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const hx = h.toString(16).padStart(8, '0');
    return `<div class="tbl-wrap mt"><table class="tbl rsp"><thead><tr><th>출력</th><th>그림 파일</th><th>원본 지문</th></tr></thead><tbody>
      <tr><td data-label="출력">웹 화면</td><td data-label="파일"><code>figures/${key}.svg</code></td><td data-label="지문"><code>${hx}</code></td></tr>
      <tr><td data-label="출력">한글(hwpx)</td><td data-label="파일"><div><code>BinData/${key}.png</code> <span class="small muted">← 같은 SVG에서 변환</span></div></td><td data-label="지문"><div><code>${hx}</code> <span class="badge ok">일치</span></div></td></tr>
      </tbody></table></div>
      <pre class="code mt-s"><span class="c">&lt;!-- 기존 hwpx 출력 기능이 넣는 그림 칸 (section0.xml) --&gt;</span>
<span class="k">&lt;hp:pic</span> id="${key}"<span class="k">&gt;</span>&lt;hc:img binaryItemIDRef="${key}"/&gt;<span class="k">&lt;/hp:pic&gt;</span></pre>`;
  }
  function figure(parts) {
    const f = FIG[parts[1]];
    if (!f) return `<div class="card empty">${ic('image', 34)}<b>그림을 찾을 수 없습니다</b><a href="#/figures">그림 자료로</a></div>`;
    const P = Object.assign({}, figParams(f));
    const D = FIGDEF[f.type];
    return `<div class="crumb"><a href="#/figures">그림 자료</a> › ${esc(f.unit)} (${f.id})</div>
      <div class="page-head"><div><div class="row"><h1>${esc(f.unit)} — ${esc(f.kind)}</h1><span class="badge info">${f.subject}</span>${S.figureEdits[f.id] ? '<span class="badge violet">수치 변경됨</span>' : ''}</div><p>${esc(f.source)} · 단원 이름표: ${esc(f.unit)} · 문항 번호: ${esc(f.source.split(' ').pop())}</p></div></div>
      <div class="grid g2">
        <div class="card"><div class="card-head"><div><h2>수치 바꾸기</h2><p>값을 바꾸면 그림과 발문·선지가 함께 바뀝니다.</p></div></div>
          ${D.fields.map(([k, l, mn, mx, stp]) => `<div class="field"><label for="fp-${k}">${l}</label><input id="fp-${k}" data-fp="${k}" type="number" min="${mn}" max="${mx}" step="${stp}" value="${P[k]}"></div>`).join('')}
          <div class="row"><button class="btn" data-act="saveFig" data-id="${f.id}">변형 저장</button><button class="btn ghost" data-act="resetFig" data-id="${f.id}">기출 원래 값으로</button></div>
          <hr class="sep"><h3>수치 일치 검사</h3><div id="figCheck" class="mt-s"></div></div>
        <div class="card"><div class="card-head"><h2>다시 그린 그림</h2></div><div class="fig-thumb" id="figLive" style="max-width:420px;margin:0 auto">${D.svg(P).svg}</div></div>
      </div>
      <div class="card mt" id="figPair"></div>`;
  }
  figure.after = (parts) => { const f = FIG[parts[1]]; if (f) updateFig(f, Object.assign({}, figParams(f))); };
  function readFigParams(f) {
    const P = {}; FIGDEF[f.type].fields.forEach(([k, , mn, mx]) => { let v = +($('#fp-' + k) || {}).value; if (isNaN(v)) v = f.params[k]; P[k] = Math.max(mn, Math.min(mx, v)); }); return P;
  }
  function updateFig(f, P) {
    const D = FIGDEF[f.type]; const g = D.svg(P); const st = D.stem(P);
    $('#figLive').innerHTML = g.svg;
    const refs = Object.fromEntries(st.refs);
    const rows = g.marks.map(([k, v]) => { const ok = refs[k] === v; return `<tr><td data-label="항목">${esc(k)}</td><td class="num" data-label="그림 표시">${v}</td><td class="num" data-label="발문 값">${refs[k]}</td><td data-label="결과">${ok ? '<span class="badge ok">일치</span>' : '<span class="badge bad">불일치</span>'}</td></tr>`; }).join('');
    $('#figCheck').innerHTML = `<div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>항목</th><th class="num">그림 표시</th><th class="num">발문 값</th><th>결과</th></tr></thead><tbody>${rows}</tbody></table></div>${st.warn ? `<div class="callout warn mt-s">${esc(st.warn)}</div>` : ''}`;
    $('#figPair').innerHTML = `<div class="card-head"><h2>변형 문항 — 화면과 한글(hwpx) 출력</h2></div>` + previewPair(f, P, '변형 1');
  }

  /* ---------- 절차서 ---------- */
  function manual() {
    return `<div class="page-head"><div><h1>새 묶음 추가 절차서</h1><p>국어·수학·영어 등 다른 과목, 다른 서식을 붙일 때 이 순서만 따르면 됩니다. 엔진 코드는 열지 않습니다.</p></div><a class="btn" href="#/new-bundle">${ic('plus', 15)}화면에서 추가하기</a></div>
      <div class="grid g2">
        <div class="card"><h2>1. 폴더 하나를 만든다</h2><pre class="code mt-s"><span class="c"># 묶음 = 이 폴더 하나</span>
bundles/world-history/
├─ bundle.yaml        <span class="c"># 설정 파일 (지시문·검색 조건·합격 기준)</span>
├─ format.md          <span class="c"># 시험지·양식 형식 정본</span>
├─ data/              <span class="c"># 원본 데이터 (기출 DB 조회 조건 또는 파일)</span>
│  └─ source.yaml
└─ evalset.jsonl      <span class="c"># 평가 세트 (입력 + 기대 결과)</span></pre></div>
        <div class="card"><h2>2. 데이터 넣는 형식</h2>
          <p class="small muted mt-s">기출 DB에 이미 적재된 과목이면 조회 조건만 적습니다.</p>
          <pre class="code mt-s"><span class="k">source</span>: <span class="s">exam_db</span>
<span class="k">subject</span>: <span class="s">세계사</span>
<span class="k">standards</span>: <span class="s">"12세사*"</span>   <span class="c"># 성취기준 코드 이름표</span>
<span class="k">years</span>: <span class="n">2015</span>-<span class="n">2026</span></pre>
          <p class="small muted mt-s">평가 세트는 한 줄에 하나씩:</p>
          <pre class="code mt-s">{<span class="k">"id"</span>:<span class="s">"W-01"</span>,<span class="k">"input"</span>:<span class="s">"고3 · 전 범위 · 20문항"</span>,<span class="k">"expect"</span>:<span class="s">"모든 기준 통과"</span>}</pre></div>
        <div class="card"><h2>3. 설정 쓰는 법</h2>
          <ul class="small">
            <li><b>지시문</b> — 생활 언어로 작성 규칙을 적습니다. 과목 고유 규칙은 여기에만.</li>
            <li><b>예시 수·검색 조건·온도</b> — 숫자와 조건만. 자동 고도화가 이 값들을 바꿔 가며 점수를 올립니다.</li>
            <li><b>합격 기준</b> — 엔진의 검사기 ${SEED.checkers.length}종 중에서 고르고 기준값만 적습니다.</li>
            <li><b>새 검사기가 꼭 필요할 때만</b> 엔진에 추가합니다(이 경우 모든 묶음이 함께 씁니다).</li>
          </ul>
          <div class="callout mt-s">설정 파일에 두는 것: 데이터 위치, 형식 규칙, 지시문·예시, 검색 조건, 합격 기준, 평가 세트.<br>공통 엔진에 두는 것: 분석·자료 찾기·생성·채점·고쳐 쓰기 순서, 검사기, 자동 고도화 반복, 한글 출력.</div></div>
        <div class="card"><h2>4. 한 줄로 실행한다</h2>
          <div class="cmd mt-s">npm run bundle -- world-history --evalset</div>
          <p class="small muted mt-s">평가 세트 실행 → 점수표 생성. 자동 고도화까지 돌리려면:</p>
          <div class="cmd mt-s">npm run bundle -- world-history --optimize --rounds 5</div>
          <h3 class="mt">완료 확인</h3>
          <ul class="small"><li>점수표(전·후)가 생성되었는가</li><li>합격 기준을 모두 통과했는가</li><li><code>git diff engine/</code> 결과가 비어 있는가 (코드 수정 0)</li><li>승인함에 요청을 보냈는가</li></ul></div>
      </div>`;
  }

  /* ---------- 실행 기록 ---------- */
  function runs() {
    return `<div class="page-head"><div><h1>실행 기록</h1><p>평가·생성·고도화·승인이 모두 남습니다.</p></div></div>
      <div class="card">${S.runs.length ? `<div class="tbl-wrap"><table class="tbl rsp"><thead><tr><th>시각</th><th>묶음</th><th>종류</th><th>결과</th><th>상태</th></tr></thead><tbody>
      ${S.runs.map(r => `<tr><td data-label="시각" class="small">${r.at}</td><td data-label="묶음">${esc((B(r.bundle) || {}).name || r.bundle)}</td><td data-label="종류">${esc(r.kind)}</td><td data-label="결과" class="small">${esc(r.result)}</td><td data-label="상태">${r.ok ? '<span class="badge ok">통과</span>' : '<span class="badge warn">미달·진행</span>'}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="empty">${ic('clock', 34)}<b>기록이 없습니다</b></div>`}</div>`;
  }

  /* ---------- 동작 ---------- */
  const ACT = {
    evaluate(el) {
      const b = B(el.dataset.id); if (!b || busy) return;
      busy = true; el.disabled = true; el.innerHTML = '평가 세트 실행 중…';
      later(() => {
        busy = false;
        if (!b.before) {
          b.before = {}; b.rubric.forEach(id => { b.before[id] = BASE[id]; });
          b.after = clone(b.before); b.scoreBefore = b.score = 64; b.status = 'tuning'; b.passBefore = passCount(b);
          addRun(b.id, '평가 세트 실행', `첫 평가 · 합격 기준 ${passCount(b)}/${b.rubric.length} 통과 · 64점`, false);
          toast('평가 완료 — 점수표가 만들어졌습니다. 자동 고도화로 이어서 올려 보세요.');
        } else {
          b.dirty = false;
          addRun(b.id, '평가 세트 실행', `${critLine(b)} · ${mainMetric(b)}`, allPass(b));
          toast(`평가 완료 — 합격 기준 ${passCount(b)}/${b.rubric.length} 통과`);
        }
        save(); rerender();
      }, 1200);
    },
    saveConfig(el) {
      const b = B(el.dataset.id);
      const c = { prompt: $('#c-prompt').value.trim(), examples: +$('#c-ex').value, topK: +$('#c-topk').value, temperature: +$('#c-temp').value, retrievalFilter: $('#c-filter').value.trim() };
      if (!c.prompt) { toast('지시문을 비울 수 없습니다'); return; }
      const changed = Object.keys(c).filter(k => String(c[k]) !== String(b.config[k]));
      if (!changed.length) { toast('바뀐 값이 없습니다'); return; }
      Object.assign(b.config, c); bumpVersion(b); b.dirty = true;
      (b.changes = b.changes || []).push(`${b.version} · 직접 수정: ${changed.length}개 값`);
      save(); toast(`설정 저장 — ${b.version}. 평가 세트를 다시 실행해 확인하세요.`); rerender();
    },
    preset(el) { W = presetW(el.dataset.ds); rerender(); toast('예시 값으로 채웠습니다. 오른쪽 설정 파일을 확인하세요.'); },
    clearW() { W = blankW(); rerender(); },
    saveBundle() {
      const e = wErrors(); if (e.length) { toast('채워야 할 것: ' + e.join(', ')); return; }
      const d = DS[W.dataset];
      const rub = W.rubric.slice();
      const fixA = ['answer_leak', 'weak_distractor', 'event_overlap', 'date_rule', 'no_blank'].filter(id => rub.includes(id));
      const nb = {
        id: W.key, name: W.name.trim(), kind: '문항', target: W.target.trim() || `${W.count}문항`, status: 'new', version: 'v1', added: '데이터 + 설정 파일로 추가', codeChange: 0,
        dataset: `${d.name} ${d.count.toLocaleString()}건`, analysis: d.analysis, items: d.items,
        config: { prompt: W.prompt.trim() || '수능 형식으로 문항을 만든다.', examples: +W.examples, topK: +W.topK, retrievalFilter: W.filter, count: +W.count, choices: +W.choices, temperature: 0.4 },
        rubric: rub, before: null, after: null, score: 0, scoreBefore: 0,
        evalSet: [1, 2, 3, 4, 5, 6].map(i => ({ id: `${W.key.slice(0, 1).toUpperCase()}-0${i}`, input: ['고3 · 전 범위 · 20문항', '고3 · 근현대 집중 · 20문항', '난이도 높음 · 20문항', '같은 조건 2회 연속 생성', '자료 해석형 포함', '기출 유사 문항 차단 테스트'][i - 1], expect: ['모든 기준 통과', '해당 단원 비율 70% 이상', '자료 해석형 30% 이상', '2회 모두 기준 통과', '자료 설명 누락 0', '기출 베끼기 0건'][i - 1] })),
        candidates: [
          { area: '지시문', change: '공통 지시문 템플릿 적용 (오답·정답 노출 규칙)', delta: 12, effects: Object.fromEntries(fixA.map(id => [id, GOOD[id]])) },
          { area: '검색 조건', change: `자료 찾기 상위 ${W.topK}건→${+W.topK + 6}건`, delta: -2, effects: {} },
          { area: '예시', change: '원본 데이터에서 예시 문항 5개 자동 선별', delta: 15, effects: Object.fromEntries(rub.map(id => [id, GOOD[id]])) }
        ],
        trials: [], changes: []
      };
      S.bundles.push(nb);
      addRun(nb.id, '묶음 추가', `데이터 + 설정 파일로 추가 · 엔진 코드 변경 0줄`, true);
      save(); W = null; toast(`‘${nb.name}’ 묶음을 추가했습니다 — 이제 평가 세트를 실행하세요`);
      location.hash = `#/bundle/${nb.id}`;
    },
    twice(el) { G.twice = el.checked; rerender(); },
    paper() { G.paper = !G.paper; rerender(); },
    exportHwpx(el) {
      const b = B(el.dataset.id);
      addRun(b.id, '보고서 내보내기', `실패 원인 분석 보고서 · reports/${b.id}-${b.version}.hwpx`, true);
      save(); toast('기존 한글(hwpx) 출력 기능으로 보고서를 만들었습니다 — 시안에서는 미리보기만 제공합니다');
    },
    runGen() {
      if (S.role !== 'operator') return;
      G.phase = 0; G.recent = false; rerender();
      const b = B(G.bid);
      [1, 2, 3, 4].forEach(p => later(() => {
        G.phase = p; rerender();
        if (p === 4) {
          const n = b.kind === '서식' ? b.formSample.flags.length : (b.items || []).filter(i => i.flag).length;
          addRun(b.id, G.twice ? '연속 2회 생성' : '생성·채점', `${b.config.count}${b.kind === '서식' ? '건' : '문항'} 생성 · 걸린 ${n}개만 고쳐 씀${G.twice ? (allPass(b) ? ' · 2회 모두 통과' : ' · 일부 기준 미달') : ''}`, allPass(b));
          save(); toast('생성·채점 완료 — 걸린 항목만 고쳐 썼습니다');
        }
      }, p * 800));
    },
    trial(el) {
      const b = B(el.dataset.id); if (busy || !b.candidates.length) return;
      busy = true; rerender(); const bz = $('#optBusy'); if (bz) bz.textContent = '설정 바꿔 평가 세트 다시 채점 중…';
      later(() => {
        busy = false; const t = doTrial(b);
        addRun(b.id, '자동 고도화', `${t.n}회 · ${t.change} · ${fromTo(b, t.from, t.to)} · ${t.adopted ? '채택' : '되돌림'}`, t.adopted);
        save(); rerender(); toast(t.adopted ? `${fromTo(b, t.from, t.to)} — 설정 채택` : `${fromTo(b, t.from, t.to)} — 내려가서 되돌렸습니다`);
      }, 900);
    },
    trialAll(el) {
      const b = B(el.dataset.id); if (busy || !b.candidates.length) return;
      busy = true; rerender(); const bz = $('#optBusy'); if (bz) bz.textContent = `후보 ${b.candidates.length}개를 차례로 시도 중…`;
      const n = b.candidates.length;
      for (let i = 0; i < n; i++) later(() => {
        const t = doTrial(b);
        addRun(b.id, '자동 고도화', `${t.n}회 · ${t.change} · ${fromTo(b, t.from, t.to)} · ${t.adopted ? '채택' : '되돌림'}`, t.adopted);
        if (i === n - 1) { busy = false; toast(`${n}회 시도 완료 — ${mainMetric(b)}, ${critLine(b)}`); }
        save(); rerender();
        if (busy) { const z = $('#optBusy'); if (z) z.textContent = `${i + 1}/${n} 시도 완료…`; }
      }, 700 * (i + 1));
    },
    requestApproval(el) {
      const b = B(el.dataset.id); if (!allPass(b)) return;
      S.approvals.unshift({ id: 'ap-' + (++S.seq), bundle: b.id, version: b.version, at: now(), status: 'pending', scoreFrom: b.scoreBefore, scoreTo: b.score, snapshot: clone(b.after) });
      b.status = 'pending';
      addRun(b.id, '승인 요청', `${b.version} · ${mainMetric(b)} · 합격 기준 모두 통과`, true);
      save(); toast('승인 요청을 보냈습니다 — 검수 담당 승인함에 올라갔습니다'); rerender();
    },
    approve(el) { decide(el.dataset.id, 'approved'); },
    reject(el) { decide(el.dataset.id, 'rejected'); },
    saveFig(el) {
      const f = FIG[el.dataset.id]; const P = readFigParams(f);
      S.figureEdits[f.id] = P; save(); toast('변형 수치를 저장했습니다 — 라이브러리 썸네일도 바뀝니다'); rerender();
    },
    resetFig(el) { delete S.figureEdits[el.dataset.id]; save(); toast('기출 원래 값으로 되돌렸습니다'); rerender(); },
    extract() {
      if (S.role !== 'operator' || X.phase < 4) return;
      const pg = SEED.pdfPages.find(p => p.id === X.page);
      const n = pg.items.filter(i => i.fig).length;
      X.phase = 0; rerender();
      [1, 2, 3, 4].forEach(p => later(() => {
        X.phase = p; rerender();
        if (p === 4) {
          addRun('그림 자료', '그림 추출', `${pg.title} ${pg.page}쪽 · 그림 ${n}개 저장 · 그림 없는 문항 ${pg.items.length - n}개 건너뜀`, true);
          save(); toast(`그림 ${n}개를 문항 번호·단원 이름표와 함께 저장했습니다`);
        }
      }, p * 750));
    },
    // 20문항 카드 → 해당 문항 상세를 펼치고 그 위치로 이동
    openQ(el) {
      const d = document.getElementById('q-' + el.dataset.no); if (!d) return;
      d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' });
      d.classList.add('ping'); setTimeout(() => d.classList.remove('ping'), 1400);
    },
    expandAll(el) {
      const open = el.dataset.open === '1';
      document.querySelectorAll('#qdetail details.qitem').forEach(d => { d.open = open; });
      toast(open ? '문항 상세를 모두 펼쳤습니다' : '문항 상세를 모두 접었습니다');
    }
  };
  function decide(id, st) {
    if (S.role !== 'reviewer') return;
    const a = S.approvals.find(x => x.id === id); const b = B(a.bundle);
    const cm = ($('#cm-' + id) || {}).value || '';
    if (st === 'rejected' && !cm.trim()) { toast('반려할 때는 이유를 적어 주세요'); $('#cm-' + id).focus(); return; }
    a.status = st; a.comment = cm.trim() || '점수표 확인했습니다.'; a.by = '검수 담당'; a.decidedAt = now();
    if (b) b.status = st === 'approved' ? 'approved' : 'rejected';
    addRun(a.bundle, st === 'approved' ? '승인' : '반려', `${a.version} · ${a.comment}`, st === 'approved');
    save(); toast(st === 'approved' ? `승인했습니다 — ‘${b ? b.name : ''}’ 묶음이 승인됨으로 바뀌었습니다` : '반려했습니다 — 운영 담당이 다시 고도화합니다'); rerender();
  }

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (el && ACT[el.dataset.act] && !(el.tagName === 'INPUT' && el.type === 'checkbox')) { if (el.tagName !== 'INPUT') e.preventDefault(); ACT[el.dataset.act](el, e); }
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.act === 'twice') ACT.twice(el);
    if (el.dataset.wds) { W.dataset = el.dataset.wds; rerender(); }
    if (el.dataset.wr) { const id = el.dataset.wr; W.rubric = el.checked ? W.rubric.concat(id) : W.rubric.filter(x => x !== id); rerender(); }
  });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.dataset.w && W) {
      W[el.dataset.w] = el.value; const p = $('#wprev'); if (p) p.innerHTML = wPreview();
      const ws = $('#wsteps'); if (ws) ws.innerHTML = wSteps();
      if (el.dataset.w === 'key') { const m = $('#w-key-msg'); if (m) m.innerHTML = keyMsg(); el.classList.toggle('invalid', !!(W.key && (B(W.key) || !/^[a-z][a-z0-9-]{2,}$/.test(W.key)))); }
    }
    if (el.dataset.fp) { const { parts } = parse(); const f = FIG[parts[1]]; if (f) updateFig(f, readFigParams(f)); }
  });
  document.querySelectorAll('.roles button').forEach(btn => btn.addEventListener('click', () => {
    S.role = btn.dataset.role; save();
    const { parts, query } = parse();
    delete query.role;
    const qs = new URLSearchParams(query).toString();
    const next = '#/' + (parts.join('/') || 'home') + (qs ? '?' + qs : '');
    if (location.hash !== next) location.hash = next; else rerender();
    toast(S.role === 'reviewer' ? '검수 담당으로 보는 중 — 점수표 확인·승인' : '운영 담당으로 보는 중 — 실행·설정·묶음 추가');
  }));
  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('모든 변경을 지우고 처음 상태로 되돌릴까요?')) return;
    S = fresh(); save(); W = null; G = { bid: null, phase: -1, twice: false }; busy = false;
    toast('데모를 처음 상태로 되돌렸습니다'); location.hash = '#/home'; route();
  });
  window.addEventListener('hashchange', route);
  route();
})();
