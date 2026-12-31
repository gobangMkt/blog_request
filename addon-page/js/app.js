// 상태와 동작. 버튼은 모두 data-act로 찾는다. 그리기는 AddonRender, 결제·지점은 AddonApi.
(function () {
  const data = window.ADDON_DATA;
  const R = window.AddonRender;
  const api = window.AddonApi;
  const root = document.getElementById('ap-root');
  const wrap = document.getElementById('ap-sheet');
  const body = wrap.querySelector('.ap-sheet-body');

  const tabIds = data ? data.tabs.map((t) => t.id) : [];
  const params = new URLSearchParams(location.search);
  const state = {
    tab: [params.get('tab'), location.hash.slice(1)].find((t) => tabIds.includes(t)) || tabIds[0],
    sheet: null, // { kind: 'zoom', shot }
    opener: null,
  };

  // ---------- 페이지 ----------
  // 탭 = 상품 라인 = 키컬러 1세트(§10.15 1). 본문·시트가 같은 탭 색을 따른다
  function setTone(id) {
    root.dataset.tone = id;
    wrap.dataset.tone = id;
  }

  function renderPage() {
    if (!data) { root.innerHTML = R.loadFail(); return; }
    setTone(state.tab);
    root.innerHTML = R.tabs(data.tabs, state.tab)
      + data.tabs.map((t) => R.panel(t, data, t.id === state.tab)).join('');
    watchFloat();
    window.AddonMedia.init(root, { play: R.I.play, pause: R.I.pause });
    window.AddonReveal.init(root);
  }

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = () => (reduced() ? 'auto' : 'smooth');

  // ---------- 검색 화면 확대 (§10.19 .ap-proof·.ap-mchip → §10.5 확대 시트) ----------
  function openZoom(btn) {
    const tab = data.tabs.find((t) => t.id === btn.dataset.tab);
    state.opener = btn;
    state.sheet = { kind: 'zoom', shot: tab.proof.items[Number(btn.dataset.i)] };
    showSheet();
  }

  // 주 CTA: 같은 탭 가격 섹션으로 이동하고 첫 카드 이름에 포커스(§10.16 .ap-cta)
  function toPrice(tabId, where) {
    const sec = document.getElementById('price-' + tabId);
    sec.scrollIntoView({ behavior: smooth(), block: 'start' });
    const name = sec.querySelector('.ap-tcard h3');
    setTimeout(() => name.focus({ preventScroll: true }), smooth() === 'smooth' ? 450 : 0);
    api.track('addon_to_price', { tab: tabId, from: where });
  }

  // 보조 버튼: 같은 탭의 다른 구간(동네 장면·만드는 방법)으로 이동(§10.18)
  function toSec(id) {
    const sec = document.getElementById(id);
    if (sec) sec.scrollIntoView({ behavior: smooth(), block: 'start' });
  }

  // 떠 있는 알약: 히어로·가격·마무리 중 하나라도 보이면 숨긴다(§10.19 5)
  function watchFloat() {
    if (!('IntersectionObserver' in window)) return;
    root.querySelectorAll('.ap-panel').forEach((panel) => {
      const fl = panel.querySelector('.ap-float');
      const targets = panel.querySelectorAll('.ap-hero, .ap-pricing, .ap-final');
      const seen = new Set();
      const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
        const on = seen.size === 0;
        fl.classList.toggle('is-on', on);
        fl.setAttribute('aria-hidden', String(!on));
        fl.querySelector('button').tabIndex = on ? 0 : -1;
      }, { threshold: 0 });
      targets.forEach((t) => io.observe(t));
    });
  }

  function selectTab(id, focus) {
    if (id === state.tab) return;
    state.tab = id;
    setTone(id);
    root.querySelectorAll('.ap-tab').forEach((b) => {
      const on = b.dataset.tab === id;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    root.querySelectorAll('.ap-panel').forEach((p) => {
      const on = p.id === 'panel-' + id;
      p.hidden = !on;
      p.classList.toggle('is-shown', on);
      // 새로 연 패널은 머리가 보이는 상태라 떠 있는 CTA를 먼저 내려 둔다(관찰 콜백이 오기 전 깜빡임 방지)
      if (on) p.querySelector('.ap-float').classList.remove('is-on');
    });
    window.AddonReveal.refresh(root);
    api.track('addon_tab_view', { tab: id });
  }

  // ---------- 시트 ----------
  function drawSheet() {
    const s = state.sheet;
    body.innerHTML = R.sheet(s, data);
    body.scrollTop = 0;
    const t = body.querySelector('#ap-sheet-title');
    if (t) t.focus({ preventScroll: true });
  }

  // ---------- 구매 팝업 ----------
  // 구매하기 = U사장님 구매 화면을 그 상품이 선택된 채로 이 페이지 위에 띄운다.
  // 결제 흐름 예시 안에 들어가 있을 때(?in=1)는 바깥 화면이 구매 화면으로 넘어간다
  function buy(productId) {
    const product = data.products[productId];
    api.track('addon_buy_click', { product_id: productId, tier: product.tier, tab: product.tab });
    if (params.has('in') && parent !== window) parent.postMessage({ from: 'addon-page', p: productId }, location.origin === 'null' ? '*' : location.origin);
    else openPay(productId, product.fullName);
  }

  let pay = null;
  function openPay(productId, name) {
    if (pay) return;
    const opener = document.activeElement;
    pay = document.createElement('div');
    pay.className = 'ap-pay-wrap';
    pay.innerHTML = `<div class="ap-dim"></div><iframe class="ap-pay-win" title="${name} 구매" src="checkout-screen.html?popup=1#p=${productId}&s=pay"></iframe>`;
    pay.opener = opener;
    pay.querySelector('.ap-dim').addEventListener('click', closePay);
    const frame = pay.querySelector('iframe');
    frame.addEventListener('load', () => frame.contentWindow.focus());
    document.body.append(pay);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(() => requestAnimationFrame(() => pay && pay.classList.add('is-open')));
  }

  function closePay() {
    if (!pay) return;
    const { opener } = pay;
    pay.remove();
    pay = null;
    document.documentElement.style.overflow = '';
    if (opener) opener.focus({ preventScroll: true });
  }

  // 나가기·Esc·구매 완료의 확인을 누르면 안쪽 화면이 알려 준다
  addEventListener('message', (e) => {
    if (!pay || e.source !== pay.querySelector('iframe').contentWindow || !e.data || e.data.from !== 'checkout-screen') return;
    if (e.data.close || e.data.next) closePay();
  });

  function showSheet() {
    wrap.hidden = false;
    wrap.classList.remove('is-closing');
    document.documentElement.style.overflow = 'hidden';
    drawSheet();
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('is-open')));
  }

  function closeSheet() {
    if (!state.sheet) return;
    wrap.classList.remove('is-open');
    wrap.classList.add('is-closing');
    setTimeout(() => {
      wrap.hidden = true;
      wrap.classList.remove('is-closing');
      body.innerHTML = '';
      document.documentElement.style.overflow = '';
      if (state.opener) state.opener.focus();
      state.sheet = null;
    }, 180);
  }

  // ---------- 이벤트 ----------
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'tab') selectTab(el.dataset.tab, false);
    else if (act === 'way-tab') selectWay(el, false);
    else if (act === 'buy') buy(el.dataset.product);
    else if (act === 'loop-toggle') window.AddonMedia.toggle(root, el.dataset.loop);
    else if (act === 'shot-zoom') openZoom(el);
    else if (act === 'to-price') toPrice(el.dataset.tab, el.dataset.where);
    else if (act === 'to-sec') toSec(el.dataset.to);
    else if (act === 'reload') location.reload();
  });

  // 영상 등급 탭(§10.19 17): 같은 묶음 안에서 선택 칸과 패널 하나만 켠다
  function selectWay(btn, focus) {
    const list = btn.closest('[role="tablist"]');
    list.querySelectorAll('[data-act="way-tab"]').forEach((b) => {
      const on = b === btn;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(b.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
    if (focus) btn.focus();
  }

  root.addEventListener('keydown', (e) => {
    const w = e.target.closest('[data-act="way-tab"]');
    if (w && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      const bs = [...w.closest('[role="tablist"]').querySelectorAll('[data-act="way-tab"]')];
      const i = bs.indexOf(w);
      selectWay(bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length], true);
      return;
    }
  });

  root.addEventListener('keydown', (e) => {
    const el = e.target.closest('[data-act="tab"]');
    if (!el || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const i = tabIds.indexOf(state.tab);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabIds.length - 1
      : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabIds.length) % tabIds.length;
    selectTab(tabIds[next], true);
  });

  wrap.addEventListener('click', (e) => {
    if (e.target.classList.contains('ap-dim') || e.target.closest('[data-act="sheet-close"]')) closeSheet();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (pay) closePay(); else closeSheet();
  });

  document.documentElement.classList.remove('no-js');
  renderPage();
})();
