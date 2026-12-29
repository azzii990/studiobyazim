let session,opener
const phone=matchMedia('(max-width:760px)')
function message(text,user=false){
 const p=document.createElement('p');p.textContent=text
 if(user)p.className='user'
 $('log').append(p);$('log').scrollTop=$('log').scrollHeight
}
function options(list){
 $('quick').replaceChildren()
 for(const label of list){
  const button=document.createElement('button');button.textContent=label
  button.onclick=()=>answer(label);$('quick').append(button)
 }
 $('log').scrollTop=$('log').scrollHeight
}
const prompts=['Rates','Crew limit','Talk to a producer']
function reset(){
 session={hours:0,kit:false,people:0,mode:'',errors:0,topic:''}
 $('quote').hidden=true;$('send').hidden=false;$('send').reset();$('log').replaceChildren()
 message('What are you shooting? I can price Stage A, check crew limits or prepare a request for a producer.')
 options(prompts)
}
function summary(){
 const s=session
 return [s.hours?s.hours+' hours':'',s.people?s.people+' people':'',s.kit?'lighting kit':'',s.topic].filter(Boolean).join(' · ')||'General enquiry'
}
function cost(){
 const s=session
 $('quote').hidden=!s.hours
 if(!s.hours)return ''
 const stage=Math.min(s.hours*3000,24000),amount=stage+(s.kit?4500:0)
 $('quote').textContent=s.hours+' h · '+rupee(stage)+(s.kit?' + ₹4,500 kit':'')+' = '+rupee(amount)+' incl. tax'
 return rupee(amount)
}
function answer(input){
 const s=session
 let q=input.toLowerCase().trim().replace(/[?!,]/g,'').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g,x=>String('zero one two three four five six seven eight nine ten eleven twelve'.split(' ').indexOf(x)))
 $('question').value=''
 if(!q)return
 if(/@|\d{6}|https?:/.test(q)){message('Please leave out contact details and links. A sample shoot is enough.');return}
 message(input,true)
 let result='',buttons=prompts
 const hours=q.match(/(\d+)\s*(hours?|hrs?|h)\b/),num=q.match(/(\d+)\s*(people|guests|models|crew|persons|attendees|pax)|(?:team of|crew of|group of) (\d+)/)
 const wishes=/book|reserv|availability|available|schedule|hold a|tomorrow|next week|saturday|monday|tuesday|wednesday|thursday|friday|dates?|today/.test(q)
 const human=/human|producer|staff|agent|representative|speak to|contact|person please|real person|someone/.test(q)
 const kit=/\b(lights?|lighting|kit|equipment|softboxes|softbox)\b/.test(q)
 const removeKit=/stage only|without|remove|no kit|no lights|no lighting|drop the kit/.test(q)
 const addKit=kit&&/\b(add|with|include|need|yes|plus|including)\b/.test(q)&&!removeKit
 const prev=s.mode;s.mode=''
 if(prev==='permission'&&/^(yes|queue request|confirm|ok|go ahead)$/.test(q)){
  message('Local request prepared for a producer. '+summary()+'. No booking was made and no message left this browser.')
  options(['New enquiry']);$('send').hidden=true;$('quick').firstElementChild.focus();return
 }
 if(q==='new enquiry'){reset();$('question').focus();return}
 if(prev==='permission'&&/^(cancel|no|keep chatting)$/.test(q))result='Request discarded. You can keep planning.'
 else if(/cancel|reschedule|date change/.test(q))result='One change is included with 72 hours’ notice. For later changes a producer reviews the request.'
 else if(/where|location|address|parking|load.in|access/.test(q))result='Stage A is in Andheri East, Mumbai. There’s a ground-level loading bay for one vehicle. This fictional location has no live directions.'
 else if(/camera|operator/.test(q))result='Cameras and operators are not included. Bring your own or ask a producer to review the brief.'
 else if(/sound|audio|dialogue|noise|quiet/.test(q))result='Stage A isn’t soundproof. Arrange a sound check before recording dialogue.'
 else if(/dimensions|how big|ceiling|height|size|backdrop|cove|cyclorama|floor|window/.test(q))result='The floor is 18 × 12 m with a 6 m grid, an 8 × 6 m white cove, west windows and blackout curtains.'
 else if(/open|sunday|closing|timings|working hours|what are your hours|weekend|when can/.test(q)&&!hours)result='Monday to Saturday, 8 am–8 pm. We’re closed on Sundays. Include setup and strike within your hire.'
 else if(/(\d+\.\d+|[-−]\d+)\s*(h|people)|half an hour/.test(q))result='For the demo use whole hours between 2 and 10, and whole crew numbers between 1 and 20.'
 else{
  const follow=/^\d+$/.test(q)||/^(?:and|what about|how about|make it|change to|for) (\d+)$/.test(q)
  let duration=hours?+hours[1]:/full day|day rate/.test(q)?10:follow&&(prev==='duration'||s.hours>0)?+q.match(/\d+/)[0]:null
  const people=num?+(num[1]||num[3]):null
  if(people!==null&&(people<1||people>20)){
   s.people=0;s.hours=0;cost();result='Stage A holds 20 people in total, including crew and talent. A producer can discuss a split call.';buttons=['Talk to a producer','Rates']
  }else if(duration!==null&&(duration<2||duration>10)){
   s.hours=0;cost();result='Stage A takes 2–10 whole hours per booking. Try a different duration.';s.mode='duration';buttons=['4 hours','Full day','Human help']
  }else{
   if(people!==null)s.people=people
   if(duration!==null)s.hours=duration
   if(removeKit)s.kit=false
   else if(addKit)s.kit=true
   if(/fashion|portrait|product|video|still life/.test(q))s.topic=q.match(/fashion|portrait|product|video|still life/)[0]+' shoot'
   const estimate=cost()
   if(human||wishes){
    s.mode='permission'
    result='I can’t check a live calendar. Queue this sample brief for a producer? '+summary()+'. Only these details go into the local request.'
    buttons=['Queue request','Keep chatting']
   }else if(/crew limit|capacity|how many/.test(q))result='Up to 20 people total, including talent and crew. There’s a separate makeup room.'
   else if(kit&&!addKit&&!removeKit&&duration===null){
    result='The ₹4,500 kit includes two LED heads, stands, two softboxes and flags. Cameras and operators are separate.';buttons=['Add kit','Stage only','Human help']
   }else if(duration!==null||people!==null||kit||/quote|price|cost|rate|how much|stage only|pricing|estimate|shoot|hire|budget|what about/.test(q)){
    s.mode='duration'
    result=(s.people?(s.people===1?'One person fits. ':'A group of '+s.people+' fits. '):'')+(estimate?'For '+s.hours+' hours '+(s.kit?'with lighting':'on the stage alone')+', the total is '+estimate+'. '+(s.hours>=8?'The ₹24,000 stage cap applies.':'Setup time is included in those hours.'):(s.kit?'Lighting added at ₹4,500 per shoot. ':'')+'Stage A is ₹3,000 per hour, capped at ₹24,000. How many hours do you need, from 2 to 10?')
    buttons=estimate?[s.kit?'Remove kit':'Add lighting','Check dates','Human help']:['4 hours','Full day','Human help']
   }else if(/^(hi|hello|hey|thanks|thank you)\b/.test(q))result='How can I help with your shoot?'
   else{result='I only have the stage guide and rate sheet. For anything outside those, a producer can help.';buttons=['Talk to a producer','Rates']}
  }
 }
 message(result);options(buttons);$('question').focus({preventScroll:true})
}
function lock(){
 const small=phone.matches&&!$('chat').hidden
 $('chat').setAttribute('role',small?'dialog':'complementary')
 if(small)$('chat').setAttribute('aria-modal','true')
 else $('chat').removeAttribute('aria-modal')
 all('body>nav,header,main>section,footer').forEach(x=>x.inert=small)
}
function openChat(btn){
 opener=btn;$('chat').hidden=false;$('launch').hidden=true;$('launch').setAttribute('aria-expanded','true');lock()
 if(btn.dataset.q){if($('send').hidden)reset();answer(btn.dataset.q)}
 if(phone.matches||$('send').hidden)$('close').focus({preventScroll:true})
 else $('question').focus({preventScroll:true})
 $('log').scrollTop=$('log').scrollHeight
}
$('launch').onclick=()=>openChat($('launch'))
all('[data-q]').forEach(b=>b.onclick=()=>openChat(b))
$('close').onclick=()=>{$('chat').hidden=true;$('launch').hidden=false;$('launch').setAttribute('aria-expanded','false');lock();opener.focus()}
$('reset').onclick=()=>{reset();$('question').focus()}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('chat').hidden)$('close').click()})
$('send').onsubmit=e=>{e.preventDefault();answer($('question').value)}
phone.onchange=lock
reset();ready()
$('chat').addEventListener('keydown',e=>{
 if(!phone.matches||e.key!=='Tab')return
 const list=all('#chat button,#chat input,#log').filter(el=>el.getClientRects().length)
 const target=e.shiftKey?list[0]:list.at(-1)
 if(document.activeElement===target){e.preventDefault();(e.shiftKey?list.at(-1):list[0]).focus()}
})
