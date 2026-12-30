(() => {
 'use strict';
 const q = s=>document.querySelector(s), ce = s=>document.createElement(s);
 const basename=location.pathname.split('/').pop()||'index.html';
 const nav=[['catalog.html','Каталог'],['about.html','О магазине'],['delivery.html','Доставка и оплата'],['contacts.html','Контакты']];
 const mark=(href)=>href===basename?' aria-current="page"':'';
 const brand='<a class="brand-m76" href="index.html" aria-label="M76 SHOP, главная"><b>M76</b><small>SHOP</small></a>';
 const links=nav.map(([url,label])=>'<a href="'+url+'"'+mark(url)+'>'+label+'</a>').join('');
 const header=q('#site-header'),footer=q('#site-footer');
 if(header){
 header.innerHTML='<div class="shell-bar">'+brand+'<nav class="shell-nav" aria-label="Основное меню">'+links+'</nav><div class="shell-actions"><a class="shell-cart" href="cart.html"'+mark('cart.html')+' aria-label="Корзина"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.6 7.5h14.8l1 13H3.6l1-13Z"/><path d="M8.5 8V6a3.5 3.5 0 017 0v2"/></svg><span class="shell-cart-label">Корзина</span><span class="shell-count">0</span></a><button type="button" class="shell-menu" aria-label="Открыть меню" aria-controls="shell-mobile" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18M3 15.5h18"/></svg></button></div></div><nav id="shell-mobile" class="shell-mobile-nav" hidden aria-label="Мобильное меню">'+links+'</nav>';
 const btn=header.querySelector('.shell-menu'),panel=header.querySelector('#shell-mobile');
 const close=()=>{panel.hidden=true;btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-label','Открыть меню')};
 btn.addEventListener('click',()=>{if(!panel.hidden){close();return}panel.hidden=false;btn.setAttribute('aria-expanded','true');btn.setAttribute('aria-label','Закрыть меню')});
 window.addEventListener('resize',()=>{if(innerWidth>900&&!panel.hidden)close()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){close();btn.focus()}});
 document.addEventListener('click',e=>{if(!panel.hidden&&!header.contains(e.target))close()});
 const update=()=>{let rows;try{rows=JSON.parse(localStorage.getItem('m76-cart-v1')||'[]')}catch{rows=[]}
 const n=Array.isArray(rows)?rows.reduce((s,x)=>s+Math.max(0,Number(x?.qty)||0),0):0;
 header.querySelector('.shell-count').textContent=n;header.querySelector('.shell-cart').setAttribute('aria-label','Корзина, товаров: '+n)};
 update();window.addEventListener('pageshow',update);window.addEventListener('storage',update);window.addEventListener('m76:cart',update);
 }
 if(footer)footer.innerHTML='<div class="shell-footer-grid">'+brand+'<nav aria-label="В подвале" class="shell-footer-links">'+links+'<a href="https://vk.ru/m76_shop" rel="noopener noreferrer" target="_blank">ВКонтакте ↗</a><a href="https://t.me/m76shop" rel="noopener noreferrer" target="_blank">Telegram ↗</a></nav></div><p class="shell-footnote"><span>Демомакет. Заказы на сайте не отправляются.</span><a href="https://vk.ru/m76_shop" rel="noopener noreferrer" target="_blank">Фото товаров · группа M76 ВКонтакте</a></p>';
 const list=q('#home-products');
 if(list){const products=Array.isArray(window.M76_PRODUCTS)?window.M76_PRODUCTS:[];
 const chosen=['01350','00909','01085'].map(code=>products.find(x=>x.code===code)).filter(Boolean);
 if(!chosen.length){const a=ce('a');a.textContent='Открыть каталог';a.href='catalog.html';a.className='line-link';list.append(a)}
 for(const [i,p] of chosen.entries()){
 const entry=ce('article'),a=ce('a');entry.className='hp-entry';a.className='hp-card';a.href='product.html?sku='+encodeURIComponent(p.id||p.code);
 const media=ce('div'),attribution=ce('a');media.className='hp-media';attribution.className='hp-photo-source';attribution.href=p.source||'https://vk.ru/m76_shop';attribution.target='_blank';attribution.rel='noopener noreferrer';attribution.textContent='Фото: M76 SHOP ↗';attribution.setAttribute('aria-label','Источник фото «'+p.name+'», M76 SHOP (открывается в новой вкладке)');const blank=()=>{media.classList.remove('hp-media-photo');entry.classList.remove('has-photo');attribution.remove();media.replaceChildren();let fig=ce('div'),word=ce('strong'),caption=ce('small');fig.className='hp-noimage';word.textContent=({'01350':'GTX','00909':'90','01085':'530'}[p.code]||p.code);word.setAttribute('aria-hidden','true');caption.textContent='Фото уточняется';fig.append(word,caption);media.append(fig)};
 if(typeof p.image==='string' && p.image.trim()){let img=ce('img');media.classList.add('hp-media-photo');entry.classList.add('has-photo');const size=(w,h)=>{if(w>0&&h>0){const ratio=w/h;media.style.setProperty('--photo-ratio',String(ratio));list.style.setProperty('--hpcol'+(i+1),ratio+'fr')}};size(Number(p.imageWidth||p.photoWidth),Number(p.imageHeight||p.photoHeight));img.addEventListener('load',()=>size(img.naturalWidth,img.naturalHeight),{once:true});img.src=p.image;img.alt=p.name;img.loading='lazy';img.decoding='async';img.addEventListener('error',blank,{once:true});media.append(img)}else blank();
 const info=ce('div'),meta=ce('div'),m=ce('span'),row=ce('div'),title=ce('h3'),price=ce('span');
 info.className='hp-info';meta.className='hp-meta';row.className='hp-nameprice';m.textContent='Арт. '+p.code;meta.append(m);
 title.textContent=p.name;price.textContent=new Intl.NumberFormat('ru-RU').format(p.price)+' ₽';row.append(title,price);info.append(meta,row);a.append(media,info);entry.append(a);if(entry.classList.contains('has-photo'))entry.append(attribution);list.append(entry);
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){a.addEventListener('pointermove',ev=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return; const r=media.getBoundingClientRect();media.style.setProperty('--tilt-y',(((ev.clientX-r.left)/r.width-.5)*3).toFixed(2)+'deg');media.style.setProperty('--tilt-x',(((ev.clientY-r.top)/r.height-.5)*-2).toFixed(2)+'deg')});a.addEventListener('pointerleave',()=>{media.style.removeProperty('--tilt-x');media.style.removeProperty('--tilt-y')})}
 }}
 window.dispatchEvent(new Event('m76:ready'));
})();
