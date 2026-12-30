/* M76 SHOP. The cart is a local enquiry list, never a transaction. */
(() => {
  'use strict';
  const products=Array.isArray(window.M76_PRODUCTS)?window.M76_PRODUCTS:[];
  const byId=new Map(products.map(p=>[String(p.id),p])), $=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const price=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
  const normal=v=>String(v??'').toLocaleLowerCase('ru').replace(/ё/g,'е').trim();
  const unique=a=>[...new Set(a.filter(Boolean))];
  const safeURL=u=>{try{let v=new URL(u,location.href);return ['http:','https:','file:'].includes(v.protocol)?v.href:null}catch{return null}};
  const shopSrc=p=>safeURL(p.source)||'https://vk.ru/m76_shop';
  const url=p=>'product.html?sku='+encodeURIComponent(p.id);
  const gallery=p=>unique([p.image,...(Array.isArray(p.gallery)?p.gallery:[])].map(v=>typeof v==='string'&&v.trim()?safeURL(v):null));
  const unknownSize='Уточнить';
  const icon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8" cy="10" r="1.1"/><path d="m5 17 4-4 3 2 4-5 4 5"/></svg>';
  const missing=(p,large=false)=>'<div class="sh-missing">'+(p.code?'<b aria-hidden="true" class="sh-stockcode">'+esc(p.code)+'</b>':icon)+'<span>Фото уточняется</span>'+'</div>';
  const media=(p,large=false)=>{
    const src=gallery(p)[0],width=Number(p.imageWidth)||0,height=Number(p.imageHeight)||0;
    const cls='sh-media'+(src?' sh-has-img':'')+(src&&large?' sh-large-img':'');
    const bounded=(src&&width&&height)?'style="--image-max-w:'+Math.round(width*(width<=240?1.32:1.08))+'px;--image-max-h:'+Math.round(height*(width<=240?1.32:1.08))+'px"':'';
    return '<div class="'+cls+'" '+bounded+'>'+(src?'<img src="'+esc(src)+'" alt="'+esc(p.name)+'" data-pid="'+esc(p.id)+'" '+(large?'fetchpriority="high"':'loading="lazy"')+' decoding="async">':missing(p,large))+(p.availability==='out'?'<span class="sh-stockout">Нет в наличии</span>':'')+'</div>';
  };
  document.addEventListener('load',e=>{const im=e.target;if(im.tagName!=='IMG'||!im.dataset.pid||!im.naturalWidth)return;const box=im.closest('.sh-media');if(!box)return;const mag=im.naturalWidth<=240||im.naturalHeight<=190?1.32:1.08;box.style.setProperty('--image-max-w',Math.round(im.naturalWidth*mag)+'px');box.style.setProperty('--image-max-h',Math.round(im.naturalHeight*mag)+'px');box.classList.toggle('sh-source-small',Math.max(im.naturalWidth,im.naturalHeight)<300)},true);
  document.addEventListener('error',e=>{let i=e.target;if(i.tagName!=='IMG'||!i.dataset.pid)return;let p=byId.get(i.dataset.pid);if(!p)return;let box=i.closest('.sh-media');if(box){i.remove();box.insertAdjacentHTML('afterbegin',missing(p,!!box.closest('.sh-product')))}},true);
  const plural=(n,a,b,c)=>{const t=n%10,h=n%100;return h>=11&&h<=14?c:t===1?a:t>=2&&t<=4?b:c};
  const credit=p=>gallery(p).length?'<div class="sh-credit"><span>'+esc(p.imageNote||'Фото магазина')+' · </span><a target="_blank" rel="noopener" href="https://vk.ru/m76_shop" aria-label="Источник фотографии: группа M76 SHOP во ВКонтакте">M76 в ВК ↗</a></div>':'';
  const card=p=>'<article class="sh-card"><a href="'+esc(url(p))+'">'+media(p)+'<div class="sh-caption"><span>'+esc(p.category)+'</span><span>'+(p.code?'Арт. '+esc(p.code):'Код уточняется')+'</span></div><h2>'+esc(p.name)+'</h2><strong class="sh-price">'+esc(price(p.price))+'</strong></a>'+credit(p)+'</article>';
  const ledgerCard=(p)=>{
    const ss=p.sizes||[],season=p.season||[];
    const first=ss.length?(ss.length>1?ss[0]+'–'+ss[ss.length-1]:ss[0]):null;
    const tail=[first?'Размеры '+first:null,season.length?season.map(cap).join(' / '):null].filter(Boolean).join(' · ');
    return '<article class="sh-card sh-ledger-row"><a href="'+esc(url(p))+'"><div class="sh-ledger-id"><span>Артикул</span><strong>'+esc(p.code||'—')+'</strong></div><div class="sh-ledger-name"><p>'+esc(p.category)+'</p><h2>'+esc(p.name)+'</h2>'+(tail?'<small>'+esc(tail)+'</small>':(!p.code?'<small>Код нужно уточнить</small>':''))+(p.availability==='out'?'<small class="sh-ledger-out">Нет в наличии</small>':'')+'</div><div class="sh-ledger-end"><strong>'+esc(price(p.price))+'</strong><span aria-hidden="true"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 13 13 3M5 3h8v8"/></svg></span></div></a></article>';
  };
  const selectOption=(o,text,val)=>{const op=document.createElement('option');op.value=val;op.textContent=text;o.appendChild(op)};
  const cap=v=>v.charAt(0).toUpperCase()+v.slice(1);
  function categoryMatch(p,val){
    const c=normal(p.category),v=normal(val);
    if(!v)return true;
    if(v==='обувь'||v==='shoes')return c==='кроссовки'||c==='кеды';
    if(['одежда','верхняя одежда','куртки','jackets','outerwear'].includes(v))return c==='пуховики'||c==='бомберы';
    return c===v;
  }
  function initCatalog(){
    const category=$('filter-category'),size=$('filter-size'),season=$('filter-season'),limit=$('filter-price'),search=$('catalog-search'),sort=$('sort'),reset=$('filter-reset'),details=$('catalog-filters'),grid=$('catalog-grid');
    const cats=unique(products.map(p=>p.category));
    selectOption(category,'Вся обувь','Обувь');
    if(cats.some(x=>['Пуховики','Бомберы'].includes(x)))selectOption(category,'Вся верхняя одежда','Верхняя одежда');
    cats.forEach(v=>selectOption(category,v,v));
    unique(products.flatMap(p=>p.sizes||[])).sort((a,b)=>a.localeCompare(b,'ru',{numeric:true})).forEach(v=>selectOption(size,v,v));
    unique(products.flatMap(p=>p.season||[])).forEach(v=>selectOption(season,cap(v),v));
    const key={category,size,season,max:limit,q:search,sort}; const params=new URLSearchParams(location.search);
    for(const [k,el] of Object.entries(key)){let value=params.get(k);if(!value)continue;
      if(k==='category'){value=[...category.options].find(o=>normal(o.value)===normal(value))?.value||(['обувь','shoes'].includes(normal(value))?'Обувь':['верхняя одежда','куртки','jackets','outerwear','одежда'].includes(normal(value))?'Верхняя одежда':'')}
      el.value=value;
    }
    const mobile=matchMedia('(max-width:640px)'); const wide=matchMedia('(min-width:1051px)'); details.open=!mobile.matches;
    const mq=()=>{if(wide.matches)details.open=true};wide.addEventListener?.('change',mq);
    function draw(updateURL){
      const q=normal(search.value),max=limit.value!==''?Number(limit.value):null;
      const active=[category.value,size.value,season.value,limit.value].filter(Boolean).length;
      $('active-filter-count').textContent=active?'('+active+')':'';
      let list=products.filter(p=>categoryMatch(p,category.value)&&(!size.value||(p.sizes||[]).includes(size.value))&&(!season.value||(p.season||[]).includes(season.value))&&(max===null||p.price<=max)&&(!q||normal([p.name,p.code,p.category].filter(Boolean).join(' ')).includes(q)));
      if(sort.value) list.sort((a,b)=>sort.value==='asc'?a.price-b.price:b.price-a.price);
      $('catalog-count').textContent=list.length+' '+plural(list.length,'товар','товара','товаров');
      const ledger=list.length>0&&list.every(p=>!gallery(p).length);
      grid.classList.toggle('sh-ledger',ledger);$('catalog-photo-note').hidden=!ledger;
      grid.innerHTML=list.length?list.map(ledger?ledgerCard:card).join(''):'<div class="sh-empty"><h2>Ничего не найдено</h2><p>Проверьте код или уберите часть фильтров. Для некоторых моделей размер и сезон ещё не указаны.</p><button class="sh-btn" type="button" id="empty-reset">Сбросить фильтры</button></div>';
      $('empty-reset')?.addEventListener('click',()=>{clear();search.focus()});
      if(updateURL){try{let u=new URL(location.href);for(const [k,el] of Object.entries(key)){if(el.value)u.searchParams.set(k,el.value);else u.searchParams.delete(k)}history.replaceState(null,'',u)}catch{}}
    }
    function clear(){Object.values(key).forEach(el=>el.value='');draw(true)}
    [category,size,season,sort].forEach(el=>el.addEventListener('change',()=>draw(true)));
    [limit,search].forEach(el=>el.addEventListener('input',()=>draw(true)));reset.addEventListener('click',clear);draw(false);
  }
  const storeKey='m76-cart-v1';let ephemeral=[];let writeOK=true;
  const validRow=r=>{if(!r||!byId.has(String(r.id)))return false;let p=byId.get(String(r.id));return p.availability!=='out'&&(p.sizes?.length?p.sizes.includes(String(r.size)):String(r.size)===unknownSize)&&Number.isSafeInteger(r.qty)&&r.qty>=1&&r.qty<=99};
  function rows(){if(!writeOK)return ephemeral.filter(validRow);try{const arr=JSON.parse(localStorage.getItem(storeKey)||'[]');return Array.isArray(arr)?arr.filter(validRow):[]}catch{return ephemeral.filter(validRow)}}
  const save=r=>{ephemeral=r;try{localStorage.setItem(storeKey,JSON.stringify(r));writeOK=true}catch{writeOK=false}window.dispatchEvent(new Event('m76:cart'))};
  function add(p,size){
    if(!validRow({id:p.id,size,qty:1}))return false;
    let r=rows(),hit=r.find(x=>x.id===p.id&&x.size===size);if(hit&&hit.qty>=99)return false;if(hit)hit.qty++;else r.push({id:p.id,size,qty:1});save(r);return true;
  }
  function makeDraft(r){
    const lines=r.map((a,i)=>{const p=byId.get(a.id);return (i+1)+'. '+p.name+(p.code?', арт. '+p.code:', код нужно уточнить')+', '+(a.size===unknownSize?'размер нужно уточнить':'размер '+a.size)+', '+a.qty+' шт. × '+price(p.price)+' = '+price(p.price*a.qty)});
    return ['Здравствуйте! Хочу уточнить наличие в M76 SHOP:',...lines,'','Сумма по витрине: '+price(r.reduce((s,x)=>s+byId.get(x.id).price*x.qty,0))+' (без доставки).','Подскажите, пожалуйста, какие размеры доступны и как оформить заказ?'].join('\n');
  }
  function initProduct(){
    let raw=new URLSearchParams(location.search).get('sku'),p=byId.get(raw)||products.find(x=>x.code&&String(x.code)===raw);
    if(!p){$('product-view').innerHTML='<div class="sh-empty"><h1>Товар не найден</h1><p>Проверьте код или вернитесь к списку моделей.</p><a class="sh-btn primary" href="catalog.html">Открыть каталог</a></div>';return}
    const view=$('product-view'),g=gallery(p),out=p.availability==='out',sizes=p.sizes||[];
    document.title=p.name+' · M76 SHOP';$('product-crumb').textContent=p.name;
    const spec=[['Категория',p.category],['Код товара',p.code||'Уточнить у магазина'],['Сезон',(p.season||[]).length?[...p.season].map(cap).join(', '):'Уточнить у магазина'],['Наличие',out?'Нет в наличии':'Уточните перед заказом']];
    view.innerHTML='<div class="sh-product"><figure>'+media(p,true)+(g.length>1?'<div class="sh-thumbs" aria-label="Ракурсы модели">'+g.map((src,i)=>'<button type="button" data-i="'+i+'" aria-label="Ракурс '+(i+1)+'" aria-pressed="'+(i===0)+'"><img loading="lazy" src="'+esc(src)+'" alt=""></button>').join('')+'</div>':'')+'<figcaption class="sh-gallery-foot">'+(g.length?esc(p.imageNote||'Фото магазина')+'. Источник:':'Ракурсы можно запросить в магазине:')+' <a href="https://vk.ru/m76_shop" target="_blank" rel="noopener">M76 SHOP во ВКонтакте ↗</a></figcaption></figure><div class="sh-product-info"><p class="sh-prodcode">'+esc(p.category)+(p.code?' / '+esc(p.code):'')+'</p><h1>'+esc(p.name)+'</h1><p class="sh-product-price">'+esc(price(p.price))+'</p>'+(p.description?'<p class="sh-product-lede">'+esc(p.description)+'</p>':'')+'<form id="sh-add-form">'+(sizes.length?'<fieldset class="sh-size-field"><legend>Размер</legend><div class="sh-sizes">'+sizes.map((s,i)=>'<label class="sh-size"><input '+(i===0?'required':'')+' type="radio" name="size" value="'+esc(s)+'" '+(out?'disabled':'')+'><span>'+esc(s)+'</span></label>').join('')+'</div><p class="sh-small">Размерный ряд указан по каталогу. Наличие подтвердит магазин.</p></fieldset>':'<p class="sh-small">Размеры не указаны. В запросе попросим магазин их уточнить.</p>')+'<div class="sh-actions"><button class="sh-btn primary" id="sh-add" type="submit" '+(out?'disabled':'')+'>'+(out?'Нет в наличии':'В корзину')+'</button><a class="sh-link" id="sh-open-cart" href="cart.html" hidden>Открыть корзину →</a></div><p class="sh-status" id="add-status" role="status" aria-live="polite"></p></form><dl class="sh-rows">'+spec.map(([k,v])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd></div>').join('')+'</dl><a class="sh-link" href="delivery.html">О доставке и оплате ↗</a></div></div>';
    const similar=products.filter(x=>x.id!==p.id&&x.category===p.category).slice(0,3);
    if(similar.length)view.insertAdjacentHTML('beforeend','<section class="sh-related"><h2>Из той же категории</h2><div class="sh-grid">'+similar.map(card).join('')+'</div></section>');
    let currentFrame=0;
    const setFrame=i=>{currentFrame=(i+g.length)%g.length;const img=view.querySelector('.sh-product .sh-media img');if(img)img.src=g[currentFrame];document.querySelectorAll('.sh-thumbs button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.i)===currentFrame)))};
    document.querySelectorAll('.sh-thumbs button').forEach(button=>button.addEventListener('click',()=>setFrame(Number(button.dataset.i))));
    if(g.length){
      const stage=view.querySelector('.sh-product .sh-media'),btn=document.createElement('button');
      btn.type='button';btn.className='sh-view-photo';btn.setAttribute('aria-label','Рассмотреть фотографию: '+p.name);
      btn.innerHTML='<svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/></svg><span>Рассмотреть</span>';stage.append(btn);
      const dialog=document.createElement('dialog');dialog.className='sh-photo-dialog';dialog.setAttribute('aria-label','Фотография товара '+p.name);
      dialog.innerHTML='<div class="sh-photo-tools"><strong>'+esc(p.name)+'</strong><button class="sh-btn" type="button" aria-label="Закрыть фото">Закрыть</button></div><img alt="'+esc(p.name)+'"><p>'+esc(p.imageNote||'Фото магазина')+' · <a href="https://vk.ru/m76_shop" rel="noopener" target="_blank">M76 SHOP во ВКонтакте</a></p>';
      view.append(dialog);
      btn.addEventListener('click',()=>{const img=dialog.querySelector('img');img.src=g[currentFrame];if(typeof dialog.showModal==='function'){dialog.showModal();dialog.querySelector('button').focus()}else{dialog.setAttribute('open','');dialog.querySelector('button').focus()}});
      const close=()=>{if(typeof dialog.close==='function')dialog.close();else dialog.removeAttribute('open');btn.focus({preventScroll:true})};
      dialog.querySelector('button').addEventListener('click',close);dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close()}});
      if(g.length>1){
        stage.tabIndex=0;stage.setAttribute('aria-label','Галерея фотографий: листайте вправо или влево');let start=null;
        stage.addEventListener('pointerdown',e=>{if(!e.target.closest('button'))start=[e.clientX,e.clientY]});
        stage.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.3)setFrame(currentFrame+(dx<0?1:-1))});
        stage.addEventListener('pointercancel',()=>start=null);stage.addEventListener('keydown',e=>{if(e.target!==stage||!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();setFrame(currentFrame+(e.key==='ArrowRight'?1:-1))});
      }
    }
    $('sh-add-form').addEventListener('submit',e=>{e.preventDefault();if(out)return;let size=sizes.length?new FormData(e.target).get('size'):unknownSize;if(!size){$('add-status').textContent='Выберите размер.';return}const ok=add(p,size);$('add-status').textContent=ok?(writeOK?'Добавлено: '+p.name+(size===unknownSize?'':', размер '+size)+'.':'Добавлено на этой странице. Браузер блокирует сохранение корзины.'):'Не удалось добавить. Проверьте размер или количество.';$('sh-open-cart').hidden=!ok});
  }
  function initCart(){
    const view=$('cart-view'), announce=t=>{$('cart-live').textContent=t};
    function draw(){
      const r=rows(),sum=r.reduce((n,x)=>n+byId.get(x.id).price*x.qty,0);
      if(!r.length){view.innerHTML='<div class="sh-empty"><h2>Пока пусто</h2><p>Откройте карточку понравившейся вещи и добавьте её сюда. Из выбранных моделей получится один запрос в магазин.</p><a class="sh-btn primary" href="catalog.html">Выбрать товар ↗</a></div>';return}
      view.innerHTML='<div class="sh-cart"><div><div class="sh-cart-lines">'+r.map((x,i)=>{const p=byId.get(x.id);return '<article class="sh-cart-row">'+media(p)+'<div><a href="'+esc(url(p))+'"><h2>'+esc(p.name)+'</h2></a><p>'+(p.code?'Арт. '+esc(p.code)+' · ':'')+(x.size===unknownSize?'Размер уточняется':'Размер '+esc(x.size))+'</p><button class="sh-remove" type="button" data-row="'+i+'" data-op="remove" aria-label="Удалить '+esc(p.name)+'">Убрать</button></div><div class="sh-cart-controls"><b>'+esc(price(p.price*x.qty))+'</b><div class="sh-quantity"><button aria-label="Уменьшить количество '+esc(p.name)+'" type="button" data-row="'+i+'" data-op="minus" '+(x.qty<=1?'disabled':'')+'>−</button><span>'+x.qty+'</span><button aria-label="Увеличить количество '+esc(p.name)+'" type="button" data-row="'+i+'" data-op="plus" '+(x.qty>=99?'disabled':'')+'>+</button></div></div></article>'}).join('')+'</div><a class="sh-link sh-cart-out" href="catalog.html">← Вернуться в каталог</a></div><aside class="sh-total-box"><div class="sh-total-line"><span>Сумма</span><b>'+esc(price(sum))+'</b></div><p class="sh-small">Без доставки. Наличие и итоговую стоимость подтвердит магазин.</p><label for="order-draft">Текст запроса</label><textarea id="order-draft" rows="6" readonly></textarea><div class="sh-actions"><button class="sh-btn primary" id="draft-copy" type="button">Скопировать запрос</button><a class="sh-btn" href="https://vk.me/m76_shop" rel="noopener" target="_blank">Написать в ВК ↗</a><a class="sh-link" href="https://t.me/m76shop" rel="noopener" target="_blank">Канал магазина в Telegram ↗</a></div><p class="sh-status" id="copy-status" role="status" aria-live="polite"></p></aside></div>';
      $('order-draft').value=makeDraft(r);
      view.querySelectorAll('[data-op]').forEach(button=>button.addEventListener('click',()=>{const a=rows(),i=Number(button.dataset.row),op=button.dataset.op;if(!a[i])return;const p=byId.get(a[i].id);if(op==='remove')a.splice(i,1);else a[i].qty=Math.min(99,Math.max(1,a[i].qty+(op==='plus'?1:-1)));save(a);draw();const next=view.querySelector('[data-row="'+Math.min(i,a.length-1)+'"][data-op="'+op+'"]:not(:disabled)')||view.querySelector('button:not(:disabled),a');next?.focus({preventScroll:true});announce(op==='remove'?'Убрано: '+p.name:'Количество обновлено')}));
      $('draft-copy').addEventListener('click',async()=>{let ok=false;const ta=$('order-draft');try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(ta.value);ok=true}}catch{}if(!ok){ta.focus();ta.select();try{ok=document.execCommand('copy')}catch{}}$('copy-status').textContent=ok?'Запрос скопирован. Откройте ВК, вставьте его и отправьте сами.':'Текст выделен. Выберите «Копировать» и вставьте его в сообщении магазину.'});
    }
    draw();window.addEventListener('storage',e=>{if(e.key===storeKey)draw()});
  }
  if($('catalog-grid'))initCatalog();if($('product-view'))initProduct();if($('cart-view'))initCart();
  const map=$('map-load');if(map)map.addEventListener('click',()=>{const fr=document.createElement('iframe');fr.title='Яндекс Карты: Челябинск, Пограничная, 10';fr.src='https://yandex.ru/map-widget/v1/?text='+encodeURIComponent('Челябинск, улица Пограничная, 10')+'&z=17';fr.loading='lazy';fr.referrerPolicy='no-referrer-when-downgrade';fr.allowFullscreen=true;$('map-panel').replaceChildren(fr);fr.focus()});
  const motion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  document.addEventListener('pointermove',ev=>{if(!motion.matches)return;let el=ev.target.closest?.('.sh-card .sh-media');if(!el)return;let r=el.getBoundingClientRect();el.style.setProperty('--tx',((ev.clientX-r.left)/r.width*2.6-1.3).toFixed(2)+'deg');el.style.setProperty('--ty',(-(ev.clientY-r.top)/r.height*2.6+1.3).toFixed(2)+'deg')},{passive:true});
})();
