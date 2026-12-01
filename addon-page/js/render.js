// 그리기 전용. 데이터와 상태를 받아 HTML 문자열만 돌려준다(이벤트·상태 변경 없음).
// 판정(어느 상태인지)은 app.js가 하고, 여기는 받은 대로 그린다.
(function () {
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const won = (n) => new Intl.NumberFormat('ko-KR').format(n);
  const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));

  // 아이콘: viewBox 20, fill 전용 단색(스킬 icon-design)
  const I = {
    check: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.2 14.6 3.9 10.3l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4z"/></svg>',
    checkCircle: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm3.6 5.2-4.7 4.7-2.5-2.5-1.2 1.2 3.7 3.7 5.9-5.9z"/></svg>',
    out: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3h6v6h-2V6.4l-6.3 6.3-1.4-1.4L13.6 5H11zM4 5h5v2H5v8h8v-4h2v6H3V5z"/></svg>',
    chev: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 13.4-5.7-5.7 1.4-1.4 4.3 4.3 4.3-4.3 1.4 1.4z"/></svg>',
    bigCheck: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 15.2 3.2 10.4l1.5-1.5L8 12.2l7.3-7.3 1.5 1.5z"/></svg>',
    bang: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v9H9zM9 14.5h2v2.5H9z"/></svg>',
    zoom: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm-1 1.5h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/></svg>',
    prev: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m12.3 15.7-5.7-5.7 5.7-5.7 1.4 1.4-4.3 4.3 4.3 4.3z"/></svg>',
    next: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="m7.7 15.7-1.4-1.4 4.3-4.3-4.3-4.3 1.4-1.4 5.7 5.7z"/></svg>',
    up: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 6.6 5.7 5.7-1.4 1.4-4.3-4.3-4.3 4.3-1.4-1.4z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"/></svg>',
    play: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5v13L16.5 10z"/></svg>',
    store: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14l1 4.5c0 1.3-.9 2.3-2.2 2.4V17H4.2V9.9C2.9 9.8 2 8.8 2 7.5zm2.2 7v5h3.3v-3.5h3V15h3.3v-5c-.6-.1-1.1-.4-1.5-.8-.5.5-1.2.8-2 .8s-1.5-.3-2-.8c-.5.5-1.2.8-2 .8-.8 0-1.4-.3-2-.8-.3.4-.8.7-1.1.8z"/></svg>',
  };

  function head(page) {
    return `<header class="ap-head"><h1>${esc(page.title)}</h1><p>${esc(page.sub)}</p></header>`;
  }

  function tabs(list, current) {
    const btns = list.map((t) => {
      const on = t.id === current;
      return `<button type="button" class="ap-tab" role="tab" id="tab-${t.id}" data-act="tab" data-tab="${t.id}"`
        + ` aria-selected="${on}" aria-controls="panel-${t.id}" tabindex="${on ? 0 : -1}">${esc(t.label)}</button>`;
    }).join('');
    return `<div class="ap-tabs" role="tablist" aria-label="부가상품 종류">${btns}</div>`;
  }

  function price(p, vatLabel) {
    const list = p.listPrice
      ? `<s>${won(p.listPrice)}원</s>${p.discountLabel ? `<span class="ap-off">${esc(p.discountLabel)}</span>` : ''}`
      : '';
    const chip = p.priceTentative ? '<span class="ap-chip">임시 가격</span>' : '';
    return `<div class="ap-price">`
      + `<div class="ap-list" ${p.listPrice ? '' : 'aria-hidden="true"'}>${list}</div>`
      + `<div class="ap-sale"><b>${won(p.price)}</b><span>원</span>${chip}</div>`
      + `<p class="ap-vat">${esc(vatLabel)}</p></div>`;
  }

  function card(id, p, vatLabel) {
    const incl = p.includes.map((t) => `<li>${I.check}<span>${esc(t)}</span></li>`).join('');
    const perk = p.perk ? `<p class="ap-perk">${I.checkCircle}<span>${esc(p.perk)}</span></p>` : '';
    return `<article class="ap-card${p.tier === 'premium' ? ' is-premium' : ''}" aria-labelledby="name-${id}">`
      + `<div class="ap-card-top">${loop(id, p)}<h3 id="name-${id}" tabindex="-1">${esc(p.name)}</h3>${price(p, vatLabel)}`
      + `<p class="ap-line">${esc(p.line)}</p><ul class="ap-incl">${incl}</ul>${perk}</div>`
      + `<button type="button" class="ap-buy" data-act="buy" data-product="${id}"`
      + ` aria-label="${esc(p.fullName)} 구매하기">구매하기</button></article>`;
  }

  // 영상 루프 미리보기(§10.5 .ap-loop). autoplay 없음: 재생은 media.js가 정한다
  function loop(id, p) {
    if (!p.media) return '';
    const m = p.media;
    return `<div class="ap-loop"><div class="ap-frame"><video class="ap-loop-v" data-loop="${id}" muted loop playsinline`
      + ` preload="none" disablepictureinpicture poster="${esc(m.poster)}" src="${esc(m.src)}" aria-label="${esc(m.caption)}"></video></div>`
      + `<div class="ap-loop-bar"><span>${esc(m.caption)}</span>`
      + `<button type="button" class="ap-loop-tg" data-act="loop-toggle" data-loop="${id}" aria-label="예시 영상 재생">${I.play}</button></div></div>`;
  }

  function hook(tab) {
    if (!tab.hook) return '';
    return `<div class="ap-hook"><p class="ap-hook-q">${esc(tab.hook.q)}</p>`
      + `${tab.hook.a ? `<p class="ap-hook-a">${esc(tab.hook.a)}</p>` : ''}</div>`;
  }

  function gallery(tab) {
    if (!tab.gallery) return '';
    const g = tab.gallery;
    const items = g.items.map((it, i) => `<button type="button" class="ap-shot" data-act="shot-zoom" data-tab="${tab.id}" data-i="${i}"`
      + ` aria-label="${esc(it.query)} 검색 화면 크게 보기"><img src="${esc(it.img)}" width="603" height="1024" loading="lazy" decoding="async"`
      + ` alt="네이버 모바일에서 &quot;${esc(it.query)}&quot;를 검색한 결과 화면. 고방 공식 블로그 글이 올라와 있어요.">`
      + `<span class="ap-shot-cap"><span>${esc(it.query)}</span>${I.zoom}</span></button>`).join('');
    return `<section class="ap-sec ap-shots reveal" aria-label="${esc(g.title)}"><div class="ap-shots-head"><h2>${esc(g.title)}</h2>`
      + `<div class="ap-shots-navs"><button type="button" class="ap-shots-nav" data-act="shots-prev" aria-label="이전 검색 화면" disabled>${I.prev}</button>`
      + `<button type="button" class="ap-shots-nav" data-act="shots-next" aria-label="다음 검색 화면">${I.next}</button></div></div>`
      + `<div class="ap-shots-track">${items}</div><p class="ap-src">${esc(g.note)}</p></section>`;
  }

  function end(tab) {
    if (!tab.closing) return '';
    return `<div class="ap-end">${tab.closing.text ? `<p>${esc(tab.closing.text)}</p>` : ''}`
      + `<button type="button" class="ap-end-link" data-act="to-cards" data-tab="${tab.id}">${esc(tab.closing.link)}${I.up}</button></div>`;
  }

  function stats(tab) {
    if (!tab.stats) return '';
    const cells = tab.stats.map((s) => `<div class="ap-stat"><b>${esc(s.value)}</b><span>${esc(s.label)}</span></div>`).join('');
    const title = tab.statsTitle ? `<h2>${esc(tab.statsTitle)}</h2>` : '';
    return `<section class="ap-sec reveal" aria-label="고방 블로그 수치">${title}<div class="ap-box ap-sec">`
      + `<div class="ap-stats">${cells}</div><p class="ap-src">${esc(tab.statsNote)}</p></div></section>`;
  }

  function links(tab) {
    if (!tab.links) return '';
    const rows = tab.links.items.map((l) => `<li><a href="${esc(l.url)}" target="_blank" rel="noopener"`
      + ` data-act="example-link"><span>${esc(l.label)}</span>${I.out}</a></li>`).join('');
    return `<section class="ap-sec reveal"><h2>${esc(tab.links.title)}</h2>`
      + `<ul class="ap-box ap-links">${rows}</ul></section>`;
  }

  function video(tab) {
    if (!tab.example) return '';
    const ex = tab.example;
    // 임베드가 막힌 곳(검수용 아티팩트)은 같은 칸에 포스터 + 유튜브 링크를 둔다
    const frame = window.AP_NO_EMBED
      ? `<a class="ap-frame ap-frame-link" href="${esc(ex.url)}" target="_blank" rel="noopener" data-act="example-video">`
        + `${ex.poster ? `<img src="${esc(ex.poster)}" alt="" loading="lazy">` : ''}<span>유튜브에서 보기${I.out}</span></a>`
      : `<div class="ap-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(ex.youtubeId)}"`
        + ` title="${esc(ex.label)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
    const fit = tab.fit
      ? `<div class="ap-fit"><h3>${esc(tab.fit.title)}</h3><ul class="ap-dots">`
        + tab.fit.items.map((t) => `<li>${esc(t)}</li>`).join('') + '</ul></div>'
      : '';
    return `<section class="ap-sec reveal"><h2>${esc(ex.label)}</h2><div class="ap-box ap-video">`
      + `${frame}${fit}</div></section>`;
  }

  function stepList(steps) {
    return '<ol class="ap-steps">' + steps.map((s, i) => `<li><span class="ap-step-n ap-num">${i + 1}</span>`
      + `<div class="ap-step-t"><b>${esc(s.name)}${s.tag ? `<small>${esc(s.tag)}</small>` : ''}</b>`
      + `<p>${esc(s.text)}</p></div></li>`).join('') + '</ol>';
  }

  function steps(tab) {
    const body = tab.stepGroups
      ? tab.stepGroups.map((g) => `<div class="ap-steps-grp"><h3>${esc(g.title)}</h3>${stepList(g.steps)}</div>`).join('')
      : stepList(tab.steps);
    return `<section class="ap-sec reveal"><h2>진행 순서</h2><div class="ap-box">${body}</div></section>`;
  }

  function notes(tab) {
    const grp = tab.notes.map((g) => `<div class="ap-note-grp">${g.title ? `<h3>${esc(g.title)}</h3>` : ''}`
      + '<ul class="ap-dots">' + g.items.map((t, i) => `<li${i === 0 ? ' class="is-key"' : ''}>${esc(t)}</li>`).join('')
      + '</ul></div>').join('');
    return `<section class="ap-sec reveal"><h2>유의사항</h2><div class="ap-box">${grp}</div></section>`;
  }

  function faq(tab) {
    const rows = tab.faq.map((f) => `<details><summary data-act="faq">${esc(f.q)}${I.chev}</summary>`
      + `<p>${esc(f.a)}</p></details>`).join('');
    return `<section class="ap-sec reveal"><h2>자주 묻는 질문</h2><div class="ap-box ap-faq">${rows}</div></section>`;
  }

  function panel(tab, data, shown) {
    const cards = tab.products.map((id) => card(id, data.products[id], data.vatLabel)).join('');
    return `<section class="ap-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${shown ? '' : ' hidden'}>`
      + `<div class="ap-sec ap-top">${hook(tab)}<div class="ap-cards" id="cards-${tab.id}">${cards}</div></div>`
      + stats(tab) + gallery(tab) + links(tab) + video(tab) + steps(tab) + notes(tab) + faq(tab) + end(tab) + '</section>';
  }

  function loadFail() {
    return `<div class="ap-box ap-fail" role="alert"><b>상품 정보를 불러오지 못했어요</b>`
      + '<p>잠시 뒤 다시 불러와 주세요.</p>'
      + '<button type="button" class="ap-ghost" data-act="reload">다시 불러오기</button></div>';
  }

  // ---- 주문 확인 시트 ----
  // view: { kind: 'order'|'done'|'fail'|'empty', product, branches, branchId, loading, paying, showError }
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

  window.AddonRender = { head, tabs, panel, loadFail, sheet, I };
})();
