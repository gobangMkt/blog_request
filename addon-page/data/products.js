// 부가상품 상세페이지의 상품·문구 데이터. 화면 코드는 이 값만 읽는다.
// 가격은 products 한 곳에서만 바꾼다(머리·가격 카드·주문 시트·결제 버튼·완료 화면·떠 있는 바가 모두 이 값을 쓴다).
// 비트 순서와 장면은 ../docs/design-system.md §10.19(9판). 비트 근거는 기록 2026-12-02_9판_브리프.md.
// 문구 표시: \n 줄바꿈, **구절** 강조(제목에선 키컬러).
// 가격 4개는 모두 확정값이다(2026.12.23). 순위 약속·순위 면책·키워드 선점·시그니처 구매 조건은 쓰지 않는다(HANDOVER 5-18).
// 검색 캡처 hit = 캡처(603x1024) 안 고방 글 자리 [위%, 아래%].
window.ADDON_DATA = {
  tabs: [
    {
      id: 'blog',
      label: '블로그',
      // 비트 1. 약속: 지점 사진 → 검색 화면 한 장면
      hero: {
        eye: '네이버 블로그 포스팅',
        // 윗줄 짧게 · 아랫줄에 강조(§10.19 15). 강조 구절 안 공백은 U+00A0(폰에서 안 갈라짐)
        title: '빈방 찾는 고객이 볼\n**내 지점 소개 글**을 써 드려요',
        sub: 'U사장님에 등록된 사진과 정보로, 검색에 걸리기 쉬운 고방 공식 블로그에 올려요.',
        // 히어로 그림 = 네이버 검색 화면 위쪽(검색창 + 첫 글)을 크게. crop = 캡처 위에서 몇 %까지 보이나
        shot: 2,
        crop: 55,
        shotChip: '검색하면 첫 글',
        badge: '실제 검색 화면',
        cta: '7만원부터 구매하기',
      },
      // 비트 2. 결과 먼저: 사장님 후기 대신 실제 검색 결과가 말한다
      proof: {
        eye: '결과부터 보여 드릴게요',
        title: '"노량진 고시원" 검색했더니\n**고방 글이 첫 번째**였어요',
        sub: '고방 공식 블로그에 올라간 지점 글을 네이버에서 직접 검색해 봤어요.',
        featured: [0, 5],
        items: [
          { img: 'assets/blog/mockup-0.webp', hit: [26.27, 66.11], query: '노량진 고시원', branch: '', rank: '첫 번째 글', line: '"노량진 고시원"\n검색하면 **첫 번째 글**' },
          { img: 'assets/blog/mockup-1.webp', hit: [16.31, 48.44], query: '강남 고시원', branch: '', rank: '첫 번째 글' },
          { img: 'assets/blog/mockup-2.webp', hit: [17.68, 49.9], query: '노량진역 고시원', branch: '', rank: '첫 번째 글' },
          { img: 'assets/blog/mockup-5.webp', hit: [17.38, 57.23], query: '신길 고시원', branch: '', rank: '검색 화면 위쪽' },
          { img: 'assets/blog/mockup-7.webp', hit: [17.29, 57.03], query: '대방 고시원', branch: '', rank: '검색 화면 위쪽' },
          { img: 'assets/blog/mockup-8.webp', hit: [17.29, 83.01], query: '신림역 고시원', branch: '', rank: '고방 글 3건 연속', line: '"신림역 고시원"\n검색하면 **고방 글 3건 연속**' },
          { img: 'assets/blog/mockup-6.webp', hit: [47.36, 79.49], query: '양재역 고시원', branch: '', rank: '두 번째 글' },
          { img: 'assets/blog/mockup-4.webp', hit: [56.84, 96.68], query: '목동 고시원', branch: '', rank: '두 번째 글' },
        ],
      },
      // 비트 3. 고민 → 답
      worry: {
        bubbles: [
          '새로 만든 블로그는 검색에 안 걸려요',
          '블로그를 직접 쓸 시간이 없어요',
          '매달 나가는 광고비가 부담돼요',
        ],
        title: '이런 고민이라면\n**고방에 맡겨 보세요**',
        items: [
          { fig: 'level', t: '블로그를 새로 만들거나 키울 필요가 없어요', d: '글은 블덱스 기준 최적화 2+인 고방 공식 블로그에 올라가서 **새 블로그보다 검색에 걸리기 쉬워요.**' },
          { fig: 'photos', t: '글은 고방이 대신 써요', d: 'U사장님에 등록한 사진과 지점 정보를 보고 쓰니까 **따로 준비하실 건 없어요.**' },
          { fig: 'receipt', t: '한 번만 결제하면 돼요', d: '매달 나가는 돈이 아니에요. **한 번 결제하면** 글 1건이 올라가요.' },
        ],
      },
      // 비트 4. 작동 3컷: 숫자 원 + 판 + 떠 있는 카드
      how: {
        title: '결제만 하면\n**나머지는 고방**이 해요',
        items: [
          { t: '지점을 고르고 결제해요', d: '고급형은 결제 후 알림톡으로 온 폼에 키워드 1~3개와 강조할 내용을 적어요.', kind: 'order' },
          { t: '고방이 글을 써요', d: 'U사장님에 등록된 사진과 지점 정보로 써요.', kind: 'post', img: 'assets/blog/post-a.webp', photos: ['assets/photo/blog-yeon-room.webp', 'assets/photo/blog-yeon-kitchen.webp'], chip: '등록 사진·정보로 작성' },
          { t: '고방 블로그에 올라가요', d: '고급형은 키워드를 적은 뒤 영업일 7일 안에, 일반형은 구매 후 약 1~2달 안에 올라가요.', kind: 'shot', shot: 6, chip: '고급형 영업일 7일 안' },
        ],
      },
      // 비트 5. 실물: 글 타입 2(U villy 강점 문법)
      types: {
        eye: '실제로 올라간 글',
        title: '글은 **두 가지 타입**으로 써요',
        sub: '고급형은 둘 중 원하는 타입을 직접 골라요.',
        items: [
          {
            tag: 'A타입', label: '설명형',
            head: '고르는 기준부터 알려 주고\n그 기준으로 지점을 소개해요',
            points: ['처음 방 구하는 사람도 끝까지 읽기 쉬워요', '기준마다 지점 사진과 정보가 붙어요'],
            img: 'assets/blog/post-a.webp',
            src: '스테이연 가락시장점 · 2026.04.21 발행',
            url: 'https://blog.naver.com/neoflat1116/224260067840',
          },
          {
            tag: 'B타입', label: '후기형',
            head: '직접 둘러본 것처럼\n위치, 시설을 풀어 써요',
            points: ['방 보러 가기 전에 궁금한 걸 먼저 풀어 줘요', '요청하시면 역·학원·마트까지 걷는 거리도 담아요'],
            img: 'assets/blog/post-b.webp',
            src: '비나인 프리미어 스테이 노량진 1호점 · 2026.04.21 발행',
            url: 'https://blog.naver.com/neoflat1116/224260216013',
          },
        ],
      },
      pricing: {
        title: '월 결제 없이 **7만원**부터',
        sub: '고급형은 검색 키워드와 글 타입을 직접 골라요.',
        notes: [
          '올라가는 날짜는 고를 수 없어요. 고급형은 키워드를 적은 뒤 영업일 7일 안에, 일반형은 구매 후 약 1~2달 안에 올라가요.',
          '글은 U사장님에 등록된 사진과 정보로 써요. 결제 전에 최신 내용인지 확인해 주세요.',
          '고급형은 결제 후 5일 안에 키워드를 적지 않으면 고방이 정해서 써요.',
        ],
      },
      // 상품 상세 비교(U period). 값 true = 체크, false = 없음, 글자 = 그대로
      spec: {
        title: '상품 상세 비교',
        // 고급형 머리 표 = "BEST"(§10.19 18, U사장님 상품 표시 방식). "추천"은 돈 달라는 말로 읽혀 쓰지 않는다
        pick: 'BEST',
        groups: [
          { name: '글', rows: [
            { k: '지점 소개 글', a: '1건', b: '1건' },
            { k: '글 타입 선택', a: false, b: 'A타입 · B타입' },
            { k: '강조할 내용 반영', a: false, b: true },
          ] },
          { name: '검색', rows: [
            { k: '최적화 2+ 고방 블로그', a: true, b: true },
            { k: '검색 키워드 직접 지정', a: false, b: '1~3개' },
          ] },
          { name: '일정·안내', rows: [
            { k: '올라가는 때', a: '약 1~2달 안', b: '영업일 7일 안' },
            { k: '올라간 글 주소 알림톡', a: false, b: true },
            { k: '수정·문의 상담', a: false, b: true },
          ] },
        ],
      },
      products: ['blog_basic', 'blog_premium'],
      faq: {
        title: '자주 묻는 질문',
        items: [
          { q: '일반형과 고급형은 뭐가 달라요?', a: '고급형은 검색 키워드 1~3개와 글 타입(A 설명형·B 후기형)을 직접 고르고 강조할 내용도 적을 수 있어요. 키워드를 적은 뒤 영업일 7일 안에 올라가고, 글 주소를 알림톡으로 보내 드려요. 일반형은 고방이 알아서 써서 약 1~2달 안에 올려요.' },
          { q: '키워드는 언제 입력해요?', a: '결제하면 알림톡으로 입력 폼을 보내 드려요. 5일 안에 적지 않으면 고방이 정해서 써요.' },
          { q: '언제 올라가요?', a: '고급형은 키워드를 적은 뒤 영업일 7일 안에 올라가요. 일반형은 구매 후 약 1~2달 안에 올라가요.' },
          { q: '내 블로그에 올라가요?', a: '아니요, 고방 공식 블로그에 올라가요. 이미 지수가 높은 블로그라서 새 블로그보다 검색에 걸리기 쉬워요.' },
        ],
      },
      final: {
        title: '지금 고방 블로그에\n**내 지점 글**을 올려 보세요',
        sub: '한 번 결제하면 쓰는 것부터 올리는 것까지 고방이 해요.',
        shot: 1,
        cta: '7만원부터 구매하기',
      },
    },
    {
      id: 'video',
      label: '투어 영상',
      // 비트 1. 약속: 영상 카드를 판 한가운데(U villy 히어로)
      hero: {
        eye: '지점 소개 영상',
        title: '사진으로 안 보이는 동선,\n**영상**으로 보여 주세요',
        sub: '고급형은 촬영 감독이 직접 찍고, 일반형은 등록된 사진으로 만들어요.',
        video: 'billy_premium',
        videoCaption: '고급형 빌리투어 실제 영상 · 촬영 감독이 걸으며 찍은 동선, 성우 나레이션, 자막',
        cta: '20만원부터 구매하기',
      },
      // 비트 2. 이런 지점에(U villy 2x2)
      fit: {
        title: '이런 **지점**에 잘 맞아요',
        items: [
          { icon: 'spark', t: '새로 열었거나\n리모델링한 지점' },
          { icon: 'route', t: '사진만으로는\n동선이 안 보이는 지점' },
          { icon: 'pin', t: '주변에 비슷한 지점이\n많은 지점' },
          { icon: 'play', t: '멀리서 보고 오는\n고객이 많은 지점' },
        ],
      },
      // 비트 3. 만드는 방법 2(U villy 강점 + 실제 지점 장면)
      ways: {
        eye: '만드는 방법',
        title: '등록된 사진이나 현장 촬영,\n**두 가지 방법**으로 만들어요',
        // 등급 탭(§10.19 17): 처음 선택은 고급형. flow[i]는 items[i]와 같은 등급의 탭 이름·만드는 순서
        pick: 'billy_premium',
        segLabel: '영상 등급',
        segHint: '등급을 눌러 견본과 만드는 순서를 비교해 보세요',
        flow: [
          {
            tier: 'a', label: '일반형', tag: '등록된 사진으로',
            steps: [
              { icon: 'photo', t: '등록된 사진 골라 쓰기', d: '사진 약 18장' },
              { icon: 'cut', t: '자막 넣어 편집' },
              { icon: 'play', t: '영상 전달' },
              { icon: 'yt', t: '빌리투어 유튜브 게시' },
            ],
            mine: '결제하면 끝',
          },
          {
            tier: 'b', label: '고급형', tag: '촬영 감독이 방문',
            steps: [
              { icon: 'cal', t: '담당자 연락, 촬영 날짜 잡기' },
              { icon: 'cam', t: '지점 방문 촬영' },
              { icon: 'mic', t: '편집·성우 나레이션' },
              { icon: 'play', t: '영상 전달' },
              { icon: 'yt', t: '빌리투어 유튜브 영구 게시' },
            ],
            mine: '촬영 날짜만 맞추면 돼요',
          },
        ],
        items: [
          {
            product: 'billy_basic',
            label: '일반형',
            head: '등록된 사진으로 만드는 영상',
            points: ['U사장님에 등록한 사진 약 18장으로 만들어요', '가로 영상 약 1분 30초에 자막이 들어가요', '지점명·안심번호가 화면에 계속 보여요'],
            how: '견본 · U사장님에 등록된 사진으로 만든 영상',
            stills: [
              { img: 'assets/photo/hs-b-hall.webp', tag: '복도' },
              { img: 'assets/photo/hs-b-room.webp', tag: '방' },
            ],
          },
          {
            product: 'billy_premium',
            rec: 'BEST',
            label: '고급형 빌리투어',
            head: '촬영 감독이 직접 촬영·편집하고 성우가 읽는 영상',
            points: [
              '촬영 감독이 **직접 걸으며** 실제 동선을 찍어요',
              '**성우 나레이션**과 자막, 썸네일까지 만들어요',
              '빌리투어 유튜브에 **영구 게시**돼요',
            ],
            how: '견본 · 빌리투어 실제 영상',
            stills: [
              { img: 'assets/photo/hs-p-hall.webp', tag: '복도' },
              { img: 'assets/photo/hs-p-room.webp', tag: '방' },
            ],
            youtube: { label: '유튜브에서 전체 영상 보기', url: 'https://www.youtube.com/watch?v=riWcxiCtNEg' },
          },
        ],
      },
      // 비트 4. 고급형만 받는 것(당근 광고란 솔루션 판 3)
      // 게시·영상투어는 두 등급 공통(유튜브 링크가 들어가면 생김). 시그니처 구매 조건은 없어질 예정이라 혜택에서 뺐다(12.26)
      extras: {
        eye: '노출 혜택',
        title: '영상 한 편으로\n**이것까지** 따라와요',
        items: [
          { icon: 'yt', t: '빌리투어 유튜브 채널에 게시', d: '두 상품 모두 빌리투어 채널에 올라가요. 고급형은 **영구 게시**돼요.' },
          { icon: 'mark', t: '고방 영상투어에 내 지점', d: '고방 **영상투어** 필터에 뜨고, 사진에 **투어영상 보기** 버튼이 붙어요.' },
        ],
      },
      pricing: {
        title: '월 결제 없이 **20만원**부터',
        // 견본 나란히(§10.19 21): 비교표와 가격 카드 사이, 같은 크기로 동시 재생
        compare: { title: '견본 영상 나란히 보기', items: ['billy_basic', 'billy_premium'] },
        sub: '일반형은 U사장님에 등록된 사진으로, 고급형은 촬영 감독이 직접 찍어서 만들어요.',
        notes: [
          '고급형은 촬영 전이면 전액 환불, 촬영을 마친 뒤에는 환불이 안 돼요.',
          '고급형 재촬영·큰 수정은 협의 후 추가 비용이 생길 수 있어요.',
          '고급형은 서울·경기 출장비가 없어요. 그 밖은 거리에 따라 붙을 수 있어요.',
          '고방 영상투어 필터는 베이직 이상 광고를 쓰는 지점에 보여요.',
          '일반형은 현장 촬영 없이 U사장님에 등록된 사진으로 만들어요. 결제 전에 사진을 확인해 주세요.',
        ],
      },
      spec: {
        title: '상품 상세 비교',
        pick: 'BEST',
        groups: [
          { name: '제작', rows: [
            { k: '영상 재료', a: '등록된 사진 약 18장', b: '현장 촬영 영상' },
            { k: '촬영 감독 촬영·편집', a: false, b: true },
            { k: '성우 나레이션', a: false, b: true },
            { k: '자막', a: true, b: true },
          ] },
          { name: '노출', rows: [
            { k: '빌리투어 유튜브 게시', a: true, b: '영구 게시' },
            { k: '고방 영상 마크', a: true, b: true },
          ] },
        ],
      },
      products: ['billy_basic', 'billy_premium'],
      faq: {
        title: '자주 묻는 질문',
        items: [
          { q: '일반형과 고급형은 뭐가 달라요?', a: '일반형은 현장 촬영 없이 U사장님에 등록된 사진으로 만들고 자막이 들어가요. 고급형은 촬영 감독이 방문해 직접 촬영·편집하고 성우 나레이션이 들어가요.' },
          { q: '촬영 날짜는 어떻게 잡아요?', a: '고급형은 결제 후 담당자가 연락해 촬영 날짜를 잡아요.' },
          { q: '서울·경기 밖에서도 되나요?', a: '네, 돼요. 고급형은 촬영하러 가야 해서 거리에 따라 출장비가 붙을 수 있어요.' },
          { q: '만든 영상은 어디에 올라가요?', a: '일반형·고급형 모두 빌리투어 유튜브 채널에 올라가고, 고방 지점에는 영상 마크와 함께 노출돼요.' },
          { q: '고급형은 결제 후 취소할 수 있어요?', a: '촬영 전이면 전액 환불돼요. 촬영을 마친 뒤에는 환불이 안 돼요.' },
        ],
      },
      final: {
        title: '고객이 방 보러 오기 전에\n**영상으로 먼저** 보여 주세요',
        sub: '결제 한 번이면 지점 소개 영상 한 편을 만들 수 있어요.',
        video: 'billy_premium',
        cta: '20만원부터 구매하기',
      },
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
      line: '키워드 지정 없이 글 1건',
      includes: [
        '고방 공식 블로그에 지점 소개 글 1건',
        'U사장님에 등록한 사진·정보로 작성',
        '구매 후 약 1~2달 안 발행',
      ],
      sheetNotes: ['구매 후 약 1~2달 안에 올라가요.'],
    },
    blog_premium: {
      tab: 'blog',
      tier: 'premium',
      name: '고급형',
      fullName: '블로그 고급형',
      price: 150000,
      listPrice: 200000,
      discountLabel: '25% 할인',
      badge: 'BEST',
      line: '내 지점이 걸릴 키워드를 직접 정해요',
      includes: [
        '일반형 구성 전부',
        '+ 키워드 1~3개 직접 지정',
        '+ A타입(설명형)·B타입(후기형) 선택',
        '+ 강조할 내용 반영',
        '+ 키워드를 적은 뒤 영업일 7일 안 발행',
        '+ 올라간 글 주소 알림톡, 수정·문의 상담',
      ],
      sheetNotes: [
        '키워드를 적은 뒤 영업일 7일 안에 올라가요.',
        '결제 후 5일 안에 키워드를 입력하지 않으면 고방이 대신 정해서 써요.',
      ],
    },
    billy_basic: {
      tab: 'video',
      tier: 'basic',
      name: '일반형',
      fullName: '투어 영상 일반형',
      price: 200000,
      listPrice: null,
      discountLabel: '',
      line: '등록된 사진으로만 만들어요',
      media: { src: 'assets/video/billy_basic.mp4', poster: 'assets/video/billy_basic-poster.webp', caption: '예시 영상 · 사진으로 만든 견본' },
      includes: [
        '지점 사진 약 18장으로 만든 약 1분 30초 영상',
        '자막과 지점명·안심번호 표시',
        '빌리투어 유튜브 게시 · 고방 영상 마크',
      ],
      sheetNotes: ['현장 촬영 없이 U사장님에 등록된 사진으로 만들어요. 사진을 먼저 확인해 주세요.'],
    },
    billy_premium: {
      tab: 'video',
      tier: 'premium',
      name: '고급형 빌리투어',
      fullName: '투어 영상 고급형 빌리투어',
      price: 400000,
      listPrice: 450000,
      discountLabel: '',
      badge: 'BEST',
      line: '촬영 감독이 직접 찍고 편집해요',
      media: { src: 'assets/video/billy_premium.mp4', poster: 'assets/video/billy_premium-poster.webp', caption: '예시 영상 · 빌리투어 실제 영상' },
      includes: [
        '촬영 감독이 방문해 직접 촬영·편집',
        '성우 나레이션, 자막, 공간 중심 썸네일',
        '빌리투어 유튜브 영구 게시 · 고방 영상 마크',
      ],
      sheetNotes: ['촬영 전에는 전액 환불, 촬영 후에는 환불이 안 돼요.'],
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
