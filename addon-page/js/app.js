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
    sheet: null, // { kind, productId, product, branches, branchId, loading, paying }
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
    // 기본 탭이 아닌 패널 블록은 바로 보인다(패널 fade와 겹치지 않게, §10.8)
    root.querySelectorAll('.ap-panel[hidden] .reveal').forEach((el) => el.classList.add('in'));
    watchReveal();
    watchFloat();
    window.AddonMedia.init(root, { play: R.I.play, pause: R.I.pause });
    initProof();
    window.AddonMotion.init(root);
  }

  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = () => (reduced() ? 'auto' : 'smooth');

  // ---------- 히어로 폰 캐러셀 (§10.13 .ap-proof) ----------
  const PROOF_MS = 3800; // 검색어 타자 + 강조 테두리를 읽을 시간(§10.14 3)
  const PROOF_REST_MS = 6000;
  const proofItems = (fig) => data.tabs.find((t) => t.id === fig.dataset.tab).hero.proof.items;

  function setProof(fig, i) {
    const items = proofItems(fig);
    const n = (i + items.length) % items.length;
    fig.dataset.i = String(n);
    fig.querySelectorAll('.ap-phone-img').forEach((img, k) => img.classList.toggle('is-on', k === n));
    fig.querySelectorAll('.ap-dot').forEach((d, k) => {
      d.classList.toggle('is-on', k === n);
      d.setAttribute('aria-current', String(k === n));
    });
    fig.querySelector('.ap-proof-cap').innerHTML = R.proofCap(items[n]);
    window.AddonMotion.proof(fig, items[n]);
  }

  // 손으로 넘기면 잠시 자동 넘김을 쉰다
  const restProof = (fig) => { fig.dataset.rest = String(Date.now() + PROOF_REST_MS); };
  const stepProof = (fig, dir) => { setProof(fig, Number(fig.dataset.i) + dir); restProof(fig); };

  function initProof() {
    const figs = root.querySelectorAll('.ap-proof');
    const seen = new Set();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      }, { threshold: 0.3 });
      figs.forEach((f) => io.observe(f));
    }
    figs.forEach((fig) => {
      const phone = fig.querySelector('.ap-phone');
      let x0 = null;
      phone.addEventListener('pointerdown', (e) => { x0 = e.clientX; });
      phone.addEventListener('pointerup', (e) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 40) { fig.dataset.swiped = '1'; stepProof(fig, dx < 0 ? 1 : -1); }
      });
      phone.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        stepProof(fig, e.key === 'ArrowRight' ? 1 : -1);
      });
    });
    // 자동 넘김: 움직임 줄이기·숨은 탭·화면 밖·쉬는 중이면 멈춘다
    if (reduced()) return;
    setInterval(() => {
      if (document.hidden) return;
      figs.forEach((fig) => {
        const visible = !fig.closest('.ap-panel').hidden && (!('IntersectionObserver' in window) || seen.has(fig));
        if (visible && Date.now() > Number(fig.dataset.rest || 0)) setProof(fig, Number(fig.dataset.i) + 1);
      });
    }, PROOF_MS);
  }

  function openZoom(btn) {
    const fig = btn.closest('.ap-proof');
    if (fig.dataset.swiped) { delete fig.dataset.swiped; return; }
    restProof(fig);
    state.opener = btn;
    state.sheet = { kind: 'zoom', shot: proofItems(fig)[Number(fig.dataset.i)], paying: false };
    showSheet();
  }

  // 주 CTA: 같은 탭 가격 섹션으로 이동하고 첫 카드 이름에 포커스(§10.13 .ap-cta)
  function toPrice(tabId, where) {
    const sec = document.getElementById('price-' + tabId);
    sec.scrollIntoView({ behavior: smooth(), block: 'start' });
    const name = sec.querySelector('.ap-card h3');
    setTimeout(() => name.focus({ preventScroll: true }), smooth() === 'smooth' ? 450 : 0);
    api.track('addon_to_price', { tab: tabId, from: where });
  }

  // 떠 있는 CTA: 히어로·가격·마무리 중 하나라도 보이면 숨긴다(§10.13 .ap-float)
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

  function watchReveal() {
    const els = root.querySelectorAll('.reveal:not(.in)');
    // 검수용 아티팩트는 썸네일·첫 화면에 다 보여야 해서 등장 효과를 끈다
    if (window.AP_STATIC || !('IntersectionObserver' in window)) { els.forEach((el) => el.classList.add('in')); return; }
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
      // 새로 연 패널은 히어로가 보이는 상태라 떠 있는 CTA를 먼저 내려 둔다(관찰 콜백이 오기 전 깜빡임 방지)
      if (on) p.querySelector('.ap-float').classList.remove('is-on');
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
    showSheet();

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

  function showSheet() {
    wrap.hidden = false;
    wrap.classList.remove('is-closing');
    document.documentElement.style.overflow = 'hidden';
    drawSheet();
    requestAnimationFrame(() => requestAnimationFrame(() => wrap.classList.add('is-open')));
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
    else if (act === 'loop-toggle') window.AddonMedia.toggle(root, el.dataset.loop);
    else if (act === 'proof-zoom') openZoom(el);
    else if (act === 'proof-dot') { const f = el.closest('.ap-proof'); setProof(f, Number(el.dataset.i)); restProof(f); }
    else if (act === 'to-price') toPrice(el.dataset.tab, el.dataset.where);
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
