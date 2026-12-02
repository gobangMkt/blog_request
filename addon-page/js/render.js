// 그리기 전용. 데이터와 상태를 받아 HTML 문자열만 돌려준다(이벤트·상태 변경 없음).
// 판정(어느 상태인지)은 app.js가, 스크롤 연출은 reveal.js가 한다.
// 비트 순서·부품은 docs/design-system.md §10.18(8판, 비트 장면형).
(function () {
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const won = (n) => new Intl.NumberFormat('ko-KR').format(n);
  const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
  // 문구 표시: \n 줄바꿈, **강조** (products.js 머리 주석)
  const fmt = (t) => esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\n/g, '<br>');
  const plain = (t) => String(t).replace(/\*\*/g, '').replace(/\n/g, ' ');
  // 만원 단위 표기(70000 → 7만원)
  const man = (n) => (n % 10000 === 0 ? `${n / 10000}만원` : `${won(n)}원`);

  // 아이콘: viewBox 20, fill 전용 단색(스킬 icon-design). 기능 표시에만 쓴다
  const I = {
    check: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.2 14.6 3.9 10.3l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4z"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 4h2v5h5v2h-5v5H9v-5H4V9h5z"/></svg>',
    out: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3h6v6h-2V6.4l-6.3 6.3-1.4-1.4L13.6 5H11zM4 5h5v2H5v8h8v-4h2v6H3V5z"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 13.4-5.7-5.7 1.4-1.4 4.3 4.3 4.3-4.3 1.4 1.4z"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"/></svg>',
    bigCheck: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 15.2 3.2 10.4l1.5-1.5L8 12.2l7.3-7.3 1.5 1.5z"/></svg>',
    bang: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v9H9zM9 14.5h2v2.5H9z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"/></svg>',
    play: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5v13L16.5 10z"/></svg>',
    store: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14l1 4.5c0 1.3-.9 2.3-2.2 2.4V17H4.2V9.9C2.9 9.8 2 8.8 2 7.5zm2.2 7v5h3.3v-3.5h3V15h3.3v-5c-.6-.1-1.1-.4-1.5-.8-.5.5-1.2.8-2 .8s-1.5-.3-2-.8c-.5.5-1.2.8-2 .8-.8 0-1.4-.3-2-.8-.3.4-.8.7-1.1.8z"/></svg>',
  };

  // 탭 막대
  function tabs(list, current) {
    const btns = list.map((t) => {
      const on = t.id === current;
      return `<button type="button" class="ap-tab" role="tab" id="tab-${t.id}" data-act="tab" data-tab="${t.id}"`
        + ` aria-selected="${on}" aria-controls="panel-${t.id}" tabindex="${on ? 0 : -1}">${esc(t.label)}</button>`;
    }).join('');
    return `<div class="ap-bar"><div class="ap-tabs" role="tablist" aria-label="부가상품 종류">${btns}</div></div>`;
  }

  // 구간 = 화면 끝까지 면(cls), 안쪽 = 가운데 1120 칸
  const sec = (cls, inner, id) => `<section class="ap-sec ${cls}"${id ? ` id="${id}"` : ''}><div class="ap-in">${inner}</div></section>`;
  const head = (s, center) => `<div class="ap-head${center ? ' is-c' : ''}" data-reveal="scene">`
    + `${s.eye ? `<p class="ap-eye">${esc(s.eye)}</p>` : ''}<h2 class="ap-h2">${fmt(s.title)}</h2>`
    + `${s.sub ? `<p class="ap-sub">${fmt(s.sub)}</p>` : ''}</div>`;
  const tierProducts = (tab, data) => tab.products.map((id) => data.products[id]);
  const priceLine = (tab, data) => tierProducts(tab, data)
    .map((p) => `${p.tier === 'premium' ? '고급형' : '일반형'} ${man(p.price)}`).join(' · ');
  const minProduct = (tab, data) => tierProducts(tab, data).slice().sort((a, b) => a.price - b.price)[0];

  const ctaBtn = (tabId, label, where, cls) => `<button type="button" class="ap-btn ${cls || 'is-pri'}" data-act="to-price"`
    + ` data-tab="${tabId}" data-where="${where}">${esc(label)}</button>`;
  const secBtn = (tabId, s, cls) => `<button type="button" class="ap-btn ${cls || 'is-line'}" data-act="to-sec"`
    + ` data-to="${s.to}-${tabId}">${esc(s.label)}</button>`;

  // ---- 폰(실제 비율 9:19.5) + 고방 글 테두리 ----
  const markPos = (hit) => `top:${hit[0]}%;height:${(hit[1] - hit[0]).toFixed(1)}%`;
  function phone(shot, extra) {
    return `<div class="ap-phone${extra ? ' ' + extra : ''}" role="img"`
      + ` aria-label="네이버 모바일에서 &quot;${esc(shot.query)}&quot;를 검색한 화면. 고방 블로그 글에 테두리가 있어요.">`
      + '<div class="ap-phone-scr"><div class="ap-shot">'
      + `<img src="${esc(shot.img)}" width="603" height="1024" alt="" decoding="async">`
      + `<span class="ap-mark" style="${markPos(shot.hit)}" aria-hidden="true"><em>고방 글</em></span></div></div></div>`;
  }

  // 영상 루프(§10.5). autoplay 없음: 재생은 media.js가 정한다
  function loopVideo(id, m, label, big) {
    return `<div class="ap-loop"><video class="ap-loop-v" data-loop="${id}" muted loop playsinline preload="none"`
      + ` disablepictureinpicture poster="${esc(m.poster)}" src="${esc(m.src)}" aria-label="${esc(label)}"></video>`
      + `<button type="button" class="ap-loop-tg${big ? ' is-big' : ''}" data-act="loop-toggle" data-loop="${id}" aria-label="예시 영상 재생">${I.play}</button></div>`;
  }

  // ---- 비트 1. 약속 ----
  function hero(tab, data) {
    const h = tab.hero;
    const price = `<p class="ap-hero-price">${esc(priceLine(tab, data))}<span>${esc(data.vatLabel)}</span></p>`;
    const btns = `<div class="ap-btns-row">${ctaBtn(tab.id, h.cta, 'hero')}${secBtn(tab.id, h.sub2)}</div>`;
    if (h.video) {
      const p = data.products[h.video];
      return sec('ap-hero is-video', `<div class="ap-hero-t is-c" data-reveal><p class="ap-eye">${esc(h.eye)}</p>`
        + `<h1 class="ap-h1">${fmt(h.title)}</h1><p class="ap-lead">${fmt(h.sub)}</p>${price}${btns}</div>`
        + `<figure class="ap-hero-video" data-reveal="scene"><div class="ap-vframe">${loopVideo('hero-' + tab.id, p.media, h.videoCaption, true)}</div>`
        + `<figcaption class="ap-cap">${esc(h.videoCaption)}</figcaption></figure>`);
    }
    const shot = tab.scene.items[h.shot];
    return sec('ap-hero', `<div class="ap-split"><div class="ap-hero-t" data-reveal><p class="ap-eye">${esc(h.eye)}</p>`
      + `<h1 class="ap-h1">${fmt(h.title)}</h1><p class="ap-lead">${fmt(h.sub)}</p>${price}${btns}</div>`
      + `<figure class="ap-hero-fig" data-reveal="scene"><p class="ap-query" aria-hidden="true">${I.search}<span class="ap-type" data-text="${esc(shot.query)}"></span></p>`
      + `${phone(shot, 'is-draw')}<figcaption class="ap-cap">${esc(h.shotNote)}</figcaption></figure></div>`);
  }

  // ---- 비트 2. 동네 8곳: 어두운 고정 장면 ----
  function scene(tab) {
    const s = tab.scene;
    if (!s) return '';
    const list = s.items.map((it, i) => `<li class="ap-town${i === 0 ? ' is-on' : ''}" data-i="${i}">`
      + `<b>${esc(it.query)}</b><span>${esc(it.caption)}</span></li>`).join('');
    const shots = s.items.map((it, i) => `<button type="button" class="ap-scene-shot${i === 0 ? ' is-on' : ''}" data-i="${i}"`
      + ` data-act="shot-zoom" data-tab="${tab.id}" aria-label="&quot;${esc(it.query)}&quot; 검색 화면 크게 보기">`
      + `<img src="${esc(it.img)}" width="603" height="1024" alt="" loading="lazy" decoding="async">`
      + `<span class="ap-mark" style="${markPos(it.hit)}" aria-hidden="true"><em>고방 글</em></span></button>`).join('');
    return `<section class="ap-sec ap-dark ap-scene" id="scene-${tab.id}" style="--n:${s.items.length}">`
      + '<div class="ap-scene-pin"><div class="ap-in ap-split">'
      + `<div class="ap-scene-t">${head(s)}<ol class="ap-towns">${list}</ol>`
      + `<p class="ap-scene-count" aria-hidden="true"><b class="ap-scene-i">1</b> / ${s.items.length}</p>`
      + `<p class="ap-note is-d">${esc(s.note)}</p></div>`
      + `<div class="ap-scene-fig"><div class="ap-phone is-scene"><div class="ap-phone-scr">${shots}</div></div></div>`
      + '</div></div></section>';
  }

  // ---- 비트 3. 이유 3개(카드 동시 등장) ----
  function reasons(tab) {
    const r = tab.reasons;
    if (!r) return '';
    const cards = r.items.map((it) => `<li class="ap-reason"><p class="ap-reason-k">${esc(it.k)}</p>`
      + `<h3 class="ap-h3">${esc(it.t)}</h3><p class="ap-body">${esc(it.d)}</p></li>`).join('');
    const inner = `${head(r, true)}<ul class="ap-reasons" data-reveal>${cards}</ul>`;
    if (r.dark) return sec('ap-white', `<div class="ap-panel-d">${inner}</div>`);
    return sec('ap-white', inner);
  }

  // ---- 비트 4. 실물: 글 왼쪽 · 그림 오른쪽 줄 ----
  const points = (list) => `<ul class="ap-points">${list.map((t) => `<li>${I.check}<span>${esc(t)}</span></li>`).join('')}</ul>`;
  function results(tab) {
    const r = tab.results;
    if (!r) return '';
    const rows = r.items.map((it) => `<article class="ap-row" data-reveal><div class="ap-row-t">`
      + `<p class="ap-row-n">${esc(it.name)}</p><h3 class="ap-h3 is-big">${fmt(it.line)}</h3>${points(it.points)}`
      + `<a class="ap-link" href="${esc(it.url)}" target="_blank" rel="noopener" data-act="example-link">실제 글 보기${I.out}</a></div>`
      + `<figure class="ap-row-fig"><div class="ap-phone is-post"><div class="ap-phone-scr"><div class="ap-post">`
      + `<img src="${esc(it.img)}" width="390" height="898" alt="${esc(it.name)} 실제 발행 글 첫 화면" loading="lazy" decoding="async"></div></div></div>`
      + `<figcaption class="ap-cap">${esc(it.src)}</figcaption></figure></article>`).join('');
    return sec('ap-band', `${head(r)}<div class="ap-rows">${rows}</div>`, `results-${tab.id}`);
  }

  function ways(tab, data) {
    const w = tab.ways;
    if (!w) return '';
    const rows = w.items.map((it) => {
      const p = data.products[it.product];
      const yt = it.youtube ? `<a class="ap-link" href="${esc(it.youtube.url)}" target="_blank" rel="noopener" data-act="example-video">${esc(it.youtube.label)}${I.out}</a>` : '';
      return `<article class="ap-row" data-reveal><div class="ap-row-t"><p class="ap-row-n">${esc(it.name)}</p>`
        + `<h3 class="ap-h3 is-big">${fmt(it.head)}</h3>${points(it.points)}${yt}</div>`
        + `<figure class="ap-row-fig is-wide"><div class="ap-vframe">${loopVideo(it.product, p.media, it.how)}</div>`
        + `<figcaption class="ap-cap">${esc(it.how)}</figcaption></figure></article>`;
    }).join('');
    return sec('ap-band', `${head(w)}<div class="ap-rows">${rows}</div>`, `ways-${tab.id}`);
  }

  // ---- 비트 5. 비교: 고방 열만 색 ----
  function versus(tab) {
    const v = tab.versus;
    if (!v) return '';
    const last = v.cols.length - 1;
    const th = v.cols.map((c, i) => `<th scope="col"${i === last ? ' class="is-ours"' : ''}>${esc(c)}</th>`).join('');
    const rows = v.rows.map((r) => `<tr><th scope="row">${esc(r.k)}</th>`
      + r.v.map((x, i) => `<td${i === last ? ' class="is-ours"' : ''}>${esc(x)}</td>`).join('') + '</tr>').join('');
    return sec('ap-acc', `${head(v)}<div class="ap-vs" data-reveal><table><thead><tr><td></td>${th}</tr></thead>`
      + `<tbody>${rows}</tbody></table></div><p class="ap-note is-d">${esc(v.foot)}</p>`);
  }

  // ---- 비트 6. 가격 ----
  function price(p, vatLabel) {
    const list = p.listPrice
      ? `<p class="ap-list"><s>${man(p.listPrice)}</s>${p.discountLabel ? `<span>${esc(p.discountLabel)}</span>` : ''}</p>` : '<p class="ap-list"></p>';
    const num = p.price % 10000 === 0 ? `<b>${p.price / 10000}</b><span>만원</span>` : `<b>${won(p.price)}</b><span>원</span>`;
    const chip = p.priceTentative ? '<span class="ap-chip">임시 가격</span>' : '';
    return `<div class="ap-price">${list}<p class="ap-sale">${num}${chip}</p><p class="ap-vat">${esc(vatLabel)}</p></div>`;
  }

  function card(id, p, vatLabel) {
    const prem = p.tier === 'premium';
    const incl = p.includes.map((t) => (t.startsWith('+ ')
      ? `<li class="is-plus">${I.plus}<span>${esc(t.slice(2))}</span></li>`
      : `<li>${I.check}<span>${esc(t)}</span></li>`)).join('');
    const perk = p.perk ? `<p class="ap-perk">${esc(p.perk)}</p>` : '';
    const band = prem && p.badge ? `<p class="ap-card-band">${esc(p.badge)}</p>` : '';
    return `<article class="ap-card${prem ? ' is-premium' : ''}" aria-labelledby="name-${id}">${band}`
      + `<div class="ap-card-head"><h3 id="name-${id}" tabindex="-1">${esc(p.name)}</h3><p class="ap-card-line">${esc(p.line)}</p>`
      + `${price(p, vatLabel)}</div><div class="ap-card-body"><ul class="ap-incl">${incl}</ul>${perk}`
      + `<button type="button" class="ap-buy" data-act="buy" data-product="${id}"`
      + ` aria-label="${esc(p.fullName)} 구매하기">구매하기</button></div></article>`;
  }

  function compare(tab, data) {
    const c = tab.compare;
    const [a, b] = tierProducts(tab, data);
    const rows = c.rows.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${esc(r.a)}</td><td>${esc(r.b)}</td></tr>`).join('');
    return `<div class="ap-cmp" data-reveal><table><caption>${esc(c.caption)}</caption>`
      + `<thead><tr><td></td><th scope="col">${esc(a.name)}</th><th scope="col" class="is-prem">${esc(b.name)}</th></tr></thead>`
      + `<tbody>${rows}</tbody></table></div>`;
  }

  function safe(tab) {
    const s = tab.safe;
    if (!s) return '';
    return `<div class="ap-safe" data-reveal><p class="ap-safe-h">${fmt(s.title)}</p><ul>`
      + s.items.map((t) => `<li>${esc(t)}</li>`).join('') + '</ul></div>';
  }

  function pricing(tab, data) {
    const cards = tab.products.map((id) => card(id, data.products[id], data.vatLabel)).join('');
    return sec('ap-white ap-pricing', `${head(tab.pricing, true)}<div class="ap-cards" data-reveal>${cards}</div>`
      + safe(tab) + compare(tab, data), `price-${tab.id}`);
  }

  // ---- 비트 7. 진행(차례 등장) ----
  function steps(tab) {
    const st = tab.steps;
    const items = st.items.map((s, i) => `<li class="ap-step" style="--i:${i}"><p class="ap-step-n">${String(i + 1).padStart(2, '0')}</p>`
      + `<p class="ap-step-h"><b>${esc(s.name)}</b>${s.tag ? `<span class="ap-chip">${esc(s.tag)}</span>` : ''}</p>`
      + `<p class="ap-body">${esc(s.text)}</p><p class="ap-step-who${s.who === '고방' ? ' is-us' : ''}">${esc(s.who)}</p></li>`).join('');
    return sec('ap-band', `${head(st)}<ol class="ap-steps" data-reveal="seq">${items}</ol>`);
  }

  // ---- 비트 8. 확인 + 질문(한 구간 두 칸) ----
  function checks(tab) {
    const t = tab.terms;
    const f = tab.faq;
    const terms = t.items.map((x) => `<li class="ap-term"><b>${esc(x.k)}</b><p>${esc(x.v)}</p></li>`).join('');
    const rows = f.items.map((it) => `<details><summary data-act="faq"><span>${esc(it.q)}</span>${I.chev}</summary>`
      + `<p>${esc(it.a)}</p></details>`).join('');
    return sec('ap-white', '<div class="ap-split is-top">'
      + `<div data-reveal><h2 class="ap-h2 is-s">${esc(t.title)}</h2><ul class="ap-terms">${terms}</ul></div>`
      + `<div data-reveal><h2 class="ap-h2 is-s">${esc(f.title)}</h2><div class="ap-faq">${rows}</div></div></div>`);
  }

  // ---- 비트 9. 마무리 ----
  function final(tab, data) {
    const f = tab.final;
    let fig = '';
    if (f.video) {
      const p = data.products[f.video];
      fig = `<figure class="ap-final-fig is-wide"><div class="ap-vframe">${loopVideo('final-' + tab.id, p.media, p.media.caption)}</div></figure>`;
    } else if (tab.scene) {
      fig = `<figure class="ap-final-fig">${phone(tab.scene.items[f.shot], 'is-crop')}</figure>`;
    }
    return sec('ap-dark ap-final', `<div class="ap-split"><div data-reveal="scene"><h2 class="ap-h2">${fmt(f.title)}</h2>`
      + `<p class="ap-sub">${esc(f.sub)} · ${esc(priceLine(tab, data))} · ${esc(data.vatLabel)}</p>`
      + `<div class="ap-btns-row">${ctaBtn(tab.id, f.cta, 'final', 'is-bright')}</div></div>${fig}</div>`);
  }

  // 떠 있는 바. 보일지는 app.js가 정한다
  function float(tab, data) {
    const p = minProduct(tab, data);
    return `<div class="ap-float" aria-hidden="true"><div class="ap-float-bar"><p class="ap-float-note">`
      + `<b>${esc(man(p.price))}부터${p.priceTentative ? ' · 임시' : ''}</b><span>${esc(data.vatLabel)}</span></p>`
      + `<button type="button" class="ap-float-btn" tabindex="-1" data-act="to-price" data-tab="${tab.id}" data-where="float">`
      + `${esc(tab.hero.cta)}</button></div></div>`;
  }

  function panel(tab, data, shown) {
    // 블로그 = 동네 장면 → 이유 → 실물 → 비교, 영상 = 만드는 법 → 고급형 이유(§10.18 3)
    const mid = tab.ways ? ways(tab, data) + reasons(tab) : reasons(tab) + results(tab);
    const body = scene(tab) + mid + versus(tab) + pricing(tab, data);
    return `<div class="ap-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${shown ? '' : ' hidden'}>`
      + hero(tab, data) + body + steps(tab) + checks(tab) + final(tab, data) + float(tab, data) + '</div>';
  }

  function loadFail() {
    return `<div class="ap-in"><div class="ap-fail" role="alert"><b>상품 정보를 불러오지 못했어요</b>`
      + '<p>잠시 뒤 다시 불러와 주세요.</p>'
      + '<button type="button" class="ap-ghost" data-act="reload">다시 불러오기</button></div></div>';
  }

  // ---- 주문 확인 시트 ----
  // view: { kind: 'order'|'done'|'fail'|'empty'|'zoom', product, branches, branchId, loading, paying, showError }
  function sheetOrder(v, data) {
    const p = v.product;
    const s = data.sheet;
    let branch;
    if (v.loading) {
      branch = `<div class="ap-one"><span>지점을 불러오고 있어요</span></div>`;
    } else if (v.branches.length === 1) {
      branch = `<div class="ap-one" title="${esc(v.branches[0].name)}"><span>${esc(v.branches[0].name)}</span></div>`;
    } else {
      const opts = v.branches.map((b) => `<option value="${esc(b.id)}"${b.id === v.branchId ? ' selected' : ''}>${esc(b.name)}</option>`).join('');
      const cur = v.branches.find((b) => b.id === v.branchId);
      branch = `<div class="ap-sel-box"><select id="ap-branch" class="ap-sel${v.branchId ? '' : ' is-empty'}" data-act="branch"`
        + ` title="${esc(cur ? cur.name : '')}"><option value="">${esc(s.branchPlaceholder)}</option>${opts}</select>${I.chev}</div>`;
    }
    const err = v.showError ? `<p class="ap-err" role="alert">${esc(s.branchError)}</p>` : '';
    const listRow = p.listPrice
      ? `<div><dt>정가</dt><dd><s>${won(p.listPrice)}원</s>${p.discountLabel ? esc(p.discountLabel) : ''}</dd></div>`
      : '';
    const noteItems = p.sheetNotes.map((t) => `<li>${esc(t)}</li>`).join('');
    const ready = !v.loading && v.branchId;
    const payLabel = v.paying ? s.paying : (ready ? fill(s.pay, { amount: won(p.price) }) : s.branchError.replace(/\.$/, ''));
    return `<h2 id="ap-sheet-title" tabindex="-1">${esc(s.title)}</h2>`
      + `<div class="ap-field">${v.branches.length === 1 || v.loading ? `<span class="ap-lbl">${esc(s.branchLabel)}</span>` : `<label for="ap-branch">${esc(s.branchLabel)}</label>`}${branch}${err}</div>`
      + `<dl class="ap-order"><div><dt>상품</dt><dd>${esc(p.fullName)}</dd></div>${listRow}`
      + `<div class="is-total"><dt>결제 금액</dt><dd>${won(p.price)}원</dd></div>`
      + `<div><dt></dt><dd class="ap-vat">${esc(data.vatLabel)}</dd></div></dl>`
      + `<ul class="ap-sheet-notes">${noteItems}</ul>`
      + `<div class="ap-btns"><button type="button" class="ap-pay" data-act="pay"${ready && !v.paying ? '' : ' disabled'}>${esc(payLabel)}</button>`
      + `<button type="button" class="ap-ghost" data-act="sheet-close"${v.paying ? ' disabled' : ''}>취소</button></div>`;
  }

  function sheetDone(v, data) {
    const p = v.product;
    const b = v.branches.find((x) => x.id === v.branchId);
    const strong = p.doneStrong ? `<p class="is-strong">${esc(p.doneStrong)}</p>` : '';
    const foot = p.doneFoot ? `<p>${esc(p.doneFoot)}</p>` : '';
    return `<div class="ap-result"><span class="ap-ico">${I.bigCheck}</span>`
      + `<h2 id="ap-sheet-title" tabindex="-1">${esc(data.sheet.doneTitle)}</h2>`
      + `<p>${esc(p.fullName)} · ${won(p.price)}원</p>`
      + `<p>${esc(fill(p.done, { branch: b ? b.name : '' }))}</p>${strong}${foot}</div>`
      + `<div class="ap-btns"><button type="button" class="ap-ghost" data-act="sheet-close">${esc(data.sheet.doneBtn)}</button></div>`;
  }

  function sheetFail(v, data) {
    const s = data.sheet;
    return `<div class="ap-result"><span class="ap-ico is-err">${I.bang}</span>`
      + `<h2 id="ap-sheet-title" class="is-err" tabindex="-1">${esc(s.failTitle)}</h2>`
      + `<p>${esc(s.failText)}</p><p>결제 내역은 사장님 센터에서 확인할 수 있어요.</p></div>`
      + `<div class="ap-btns"><button type="button" class="ap-pay" data-act="retry">${esc(s.retry)}</button>`
      + `<button type="button" class="ap-ghost" data-act="sheet-close">${esc(s.close)}</button></div>`;
  }

  function sheetEmpty(v, data) {
    const s = data.sheet;
    return `<div class="ap-result"><span class="ap-ico is-plain">${I.store}</span>`
      + `<h2 id="ap-sheet-title" tabindex="-1">${esc(s.emptyTitle)}</h2><p>${esc(s.emptyText)}</p>`
      + `<a class="ap-quick" href="#" data-act="branch-register">${esc(s.emptyBtn)}${I.out}</a></div>`
      + `<div class="ap-btns"><button type="button" class="ap-ghost" data-act="sheet-close">${esc(s.close)}</button></div>`;
  }

  // 검색 화면 확대(§10.5 .ap-zoom). 주문 시트와 같은 그릇, 잠그지 않는다
  function sheetZoom(v) {
    const it = v.shot;
    return `<h2 id="ap-sheet-title" tabindex="-1">${esc(it.query)}</h2>`
      + `<p class="ap-zoom-sub">네이버 모바일 검색 · ${esc(it.caption)}</p>`
      + `<img class="ap-zoom-img" src="${esc(it.img)}" width="603" height="1024"`
      + ` alt="네이버 모바일에서 &quot;${esc(it.query)}&quot;를 검색한 결과 화면. 고방 공식 블로그 글이 올라와 있어요.">`
      + `<div class="ap-btns"><button type="button" class="ap-ghost" data-act="sheet-close">닫기</button></div>`;
  }

  function sheet(v, data) {
    const map = { order: sheetOrder, done: sheetDone, fail: sheetFail, empty: sheetEmpty, zoom: sheetZoom };
    return map[v.kind](v, data);
  }


  window.AddonRender = { tabs, panel, loadFail, sheet, I, esc, plain };
})();
