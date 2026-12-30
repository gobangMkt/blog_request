// 결제 뒤 흐름 그리기 전용(§10.20). 상태를 받아 HTML 문자열만 돌려준다. 상태·동작은 app.js.
(function () {
  const F = window.ADDON_FLOW;
  const { esc, I } = window.AddonRender;
  const won = (n) => new Intl.NumberFormat('ko-KR').format(n);
  const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : ''));
  const branchName = (v) => (v.branches.find((b) => b.id === v.branchId) || { name: '' }).name;
  const kws = (v) => [v.form.kw1, v.form.kw2, v.form.kw3].map((k) => k.trim()).filter(Boolean);

  const demo = (t) => `<p class="ap-demo">${esc(t)}</p>`;
  const h = (t) => `<h2 id="ap-sheet-title" tabindex="-1">${esc(t)}</h2>`;
  const main = (act, t, off) => `<button type="button" class="ap-pay" data-act="${act}"${off ? ' disabled' : ''}>${esc(t)}</button>`;
  const ghost = (act, t, off) => `<button type="button" class="ap-ghost" data-act="${act}"${off ? ' disabled' : ''}>${esc(t)}</button>`;
  const next = (n) => `<button type="button" class="ap-next" data-act="flow-next" data-kind="${n.kind}">${esc(n.label)}${I.right}</button>`;

  function steps(list, at) {
    const rows = list.map((s, i) => {
      const st = i < at ? 'done' : i === at ? 'now' : 'todo';
      const mine = s.mine && i >= at ? `<em>${esc(F.mineLabel)}</em>` : '';
      return `<li class="is-${st}"${st === 'now' ? ' aria-current="step"' : ''}><i>${st === 'done' ? I.check : i + 1}</i>`
        + `<div><b>${esc(s.t)}${mine}</b>${s.d ? `<p>${esc(s.d)}</p>` : ''}</div></li>`;
    }).join('');
    return `<section class="ap-flow-box"><h3>${esc(F.stepsTitle)}</h3><ol class="ap-flowsteps">${rows}</ol></section>`;
  }

  function pick(name, act, list, cur) {
    return `<div class="ap-picks">${list.map((o) => `<label class="ap-pick"><input type="radio" name="${name}" value="${o.id}"`
      + ` data-act="${act}"${o.id === cur ? ' checked' : ''}><span><b>${esc(o.t)}</b>${o.d ? `<small>${esc(o.d)}</small>` : ''}</span></label>`).join('')}</div>`;
  }

  const agree = (field, t, on) => `<label class="ap-agree"><input type="checkbox" data-f="${field}"${on ? ' checked' : ''}><span>${esc(t)}</span></label>`;

  function payLabel(v, data) {
    if (v.paying) return data.sheet.paying;
    return v.pgAgree ? fill(data.sheet.pay, { amount: won(v.product.price) }) : F.pg.needAgree;
  }

  function pg(v, data) {
    const p = v.product;
    return demo(F.pg.demo) + h(F.pg.title)
      + `<dl class="ap-order"><div><dt>상품</dt><dd>${esc(p.fullName)}</dd></div><div><dt>지점</dt><dd>${esc(branchName(v))}</dd></div>`
      + `<div class="is-total"><dt>결제 금액</dt><dd>${won(p.price)}원</dd></div></dl>`
      + `<fieldset class="ap-field"${v.paying ? ' disabled' : ''}><legend>${esc(F.pg.methodLabel)}</legend>${pick('ap-method', 'method', F.pg.methods, v.method)}</fieldset>`
      + `<fieldset class="ap-plain"${v.paying ? ' disabled' : ''}>${agree('pgAgree', F.pg.agree, v.pgAgree)}</fieldset>`
      + `<div class="ap-btns">${main('pg-pay', payLabel(v, data), v.paying || !v.pgAgree)}${ghost('pg-back', F.pg.back, v.paying)}</div>`;
  }

  function done(v, data) {
    const p = v.product;
    const f = F.products[v.productId];
    return `<div class="ap-result"><span class="ap-ico">${I.bigCheck}</span>${h(data.sheet.doneTitle)}`
      + `<p>${esc(branchName(v))}<br>${esc(p.fullName)} · ${won(p.price)}원</p><p class="is-strong">${esc(f.lead)}</p></div>`
      + steps(f.steps, f.at)
      + `<div class="ap-btns">${main('sheet-close', data.sheet.doneBtn)}${next(f.next)}</div>`;
  }

  function bubble(m, v, act) {
    const text = fill(m.body, { branch: branchName(v), kw: kws(v).join(', ') || F.sampleKw });
    return demo(m.demo) + h(m.title)
      + `<div class="ap-alim"><b>${esc(F.alim.from)}</b><div><p>${esc(text).replace(/\n/g, '<br>')}</p>`
      + `<button type="button" data-act="flow-next" data-kind="${act}">${esc(m.btn)}</button></div></div>`
      + `<div class="ap-btns">${ghost('sheet-close', F.close)}</div>`;
  }

  // 남은 항목을 위에서부터 하나씩 말한다(지금 쓰는 폼과 같은 방식)
  function formNeed(f) {
    if (!f.name.trim()) return F.form.need.name;
    if (f.phone.replace(/\D/g, '').length < 10) return F.form.need.phone;
    if (!(f.kw1 + f.kw2 + f.kw3).trim()) return F.form.need.kw;
    if (!f.rank) return F.form.need.rank;
    if (!f.privacy) return F.form.need.privacy;
    return '';
  }

  function form(v) {
    const t = F.form;
    const f = v.form;
    const inp = (id, ph, attrs, label) => `<input class="ap-inp" id="ap-f-${id}" data-f="${id}" value="${esc(f[id])}" placeholder="${esc(ph)}"`
      + `${label ? ` aria-label="${esc(label)}"` : ''} autocomplete="off" ${attrs || ''}>`;
    const need = formNeed(f);
    return demo(t.demo) + h(t.title)
      + `<fieldset class="ap-plain ap-form"${v.paying ? ' disabled' : ''}>`
      + `<div class="ap-field"><label for="ap-f-name">${esc(t.name)}</label>${inp('name', t.namePh, 'maxlength="20"')}</div>`
      + `<div class="ap-field"><label for="ap-f-phone">${esc(t.phone)}</label>${inp('phone', t.phonePh, 'type="tel" inputmode="numeric" maxlength="13"')}<p class="ap-hint">${esc(t.phoneHint)}</p></div>`
      + `<div class="ap-field"><span class="ap-lbl">${esc(t.branch)}</span><div class="ap-one"><span>${esc(branchName(v))}</span></div></div>`
      + `<div class="ap-field"><label for="ap-f-kw1">${esc(t.kw)}</label><p class="ap-hint">${esc(t.kwHint)}</p>`
      + [1, 2, 3].map((n) => inp('kw' + n, t.kwPh[n - 1], 'maxlength="30"', n > 1 ? `${t.kw} ${n}` : '')).join('') + '</div>'
      + `<div class="ap-field" role="group" aria-label="${esc(t.style)}"><span class="ap-lbl">${esc(t.style)}</span>${pick('ap-style', 'style', t.styles, f.style)}</div>`
      + `<div class="ap-field"><label for="ap-f-memo">${esc(t.memo)}</label><textarea class="ap-inp" id="ap-f-memo" data-f="memo" maxlength="300" rows="3" placeholder="${esc(t.memoPh)}">${esc(f.memo)}</textarea></div>`
      + agree('rank', t.rank, f.rank) + agree('privacy', t.privacy, f.privacy) + '</fieldset>'
      + `<div class="ap-btns">${main('form-submit', v.paying ? t.sending : need || t.submit, v.paying || need)}${ghost('sheet-close', F.close, v.paying)}</div>`;
  }

  function formdone(v) {
    const t = F.formdone;
    return `<div class="ap-result"><span class="ap-ico">${I.bigCheck}</span>${h(t.title)}<p>${esc(t.text)}</p>`
      + `<p class="is-strong">${esc(t.kw)}: ${esc(kws(v).join(', ') || F.sampleKw)}</p></div>`
      + steps(F.products.blog_premium.steps, t.at)
      + `<div class="ap-btns">${main('sheet-close', F.confirm)}${next(t.next)}</div>`;
  }

  function live(v) {
    const f = F.products[v.productId];
    return demo(F.live.demo) + h(f.live.title) + `<p class="ap-live-p">${esc(f.live.text)}</p>`
      + `<img class="ap-live-img" src="${esc(f.live.img)}" alt="${esc(f.live.alt)}">`
      + `<div class="ap-btns">${main('sheet-close', F.confirm)}</div>`;
  }

  window.AddonFlow = {
    screens: { pg, done, alim: (v) => bubble(F.alim, v, 'form'), form, formdone, alim2: (v) => bubble(F.alim2, v, 'live'), live },
    payLabel, formNeed,
  };
})();
