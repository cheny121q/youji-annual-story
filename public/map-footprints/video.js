(() => {
  'use strict';

  const design = document.querySelector('.design');
  const pages = [...document.querySelectorAll('.page')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const scenes = new Map();
  const transitions = new Map();
  let config = { scenes: {}, transitions: {} };
  let current = 0;
  let activeBridge = null;
  let configLoading = false;
  let active = window.parent === window;
  let coverRequested = false;
  const originalArt = pages.map(page => page.querySelector('.artwork').getAttribute('src'));

  function updateSceneStills() {
    pages.forEach((page, index) => {
      const entry = config.scenes[String(index + 1)];
      const source = !reducedMotion.matches && entry?.startStill ? entry.startStill : originalArt[index];
      const artwork = page.querySelector('.artwork');
      if (artwork.getAttribute('src') !== source) artwork.src = source;
    });
  }

  function createVideo(source) {
    const video = document.createElement('video');
    video.src = source;
    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('aria-hidden', 'true');
    video.setAttribute('playsinline', '');
    return video;
  }

  function startScene(index, reset) {
    const video = scenes.get(index)?.video;
    if (!video || !active || reducedMotion.matches || document.hidden) return;
    if (reset && video.readyState >= 1) {
      video.dataset.ready = 'false';
      video.currentTime = 0;
    }
    if (video.ended && !video.loop) return;
    const reveal = () => {
      if (active && index === current && !document.hidden && !reducedMotion.matches) {
        video.dataset.ready = 'true';
      }
    };
    video.play().then(() => {
      if (video.requestVideoFrameCallback) video.requestVideoFrameCallback(reveal);
      else if (video.readyState >= 2) reveal();
    }).catch(() => { video.dataset.ready = 'false'; });
  }

  function activate(index) {
    const reset = current !== index;
    current = index;
    scenes.forEach(({ video }, page) => {
      if (!active || page !== index || reducedMotion.matches || document.hidden) video.pause();
    });
    prepareNearby();
    startScene(index, reset);
  }

  function prepareNearby(coverOnly = false) {
    if ((!active && !coverOnly) || reducedMotion.matches) return;
    scenes.forEach(({ video }, index) => {
      if (!config.scenes[String(index + 1)]) {
        video.pause();
        video.remove();
        scenes.delete(index);
      }
    });
    Object.entries(config.scenes).forEach(([page, entry]) => {
      const index = Number(page) - 1;
      if ((coverOnly && index !== 0) || Math.abs(index - current) > 1 || !pages[index] || scenes.get(index)?.src === entry.src) return;
      const previous = scenes.get(index)?.video;
      if (previous) { previous.pause(); previous.remove(); }
      const video = createVideo(entry.src);
      video.className = 'scene-video';
      video.loop = entry.loop !== false;
      if (entry.startStill) video.poster = entry.startStill;
      video.dataset.ready = 'false';
      video.addEventListener('loadeddata', () => {
        if (index === current) startScene(index, false);
      });
      video.addEventListener('error', () => { video.dataset.ready = 'false'; });
      pages[index].querySelector('.artwork').insertAdjacentElement('afterend', video);
      scenes.set(index, { src: entry.src, video });
    });
    if (coverOnly) return;
    Object.entries(config.transitions).forEach(([key, entry]) => {
      const [from, to] = key.split('-').map(Number);
      if (from !== current + 1 && to !== current + 1) return;
      if (transitions.get(key)?.src === entry.src) return;
      const previous = transitions.get(key)?.video;
      if (previous && activeBridge?.video !== previous) previous.remove();
      transitions.set(key, { src: entry.src, video: createVideo(entry.src) });
    });
  }

  function updateConfig(next) {
    config = { scenes: {}, transitions: {}, ...next };
    updateSceneStills();
    if (coverRequested) prepareNearby(true);
    activate(current);
  }

  function cancelTransition() {
    if (!activeBridge) return;
    const bridge = activeBridge;
    activeBridge = null;
    bridge.cleanup();
    bridge.video.pause();
    bridge.video.remove();
    bridge.vignette?.remove();
    bridge.resolve(false);
  }

  function transition(from, to) {
    const entry = transitions.get(`${from + 1}-${to + 1}`);
    if (!entry || !active || reducedMotion.matches || document.hidden) return null;
    cancelTransition();
    const video = entry.video;
    video.className = 'transition-video';
    video.poster = pages[from].querySelector('.artwork').src;
    video.style.opacity = '1';
    if (video.readyState >= 1) video.currentTime = 0;
    scenes.get(from)?.video.pause();
    design.append(video);
    let vignette = null;
    if (from === 4 || to === 4) {
      vignette = document.createElement('div');
      vignette.className = 'transition-vignette';
      vignette.setAttribute('aria-hidden', 'true');
      vignette.style.opacity = from === 4 ? '1' : '0';
      design.append(vignette);
    }

    return new Promise(resolve => {
      let timer;
      let vignetteFrame;
      let settled = false;
      const syncVignette = () => {
        if (!vignette) return;
        const duration = Number.isFinite(video.duration) && video.duration > 0 ? video.duration : entry.duration;
        const progress = duration > 0 ? Math.min(1, Math.max(0, video.currentTime / duration)) : 0;
        vignette.style.opacity = String(from === 4 ? 1 - progress : progress);
        vignetteFrame = requestAnimationFrame(syncVignette);
      };
      const cleanup = () => {
        clearTimeout(timer);
        cancelAnimationFrame(vignetteFrame);
        video.removeEventListener('ended', ended);
        video.removeEventListener('error', failed);
        video.removeEventListener('playing', playing);
      };
      const finish = success => {
        if (settled) return;
        settled = true;
        cleanup();
        if (!success && activeBridge?.video === video) {
          video.pause();
          video.remove();
          vignette?.remove();
          activeBridge = null;
        }
        resolve(success);
      };
      const ended = () => {
        if (vignette) vignette.style.opacity = from === 4 ? '0' : '1';
        finish(true);
      };
      const failed = () => finish(false);
      const playing = () => {
        clearTimeout(timer);
        cancelAnimationFrame(vignetteFrame);
        syncVignette();
        timer = setTimeout(failed, (video.duration || 2) * 1000 + 3000);
      };
      activeBridge = { video, vignette, resolve, cleanup };
      video.addEventListener('ended', ended);
      video.addEventListener('error', failed);
      video.addEventListener('playing', playing);
      timer = setTimeout(failed, 1800);
      video.play().catch(failed);
    });
  }

  function releaseTransition() {
    const bridge = activeBridge;
    if (!bridge) return;
    bridge.video.style.opacity = '0';
    if (bridge.vignette) {
      bridge.vignette.style.transition = 'opacity 140ms linear';
      bridge.vignette.style.opacity = '0';
    }
    setTimeout(() => {
      if (activeBridge === bridge) {
        bridge.cleanup();
        bridge.video.pause();
        bridge.video.remove();
        bridge.vignette?.remove();
        activeBridge = null;
      }
    }, 180);
  }

  function loadConfig(force = false) {
    if (configLoading || (!active && !force)) return;
    configLoading = true;
    const script = document.createElement('script');
    script.src = `video-config.js?v=${Date.now()}`;
    const cleanup = () => { script.remove(); configLoading = false; };
    script.onload = cleanup;
    script.onerror = cleanup;
    document.head.append(script);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelTransition();
    activate(current);
    if (!document.hidden) loadConfig();
  });
  reducedMotion.addEventListener('change', () => {
    cancelTransition();
    updateSceneStills();
    scenes.forEach(({ video }) => { video.dataset.ready = 'false'; });
    activate(current);
  });
  function setActive(value) {
    active = Boolean(value);
    if (!active) cancelTransition();
    activate(current);
    if (active) loadConfig();
  }

  function prepareCover() {
    coverRequested = true;
    prepareNearby(true);
    if (!config.scenes["1"]) loadConfig(true);
  }

  window.MapReportVideo = { prepareCover, activate, transition, cancelTransition, releaseTransition, updateConfig, setActive };
  loadConfig();
  setInterval(loadConfig, 12000);
})();
