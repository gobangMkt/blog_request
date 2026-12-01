// 부가상품 상세페이지의 상품·문구 데이터. 화면 코드는 이 값만 읽는다.
// 가격은 products 한 곳에서만 바꾼다(가격 카드·주문 시트·결제 버튼·완료 화면이 모두 이 값을 쓴다).
// 섹션 순서와 모양은 docs/design-system.md §10.13(상세페이지 문법). 제목의 \n은 줄바꿈, em은 민트 강조 구절.
// billy_basic(영상 일반형) 가격은 확정 전 임시 값이다(priceTentative).
window.ADDON_DATA = {
  tabs: [
    {
      id: 'blog',
      label: '블로그',
      hero: {
        eye: '고방 공식 블로그 포스팅',
        title: '네이버 검색에\n내 지점 소개 글을\n올려 드려요',
        em: '내 지점 소개 글',
        lead: '월 방문 17~18만 고방 블로그에 올려요.\n고급형은 검색 키워드까지 직접 골라요.',
        cta: '상품 고르기',
        shot: {
          label: '실제 검색 노출 사례',
          img: 'assets/blog/mockup-1.webp',
          alt: '네이버 모바일에서 "강남 고시원"을 검색한 결과 화면. 고방 공식 블로그 글이 맨 위에 있어요.',
        },
      },
      problem: {
        icon: 'search',
        title: '사장님 지점,\n네이버에서 잘 보이나요?',
        body: [
          '방 구하는 사람은 네이버에 "동네 + 고시원"을 검색해요.',
          '문의는 그 검색 결과에 내 지점이 보이느냐에서 시작돼요.',
        ],
        box: '검색 노출에 강한 고방 블로그가\n사장님 지점을 소개해 드려요.',
      },
      stats: {
        eye: '고방 블로그',
        title: '숫자로 보는\n고방 공식 블로그',
        items: [
          { icon: 'users', value: '17~18만', label: '월 방문자', sub: '일 평균 4,500명 이상' },
          { icon: 'chart', value: '최적화 2+', label: '네이버 블로그 지수', sub: '전체 블로그 상위 2.8%' },
          { icon: 'check', value: '91%', label: '키워드 상위 노출 비율', sub: '관리 중인 키워드 기준' },
        ],
        note: '고방 공식 블로그 수치예요(블로그 지수는 블덱스 기준). 내 글의 순위나 방문 수를 약속하는 숫자는 아니에요.',
      },
      gallery: {
        title: '이런 검색어에서\n고방 글이 보였어요',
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
      benefits: {
        eye: '혜택',
        title: '고방 블로그 포스팅의\n3가지 혜택',
        summary: [
          { label: '포스팅', a: '검색에 강한', b: '블로그에 게시' },
          { label: '키워드 · 고급형', a: '최대 3개', b: '직접 선택' },
          { label: '작성 타입 · 고급형', a: '설명형 · 후기형', b: '선택 가능' },
        ],
        blocks: [
          {
            title: '검색 노출에 강한\n채널에 올라가요',
            body: '고방 블로그는 네이버 블로그 지수 최적화 2+ 등급(전체 상위 2.8%)이에요. 지수가 높을수록 검색 상위에 오를 기회가 커져요.',
            visual: { type: 'gauge', current: 12, value: '최적화 2+' },
          },
          {
            tag: '고급형',
            title: '키워드를 사장님이\n직접 고를 수 있어요',
            body: '최대 3개까지 직접 정해요. 방 찾는 사람이 실제로 검색할 만한 키워드로 골라 보세요.',
            visual: { type: 'keywords', items: ['노량진 고시원', '강남역 쉐어하우스', '신림 여성전용 고시원'] },
          },
          {
            tag: '고급형',
            title: '지점에 맞는\n작성 타입을 골라요',
            body: '같은 지점이라도 보여 주고 싶은 모습에 따라 글의 결이 달라요.',
            visual: {
              type: 'types',
              items: [
                { chip: 'A · 설명형', text: '지점 특징과 환경을 자세히 소개하고 싶을 때', url: 'https://blog.naver.com/neoflat1116/224260067840' },
                { chip: 'B · 후기형', text: '실제 이용 경험처럼 신뢰감 있게 보여 주고 싶을 때', url: 'https://blog.naver.com/neoflat1116/224260216013' },
              ],
            },
          },
        ],
      },
      pricing: {
        eye: '가격',
        title: '지점에 맞는\n상품을 골라 주세요',
        note: '지점마다 1건씩 구매해요.',
      },
      products: ['blog_basic', 'blog_premium'],
      steps: {
        eye: '진행 방식',
        title: '구매부터 발행까지',
        groups: [
          {
            items: [
              { name: '구매', who: '사장님', text: '지점을 고르고 결제해요.' },
              { name: '키워드 입력', who: '사장님', tag: '고급형', text: '결제 후 알림톡으로 입력 폼을 보내요. 일반형은 이 단계가 없어요.' },
              { name: '순서 대기', who: '고방', text: '대기 순서대로 글을 준비해요.' },
              { name: '발행', who: '고방', text: '구매 후 약 1~2달 사이에 고방 공식 블로그에 올라가요.' },
            ],
          },
        ],
      },
      faq: {
        eye: '자주 묻는 질문',
        title: '구매 전에 확인해 주세요',
        items: [
          { q: '일반형과 고급형은 뭐가 달라요?', a: '고급형은 검색 키워드를 1~3개 직접 정하고, 설명형·후기형 중 글 종류를 골라요. 일반형은 키워드 없이 일반 포스팅으로 올라가요.' },
          { q: '키워드는 언제 입력해요?', a: '결제 후 알림톡으로 입력 폼을 보내요. 5일 안에 입력하지 않으면 고방이 대신 작성해 발행해요.' },
          { q: '발행 날짜를 정하거나 앞당길 수 있어요?', a: '안 돼요. 포털 하루 발행 수 제한 때문에 대기 순서대로 구매 후 약 1~2달 사이에 올라가요.' },
          { q: '글이 올라가면 검색 상위에 나와요?', a: '상위 노출은 보장하지 않아요. 고급형은 키워드를 정할 수 있지만 순위는 네이버가 정해요.' },
        ],
      },
      notes: {
        eye: '유의사항',
        title: '알아 두실 점',
        groups: [
          { items: [
            '상위 노출은 보장하지 않아요.',
            '포털에 하루에 올릴 수 있는 글 수가 정해져 있어서, 대기 순서대로 발행해요. 구매 후 약 1~2달 사이예요.',
            '발행 날짜 지정과 긴급 진행은 안 돼요.',
            '사진과 지점 정보는 U사장님에 등록된 내용을 써요. 구매 전에 확인해 주세요.',
            '고급형은 결제 후 5일 안에 키워드를 입력하지 않으면 고방이 대신 작성해 발행해요.',
          ] },
        ],
      },
      final: { title: '검색에 강한 고방 블로그에\n내 지점을 소개해 보세요', cta: '상품 고르기' },
    },
    {
      id: 'video',
      label: '영상',
      hero: {
        eye: '지점 소개 영상',
        title: '사진으로는 안 전해지는\n방 분위기를\n영상으로 보여 드려요',
        em: '영상으로',
        lead: '올려 둔 사진으로 만드는 일반형부터\n촬영 감독이 찍는 빌리투어까지 골라요.',
        cta: '상품 고르기',
        video: {
          label: '빌리투어 영상 예시',
          youtubeId: 'fE1iJnV3DLE',
          url: 'https://www.youtube.com/watch?v=fE1iJnV3DLE',
          poster: 'assets/video/billy_premium-poster.webp',
        },
      },
      problem: {
        icon: 'play',
        title: '방 사진만으로\n분위기가 전해질까요?',
        body: [
          '방을 고를 때는 복도, 주방, 방, 화장실이 어떻게 이어지는지 궁금해해요.',
          '영상은 그 흐름을 처음부터 끝까지 보여 줘요.',
        ],
        fit: { title: '이런 지점에 잘 맞아요', items: [
          '사진과 글만으로는 문의가 잘 안 생겨요',
          '경쟁 지점이 많은 지역이에요',
          '새로 열었거나 리모델링했어요',
        ] },
      },
      benefits: {
        eye: '혜택',
        title: '지점 영상으로 받는\n3가지 혜택',
        summary: [
          { label: '일반형', a: '올려 둔 사진으로', b: '바로 제작' },
          { label: '고급형', a: '촬영 감독이', b: '직접 방문' },
          { label: '고급형', a: '빌리투어 유튜브', b: '영구 게시' },
        ],
        blocks: [
          {
            tag: '일반형',
            title: '올려 둔 사진만으로\n영상이 만들어져요',
            body: '촬영 없이 U사장님에 등록한 지점 사진 약 18장으로 약 1분 30초 가로 영상을 만들어요.',
            visual: { type: 'loop', product: 'billy_basic' },
          },
          {
            tag: '고급형',
            title: '촬영 감독이 직접 와서\n찍고 편집해요',
            body: '프리미엄 공간 맞춤 템플릿에 성우 나레이션, 자막, 공간 중심 썸네일까지 넣어요.',
            visual: { type: 'loop', product: 'billy_premium' },
          },
          {
            tag: '고급형',
            title: '빌리투어 유튜브에\n영구 게시돼요',
            body: "고방 지점에 영상 마크와 함께 보이고, 광고 최상위 등급 '시그니처'를 구매할 수 있어요.",
            visual: { type: 'chips', items: ['빌리투어 유튜브 영구 게시', '고방 지점에 영상 마크', '시그니처 광고 구매 가능'] },
          },
        ],
      },
      pricing: {
        eye: '가격',
        title: '지점에 맞는\n영상을 골라 주세요',
        note: '지점마다 1편씩 구매해요.',
      },
      products: ['billy_basic', 'billy_premium'],
      steps: {
        eye: '진행 방식',
        title: '구매부터 영상 전달까지',
        groups: [
          {
            title: '일반형',
            items: [
              { name: '구매', who: '사장님', text: '지점을 고르고 결제해요.' },
              { name: '제작', who: '고방', text: 'U사장님에 올려 둔 지점 사진으로 영상을 만들어요.' },
              { name: '전달', who: '완료', text: '완성된 영상을 전달해요.' },
            ],
          },
          {
            title: '고급형 빌리투어',
            items: [
              { name: '구매', who: '사장님', text: '지점을 고르고 결제해요.' },
              { name: '일정', who: '고방', text: '담당자가 연락해 촬영 일정을 잡아요.' },
              { name: '촬영 · 편집', who: '고방', text: '촬영 감독이 지점에 와서 촬영하고 편집해요.' },
              { name: '전달 · 게시', who: '완료', text: '일정을 잡으면 보통 일주일 안에 전달해요. 빌리투어 유튜브 채널에 영구 게시돼요.' },
            ],
          },
        ],
      },
      faq: {
        eye: '자주 묻는 질문',
        title: '구매 전에 확인해 주세요',
        items: [
          { q: '일반형과 고급형은 뭐가 달라요?', a: '일반형은 올려 둔 사진으로 만들고 자막과 배경음이 들어가요. 고급형은 촬영 감독이 방문해 촬영하고 성우 나레이션이 들어가요.' },
          { q: '서울·경기 밖에서도 되나요?', a: '고급형은 돼요. 거리에 따라 출장비가 추가될 수 있어요.' },
          { q: '빌리투어 영상은 어디에 올라가요?', a: '빌리투어 유튜브 채널에 영구 게시돼요. 고방 지점에는 영상 마크와 함께 노출돼요.' },
        ],
      },
      notes: {
        eye: '유의사항',
        title: '알아 두실 점',
        groups: [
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
      },
      final: { title: '사진 대신 영상으로\n내 지점을 보여 주세요', cta: '상품 고르기' },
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
