{
const $=s=>document.querySelector(s);
const C=96,R=128,T=18,W=C*T,H=R*T,N=C*R;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hex=c=>'#'+c.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join('');
const P=CFG.PRICE,photoURL=p=>`${CFG.SB_URL}/storage/v1/object/public/photos/${p}`;

/* ---------- language and time zone ---------- */
const L=I18N;let lang='en',tz=null;
const C2L={TR:'tr',CY:'tr',DE:'de',AT:'de',CH:'de',LI:'de',FR:'fr',BE:'fr',LU:'fr',MC:'fr',ES:'es',MX:'es',AR:'es',CO:'es',CL:'es',PE:'es',UY:'es',IT:'it',SM:'it',NL:'nl',JP:'ja',KR:'ko',AE:'ar',SA:'ar',QA:'ar',KW:'ar',BH:'ar',OM:'ar',CN:'zh',TW:'zh',HK:'zh',MO:'zh'};
const TZ2L=[[/Istanbul|Nicosia/,'tr'],[/Berlin|Vienna|Zurich|Busingen/,'de'],[/Paris|Brussels|Luxembourg|Monaco/,'fr'],[/Madrid|Mexico|Bogota|Buenos_Aires|Santiago|Lima|Montevideo/,'es'],[/Rome|San_Marino/,'it'],[/Amsterdam/,'nl'],[/Tokyo/,'ja'],[/Seoul/,'ko'],[/Dubai|Riyadh|Qatar|Kuwait|Bahrain|Muscat/,'ar'],[/Shanghai|Hong_Kong|Taipei|Macau/,'zh']];
const t=(k,v={})=>(L[lang][k]??L.en[k]).replace(/\{(\w+)\}/g,(_,x)=>v[x]??'').replace(/\$\{p\}/g,'$'+(v.p??''));
const sel_=$('#lang');sel_.innerHTML=Object.keys(L).map(k=>`<option value="${k}">${L[k].name}</option>`).join('');
function setLang(l){lang=L[l]?l:'en';sel_.value=lang;document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.title=t('title');$('#sealt').textContent=sealTxt();stats();cdLabel();if(view)view()}
sel_.onchange=()=>{try{localStorage.setItem('lang',sel_.value)}catch(e){}setLang(sel_.value)};
function guessLang(country){let s=null;try{s=localStorage.getItem('lang')}catch(e){}
  if(s&&L[s])return s;if(country&&C2L[country])return C2L[country];if(country)return 'en';
  for(const n of navigator.languages||[navigator.language]){const b=(n||'').slice(0,2).toLowerCase();if(L[b])return b}
  const z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';for(const[re,l]of TZ2L)if(re.test(z))return l;return 'en'}

/* ---------- countdown to local midnight ---------- */
function offsetAt(zone,ms){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:zone,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'}).formatToParts(new Date(ms)),g=k=>+p.find(x=>x.type===k).value;
  return Date.UTC(g('year'),g('month')-1,g('day'),g('hour'),g('minute'),g('second'))-ms}catch(e){return -new Date(ms).getTimezoneOffset()*60000}}
const browserTz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
function midnight(){const z=tz||browserTz;if(!z)return new Date(2027,0,1).getTime();const g=Date.UTC(2027,0,1);return g-offsetAt(z,g-offsetAt(z,g))}
function cdLabel(){const z=tz||browserTz;$('#cdl').textContent=t('cd',{tz:(z.split('/').pop()||'').replace(/_/g,' ')||'UTC'})}
function sealTxt(){return t('seal')+' '+new Date(CFG.SEAL).toLocaleString(lang,{dateStyle:'medium',timeStyle:'short'})}
function tick(){const lm=midnight()-Date.now(),d=(lm>0?lm:CFG.SEAL-Date.now())/1000;if(lm<=0)$('#cdl').textContent=sealTxt();
  if(d<=0){$('#cd').innerHTML=`<div style="padding:8px 12px"><b style="font-size:18px">${esc(t('sealed'))}</b></div>`;return}
  $('#cdd').textContent=Math.floor(d/86400);$('#cdh').textContent=Math.floor(d%86400/3600);$('#cdm').textContent=Math.floor(d%3600/60);$('#cds').textContent=Math.floor(d%60)}

/* ---------- the scene and tile colours ---------- */
const scene=document.createElement('canvas');scene.width=W;scene.height=H;const sx=scene.getContext('2d');sx.drawImage(IMG,0,0,W,H);
const sd=sx.getImageData(0,0,W,H).data,TG=new Array(N);
for(let j=0;j<R;j++)for(let i=0;i<C;i++){let r=0,g=0,b=0;for(let y=0;y<T;y+=2)for(let x=0;x<T;x+=2){const o=((j*T+y)*W+i*T+x)*4;r+=sd[o];g+=sd[o+1];b+=sd[o+2]}const n=T*T/4;TG[j*C+i]=[r/n,g/n,b/n]}
const tint=(tc,l,m)=>{const k=l/(m||.5);return tc*k*.6+(tc+(l-m)*230)*.4};
function lumOf(cv){const S=cv.width,d=cv.getContext('2d').getImageData(0,0,S,S).data,Lm=new Float32Array(S*S);let m=0;for(let k=0;k<S*S;k++){Lm[k]=(.299*d[k*4]+.587*d[k*4+1]+.114*d[k*4+2])/255;m+=Lm[k]}return{L:Lm,m:m/(S*S)}}
function tintCanvas(src,tc,k0){const S=src.width,o=document.createElement('canvas');o.width=o.height=S;const{L:Lm,m}=lumOf(src),x=o.getContext('2d'),id=x.createImageData(S,S),av=[0,0,0];
  let ref=null;if(k0!=null){const r=document.createElement('canvas');r.width=r.height=S;const rx=r.getContext('2d');rx.imageSmoothingEnabled=false;rx.drawImage(scene,(k0%C)*T,((k0/C)|0)*T,T,T,0,0,S,S);ref=rx.getImageData(0,0,S,S).data}
  for(let k=0;k<S*S;k++){for(let c=0;c<3;c++){const v=Math.max(0,Math.min(255,tint(ref?ref[k*4+c]:tc[c],Lm[k],m)));id.data[k*4+c]=v;av[c]+=v}id.data[k*4+3]=255}
  x.putImageData(id,0,0);o.avg=av.map(v=>v/(S*S));return o}
function thumbLum(b64){try{const s=atob(b64);if(s.length<T*T)return null;const Lm=new Float32Array(T*T);let m=0;for(let k=0;k<T*T;k++){Lm[k]=s.charCodeAt(k)/255;m+=Lm[k]}return{L:Lm,m:m/(T*T)}}catch(e){return null}}

/* ---------- board state ---------- */
const tiles=new Map(),spots=new Map();
const SPOTS=[{id:'star',x:Scene.STAR[0]*W,y:Scene.STAR[1]*H,r:Scene.STAR[2]*W,p:P.star,star:true}].concat(Scene.ORN.map(([u,v,r],k)=>({id:'o'+(k+1),x:u*W,y:v*H,r:r*W*1.08,p:P.ornament})));
const logos={};
const BLOCK=new Set();for(const sp of SPOTS){const rr=sp.star?sp.r*.95:sp.r*1.15;for(let j=Math.floor((sp.y-rr)/T);j<=Math.floor((sp.y+rr)/T);j++)for(let i=Math.floor((sp.x-rr)/T);i<=Math.floor((sp.x+rr)/T);i++)if(Math.hypot((i+.5)*T-sp.x,(j+.5)*T-sp.y)<rr)BLOCK.add(j*C+i)}

/* ---------- drawing the mosaic ---------- */
const cv=$('#cv'),ctx=cv.getContext('2d');cv.width=W;cv.height=H;
function grid(i,j){ctx.fillStyle='rgba(20,10,0,.07)';ctx.fillRect(i*T,j*T,T,1);ctx.fillRect(i*T,j*T,1,T)}
function paintTile(i,j){const k=j*C+i,tl=tiles.get(k);
  if(tl&&tl.st==='paid'&&tl.lum){const id=ctx.createImageData(T,T),d=id.data,ph=tl.lum;
    for(let y=0;y<T;y++)for(let x=0;x<T;x++){const p=y*T+x,o=((j*T+y)*W+i*T+x)*4;for(let c=0;c<3;c++)d[p*4+c]=tint(sd[o+c],ph.L[p],ph.m);d[p*4+3]=255}ctx.putImageData(id,i*T,j*T)}
  else{ctx.drawImage(scene,i*T,j*T,T,T,i*T,j*T,T,T);if(tl){ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(i*T,j*T,T,T)}}
  grid(i,j)}
function paintSpot(s){const sp=spots.get(s.id),paid=sp&&sp.st==='paid',held=sp&&!paid,X=s.x,Y=s.y,Rr=s.star?s.r*.55:s.r;
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  if(paid){ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(X,Y,Rr,0,7);ctx.fill();
    if(logos[s.id]){ctx.save();ctx.beginPath();ctx.arc(X,Y,Rr*.92,0,7);ctx.clip();ctx.drawImage(logos[s.id],X-Rr,Y-Rr,Rr*2,Rr*2);ctx.restore()}
    ctx.lineWidth=Rr*.12;ctx.strokeStyle='#f5c451';ctx.beginPath();ctx.arc(X,Y,Rr,0,7);ctx.stroke()}
  else{ctx.lineWidth=Math.max(3,Rr*.09);ctx.strokeStyle='rgba(255,255,255,.95)';ctx.setLineDash([Rr*.25,Rr*.18]);ctx.beginPath();ctx.arc(X,Y,Rr*1.12,0,7);ctx.stroke();ctx.setLineDash([]);
    const lab=held?'…':'$'+s.p.toLocaleString('en-US'),fs=Math.max(14,Rr*(s.star?.42:.5));ctx.font=`700 ${fs}px Fredoka,sans-serif`;const w=ctx.measureText(lab).width+fs*.6,ly=Y+Rr*1.12+fs*.55;
    ctx.fillStyle='rgba(20,10,0,.78)';ctx.beginPath();ctx.roundRect?ctx.roundRect(X-w/2,ly-fs*.55,w,fs*1.1,fs*.4):ctx.rect(X-w/2,ly-fs*.55,w,fs*1.1);ctx.fill();ctx.fillStyle='#ffe08a';ctx.fillText(lab,X,ly+fs*.04)}
  ctx.restore()}
function paintSpots(){SPOTS.forEach(paintSpot)}
function paintAll(){ctx.drawImage(scene,0,0);ctx.fillStyle='rgba(20,10,0,.07)';for(let i=0;i<C;i++)ctx.fillRect(i*T,0,1,H);for(let j=0;j<R;j++)ctx.fillRect(0,j*T,W,1);
  for(const k of tiles.keys())paintTile(k%C,(k/C)|0);paintSpots()}

/* ---------- load the board ---------- */
async function load(){try{const r=await fetch(`${CFG.SB_URL}/rest/v1/rpc/get_board`,{method:'POST',headers:{apikey:CFG.SB_KEY,Authorization:'Bearer '+CFG.SB_KEY,'Content-Type':'application/json'},body:'{}'});
  const b=await r.json();tiles.clear();spots.clear();
  for(const[id,st,name,msg,link,photo,thumb,gift]of b.tiles||[])tiles.set(id,{st,name,msg,link,photo,gift,lum:thumb?thumbLum(thumb):null});
  for(const[id,st,brand,slogan,link,logo]of b.spots||[]){spots.set(id,{st,brand,slogan,link,logo});
    if(st==='paid'&&logo&&!logos[id]){const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{logos[id]=im;paintSpots()};im.src=photoURL(logo)}}
  }catch(e){}
  if(CFG.DEMO&&!tiles.size&&window.demoFill)demoFill(tiles,N,T,BLOCK);
  paintAll();stats();route()}
function stats(){const n=[...tiles.values()].filter(x=>x.st==='paid').length,f=n/N;$('#bari').style.width=Math.max(.4,f*100).toFixed(1)+'%';
  $('#fillt').textContent=t('taken',{a:n.toLocaleString(lang),b:N.toLocaleString(lang)})}

/* ---------- zoom and pan ---------- */
const wrap=$('#wrap'),stage=$('#stage'),selb=$('#sel');let s=1,tx=0,ty=0;
function layout(){const w=Math.min(wrap.clientWidth,wrap.clientHeight*C/R);stage.style.width=w+'px';stage.style.height=w*R/C+'px';apply()}
function apply(){const Wd=wrap.clientWidth,Hd=wrap.clientHeight,w=stage.offsetWidth*s,h=stage.offsetHeight*s;
  tx=w<=Wd?(Wd-w)/2:Math.min(0,Math.max(Wd-w,tx));ty=h<=Hd?(Hd-h)/2:Math.min(0,Math.max(Hd-h,ty));
  stage.style.transform=`translate(${tx}px,${ty}px) scale(${s})`;stage.style.setProperty('--s',s)}
function zoomAt(f,px,py){const ns=Math.min(24,Math.max(1,s*f));f=ns/s;tx=px-(px-tx)*f;ty=py-(py-ty)*f;s=ns;apply()}
function focusAt(u,v,ns){s=ns;tx=wrap.clientWidth/2-u*stage.offsetWidth*s;ty=wrap.clientHeight/2-v*stage.offsetHeight*s;apply()}
new ResizeObserver(layout).observe(wrap);
$('#zin').onclick=()=>zoomAt(1.7,wrap.clientWidth/2,wrap.clientHeight/2);
$('#zout').onclick=()=>zoomAt(1/1.7,wrap.clientWidth/2,wrap.clientHeight/2);
$('#zre').onclick=()=>{s=1;apply()};
wrap.addEventListener('wheel',e=>{e.preventDefault();const b=wrap.getBoundingClientRect();zoomAt(Math.exp(-e.deltaY*.0018),e.clientX-b.left,e.clientY-b.top)},{passive:false});
const pts=new Map();let moved=0;
wrap.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;wrap.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1)moved=0});
wrap.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(pts.size===1){tx+=dx;ty+=dy;moved+=Math.abs(dx)+Math.abs(dy);apply()}
  else if(pts.size===2){const[a,b]=[...pts.values()],od=Math.hypot(a.x-b.x,a.y-b.y),om=[(a.x+b.x)/2,(a.y+b.y)/2];
    p.x=e.clientX;p.y=e.clientY;const nd=Math.hypot(a.x-b.x,a.y-b.y),nm=[(a.x+b.x)/2,(a.y+b.y)/2],bb=wrap.getBoundingClientRect();
    tx+=nm[0]-om[0];ty+=nm[1]-om[1];zoomAt(nd/(od||1),nm[0]-bb.left,nm[1]-bb.top);moved+=99;return}
  p.x=e.clientX;p.y=e.clientY});
const up=e=>{if(!pts.has(e.pointerId))return;if(e.type==='pointerup'&&pts.size===1&&moved<8)pick(e.clientX,e.clientY);pts.delete(e.pointerId)};
wrap.addEventListener('pointerup',up);wrap.addEventListener('pointercancel',up);

/* ---------- side panel ---------- */
const panel=$('#panel');let view=null;
function show(fn){view=fn;fn()}
function reveal(){if(matchMedia('(max-width:919px)').matches)panel.scrollIntoView({behavior:'smooth',block:'start'})}
function pick(x,y){const b=cv.getBoundingClientRect(),gx=(x-b.left)/b.width*W,gy=(y-b.top)/b.height*H;
  for(const sp of SPOTS)if(Math.hypot(gx-sp.x,gy-sp.y)<(sp.star?sp.r*.95:sp.r*1.15)){show(()=>spotView(sp));reveal();return}
  const i=Math.floor(gx/T),j=Math.floor(gy/T);if(i>=0&&j>=0&&i<C&&j<R){show(()=>tileView(i,j));reveal()}}
function mark(i,j){selb.style.display='block';selb.style.left=i/C*100+'%';selb.style.top=j/R*100+'%';selb.style.width=100/C+'%';selb.style.height=100/R+'%'}
function intro(){selb.style.display='none';
  panel.innerHTML=`<h2>${esc(t('title'))}</h2><p>${esc(t('intro',{n:N.toLocaleString(lang)}))}</p><p><span class="tag">${esc(t('ad'))}</span> ${esc(t('brands'))}</p><div class="row"><button class="pri" id="rnd">${esc(t('pick'))}</button></div>`;
  $('#rnd').onclick=()=>{const free=[];for(let k=0;k<N;k++){const tg=TG[k];const u=(k%C)/C,v=((k/C)|0)/R,hw=v<.16||v>.76?0:.06+(v-.16)*.6;if(!tiles.has(k)&&!BLOCK.has(k)&&Math.abs(u-.5)<hw)free.push(k)}
    const k=free.length?free[Math.floor(Math.random()*free.length)]:0,i=k%C,j=(k/C)|0;focusAt((i+.5)/C,(j+.5)/R,8);show(()=>tileView(i,j))}}
function tileView(i,j){const k=j*C+i,tl=tiles.get(k),tg=TG[k];mark(i,j);
  if(!tl){panel.innerHTML=`<h2>${esc(t('free',{n:k+1}))}</h2><p><span class="sw" style="background:${hex(tg)}"></span>${esc(t('freeb'))}</p>
    <div class="row"><button class="pri" id="buy">${esc(t('buy',{p:P.tile}))}</button><button class="sec" id="back">${esc(t('back'))}</button></div>`;
    $('#buy').onclick=()=>openBuy({kind:'tile',k,i,j,tg,p:P.tile});$('#back').onclick=()=>show(intro);return}
  if(tl.st!=='paid'){panel.innerHTML=`<h2>${esc(t('reserved'))}</h2><p>${esc(t('reservedb'))}</p><div class="row"><button class="sec" id="back">${esc(t('back'))}</button></div>`;$('#back').onclick=()=>show(intro);return}
  panel.innerHTML=`<h2>${esc(tl.name)}</h2><p class="mut">#${k+1}${tl.gift?' · '+esc(t('gfor',{g:tl.gift})):''}</p>${tl.msg?`<p class="msg">“${esc(tl.msg)}”</p>`:''}
    <div class="pics"><div><img id="po" alt=""><div class="cap">${esc(t('photo'))}</div></div><span class="ar">→</span><div><div id="pt"></div><div class="cap">${esc(t('ontree'))}</div></div></div>
    ${tl.link?`<p><a href="${esc(tl.link)}" target="_blank" rel="noopener nofollow ugc">${esc(tl.link.replace(/^https?:\/\//,'').slice(0,50))}</a></p>`:''}
    <div class="row"><button class="sec" id="cp">${esc(t('copy'))}</button><button class="sec" id="back">${esc(t('back'))}</button></div>`;
  const im=$('#po');im.crossOrigin='anonymous';im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const m=Math.min(im.naturalWidth,im.naturalHeight);c.getContext('2d').drawImage(im,(im.naturalWidth-m)/2,(im.naturalHeight-m)/2,m,m,0,0,160,160);try{$('#pt')&&$('#pt').replaceChildren(tintCanvas(c,tg,k))}catch(e){}};if(tl.demo){const c=document.createElement('canvas');c.width=c.height=160;tl.demo(c);im.src=c.toDataURL()}else im.src=photoURL(tl.photo);
  $('#back').onclick=()=>show(intro);$('#cp').onclick=e=>copy(location.origin+location.pathname+'#t-'+(k+1),e.target)}
function spotView(sp){selb.style.display='none';const d=spots.get(sp.id),kind=t(sp.star?'star':'ball');
  if(d&&d.st==='paid'){panel.innerHTML=`<p class="mut">${esc(kind)}</p><h2>${esc(d.brand)}</h2>${d.slogan?`<p class="msg">${esc(d.slogan)}</p>`:''}${d.logo?`<div class="pics"><img src="${esc(photoURL(d.logo))}" alt=""></div>`:''}
    ${d.link?`<div class="row"><a class="btn gold" href="${esc(d.link)}" target="_blank" rel="noopener sponsored">${esc(d.link.replace(/^https?:\/\//,'').slice(0,40))}</a></div>`:''}<div class="row"><button class="sec" id="back">${esc(t('back'))}</button></div>`;$('#back').onclick=()=>show(intro);return}
  if(d){panel.innerHTML=`<p class="mut">${esc(kind)}</p><h2>${esc(t('reserved'))}</h2><p>${esc(t('reservedb'))}</p><div class="row"><button class="sec" id="back">${esc(t('back'))}</button></div>`;$('#back').onclick=()=>show(intro);return}
  panel.innerHTML=`<p class="mut">${esc(kind)}</p><h2>${esc(t('spotfree'))}</h2><p class="msg">$${sp.p.toLocaleString('en-US')}</p><p>${esc(t('spotb'))}</p>
    <div class="row"><button class="gold" id="buy">${esc(t('rent',{p:sp.p.toLocaleString('en-US')}))}</button><button class="sec" id="back">${esc(t('back'))}</button></div>`;
  $('#buy').onclick=()=>openBuy({kind:'spot',sp,p:sp.p});$('#back').onclick=()=>show(intro)}
function copy(txt,btn){try{navigator.clipboard.writeText(txt).then(()=>btn.textContent=t('copied'),()=>{})}catch(e){}}

/* ---------- buy flow ---------- */
const ov=$('#ov'),mod=$('#mod');
function close(){ov.style.display='none'}
ov.addEventListener('click',e=>{if(e.target===ov)close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function openBuy(o){const tile=o.kind==='tile';let src=null;ov.style.display='flex';
  mod.innerHTML=`<h2>${tile?esc(t('free',{n:o.k+1})):esc(t(o.sp.star?'star':'ball'))}</h2>
    <label>${esc(t(tile?'photo':'logo'))}<input type="file" id="f" accept="image/*" style="margin-top:6px;width:100%"></label>
    <div class="pics" id="pv" style="display:none"><div><div id="mo"></div><div class="cap">${esc(t('yours'))}</div></div>${tile?`<span class="ar">→</span><div><div id="mt"></div><div class="cap">${esc(t('ontree'))}</div></div>
      <div><div style="display:flex;gap:6px"><span class="dot" id="d1"></span><span class="dot" style="background:${hex(o.tg)}"></span></div><div class="cap">${esc(t('afar'))}</div></div>`:''}</div>
    <label>${esc(t(tile?'nm':'brand'))}<input type="text" id="nm" maxlength="30"></label>
    <label>${esc(t(tile?'msg':'slogan'))}<textarea id="ms" maxlength="70" rows="2"></textarea></label>
    <label>${esc(t('lnk'))}<input type="text" id="ln" maxlength="200" inputmode="url"></label>
    <label>${esc(t('mail'))}<input type="email" id="em" maxlength="120" autocomplete="email"></label>
    ${tile?`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="gf" style="width:22px;height:22px"> ${esc(t('gift'))}</label><input type="text" id="gn" maxlength="30" placeholder="${esc(t('giftto'))}" style="display:none">`:''}
    <p class="err" id="er"></p>
    <button class="pri full" id="pay">${esc(t('pay',{p:o.p.toLocaleString('en-US')}))}</button>
    <button class="sec full" id="cl" style="margin-top:8px">${esc(t('close'))}</button>`;
  $('#cl').onclick=close;if(tile)$('#gf').onchange=e=>{$('#gn').style.display=e.target.checked?'block':'none'};
  $('#f').onchange=e=>{const fl=e.target.files[0];if(!fl)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=c.height=480;const m=Math.min(img.width,img.height),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,480,480);
    x.drawImage(img,(img.width-m)/2,(img.height-m)/2,m,m,0,0,480,480);src=c;const a=document.createElement('canvas');a.width=a.height=160;a.getContext('2d').drawImage(c,0,0,160,160);
    $('#pv').style.display='flex';$('#mo').replaceChildren(a);if(tile){const tc=tintCanvas(a,o.tg,o.k);$('#mt').replaceChildren(tc);$('#d1').style.background=hex(tc.avg)}};img.src=URL.createObjectURL(fl)};
  $('#pay').onclick=async()=>{const em=$('#em').value.trim();if(!src||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){$('#er').textContent=t('need');return}
    const btn=$('#pay');btn.disabled=true;btn.textContent=t('sending');$('#er').textContent='';
    const body={kind:o.kind,id:tile?o.k:o.sp.id,name:$('#nm').value,message:$('#ms').value,link:$('#ln').value,email:em,photo:src.toDataURL('image/jpeg',.85)};
    if(tile){const sm=document.createElement('canvas');sm.width=sm.height=T;sm.getContext('2d').drawImage(src,0,0,T,T);const d=sm.getContext('2d').getImageData(0,0,T,T).data;let b='';for(let p=0;p<T*T;p++)b+=String.fromCharCode(Math.round(.299*d[p*4]+.587*d[p*4+1]+.114*d[p*4+2]));body.thumb=btoa(b);body.gift_to=$('#gf').checked?$('#gn').value:''}
    try{const r=await fetch(`${CFG.SB_URL}/functions/v1/reserve`,{method:'POST',headers:{'Content-Type':'application/json',apikey:CFG.SB_KEY},body:JSON.stringify(body)}),j=await r.json();
      if(!r.ok){$('#er').textContent=t(j.error==='taken'?'errt':'erre');btn.disabled=false;btn.textContent=t('pay',{p:o.p.toLocaleString('en-US')});if(j.error==='taken')load();return}
      done(o,j)}catch(e){$('#er').textContent=t('erre');btn.disabled=false;btn.textContent=t('pay',{p:o.p.toLocaleString('en-US')})}}}
function done(o,j){const tile=o.kind==='tile',shop=CFG.PAY[tile?'tile':o.sp.star?'star':'ornament'],link=location.origin+location.pathname+(tile?'#t-'+(o.k+1):'#'+o.sp.id);
  mod.innerHTML=`<div class="ok"><h2>${esc(t('holdt',{min:j.minutes}))}</h2><code>${esc(j.code)}</code><p>${esc(t('holdb',{code:j.code}))}</p>
    ${shop?`<a class="btn pri full" href="${esc(shop)}" target="_blank" rel="noopener">${esc(t('shopier',{p:o.p.toLocaleString('en-US')}))}</a>`:`<p class="mut">${esc(t('soon'))}</p>`}
    <p style="margin-top:16px"><b>${esc(t('share'))}</b><br><code>${esc(link)}</code></p>
    <div class="row" style="justify-content:center"><button class="sec" id="cp">${esc(t('copy'))}</button><button class="sec" id="cl">${esc(t('close'))}</button></div></div>`;
  $('#cp').onclick=e=>copy(link,e.target);$('#cl').onclick=()=>{close();load()}}

/* ---------- links like #t-1234 or #o3 ---------- */
function route(){const h=location.hash.slice(1),m=h.match(/^t-(\d+)$/);
  if(m){const k=+m[1]-1;if(k>=0&&k<N){const i=k%C,j=(k/C)|0;focusAt((i+.5)/C,(j+.5)/R,10);show(()=>tileView(i,j))}return}
  const sp=SPOTS.find(x=>x.id===h);if(sp){focusAt(sp.x/W,sp.y/H,4);show(()=>spotView(sp))}}
addEventListener('hashchange',route);

/* ---------- start ---------- */
setLang(guessLang(null));tick();setInterval(tick,1000);show(intro);paintAll();load();
fetch('/api/geo').then(r=>r.ok?r.json():null).then(g=>{if(!g)return;if(g.tz)tz=g.tz;let saved=null;try{saved=localStorage.getItem('lang')}catch(e){}if(!saved&&g.country)setLang(guessLang(g.country));cdLabel();tick()}).catch(()=>{});
}
