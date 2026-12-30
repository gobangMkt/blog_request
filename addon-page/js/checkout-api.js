// 측정 이벤트. 실제: GA4·자체 로그로 보낸다. 이름은 기획 명세 그대로.
// 결제는 U사장님 구매 화면이 맡는다(app.js buy). 이 페이지는 상품 ID만 넘긴다.
(function () {
  const params = new URLSearchParams(location.search);

  function track(name, data) {
    if (window.gtag) window.gtag('event', name, data || {});
    if (params.has('debug')) console.log('[addon]', name, data || {});
  }

  window.AddonApi = { track };
})();
