(() => {
  'use strict';
  // A light, native location indicator; does not intercept links or browser history.
  const nav=document.querySelector('#navigation');if(!nav||!document.body.classList.contains('signal-home'))return;
  const links=[...nav.querySelectorAll('a')].filter(a=>a.hash&&document.querySelector(a.hash));let frame=0;
  function update(){frame=0;let active=null;for(const anchor of links){const section=document.querySelector(anchor.hash),box=section.getBoundingClientRect();if(box.top<=innerHeight*.38&&box.bottom>innerHeight*.38)active=anchor;}for(const anchor of links){if(anchor===active)anchor.setAttribute('aria-current','location');else anchor.removeAttribute('aria-current');}}
  function schedule(){if(!frame)frame=requestAnimationFrame(update)};addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('hashchange',schedule);schedule();
})();
