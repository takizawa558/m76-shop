// The renderer animates a single verified shop photograph: small tilt only,
// never a fabricated rear view or a 360° rotation.
const root=document.querySelector('#hero-scene');
if(root)boot(root);

function boot(host){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let animationId=0,last=0,phase=0,visible=false,shown=!document.hidden,paused=false,pointer=null,drag=false,controls=null,tx=0,ty=0,wantX=0,wantY=0,scroll=0;
  let teardown=null;
  const period=5.2,icon={left:'<path d="m9.5 4-5 5 5 5"/>',right:'<path d="m6.5 4 5 5-5 5"/>',pause:'<path d="M5 4v10M11 4v10"/>',play:'<path d="m5 3 8 6-8 6z"/>'};
  const clamp=(n,max)=>Math.max(-max,Math.min(max,n));
  function draw(){
    const wave=Math.sin(phase*Math.PI*2/period),rock=Math.sin(phase*Math.PI*2/period-.6);
    host.style.setProperty('--scene-lift',(wave*-3.3+scroll*2.0).toFixed(3)+'%');
    host.style.setProperty('--rock',(-4.4+rock*1.35).toFixed(3)+'deg');
    host.style.setProperty('--shadow-scale',(1+wave*.045).toFixed(4));
    host.style.setProperty('--tilt-x',tx.toFixed(3)+'deg');
    host.style.setProperty('--tilt-y',ty.toFixed(3)+'deg');
  }
  function clock(t){animationId=0;if(!visible||!shown||reduced.matches)return;const dt=Math.min(.09,(t-(last||t))/1000);last=t;
    if(!paused&&!drag)phase=(phase+dt)%period;
    if(!drag){wantX*=Math.exp(-dt*1.75);wantY*=Math.exp(-dt*1.75);}
    const delta=Math.abs(wantX-tx)+Math.abs(wantY-ty);
    tx+=(wantX-tx)*(1-Math.exp(-dt*14));ty+=(wantY-ty)*(1-Math.exp(-dt*14));draw();
    if(!paused||drag||delta>.008||Math.abs(tx)+Math.abs(ty)>.015)animationId=requestAnimationFrame(clock);
  }
  function tick(){if(!animationId&&visible&&shown&&!reduced.matches){last=0;animationId=requestAnimationFrame(clock)}}
  function stop(){cancelAnimationFrame(animationId);animationId=0;}
  function button(label,id){const el=document.createElement('button');el.className='m76-ctrl';el.type='button';el.setAttribute('aria-label',label);el.title=label;el.innerHTML='<svg viewBox="0 0 16 18" aria-hidden="true">'+icon[id]+'</svg>';return el;}
  function restore(){
    if(reduced.matches||controls)return;
    const ac=new AbortController();teardown=()=>ac.abort();const opt={signal:ac.signal};
    host.dataset.mode='photo';host.tabIndex=0;
    host.setAttribute('aria-label','Фото-анимация Salomon Crossover GTX. Наклоните фото перетаскиванием или стрелками, пробел приостанавливает движение.');
    controls=document.createElement('div');controls.className='m76-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Управление фото-анимацией');
    const left=button('Наклонить влево','left'),right=button('Наклонить вправо','right'),p=button('Приостановить анимацию','pause');controls.append(left,p,right);host.append(controls);
    function updatePaused(){p.title=paused?'Продолжить анимацию':'Приостановить анимацию';p.setAttribute('aria-label',p.title);p.setAttribute('aria-pressed',String(paused));p.innerHTML='<svg viewBox="0 0 16 18" aria-hidden="true">'+icon[paused?'play':'pause']+'</svg>';tick();}
    function nudge(x){wantY=clamp(wantY+x,9);tick();}
    left.onclick=()=>nudge(-9);right.onclick=()=>nudge(9);p.onclick=()=>{paused=!paused;updatePaused()};updatePaused();
    host.addEventListener('keydown',e=>{if(e.target!==host)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();nudge(e.key==='ArrowLeft'?-9:9)}else if(e.key===' '){e.preventDefault();p.click();}},opt);
    host.addEventListener('pointerdown',e=>{if(pointer||e.target.closest('button,a')||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};},opt);
    host.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!drag){if(Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){pointer=null;return;}if(Math.abs(dx)<5)return;
        drag=true;host.classList.add('is-dragging');try{host.setPointerCapture(e.pointerId);}catch{}}
      if(e.cancelable)e.preventDefault();wantY=clamp(dx*.08,10);wantX=clamp(-dy*.05,5);tick();},opt);
    function end(e){if(!pointer||e.pointerId!==pointer.id)return;pointer=null;drag=false;host.classList.remove('is-dragging');tick();}
    window.addEventListener('pointerup',end,opt);window.addEventListener('pointercancel',end,opt);
    tick();
  }
  function staticMode(){stop();teardown?.();controls?.remove();controls=null;pointer=null;drag=false;host.classList.remove('is-dragging');host.removeAttribute('tabindex');host.dataset.mode='poster';host.setAttribute('aria-label','Статичная фотография Salomon Crossover GTX на витринном подиуме.');phase=0;scroll=0;wantX=0;wantY=0;tx=0;ty=0;draw();}
  staticMode();
  const watch=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible){restore();tick()}else stop()});watch.observe(host);
  window.addEventListener('scroll',()=>{if(!visible||reduced.matches)return;scroll=Math.min(1,Math.max(0,-host.getBoundingClientRect().top/Math.max(1,host.clientHeight)));tick();},{passive:true});
  document.addEventListener('visibilitychange',()=>{shown=!document.hidden;if(shown)tick();else stop()});
  reduced.addEventListener('change',()=>{if(reduced.matches)staticMode();else if(visible)restore()});
}
