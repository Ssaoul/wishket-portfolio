/* 가상 시드 데이터 — 실존 업체·인물·차량 브랜드와 무관합니다. */
(function () {
  const branches = [
    { id: 'b1', name: '마산점' },
    { id: 'b2', name: '창원점' },
    { id: 'b3', name: '김해점' }
  ];

  const staff = [
    { id: 's1', name: '김도윤', branch: 'b1', role: '검수 담당', login: 'masan.doyun' },
    { id: 's2', name: '박서연', branch: 'b1', role: '검수 담당', login: 'masan.seoyeon' },
    { id: 's3', name: '이준호', branch: 'b2', role: '검수 담당', login: 'cw.junho' },
    { id: 's4', name: '최민지', branch: 'b2', role: '지점장', login: 'cw.minji' },
    { id: 's5', name: '정우진', branch: 'b3', role: '검수 담당', login: 'gh.woojin' },
    { id: 's6', name: '한지수', branch: 'b3', role: '검수 담당', login: 'gh.jisu' }
  ];
  // 본사 계정 — 전 지점 열람
  const hq = { id: 'hq', name: '본사 관리자', branch: null, role: '본사', login: 'hq.admin' };

  // 점검 항목 — 항목·분류는 설정 데이터라 코드 수정 없이 바꿀 수 있다.
  const categories = [
    { id: 'frame', name: '외판·골격', weight: 2, items: [
      { id: 'f1', name: '휠하우스' }, { id: 'f2', name: '사이드 멤버' },
      { id: 'f3', name: '필러(기둥)' }, { id: 'f4', name: '트렁크 바닥' }] },
    { id: 'engine', name: '엔진·변속기', weight: 1.5, items: [
      { id: 'e1', name: '엔진 오일 누유' }, { id: 'e2', name: '냉각수 누수' },
      { id: 'e3', name: '엔진 소음·진동' }, { id: 'e4', name: '변속 충격' },
      { id: 'e5', name: '변속기 오일 누유' }] },
    { id: 'chassis', name: '하체·조향', weight: 1.2, items: [
      { id: 'c1', name: '조향 유격' }, { id: 'c2', name: '브레이크 패드' },
      { id: 'c3', name: '쇼크업소버' }, { id: 'c4', name: '등속 조인트 부트' }] },
    { id: 'interior', name: '실내·전장', weight: 1, items: [
      { id: 'i1', name: '에어컨·히터' }, { id: 'i2', name: '계기판 경고등' },
      { id: 'i3', name: '시트·내장재' }, { id: 'i4', name: '전동 창문·미러' },
      { id: 'i5', name: '후방 카메라' }] },
    { id: 'consum', name: '타이어·소모품', weight: 0.8, items: [
      { id: 't1', name: '앞 타이어 마모' }, { id: 't2', name: '뒤 타이어 마모' },
      { id: 't3', name: '와이퍼' }, { id: 't4', name: '배터리' }] }
  ];

  const panels = [
    { id: 'hood', name: '후드(보닛)' }, { id: 'roof', name: '지붕' }, { id: 'trunk', name: '트렁크' },
    { id: 'lf_fender', name: '왼쪽 앞 펜더' }, { id: 'rf_fender', name: '오른쪽 앞 펜더' },
    { id: 'lf_door', name: '왼쪽 앞 도어' }, { id: 'rf_door', name: '오른쪽 앞 도어' },
    { id: 'lr_door', name: '왼쪽 뒤 도어' }, { id: 'rr_door', name: '오른쪽 뒤 도어' },
    { id: 'lr_quarter', name: '왼쪽 뒤 휀더' }, { id: 'rr_quarter', name: '오른쪽 뒤 휀더' }
  ];

  const scoreConfig = {
    version: 3,
    updatedAt: '2026-11-24',
    base: 100,
    caution: 2,      // '주의' 1건 기본 감점
    bad: 6,          // '불량' 1건 기본 감점
    paintMin: 160,   // 이 수치(µm) 이상이면 재도색 의심
    sheetMin: 300,   // 이 수치(µm) 이상이면 판금 의심
    paintPenalty: 1.5,
    sheetPenalty: 4,
    replacePenalty: 5,
    grades: [
      { min: 90, label: 'A+', text: '매우 좋음' },
      { min: 80, label: 'A', text: '좋음' },
      { min: 70, label: 'B', text: '보통' },
      { min: 0, label: 'C', text: '점검 권장' }
    ],
    history: [
      { version: 1, at: '2026-11-10', by: '최민지', note: '최초 기준 등록(임시)' },
      { version: 2, at: '2026-11-17', by: '최민지', note: '외판·골격 가중치 1.5 → 2' },
      { version: 3, at: '2026-11-24', by: '최민지', note: '도막 재도색 기준 150 → 160µm' }
    ]
  };

  // 결정적 의사난수 — 같은 시드면 항상 같은 값
  function rng(seed) {
    let s = 0;
    for (const ch of seed) s = (s * 31 + ch.charCodeAt(0)) >>> 0;
    return function () { s = (s * 1103515245 + 12345) >>> 0; return (s % 1000) / 1000; };
  }

  function mkCar(o) {
    const r = rng(o.id);
    const items = {};
    categories.forEach(c => c.items.forEach(it => {
      items[it.id] = o.partial && r() < 0.5 ? null : { result: 'good', note: '' };
    }));
    Object.entries(o.issues || {}).forEach(([k, v]) => {
      const [result, note] = v.split('|');
      items[k] = { result, note: note || '' };
    });
    const pan = {};
    panels.forEach(p => {
      pan[p.id] = o.partial && r() < 0.45 ? { t: null, replaced: false }
        : { t: Math.round(95 + r() * 45), replaced: false };
    });
    Object.entries(o.panels || {}).forEach(([k, v]) => { pan[k].t = v; });
    (o.replaced || []).forEach(k => { pan[k].replaced = true; pan[k].t = pan[k].t || 120; });
    const photos = o.partial
      ? ['side', 'front'].map(v => ({ view: v }))
      : ['side', 'front', 'rear', 'interior', 'engine', 'tire'].map(v => ({ view: v }));
    const car = Object.assign({
      memo: '', done: !o.partial, doneAt: o.partial ? null : o.inspectedAt, report: null
    }, o, { items, panels: pan, photos });
    delete car.issues; delete car.partial; delete car.replaced;
    return car;
  }

  const cars = [
    mkCar({ id: 'C1012', model: '아스텔 S5 2.0 프리미엄', plate: '38가 4127', year: 2021, km: 48200, fuel: '가솔린', color: '#9aa3ad', colorName: '실버', price: 2190, branch: 'b1', staff: 's1', inspectedAt: '2026-11-28',
      issues: { t1: 'caution|잔여 4mm, 6개월 내 교체 권장', i5: 'caution|화면 일부 흐림' },
      panels: { rf_door: 182 },
      report: { token: 'mS7k2Qa9', issuedAt: '2026-11-28', expiresAt: '2026-12-28', revoked: false, snap: null, views: 6,
        sent: [{ at: '2026-11-28 15:42', name: '김○○', phone: '010-****-2817', ok: true }] } }),
    mkCar({ id: 'C1011', model: '노바 GX 2.2 디젤 4WD', plate: '52나 8830', year: 2020, km: 71500, fuel: '디젤', color: '#2f3a4a', colorName: '딥 네이비', price: 2680, branch: 'b1', staff: 's2', inspectedAt: '2026-11-27',
      issues: { e1: 'caution|미세 비침, 누유 흔적 경미', c2: 'caution|잔량 30%', f1: 'bad|좌측 휠하우스 수리 흔적' },
      panels: { lf_fender: 318, lf_door: 205 }, replaced: ['hood'],
      report: { token: 'Hq3pW8xz', issuedAt: '2026-11-27', expiresAt: '2026-12-27', revoked: false, snap: null, views: 3,
        sent: [{ at: '2026-11-27 11:05', name: '이○○', phone: '010-****-5521', ok: true }] } }),
    mkCar({ id: 'C1010', model: '레온 C3 1.6 스마트', plate: '27다 1094', year: 2022, km: 23900, fuel: '가솔린', color: '#f2f2ef', colorName: '화이트', price: 1590, branch: 'b2', staff: 's3', inspectedAt: '2026-11-27',
      issues: { t3: 'caution|떨림 있음' },
      report: { token: 'Zt5nB1rc', issuedAt: '2026-11-27', expiresAt: '2026-12-27', revoked: false, snap: null, views: 9,
        sent: [{ at: '2026-11-27 17:20', name: '박○○', phone: '010-****-0938', ok: true }] } }),
    mkCar({ id: 'C1009', model: '아스텔 S7 2.5 하이브리드', plate: '61라 5502', year: 2023, km: 15400, fuel: '하이브리드', color: '#1d1f22', colorName: '블랙', price: 3450, branch: 'b2', staff: 's3', inspectedAt: '2026-11-26',
      report: { token: 'Lp9dK4ve', issuedAt: '2026-11-26', expiresAt: '2026-12-26', revoked: false, snap: null, views: 0, sent: [] } }),
    mkCar({ id: 'C1008', model: '노바 TX 1.6 터보', plate: '19마 7716', year: 2019, km: 92300, fuel: '가솔린', color: '#8a2b2b', colorName: '버건디', price: 1180, branch: 'b3', staff: 's5', inspectedAt: '2026-11-25',
      issues: { e3: 'caution|냉간 시 미세 진동', c3: 'caution|뒤 좌측 누유 비침', t2: 'bad|잔여 2mm, 교체 필요', i1: 'caution|송풍 소음' },
      panels: { rr_quarter: 342, trunk: 176 },
      report: { token: 'Rw2mC6ty', issuedAt: '2026-11-20', expiresAt: '2026-12-20', revoked: true, snap: null, views: 12, sent: [{ at: '2026-11-20 10:12', name: '정○○', phone: '010-****-7302', ok: true }] } }),
    mkCar({ id: 'C1007', model: '레온 V5 2.0 LPG', plate: '44바 3381', year: 2021, km: 56800, fuel: 'LPG', color: '#c9ccd1', colorName: '라이트 그레이', price: 1490, branch: 'b3', staff: 's6', inspectedAt: '2026-11-29',
      issues: { i3: 'caution|운전석 시트 사용감' } }),
    mkCar({ id: 'C1006', model: '아스텔 S5 1.6 스탠다드', plate: '12사 6648', year: 2018, km: 104500, fuel: '가솔린', color: '#3b5b7a', colorName: '블루 그레이', price: 870, branch: 'b1', staff: 's1', inspectedAt: '2026-11-29',
      issues: { e5: 'caution|미세 비침', t1: 'caution|잔여 3.5mm', i2: 'caution|타이어 공기압 경고 점등 이력' },
      panels: { lr_door: 211 } }),
    mkCar({ id: 'C1005', model: '노바 GX 2.0 가솔린 2WD', plate: '70아 2259', year: 2022, km: 34100, fuel: '가솔린', color: '#556b5d', colorName: '올리브 그린', price: 2540, branch: 'b2', staff: 's4', inspectedAt: '2026-11-30' }),
    mkCar({ id: 'C1004', model: '레온 C3 1.6 디젤', plate: '85자 4470', year: 2020, km: 66300, fuel: '디젤', color: '#f2f2ef', colorName: '화이트', price: 1120, branch: 'b1', staff: 's2', inspectedAt: null, partial: true }),
    mkCar({ id: 'C1003', model: '아스텔 S7 3.0 리무진', plate: '33차 9015', year: 2019, km: 88800, fuel: '가솔린', color: '#1d1f22', colorName: '블랙', price: 2230, branch: 'b2', staff: 's3', inspectedAt: null, partial: true }),
    mkCar({ id: 'C1002', model: '노바 TX 2.0 터보 스포츠', plate: '58카 1836', year: 2021, km: 41200, fuel: '가솔린', color: '#b33a2a', colorName: '레드', price: 2050, branch: 'b3', staff: 's5', inspectedAt: '2026-11-24',
      issues: { f3: 'caution|우측 필러 실링 재작업 흔적' }, replaced: ['rf_fender'],
      report: { token: 'Nv6yT3hs', issuedAt: '2026-11-24', expiresAt: '2026-12-24', revoked: false, snap: null, views: 4,
        sent: [{ at: '2026-11-24 14:33', name: '최○○', phone: '010-****-4419', ok: true }] } }),
    mkCar({ id: 'C1001', model: '레온 V5 2.0 가솔린', plate: '26타 5523', year: 2023, km: 9800, fuel: '가솔린', color: '#9aa3ad', colorName: '실버', price: 2390, branch: 'b3', staff: 's6', inspectedAt: '2026-11-30' })
  ];

  // 차체 형태 — 사진 자리 그림을 차종에 맞춘다
  const BODY = { '아스텔': 'sedan', '노바 GX': 'suv', '노바 TX': 'sedan', '레온 C3': 'hatch', '레온 V5': 'suv' };
  cars.forEach(c => { c.body = Object.keys(BODY).filter(k => c.model.indexOf(k) === 0).map(k => BODY[k])[0] || 'sedan'; });

  // 시드 차량 사진 — 실사 생성·업스케일 사진(웹 최적화 800~900px)을 img/ 에 넣고 여기 연결하면
  // 목록 썸네일·관리자 상세·고객 리포트가 모두 그 사진으로 바뀐다. 키: '<차종>-<부위>' 또는 '<부위>'.
  // 예: { 'sedan-side': 'img/sedan-side.jpg', interior: 'img/interior.jpg', engine: 'img/engine.jpg', tire: 'img/tire.jpg' }
  const photoFiles = {};

  window.SEED = { branches, staff, hq, categories, panels, scoreConfig, cars, photoFiles, nextCarNo: 1013 };
})();
