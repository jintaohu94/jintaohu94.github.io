'use strict';
(() => {
  function enableNeuralFigure(figure) {
    const svg=figure.querySelector('.signals');
    const zones=figure.querySelector('.neural-zones');
    const [cell,mesh,wave]=zones.querySelectorAll('button');
    const cue=figure.querySelector('.neural-cue');
    const label=cue.querySelector('span');
    const hint=label.textContent;
    const status=figure.querySelector('.neural-status');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const clamp=n=>Math.max(0,Math.min(n,1));
    const create=(tag,style,attrs)=>{
      const node=document.createElementNS(svg.namespaceURI,tag);
      node.setAttribute('class',style);
      for(const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
      svg.append(node);
      return node;
    };

    // The timing and gestures stay the same. Points follow the new 2172 × 724 ink drawing.
    const paths=[
      [0,360,'M228 224 Q260 279 221 339 Q187 408 194 457 T214 549'],
      [0,360,'M46 526 Q87 536 132 530 Q159 535 214 549'],
      [60,300,'M61 650 Q93 601 145 572 Q167 555 214 549'],
      [320,650,'M214 549 Q257 562 302 596 C375 643 420 646 513 635 S646 690 793 649 Q870 629 909 604 Q958 571 1000 519'],
      [920,680,'M1000 519 Q1097 485 1182 448 L1288 427 1376 377'],
      [970,650,'M1000 519 Q1143 403 1274 345 L1319 268 1376 377'],
      [1460,570,'M1376 377 L1274 345 1224 240 1274 176 1309 143 1374 219 1319 268 1376 377'],
      [1490,640,'M1376 377 L1409 293 1451 350 1483 390 Q1524 406 1568 376'],
      [1560,600,'M1376 377 L1367 466 1442 414 1483 390'],
      [1600,480,'M1376 377 L1451 350 1442 414 1376 377 1288 427 1367 466']
    ].map(([start,duration,d],i)=>({
      start,duration,
      spark:create('circle','crest',{r:i===3 || i===4?18:12,opacity:0}),
      line:create('path',i===3 || i===4?'impulse':'branch',
        {d,pathLength:1,'stroke-dasharray':'1 1','stroke-dashoffset':1,opacity:0})
    }));
    const curve=create('path','oscillation',{});
    const tip=create('circle','crest',{r:14,opacity:0});
    let frame,timeout,lit,harmonic=2;

    function highlight(zone,caption){
      if(lit!==zone){
        lit?.removeAttribute('data-lit');
        lit=zone;
        lit?.setAttribute('data-lit','');
      }
      if(label.textContent!==caption) label.textContent=caption;
    }

    // Plot two periods of the displayed function. A full phase shift brings
    // the moving curve back to the origin, ready for the next adjustment.
    function plot(progress,phase){
      const count=160;
      let path='',x,y;
      for(let i=0;i<=Math.round(count*progress);i++){
        const t=i/count,angle=4*Math.PI*t-phase;
        x=1494+666*t;
        y=384-57*(Math.sin(angle)+.5*Math.sin(harmonic*angle));
        path+=(i?'L':'M')+x+' '+y.toFixed(1);
      }
      curve.setAttribute('d',path);
      tip.setAttribute('cx',x);
      tip.setAttribute('cy',y);
      tip.setAttribute('opacity',progress<1?1:0);
    }

    function reset(){
      cancelAnimationFrame(frame);
      clearTimeout(timeout);
      svg.style.opacity=0;
      highlight(null,hint);
      status.textContent='';
    }
    function play(zone,number=harmonic,instant=false){
      reset();
      harmonic=number;
      const offset=zone===cell?0:zone===mesh?1460:2050;
      const formula='sin x + ½ sin('+harmonic+'x)';
      const result=formula+'  ·  拖动调频';
      status.textContent=(zone===cell?'神经信号沿轴突经过网络，形成波形。':zone===mesh?'信号在网络中扩散。':'')+
        '叠加波形为 '+formula+'。';
      const begin=performance.now();
      function draw(now){
        const still=instant || motion.matches;
        const time=still?4500:Math.max(0,now-begin)+offset;
        for(const path of paths){
          const {start,duration,line,spark}=path;
          const p=clamp((time-start)/duration);
          const visible=start>=offset && p>0;
          line.setAttribute('opacity',visible?1-.48*clamp((time-start-duration)/580):0);
          if(visible) line.setAttribute('stroke-dashoffset',1-p);
          spark.setAttribute('opacity',visible && p<1?1:0);
          if(visible && p<1){
            path.length ??= line.getTotalLength();
            const point=line.getPointAtLength(p*path.length);
            spark.setAttribute('cx',point.x);
            spark.setAttribute('cy',point.y);
          }
        }
        if(time<2050) {
          curve.setAttribute('d','');
          tip.setAttribute('opacity',0);
          if(time<940) highlight(cell,'神经元放电，信号沿轴突传递');
          else highlight(mesh,'信号沿着不同的连接扩散');
        } else {
          highlight(still?zone:wave,result);
          const elapsed=time-2050;
          plot(clamp(elapsed/930),2*Math.PI*(1-(1-clamp(elapsed/2450))**2));
        }
        if(time<4500) frame=requestAnimationFrame(draw);
        else timeout=setTimeout(reset,5500);
      }
      draw(begin);
      svg.style.opacity=1;
    }

    cell.addEventListener('click',()=>play(cell));
    mesh.addEventListener('click',()=>play(mesh));
    cue.addEventListener('click',()=>play(cell));
    const step=delta=>play(wave,2+(harmonic-2+delta+5)%5);
    wave.addEventListener('keydown',e=>{
      if(e.key!=='ArrowLeft' && e.key!=='ArrowRight') return;
      e.preventDefault();
      step(e.key==='ArrowRight'?1:-1);
    });
    // Keep vertical page scrolling available when touching the waveform.
    let pointer,origin,dragged=false;
    wave.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0) return;
      pointer=e.pointerId;
      origin=e.clientX;
      dragged=false;
      wave.setPointerCapture(pointer);
    });
    wave.addEventListener('pointermove',e=>{
      if(pointer!==e.pointerId || (!dragged && Math.abs(e.clientX-origin)<5)) return;
      const {left,width}=wave.getBoundingClientRect();
      const n=2+Math.round(4*clamp((e.clientX-left)/width));
      if(!dragged || n!==harmonic || !lit) play(wave,n,true);
      dragged=true;
    });
    wave.addEventListener('lostpointercapture',()=>{pointer=undefined;});
    wave.addEventListener('click',e=>{
      if(!dragged || !e.detail) step(1);
      dragged=false;
    });
    document.querySelector('[data-layout-choice="sunset"]')?.addEventListener('click',reset);
    document.addEventListener('visibilitychange',()=>{ if(document.hidden) reset(); });
    window.addEventListener('pagehide',reset);
    zones.hidden=cue.hidden=false;
  }
  const figure=document.querySelector('.neural');
  if(figure) enableNeuralFigure(figure);

  const feedback=document.querySelector('.playback-feedback');
  const tracks=Array.from(document.querySelectorAll('.track'));
  const time=t=> Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
  // The boat uses the same player as the selected voice note.
  const boat=document.querySelector('.boat-play');
  const progress=boat.querySelector('.boat-progress');
  let active;
  function syncBoat(){
    const player=active || tracks[0].querySelector('audio');
    const playing=!player.paused && !player.ended;
    const track=player.closest('.track');
    const action=playing?'暂停':player.currentTime>0?'继续播放':'播放';
    boat.classList.toggle('playing',playing);
    const title=action+'《'+track.dataset.track+'》';
    if(boat.title!==title){
      boat.title=title;
      boat.setAttribute('aria-label',title);
    }
    const total=player.duration || Number(track.querySelector('input').max);
    progress.style.strokeDashoffset=1-Math.min(player.currentTime/total,1);
  }
  if(tracks.length){
    syncBoat();
    boat.hidden=false;
    boat.addEventListener('click',()=>{
      const selected=active?.closest('.track') || tracks[0];
      selected.querySelector('.audio-start').click();
    });
  }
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
      if(active===player) syncBoat();
      seek.value=elapsed;
      seek.setAttribute('aria-valuetext',time(elapsed)+' / '+time(Math.round(duration())));
      readout.textContent=time(player.paused && elapsed<1?Math.round(duration()):elapsed);
      bars.forEach((bar,i)=>bar.classList.toggle('heard',i/bars.length < elapsed/duration()));
    };
    const state=playing=>{
      if(active===player) syncBoat();
      track.classList.toggle('playing',playing);
      play.title=playing?'暂停':'播放';
      play.setAttribute('aria-label',play.title+name);
    };
    play.addEventListener('click',async()=>{
      feedback.textContent='';
      if(!player.paused){ player.pause(); return; }
      if(active && active!==player) active.pause();
      active=player;
      syncBoat();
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
      if(!active || active.paused) active=player;
      player.currentTime=value;
      update(value);
    });
    update(0);
  }
  window.addEventListener('pagehide',()=>active?.pause());
})();
