// 그리기 전용. 데이터와 상태를 받아 HTML 문자열만 돌려준다(이벤트·상태 변경 없음).
// 판정(어느 상태인지)은 app.js가 하고, 여기는 받은 대로 그린다.
// 섹션 순서·부품은 docs/design-system.md §10.16(6판, 실제 화면 증명형).
(function () {
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const won = (n) => new Intl.NumberFormat('ko-KR').format(n);
  const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
  // 문구 표시: \n 줄바꿈, **굵게** (products.js 머리 주석)
  const fmt = (t) => esc(t)
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\n/g, '<br>');
  const plain = (t) => String(t).replace(/\*\*/g, '').replace(/\n/g, ' ');

  // 아이콘: viewBox 20, fill 전용 단색(스킬 icon-design). 기능 표시에만 쓴다(§10.16 1)
  const I = {
    check: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.2 14.6 3.9 10.3l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4z"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v6h6v2h-6v6H9v-6H3V9h6z"/></svg>',
    checkCircle: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm3.6 5.2-4.7 4.7-2.5-2.5-1.2 1.2 3.7 3.7 5.9-5.9z"/></svg>',
    out: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3h6v6h-2V6.4l-6.3 6.3-1.4-1.4L13.6 5H11zM4 5h5v2H5v8h8v-4h2v6H3V5z"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 13.4-5.7-5.7 1.4-1.4 4.3 4.3 4.3-4.3 1.4 1.4z"/></svg>',
    bigCheck: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 15.2 3.2 10.4l1.5-1.5L8 12.2l7.3-7.3 1.5 1.5z"/></svg>',
    bang: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v9H9zM9 14.5h2v2.5H9z"/></svg>',
    zoom: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm-1 1.5h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/></svg>',
    down: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v10.2l3.8-3.8 1.4 1.4L10 17l-6.2-6.2 1.4-1.4L9 13.2z"/></svg>',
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

  // 섹션: 흰 바탕 또는 연회색 띠(band). 머리는 왼쪽 정렬 제목 + 보조 한 줄
  const sec = (cls, inner, id) => `<section class="ap-sec ${cls}"${id ? ` id="${id}"` : ''}><div class="ap-in">${inner}</div></section>`;
  const head = (s) => `<div class="ap-head"><h2 class="ap-h2">${fmt(s.title)}</h2>`
    + `${s.sub ? `<p class="ap-sub">${fmt(s.sub)}</p>` : ''}</div>`;

  // 가장 싼 상품 가격(조건 줄·떠 있는 버튼)
  const minProduct = (tab, data) => tab.products.map((id) => data.products[id]).sort((a, b) => a.price - b.price)[0];
  const fromLabel = (p) => `${won(p.price)}원부터${p.priceTentative ? ' · 임시' : ''}`;

  // 주 버튼(§10.16 .ap-cta): 결제가 아니라 같은 탭 가격 섹션으로 이동
  function cta(tabId, label, where, extra) {
    return `<button type="button" class="ap-cta${extra || ''}" data-act="to-price" data-tab="${tabId}" data-where="${where}">`
      + `<span>${esc(label)}</span>${I.down}</button>`;
  }

  // ---- 머리 ----
  function top(tab, data) {
    const t = tab.top;
    const terms = t.terms.map((x) => `<div><dt>${esc(x.k)}</dt><dd>${esc(x.price ? fromLabel(minProduct(tab, data)) : x.v)}</dd></div>`).join('');
    return sec('ap-top', `<p class="ap-eye">${esc(t.eye)}</p><h1 class="ap-h1">${fmt(t.title)}</h1>`
      + `<p class="ap-lead">${fmt(t.sub)}</p><dl class="ap-terms">${terms}</dl>${cta(tab.id, t.cta, 'hero')}`);
  }

  // ---- 검색 화면 증거 ----
  const markPos = (hit) => `top:${hit[0]}%;height:${(hit[1] - hit[0]).toFixed(1)}%`;
  function shots(tab) {
    const s = tab.shots;
    if (!s) return '';
    const items = s.items.map((it, i) => `<li class="ap-shot">`
      + `<button type="button" class="ap-shot-img" data-act="shot-zoom" data-tab="${tab.id}" data-i="${i}"`
      + ` aria-label="&quot;${esc(it.query)}&quot; 검색 화면 크게 보기">`
      + `<img src="${esc(it.img)}" width="603" height="1024" alt="" ${i < 2 ? '' : 'loading="lazy"'} decoding="async">`
      + `<span class="ap-mark" style="${markPos(it.hit)}" aria-hidden="true"><em>고방 글</em></span></button>`
      + `<p class="ap-shot-q">"${esc(it.query)}" 검색</p><p class="ap-shot-c">${esc(it.caption)}</p></li>`).join('');
    return sec('ap-white', `${head(s)}<ul class="ap-row ap-shots">${items}</ul><p class="ap-note">${esc(s.note)}</p>`);
  }

  // ---- 올라가는 글 증거 ----
  function posts(tab) {
    const p = tab.posts;
    if (!p) return '';
    const items = p.items.map((it) => `<li class="ap-post"><div class="ap-post-img">`
      + `<img src="${esc(it.img)}" width="390" height="898" alt="${esc(it.name)} 예시 글 첫 화면" loading="lazy" decoding="async"></div>`
      + `<h3 class="ap-h3">${esc(it.name)}</h3><p class="ap-post-t">${esc(it.text)}</p>`
      + `<p class="ap-post-s">${esc(it.src)}</p><a class="ap-link" href="${esc(it.url)}" target="_blank" rel="noopener"`
      + ` data-act="example-link">글 전체 보기${I.out}</a></li>`).join('');
    return sec('ap-white ap-tight', `${head(p)}<ul class="ap-row ap-posts">${items}</ul>`);
  }

  // ---- 숫자 띠 ----
  function facts(tab) {
    const f = tab.facts;
    if (!f) return '';
    const items = f.items.map((x) => `<div class="ap-fact"><b class="ap-fact-n">${esc(x.n)}</b>`
      + `<span class="ap-fact-l">${esc(x.l)}</span><span class="ap-fact-s">${esc(x.s)}</span></div>`).join('');
    return sec('ap-band', `${head(f)}<div class="ap-facts">${items}</div><p class="ap-note">${esc(f.note)}</p>`);
  }

  // ---- 영상 견본 ----
  // 영상 루프 미리보기(§10.5 .ap-loop). autoplay 없음: 재생은 media.js가 정한다
  function loop(id, p) {
    if (!p || !p.media) return '';
    const m = p.media;
    return `<div class="ap-loop"><div class="ap-frame"><video class="ap-loop-v" data-loop="${id}" muted loop playsinline`
      + ` preload="none" disablepictureinpicture poster="${esc(m.poster)}" src="${esc(m.src)}" aria-label="${esc(m.caption)}"></video></div>`
      + `<div class="ap-loop-bar"><span>${esc(m.caption)}</span>`
      + `<button type="button" class="ap-loop-tg" data-act="loop-toggle" data-loop="${id}" aria-label="예시 영상 재생">${I.play}</button></div></div>`;
  }

  // 유튜브 전체 영상. 임베드가 막힌 곳(검수용 아티팩트)은 링크만
  function youtube(y) {
    return window.AP_NO_EMBED
      ? `<a class="ap-link" href="${esc(y.url)}" target="_blank" rel="noopener" data-act="example-video">${esc(y.label)}${I.out}</a>`
      : `<div class="ap-frame ap-yt"><iframe src="https://www.youtube-nocookie.com/embed/${esc(y.youtubeId)}"`
        + ` title="${esc(y.label)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  }

  function samples(tab, data) {
    const s = tab.samples;
    if (!s) return '';
    const items = s.items.map((it) => `<article class="ap-sample"><div class="ap-sample-media">${loop(it.product, data.products[it.product])}</div>`
      + `<div class="ap-sample-t"><p class="ap-eye">${esc(it.eye)}</p><h3 class="ap-h3">${esc(it.title)}</h3>`
      + `<p class="ap-sub">${fmt(it.body)}</p>${it.youtube ? youtube(it.youtube) : ''}</div></article>`).join('');
    return sec('ap-white', `${head(s)}<div class="ap-samples">${items}</div>`);
  }

  // ---- 가격 ----
  function price(p, vatLabel) {
    const list = p.listPrice
      ? `<p class="ap-list"><s>${won(p.listPrice)}원</s>${p.discountLabel ? ` <span>${esc(p.discountLabel)}</span>` : ''}</p>`
      : '';
    const chip = p.priceTentative ? '<span class="ap-chip">임시 가격</span>' : '';
    return `<div class="ap-price">${list}<p class="ap-sale"><b>${won(p.price)}</b>원${chip}</p>`
      + `<p class="ap-vat">${esc(vatLabel)}</p></div>`;
  }

  function card(id, p, vatLabel) {
    // "+ "로 시작하는 줄 = 아래 등급에 더해지는 것(§10.14 7)
    const incl = p.includes.map((t) => (t.startsWith('+ ')
      ? `<li class="is-add">${I.plus}<span>${esc(t.slice(2))}</span></li>`
      : `<li>${I.check}<span>${esc(t)}</span></li>`)).join('');
    const perk = p.perk ? `<p class="ap-perk">${esc(p.perk)}</p>` : '';
    return `<article class="ap-card${p.tier === 'premium' ? ' is-premium' : ''}" aria-labelledby="name-${id}">`
      + `<div class="ap-card-head"><h3 id="name-${id}" tabindex="-1">${esc(p.name)}</h3></div>`
      + `<div class="ap-card-body">${price(p, vatLabel)}<p class="ap-line">${esc(p.line)}</p>`
      + `<ul class="ap-incl">${incl}</ul>${perk}`
      + `<button type="button" class="ap-buy" data-act="buy" data-product="${id}"`
      + ` aria-label="${esc(p.fullName)} 구매하기">구매하기</button></div></article>`;
  }

  // 일반형·고급형 1:1 비교표(§10.14 7 내용, §10.16 모양)
  function compare(tab, data) {
    const c = tab.compare;
    if (!c) return '';
    const [a, b] = tab.products.map((id) => data.products[id]);
    const rows = c.rows.map((r) => `<tr${r.add ? ' class="is-add"' : ''}><th scope="row">${esc(r.k)}</th>`
      + `<td>${esc(r.a)}</td><td>${r.add ? I.plus : ''}<span>${esc(r.b)}</span></td></tr>`).join('');
    return `<div class="ap-cmp"><table><caption>${esc(c.caption)}</caption>`
      + `<thead><tr><td></td><th scope="col">${esc(a.name)}</th><th scope="col">${esc(b.name)}</th></tr></thead>`
      + `<tbody>${rows}</tbody></table></div>`;
  }

  function pricing(tab, data) {
    const cards = tab.products.map((id) => card(id, data.products[id], data.vatLabel)).join('');
    return sec('ap-band ap-pricing', `${head(tab.pricing)}<div class="ap-cards" id="cards-${tab.id}">${cards}</div>`
      + compare(tab, data), `price-${tab.id}`);
  }

  // ---- 진행 방식 ----
  function uform(items) {
    const rows = items.map((t, i) => `<li><span class="ap-uform-n">${i + 1}</span><span class="ap-uform-v">${esc(t)}</span></li>`).join('');
    return `<figure class="ap-uform" role="img" aria-label="키워드 입력 폼 예시: ${esc(items.join(', '))}">`
      + `<p class="ap-uform-h">알림톡으로 받는 입력 폼</p><ol>${rows}</ol>`
      + `<p class="ap-uform-done">${I.checkCircle}<span>제출하면 이 키워드로 글을 써요</span></p></figure>`;
  }

  function steps(tab) {
    const st = tab.steps;
    const grp = st.groups.map((g) => `<div class="ap-step-grp">${g.title ? `<h3 class="ap-step-gt">${esc(g.title)}</h3>` : ''}`
      + '<ol class="ap-steps">' + g.items.map((s, i) => `<li><span class="ap-step-n">${i + 1}</span><div>`
        + `<p class="ap-step-h"><b>${esc(s.name)}</b><span>${esc(s.who)}</span></p><p class="ap-step-t">${esc(s.text)}</p>`
        + `${s.form ? uform(s.form) : ''}</div></li>`).join('') + '</ol></div>').join('');
    return sec('ap-white', `${head(st)}<div class="ap-step-wrap">${grp}</div>`);
  }

  // ---- 자주 묻는 질문 · 유의사항 · 마무리 ----
  function faq(tab) {
    const f = tab.faq;
    const rows = f.items.map((it) => `<details><summary data-act="faq"><span>${esc(it.q)}</span>${I.chev}</summary>`
      + `<p>${esc(it.a)}</p></details>`).join('');
    return sec('ap-white ap-tight', `${head(f)}<div class="ap-faq">${rows}</div>`);
  }

  function notes(tab) {
    const n = tab.notes;
    const grp = n.groups.map((g) => `<div class="ap-note-grp">${g.title ? `<h3>${esc(g.title)}</h3>` : ''}`
      + '<ul class="ap-dots">' + g.items.map((t) => `<li>${esc(t)}</li>`).join('') + '</ul></div>').join('');
    return sec('ap-white ap-tight', `${head(n)}<div class="ap-notes">${grp}</div>`);
  }

  function final(tab) {
    const f = tab.final;
    return sec('ap-final', `<h2 class="ap-final-h">${fmt(f.title)}</h2>${cta(tab.id, f.cta, 'final', ' is-inv')}`);
  }

  // 떠 있는 버튼(§10.16 .ap-float). 보일지는 app.js가 정한다
  function float(tab, data) {
    return `<div class="ap-float" aria-hidden="true"><div class="ap-float-bar"><span class="ap-float-note">`
      + `${esc(fromLabel(minProduct(tab, data)))}<br>${esc(data.vatLabel)}</span>`
      + `${cta(tab.id, tab.top.cta, 'float').replace('<button', '<button tabindex="-1"')}</div></div>`;
  }

  function panel(tab, data, shown) {
    return `<div class="ap-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${shown ? '' : ' hidden'}>`
      + top(tab, data) + shots(tab) + posts(tab) + facts(tab) + samples(tab, data) + pricing(tab, data)
      + steps(tab) + faq(tab) + notes(tab) + final(tab) + float(tab, data) + '</div>';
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
