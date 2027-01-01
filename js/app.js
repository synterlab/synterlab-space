
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// language toggle EN / Mandarin
function setLang(l){document.documentElement.lang=l==='zh'?'zh-CN':'en';
 $$('[data-en]').forEach(e=>{e.innerHTML=l==='zh'?e.dataset.zh:e.dataset.en});
 $$('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));
 try{localStorage.setItem('synter-lang',l)}catch(e){}}
$$('.lang button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
setLang((()=>{try{return localStorage.getItem('synter-lang')||'en'}catch(e){return 'en'}})());
// mobile nav
const bg=$('.burger'),nv=$('nav');
if(bg){bg.setAttribute('aria-expanded','false');
 bg.onclick=()=>{const o=nv.classList.toggle('open');bg.setAttribute('aria-expanded',o);bg.textContent=o?'✕':'☰'};
 nv.querySelectorAll('a').forEach(a=>a.onclick=()=>{nv.classList.remove('open');bg.textContent='☰';bg.setAttribute('aria-expanded','false')});
 addEventListener('keydown',e=>{if(e.key==='Escape'){nv.classList.remove('open');bg.textContent='☰'}})}
// scroll progress + header shade, rAF-throttled
const prog=$('#progress'),hdr=$('#hdr');let ticking=false;
addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{
 const max=document.documentElement.scrollHeight-innerHeight;
 if(prog)prog.style.transform='scaleX('+(max>0?scrollY/max:0)+')';
 if(hdr)hdr.classList.toggle('scrolled',scrollY>24);ticking=false})},{passive:true});
// reveal
const io=new IntersectionObserver(es=>es.forEach((e,i)=>{if(e.isIntersecting){e.target.style.transitionDelay=(i%3)*70+'ms';e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1,rootMargin:'0px 0px -6% 0px'});
$$('.reveal').forEach(e=>io.observe(e));
// oscilloscope hero + synth pads (real WebAudio)
let AC=null,analyser=null,level=0;
function audio(){if(AC)return AC;AC=new (window.AudioContext||window.webkitAudioContext)();
 analyser=AC.createAnalyser();analyser.fftSize=2048;analyser.connect(AC.destination);return AC}
const cv=$('#scope');
if(cv){const ctx=cv.getContext('2d');let t=0,px=.5,py=.5,tx=.5,ty=.5,W=0,H=0,visible=true;
 const DPR=Math.min(devicePixelRatio||1,2);
 function resize(){const w=Math.round(cv.offsetWidth*DPR),h=Math.round(cv.offsetHeight*DPR);
  if(w!==W||h!==H){W=cv.width=w;H=cv.height=h}}
 resize();addEventListener('resize',resize,{passive:true});
 addEventListener('pointermove',e=>{tx=e.clientX/innerWidth;ty=e.clientY/innerHeight},{passive:true});
 new IntersectionObserver(es=>visible=es[0].isIntersecting).observe(cv);
 (function draw(){requestAnimationFrame(draw);if(!visible||document.hidden)return;t+=.016;
  px+=(tx-px)*.045;py+=(ty-py)*.045;
  const w=W,h=H;if(!w||!h)return;
  ctx.clearRect(0,0,w,h);
  ctx.strokeStyle='rgba(255,255,255,.055)';ctx.lineWidth=1;
  const step=72*DPR;
  for(let x=0;x<w;x+=step){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
  for(let y=0;y<h;y+=step){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  let data=null;if(analyser){data=new Uint8Array(analyser.fftSize);analyser.getByteTimeDomainData(data)}
  const mid=h*(w<h?.30:.40);
  for(let layer=0;layer<3;layer++){ctx.beginPath();
   ctx.strokeStyle=layer===0?'rgba(245,245,242,.95)':layer===1?'rgba(245,245,242,.32)':'rgba(245,245,242,.14)';
   ctx.lineWidth=(layer===0?2.2:1.2)*DPR;
   for(let x=0;x<=w;x+=4*DPR){const u=x/w;let y;
    if(data&&level>0.02){const v=(data[Math.floor(u*data.length)]-128)/128;y=mid+v*h*.32}
    else{const amp=(0.05+py*.10)*(1-layer*.28);
     y=mid+Math.sin(u*9+t*1.7+layer*1.3)*h*amp*Math.sin(u*Math.PI)
        +Math.sin(u*23-t*2.6+layer)*h*amp*.35*Math.sin(u*Math.PI)}
    x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}
   ctx.stroke()}
  level*=.94;})()}
const notes=[['C4',261.63,'宫'],['D4',293.66,'商'],['E4',329.63,'角'],['G4',392.00,'徵'],
 ['A4',440.00,'羽'],['C5',523.25,'宫'],['D5',587.33,'商'],['E5',659.25,'角']];
let played=0;
$$('.pad').forEach((p,i)=>{p.addEventListener('pointerdown',()=>{const ac=audio();if(ac.state==='suspended')ac.resume();
 const [name,f,zh]=notes[i];const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();
 o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2;
 const g2=ac.createGain();g2.gain.value=.16;fl.type='lowpass';fl.frequency.value=2400;
 g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(.34,ac.currentTime+.02);
 g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.6);
 o.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(g);g.connect(analyser);
 o.start();o2.start();o.stop(ac.currentTime+1.7);o2.stop(ac.currentTime+1.7);
 level=1;played++;p.classList.add('hit');setTimeout(()=>p.classList.remove('hit'),260);
 const r=$('#readout');if(r)r.innerHTML='<span>NOTE <b>'+name+' '+zh+'</b></span><span>FREQ <b>'+f.toFixed(2)+' Hz</b></span><span>PLAYED <b>'+played+'</b></span><span data-en="Sound generated live in your browser" data-zh="声音在你的浏览器中实时生成">'+(document.documentElement.lang.startsWith('zh')?'声音在你的浏览器中实时生成':'Sound generated live in your browser')+'</span>';});});
