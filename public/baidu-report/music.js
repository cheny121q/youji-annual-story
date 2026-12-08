(() => {
  const audio = document.getElementById('background-music');
  const toggle = document.getElementById('music-toggle');
  audio.volume = 0.18;
  let wanted = true;
  let active = window.parent === window;
  let starting = false;

  function sync() {
    const playing = !audio.paused && !audio.ended;
    toggle.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? '关闭背景音乐' : '播放背景音乐');
  }

  async function play() {
    if (!wanted || !active || document.hidden || starting) return;
    starting = true;
    try {
      await audio.play();
      if (!active || document.hidden || !wanted) audio.pause();
    } catch { /* Start on a user gesture if the browser blocks autoplay. */ }
    finally { starting = false; sync(); }
  }

  toggle.addEventListener('click', () => {
    if (audio.paused) { wanted = true; play(); }
    else { wanted = false; audio.pause(); }
    sync();
  });

  function unlock(event) {
    if (event.target.closest?.('#music-toggle')) return;
    if (audio.paused) play();
  }
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('touchstart', unlock, { passive: true });
  document.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause(); else play();
  });
  ['play', 'pause', 'ended'].forEach(event => audio.addEventListener(event, sync));
  window.RecapMusic = {
    setActive(value) {
      active = value;
      if (active) play(); else audio.pause();
      sync();
    }
  };
  sync();
  play();
})();
