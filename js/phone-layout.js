/* 手持设备横握时使用桌面布局视口，浏览器将其缩放到屏幕宽度。 */
(() => {
  const viewport = document.querySelector('meta[name="viewport"]');
  const params = new URLSearchParams(location.search);
  const touch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  if (!touch || Math.min(screen.width, screen.height) > 500 ||
      (viewport.hasAttribute('data-prototype') && !params.has('returnProto'))) return;

  const portrait = viewport.content;
  const narrow = viewport.dataset.portraitWidth ? `width=${viewport.dataset.portraitWidth}, viewport-fit=cover` : portrait;
  const desktop = `width=${viewport.dataset.wideWidth || 1200}, viewport-fit=cover`;
  const landscape = matchMedia('(orientation: landscape)');
  const root = document.documentElement;
  root.classList.add('is-phone');

  function update() {
    const orientation = screen.orientation?.type;
    const wide = orientation ? orientation.startsWith('landscape') : landscape.matches;
    const changed = wide !== root.classList.contains('is-phone-wide');
    root.classList.toggle('is-phone-wide', wide);
    const content = wide ? desktop : narrow;
    if (content !== viewport.content) viewport.content = content;
    if (changed) requestAnimationFrame(() => requestAnimationFrame(() => {
      window.dispatchEvent(new Event('portfolio-layoutchange'));
    }));
  }

  update();
  screen.orientation?.addEventListener('change', update);
  landscape.addEventListener('change', update);
})();
