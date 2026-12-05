(() => {
  'use strict';
  const canvas = document.getElementById('art');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: false });
  const W = 720, H = 1280, TAU = Math.PI * 2;
  const scene = document.createElement('canvas'); scene.width = W; scene.height = H;
  const g = scene.getContext('2d');
  let seed = 18110;
  const rnd = (a, b) => (a + (b - a) * (random())), pick = a => a[(random() * a.length) | 0];
  function random() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

  function stem(x0,y0,cx,cy,x1,y1,w) {
    g.save(); g.lineCap='round';
    g.strokeStyle='#174c2a'; g.lineWidth=w+3; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(cx,cy,x1,y1); g.stroke();
    g.strokeStyle='#31823d'; g.lineWidth=w; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(cx,cy,x1,y1); g.stroke();
    g.strokeStyle='rgba(169,220,91,.4)'; g.lineWidth=1.4; g.stroke(); g.restore();
  }
  function leaf(x,y,a,L,Wd) {
    g.save(); g.translate(x,y); g.rotate(a); const p=new Path2D(); p.moveTo(0,0); p.bezierCurveTo(L*.22,-Wd*.86,L*.72,-Wd*.95,L,-Wd*.05); p.bezierCurveTo(L*.73,Wd*.53,L*.27,Wd*.46,0,0);
    const q=g.createLinearGradient(0,-Wd,L,Wd); q.addColorStop(0,'#123f27'); q.addColorStop(.48,'#3f913b'); q.addColorStop(1,'#92ad43'); g.fillStyle=q; g.fill(p);
    g.strokeStyle='rgba(194,220,108,.6)'; g.lineWidth=2; g.beginPath(); g.moveTo(3,0); g.quadraticCurveTo(L*.47,-2,L-3,-Wd*.04); g.stroke();
    for(let i=0;i<6;i++){let t=.2+i*.1;g.strokeStyle='rgba(175,205,95,.3)';g.lineWidth=1;g.beginPath();g.moveTo(L*t,0);g.quadraticCurveTo(L*(t+.06),-Wd*.25,L*(t+.13),-Wd*.12);g.stroke();} g.restore();
  }
  function bud(x,y) {
    g.save(); g.translate(x,y); g.rotate(-.08); const p=new Path2D(); p.moveTo(0,104);p.bezierCurveTo(-52,69,-47,-31,-4,-103);p.quadraticCurveTo(3,-117,13,-99);p.bezierCurveTo(58,-22,45,71,0,104);
    const q=g.createLinearGradient(-48,0,47,0);q.addColorStop(0,'#246632');q.addColorStop(.44,'#b4d75c');q.addColorStop(.7,'#6caa3d');q.addColorStop(1,'#1d572f');g.fillStyle=q;g.shadowColor='rgba(205,255,151,.5)';g.shadowBlur=12;g.fill(p);g.shadowBlur=0;
    for(let i=-2;i<=2;i++){g.strokeStyle='rgba(220,244,145,.56)';g.lineWidth=2;g.beginPath();g.moveTo(i*3,94);g.quadraticCurveTo(i*23,0,i*5,-96);g.stroke();}
    for(let i=0;i<150;i++){let yy=rnd(-88,82),hw=40*Math.sqrt(Math.max(.03,1-(yy/112)**2)),xx=rnd(-hw,hw);g.strokeStyle='rgba(226,245,161,'+rnd(.12,.42)+')';g.lineWidth=rnd(.4,1.1);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+rnd(-3,3),yy+rnd(-7,7));g.stroke();} g.restore();
  }
  function petal(cx,cy,a,L,wd) {
    g.save();g.translate(cx,cy);g.rotate(a);const wob=rnd(-8,8),p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(L*.16,-wd*.54,L*.42,-wd*1.12,L*.76,-wd*.91);p.quadraticCurveTo(L*.94,-wd*.88+wob,L,0);p.quadraticCurveTo(L*.98,wd*.83+wob,L*.76,wd*.91);p.bezierCurveTo(L*.44,wd*1.13,L*.17,wd*.5,0,0);p.closePath();
    g.shadowColor='rgba(255,226,243,.85)';g.shadowBlur=15;let c=g.createLinearGradient(0,0,L,0);c.addColorStop(0,'#b4a83b');c.addColorStop(.13,'#d52b68');c.addColorStop(.48,'#e51b67');c.addColorStop(.82,'#f33a7c');c.addColorStop(1,'#b81759');g.fillStyle=c;g.fill(p);g.shadowBlur=0;g.save();g.clip(p);
    let th=g.createLinearGradient(0,0,L*.78,0);th.addColorStop(0,'rgba(218,195,65,.96)');th.addColorStop(.16,'rgba(195,174,57,.82)');th.addColorStop(.39,'rgba(232,88,87,.45)');th.addColorStop(.72,'rgba(255,80,139,0)');g.fillStyle=th;g.beginPath();g.moveTo(0,-wd*.05);g.bezierCurveTo(L*.18,-wd*.38,L*.4,-wd*.28,L*.72,0);g.bezierCurveTo(L*.4,wd*.28,L*.16,wd*.26,0,0);g.fill();
    g.lineCap='round';g.strokeStyle='rgba(255,187,119,.5)';g.lineWidth=2.3;g.beginPath();g.moveTo(4,0);g.quadraticCurveTo(L*.3,-2,L*.78,0);g.stroke();
    for(let i=0;i<8;i++){let t=.14+i*.072,s=i%2?-1:1;g.strokeStyle='rgba(218,218,82,'+rnd(.2,.52)+')';g.lineWidth=rnd(1,2.4);g.beginPath();g.moveTo(L*t,0);g.quadraticCurveTo(L*(t+.055),s*wd*.2,L*(t+.15),s*wd*rnd(.28,.62));g.stroke();}
    for(let i=0;i<170;i++){let t=rnd(.19,.91),y=rnd(-1,1)*wd*.77*Math.pow(Math.sin(Math.PI*t),.45),r=rnd(.7,2.65);g.fillStyle='rgba(72,5,35,'+rnd(.28,.8)+')';g.beginPath();g.ellipse(t*L,y,r*rnd(.7,1.4),r,rnd(-.4,.4),0,TAU);g.fill();}
    for(let i=0;i<530;i++){let t=rnd(.08,.98),max=wd*.88*Math.pow(Math.sin(Math.PI*t),.55),y=rnd(-max,max);g.strokeStyle=pick(['rgba(255,225,239,.23)','rgba(255,124,174,.27)','rgba(112,10,53,.15)']);g.lineWidth=rnd(.35,1);g.beginPath();g.moveTo(t*L,y);g.lineTo(t*L+rnd(2,8),y+rnd(-2.5,2.5));g.stroke();}
    g.strokeStyle='rgba(91,9,47,.42)';g.lineWidth=2.2;g.beginPath();g.moveTo(L*.15,1);g.quadraticCurveTo(L*.45,wd*.04,L*.88,0);g.stroke();g.restore();
    g.strokeStyle='rgba(255,225,242,.54)';g.lineWidth=2.1;g.stroke(p);
    for(const side of [-1,1])for(let i=4;i<82;i++){let t=i/82,x=L*t,y=side*wd*(.48*(1-t)+.91*Math.pow(Math.sin(Math.PI*t),.72)),spread=rnd(5,19),n=random()<.24?3:2;for(let j=0;j<n;j++){let xx=x+rnd(-2.3,2.3),yy=y+rnd(-2.7,2.7);g.strokeStyle='rgba(255,245,250,'+rnd(.24,.85)+')';g.lineWidth=rnd(.45,1.3);g.beginPath();g.moveTo(xx,yy);g.quadraticCurveTo(xx+rnd(-5,5),yy+side*spread*.45,xx+rnd(-9,9),yy+side*spread);g.stroke();}}
    for(let i=0;i<32;i++){let t=rnd(.18,.98),s=random()<.5?-1:1,x=t*L,y=s*wd*(.48*(1-t)+.91*Math.pow(Math.sin(Math.PI*t),.72));g.strokeStyle='rgba(255,240,248,.6)';g.lineWidth=.8;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-8,9),y+s*rnd(12,28));g.stroke();}g.restore();
  }
  function anther(x,y,a){g.save();g.translate(x,y);g.rotate(a);const q=g.createLinearGradient(-13,-5,14,6);q.addColorStop(0,'#9d4a1e');q.addColorStop(.5,'#ffb64c');q.addColorStop(1,'#b45a20');g.fillStyle=q;g.shadowColor='rgba(248,155,48,.6)';g.shadowBlur=7;g.beginPath();g.ellipse(0,0,15,5.8,0,0,TAU);g.fill();g.shadowBlur=0;for(let i=0;i<18;i++){g.fillStyle=pick(['#a94c1b','#f5bb50','#d77a23']);g.beginPath();g.arc(rnd(-13,13),rnd(-4,4),rnd(.5,1.4),0,TAU);g.fill();}g.restore();}
  function flower(cx,cy,rot,size,lean){
    for(let i=0;i<3;i++){let a=rot+(i*120+60)*Math.PI/180;petal(cx,cy,a,size*rnd(.91,1.04),size*rnd(.30,.35));}
    for(let i=0;i<3;i++){let a=rot+i*120*Math.PI/180;petal(cx,cy,a,size*rnd(.87,1.02),size*rnd(.33,.38));}
    let q=g.createRadialGradient(cx,cy,1,cx,cy,size*.24);q.addColorStop(0,'rgba(219,191,65,.96)');q.addColorStop(.44,'rgba(224,161,55,.64)');q.addColorStop(1,'rgba(212,85,74,0)');g.fillStyle=q;g.beginPath();g.arc(cx,cy,size*.24,0,TAU);g.fill();
    for(let i=0;i<7;i++){let pistil=i===3,a=lean+(i-3)*.135+rnd(-.035,.035),len=size*(pistil?.88:rnd(.56,.72)),ex=cx+Math.cos(a)*len,ey=cy+Math.sin(a)*len,bx=cx+Math.cos(a-.21)*len*.52,by=cy+Math.sin(a-.21)*len*.52;g.strokeStyle=pistil?'#78a93c':'#c2d73d';g.lineWidth=pistil?4.2:3.2;g.beginPath();g.moveTo(cx,cy);g.quadraticCurveTo(bx,by,ex,ey);g.stroke();if(pistil){g.fillStyle='#74a544';g.beginPath();g.ellipse(ex,ey,7,5,a,0,TAU);g.fill();}else anther(ex,ey,a+rnd(-.28,.28));}
  }
  function wilt(x,y){g.save();g.translate(x,y);g.rotate(.48);for(let i=0;i<3;i++){g.save();g.rotate((i-1)*.58);let p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(-24,24,-38,78,-8,113);p.quadraticCurveTo(21,99,17,62);p.bezierCurveTo(13,28,7,10,0,0);let q=g.createLinearGradient(-18,0,22,105);q.addColorStop(0,'#b6bc56');q.addColorStop(.4,'#d4bd70');q.addColorStop(1,'#806b4f');g.fillStyle=q;g.fill(p);g.strokeStyle='rgba(239,220,157,.7)';g.lineWidth=2;g.stroke(p);for(let j=0;j<7;j++){g.strokeStyle='rgba(105,82,54,.38)';g.lineWidth=1;g.beginPath();g.moveTo(0,4);g.quadraticCurveTo(rnd(-15,15),48,rnd(-12,12),100);g.stroke();}for(let j=0;j<35;j++){g.strokeStyle='rgba(255,243,206,.35)';g.lineWidth=.6;let xx=rnd(-18,18),yy=rnd(14,95);g.beginPath();g.moveTo(xx,yy);g.lineTo(xx+rnd(-4,4),yy+rnd(3,9));g.stroke();}g.restore();}g.restore();}
  function threads(){for(const a of [[300,120,540,210,115],[280,315,635,520,165],[38,610,535,720,130],[315,790,560,985,110]])for(let i=0;i<a[4];i++){let y=rnd(a[1],a[3]);g.strokeStyle='rgba(210,218,232,'+rnd(.025,.13)+')';g.lineWidth=.6;g.beginPath();g.moveTo(rnd(a[0],a[0]+55),y);g.lineTo(rnd(a[2]-55,a[2]),y+rnd(-4,4));g.stroke();}}
  function build(){seed=18110;g.fillStyle='#000';g.fillRect(0,0,W,H);stem(383,1125,420,690,492,187,9);stem(383,1125,311,650,190,303,8);stem(383,1125,514,840,544,438,9);stem(383,1125,327,1010,221,815,8);stem(529,763,583,770,625,788,5);leaf(397,1004,-2.16,150,40);leaf(476,590,-1.93,118,29);leaf(356,1125,-1.8,108,31);threads();bud(489,108);flower(184,286,-.20,205,3.02);flower(544,420,.12,207,.06);flower(221,790,-.34,210,2.28);wilt(628,788);}
  function caption(alpha){ctx.save();ctx.globalAlpha=alpha;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff';ctx.shadowColor='rgba(255,255,255,.22)';ctx.shadowBlur=5;ctx.font='300 35px "Liberation Sans Narrow", "Arial Narrow", "Roboto Condensed", sans-serif';ctx.fillText('Who needs flowers ?',360,550);ctx.fillText('If u can code them!',360,606);ctx.restore();}
  const lines=['function buildScene() {','  const petals = createPetals({','    color: ["#f21b70", "#ff4c91"],','    texture: "soft-fibres",','    freckles: true,','    rim: "white-glow"','  });','  drawStargazer(petals);','  animateBloom({ duration: 2600 });','}','','const flower = new Lily({','  petals: 6,','  center: "lime-gold",','  background: "#000000"','});','flower.render(canvas);'];
  function codeIntro(t){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.save();ctx.font='15px monospace';ctx.textBaseline='top';let off=t*31%34;for(let i=0;i<38;i++){ctx.fillStyle=i%4===0?'#c58bd8':i%3===0?'#78b7a0':'#8d9bb4';ctx.globalAlpha=rnd(.28,.72);ctx.fillText(lines[i%lines.length],24+(i%3)*9,30+i*31-off);if(i%7===0){ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(rnd(0,360),30+i*31-off+17,rnd(120,280),1);}}ctx.restore();caption(1);}
  function ease(t){return 1-Math.pow(1-t,3);}
  let start=null, raf=null, reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function frame(now){raf=null;if(start===null)start=now;let t=reduced?4:Math.min(8,(now-start)/1000);ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
    if(t<1.55){codeIntro(t);let f=Math.max(0,Math.min(1,(t-1.03)/.52));if(f>0){ctx.save();ctx.globalAlpha=f;ctx.filter='blur('+Math.max(0,16*(1-f))+'px)';ctx.drawImage(scene,0,0);ctx.restore();caption(1);}}
    else{let p=ease(Math.min(1,(t-1.55)/2)),blur=13*(1-p),scale=1.055-.055*p,sway=t>3.55?Math.sin((t-3.55)*.7)*.8:0;ctx.save();ctx.globalAlpha=p;ctx.translate(W/2+sway,H/2);ctx.scale(scale,scale);ctx.translate(-W/2,-H/2);ctx.filter=blur>.1?'blur('+blur+'px)':'none';ctx.drawImage(scene,0,0);ctx.restore();caption(1);}
    if(t<8&&!reduced)raf=requestAnimationFrame(frame);else{ctx.setTransform(1,0,0,1,0,0);ctx.filter='none';ctx.globalAlpha=1;ctx.drawImage(scene,0,0);caption(1);}}
  build();raf=requestAnimationFrame(frame);
  function replay(){if(reduced)return;if(raf!==null)cancelAnimationFrame(raf);start=null;raf=requestAnimationFrame(frame);}
  canvas.addEventListener('click',replay);canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();replay();}});canvas.tabIndex=0;
})();