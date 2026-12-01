// 그리기 전용. 데이터와 상태를 받아 HTML 문자열만 돌려준다(이벤트·상태 변경 없음).
// 판정(어느 상태인지)은 app.js가 하고, 여기는 받은 대로 그린다.
// 섹션 순서·부품은 docs/design-system.md §10.13(상세페이지 문법).
(function () {
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const won = (n) => new Intl.NumberFormat('ko-KR').format(n);
  const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
  // 줄바꿈(\n)은 <br>, em 구절은 민트 강조로
  const lines = (t, em) => esc(t).split('\n')
    .map((l) => (em ? l.replace(esc(em), `<span class="ap-em">${esc(em)}</span>`) : l)).join('<br>');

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
    down: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v10.2l3.8-3.8 1.4 1.4L10 17l-6.2-6.2 1.4-1.4L9 13.2z"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path d="M11.6 4.3 17.3 10l-5.7 5.7-1.4-1.4 3.3-3.3H3V9h10.5l-3.3-3.3z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"/></svg>',
    play: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5v13L16.5 10z"/></svg>',
    search: '<svg width="32" height="32" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"/></svg>',
    searchSm: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"/></svg>',
    playBig: '<svg width="32" height="32" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM8 6v8l6-4z"/></svg>',
    users: '<svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Zm0 8.5c3.3 0 6 1.7 6 4V17H1v-1.5c0-2.3 2.7-4 6-4ZM14 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm.5 7.6c2.6.3 4.5 1.8 4.5 3.7V17h-4v-1.5c0-1.5-.2-2.7-.5-3.9Z"/></svg>',
    chart: '<svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h2v12h12v2H3zm4 7h2.5v4H7zm4-3h2.5v7H11zm4-3h2.5v10H15z"/></svg>',
    store: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14l1 4.5c0 1.3-.9 2.3-2.2 2.4V17H4.2V9.9C2.9 9.8 2 8.8 2 7.5zm2.2 7v5h3.3v-3.5h3V15h3.3v-5c-.6-.1-1.1-.4-1.5-.8-.5.5-1.2.8-2 .8s-1.5-.3-2-.8c-.5.5-1.2.8-2 .8-.8 0-1.4-.3-2-.8-.3.4-.8.7-1.1.8z"/></svg>',
  };

  // 탭 막대(§10.13 .ap-bar): 히어로 위, 위에 붙는다
  function tabs(list, current) {
    const btns = list.map((t) => {
      const on = t.id === current;
      return `<button type="button" class="ap-tab" role="tab" id="tab-${t.id}" data-act="tab" data-tab="${t.id}"`
        + ` aria-selected="${on}" aria-controls="panel-${t.id}" tabindex="${on ? 0 : -1}">${esc(t.label)}</button>`;
    }).join('');
    return `<div class="ap-bar"><div class="ap-tabs" role="tablist" aria-label="부가상품 종류">${btns}</div></div>`;
  }

  // 섹션 머리: 눈썹 → 섹션 제목 → (리드)
  function secHead(s, lead) {
    return `<div class="ap-sec-head">${s.eye ? `<span class="ap-eye">${esc(s.eye)}</span>` : ''}`
      + `<h2 class="ap-h2">${lines(s.title, s.em)}</h2>${lead ? `<p class="ap-lead">${lines(lead)}</p>` : ''}</div>`;
  }

  const band = (cls, inner, reveal) => `<section class="ap-band ${cls}"><div class="ap-in${reveal ? ' reveal' : ''}">${inner}</div></section>`;

  // ---- 히어로 ----
  function heroScene(tab) {
    const h = tab.hero;
    if (h.shot) {
      return `<figure class="ap-hero-scene"><figcaption class="ap-scene-label">${esc(h.shot.label)}</figcaption>`
        + `<div class="ap-phone"><div class="ap-phone-screen"><img src="${esc(h.shot.img)}" width="603" height="1024"`
        + ` alt="${esc(h.shot.alt)}" decoding="async"></div></div></figure>`;
    }
    if (h.video) return `<figure class="ap-hero-scene ap-hero-video">${frame(h.video)}<figcaption class="ap-scene-label">${esc(h.video.label)}</figcaption></figure>`;
    return '';
  }

  function hero(tab) {
    const h = tab.hero;
    return `<section class="ap-band ap-hero"><div class="ap-in ap-hero-grid"><div class="ap-hero-text">`
      + `<span class="ap-eye">${esc(h.eye)}</span><h1 class="ap-h1">${lines(h.title, h.em)}</h1>`
      + `<p class="ap-lead">${lines(h.lead)}</p>${cta(tab.id, h.cta, 'hero')}</div>${heroScene(tab)}</div></section>`;
  }

  // 주 CTA(§10.13): 결제가 아니라 같은 탭 가격 섹션으로 이동
  function cta(tabId, label, where) {
    return `<button type="button" class="ap-cta" data-act="to-price" data-tab="${tabId}" data-where="${where}">`
      + `<span>${esc(label)}</span>${I.down}</button>`;
  }

  // 유튜브 예시 칸. 임베드가 막힌 곳(검수용 아티팩트)은 포스터 + 유튜브 링크
  function frame(ex) {
    return window.AP_NO_EMBED
      ? `<a class="ap-frame ap-frame-link" href="${esc(ex.url)}" target="_blank" rel="noopener" data-act="example-video">`
        + `${ex.poster ? `<img src="${esc(ex.poster)}" alt="" loading="lazy">` : ''}<span>유튜브에서 보기${I.out}</span></a>`
      : `<div class="ap-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(ex.youtubeId)}"`
        + ` title="${esc(ex.label)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  }

  // ---- 문제 ----
  function problem(tab) {
    const p = tab.problem;
    if (!p) return '';
    const body = p.body.map((t) => `<p>${esc(t)}</p>`).join('');
    const box = p.box
      ? `<p class="ap-callout">${lines(p.box)}</p>`
      : `<div class="ap-callout ap-callout-list"><b>${esc(p.fit.title)}</b><ul>`
        + p.fit.items.map((t) => `<li>${I.check}<span>${esc(t)}</span></li>`).join('') + '</ul></div>';
    return band('ap-white ap-problem', `<span class="ap-ico-c">${I[p.icon] || I.search}</span>`
      + `<h2 class="ap-h2">${lines(p.title)}</h2><div class="ap-problem-body">${body}</div>${box}`, true);
  }

  // ---- 증거: 수치 카드 + 검색 노출 갤러리 ----
  function stats(tab) {
    const s = tab.stats;
    if (!s) return '';
    const cards = s.items.map((it) => `<div class="ap-stat-card"><span class="ap-ico-box">${I[it.icon] || I.check}</span>`
      + `<b class="ap-big">${esc(it.value)}</b><span class="ap-stat-l">${esc(it.label)}</span>`
      + `<span class="ap-stat-s">${esc(it.sub)}</span></div>`).join('');
    return `${secHead(s)}<div class="ap-stat-cards">${cards}</div><p class="ap-src">${esc(s.note)}</p>`;
  }

  function gallery(tab) {
    if (!tab.gallery) return '';
    const g = tab.gallery;
    const items = g.items.map((it, i) => `<button type="button" class="ap-shot" data-act="shot-zoom" data-tab="${tab.id}" data-i="${i}"`
      + ` aria-label="${esc(it.query)} 검색 화면 크게 보기"><img src="${esc(it.img)}" width="603" height="1024" loading="lazy" decoding="async"`
      + ` alt="네이버 모바일에서 &quot;${esc(it.query)}&quot;를 검색한 결과 화면. 고방 공식 블로그 글이 올라와 있어요.">`
      + `<span class="ap-shot-cap"><span>${esc(it.query)}</span>${I.zoom}</span></button>`).join('');
    return `<div class="ap-shots" aria-label="${esc(g.title.replace('\n', ' '))}"><div class="ap-shots-head">`
      + `<h3 class="ap-h3">${lines(g.title)}</h3>`
      + `<div class="ap-shots-navs"><button type="button" class="ap-shots-nav" data-act="shots-prev" aria-label="이전 검색 화면" disabled>${I.prev}</button>`
      + `<button type="button" class="ap-shots-nav" data-act="shots-next" aria-label="다음 검색 화면">${I.next}</button></div></div>`
      + `<div class="ap-shots-track">${items}</div><p class="ap-src">${esc(g.note)}</p></div>`;
  }

  function proof(tab) {
    if (!tab.stats && !tab.gallery) return '';
    return band('ap-white ap-proof', stats(tab) + gallery(tab), true);
  }

  // ---- 혜택 ----
  function gauge(v) {
    // 일반 1 · 준최적화 7 · 최적화 3 · 최적화+ 4 = 15칸. 지난 칸은 민트, 남은 칸은 회색(§10.13 1색 명도)
    const N = 15;
    const cx = 160;
    const cy = 158;
    const xy = (i, r) => {
      const a = Math.PI - (i / (N - 1)) * Math.PI;
      return [(cx + r * Math.cos(a)).toFixed(1), (cy - r * Math.sin(a)).toFixed(1)];
    };
    let ticks = '';
    for (let i = 0; i < N; i += 1) {
      const [x1, y1] = xy(i, 116);
      const [x2, y2] = xy(i, 138);
      const cls = i === v.current ? 'is-now' : (i < v.current ? 'is-past' : '');
      ticks += `<line class="${cls}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
    const [nx, ny] = xy(v.current, 100);
    const lbl = [[0, '일반', 0], [4, '준최적화', -8], [9, '최적화', -4], [13, '최적화+', 0]]
      .map(([i, t, dy]) => { const [x, y] = xy(i, 156); return `<text x="${x}" y="${Number(y) + dy}">${t}</text>`; }).join('');
    return `<div class="ap-gauge"><svg viewBox="-20 0 360 176" role="img" aria-label="블로그 지수 ${esc(v.value)}, 일반부터 최적화 4+까지 15단계 중 13번째">`
      + `<g class="ap-gauge-ticks">${ticks}</g><line class="ap-gauge-needle" x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}"/>`
      + `<circle class="ap-gauge-hub" cx="${cx}" cy="${cy}" r="7"/><g class="ap-gauge-lbl">${lbl}</g></svg>`
      + `<span class="ap-gauge-k">블로그 지수</span><b class="ap-gauge-v">${esc(v.value)}</b></div>`;
  }

  // 영상 루프 미리보기(§10.5 .ap-loop). autoplay 없음: 재생은 media.js가 정한다
  function loop(id, p) {
    if (!p || !p.media) return '';
    const m = p.media;
    return `<div class="ap-loop"><div class="ap-frame"><video class="ap-loop-v" data-loop="${id}" muted loop playsinline`
      + ` preload="none" disablepictureinpicture poster="${esc(m.poster)}" src="${esc(m.src)}" aria-label="${esc(m.caption)}"></video></div>`
      + `<div class="ap-loop-bar"><span>${esc(m.caption)}</span>`
      + `<button type="button" class="ap-loop-tg" data-act="loop-toggle" data-loop="${id}" aria-label="예시 영상 재생">${I.play}</button></div></div>`;
  }

  function visual(v, data) {
    if (v.type === 'gauge') return gauge(v);
    if (v.type === 'keywords') {
      return '<ul class="ap-kw">' + v.items.map((t) => `<li>${I.searchSm}<span>${esc(t)}</span></li>`).join('') + '</ul>';
    }
    if (v.type === 'types') {
      return '<div class="ap-types">' + v.items.map((t) => `<div class="ap-type"><span class="ap-tag">${esc(t.chip)}</span>`
        + `<p>${esc(t.text)}</p><a href="${esc(t.url)}" target="_blank" rel="noopener" data-act="example-link">`
        + `예시 글 보러 가기${I.arrow}</a></div>`).join('') + '</div>';
    }
    if (v.type === 'loop') return loop(v.product, data.products[v.product]);
    if (v.type === 'chips') {
      return '<ul class="ap-ben-chips">' + v.items.map((t) => `<li>${I.checkCircle}<span>${esc(t)}</span></li>`).join('') + '</ul>';
    }
    return '';
  }

  function benefits(tab, data) {
    const b = tab.benefits;
    if (!b) return '';
    const sum = b.summary.map((s) => `<div class="ap-ben-sum-i"><span>${esc(s.label)}</span>`
      + `<b><span class="ap-em">${esc(s.a)}</span><br>${esc(s.b)}</b></div>`).join('');
    const blocks = b.blocks.map((blk, i) => `<article class="ap-ben reveal"><span class="ap-ben-n">혜택 ${i + 1}`
      + `${blk.tag ? `<span class="ap-tag">${esc(blk.tag)}</span>` : ''}</span>`
      + `<h3 class="ap-h3">${lines(blk.title)}</h3>${blk.body ? `<p class="ap-ben-body">${esc(blk.body)}</p>` : ''}`
      + `<div class="ap-ben-scene">${visual(blk.visual, data)}</div></article>`).join('');
    return `<section class="ap-band ap-mint"><div class="ap-in"><div class="reveal">${secHead(b)}`
      + `<div class="ap-ben-sum">${sum}</div></div><div class="ap-bens">${blocks}</div></div></section>`;
  }

  // ---- 가격 ----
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
      + `<div class="ap-card-top"><h3 id="name-${id}" tabindex="-1">${esc(p.name)}</h3>${price(p, vatLabel)}`
      + `<p class="ap-line">${esc(p.line)}</p><ul class="ap-incl">${incl}</ul>${perk}</div>`
      + `<button type="button" class="ap-buy" data-act="buy" data-product="${id}"`
      + ` aria-label="${esc(p.fullName)} 구매하기">구매하기</button></article>`;
  }

  function pricing(tab, data) {
    const pr = tab.pricing;
    const cards = tab.products.map((id) => card(id, data.products[id], data.vatLabel)).join('');
    return `<section class="ap-band ap-dark ap-pricing" id="price-${tab.id}"><div class="ap-in">`
      + `${secHead(pr)}<div class="ap-cards" id="cards-${tab.id}">${cards}</div>`
      + `${pr.note ? `<p class="ap-dark-note">${esc(pr.note)}</p>` : ''}</div></section>`;
  }

  // ---- 진행 방식 타임라인 ----
  function timeline(items) {
    return '<ol class="ap-tl">' + items.map((s, i) => `<li><span class="ap-tl-n">${i + 1}</span>`
      + `<div class="ap-tl-t"><div class="ap-tl-h"><b>${esc(s.name)}</b>${s.who ? `<span class="ap-tag">${esc(s.who)}</span>` : ''}`
      + `${s.tag ? `<span class="ap-tag is-line">${esc(s.tag)}</span>` : ''}</div>`
      + `<p>${esc(s.text)}</p></div></li>`).join('') + '</ol>';
  }

  function steps(tab) {
    const st = tab.steps;
    const body = st.groups.map((g) => `<div class="ap-tl-grp">${g.title ? `<h3 class="ap-tl-gt">${esc(g.title)}</h3>` : ''}`
      + `${timeline(g.items)}</div>`).join('');
    return band('ap-white', secHead(st) + `<div class="ap-tl-wrap">${body}</div>`, true);
  }

  // ---- 자주 묻는 질문 · 유의사항 · 마무리 ----
  function faq(tab) {
    const f = tab.faq;
    const rows = f.items.map((it) => `<details><summary data-act="faq"><span class="ap-q">Q</span>`
      + `<span>${esc(it.q)}</span>${I.chev}</summary><p>${esc(it.a)}</p></details>`).join('');
    return band('ap-mint', secHead(f) + `<div class="ap-box ap-faq">${rows}</div>`, true);
  }

  function notes(tab) {
    const n = tab.notes;
    const grp = n.groups.map((g) => `<div class="ap-note-grp">${g.title ? `<h3>${esc(g.title)}</h3>` : ''}`
      + '<ul class="ap-dots">' + g.items.map((t, i) => `<li${i === 0 ? ' class="is-key"' : ''}>${esc(t)}</li>`).join('')
      + '</ul></div>').join('');
    return band('ap-white', secHead(n) + `<div class="ap-box ap-notes">${grp}</div>`, true);
  }

  function final(tab) {
    const f = tab.final;
    return `<section class="ap-band ap-dark ap-final"><div class="ap-in">`
      + `<h2 class="ap-final-h">${lines(f.title)}</h2>${cta(tab.id, f.cta, 'final')}</div></section>`;
  }

  // 떠 있는 CTA(§10.13 .ap-float): 패널 끝 sticky. 보일지는 app.js가 정한다
  function float(tab) {
    return `<div class="ap-float" aria-hidden="true">${cta(tab.id, tab.hero.cta, 'float').replace('<button', '<button tabindex="-1"')}</div>`;
  }

  function panel(tab, data, shown) {
    return `<div class="ap-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${shown ? '' : ' hidden'}>`
      + hero(tab) + problem(tab) + proof(tab) + benefits(tab, data) + pricing(tab, data)
      + steps(tab) + faq(tab) + notes(tab) + final(tab) + float(tab) + '</div>';
  }

  function loadFail() {
    return `<div class="ap-in"><div class="ap-box ap-fail" role="alert"><b>상품 정보를 불러오지 못했어요</b>`
      + '<p>잠시 뒤 다시 불러와 주세요.</p>'
      + '<button type="button" class="ap-ghost" data-act="reload">다시 불러오기</button></div></div>';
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

  window.AddonRender = { tabs, panel, loadFail, sheet, I };
})();
