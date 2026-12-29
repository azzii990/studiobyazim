const inventory=[
 ['The Weekender','Travel',21800,'A cabin-sized holdall with a wide curved zip, rolled handles and a flat base for easy packing.','48 × 27 × 25 cm','Cotton twill lining, internal zipped pocket, brass hardware','weekender'],
 ['The Folio','Work',16400,'A slim briefcase with a padded divider for a 14-inch laptop and a separate document sleeve.','38 × 28 × 7 cm','Twin handles, brass zip, two pen loops','folio'],
 ['The Market Tote','Work',13200,'An open-top carryall with long flat straps, a broad base and an interior pocket for keys.','36 × 33 × 12 cm','25 cm handle drop, reinforced base, unlined body','tote'],
 ['Wash Kit','Travel',5600,'A compact travel case for toiletries. A wide opening keeps small bottles upright and in reach.','24 × 14 × 10 cm','Wipe-clean lining, brass zip, side loop','wash-kit'],
 ['Card Sleeve','Small goods',2400,'A flat case with three front slots and a centre pocket for folded notes.','10 × 7 cm','Turned edges, tonal stitching, cotton lining','card-sleeve'],
 ['Passport Cover','Small goods',3900,'A slim cover with a full-height passport sleeve and an inside pocket for boarding passes.','10 × 14 cm','Two slip pockets, stitched spine, rounded corners','passport']
].map(([name,type,price,desc,dim,features,slug],id)=>({name,type,price,desc,dim,features,slug,id}))
const colors=['Cognac','Espresso','Black'],inks=['#974522','#482819','#1b1918']
const photo=(id,c)=>'../assets/p'+(3*id+c)+'.webp'
const dot=i=>'<span aria-hidden="true" class="dot" style="--tone:'+inks[i]+'"></span>'
const drawer=$('drawer')
let basket=[],speed=0,destination=0,finish=0,previous=''
const units=()=>basket.reduce((n,x)=>n+x.n,0)
const total=()=>basket.reduce((n,x)=>n+x.n*inventory[x.id].price,0)
function card(x,c){
 return '<a class="item" data-id="'+x.id+'" href="#piece/'+x.slug+'/'+c+'"><div><img loading="lazy" width="410" height="410" src="'+photo(x.id,c)+'" alt="'+colors[c]+' leather"></div><div class="row"><strong>'+x.name+'</strong>'+rupee(x.price)+'</div><small>'+colors.map((_,i)=>dot(i)).join('')+' 3 colours</small></a>'
}
function list(){
 const f=$('category').value,q=$('search').value.toLowerCase().trim(),c=$('shade').selectedIndex-1
 let found=inventory.filter(x=>(f==='All pieces'||x.type===f)&&('leather '+[x.name,x.type,x.desc,x.features].join(' ')).toLowerCase().includes(q))
 if($('sort').selectedIndex)found.sort((x,y)=>(x.price-y.price)*($('sort').selectedIndex===1?1:-1))
 $('matches').textContent=found.length+' of 6 pieces'
 $('catalog').innerHTML=found.map(x=>card(x,c<0?x.id%3:c)).join('')||'<button id="clear">No matches · Reset filters</button>'
 if($('clear'))$('clear').onclick=()=>{$('search').value='';$('category').selectedIndex=$('shade').selectedIndex=0;list();$('search').focus()}
}
$('search').oninput=$('category').onchange=$('shade').onchange=$('sort').onchange=list
function route(){
 const [,slug,color]=location.hash.split('/')
 const x=location.hash.startsWith('#piece/')&&inventory.find(a=>a.slug===slug)
 if(drawer.open)drawer.close()
 if(!x){
  $('browse').hidden=false;$('product').hidden=true;document.title='Merrow / Leather Goods'
  if(location.hash==='#collection'){
   $('collection').scrollIntoView();if(previous)$("catalog").querySelector('[data-id="'+previous+'"]')?.focus({preventScroll:true})
  }else if(location.hash==='#service')$('service').scrollIntoView()
  else window.scrollTo(0,0)
  return
 }
 previous=String(x.id);finish=['0','1','2'].includes(color)?Number(color):0
 $('browse').hidden=true;$('product').hidden=false;document.title=x.name+' / Merrow'
 $('product').innerHTML=`<div class="pad"><a id="back" href="#collection">Collection / ${x.name}</a>
 <article class="detail"><figure><img id="mainPhoto" src="${photo(x.id,finish)}" alt="${colors[finish]} ${x.name}"></figure>
 <aside class="stack"><p class="micro">${x.type}　 /　 Full-grain leather</p><div><h1>${x.name}</h1><p class="price">${rupee(x.price)}</p></div>
 <p>${x.desc}</p><div class="colors" role="group" aria-label="Leather colour">${colors.map((n,i)=>'<button class="tone" data-color="'+i+'" aria-pressed="'+(i===finish)+'">'+dot(i)+n+'</button>').join('')}</div>
 <div id="addForm"><label>Quantity<select id="qty">${[1,2,3,4,5].map(n=>'<option>'+n+'</option>').join('')}</select></label><button id="add" class="primary">Add to bag</button></div>
 <p class="note" id="notice" role="status">Includes taxes and standard delivery. Returns within 14 days.</p>
 <div><details open><summary>Dimensions & construction</summary><p>${x.dim}. ${x.features}. Supplied in a cotton sleeve.</p></details>
 <details><summary>Material & care</summary><p>Natural grain varies between pieces and deepens with use. Wipe with a dry, soft cloth and store away from direct light.</p></details></div></aside></article>
 <section id="others"><h2>Complete the set</h2><div class="more">${inventory.filter(a=>a.id!==x.id).slice(-3).map(a=>card(a,finish)).join('')}</div></section></div>`
 all('.tone').forEach((b,i)=>b.onclick=()=>{
  finish=i;all('.tone').forEach(t=>t.setAttribute('aria-pressed',t===b));$('mainPhoto').src=photo(x.id,i);$('mainPhoto').alt=colors[i]+' '+x.name
  $('notice').textContent=colors[i]+' selected · Standard delivery included.'
  history.replaceState(null,'','#piece/'+x.slug+'/'+finish)
 })
 $('add').onclick=()=>{
  const n=+$('qty').value,entry=basket.find(y=>y.id===x.id&&y.c===finish)
  if((entry?.n||0)+n>5){$('notice').textContent='Limit of five per colour. Change quantity or review your bag.';return}
  if(entry)entry.n+=n;else basket.push({id:x.id,c:finish,n})
  update();bag()
 }
 focusOn(document.querySelector('.detail h1'));window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
$('find').onclick=()=>{location.hash='collection';$('browse').hidden=false;$('search').focus();$('collection').scrollIntoView();previous=''}
$('close').onclick=()=>drawer.close()
function update(){$('bag').textContent='Bag ('+units()+')'}
function panel(title,markup){
 $('body').innerHTML='<h2 id="heading">'+title+'</h2><div class="stack">'+markup+'</div>'
 if(!drawer.open)drawer.showModal()
 focusOn($('heading'));drawer.scrollTop=0
}
function lines(edit=false){
 return basket.map(x=>{
  const a=inventory[x.id],label=a.name+' '+colors[x.c]
  return `<div class="line"><img alt="" src="${photo(x.id,x.c)}"><div><div class="row"><strong>${a.name}</strong><span>${rupee(a.price*x.n)}</span></div><p class="note">${colors[x.c]} · ${x.n} × ${rupee(a.price)}</p>${edit?`<div class="row"><button data-q="-1" aria-label="Decrease ${label}" ${x.n===1?'disabled':''}>−</button><span>${x.n}</span><button data-q="1" aria-label="Increase ${label}" ${x.n===5?'disabled':''}>+</button><button class="link" data-q="0" aria-label="Remove ${label}">Remove</button></div>`:''}</div></div>`
 }).join('')
}
function bag(){
 panel('Your bag',basket.length?lines(true)+'<div class="row total"><span>Subtotal</span><span id="subtotal">'+rupee(total())+'</span></div><p class="note">This is a demonstration. No account or payment required.</p><button id="checkout" class="primary">Guest checkout</button><button id="keep">Continue shopping</button>':'<p>Your bag is empty.</p><button id="keep">Browse collection</button>')
 $('keep').onclick=()=>{drawer.close();location.hash='collection'}
 all('.line').forEach((el,i)=>el.onclick=e=>{
  if(!e.target.hasAttribute('data-q'))return
  let d=+e.target.dataset.q
  if(d)basket[i].n+=d;else basket.splice(i,1)
  update();bag()
  all('.line')[i]?.querySelector('[data-q="'+d+'"]:enabled')?.focus()
 })
 if($('checkout'))$('checkout').onclick=delivery
}
$('bag').onclick=bag
const addresses=['Studio address · Mumbai','Guest address · Bengaluru','Office address · Delhi']
function delivery(){
 panel('Delivery','<p class="note">Guest checkout / 1 of 2 · Sample destinations only</p>'+lines()+'<label>Destination<select id="address">'+addresses.map(x=>'<option>'+x+'</option>').join('')+'</select></label><label>Delivery method<select id="speed"><option>Standard · 4–6 working days · Free</option><option>Express · 1–2 working days · ₹450</option></select></label><div class="row total">Total including tax <span role="status" id="amount"></span></div><button id="review" class="primary">Review order</button><button id="editBag">Edit bag</button>')
 $('address').selectedIndex=destination;$('speed').selectedIndex=speed
 $('address').onchange=()=>destination=$('address').selectedIndex
 $('speed').onchange=()=>{speed=$('speed').selectedIndex;$('amount').textContent=rupee(total()+speed*450)}
 $('speed').onchange();$('editBag').onclick=bag
 $('review').onclick=()=>{
  const receipt=lines()+'<div class="stack" id="receipt"><p>'+addresses[destination]+'</p><div class="row">Subtotal <span>'+rupee(total())+'</span></div><div class="row">'+(speed?'Express':'Standard')+' delivery <span>'+rupee(speed*450)+'</span></div><div class="row total">Total paid in demo <span>'+rupee(total()+450*speed)+'</span></div></div>'
  panel('Review order','<p class="note">Guest checkout / 2 of 2 · No payment or shipping</p>'+receipt.replace('Total paid in demo','Order total')+'<button class="primary" id="order">Place simulated order</button><button id="edit">Change delivery</button><button id="editBag">Edit bag</button>')
  $('edit').onclick=delivery;$('editBag').onclick=bag
  $('order').onclick=()=>{
   panel('Sample order confirmed','<p>Demo receipt · No charge, delivery or email was created.</p>'+receipt+'<button class="primary" id="done">Return to collection</button><a href="'+enquiry+'">Plan a store with StudioByAzim</a>')
   basket=[];speed=destination=0;update()
   $('done').onclick=()=>{drawer.close();location.hash='collection';$('collection').scrollIntoView()}
  }
 }
}
list();ready();$('tools').hidden=false;route()
document.querySelector('.word').onclick=e=>{
 e.preventDefault()
 if(location.hash==='#browse')window.scrollTo(0,0)
 else location.hash='browse'
}
