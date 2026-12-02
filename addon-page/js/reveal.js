// 스크롤 연출(§10.19 5). 그리기는 render.js, 여기는 "언제 보이게 할지"만 정한다.
// - [data-reveal]: 화면 85% 선에 들어오면 .is-in 한 번(같은 줄 카드는 동시, seq·판 안 카드 지연은 CSS가 정한다)
// - 마퀴는 CSS가 흘리고, 화면 밖이면 .is-off로 멈춘다(배터리)
// 움직임 줄이기면 전부 최종 상태로 둔다.
(function () {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  let io = null;
  let mio = null;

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
      }), { rootMargin: '0px 0px -15% 0px' });
    }
    els.forEach((el) => io.observe(el));
  }

  function marquees(root) {
    if (!('IntersectionObserver' in window)) return;
    if (!mio) {
      mio = new IntersectionObserver((ents) => ents.forEach((en) => {
        en.target.classList.toggle('is-off', !en.isIntersecting);
      }));
    }
    root.querySelectorAll('.ap-marq').forEach((m) => mio.observe(m));
  }

  function init(root) {
    if (reduced()) root.classList.add('is-still');
    reveal(root);
    marquees(root);
  }

  // 탭을 바꾸면 새로 보이는 패널의 등장 요소를 다시 건다
  function refresh(root) {
    reveal(root);
  }

  window.AddonReveal = { init, refresh };
})();
