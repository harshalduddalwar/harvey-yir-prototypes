/* V8/V9 · Reading view: the book laid flat, like a PDF. Every spread in one quiet scrolling column,
   no case, no curl, no tools. Opens where the reader is and closes back onto whatever they last looked at. */
(function(){
  const N=(window.YIR&&YIR.N)||60, pad=n=>String(n).padStart(2,'0');

  const css=`
  .rv-btn{display:inline-flex;align-items:center;gap:8px}
  .rv-btn svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.4}
  .rv{position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;background:#1C1915;color:#F4F2EC;
    opacity:0;visibility:hidden;transition:opacity .25s ease,visibility 0s linear .25s}
  .rv.on{opacity:1;visibility:visible;transition:opacity .25s ease}
  .rv-bar{flex:none;display:flex;align-items:center;gap:16px;height:56px;padding:0 max(16px,env(safe-area-inset-right,0px)) 0 max(16px,env(safe-area-inset-left,0px));
    background:#14120F;box-shadow:0 1px 0 rgba(244,242,236,.08)}
  .rv-bar{position:relative}
  /* a stray strip kept rendering at the far left edge: cover the gutter with the view's own colours */
  .rv::after{content:"";position:absolute;left:0;top:0;bottom:0;width:15px;z-index:3;pointer-events:none;background:linear-gradient(#14120F 0,#14120F 56px,#1C1915 56px)}
  .rv-bar .lk{position:relative;z-index:4}
  .rv-bar .lk-a{display:block;position:relative;z-index:4;border-radius:4px}
  .rv-bar .lk-a:hover .lk{filter:invert(1)}
  .rv-bar .lk-a:focus-visible{outline:2px solid #F4F2EC;outline-offset:4px}
  .rv-bar .lk{display:block;width:100px;height:22px;filter:invert(.95) sepia(.08)}
  .rv-bar .ttl{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);max-width:40vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 13px/1 var(--sans,system-ui);letter-spacing:0;color:#F4F2EC;pointer-events:none}
  .rv-bar .ttl b{font-weight:inherit;color:#8F8A80;margin-right:10px}
  .rv-bar .pos{margin-left:auto;font:500 13px/1 var(--sans,system-ui);color:#B5B0A6;font-variant-numeric:tabular-nums}
  .rv-bar .x{height:32px;padding:0 14px;border-radius:8px;border:0;background:#F4F2EC;color:#1A1917;font:500 13px/1 var(--sans,system-ui);cursor:pointer}
  .rv-bar .x:hover{background:#fff}
  .rv-scroll{flex:1;overflow-y:auto;scrollbar-width:none;contain:paint;transform:translateZ(0);overscroll-behavior:contain;padding:24px max(24px,env(safe-area-inset-right,0px)) 40vh max(24px,env(safe-area-inset-left,0px))}
  .rv-sp{display:flex;justify-content:center;margin:0 auto 24px;width:min(1800px,100%);scroll-margin-top:24px}
  .rv-sp img{display:block;width:50%;height:auto;aspect-ratio:1008/1440;background:#F4F3EF;box-shadow:none}
  .rv-sp.cv img{width:50%}
  .rv-sp figcaption{display:none}
  .rv-scroll::-webkit-scrollbar{display:none}
  body.rv-open{overflow:hidden}
  /* nothing from the book may show through: hide everything behind Reading view while it is open */
  body.rv-open > :not(.rv):not([class*="mk-"]){visibility:hidden!important}
  body.rv-open .mk-sheet{z-index:400}
  body.rv-open .mk-fly{z-index:410}
  .rv-bar .clip{display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border-radius:8px;border:0;background:rgba(244,242,236,.1);color:#F4F2EC;font:500 13px/1 var(--sans,system-ui);cursor:pointer}
  .rv-bar .clip:hover{background:rgba(244,242,236,.18)}
  .rv-bar .clip svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.3}
  .rv-bar .clip[aria-pressed="true"]{background:#F4F2EC;color:#1A1917}
  .rv-bar .pos{display:none}
  .rv-bar .x{margin-left:-8px}
  .rv-bar .tip{margin-left:auto;font:500 12px/1.2 var(--sans,system-ui);color:#8F8A80}
  .rv-bar .tip b{font-weight:inherit;color:#F4F2EC}
  .rv img{-webkit-user-drag:none;user-select:none}
  .rv.clipping .rv-sp:not(.cv) img{cursor:crosshair}
  .rv-sel{position:fixed;z-index:5;pointer-events:none;border:1.5px dashed #E0473F;background:rgba(224,71,63,.08);border-radius:2px}
  .rv-sel.ok{border-style:solid}
  @media (max-width:760px){
    .rv-sp{flex-direction:column;align-items:center;gap:12px}
    .rv-sp img,.rv-sp.cv img{width:100%;max-width:520px}
    .rv-bar .ttl{display:none}
  }`;
  const st=document.createElement('style'); st.textContent=css; document.head.appendChild(st);

  // the button sits first in the top-right actions
  const acts=document.querySelector('.acts');
  const btn=document.createElement('a'); btn.href='#'; btn.className='btn ghost rv-btn'; btn.title='Read it flat, like a PDF';
  btn.innerHTML='<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="3" width="6" height="10" rx=".5"/><rect x="8.5" y="3" width="6" height="10" rx=".5"/></svg>Reading view';
  if(acts) acts.insertBefore(btn,acts.firstChild);

  // the flat book
  const rv=document.createElement('div'); rv.className='rv'; rv.setAttribute('role','dialog'); rv.setAttribute('aria-label','Reading view'); rv.setAttribute('aria-hidden','true');
  rv.innerHTML='<div class="rv-bar"><a class="lk-a" href="#1" aria-label="Back to the cover"><img class="lk" src="img/yir-lockup.svg" width="100" height="22" alt=""></a><div class="ttl"></div><div class="pos"></div><span class="tip"></span><button class="clip" type="button" aria-pressed="false" title="Drag over any passage to clip and share it (or press and hold on a page)"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="4" cy="4.5" r="2.2"/><circle cx="4" cy="11.5" r="2.2"/><path d="M5.8 5.7L14 12M5.8 10.3L14 4"/></svg>Clip &amp; share</button><button class="x" type="button">Back to the book</button></div><div class="rv-scroll"></div>';
  document.body.appendChild(rv);
  const sc=rv.querySelector('.rv-scroll'), pos=rv.querySelector('.pos'), sps=[];
  const cover=document.createElement('figure'); cover.className='rv-sp cv'; cover.dataset.i=0;
  cover.innerHTML='<img alt="Cover" src="spreads7/cover.webp" loading="lazy" decoding="async">'; sc.appendChild(cover); sps.push(cover);
  for(let i=1;i<N;i++){
    const f=document.createElement('figure'); f.className='rv-sp'; f.dataset.i=i;
    f.innerHTML=`<img alt="" data-s="l" draggable="false" src="spreads7/${pad(i)}-l.webp" loading="lazy" decoding="async"><img alt="" data-s="r" draggable="false" src="spreads7/${pad(i)}-r.webp" loading="lazy" decoding="async">`;
    sc.appendChild(f); sps.push(f);
  }

  // which spread is in view
  let at=0;
  const label=i=>i===0?'Cover':`Spread ${i} of ${N-1}`;
  // the chapter the spread belongs to, from the book's own contents marks
  const ttl=rv.querySelector('.ttl');
  function chapter(i){
    const sp=(window.YIR&&YIR.spreads)||document.querySelectorAll('#book .spread');
    if(i===0) return {num:'',title:'Cover'};
    for(let j=i;j>0;j--){ const t=sp[j]&&sp[j].dataset.toc; if(t){ const m=t.split('|'); return m.length>1?{num:m[0],title:m[1]}:{num:'',title:m[0]}; } }
    return {num:'',title:(sp[i]&&sp[i].dataset.cap)||''};
  }
  function setAt(i){ pos.textContent=label(i); const c=chapter(i); ttl.innerHTML=(c.num?`<b>${c.num}</b>`:'')+c.title.replace(/</g,'&lt;'); }
  const io=new IntersectionObserver(es=>{
    let best=null; es.forEach(e=>{ if(e.isIntersecting&&(!best||e.intersectionRatio>best.intersectionRatio)) best=e; });
    if(best){ at=+best.target.dataset.i; setAt(at); }
  },{root:sc,threshold:[.35,.6,.9]});
  sps.forEach(s=>io.observe(s));

  // clip & share from the flat pages: the tool in the bar, or press and hold still on a page
  const clipBtn=rv.querySelector('.clip'), tip=rv.querySelector('.tip');
  let clipping=false, sel=null, holdT=0, holdAt=null;
  function setClip(v){ clipping=v; clipBtn.setAttribute('aria-pressed',String(v)); rv.classList.toggle('clipping',v);
    tip.innerHTML=v?'<b>Drag</b> over any passage · <b>Esc</b> when you’re done':''; }
  clipBtn.addEventListener('click',()=>setClip(!clipping));
  const PW=560;
  function startSel(img,x,y){
    const box=document.createElement('div'); box.className='rv-sel'; rv.appendChild(box);
    sel={img,r:img.getBoundingClientRect(),x0:x,y0:y,x1:x,y1:y,box}; draw();
  }
  function rect(){ const r=sel.r, cx=v=>Math.max(r.left,Math.min(r.right,v)), cy=v=>Math.max(r.top,Math.min(r.bottom,v));
    const x0=cx(sel.x0), x1=cx(sel.x1), y0=cy(sel.y0), y1=cy(sel.y1);
    return {left:Math.min(x0,x1),top:Math.min(y0,y1),width:Math.abs(x1-x0),height:Math.abs(y1-y0)}; }
  function draw(){ const q=rect(), u=sel.r.width/PW; Object.assign(sel.box.style,{left:q.left+'px',top:q.top+'px',width:q.width+'px',height:q.height+'px'});
    sel.box.classList.toggle('ok',q.width/u>=40&&q.height/u>=22); }
  const pageImg=t=>{ const im=t.closest&&t.closest('.rv-sp:not(.cv) img'); return im&&im.complete?im:null; };
  sc.addEventListener('pointerdown',e=>{
    if(e.button>0) return; const im=pageImg(e.target); if(!im) return;
    if(clipping){ e.preventDefault(); try{ sc.setPointerCapture(e.pointerId); }catch(_){} startSel(im,e.clientX,e.clientY); return; }
    holdAt={x:e.clientX,y:e.clientY,im,id:e.pointerId};
    holdT=setTimeout(()=>{ if(!holdAt) return; try{ sc.setPointerCapture(holdAt.id); }catch(_){} startSel(holdAt.im,holdAt.x,holdAt.y); holdAt=null; },420);
  });
  sc.addEventListener('pointermove',e=>{
    if(holdAt&&Math.hypot(e.clientX-holdAt.x,e.clientY-holdAt.y)>6){ clearTimeout(holdT); holdAt=null; }
    if(sel){ e.preventDefault(); sel.x1=e.clientX; sel.y1=e.clientY; draw(); }
  });
  sc.addEventListener('touchmove',e=>{ if(sel) e.preventDefault(); },{passive:false});
  function finish(){
    clearTimeout(holdT); holdAt=null; if(!sel) return;
    const s0=sel; sel=null; const q=rect.call(null,(sel=s0)); sel=null;
    const r=s0.r, u=r.width/PW, i=+s0.img.closest('.rv-sp').dataset.i, side=s0.img.dataset.s;
    const x=(q.left-r.left)/u, y=(q.top-r.top)/u, w=q.width/u, h=q.height/u;
    const box=s0.box.getBoundingClientRect(); s0.box.remove();
    if(w>=40&&h>=22&&window.MK&&MK.clip) MK.clip(i,side,x,y,w,h,box);
  }
  sc.addEventListener('pointerup',finish); sc.addEventListener('pointercancel',finish);

  function open(e){
    if(e) e.preventDefault();
    const cur=(window.YIR&&YIR.cur)||0; at=cur; setAt(cur);
    document.body.classList.add('rv-open'); rv.classList.add('on'); rv.setAttribute('aria-hidden','false');
    sps[cur].scrollIntoView({block:'start'});
    rv.querySelector('.x').focus({preventScroll:true});
  }
  function close(home){
    setClip(false); if(window.MK&&MK.sheetOpen&&MK.sheetOpen()) MK.closeSheet();
    rv.classList.remove('on'); rv.setAttribute('aria-hidden','true'); document.body.classList.remove('rv-open');
    if(home===true){ const h=document.getElementById('home'); if(h) h.click(); else if(window.YIR) YIR.go(0); return; }
    if(window.YIR&&at!==YIR.cur) YIR.go(at);
  }
  // the lockup goes home: out of Reading view and back to the closed cover
  rv.querySelector('.lk-a').addEventListener('click',e=>{ e.preventDefault(); close(true); });
  btn.addEventListener('click',open);
  const mag=document.getElementById('rvMag'); if(mag) mag.addEventListener('click',open);
  rv.querySelector('.x').addEventListener('click',close);
  // while it is open, keys belong to it: Esc closes, nothing reaches the book or its tools
  addEventListener('keydown',e=>{
    if(!rv.classList.contains('on')) return;
    if(e.key==='Escape'){ e.preventDefault();
      if(window.MK&&MK.sheetOpen&&MK.sheetOpen()) MK.closeSheet(); else if(clipping) setClip(false); else close(); }
    e.stopImmediatePropagation();
  },true);
  ['wheel','pointerdown'].forEach(ev=>rv.addEventListener(ev,e=>e.stopPropagation()));
  window.YIRReader={open,close};
})();
