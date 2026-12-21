'use strict';
(() => {
  const garden=document.querySelector('.garden');
  const answer=garden.querySelector('.garden-answer');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let dismiss;
  garden.disabled=false;
  garden.addEventListener('click',()=>{
    clearTimeout(dismiss);
    answer.textContent='小苗喝到水啦！';
    dismiss=setTimeout(()=>{ answer.textContent=''; },2400);
    if(motion.matches || garden.querySelector('i')) return;
    for(const x of [-37,-18,8,31]){
      const star=document.createElement('i');
      star.textContent='✦';
      star.setAttribute('aria-hidden','true');
      star.style.setProperty('--dx',x+'px');
      star.style.animationDelay=Math.random()*.25+'s';
      garden.append(star);
      star.addEventListener('animationend',()=>star.remove(),{once:true});
    }
  });

  const feedback=document.querySelector('.playback-feedback');
  const tracks=Array.from(document.querySelectorAll('.track'));
  const time=t=> Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  let active;
  for(const track of tracks){
    const name=track.dataset.track;
    const player=track.querySelector('audio');
    const play=track.querySelector('.audio-start');
    const seek=track.querySelector('input');
    const bars=track.querySelectorAll('.pulses i');
    const readout=track.querySelector('.timecode');
    const duration=()=> Number.isFinite(player.duration)?player.duration:Number(readout.dataset.duration);
    const update=value=>{
      const elapsed=Math.min(value,duration());
      seek.value=elapsed;
      seek.setAttribute('aria-valuetext',time(elapsed)+' / '+time(Math.round(duration())));
      readout.textContent=time(player.paused && elapsed<1?Math.round(duration()):elapsed);
      bars.forEach((bar,i)=>bar.classList.toggle('heard',i/bars.length < elapsed/duration()));
    };
    const state=playing=>{
      track.classList.toggle('playing',playing);
      play.title=playing?'暂停':'播放';
      play.setAttribute('aria-label',play.title+name);
    };
    play.addEventListener('click',async()=>{
      feedback.textContent='';
      if(!player.paused){ player.pause(); return; }
      if(active && active!==player) active.pause();
      active=player;
      try {
        await player.play();
      } catch (err) {
        if(err.name!=='AbortError') feedback.textContent='暂时无法播放，可以展开下方文字阅读。';
      }
    });
    player.addEventListener('play',()=>state(true));
    player.addEventListener('pause',()=>{ state(false); update(player.currentTime); });
    player.addEventListener('loadedmetadata',()=>{
      seek.max=duration();
      update(player.currentTime);
    });
    player.addEventListener('timeupdate',()=>update(player.currentTime));
    player.addEventListener('ended',()=>{ state(false); player.currentTime=0; update(0); });
    seek.addEventListener('input',()=>{
      const value=Number(seek.value);
      player.currentTime=value;
      update(value);
    });
    update(0);
  }
  window.addEventListener('pagehide',()=>active?.pause());
})();
