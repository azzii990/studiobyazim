const by=id=>document.getElementById(id)
const items=[...document.querySelectorAll('#choices a')]
function preview(a){
 if(a.getAttribute('aria-current')==='true'||matchMedia('(max-width:660px)').matches)return
 items.forEach(link=>link.setAttribute('aria-current',a===link))
 const {src,line,label,action}=a.dataset
 by('genre').textContent=label;by('line').textContent=line
 by('brand').textContent=a.querySelector('small').textContent
 by('enter').href=a.href;by('enter').textContent=action
 const img=by('hero')
 img.removeAttribute('srcset');img.src='assets/'+src+'.webp';img.alt=by('brand').textContent
 img.classList.remove('reveal');void img.offsetWidth;img.classList.add('reveal')
}
items.forEach(a=>{a.onfocus=()=>preview(a);a.onpointerenter=e=>{if(e.pointerType==='mouse')preview(a)}})
