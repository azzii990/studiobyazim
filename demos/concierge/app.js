const mobile=matchMedia('(max-width:950px)')
const catalog={Exterior:[2200,2],Interior:[3200,3],Complete:[5400,5]}
let s,side=false,settings,view='brief'
const stages={
 welcome:['Assistant','Choose a service or ask for an advisor.',['Exterior','Interior','Complete','Prices','Advisor']],
 vehicle:['Assistant','Which vehicle are you bringing?',['Sedan','SUV','Advisor']],
 time:['Assistant','Which sample arrival would suit you?',['Fri 10 am','Sat 1 pm','Change service','Advisor']],
 opt:['Awaiting consent','Allow a staff member to follow up here about this one enquiry?',['Allow follow-up','No thanks','Change service']],
 queue:['In queue','The desk has your sample brief. Switch to the staff inbox to take over.',['Stop']],
 human:['Advisor assigned','The automated replies are paused.',['Stop']],
 denied:['Closed · No follow-up','No follow-up will take place.',['New request','Prices']],
 done:['Staff replied','',['New request','Stop']]
}
function show(desk,scroll=false){
 side=desk
 $('desk').hidden=mobile.matches&&!side;$('phone').hidden=mobile.matches&&side
 $('team').setAttribute('aria-pressed',side);$('customer').setAttribute('aria-pressed',!side)
 $('thread').scrollTop=$('thread').scrollHeight
 if(scroll&&mobile.matches)$(side?'desk':'phone').scrollIntoView({block:'nearest'})
}
$('customer').onclick=()=>show(false,true)
$('team').onclick=()=>show(true,true)
mobile.onchange=()=>show(side)
function tab(v){
 view=v
 for(const id of ['brief','history','rules']){
  $(id).hidden=v!==id;$(id+'Tab').setAttribute('aria-pressed',id===v)
 }
}
for(const id of ['brief','history','rules'])$(id+'Tab').onclick=()=>tab(id)
function cost(){return s.service&&s.vehicle?rupee(catalog[s.service][0]+(s.vehicle==='SUV'?800:0)):''}
function post(text,from='Assistant',intro=false){
 const p=document.createElement('p')
 if(intro)p.innerHTML='<img src="../assets/auto-sm.webp" alt="Polishing a graphite car"><b>Detailing appointments</b>'
 const body=document.createElement('span');body.textContent=text;p.append(body)
 const tag=document.createElement('small');tag.textContent=from;p.append(tag)
 if(from==='You'){p.className='you';s.last=text}
 $('thread').append(p);$('thread').scrollTop=$('thread').scrollHeight
}
function render(){
 const state=s.phase
 $('owner').textContent=stages[state][0]
 $('team').textContent=state==='queue'||state==='human'?'Inbox · action due':'Staff inbox'
 $('last').textContent=s.last||'Service menu opened'
 const fields=[['Service',s.service||'To be selected'],['Vehicle',s.vehicle||'Awaiting details'],['Estimate',cost()||'Pending selection'],['Preferred arrival',s.slot||'No time chosen'],['Follow-up',s.permission?'This enquiry only':state==='denied'?'Declined or stopped':'Not granted'],['Routed to',s.permission?s.to:'Automated intake']]
 $('fields').innerHTML=fields.map(([k,v])=>'<div><dt>'+k+'</dt><dd>'+v+'</dd></div>').join('')
 $('initial')?.remove()
 $('fields').hidden=state==='welcome'
 if(state==='welcome')$('brief').insertAdjacentHTML('afterbegin','<div id="initial"><div class="line"><i></i><div><b>Service menu opened</b><p>Customer chat · Axial Works, Pune</p></div></div><div class="line"><i></i><div><b>Match service and vehicle</b><p>Apply the workshop rate and offer a time.</p></div></div><div class="line"><i></i><div><b>Request one-time permission</b><p>Stop the flow if the customer declines.</p></div></div><div class="line"><i></i><div><b>Assign to '+settings.to.toLowerCase()+'</b><p>Pause automated replies on takeover.</p></div></div></div>')
 const instructions={
  welcome:['Identify the request','Start in the customer chat. Choose a service or type “Complete detail for my SUV”. The brief updates with each reply.'],
  vehicle:['Match the vehicle','The package is recorded. Vehicle size determines the final estimate.'],
  time:['Check preferred arrival','The price includes tax. The assistant still needs a time preference.'],
  opt:['Permission required','The assistant will forward the selected details only after approval.'],
  denied:['Routing stopped','No advisor can reply. The customer can start a new enquiry.'],
  queue:['Ready for '+s.to.toLowerCase(),'Take ownership to pause the assistant and reply in the customer chat.'],
  human:['Reply as '+s.to.toLowerCase(),'Select a local reply. It appears only in the customer simulation.'],
  done:['Response added','The reply is visible in the customer chat. No appointment or external message was created.']
 }
 const a=instructions[state]
 $('next').innerHTML='<b>'+a[0]+'</b><p>'+a[1]+'</p>'
 if(state==='queue'){
  $('next').insertAdjacentHTML('beforeend','<button id="take" class="dark">Take conversation</button>')
  $('take').onclick=()=>{
   s.phase='human';s.events.push('Staff accepted · assistant paused');post(s.to+' took over this request.','System');render();$('reply').focus()
  }
 }
 if(state==='human'){
  $('next').insertAdjacentHTML('beforeend','<label>Reply template<select id="reply"><option>Review the request</option><option>Offer another time</option><option>Arrange an inspection</option></select></label><label>Sample response<textarea id="draft" maxlength="220" required></textarea></label><p id="invalid" role="status"></p><button id="respond" class="dark">Add reply to demo</button>')
  $('reply').onchange=()=>$('draft').value=[
   cost()?'Thanks. I’ll check the bay for your '+s.vehicle+' · '+s.service+' at '+cost()+(s.slot?' · '+s.slot:'')+'. This isn’t a confirmed appointment.':'Thanks. What would you like us to look at on the vehicle?',
   'That bay is in use. Would Monday morning work instead?',
   'Let’s check the paint condition at the studio before we quote a treatment.'
  ][$('reply').selectedIndex]
  $('reply').onchange()
  $('respond').onclick=()=>{
   const response=$('draft').value.trim()
   if(!response||/@|\d{5}|https?:/.test(response)){$('invalid').textContent='Enter a fictional reply without links or contact details.';$('draft').focus();return}
   post(response,s.to);s.phase='done';s.events.push('Staff reply placed in customer simulation')
   render();show(false,true);$('thread').focus();$('thread').scrollTop=$('thread').scrollHeight
  }
 }
 if(state==='done')$('next').insertAdjacentHTML('beforeend','<a href="'+enquiry+'">Discuss automation with StudioByAzim</a>')
 $('events').replaceChildren()
 for(const event of s.events){const li=document.createElement('li');li.textContent=event;$('events').append(li)}
 $('events').scrollTop=$('events').scrollHeight
 $('quick').replaceChildren()
 for(const text of stages[state][2]){
  const btn=document.createElement('button');btn.textContent=text;btn.onclick=()=>receive(text);$('quick').append(btn)
 }
 $('compose').hidden=['queue','human','done'].includes(state)
 show(side)
}
function start(resetSettings=false){
 if(resetSettings){settings={faq:true,to:'Service advisor'};$('faq').checked=true;$('route').selectedIndex=0;$('saved').textContent=''}
 s={to:settings.to,phase:'welcome',service:'',vehicle:'',slot:'',permission:false,events:['Customer opened the detailing menu']}
 $('thread').replaceChildren();$('compose').reset()
 post('Welcome to our Pune workshop. Exterior care starts at ₹2,200, cabin cleaning at ₹3,200 and a complete detail at ₹5,400. Which service fits your car? Use sample details only.','Assistant',true)
 tab('brief');show(false);render()
}
function receive(text){
 const q=text.trim().toLowerCase();$('text').value=''
 if(!q)return
 if(/@|\d{5}|https?:/.test(q)){post('Please leave out contact details. This is a local demonstration.');return}
 if(/new request|restart|start over/.test(q)){start();$('text').focus();return}
 post(text,'You')
 let prefix='',event=''
 const vehicle=/suv|4x4/.test(q)?'SUV':/sedan|saloon/.test(q)?'Sedan':''
 const service=/complete|full|both|interior and exterior|exterior and interior/.test(q)?'Complete':/interior|inside|cabin/.test(q)?'Interior':/exterior|outside|wash/.test(q)?'Exterior':''
 const faq=/price|pricing|cost|how much|menu|rates|open|hours|location|where|how long|timing/.test(q)
 if(/\bstop\b|unsubscribe|no thanks|decline|opt out|^no$/.test(q)){
  s.permission=false;s.phase='denied';event='Permission declined or withdrawn · routing stopped'
 }else if(s.phase==='opt'&&/^(yes|allow follow-up|allow|ok|i agree)$/.test(q)){
  s.phase='queue';s.permission=true;s.to=settings.to;event='One-request permission recorded → '+settings.to
 }else if(/change service/.test(q)){
  s.phase='welcome';s.service=s.slot='';event='Reopened service choice'
 }else if(/advisor|agent|staff|person|human|ceramic|scratch|paint|callback/.test(q)||faq&&!settings.faq){
  if(vehicle)s.vehicle=vehicle;if(service)s.service=service;s.phase='opt';event='Staff review requested → permission check';prefix='An advisor can help. '
 }else if(/where|location|open|hours|timing/.test(q)){
  prefix='Pune studio · Monday to Saturday, 9 am–6 pm. Closed Sundays. ';event='Answered from workshop hours'
 }else if(/how long/.test(q)){
  prefix='Exterior care takes 2 hours, interior 3 and complete 5. ';event='Answered from duration guide'
 }else if((service||vehicle)&&!(/friday|saturday/.test(q))){
  if(vehicle)s.vehicle=vehicle
  if(service)s.service=service
  s.slot=''
  s.phase=!s.service?'welcome':!s.vehicle?'vehicle':'time'
  if(cost())prefix=s.service+' for a '+s.vehicle+' is '+cost()+' including tax, about '+catalog[s.service][1]+' hours. '
  else if(s.service)prefix=s.service+' starts at '+rupee(catalog[s.service][0])+'. '
  event='Updated brief · '+(cost()||stages[s.phase][1])
 }else if(faq){
  prefix='Sedans: exterior ₹2,200, interior ₹3,200, complete ₹5,400. SUVs add ₹800. ';event='Answered from service menu'
 }else if(s.phase==='time'&&/^(fri(day)?( 10 ?am)?|sat(urday)?( 1 ?pm)?)$/.test(q)){
  s.slot=q.startsWith('fri')?'Fri 10 am':'Sat 1 pm';s.phase='opt'
  prefix=s.service+' · '+s.vehicle+' · '+cost()+' · '+s.slot+'. ';event='Time preference → permission check'
 }else{event='Unmatched message → guidance';prefix='Try “SUV”, “prices” or “advisor”. '}
 s.events.push(event);post(prefix+stages[s.phase][1])
 tab('brief');render()
 if(s.phase==='queue'){if(mobile.matches)$('team').focus();else $('take').focus()}
 else $('quick').firstElementChild.focus({preventScroll:true})
}
$('apply').onclick=()=>{
 settings={to:$('route').value,faq:$('faq').checked};$('saved').textContent='Rules saved for new messages.'
 s.events.push('Rules updated · '+settings.to+' · Auto FAQ '+(settings.faq?'on':'off'));render()
}
$('compose').onsubmit=e=>{e.preventDefault();receive($('text').value)}
$('reset').onclick=()=>start(true)
ready();start(true)
