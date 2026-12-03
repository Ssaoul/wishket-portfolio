/* 제안용 시안 — 모든 데이터는 가상입니다. 출판사·고객·주문번호 전부 지어낸 값입니다. */
window.SEED = {
  ver: 5,
  role: 'admin',
  day: 0,               // 시뮬레이션 날짜 오프셋 (0 = 2026-12-03)
  apiBudget: 10000,     // 하루 카페24 호출 예산(가정값 — 착수 첫 주 실측 후 확정)
  apiUsed: 663,         // = 아래 runs 중 오늘(12-03) 기록의 카페24 호출 합계 (24 + 639 + 0)
  batchDoneToday: false,

  publishers: [
    { id: 'orp', name: '오르페온 뮤직', cur: 'USD', rate: 1450, isNew: false, catalog: 84210, rateAt: '2026-07-01' },
    { id: 'lin', name: '린덴 프레스', cur: 'GBP', rate: 1850, isNew: false, catalog: 61540, rateAt: '2026-01-02' },
    { id: 'nwe', name: '노르트빈트 에디션', cur: 'EUR', rate: 1600, isNew: true, catalog: 100000, rateAt: '2026-11-20' }
  ],

  rateHistory: [
    { at: '2026-11-20 14:02', pub: 'nwe', from: null, to: 1600, by: '운영자', memo: '신규 출판사 최초 설정' },
    { at: '2026-07-01 10:30', pub: 'orp', from: 1400, to: 1450, by: '운영자', memo: '하반기 환산값 조정' },
    { at: '2026-01-02 09:15', pub: 'lin', from: 1780, to: 1850, by: '운영자', memo: '연초 환산값 조정' }
  ],
  rateSync: null,

  // 출판사 편성(원문 분류) → 카페24 상품분류
  mapping: [
    { inst: '피아노 솔로', orig: 'Piano Solo', count: 31240, code: 'CAT-101' },
    { inst: '피아노 4손', orig: 'Piano Duet', count: 4180, code: 'CAT-102' },
    { inst: '바이올린·피아노', orig: 'Violin & Piano', count: 9860, code: 'CAT-201' },
    { inst: '첼로·피아노', orig: 'Cello & Piano', count: 5410, code: 'CAT-202' },
    { inst: '현악 4중주', orig: 'String Quartet', count: 7320, code: 'CAT-301' },
    { inst: '플루트·피아노', orig: 'Flute & Piano', count: 6050, code: 'CAT-401' },
    { inst: '관악 5중주', orig: 'Wind Quintet', count: 3720, code: '' },
    { inst: '금관 앙상블', orig: 'Brass Ensemble', count: 2150, code: '' },
    { inst: '기타 솔로', orig: 'Guitar Solo', count: 8940, code: 'CAT-501' },
    { inst: '합창 SATB', orig: 'Choir SATB', count: 12530, code: 'CAT-601' },
    { inst: '오케스트라 파트보', orig: 'Orchestra Parts', count: 8600, code: 'CAT-701' }
  ],
  c24cats: [
    { code: 'CAT-101', name: '디지털악보 > 피아노 > 독주' },
    { code: 'CAT-102', name: '디지털악보 > 피아노 > 연탄·2대 피아노' },
    { code: 'CAT-201', name: '디지털악보 > 현악 > 바이올린' },
    { code: 'CAT-202', name: '디지털악보 > 현악 > 첼로' },
    { code: 'CAT-301', name: '디지털악보 > 실내악 > 현악 앙상블' },
    { code: 'CAT-401', name: '디지털악보 > 관악 > 플루트' },
    { code: 'CAT-402', name: '디지털악보 > 실내악 > 관악 앙상블' },
    { code: 'CAT-403', name: '디지털악보 > 관악 > 금관' },
    { code: 'CAT-501', name: '디지털악보 > 기타 > 클래식 기타' },
    { code: 'CAT-601', name: '디지털악보 > 합창 > 혼성' },
    { code: 'CAT-701', name: '디지털악보 > 관현악 > 파트보' }
  ],

  // status: on(판매중) · wait(등록 대기) · hold(분류 미지정 보류) · off(판매 종료)
  products: [
    { id: 'nwe-01', pub: 'nwe', sku: 'NW-200481', title: '달빛', orig: 'Clair de lune', composer: 'C. 드뷔시', arranger: 'M. 하르트만', inst: '피아노 솔로', level: '중급', pages: 6, fx: 4.50, status: 'on', c24: 'P0000NWA', updated: '2026-11-24' },
    { id: 'nwe-02', pub: 'nwe', sku: 'NW-200517', title: 'G선상의 아리아', orig: 'Air on the G String', composer: 'J. S. 바흐', arranger: 'L. 베르그', inst: '현악 4중주', level: '중급', pages: 14, fx: 12.90, status: 'on', c24: 'P0000NWB', updated: '2026-11-24' },
    { id: 'nwe-03', pub: 'nwe', sku: 'NW-200533', title: '짐노페디 제1번', orig: 'Gymnopédie No. 1', composer: 'E. 사티', arranger: '', inst: '피아노 솔로', level: '초급', pages: 4, fx: 3.95, status: 'on', c24: 'P0000NWC', updated: '2026-11-25' },
    { id: 'nwe-04', pub: 'nwe', sku: 'NW-200602', title: '녹턴 Op.9 No.2', orig: 'Nocturne Op. 9 No. 2', composer: 'F. 쇼팽', arranger: '', inst: '피아노 솔로', level: '고급', pages: 6, fx: 4.90, status: 'on', c24: 'P0000NWD', updated: '2026-11-25' },
    { id: 'nwe-05', pub: 'nwe', sku: 'NW-200655', title: '사랑의 인사', orig: "Salut d'Amour", composer: 'E. 엘가', arranger: 'S. 오카다', inst: '바이올린·피아노', level: '중급', pages: 8, fx: 6.90, status: 'on', c24: 'P0000NWE', updated: '2026-11-26' },
    { id: 'nwe-06', pub: 'nwe', sku: 'NW-200710', title: '아베 마리아', orig: 'Ave Maria', composer: 'F. 슈베르트', arranger: 'A. 리베라', inst: '합창 SATB', level: '중급', pages: 10, fx: 2.80, status: 'on', c24: 'P0000NWF', updated: '2026-11-26' },
    { id: 'nwe-07', pub: 'nwe', sku: 'NW-200744', title: '시칠리안느', orig: 'Sicilienne Op. 78', composer: 'G. 포레', arranger: 'M. 하르트만', inst: '플루트·피아노', level: '중급', pages: 9, fx: 7.50, status: 'on', c24: 'P0000NWG', updated: '2026-11-27' },
    { id: 'nwe-08', pub: 'nwe', sku: 'NW-200790', title: '페르 귄트 – 아침의 기분', orig: 'Peer Gynt: Morning Mood', composer: 'E. 그리그', arranger: 'L. 베르그', inst: '관악 5중주', level: '중급', pages: 22, fx: 18.50, status: 'hold', c24: '', updated: '2026-11-28' },
    { id: 'nwe-09', pub: 'nwe', sku: 'NW-200815', title: '사계 「겨울」 2악장', orig: 'Winter RV 297: II. Largo', composer: 'A. 비발디', arranger: 'S. 오카다', inst: '기타 솔로', level: '중급', pages: 5, fx: 4.20, status: 'wait', c24: '', updated: '2026-12-02' },
    { id: 'nwe-10', pub: 'nwe', sku: 'NW-200861', title: '유모레스크', orig: 'Humoresque Op. 101 No. 7', composer: 'A. 드보르자크', arranger: 'A. 리베라', inst: '첼로·피아노', level: '중급', pages: 8, fx: 6.50, status: 'wait', c24: '', updated: '2026-12-02' },
    { id: 'nwe-11', pub: 'nwe', sku: 'NW-200903', title: '호두까기 인형 – 꽃의 왈츠', orig: 'Waltz of the Flowers', composer: 'P. I. 차이콥스키', arranger: 'M. 하르트만', inst: '피아노 4손', level: '고급', pages: 16, fx: 9.90, status: 'on', c24: 'P0000NWH', updated: '2026-11-29' },
    { id: 'nwe-12', pub: 'nwe', sku: 'NW-200950', title: '작은 별 변주곡', orig: 'Variations on "Ah vous dirai-je, Maman"', composer: 'W. A. 모차르트', arranger: '', inst: '피아노 솔로', level: '중급', pages: 12, fx: 5.50, status: 'off', c24: 'P0000NWI', updated: '2026-12-01' },
    { id: 'nwe-13', pub: 'nwe', sku: 'NW-201012', title: '캐논 D장조', orig: 'Canon in D', composer: 'J. 파헬벨', arranger: 'L. 베르그', inst: '관악 5중주', level: '초급', pages: 18, fx: 15.90, status: 'hold', c24: '', updated: '2026-11-30' },

    { id: 'orp-01', pub: 'orp', sku: 'OR-55120', title: '라 캄파넬라', orig: 'La Campanella', composer: 'F. 리스트', arranger: '', inst: '피아노 솔로', level: '고급', pages: 10, fx: 5.99, status: 'on', c24: 'P0000ORA', updated: '2026-10-11' },
    { id: 'orp-02', pub: 'orp', sku: 'OR-55388', title: '헝가리 무곡 5번', orig: 'Hungarian Dance No. 5', composer: 'J. 브람스', arranger: 'K. 노이만', inst: '바이올린·피아노', level: '중급', pages: 7, fx: 6.99, status: 'on', c24: 'P0000ORB', updated: '2026-10-11' },
    { id: 'orp-03', pub: 'orp', sku: 'OR-55402', title: '트로이메라이', orig: 'Träumerei', composer: 'R. 슈만', arranger: 'K. 노이만', inst: '첼로·피아노', level: '초급', pages: 4, fx: 4.99, status: 'on', c24: 'P0000ORC', updated: '2026-10-12' },
    { id: 'lin-01', pub: 'lin', sku: 'LD-80917', title: '할렐루야', orig: 'Hallelujah Chorus', composer: 'G. F. 헨델', arranger: '', inst: '합창 SATB', level: '중급', pages: 12, fx: 2.50, status: 'on', c24: 'P0000LDA', updated: '2026-09-03' },
    { id: 'lin-02', pub: 'lin', sku: 'LD-81044', title: '카르멘 – 하바네라', orig: 'Carmen: Habanera', composer: 'G. 비제', arranger: 'T. 웰스', inst: '플루트·피아노', level: '중급', pages: 6, fx: 5.50, status: 'on', c24: 'P0000LDB', updated: '2026-09-03' },
    { id: 'lin-03', pub: 'lin', sku: 'LD-81102', title: '월광 소나타 1악장', orig: 'Moonlight Sonata, I. Adagio sostenuto', composer: 'L. v. 베토벤', arranger: '', inst: '피아노 솔로', level: '중급', pages: 6, fx: 3.95, status: 'on', c24: 'P0000LDC', updated: '2026-09-04' }
  ],

  // 오늘 받은 출판사 변경분 피드 (아직 카페24 반영 전)
  feed: {
    file: 'nwe_delta_20261203.xml',
    received: '2026-12-03 06:10',
    compared: 100000,
    applied: false,
    adds: [
      { id: 'nwe-14', pub: 'nwe', sku: 'NW-201088', title: '백조', orig: 'Le Cygne', composer: 'C. 생상스', arranger: 'S. 오카다', inst: '첼로·피아노', level: '중급', pages: 5, fx: 5.90 },
      { id: 'nwe-15', pub: 'nwe', sku: 'NW-201091', title: '아라베스크 제1번', orig: 'Arabesque No. 1', composer: 'C. 드뷔시', arranger: '', inst: '피아노 솔로', level: '중급', pages: 7, fx: 4.50 },
      { id: 'nwe-16', pub: 'nwe', sku: 'NW-201105', title: '파반느', orig: 'Pavane Op. 50', composer: 'G. 포레', arranger: 'L. 베르그', inst: '관악 5중주', level: '중급', pages: 20, fx: 16.90 }
    ],
    removes: ['nwe-06'],
    prices: [{ id: 'nwe-02', to: 13.50 }, { id: 'nwe-05', to: 7.20 }]
  },

  // 다음 날 피드를 만들 때 쓰는 가상 신규 상품 풀
  pool: [
    { title: '타이스의 명상곡', orig: 'Méditation (Thaïs)', composer: 'J. 마스네', arranger: 'A. 리베라', inst: '바이올린·피아노', level: '중급', pages: 6, fx: 6.50 },
    { title: '주 예수 나의 기쁨', orig: "Jesu, Joy of Man's Desiring", composer: 'J. S. 바흐', arranger: 'M. 하르트만', inst: '합창 SATB', level: '초급', pages: 8, fx: 2.90 },
    { title: '로망스', orig: 'Romance (Anonymous)', composer: '작자 미상', arranger: 'S. 오카다', inst: '기타 솔로', level: '초급', pages: 3, fx: 3.90 },
    { title: '백조의 호수 – 정경', orig: 'Swan Lake: Scene', composer: 'P. I. 차이콥스키', arranger: 'L. 베르그', inst: '현악 4중주', level: '중급', pages: 15, fx: 13.50 },
    { title: '즉흥곡 Op.90 No.3', orig: 'Impromptu Op. 90 No. 3', composer: 'F. 슈베르트', arranger: '', inst: '피아노 솔로', level: '고급', pages: 9, fx: 4.90 },
    { title: '왕궁의 불꽃놀이 – 서곡', orig: 'Music for the Royal Fireworks: Overture', composer: 'G. F. 헨델', arranger: 'T. 웰스', inst: '금관 앙상블', level: '중급', pages: 24, fx: 19.90 },
    { title: '꿈', orig: 'Rêverie', composer: 'C. 드뷔시', arranger: '', inst: '피아노 솔로', level: '중급', pages: 6, fx: 4.50 },
    { title: '보칼리제', orig: 'Vocalise Op. 34 No. 14', composer: 'S. 라흐마니노프', arranger: 'A. 리베라', inst: '첼로·피아노', level: '고급', pages: 7, fx: 6.90 },
    { title: '시실리아나', orig: 'Siciliana BWV 1031', composer: 'J. S. 바흐', arranger: 'M. 하르트만', inst: '플루트·피아노', level: '초급', pages: 5, fx: 5.20 }
  ],
  nextSeq: 17,

  bulk: {
    total: 100000,
    done: 63812,
    off: 412,          // 등록 완료분 중 판매 종료(진열 안 함) 누적
    callsPerItem: 2, // 상품 1건 = 상품 생성 + 디지털 파일 연결 정보 (가정)
    daily: [
      { d: '11-23', v: 4800 }, { d: '11-24', v: 4800 }, { d: '11-25', v: 3600, note: '점검' }, { d: '11-26', v: 4800 },
      { d: '11-27', v: 4800 }, { d: '11-28', v: 4800 }, { d: '11-29', v: 4788 }, { d: '11-30', v: 4800 },
      { d: '12-01', v: 4800 }, { d: '12-02', v: 4800 }
    ]
  },

  // result: ok(성공) · warn(일부 재시도) · carry(중단·이월) · wait(반영 대기)
  runs: [
    { at: '2026-12-03 06:10', kind: '카탈로그 수신·대조', add: 0, del: 0, price: 0, calls: 0, result: 'wait', note: 'nwe_delta_20261203.xml 수신 · 100,000건 대조 → 변경 6건 발견, 반영 대기 (대조는 카페24 호출 없음)' },
    { at: '2026-12-03 03:00', kind: '등록분 점검', add: 0, del: 0, price: 0, calls: 639, result: 'ok', note: '카페24 등록 63,812건 진열·가격 대조 (100건씩 조회 639회) · 불일치 0건' },
    { at: '2026-12-03 00:40', kind: '실패분 재시도', add: 12, del: 0, price: 0, calls: 24, result: 'ok', note: '11-29 이미지 누락 12건 재등록 → 누적 63,812 / 100,000' },
    { at: '2026-12-02 06:24', kind: '변경분 갱신', add: 4, del: 1, price: 3, calls: 12, result: 'ok', note: '비교 100,000건 → 변경 8건만 카페24 호출' },
    { at: '2026-12-02 01:00', kind: '초기 등록 배치', add: 4800, del: 0, price: 0, calls: 9600, result: 'ok', note: '누적 63,800 / 100,000' },
    { at: '2026-12-01 06:18', kind: '변경분 갱신', add: 2, del: 0, price: 5, calls: 7, result: 'ok', note: '비교 100,000건 → 변경 7건만 카페24 호출' },
    { at: '2026-12-01 01:00', kind: '초기 등록 배치', add: 4800, del: 0, price: 0, calls: 9606, result: 'ok', note: '일시 오류 3건 자동 재시도 후 성공' },
    { at: '2026-11-30 06:21', kind: '변경분 갱신', add: 0, del: 2, price: 1, calls: 3, result: 'ok', note: '비교 100,000건 → 변경 3건만 카페24 호출' },
    { at: '2026-11-30 01:00', kind: '초기 등록 배치', add: 4800, del: 0, price: 0, calls: 9600, result: 'ok', note: '누적 54,200 / 100,000' },
    { at: '2026-11-29 01:00', kind: '초기 등록 배치', add: 4788, del: 0, price: 0, calls: 9600, result: 'warn', note: '12건 이미지 누락 → 재시도 목록으로 이동 (12-03 00:40 재등록 완료)' },
    { at: '2026-11-28 01:00', kind: '초기 등록 배치', add: 4800, del: 0, price: 0, calls: 9600, result: 'ok', note: '누적 44,612 / 100,000' },
    { at: '2026-11-27 01:00', kind: '초기 등록 배치', add: 4800, del: 0, price: 0, calls: 9600, result: 'ok', note: '누적 39,812 / 100,000' },
    { at: '2026-11-26 01:00', kind: '초기 등록 배치', add: 4800, del: 0, price: 0, calls: 9600, result: 'ok', note: '누적 35,012 / 100,000' },
    { at: '2026-11-25 01:00', kind: '초기 등록 배치', add: 3600, del: 0, price: 0, calls: 7200, result: 'carry', note: '카페24 정기 점검(02:00~04:00)과 겹쳐 3,600건에서 멈춤 → 남은 1,200건은 이후 배치로 이월' }
  ],

  me: '김서연',
  orders: [
    { id: 'O-1203-0007', at: '2026-12-03 10:42', customer: '김서연', pid: 'nwe-01', amount: 7200, status: 'ready', dl: 1, pubNo: 'NWE-55821' },
    { id: 'O-1203-0006', at: '2026-12-03 10:15', customer: '이준호', pid: 'nwe-02', amount: 20600, status: 'ready', dl: 2, pubNo: 'NWE-55817' },
    { id: 'O-1203-0005', at: '2026-12-03 09:58', customer: '박지민', pid: 'orp-01', amount: 8700, status: 'ready', dl: 1, pubNo: 'ORP-90311' },
    { id: 'O-1203-0004', at: '2026-12-03 09:31', customer: '최유나', pid: 'nwe-05', amount: 11000, status: 'error', dl: 0, pubNo: '', err: '출판사 주문 응답 지연 (30초 초과)' },
    { id: 'O-1202-0019', at: '2026-12-02 22:10', customer: '정하늘', pid: 'lin-01', amount: 4600, status: 'ready', dl: 3, pubNo: 'LDN-22094' },
    { id: 'O-1202-0018', at: '2026-12-02 21:47', customer: '김서연', pid: 'lin-03', amount: 7300, status: 'ready', dl: 5, pubNo: 'LDN-22090' },
    { id: 'O-1202-0017', at: '2026-12-02 20:03', customer: '한소율', pid: 'nwe-03', amount: 6300, status: 'ready', dl: 1, pubNo: 'NWE-55760' },
    { id: 'O-1202-0016', at: '2026-12-02 18:20', customer: '오민재', pid: 'nwe-11', amount: 15800, status: 'ready', dl: 0, pubNo: 'NWE-55744' },
    { id: 'O-1202-0015', at: '2026-12-02 15:12', customer: '이준호', pid: 'orp-03', amount: 7200, status: 'ready', dl: 2, pubNo: 'ORP-90288' },
    { id: 'O-1202-0014', at: '2026-12-02 13:40', customer: '윤채원', pid: 'nwe-07', amount: 12000, status: 'ready', dl: 1, pubNo: 'NWE-55731' },
    { id: 'O-1201-0022', at: '2026-12-01 19:05', customer: '김서연', pid: 'orp-02', amount: 10100, status: 'ready', dl: 2, pubNo: 'ORP-90240' }
  ],
  dlMax: 5,

  reports: [
    { wk: 1, title: '1주차 · 분석과 설계', state: 'done', pct: 100,
      did: ['기존 연동 시스템 인수인계 자료 검토 — 상품등록·갱신·다운로드 흐름 정리', '출판사 카탈로그 샘플 수신, 필드 대조표(상품명·작곡가·편성·가격·미리보기) 작성', '카페24 호출 한도 실측 → 하루 등록 가능량 산정'],
      next: ['초기 대량 등록 배치 개발', '분류 매핑표 1차안 공유'],
      decide: ['관악 5중주·금관 앙상블을 어느 카페24 분류에 둘지'] },
    { wk: 2, title: '2주차 · 등록과 갱신', state: 'doing', pct: 60,
      did: ['초기 대량 등록 배치 가동 (하루 4,800건)', '변경분 비교 로직 — 어제 피드와 오늘 피드를 상품 단위로 대조'],
      next: ['주문 시 출판사 주문 처리 연결', '환산값 수정 화면을 기존 관리자페이지에 추가'],
      decide: ['판매 종료 상품을 삭제할지, 진열만 내릴지 (제안: 진열만 내림 — 기존 주문자 다운로드 보존)'] },
    { wk: 3, title: '3주차 · 주문·다운로드와 인수인계', state: 'todo', pct: 0,
      did: [],
      next: ['마이페이지 다운로드 실주문 테스트', '운영 매뉴얼·오류 대응 문서', '인수인계 문서 전달'],
      decide: [] }
  ],
  changes: [
    { id: 'C-02', at: '2026-12-02', title: '미리보기 PDF 첫 장을 이미지로 바꿔 상세페이지에 노출', impact: '일정 +1일 · 비용 변동 없음', status: 'agreed' },
    { id: 'C-01', at: '2026-11-27', title: '판매 종료 상품은 삭제 대신 진열 안 함 처리', impact: '일정·비용 영향 없음', status: 'agreed' }
  ]
};
