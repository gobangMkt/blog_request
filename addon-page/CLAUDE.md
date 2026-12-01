# addon-page (부가상품 전용 페이지) 작업 규칙

- UI는 `../docs/design-system.md` 10절 규율로 만든다. 새 부품·색은 화면에 그리기 전에 그 절에 먼저 올린다(디자인팀장 몫).
- 상품·가격·문구는 `data/products.js` 한 곳에만 둔다. 화면 코드에 숫자·문구를 쓰지 않는다.
- 그리기(`js/render.js`)와 상태·동작(`js/app.js`)·재생 판정(`js/media.js`)을 섞지 않는다. 버튼마다 `data-act`.
- 결제 연동은 `js/checkout-api.js`의 함수 몸통만 바꾼다. 금액은 클라이언트가 넘기지 않는다.
- 이미지는 webp만 싣는다(원본 png 커밋 금지). 영상은 무음 mp4 1.5MB 이하, `autoplay` 속성 금지.
- JS 한 파일 1,500줄 이하, 단일 HTML로 합치지 않는다(UX팀 인계 규칙).
- 인계 상태·미정 사항은 `HANDOVER.md`.
