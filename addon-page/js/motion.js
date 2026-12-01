// 설명 모션(docs/design-system.md §10.14). render.js가 최종 상태로 그린 것을
// 화면에 들어오기 직전에 시작 전 상태로 돌렸다가, 절반 보이면 한 번 재생한다.
// 움직임 줄이기·IntersectionObserver 없음이면 아무것도 하지 않아 최종 상태가 그대로 남는다.
(function () {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const off = () => reduced() || !('IntersectionObserver' in window);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const DIGITS = /\d+/g;

  // 240px 앞에서 prep, 절반 보이면 play. 요소마다 한 번만
  function arm(els, prep, play) {
    if (off() || !els.length) return;
    const go = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      go.unobserve(en.target);
      play(en.target);
    }), { threshold: 0.5 });
    const pre = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      pre.unobserve(en.target);
      prep(en.target);
      go.observe(en.target);
    }), { rootMargin: '0px 0px 240px 0px' });
    els.forEach((el) => pre.observe(el));
  }

  // 글자를 하나씩 쓴다. 끝나면 done
  function type(el, text, ms, done) {
    let k = 0;
    clearTimeout(el._t);
    el.textContent = '';
    const step = () => {
      k += 1;
      el.textContent = text.slice(0, k);
      el._t = k < text.length ? setTimeout(step, ms) : (done && setTimeout(done, 0));
    };
    el._t = setTimeout(step, ms);
  }

  // ---- 1. 숫자 카운터 ----
  function countPrep(wrap) {
    wrap.querySelectorAll('.ap-num > [aria-hidden]').forEach((v) => {
      v.parentNode.style.minWidth = `${v.parentNode.offsetWidth}px`;
      v.dataset.final = v.textContent;
      v.textContent = v.textContent.replace(DIGITS, '0');
    });
  }
  function countPlay(wrap) {
    wrap.querySelectorAll('.ap-num > [aria-hidden]').forEach((v, k) => {
      const final = v.dataset.final;
      const t0 = performance.now() + k * 140;
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - t0) / 1000));
        v.textContent = final.replace(DIGITS, (d) => String(Math.round(Number(d) * easeOut(t))));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      // 프레임이 멈춘 탭(백그라운드)에서도 끝 숫자는 반드시 최종값
      setTimeout(() => { v.textContent = final; }, 1000 + k * 140 + 60);
    });
  }

  // ---- 2. 키워드 입력 폼 ----
  function formPrep(form) {
    form.classList.add('is-pre');
    form.querySelectorAll('.ap-uform-v').forEach((v) => { v.dataset.final = v.textContent; v.textContent = ''; });
  }
  function formPlay(form) {
    const rows = [...form.querySelectorAll('li')];
    const next = (i) => {
      if (i >= rows.length) { form.classList.remove('is-pre'); return; }
      const v = rows[i].querySelector('.ap-uform-v');
      rows[i].classList.add('is-typing');
      type(v, v.dataset.final, 70, () => {
        rows[i].classList.remove('is-typing');
        setTimeout(() => next(i + 1), 220);
      });
    };
    next(0);
  }

  // ---- 3. 히어로 검색 연출 ----
  // app.js가 장면을 바꿀 때마다 부른다: 검색어를 쓰고, 다 쓰면 고방 글 자리에 테두리
  function proof(fig, item) {
    const q = fig.querySelector('.ap-qbar-t');
    const ring = fig.querySelector('.ap-ring');
    clearTimeout(fig._ring);
    if (reduced()) {
      q.textContent = item.query;
      ring.style.cssText = window.AddonRender.ringPos(item.hit);
      ring.classList.add('is-on');
      return;
    }
    ring.classList.remove('is-on');
    fig.classList.add('is-typing');
    type(q, item.query, 60, () => {
      fig.classList.remove('is-typing');
      fig._ring = setTimeout(() => {
        ring.style.cssText = window.AddonRender.ringPos(item.hit);
        ring.classList.add('is-on');
      }, 450);
    });
  }
  function proofPrep(fig) {
    const q = fig.querySelector('.ap-qbar-t');
    fig.dataset.q = q.textContent;
    q.textContent = '';
    fig.querySelector('.ap-ring').classList.remove('is-on');
  }
  function proofPlay(fig) {
    const ring = fig.querySelector('.ap-ring');
    proof(fig, { query: fig.dataset.q, hit: [parseFloat(ring.style.top), parseFloat(ring.style.top) + parseFloat(ring.style.height)] });
  }

  // ---- 4. 게이지 차오름 ----
  const gaugePrep = (g) => g.classList.add('is-pre');
  const gaugePlay = (g) => g.classList.remove('is-pre');

  function init(root) {
    if (off()) return;
    // 히어로는 첫 화면이라 그리자마자(칠하기 전에) 시작 전 상태로 둔다
    const figs = [...root.querySelectorAll('.ap-proof')];
    figs.forEach(proofPrep);
    arm(figs, () => {}, proofPlay);
    arm([...root.querySelectorAll('.ap-stats-wrap')].filter((w) => w.querySelector('.ap-num')), countPrep, countPlay);
    arm([...root.querySelectorAll('.ap-uform')], formPrep, formPlay);
    arm([...root.querySelectorAll('.ap-gauge')], gaugePrep, gaugePlay);
  }

  window.AddonMotion = { init, proof };
})();
