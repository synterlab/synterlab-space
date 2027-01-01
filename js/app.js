
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// language toggle EN / Mandarin
function setLang(l){document.documentElement.lang=l==='zh'?'zh-CN':'en';
 $$('[data-en]').forEach(e=>{e.innerHTML=l==='zh'?e.dataset.zh:e.dataset.en});
 $$('.lang button').forEach(b=>b.classList.toggle('on',b.dataset.l===l));
 try{localStorage.setItem('synter-lang',l)}catch(e){}}
$$('.lang button').forEach(b=>b.onclick=()=>setLang(b.dataset.l));
setLang((()=>{try{return localStorage.getItem('synter-lang')||'en'}catch(e){return 'en'}})());
// mobile nav
const bg=$('.burger'); if(bg) bg.onclick=()=>$('nav').classList.toggle('open');
// reveal
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.12});
$$('.reveal').forEach(e=>io.observe(e));
// oscilloscope hero + synth pads (real WebAudio)
let AC=null,analyser=null,level=0;
function audio(){if(AC)return AC;AC=new (window.AudioContext||window.webkitAudioContext)();
 analyser=AC.createAnalyser();analyser.fftSize=2048;analyser.connect(AC.destination);return AC}
const cv=$('#scope');
if(cv){const ctx=cv.getContext('2d');let t=0,px=.5,py=.5;
 addEventListener('pointermove',e=>{px=e.clientX/innerWidth;py=e.clientY/innerHeight});
 (function draw(){requestAnimationFrame(draw);t+=.016;
  const w=cv.width=cv.offsetWidth*devicePixelRatio,h=cv.height=cv.offsetHeight*devicePixelRatio;
  ctx.clearRect(0,0,w,h);
  // grid
  ctx.strokeStyle='rgba(255,255,255,.055)';ctx.lineWidth=1;
  for(let x=0;x<w;x+=72*devicePixelRatio){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,h);ctx.stroke()}
  for(let y=0;y<h;y+=72*devicePixelRatio){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke()}
  let data=null;if(analyser){data=new Uint8Array(analyser.fftSize);analyser.getByteTimeDomainData(data)}
  for(let layer=0;layer<3;layer++){ctx.beginPath();
   ctx.strokeStyle=layer===0?'rgba(245,245,242,.95)':layer===1?'rgba(245,245,242,.32)':'rgba(245,245,242,.14)';
   ctx.lineWidth=(layer===0?2.2:1.2)*devicePixelRatio;
   for(let x=0;x<=w;x+=4){const u=x/w;let y;
    if(data&&level>0.02){const v=(data[Math.floor(u*data.length)]-128)/128;y=h*.42+v*h*.34}
    else{const amp=(0.05+py*.10)*(1-layer*.28);
     y=h*.42+Math.sin(u*9+t*1.7+layer*1.3)*h*amp*Math.sin(u*Math.PI)
        +Math.sin(u*23-t*2.6+layer)*h*amp*.35*Math.sin(u*Math.PI)}
    x===0?ctx.moveTo(x,y):ctx.lineTo(x,y)}
   ctx.stroke()}
  level*=.94;})()}
const notes=[['C4',261.63,'宫'],['D4',293.66,'商'],['E4',329.63,'角'],['G4',392.00,'徵'],
 ['A4',440.00,'羽'],['C5',523.25,'宫'],['D5',587.33,'商'],['E5',659.25,'角']];
let played=0;
$$('.pad').forEach((p,i)=>{p.onclick=()=>{const ac=audio();if(ac.state==='suspended')ac.resume();
 const [name,f,zh]=notes[i];const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),fl=ac.createBiquadFilter();
 o.type='sine';o.frequency.value=f;o2.type='triangle';o2.frequency.value=f*2;
 const g2=ac.createGain();g2.gain.value=.16;fl.type='lowpass';fl.frequency.value=2400;
 g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(.34,ac.currentTime+.02);
 g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+1.6);
 o.connect(fl);o2.connect(g2);g2.connect(fl);fl.connect(g);g.connect(analyser);
 o.start();o2.start();o.stop(ac.currentTime+1.7);o2.stop(ac.currentTime+1.7);
 level=1;played++;p.classList.add('hit');setTimeout(()=>p.classList.remove('hit'),260);
 const r=$('#readout');if(r)r.innerHTML='<span>NOTE <b>'+name+' '+zh+'</b></span><span>FREQ <b>'+f.toFixed(2)+' Hz</b></span><span>PLAYED <b>'+played+'</b></span><span data-en="Sound generated live in your browser" data-zh="声音在你的浏览器中实时生成">'+(document.documentElement.lang.startsWith('zh')?'声音在你的浏览器中实时生成':'Sound generated live in your browser')+'</span>';}});
