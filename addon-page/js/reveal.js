// 스크롤 연출(§10.18 6). 그리기는 render.js, 여기는 "언제 보이게 할지"만 정한다.
// - [data-reveal]: 화면 85% 선에 들어오면 .is-in 한 번(같은 줄 카드는 동시, seq는 CSS가 차례로)
// - .ap-scene: 바깥 상자를 지난 비율로 현재 동네를 정하고 같은 폰 자리의 화면만 바꾼다
// - .ap-type: 머리 검색줄 글자를 한 자씩 친다
// 움직임 줄이기면 전부 최종 상태로 둔다.
(function () {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io = null;
  let scenes = [];
  let raf = 0;

  function reveal(root) {
    const els = root.querySelectorAll('[data-reveal]:not(.is-in)');
    if (reduced() || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return;
    }
    if (!io) {
      io = new IntersectionObserver((ents) => ents.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
        const t = en.target.querySelector('.ap-type');
        if (t) typeIn(t);
      }), { rootMargin: '0px 0px -15% 0px' });
    }
    els.forEach((el) => io.observe(el));
  }

  function typeIn(el) {
    const text = el.dataset.text || '';
    if (reduced()) { el.textContent = text; return; }
    let i = 0;
    el.textContent = '';
    const tick = () => {
      i += 1;
      el.textContent = text.slice(0, i);
      if (i < text.length) setTimeout(tick, 90);
      else el.classList.add('is-done');
    };
    setTimeout(tick, 350);
  }

  function setScene(sc, idx) {
    if (sc.idx === idx) return;
    sc.idx = idx;
    sc.towns.forEach((t, i) => t.classList.toggle('is-on', i === idx));
    sc.shots.forEach((s, i) => s.classList.toggle('is-on', i === idx));
    sc.count.textContent = String(idx + 1);
  }

  function onScroll() {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      scenes.forEach((sc) => {
        if (!sc.el.offsetParent) return; // 숨은 탭
        const range = sc.el.offsetHeight - innerHeight;
        if (range <= 0) return;
        const p = Math.min(1, Math.max(0, -sc.el.getBoundingClientRect().top / range));
        setScene(sc, Math.min(sc.shots.length - 1, Math.floor(p * sc.shots.length)));
      });
    });
  }

  function initScenes(root) {
    scenes = [...root.querySelectorAll('.ap-scene')].map((el) => ({
      el,
      idx: 0,
      towns: [...el.querySelectorAll('.ap-town')],
      shots: [...el.querySelectorAll('.ap-scene-shot')],
      count: el.querySelector('.ap-scene-i'),
    }));
    if (reduced()) root.classList.add('is-still');
    window.removeEventListener('scroll', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function init(root) {
    initScenes(root);
    reveal(root);
  }

  // 탭을 바꾸면 새로 보이는 패널의 등장 요소를 다시 건다
  function refresh(root) {
    reveal(root);
    onScroll();
  }

  window.AddonReveal = { init, refresh };
})();
