// 결제 흐름 예시(checkout.html)의 상품·단계·문구. 화면은 js/checkout-screen.js, 설명 틀은 js/checkout-guide.js가 그린다.
// sys의 k: now = 지금 U사장님에 있음, must = 단독구매에 새로 필요, nice = 있으면 손일이 줄어듦. only = 그 상품에서만 보임
(function () {
  const items = {
    blog_basic: { name: '블로그 일반형', desc: '일반 포스팅 1건', price: 70000 },
    blog_premium: { name: '블로그 고급형', desc: '검색 키워드 지정 가능한 스페셜 포스팅 1건', price: 150000, origin: 200000, rate: 25 },
    billy_basic: { name: '투어 영상 일반형', desc: '등록된 사진으로 만드는 투어 영상', price: 200000 },
    billy_premium: { name: '투어 영상 고급형', desc: '전문팀이 방문 촬영하는 투어 영상', price: 400000, origin: 450000, rate: 11 },
  };

  // r: ads = 광고를 사면서 같이(지금 판매 중), add = 부가상품만(새로 필요)
  const build = (r) => {
  const ads = r === 'ads';
  const start = {
    id: 'start', name: '상품관리', screen: 'start',
    lane: { owner: ads ? '광고상품 구매 누르기' : '부가상품 구매 누르기', sys: ads ? '상품관리' : '상품관리에 부가상품 탭', team: '' },
    owner: ads ? ['상품관리에서 광고상품 구매를 누름'] : ['상품관리의 부가상품 탭에서 부가상품 구매를 누름', '부가상품 페이지가 열림'],
    sys: ads
      ? [{ k: 'now', t: '상품관리의 광고상품 탭과 광고상품 구매 버튼' }]
      : [{ k: 'must', t: '상품관리에 부가상품 탭 추가', d: '지금은 광고상품·임대관리상품 탭만 있음. 산 부가상품과 진행 상태도 여기서 봄' }],
    team: [],
  };
  // 부가상품 페이지(index.html)가 U사장님 안에 들어간 모습. 주문은 여기서 시작된다
  const page = {
    id: 'page', name: '부가상품 페이지', screen: 'page',
    lane: { owner: '상품 비교하고 구매하기 누르기', sys: '페이지 넣고 구매하기 연결', team: '' },
    owner: ['블로그·투어 영상 탭에서 일반형과 고급형을 비교', '살 상품의 구매하기를 누름'],
    sys: [
      { k: 'must', t: '부가상품 페이지를 U사장님 안에 넣기', d: '화면은 다 만들어져 있음' },
      { k: 'must', t: '구매하기를 누르면 그 상품이 선택된 구매 화면 열기' },
    ],
    team: [],
  };
  const buy = ads ? {
    id: 'pay', name: '구매 화면', screen: 'pay',
    views: [{ s: 'pay', t: '구매 화면' }, { s: 'page', t: '자세히보기' }],
    lane: { owner: '광고상품 고르고 부가상품 체크', sys: '구매 화면의 부가상품 칸', team: '' },
    owner: ['지점, 광고상품, 이용기간을 고름', '그 아래 부가상품 칸에서 원하는 상품을 체크(안 골라도 됨)', '궁금하면 자세히보기로 부가상품 페이지를 보고, 구매하기를 누르면 체크된 채로 돌아옴', '광고와 부가상품을 한 번에 결제'],
    sys: [
      { k: 'now', t: '부가상품 칸, 주문내용의 부가상품 줄, 합산 결제금액', d: '블로그 일반형·고급형과 빌리투어 3개를 고를 수 있음' },
      { k: 'must', only: ['billy_basic', 'billy_premium'], t: '투어 영상을 일반형·고급형 2개로 등록', d: '지금은 빌리투어 40만원 1개만 있음' },
      { k: 'nice', t: '부가상품 칸의 자세히보기를 새 부가상품 페이지로 연결', d: '지금은 작은 설명 창이 열림' },
    ],
    team: [],
  } : {
    id: 'pay', name: '구매 화면', screen: 'pay',
    lane: { owner: '지점·결제수단 고르고 결제하기', sys: '구매 화면 열기', team: '' },
    owner: ['누른 상품이 이미 선택돼 있음', '지점과 결제수단을 고르고 결제하기를 누름'],
    sys: [
      { k: 'now', t: '지점 선택, 부가상품 선택, 결제수단, 주문내용, 최종 결제금액' },
      { k: 'must', t: '광고상품 없이 부가상품만 사는 구매 화면', d: '지금은 광고상품과 이용기간을 골라야만 결제할 수 있음' },
      { k: 'must', t: '광고 이용 중인 지점도 고를 수 있게', d: '지금은 구독제 광고를 쓰는 지점과 시작을 기다리는 광고가 있는 지점은 막혀 있음' },
      { k: 'must', only: ['billy_basic', 'billy_premium'], t: '투어 영상을 일반형·고급형 2개로 등록', d: '지금은 빌리투어 40만원 1개만 있음' },
    ],
    team: [],
  };
  const pay = {
    id: 'pg', name: '결제', screen: 'toss',
    lane: { owner: '카드 결제 또는 입금', sys: '토스 결제창 → 결과 받기', team: '' },
    views: [{ s: 'toss', t: '카드결제' }, { s: 'deposit', t: '통장입금' }, { s: 'wait', t: '입금 대기' }, { s: 'fail', t: '결제 실패' }],
    owner: ['카드결제: 토스 결제창에서 결제', '통장입금: 안내 창의 계좌로 이틀 뒤 23:59까지 입금. 그동안 상품관리에 입금 대기로 표시되고, 입금이 확인돼야 구매 완료', '결제 실패: 사유를 보고 구매 화면에서 다시 결제'],
    sys: [
      { k: 'now', t: '토스페이먼츠 결제창, 입금 안내 창, 입금 대기 표시, 결제 오류 창' },
      ...(ads ? [] : [
      { k: 'must', t: '부가상품만 담긴 주문 만들기', d: '지금 결제 요청은 광고상품 코드를 같이 보내야 함' },
      { k: 'must', t: '입금 안내 창에서 광고상품 줄과 "캠페인이 진행됩니다" 문구 빼기' },
      ]),
    ],
    team: [],
  };
  const done = (next, form) => ({
    id: 'done', name: '구매 완료', screen: 'done',
    views: [{ s: 'done', t: '완료 창' }, { s: 'mine', t: '상품관리' }],
    lane: { owner: form ? '완료 창 → 신청서' : '완료 창 → 상품관리', sys: '완료 창 + 상품관리 + 결제 알림', team: '' },
    owner: ['구매 완료 창에서 다음에 할 일을 확인', next],
    sys: ads ? [
      { k: 'now', t: '구매 완료 창의 부가상품 줄, [상품 결제완료] 알림' },
      { k: 'nice', t: '상품관리 광고 카드에 부가상품 줄과 부가상품 탭 넣기', d: '지금 카드에는 캠페인번호·상품·과금방식·이용기간만 있어 산 부가상품이 안 보임' },
      { k: 'nice', t: '완료 창에 부가상품별 다음 할 일 넣기' },
    ] : [
      { k: 'now', t: '구매 완료 창, [상품 결제완료] 알림' },
      { k: 'must', t: '완료 창에서 캠페인상태·캠페인번호·이용기간 빼고, 상품별 다음 할 일 넣기' },
      { k: 'must', t: '상품관리 부가상품 탭에 산 상품과 진행 상태 보여 주기' },
    ],
    team: [],
  });

  const alertOps = { who: '운영팀', t: '[상품 결제완료] 알림을 잔디 방에 올림', d: '지점 이름·지점 번호·결제일시가 들어 있음' };
  const sheetOps = (d) => ({ who: '담당자', t: 'CS허브에서 [잔디 받기]를 누름', d });
  const autoAlert = { k: 'nice', t: '결제 알림이 담당 채널로 바로 오기', d: '지금은 사람이 잔디 방에 옮김' };
  const contact = (why) => ({ k: 'nice', t: '결제 알림에 사장님 휴대폰 번호와 지점 링크 넣기', d: why });

  const steps = {
    blog_basic: [
      start, ...(ads ? [] : [page]), buy, pay, done('더 할 일은 없음'),
      {
        id: 'reg', name: '주문 접수', screen: 'ops',
        lane: { owner: '', sys: '결제 알림', team: '신청 시트에 등록' },
        ops: [alertOps, sheetOps('신청 시트에 한 줄이 생김')],
        owner: [], sys: [autoAlert], team: ['결제 알림을 보고 신청 시트에 등록'],
      },
      {
        id: 'make', name: '글 작성', screen: 'ops',
        lane: { owner: '', sys: '', team: '글 쓰고 발행' },
        ops: [
          { who: 'CS허브', t: 'U사장님에 등록된 사진과 지점 정보를 가져옴' },
          { who: 'CS허브', t: '글을 써서 네이버에 임시저장', d: 'AI가 초안을 쓰고 정해 둔 글 틀에 맞춤' },
          { who: '담당자', t: '글을 확인하고 네이버에서 발행' },
          { who: '담당자', t: '작성완료를 누르고 글 주소를 기록' },
        ],
        owner: [], sys: [], team: ['등록된 사진·정보로 글을 쓰고 발행', '구매 후 약 1~2달 안에 발행'],
      },
      {
        id: 'live', name: '발행', screen: 'live',
        lane: { owner: '블로그에서 글 확인', sys: '', team: '' },
        owner: ['고방 공식 블로그에서 글을 봄', '따로 가는 알림톡은 없음'],
        sys: [{ k: 'nice', t: '구매 내역에 진행 상태와 결과물 주소 보여 주기', d: '지금은 사장님이 언제 올라갔는지 알 방법이 없음' }],
        team: [],
      },
    ],
    blog_premium: [
      start, ...(ads ? [] : [page]), buy, pay, done('완료 창에서 신청서 작성하기를 눌러 이어서 적음', true),
      {
        id: 'form', name: '신청서 작성', screen: 'form',
        lane: { owner: '키워드·지점 정보 적어 제출', sys: '완료 창에서 신청서 열기', team: '' },
        views: [{ s: 'form', t: '신청서' }, { s: 'formdone', t: '접수 완료' }, { s: 'alim', t: '나중에 적을 때' }],
        owner: ['결제 직후 그 자리에서 키워드 1~3개, 지점 정보, 글 스타일, 넣을 내용을 적음', '"나중에 작성하기"를 눌렀거나 통장입금이면 알림톡으로 온 신청서를 5일 안에 적음', '상품관리의 부가상품 카드에서도 신청서를 다시 열 수 있음'],
        sys: [
          { k: 'now', t: '신청서', d: '지금은 담당자가 보낸 알림톡으로만 열림' },
          { k: ads ? 'nice' : 'must', t: '구매 완료 창에서 신청서 바로 열기', d: '결제한 자리에서 정보를 받음' },
        ],
        team: [],
      },
      {
        id: 'reg', name: '주문 접수', screen: 'ops',
        lane: { owner: '', sys: '결제 알림', team: '안 적은 분께 알림톡' },
        ops: [
          alertOps, sheetOps('신청 시트에 한 줄이 생김'),
          { who: '담당자', t: '신청서를 안 적은 분의 휴대폰 번호와 지점 링크를 U사장님 관리 화면에서 찾음', d: '결제 알림에 번호가 없음. 지금은 결제한 모든 분을 이렇게 찾음', hand: true },
          { who: '담당자', t: '신청서 알림톡을 보냄' },
          { who: '담당자', t: '5일 안에 안 적으면 키워드를 정해 대신 작성' },
        ],
        owner: [],
        sys: [contact('담당자가 번호를 찾는 일이 없어지고 신청서 알림톡을 자동으로 보낼 수 있음'), autoAlert],
        team: ['신청서를 안 적은 분께만 알림톡 발송', '5일 안에 안 적으면 담당자가 키워드를 정해 대신 작성'],
      },
      {
        id: 'make', name: '글 작성', screen: 'ops',
        lane: { owner: '', sys: '', team: '글 쓰고 발행' },
        ops: [
          { who: 'CS허브', t: '신청서와 U사장님에 등록된 사진·지점 정보를 가져옴' },
          { who: 'CS허브', t: '글을 써서 검수하고 네이버에 임시저장', d: 'AI가 신청서의 키워드와 스타일에 맞춰 씀' },
          { who: '담당자', t: '글을 확인하고 네이버에서 발행', d: '신청서를 받은 뒤 영업일 7일 안' },
          { who: '담당자', t: '글 주소와 키워드를 넣고 완료 알림톡을 보냄' },
        ],
        owner: [], sys: [], team: ['신청서 내용으로 글을 쓰고 발행', '완료 알림톡 발송'],
      },
      {
        id: 'live', name: '발행', screen: 'alim2',
        lane: { owner: '알림톡으로 글 주소 받음', sys: '', team: '' },
        views: [{ s: 'alim2', t: '완료 알림톡' }, { s: 'live', t: '올라간 글' }],
        owner: ['완료 알림톡의 버튼으로 글을 봄'],
        sys: [{ k: 'nice', t: '구매 내역에 진행 상태와 결과물 주소 보여 주기' }],
        team: [],
      },
    ],
    billy_basic: [
      start, ...(ads ? [] : [page]), buy, pay, done('더 할 일은 없음'),
      {
        id: 'reg', name: '주문 접수', screen: 'ops',
        lane: { owner: '', sys: '결제 알림', team: '주문 시트에 등록' },
        ops: [alertOps, sheetOps('부가상품 주문 시트의 빌리투어 칸에 한 줄이 생김')],
        owner: [], sys: [{ k: 'must', t: '결제 알림에 일반형·고급형 구분 넣기', d: '두 상품은 만드는 방법이 다름' }, autoAlert],
        team: ['결제 알림을 보고 주문 시트에 등록'],
      },
      {
        id: 'make', name: '영상 제작', screen: 'ops',
        lane: { owner: '', sys: '', team: '사진으로 영상 제작' },
        ops: [
          { who: '영상 담당', t: 'U사장님에 등록된 지점 사진을 가져옴' },
          { who: '영상 담당', t: '사진으로 영상을 만듦', d: '자막과 배경음악이 들어가고 음성은 없음' },
          { who: '담당자', t: '빌리투어 유튜브에 올림' },
          { who: '담당자', t: 'U사장님의 빌리투어 칸에 영상 주소를 넣음', d: '고방 지점 페이지에 영상이 붙음' },
        ],
        owner: [], sys: [], team: ['등록된 사진으로 영상 제작', '유튜브와 고방 지점에 게시'],
      },
      {
        id: 'live', name: '게시', screen: 'live',
        lane: { owner: '유튜브·고방에서 확인', sys: '지점에 영상 표시', team: '' },
        owner: ['빌리투어 유튜브와 고방 지점 페이지에서 영상을 봄'],
        sys: [{ k: 'now', t: '지점의 빌리투어 칸에 주소를 넣으면 고방에 영상 표시' }, { k: 'nice', t: '구매 내역에 진행 상태와 결과물 주소 보여 주기' }],
        team: [],
      },
    ],
    billy_premium: [
      start, ...(ads ? [] : [page]), buy, pay, done('촬영 날짜를 잡는 연락을 기다림'),
      {
        id: 'reg', name: '감독 배정', screen: 'ops',
        lane: { owner: '촬영 날짜 정하기', sys: '결제 알림', team: '촬영 감독 배정' },
        ops: [
          alertOps, sheetOps('부가상품 주문 시트의 빌리투어 칸에 한 줄이 생김'),
          { who: '담당자', t: '[담당 배정]에서 촬영 감독을 정하고 지점 링크를 넣음', d: '촬영본을 올릴 폴더와 제출 링크가 만들어짐' },
          { who: '담당자', t: '감독에게 지점 정보와 제출 링크를 카톡으로 보냄', hand: true },
        ],
        owner: ['연락을 받아 촬영 날짜를 정함', '촬영 전이면 전액 환불'],
        sys: [{ k: 'must', t: '결제 알림에 일반형·고급형 구분 넣기', d: '두 상품은 만드는 방법이 다름' }, contact('촬영 날짜를 잡을 연락처를 바로 알 수 있음'), autoAlert],
        team: ['촬영 감독 배정과 지점 정보 전달'],
      },
      {
        id: 'shoot', name: '촬영·편집', screen: 'ops',
        lane: { owner: '촬영 협조, 편집본 확인', sys: '', team: '감독이 촬영·편집' },
        ops: [
          { who: '촬영 감독', t: '지점을 방문해 촬영' },
          { who: '촬영 감독', t: '편집본을 사장님께 보여 드리고 고칠 곳을 반영' },
          { who: '촬영 감독', t: '제출 페이지에 편집본과 촬영 원본을 올림', d: 'CS허브 상태가 촬영 완료로 바뀜' },
        ],
        owner: ['촬영 날 지점을 열어 줌', '편집본을 보고 고칠 곳을 말함', '촬영 뒤에는 환불 안 됨'], sys: [], team: ['촬영 감독이 촬영·편집하고 사장님 확인까지 받음'],
      },
      {
        id: 'make', name: '마무리', screen: 'ops',
        lane: { owner: '', sys: '', team: '나레이션 넣고 게시' },
        ops: [
          { who: '영상 담당', t: '확인이 끝난 편집본에 성우 나레이션을 넣음', d: '화면은 바꾸지 않음' },
          { who: '담당자', t: '빌리투어 유튜브에 올림' },
          { who: '담당자', t: 'U사장님의 빌리투어 칸에 영상 주소를 넣음', d: '고방 지점 페이지에 영상이 붙음' },
        ],
        owner: [], sys: [], team: ['나레이션을 넣어 유튜브와 고방 지점에 게시'],
      },
      {
        id: 'live', name: '게시', screen: 'live',
        lane: { owner: '유튜브·고방에서 확인', sys: '지점에 영상 표시', team: '' },
        owner: ['빌리투어 유튜브와 고방 지점 페이지에서 영상을 봄'],
        sys: [{ k: 'now', t: '지점의 빌리투어 칸에 주소를 넣으면 고방에 영상 표시' }, { k: 'nice', t: '구매 내역에 진행 상태와 결과물 주소 보여 주기' }],
        team: [],
      },
    ],
  };

  return steps;
  };

  window.CHECKOUT = {
    items, steps: { ads: build('ads'), add: build('add') },
    routes: { ads: ['광고 사면서 같이 구매', '지금 판매 중'], add: ['부가상품만 구매', '새로 필요'] },
    // 상품관리 부가상품 카드의 상태와 다음 할 일
    status: { blog_basic: ['progress', '글 작성중'], blog_premium: ['progress', '글 작성중'], billy_basic: ['progress', '영상 제작중'], billy_premium: ['wait', '촬영 대기'] },
    todo: { blog_basic: '없음', blog_premium: '없음(신청서 접수됨)', billy_basic: '없음', billy_premium: '담당자 연락 후 촬영 날짜 정하기' },
    order: ['blog_basic', 'blog_premium', 'billy_basic', 'billy_premium'],
    houses: ['샘플하우스 신촌점', '샘플리빙 강남역점', '샘플스테이 노량진점'],
    // 지금 보이는 화면이 실제 U사장님 화면인지(real), 실제 화면을 고친 것인지(edit), 새로 제안한 것인지(new)
    origin(r, s) {
      const ads = r === 'ads';
      return {
        start: ads ? ['real', '실제 화면 + 부가상품 탭은 제안'] : ['new', '부가상품 탭은 제안'],
        page: ['new', '새로 제안하는 화면'],
        pay: ads ? ['real', '실제 화면'] : ['edit', '실제 화면에서 광고상품 칸을 뺀 제안'],
        toss: ['edit', '항목만 옮긴 예시'],
        deposit: ads ? ['real', '실제 화면'] : ['edit', '실제 화면에서 광고 문구를 뺀 제안'],
        wait: ads ? ['real', '실제 화면 + 부가상품 탭은 제안'] : ['new', '부가상품 탭은 제안'],
        fail: ['real', '실제 화면'],
        done: ['edit', '실제 화면에 다음 할 일을 넣은 제안'],
        mine: ads ? ['edit', '실제 화면에 부가상품 줄과 탭을 넣은 제안'] : ['new', '부가상품 탭은 제안'],
        form: ['edit', '지금 쓰는 신청서와 같은 항목'],
        formdone: ['edit', '예시'], alim: ['edit', '문구 예시'], alim2: ['edit', '문구 예시'], live: ['real', '실제 결과물'],
      }[s];
    },
    kinds: { now: '지금 있음', must: '새로 필요', nice: '있으면 좋음' },
    // 구매 완료 창의 다음 할 일
    next: {
      blog_basic: '등록하신 사진과 정보로 글을 써서\n고방 공식 블로그에 올려 드립니다.',
      blog_premium: '아직 신청서 작성이 남았습니다.\n키워드와 지점 정보를 적어주시면\n글 작성을 시작합니다.',
      billy_basic: '등록하신 사진으로 영상을 만들어\n빌리투어 유튜브에 올려 드립니다.',
      billy_premium: '담당자가 연락드려 촬영 날짜를 잡습니다.',
    },
    live: {
      blog_basic: { img: 'assets/blog/post-a.webp', alt: '고방 공식 블로그에 올라간 지점 소개 글' },
      blog_premium: { img: 'assets/blog/post-b.webp', alt: '고방 공식 블로그에 올라간 지점 소개 글' },
      billy_basic: { img: 'assets/video/billy_basic-poster.webp', alt: '사진으로 만든 투어 영상 장면' },
      billy_premium: { img: 'assets/video/billy_premium-poster.webp', alt: '촬영 감독이 찍은 투어 영상 장면' },
    },
  };
})();
