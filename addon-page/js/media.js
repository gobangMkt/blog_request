// 영상 루프 재생 판정(§10.5 .ap-loop, §10.8). 그리기는 render.js가 하고 여기는 재생·정지만 정한다.
// - 보일 때(반 이상)만 재생, 벗어나면 정지. 숨은 탭 패널은 display:none이라 자동으로 벗어난다.
// - 움직임 줄이기·데이터 절약·재생 거부면 포스터에 멈추고 재생 아이콘. 눌러서 재생은 된다.
// - 사람이 멈추면 다시 켜지 않는다(WCAG 2.2.2).
(function () {
  const motionQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const userPaused = new Set();
  const visible = new Set();
  let io = null;
  let icons = { play: '', pause: '' };

  const autoOk = () => !motionQ.matches && !saveData;

  function setIcon(id, playing) {
    document.querySelectorAll(`.ap-loop-tg[data-loop="${id}"]`).forEach((b) => {
      b.innerHTML = playing ? icons.pause : icons.play;
      b.setAttribute('aria-label', playing ? '예시 영상 일시정지' : '예시 영상 재생');
    });
  }

  function play(v) {
    const p = v.play();
    if (p && p.catch) p.catch(() => setIcon(v.dataset.loop, false)); // 저전력 모드 등 재생 거부
  }

  function sync(v) {
    const id = v.dataset.loop;
    const want = visible.has(id) && autoOk() && !userPaused.has(id);
    if (want && v.paused) play(v);
    if (!want && !v.paused && !v.dataset.manual) v.pause();
  }

  // 같은 data-sync 묶음(§10.19 21 견본 나란히): 한쪽이 재생되면 사람이 멈추지 않은 다른 쪽도 같은 시점에서 재생
  function syncGroup(root, v) {
    const g = v.dataset.sync;
    if (!g) return;
    root.querySelectorAll(`video.ap-loop-v[data-sync="${g}"]`).forEach((o) => {
      if (o === v || !o.paused || userPaused.has(o.dataset.loop)) return;
      o.currentTime = v.currentTime;
      play(o);
    });
  }

  function init(root, iconSet) {
    icons = iconSet;
    const vids = root.querySelectorAll('video.ap-loop-v');
    vids.forEach((v) => {
      v.addEventListener('play', () => { setIcon(v.dataset.loop, true); syncGroup(root, v); });
      v.addEventListener('pause', () => setIcon(v.dataset.loop, false));
      v.addEventListener('error', () => {
        const tg = root.querySelector(`.ap-loop-tg[data-loop="${v.dataset.loop}"]`);
        if (tg) tg.hidden = true; // 포스터는 그대로 남는다
      });
    });
    if (!('IntersectionObserver' in window)) return;
    io = new IntersectionObserver((ents) => {
      ents.forEach((en) => {
        const id = en.target.dataset.loop;
        if (en.isIntersecting) visible.add(id); else visible.delete(id);
        if (!en.isIntersecting) delete en.target.dataset.manual;
        sync(en.target);
      });
    }, { threshold: 0.5 });
    vids.forEach((v) => io.observe(v));
    motionQ.addEventListener('change', () => vids.forEach(sync));
  }

  // 토글 버튼: 사람이 멈추면 기억하고, 사람이 켜면 그 영상은 움직임 설정과 관계없이 재생한다
  function toggle(root, id) {
    const v = root.querySelector(`video.ap-loop-v[data-loop="${id}"]`);
    if (!v) return;
    if (v.paused) {
      userPaused.delete(id);
      v.dataset.manual = '1';
      play(v);
    } else {
      userPaused.add(id);
      delete v.dataset.manual;
      v.pause();
    }
  }

  window.AddonMedia = { init, toggle };
})();
