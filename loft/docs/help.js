(() => {
  'use strict';
  const html = document.documentElement;
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const theme = $('#theme'), menu = $('#menu'), toggle = $('#menuToggle');
  const small = window.matchMedia('(max-width: 900px)');
  const bilingual = !!$('#en');
  const title = document.title;
  const baseLanguage = html.lang;
  const t = (ja, en) => html.lang === 'en' ? en : ja;
  const contents = all('.directory-help details');
  let links = [], marks = [], current, scheduled = false;

  function reflectTheme() {
    const night = html.dataset.theme === 'night';
    const text = night ? t('昼の景色に切り替える','Switch to day mode') : t('夜の景色に切り替える','Switch to night mode');
    theme.title = text;
    theme.setAttribute('aria-label', text);
    $('meta[name="theme-color"]').content = night ? '#122536' : '#f6f8f5';
  }
  theme.addEventListener('click', () => {
    html.dataset.theme = html.dataset.theme === 'night' ? 'day' : 'night';
    reflectTheme();
    try { localStorage.setItem('natto-color', html.dataset.theme) } catch {}
  });
  function nav(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? t('メニューを閉じる','Close menu') : t('メニューを開く','Open menu'));
  }
  toggle.addEventListener('click', () => {
    const open = !menu.classList.contains('open');
    nav(open);
    if (open) $('a',menu).focus({preventScroll:true});
  });
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) nav(false);
  });
  document.addEventListener('focusin', event => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) nav(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      nav(false);
      toggle.focus();
    }
  });
  function mark() {
    scheduled = false;
    if (!links.length) return;
    let active = 0;
    for (let i=0; i<marks.length; i++) {
      if (marks[i].getBoundingClientRect().top <= 105) active = i;
    }
    if (window.scrollY + window.innerHeight >= html.scrollHeight - 3) active = links.length-1;
    links.forEach((link,i) => {
      if (i === active) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(mark);
    }
  }
  function language() {
    const target = document.getElementById(location.hash.slice(1));
    const active = bilingual ? target?.closest('.locale') || $('#ja') : $('.locale');
    if (active !== current) {
      current = active;
      html.lang = active.lang || baseLanguage;
      const en = html.lang === 'en';
      document.body.classList.toggle('english', bilingual && en);
      if (bilingual) document.title = en ? document.body.dataset.titleEn : title;
      for (const item of all('[data-ja]')) item.textContent = item.dataset[html.lang];
      $('.skip').href = '#body-'+html.lang;
      $('.identity').setAttribute('aria-label', t('Natto Apps ホーム','Natto Apps home'));
      menu.setAttribute('aria-label', t('メイン','Main'));
      links = all('.directory-help li a', active);
      marks = links.map(link => document.getElementById(link.hash.slice(1)));
      nav(false);
      reflectTheme();
      if (target && bilingual) requestAnimationFrame(() => target.scrollIntoView({behavior:'instant',block:'start'}));
    }
    schedule();
  }
  function adapt() {
    for (const panel of contents) {
      panel.open = !small.matches;
      $('summary',panel).tabIndex = small.matches ? 0 : -1;
    }
    schedule();
  }
  for (const panel of contents) {
    $('summary',panel).addEventListener('click',e => { if (!small.matches) e.preventDefault() });
    panel.addEventListener('click',e => {
      if (small.matches && e.target.closest('a') && !e.ctrlKey && !e.metaKey) panel.open=false;
    });
  }
  let opened=[];
  window.addEventListener('beforeprint',() => {
    opened = all('.reading details:not([open])');
    for (const item of opened) item.open = true;
  });
  window.addEventListener('afterprint',() => { for (const item of opened) item.open = false });
  small.addEventListener?.('change',adapt);
  window.addEventListener('hashchange', language);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',schedule);
  window.addEventListener('load',schedule);
  adapt();
  language();
})();
