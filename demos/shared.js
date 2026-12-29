const $=id=>document.getElementById(id),all=sel=>[...document.querySelectorAll(sel)]
const rupee=n=>'₹'+n.toLocaleString('en-IN'),enquiry=document.querySelector('.rail a:last-child').href
function focusOn(el){el.tabIndex=-1;el.focus()}
function ready(){
 all('.static').forEach(el=>el.hidden=true)
 all('.enhance').forEach(el=>el.hidden=false)
}
function dateText(iso){
 return new Date(iso+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
}
function isoDay(offset=0,base=new Date()){
 const day=new Date(base);day.setDate(day.getDate()+offset)
 return [day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-')
}
