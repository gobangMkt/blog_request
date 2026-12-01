// 부가상품 페이지의 상품·문구 데이터. 화면 코드는 이 값만 읽는다.
// 가격은 여기 한 곳에서만 바꾼다(카드·주문 시트·결제 버튼·완료 화면이 모두 이 값을 쓴다).
// billy_basic(영상 일반형) 가격은 확정 전 임시 값이다(priceTentative). 카드에 `임시 가격` 칩, 시트에 확정 전 한 줄이 붙는다(규율 §10.5·10.11).
window.ADDON_DATA = {
  page: {
    title: '내 지점, 방 찾는 사람 눈에 보이나요?',
    sub: '블로그 글과 지점 영상 중에 골라, 지점별로 구매해요.',
  },

  tabs: [
    {
      id: 'blog',
      label: '블로그',
      // 훅(§10.5 .ap-hook): 문제 줄 + 근거 줄. 근거 숫자는 수치 띠에 있는 것만
      hook: {
        q: "방 구하는 사람은 네이버에 '동네 + 고시원'을 검색해요.",
        a: '월 방문 17~18만 고방 블로그에 올려요.',
      },
      statsTitle: '이 블로그에 올라가요',
      gallery: {
        title: '이런 검색어에서 고방 글이 보였어요',
        note: '검색 결과는 시점마다 달라요. 내 글의 순위를 약속하는 건 아니에요.',
        // 고방 글이 첫 결과에 보이는 캡처를 앞에, 두 번째인 것을 뒤에. mockup-3은 고방 글인지 안 보여 뺀다(§10.5)
        items: [
          { img: 'assets/blog/mockup-0.webp', query: '노량진 고시원', caption: '스테이몽쉘 노량진점 · 인기글 맨 위' },
          { img: 'assets/blog/mockup-1.webp', query: '강남 고시원', caption: '고방 공식 블로그 글' },
          { img: 'assets/blog/mockup-2.webp', query: '노량진역 고시원', caption: '모먼트리 스테이 · 2025.09.11 게시' },
          { img: 'assets/blog/mockup-5.webp', query: '신길 고시원', caption: '위너하우스 신길역점 · 2026.05.17 게시' },
          { img: 'assets/blog/mockup-7.webp', query: '대방 고시원', caption: '레지던스 나우 · 2024.10.16 게시' },
          { img: 'assets/blog/mockup-8.webp', query: '신림역 고시원', caption: '집1972 신림점 · 2025.04.05 게시 · 고방 글 3건 연속' },
          { img: 'assets/blog/mockup-6.webp', query: '양재역 고시원', caption: '스테이아올 양재점 · 2026.01.19 게시 · 두 번째 글' },
          { img: 'assets/blog/mockup-4.webp', query: '목동 고시원', caption: '스테이 업 목동 · 2026.06.23 게시 · 두 번째 글' },
        ],
      },
      stats: [
        { value: '17~18만', label: '월 방문 · 고방 공식 블로그' },
        { value: '상위 2.8%', label: '네이버 블로그 지수 · 전체 블로그 기준' },
      ],
      links: {
        title: '고급형 예시 글',
        items: [
          { label: '설명형: 지점 특징과 환경을 자세히 소개한 글', url: 'https://blog.naver.com/neoflat1116/224260067840' },
          { label: '후기형: 실제 이용 경험처럼 쓴 글', url: 'https://blog.naver.com/neoflat1116/224260216013' },
        ],
      },
      statsNote: '고방 공식 블로그 수치예요. 내 글의 순위나 방문 수를 약속하는 숫자는 아니에요.',
      products: ['blog_basic', 'blog_premium'],
      steps: [
        { name: '구매', text: '지점을 고르고 결제해요.' },
        {
          name: '키워드 입력',
          tag: '고급형',
          text: '결제 후 알림톡으로 입력 폼을 안내해요. 일반형은 이 단계가 없어요.',
        },
        { name: '순서 대기', text: '대기 순서대로 글이 준비돼요.' },
        { name: '발행', text: '구매 후 약 1~2달 사이에 고방 공식 블로그에 올라가요.' },
      ],
      notes: [
        { items: [
          '상위 노출은 보장하지 않아요.',
          '포털에 하루에 올릴 수 있는 글 수가 정해져 있어서, 대기 순서대로 발행해요. 구매 후 약 1~2달 사이예요.',
          '발행 날짜 지정과 긴급 진행은 안 돼요.',
          '사진과 지점 정보는 U사장님에 등록된 내용을 써요. 구매 전에 확인해 주세요.',
          '고급형은 결제 후 5일 안에 키워드를 입력하지 않으면 고방이 대신 작성해 발행해요.',
        ] },
      ],
      faq: [
        {
          q: '일반형과 고급형은 뭐가 달라요?',
          a: '고급형은 검색 키워드를 1~3개 직접 정하고, 설명형·후기형 중 글 종류를 골라요. 일반형은 키워드 없이 일반 포스팅으로 올라가요.',
        },
        {
          q: '키워드는 언제 입력해요?',
          a: '결제 후 알림톡으로 입력 폼을 안내해요. 5일 안에 입력하지 않으면 고방이 대신 작성해 발행해요.',
        },
        {
          q: '발행 날짜를 정하거나 앞당길 수 있어요?',
          a: '안 돼요. 포털 하루 발행 수 제한 때문에 대기 순서대로 구매 후 약 1~2달 사이에 올라가요.',
        },
        {
          q: '글이 올라가면 검색 상위에 나와요?',
          a: '상위 노출은 보장하지 않아요. 고급형은 키워드를 정할 수 있지만 순위는 네이버가 정해요.',
        },
      ],
      closing: { text: '지점마다 1건씩 구매해요.', link: '상품 다시 보기' },
    },
    {
      id: 'video',
      label: '영상',
      hook: {
        q: '방 사진만으론 분위기가 잘 안 전해져요.',
        a: '지점을 처음부터 끝까지 영상으로 보여줘요.',
      },
      example: {
        label: '빌리투어 영상 전체 보기',
        youtubeId: 'fE1iJnV3DLE',
        url: 'https://www.youtube.com/watch?v=fE1iJnV3DLE',
        poster: 'assets/video/billy_premium-poster.webp',
      },
      products: ['billy_basic', 'billy_premium'],
      fit: {
        title: '이런 지점에 잘 맞아요',
        items: [
          '사진과 글만으로는 문의가 잘 안 생겨요',
          '경쟁 지점이 많은 지역이에요',
          '새로 열었거나 리모델링했어요',
        ],
      },
      stepGroups: [
        {
          title: '일반형',
          steps: [
            { name: '구매', text: '지점을 고르고 결제해요.' },
            { name: '제작', text: 'U사장님에 올려 둔 지점 사진으로 영상을 만들어요.' },
            { name: '전달', text: '완성된 영상을 전달해요.' },
          ],
        },
        {
          title: '고급형 빌리투어',
          steps: [
            { name: '구매', text: '지점을 고르고 결제해요.' },
            { name: '일정', text: '담당자가 연락해 촬영 일정을 잡아요.' },
            { name: '촬영·편집', text: '촬영 감독이 지점에 와서 촬영하고 편집해요.' },
            {
              name: '전달·게시',
              text: '일정을 잡으면 보통 일주일 안에 전달해요. 빌리투어 유튜브 채널에 영구 게시돼요.',
            },
          ],
        },
      ],
      notes: [
        { title: '일반형', items: [
          '영상은 U사장님에 올려 둔 사진으로 만들어요. 구매 전에 사진을 확인해 주세요.',
          '외관, 복도, 주방, 방, 화장실 순서로 구성돼요.',
          '지점명과 안심번호가 화면에 고정으로 나와요.',
        ] },
        { title: '고급형 빌리투어', items: [
          '촬영 전에는 전액 환불돼요. 촬영 후에는 환불이 안 돼요.',
          '서울·경기 밖은 거리에 따라 출장비가 추가될 수 있어요.',
          '재촬영이나 크게 고치는 수정은 협의 후 추가 비용이 생길 수 있어요.',
        ] },
      ],
      faq: [
        {
          q: '일반형과 고급형은 뭐가 달라요?',
          a: '일반형은 올려 둔 사진으로 만들고 자막과 배경음이 들어가요. 고급형은 촬영 감독이 방문해 촬영하고 성우 나레이션이 들어가요.',
        },
        {
          q: '서울·경기 밖에서도 되나요?',
          a: '고급형은 돼요. 거리에 따라 출장비가 추가될 수 있어요.',
        },
        {
          q: '빌리투어 영상은 어디에 올라가요?',
          a: '빌리투어 유튜브 채널에 영구 게시돼요. 고방 지점에는 영상 마크와 함께 노출돼요.',
        },
      ],
      closing: { text: '지점마다 1편씩 구매해요.', link: '상품 다시 보기' },
    },
  ],

  // id는 결제 API에 넘기는 상품 값. 금액은 화면 표시용이고 주문 금액은 서버가 id로 정한다.
  products: {
    blog_basic: {
      tab: 'blog',
      tier: 'basic',
      name: '일반형',
      fullName: '블로그 일반형',
      price: 70000,
      listPrice: null,
      discountLabel: '',
      line: '키워드 지정 없이, 고방 공식 블로그에 일반 포스팅 1건을 올려요.',
      includes: [
        '고방 공식 블로그 일반 포스팅 1건',
        '검색 키워드는 지정하지 않아요',
        '사진과 지점 정보는 U사장님에 등록한 내용을 써요',
      ],
      sheetNotes: ['발행은 대기 순서대로, 구매 후 약 1~2달 사이예요.'],
      done: '{branch} 블로그 일반형을 신청했어요. 대기 순서대로, 구매 후 약 1~2달 사이에 고방 공식 블로그에 올라가요.',
    },
    blog_premium: {
      tab: 'blog',
      tier: 'premium',
      name: '고급형',
      fullName: '블로그 고급형',
      price: 150000,
      listPrice: 200000,
      discountLabel: '25% 할인',
      line: '내 지점이 검색될 키워드를 직접 정하는 포스팅이에요.',
      includes: [
        '고방 공식 블로그 스페셜 포스팅 1건',
        '검색 키워드 1~3개를 사장님이 직접 지정',
        '설명형·후기형 중 작성 타입 선택',
      ],
      sheetNotes: [
        '발행은 대기 순서대로, 구매 후 약 1~2달 사이예요.',
        '결제 후 5일 안에 키워드를 입력하지 않으면 고방이 대신 작성해 발행해요.',
      ],
      done: '{branch} 블로그 고급형을 신청했어요. 대기 순서대로, 구매 후 약 1~2달 사이에 올라가요.',
      doneStrong: '알림톡으로 키워드 입력 폼을 보내요. 5일 안에 입력해 주세요.',
    },
    billy_basic: {
      tab: 'video',
      tier: 'basic',
      name: '일반형',
      fullName: '영상 일반형',
      price: 200000,
      priceTentative: true,
      listPrice: null,
      discountLabel: '',
      line: '촬영 없이, 올려 둔 지점 사진으로 소개 영상을 만들어요.',
      media: { src: 'assets/video/billy_basic.mp4', poster: 'assets/video/billy_basic-poster.webp', caption: '예시 영상 · 다른 지점 사진으로 만든 견본' },
      includes: [
        '지점 사진 약 18장으로 만드는 가로 약 1분 30초 영상',
        '외관, 복도, 주방, 방, 화장실 순서',
        '자막과 배경음, 지점명·안심번호 고정 표시',
      ],
      sheetNotes: [
        'U사장님에 올려 둔 사진으로 만들어요. 사진을 먼저 확인해 주세요.',
        '가격은 확정 전이에요. 바뀌면 결제 전에 다시 안내해요.',
      ],
      done: '{branch} 지점 소개 영상을 신청했어요. 올려 둔 지점 사진으로 영상을 만들어요.',
    },
    billy_premium: {
      tab: 'video',
      tier: 'premium',
      name: '고급형 빌리투어',
      fullName: '영상 고급형 빌리투어',
      price: 400000,
      listPrice: 450000,
      discountLabel: '',
      line: '촬영 감독이 지점에 직접 와서 찍고 편집하는 영상이에요.',
      media: { src: 'assets/video/billy_premium.mp4', poster: 'assets/video/billy_premium-poster.webp', caption: '예시 영상 · 다른 지점 빌리투어 견본' },
      includes: [
        '촬영 감독 직접 방문 촬영·편집, 프리미엄 공간 맞춤 템플릿',
        '성우 나레이션, 자막, 공간 중심 썸네일',
        '빌리투어 유튜브 채널 영구 게시, 고방 지점에 영상 마크와 함께 노출',
      ],
      perk: "빌리투어 영상이 있으면 광고 최상위 등급 '시그니처'를 구매할 수 있어요.",
      sheetNotes: ['촬영 전에는 전액 환불, 촬영 후에는 환불이 안 돼요.'],
      done: '{branch} 빌리투어 영상을 신청했어요. 담당자가 연락해 촬영 일정을 잡아요.',
      doneFoot: "빌리투어 영상이 있으면 광고 최상위 등급 '시그니처'를 구매할 수 있어요.",
    },
  },

  // 주문 확인 시트 문구. 각 notes 목록은 첫 항목을 굵게 그린다(가장 중요한 줄)
  sheet: {
    title: '주문 확인',
    branchLabel: '지점 선택',
    branchPlaceholder: '지점을 골라 주세요',
    branchError: '지점을 골라 주세요.',
    pay: '{amount}원 결제하기',
    paying: '결제 중이에요',
    close: '닫기',
    doneTitle: '결제가 끝났어요',
    doneBtn: '확인',
    failTitle: '결제가 되지 않았어요',
    failText: '잠시 뒤 다시 시도해 주세요. 계속 안 되면 문의해 주세요.',
    retry: '다시 결제하기',
    emptyTitle: '등록된 지점이 없어요',
    emptyText: '지점을 먼저 등록하면 구매할 수 있어요.',
    emptyBtn: '지점 등록하러 가기',
  },

  vatLabel: '부가세 포함',
};
