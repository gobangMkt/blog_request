// 검수 화면 전용: 구간마다 "어느 레퍼런스의 무엇을 가져왔고, 우리 재료로 무엇을 바꿨나"를 붙인다.
// 실제 페이지(index.html)는 이 파일을 읽지 않는다. 캡처(webp)는 레포에 올리지 않는다(.gitignore).
// 캡처 원본 C:\Users\vltwn\AppData\Local\claude-refs\detail-page\12.02\L\ (12.02, 데스크톱 1280)
(function () {
  const SRC = {
    'u-villy-hero': 'U사장님 빌리투어 · 히어로',
    'u-villy-for': 'U사장님 빌리투어 · 이런 사장님에게',
    'u-villy-point': 'U사장님 빌리투어 · 강점 1~4',
    'u-care-worry': 'U사장님 케어 플러스 · 고민 말풍선',
    'u-care-close': 'U사장님 케어 플러스 · 마무리',
    'u-period-price': 'U사장님 기간 광고 · 가격 카드',
    'u-period-table': 'U사장님 기간 광고 · 상품 상세 비교',
    'u-period-faq': 'U사장님 기간 광고 · 자주 묻는 질문',
    'tp-review-hero': '토스플레이스 리뷰 모으기 · 히어로',
    'tp-review-result': '토스플레이스 리뷰 모으기 · 결과 카드',
    'tp-review-why': '토스플레이스 리뷰 모으기 · 판 안 폰',
    'tp-review-close': '토스플레이스 리뷰 모으기 · 조건 판',
    'dg-smb-hero': '당근 광고 간편모드 · 히어로',
    'dg-smb-why': '당근 광고 간편모드 · 왜 필요할까요',
    'dg-smb-steps': '당근 광고 간편모드 · 단계 3컷',
    'dg-smb-cases': '당근 광고 간편모드 · 사례 마퀴',
    'dg-about-sol': '당근 광고란 · 솔루션 판 3',
    'dg-about-cases': '당근 광고란 · 성공 사례',
  };
  const REFS = {
    'b-hero': {
      refs: ['u-villy-hero', 'tp-review-hero', 'dg-smb-hero'],
      took: 'U사장님 옅은 판 + 가운데 제목 + 알약 버튼 + 기울어진 배지, 토스·당근의 "쓰는 장면 사진 + 폰" 한 장면',
      ours: '사람 사진이 없어서 지점 사진 + 실제 검색 화면 폰 + 떠 있는 카드로 "지점 사진 → 검색 첫 글"을 한 장면에. 폰 폭은 U villy처럼 물건 둘(기울인 사진 1장 + 폰)과 배지 1개만. 제목은 토스·당근처럼 명사로 끝냄("~보이는 내 지점 소개 글")',
    },
    'b-proof': {
      refs: ['tp-review-result', 'dg-about-cases', 'dg-smb-cases'],
      took: '토스 "한 달 만에 300개" 결과 먼저 + 흰 카드(말 한 줄 + 이름 + 회색 근거 + 화면 조각), 당근 성공 사례·사례 마퀴',
      ours: '우회: 사장님 후기·성과 숫자가 없어서 후기 카드 자리에 "검색어 → 몇 번째 글 + 지점명" 결과 카드를 넣고, 인용 대신 실제 검색 캡처 조각을 붙임. 마퀴엔 나머지 동네 6곳(누르면 원본 화면)',
    },
    'b-worry': {
      refs: ['u-care-worry', 'dg-smb-why'],
      took: 'U사장님 케어 플러스 고민 말풍선(좌우 번갈아) + 당근 "왜 필요할까요" 세 칸과 칸 사이 짧은 선',
      ours: '사장님 고민 3개 → 답 3칸(최적화 2+ 블로그 · 준비 없음 · 한 번 결제). 당근 3D 그림 자리에 우리 재료로 만든 작은 그림(지수 카드 · 사진 → 글 · 영수증)',
    },
    'b-how': {
      refs: ['dg-smb-steps'],
      took: '당근 단계 3컷: 숫자 원 + 동사 제목 + 판 + 판 위 떠 있는 흰 카드, 그림은 판 바닥에서 잘림',
      ours: '주문 카드(실제 가격·키워드 칩) / 실제 발행 글 폰 / 실제 검색 캡처 조각을 각 판에',
    },
    'b-types': {
      refs: ['u-villy-point', 'tp-review-why'],
      took: 'U사장님 "강점N" 색 라벨 + 굵은 제목 + 불릿, 토스 판 안 폰이 바닥에서 잘리는 장면',
      ours: 'A타입 설명형 · B타입 후기형(신청폼과 같은 이름) 실제 발행 글 2편을 판 안 폰으로',
    },
    price: {
      refs: ['u-period-price', 'u-period-table'],
      took: 'U사장님 기간 광고의 등급색 카드(베이직 청록 · 프라임 보라) + 배지 + 취소선 할인 + 색 버튼, 상품 상세 비교표(묶음 줄 · 색 체크 · 아래 색 버튼), ※ 유의사항',
      ours: '일반형 = 청록, 고급형 = 보라(골드 대신 U사장님 등급색). 순서는 U period(카드 → 표)와 반대로 비교표 → 카드: 등급 차이가 가격이 아니라 기능이라 차이를 먼저 보여 줌',
    },
    faq: {
      refs: ['u-period-faq'],
      took: 'U사장님 기간 광고 아래쪽 "자주 묻는 질문" 접기 목록(Q. 줄 + 꺾쇠)',
      ours: '결제 전 확인 사항은 가격 아래 ※ 줄로 옮기고 질문만 남김',
    },
    close: {
      refs: ['u-care-close', 'tp-review-close'],
      took: 'U사장님 케어 플러스 마무리: 옅은 판 왼쪽 제목 + 버튼, 오른쪽 폰 실물',
      ours: '토스식 검정 띠 대신 U사장님 판으로 끝냄. 제목은 당근 마무리처럼 권하는 말("올려 보세요"), 가격은 버튼 아래 회색 줄',
    },
    'v-hero': {
      refs: ['u-villy-hero'],
      took: 'U사장님 빌리투어 히어로 그대로: 옅은 네이비 판 + 가운데 제목 + 영상 카드 + 기울어진 배지',
      ours: '정지 썸네일 대신 실제 견본 영상이 판 안에서 돌아감',
    },
    'v-fit': {
      refs: ['u-villy-for'],
      took: 'U사장님 빌리투어 "이런 사장님에게" 2x2 흰 카드 + 아이콘',
      ours: '지점 상황 4개로',
    },
    'v-ways': {
      refs: ['u-villy-point'],
      took: 'U사장님 빌리투어 강점 라벨 + 불릿 + 실제 지점 사진 카드(사진 위 흰 라벨)',
      ours: '방법 2개마다 견본 영상 + 실제 지점 장면 2장',
    },
    'v-extras': {
      refs: ['dg-about-sol'],
      took: '당근 광고란 솔루션 판 3(옅은 판 + 가운데 그림 + 판 아래 제목·한 줄)',
      ours: '고급형만 받는 3가지(유튜브 영구 게시 · 영상 마크 · 시그니처)',
    },
  };

  const esc = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function box(key) {
    const r = REFS[key];
    const thumbs = r.refs.map((k) => `<button type="button" class="rr-th" data-rr="${k}"><img src="review-refs/${k}.webp" alt="" loading="lazy"><span>${esc(SRC[k])}</span></button>`).join('');
    return `<aside class="rr" aria-label="참고한 레퍼런스"><div class="rr-in"><p class="rr-h">참고한 레퍼런스</p>`
      + `<div class="rr-ths">${thumbs}</div><dl><div><dt>가져온 것</dt><dd>${esc(r.took)}</dd></div>`
      + `<div><dt>우리 재료로</dt><dd>${esc(r.ours)}</dd></div></dl></div></aside>`;
  }

  function mount() {
    document.querySelectorAll('[data-ref]').forEach((sec) => {
      const key = sec.dataset.ref;
      if (!REFS[key] || sec.previousElementSibling && sec.previousElementSibling.classList.contains('rr')) return;
      sec.insertAdjacentHTML('beforebegin', box(key));
    });
  }

  // 썸네일 누르면 크게
  document.addEventListener('click', (e) => {
    const th = e.target.closest('.rr-th');
    const lb = document.getElementById('rr-lb');
    if (th) {
      lb.querySelector('img').src = `review-refs/${th.dataset.rr}.webp`;
      lb.querySelector('p').textContent = SRC[th.dataset.rr];
      lb.hidden = false;
      return;
    }
    if (e.target.closest('#rr-lb')) lb.hidden = true;
  });

  window.ReviewRefs = { mount };
})();
