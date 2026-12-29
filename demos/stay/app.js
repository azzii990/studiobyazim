const room=$('room'),arrival=$('arrival'),guests=$('guests'),nights=$('nights'),car=$('car')
arrival.min=isoDay(1);arrival.max=isoDay(365);arrival.value=isoDay(21)
const lodging=()=>room.value*nights.value
function price(){
 const n=+nights.value,amt=lodging()
 $('total').textContent=rupee(amt)
 $('breakdown').textContent=n+' × '+rupee(+room.value)+(car.selectedIndex?' + '+rupee(+car.value)+' car':'')+' = '+rupee(amt+Number(car.value))
}
guests.onchange=()=>{room.options[0].disabled=guests.value==='3';if(room.options[0].disabled)room.selectedIndex=1;price()}
room.onchange=nights.onchange=car.onchange=price
all('.pick').forEach((btn,i)=>btn.onclick=()=>{
 if(!i&&guests.value==='3'){guests.value=2;guests.onchange()}
 room.selectedIndex=i;price();$('plan').scrollIntoView({block:'center'});arrival.focus({preventScroll:true})
})
$('plan').onsubmit=e=>{
 e.preventDefault()
 const end=isoDay(+nights.value,new Date(arrival.value+'T12:00:00'))
 $('dates').textContent=room.selectedOptions[0].textContent+' · '+guests.selectedOptions[0].textContent+' · '+dateText(arrival.value)+' to '+dateText(end)
 $('thumb').src='../assets/lodge'+room.selectedIndex+'.webp'
 $('reviewTitle').textContent='Your stay';$('transferLabel').hidden=$('confirm').hidden=false
 $('terms').textContent='Breakfast and taxes included. This sample enquiry creates no reservation and contacts no one.'
 $('edit').textContent='Edit stay';$('build').hidden=true;price();$('review').showModal();$('review').scrollTop=0
}
$('close').onclick=$('edit').onclick=()=>$('review').close()
$('confirm').onclick=()=>{
 $('reviewTitle').textContent='Enquiry prepared'
 $('terms').textContent='The host would now check availability and reply with a quote. Nothing was sent or booked.'
 $('transferLabel').hidden=$('confirm').hidden=true;$('build').hidden=false;$('edit').textContent='Plan another stay'
 if(car.selectedIndex)$('dates').textContent+=' · '+car.selectedOptions[0].textContent
 focusOn($('reviewTitle'))
}
let walk=false
$('turn').onclick=()=>{
 walk=!walk;$('scene').src='../assets/lodge'+(walk?3:2)+'.webp'
 $('scene').alt=walk?'Morning light on the cedar path':'Kashmiri kahwa with almonds'
 $('story').textContent=walk?'Under the cedars':'At the breakfast table'
 $('caption').textContent=walk?'At 4 pm, join the host on a gentle 45-minute walk from the garden gate to the ridge. The walk is included, weather permitting.':'From 7 to 10 am, warm girda bread, eggs and orchard preserves arrive at the long table. Breakfast and kahwa are included in every stay.'
 $('turn').textContent=walk?'Explore breakfast':'Explore the forest walk'
}
price();ready()
$('planLink').href='#plan'
