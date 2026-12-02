// 그리기 전용. 데이터와 상태를 받아 HTML 문자열만 돌려준다(이벤트·상태 변경 없음).
// 판정(어느 상태인지)은 app.js가 하고, 여기는 받은 대로 그린다.
// 구간 순서·부품은 docs/design-system.md §10.17(7판, 서비스 대행 판매형).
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
  // 만원 단위 표기(70000 → 7만원). 만 단위로 안 떨어지면 원 단위
  const man = (n) => (n % 10000 === 0 ? `${n / 10000}만원` : `${won(n)}원`);

  // 아이콘: viewBox 20, fill 전용 단색(스킬 icon-design). 기능 표시에만 쓴다
  const I = {
    check: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M8.2 14.6 3.9 10.3l1.4-1.4 2.9 2.9 6.5-6.5 1.4 1.4z"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M9 4h2v5h5v2h-5v5H9v-5H4V9h5z"/></svg>',
    x: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 8.6 4.2-4.2 1.4 1.4-4.2 4.2 4.2 4.2-1.4 1.4-4.2-4.2-4.2 4.2-1.4-1.4 4.2-4.2-4.2-4.2 1.4-1.4z"/></svg>',
    dash: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 9h10v2H5z"/></svg>',
    checkCircle: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Zm3.6 5.2-4.7 4.7-2.5-2.5-1.2 1.2 3.7 3.7 5.9-5.9z"/></svg>',
    out: '<svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3h6v6h-2V6.4l-6.3 6.3-1.4-1.4L13.6 5H11zM4 5h5v2H5v8h8v-4h2v6H3V5z"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="m10 13.4-5.7-5.7 1.4-1.4 4.3 4.3 4.3-4.3 1.4 1.4z"/></svg>',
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

  // 구간: 흰(ap-white) · 연회색(ap-band) · 어두운(ap-dark) 면. 머리는 왼쪽 정렬 제목 + 부연
  const sec = (cls, inner, id) => `<section class="ap-sec ${cls}"${id ? ` id="${id}"` : ''}><div class="ap-in">${inner}</div></section>`;
  const head = (s) => `<div class="ap-head">${s.eye ? `<p class="ap-eye">${esc(s.eye)}</p>` : ''}`
    + `<h2 class="ap-h2">${fmt(s.title)}</h2>${s.sub ? `<p class="ap-sub">${fmt(s.sub)}</p>` : ''}</div>`;
  const tierProducts = (tab, data) => tab.products.map((id) => data.products[id]);
  // "일반형 7만원 · 고급형 15만원"(히어로 미니 가격·마무리)
  const priceLine = (tab, data) => tierProducts(tab, data)
    .map((p) => `${p.tier === 'premium' ? '고급형' : '일반형'} ${man(p.price)}`).join(' · ');
  const minProduct = (tab, data) => tierProducts(tab, data).slice().sort((a, b) => a.price - b.price)[0];

  // 버튼: 주 = 같은 탭 가격 구간으로 이동, 보조 = 같은 탭 다른 구간으로 이동
  const ctaBtn = (tabId, label, where, cls) => `<button type="button" class="ap-btn ${cls || 'is-pri'}" data-act="to-price"`
    + ` data-tab="${tabId}" data-where="${where}">${esc(label)}</button>`;
  const secBtn = (tabId, s, cls) => `<button type="button" class="ap-btn ${cls || 'is-line'}" data-act="to-sec"`
    + ` data-to="${s.to}-${tabId}">${esc(s.label)}</button>`;

  // ---- 히어로 ----
  const markPos = (hit) => `top:${hit[0]}%;height:${(hit[1] - hit[0]).toFixed(1)}%`;
  function heroPlate(tab, data) {
    const h = tab.hero;
    if (h.video) {
      const p = data.products[h.video];
      return `<div class="ap-hero-plate is-video"><div class="ap-vcard">${loopVideo('hero-' + tab.id, p.media, h.videoCaption, true)}</div>`
        + `<p class="ap-vcap">${esc(h.videoCaption)}</p></div>`;
    }
    const shot = tab.proof.items[h.phone];
    const chips = h.chips.map((c) => `<span class="ap-chip is-white">${esc(c)}</span>`).join('');
    return `<div class="ap-hero-plate"><div class="ap-hero-chips">${chips}</div>`
      + `<div class="ap-phone" role="img" aria-label="네이버 모바일에서 &quot;${esc(shot.query)}&quot;를 검색한 화면. 고방 블로그 글에 테두리가 있어요.">`
      + `<div class="ap-phone-scr"><img src="${esc(shot.img)}" width="603" height="1024" alt="" decoding="async">`
      + `<span class="ap-mark" style="${markPos(shot.hit)}" aria-hidden="true"><em>고방 글</em></span></div></div></div>`;
  }

  function hero(tab, data) {
    const h = tab.hero;
    const vat = esc(data.vatLabel);
    return sec('ap-hero', `<p class="ap-eye">${esc(h.eye)}</p><h1 class="ap-h1">${fmt(h.title)}</h1>`
      + heroPlate(tab, data)
      + `<p class="ap-hero-sub">${fmt(h.sub)}</p><p class="ap-hero-price">${esc(priceLine(tab, data))}<span>${vat}</span></p>`
      + `<div class="ap-hero-btns">${ctaBtn(tab.id, h.cta, 'hero', 'is-bright')}${secBtn(tab.id, h.sub2, 'is-line-d')}</div>`);
  }

  // ---- 숫자 증거: 기록 한 줄 + 캡처 벽 ----
  function proof(tab) {
    const s = tab.proof;
    if (!s) return '';
    const items = s.items.map((it, i) => `<li><button type="button" class="ap-wall-img" data-act="shot-zoom" data-tab="${tab.id}" data-i="${i}"`
      + ` aria-label="&quot;${esc(it.query)}&quot; 검색 화면 크게 보기">`
      + `<img src="${esc(it.img)}" width="603" height="1024" alt="" loading="lazy" decoding="async">`
      + `<span class="ap-mark" style="${markPos(it.hit)}" aria-hidden="true"><em>고방 글</em></span></button>`
      + `<p class="ap-wall-q">"${esc(it.query)}"</p></li>`).join('');
    return sec('ap-white', `${head(s)}<p class="ap-record">${fmt(s.record)} <span>${esc(s.recordBase)}</span></p>`
      + `<div class="ap-wall" id="wall-${tab.id}"><ul>${items}</ul><span class="ap-wall-fade" aria-hidden="true"></span></div>`
      + `<button type="button" class="ap-btn is-line ap-wall-more" data-act="wall-more" data-tab="${tab.id}"`
      + ` aria-controls="wall-${tab.id}" aria-expanded="false">${esc(s.more)}</button>`
      + `<p class="ap-note">${esc(s.note)}</p>`, `proof-${tab.id}`);
  }

  // ---- 결과물 견본(블로그): 실발행 글을 브라우저 틀에 ----
  function results(tab) {
    const r = tab.results;
    if (!r) return '';
    // 두 편은 토글(탭 알약)로 한 칸에 번갈아 보인다: 위아래로 쌓으면 가격이 페이지 절반 뒤로 밀린다(§10.17)
    const tabsHtml = r.items.map((it, i) => `<button type="button" class="ap-toggle" role="tab" data-act="mock-tab"`
      + ` data-tab="${tab.id}" data-i="${i}" id="mock-${tab.id}-t${i}" aria-controls="mock-${tab.id}-${i}"`
      + ` aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(it.name)}</button>`).join('');
    const items = r.items.map((it, i) => `<li class="ap-mock" role="tabpanel" id="mock-${tab.id}-${i}"`
      + ` aria-labelledby="mock-${tab.id}-t${i}"${i === 0 ? '' : ' hidden'}><p class="ap-mock-n">${String(i + 1).padStart(2, '0')}</p>`
      + `<h3 class="ap-mock-h">${esc(it.name)}</h3><p class="ap-mock-t">${esc(it.text)}</p>`
      + `<div class="ap-browser"><div class="ap-browser-bar" aria-hidden="true"><i></i><i></i><i></i><span>blog.naver.com/neoflat1116</span></div>`
      + `<div class="ap-browser-body"><img src="${esc(it.img)}" width="390" height="898" alt="${esc(it.name)} 실제 발행 글 첫 화면" loading="lazy" decoding="async"></div></div>`
      + `<p class="ap-mock-src">${esc(it.src)}</p><a class="ap-link is-d" href="${esc(it.url)}" target="_blank" rel="noopener"`
      + ` data-act="example-link">글 전체 보기${I.out}</a></li>`).join('');
    return sec('ap-dark', `${head(r)}<div class="ap-toggles" role="tablist" aria-label="작성 타입">${tabsHtml}</div>`
      + `<ul class="ap-mocks">${items}</ul>`);
  }

  // ---- 결과물 견본(영상): 16:9 카드 1열 ----
  // 영상 루프(§10.5). autoplay 없음: 재생은 media.js가 정한다. big = 가운데 재생 원(히어로)
  function loopVideo(id, m, label, big) {
    return `<div class="ap-loop"><video class="ap-loop-v" data-loop="${id}" muted loop playsinline preload="none"`
      + ` disablepictureinpicture poster="${esc(m.poster)}" src="${esc(m.src)}" aria-label="${esc(label)}"></video>`
      + `<button type="button" class="ap-loop-tg${big ? ' is-big' : ''}" data-act="loop-toggle" data-loop="${id}" aria-label="예시 영상 재생">${I.play}</button></div>`;
  }

  function samples(tab, data) {
    const s = tab.samples;
    if (!s) return '';
    const items = s.items.map((it) => {
      const p = data.products[it.product];
      const yt = it.youtube ? `<a class="ap-link" href="${esc(it.youtube.url)}" target="_blank" rel="noopener" data-act="example-video">${esc(it.youtube.label)}${I.out}</a>` : '';
      return `<article class="ap-vsample"><div class="ap-vsample-media">${loopVideo(it.product, p.media, it.how)}</div>`
        + `<div class="ap-vsample-t"><h3 class="ap-h3">${esc(it.name)}</h3><p class="ap-how">${esc(it.how)}</p>`
        + `<p class="ap-body">${fmt(it.body)}</p>${yt}</div></article>`;
    }).join('');
    return sec('ap-band', `${head(s)}<div class="ap-vsamples">${items}</div>`, `samples-${tab.id}`);
  }

  // ---- 다른 방법과 비교 ----
  function alt(tab) {
    const a = tab.alt;
    if (!a) return '';
    const ico = { y: I.check, n: I.x, m: I.dash };
    const word = { y: '좋은 점', n: '아쉬운 점', m: '경우에 따라 다름' };
    const cards = a.items.map((c) => `<li class="ap-alt${c.ours ? ' is-ours' : ''}"><p class="ap-alt-h"><b>${esc(c.name)}</b>`
      + `${c.badge ? `<span class="ap-chip">${esc(c.badge)}</span>` : ''}</p><ul>`
      + c.rows.map((r) => `<li class="is-${r.mark}">${ico[r.mark]}<span><span class="ap-sr">${word[r.mark]}: </span>${esc(r.t)}</span></li>`).join('')
      + '</ul></li>').join('');
    return sec('ap-band', `${head(a)}<ul class="ap-alts">${cards}</ul>`);
  }

  // ---- 가격 ----
  function price(p, vatLabel, premium) {
    // 정가는 부가세 줄에 붙여 두 카드 머리 높이를 같게 둔다(§10.17 완료 전 확인 3)
    const list = p.listPrice
      ? ` · <s>정가 ${man(p.listPrice)}</s>${p.discountLabel ? ` ${esc(p.discountLabel)}` : ''}` : '';
    const num = p.price % 10000 === 0 ? `<b>${p.price / 10000}</b><span>만원</span>` : `<b>${won(p.price)}</b><span>원</span>`;
    const chip = p.priceTentative ? '<span class="ap-chip">임시 가격</span>' : '';
    return `<div class="ap-price${premium ? ' is-prem' : ''}"><p class="ap-sale">${num}${chip}</p>`
      + `<p class="ap-vat">${esc(vatLabel)}${list}</p></div>`;
  }

  function card(id, p, vatLabel) {
    const prem = p.tier === 'premium';
    // "+ "로 시작하는 줄 = 일반형에 더해지는 것(블로그 고급형 누적형, 지식 대행형 차등 규칙)
    const incl = p.includes.map((t) => (t.startsWith('+ ')
      ? `<li>${I.plus}<span>${esc(t.slice(2))}</span></li>`
      : `<li>${I.check}<span>${esc(t)}</span></li>`)).join('');
    const perk = p.perk ? `<p class="ap-perk">${esc(p.perk)}</p>` : '';
    return `<article class="ap-card${prem ? ' is-premium' : ''}" aria-labelledby="name-${id}">`
      + `<div class="ap-card-head"><h3 id="name-${id}" tabindex="-1">${esc(p.name)}</h3>${price(p, vatLabel, prem)}</div>`
      + `<div class="ap-card-body"><p class="ap-line">${esc(p.line)}</p><ul class="ap-incl">${incl}</ul>${perk}`
      + `<button type="button" class="ap-buy" data-act="buy" data-product="${id}"`
      + ` aria-label="${esc(p.fullName)} 구매하기">구매하기</button></div></article>`;
  }

  // 등급 1:1 비교표: 두 열 같은 굵기·같은 면
  function compare(tab, data) {
    const c = tab.compare;
    if (!c) return '';
    const [a, b] = tierProducts(tab, data);
    const rows = c.rows.map((r) => `<tr><th scope="row">${esc(r.k)}</th><td>${esc(r.a)}</td><td>${esc(r.b)}</td></tr>`).join('');
    return `<div class="ap-cmp"><table><caption>${esc(c.caption)}</caption>`
      + `<thead><tr><td></td><th scope="col">${esc(a.name)}</th><th scope="col">${esc(b.name)}</th></tr></thead>`
      + `<tbody>${rows}</tbody></table></div>`;
  }

  function limits(tab) {
    const travel = tab.travel ? `<p class="ap-travel">${esc(tab.travel)}</p>` : '';
    const l = tab.limit;
    const box = l ? `<div class="ap-limit"><p class="ap-limit-h">${esc(l.title)}</p><ul>`
      + l.items.map((t) => `<li>${fmt(t)}</li>`).join('') + '</ul></div>' : '';
    return travel + box;
  }

  function pricing(tab, data) {
    const cards = tab.products.map((id) => card(id, data.products[id], data.vatLabel)).join('');
    return sec('ap-white ap-pricing', `${head(tab.pricing)}<div class="ap-cards" id="cards-${tab.id}">${cards}</div>`
      + compare(tab, data) + limits(tab), `price-${tab.id}`);
  }

  // ---- 진행 단계 ----
  // 오른쪽 그림 칸: 단계 내용을 선과 면으로 그린 작은 그림(뜻은 카드 글이 말하고 그림은 장식이라 숨김)
  const PIC = {
    pay: '<span class="p-card"><i class="p-l w60"></i><i class="p-l w40"></i><i class="p-btn"></i></span>',
    form: '<span class="p-card"><i class="p-in"></i><i class="p-in"></i><i class="p-in is-on"></i></span>',
    write: '<span class="p-card"><i class="p-l w80 is-b"></i><i class="p-l w90"></i><i class="p-l w70"></i><i class="p-l w85"></i></span>',
    search: '<span class="p-card"><i class="p-q"></i><i class="p-hit"></i><i class="p-l w70"></i></span>',
    chat: '<span class="p-chat"><i class="p-l w80"></i><i class="p-l w50"></i></span>',
    camera: '<span class="p-cam"><i></i></span>',
    play: '<span class="p-vid"><i></i></span>',
  };
  function steps(tab) {
    const st = tab.steps;
    const items = st.items.map((s, i) => `<li class="ap-step"><span class="ap-step-n">${i + 1}</span><div class="ap-step-b">`
      + `<p class="ap-step-h"><b>${esc(s.name)}</b>${s.tag ? `<span class="ap-chip">${esc(s.tag)}</span>` : ''}</p>`
      + `${s.chip ? `<span class="ap-chip is-time">${esc(s.chip)}</span>` : ''}<p class="ap-step-t">${esc(s.text)}</p>`
      + `${s.todo ? `<p class="ap-step-todo">사장님이 하실 일 · ${esc(s.todo)}</p>` : ''}</div>`
      + `<span class="ap-pic" aria-hidden="true">${PIC[s.pic] || ''}</span></li>`).join('');
    return sec('ap-band', `${head(st)}<ol class="ap-steps">${items}</ol>`);
  }

  // ---- 조건 · 자주 묻는 질문 · 마무리 ----
  function terms(tab) {
    const t = tab.terms;
    const items = t.items.map((x) => `<li class="ap-term"><b>${esc(x.k)}</b><p>${esc(x.v)}</p></li>`).join('');
    return sec('ap-white', `${head(t)}<ul class="ap-terms">${items}</ul>`);
  }

  function faq(tab) {
    const f = tab.faq;
    const rows = f.items.map((it) => `<details><summary data-act="faq"><span>${esc(it.q)}</span>${I.chev}</summary>`
      + `<p>${esc(it.a)}</p></details>`).join('');
    return sec('ap-white ap-tight', `${head(f)}<div class="ap-faq">${rows}</div>`);
  }

  function final(tab, data) {
    const f = tab.final;
    return sec('ap-final', `<h2 class="ap-h2">${fmt(f.title)}</h2>`
      + `<p class="ap-final-sub">${esc(f.sub)} · ${esc(priceLine(tab, data))}</p>`
      + `<div class="ap-final-btns">${ctaBtn(tab.id, f.cta, 'final', 'is-bright')}${secBtn(tab.id, f.sub2, 'is-line-d')}</div>`);
  }

  // 하단 고정 바(떠 있는 알약). 보일지는 app.js가 정한다
  function float(tab, data) {
    const p = minProduct(tab, data);
    return `<div class="ap-float" aria-hidden="true"><div class="ap-float-bar"><p class="ap-float-note">`
      + `<b>${esc(man(p.price))}부터${p.priceTentative ? ' · 임시' : ''}</b><span>${esc(data.vatLabel)}</span></p>`
      + `<button type="button" class="ap-float-btn" tabindex="-1" data-act="to-price" data-tab="${tab.id}" data-where="float">`
      + `${esc(tab.hero.cta)}</button></div></div>`;
  }

  function panel(tab, data, shown) {
    // 없는 구간은 ''를 돌려준다: 블로그 = 증거·견본 글·비교, 영상 = 견본 영상
    const body = proof(tab) + results(tab) + samples(tab, data) + alt(tab) + pricing(tab, data);
    return `<div class="ap-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${shown ? '' : ' hidden'}>`
      + hero(tab, data) + body + steps(tab) + terms(tab) + faq(tab) + final(tab, data) + float(tab, data) + '</div>';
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
