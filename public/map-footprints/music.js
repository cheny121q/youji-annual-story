(() => {
  'use strict';
  const audio = document.getElementById('background-music');
  const toggle = document.getElementById('music-toggle');
  audio.volume = 0.18;
  let wanted = true;
  let unlocked = false;
  let active = true;
  let starting = false;

  function sync() {
    const playing = !audio.paused && !audio.ended;
    toggle.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-pressed', String(playing));
    toggle.setAttribute('aria-label', playing ? '关闭背景音乐' : '播放背景音乐');
  }

  async function play() {
    if (!wanted || !unlocked || !active || document.hidden || starting) return;
    starting = true;
    try {
      await audio.play();
      if (!wanted || !active || document.hidden) audio.pause();
    } catch {
      // A later user gesture can retry if playback was blocked.
    } finally {
      starting = false;
      sync();
    }
  }

  toggle.addEventListener('click', () => {
    unlocked = true;
    if (!audio.paused || starting) {
      wanted = false;
      audio.pause();
    } else {
      wanted = true;
      play();
    }
    sync();
  });

  function unlock(event) {
    if (event.target.closest?.('#music-toggle')) return;
    unlocked = true;
    play();
  }
  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('touchstart', unlock, { passive: true });
  document.addEventListener('keydown', unlock);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) audio.pause();
    else play();
  });
  ['play', 'pause', 'ended', 'error'].forEach(event => audio.addEventListener(event, sync));
  window.RecapMusic = {
    setActive(value) {
      active = Boolean(value);
      if (active) play();
      else audio.pause();
      sync();
    }
  };
  sync();
})();
