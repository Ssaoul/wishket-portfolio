/* 가상 시드 데이터 — 실존 인물·연락처 없음. 데모 초기화 시 이 값으로 되돌아간다. */
window.SEED = {
  version: 5,
  /* 안드로이드 첫 실행 흐름(시안) — 기본 홈 앱 지정·권한 허용 상태 */
  setup: { launcher: 'ask', call: 'ask', mic: 'ask', contacts: 'ask' },
  settings: {
    textSize: 'large',        // large | xlarge
    highContrast: false,
    confirmBeforeCall: true,  // 말로 걸 때 한 번 더 묻기
    showFavorites: true,
    homeButtons: [
      { key: 'call',  label: '전화',     on: true },
      { key: 'video', label: '영상통화', on: true },
      { key: 'kakao', label: '카카오톡', on: true },
      { key: 'photo', label: '사진',     on: true },
      { key: 'music', label: '음악',     on: true }
    ]
  },
  contacts: [
    { id: 'c1',  name: '김민수', relation: '첫째 아들', aliases: ['첫째 아들', '큰아들', '장남', '민수'], color: '#2f6f73', video: true,  favorite: true },
    { id: 'c2',  name: '김지은', relation: '둘째 딸',   aliases: ['둘째 딸', '딸', '지은', '지은이'], color: '#b0573d', video: true,  favorite: true },
    { id: 'c3',  name: '김준호', relation: '막내 아들', aliases: ['막내 아들', '막내', '준호', '작은아들'], color: '#4b5d8a', video: true,  favorite: true },
    { id: 'c4',  name: '이수진', relation: '큰며느리', aliases: ['큰며느리', '며느리', '수진'], color: '#7a5c8f', video: true,  favorite: false },
    { id: 'c5',  name: '김하준', relation: '손자',     aliases: ['손자', '하준', '하준이', '손주'], color: '#3d7d55', video: true,  favorite: true },
    { id: 'c6',  name: '박서윤', relation: '외손녀',   aliases: ['손녀', '외손녀', '서윤', '서윤이'], color: '#a8743a', video: true,  favorite: false },
    { id: 'c7',  name: '김영자', relation: '여동생',   aliases: ['여동생', '동생', '영자'], color: '#8a4b5d', video: false, favorite: false },
    { id: 'c8',  name: '박춘식', relation: '경로당 회장', aliases: ['경로당', '회장님', '춘식'], color: '#5b6b3a', video: false, favorite: false },
    { id: 'c9',  name: '이순자', relation: '옆집 이웃', aliases: ['옆집', '순자', '이웃'], color: '#456b85', video: false, favorite: false },
    { id: 'c10', name: '최정희', relation: '교회 권사님', aliases: ['권사님', '교회', '정희'], color: '#6d5a48', video: false, favorite: false }
  ],
  /* 사진은 assets/img/<id>.jpg (실사 생성 → Magnific 업스케일, 실존 인물 아님).
     파일이 REAL_IMAGES 에 등록된 경우에만 불러온다(없는 파일을 요청해 404 를 내지 않도록). 없으면 scene 그림. */
  photos: [
    { id: 'p1', title: '벚꽃 길 가족 나들이', from: '둘째 딸',     date: '2026-04-06', scene: 'blossom' },
    { id: 'p2', title: '바닷가 가족 여행',    from: '첫째 아들',   date: '2026-08-15', scene: 'sunset' },
    { id: 'p3', title: '손주랑 꽃밭에서',     from: '막내 아들',   date: '2026-05-21', scene: 'garden' },
    { id: 'p4', title: '단풍 길 산책',        from: '둘째 딸',     date: '2026-10-28', scene: 'autumn' },
    { id: 'p5', title: '눈사람 만든 날',      from: '손자 하준',   date: '2026-01-13', scene: 'snow' },
    { id: 'p6', title: '추석 가족 모임',      from: '큰며느리',    date: '2026-09-25', scene: 'moon' },
    { id: 'p7', title: '초여름 텃밭',         from: '첫째 아들',   date: '2026-06-17', scene: 'field' },
    { id: 'p8', title: '호숫가 소풍',         from: '외손녀 서윤', date: '2026-11-02', scene: 'lake' },
    { id: 'p9', title: '감 따는 날',          from: '막내 아들',   date: '2026-11-19', scene: 'persimmon' }
  ],
  /* 카카오톡 바로가기 — 보호자가 미리 등록해 둔 채팅방 */
  kakaoRooms: [
    { id: 'k1', name: '우리 가족 단체방', sub: '가족 7명',       aliases: ['가족 단체방', '단체방', '가족방'] },
    { id: 'k2', name: '첫째 아들',        sub: '김민수와 1:1',   aliases: ['첫째 아들 카톡', '큰아들 카톡'] },
    { id: 'k3', name: '손주 사진방',      sub: '사진 올리는 방', aliases: ['사진방', '손주방'] },
    { id: 'k4', name: '경로당 친구들',    sub: '12명',           aliases: ['경로당 방', '친구들 방'] }
  ],
  music: [
    { id: 'm1',  title: '섬마을 저녁 바람',   genre: '트로트', length: 214 },
    { id: 'm2',  title: '고갯길 옛 친구',     genre: '트로트', length: 198 },
    { id: 'm3',  title: '아리랑 연주곡',       genre: '국악',   length: 242 },
    { id: 'm4',  title: '봄날의 편지',         genre: '가곡',   length: 186 },
    { id: 'm5',  title: '항구의 불빛',         genre: '트로트', length: 207 },
    { id: 'm6',  title: '아침 산책 피아노',     genre: '연주곡', length: 233 },
    { id: 'm7',  title: '어머니의 앞치마',      genre: '가곡',   length: 201 },
    { id: 'm8',  title: '장터 가는 길',         genre: '트로트', length: 189 },
    { id: 'm9',  title: '가야금 산조 한 마당',   genre: '국악',   length: 265 },
    { id: 'm10', title: '노을 지는 들판',       genre: '연주곡', length: 222 }
  ],
  logs: [
    { id: 'l1', at: '2026-12-08T09:12:00', kind: 'call',  contactId: 'c1', via: 'voice',  heard: '첫째 아들한테 전화 걸어 줘', ok: true },
    { id: 'l2', at: '2026-12-07T19:40:00', kind: 'video', contactId: 'c5', via: 'button', heard: '', ok: true },
    { id: 'l3', at: '2026-12-07T15:05:00', kind: 'voice', contactId: null, via: 'voice',  heard: '그 뭐냐 저기', ok: false },
    { id: 'l4', at: '2026-12-07T11:30:00', kind: 'call',  contactId: 'c2', via: 'voice',  heard: '딸한테 전화', ok: true },
    { id: 'l5', at: '2026-12-06T20:15:00', kind: 'music', contactId: null, via: 'voice',  heard: '노래 틀어 줘', ok: true },
    { id: 'l6', at: '2026-12-06T10:02:00', kind: 'call',  contactId: 'c8', via: 'button', heard: '', ok: true },
    { id: 'l7', at: '2026-12-05T18:48:00', kind: 'video', contactId: 'c3', via: 'voice',  heard: '막내랑 영상통화 해 줘', ok: true },
    { id: 'l8', at: '2026-12-05T08:30:00', kind: 'photo', contactId: null, via: 'button', heard: '', ok: true },
    { id: 'l9', at: '2026-12-04T16:20:00', kind: 'call',  contactId: 'c9', via: 'voice',  heard: '옆집 순자 씨 전화 걸어', ok: true }
  ]
};

/* assets/img/ 에 실제로 넣은 파일만 적는다. 예: ['p1.jpg', 'selfie.jpg', 'video-c5.jpg'] */
window.REAL_IMAGES = [];

/* 개발 계획 (30일) — 보호자/발주처용 화면에서 사용 */
window.PLAN = [
  { week: '1주차', title: '화면 확정 · 기본 홈 앱', items: ['큰 버튼 홈 화면(이 시안 기준) 확정', '기본 홈 앱으로 설정되는 런처 구조', '글자 크기·고대비 설정'] },
  { week: '2주차', title: '전화 · 영상통화 · 연락처', items: ['휴대폰 주소록 연동, 부르는 이름(호칭) 등록', '버튼 한 번으로 전화 걸기', '영상통화 앱 연결(설치된 앱 기준)'] },
  { week: '3주차', title: '음성 명령', items: ['안드로이드 음성인식으로 말 듣기', '호칭·이름으로 연락처 찾기, 전화/영상통화 구분', '못 알아들었을 때 다시 묻기 · 걸기 전 확인'] },
  { week: '4주차', title: '사진 · 음악 · 카카오톡 · 배포', items: ['사진첩·음악 큰 화면', '카카오톡 바로 열기', '실기기 테스트(저가형 포함) · 구글 플레이 공개 배포 심사'] }
];

window.RELEASE = [
  { label: '전화 걸기·마이크 권한 사용 목적 안내문', done: true },
  { label: '개인정보 처리방침(연락처·음성 처리 범위)', done: false },
  { label: '구글 플레이 개발자 계정 · 스토어 등록정보', done: false },
  { label: '스토어용 스크린샷 · 큰 글씨 설명 문구', done: false },
  { label: '기본 홈 앱 해제 방법 안내(보호자용)', done: true },
  { label: '저사양 기기 3종 실기기 테스트', done: false }
];
