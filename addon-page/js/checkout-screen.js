// 결제 흐름 예시의 안쪽 창. 상품관리·구매·입금 안내·구매 완료·결제 오류는 U사장님 실제 화면의 구조와 클래스를 그대로 쓴다.
// 길이 둘이다: r=ads 광고를 사면서 같이(지금 판매 중), r=add 부가상품만(새로 필요).
// 결제·접수·발송은 하지 않는다. 화면이 바뀌면 바깥(checkout.html)에 알린다.
(function () {
  const C = window.CHECKOUT;
  const el = document.getElementById('scr');
  const popup = new URLSearchParams(location.search).has('popup'); // 상품 페이지 위 팝업으로 열렸을 때
  const won = (n) => new Intl.NumberFormat('ko-KR').format(n);
  const ico = (n, cls) => `<img${cls ? ` class="${cls}"` : ''} src="assets/uceo/${n}.svg" alt="">`;
  const SCREENS = ['start', 'page', 'wait', 'mine', 'pay', 'toss', 'deposit', 'fail', 'done', 'alim', 'form', 'formdone', 'alim2', 'live'];
  const st = { p: 'blog_premium', s: 'pay', house: 1, picked: [], method: 'card', open: false, r: 'add', months: 3, tab: '', formed: false };
  const ads = () => st.r === 'ads';
  const AD = { name: '애드 - 프라임', plans: { 3: [72000, 0], 6: [68400, 5], 12: [64800, 10] } }; // 실제 화면 값
  const adPrice = () => (ads() ? AD.plans[st.months][0] * st.months : 0);
  const ymd = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return [d.getFullYear() % 100, d.getMonth() + 1, d.getDate()].map((x) => String(x).padStart(2, '0')).join('.'); };
  const period = () => `${ymd(0)}~${ymd(st.months * 30 - 1)}`; // 실제: 1개월 = 30일
  const spot = popup ? '' : ' cs-spot'; // 흐름 페이지에서만 부가상품 자리에 테두리

  const picked = () => C.order.filter((id) => st.picked.includes(id));
  // 블로그와 투어 영상은 섞지 않는다: 누른 상품과 같은 종류의 일반형·고급형만 보인다
  const kind = () => st.p.split('_')[0];
  const KIND = { blog: '블로그', billy: '투어 영상' };
  const total = () => picked().reduce((a, id) => a + C.items[id].price, adPrice());
  const names = () => picked().map((id) => C.items[id].name).join(', ');
  const house = () => (st.house < 0 ? '' : C.houses[st.house]);
  const dueDate = () => { const d = new Date(); d.setDate(d.getDate() + 2); return `${d.getMonth() + 1}월 ${d.getDate()}일 23:59`; };

  // ---------- 구매 화면 ----------
  const badge = (n, ok) => `<span class="uc-step-badge ${ok ? 'uc-completed' : 'uc-active'}">${ok ? ico('check') : n}</span>`;
  const dd = (v) => v || '-';

  function option(id) {
    const it = C.items[id];
    const on = st.picked.includes(id);
    const mark = ads() ? ico(on ? 'box-on' : 'box-off', 'uc-add-on-option-checkbox') : '<span class="uc-payment-radio"></span>';
    return `<button type="button" class="uc-product-option-item uc-add-on-option-item${on ? ' uc-on' : ''}" data-act="item" data-id="${id}" aria-pressed="${on}">`
      + `<div class="uc-add-on-option-left"><div class="uc-add-on-option-head"><span class="uc-add-on-option-label">${mark}`
      + `<span class="uc-add-on-option-name${on ? ' uc-on' : ''}">${it.name}</span></span>${it.rate ? `<span class="uc-product-discount-badge">-${it.rate}%</span>` : ''}</div>`
      + `<span class="uc-add-on-option-desc">${it.desc}</span></div><div class="uc-add-on-option-right">`
      + `${it.origin ? `<span class="uc-add-on-option-origin-price">${won(it.origin)}원</span>` : ''}<strong class="uc-add-on-option-price">${won(it.price)}원</strong></div></button>`;
  }

  // 광고상품 칸(광고를 사면서 같이 살 때만). 등급은 프라임으로 고정해 보여 준다
  const FEATS = ['무제한 노출', '검색 <strong class="uc-grade-feature-highlight">상위</strong> 노출', '추천 영역 <strong class="uc-grade-feature-highlight">상위</strong> 노출', '지하철역·대학교 연관 추천', '강조 마커', '채팅 상담', 'AI 강점 요약', '제휴 이벤트', '와이드형 썸네일', '다중 썸네일'];
  function adSection() {
    const plan = (m) => {
      const [month, rate] = AD.plans[m];
      const on = st.months === Number(m);
      return `<button type="button" class="uc-product-option-item${on ? ' uc-on' : ''}" data-act="months" data-id="${m}" aria-pressed="${on}"><div class="uc-product-option-left"><span class="uc-product-option-radio" aria-hidden="true"></span>`
        + `<span class="uc-product-option-name${on ? ' uc-on' : ''}">${m}개월</span>${rate ? `<span class="uc-product-discount-badge">-${rate}%</span>` : ''}</div><div class="uc-product-option-right"><span class="uc-product-month-price">월 ${won(month)}원</span>`
        + `<span class="uc-product-price-division">/</span><span class="uc-product-price"><strong>${won(month * m)}원</strong></span></div></button>`;
    };
    return `<section class="uc-card"><h2 class="uc-card-title uc-card-title-step">${badge(2, true)}<span>광고상품</span></h2><div class="uc-product-form"><div class="uc-product-grade-section"><p class="uc-product-section-title">상품등급</p>`
      + '<div class="uc-grade-tab-group"><span class="uc-grade-tab">베이직</span><span class="uc-grade-tab uc-on"><span>프라임</span><span class="uc-grade-popular-badge">인기</span></span><span class="uc-grade-tab">시그니처</span></div>'
      + `<div class="uc-grade-feature-box">${FEATS.map((t, i) => `<div class="uc-grade-feature-item">${ico(`feat${i + 1}`, 'uc-grade-feature-icon')}<span>${t}</span></div>`).join('')}</div></div>`
      + `<div class="uc-product-option-section"><p class="uc-product-section-title">이용기간</p><div class="uc-product-option-list">${Object.keys(AD.plans).map(plan).join('')}</div><div class="uc-product-option-bottom"><p class="uc-vat-note">(부가세 10% 포함)</p></div></div></div></section>`;
  }

  function purchase() {
    const ids = picked();
    const off = ids.reduce((a, id) => a + (C.items[id].origin || C.items[id].price) - C.items[id].price, 0);
    const ready = st.house >= 0 && (ads() || ids.length);
    const row = (k, v) => `<div class="uc-summary-row"><dt>${k}</dt><dd>${v}</dd></div>`;
    const line = '<div class="uc-summary-divider"></div>';
    const method = (id, t) => `<button type="button" class="uc-payment-method${st.method === id ? ' uc-on' : ''}" data-act="method" data-id="${id}" aria-pressed="${st.method === id}"><span class="uc-payment-radio"></span><span>${t}</span></button>`;
    const list = st.open ? `<ul class="cs-drop">${C.houses.map((h, i) => `<li><button type="button" data-act="house" data-i="${i}"${i === st.house ? ' class="is-on"' : ''}>${h}</button></li>`).join('')}</ul>` : '';
    return `<div class="uc-ceo-advertise-buy"><div class="uc-top-fixed-area"><div class="uc-global-header-spacer" aria-hidden="true"></div><header class="uc-header"><h1 class="uc-title">${ads() ? '광고상품' : KIND[kind()]} 구매</h1>`
      + '<button type="button" class="ant-btn ant-btn-default uc-exit" data-act="exit"><span>나가기</span></button></header></div>'
      + '<div class="uc-body"><div class="uc-container"><div class="uc-main">'
      + `<section class="uc-card"><h2 class="uc-card-title uc-card-title-step">${badge(1, st.house >= 0)}<span>지점</span></h2><div class="cs-sel">`
      + `<button type="button" class="cs-select" data-act="open" aria-expanded="${st.open}"><span${house() ? '' : ' class="is-empty"'}>${house() || '지점을 선택해주세요.'}</span>${ico('arrow')}</button>${list}</div></section>`
      + (ads() ? adSection() : '')
      + `<section class="uc-card${ads() ? spot : ''}"><div class="uc-card-title-row"><h2 class="uc-card-title uc-card-title-step">${badge(ads() ? 3 : 2, ids.length)}${ads() ? '<span>부가상품<span class="uc-card-title-option">(선택)</span></span>' : '<span>상품</span>'}</h2>`
      + `${popup ? '' : '<button type="button" class="uc-detail-link" data-act="go" data-s="page"><span>자세히보기</span></button>'}</div><div class="uc-product-option-list">${C.order.filter((id) => ads() || id.startsWith(kind())).map(option).join('')}<p class="uc-vat-note">(부가세 10% 포함)</p></div>`
      + `${ids.includes('blog_premium') ? `<div class="uc-notice cs-gap">${ico('info', 'uc-notice-icon')}<p class="uc-notice-text">${st.method === 'card' ? '결제가 끝나면 바로 키워드와 지점 정보를 적는 신청서가 열립니다.' : '입금이 확인되면 키워드와 지점 정보를 적는 신청서를 알림톡으로 보내 드립니다.'}</p></div>` : ''}</section>`
      + `<section class="uc-card"><h2 class="uc-card-title">결제수단</h2><div class="uc-payment-methods">${method('card', '카드결제')}${method('account', '통장입금')}</div>`
      + `${st.method === 'account' ? `<div class="uc-notice">${ico('info', 'uc-notice-icon')}<p class="uc-notice-text">현금영수증(세금계산서)은, 입금완료 후 발송되는 알림톡을 통해 신청 가능합니다.</p></div>` : ''}</section></div>`
      + '<aside class="uc-summary"><div class="uc-summary-inner"><section class="uc-card uc-summary-card"><div class="uc-summary-section"><h2 class="uc-card-title">주문내용</h2>'
      + `<dl class="uc-summary-list">${row('지점', dd(house()))}${line}${ads() ? `${row('광고상품', AD.name)}${line}${row('이용기간', `먼슬리 플랜 - ${st.months}개월<br>(${period()})`)}${line}` : ''}${row('부가상품', ids.length ? ids.map((id) => `<p class="uc-summary-add-on-name">${C.items[id].name}</p>`).join('') : '-')}</dl></div>`
      + '<div class="uc-summary-divider uc-summary-divider-strong"></div><div class="uc-summary-section"><div class="uc-summary-row-total"><div class="uc-summary-row">'
      + `<dt class="uc-summary-total-label"><span>최종 결제금액</span><span class="uc-summary-vat-note">부가세 10% 포함</span></dt><dd${total() ? '' : ' class="uc-empty"'}><strong>${won(total())}원</strong></dd></div>`
      + (total() ? '<div class="uc-summary-breakdown"><span class="uc-summary-breakdown-bar"></span><div class="uc-summary-breakdown-list">'
        + (ads() ? `<div class="uc-summary-breakdown-row"><span>광고상품</span><span>${won(adPrice())}원</span></div>${ids.length ? '<div class="uc-summary-breakdown-row"><span class="uc-summary-breakdown-subtitle">부가상품</span></div>' : ''}` : '')
        + ids.map((id) => `<div class="uc-summary-breakdown-row"><span${ads() ? ' class="uc-summary-breakdown-add-on-name"' : ''}>${C.items[id].name}</span><span>${won(C.items[id].origin || C.items[id].price)}원</span></div>`).join('')
        + (off ? `<div class="uc-summary-breakdown-row uc-summary-breakdown-discount"><span>(-) 상품할인</span><span>-${won(off)}원</span></div>` : '') + '</div></div>' : '')
      + `</div></div></section><button type="button" class="ant-btn ant-btn-primary uc-pay-button uc-pay-button-desktop" data-act="pay"${ready ? '' : ' disabled'}><span>결제하기</span></button></div></aside></div>`
      + `<footer class="uc-footer"><div class="uc-footer-summary"><span class="uc-footer-name">${dd(house())}</span><span class="uc-footer-months">${ads() ? `${AD.name}<span class="uc-footer-dot"></span>${st.months}개월` : ids.length > 1 ? `${C.items[ids[0]].name} 외 ${ids.length - 1}건` : dd(names())}</span></div>`
      + `<button type="button" class="ant-btn ant-btn-primary uc-pay-button uc-pay-button-mobile" data-act="pay"${ready ? '' : ' disabled'}><span>${total() ? `${won(total())}원 ` : ''}결제하기</span></button></footer></div></div>`;
  }

  // ---------- 구매 화면 위에 뜨는 창 ----------
  const modal = (cls, title, body) => '<div class="ant-modal-mask"></div><div class="ant-modal-wrap"><div role="dialog" aria-modal="true" '
    + `class="ant-modal ${cls}" style="width:416px"><div class="ant-modal-content">${title ? `<div class="ant-modal-header"><div class="ant-modal-title">${title}</div></div>` : ''}<div class="ant-modal-body">${body}</div></div></div></div>`;

  function deposit() {
    const r = (k, v) => `<div class="uc-order-check-row"><span class="uc-order-check-label">${k}</span>${v}</div>`;
    const val = (v) => `<span class="uc-order-check-value">${v}</span>`;
    const line = '<div class="uc-order-check-divider"></div>';
    return modal('uc-order-check-modal', '입금 안내', '<div class="uc-order-check-body"><div class="uc-order-check-title-section"><div class="uc-order-check-title">'
      + `<p class="uc-order-check-title-main">입금 대기중입니다.<br><span class="uc-order-check-title-highlight">${dueDate()}</span>까지 입금해주세요!</p>`
      + `<p class="uc-order-check-title-desc">입금 완료 후, 자동으로 ${ads() ? '캠페인이 진행' : '주문이 접수'}됩니다.</p></div></div><div class="uc-order-check-contents-group"><div class="uc-order-check-contents-inner">`
      + `<div class="uc-order-check-order-box">${r('지점', val(house()))}${ads() ? line + r('광고상품', val(AD.name)) : ''}${picked().length ? line + r('부가상품', val(names())) : ''}</div>`
      + `<div class="uc-order-check-bank-box"><div class="uc-order-check-info-group">${r('예금주', val('주식회사 네오플랫'))}${line}${r('입금은행', val('IBK 기업은행'))}${line}`
      + `${r('계좌번호', `<div class="uc-order-check-account"><span class="uc-order-check-value uc-order-check-account-no">000-000000-00-000</span><span class="uc-order-check-copy">${ico('copy', 'uc-order-check-copy-icon')}<span class="uc-order-check-copy-text">복사</span></span></div>`)}${line}`
      + `${r('입금액', `<strong class="uc-order-check-amount">${won(total())}원</strong>`)}</div></div>`
      + `<div class="uc-order-check-sms-wrap"><span class="uc-order-check-sms-button">${ico('sms', 'uc-order-check-sms-icon')}입금정보 문자 전송</span></div></div>`
      + `<div class="uc-order-check-notice">${ico('info', 'uc-order-check-notice-icon')}<p class="uc-order-check-notice-text">현금영수증(세금계산서)은, 입금 완료 후 발송되는 알림톡을 통해 신청 가능합니다.</p></div>`
      + '<div class="uc-order-check-actions"><button type="button" class="ant-btn ant-btn-primary uc-order-check-confirm-button" data-act="go" data-s="wait"><span>상품관리 바로가기</span></button>'
      + '<button type="button" class="uc-order-check-cancel-link" data-act="go" data-s="pay">주문 취소하기</button></div></div></div>');
  }

  function done() {
    const r = (k, v) => `<div class="uc-buy-completed-row"><span class="uc-buy-completed-label">${k}</span><span class="uc-buy-completed-value">${v}</span></div>`;
    const line = '<div class="uc-buy-completed-divider"></div>';
    const ids = picked();
    const next = ids.map((id) => (ids.length > 1 ? `<b>${C.items[id].name}</b><br>` : '') + C.next[id].replace(/\n/g, '<br>')).join('<br>');
    const rows = ads()
      ? [r('캠페인상태', '진행중'), r('캠페인번호', '12345'), r('광고상품', `${AD.name} · 기간제`), r('이용기간', `먼슬리 플랜 - ${st.months}개월<br>(${period()})`), ...(ids.length ? [`<div class="${spot.trim()}">${r('부가상품', names())}</div>`] : [])]
      : [r('부가상품', names()), r('결제수단', st.method === 'card' ? '카드결제' : '통장입금'), r('결제금액', `${won(total())}원`)];
    return modal('uc-buy-completed-modal', '구매 완료', '<div class="uc-buy-completed-body"><div class="uc-buy-completed-title"><p class="uc-buy-completed-title-main">구매가 완료되었습니다.</p>'
      + `<p class="uc-buy-completed-title-desc">${ads() ? `오늘부터 캠페인이 시작됩니다.${ids.length ? '<br><br>' : ''}` : ''}${next}</p></div><div class="uc-buy-completed-contents"><p class="uc-buy-completed-house-name">${house()}</p>`
      + `<div class="uc-buy-completed-info-group">${rows.join(line)}</div></div>`
      + (ids.includes('blog_premium')
        ? '<div class="cs-two"><button type="button" class="ant-btn ant-btn-primary uc-buy-completed-confirm-button" data-act="go" data-s="form"><span>신청서 작성하기</span></button><button type="button" class="uc-order-check-cancel-link" data-act="go" data-s="mine">나중에 작성하기</button></div></div>'
        : '<button type="button" class="ant-btn ant-btn-primary uc-buy-completed-confirm-button" data-act="go" data-s="mine"><span>확인</span></button></div>'));
  }

  const fail = () => modal('wrap-alert type02', '', `<div class="header"><i class="warning"></i><div class="title pre">결제 오류가 발생했습니다.</div></div><div class="content" style="white-space:pre-wrap">실패 사유 확인 후 조치하시거나, 다른 카드로 결제해주세요.\n(※ 실패 사유 : 카드 한도 초과)</div>`
    + '<div class="bottom"><button type="button" class="ant-btn ant-btn-primary" data-act="go" data-s="pay"><span>확인</span></button></div>');

  // 토스 결제창: 테스트 서버에서 본 항목(간편결제 2, 카드 목록, 상품명, 금액)만 글자로 그린다. 입력 칸은 두지 않는다
  function toss() {
    const t = (list) => list.map((n) => `<button type="button" data-act="go" data-s="done">${n}</button>`).join('');
    return '<div class="ant-modal-mask"></div><div class="cs-toss" role="dialog" aria-modal="true" aria-label="토스페이먼츠 결제창 예시"><header><b>토스페이먼츠 결제창</b><button type="button" data-act="go" data-s="pay">닫기</button></header>'
      + `<div class="cs-toss-in"><h2>결제 방법을 선택해주세요</h2><dl><dt>${[...(ads() ? [AD.name] : []), names()].filter(Boolean).join(', ')}</dt><dd>${won(total())}원</dd></dl><h3>간편결제</h3><div class="cs-ways">${t(['카카오페이', '토스페이'])}</div>`
      + `<h3>신용·체크카드</h3><div class="cs-ways is-3">${t(['신한', '하나', '삼성', '롯데', '토스뱅크', '현대', 'KB국민', '비씨', '농협'])}</div></div></div>`;
  }

  // ---------- 상품관리(/md/ads) ----------
  // 광고상품·임대관리상품 탭과 카드는 실제 화면, 부가상품 탭과 카드의 부가상품 줄은 새로 필요한 것
  function manage(mode) {
    const tab = st.tab || (ads() ? 'ads' : 'add');
    const bought = mode === 'mine';
    const tabs = [['ads', '애드', '광고상품'], ['care', '케어', '임대관리상품'], ['add', '추가', '부가상품']].map(([id, sub, main]) => {
      const on = tab === id;
      const body = `<span class="sub-label">${sub}</span><span class="main-label">${main}</span>${on ? '<div class="tab-ink"></div>' : ''}`;
      return id === 'care' ? `<div class="tab-item">${body}</div>` : `<button type="button" class="tab-item${on ? ' active' : ''}${id === 'add' ? spot : ''}" data-act="tab" data-id="${id}" aria-pressed="${on}">${body}</button>`;
    }).join('');
    const tag = (k, t) => `<div class="ceo-advertise-status-tag tag-${k}">${ico(`tag-${k}`)}<span>${t}</span></div>`;
    const r = (k, v, cls) => `<div class="card-row${cls || ''}"><span class="label">${k}</span><span class="value">${v}</span></div>`;
    const card = (t, body, foot) => `<li><div class="ad-card-item"><div class="card-header"><div class="item-group"><p class="title">${house()}</p></div>${t}</div><div class="card-divider"></div><div class="card-contents-group"><div class="card-contents">${body}</div>${foot || ''}<p class="card-date">${ymd(0)} 등록</p></div></div></li>`;
    const addCard = (id) => {
      const need = id === 'blog_premium' && !st.formed;
      const [k, t] = need ? ['wait', '신청서 대기'] : C.status[id];
      return card(tag(k, t), r('상품', C.items[id].name) + r('결제금액', `${won(C.items[id].price)}원`) + r('다음 할 일', need ? '5일 안에 신청서 작성' : C.todo[id]),
        need ? '<button type="button" class="ant-btn ant-btn-primary" data-act="go" data-s="form"><span>신청서 작성하기</span></button>' : '');
    };
    let cards = '';
    if (bought && tab === 'ads' && ads()) cards = card(tag('progress', '진행중'), r('캠페인번호', '12345') + r('상품', AD.name) + r('과금방식', '기간제') + r('이용기간', period()) + (picked().length ? r('부가상품', names(), spot) : ''));
    if (bought && tab === 'add') cards = picked().map(addCard).join('');
    const label = tab === 'ads' ? '광고상품' : '부가상품';
    const buy = `<button type="button" class="ant-btn ant-btn-primary btn-join" data-act="buy" data-id="${tab}"><span>${label} 구매</span></button>`;
    const pend = mode === 'wait' ? `<span class="tag-deposit-pending"><span class="tag-deposit-pending-content"><span class="tag-deposit-pending-icon">${ico('deposit')}</span><span class="tag-deposit-pending-text">입금 대기 1건</span></span><span class="tag-deposit-pending-arrow">${ico('deposit-arrow')}</span></span>` : '';
    const dot = (k, t, on) => `<div class="filter-item${on ? ' active' : ''}">${k ? `<span class="status-dot dot-${k}${on ? ' active' : ''}"></span>` : ''}<span>${t}</span></div>`;
    return `<div id="content" class="cs-manage"><div id="advertises"><div class="sub-top bottom-shadow"><div class="title">상품관리</div>${popup ? '<button type="button" class="ant-btn ant-btn-default cs-close" data-act="exit"><span>닫기</span></button>' : ''}`
      + `<div class="ceo-product-manage-tabs"><div class="tab-items">${tabs}</div></div></div><div class="inner-content"><div class="wrap-filter"><div class="ant-select"><div class="cs-select">전체 지점${ico('arrow')}</div></div>`
      + `<div class="ceo-status-filter">${[dot('', '전체'), dot('progress', '진행중', true), dot('wait', '대기중', true), dot('end', '종료')].join('<div class="filter-divider"></div>')}</div>`
      + `<div class="wrap-tag-join">${pend}<div class="wrap-btn-join">${cards || pend ? buy : ''}</div></div></div>`
      + (cards ? `<ul>${cards}</ul>` : `<div class="no-data"><div class="title">${pend ? `입금이 확인되면 여기에 표시됩니다.<br>${dueDate()}까지 ${won(total())}원을 입금해주세요.${st.picked.includes('blog_premium') ? '<br>확인 뒤 블로그 신청서를 알림톡으로 보내 드립니다.' : ''}` : `이용중인 ${label}이 없습니다.`}</div>${pend ? '' : buy}</div>`) + '</div></div></div>';
  }

  // ---------- 부가상품 페이지(index.html)가 U사장님 안에 들어간 화면 ----------
  const page = () => `<div class="cs-page"><div id="content" class="cs-manage"><div id="advertises"><div class="sub-top bottom-shadow"><div class="title">부가상품</div><button type="button" class="ant-btn ant-btn-default cs-close" data-act="exit"><span>${ads() ? '구매 화면으로' : '상품관리로'}</span></button></div></div></div>`
    + `<iframe title="부가상품 페이지" src="index.html?in=1#${kind() === 'billy' ? 'video' : 'blog'}"></iframe></div>`;
  // 페이지에서 구매하기를 누르면 그 상품이 선택된 구매 화면으로 간다
  addEventListener('message', (e) => {
    const f = el.querySelector('.cs-page iframe');
    if (!f || e.source !== f.contentWindow || !e.data || e.data.from !== 'addon-page' || !C.items[e.data.p]) return;
    st.p = e.data.p;
    st.picked = ads() ? [...new Set([...st.picked, st.p])] : [st.p];
    go('pay');
  });

  // ---------- 결제 뒤 사장님 휴대폰 ----------
  const chat = (body, btn, next) => `<div class="cs-chat"><header>고방</header><div class="cs-msg"><p>${body.replace(/\n/g, '<br>')}</p><button type="button" data-act="go" data-s="${next}">${btn}</button></div></div>`;
  const alim = () => chat(`[고방U사장님] 블로그 고급형 신청서 안내\n\n${house()} 블로그 고급형 결제가 끝났어요.\n아래 신청서에 키워드와 넣고 싶은 내용을 적어 주세요.\n\n결제 후 5일 안에 적지 않으면 고방이 대신 작성해 발행해요.`, '신청서 작성하기', 'form');
  const alim2 = () => chat(`[고방] 블로그 작성 완료 안내\n\n요청하신 블로그 글이 올라갔어요.\n\n지점: ${house()}\n키워드: 강남역 고시원`, '블로그 글 보기', 'live');

  // 실제 신청서(addon-direct-pay/form.html)와 같은 항목. 지점은 구매 때 고른 값이라 다시 묻지 않는다
  function form() {
    const v = popup ? {} : { deposit: '50만원', rent: '40만원', walk: '강남역 도보 5분', kw1: '강남역 고시원', memo: '주차 가능, 조용한 분위기, 24시간 운영' };
    const input = (id, label, ph) => `<label class="cs-f"><b>${label}</b><input type="text" id="${id}" placeholder="${ph}" value="${v[id] || ''}" autocomplete="off"></label>`;
    const style = (id, t, d, on) => `<label class="cs-style"><input type="radio" name="style" value="${id}"${on ? ' checked' : ''}><span><b>${t}</b>${d}</span></label>`;
    const sec = (t, body, sub) => `<section><h2>${t}</h2>${sub ? `<p class="cs-sub">${sub}</p>` : ''}${body}</section>`;
    return '<div class="cs-form"><h1>블로그 고급형 신청서</h1>'
      + sec('연락처', `<div class="cs-row">${input('name', '이름', '홍길동')}${input('phone', '전화번호', '010-0000-0000')}</div>`, '완료 알림톡이 이 번호로 가요.')
      + sec('지점 정보', `<p class="cs-house">${house()}</p><div class="cs-row">${input('deposit', '보증금', '예: 50만원')}${input('rent', '월세', '예: 40만원')}</div>${input('walk', '도보 정보', '예: 강남역 도보 5분')}`)
      + sec('노출하고 싶은 키워드', `${input('kw1', '키워드 1 (필수)', '예: 마포구고시원')}<div class="cs-row">${input('kw2', '키워드 2', '선택')}${input('kw3', '키워드 3', '선택')}</div>`, '최소 1개, 최대 3개까지 적을 수 있어요.')
      + sec('글 스타일과 요청사항', `<div class="cs-row">${style('A', '설명형', '지점의 특징과 환경을 정보 중심으로 정리해요', true)}${style('B', '후기형', '실제 지낸 느낌을 후기처럼 풀어줘요')}</div>`
        + `<label class="cs-f"><b>꼭 넣고 싶은 내용</b><textarea id="memo" maxlength="300" placeholder="예: 주차 가능, 조용한 분위기, 24시간 운영">${v.memo || ''}</textarea></label>`)
      + `<label class="cs-ok"><input type="checkbox" id="agree"${popup ? '' : ' checked'}><span>입력한 키워드로 네이버 블로그 탭 상단 노출을 목표로 작성되며, 노출 순위와 유지 기간은 달라질 수 있다는 점을 이해했어요.</span></label>`
      + `<button type="button" class="ant-btn ant-btn-primary cs-submit" data-act="go" data-s="formdone"${popup ? ' disabled' : ''}><span>신청서 제출하기</span></button>`
      + `${popup ? '<button type="button" class="uc-order-check-cancel-link cs-later" data-act="go" data-s="mine">나중에 작성하기</button>' : ''}</div>`;
  }
  const formdone = () => '<div class="cs-form is-done"><h1>신청서가 접수됐어요</h1><p>영업일 7일 안에 글을 올리고, 글 주소를 알림톡으로 보내 드려요.<br>바꿀 것이 있으면 고방 채널톡으로 문의해 주세요.</p><button type="button" class="ant-btn ant-btn-primary" data-act="formed"><span>확인</span></button></div>';
  const live = () => {
    const l = C.live[st.p];
    const blog = st.p.startsWith('blog');
    return `<div class="cs-live"><h1>${blog ? '고방 공식 블로그' : '빌리투어 유튜브'}</h1><img src="${l.img}" alt="${l.alt}"></div>`;
  };

  const OVER = { deposit, done, fail, toss };
  const FULL = { start: () => manage('start'), page, wait: () => manage('wait'), mine: () => manage('mine'), alim, form, formdone, alim2, live };

  function draw(first) {
    const top = scrollY;
    el.innerHTML = FULL[st.s] ? FULL[st.s]() : purchase() + (OVER[st.s] ? OVER[st.s]() : '');
    document.body.classList.toggle('is-over', !!OVER[st.s]);
    scrollTo(0, st.s === 'pay' ? top : 0);
    if (first && st.s === 'pay' && ads() && spot) el.querySelector('.cs-spot').scrollIntoView({ block: 'center' });
  }

  function read() {
    const h = new URLSearchParams(location.hash.slice(1));
    const p = C.items[h.get('p')] ? h.get('p') : st.p;
    const r = h.get('r') === 'ads' ? 'ads' : 'add';
    if (!st.picked.includes(p) && (r !== 'ads' || st.r !== r || p !== st.p)) st.picked = [p];
    if (r === 'add') st.picked = [p];
    if (r !== st.r || p !== st.p) st.formed = false;
    st.r = r;
    st.p = p;
    st.s = SCREENS.includes(h.get('s')) ? h.get('s') : 'pay';
    if (st.s === 'deposit' || st.s === 'wait') st.method = 'account';
    if (st.s === 'toss') st.method = 'card';
    if (st.s === 'formdone') st.formed = true;
    if (st.s === 'start') st.formed = false;
    if (st.s !== 'pay' && st.house < 0) st.house = 1;
    st.open = false;
    st.tab = '';
    draw(true);
  }

  const tell = (m) => { if (parent !== window) parent.postMessage({ from: 'checkout-screen', p: st.p, r: st.r, ...m }, location.origin === 'null' ? '*' : location.origin); };
  function go(s) {
    location.replace(`#p=${st.p}&s=${s}&r=${st.r}`); // 뒤로가기에 화면이 쌓이지 않게
    tell({ s });
  }

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) { if (st.open) { st.open = false; draw(); } return; }
    const act = b.dataset.act;
    if (act === 'exit') {
      if (popup) tell({ close: true });
      else if (st.s === 'page') go(ads() ? 'pay' : 'start');
      else go(ads() ? 'start' : 'page');
    }
    else if (act === 'go') go(b.dataset.s);
    else if (act === 'formed') { if (popup) go('mine'); else tell({ next: true }); }
    else if (act === 'tab') { st.tab = b.dataset.id; draw(); }
    else if (act === 'buy') {
      st.r = b.dataset.id;
      if (ads()) go('pay');
      else if (popup) tell({ close: true }); // 팝업 아래가 이미 부가상품 페이지
      else go('page');
    }
    else if (act === 'months') { st.months = Number(b.dataset.id); draw(); }
    else if (act === 'pay') go(st.method === 'card' ? 'toss' : 'deposit');
    else if (act === 'open') { st.open = !st.open; draw(); }
    else if (act === 'house') { st.house = Number(b.dataset.i); st.open = false; draw(); }
    else if (act === 'method') { st.method = b.dataset.id; draw(); }
    else if (act === 'item') {
      const { id } = b.dataset;
      if (ads()) {
        st.picked = st.picked.includes(id) ? st.picked.filter((x) => x !== id) : [...st.picked, id];
        if (!st.picked.includes(st.p) && st.picked.length) [st.p] = st.picked;
      } else {
        st.p = id;
        st.picked = [id];
      }
      draw();
    }
  });
  // 신청서: 첫 키워드와 동의가 채워져야 제출할 수 있다
  el.addEventListener('input', () => {
    const btn = el.querySelector('.cs-submit');
    if (btn) btn.disabled = !el.querySelector('#kw1').value.trim() || !el.querySelector('#agree').checked;
  });
  document.body.classList.toggle('is-popup', popup);
  if (popup) addEventListener('keydown', (e) => { if (e.key === 'Escape') tell({ close: true }); });

  addEventListener('hashchange', read);
  read();
})();
