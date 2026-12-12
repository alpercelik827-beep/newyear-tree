/* Preview only (CFG.DEMO): fills the tree with drawn sample photos so the effect can be judged. */
window.demoFill=function(tiles,N,T,BLOCK){
  function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  function draw(c,seed){const x=c.getContext('2d'),S=c.width,r=rng(seed*31+7),h=r()*360,type=seed%4;
    const g=x.createLinearGradient(0,0,0,S);g.addColorStop(0,`hsl(${h},55%,${55+r()*25}%)`);g.addColorStop(1,`hsl(${(h+40)%360},45%,${20+r()*30}%)`);x.fillStyle=g;x.fillRect(0,0,S,S);
    const circ=(a,b,rr,col)=>{x.fillStyle=col;x.beginPath();x.arc(a*S,b*S,rr*S,0,7);x.fill()};
    const person=(a,b,sc)=>{x.fillStyle=`hsl(${r()*360},55%,${30+r()*40}%)`;x.beginPath();x.ellipse(a*S,(b+.42*sc)*S,.34*sc*S,.3*sc*S,0,0,7);x.fill();
      circ(a,b-.04*sc,.2*sc,`hsl(${r()*40},30%,${8+r()*30}%)`);circ(a,b,.17*sc,`hsl(${20+r()*15},${40+r()*25}%,${35+r()*45}%)`);circ(a-.06*sc,b-.01*sc,.022*sc,'#222');circ(a+.06*sc,b-.01*sc,.022*sc,'#222')};
    if(type===0)person(.5,.45,1);else if(type===1){circ(.72,.28,.11,'#fff3b0');x.fillStyle=`hsl(${h+180},25%,22%)`;x.beginPath();x.moveTo(0,S*.75);x.lineTo(S*.3,S*.4);x.lineTo(S*.55,S*.7);x.lineTo(S*.8,S*.45);x.lineTo(S,S*.7);x.lineTo(S,S);x.lineTo(0,S);x.fill()}
    else if(type===2){const f=`hsl(${20+r()*20},30%,${20+r()*60}%)`;x.fillStyle=f;x.beginPath();x.ellipse(S*.5,S*.78,S*.32,S*.22,0,0,7);x.fill();circ(.5,.42,.2,f);circ(.43,.4,.03,'#111');circ(.57,.4,.03,'#111')}
    else{person(.28,.5,.6);person(.72,.5,.6);person(.5,.42,.7)}}
  const pool=[];for(let s=0;s<48;s++){const c=document.createElement('canvas');c.width=c.height=T;draw(c,s);const d=c.getContext('2d').getImageData(0,0,T,T).data,L=new Float32Array(T*T);let m=0;for(let k=0;k<T*T;k++){L[k]=(.299*d[k*4]+.587*d[k*4+1]+.114*d[k*4+2])/255;m+=L[k]}pool.push({L,m:m/(T*T),s})}
  const names=['Emma','Lukas','Sofia','Mehmet','Yuki','Chloé','Noah','Elif','Mateo','Hana','Lea','Omar'],msgs=['Happy 2027!','For mom and dad','Our first New Year together','Frohes neues Jahr!','Mutlu yıllar!','Bonne année !'];
  const r=rng(9);for(let k=0;k<N;k++){if(BLOCK.has(k)||r()>.62)continue;const p=pool[Math.floor(r()*pool.length)];tiles.set(k,{st:'paid',name:names[Math.floor(r()*12)],msg:msgs[Math.floor(r()*6)],lum:p,demo:c=>draw(c,p.s)})}
};
