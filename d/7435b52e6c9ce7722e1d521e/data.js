// 가상 시드 데이터 — 실제 회원·상점·거래가 아닙니다.
window.DEMO_TODAY = '2026-12-12';

window.SEED = {
  plans: [
    { id: 'basic', name: '베이직 월간', price: 9900, months: 1, desc: '기본 콘텐츠 이용 · 매월 자동 결제' },
    { id: 'pro', name: '프로 월간', price: 19900, months: 1, desc: '전체 콘텐츠 + 자료 내려받기 · 매월 자동 결제' },
    { id: 'year', name: '프로 연간', price: 199000, months: 12, desc: '프로 혜택 12개월 · 1년마다 자동 결제' }
  ],

  // status: none(미가입) · pending(결제 확인 중) · active(이용 중) · canceling(해지 예약) · past_due(결제 실패·재시도) · ended(종료)
  members: [
    { id: 'm01', userId: 'user_1042', name: '김하늘', plan: null, status: 'none', autoRenew: false, startedAt: null, nextBillingAt: null, card: null, failCount: 0, refundRequest: null },
    { id: 'm02', userId: 'user_1017', name: '이서준', plan: 'pro', status: 'active', autoRenew: true, startedAt: '2026-09-12', nextBillingAt: '2026-12-12', card: { issuer: '가상카드 A', last4: '4821', bid: 'BK••••7Q2', flag: 'ok' }, failCount: 0, refundRequest: null },
    { id: 'm03', userId: 'user_1003', name: '박지민', plan: 'basic', status: 'active', autoRenew: true, startedAt: '2026-10-12', nextBillingAt: '2026-12-12', card: { issuer: '가상카드 B', last4: '1190', bid: 'BK••••3MA', flag: 'limit' }, failCount: 0, refundRequest: null },
    { id: 'm04', userId: 'user_1088', name: '최유진', plan: 'pro', status: 'pending', autoRenew: true, startedAt: '2026-12-10', nextBillingAt: null, card: { issuer: '가상카드 A', last4: '0534', bid: 'BK••••9XD', flag: 'ok' }, failCount: 0, refundRequest: null },
    { id: 'm05', userId: 'user_1091', name: '정민호', plan: 'basic', status: 'pending', autoRenew: true, startedAt: '2026-12-11', nextBillingAt: null, card: { issuer: '가상카드 C', last4: '7713', bid: 'BK••••2PL', flag: 'ok' }, failCount: 0, refundRequest: null },
    { id: 'm06', userId: 'user_1066', name: '강수빈', plan: 'year', status: 'active', autoRenew: true, startedAt: '2026-03-02', nextBillingAt: '2027-03-02', card: { issuer: '가상카드 B', last4: '6602', bid: 'BK••••8RT', flag: 'ok' }, failCount: 0, refundRequest: null },
    { id: 'm07', userId: 'user_1024', name: '윤도현', plan: 'pro', status: 'canceling', autoRenew: false, startedAt: '2026-08-20', nextBillingAt: '2026-12-20', card: { issuer: '가상카드 A', last4: '3307', bid: 'BK••••1ZK', flag: 'ok' }, failCount: 0, refundRequest: null },
    { id: 'm08', userId: 'user_1059', name: '한예린', plan: 'basic', status: 'past_due', autoRenew: true, startedAt: '2026-07-11', nextBillingAt: '2026-12-12', card: { issuer: '가상카드 C', last4: '5528', bid: 'BK••••6WN', flag: 'limit' }, failCount: 1, refundRequest: null },
    { id: 'm09', userId: 'user_1072', name: '오승우', plan: 'pro', status: 'active', autoRenew: true, startedAt: '2026-12-08', nextBillingAt: '2027-01-08', card: { issuer: '가상카드 B', last4: '8845', bid: 'BK••••4HC', flag: 'ok' }, failCount: 0, refundRequest: { at: '2026-12-11 21:14', reason: '실수로 프로 플랜을 선택했어요', status: 'requested' } },
    { id: 'm10', userId: 'user_1035', name: '서지아', plan: 'basic', status: 'ended', autoRenew: false, startedAt: '2026-06-05', nextBillingAt: null, card: null, failCount: 0, refundRequest: null, endedAt: '2026-11-05' },
    { id: 'm11', userId: 'user_1095', name: '임태윤', plan: 'pro', status: 'pending', autoRenew: true, startedAt: '2026-12-11', nextBillingAt: null, card: { issuer: '가상카드 A', last4: '2276', bid: 'BK••••5JV', flag: 'ok' }, failCount: 0, refundRequest: null },
    { id: 'm12', userId: 'user_1011', name: '문채원', plan: 'basic', status: 'active', autoRenew: true, startedAt: '2026-11-15', nextBillingAt: '2026-12-15', card: { issuer: '가상카드 C', last4: '9013', bid: 'BK••••0EQ', flag: 'ok' }, failCount: 0, refundRequest: null },
    { id: 'm13', userId: 'user_1083', name: '배준혁', plan: 'basic', status: 'ended', autoRenew: false, startedAt: '2026-12-09', nextBillingAt: null, card: { issuer: '가상카드 C', last4: '6150', bid: 'BK••••7NB', flag: 'ok' }, failCount: 0, refundRequest: null, endedAt: '2026-12-09' }
  ],

  // 결제 대행사에서 받은 결과(요청 응답 + 결과 통보)를 우리 서버가 기록한 것. (앱이 시각 역순으로 정렬)
  // type: billkey(카드 등록) · approve(첫 결제) · renew(갱신 결제) · void(결제 취소) · refund(환불) · cancel(자동결제 해지)
  // applied: 회원 이용권에 반영됐는지 · effect: 이용권에 생긴 변화
  events: [
    { id: 'ev-2031', at: '2026-12-11 22:40', type: 'approve', memberId: 'm11', amount: 19900, result: 'success', reason: '승인 완료', env: 'live', tid: 'TX-LV-88213', applied: false, note: '결과 통보 처리 중 Supabase 이용권 저장 권한 거부(RLS)' },
    { id: 'ev-2030', at: '2026-12-11 22:39', type: 'billkey', memberId: 'm11', amount: 0, result: 'success', reason: '카드 등록 완료 (PC 경로)', env: 'live', tid: 'BK-LV-55120', applied: true, effect: '결제 키 저장' },
    { id: 'ev-2029', at: '2026-12-11 19:05', type: 'approve', memberId: 'm05', amount: 9900, result: 'success', reason: '승인 완료', env: 'live', tid: 'TX-LV-88190', applied: false, note: '결과 통보 처리 중 Supabase 이용권 저장 권한 거부(RLS)' },
    { id: 'ev-2028', at: '2026-12-11 19:04', type: 'billkey', memberId: 'm05', amount: 0, result: 'success', reason: '카드 등록 완료 (PC 경로)', env: 'live', tid: 'BK-LV-55101', applied: true, effect: '결제 키 저장' },
    { id: 'ev-2027', at: '2026-12-11 16:24', type: 'billkey', memberId: 'm01', amount: 0, result: 'fail', reason: '상점 인증 정보 불일치(서명 검증 실패) · 모바일 경로 재시도', env: 'live', tid: '-', applied: true, last4: '3021', effect: '변동 없음' },
    { id: 'ev-2026', at: '2026-12-11 16:21', type: 'billkey', memberId: 'm01', amount: 0, result: 'fail', reason: '상점 인증 정보 불일치(서명 검증 실패) · 모바일 경로', env: 'live', tid: '-', applied: true, last4: '3021', effect: '변동 없음' },
    { id: 'ev-2025', at: '2026-12-11 08:00', type: 'renew', memberId: 'm08', amount: 9900, result: 'fail', reason: '카드 한도 초과', env: 'live', tid: '-', applied: true, effect: '재시도 12/12 · 연속 실패 1회' },
    { id: 'ev-2024', at: '2026-12-10 14:31', type: 'approve', memberId: 'm04', amount: 19900, result: 'success', reason: '승인 완료', env: 'live', tid: 'TX-LV-88102', applied: false, note: '결과 통보 처리 중 Supabase 이용권 저장 권한 거부(RLS)' },
    { id: 'ev-2023', at: '2026-12-10 14:30', type: 'billkey', memberId: 'm04', amount: 0, result: 'success', reason: '카드 등록 완료 (PC 경로)', env: 'live', tid: 'BK-LV-55077', applied: true, effect: '결제 키 저장' },
    { id: 'ev-2036', at: '2026-12-09 13:20', type: 'void', memberId: 'm13', amount: 9900, result: 'success', reason: '회원 요청 — 결제 당일 승인 취소', env: 'live', tid: 'TX-LV-88061', refOf: 'ev-2035', applied: true, effect: '이용권 회수 · 즉시 종료' },
    { id: 'ev-2035', at: '2026-12-09 13:03', type: 'approve', memberId: 'm13', amount: 9900, result: 'success', reason: '승인 완료', env: 'live', tid: 'TX-LV-88061', applied: true, voided: true, effect: '이용 시작 → 결제 취소로 회수' },
    { id: 'ev-2034', at: '2026-12-09 13:02', type: 'billkey', memberId: 'm13', amount: 0, result: 'success', reason: '카드 등록 완료 (PC 경로)', env: 'live', tid: 'BK-LV-55040', applied: true, effect: '결제 키 저장' },
    { id: 'ev-2033', at: '2026-12-08 11:31', type: 'void', memberId: 'm09', amount: 19900, result: 'success', reason: '중복 승인 취소 — 같은 주문이 두 번 승인됨', env: 'live', tid: 'TX-LV-88012', refOf: 'ev-2032', applied: true, effect: '이용권 변동 없음 · 중복분만 취소' },
    { id: 'ev-2032', at: '2026-12-08 11:12', type: 'approve', memberId: 'm09', amount: 19900, result: 'success', reason: '승인 완료 (중복 요청)', env: 'live', tid: 'TX-LV-88012', applied: true, voided: true, dup: true, orderId: 'ORD-2022', effect: '중복 — 이용권에 반영 안 함', note: '같은 주문번호로 두 번 승인 요청됨 — 원인 진단 8번' },
    { id: 'ev-2022', at: '2026-12-08 11:12', type: 'approve', memberId: 'm09', amount: 19900, result: 'success', reason: '승인 완료', env: 'live', tid: 'TX-LV-88011', applied: true, effect: '이용 시작 · 다음 결제 1/8' },
    { id: 'ev-2021', at: '2026-12-08 11:11', type: 'billkey', memberId: 'm09', amount: 0, result: 'success', reason: '카드 등록 완료 (PC 경로)', env: 'live', tid: 'BK-LV-55012', applied: true, effect: '결제 키 저장' },
    { id: 'ev-2020', at: '2026-12-03 09:47', type: 'cancel', memberId: 'm07', amount: 0, result: 'success', reason: '회원이 자동결제 해지 신청', env: 'live', tid: '-', applied: true, effect: '12/20까지 이용 후 종료' },
    { id: 'ev-2037', at: '2026-11-20 08:00', type: 'renew', memberId: 'm07', amount: 19900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10461', applied: true, effect: '연장 · 다음 결제 12/20' },
    { id: 'ev-2019', at: '2026-11-15 10:02', type: 'approve', memberId: 'm12', amount: 9900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10442', applied: true, effect: '이용 시작 · 다음 결제 12/15' },
    { id: 'ev-2038', at: '2026-11-15 10:01', type: 'billkey', memberId: 'm12', amount: 0, result: 'success', reason: '카드 등록 완료', env: 'test', tid: 'BK-TS-20318', applied: true, effect: '결제 키 저장' },
    { id: 'ev-2018', at: '2026-11-12 08:00', type: 'renew', memberId: 'm02', amount: 19900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10419', applied: true, effect: '연장 · 다음 결제 12/12' },
    { id: 'ev-2017', at: '2026-11-12 08:00', type: 'renew', memberId: 'm03', amount: 9900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10418', applied: true, effect: '연장 · 다음 결제 12/12' },
    { id: 'ev-2039', at: '2026-11-11 08:00', type: 'renew', memberId: 'm08', amount: 9900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10405', applied: true, effect: '연장 · 다음 결제 12/11' },
    { id: 'ev-2016', at: '2026-11-05 13:30', type: 'refund', memberId: 'm10', amount: 9900, result: 'success', reason: '회원 요청 환불 — 이용 전', env: 'test', tid: 'TX-TS-10377', refOf: 'ev-2040', applied: true, effect: '즉시 종료' },
    { id: 'ev-2040', at: '2026-11-05 08:00', type: 'renew', memberId: 'm10', amount: 9900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10377', applied: true, refunded: true, last4: '2087', effect: '연장 → 환불로 종료' },
    { id: 'ev-2041', at: '2026-10-12 08:00', type: 'renew', memberId: 'm02', amount: 19900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10233', applied: true, effect: '연장 · 다음 결제 11/12' },
    { id: 'ev-2042', at: '2026-10-12 09:20', type: 'approve', memberId: 'm03', amount: 9900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10236', applied: true, effect: '이용 시작 · 다음 결제 11/12' },
    { id: 'ev-2043', at: '2026-10-12 09:19', type: 'billkey', memberId: 'm03', amount: 0, result: 'success', reason: '카드 등록 완료', env: 'test', tid: 'BK-TS-20201', applied: true, effect: '결제 키 저장' },
    { id: 'ev-2044', at: '2026-09-12 20:41', type: 'approve', memberId: 'm02', amount: 19900, result: 'success', reason: '승인 완료', env: 'test', tid: 'TX-TS-10098', applied: true, effect: '이용 시작 · 다음 결제 10/12' },
    { id: 'ev-2045', at: '2026-09-12 20:40', type: 'billkey', memberId: 'm02', amount: 0, result: 'success', reason: '카드 등록 완료', env: 'test', tid: 'BK-TS-20107', applied: true, effect: '결제 키 저장' }
  ],

  // 일자별 결제 시도(운영 상점 전환: 12/01)
  daily: [
    { d: '2026-11-29', ok: 6, fail: 0 }, { d: '2026-11-30', ok: 5, fail: 1 },
    { d: '2026-12-01', ok: 1, fail: 7 }, { d: '2026-12-02', ok: 0, fail: 9 },
    { d: '2026-12-03', ok: 1, fail: 8 }, { d: '2026-12-04', ok: 0, fail: 6 },
    { d: '2026-12-05', ok: 0, fail: 5 }, { d: '2026-12-06', ok: 2, fail: 4 },
    { d: '2026-12-07', ok: 1, fail: 6 }, { d: '2026-12-08', ok: 3, fail: 3 },
    { d: '2026-12-09', ok: 2, fail: 5 }, { d: '2026-12-10', ok: 3, fail: 4 },
    { d: '2026-12-11', ok: 5, fail: 3 }
  ],

  // status: todo(확인 필요) · checking(점검 중) · found(원인 발견) · fixed(수정 적용) · ok(정상)
  // fix: 수정 적용 전/후 토글과 연결된 항목
  diagnosis: [
    { id: 'd1', area: '상점 계약', title: '운영 상점에 정기결제(카드 자동결제) 서비스가 신청·승인돼 있는지', how: '결제 대행사 관리자 화면에서 운영 상점의 이용 서비스 목록을 확인하고, 없으면 담당자에게 사용 신청 상태를 문의합니다.', status: 'checking', note: '운영 상점 서비스 목록 캡처 요청함', ph: '예: 관리자 화면 > 이용 서비스에 "카드 자동결제 · 사용 중" 확인', link: '' },
    { id: 'd2', area: '설정값', title: '서버 환경변수의 운영 상점 ID·키가 테스트 값과 섞여 있지 않은지', how: '테스트/운영 설정값을 나란히 비교합니다(아래 비교표). 서명 생성에 쓰는 키와 요청에 실리는 상점 ID가 같은 상점 것인지 경로별로 봅니다.', status: 'found', fix: 'sign', note: '상점 ID는 운영 값인데, 모바일 결제 경로(Workers 기본 환경)의 서명 생성 키만 테스트 값으로 남아 있음 → 휴대폰으로 등록한 김하늘 회원 2회 실패와 일치. PC 경로는 운영 키라 일부 회원은 성공.', ph: '예: 모바일 경로 서명 키 끝자리 a91f → 운영 키 7c3e 로 교체 후 재배포', link: '#/admin/events?type=billkey&result=fail' },
    { id: 'd3', area: '요청 형식', title: '서명값 생성 규칙과 요청 시각 형식(한국 시간)이 문서와 일치하는지', how: '같은 입력으로 서버에서 만든 서명값과 문서 예시 계산값을 비교합니다. 서버 시간대가 UTC라 시각이 9시간 어긋나는지 확인합니다.', status: 'checking', note: '', ph: '예: ediDate 가 UTC(…Z)로 만들어짐 → +09:00 으로 바꾸니 문서 예시 서명값과 같아짐', link: '' },
    { id: 'd4', area: '네트워크', title: '운영 상점이 서버 출발지 IP 등록을 요구하는지', how: 'Cloudflare Workers는 고정 출발지 IP가 아니므로, IP 허용 목록이 필요하면 구조를 바꿔야 합니다. 상점 설정과 거부 응답 여부로 확인합니다.', status: 'todo', note: '', ph: '예: 운영 상점 IP 허용 목록 "사용 안 함" · 최근 거부 응답 0건', link: '' },
    { id: 'd5', area: '응답 처리', title: '결제 결과 응답의 한글 메시지가 깨지지 않는지', how: '응답 원문 바이트를 그대로 기록해 문자 인코딩을 확인하고, 깨질 경우 디코딩 방식을 맞춥니다.', status: 'todo', note: '', ph: '예: resultMsg 원문을 UTF-8 로 읽으면 "정상 처리되었습니다" 로 정상 표시', link: '' },
    { id: 'd6', area: '결과 통보', title: '결제 결과 통보(웹훅) 주소가 운영 상점에 등록돼 있고 정상 응답하는지', how: '운영 상점의 통보 주소와 Workers 경로를 대조하고, 통보 수신 로그와 응답 코드를 확인합니다.', status: 'ok', note: '12/08 이후 통보 수신 정상 확인', ph: '예: 통보 주소 /api/pay/notify 등록 확인 · 최근 통보 응답 200', link: '#/admin/events' },
    { id: 'd7', area: 'DB 반영', title: '통보 처리 시 Supabase에 이용권을 쓸 권한이 있는지', how: '통보 처리 코드가 사용자 권한 키로 쓰고 있어 행 단위 보안 규칙(RLS)에 막히는지 확인합니다. 서버 전용 키 사용 여부를 봅니다.', status: 'found', fix: 'rls', note: '12/10 오전 배포 이후 통보 처리가 사용자 권한 키로 쓰다가 RLS 에 막힘 → 승인됐는데 이용권이 안 열린 3건(12/10~11)과 일치', ph: '예: 통보 처리 코드의 Supabase 키를 서버 전용 키로 교체 · 재배포', link: '#/admin/events?applied=no' },
    { id: 'd8', area: 'DB 반영', title: '같은 거래가 두 번 통보돼도 한 번만 반영되는지', how: '주문번호 기준 중복 방지 처리를 확인하고, 같은 통보를 두 번 보내 이용권 기간이 두 배로 늘지 않는지 시험합니다.', status: 'checking', note: '12/08 오승우 회원 같은 주문이 두 번 승인돼 1건을 결제 취소함. 이용권은 한 번만 열렸지만 승인 중복은 막아야 함.', ph: '예: orderId 중복 승인 차단 후 같은 통보 2회 전송 → 이용권 1회만 연장 확인', link: '#/admin/events?type=void' },
    { id: 'd9', area: '이용권 규칙', title: '해지·취소·환불 시 이용권 종료일 계산이 운영 정책과 맞는지', how: '해지는 다음 결제일까지 이용, 결제 취소·환불은 즉시 종료 등 정책을 확정하고 회원 화면과 운영 화면 표시가 같은지 봅니다.', status: 'todo', note: '', ph: '예: 해지 = 다음 결제일까지 이용 · 결제 취소/환불 = 즉시 종료로 확정 (발주처 확인)', link: '#/admin/members' }
  ],

  // 테스트 / 운영 상점 설정 비교(값은 가려서 표시, 가상)
  // verdict: diff(서로 달라야 정상 · 구분 정상) · same(같아야 정상 · 일치) · bad(확인 필요)
  configCompare: [
    { key: '상점 ID', test: 'ts••••••01', live: 'lv••••••27', verdict: 'diff' },
    { key: '서명 생성 키', test: '••••a91f', live: 'PC ••••7c3e · 모바일 ••••a91f', verdict: 'bad', memo: '모바일 결제 경로에 테스트 키가 남아 있음', fix: 'sign', liveFixed: 'PC·모바일 ••••7c3e' },
    { key: 'API 주소', test: '테스트 서버', live: '운영 서버', verdict: 'diff' },
    { key: '결과 통보 주소', test: '/api/pay/notify', live: '/api/pay/notify', verdict: 'same' },
    { key: 'Supabase 쓰기 키', test: '서버 전용 키', live: '사용자 권한 키', verdict: 'bad', memo: '12/10 배포 때 키가 바뀌어 RLS 에 막힘', fix: 'rls', liveFixed: '서버 전용 키' },
    { key: '갱신 결제 실행 시각', test: '매일 08:00', live: '매일 08:00', verdict: 'same' }
  ]
};
