(() => {
  'use strict';
  const $=sel=>document.querySelector(sel);
  const all=sel=>[...document.querySelectorAll(sel)];
  const theme=$('#theme'),html=document.documentElement;
  function reflectTheme(){
    const night=html.dataset.theme==='night';
    const label=night?'昼の景色に切り替える':'夜の景色に切り替える';
    theme.setAttribute('aria-label',label);theme.title=label;
    $('meta[name="theme-color"]').content=night?'#122536':'#f6f8f5';
  }
  reflectTheme();
  const motion=$('#motion'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function setMotion(freeze){
    const label=freeze?'風景の動きを再生する':'風景の動きを止める';
    html.classList.toggle('paused',freeze);
    motion.setAttribute('aria-label',label);motion.title=label;
  }
  let frozen=reduced.matches;
  try{
    const saved=localStorage.getItem('natto-scene');
    if(saved==='pause')frozen=true;
  }catch{}
  setMotion(frozen);
  reduced.addEventListener?.('change',e=>setMotion(e.matches));
  motion.addEventListener('click',()=>{
    const pause=!html.classList.contains('paused');
    setMotion(pause);
    try{localStorage.setItem('natto-scene',pause?'pause':'play')}catch{}
  });
  theme.addEventListener('click',()=>{
    const next=html.dataset.theme==='night'?'day':'night';
    html.dataset.theme=next;reflectTheme();
    try{localStorage.setItem('natto-color',next)}catch{}
  });
  const menu=$('#menu'),toggle=$('#menuToggle');
  function nav(open){
    menu.classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');
  }
  toggle.addEventListener('click',()=>{const open=!menu.classList.contains('open');nav(open);if(open)menu.querySelector('a').focus({preventScroll:true})});
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))nav(false)});
  document.addEventListener('focusin',e=>{if(!menu.contains(e.target)&&e.target!==toggle)nav(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){nav(false);toggle.focus()}});
  const topics=all('.filters button'),apps=all('.app');
  topics.forEach(btn=>btn.addEventListener('click',()=>{
    topics.forEach(el=>el.setAttribute('aria-pressed',String(el===btn)));
    const type=btn.dataset.filter;
    let n=0;
    for(const a of apps){
      a.hidden=type!=='all'&&type!==a.dataset.category;
      if(!a.hidden)n++;
    }
    $('#result').textContent=btn.textContent+'、'+n+'件のアプリ';
    $('#total').textContent=String(n);
  }));
  const modal=$('#detail'),inside=$('#inside'),close=$('#dismiss');
  let lastFocus;
  function show(){
    const id=location.hash.slice(1);
    const card=apps.find(a=>'app-'+a.dataset.key===id);
    if(!card&&id!=='support'){
      if(modal.open)modal.close();
      return;
    }
    inside.replaceChildren();
    if(id==='support')inside.append($('#supportIndex').content.cloneNode(true));
    else{
      const art=card.querySelector('img').cloneNode();
      art.loading='eager';inside.append(art);
      const desc=document.createElement('div');desc.className='modal-body';
      const title=document.createElement('h2');title.id='dialogTitle';title.textContent=card.querySelector('h3').textContent;
      desc.append(title,card.querySelector('template').content.cloneNode(true));
      const target=card.querySelector('.store').cloneNode(true);
      target.lastChild.textContent='App Storeでダウンロード';
      desc.querySelector('.more-links').before(target);inside.append(desc);
    }
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
  }
  function dismiss(){
    if(history.state?.nattoPopup)history.back();
    else{history.replaceState(null,'',location.pathname+location.search);modal.close()}
  }
  all('.more,.art,.help').forEach(a=>a.addEventListener('click',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey||e.button!==0)return;
    e.preventDefault();lastFocus=a.closest('.app')?.querySelector('.more')||a;
    history.pushState({nattoPopup:true},'',a.hash);show();
  }));
  modal.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  close.addEventListener('click',dismiss);
  modal.addEventListener('click',e=>{if(e.target===modal){
    const r=modal.getBoundingClientRect();if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dismiss();
  }});
  modal.addEventListener('close',()=>{
    if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    lastFocus=null;
  });
  window.addEventListener('hashchange',show);
  show();
  let timer;
  $('#copy').addEventListener('click',async()=>{
    const msg=$('#copied'),a=$('.address'),address=a.textContent.trim();clearTimeout(timer);
    try{await navigator.clipboard.writeText(address);msg.textContent='コピーしました'}
    catch{
      const s=window.getSelection(),range=document.createRange();
      range.selectNodeContents(a);s.removeAllRanges();s.addRange(range);
      try{
        if(!document.execCommand('copy'))throw Error();
        msg.textContent='コピーしました';s.removeAllRanges();
      }catch{msg.textContent='選択したアドレスをコピーしてください'}
    }
    timer=setTimeout(()=>msg.textContent='',3300);
  });
})();
