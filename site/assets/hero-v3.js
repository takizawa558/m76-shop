
const data=[
{sku:'01350',name:'Salomon Crossover GTX',detail:'40–45 · осень-зима · утеплённые',price:'4 500 ₽',alt:'Чёрные Salomon Crossover GTX',src:'assets/products/01350.webp'},
{sku:'00909',name:'Nike Air Max 90',detail:'40–45 · демисезон',price:'3 500 ₽',alt:'Чёрные Nike Air Max 90',src:'assets/products/00909.webp'},
{sku:'01085',name:'New Balance 530',detail:'41–46 · демисезон-лето',price:'3 500 ₽',alt:'Светлые New Balance 530',src:'assets/products/01085.webp'}
];
const frame=document.getElementById('frame'),buttons=[...document.querySelectorAll('.v3-choice')],reduce=matchMedia('(prefers-reduced-motion: reduce)');let active=0,token=0;
function select(index){
 if(index===active)return;active=index;const d=data[index],n=++token;
 frame.classList.remove('v3-first');
 const oldNext=frame.querySelector('.v3-photo-next'); if(oldNext){frame.querySelector('.v3-photo-current')?.remove();oldNext.className='v3-photo-current'}
 const img=new Image();img.src=d.src;img.alt=d.alt+', фото M76 SHOP';img.className=reduce.matches?'v3-photo-current':'v3-photo-next';
 if(reduce.matches){frame.replaceChildren(img)}else{frame.append(img);let done=false;let complete=()=>{if(token!==n||done)return;done=true;frame.replaceChildren(img);img.className='v3-photo-current'};img.addEventListener('animationend',complete,{once:true});setTimeout(complete,750)}
 document.getElementById('name').textContent=d.name;document.getElementById('details').textContent=d.detail;document.getElementById('price').textContent=d.price;document.getElementById('ruler').textContent='ART. '+d.sku;document.getElementById('product-link').href='product.html?sku='+d.sku;buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
buttons.forEach((button,i)=>{button.addEventListener('click',()=>select(i));button.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const p=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;buttons[p].focus();select(p)}})});
