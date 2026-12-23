/* 시연용 'AI' — 외부 API 없이 규칙 기반으로 초안을 만든다.
   실제 서비스에서는 이 자리에 LLM 호출이 들어가고, 화면·저장 흐름은 그대로 쓴다. */
(function () {
  'use strict';

  function uid(p) { return (p || 'q') + Math.random().toString(36).slice(2, 8); }
  function addDays(s, n) {
    var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function addMonths(s, n) {
    var d = new Date(s + 'T00:00:00Z'); d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 10);
  }
  function dow(s) { return new Date(s + 'T00:00:00Z').getUTCDay(); }
  function md(s) { var p = s.split('-'); return +p[1] + '월 ' + +p[2] + '일'; }

  var Q = function (type, title, o) {
    var q = { id: uid(), type: type, title: title, required: true, pii: false };
    if (o) for (var k in o) q[k] = o[k];
    return q;
  };

  var TOPICS = [
    { key: 'event', label: '행사·참가 신청', re: /세미나|웨비나|설명회|워크숍|행사|참가|신청|모집|접수/,
      title: '행사 참가 신청', purpose: '행사 참석 안내 및 참석 확인', pii: true,
      build: function () {
        return [
          Q('text', '이름', { pii: true }),
          Q('text', '연락처 (안내 문자 발송용)', { pii: true }),
          Q('single', '소속 구분을 골라 주세요', { options: ['기업', '공공기관', '학교·연구기관', '개인'] }),
          Q('single', '이 행사를 어떻게 알게 되셨나요?', { required: false, options: ['지인 추천', '안내 문자', '누리집 공지', '기타'] }),
          Q('long', '미리 묻고 싶은 내용이 있나요?', { required: false })
        ];
      },
      more: [Q('single', '참석 방식', { options: ['현장 참석', '온라인 참석'] }), Q('multi', '관심 있는 주제', { required: false, options: ['기초 실무', '사례 공유', '질의응답'] })] },
    { key: 'lecture', label: '강의·교육 평가', re: /강의|수업|교육|수강|연수|과정/,
      title: '강의 평가', purpose: '강의 품질 개선', pii: false,
      build: function () {
        return [
          Q('scale', '강의 내용을 얼마나 이해하셨나요?'),
          Q('scale', '강사의 설명은 알아듣기 쉬웠나요?'),
          Q('single', '난이도는 어땠나요?', { options: ['쉬웠다', '적당했다', '어려웠다'] }),
          Q('long', '가장 도움이 된 부분은 무엇인가요?', { required: false }),
          Q('scale', '주변에 이 과정을 추천하실 건가요?')
        ];
      },
      more: [Q('single', '강의 시간은 적당했나요?', { options: ['짧았다', '적당했다', '길었다'] }), Q('long', '다음 과정에서 다뤘으면 하는 내용', { required: false })] },
    { key: 'food', label: '메뉴·시음 후기', re: /메뉴|시음|시식|카페|음식|음료|맛/,
      title: '신메뉴 시음 후기', purpose: '메뉴 개선', pii: false,
      build: function () {
        return [
          Q('single', '시음한 메뉴를 골라 주세요', { options: ['메뉴 A', '메뉴 B', '메뉴 C'] }),
          Q('scale', '맛은 얼마나 만족스러우셨나요?'),
          Q('single', '가격은 어떻게 느껴지셨나요?', { options: ['저렴하다', '적당하다', '조금 비싸다', '많이 비싸다'] }),
          Q('single', '정식 출시되면 주문하실 건가요?', { options: ['자주 주문할 것 같다', '가끔 주문할 것 같다', '잘 모르겠다', '주문하지 않을 것 같다'] }),
          Q('long', '맛이나 향에 대한 의견을 남겨 주세요', { required: false })
        ];
      },
      more: [Q('single', '어느 시간대에 주로 방문하시나요?', { options: ['오전', '점심', '오후', '저녁'] })] },
    { key: 'hr', label: '사내·직원 의견', re: /직원|사내|임직원|복지|조직|사원|구성원/,
      title: '사내 의견 조사', purpose: '사내 제도 개선 검토', pii: false, anon: true,
      build: function () {
        return [
          Q('multi', '가장 필요한 지원을 골라 주세요', { options: ['식대 지원', '자기계발비', '유연 근무', '건강검진 확대', '휴가 확대'] }),
          Q('scale', '현재 제도에 얼마나 만족하시나요?'),
          Q('single', '근속 기간을 골라 주세요', { required: false, options: ['1년 미만', '1~3년', '3~5년', '5년 이상'] }),
          Q('long', '그 밖에 제안하고 싶은 점', { required: false })
        ];
      },
      more: [Q('single', '제도 변경 소식을 어떻게 받고 싶으신가요?', { options: ['사내 메신저', '전체 회의', '게시판 공지'] })] },
    { key: 'product', label: '제품·앱 의견', re: /제품|앱|베타|기능|디자인|패키지|서비스 개선/,
      title: '제품 사용 의견 조사', purpose: '제품 개선', pii: false,
      build: function () {
        return [
          Q('single', '얼마나 자주 사용하시나요?', { options: ['거의 매일', '주 2~3회', '가끔', '처음 써 봄'] }),
          Q('multi', '자주 쓰는 기능을 골라 주세요', { required: false, options: ['검색', '알림', '기록 보기', '공유'] }),
          Q('scale', '전반적으로 얼마나 만족하시나요?'),
          Q('long', '불편했던 점을 적어 주세요', { required: false })
        ];
      },
      more: [Q('single', '주변에 추천하실 건가요?', { options: ['추천하겠다', '잘 모르겠다', '추천하지 않겠다'] })] },
    { key: 'demand', label: '수요·의향 조사', re: /수요|의향|프로그램|동아리|희망|투표|선호/,
      title: '프로그램 수요 조사', purpose: '프로그램 기획', pii: false,
      build: function () {
        return [
          Q('multi', '관심 있는 분야를 모두 골라 주세요', { options: ['생활 체육', '공예·만들기', '독서·글쓰기', '음악', '디지털 배우기'] }),
          Q('single', '참여하기 좋은 시간대는 언제인가요?', { options: ['평일 오전', '평일 저녁', '주말 오전', '주말 오후'] }),
          Q('scale', '프로그램이 열리면 참여하실 의향이 있나요?'),
          Q('long', '새로 생겼으면 하는 프로그램이 있나요?', { required: false })
        ];
      },
      more: [Q('single', '연령대를 골라 주세요', { required: false, options: ['20대 이하', '30대', '40대', '50대', '60대 이상'] })] },
    { key: 'satisfaction', label: '만족도 조사', re: /만족|후기|리뷰|평가|의견|고객/,
      title: '이용 만족도 조사', purpose: '서비스 품질 개선을 위한 통계 분석', pii: false,
      build: function () {
        return [
          Q('scale', '전반적으로 얼마나 만족하셨나요?'),
          Q('multi', '특히 좋았던 점을 모두 골라 주세요', { required: false, options: ['응대 속도', '친절한 안내', '이용 편의성', '가격'] }),
          Q('single', '다시 이용할 의향이 있으신가요?', { options: ['꼭 다시 이용하겠다', '아마 이용하겠다', '잘 모르겠다', '이용하지 않겠다'] }),
          Q('long', '개선되었으면 하는 점을 자유롭게 적어 주세요', { required: false })
        ];
      },
      more: [Q('single', '어떤 경로로 이용하셨나요?', { options: ['방문', '전화', '앱·웹'] })] }
  ];
  var GENERAL = { key: 'general', label: '일반 설문', re: /.^/, title: '의견 조사', purpose: '의견 수렴 및 통계 분석', pii: false,
    build: function () {
      return [
        Q('scale', '전반적으로 얼마나 만족하시나요?'),
        Q('single', '가장 중요하게 생각하는 것은 무엇인가요?', { options: ['편리함', '가격', '품질', '신뢰'] }),
        Q('long', '자유롭게 의견을 남겨 주세요', { required: false })
      ];
    }, more: [] };

  function hasBatchim(ch) { var c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c <= 11171 && c % 28 !== 0; }
  function stripParticles(s) {
    return s.replace(/([가-힣])(을|를)(?=\s|$)/g, function (m, a, p) {
      if (p === '를' && !hasBatchim(a)) return a;
      if (p === '을' && hasBatchim(a)) return a;
      return m;
    });
  }

  function makeTitle(sentence, topic) {
    var chunk = sentence.split(/[,.\n]|받고|받아|하고|싶어|해\s?줘|해줘|물어|만들어|부탁/)[0] || '';
    chunk = chunk
      .replace(/다음\s*주|이번\s*주|다음\s*달|이번\s*달|내일|오늘|연말까지|\d+\s*(일|주|개월)\s*(동안|간)?|한\s*달\s*(동안|간)?|익명으로|간단하게|간단히|[가-힣]요일/g, ' ')
      .replace(/\s+/g, ' ').trim();
    chunk = stripParticles(chunk).replace(/\s*(에 대한|관련|대해)\s*$/, '').trim();
    if (chunk.length >= 4 && chunk.length <= 28) {
      return /(조사|신청|설문|후기|평가|모집|투표)$/.test(chunk) ? chunk : chunk + ' 설문';
    }
    return topic.title;
  }

  function nextMonday(today) { var d = dow(today); return addDays(today, ((8 - d) % 7) || 7); }

  function draft(sentence, today, settings) {
    var s = (sentence || '').trim();
    var reasons = [];
    var topic = TOPICS.filter(function (t) { return t.re.test(s); })[0] || GENERAL;
    var questions = topic.build();
    var anonymous = /익명/.test(s) || (!!topic.anon && !/이름|연락/.test(s));
    var prize = /경품|추첨|기프티콘|상품권|사은품/.test(s);
    var wantsContact = /연락처|연락|회신|문자|전화/.test(s) && !/익명/.test(s);

    reasons.push({ k: '질문', t: '‘' + topic.label + '’ 성격의 문장으로 보고 질문 ' + questions.length + '개를 만들었어요.' });

    if (anonymous) {
      var before = questions.length;
      questions = questions.filter(function (q) { return !q.pii; });
      reasons.push({ k: '개인정보', t: '‘익명’으로 요청하셔서 이름·연락처처럼 누군지 알 수 있는 질문은 넣지 않았어요' + (before !== questions.length ? ' (' + (before - questions.length) + '개 제외).' : '.') });
    } else {
      if ((prize || wantsContact) && !questions.some(function (q) { return q.pii; })) {
        questions.push(Q('text', prize ? '경품 받을 연락처' : '연락받을 연락처', { pii: true }));
      }
      if (questions.some(function (q) { return q.pii; })) {
        reasons.push({ k: '개인정보', t: '개인정보(' + questions.filter(function (q) { return q.pii; }).map(function (q) { return q.title.replace(/\s*\(.*\)/, ''); }).join('·') + ')를 묻기 때문에 수집·이용 동의서를 붙이고, 해당 질문에 ‘개인정보’ 표시를 했어요.' });
      }
    }

    // 응답 기간
    var start = today, startWhy = '오늘부터';
    if (/다음\s*달/.test(s)) { var p = today.split('-'); start = addMonths(p[0] + '-' + p[1] + '-01', 1); startWhy = '‘다음 달’이라고 쓰셔서 다음 달 1일부터'; }
    else if (/다음\s*주/.test(s)) { start = nextMonday(today); startWhy = '‘다음 주’라고 쓰셔서 다음 주 월요일부터'; }
    else if (/내일/.test(s)) { start = addDays(today, 1); startWhy = '‘내일’부터'; }
    var days = 7, daysWhy = '기간을 따로 적지 않으셔서 기본 7일';
    var m;
    if ((m = s.match(/(\d+)\s*일\s*(동안|간)/))) { days = +m[1]; daysWhy = m[0].trim(); }
    else if ((m = s.match(/(\d+)\s*주\s*(일)?\s*(동안|간)?/))) { days = +m[1] * 7; daysWhy = m[1] + '주'; }
    else if (/일주일|한\s*주/.test(s)) { days = 7; daysWhy = '일주일'; }
    else if (/한\s*달|1\s*개월/.test(s)) { days = 30; daysWhy = '한 달'; }
    var end = addDays(start, Math.max(1, days) - 1);
    if (/연말까지/.test(s)) { end = today.slice(0, 4) + '-12-31'; daysWhy = '‘연말까지’'; }
    if ((m = s.match(/(\d{1,2})\s*일\s*까지/))) {
      var cand = today.slice(0, 8) + String(+m[1]).padStart(2, '0');
      if (cand < today) cand = addMonths(cand, 1);
      end = cand; daysWhy = '‘' + m[0].trim() + '’';
    }
    reasons.push({ k: '응답 기간', t: md(start) + ' ~ ' + md(end) + ' — ' + startWhy + ' ' + daysWhy + '로 잡았어요.' });

    // 삭제일
    var hasPii = questions.some(function (q) { return q.pii; });
    var base = hasPii ? settings.retentionPii : settings.retentionAnon;
    var deleteAt = addDays(end, base);
    var delWhy = '기본 보관 기간 설정(' + (hasPii ? '개인정보 포함 ' : '익명 ') + base + '일)에 따라 마감 ' + base + '일 뒤로';
    if (/삭제|지워|지우|파기|없애/.test(s)) {
      if ((m = s.match(/(\d+)\s*(일|개월|달)\s*(뒤|후|이\s*지나)/))) {
        deleteAt = m[2] === '일' ? addDays(end, +m[1]) : addMonths(end, +m[1]);
        delWhy = '문장에 적힌 대로 마감 ' + m[1] + (m[2] === '일' ? '일' : '개월') + ' 뒤로';
      } else if (/한\s*달\s*(뒤|후)/.test(s)) { deleteAt = addMonths(end, 1); delWhy = '문장에 적힌 대로 마감 한 달 뒤로'; }
      else if (/끝나(면|고)\s*(바로|곧바로)|마감\s*(되면|후)\s*바로/.test(s)) { deleteAt = addDays(end, 1); delWhy = '‘끝나면 바로’라고 쓰셔서 마감 다음 날로'; }
    }
    reasons.push({ k: '삭제일', t: md(deleteAt) + ' — ' + delWhy + ' 정했어요. 이날 응답이 자동으로 지워져요.' });

    var purpose = topic.purpose;
    if (prize) purpose += ', 경품 추첨 및 발송';
    else if (hasPii && topic.key !== 'event') purpose += ', 결과 안내 연락';

    var title = makeTitle(s, topic);
    var desc = (anonymous ? '이 설문은 익명으로 진행되며, 누가 답했는지 기록하지 않습니다. ' : '') +
      '응답 기간은 ' + md(start) + '부터 ' + md(end) + '까지이며, 응답은 ' + md(deleteAt) + '에 자동으로 삭제됩니다.';

    return {
      title: title, desc: desc, anonymous: anonymous, start: start, end: end, deleteAt: deleteAt,
      questions: questions,
      consent: { purpose: purpose, extra: hasPii ? '수집한 정보는 위 목적 외에는 쓰지 않으며, 외부에 제공하지 않습니다.' : '' },
      reasons: reasons, topic: topic.key
    };
  }

  // 편집 중 'AI 질문 추천' — 이미 있는 제목은 피한다
  function suggest(form) {
    var topic = TOPICS.filter(function (t) { return t.re.test((form.prompt || '') + ' ' + form.title); })[0] || GENERAL;
    var pool = topic.more.concat(TOPICS.reduce(function (a, t) { return t === topic ? a : a.concat(t.more); }, []));
    var have = form.questions.map(function (q) { return q.title; });
    var pick = pool.filter(function (q) { return have.indexOf(q.title) < 0; })[0];
    if (!pick) return null;
    var c = JSON.parse(JSON.stringify(pick)); c.id = uid(); return c;
  }

  // ── 참여자용: 개인정보 감지·가리기, 문장 다듬기, 시작 문장 ──
  var PII = [
    { k: '주민등록번호', re: /\d{6}\s?-\s?[1-4]\d{6}/g, mask: function () { return '******-*******'; } },
    { k: '휴대폰 번호', re: /01[016789][-\s.]?\d{3,4}[-\s.]?\d{4}/g, mask: function (m) { var d = m.replace(/\D/g, ''); return d.slice(0, 3) + '-****-' + d.slice(-4); } },
    { k: '이메일', re: /[\w.+-]+@[\w-]+(\.[\w-]+)+/g, mask: function (m) { return m[0] + '***@***'; } }
  ];
  function detectPII(t) {
    var found = [];
    PII.forEach(function (p) { p.re.lastIndex = 0; if (p.re.test(t || '')) found.push(p.k); });
    return found;
  }
  function maskPII(t) {
    var s = t || '';
    PII.forEach(function (p) { s = s.replace(p.re, p.mask); });
    return s;
  }
  function tidy(t) {
    var s = (t || '').replace(/\s+/g, ' ').trim();
    s = s.replace(/(ㅋ|ㅎ|ㅠ|ㅜ|ㄷ){2,}/g, '').replace(/([!?.])\1+/g, '$1').replace(/~+/g, '');
    var rep = [
      [/별로였음/g, '아쉬웠습니다'], [/별로임/g, '아쉬웠습니다'], [/좋았음/g, '좋았습니다'], [/좋겠음/g, '좋겠습니다'],
      [/했음/g, '했습니다'], [/였음/g, '였습니다'], [/있음/g, '있습니다'], [/없음/g, '없습니다'], [/같음/g, '같습니다'],
      [/좋음/g, '좋습니다'], [/(함)(?=[\s.,!?]|$)/g, '합니다'], [/(^|\s)넘\s/g, '$1너무 '], [/개좋/g, '아주 좋'], [/짱/g, '아주 좋았습니다'],
      [/암튼/g, '아무튼'], [/근데/g, '그런데'], [/걍/g, '그냥'], [/글구/g, '그리고']
    ];
    rep.forEach(function (r) { s = s.replace(r[0], r[1]); });
    s = s.replace(/(습니다|어요|해요|세요)\s+(?=[가-힣])/g, '$1. '); // 문장이 이어 붙은 곳에 마침표
    s = maskPII(s).replace(/\s+([.,!?])/g, '$1').trim();
    if (s && !/[.!?…]$/.test(s)) s += '.';
    return s;
  }
  function starters(title) {
    if (/개선|아쉬|불편|바꾸/.test(title)) return ['가장 아쉬웠던 점은 …입니다.', '…할 때 조금 불편했어요.', '…이 개선되면 더 자주 이용할 것 같아요.'];
    if (/좋았|도움/.test(title)) return ['가장 도움이 된 건 …였어요.', '…이 특히 좋았습니다.', '덕분에 …을 할 수 있게 됐어요.'];
    if (/바라|희망|생겼으면|원하/.test(title)) return ['…이 있으면 좋겠습니다.', '…시간대에 열리면 참여하기 쉬울 것 같아요.', '작년보다 …했으면 합니다.'];
    if (/질문|묻고|문의|궁금/.test(title)) return ['…도 다뤄 주시나요?', '…을 미리 준비해야 하나요?', '…이 가능한지 궁금합니다.'];
    if (/맛|향/.test(title)) return ['맛은 …했고, 향은 …했어요.', '단맛이 조금 더 …했으면 좋겠어요.', '…과 함께 먹으면 잘 어울릴 것 같아요.'];
    if (/이유/.test(title)) return ['평소 …을 자주 써서 참여하고 싶어요.', '…에 관심이 많아서 지원합니다.', '써 보고 …한 의견을 드리고 싶어요.'];
    return ['좋았던 점은 …입니다.', '아쉬웠던 점은 …입니다.', '다음에는 …했으면 좋겠어요.'];
  }

  window.AI = { draft: draft, suggest: suggest, detectPII: detectPII, maskPII: maskPII, tidy: tidy, starters: starters, uid: uid };
})();
