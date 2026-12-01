/* 가상 시드 데이터 — 실존 인물·단체·연락처와 무관합니다. */
window.SEED = {
  currentRound: 'r27a',
  rounds: [
    { id: 'r26b', name: '2026 하반기 대관 라운드', applyStart: '2026-04-01', applyEnd: '2026-04-30', reviewStart: '2026-05-01', reviewEnd: '2026-05-25',
      formOpen: false, reviewOpen: false, status: 'ended', endedAt: '2026-06-08', purgeAt: '2026-12-08', noticeSentAt: '2026-12-01', purged: false },
    { id: 'r27a', name: '2027 상반기 대관 라운드', applyStart: '2026-11-16', applyEnd: '2026-12-20', reviewStart: '2026-11-23', reviewEnd: '2027-01-08',
      formOpen: true, reviewOpen: true, status: 'open', endedAt: null, purgeAt: null, noticeSentAt: null, purged: false }
  ],

  admins: [
    { id: 's1', name: '한지수', email: 'jisu.han@example.test', active: true, invitedAt: '2026-10-02', status: 'active' },
    { id: 's2', name: '오세린', email: 'serin.oh@example.test', active: true, invitedAt: '2026-10-02', status: 'active' },
    { id: 's3', name: '윤태호', email: 'taeho.yoon@example.test', active: true, invitedAt: '2026-10-05', status: 'active' },
    { id: 's4', name: '장미래', email: 'mirae.jang@example.test', active: true, invitedAt: '2026-10-11', status: 'active' }
  ],

  reviewers: [
    { id: 'r1', name: '김하늘', roundId: 'r27a', code: 'FR-3KQ7-HN', active: true, joinedAt: '2026-11-18' },
    { id: 'r2', name: '박서진', roundId: 'r27a', code: 'FR-8WD2-SJ', active: true, joinedAt: '2026-11-18' },
    { id: 'r3', name: '이도윤', roundId: 'r27a', code: 'FR-5PL9-DY', active: true, joinedAt: '2026-11-19' },
    { id: 'r4', name: '최민재', roundId: 'r27a', code: 'FR-2MX4-MJ', active: true, joinedAt: '2026-11-20' },
    { id: 'r5', name: '정유나', roundId: 'r27a', code: 'FR-6TB1-YN', active: false, joinedAt: '2026-11-21' }
  ],

  codes: [
    { code: 'FR-3KQ7-HN', roundId: 'r27a', status: 'used', usedBy: 'r1', issuedAt: '2026-11-16' },
    { code: 'FR-8WD2-SJ', roundId: 'r27a', status: 'used', usedBy: 'r2', issuedAt: '2026-11-16' },
    { code: 'FR-5PL9-DY', roundId: 'r27a', status: 'used', usedBy: 'r3', issuedAt: '2026-11-16' },
    { code: 'FR-2MX4-MJ', roundId: 'r27a', status: 'used', usedBy: 'r4', issuedAt: '2026-11-16' },
    { code: 'FR-6TB1-YN', roundId: 'r27a', status: 'used', usedBy: 'r5', issuedAt: '2026-11-16' },
    { code: 'FR-7Q2K-AB', roundId: 'r27a', status: 'unused', usedBy: null, issuedAt: '2026-11-25' },
    { code: 'FR-4ZR8-CD', roundId: 'r27a', status: 'unused', usedBy: null, issuedAt: '2026-11-25' },
    { code: 'FR-9HV3-EF', roundId: 'r27a', status: 'revoked', usedBy: null, issuedAt: '2026-11-16' }
  ],

  apps: [
    { id: 'a01', no: 'R27A-001', roundId: 'r27a', lang: 'ko', editToken: 'tk-a01', name: '윤서연', email: 'seoyeon.y@example.test', phone: '010-0000-1101',
      field: 'sound', type: 'd5', dates: ['2027-01-18', '2027-02-08', '2027-03-08'],
      title: '소리의 지층', oneLine: '건물 벽 안에 쌓인 생활 소음을 채집해 다시 들려주는 사운드 설치',
      bio: '현장 녹음과 설치 작업을 해 온 사운드 작가입니다. 최근 3년간 오래된 건물의 소리를 기록하는 작업을 이어 왔습니다.',
      intent: ['이 프로젝트는 공간이 품고 있는 소리를 하나의 지층처럼 바라보는 데서 출발합니다. 벽과 바닥, 배관을 따라 흐르는 미세한 진동을 접촉 마이크로 채집하고, 이를 다시 같은 공간에 되돌려 놓습니다.',
        '관객은 평소 듣지 못했던 건물의 숨소리를 들으며 우리가 머무는 장소가 결코 조용하지 않다는 사실을 마주합니다. 전시 기간 중 하루는 관객과 함께 소리를 채집하는 산책 프로그램을 운영합니다.'],
      plan: ['전시장 네 모서리에 소형 스피커 8대를 배치하고, 중앙은 비워 관객이 자유롭게 걸으며 소리의 위치 변화를 느끼도록 합니다.',
        '설치에 이틀, 철수에 반나절이 필요하며 벽면 타공은 하지 않습니다. 전원은 기존 콘센트로 충분합니다.'],
      audience: '5일간 약 300명', equip: '스피커 8대(작가 지참), 멀티탭 4개, 암막 커튼',
      pdf: { name: '소리의지층_대관신청서.pdf', size: 2410000 }, submittedAt: '2026-11-17 10:42', updatedAt: null,
      decision: 'selected', confirmStart: '2027-01-18', confirmEnd: '2027-01-22', note: '설치는 1월 16일(토) 오후부터 가능합니다. 반입 동선은 별도로 안내드릴게요.',
      decidedBy: 's1', decidedAt: '2026-11-29 15:20', mailSentAt: '2026-11-29 15:31', mailDecision: 'selected' },

    { id: 'a02', no: 'R27A-002', roundId: 'r27a', lang: 'en', editToken: 'tk-a02', name: 'Jonas Weber', email: 'jonas.w@example.test', phone: '010-0000-1102',
      field: 'workshop', type: 'w5', dates: ['2027-01-25', '2027-02-15', ''],
      title: 'Slow Archive', oneLine: 'A five-week open studio where neighbours bring one object and its story',
      bio: 'A visual artist who has run community archive projects in three cities. I work with found objects and oral history.',
      intent: ['Slow Archive treats the room as a library that grows one object at a time. Each week, visitors are invited to bring a single everyday object and record a short story about it.',
        'Instead of a finished exhibition, the space changes slowly in front of the audience. By the fifth week the shelves hold a shared memory of the neighbourhood.'],
      plan: ['Modular wooden shelves along two walls, a recording corner with a table and two chairs, and a small reading area near the window.',
        'Open three afternoons a week; I will be present at every session. No drilling or painting is required.'],
      audience: 'About 40 visitors per week', equip: 'Two tables, four chairs, one extension cord',
      pdf: { name: 'SlowArchive_application.pdf', size: 5830000 }, submittedAt: '2026-11-18 21:05', updatedAt: '2026-11-20 09:14',
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a03', no: 'R27A-003', roundId: 'r27a', lang: 'ko', editToken: 'tk-a03', name: '콜렉티브 느린손 (대표 김도현)', email: 'slowhand@example.test', phone: '010-0000-1103',
      field: 'workshop', type: 'd1', dates: ['2027-01-30', '2027-02-06', '2027-02-13'],
      title: '도시 채집 드로잉', oneLine: '동네를 함께 걷고 주운 것들로 하루짜리 드로잉 지도를 만드는 워크숍',
      bio: '드로잉과 걷기를 결합한 워크숍을 운영하는 4인 콜렉티브입니다. 지역 도서관·학교와 12회 워크숍을 진행했습니다.',
      intent: ['걷는 속도로만 보이는 동네의 표정이 있습니다. 참가자들은 두 시간 동안 공간 주변을 걸으며 떨어진 잎, 전단지 조각, 낡은 표지판의 글씨를 채집합니다.',
        '돌아와서는 채집한 것들을 커다란 종이 위에 배치하고 드로잉으로 이어 붙여 하루짜리 지도를 완성합니다. 완성된 지도는 다음 날 오전까지 공간에 걸어 둡니다.'],
      plan: ['대형 테이블 2개를 이어 붙여 공동 작업대로 사용하고, 벽면 한 쪽에 완성된 지도를 겁니다.',
        '오전 10시 시작, 오후 6시 정리 완료 예정입니다. 바닥 보호를 위해 비닐 시트를 깔겠습니다.'],
      audience: '참가자 20명 + 관람 30명', equip: '대형 테이블 2개, 의자 20개',
      pdf: { name: '도시채집드로잉_느린손.pdf', size: 1320000 }, submittedAt: '2026-11-19 13:27', updatedAt: null,
      decision: 'selected', confirmStart: '2027-02-06', confirmEnd: '2027-02-06', note: '2순위 날짜로 확정되었습니다.', decidedBy: 's2', decidedAt: '2026-11-30 11:02', mailSentAt: null, mailDecision: null },

    { id: 'a04', no: 'R27A-004', roundId: 'r27a', lang: 'ko', editToken: 'tk-a04', name: '이하은', email: 'haeun.lee@example.test', phone: '010-0000-1104',
      field: 'text', type: 'd1', dates: ['2027-01-15', '2027-01-22', ''],
      title: '밤의 낭독회: 겨울 편지', oneLine: '보내지 못한 편지를 모아 낭독하는 겨울밤 모임',
      bio: '독립 출판으로 산문집 두 권을 낸 작가입니다. 소규모 낭독 모임을 2년째 이어 오고 있습니다.',
      intent: ['누구나 한 번쯤 끝내 보내지 못한 편지를 가지고 있습니다. 이 낭독회는 그런 편지를 익명으로 모아 낯선 사람의 목소리로 읽어 주는 자리입니다.',
        '조명을 낮추고 촛불 대신 작은 스탠드 조명만 두어, 듣는 사람이 목소리에 집중할 수 있게 합니다.'],
      plan: ['의자를 원형으로 배치하고, 가운데에 낭독용 스탠드 조명 하나를 둡니다.', '저녁 7시부터 9시까지 진행하며 화기는 사용하지 않습니다.'],
      audience: '약 35명', equip: '의자 35개, 스탠드 조명 1개(작가 지참)',
      pdf: { name: '겨울편지_낭독회_신청서.pdf', size: 890000 }, submittedAt: '2026-11-20 08:55', updatedAt: null,
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a05', no: 'R27A-005', roundId: 'r27a', lang: 'ko', editToken: 'tk-a05', name: '박준호', email: 'junho.park@example.test', phone: '010-0000-1105',
      field: 'perform', type: 'd5', dates: ['2027-01-20', '2027-02-10', '2027-03-03'],
      title: '바닥의 기억', oneLine: '공간의 바닥에 남은 흔적을 따라 움직이는 5일간의 즉흥 무용',
      bio: '현대무용을 전공하고 장소 특정형 퍼포먼스를 만들어 왔습니다. 최근에는 비극장 공간에서의 작업에 집중하고 있습니다.',
      intent: ['오래 쓰인 바닥에는 사람들이 지나간 길이 얇게 남아 있습니다. 매일 같은 시간에 그 흔적을 따라 움직이며 몸으로 공간의 기억을 읽어 냅니다.',
        '5일 동안 움직임은 조금씩 달라지고, 관객은 어느 날 와도 다른 장면을 보게 됩니다. 마지막 날에는 관객과 함께 걷는 짧은 프로그램을 엽니다.'],
      plan: ['중앙 바닥을 비워 두고 관객은 벽을 따라 서거나 앉습니다. 별도의 무대 설치는 없습니다.', '하루 두 차례, 각 40분씩 공연합니다. 음향은 작은 스피커 한 대만 사용합니다.'],
      audience: '회당 25명, 총 250명', equip: '스피커 1대, 방석 25개',
      pdf: { name: '바닥의기억_박준호.pdf', size: 3120000 }, submittedAt: '2026-11-21 16:40', updatedAt: null,
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a06', no: 'R27A-006', roundId: 'r27a', lang: 'ko', editToken: 'tk-a06', name: '최유리', email: 'yuri.choi@example.test', phone: '010-0000-1106',
      field: 'visual', type: 'w5', dates: ['2027-01-18', '2027-02-22', ''],
      title: '사물의 이면', oneLine: '버려진 가구의 뒷면만 찍은 사진 연작 전시',
      bio: '다큐멘터리 사진을 기반으로 사물의 쓰임과 버려짐을 기록합니다. 개인전 2회, 단체전 6회에 참여했습니다.',
      intent: ['가구는 언제나 앞면으로 기억됩니다. 이 연작은 재활용 수거장에 놓인 가구의 뒷면, 사람의 손이 닿지 않던 면만을 기록합니다.',
        '긁힌 자국과 손글씨 메모, 오래된 테이프 자국을 통해 한 가구가 지나온 시간을 상상하게 합니다.'],
      plan: ['액자 24점을 눈높이에 일렬로 걸고, 가운데에는 실제 가구 뒷판 한 점을 세워 둡니다.', '걸이 레일을 사용하며 벽면 타공은 하지 않습니다.'],
      audience: '5주간 약 600명', equip: '걸이 레일, 조명 4개',
      pdf: { name: '사물의이면_최유리.pdf', size: 12800000 }, submittedAt: '2026-11-22 11:12', updatedAt: null,
      decision: 'adjust', confirmStart: '2027-02-22', confirmEnd: '2027-03-28', note: '1순위 기간은 다른 전시와 겹쳐, 2순위 기간으로 조율을 제안드립니다.', decidedBy: 's1', decidedAt: '2026-11-30 17:45', mailSentAt: null, mailDecision: null },

    { id: 'a07', no: 'R27A-007', roundId: 'r27a', lang: 'en', editToken: 'tk-a07', name: 'Mei Lin', email: 'mei.lin@example.test', phone: '010-0000-1107',
      field: 'workshop', type: 'd5', dates: ['2027-02-15', '2027-03-15', ''],
      title: 'Paper Tides', oneLine: 'A five-day risograph printing studio making a zine about the river',
      bio: 'A printmaker and zine editor. I have taught risograph workshops for art schools and independent bookshops.',
      intent: ['Paper Tides gathers people who live near the river to make a collective zine. Each day focuses on one stretch of the riverbank.',
        'Participants draw, write and print on site, so the publication reflects five different afternoons rather than a single editorial voice.'],
      plan: ['A printing table, a drying rack along one wall, and a layout table in the centre.', 'Inks are soy-based and water-washable. The floor will be covered during sessions.'],
      audience: '12 participants per day', equip: 'Two large tables, drying rack (brought by me)',
      pdf: { name: 'PaperTides_proposal.pdf', size: 4400000 }, submittedAt: '2026-11-23 19:30', updatedAt: null,
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a08', no: 'R27A-008', roundId: 'r27a', lang: 'ko', editToken: 'tk-a08', name: '정다은', email: 'daeun.j@example.test', phone: '010-0000-1108',
      field: 'visual', type: 'w5', dates: ['2027-02-01', '2027-02-22', ''],
      title: '버려진 식물 재배치', oneLine: '이사하며 두고 간 화분을 모아 5주 동안 돌보고 새 주인을 찾는 프로젝트',
      bio: '식물과 도시의 관계를 다루는 설치 작가입니다. 공공 공간에서 참여형 프로젝트를 진행해 왔습니다.',
      intent: ['골목마다 이사철이 지나면 주인을 잃은 화분이 남습니다. 이 프로젝트는 그 화분들을 모아 공간을 임시 온실로 바꾸고 5주 동안 함께 돌봅니다.',
        '마지막 주에는 관객이 화분 하나를 입양해 가며, 식물에 얽힌 이야기를 카드로 남깁니다.'],
      plan: ['창가를 따라 선반을 두고 화분 약 80개를 배치합니다. 물받이를 모두 사용해 바닥 오염을 막습니다.', '주 3회 물 주기와 환기를 직접 관리합니다.'],
      audience: '5주간 약 450명', equip: '선반 4개, 물받이(작가 지참)',
      pdf: { name: '식물재배치_정다은.pdf', size: 2050000 }, submittedAt: '2026-11-24 14:03', updatedAt: null,
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a09', no: 'R27A-009', roundId: 'r27a', lang: 'ko', editToken: 'tk-a09', name: '한결 프로젝트 (대표 오승민)', email: 'hangyeol.p@example.test', phone: '010-0000-1109',
      field: 'sound', type: 'd1', dates: ['2027-01-23', '2027-01-30', '2027-02-27'],
      title: '저음역', oneLine: '낮은 음만으로 구성한 소규모 실험음악 공연',
      bio: '실험음악가 세 명으로 이루어진 팀입니다. 소규모 공간에 맞춘 저음량 공연을 만들어 왔습니다.',
      intent: ['큰 소리가 아니라 낮은 소리로 공간을 채우는 공연입니다. 관객은 바닥에 앉아 몸으로 진동을 느끼게 됩니다.',
        '공연 후에는 연주자와 관객이 함께 이야기하는 30분의 시간을 둡니다.'],
      plan: ['연주자 세 명이 공간 중앙에 삼각형으로 앉고 관객은 그 주위에 둘러앉습니다.', '최대 음량은 이웃 소음 기준을 넘지 않도록 사전에 측정합니다.'],
      audience: '약 40명', equip: '방석 40개, 소형 앰프 2대(팀 지참)',
      pdf: { name: '저음역_한결프로젝트.pdf', size: 1700000 }, submittedAt: '2026-11-25 10:18', updatedAt: null,
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a10', no: 'R27A-010', roundId: 'r27a', lang: 'ko', editToken: 'tk-a10', name: '김나래', email: 'narae.kim@example.test', phone: '010-0000-1110',
      field: 'visual', type: 'd5', dates: ['2027-02-01', '2027-02-08', ''],
      title: '골목의 시간', oneLine: '동네 주민에게 빌린 오래된 사진으로 꾸리는 작은 아카이브 전시',
      bio: '지역 기록 활동가입니다. 주민 인터뷰와 사진 수집을 바탕으로 동네 아카이브를 만들고 있습니다.',
      intent: ['사라진 가게와 골목의 모습은 주민들의 앨범 속에만 남아 있습니다. 이 전시는 주민에게 빌린 사진 40여 점과 짧은 인터뷰를 함께 보여 줍니다.',
        '관객이 자신이 기억하는 골목을 지도 위에 적어 넣는 참여 벽을 함께 운영합니다.'],
      plan: ['사진은 복사본을 사용하고, 원본은 전시하지 않습니다. 참여 벽에는 큰 지도를 붙입니다.', '설치와 철수는 각각 하루씩 필요합니다.'],
      audience: '5일간 약 200명', equip: '걸이 레일, 테이블 1개',
      pdf: { name: '골목의시간_김나래.pdf', size: 960000 }, submittedAt: '2026-11-26 09:47', updatedAt: null,
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a11', no: 'R27A-011', roundId: 'r27a', lang: 'ko', editToken: 'tk-a11', name: '서지훈', email: 'jihoon.seo@example.test', phone: '010-0000-1111',
      field: 'media', type: 'w5', dates: ['2027-02-08', '2027-02-22', ''],
      title: '물의 문법', oneLine: '빗물이 흐르는 길을 기록한 3채널 영상 설치',
      bio: '영상과 설치를 오가는 미디어 작가입니다. 도시의 물길을 주제로 작업해 왔습니다.',
      intent: ['비가 오는 날 도시는 다른 지도를 갖게 됩니다. 이 작업은 빗물이 경사를 따라 모이고 흩어지는 경로를 1년간 기록한 영상입니다.',
        '세 개의 화면이 서로 다른 속도로 흐르며, 관객은 그 사이를 걸으며 물의 문법을 읽게 됩니다.'],
      plan: ['프로젝터 3대를 천장 대신 바닥 스탠드에 설치합니다. 암막이 필요합니다.', '상영은 오후 1시부터 8시까지 반복 재생합니다.'],
      audience: '5주간 약 700명', equip: '프로젝터 3대(작가 지참), 암막 커튼, 멀티탭',
      pdf: { name: '물의문법_서지훈.pdf', size: 18900000 }, submittedAt: '2026-11-27 22:11', updatedAt: null,
      decision: 'pending', confirmStart: '', confirmEnd: '', note: '', decidedBy: null, decidedAt: null, mailSentAt: null, mailDecision: null },

    { id: 'a12', no: 'R27A-012', roundId: 'r27a', lang: 'ko', editToken: 'tk-a12', name: '강수빈', email: 'subin.kang@example.test', phone: '010-0000-1112',
      field: 'text', type: 'd1', dates: ['2027-01-16', '', ''],
      title: '그림책 한 장씩', oneLine: '아이와 보호자가 함께 그림책 한 장면을 이어 만드는 낭독·만들기 시간',
      bio: '그림책 작가이자 어린이 독서 프로그램 진행자입니다.',
      intent: ['한 권의 그림책을 낭독한 뒤, 참여한 가족이 각자 다음 장면을 한 장씩 그려 이어 붙입니다.',
        '완성된 장면들은 하루 동안 벽에 걸어 두고, 다음 방문자가 이야기를 이어 쓸 수 있게 합니다.'],
      plan: ['낮은 테이블과 방석을 두고, 벽 한 쪽에 완성된 장면을 겁니다.', '오전 11시, 오후 3시 두 차례 진행합니다.'],
      audience: '회당 10가족', equip: '낮은 테이블 4개, 방석 30개',
      pdf: { name: '그림책한장씩_강수빈.pdf', size: 760000 }, submittedAt: '2026-11-28 12:30', updatedAt: null,
      decision: 'rejected', confirmStart: '', confirmEnd: '', note: '이번 라운드는 어린이 대상 프로그램의 안전 인력 기준을 맞추기 어려워 함께하지 못하게 되었습니다. 다음 라운드에 다시 만나기를 바랍니다.',
      decidedBy: 's3', decidedAt: '2026-11-30 18:10', mailSentAt: null, mailDecision: null },

    /* 지난 라운드(종료) — 개인정보 파기 대상 */
    { id: 'o01', no: 'R26B-004', roundId: 'r26b', lang: 'ko', editToken: 'tk-o01', name: '문가람', email: 'garam.m@example.test', phone: '010-0000-2201',
      field: 'visual', type: 'd5', dates: ['2026-07-06', '', ''], title: '여름의 그림자', oneLine: '창문 그림자를 따라 그리는 드로잉 전시',
      bio: '드로잉 작가입니다.', intent: ['창문을 통과한 빛이 만드는 그림자를 하루 종일 따라 그립니다.'], plan: ['벽면에 종이를 붙여 사용합니다.'],
      audience: '약 150명', equip: '없음', pdf: { name: '여름의그림자.pdf', size: 1100000 }, submittedAt: '2026-04-10 11:00', updatedAt: null,
      decision: 'selected', confirmStart: '2026-07-06', confirmEnd: '2026-07-10', note: '', decidedBy: 's1', decidedAt: '2026-05-28 10:00', mailSentAt: '2026-05-28 10:20', mailDecision: 'selected' },
    { id: 'o02', no: 'R26B-009', roundId: 'r26b', lang: 'ko', editToken: 'tk-o02', name: '배윤호', email: 'yunho.b@example.test', phone: '010-0000-2202',
      field: 'perform', type: 'd1', dates: ['2026-07-18', '', ''], title: '한 사람의 극장', oneLine: '관객 한 명을 위한 10분 연극',
      bio: '연극 연출가입니다.', intent: ['한 번에 한 명의 관객만 들어오는 짧은 연극입니다.'], plan: ['공간을 칸막이로 나눕니다.'],
      audience: '약 40명', equip: '칸막이', pdf: { name: '한사람의극장.pdf', size: 800000 }, submittedAt: '2026-04-15 15:00', updatedAt: null,
      decision: 'rejected', confirmStart: '', confirmEnd: '', note: '', decidedBy: 's2', decidedAt: '2026-05-28 10:00', mailSentAt: '2026-05-28 10:25', mailDecision: 'rejected' },
    { id: 'o03', no: 'R26B-012', roundId: 'r26b', lang: 'en', editToken: 'tk-o03', name: 'Clara Novak', email: 'clara.n@example.test', phone: '010-0000-2203',
      field: 'media', type: 'w5', dates: ['2026-08-03', '', ''], title: 'Night Signals', oneLine: 'A video installation about city lights',
      bio: 'Media artist.', intent: ['Recording the blinking lights of the city at night.'], plan: ['Two projectors.'],
      audience: 'About 300', equip: 'Projectors', pdf: { name: 'NightSignals.pdf', size: 6200000 }, submittedAt: '2026-04-20 09:00', updatedAt: null,
      decision: 'selected', confirmStart: '2026-08-03', confirmEnd: '2026-09-06', note: '', decidedBy: 's1', decidedAt: '2026-05-28 10:00', mailSentAt: '2026-05-28 10:30', mailDecision: 'selected' }
  ],

  /* page: 0=개요, 1=기획 의도, 2=공간 활용 계획 / para: 문단 번호 / quote 로 위치를 찾습니다 */
  highlights: [
    { id: 'h1', appId: 'a01', page: 1, para: 0, quote: '공간이 품고 있는 소리를 하나의 지층처럼 바라보는', by: 'r2', at: '2026-11-24 20:11' },
    { id: 'h2', appId: 'a01', page: 1, para: 1, quote: '관객과 함께 소리를 채집하는 산책 프로그램', by: 'r3', at: '2026-11-25 09:30' },
    { id: 'h3', appId: 'a01', page: 2, para: 1, quote: '벽면 타공은 하지 않습니다', by: 'r4', at: '2026-11-25 22:02' },
    { id: 'h4', appId: 'a02', page: 1, para: 0, quote: 'bring a single everyday object and record a short story about it', by: 'r1', at: '2026-11-24 19:40' },
    { id: 'h5', appId: 'a02', page: 2, para: 1, quote: 'I will be present at every session', by: 'r2', at: '2026-11-26 13:15' },
    { id: 'h6', appId: 'a03', page: 1, para: 1, quote: '하루짜리 지도를 완성합니다', by: 'r1', at: '2026-11-26 21:48' },
    { id: 'h7', appId: 'a05', page: 1, para: 0, quote: '사람들이 지나간 길이 얇게 남아 있습니다', by: 'r3', at: '2026-11-27 10:05' },
    { id: 'h8', appId: 'a05', page: 2, para: 0, quote: '별도의 무대 설치는 없습니다', by: 'r1', at: '2026-11-27 23:20' }
  ],

  comments: [
    { id: 'c1', hlId: 'h1', author: 'r2', text: '이 문장이 프로젝트 전체를 잘 요약하는 것 같아요. 제목과도 자연스럽게 이어지고요.', at: '2026-11-24 20:11' },
    { id: 'c2', hlId: 'h1', author: 'r1', text: '동의해요. 다만 "지층"이 관객에게 어떻게 체감될지는 설치 계획에서 조금 더 보고 싶어요.', at: '2026-11-24 22:40' },
    { id: 'c3', hlId: 'h1', author: 'r3', text: '스피커 위치를 바꿔 가며 층을 나누는 방식이면 좋겠다는 생각이 들었어요.', at: '2026-11-25 09:12' },
    { id: 'c4', hlId: 'h2', author: 'r3', text: '공간 밖 동네까지 연결되는 점이 좋아요. 몇 명까지 참여할 수 있는지 궁금합니다.', at: '2026-11-25 09:30' },
    { id: 'c5', hlId: 'h2', author: 's1', text: '운영진 메모: 신청자에게 확인해 보니 회당 15명까지 가능하다고 합니다.', at: '2026-11-26 11:05' },
    { id: 'c6', hlId: 'h3', author: 'r4', text: '공간 사용 수칙과 맞아서 안심이 됩니다.', at: '2026-11-25 22:02' },
    { id: 'c7', hlId: 'h4', author: 'r1', text: '관객이 직접 무언가를 가져온다는 설정이 좋아요. 5주 동안 정말 꾸준히 올지가 관건일 것 같아요.', at: '2026-11-24 19:40' },
    { id: 'c8', hlId: 'h4', author: 'r4', text: '동네 상점들과 미리 연결해 두면 참여가 이어질 것 같아요.', at: '2026-11-25 08:20' },
    { id: 'c9', hlId: 'h5', author: 'r2', text: '작가가 매번 상주한다는 점은 운영 측면에서 큰 장점이에요.', at: '2026-11-26 13:15' },
    { id: 'c10', hlId: 'h6', author: 'r1', text: '하루 만에 사라지는 지도라는 점이 오히려 매력적이에요. 기록은 어떻게 남기는지 궁금해요.', at: '2026-11-26 21:48' },
    { id: 'c11', hlId: 'h7', author: 'r3', text: '공간 자체를 읽는다는 관점이 저희 공간과 잘 어울리는 것 같아요.', at: '2026-11-27 10:05' },
    { id: 'c12', hlId: 'h7', author: 'r2', text: '저도 이 문장에서 멈췄어요. 매일 같은 시간이라는 조건도 좋네요.', at: '2026-11-27 18:33' },
    { id: 'c13', hlId: 'h8', author: 'r1', text: '설치 부담이 적어서 다른 일정과 겹쳐도 운영이 가능해 보여요.', at: '2026-11-27 23:20' }
  ],

  scores: [
    { appId: 'a01', reviewerId: 'r1', score: 8, memo: '공간과의 관계가 분명함', at: '2026-11-24 22:45' },
    { appId: 'a01', reviewerId: 'r2', score: 9, memo: '', at: '2026-11-24 20:30' },
    { appId: 'a01', reviewerId: 'r3', score: 8, memo: '', at: '2026-11-25 09:40' },
    { appId: 'a01', reviewerId: 'r4', score: 7, memo: '', at: '2026-11-25 22:10' },
    { appId: 'a02', reviewerId: 'r1', score: 7, memo: '참여 지속성 확인 필요', at: '2026-11-24 19:55' },
    { appId: 'a02', reviewerId: 'r2', score: 8, memo: '', at: '2026-11-26 13:20' },
    { appId: 'a02', reviewerId: 'r4', score: 6, memo: '', at: '2026-11-25 08:30' },
    { appId: 'a03', reviewerId: 'r1', score: 9, memo: '', at: '2026-11-26 21:55' },
    { appId: 'a03', reviewerId: 'r2', score: 8, memo: '', at: '2026-11-27 09:10' },
    { appId: 'a03', reviewerId: 'r3', score: 9, memo: '', at: '2026-11-27 10:00' },
    { appId: 'a03', reviewerId: 'r4', score: 8, memo: '', at: '2026-11-27 12:15' },
    { appId: 'a04', reviewerId: 'r2', score: 6, memo: '', at: '2026-11-27 19:00' },
    { appId: 'a04', reviewerId: 'r3', score: 9, memo: '', at: '2026-11-27 21:30' },
    { appId: 'a05', reviewerId: 'r1', score: 8, memo: '', at: '2026-11-27 23:25' },
    { appId: 'a05', reviewerId: 'r2', score: 7, memo: '', at: '2026-11-27 18:40' },
    { appId: 'a05', reviewerId: 'r3', score: 9, memo: '', at: '2026-11-27 10:10' },
    { appId: 'a06', reviewerId: 'r1', score: 6, memo: '', at: '2026-11-28 10:00' },
    { appId: 'a06', reviewerId: 'r3', score: 8, memo: '', at: '2026-11-28 14:20' },
    { appId: 'a06', reviewerId: 'r4', score: 5, memo: '', at: '2026-11-28 16:45' },
    { appId: 'a07', reviewerId: 'r2', score: 7, memo: '', at: '2026-11-29 11:00' },
    { appId: 'a08', reviewerId: 'r3', score: 6, memo: '', at: '2026-11-29 15:30' },
    { appId: 'a08', reviewerId: 'r4', score: 8, memo: '', at: '2026-11-29 20:10' },
    { appId: 'a09', reviewerId: 'r4', score: 4, memo: '', at: '2026-11-30 09:00' },
    { appId: 'a12', reviewerId: 'r2', score: 5, memo: '', at: '2026-11-29 12:00' },
    { appId: 'a12', reviewerId: 'r3', score: 6, memo: '', at: '2026-11-29 13:00' }
  ],

  templates: {
    selected: {
      ko: { subject: '[대관 심사 결과] {{프로젝트명}} — 함께하게 되었습니다', body: '{{신청자명}} 님, 안녕하세요.\n\n{{라운드명}}에 보내 주신 「{{프로젝트명}}」(접수번호 {{접수번호}})을 리뷰어 그룹과 함께 읽었고, 이번 라운드에서 함께하기로 했습니다.\n\n확정 일정: {{확정일정}}\n\n{{전달코멘트}}\n\n세부 사항은 이어서 안내드리겠습니다. 감사합니다.\n운영진 드림' },
      en: { subject: '[Rental Review] {{프로젝트명}} — We would love to host you', body: 'Dear {{신청자명}},\n\nOur reviewer group has read "{{프로젝트명}}" (No. {{접수번호}}) for the {{라운드명}}, and we are glad to host your project.\n\nConfirmed dates: {{확정일정}}\n\n{{전달코멘트}}\n\nWe will follow up with practical details soon.\nThe organising team' }
    },
    adjust: {
      ko: { subject: '[대관 심사 결과] {{프로젝트명}} — 일정 조율을 제안드립니다', body: '{{신청자명}} 님, 안녕하세요.\n\n「{{프로젝트명}}」(접수번호 {{접수번호}})을 함께하고 싶지만, 희망하신 일정에 조율이 필요합니다.\n\n제안 일정: {{확정일정}}\n\n{{전달코멘트}}\n\n가능 여부를 회신해 주시면 일정을 확정하겠습니다.\n운영진 드림' },
      en: { subject: '[Rental Review] {{프로젝트명}} — Proposed schedule change', body: 'Dear {{신청자명}},\n\nWe would like to host "{{프로젝트명}}" (No. {{접수번호}}), but your preferred dates need adjusting.\n\nProposed dates: {{확정일정}}\n\n{{전달코멘트}}\n\nPlease let us know if this works for you.\nThe organising team' }
    },
    rejected: {
      ko: { subject: '[대관 심사 결과] {{프로젝트명}} 심사 결과 안내', body: '{{신청자명}} 님, 안녕하세요.\n\n{{라운드명}}에 「{{프로젝트명}}」(접수번호 {{접수번호}})을 보내 주셔서 감사합니다. 리뷰어 그룹과 함께 꼼꼼히 읽었지만, 이번 라운드에서는 함께하지 못하게 되었습니다.\n\n{{전달코멘트}}\n\n다음 라운드에서 다시 만나기를 바랍니다.\n운영진 드림' },
      en: { subject: '[Rental Review] Result for {{프로젝트명}}', body: 'Dear {{신청자명}},\n\nThank you for sending "{{프로젝트명}}" (No. {{접수번호}}) to the {{라운드명}}. Our reviewer group read it carefully, but we are unable to host it this round.\n\n{{전달코멘트}}\n\nWe hope to see you again in a future round.\nThe organising team' }
    }
  },

  outbox: [
    { id: 'm1', appId: 'a01', kind: 'receipt', to: '윤서연', subject: '[대관 신청] 접수번호 R27A-001 접수 확인', body: '윤서연 님, 「소리의 지층」 신청서가 접수되었습니다.\n접수번호: R27A-001\n마감(2026.12.20) 전까지 아래 링크에서 수정할 수 있습니다.', at: '2026-11-17 10:42', by: 'system' },
    { id: 'm2', appId: 'a02', kind: 'receipt', to: 'Jonas Weber', subject: '[Rental Application] No. R27A-002 received', body: 'Dear Jonas Weber, your application "Slow Archive" has been received.\nNo.: R27A-002\nYou can edit it via the link below until 2026.12.20.', at: '2026-11-18 21:05', by: 'system' },
    { id: 'm3', appId: 'a01', kind: 'result', to: '윤서연', subject: '[대관 심사 결과] 소리의 지층 — 함께하게 되었습니다', body: '윤서연 님, 안녕하세요.\n\n2027 상반기 대관 라운드에 보내 주신 「소리의 지층」(접수번호 R27A-001)을 리뷰어 그룹과 함께 읽었고, 이번 라운드에서 함께하기로 했습니다.\n\n확정 일정: 2027.01.18 ~ 2027.01.22\n\n설치는 1월 16일(토) 오후부터 가능합니다. 반입 동선은 별도로 안내드릴게요.\n\n세부 사항은 이어서 안내드리겠습니다. 감사합니다.\n운영진 드림', at: '2026-11-29 15:31', by: 's1' },
    { id: 'm4', appId: 'o01', kind: 'purge-notice', to: '문가람', subject: '[개인정보 파기 예고] 2026.12.08 신청 정보가 삭제됩니다', body: '2026 하반기 대관 라운드 종료 후 6개월이 지나 2026.12.08에 신청자 정보·PDF·리뷰 기록이 삭제됩니다.', at: '2026-12-01 09:00', by: 'system' },
    { id: 'm5', appId: 'o02', kind: 'purge-notice', to: '배윤호', subject: '[개인정보 파기 예고] 2026.12.08 신청 정보가 삭제됩니다', body: '2026 하반기 대관 라운드 종료 후 6개월이 지나 2026.12.08에 신청자 정보·PDF·리뷰 기록이 삭제됩니다.', at: '2026-12-01 09:00', by: 'system' },
    { id: 'm6', appId: 'o03', kind: 'purge-notice', to: 'Clara Novak', subject: '[Data deletion notice] Your application data will be deleted on 2026.12.08', body: 'Six months after the end of the round, your applicant data, PDF and review records will be deleted on 2026.12.08.', at: '2026-12-01 09:00', by: 'system' }
  ],

  purgeLog: []
};
