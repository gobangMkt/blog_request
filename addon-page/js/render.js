// 그리기 전용. 데이터와 상태를 받아 HTML 문자열만 돌려준다(이벤트·상태 변경 없음).
// 판정(어느 상태인지)은 app.js가, 스크롤 연출은 reveal.js가 한다.
// 비트 순서·부품은 docs/design-system.md §10.19(9판, U사장님 상품 페이지형 + 장면 차용).
// 구간마다 data-ref = 검수 화면에서 참고 레퍼런스를 붙이는 자리(review-refs/refs.js). 실제 페이지엔 영향 없음.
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
    checkC: '<svg width="22" height="22" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm3.9 5.2-5 5-2.3-2.3-1.3 1.3 3.6 3.6 6.3-6.3z"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 8.6 4.6-4.6 1.4 1.4-4.6 4.6 4.6 4.6-1.4 1.4-4.6-4.6L5.4 16 4 14.6 8.6 10 4 5.4 5.4 4z"/></svg>',
    out: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3h6v6h-2V6.4l-6.3 6.3-1.4-1.4L13.6 5H11zM4 5h5v2H5v8h8v-4h2v6H3V5z"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 13.4-5.7-5.7 1.4-1.4 4.3 4.3 4.3-4.3 1.4 1.4z"/></svg>',
    right: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="m7.6 15.7-1.4-1.4 4.3-4.3-4.3-4.3 1.4-1.4 5.7 5.7z"/></svg>',
    search: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 2a6.5 6.5 0 0 1 5.2 10.4l4 4-1.4 1.4-4-4A6.5 6.5 0 1 1 8.5 2Zm0 2a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9z"/></svg>',
    photo: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3h6l1.5 2H18v12H2V5h3.5zm3 4a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zm0 2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z"/></svg>',
    bigCheck: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 15.2 3.2 10.4l1.5-1.5L8 12.2l7.3-7.3 1.5 1.5z"/></svg>',
    bang: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 3h2v9H9zM9 14.5h2v2.5H9z"/></svg>',
    pause: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z"/></svg>',
    play: '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5v13L16.5 10z"/></svg>',
    store: '<svg width="24" height="24" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3h14l1 4.5c0 1.3-.9 2.3-2.2 2.4V17H4.2V9.9C2.9 9.8 2 8.8 2 7.5zm2.2 7v5h3.3v-3.5h3V15h3.3v-5c-.6-.1-1.1-.4-1.5-.8-.5.5-1.2.8-2 .8s-1.5-.3-2-.8c-.5.5-1.2.8-2 .8-.8 0-1.4-.3-2-.8-.3.4-.8.7-1.1.8z"/></svg>',
    spark: '<svg width="26" height="26" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM16 13l.8 2.2L19 16l-2.2.8L16 19l-.8-2.2L13 16l2.2-.8z"/></svg>',
    route: '<svg width="26" height="26" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2a3 3 0 0 1 1 5.8V12a2 2 0 0 0 4 0V8a4 4 0 0 1 8 0v4.2A3 3 0 1 1 16 12V8a2 2 0 0 0-4 0v4a4 4 0 0 1-8 0V7.8A3 3 0 0 1 5 2zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm12 10a1 1 0 1 0 0 2 1 1 0 0 0 0-2z"/></svg>',
    pin: '<svg width="26" height="26" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1a6.5 6.5 0 0 1 6.5 6.5c0 4.6-6.5 11.5-6.5 11.5S3.5 12.1 3.5 7.5A6.5 6.5 0 0 1 10 1zm0 4a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z"/></svg>',
    yt: '<svg width="30" height="30" viewBox="0 0 20 20" aria-hidden="true"><path d="M2.4 5.2C2.7 4 3.6 3.3 4.8 3.2 6.4 3 8.2 3 10 3s3.6 0 5.2.2c1.2.1 2.1.8 2.4 2 .3 1.5.4 3.2.4 4.8s-.1 3.3-.4 4.8c-.3 1.2-1.2 1.9-2.4 2-1.6.2-3.4.2-5.2.2s-3.6 0-5.2-.2c-1.2-.1-2.1-.8-2.4-2C2.1 13.3 2 11.6 2 10s.1-3.3.4-4.8zM8 6.8v6.4l5.2-3.2z"/></svg>',
    mark: '<svg width="30" height="30" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 2h14v16l-7-4-7 4zm4.5 4v6l5-3z"/></svg>',
    cut: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 4h16v12H2zm2 2v8h12V6zm1 1h3v2H5zm0 4h10v2H5z"/></svg>',
    cal: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 2h2v2h4V2h2v2h3v14H3V4h3zm-1 6v8h10V8zm2 2h3v3H7z"/></svg>',
    cam: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5h11v10H2zm12 3l4-2.5v9L14 12z"/></svg>',
    mic: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M7 3a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zm-3 6h2a4 4 0 0 0 8 0h2a6 6 0 0 1-5 5.9V17h3v2H6v-2h3v-2.1A6 6 0 0 1 4 9z"/></svg>',
    crown: '<svg width="30" height="30" viewBox="0 0 20 20" aria-hidden="true"><path d="M2 5l4.5 4L10 3l3.5 6L18 5l-1.5 10h-13zM3.5 16.5h13V18h-13z"/></svg>',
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

  // 구간 = 화면 끝까지 면(cls), 안쪽 = 가운데 1120 칸. ref = 검수용 레퍼런스 자리
  const sec = (cls, inner, o) => `<section class="ap-sec ${cls}"${o && o.id ? ` id="${o.id}"` : ''}`
    + `${o && o.ref ? ` data-ref="${o.ref}"` : ''}><div class="ap-in">${inner}</div></section>`;
  const head = (s, center) => `<div class="ap-head${center ? ' is-c' : ''}" data-reveal>`
    + `${s.eye ? `<p class="ap-eye">${esc(s.eye)}</p>` : ''}<h2 class="ap-h2">${fmt(s.title)}</h2>`
    + `${s.sub ? `<p class="ap-sub">${fmt(s.sub)}</p>` : ''}</div>`;
  const tierProducts = (tab, data) => tab.products.map((id) => data.products[id]);
  const priceLine = (tab, data) => tierProducts(tab, data).map((p) => `${p.name} ${man(p.price)}`).join(' · ');
  const minProduct = (tab, data) => tierProducts(tab, data).slice().sort((a, b) => a.price - b.price)[0];
  const points = (list) => `<ul class="ap-points">${list.map((t) => `<li>${I.check}<span>${fmt(t)}</span></li>`).join('')}</ul>`;

  const pill = (tabId, label, where, cls) => `<button type="button" class="ap-pill ${cls || ''}" data-act="to-price"`
    + ` data-tab="${tabId}" data-where="${where}">${esc(label)}${I.right}</button>`;

  // ---- 폰(실제 비율 9:19.5) ----
  const markPos = (hit) => `top:${hit[0]}%;height:${(hit[1] - hit[0]).toFixed(1)}%`;
  function phone(img, w, h, alt, hit, cls) {
    const mark = hit ? `<span class="ap-mark" style="${markPos(hit)}" aria-hidden="true"><em>고방 글</em></span>` : '';
    return `<div class="ap-phone${cls ? ' ' + cls : ''}"${alt ? ` role="img" aria-label="${esc(alt)}"` : ' aria-hidden="true"'}>`
      + `<div class="ap-phone-scr"><div class="ap-shot"><img src="${esc(img)}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async">`
      + `${mark}</div></div></div>`;
  }
  const shotPhone = (s, cls) => phone(s.img, 603, 1024,
    `네이버 모바일에서 "${s.query}"를 검색한 화면. 고방 블로그 글에 테두리가 있어요.`, s.hit, cls);

  // ---- 검색 캡처 조각: 고방 글 자리만 잘라 보여 준다(§10.19 .ap-frag) ----
  function frag(s, pad) {
    const p = pad == null ? 4 : pad;
    const top = Math.max(0, s.hit[0] - p);
    const span = Math.min(100, s.hit[1] + p) - top;
    const ratio = (603 / (1024 * span / 100)).toFixed(3);
    return `<div class="ap-frag" style="aspect-ratio:${ratio}" aria-hidden="true">`
      + `<img src="${esc(s.img)}" width="603" height="1024" alt="" loading="lazy" decoding="async" style="transform:translateY(-${top}%)">`
      + `<span class="ap-mark" style="top:${((s.hit[0] - top) / span * 100).toFixed(1)}%;height:${((s.hit[1] - s.hit[0]) / span * 100).toFixed(1)}%"><em>고방 글</em></span></div>`;
  }

  // 영상 루프(§10.5). autoplay 없음: 재생은 media.js가 정한다
  function loopVideo(id, m, label, big, sync) {
    return `<div class="ap-loop"><video class="ap-loop-v" data-loop="${id}"${sync ? ` data-sync="${sync}"` : ''} muted loop playsinline preload="none"`
      + ` disablepictureinpicture poster="${esc(m.poster)}" src="${esc(m.src)}" aria-label="${esc(label)}"></video>`
      + `<button type="button" class="ap-loop-tg${big ? ' is-big' : ''}" data-act="loop-toggle" data-loop="${id}" aria-label="예시 영상 재생">${I.play}</button></div>`;
  }

  // ---- 비트 1. 약속(U villy 히어로 판 + 토스 리뷰 사용 장면 + 당근 떠 있는 카드) ----
  function heroText(tab, data, h) {
    return `<div class="ap-hero-t" data-reveal><p class="ap-chip-eye">${esc(h.eye)}</p>`
      + `<h1 class="ap-h1">${fmt(h.title)}</h1><p class="ap-lead">${fmt(h.sub)}</p>`
      + `<div class="ap-hero-act">${pill(tab.id, h.cta, 'hero')}`
      + `<p class="ap-hero-price">${esc(priceLine(tab, data))} · ${esc(data.vatLabel)}</p></div></div>`;
  }
  function hero(tab, data) {
    const h = tab.hero;
    if (h.video) {
      const p = data.products[h.video];
      return sec('ap-hero', `<div class="ap-hero-pan">${heroText(tab, data, h)}`
        + `<figure class="ap-hero-video" data-reveal="stage"><div class="ap-vcard">${loopVideo('hero-' + tab.id, p.media, h.videoCaption, true)}</div>`
        + `${h.badge ? `<span class="ap-tilt">${esc(h.badge)}</span>` : ''}<figcaption class="ap-cap">${esc(h.videoCaption)}</figcaption></figure></div>`,
      { ref: 'v-hero' });
    }
    // 네이버 검색 화면 위쪽(검색창 + 첫 글)을 폰 틀 없이 크게: 검색창 글자가 읽혀야 네이버로 읽힌다
    const s = tab.proof.items[h.shot];
    const crop = h.crop;
    const mark = `top:${(s.hit[0] / crop * 100).toFixed(1)}%;height:${((s.hit[1] - s.hit[0]) / crop * 100).toFixed(1)}%`;
    return sec('ap-hero', `<div class="ap-hero-pan">${heroText(tab, data, h)}`
      + '<div class="ap-hero-stage" data-reveal="stage"><span class="ap-hero-deco" aria-hidden="true"><i></i><i></i></span>'
      + `<figure class="ap-hero-srch" role="img" aria-label="네이버 모바일에서 &quot;${esc(s.query)}&quot;를 검색한 화면. 고방 블로그 글이 첫 번째예요.">`
      + `<div class="ap-hero-srch-in" style="aspect-ratio:${(603 / (1024 * crop / 100)).toFixed(3)}">`
      + `<img src="${esc(s.img)}" width="603" height="1024" alt="" decoding="async">`
      + `<span class="ap-mark" style="${mark}" aria-hidden="true"><em>고방 글</em></span></div>`
      + `<span class="ap-fcard is-rank" aria-hidden="true"><i>${I.search}${esc(s.query)}</i><b>${esc(h.shotChip)}</b></span>`
      + `<span class="ap-tilt">${esc(h.badge)}</span></figure></div></div>`, { ref: 'b-hero' });
  }

  // ---- 비트 2. 결과 먼저(토스 리뷰 결과 카드 + 당근 사례 마퀴). 후기 대신 실제 검색 결과 ----
  function proof(tab) {
    const pr = tab.proof;
    if (!pr) return '';
    const zoomAttr = (i, s) => `data-act="shot-zoom" data-tab="${tab.id}" data-i="${i}" aria-label="&quot;${esc(s.query)}&quot; 검색 화면 크게 보기"`;
    const cards = pr.featured.map((i) => {
      const s = pr.items[i];
      return `<article class="ap-proof" data-reveal><div class="ap-proof-t"><p class="ap-proof-line">${fmt(s.line)}</p>`
        + `<div class="ap-proof-who"><p><b>네이버 모바일 검색 화면</b><span>고방 공식 블로그 글</span></p>`
        + `<button type="button" class="ap-round" ${zoomAttr(i, s)}>${I.right}</button></div></div>`
        + `<div class="ap-proof-fig"><div class="ap-proof-shot"><p class="ap-proof-q"><i>N</i>${esc(s.query)}</p>${frag(s, 0)}</div></div></article>`;
    }).join('');
    const rest = pr.items.map((s, i) => ({ s, i })).filter((x) => !pr.featured.includes(x.i));
    const chip = ({ s, i }) => `<button type="button" class="ap-mchip" ${zoomAttr(i, s)}>`
      + `<span class="ap-mchip-img">${frag(s, 1)}</span><span class="ap-mchip-t"><b>${I.search}${esc(s.query)}</b>`
      + `<span>${esc(s.branch ? `${s.branch} · ${s.rank}` : s.rank)}</span></span></button>`;
    const half = Math.ceil(rest.length / 2);
    const row = (list, rev) => `<div class="ap-marq-row${rev ? ' is-rev' : ''}"><div class="ap-marq-track">`
      + list.map(chip).join('') + `<span class="ap-marq-dup" aria-hidden="true">${list.map(chip).join('')}</span></div></div>`;
    return sec('ap-soft', `${head(pr)}<div class="ap-proofs">${cards}</div>`
      + `<div class="ap-marq" data-reveal>${row(rest.slice(0, half))}${row(rest.slice(half), true)}</div>`
      + `<p class="ap-note">${esc(pr.note)}</p>`, { id: `proof-${tab.id}`, ref: 'b-proof' });
  }

  // ---- 비트 3. 고민 → 답(U care 말풍선 + 당근 smb 왜 필요할까요 3칸). 칸마다 작은 그림 ----
  function wfig(kind) {
    if (kind === 'level') {
      return '<div class="ap-wfig" aria-hidden="true"><div class="ap-wcard is-level"><p class="ap-wk">고방 공식 블로그</p>'
        + `<p class="ap-wv">${I.spark}최적화 2+</p><p class="ap-wtag">블덱스 조회</p></div></div>`;
    }
    if (kind === 'photos') {
      return '<div class="ap-wfig" aria-hidden="true"><div class="ap-wphotos">'
        + ['blog-moment-bed', 'blog-yeon-room', 'blog-yeon-kitchen'].map((n, i) => `<img class="is-${i}" src="assets/photo/${n}.webp" width="966" height="725" alt="" loading="lazy">`).join('')
        + `</div><span class="ap-warrow">${I.right}</span><div class="ap-wcard is-doc"><p class="ap-wk">글 1건</p><i></i><i></i><i></i></div></div>`;
    }
    if (kind === 'receipt') {
      return '<div class="ap-wfig" aria-hidden="true"><div class="ap-wcard is-receipt"><p class="ap-wk">블로그 포스팅</p>'
        + `<p class="ap-wv">결제 1회</p><p class="ap-wtag is-ok">${I.check}월 결제 없음</p></div></div>`;
    }
    return '';
  }
  function worry(tab) {
    const w = tab.worry;
    if (!w) return '';
    const bubs = w.bubbles.map((t, i) => `<li class="ap-bub${i % 2 ? ' is-r' : ''}" style="--i:${i}">`
      + `<span class="ap-bub-ico">${I.store}</span><p>${esc(t)}</p></li>`).join('');
    const cols = w.items.map((it) => `<li>${wfig(it.fig)}<h3 class="ap-h3">${esc(it.t)}</h3><p class="ap-body">${fmt(it.d)}</p></li>`).join('');
    return sec('ap-white', `<div class="ap-tpan"><ul class="ap-bubs" data-reveal="seq">${bubs}</ul></div>`
      + `<div class="ap-head is-c" data-reveal><h2 class="ap-h2">${fmt(w.title)}</h2></div>`
      + `<ul class="ap-why3" data-reveal>${cols}</ul>`, { ref: 'b-worry' });
  }

  // ---- 비트 4. 작동 3컷(당근 smb 단계: 숫자 원 + 판 + 떠 있는 카드) ----
  function miniOrder(tab, data) {
    const p = data.products[tab.products[1]];
    return '<div class="ap-fcard is-order"><p class="ap-mo-k">지점</p><p class="ap-mo-v">내 지점</p>'
      + `<p class="ap-mo-k">상품</p><p class="ap-mo-v">${esc(p.fullName)}</p>`
      + '<p class="ap-mo-k">키워드</p><p class="ap-mo-kw"><span>노량진 고시원</span><span>노량진 원룸</span></p>'
      + `<p class="ap-mo-pay">${won(p.price)}원 결제하기</p></div>`;
  }
  function how(tab, data) {
    const hw = tab.how;
    if (!hw) return '';
    const items = hw.items.map((it, i) => {
      let fig = '';
      if (it.kind === 'order') fig = miniOrder(tab, data);
      else if (it.kind === 'post') {
        fig = `${phone(it.img, 390, 898, '', null, 'is-pan')}<div class="ap-post-src" aria-hidden="true">`
          + (it.photos || []).map((src, k) => `<img class="is-${k}" src="${esc(src)}" width="960" height="540" alt="" loading="lazy">`).join('')
          + `</div><span class="ap-fcard is-tag">${I.photo}${esc(it.chip)}</span>`;
      }
      else fig = `<div class="ap-frag-card">${frag(tab.proof.items[it.shot])}</div><span class="ap-fcard is-tag">${esc(it.chip)}</span>`;
      return `<li class="ap-stepc"><p class="ap-num">${i + 1}</p><h3 class="ap-h3">${esc(it.t)}</h3>`
        + `<p class="ap-body">${esc(it.d)}</p><div class="ap-step-pan is-${it.kind}">${fig}</div></li>`;
    }).join('');
    return sec('ap-band', `${head(hw, true)}<ol class="ap-steps3" data-reveal>${items}</ol>`, { ref: 'b-how' });
  }

  // ---- 비트 5. 실물 글 2타입(U villy 강점 라벨 + 토스 판 안 폰) ----
  function types(tab) {
    const t = tab.types;
    if (!t) return '';
    const cols = t.items.map((it) => `<article class="ap-type" data-reveal><p class="ap-lbl">${it.tag ? `<b>${esc(it.tag)}</b>` : ''}${esc(it.label)}</p>`
      + `<h3 class="ap-h3 is-big">${fmt(it.head)}</h3>${points(it.points)}`
      + `<div class="ap-type-pan">${phone(it.img, 390, 898, `${it.label} 실제 발행 글 첫 화면`, null, 'is-pan')}</div>`
      + `<p class="ap-cap">${esc(it.src)} · <a href="${esc(it.url)}" target="_blank" rel="noopener" data-act="example-link">실제 글 보기${I.out}</a></p></article>`).join('');
    return sec('ap-white', `${head(t, true)}<div class="ap-types">${cols}</div>`, { id: `types-${tab.id}`, ref: 'b-types' });
  }

  // ---- 영상 비트 2. 이런 지점에(U villy 2x2) ----
  function fit(tab) {
    const f = tab.fit;
    if (!f) return '';
    const cards = f.items.map((it) => `<li><span class="ap-fit-ico">${I[it.icon]}</span><p>${fmt(it.t)}</p></li>`).join('');
    return sec('ap-white is-snug', `<div class="ap-tpan is-fit"><h2 class="ap-h2" data-reveal>${fmt(f.title)}</h2>`
      + `<ul class="ap-fit" data-reveal>${cards}</ul></div>`, { ref: 'v-fit' });
  }

  // ---- 영상 비트 3. 만드는 방법: 등급 탭 + 등급별 패널(§10.19 17) ----
  function ways(tab, data) {
    const w = tab.ways;
    if (!w) return '';
    const pick = w.pick || w.items[0].product;
    const segs = w.items.map((it, i) => {
      const on = it.product === pick;
      const c = w.flow[i];
      return `<button type="button" class="ap-seg-b is-${c.tier}" role="tab" id="wt-${it.product}"`
        + ` aria-selected="${on}" aria-controls="wp-${it.product}" tabindex="${on ? 0 : -1}"`
        + ` data-act="way-tab" data-way="${it.product}"><i class="ap-seg-r" aria-hidden="true">${I.check}</i>`
        + `<span class="ap-seg-t"><b>${esc(c.label)}</b><small>${esc(c.tag)}</small></span>`
        + `${it.rec ? `<em>${esc(it.rec)}</em>` : ''}</button>`;
    }).join('');
    const panels = w.items.map((it, i) => {
      const p = data.products[it.product];
      const c = w.flow[i];
      const yt = it.youtube ? `<a class="ap-link" href="${esc(it.youtube.url)}" target="_blank" rel="noopener" data-act="example-video">${esc(it.youtube.label)}${I.out}</a>` : '';
      const stills = it.stills.map((s) => `<figure class="ap-still"><img src="${esc(s.img)}" width="960" height="540" alt="" loading="lazy" decoding="async">`
        + `<figcaption>${esc(s.tag)}</figcaption></figure>`).join('');
      return `<article class="ap-way is-${c.tier}" role="tabpanel" id="wp-${it.product}" aria-labelledby="wt-${it.product}"${it.product === pick ? '' : ' hidden'}>`
        + `<p class="ap-lbl">${esc(it.label)}</p><h3 class="ap-h3 is-big">${esc(it.head)}</h3>${points(it.points)}`
        + `<div class="ap-way-media"><div class="ap-vcard">${loopVideo(it.product, p.media, it.how)}</div>`
        + `<div class="ap-stills">${stills}</div><div class="ap-cap-row"><p class="ap-cap">${esc(it.how)}</p>${yt}</div></div>`
        + `${steps(c)}</article>`;
    }).join('');
    const hint = w.segHint ? `<p class="ap-seg-hint">${esc(w.segHint)}</p>` : '';
    return sec('ap-band', `${head(w, true)}${hint}<div class="ap-seg" role="tablist" aria-label="${esc(w.segLabel || '등급')}">${segs}</div>`
      + `<div class="ap-ways">${panels}</div>`, { id: `ways-${tab.id}`, ref: 'v-ways' });
  }
  // 만드는 순서(§10.19 14·17): 등급색 원 + 세로 선, 아래 사장님 할 일
  function steps(c) {
    return `<div class="ap-flow-col is-${c.tier}"><p class="ap-flow-k">만드는 순서 · ${c.steps.length}단계</p>`
      + `<ol class="ap-flow-steps">${c.steps.map((s) => `<li><i>${I[s.icon] || ''}</i><p>${esc(s.t)}`
        + `${s.d ? `<small>${esc(s.d)}</small>` : ''}</p></li>`).join('')}</ol>`
      + `<p class="ap-flow-mine"><span>사장님 할 일</span>${esc(c.mine)}</p></div>`;
  }

  // ---- 영상 비트 4. 고급형만 받는 것(당근 광고란 솔루션 판 3) ----
  // 고급형 혜택 장면(§10.19 11): 혜택마다 실물처럼 보이는 작은 장면 하나
  function xfig(kind) {
    if (kind === 'yt') {
      return '<div class="ap-xfig" aria-hidden="true"><div class="ap-xyt"><div class="ap-xyt-th">'
        + '<img src="assets/photo/prem-yt-thumb.webp" alt="" loading="lazy">'
        + `<span class="ap-xyt-play">${I.play}</span></div><p class="ap-xyt-t"><b>빌리투어</b>지점 소개 영상</p></div>`
        + `<span class="ap-xbadge">${I.check}영구 게시</span></div>`;
    }
    if (kind === 'mark') {
      // 고방 실제 화면(§10.19 16): 상단 필터 "영상투어" + 목록 카드 썸네일 ▶
      return '<div class="ap-xfig" aria-hidden="true"><div class="ap-xgb"><div class="ap-xgb-bar">'
        + `<span class="is-on">${I.cam}영상투어</span><span>월세</span><span>보증금</span></div>`
        + '<div class="ap-xgb-card"><div class="ap-xgb-th"><img src="assets/photo/hs-p-room.webp" alt="" loading="lazy">'
        + `<span class="ap-xgb-play">${I.play}</span></div>`
        + '<div class="ap-xgb-t"><b></b><p><span>고시원</span>내 지점</p><i></i><i></i></div></div></div></div>';
    }
    return '<div class="ap-xfig" aria-hidden="true"><div class="ap-xsig">'
      + `<span class="ap-xsig-ico">${I.crown}</span><p class="ap-xsig-k">광고 최상위 등급</p>`
      + `<p class="ap-xsig-v">시그니처</p><span class="ap-xsig-ok">${I.check}구매 가능</span></div></div>`;
  }
  function extras(tab) {
    const x = tab.extras;
    if (!x) return '';
    const cols = x.items.map((it, i) => `<li style="--i:${i}">${xfig(it.icon)}`
      + `<h3 class="ap-h3">${esc(it.t)}</h3><p class="ap-body">${fmt(it.d)}</p></li>`).join('');
    return sec('ap-white', `<div class="ap-xpan">${head(x, true)}<ul class="ap-extras" data-reveal>${cols}</ul></div>`, { ref: 'v-extras' });
  }

  // ---- 가격(U period: 등급색 카드 2 + 유의사항) ----
  function priceBox(p, vatLabel) {
    const list = p.listPrice
      ? `<p class="ap-list"><s>${won(p.listPrice)}원</s>${p.discountLabel ? `<span>${esc(p.discountLabel)}</span>` : ''}</p>` : '';
    const chip = p.priceTentative ? '<span class="ap-tent">임시 가격</span>' : '';
    return `<div class="ap-price">${list}<p class="ap-sale"><b>${won(p.price)}</b><span>원</span>${chip}</p>`
      + `<p class="ap-vat">${esc(vatLabel)}</p></div>`;
  }
  function card(id, p, vatLabel) {
    const prem = p.tier === 'premium';
    const incl = p.includes.map((t) => `<li>${I.check}<span>${esc(t.replace(/^\+ /, ''))}</span></li>`).join('');
    const badge = prem && p.badge ? `<p class="ap-tbadge">${esc(p.badge)}</p>` : '';
    const perk = p.perk ? `<p class="ap-perk">${esc(p.perk)}</p>` : '';
    return `<article class="ap-tcard${prem ? ' is-b' : ' is-a'}" aria-labelledby="name-${id}">${badge}`
      + `<h3 id="name-${id}" class="ap-tname" tabindex="-1">${esc(p.name)}</h3><p class="ap-tline">${esc(p.line)}</p>`
      + `${priceBox(p, vatLabel)}<button type="button" class="ap-buy" data-act="buy" data-product="${id}"`
      + ` aria-label="${esc(p.fullName)} 구매하기">구매하기</button><ul class="ap-incl">${incl}</ul>${perk}</article>`;
  }
  function spec(tab, data) {
    const sp = tab.spec;
    const [a, b] = tierProducts(tab, data);
    const cell = (v, t) => (v === true ? `<td class="is-${t}">${I.checkC}<span class="ap-sr">있음</span></td>`
      : v === false ? `<td class="is-${t} is-no">${I.x}<span class="ap-sr">없음</span></td>` : `<td class="is-${t}">${esc(v)}</td>`);
    const body = sp.groups.map((g) => `<tr class="ap-spec-g"><th scope="rowgroup">${esc(g.name)}</th><td class="is-a"></td><td class="is-b"></td></tr>`
      + g.rows.map((r) => `<tr><th scope="row">${esc(r.k)}</th>${cell(r.a, 'a')}${cell(r.b, 'b')}</tr>`).join('')).join('');
    return `<div class="ap-spec" data-reveal><h3 class="ap-h3 is-c">${esc(sp.title)}</h3><table>`
      + `<thead><tr><td></td><th scope="col" class="is-a">${esc(a.name)}</th><th scope="col" class="is-b">${esc(b.name)}${sp.pick ? `<em>${esc(sp.pick)}</em>` : ''}</th></tr></thead>`
      + `<tbody>${body}</tbody></table></div>`;
  }
  // 견본 나란히(§10.19 21): 두 등급 견본을 같은 크기로, 같은 묶음이라 함께 재생
  function vcompare(tab, data) {
    const c = tab.pricing.compare;
    if (!c) return '';
    const cols = c.items.map((id) => {
      const p = data.products[id];
      return `<figure class="ap-vcmp-i is-${p.tier === 'premium' ? 'b' : 'a'}">`
        + `<figcaption class="ap-vcmp-h"><b>${esc(p.name)}</b><span>${esc(p.line)}</span></figcaption>`
        + `<div class="ap-vcard">${loopVideo('cmp-' + id, p.media, p.name + ' 견본 영상', false, 'cmp-' + tab.id)}</div></figure>`;
    }).join('');
    return `<div class="ap-vcmp" data-reveal><h3 class="ap-h3 is-c">${esc(c.title)}</h3><div class="ap-vcmp-g">${cols}</div></div>`;
  }
  function pricing(tab, data) {
    const pr = tab.pricing;
    const cards = tab.products.map((id) => card(id, data.products[id], data.vatLabel)).join('');
    const buyNote = pr.buyNote ? `<p class="ap-buynote">${esc(pr.buyNote)}</p>` : '';
    const notes = `<ul class="ap-pnotes">${pr.notes.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`;
    return sec('ap-white ap-pricing', `${head(pr, true)}${spec(tab, data)}${vcompare(tab, data)}<div class="ap-tcards" data-reveal>${cards}</div>${buyNote}${notes}`,
      { id: `price-${tab.id}`, ref: 'price' });
  }

  // ---- 자주 묻는 질문(U period 접기 목록) ----
  function faq(tab) {
    const f = tab.faq;
    const rows = f.items.map((it) => `<details><summary data-act="faq"><span>Q. ${esc(it.q)}</span>${I.chev}</summary>`
      + `<p>${esc(it.a)}</p></details>`).join('');
    return sec('ap-band', `<h2 class="ap-h2 is-c" data-reveal>${esc(f.title)}</h2><div class="ap-faq" data-reveal>${rows}</div>`, { ref: 'faq' });
  }

  // ---- 마무리(U care 옅은 판 + 오른쪽 실물) ----
  function final(tab, data) {
    const f = tab.final;
    let fig;
    if (f.video) {
      const p = data.products[f.video];
      fig = `<div class="ap-close-fig is-video"><div class="ap-vcard">${loopVideo('final-' + tab.id, p.media, p.media.caption)}</div></div>`;
    } else {
      fig = `<div class="ap-close-fig">${shotPhone(tab.proof.items[f.shot], 'is-pan')}</div>`;
    }
    return sec('ap-white ap-final', `<div class="ap-close" data-reveal><div class="ap-close-t"><h2 class="ap-h2">${fmt(f.title)}</h2>`
      + `<p class="ap-sub">${esc(f.sub)}</p>${pill(tab.id, f.cta, 'final')}`
      + `<p class="ap-close-price">${esc(priceLine(tab, data))} · ${esc(data.vatLabel)}</p></div>${fig}</div>`, { ref: 'close' });
  }

  // 떠 있는 알약(U사장님 "제작 문의하기"). 보일지는 app.js가 정한다
  function float(tab, data) {
    const p = minProduct(tab, data);
    return `<div class="ap-float" aria-hidden="true"><button type="button" class="ap-float-btn" tabindex="-1" data-act="to-price"`
      + ` data-tab="${tab.id}" data-where="float"><span>${esc(man(p.price))}부터${p.priceTentative ? ' · 임시' : ''}</span>`
      + `<b>구매하기</b>${I.right}</button></div>`;
  }

  function panel(tab, data, shown) {
    const mid = tab.ways ? fit(tab) + ways(tab, data) + extras(tab) : proof(tab) + worry(tab) + how(tab, data) + types(tab);
    return `<div class="ap-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${shown ? '' : ' hidden'}>`
      + hero(tab, data) + mid + pricing(tab, data) + faq(tab) + final(tab, data) + float(tab, data) + '</div>';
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
      + `<p class="ap-zoom-sub">네이버 모바일 검색 · ${esc(it.branch ? it.branch + " · " + it.rank : it.rank)}</p>`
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
