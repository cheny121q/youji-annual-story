(() => {
  'use strict';

  const embedded = window.self !== window.top;
  document.documentElement.classList.toggle('is-embedded', embedded);

  const stage = document.querySelector('.stage');
  const design = document.querySelector('.design');
  const pages = [...document.querySelectorAll('.page')];
  const report = document.querySelector('.report');
  const footer = document.querySelector('.report-footer');
  const dialog = document.querySelector('#poster-dialog');
  const status = document.querySelector('#status');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let current = -1;
  let pointerStart = null;
  let wheelTotal = 0;
  let wheelTimer;
  let wheelLocked = false;
  let cardUrl;
  let noticeTimer;
  let pageMotions = [];
  let textMotions = [];
  let navigationVersion = 0;

  function notice(message) {
    clearTimeout(noticeTimer);
    status.textContent = message;
    noticeTimer = setTimeout(() => { status.textContent = ''; }, 3500);
  }

  function fit() {
    const scale = embedded
      ? Math.max(stage.clientWidth / 414, stage.clientHeight / 896)
      : stage.clientWidth / 414;
    design.style.setProperty('--scale', scale);
  }

  function settlePageMotion() {
    navigationVersion += 1;
    pageMotions.forEach(motion => motion.cancel());
    pageMotions = [];
    pages.forEach((page, index) => { page.hidden = index !== current; });
  }

  function settleTextMotion() {
    textMotions.forEach(motion => motion.cancel());
    textMotions = [];
  }

  function enterText(page, changingPage) {
    if (reducedMotion.matches || document.hidden) return;
    const groups = page.querySelectorAll('.cover-copy > *, .copy > h2, .body-copy > p, .share-copy > *, .share-stats, .start, .share-actions');
    textMotions = [...groups].map((element, index) => {
      const motion = element.animate([
        { opacity: 0, transform: 'translateY(18px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], {
        duration: 620,
        delay: 90 + index * 85 + (changingPage ? 110 : 0),
        easing: 'cubic-bezier(.2,.7,.25,1)',
        fill: 'backwards'
      });
      motion.id = 'report-text-enter';
      return motion;
    });
  }

  function go(index, updateHash = true) {
    const next = Math.max(0, Math.min(pages.length - 1, index));
    if (next === current) return;
    const previous = current;
    window.MapReportVideo?.cancelTransition();
    settlePageMotion();
    settleTextMotion();
    current = next;
    pages.forEach((page, pageIndex) => {
      page.hidden = pageIndex !== current;
      page.inert = pageIndex !== current;
      page.setAttribute('aria-current', pageIndex === current ? 'page' : 'false');
    });
    footer.hidden = current === 0 || current === pages.length - 1;
    report.classList.toggle('is-dark', current === 0 || pages[current].classList.contains('dark'));
    const changingPage = previous >= 0 && !reducedMotion.matches && !document.hidden;
    const bridge = changingPage ? window.MapReportVideo?.transition(previous, current) : null;
    if (bridge) {
      const version = navigationVersion;
      bridge.then(() => {
        if (version !== navigationVersion) return;
        window.MapReportVideo.activate(current);
        enterText(pages[current], false);
        window.MapReportVideo.releaseTransition();
      });
    } else if (changingPage) {
      const options = { duration: 460, easing: 'cubic-bezier(.22,.75,.25,1)' };
      const version = navigationVersion;
      pages[previous].hidden = false;
      const outgoing = pages[previous].animate([
        { opacity: 1 },
        { opacity: 0 }
      ], options);
      const incoming = pages[current].animate([
        { opacity: 0 },
        { opacity: 1 }
      ], options);
      outgoing.id = 'report-page-out';
      incoming.id = 'report-page-in';
      pageMotions = [outgoing, incoming];
      Promise.allSettled(pageMotions.map(motion => motion.finished)).then(() => {
        if (version === navigationVersion) settlePageMotion();
      });
    }
    if (!bridge) {
      window.MapReportVideo?.activate(current);
      enterText(pages[current], changingPage);
    }
    if (updateHash) {
      try {
        history.replaceState(null, '', `#page-${current + 1}`);
      } catch {
        location.hash = `page-${current + 1}`;
      }
    }
  }

  function readHash() {
    const match = /^#page-([1-6])$/.exec(location.hash);
    go(match ? Number(match[1]) - 1 : 0, false);
  }

  document.querySelectorAll('[data-next]').forEach(button => {
    button.addEventListener('click', () => go(current + 1));
  });
  document.querySelectorAll('[data-home]').forEach(button => {
    button.addEventListener('click', () => go(0));
  });
  window.addEventListener('hashchange', readHash);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      settlePageMotion();
      settleTextMotion();
      window.MapReportVideo?.activate(current);
    }
  });
  reducedMotion.addEventListener('change', () => {
    settlePageMotion();
    settleTextMotion();
    window.MapReportVideo?.activate(current);
  });
  new ResizeObserver(fit).observe(stage);

  document.addEventListener('keydown', event => {
    if (dialog.open || event.target.closest('input, textarea, select, [contenteditable]')) return;
    if (event.key === ' ' && event.target.closest('button, a')) return;
    if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(event.key)) {
      event.preventDefault();
      go(current + 1);
    }
    if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(event.key)) {
      event.preventDefault();
      go(current - 1);
    }
    if (event.key === 'Home') go(0);
    if (event.key === 'End') go(pages.length - 1);
  });

  report.addEventListener('pointerdown', event => {
    if (event.target.closest('button, a') || !event.isPrimary) return;
    pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
    report.setPointerCapture(event.pointerId);
  });
  report.addEventListener('pointerup', event => {
    if (!pointerStart || event.pointerId !== pointerStart.id) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx) * 1.2) {
      go(current + (dy < 0 ? 1 : -1));
    }
  });
  report.addEventListener('pointercancel', () => { pointerStart = null; });
  report.addEventListener('wheel', event => {
    event.preventDefault();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { wheelTotal = 0; wheelLocked = false; }, 220);
    if (wheelLocked || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    wheelTotal += event.deltaY;
    if (Math.abs(wheelTotal) > 65) {
      go(current + (wheelTotal > 0 ? 1 : -1));
      wheelLocked = true;
    }
  }, { passive: false });

  function drawText(context, text, x, y, size, color, weight = 500) {
    context.font = `${weight} ${size}px "Report Numbers", "PingFang SC", "Microsoft YaHei", sans-serif`;
    context.fillStyle = color;
    context.fillText(text, x, y);
  }

  function drawShareCopy(context) {
    const share = document.querySelector('.share');
    const bounds = design.getBoundingClientRect();
    const scale = bounds.width / 414;

    share.querySelectorAll('.ink-line').forEach(mark => {
      const rect = mark.getBoundingClientRect();
      const style = getComputedStyle(mark, '::after');
      const height = parseFloat(style.height);
      const left = (rect.left - bounds.left) / scale + parseFloat(style.left);
      const right = (rect.right - bounds.left) / scale - parseFloat(style.right);
      const top = (rect.bottom - bounds.top) / scale - parseFloat(style.bottom) - height;
      context.save();
      context.globalAlpha = parseFloat(style.opacity);
      context.strokeStyle = style.backgroundColor;
      context.lineWidth = height;
      context.lineCap = 'round';
      context.beginPath();
      context.moveTo(left + height / 2, top + height / 2);
      context.lineTo(right - height / 2, top + height / 2);
      context.stroke();
      context.restore();
    });

    context.textAlign = 'left';
    context.textBaseline = 'alphabetic';
    share.querySelectorAll('.share-copy, .share-stats').forEach(root => {
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      let node;
      while ((node = walker.nextNode())) {
        if (!node.textContent.trim()) continue;
        range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        const style = getComputedStyle(node.parentElement);
        context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        context.letterSpacing = style.letterSpacing;
        context.fillStyle = style.color;
        const metrics = context.measureText(node.textContent);
        const descent = metrics.fontBoundingBoxDescent ?? parseFloat(style.fontSize) * .2;
        context.fillText(node.textContent, (rect.left - bounds.left) / scale, (rect.bottom - bounds.top) / scale - descent);
      }
    });
    context.letterSpacing = '0px';
  }

  async function saveCard() {
    const button = document.querySelector('#save-card');
    button.disabled = true;
    window.MapReportVideo?.cancelTransition();
    window.MapReportVideo?.activate(current);
    settlePageMotion();
    settleTextMotion();
    try {
      if (!cardUrl) {
        await document.fonts.ready;
        const background = new Image();
        background.src = window.posterBackground;
        await background.decode();
        const canvas = document.createElement('canvas');
        canvas.width = 1242;
        canvas.height = 2688;
        const context = canvas.getContext('2d');
        context.scale(3, 3);
        context.drawImage(background, 0, 0, 414, 896);
        const logo = new Image();
        logo.src = window.reportLogo;
        await logo.decode();
        context.drawImage(logo, 26, 38, 104, 104 * logo.naturalHeight / logo.naturalWidth);
        drawShareCopy(context);
        context.textAlign = 'center';
        context.textBaseline = 'top';
        drawText(context, '2026 足迹年度报告', 207, 744, 14, '#647897');
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
        if (!blob) throw new Error('Image export failed');
        cardUrl = URL.createObjectURL(blob);
      }
      document.querySelector('#poster-image').src = cardUrl;
      document.querySelector('#download-card').href = cardUrl;
      dialog.showModal();
    } catch (error) {
      notice('足迹卡生成失败，请再试一次');
      console.error(error);
    } finally {
      button.disabled = false;
    }
  }

  document.querySelector('#save-card').addEventListener('click', saveCard);
  document.querySelector('#save-video').addEventListener('click', () => {
    notice('视频版制作完成后，即可在这里保存');
  });
  document.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  fit();
  readHash();
})();
