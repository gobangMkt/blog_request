// 그리기 전용. 데이터와 상태를 받아 HTML 문자열만 돌려준다(이벤트·상태 변경 없음).
// 판정(어느 상태인지)은 app.js가 하고, 여기는 받은 대로 그린다.
// 섹션 순서·부품은 docs/design-system.md §10.13(상세페이지 문법 3판).
(function () {
  const esc = (v) => String(v == null ? '' : v)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  const won = (n) => new Intl.NumberFormat('ko-KR').format(n);
  const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
  // 문구 표시: \n 줄바꿈, ==강조==, **굵게**, __형광펜__ (products.js 머리 주석)
  const fmt = (t) => esc(t)
    .replace(/==(.+?)==/g, '<span class="ap-acc">$1</span>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/__(.+?)__/g, '<mark class="ap-hl">$1</mark>')
    .replace(/\n/g, '<br>');
  const plain = (t) => String(t).replace(/==|\*\*|__/g, '').replace(/\n/g, ' ');

  // 아이콘: viewBox 20, fill 전용 단색(스킬 icon-design)
  const I = {
    check: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.2 14.6 3.9 10.3l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4z"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v6h6v2h-6v6H9v-6H3V9h6z"/></svg>',
    checkCircle: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm3.6 5.2-4.7 4.7-2.5-2.5-1.2 1.2 3.7 3.7 5.9-5.9z"/></svg>',
    out: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3h6v6h-2V6.4l-6.3 6.3-1.4-1.4L13.6 5H11zM4 5h5v2H5v8h8v-4h2v6H3V5z"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 13.4-5.7-5.7 1.4-1.4 4.3 4.3 4.3-4.3 1.4 1.4z"/></svg>',
    bigCheck: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 15.2 3.2 10.4l1.5-1.5L8 12.2l7.3-7.3 1.5 1.5z"/></svg>',
    bang: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v9H9zM9 14.5h2v2.5H9z"/></svg>',
    zoom: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Zm-1 1.5h2v2h2v2h-2v2h-2v-2h-2v-2h2z"/></svg>',
    down: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v10.2l3.8-3.8 1.4 1.4L10 17l-6.2-6.2 1.4-1.4L9 13.2z"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 20 20" aria-hidden="true"><path d="M11.6 4.3 17.3 10l-5.7 5.7-1.4-1.4 3.3-3.3H3V9h10.5l-3.3-3.3z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"/></svg>',
    play: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5v13L16.5 10z"/></svg>',
    search: '<svg width="40" height="40" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"/></svg>',
    searchSm: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9Z"/></svg>',
    playBig: '<svg width="40" height="40" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17ZM8 6v8l6-4z"/></svg>',
    users: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7Zm0 8.5c3.3 0 6 1.7 6 4V17H1v-1.5c0-2.3 2.7-4 6-4ZM14 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Zm.5 7.6c2.6.3 4.5 1.8 4.5 3.7V17h-4v-1.5c0-1.5-.2-2.7-.5-3.9Z"/></svg>',
    chart: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h2v12h12v2H3zm4 7h2.5v4H7zm4-3h2.5v7H11zm4-3h2.5v10H15z"/></svg>',
    badge: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm3.6 5.2-4.7 4.7-2.5-2.5-1.2 1.2 3.7 3.7 5.9-5.9z"/></svg>',
    chat: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2.5c4.4 0 8 2.9 8 6.6s-3.6 6.6-8 6.6c-.8 0-1.6-.1-2.3-.3L3.5 17.5l.9-3.5C3 12.8 2 11.1 2 9.1 2 5.4 5.6 2.5 10 2.5Z"/></svg>',
    store: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14l1 4.5c0 1.3-.9 2.3-2.2 2.4V17H4.2V9.9C2.9 9.8 2 8.8 2 7.5zm2.2 7v5h3.3v-3.5h3V15h3.3v-5c-.6-.1-1.1-.4-1.5-.8-.5.5-1.2.8-2 .8s-1.5-.3-2-.8c-.5.5-1.2.8-2 .8-.8 0-1.4-.3-2-.8-.3.4-.8.7-1.1.8z"/></svg>',
    sparkle: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5 11.9 8 18.5 10l-6.6 2-1.9 6.5L8.1 12 1.5 10l6.6-2z"/></svg>',
  };

  // 탭 막대(§10.13 .ap-bar)
  function tabs(list, current) {
    const btns = list.map((t) => {
      const on = t.id === current;
      return `<button type="button" class="ap-tab" role="tab" id="tab-${t.id}" data-act="tab" data-tab="${t.id}"`
        + ` aria-selected="${on}" aria-controls="panel-${t.id}" tabindex="${on ? 0 : -1}">${esc(t.label)}</button>`;
    }).join('');
    return `<div class="ap-bar"><div class="ap-tabs" role="tablist" aria-label="부가상품 종류">${btns}</div></div>`;
  }

  // 섹션 머리: 눈썹 → 제목 → 보조
  function secHead(s) {
    return `<div class="ap-head">${s.eye ? `<span class="ap-eye">${esc(s.eye)}</span>` : ''}`
      + `<h2 class="ap-h2">${fmt(s.title)}</h2>${s.sub ? `<p class="ap-sub">${fmt(s.sub)}</p>` : ''}</div>`;
  }

  const band = (cls, inner) => `<section class="ap-band ${cls}"><div class="ap-in">${inner}</div></section>`;

  // 주 버튼(§10.13 .ap-cta): 결제가 아니라 같은 탭 가격 섹션으로 이동
  function cta(tabId, label, where) {
    return `<button type="button" class="ap-cta" data-act="to-price" data-tab="${tabId}" data-where="${where}">`
      + `<span>${esc(label)}</span>${I.down}</button>`;
  }

  // ---- 히어로 ----
  // 폰 캐러셀(§10.13 .ap-proof). 지금 장면은 app.js가 바꾼다(is-on)
  function proof(tab) {
    const p = tab.hero.proof;
    const imgs = p.items.map((it, i) => `<img class="ap-phone-img${i === 0 ? ' is-on' : ''}" src="${esc(it.img)}"`
      + ` width="603" height="1024" alt="" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`).join('');
    const dots = p.items.map((it, i) => `<button type="button" class="ap-dot${i === 0 ? ' is-on' : ''}" data-act="proof-dot"`
      + ` data-i="${i}" aria-label="${esc(it.query)} 검색 화면" aria-current="${i === 0}"></button>`).join('');
    const first = p.items[0];
    // 검색줄·강조 테두리(§10.14 3)는 최종 상태로 그리고, 타자·테두리 재생은 motion.js가 한다
    return `<figure class="ap-proof" data-tab="${tab.id}" data-i="0"><figcaption class="ap-proof-label">${esc(p.label)}</figcaption>`
      + `<div class="ap-qbar" aria-hidden="true">${I.searchSm}<span class="ap-qbar-t">${esc(first.query)}</span></div>`
      + `<button type="button" class="ap-phone" data-act="proof-zoom" aria-label="지금 보이는 검색 화면 크게 보기">`
      + `<span class="ap-phone-notch" aria-hidden="true"></span><span class="ap-phone-screen">${imgs}`
      + `<span class="ap-ring is-on" aria-hidden="true" style="${ringPos(first.hit)}"><em>고방 글</em></span></span>`
      + `<span class="ap-phone-zoom" aria-hidden="true">${I.zoom}</span></button>`
      + `<div class="ap-pdots" role="group" aria-label="검색 화면 고르기">${dots}</div>`
      + `<p class="ap-proof-cap" aria-live="polite">${proofCap(first)}</p>`
      + `<p class="ap-proof-note">${esc(p.note)}</p></figure>`;
  }
  const ringPos = (hit) => `top:${hit[0]}%;height:${(hit[1] - hit[0]).toFixed(1)}%`;
  const proofCap = (it) => `<span class="ap-sr">"${esc(it.query)}" 검색 결과. </span><span>${esc(it.caption)}</span>`;

  // 유튜브 예시 칸. 임베드가 막힌 곳(검수용 아티팩트)은 포스터 + 유튜브 링크
  function frame(ex) {
    return window.AP_NO_EMBED
      ? `<a class="ap-frame ap-frame-link" href="${esc(ex.url)}" target="_blank" rel="noopener" data-act="example-video">`
        + `${ex.poster ? `<img src="${esc(ex.poster)}" alt="" loading="lazy">` : ''}<span>유튜브에서 보기${I.out}</span></a>`
      : `<div class="ap-frame"><iframe src="https://www.youtube-nocookie.com/embed/${esc(ex.youtubeId)}"`
        + ` title="${esc(ex.label)}" loading="lazy" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div>`;
  }

  function heroVisual(tab) {
    const h = tab.hero;
    if (h.proof) return proof(tab);
    if (h.video) {
      // 가로로 든 폰 틀(§10.14 6)
      return `<figure class="ap-hero-video"><figcaption class="ap-proof-label">${esc(h.video.label)}</figcaption>`
        + `<div class="ap-phone-h"><span class="ap-phone-h-notch" aria-hidden="true"></span>`
        + `<div class="ap-phone-h-screen">${frame(h.video)}</div></div></figure>`;
    }
    return '';
  }

  function hero(tab) {
    const h = tab.hero;
    return `<section class="ap-band ap-hero"><span class="ap-hero-glow" aria-hidden="true"></span>`
      + `<div class="ap-in ap-hero-grid"><div class="ap-hero-text">`
      + `<p class="ap-h1-lead">${esc(h.lead)}</p><h1 class="ap-h1">${fmt(h.title)}</h1>`
      + `<p class="ap-hero-sub">${fmt(h.sub)}</p><div class="ap-hero-cta">${cta(tab.id, h.cta, 'hero')}</div></div>`
      + `<div class="ap-hero-visual">${heroVisual(tab)}</div></div></section>`;
  }

  // ---- 문제 → 해결 → 근거 카드 ----
  function why(tab) {
    const w = tab.why;
    const subs = w.subs.map((t) => `<p class="ap-why-sub">${fmt(t)}</p>`).join('');
    const cards = w.cards.map((c) => `<div class="ap-box ap-stat"><span class="ap-ico-box">${I[c.icon] || I.badge}</span>`
      + `${c.n ? `<b class="ap-num"><span aria-hidden="true">${esc(c.n)}</span><span class="ap-sr">${esc(c.n)}</span></b>` : ''}`
      + `<span class="ap-stat-l">${esc(c.l)}</span><span class="ap-stat-s">${esc(c.s)}</span></div>`).join('');
    // 문제 띠는 어두운 면(§10.14 5): 밝은 히어로 → 어두운 문제 → 옅은 민트 혜택
    return band('ap-dark ap-why', `<div class="ap-head reveal"><span class="ap-why-ic">${I[w.icon] || I.search}</span>`
      + `<h2 class="ap-h2">${fmt(w.title)}</h2>${subs}<p class="ap-solve">${fmt(w.solution)}</p></div>`
      + `<div class="ap-stats-wrap reveal">${w.cardsTitle ? `<h3 class="ap-cards-t">${esc(w.cardsTitle)}</h3>` : ''}`
      + `<div class="ap-grid3">${cards}</div>${w.note ? `<p class="ap-src">${esc(w.note)}</p>` : ''}</div>`);
  }

  // ---- 혜택 ----
  function gauge(v) {
    // 일반 1 · 준최적화 7 · 최적화 3 · 최적화+ 4 = 15칸. 지난 칸은 민트, 남은 칸은 연한 선(1색 명도)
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
      ticks += `<line class="${cls}" style="--i:${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    }
    const [nx, ny] = xy(v.current, 100);
    // 차오름(§10.14 4) 시작 각도: 일반 칸까지 되돌린 회전
    const from = `${(-(v.current / (N - 1)) * 180).toFixed(1)}deg`;
    const lbl = [[0, '일반', 0], [4, '준최적화', -8], [9, '최적화', -4], [13, '최적화+', 0]]
      .map(([i, t, dy]) => { const [x, y] = xy(i, 156); return `<text x="${x}" y="${Number(y) + dy}">${t}</text>`; }).join('');
    return `<div class="ap-gauge"><svg viewBox="-20 0 360 176" role="img" aria-label="블로그 지수 ${esc(v.value)}, 일반부터 최적화 4+까지 15단계 중 13번째">`
      + `<g class="ap-gauge-ticks">${ticks}</g><line class="ap-gauge-needle" style="--from:${from}" x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}"/>`
      + `<circle class="ap-gauge-hub" cx="${cx}" cy="${cy}" r="7"/><g class="ap-gauge-lbl">${lbl}</g></svg>`
      + `<span class="ap-gauge-k">고방 블로그 지수</span><b class="ap-gauge-v">${esc(v.value)}</b></div>`;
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
    // 알림톡으로 받는 키워드 입력 폼 조각(§10.14 2). 누르는 요소 없음, 타자 재생은 motion.js
    if (v.type === 'uform') {
      const rows = v.items.map((t, i) => `<li><span class="ap-uform-n">${i + 1}</span>`
        + `<span class="ap-uform-v">${esc(t)}</span></li>`).join('');
      return `<figure class="ap-uform-wrap"><div class="ap-uform" role="img" aria-label="키워드 입력 폼 예시: ${esc(v.items.join(', '))}">`
        + `<p class="ap-uform-h">알림톡으로 받은 입력 폼</p><ol>${rows}</ol>`
        + `<p class="ap-uform-done">${I.checkCircle}<span>제출 완료 · 이 키워드로 글을 써요</span></p></div>`
        + `<figcaption class="ap-uform-cap">입력 폼 예시</figcaption></figure>`;
    }
    if (v.type === 'keywords') {
      return '<ul class="ap-kw">' + v.items.map((t) => `<li>${I.searchSm}<span>${esc(t)}</span></li>`).join('') + '</ul>';
    }
    if (v.type === 'types') {
      return '<div class="ap-types">' + v.items.map((t) => `<div class="ap-type"><span class="ap-type-tag">${esc(t.chip)}</span>`
        + `<p>${esc(t.text)}</p><a href="${esc(t.url)}" target="_blank" rel="noopener" data-act="example-link">`
        + `예시글 보러 가기${I.arrow}</a></div>`).join('') + '</div>';
    }
    if (v.type === 'loop') return loop(v.product, data.products[v.product]);
    if (v.type === 'chips') {
      return '<ul class="ap-kw ap-kw-chk">' + v.items.map((t) => `<li>${I.checkCircle}<span>${esc(t)}</span></li>`).join('') + '</ul>';
    }
    return '';
  }

  function benefits(tab, data) {
    const b = tab.benefits;
    const sum = b.summary.map((s) => `<div class="ap-box ap-sum"><span class="ap-sum-l${isPrem(s.label) ? ' is-prem' : ''}">`
      + `${esc(s.label)}</span>`
      + `<b class="ap-sum-a">${fmt(s.a)}</b></div>`).join('');
    const blocks = b.blocks.map((blk, i) => `<article class="ap-box ap-ben reveal"><span class="ap-ben-n">혜택 ${i + 1}`
      + `${blk.tag ? `<span class="${tagCls(blk.tag)}">${esc(blk.tag)}</span>` : ''}</span>`
      + `<h3 class="ap-h3">${fmt(blk.title)}</h3><p class="ap-sub">${fmt(blk.body)}</p>`
      + `<div class="ap-ben-scene">${visual(blk.visual, data)}</div></article>`).join('');
    return band('ap-tint ap-ben-sec', `<div class="reveal">${secHead(b)}<div class="ap-grid3">${sum}</div></div>`
      + `<div class="ap-bens">${blocks}</div>`);
  }

  // "고급형"으로 시작하는 태그·라벨 = 고급형 골드(§10.15 2, "+ " 접두어와 같은 방식)
  function isPrem(t) { return String(t).startsWith('고급형'); }
  function tagCls(t) { return isPrem(t) ? 'ap-tag is-prem' : 'ap-tag'; }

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
    // "+ "로 시작하는 줄 = 아래 등급에 더해지는 것(§10.14 7, U사장님 상품안내 "프라임의 모든 혜택 +" 방식)
    const incl = p.includes.map((t) => (t.startsWith('+ ')
      ? `<li class="is-add"><span class="ap-tick">${I.plus}</span><span>${esc(t.slice(2))}</span></li>`
      : `<li><span class="ap-tick">${I.check}</span><span>${esc(t)}</span></li>`)).join('');
    const perk = p.perk ? `<p class="ap-perk">${I.checkCircle}<span>${esc(p.perk)}</span></p>` : '';
    return `<article class="ap-card${p.tier === 'premium' ? ' is-premium' : ''}" aria-labelledby="name-${id}">`
      + `<div class="ap-card-top"><div class="ap-card-head"><h3 id="name-${id}" tabindex="-1">${esc(p.name)}</h3>`
      + `${price(p, vatLabel)}</div><p class="ap-line">${esc(p.line)}</p><ul class="ap-incl">${incl}</ul>${perk}</div>`
      + `<button type="button" class="ap-buy" data-act="buy" data-product="${id}"`
      + ` aria-label="${esc(p.fullName)} 구매하기">구매하기</button></article>`;
  }

  // 일반형·고급형 1:1 비교표(§10.14 7, U사장님 상품 상세 비교와 같은 표). 더해지는 칸은 add
  function compare(tab, data) {
    const c = tab.compare;
    if (!c) return '';
    const [a, b] = tab.products.map((id) => data.products[id]);
    const head = (p) => `${esc(p.name)}<small>${won(p.price)}원${p.priceTentative ? ' · 임시' : ''}</small>`;
    const rows = c.rows.map((r) => `<tr${r.add ? ' class="is-add"' : ''}><th scope="row">${esc(r.k)}</th>`
      + `<td>${esc(r.a)}</td><td>${r.add ? I.plus : ''}<span>${esc(r.b)}</span></td></tr>`).join('');
    return `<div class="ap-cmp reveal"><table><caption class="ap-sr">${esc(c.caption)}</caption>`
      + `<thead><tr><td></td><th scope="col">${head(a)}</th><th scope="col">${head(b)}</th></tr></thead>`
      + `<tbody>${rows}</tbody></table>${c.note ? `<p class="ap-cmp-note">${esc(c.note)}</p>` : ''}</div>`;
  }

  function pricing(tab, data) {
    const pr = tab.pricing;
    const cards = tab.products.map((id) => card(id, data.products[id], data.vatLabel)).join('');
    return `<section class="ap-band ap-dark ap-pricing" id="price-${tab.id}"><div class="ap-in">`
      + `${secHead(pr)}${compare(tab, data)}<div class="ap-cards" id="cards-${tab.id}">${cards}</div>`
      + `${pr.note ? `<p class="ap-dark-note">${esc(pr.note)}</p>` : ''}</div></section>`;
  }

  // ---- 진행 방식 ----
  function timeline(items) {
    return '<ol class="ap-tl">' + items.map((s, i) => `<li><span class="ap-tl-n">${i + 1}</span>`
      + `<div class="ap-tl-t"><div class="ap-tl-h"><h3>${esc(s.name)}</h3>${s.who ? `<span class="ap-tag">${esc(s.who)}</span>` : ''}`
      + `${s.tag ? `<span class="${isPrem(s.tag) ? 'ap-tag is-prem' : 'ap-tag is-line'}">${esc(s.tag)}</span>` : ''}</div>`
      + `<p>${esc(s.text)}</p></div></li>`).join('') + '</ol>';
  }

  function steps(tab) {
    const st = tab.steps;
    const body = st.groups.map((g) => `<div class="ap-tl-grp">${g.title ? `<h3 class="ap-tl-gt">${esc(g.title)}</h3>` : ''}`
      + `${timeline(g.items)}</div>`).join('');
    return band('ap-white ap-narrow', `<div class="reveal">${secHead(st)}</div><div class="ap-tl-wrap reveal">${body}</div>`);
  }

  // ---- 자주 묻는 질문 · 유의사항 · 마무리 ----
  function faq(tab) {
    const f = tab.faq;
    const rows = f.items.map((it) => `<details><summary data-act="faq"><span class="ap-q">Q</span>`
      + `<span>${esc(it.q)}</span>${I.chev}</summary><p>${esc(it.a)}</p></details>`).join('');
    return band('ap-tint ap-narrow', `<div class="reveal">${secHead(f)}</div><div class="ap-sheetbox ap-faq reveal">${rows}</div>`);
  }

  function notes(tab) {
    const n = tab.notes;
    const grp = n.groups.map((g) => `<div class="ap-note-grp">${g.title ? `<h3>${esc(g.title)}</h3>` : ''}`
      + '<ul class="ap-dots">' + g.items.map((t, i) => `<li${i === 0 ? ' class="is-key"' : ''}>${esc(t)}</li>`).join('')
      + '</ul></div>').join('');
    return band('ap-white ap-narrow', `<div class="reveal">${secHead(n)}</div><div class="ap-sheetbox ap-notes reveal">${grp}</div>`);
  }

  function final(tab) {
    const f = tab.final;
    return `<section class="ap-band ap-dark ap-final"><div class="ap-in">`
      + `<h2 class="ap-final-h">${fmt(f.title)}</h2>${cta(tab.id, f.cta, 'final')}</div></section>`;
  }

  // 떠 있는 버튼(§10.13 .ap-float): 안내 칩 가격은 products에서 계산. 보일지는 app.js가 정한다
  function float(tab, data) {
    const min = Math.min(...tab.products.map((id) => data.products[id].price));
    return `<div class="ap-float" aria-hidden="true"><span class="ap-float-note">${won(min)}원부터 · ${esc(data.vatLabel)}</span>`
      + `${cta(tab.id, tab.hero.cta, 'float').replace('<button', '<button tabindex="-1"')}</div>`;
  }

  function panel(tab, data, shown) {
    return `<div class="ap-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${shown ? '' : ' hidden'}>`
      + hero(tab) + why(tab) + benefits(tab, data) + pricing(tab, data)
      + steps(tab) + faq(tab) + notes(tab) + final(tab) + float(tab, data) + '</div>';
  }

  function loadFail() {
    return `<div class="ap-in"><div class="ap-sheetbox ap-fail" role="alert"><b>상품 정보를 불러오지 못했어요</b>`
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

  window.AddonRender = { tabs, panel, loadFail, sheet, I, esc, plain, proofCap, ringPos };
})();
