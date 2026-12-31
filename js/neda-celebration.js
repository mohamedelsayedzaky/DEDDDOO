(() => {
  const fireworksCanvas=document.querySelector('#celebrationCanvas');
  const birthdayWelcome=document.querySelector('#birthdayScreen');
  if(!fireworksCanvas||!birthdayWelcome||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const ctx=fireworksCanvas.getContext('2d');if(!ctx)return;
  const isSmall=innerWidth<700,rockets=[],particles=[],confetti=[],flashes=[],welcomeHero=document.querySelector('.birthday-content');
  const palettes=[
    {core:'#fff8e2',colors:['#f6d28a','#e9aa4e','#fff0bd']},
    {core:'#fff3f8',colors:['#ff83b9','#ed4f92','#ffd1e5']},
    {core:'#f2fcff',colors:['#83e9ff','#50cde8','#d0f7ff']}
  ];
  let lastLaunch=0,portraitAt=0,confettiEnd=0,lastFrame=0,tapStart=null,fireworksLoop=0,started=false;
  const resize=()=>{const dpr=Math.min(devicePixelRatio||1,isSmall?1.25:1.5);fireworksCanvas.width=innerWidth*dpr;fireworksCanvas.height=innerHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)};
  resize();addEventListener('resize',resize,{passive:true});
  const portraitObserver=new IntersectionObserver(entries=>{if(entries[0].isIntersecting&&!portraitAt){portraitAt=performance.now();birthdayWelcome.classList.add('is-portrait-moment')}},{threshold:.4});
  const portrait=document.querySelector('.portrait-wrap');
  if(portrait)portraitObserver.observe(portrait);
  const addConfetti=(x,y,color,falling=false)=>confetti.push({x,y,vx:(Math.random()-.5)*2.8,vy:falling?1.7+Math.random()*2.8:-2+Math.random()*4,rot:Math.random()*6,spin:(Math.random()-.5)*.2,life:1,color,w:2+Math.random()*3,h:8+Math.random()*9});
  const explode=(x,y,boost=false,paletteIndex=Math.floor(Math.random()*palettes.length))=>{
    const palette=palettes[paletteIndex],count=boost?(isSmall?70:108):(isSmall?54:82),phase=Math.random()*.18;
    flashes.push({x,y,life:1});
    for(let i=0;i<count;i++){
      const angle=(i/count)*Math.PI*2+phase+(Math.random()-.5)*.025;
      const speed=1.45+Math.random()*(boost?4.15:3.55);
      const color=i%7===0?palette.core:palette.colors[Math.floor(Math.random()*palette.colors.length)];
      particles.push({x,y,px:x,py:y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed,life:.78+Math.random()*.28,decay:.007+Math.random()*.0038,gravity:.018+Math.random()*.018,drag:.985,size:.8+Math.random()*1.8,color,twinkle:i%8===0});
      if(boost&&i%17===0)addConfetti(x,y,palette.colors[i%palette.colors.length]);
    }
    const cap=isSmall?560:920;if(particles.length>cap)particles.splice(0,particles.length-cap);
  };
  birthdayWelcome.addEventListener('pointerdown',event=>{if(event.isPrimary)tapStart={id:event.pointerId,x:event.clientX,y:event.clientY}},{passive:true});
  birthdayWelcome.addEventListener('pointerup',event=>{
    if(!tapStart||event.pointerId!==tapStart.id)return;
    const tap=tapStart;tapStart=null;
    if(Math.hypot(event.clientX-tap.x,event.clientY-tap.y)>12)return;
    const x=Math.max(12,Math.min(innerWidth-12,event.clientX));
    const y=Math.max(12,Math.min(innerHeight-12,event.clientY));
    explode(x,y,true);
  },{passive:true});
  birthdayWelcome.addEventListener('pointercancel',()=>{tapStart=null},{passive:true});
  const frame=now=>{
    if(!birthdayWelcome.classList.contains('is-active')){ctx.clearRect(0,0,innerWidth,innerHeight);portraitObserver.disconnect();fireworksLoop=0;return}
    const w=innerWidth,h=innerHeight,dt=lastFrame?Math.min(2,(now-lastFrame)/16.667):1;lastFrame=now;
    const portraitSeen=portraitAt>0,age=portraitSeen?now-portraitAt:0,boost=portraitSeen&&age<5200,stream=portraitSeen&&age>300&&welcomeHero&&welcomeHero.getBoundingClientRect().top>=-2;
    ctx.clearRect(0,0,w,h);
    const interval=boost?(isSmall?310:220):(isSmall?650:560);
    if(now-lastLaunch>interval&&rockets.length<(boost?(isSmall?8:12):(isSmall?6:9))){
      lastLaunch=now;
      const paletteIndex=Math.floor(Math.random()*palettes.length),palette=palettes[paletteIndex];
      rockets.push({x:w*(.08+Math.random()*.84),y:h+14,vx:(Math.random()-.5)*.9,vy:(-6.2-Math.random()*2.6)*(boost?1.06:1),target:h*(.1+Math.random()*.36),paletteIndex,color:palette.colors[Math.floor(Math.random()*palette.colors.length)],trail:[]});
    }
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=rockets.length-1;i>=0;i--){
      const r=rockets[i];r.x+=r.vx*dt;r.y+=r.vy*dt;r.vy+=.022*dt;
      r.trail.unshift({x:r.x,y:r.y});if(r.trail.length>9)r.trail.pop();
      for(let j=1;j<r.trail.length;j++){
        ctx.globalAlpha=.58*(1-j/r.trail.length);ctx.strokeStyle=r.color;ctx.lineWidth=Math.max(.7,2.2-j*.17);ctx.beginPath();ctx.moveTo(r.trail[j-1].x,r.trail[j-1].y);ctx.lineTo(r.trail[j].x,r.trail[j].y);ctx.stroke();
      }
      ctx.globalAlpha=.9;ctx.fillStyle='#fff9e9';ctx.beginPath();ctx.arc(r.x,r.y,1.7,0,Math.PI*2);ctx.fill();
      if(r.y<=r.target||r.vy>=0){explode(r.x,r.y,boost,r.paletteIndex);rockets.splice(i,1)}
    }
    for(let i=flashes.length-1;i>=0;i--){
      const f=flashes[i],radius=18+(1-f.life)*78,glow=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,radius);
      glow.addColorStop(0,'rgba(255,252,238,'+(f.life*.72)+')');glow.addColorStop(.18,'rgba(255,216,150,'+(f.life*.34)+')');glow.addColorStop(1,'rgba(255,216,150,0)');
      ctx.globalAlpha=f.life;ctx.fillStyle=glow;ctx.fillRect(f.x-radius,f.y-radius,radius*2,radius*2);f.life-=.09*dt;if(f.life<=0)flashes.splice(i,1);
    }
    for(let i=particles.length-1;i>=0;i--){
      const p=particles[i];p.px=p.x;p.py=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=p.gravity*dt;p.vx*=Math.pow(p.drag,dt);p.life-=p.decay*dt;
      ctx.globalAlpha=Math.max(0,p.life*.72);ctx.strokeStyle=p.color;ctx.lineWidth=Math.max(.45,p.size*p.life);ctx.beginPath();ctx.moveTo(p.px,p.py);ctx.lineTo(p.x,p.y);ctx.stroke();
      ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,Math.max(.45,p.size*.65),0,Math.PI*2);ctx.fill();
      if(p.twinkle&&p.life>.22){ctx.globalAlpha=p.life*.58;ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(p.x-p.size*2.1,p.y);ctx.lineTo(p.x+p.size*2.1,p.y);ctx.moveTo(p.x,p.y-p.size*2.1);ctx.lineTo(p.x,p.y+p.size*2.1);ctx.stroke()}
      if(p.life<=0)particles.splice(i,1);
    }
    ctx.restore();
    if(stream&&now>confettiEnd){confettiEnd=now+(isSmall?90:65);addConfetti(Math.random()*w,-16,['#83e9ff','#ff83b9','#f6d28a','#fff4df'][Math.floor(Math.random()*4)],true)}
    for(let i=confetti.length-1;i>=0;i--){
      const p=confetti[i];p.x+=(p.vx+Math.sin(now/550+p.rot)*.45)*dt;p.y+=p.vy*dt;p.rot+=p.spin*dt;p.life-=p.y>h+24?.04*dt:.001*dt;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h);ctx.restore();
      if(p.life<=0)confetti.splice(i,1);
    }
    ctx.globalAlpha=1;fireworksLoop=requestAnimationFrame(frame);
  };
  function start(){if(started)return;started=true;lastFrame=0;fireworksLoop=requestAnimationFrame(frame)}
  function stop(){started=false;cancelAnimationFrame(fireworksLoop);ctx.clearRect(0,0,innerWidth,innerHeight);portraitObserver.disconnect()}
  window.addEventListener('neda:birthday-active',start);
  window.addEventListener('neda:birthday-hidden',stop);
  window.startNedaCelebration=start;window.stopNedaCelebration=stop;
  addEventListener('pagehide',()=>{stop();removeEventListener('resize',resize)},{once:true});
})();
