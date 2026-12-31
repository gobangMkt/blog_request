// 결제 흐름 예시의 바깥 틀: 상품 고르기, 세 줄 흐름표, 안쪽 창, 단계 설명, 새로 필요한 것 모음.
(function () {
  const C = window.CHECKOUT;
  const root = document.getElementById('cg');
  const LANES = [['owner', '사장님'], ['sys', 'U사장님'], ['team', '고방 마케팅팀']];
  const PHONE = ['alim', 'form', 'formdone', 'alim2', 'live'];
  // 부가상품만 구매: 부가상품 페이지 위에 구매 팝업이 뜨는 화면들
  const LAYER = ['page', 'pay', 'toss', 'deposit', 'fail', 'done', 'form', 'formdone'];
  let q = new URLSearchParams(location.search);
  const st = { r: q.get('r') || (q.has('p') || q.has('s') ? 'add' : 'ads'), p: C.items[q.get('p')] ? q.get('p') : 'blog_premium', i: 0, s: 'start', pc: innerWidth > 1100 };

  if (!C.routes[st.r]) st.r = 'ads';
  const steps = () => C.steps[st.r][st.p];
  const step = () => steps()[st.i];
  const sysOf = (x, id) => x.sys.filter((y) => !y.only || y.only.includes(id));
  const views = (x) => (x.views ? x.views.map((v) => v.s) : [x.screen]);

  root.innerHTML = '<header class="cg-head"><h1>U사장님 결제 흐름에서 부가상품이 들어가는 자리</h1><p>U사장님 화면을 옮기고 새로 필요한 화면을 더한 예시예요. 실제 화면인지 제안인지는 화면 위에 적어 두었어요. 사는 길 2가지와 상품을 고른 뒤, 화면 속 버튼이나 아래 단계를 눌러 끝까지 볼 수 있어요. 실제 결제는 되지 않아요.</p>'
    + '<div class="cg-routes" role="group" aria-label="사는 길"></div>'
    + '<div class="cg-tabs" role="group" aria-label="상품"></div></header><div class="cg-flow" tabindex="0" role="region" aria-label="단계별 흐름"></div>'
    + '<p class="cg-key"><span><i></i>주황색 칸: U사장님에 새로 필요한 것이 있는 단계</span><span><i class="is-spot"></i>보라색 테두리: 화면에서 부가상품이 들어가는 자리</span></p><div class="cg-body"><section class="cg-stage"><div class="cg-bar"></div><div class="cg-frame"><iframe title="사장님이 보는 화면"></iframe></div><div class="cg-ops"></div></section><section class="cg-info" aria-live="polite"></section></div>'
    + '<section class="cg-need cg-alim"></section><section class="cg-need cg-dev"></section>';
  const $ = (s) => root.querySelector(s);
  const frame = $('iframe');
  const box = $('.cg-frame');

  const list = (a) => `<ul>${a.map((t) => `<li>${t}</li>`).join('')}</ul>`;
  const sysList = (a) => `<ul class="cg-sys">${a.map((x) => `<li><span class="cg-k is-${x.k}">${C.kinds[x.k]}</span><div><b>${x.t}</b>${x.d ? `<p>${x.d}</p>` : ''}</div></li>`).join('')}</ul>`;

  function flow() {
    const ss = steps();
    const has = (x) => sysOf(x, st.p).some((y) => y.k === 'must');
    const head = ss.map((x, i) => `<th scope="col"${i === st.i ? ' class="is-on"' : ''}><button type="button" data-act="step" data-i="${i}"${i === st.i ? ' aria-current="step"' : ''}>${i + 1}. ${x.name}</button></th>`).join('');
    const rows = LANES.map(([k, t]) => `<tr><th scope="row">${t}</th>${ss.map((x, i) => `<td${i === st.i ? ' class="is-on"' : ''}>${x.lane[k] ? `<span class="cg-cell is-${k}${k === 'sys' && has(x) ? ' is-must' : ''}">${x.lane[k]}</span>` : ''}</td>`).join('')}</tr>`).join('');
    $('.cg-flow').innerHTML = `<table><thead><tr><td></td>${head}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  const layered = () => st.r === 'add' && LAYER.includes(st.s);
  const isPhone = () => PHONE.includes(st.s) && !layered();
  let synced = false; // 안쪽 창이 먼저 움직였으면 다시 불러오지 않는다

  function fit() {
    if (box.hidden) return;
    const w = (PHONE.includes(st.s) && !layered()) || !st.pc ? 390 : 1280;
    const h = w === 390 ? 760 : 1000;
    const k = Math.min(1, box.parentElement.clientWidth / w);
    frame.style.cssText = `width:${w}px;height:${h}px;transform:scale(${k})`;
    box.style.cssText = `width:${Math.floor(w * k)}px;height:${Math.floor(h * k)}px`;
  }

  let drawn = false;
  let popping = false;
  let loads = 0;
  function draw() {
    const x = step();
    $('.cg-routes').innerHTML = Object.entries(C.routes).map(([id, [t, d]]) => `<button type="button" data-act="route" data-id="${id}" aria-pressed="${id === st.r}"><b>${t}</b><span>${d}</span></button>`).join('');
    const ops = x.screen === 'ops';
    $('.cg-tabs').innerHTML = C.order.map((id) => `<button type="button" data-act="item" data-id="${id}" aria-pressed="${id === st.p}">${C.items[id].name}</button>`).join('');
    flow();
    const seg = (act, on, t, attr) => `<button type="button" data-act="${act}" ${attr} aria-pressed="${on}">${t}</button>`;
    $('.cg-bar').innerHTML = `<h2>${ops ? '우리 팀이 실제로 하는 일' : '사장님이 보는 화면'}</h2>`
      + (ops ? '' : ((o) => `<span class="cg-origin is-${o[0]}">${o[1]}</span>`)(C.origin(st.r, st.s)))
      + (x.views ? `<div class="cg-seg">${x.views.map((v) => seg('view', v.s === st.s, v.t, `data-s="${v.s}"`)).join('')}</div>` : '')
      + (!ops && !isPhone() ? `<div class="cg-seg">${seg('pc', st.pc, 'PC', 'data-v="1"')}${seg('pc', !st.pc, '휴대폰', 'data-v=""')}</div>` : '');
    box.hidden = ops;
    $('.cg-ops').innerHTML = ops ? `<ol>${x.ops.map((o) => `<li><span class="cg-who">${o.who}</span><b>${o.t}</b>${o.hand ? '<em>손으로 하는 일</em>' : ''}${o.d ? `<p>${o.d}</p>` : ''}</li>`).join('')}</ol>` : '';
    if (!ops) {
      const url = layered() ? `index.html?in=1&p=${st.p}&s=${st.s}#${st.p.startsWith('billy') ? 'video' : 'blog'}` : `checkout-screen.html#p=${st.p}&s=${st.s}&r=${st.r}`;
      if (!frame.src) frame.src = url;
      else if (!synced && frame.dataset.url !== url) frame.contentWindow.location.replace(layered() ? url.replace('#', `&n=${++loads}#`) : url); // 같은 주소여도 새로 불러오게
      frame.dataset.url = url;
      fit();
    }
    const part = (t, html) => `<section><h3>${t}</h3>${html}</section>`;
    $('.cg-info').innerHTML = `<h2>${st.i + 1}. ${x.name}</h2>${part('사장님', x.owner.length ? list(x.owner) : '<p class="cg-none">할 일 없음</p>')}`
      + part('U사장님(개발)', sysOf(x, st.p).length ? sysList(sysOf(x, st.p)) : '<p class="cg-none">할 일 없음</p>')
      + part('고방 마케팅팀', x.team.length ? list(x.team) : '<p class="cg-none">할 일 없음</p>')
      + `<div class="cg-move"><button type="button" data-act="step" data-i="${st.i - 1}"${st.i ? '' : ' disabled'}>이전</button><button type="button" class="is-main" data-act="step" data-i="${st.i + 1}"${st.i < steps().length - 1 ? '' : ' disabled'}>다음 단계</button></div>`;
    const u = new URLSearchParams({ r: st.r, p: st.p, s: ops ? x.id : st.s });
    if (location.search !== `?${u}`) history[drawn && !popping ? 'pushState' : 'replaceState'](null, '', `?${u}`); // 뒤로가기 = 바로 전 화면
    drawn = true;
  }

  // 새로 필요한 것: 네 상품에서 겹치는 항목은 한 줄로 모은다
  function need() {
    const map = new Map();
    C.order.forEach((id) => C.steps[st.r][id].forEach((x) => sysOf(x, id).forEach((y) => {
      if (y.k === 'now') return;
      const m = map.get(y.t) || { ...y, at: x.name, ids: [] };
      if (!m.ids.includes(id)) m.ids.push(id);
      map.set(y.t, m);
    })));
    const tbl = (k) => [...map.values()].filter((m) => m.k === k).map((m) => `<tr><td>${m.at}</td><td><b>${m.t}</b>${m.d ? `<p>${m.d}</p>` : ''}</td><td>${m.ids.length === 4 ? '전체' : m.ids.map((id) => C.items[id].name).join(', ')}</td></tr>`).join('');
    const one = (k, t) => `<h3>${t}</h3><div class="cg-scroll" tabindex="0" role="region" aria-label="${t}"><table><thead><tr><th>단계</th><th>내용</th><th>상품</th></tr></thead><tbody>${tbl(k)}</tbody></table></div>`;
    $('.cg-dev').innerHTML = `<h2>U사장님 개발에서 필요한 것</h2>${one('must', st.r === 'ads' ? '지금 흐름에 새로 필요' : '부가상품만 팔려면 새로 필요')}${one('nice', '있으면 손일이 줄어듦')}`;
  }

  // 결제가 끝나면 누구에게 무엇을 보내는지
  $('.cg-alim').innerHTML = '<h2>결제가 끝나면 보낼 알림톡</h2><p>받는 사람은 결제한 지점의 사장님 휴대폰이에요. 카드는 결제 직후, 통장입금은 입금이 확인되면 보내요.</p>'
    + '<div class="cg-scroll" tabindex="0" role="region" aria-label="결제가 끝나면 보낼 알림톡"><table><thead><tr><th>상품</th><th>보낼 문구</th><th>지금</th></tr></thead><tbody>'
    + C.order.map((id) => { const a = C.alim[id]; return `<tr><td>${C.items[id].name}</td><td><b>[고방U사장님] ${a.t}</b><p>${a.b.replace(/\n+/g, '<br>')}</p>${a.btn ? `<p>버튼: ${a.btn}</p>` : ''}</td><td>${a.now}</td></tr>`; }).join('')
    + '</tbody></table></div>';

  function goStep(i, s) {
    st.i = Math.max(0, Math.min(steps().length - 1, i));
    st.s = s || step().screen;
    draw();
    const on = $('.cg-flow th.is-on');
    const f = $('.cg-flow');
    f.scrollLeft = on.offsetLeft - f.clientWidth / 2 + on.offsetWidth / 2;
  }

  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const act = b.dataset.act;
    if (act === 'step') goStep(Number(b.dataset.i));
    else if (act === 'view') { st.s = b.dataset.s; draw(); }
    else if (act === 'pc') { st.pc = !!b.dataset.v; draw(); }
    else if (act === 'route') { st.r = b.dataset.id; need(); goStep(0); }
    else if (act === 'item') { st.p = b.dataset.id; goStep(0); }
  });

  // 안쪽 창에서 누른 결과를 단계에 맞춘다
  addEventListener('message', (e) => {
    if (e.source !== frame.contentWindow || !e.data || !['checkout-screen', 'addon-page'].includes(e.data.from)) return;
    if (C.routes[e.data.r] && e.data.r !== st.r) { st.r = e.data.r; need(); }
    if (e.data.p && e.data.p !== st.p) st.p = e.data.p; // 안쪽에서 일반형·고급형을 바꿨을 때
    if (e.data.next) { goStep(st.i + 1); return; }
    if (e.data.to) { // 단계 id 또는 화면 이름
      const k = steps().findIndex((x) => x.id === e.data.to || views(x).includes(e.data.to));
      if (k >= 0) goStep(k, steps()[k].id === e.data.to ? undefined : e.data.to);
      return;
    }
    const i = steps().findIndex((x) => views(x).includes(e.data.s));
    if (i < 0) return;
    synced = true;
    goStep(i, e.data.s);
    synced = false;
  });
  addEventListener('resize', fit);

  function fromUrl() {
    const s0 = q.get('s');
    const i0 = steps().findIndex((x) => x.id === s0 || views(x).includes(s0));
    need();
    goStep(i0 < 0 ? 0 : i0, i0 >= 0 && views(steps()[i0]).includes(s0) ? s0 : undefined);
  }
  addEventListener('popstate', () => {
    q = new URLSearchParams(location.search);
    st.r = C.routes[q.get('r')] ? q.get('r') : st.r;
    st.p = C.items[q.get('p')] ? q.get('p') : st.p;
    popping = true;
    fromUrl();
    popping = false;
  });
  fromUrl();
})();
