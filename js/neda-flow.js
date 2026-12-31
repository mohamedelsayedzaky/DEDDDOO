(() => {
  const home=document.querySelector('#home');
  const birthday=document.querySelector('#birthdayScreen');
  const galaxy=document.querySelector('#galaxyScreen');
  const galaxyFrame=document.querySelector('#galaxyFrame');
  const galaxyButton=document.querySelector('#nedaToGalaxy');
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const screens={home,birthday,galaxy};
  let activeScreen='home',transitioning=false,galaxyStarted=false;

  function notifyScreen(target){
    if(target==='birthday'){
      window.dispatchEvent(new Event('neda:birthday-active'));
      if(window.stopBirthdayTubes)window.stopBirthdayTubes();
    }
    else if(window.stopNedaCelebration)window.stopNedaCelebration();
  }
  function setVisible(target){
    Object.entries(screens).forEach(([name,section])=>{
      if(!section)return;
      const active=name===target;
      section.hidden=!active;
      section.classList.remove('is-entering','is-leaving','neda-home-leaving');
      section.classList.toggle('is-active',active);
      section.setAttribute('aria-hidden',String(!active));
      section.inert=!active;
    });
    activeScreen=target;notifyScreen(target);
  }
  function transitionTo(target){
    if(transitioning||target===activeScreen)return;
    transitioning=true;
    const outgoing=screens[activeScreen],incoming=screens[target];
    if(!incoming){transitioning=false;return}
    incoming.hidden=false;incoming.inert=false;incoming.setAttribute('aria-hidden','false');
    incoming.classList.remove('is-leaving','is-active');
    incoming.classList.add('is-entering');
    if(outgoing){
      outgoing.inert=true;outgoing.setAttribute('aria-hidden','true');
      if(outgoing===home)outgoing.classList.add('neda-home-leaving');
      else outgoing.classList.add('is-leaving');
    }
    if(reduceMotion){
      setVisible(target);transitioning=false;return;
    }
    requestAnimationFrame(()=>{
      incoming.classList.remove('is-entering');
      incoming.classList.add('is-active');
      if(outgoing)outgoing.classList.remove('is-active');
      activeScreen=target;notifyScreen(target);
    });
    setTimeout(()=>{
      if(outgoing){
        outgoing.hidden=true;
        outgoing.classList.remove('is-active','is-leaving','neda-home-leaving');
      }
      incoming.hidden=false;incoming.inert=false;
      incoming.classList.remove('is-entering','is-leaving');
      incoming.classList.add('is-active');
      incoming.setAttribute('aria-hidden','false');
      transitioning=false;
    },820);
  }
  window.addEventListener('neda:show-birthday',()=>transitionTo('birthday'));
  galaxyButton?.addEventListener('click',()=>{
    if(!galaxyStarted){galaxyStarted=true;galaxyFrame.src='galaxy.html?v=full-6'}
    transitionTo('galaxy');
  });
  if(location.hash==='#birthday'){
    setVisible('birthday');
    history.replaceState(null,'',location.pathname+location.search);
  }else{
    home?.setAttribute('aria-hidden','false');
    if(home)home.inert=false;
    if(birthday){birthday.hidden=true;birthday.setAttribute('aria-hidden','true');birthday.inert=true}
    if(galaxy){galaxy.hidden=true;galaxy.setAttribute('aria-hidden','true');galaxy.inert=true}
  }
})();
