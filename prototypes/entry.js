/* Portfolio entry points only; original prototype interactions remain intact. */
(() => {
  const params = new URLSearchParams(location.search);
  const entry = params.get('entry');
  const work = params.get('returnWork');
  const proto = params.get('returnProto');
  if (window === top && /^0[1-5]$/.test(work) && /^[a-z-]+$/.test(proto)) {
    const portfolio = new URL('../index.html?skip', location.href);
    portfolio.searchParams.set('work', work);
    portfolio.searchParams.set('proto', proto);
    if (entry) portfolio.searchParams.set('entry', entry);
    const bar = document.createElement('nav');
    bar.className = 'portfolio-return';
    bar.setAttribute('aria-label', '作品集导航');
    const back = document.createElement('a');
    back.href = portfolio.href;
    back.textContent = '← 返回作品集';
    bar.append(back);
    if (document.querySelector('meta[data-portrait-width]')) {
      const hint = document.createElement('span');
      hint.textContent = '横握手机可放大操作界面';
      bar.append(hint);
    }
    document.body.prepend(bar);
  }
  try {
    if (location.pathname.endsWith('tianyan-onboarding.html')) {
      if (entry === 'scene') nextPhase(2);
      if (entry === 'task') { skipAll(); toggleTaskPanel(); }
    }
    if (location.pathname.endsWith('tianyan-team.html')) {
      firstTeamEntry = false;
      switchWorkspace('team');
      if (entry === 'knowledge') showView('kb');
      if (entry === 'flow' || entry === 'room') {
        goToDemoNode();
        if (entry === 'room') openNodeRoom(2);
      }
    }
    if (location.pathname.endsWith('xinghe.html')) {
      if (entry === 'brand') navTo('dna');
      else if (entry === 'agents') navTo('agents');
      else {
        navTo('create');
        gotoStep(({ intent: 1, insight: 2, strategy: 3, edit: 5, publish: 6 })[entry] || 1);
      }
    }
    parent.postMessage({ type: 'portfolio-prototype-ready' }, '*');
  } catch (error) {
    console.error('Prototype entry could not be opened', error);
    parent.postMessage({ type: 'portfolio-prototype-error' }, '*');
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') parent.postMessage({ type: 'portfolio-prototype-escape' }, '*');
  });
})();
