// 결제 API를 붙일 자리. 화면 코드(render.js·app.js)는 이 파일의 함수만 부른다.
// 지금은 가짜 응답이다. 실제 연동 때 아래 두 함수의 몸통만 U사장님 API 호출로 바꾼다.
//
// 시험용 주소 값: ?mock=empty (지점 0개) · ?mock=fail (결제 실패)
(function () {
  const params = new URLSearchParams(location.search);
  // 검수 화면(아티팩트)은 주소 뒤 값을 못 넘겨서 window.AP_MOCK으로도 받는다
  const mockMode = () => window.AP_MOCK || params.get('mock') || '';

  // 가짜 지점(승인된 지점만 목록에 둔다는 기획 전제). 실제 지점명 아님.
  const DEMO_BRANCHES = [
    { id: '10001', name: '샘플하우스 신촌점' },
    { id: '10002', name: '샘플리빙 강남역 2호점 여성전용 프리미엄 고시원' },
    { id: '10003', name: '샘플스테이 노량진점' },
  ];

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // 내 지점 목록. 실제: 로그인한 사장님의 승인된 지점 [{ id, name }]
  async function getMyBranches() {
    await wait(300);
    return mockMode() === 'empty' ? [] : DEMO_BRANCHES.slice();
  }

  // 주문 생성 + 결제. 금액은 넘기지 않는다(서버가 productId로 정한다).
  // 실제: { ok: true, orderId } 또는 { ok: false, reason }
  async function createAddonOrder(payload) {
    await wait(900);
    if (mockMode() === 'fail') return { ok: false, reason: 'demo_fail' };
    return { ok: true, orderId: 'DEMO-' + Date.now(), productId: payload.productId };
  }

  // 블로그 고급형 신청서 제출. 실제: 지금 폼의 접수(addon-direct-pay submitForm)와 같은 항목을 orderId와 함께 저장
  async function submitKeywordForm() {
    await wait(700);
    return { ok: true };
  }

  // 측정 이벤트. 실제: GA4·자체 로그로 보낸다. 이름은 기획 명세 그대로.
  function track(name, data) {
    if (window.gtag) window.gtag('event', name, data || {});
    if (params.has('debug')) console.log('[addon]', name, data || {});
  }

  window.AddonApi = { getMyBranches, createAddonOrder, submitKeywordForm, track };
})();
