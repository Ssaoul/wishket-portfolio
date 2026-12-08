/* 가상 시드 데이터 — 실존 매장·브랜드·인물과 무관합니다.
   날짜는 '오늘' 기준으로 계산해서 언제 열어도 최근 7일 기록이 보이게 합니다. */
window.makeSeed = function () {
  var stores = [
    { id: 's1', name: '중앙점', manager: '김하늘', memo: '본점 · 냉동고 3대, 과자 진열대 2칸' },
    { id: 's2', name: '역앞점', manager: '박지훈', memo: '퇴근 시간대 출고 집중 · 냉동고 2대' },
    { id: 's3', name: '공원점', manager: '이서연', memo: '주말 판매 비중 높음 · 여름 성수기 증량' }
  ];

  // cat: ice(아이스크림) / snack(과자), safety: 이 수량보다 적으면 '부족'
  var products = [
    // art·color: 상품 그림(인라인 SVG) 모양과 대표색
    { id: 'p01', name: '바닐라 소프트콘', cat: 'ice', storage: '냉동', unit: '개', price: 1500, safety: 30, active: true, art: 'cone', color: '#f1e2b8' },
    { id: 'p02', name: '초코 크런치바', cat: 'ice', storage: '냉동', unit: '개', price: 1200, safety: 40, active: true, art: 'bar', color: '#6b4226' },
    { id: 'p03', name: '딸기 요거트컵', cat: 'ice', storage: '냉동', unit: '개', price: 1800, safety: 20, active: true, art: 'cup', color: '#e88aa0' },
    { id: 'p04', name: '녹차 파인트', cat: 'ice', storage: '냉동', unit: '통', price: 6500, safety: 8, active: true, art: 'pint', color: '#7fa863' },
    { id: 'p05', name: '쿠키앤크림 파인트', cat: 'ice', storage: '냉동', unit: '통', price: 6500, safety: 8, active: true, art: 'pint', color: '#4a3a2e' },
    { id: 'p06', name: '단팥 빙수바', cat: 'ice', storage: '냉동', unit: '개', price: 1300, safety: 25, active: true, art: 'bar', color: '#8c3b3b' },
    { id: 'p07', name: '망고 셔벗', cat: 'ice', storage: '냉동', unit: '개', price: 1600, safety: 20, active: true, art: 'cup', color: '#f2a93b' },
    { id: 'p08', name: '감자칩 오리지널', cat: 'snack', storage: '상온', unit: '봉', price: 1700, safety: 25, active: true, art: 'chips', color: '#e3b23c' },
    { id: 'p09', name: '버터쿠키 선물상자', cat: 'snack', storage: '상온', unit: '상자', price: 8900, safety: 6, active: true, art: 'giftbox', color: '#2f6f8f' },
    { id: 'p10', name: '초코 웨하스', cat: 'snack', storage: '상온', unit: '봉', price: 1400, safety: 20, active: true, art: 'wafer', color: '#7a4a2a' },
    { id: 'p11', name: '새우맛 스낵', cat: 'snack', storage: '상온', unit: '봉', price: 1500, safety: 25, active: true, art: 'chips', color: '#e2683c' },
    { id: 'p12', name: '카라멜 팝콘', cat: 'snack', storage: '상온', unit: '봉', price: 2200, safety: 15, active: true, art: 'popcorn', color: '#c8452f' },
    { id: 'p13', name: '고구마 스틱', cat: 'snack', storage: '상온', unit: '봉', price: 1600, safety: 15, active: true, art: 'stick', color: '#c0703a' },
    { id: 'p14', name: '현미 쌀과자', cat: 'snack', storage: '상온', unit: '봉', price: 2000, safety: 12, active: true, art: 'rice', color: '#c9a86a' }
  ];

  // [중앙점, 역앞점, 공원점]
  var rows = {
    p01: [42, 6, 38], p02: [55, 44, 61], p03: [18, 4, 22], p04: [9, 5, 0],
    p05: [11, 10, 12], p06: [31, 27, 28], p07: [26, 15, 22], p08: [40, 9, 33],
    p09: [8, 3, 5], p10: [30, 21, 26], p11: [28, 30, 0], p12: [19, 18, 8],
    p13: [22, 16, 17], p14: [15, 0, 14]
  };
  var stock = { s1: {}, s2: {}, s3: {} };
  Object.keys(rows).forEach(function (pid) {
    stock.s1[pid] = rows[pid][0];
    stock.s2[pid] = rows[pid][1];
    stock.s3[pid] = rows[pid][2];
  });

  var now = new Date();
  function at(daysAgo, h, m) {
    var d = new Date(now);
    d.setDate(d.getDate() - daysAgo);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  }
  function minsAgo(m) { return new Date(now.getTime() - m * 60000).toISOString(); }
  function it(list) { return list.map(function (x) { return { pid: x[0], qty: x[1] }; }); }

  var logs = [
    { id: 'L014', ts: minsAgo(40), store: 's2', type: 'out', reason: '판매', items: it([['p07', 9], ['p08', 7]]), by: '박지훈', memo: '오전 판매분' },
    // 취소된 건: 재고는 이미 되돌려진 상태(시드 재고에 반영 안 됨)로 내역에만 '취소됨'으로 남는다
    { id: 'L016', ts: minsAgo(130), store: 's1', type: 'out', reason: '판매', items: it([['p01', 12], ['p03', 5]]), by: '김하늘', memo: '수량 두 번 입력',
      canceled: true, canceledAt: minsAgo(115), canceledBy: '대표' },
    { id: 'L013', ts: minsAgo(190), store: 's1', type: 'out', reason: '판매', items: it([['p02', 15], ['p05', 3], ['p12', 6]]), by: '김하늘', memo: '' },
    { id: 'L011', ts: at(1, 19, 40), store: 's2', type: 'out', reason: '판매', items: it([['p02', 26], ['p01', 18], ['p10', 12]]), by: '박지훈', memo: '',
      cancelReq: { by: '박지훈', ts: minsAgo(25), note: '초코 크런치바 수량을 잘못 넣었어요' } },
    { id: 'L012', ts: at(1, 11, 5), store: 's3', type: 'in', reason: '납품', items: it([['p01', 40], ['p02', 36], ['p06', 24]]), by: '이서연', memo: '주말 대비 아이스크림 입고' },
    { id: 'L015', ts: at(3, 12, 20), store: 's3', type: 'in', reason: '납품', items: it([['p08', 30]]), by: '이서연', memo: '같은 납품을 중복 입력',
      canceled: true, canceledAt: at(3, 12, 34), canceledBy: '이서연' },
    { id: 'L010', ts: at(2, 10, 15), store: 's1', type: 'in', reason: '납품', items: it([['p08', 24], ['p13', 20], ['p14', 18]]), by: '김하늘', memo: '과자류 정기 납품' },
    { id: 'L009', ts: at(2, 16, 30), store: 's3', type: 'out', reason: '폐기', items: it([['p07', 3]]), by: '이서연', memo: '포장 파손으로 폐기' },
    { id: 'L008', ts: at(3, 18, 10), store: 's2', type: 'out', reason: '판매', items: it([['p03', 12], ['p06', 18], ['p11', 20]]), by: '박지훈', memo: '' },
    { id: 'L007', ts: at(3, 9, 50), store: 's1', type: 'move', to: 's2', reason: '', items: it([['p03', 10], ['p07', 8]]), by: '대표', memo: '역앞점 요거트컵 부족분 보충' },
    { id: 'L006', ts: at(4, 17, 25), store: 's3', type: 'out', reason: '판매', items: it([['p04', 4], ['p05', 6], ['p12', 9]]), by: '이서연', memo: '' },
    { id: 'L005', ts: at(4, 10, 40), store: 's2', type: 'in', reason: '납품', items: it([['p02', 40], ['p06', 30], ['p07', 24]]), by: '박지훈', memo: '' },
    { id: 'L004', ts: at(5, 20, 0), store: 's1', type: 'out', reason: '판매', items: it([['p01', 25], ['p03', 14], ['p09', 3]]), by: '김하늘', memo: '' },
    { id: 'L003', ts: at(5, 11, 20), store: 's3', type: 'in', reason: '납품', items: it([['p08', 30], ['p10', 24], ['p11', 30], ['p12', 20]]), by: '이서연', memo: '과자류 입고' },
    { id: 'L002', ts: at(6, 18, 45), store: 's2', type: 'out', reason: '판매', items: it([['p01', 22], ['p02', 30], ['p08', 15]]), by: '박지훈', memo: '' },
    { id: 'L001', ts: at(6, 9, 30), store: 's1', type: 'in', reason: '납품', items: it([['p01', 60], ['p02', 48], ['p04', 12], ['p05', 12]]), by: '김하늘', memo: '주간 정기 납품' }
  ];

  return { stores: stores, products: products, stock: stock, logs: logs };
};
