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
    tab: tabIds.includes(params.get('tab')) ? params.get('tab') : tabIds[0],
    sheet: null, // { kind, productId, product, branches, branchId, loading, paying }
    opener: null,
  };

  // ---------- 페이지 ----------
  function renderPage() {
    if (!data) { root.innerHTML = R.loadFail(); return; }
    root.innerHTML = '<div class="ap-wrap">' + R.head(data.page) + R.tabs(data.tabs, state.tab)
      + data.tabs.map((t) => R.panel(t, data, t.id === state.tab)).join('') + '</div>';
    // 기본 탭이 아닌 패널 블록은 바로 보인다(패널 fade와 겹치지 않게, §10.8)
    root.querySelectorAll('.ap-panel[hidden] .reveal').forEach((el) => el.classList.add('in'));
    watchReveal();
  }

  function watchReveal() {
    const els = root.querySelectorAll('.reveal:not(.in)');
    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.14 });
    els.forEach((el) => io.observe(el));
  }

  function selectTab(id, focus) {
    if (id === state.tab) return;
    state.tab = id;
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
    });
    api.track('addon_tab_view', { tab: id });
  }

  // ---------- 시트 ----------
  function drawSheet() {
    const s = state.sheet;
    body.innerHTML = R.sheet(s, data);
    const t = body.querySelector('#ap-sheet-title');
    if (t) t.focus({ preventScroll: true });
  }

  async function openSheet(productId, opener) {
    const product = data.products[productId];
    state.opener = opener || null;
    state.sheet = { kind: 'order', productId, product, branches: [], branchId: '', loading: true, paying: false };
    api.track('addon_buy_click', { product_id: productId, tier: product.tier, tab: product.tab });
    wrap.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    drawSheet();
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('is-open')));

    const branches = await api.getMyBranches();
    if (!state.sheet || state.sheet.productId !== productId) return;
    Object.assign(state.sheet, {
      branches,
      loading: false,
      kind: branches.length ? 'order' : 'empty',
      branchId: branches.length === 1 ? branches[0].id : '',
    });
    drawSheet();
  }

  function closeSheet() {
    if (!state.sheet || state.sheet.paying) return;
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

  async function pay() {
    const s = state.sheet;
    if (!s || s.paying || !s.branchId) return;
    s.paying = true;
    drawSheet();
    const payload = { productId: s.productId, branchId: s.branchId, qty: 1 };
    api.track('addon_checkout_start', { product_id: s.productId, branch_id: s.branchId, qty: 1 });
    let res;
    try { res = await api.createAddonOrder(payload); } catch (e) { res = { ok: false, reason: 'network' }; }
    s.paying = false;
    if (res.ok) {
      s.kind = 'done';
      api.track('addon_purchase_done', { order_id: res.orderId, product_id: s.productId, branch_id: s.branchId });
      if (s.productId === 'blog_premium') api.track('addon_keyword_guide_view', { order_id: res.orderId });
    } else {
      s.kind = 'fail';
      api.track('addon_purchase_fail', { product_id: s.productId, branch_id: s.branchId, reason: res.reason });
    }
    drawSheet();
  }

  // ---------- 이벤트 ----------
  root.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'tab') selectTab(el.dataset.tab, false);
    else if (act === 'buy') openSheet(el.dataset.product, el);
    else if (act === 'reload') location.reload();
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
    if (e.target.classList.contains('ap-dim')) { closeSheet(); return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act;
    if (act === 'sheet-close') closeSheet();
    else if (act === 'pay') pay();
    else if (act === 'retry') { state.sheet.kind = 'order'; drawSheet(); }
    else if (act === 'branch-register') {
      e.preventDefault(); // 실제: U사장님 지점 등록 화면 주소
      api.track('addon_branch_register_click', {});
    }
  });

  wrap.addEventListener('change', (e) => {
    if (e.target.dataset.act !== 'branch' || !state.sheet) return;
    state.sheet.branchId = e.target.value;
    api.track('addon_branch_select', { product_id: state.sheet.productId, branch_id: e.target.value });
    drawSheet();
    const sel = body.querySelector('#ap-branch');
    if (sel) sel.focus();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.sheet) closeSheet();
  });

  document.documentElement.classList.remove('no-js');
  renderPage();
})();
