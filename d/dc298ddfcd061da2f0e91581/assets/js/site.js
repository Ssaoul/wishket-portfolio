/* 자동 생성 데모 공용 스크립트 — 전역은 DEMO 하나만 만든다(이름 충돌 방지) */
var DEMO = (function(){
  var D = {"brand":"초대온","brandSub":"One Invitation, Two Guest Routes","nav":[["index.html","개요"],["catalog.html","초청장 페이지(내빈용)"],["gallery.html","초청장 페이지(외빈용)"],["about.html","셔틀버스 안내 페이지"]],"cats":["초청장","셔틀버스 안내","주차 안내","관리자 편집"],"caseCats":["유형 1","유형 2","유형 3"],"items":[{"name":"초청장 · 내빈용 (INV-IN)","cat":"초청장","desc":"키 비주얼, 행사 일시, 장소, 인사말은 공통입니다. 하단 버튼은 '셔틀버스 안내 보기'로 셔틀 페이지에 연결됩니다.","id":"I0","img":"assets/img/item-0.svg","pub":1},{"name":"초청장 · 외빈용 (INV-EX)","cat":"초청장","desc":"내빈용과 화면이 같고, 하단 버튼만 '주차 안내 보기'로 주차 페이지에 연결됩니다. 같은 템플릿에서 버전 값만 다르게 줍니다.","id":"I1","img":"assets/img/item-1.svg","pub":1},{"name":"셔틀 노선 A · 본사 출발","cat":"셔틀버스 안내","desc":"탑승 위치 약도, 출발 시각 3회차(09:10 / 09:30 / 09:50), 차량 번호 표기 칸, 소요 시간 안내가 들어갑니다.","id":"I2","img":"assets/img/item-2.svg","pub":1},{"name":"셔틀 노선 B · 역 환승 출발","cat":"셔틀버스 안내","desc":"역 출구 번호, 집결 위치 사진 자리, 마지막 회차 이후 대체 이동 경로 안내가 들어갑니다.","id":"I3","img":"assets/img/item-3.svg","pub":1},{"name":"제1주차장 · 행사장 지하","cat":"주차 안내","desc":"진입로 안내, 주차 등록 절차, 엘리베이터에서 행사장까지 가는 동선을 보여 줍니다.","id":"I4","img":"assets/img/item-4.svg","pub":1},{"name":"제2주차장 · 인근 임시 주차","cat":"주차 안내","desc":"제1주차장이 차면 안내하는 대체 주차장입니다. 도보 동선과 소요 시간을 적습니다.","id":"I5","img":"assets/img/item-5.svg","pub":1},{"name":"행사 기본 정보 편집","cat":"관리자 편집","desc":"일시, 장소, 인사말, 키 비주얼 교체 범위입니다. 한 번 고치면 초청장 두 버전에 함께 반영됩니다.","id":"I6","img":"assets/img/item-6.svg","pub":1},{"name":"셔틀 시간표 · 주차 공지 편집","cat":"관리자 편집","desc":"회차 추가와 삭제, 시각 변경, 만차 공지 문구를 담당자가 코드 수정 없이 바꿀 수 있는 범위입니다.","id":"I7","img":"assets/img/item-7.svg","pub":1}],"cases":[{"title":"내빈 초청장 → 셔틀 안내 정상 연결","type":"정상","desc":"INV-IN 링크로 들어온 내빈이 '셔틀버스 안내 보기'를 눌러 노선 A 시간표를 확인하는 흐름입니다.","id":"C0","img":"assets/img/case-0.svg","pub":1},{"title":"외빈 초청장 → 주차 안내 정상 연결","type":"정상","desc":"INV-EX 링크로 들어온 외빈이 '주차 안내 보기'를 눌러 제1주차장 진입로와 등록 절차를 확인하는 흐름입니다.","id":"C1","img":"assets/img/case-1.svg","pub":1},{"title":"외빈에게 내빈용 링크가 발송된 경우","type":"예외","desc":"발송 명단에 오류가 있었던 상황입니다. 셔틀 안내 하단에 '자차로 오시는 분은 주차 안내'라는 보조 링크를 두어 막다른 길이 되지 않게 했습니다.","id":"C2","img":"assets/img/case-2.svg","pub":1},{"title":"제1주차장 만차 공지","type":"예외","desc":"당일 담당자가 만차 공지를 켜면 주차 안내 상단에 배너가 뜨고, 제2주차장 도보 동선이 먼저 보이도록 순서가 바뀝니다.","id":"C3","img":"assets/img/case-3.svg","pub":1},{"title":"셔틀 2회차 출발 시각 변경","type":"예외","desc":"초청장을 발송한 뒤에 시간표가 바뀐 경우입니다. 링크는 그대로 두고 페이지 내용만 바꾸며, '변경됨' 표시와 수정 시각을 보여 줍니다.","id":"C4","img":"assets/img/case-4.svg","pub":1},{"title":"키 비주얼 시안 미수신 상태 검수","type":"실패","desc":"제공 예정인 시안이 도착하기 전입니다. 비주얼 자리에 비율이 고정된 빈 틀을 두고 '시안 대기'로 표시해, 레이아웃 검수는 먼저 진행할 수 있게 했습니다.","id":"C5","img":"assets/img/case-5.svg","pub":1}],"labels":{"catalog":"제품·서비스","gallery":"시공·구축 사례","item":"제품","case":"사례"},"projectId":"159548"};
  function chrome(active){
    // ⚠️ 메뉴는 **실제 만들어진 페이지**를 따라간다. 예전엔 브로슈어 5페이지가 하드코딩돼
    //    있어서, integration 시안인데 메뉴가 "제품·서비스 / 시공·구축 사례 / 회사 소개" 였고
    //    그 링크들이 전부 404 로 갔다(2026-08-21 사용자 지적: "데모가 엉망이다").
    var nav = [["index.html","개요"],["catalog.html","초청장 페이지(내빈용)"],["gallery.html","초청장 페이지(외빈용)"],["about.html","셔틀버스 안내 페이지"]];
    var links = nav.map(function(n){
      var on = n[0].indexOf(active)===0 || (active==='index'&&n[0]==='index.html');
      return '<a href="'+n[0]+'"'+(n[0].slice(0,-5)===active?' class="on"':'')+'>'+n[1]+'</a>';
    }).join('');
    document.body.insertAdjacentHTML('afterbegin',
      '<div class="demobar">이 사이트는 <b>제안용 데모</b>입니다 — 브랜드·이미지·수치·사례는 모두 <b>합성</b>이며 실제 정보가 아닙니다. 문의 전송·결제 등은 화면 동작만 재현합니다.</div>'
      + '<header class="hdr"><div class="hdr-in">'
      + '<a class="brand" href="index.html"><span class="swz"><i style="background:var(--brand)"></i><i style="background:var(--accent)"></i><i style="background:var(--brand-2)"></i></span>'
      + D.brand+' <small>'+D.brandSub+'</small></a>'
      + '<nav class="nav">'+links+'</nav>'
      + '<button class="cta" onclick="location.href=\'about.html#contact\'">문의하기</button>'
      + '</div></header>');
  }
  function footer(){
    document.body.insertAdjacentHTML('beforeend',
      '<footer class="foot"><div class="wrap"><div class="cols"><div><div class="brand2">'+D.brand+'</div>'
      + '<div style="margin-top:8px;max-width:34ch">'+D.brandSub+'</div></div>'
      + '<div><b style="color:#fff">메뉴</b><div style="margin-top:8px">'
      + D.nav.slice(1).map(function(n){ return '<a href="'+n[0]+'">'+n[1]+'</a>' }).join(' · ')
      + '</div></div></div>'
      + '<div class="fine">제안용 데모 사이트 · 가상 브랜드 · 실제 회사·제품·사례가 아닙니다.'+(D.projectId?' (발주 #'+D.projectId+' 제안)':'')+'</div>'
      + '</div></footer><div class="toast-host" id="demoToast"></div>');
  }
  function toast(msg){
    var h=document.getElementById('demoToast'); if(!h) return;
    var d=document.createElement('div'); d.className='toast'; d.textContent=msg; h.appendChild(d);
    setTimeout(function(){ d.remove(); }, 2400);
  }
  function esc(s){ return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  return { D:D, chrome:chrome, footer:footer, toast:toast, esc:esc };
})();
