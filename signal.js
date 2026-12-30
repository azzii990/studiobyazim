(() => {
 'use strict';
 const module=document.querySelector('#signal-module'),field=document.querySelector('#signal-field'),canvas=document.querySelector('#signal-canvas'),poster=document.querySelector('#signal-poster'),controls=document.querySelector('#signal-controls'),pause=document.querySelector('#signal-pause');
 if(!module||!canvas||!field||!controls)return;
 const posters=['signal-poster.webp','signal-web.webp','signal-apps.webp','signal-automation.webp'];
 const label=document.querySelector('#signal-label'),name=document.querySelector('#signal-name'),description=document.querySelector('#signal-description'),link=document.querySelector('#signal-link'),status=document.querySelector('#renderer-status');
 const records=[
 {label:'STUDIO / IDENTITY',name:'From idea to interface.',description:'Our signature mark becomes three practical capabilities. Select one to explore.',href:'#services',cta:'Explore services'},
 {label:'WEB / EXPERIENCE',name:'A website with a purpose.',description:'The browser frame opens into structure, story and a path to enquiry.',href:'services/websites/',cta:'Explore websites'},
 {label:'APPS / SYSTEMS',name:'The day, simplified.',description:'A compact interface for bookings, memberships, records and tasks.',href:'services/apps/',cta:'Explore apps'},
 {label:'AUTOMATION / CONNECTIONS',name:'Work that flows.',description:'Connect a request to the right action, with staff review where it matters.',href:'services/automation/',cta:'Explore automation'}];
 const selectors=[...controls.querySelectorAll('[data-signal]')];controls.hidden=false;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer: coarse)');
 let selected=0,paused=reduce.matches,visible=true,frame=0,last=0,elapsed=0,progress=1,transitionStart=0,targetX=0,targetY=0,currentX=0,currentY=0,renderer=null,draw=null,updateGeometry=null;
 function updateText(index){selected=index;const x=records[index];selectors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));label.textContent=x.label;name.textContent=x.name;description.textContent=x.description;link.href=x.href;link.firstChild.textContent=x.cta+' ';module.dataset.signal=String(index);if(!renderer||renderer==='poster')poster.src=posters[index];}
 function select(index){if(index<0||index>=records.length||index===selected)return;updateText(index);if(updateGeometry){updateGeometry(index);transitionStart=elapsed;progress=paused?1:0;if(paused)renderNow();else start();}}
 selectors.forEach((b,i)=>b.addEventListener('click',()=>select(i)));controls.addEventListener('keydown',e=>{const i=selectors.indexOf(document.activeElement);if(i<0)return;let n;if(e.key==='ArrowRight')n=(i+1)%4;else if(e.key==='ArrowLeft')n=(i+3)%4;else if(e.key==='Home')n=0;else if(e.key==='End')n=3;else return;e.preventDefault();select(n);selectors[n].focus();});
 let seed=182719; const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const randomBetween=(a,b)=>a+(b-a)*random();
 const lowPower=!!navigator.connection?.saveData||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4;const count=lowPower?7600:coarse.matches?10500:19500;const pixelCap=lowPower?1.1:coarse.matches?1.35:1.55;
 const mask=Uint8Array.from(atob(window.STUDIO_SIGNAL_MARK||''),s=>s.charCodeAt(0));
 // Point samples are real 3D positions, normalised to the studio mark; shape diagrams are independently constructed.
 const buffers=new Array(4);
 function line(a,b,t,jitter=.026){return a.map((x,k)=>x+(b[k]-x)*t+(random()-.5)*jitter)}
 function rect(w,h,z,cx=0,cy=0){let a=[cx-w/2,cy-h/2,z],b=[cx+w/2,cy-h/2,z],c=[cx+w/2,cy+h/2,z],d=[cx-w/2,cy+h/2,z];return [[a,b],[b,c],[c,d],[d,a]];}
 function pickLine(lines){const i=Math.floor(random()*lines.length);return line(lines[i][0],lines[i][1],random(),.07)}
 const web=[]; for(const z of [-.40,0,.35]){const cy=z*.20,cx=z*.15;web.push(...rect(3.0,2.02,z,cx,cy));web.push([[cx-1.5,cy+.74,z],[cx+1.5,cy+.74,z]]);for(const off of [-.10,.18,.45])web.push([[cx-1.14,cy+off,z],[cx+.48,cy+off,z]]);web.push(...rect(.73,.78,z,cx+.85,cy-.09));}
 const app=[...rect(1.45,3.0,.18),...rect(1.45,3.0,-.18),[[-.42,1.26,.18],[.42,1.26,.18]],[[-.43,-1.26,.18],[.43,-1.26,.18]]]; for(const y of [.73,.20,-.34,-.89]){app.push(...rect(1.06,.31,.27,0,y));app.push([[-.43,y,.27],[-.05,y,.27]]);}
 const networkNodes=[[-1.35,.18,-.10],[0,.95,.2],[1.35,.18,-.10],[0,-1.0,.40]];
 const netLines=[[networkNodes[0],networkNodes[1]],[networkNodes[1],networkNodes[2]],[networkNodes[0],networkNodes[3]],[networkNodes[3],networkNodes[2]],[networkNodes[1],networkNodes[3]]];
 function sphere(c,r){const a=random()*Math.PI*2,cos=randomBetween(-1,1),sin=Math.sqrt(1-cos*cos);return[c[0]+r*sin*Math.cos(a),c[1]+r*sin*Math.sin(a),c[2]+r*cos]}
 function geometry(shape){
  if(buffers[shape])return buffers[shape];
  const a=new Float32Array(count*4);
  for(let i=0;i<count;i++){
   let xyz,heat;
   if(shape===0){const j=Math.floor(random()*mask.length/3)*3;const mx=mask[j],my=mask[j+1];xyz=[(mx-90)/42+(random()-.5)*.04,(90-my)/42+(random()-.5)*.04,randomBetween(-.28,.28)];heat=mask[j+2]===1?1:randomBetween(.02,.35)}
   else if(shape===1){xyz=pickLine(web);heat=random()>.65?1:.20}
   else if(shape===2){xyz=pickLine(app);heat=random()>.58?1:.15}
   else {xyz=random()<.64?sphere(networkNodes[Math.floor(random()*networkNodes.length)],randomBetween(.30,.38)):pickLine(netLines);heat=random()>.38?1:.2}
   a.set([xyz[0],xyz[1],xyz[2],heat],i*4);
  } buffers[shape]=a;return a;
 }
 let seeds=null;
 let gl=null;
 function setup(){
   const initial=geometry(selected);seeds=new Float32Array(count);for(let i=0;i<count;i++)seeds[i]=random();
   gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'low-power'})||canvas.getContext('experimental-webgl');if(!gl)throw Error('no graphics context');
   const vertex=`attribute vec4 aFrom,aTo;attribute float aSeed;uniform float uMix,uTime,uX,uY,uAspect,uScale,uDpr;varying float vDepth,vHeat,vSeed;
   void main(){float m=uMix*uMix*(3.-2.*uMix);vec4 pos=mix(aFrom,aTo,m);vec3 p=pos.xyz;float flourish=sin(3.14159265*m);p+=vec3(sin(aSeed*117.0),cos(aSeed*91.0),sin(aSeed*77.0))*flourish*.40;float ax=uX+sin(uTime*.37)*.12;float ay=uY+.09+sin(uTime*.25)*.15; p=vec3(p.x,p.y*cos(ax)-p.z*sin(ax),p.y*sin(ax)+p.z*cos(ax));p=vec3(p.x*cos(ay)+p.z*sin(ay),p.y,-p.x*sin(ay)+p.z*cos(ay));float pr=5.8/(5.8-p.z);gl_Position=vec4(p.x*pr*uScale/uAspect,p.y*pr*uScale,0.,1.);vHeat=pos.w;vSeed=aSeed;vDepth=clamp(.6+p.z*.46,0.,1.);gl_PointSize=clamp((1.50+aSeed*1.9)*pr*uDpr,1.0,5.0*uDpr);}`;
   const fragment=`precision mediump float;varying float vDepth,vHeat,vSeed;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;float soft=pow(max(0.,1.-d*2.),1.05);vec3 c=mix(vec3(.91,.94,.83),vec3(.22,1.,.79),clamp(vHeat,0.,1.));float alpha=soft*(.3+vDepth*.72)*(.75+vSeed*.25);gl_FragColor=vec4(c*alpha,alpha);}`;
   const compile=(type,source)=>{const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
   const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
   const attrs=new Map(); const bind=(n,data,size,usage)=>{const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data,usage);const attr=gl.getAttribLocation(program,n);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,size,gl.FLOAT,false,0,0);attrs.set(n,buffer)};bind('aFrom',initial,4,gl.DYNAMIC_DRAW);bind('aTo',initial,4,gl.DYNAMIC_DRAW);bind('aSeed',seeds,1,gl.STATIC_DRAW);
   const un={};for(const k of ['uMix','uTime','uX','uY','uAspect','uScale','uDpr'])un[k]=gl.getUniformLocation(program,k);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
   let from=initial,to=initial,source=new Float32Array(count*4);
   updateGeometry=(index)=>{const m=progress*progress*(3.-2.*progress);for(let i=0;i<source.length;i++)source[i]=from[i]+(to[i]-from[i])*m;from=new Float32Array(source);to=geometry(index);gl.bindBuffer(gl.ARRAY_BUFFER,attrs.get('aFrom'));gl.bufferData(gl.ARRAY_BUFFER,from,gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,attrs.get('aTo'));gl.bufferData(gl.ARRAY_BUFFER,to,gl.DYNAMIC_DRAW);};
   draw=(p,t,x,y,dpr)=>{gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);let aspect=canvas.width/canvas.height;gl.uniform1f(un.uMix,p);gl.uniform1f(un.uTime,t);gl.uniform1f(un.uX,x);gl.uniform1f(un.uY,y);gl.uniform1f(un.uAspect,aspect);gl.uniform1f(un.uScale,.56*Math.min(1,aspect/.95));gl.uniform1f(un.uDpr,dpr);gl.drawArrays(gl.POINTS,0,count);};
   renderer='webgl';module.dataset.renderer='webgl';canvas.hidden=false;poster.hidden=true;pause.hidden=false;status.textContent='LIVE 3D / WEBGL';
 }
 function fallback(){renderer='poster';draw=null;updateGeometry=null;stop();canvas.hidden=true;poster.hidden=false;pause.hidden=true;module.dataset.renderer='poster';status.textContent='STATIC STUDY';poster.src=posters[selected];document.querySelector('#signal-instruction').textContent='Select a capability to learn more.';}
 function dpr(){return Math.min(devicePixelRatio||1,pixelCap)}
 function resize(){if(!draw)return;let r=field.getBoundingClientRect(),ratio=dpr();canvas.width=Math.max(1,Math.round(r.width*ratio));canvas.height=Math.max(1,Math.round(r.height*ratio));renderNow();}
 function renderNow(){if(!draw)return;draw(progress,elapsed,currentX,currentY,dpr())}
 function tick(now){frame=0;if(!draw||paused||!visible||document.hidden)return;if(lowPower&&last&&now-last<30){frame=requestAnimationFrame(tick);return;}let delta=last?Math.min((now-last)/1000,.06):0;last=now;elapsed+=delta;progress=Math.min(1,(elapsed-transitionStart)/.85);let smoothing=1-Math.exp(-delta*7);currentX+=(targetX-currentX)*smoothing;currentY+=(targetY-currentY)*smoothing;renderNow();frame=requestAnimationFrame(tick)}
 function start(){if(draw&&!frame&&!paused&&visible&&!document.hidden){last=0;frame=requestAnimationFrame(tick)}}
 function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
 function updatePause(){pause.textContent=paused?'Play motion':'Pause motion';pause.setAttribute('aria-pressed',String(paused))}
 pause.addEventListener('click',()=>{paused=!paused;updatePause();if(paused){progress=1;stop();renderNow()}else{transitionStart=elapsed-.85;start()}});
 reduce.addEventListener?.('change',e=>{paused=e.matches;updatePause();if(paused){progress=1;stop();renderNow()}else{transitionStart=elapsed-.85;start()}});
 field.addEventListener('pointermove',e=>{if(paused||e.pointerType==='touch')return;const r=field.getBoundingClientRect();targetY=((e.clientX-r.left)/r.width-.5)*.76;targetX=((e.clientY-r.top)/r.height-.5)*-.6},{passive:true});field.addEventListener('pointerleave',()=>{targetX=targetY=0});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});document.addEventListener('visibilitychange',()=>{document.hidden?stop():start()});
 if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visible?start():stop()},{threshold:.02}).observe(field);
 if('ResizeObserver'in window)new ResizeObserver(resize).observe(field);else addEventListener('resize',resize);
 updateText(0);updatePause();transitionStart=-.85;
 if(!mask.length){fallback();return}
 // The poster and all project links are usable before the graphic initializes.
 function initialize(){if(renderer)return;try{setup();resize();start();}catch(error){console.warn('Static studio signal:',error.message);fallback();}}
 requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{if('requestIdleCallback' in window)requestIdleCallback(initialize,{timeout:1100});else initialize();},220)));
})();
