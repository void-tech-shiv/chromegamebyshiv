"use strict";
const game=createGame(),s=game.s,canvas=document.getElementById("gameCanvas"),ctx=canvas.getContext("2d");
const el=id=>document.getElementById(id),overlay=el("overlay"),start=el("start"),pause=el("pause"),practice=el("practice");
let best=0,last=0,acc=0;
try{best=Math.max(0,Number(localStorage.getItem("neon-ball-runner-best"))||0)}catch{}
el("best").textContent=best;
function sync(){el("score").textContent=s.score;el("modeText").textContent=s.mode==="practice"?"Practice":"Standard";practice.disabled=s.phase==="running"||s.phase==="paused";pause.disabled=s.phase==="ready"||s.phase==="over";pause.textContent=s.phase==="paused"?"Resume":"Pause";}
function show(title,detail,button){overlay.hidden=false;el("message").textContent=title;el("detail").textContent=detail;start.textContent=button;el("status").textContent=title;}
function begin(){game.reset(practice.checked?"practice":"standard");acc=0;overlay.hidden=true;sync();canvas.focus({preventScroll:true});el("status").textContent="Running";}
function action(){if(s.phase==="paused"){togglePause();return;}if(s.phase!=="running"){begin();return;}game.jump();}
function togglePause(){if(s.phase==="running"){s.phase="paused";show("Paused","Take your time.","Resume");}else if(s.phase==="paused"){s.phase="running";overlay.hidden=true;acc=0;canvas.focus({preventScroll:true});el("status").textContent="Running";}sync();}
function finish(){if(s.mode==="standard"&&s.score>best){best=s.score;try{localStorage.setItem("neon-ball-runner-best",String(best))}catch{}el("best").textContent=best;}show("Run complete","Score: "+s.score+(s.mode==="practice"?" · Practice":" · Best: "+best),"Run again");sync();}
const stars=Array.from({length:64},(_,i)=>({x:(i*137)%800,y:15+(i*71)%230,r:1+(i%3)*.35}));
function draw(){const {width:w,height:h,ground:y,radius:r,x}=game;
let bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,"#10132f");bg.addColorStop(1,"#24174a");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
ctx.fillStyle="#a9c8eb";for(const star of stars){ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);ctx.fill();}
ctx.fillStyle="#10172f";ctx.fillRect(0,y,w,h-y);ctx.strokeStyle="#34406b";ctx.lineWidth=1;
for(let i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(0,y+i*15);ctx.lineTo(w,y+i*15);ctx.stroke();}
for(let i=-1;i<18;i++){let px=i*60-(s.distance%60);ctx.beginPath();ctx.moveTo(px,y);ctx.lineTo(px+(px-w/2)*.3,h);ctx.stroke();}
ctx.strokeStyle="#66f6ed";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();
for(const o of s.obstacles){ctx.fillStyle="#ae74ff";ctx.shadowColor="#ae74ff";ctx.shadowBlur=12;ctx.fillRect(o.x,y-o.h,o.w,o.h);ctx.shadowBlur=0;ctx.fillStyle="#e9dcff";ctx.fillRect(o.x,y-o.h,o.w,3);}
const ball=ctx.createRadialGradient(x-6,s.y-7,1,x,s.y,r);ball.addColorStop(0,"#ffffff");ball.addColorStop(.35,"#66f6ed");ball.addColorStop(1,"#177ba8");ctx.fillStyle=ball;ctx.shadowColor="#66f6ed";ctx.shadowBlur=18;ctx.beginPath();ctx.arc(x,s.y,r,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
}
function frame(now){const delta=last?Math.min((now-last)/1000,.1):0;last=now;if(s.phase==="running"){acc+=delta;while(acc>=game.step&&s.phase==="running"){game.tick();acc-=game.step;}if(s.phase==="over")finish();else el("score").textContent=s.score;}draw();requestAnimationFrame(frame);}
start.addEventListener("click",action);el("jump").addEventListener("click",action);pause.addEventListener("click",togglePause);canvas.addEventListener("pointerdown",e=>{if(e.button===0)action();});
document.addEventListener("keydown",e=>{if(e.repeat||/BUTTON|INPUT/.test(e.target.tagName))return;if(e.code==="Space"||e.code==="ArrowUp"){e.preventDefault();action();}else if(e.code==="KeyP"||e.code==="Escape"){e.preventDefault();togglePause();}});
document.addEventListener("visibilitychange",()=>{if(document.hidden&&s.phase==="running")togglePause();});sync();requestAnimationFrame(frame);
