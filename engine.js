"use strict";
function createGame(random=Math.random){
  const width=800,height=450,ground=390,radius=16,x=105,step=1/120;
  const s={y:ground-radius,vy:0,grounded:true,distance:0,speed:310,obstacles:[],spawnIn:.85,mode:"standard",phase:"ready",score:0};
  function reset(mode="standard"){Object.assign(s,{y:ground-radius,vy:0,grounded:true,distance:0,speed:310,obstacles:[],spawnIn:.85,mode:mode==="practice"?"practice":"standard",phase:"running",score:0});}
  function jump(){if(s.phase==="running"&&s.grounded){s.vy=-690;s.grounded=false;return true;}return false;}
  function hit(o){const dx=x-Math.max(o.x,Math.min(x,o.x+o.w));const dy=s.y-Math.max(ground-o.h,Math.min(s.y,ground));return dx*dx+dy*dy<radius*radius;}
  function tick(){if(s.phase!=="running")return;
    s.speed=Math.min(620,310+s.distance*.012);s.distance+=s.speed*step;s.score=Math.floor(s.distance/25);
    s.vy+=1700*step;s.y+=s.vy*step;if(s.y>=ground-radius){s.y=ground-radius;s.vy=0;s.grounded=true;}
    s.spawnIn-=step;if(s.spawnIn<=0){s.obstacles.push({x:width+20,w:24+random()*20,h:32+random()*35});s.spawnIn=1.15+random()*.65;}
    for(const o of s.obstacles){o.x-=s.speed*step;if(s.mode==="standard"&&hit(o)){s.phase="over";}}
    s.obstacles=s.obstacles.filter(o=>o.x+o.w>0);
  }
  return {s,width,height,ground,radius,x,step,reset,jump,tick,hit};
}
if(typeof module!=="undefined"&&module.exports)module.exports={createGame};
