// Mediates accessible pointer & keyboard controls; renderer is lazy, local, and optional.
const root=document.querySelector('#hero-scene');
if(root)boot(root);
async function boot(host){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');let teardown,sizeWatch,failed=false;
  function fallback(){host.classList.remove('is-live','is-dragging');host.dataset.mode='poster';host.setAttribute('aria-label','Статичный ракурс. Демонстрационная 3D-модель кроссовка на подиуме.');}
  fallback();let active=false,seen=false,shown=true,frame=0,last=0,phase=0,angle=-.48,scroll=0,target=angle,resume=false,pointer=null,drag=false,api,controls,paused=false;
  const lowEnd=(navigator.deviceMemory&&navigator.deviceMemory<3)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<3)||navigator.connection?.saveData;
  const paths={model:new URL('./m76-3d/midnight.glb',import.meta.url).href};
  const clock=t=>{frame=0;if(!seen||!shown||!api||!active)return;const dt=Math.min(.09,(t-(last||t))/1000);last=t;
    if(!paused&&!drag){target+=dt*Math.PI*2/32;phase+=dt*1.05;}
    const diff=Math.abs(target-angle);angle+=(target-angle)*(1-Math.exp(-dt*12));
    api.draw(angle,phase,reduced.matches?0:scroll);
    if((!paused&&!drag)||diff>.001)frame=requestAnimationFrame(clock);
  };
  function tick(){if(!frame&&active&&seen&&shown){last=0;frame=requestAnimationFrame(clock);}}
  const icon={left:'<path d="m9.5 4-5 5 5 5"/>',right:'<path d="m6.5 4 5 5-5 5"/>',pause:'<path d="M5 4v10M11 4v10"/>',play:'<path d="m5 3 8 6-8 6z"/>'};
  function button(label,id){const el=document.createElement('button');el.className='m76-ctrl';el.type='button';el.setAttribute('aria-label',label);el.title=label;el.innerHTML='<svg viewBox="0 0 16 18" aria-hidden="true">'+icon[id]+'</svg>';return el;}
  function configure(){
    const ac=new AbortController();teardown=()=>ac.abort();const opt={signal:ac.signal};
    controls=document.createElement('div');controls.className='m76-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label','Управление 3D-витриной');
    const left=button('Повернуть влево','left'),right=button('Повернуть вправо','right'),p=button('Приостановить вращение','pause');controls.append(left,p,right);host.append(controls);host.tabIndex=0;
    host.setAttribute('role','group');host.setAttribute('aria-label','Демонстрационная 3D-модель кроссовка. Для поворота используйте стрелки, для паузы — пробел.');
    function updatePaused(){p.title=paused?'Продолжить вращение':'Приостановить вращение';p.setAttribute('aria-label',p.title);p.setAttribute('aria-pressed',String(paused));p.innerHTML='<svg viewBox="0 0 16 18" aria-hidden="true">'+icon[paused?'play':'pause']+'</svg>';tick();}
    left.onclick=()=>{target-=.4;tick();};right.onclick=()=>{target+=.4;tick();};p.onclick=()=>{paused=!paused;updatePaused();};updatePaused();
    host.addEventListener('keydown',e=>{if(e.target!==host)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();target+=(e.key==='ArrowLeft'?-.4:.4);tick();}else if(e.key===' '){e.preventDefault();p.click();}},opt);
    host.addEventListener('pointerdown',e=>{if(!active||pointer||e.target.closest('button,a')||e.button!==0)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY,a:target};},opt);
    host.addEventListener('pointermove',e=>{if(!pointer||e.pointerId!==pointer.id)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;
      if(!drag){if(Math.abs(dy)>7&&Math.abs(dy)>Math.abs(dx)){pointer=null;return;}if(Math.abs(dx)<5)return;
        drag=true;host.classList.add('is-dragging');try{host.setPointerCapture(e.pointerId);}catch{}}
      if(e.cancelable)e.preventDefault();target=pointer.a+dx*.012;tick();},opt);
    function end(e){if(!pointer||e.pointerId!==pointer.id)return;pointer=null;drag=false;host.classList.remove('is-dragging');tick();}
    window.addEventListener('pointerup',end,opt);window.addEventListener('pointercancel',end,opt);
  }
  async function init(){
    if(active||resume||reduced.matches||lowEnd||failed)return;resume=true;
    try{const {makeStage}=await import('./m76-3d/renderer.js');api=await makeStage(host,paths.model);if(reduced.matches){api.dispose();api=null;resume=false;return;}
      active=true;api.draw(angle,phase,0);host.dataset.mode='webgl';host.classList.add('is-live');configure();
      sizeWatch=new ResizeObserver(()=>{if(!api)return;api.size();api.draw(angle,phase,scroll);});sizeWatch.observe(host);
      api.canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();active=false;failed=true;teardown?.();sizeWatch?.disconnect();controls?.remove();host.removeAttribute('tabindex');fallback();});
      tick();
    }catch{failed=true;fallback();}finally{resume=false;}
  }
  const watch=new IntersectionObserver(entries=>{seen=entries[0].isIntersecting;if(seen){init();tick();}else cancelAnimationFrame(frame),frame=0;});
  watch.observe(host);document.addEventListener('visibilitychange',()=>{shown=!document.hidden;if(shown)tick();else cancelAnimationFrame(frame),frame=0;});
  window.addEventListener('scroll',()=>{if(!seen||reduced.matches||!api)return;scroll=Math.min(1,Math.max(0,-host.getBoundingClientRect().top/Math.max(1,host.clientHeight)));tick();},{passive:true});
  reduced.addEventListener('change',()=>{if(reduced.matches){active=false;teardown?.();sizeWatch?.disconnect();cancelAnimationFrame(frame);frame=0;controls?.remove();api?.dispose();api=null;host.removeAttribute('tabindex');fallback();}else if(seen)init();});
}
