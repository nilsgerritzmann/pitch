{
const $=s=>document.querySelector(s),pick=a=>a[Math.floor(Math.random()*a.length)],calm=matchMedia('(prefers-reduced-motion: reduce)');
// Paletten: tief, leuchtend, Glanz
const P={silber:['#1d1f26','#70747f','#f4f5f8'],daemmer:['#3415c9','#f07ad8','#fff1fb'],duene:['#8f2a06','#ff8a2b','#fff0c9'],ozean:['#0b2fae','#2fa6ff','#e6f7ff'],wald:['#04513f','#22d39a','#e4fff4'],glut:['#7d0b2c','#ff4d5e','#ffe3dc']};
// ---------- Lehrplan: jede Klasse hat ihre Farbe und vier Lektionen ----------
const AREA={ton:'Notes',intervall:'Intervals',akkord:'Chords',freq:'Frequencies',test:'Exam'};
const K=[
 {n:'Listen',p:'daemmer',l:'Big differences, plenty of help.',ton:[0,4,7],intervall:[4,5,7,12],akkord:['dur','moll'],freq:{db:13,tol:1},
  d:{ton:'A C major chord to settle in, then C, E or G.',intervall:'Third, fourth, fifth and octave.',akkord:'Tell major from minor.',freq:'Find a strong boost, roughly.'}},
 {n:'Place',p:'ozean',l:'More notes, smaller steps.',ton:[0,2,4,5,7,9,11],intervall:[1,2,3,4],akkord:['dur','moll','sus'],freq:{db:11,tol:.5},
  d:{ton:'The seven notes of the scale, in changing keys.',intervall:'Seconds and thirds, minor and major.',akkord:'Major, minor and sus4.',freq:'Find the boost to within an octave.'}},
 {n:'Distinguish',p:'wald',l:'Similar sounds, side by side.',ton:[...Array(12).keys()],intervall:[3,4,8,9],akkord:['dur','moll','verm','ueber'],freq:{db:10,tol:.25},
  d:{ton:'All twelve notes, in any key.',intervall:'Thirds and sixths.',akkord:'Diminished and augmented join in.',freq:'To within half an octave.'}},
 {n:'Refine',p:'duene',l:'Two octaves, seventh chords, subtle changes.',ton:[...Array(24).keys()],intervall:[1,2,3,4,5,6,7,8,9,10,11,12],akkord:['maj7','dom7','moll7','halb'],freq:{db:8,tol:.25,cut:1},
  d:{ton:'Twelve notes across two octaves.',intervall:'Every interval, up and down.',akkord:'Four kinds of seventh chord.',freq:'A gentle boost or a cut.'}},
 {n:'Master',p:'glut',l:'No reference, just your ear.',ton:[...Array(12).keys()],intervall:[1,2,3,4,5,6,7,8,9,10,11,12],akkord:['grund','um1','um2'],freq:{db:6,tol:1/6},
  d:{ton:'No chord to guide you.',intervall:'Both notes at once.',akkord:'Root position and inversions.',freq:'To within a third of an octave.'}}];
const rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
// ---------- Licht ----------
const cv=$('#gl'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const FS=`precision highp float;uniform vec2 R;uniform float T,L,E,X,G,A,F,D,H;uniform vec3 a,b,c;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 uv=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/max(R.y,R.x*.62);float t=T*.1;
 float d=length(p),ring=sin(d*26.-A*11.)*exp(-A*1.9)*exp(-abs(d-A*.55)*5.)*1.6;
 vec2 q=mat2(.83,-.56,.56,.83)*p*1.25;
 q.x+=.34*sin(q.y*1.5+t*1.6)+.13*sin(q.y*3.1-t*1.3+q.x*1.7);q.y+=.24*sin(q.x*1.9-t*1.1);
 float s1=q.x*F*6.283+1.1*sin(q.y*2.1+t*1.9)+.5*sin(q.x*4.+q.y*3.-t*1.5);
 float m1=.5+.5*sin(q.y*2.6+s1*.32-t*2.1);
 float bump=exp(-pow((uv.x-X)/.085,2.)),env=exp(-pow((uv.y-.42)*2.5,2.));
 float v=uv.y-.33-.3*bump*env*G;
 float s2=v*F*17.+.55*sin(uv.x*5.+t*4.)+.35*sin(uv.x*11.-t*5.+uv.y*6.);
 float m2=(.25+.75*bump*abs(G))*exp(-pow((uv.y-.3)*2.3,2.))*1.35*smoothstep(.57,.43,uv.y);
 float s=mix(s1,s2,E)+ring+L*.42*sin(mix(q.y,uv.x,E)*13.+T*9.)*(.5+.5*sin(mix(q.y,uv.x,E)*4.-T*2.));
 float m=mix(m1*m1*(3.-2.*m1),m2,E);
 float w=.5+.5*sin(s),fold=pow(w,2.2),crest=pow(w,11.),edge=pow(w,70.);
 float th=.78+.22*sin(s*19.+sin(mix(q.y,uv.x,E)*9.)*2.);
 vec3 col=a*fold*.55*m+b*crest*.85*m*th+c*edge*m*m*1.15+b*ring*ring*.12;
 col+=a*.05*(1.-d);col*=1.+L*.7;
 col*=mix(1.,smoothstep(.0,.62,length((uv-vec2(.5,.56))*vec2(1.,1.25)))*.85+.13,D);
 col*=smoothstep(1.25,.25,d);col*=1.-H*.86*smoothstep(1.,.35,length((uv-vec2(.16,.3))*mix(vec2(1.,1.5),vec2(1.7,2.5),step(1.,R.x/R.y))+(R.x<R.y?vec2(-.2,-.33):vec2(0.))));
 col=vec3(.0033)+col;col=pow(col/(1.+col*.35),vec3(1./2.2));col+=(h21(gl_FragCoord.xy+fract(T)*61.)-.5)*.022;
 gl_FragColor=vec4(col,1.);}`;
let U={},ok=false;
if(gl){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x},g=gl.createProgram();
 gl.attachShader(g,sh(gl.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));gl.attachShader(g,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(g);ok=gl.getProgramParameter(g,gl.LINK_STATUS);
 if(ok){gl.useProgram(g);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(g,0,'v');const l=gl.getAttribLocation(g,'v');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const n of 'RTLEXGAFDHabc')U[n]=gl.getUniformLocation(g,n)}}
if(!ok)cv.style.background='radial-gradient(circle at 70% 40%,#3a3c46,#0b0b0b 60%)';
// Ist- und Zielwerte, alles gleitet
const now={E:0,X:.5,G:1,F:1.5,D:0,H:1,L:0,pal:P.daemmer.map(rgb)},to={E:0,X:.5,G:1,F:1.5,D:0,H:1,pal:P.daemmer.map(rgb)};
let hit=-9,T=20,last=0,px=0,slow=0,q=1;
const pal=n=>to.pal=P[n].map(rgb),pulse=()=>hit=T;
function size(){const r=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.round(cv.clientWidth*r);cv.height=Math.round(cv.clientHeight*r);if(ok)gl.viewport(0,0,cv.width,cv.height)}
function frame(ms){requestAnimationFrame(frame);if(!ok||document.hidden)return;const dt=Math.min(.05,(ms-last)/1e3||.016);last=ms;
 if(dt>.034){if(++slow>40&&q>.5){q*=.75;slow=0;size()}}else slow=Math.max(0,slow-1);
 T+=calm.matches?0:dt;const k=1-Math.exp(-dt*3.2);for(const n of 'EGFDH')now[n]+=(to[n]-now[n])*k;now.X+=(to.X-now.X)*(1-Math.exp(-dt*14));
 now.L+=((calm.matches?0:level())-now.L)*(1-Math.exp(-dt*12));now.pal.forEach((c,i)=>c.forEach((v,j)=>c[j]+=(to.pal[i][j]-v)*(1-Math.exp(-dt*2.6))));
 gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,T);for(const n of 'LEXGFDH')gl.uniform1f(U[n],now[n]);gl.uniform1f(U.A,Math.min(9,T-hit));'abc'.split('').forEach((n,i)=>gl.uniform3fv(U[n],now.pal[i]));gl.drawArrays(gl.TRIANGLES,0,3)}
// ---------- Klang: Flügelaufnahmen und zwei gemischte Musikschleifen aus sound/ ----------
const PN=[48,51,54,57,60,63,66,69,72,75,78,81,84,87],SONG=[['abend',516293,82],['fahrt',378000,112]],raw={},smp={};
const load=n=>raw[n]??=fetch(`sound/${n}.mp3`).then(r=>{if(!r.ok)throw Error(n);return r.arrayBuffer()});
PN.forEach(n=>load('p'+n).catch(()=>{}));
let ac,an,buf,room,bus,loop,clock,tok=0,songN=0;
const sample=n=>smp[n]??=load(n).then(b=>ac.decodeAudioData(b.slice(0)));
function audio(){if(!ac){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}ac=new(window.AudioContext||window.webkitAudioContext)();an=ac.createAnalyser();an.fftSize=512;buf=new Uint8Array(512);
  const lim=ac.createDynamicsCompressor();lim.threshold.value=-5;lim.ratio.value=12;lim.attack.value=.003;lim.release.value=.2;lim.connect(an);an.connect(ac.destination);audio.out=lim;
  // kleiner, warmer Raum
  const r=ac.sampleRate,ir=ac.createBuffer(2,Math.round(r*1.8),r);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<d.length;i++){const t=i/r;y+=(.5*Math.exp(-t*2)+.05)*(Math.random()*2-1-y);d[i]=y*Math.exp(-t*3.9)*Math.min(1,t/.014)}}
  room=ac.createConvolver();room.buffer=ir;const g=ac.createGain();g.gain.value=.5;room.connect(g).connect(lim);SONG.forEach(s=>load(s[0]).catch(()=>{}))}if(ac.state!=='running')ac.resume().catch(()=>{});return Promise.all(PN.map(n=>sample('p'+n)))}
function level(){if(!an)return 0;an.getByteTimeDomainData(buf);let s=0;for(const v of buf)s+=(v-128)**2;return Math.min(1,Math.sqrt(s/512)/24)}
function stop(){tok++;clearInterval(clock);if(bus){const b=bus;b.gain.setTargetAtTime(0,ac.currentTime,.07);setTimeout(()=>b.disconnect(),700);bus=null}if(loop){const l=loop;loop=null;setTimeout(()=>l.s.forEach(x=>x.stop()),650)}}
function fresh(wet=true){stop();bus=ac.createGain();bus.connect(audio.out);if(wet)bus.connect(isPad()?bigRoom():room)}
async function tone(m,t,l=2.6,v=1,pan=0){if(isPad()){if(bus)pad(m,t,l,v,pan);return}
 const out=bus,my=tok,at=ac.currentTime+.06+t,n=PN.reduce((a,b)=>Math.abs(b-m)<Math.abs(a-m)?b:a),B=await sample('p'+n);if(my!==tok||!out)return;
 const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner(),when=Math.max(at,ac.currentTime+.01);s.buffer=B;s.playbackRate.value=2**((m-n)/12);p.pan.value=pan;g.gain.value=1.85*v;g.gain.setTargetAtTime(0,when+l,.13);s.connect(g).connect(p).connect(out);s.start(when);s.stop(when+l+1)}
// Flächen: Schwingungen leicht verstimmt (nach oben und unten gleich, damit die Tonhöhe stimmt), weicher Filter, großer Raum
const SOUNDS={piano:['Piano','Recorded grand piano'],warm:['Warm pad','Soft and full'],air:['Airy pad','Light, with a breath'],glass:['Glass pad','Clear, with a slow shimmer']};
const PAD={
 warm:{g:.065,a:.09,r:.35,cut:[2.2,5.5],o:[['sawtooth',1,-7,.5,-.7],['sawtooth',1,7,.5,.7],['sawtooth',1,-3,.5,.3],['sawtooth',1,3,.5,-.3],['sine',1,0,1.5,0]]},
 air:{g:.105,a:.14,r:.45,cut:[5,9],breath:.5,o:[['triangle',1,-5,.8,-.6],['triangle',1,5,.8,.6],['sine',2,-4,.22,.5],['sine',2,4,.22,-.5]]},
 glass:{g:.085,a:.05,r:.6,cut:[12,12],shimmer:4.2,o:[['sine',1,-2,.8,-.3],['sine',1,2,.8,.3],['sine',2,0,.34,.6],['sine',3,0,.16,-.6],['sine',5,0,.05,.4]]}};
const isPad=()=>!!PAD[voice];
let hall,hiss;
function bigRoom(){if(hall)return hall;const r=ac.sampleRate,n=Math.round(r*3.4),ir=ac.createBuffer(2,n,r);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let y=0;for(let i=0;i<n;i++){const t=i/r;y+=(.42*Math.exp(-t*1.2)+.04)*(Math.random()*2-1-y);d[i]=y*Math.exp(-t*1.9)*Math.min(1,t/.04)}}
 const k=ac.createConvolver(),g=ac.createGain();k.buffer=ir;g.gain.value=.55;k.connect(g).connect(audio.out);hiss=ac.createBuffer(1,r*2,r);const h=hiss.getChannelData(0);for(let i=0;i<h.length;i++)h[i]=Math.random()*2-1;return hall=k}
function pad(m,t,l,v,pan){const S=PAD[voice],f=440*2**((m-69)/12),s=ac.currentTime+.06+t,end=s+l+S.r*5,env=ac.createGain(),lp=ac.createBiquadFilter(),keep=(440/f)**.25;
 lp.type='lowpass';lp.Q.value=.3;lp.frequency.setValueAtTime(Math.min(14000,f*S.cut[0]),s);lp.frequency.linearRampToValueAtTime(Math.min(14000,f*S.cut[1]),s+Math.min(l,1.6));
 env.gain.setValueAtTime(0,s);env.gain.linearRampToValueAtTime(S.g*v*keep,s+S.a);env.gain.setTargetAtTime(0,s+l,S.r);lp.connect(env).connect(bus);
 for(const[ty,mul,det,g,p]of S.o){const o=ac.createOscillator(),a=ac.createGain(),q=ac.createStereoPanner();o.type=ty;o.frequency.value=f*mul;o.detune.value=det;a.gain.value=g;q.pan.value=Math.max(-1,Math.min(1,p*.7+pan));o.connect(a).connect(q).connect(lp);
  if(S.shimmer){const w=ac.createOscillator(),d=ac.createGain();w.frequency.value=S.shimmer*(1+p*.12);d.gain.value=g*.28;w.connect(d).connect(a.gain);w.start(s);w.stop(end)}o.start(s);o.stop(end)}
 if(S.breath){const n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=hiss;n.loop=true;b.type='bandpass';b.frequency.value=f*2;b.Q.value=14;g.gain.value=S.breath;n.connect(b).connect(g).connect(lp);n.start(s);n.stop(end)}}
const chord=(a,t,l,v=.72,roll=.011)=>a.forEach((m,i)=>tone(m,t+i*roll,l-i*roll,v*(i?.92:1),-.24+.48*i/(a.length-1)));
const C={dur:[0,4,7,12],moll:[0,3,7,12],sus:[0,5,7,12],verm:[0,3,6,12],ueber:[0,4,8,12],maj7:[0,4,7,11],dom7:[0,4,7,10],moll7:[0,3,7,10],halb:[0,3,6,10],grund:[0,4,7],um1:[4,7,12],um2:[7,12,16]};
function notes(k,a=k.a,slow){const z=isPad()?1.4:1;if(k.t==='akkord'){const c=C[a].map(x=>k.r+x);if(slow){c.forEach((m,i)=>tone(m,i*.26*z,isPad()?.3:1.5,.8));chord(c,(c.length*.26+.25)*z,3)}else chord(c,0,3.2)}
 if(k.t==='intervall'){const u=k.r+a*(k.dir||1);if(k.both&&!slow){tone(k.r,0,3,.85,-.15);tone(u,.008,3,.85,.15)}else{tone(k.r,0,.85*z,1.45);tone(u,.85*z+(isPad()?.1:0),2.6,1.5)}}
 if(k.t==='ton'){const b=base(k.key),n=b+a;if(!k.ref){tone(n,0,3,1.5);return}
  if(!slow){chord([b-12,b,b+4,b+7],0,1.35,.5);tone(n,isPad()?2.3:1.75,2.8,1.5);return}
  // Auflösung: über die Tonleiter zum nächsten Grundton
  const o=Math.floor(a/12)*12,r=a-o,S=[0,2,4,5,7,9,11],way=r<=6?S.filter(x=>x<r).reverse():[...S.filter(x=>x>r),12],g=.36*z;
  tone(n,0,way.length?g*1.7:3,1.5);way.forEach((x,i)=>tone(b+o+x,g*1.9+i*g,i===way.length-1?2.4:g*.9,i===way.length-1?1.5:1.1))}}
const rms=b=>{let s=0,n=0;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c)){s+=v*v;n++}return Math.sqrt(s/n)},gainTo=(b,t)=>{const g=t/rms(b);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=g}return b};
// Die Datei hat rund um die Schleife etwas Luft, deshalb ist jedes Stück der Länge N nahtlos
const loops={};async function song(i){if(loops[i])return loops[i];const[n,N,bpm]=SONG[i],B=await sample(n),r=B.sampleRate,L=Math.round(N*r/44100),o=Math.round(.06*r),S=ac.createBuffer(2,L,r);for(let c=0;c<2;c++)S.copyToChannel(B.getChannelData(c).subarray(o,o+L),c);return loops[i]={b:gainTo(S,.075),bar:240/bpm}}
async function eqLoop(k,f=k.a){fresh(false);const my=tok,out=bus;const{b:A,bar}=await song(k.song);if(my!==tok)return;const n=A.length,c=new OfflineAudioContext(2,n*2,A.sampleRate),s=c.createBufferSource(),p=c.createBiquadFilter();s.buffer=A;s.loop=true;p.type='peaking';p.frequency.value=f;p.gain.value=k.db;p.Q.value=1.3;s.connect(p).connect(c.destination);s.start();
 const R=await c.startRendering();if(my!==tok)return;const B=ac.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++)B.copyToChannel(R.getChannelData(c).subarray(n),c);gainTo(B,.075);
 loop={s:[],g:[]};[A,B].forEach((b,i)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=i?0:1;s.connect(g).connect(out);s.start(ac.currentTime+.05);loop.s.push(s);loop.g.push(g)});
 let on=0;const sw=()=>{on=1-on;if(!loop)return;loop.g.forEach((g,i)=>g.gain.setTargetAtTime(i===on?1:0,ac.currentTime,.015));mark(on)};mark(0);clock=setInterval(sw,bar*1e3)}
const mark=on=>document.querySelectorAll('.ab b').forEach((b,i)=>b.classList.toggle('on',i===on));
// ---------- Runde ----------
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],NP=['daemmer','glut','duene','wald','ozean'];
// Tonart: key ist der Grundton (0 = C), a der Abstand dazu. Nur Klasse 1 und Klasse 5 bleiben auf C.
const FLAT=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],KEYS=[0,1,2,3,4,5,7,8,9,10,11];
const spell=(key,a)=>([1,3,5,8,10].includes(key)?FLAT:NN)[(key+a)%12],base=key=>60+(key>6?key-12:key);
const DEG=['Root','Flat second','Second','Flat third','Third','Fourth','Sharp fourth','Fifth','Flat sixth','Sixth','Flat seventh','Seventh'],DS=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const IV={1:'Minor second',2:'Major second',3:'Minor third',4:'Major third',5:'Fourth',6:'Tritone',7:'Fifth',8:'Minor sixth',9:'Major sixth',10:'Minor seventh',11:'Major seventh',12:'Octave'};
// Name, Farbe, Erklärung
const CH={dur:['Major','duene','Bright, because the third is major.','Maj'],moll:['Minor','ozean','Dark, because the third is minor.','Min'],sus:['Sus4','wald','Floating: a fourth replaces the third.','Sus'],verm:['Diminished','daemmer','Tight and tense, two minor thirds.','Dim'],ueber:['Augmented','glut','Wide and open, two major thirds.','Aug'],maj7:['Maj7','duene','Soft, with a major seventh.','Maj7'],dom7:['Dominant 7','glut','Wants to resolve: major with a minor seventh.','7'],moll7:['Minor 7','ozean','Calm: minor with a minor seventh.','m7'],halb:['Half-diminished','daemmer','Dark and restless.','ø'],grund:['Root position','duene','The root is at the bottom.','Root'],um1:['1st inversion','wald','The third is at the bottom.','1st'],um2:['2nd inversion','ozean','The fifth is at the bottom.','2nd']};
const LO=100,HI=10000,fOf=v=>LO*(HI/LO)**v,vOf=f=>Math.log(f/LO)/Math.log(HI/LO),ft=f=>f>=1000?(Math.round(f/100)/10)+' kHz':Math.round(f/10)*10+' Hz';
const FQ=[200,400,800,1600,3200,6400];
// ---------- Lernstand, nur auf diesem Gerät ----------
// done: beste Runde je Lektion · stat: [richtig, gesamt] je Klang · conf: was statt dessen gehört wurde · rep: Wiederholung [Tag, Stufe] · days: [richtig, gesamt] je Tag
const KEY='pitch.v1',TYPES={ton:[...Array(12).keys()].map(String),abs:[...Array(12).keys()].map(String),intervall:Object.keys(IV),akkord:Object.keys(CH),freq:FQ.map(String)};
const int=x=>Number.isInteger(x)&&x>=0&&x<1e7,pair=x=>Array.isArray(x)&&int(x[0])&&int(x[1])&&x[0]<=x[1]&&x[1]>0?[x[0],x[1]]:null;
// Nur Bekanntes übernehmen, auch aus einer fremden Sicherungsdatei
function clean(r){r=r&&typeof r==='object'?r:{};const o={v:1,intro:!!r.intro,phones:!!r.phones,klasse:K[r.klasse]?+r.klasse:0,area:Object.hasOwn(AREA,r.area)?r.area:'akkord',sound:Object.hasOwn(SOUNDS,r.sound)?r.sound:'piano',done:[],stat:{},conf:{},rep:{},days:{}};
 for(let c=0;c<5;c++){o.done[c]={};for(const a in AREA){const n=r.done?.[c]?.[a];if(int(n)&&n<=10)o.done[c][a]=n}}
 for(const t in TYPES){o.stat[t]={};o.conf[t]={};o.rep[t]={};for(const a of TYPES[t]){const s=pair(r.stat?.[t]?.[a]),q=r.rep?.[t]?.[a];if(s)o.stat[t][a]=s;if(Array.isArray(q)&&int(q[0])&&int(q[1])&&q[1]<5)o.rep[t][a]=[q[0],q[1]];for(const b of TYPES[t]){const n=r.conf?.[t]?.[a]?.[b];if(int(n)&&n&&a!==b)(o.conf[t][a]??={})[b]=n}}}
 for(const d in r.days||{}){const x=pair(r.days[d]);if(/^\d{5}$/.test(d)&&x)o.days[d]=x}return o}
const saved=clean((()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){}})()),{done,stat,conf,rep,days}=saved;
const dump=()=>JSON.stringify({v:1,klasse,area,done,stat,conf,rep,days,sound:voice,phones:saved.phones,intro:true}),save=()=>{try{localStorage.setItem(KEY,dump())}catch(e){}};
const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),STEP=[1,3,7,14,30];
const typ=k=>k.t==='ton'&&!k.ref?'abs':k.t,near=f=>FQ.reduce((a,b)=>Math.abs(Math.log2(b/f))<Math.abs(Math.log2(a/f))?b:a),item=(k,a)=>String(k.t==='freq'?near(a):k.t==='ton'?a%12:a);
function learn(k,ok){const t=typ(k),a=item(k,k.a),D=day(),s=stat[t][a]??=[0,0],d=days[D]??=[0,0];s[1]++;d[1]++;
 if(ok){s[0]++;d[0]++;const r=rep[t][a];if(r&&r[0]<=D){if(r[1]>=4)delete rep[t][a];else rep[t][a]=[D+STEP[r[1]+1],r[1]+1]}}
 else{rep[t][a]=[D+1,0];const b=item(k,k.said);if(a!==b){const c=conf[t][a]??={};c[b]=(c[b]||0)+1}}save()}
// Was heute dran ist, mit der Klasse, in der es vorkommt
const home=(t,a)=>{const has=c=>t==='freq'||(K[c][t]||[]).some(x=>String(t==='ton'?x%12:x)===a);return t==='abs'?4:has(klasse)&&!(t==='ton'&&klasse===4)?klasse:[0,1,2,3,4].find(has)};
const due=area=>Object.keys(rep).filter(t=>t===area||t==='abs'&&area==='ton').flatMap(t=>Object.entries(rep[t]).filter(([,r])=>r[0]<=day()).sort((x,y)=>x[1][0]-y[1][0]).map(([a])=>({a:t==='akkord'?a:+a,c:home(t,a)}))).filter(x=>x.c<=top_());
const dueArea=()=>['ton','intervall','akkord','freq'].map(a=>[a,due(a).length]).filter(x=>x[1]).sort((x,y)=>y[1]-x[1])[0]?.[0];
// Eine Klasse öffnet sich erst mit der bestandenen Prüfung der Klasse davor
const PASS=8,top_=()=>{let c=0;while(c<4&&done[c].test>=PASS)c++;return c};
let voice=saved.sound,klasse=Math.min(saved.klasse,top_()),area=saved.area,focus=null,Q=[],i=0,res=[],val=.5,timer,state='today';
const words=(t,o=0)=>t.split(' ').map((w,j)=>`<span class="w" style="--i:${j+o}">${w}</span>`).join(' ');
const name=k=>k.t==='akkord'?CH[k.a][0]:k.t==='ton'?spell(k.key,k.a):k.t==='intervall'?(k.short&&k.a<5?'Third':IV[k.a]):ft(k.a);
const color=k=>k.t==='akkord'?CH[k.a][1]:k.t==='ton'?NP[k.a%5]:k.t==='intervall'?NP[(k.a+2)%5]:(k.a<500?'glut':k.a<2500?'duene':'daemmer');
// Icons: Lucide (ISC-Lizenz, lucide.dev)
const IC={backup:'<path d="M12 3v12"/><path d="m17 8-5-5-5 5"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',
 restore:'<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
 gear:'<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
 warm:'<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9"/>',
 air:'<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
 glass:'<path d="M10.5 3 8 9l4 13 4-13-2.5-6"/><path d="M17 3a2 2 0 0 1 1.6.8l3 4a2 2 0 0 1 .013 2.382l-7.99 10.986a2 2 0 0 1-3.247 0l-7.99-10.986A2 2 0 0 1 2.4 7.8l2.998-3.997A2 2 0 0 1 7 3z"/><path d="M2 9h20"/>',
 today:'<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
 classes:'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
 progress:'<path d="M5 21v-6"/><path d="M12 21V3"/><path d="M19 21V9"/>',
 ton:'<path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19"/><circle cx="18" cy="16" r="3"/><circle cx="6" cy="19" r="3"/>',
 intervall:'<path d="M12 2v20"/><path d="m8 18 4 4 4-4"/><path d="m8 6 4-4 4 4"/>',
 akkord:'<path d="M10 13v4"/><path d="M14 13v4"/><path d="M18 13v4"/><path d="M2 13h20"/><path d="M22 11.5A3.5 3.5 0 0 0 18.5 8a3.52 3.52 0 0 1-3.173-2A7 7 0 0 0 2 9v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2z"/><path d="M6 13v4"/>',
 freq:'<path d="M2 13a2 2 0 0 0 2-2V7a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0V4a2 2 0 0 1 4 0v13a2 2 0 0 0 4 0v-4a2 2 0 0 1 2-2"/>',
 test:'<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
 c0:'<path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0"/><path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4"/>',
 c1:'<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
 c2:'<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/>',
 c3:'<path d="M10 5H3"/><path d="M12 19H3"/><path d="M14 3v4"/><path d="M16 17v4"/><path d="M21 12h-9"/><path d="M21 19h-5"/><path d="M21 5h-7"/><path d="M8 10v4"/><path d="M8 12H3"/>',
 c4:'<path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/><path d="M5 21h14"/>',
 play:'<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
 next:'<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
 again:'<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
 cmp:'<path d="M8 3 4 7l4 4"/><path d="M4 7h16"/><path d="m16 21 4-4-4-4"/><path d="M20 17H4"/>',
 x:'<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
 lock:'<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 install:'<rect x="6" y="2" width="12" height="20" rx="2" ry="2"/><path d="M12 18h.01"/>',
 tour:'<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
 reset:'<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'};
const ic=n=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const nextArea=c=>Object.keys(AREA).find(a=>done[c][a]==null)||'test';
const calmDown=v=>{state=v;stop();clearTimeout(timer);to.E=0;to.F=1.5;to.G=1;to.D=0;to.H=v==='classes'?0:1;const n=$('#nav');n.hidden=v==='ask';n.querySelectorAll('button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))};
const desc=()=>area==='test'?`Ten questions from all four areas. Get eight right to ${klasse<4&&klasse===top_()?'open '+K[klasse+1].n:'pass the class'}.`:K[klasse].d[area]+(due(area).length?` ${due(area).length>1?due(area).length+' sounds':'One sound'} you missed earlier ${due(area).length>1?'come':'comes'} first.`:'');
const heroText=()=>`<h1>${words(AREA[area])}</h1><p class="soft">${desc()}</p><button class="pri" data-a="start">${ic('play')}Start</button>`;
function today(){calmDown('today');pal(K[klasse].p);
 $('#m').innerHTML=`<button class="ic gear" data-a="settings" aria-label="Settings">${ic('gear')}</button><section class="home"><div id="hero">${heroText()}</div><div class="panel"><button data-a="view" data-v="classes">Class ${klasse+1}, ${K[klasse].n}</button><div>${Object.keys(AREA).map(a=>{const n=done[klasse][a];return`<button data-a="area" data-v="${a}" aria-pressed="${a===area}"><em style="${n==null?'':`color:${P[K[klasse].p][1]}`}">${ic(a)}</em>${AREA[a]}<span>${due(a).length?due(a).length+' to repeat':n==null?'':n+' of 10'}</span></button>`}).join('')}</div></div></section>`}
function classes(){calmDown('classes');pal(K[klasse].p);
 const t=top_();$('#m').innerHTML=`<section class="cls">${K.map((k,j)=>{const shut=j>t,n=Object.keys(done[j]).length,[a,b,c]=P[k.p];return`<button data-a="klasse" data-v="${j}" class="${j===klasse?'on':shut?'shut':''}" style="--a:${a};--b:${b};--c:${c}">${ic(shut?'lock':'c'+j)}<b>${k.n}</b><span class="lang">${k.l}</span><span class="st">${shut?'After '+K[j-1].n:done[j].test>=PASS?'Passed':n?n+' of 5 lessons done':'Class '+(j+1)}</span></button>`}).join('')}</section>`}
const rate=x=>Math.round(x[0]/x[1]*100),lab=(t,a)=>t==='freq'?ft(+a):t==='akkord'?CH[a][0]:t==='ton'?DS[a]:t==='abs'?NN[a]:IV[a].replace('Minor ','m').replace('Major ','M').replace('second','2').replace('third','3').replace('sixth','6').replace('seventh','7').replace('Fourth','P4').replace('Tritone','TT').replace('Fifth','P5').replace('Octave','P8');
const say=(t,a)=>t==='freq'?ft(+a):t==='akkord'?CH[a][0]:t==='ton'?DEG[a]:t==='abs'?NN[a]:IV[a];
function weakest(){let w;for(const t in stat)for(const a in stat[t]){const x=stat[t][a];if(x[1]>=4&&rate(x)<85&&home(t,a)<=top_()&&(!w||rate(x)<rate(w.x)))w={t,a,x}}
 if(w){const m=Object.entries(conf[w.t][w.a]||{}).sort((x,y)=>y[1]-x[1])[0];if(m&&m[1]>1){w.b=m[0];w.n=m[1]}}return w}
// Kurve über Wochen (Montag bis Sonntag) und Übungstage dieser Woche
function weeks(){const wk=d=>Math.floor((d+3)/7),D=day(),now_=wk(D),W={};for(const d in days){const x=W[wk(+d)]??=[0,0];x[0]+=days[d][0];x[1]+=days[d][1]}
 const list=Object.keys(W).map(Number).filter(w=>w>now_-12&&w<=now_).sort((a,b)=>a-b);if(!list.length)return'';
 const mon=now_*7-3,ds=['M','T','W','T','F','S','S'].map((l,n)=>`<i class="${days[mon+n]?'on':''} ${mon+n===D?'now':''}">${l}</i>`).join(''),nd=[0,1,2,3,4,5,6].filter(n=>days[mon+n]).length;
 let c='<p class="soft">Your curve starts with your second week.</p>';
 if(list.length>1){const a=list[0],X=w=>14+(w-a)/(now_-a)*292,lo=Math.max(0,Math.min(...list.map(w=>rate(W[w])))-12),Y=w=>108-(rate(W[w])-lo)/(100-lo)*78,pt=list.map(w=>[X(w),Y(w)]),path=pt.map(([x,y],n)=>{if(!n)return`M${x} ${y}`;const[u,v]=pt[n-1],m=(u+x)/2;return`C${m} ${v} ${m} ${y} ${x} ${y}`}).join(''),f=list[0],l=list.at(-1),[g,h,k]=P[K[klasse].p];
  c=`<svg class="curve" viewBox="0 0 320 136" role="img" aria-label="Right answers: ${rate(W[f])} percent in the first week, ${rate(W[l])} percent in the latest"><defs><linearGradient id="cg"><stop stop-color="${g}"/><stop offset=".6" stop-color="${h}"/><stop offset="1" stop-color="${k}"/></linearGradient><filter id="cb" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></defs><path d="${path}" stroke="${h}" stroke-width="9" opacity=".65" filter="url(#cb)"/><path d="${path}" stroke="url(#cg)" stroke-width="3.5"/>${pt.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5"/>`).join('')}<text x="8" y="${Y(f)-13}">${rate(W[f])} %</text><text x="312" y="${Y(l)-13}" text-anchor="end">${rate(W[l])} %</text><text class="dim" x="8" y="132">${now_-a===1?'Last week':now_-a+' weeks ago'}</text><text class="dim" x="312" y="132" text-anchor="end">This week</text></svg><p class="cred">Share of right answers. A harder class pulls it down at first.</p>`}
 return`<section><h2>${ic('progress')}Over time</h2>${c}<div class="days" role="img" aria-label="${nd} practice days this week">${ds}</div><p class="soft">${nd===1?'1 day':nd+' days'} practised this week</p></section>`}
const canInstall=()=>window.top===window&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone;
function progress(){calmDown('progress');to.D=.9;pal(K[klasse].p);const w=weakest(),all=Object.values(stat).flatMap(o=>Object.values(o)),n=all.reduce((s,x)=>s+x[1],0),ok=all.reduce((s,x)=>s+x[0],0);
 const low=s=>w.t==='abs'||w.t==='freq'||/\d/.test(s)?s:s.toLowerCase(),h=w?(w.b?`${say(w.t,w.a)} or ${low(say(w.t,w.b))}?`:(w.t==='freq'?'Around ':'')+say(w.t,w.a)+' is still shaky.'):n?(ok/n>=.8?'You’re hearing well.':'Your ear is warming up.'):'Nothing here yet.';
 const s=w?(w.b?`You heard ${low(say(w.t,w.b))} instead of ${low(say(w.t,w.a))} ${w.n} times.`:`You got it right ${w.x[0]} out of ${w.x[1]} times.`):n?`${ok} of ${n} answers were right.`:'After your first lesson you’ll see what you hear well and what you don’t.';
 $('#m').innerHTML=`<section class="past"><header><h1>${words(h)}</h1><p>${s}</p>${w?`<button class="pri" data-a="train">${ic('play')}Practise this</button>`:n?'':`<button class="pri" data-a="start">${ic('play')}Start a lesson</button>`}</header>
 <div class="sets">${weeks()}${Object.keys(stat).filter(t=>Object.keys(stat[t]).length).map(t=>{const e=Object.keys(CH).concat(Object.keys(stat[t])).filter((a,j,l)=>stat[t][a]&&l.indexOf(a)===j),g=P[{ton:'ozean',abs:'glut',intervall:'wald',akkord:'duene',freq:'daemmer'}[t]];return`<section><h2>${ic(t==='abs'?'ton':t)}${t==='abs'?'Notes without a key':AREA[t]}</h2><div class="bars n${e.length>8?12:e.length}">${e.map((a,j)=>{const v=rate(stat[t][a]);return`<div><u>${v} %</u><i style="--i:${j};height:${v*.7}%;background:linear-gradient(${g[2]},${g[1]} 25%,${g[0]} 75%,transparent)"></i><small>${t==='akkord'&&e.length>4?CH[a][3]:lab(t,a)}</small></div>`}).join('')}</div></section>`}).join('')}</div>
</section>`}
// ---------- Einstieg: zeigen, hören, eine Frage, los ----------
function intro(step=0){state='intro';stop();$('#nav').hidden=true;to.E=0;to.F=1.5;to.D=0;to.H=1;if(step!==1)pal('daemmer');else pal('silber');
 const top=[`<h1>${words('Train your ear.')}</h1><p>Notes, intervals, chords and frequencies. Ten questions at a time, about two minutes.</p>`,
  `<h1>${words('Hear the difference.')}</h1><p>Tap both and listen. Hear nothing? Turn your volume up.</p><div class="words"><button data-a="demo" data-v="dur">Major</button><button data-a="demo" data-v="moll">Minor</button></div>`,
  `<h1>${words('Where do you start?')}</h1><p>Five classes. Each exam you pass opens the next one.</p>`][step];
 $('#m').innerHTML=`<section class="intro"><div>${top}</div>${step<2?`<button class="pri" data-a="intro" data-v="${step+1}">Continue${ic('next')}</button>`:`<div class="pickone">${[['I’m new to this','Starts with major and minor',0],['My ear is trained','Goes straight to the first exam',1]].map(([a,b,c])=>`<button data-a="level" data-v="${c}"><b>${a}</b><span>${b}</span></button>`).join('')}</div>`}</section>`}
const VIEW={today,classes,progress};
let deep=false;
const push=v=>{try{history[deep?'replaceState':'pushState']({v},'');deep=true}catch(e){}};
const go=v=>{if(v==='today'){if(deep)history.back();else today()}else{push(v);VIEW[v]()}};
addEventListener('popstate',e=>{document.querySelector('.sheet')?.remove();const v=e.state?.v;deep=!!v&&v!=='today';if(VIEW[v])VIEW[v]();else{today();if(v)try{history.replaceState({v:'today'},'')}catch(x){}deep=false}});
const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){const n=Math.floor(Math.random()*(j+1));[a[j],a[n]]=[a[n],a[j]]}return a};
const weighted=(t,pool,c)=>{const s=stat[t==='ton'&&c===4?'abs':t],w=pool.map(a=>{const x=s[t==='ton'?a%12:a];return x&&x[1]>1?1+3*(1-x[0]/x[1]):1.5});let r=Math.random()*w.reduce((a,b)=>a+b,0);return pool[w.findIndex(v=>(r-=v)<0)]??pick(pool)};
function make(t,c,last,must,j=0){const k=K[c],q={t,c},pool=t==='freq'?FQ:k[t];
 if(must!=null)q.a=pick(t==='ton'?pool.filter(x=>x%12===must):[must]);
 else if(focus&&focus.t===t&&Math.random()<.65){const a=focus.b!=null&&Math.random()<.5?focus.b:focus.a,m=pool.filter(x=>String(t==='ton'?x%12:x)===a);q.a=m.length?pick(m):weighted(t,pool,c)}
 else do q.a=weighted(t,pool,c);while(pool.length>2&&last&&last.t===t&&last.a===q.a);
 if(t==='ton'){q.ref=c<4;q.pool=pool;const l=last?.key;q.key=c===0||c===4?0:c===1&&l!=null&&last.c===1&&j%5?l:pick(KEYS.filter(x=>x!==l))}
 if(t==='akkord'){q.r=50+Math.floor(Math.random()*10);q.o=pool}
 if(t==='intervall'){q.dir=c===3&&Math.random()<.5?-1:1;q.both=c===4;q.short=c===0;q.r=55+Math.floor(Math.random()*8)+(q.dir<0?9:0);q.o=(pool.length>4?shuffle(pool.filter(x=>x!==q.a)).sort((x,y)=>Math.abs(x-q.a)-Math.abs(y-q.a)).slice(0,3).concat(q.a):pool).slice().sort((x,y)=>x-y)}
 if(t==='freq'){q.a=Math.round(q.a*2**(Math.random()*.6-.3));q.db=k.freq.db*(k.freq.cut&&Math.random()<.5?-1.3:1);q.tol=k.freq.tol;q.song=songN++%2}
 return q}
function start(){push('ask');audio().catch(()=>{});$('#nav').hidden=true;Q=[];const again=area==='test'||focus?[]:due(area).slice(0,5);
 for(let j=0;j<10;j++){const d=j%2?null:again.shift(),t=area==='test'?['akkord','ton','freq','intervall'][j%4]:area;Q.push(make(t,d?d.c:klasse,Q.findLast(x=>x.t===t),d?.a,j))}i=0;res=[];
 if(!saved.phones&&Q.some(k=>k.t==='freq'))phones();else ask()}
function phones(){state='hint';stop();pal('silber');to.E=0;to.D=0;to.H=1;$('#m').innerHTML=`<section class="intro"><div><span class="hint">${ic('today')}</span><h1>${words('Headphones on.')}</h1><p>Phone speakers barely play low frequencies. With headphones you’ll hear all of it.</p></div><button class="pri" data-a="phones">Continue${ic('next')}</button></section>`}
const top=()=>`<div class="top"><button class="ic" data-a="view" data-v="today" aria-label="End lesson">${ic('x')}</button><div class="bar" aria-hidden="true">${Q.map((k,j)=>`<i style="${j<res.length?`background:${res[j]?P[color(k)][1]:'#ffffff80'}`:''}"></i>`).join('')}</div><button class="ic" data-a="again" aria-label="Play again">${ic('again')}</button></div>`;
function ask(){state='ask';const k=Q[i];pal('silber');to.H=0;to.G=1;to.D=k.t==='freq'?0:.85;to.E=k.t==='freq'?1:0;to.F=k.t==='freq'?1.6:1.5;to.G=1;val=.5;to.X=.5;
 const q={akkord:k.o&&k.o.length===2?'Major or minor?':k.a in{grund:1,um1:1,um2:1}?'Which position?':'Which chord?',ton:'Which note?',intervall:k.both?'How far apart?':'How big is the leap?',freq:K[k.c].freq.cut?'Where does it change?':'Where is it louder?'}[k.t];let u='';
 if(k.o)u=`<div class="words n${k.o.length} ${k.o.some(x=>name({...k,a:x}).length>9)?'long':''}">${k.o.map(x=>`<button data-a="ans" data-v="${x}">${name({...k,a:x})}</button>`).join('')}</div>`;
 if(k.t==='ton'){const two=k.pool.length>12,W=[0,2,4,5,7,9,11],row=(from,to)=>{let x=0,R=[];for(let n=from;n<=to;n++){const p=(k.key+n)%12,w=W.includes(p);R.push({n,w,l:w?x:x-.29,r:w?x+1:x+.29});if(w)x++}
   const a=Math.min(...R.map(e=>e.l)),s=Math.max(...R.map(e=>e.r))-a,pc=v=>(v/s*100).toFixed(3)+'%';return`<div class="keys">${R.map(e=>{const v=two?e.n:e.n%12;return`<button class="${e.w?'wk':'bk'}" data-a="ans" data-v="${v}" ${k.pool.includes(v)?'':'disabled'} aria-label="${spell(k.key,e.n)}" style="left:calc(${pc(e.l-a)} + ${e.w?2:0}px);width:calc(${pc(e.r-e.l)} - ${e.w?4:0}px)">${e.n%12?'':spell(k.key,0)}</button>`}).join('')}</div>`};
  u=`<div class="kb ${two?'two':''}">${two?row(0,11)+row(12,23):row(0,12)}</div>`}
 if(k.t==='freq')u=`<div class="freq"><input id="fr" type="range" min="0" max="1" step=".005" value=".5" aria-label="Frequency"><div class="ax"><span>100 Hz</span><span>300</span><span>1 kHz</span><span>3 kHz</span><span>10 kHz</span></div><button class="pri" data-a="ans">Here</button></div>`;
 $('#m').innerHTML=`<section class="ask">${top()}<div class="mid${k.t==='freq'?' up':''}"><h2>${words(q)}</h2>${k.t==='freq'?`<div class="ab"><b class="on">Original</b><b>${K[k.c].freq.cut?'Changed':'Boosted'}</b></div><div class="freq"><output id="fo">${ft(fOf(.5))}</output></div>`:''}${k.t==='ton'&&k.ref?`<p class="soft">${spell(k.key,0)} major</p>`:''}</div>${u}</section>`;
 setTimeout(hear,i?250:500)}
function hear(){const k=Q[i];if(state!=='ask'&&state!=='show')return;if(k.t==='freq'){eqLoop(k).catch(fail);return}fresh();notes(k)}
const fail=()=>{const p=$('.mid h2');if(p)p.textContent='The sound isn’t loading. Check your connection.'};
function answer(v){if(state!=='ask')return;const k=Q[i];let ok,said;if(k.t==='freq'){const f=fOf(val);ok=Math.abs(Math.log2(f/k.a))<=k.tol;said=ft(f);to.X=vOf(k.a);k.said=f}else{ok=String(k.a)===String(v);said=name({...k,a:k.t==='akkord'?v:+v});k.said=k.t==='akkord'?v:+v}
 state='show';res.push(ok);learn(k,ok);
 if(k.t!=='freq'){fresh();notes(k,k.a,true)}else if(k.db<0)to.G=-1;
 if(ok){pal(color(k));pulse();to.D=k.t==='freq'?0:.6}else to.D=k.t==='freq'?0:.75;to.F=k.t==='akkord'?{duene:1.9,ozean:1.15,wald:1.5,daemmer:1.3,glut:2.1}[CH[k.a][1]]:k.t==='ton'?1.1+k.a%12*.09:k.t==='intervall'?1+k.a*.09:1.6;
 const d={akkord:k.t==='akkord'&&CH[k.a][2],ton:k.ref?(k.a%12?`${DEG[k.a%12]} of ${spell(k.key,0)} major.`:`Home in ${spell(k.key,0)} major.`):'Heard without any help.',intervall:k.a>1?k.a+' semitones.':'One semitone.',freq:`${k.db<0?'Cut':'Boosted'}. You said ${said}.`}[k.t];
 $('#m').innerHTML=`<section class="ask">${top()}<div class="mid${k.t==='freq'?' up':''}" aria-live="polite"><span class="res" role="img" aria-label="${ok?'Right':'Wrong'}">${ic(ok?'check':'x')}</span><p class="big" style="--n:${Math.max(...name(k).split(/[ -]/).map(x=>x.length),5)}">${words(name(k))}</p><p class="soft">${ok?d:`You said ${said}.`}</p></div><div class="row" style="justify-content:center;min-height:48px;padding-bottom:5vh">${ok?'':`<button class="sec" data-a="cmp">${ic('cmp')}Compare</button>`}<button class="pri" data-a="next">Next${ic('next')}</button></div></section>`;$('.pri').focus({preventScroll:true});
 clearTimeout(timer);if(ok)timer=setTimeout(next,(k.t==='freq'?3200:k.t==='akkord'?4300:k.t==='ton'?3900:3100)+(isPad()&&k.t!=='freq'?900:0))}
function compare(){const k=Q[i];if(k.t==='freq'){const f=k.said;to.X=vOf(f);eqLoop(k,f);setTimeout(()=>{if(state==='show'&&Q[i]===k){to.X=vOf(k.a);eqLoop(k)}},6200);return}fresh();notes(k,k.said);const my=tok;setTimeout(()=>{if(my===tok)notes(k)},isPad()?4000:2900)}
function next(){clearTimeout(timer);if(state!=='show')return;i++;i<Q.length?ask():end()}
function end(){state='end';stop();const n=res.filter(Boolean).length,good=n>=PASS;done[klasse][area]=Math.max(n,done[klasse][area]||0);to.E=0;to.G=1;to.D=.85;to.F=1.5;pal(good?K[klasse].p:'silber');pulse();focus=null;save();
 const s=area==='test'?good?`You passed ${K[klasse].n}.${klasse<4?` ${K[klasse+1].n} is open.`:''}`:klasse<4&&klasse===top_()?`Eight right open ${K[klasse+1].n}.`:'Eight right pass the exam.':n===10?'All in colour.':'The grey ones come back tomorrow.';
 $('#m').innerHTML=`<section class="end"><div class="mid"><p class="big">${words(n+' of 10')}</p><p class="soft">${s}</p><div class="row"><button class="pri" data-a="on">Next${ic('next')}</button><button class="sec" data-a="start">${ic('again')}Again</button></div></div><div class="strip">${Q.map((k,j)=>{const g=P[color(k)];return`<div class="${res[j]?'':'off'}" style="--i:${j};background:linear-gradient(transparent,${g[0]} 30%,${g[1]} 72%,${g[2]})">${name(k)}</div>`}).join('')}</div></section>`}
const A={start,again:hear,cmp:compare,next,ans:b=>answer(b.v),view:b=>{if(b.v==='today')focus=null;if(b.v!==state)go(b.v)},
 area:b=>{area=b.v;focus=null;save();pulse();$('#hero').innerHTML=heroText();document.querySelectorAll('.panel [aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===area))},
 klasse:b=>{const t=top_();if(+b.v>t){open(`${K[b.v].n} is locked`,`<p class="soft">${+b.v===t+1?'':`It opens after ${K[b.v-1].n}. `}Get eight of ten right in the ${K[t].n} exam to open ${K[t+1].n}.</p><button class="pri" data-a="exam">${ic('test')}Take the ${K[t].n} exam</button>`);return}klasse=+b.v;area=nextArea(klasse);save();pulse();go('today')},
 exam:()=>{$('.sheet')?.remove();klasse=top_();area='test';focus=null;save();start()},
 on:()=>{if(area==='test'&&done[klasse].test>=PASS&&klasse<4)klasse++;area=dueArea()||nextArea(klasse);save();go('today')},
 train:()=>{const w=weakest(),t=w.t==='abs'?'ton':w.t;area=t;if(t!=='freq'){const has=c=>[w.a,w.b??w.a].every(a=>K[c][t].some(x=>String(t==='ton'?x%12:x)===a));klasse=w.t==='abs'?4:[0,1,2,3,4].find(c=>c<=top_()&&has(c))??home(t,w.a)}focus={t,a:w.a,b:w.b};start()},
 phones:()=>{saved.phones=true;save();ask()},
 // Sichern: am Handy über das Teilen-Menü, sonst als Download
 backup:async()=>{const d=new Date(),f=new File([dump()],`pitch-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,{type:'application/json'});
  if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)},
 restore:()=>{const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async()=>{let r;try{r=JSON.parse(await f.files[0].text())}catch(e){}
   const ok=r&&r.v===1&&r.stat&&r.done,c=clean(r),n=ok?Object.values(c.stat).flatMap(o=>Object.values(o)).reduce((s,x)=>s+x[1],0):0;backup_=ok?c:null;
   open(ok?'Restore progress?':'That didn’t work',ok?`<p class="soft">This backup holds ${n} answers. It replaces the progress on this device.</p><button class="pri" data-a="restoreNow">Replace my progress</button>`:'<p class="soft">This file isn’t a Pitch backup.</p><button class="pri" data-a="close">Done</button>')};f.click()},
 restoreNow:()=>{try{localStorage.setItem(KEY,JSON.stringify({...backup_,intro:true}));location.reload()}catch(e){A.close()}},
 settings:()=>{push('settings');settings()},
 sound:async b=>{voice=b.v;save();document.querySelectorAll('.pick button').forEach(x=>x.setAttribute('aria-checked',x.dataset.v===voice));await audio().catch(()=>{});fresh();chord([57,60,64,69],0,2.2)},
 intro:b=>intro(+b.v),tour:()=>{$('.sheet')?.remove();try{history.replaceState({v:'today'},'')}catch(e){}deep=false;intro()},level:b=>{klasse=0;area=+b.v?'test':'akkord';save();today();start()},
 demo:async b=>{await audio().catch(()=>{});fresh();notes({t:'akkord',a:b.v,r:57});pal(CH[b.v][1]);pulse();document.querySelectorAll('.intro .words button').forEach(x=>x.classList.toggle('heard',x.dataset.v===b.v))},
 install:async()=>{if(prompt_){prompt_.prompt();prompt_=null;return}const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);sheet('Add to Home Screen',ios?['Open this page in Safari','Tap Share, the square with the arrow','Choose Add to Home Screen']:['Open your browser’s menu','Choose Install app or Add to Home Screen'])},
 close:()=>{stop();$('.sheet')?.remove();if(deep&&state!=='classes')history.back()},
 reset:b=>{const x=document.querySelector('[data-a=reset]');if(x.dataset.sure){for(const o of[stat,conf,rep])for(const t in o)o[t]={};for(const d in days)delete days[d];done.forEach((_,c)=>done[c]={});klasse=0;area='akkord';save();A.close()}else{x.dataset.sure=1;x.lastChild.textContent='Tap again to delete everything'}}};
let prompt_=null,backup_=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e});
const open=(h,body)=>{$('.sheet')?.remove();$('#app').insertAdjacentHTML('beforeend',`<div class="sheet" role="dialog" aria-modal="true" aria-label="${h}"><div><header><h2>${h}</h2><button class="ic" data-a="close" aria-label="Close">${ic('x')}</button></header>${body}</div></div>`);$('.sheet .ic').focus({preventScroll:true})};
const sheet=(h,l)=>open(h,`<ol>${l.map(x=>`<li>${x}</li>`).join('')}</ol><button class="pri" data-a="close">Done</button>`);
const settings=()=>open('Settings',`<h3>Sound</h3><div class="pick" role="radiogroup" aria-label="Sound">${Object.entries(SOUNDS).map(([k,[n,d]])=>`<button role="radio" data-a="sound" data-v="${k}" aria-checked="${k===voice}">${ic(k==='piano'?'akkord':k)}<span><b>${n}</b>${d}</span>${ic('check')}</button>`).join('')}</div><p class="cred">For notes, intervals and chords. Frequencies always use music.</p>
 <div class="links">${canInstall()?`<button data-a="install">${ic('install')}Add to Home Screen</button>`:''}${window.top===window?`<button data-a="backup">${ic('backup')}Back up progress</button><button data-a="restore">${ic('restore')}Restore a backup</button>`:''}<button data-a="tour">${ic('tour')}Show intro</button>${Object.values(stat).some(o=>Object.keys(o).length)?`<button data-a="reset">${ic('reset')}Reset progress</button>`:''}</div><p class="cred">Free, no account. Your progress stays on this device.</p><p class="cred">Piano: <a href="https://archive.org/details/SalamanderGrandPianoV3">Salamander Grand Piano</a> by Alexander Holm, bass and guitar from <a href="https://github.com/nbrosowsky/tonejs-instruments">tonejs-instruments</a>, both <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>, edited. Drums from <a href="https://sonic-pi.net">Sonic Pi</a>, CC0.</p>`);
document.addEventListener('click',e=>{if(e.target.classList.contains('sheet'))A.close()});
// iPhone hält den Ton nach Anrufen oder App-Wechsel an: beim nächsten Tippen weiter. Kein Zoom.
addEventListener('pointerdown',()=>{if(ac&&ac.state!=='running')ac.resume().catch(()=>{})},true);
for(const g of['gesturestart','gesturechange'])document.addEventListener(g,e=>e.preventDefault());
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a](b.dataset)});
const setV=v=>{val=Math.max(0,Math.min(1,v));to.X=val;const r=$('#fr');if(r)r.value=val;const o=$('#fo');if(o)o.textContent=ft(fOf(val))};
addEventListener('keydown',e=>{if(state==='ask'&&e.key>='1'&&e.key<='4'){const b=document.querySelectorAll('.words button')[e.key-1];if(b)b.click()}});
document.addEventListener('input',e=>{if(e.target.id==='fr')setV(+e.target.value)});
let drag=false;const mv=e=>{const r=$('#fr').getBoundingClientRect();setV((e.clientX-r.left)/r.width)};
document.addEventListener('pointerdown',e=>{if(state==='ask'&&Q[i].t==='freq'&&!e.target.closest('button,input')){drag=true;mv(e)}});addEventListener('pointermove',e=>{if(drag&&$('#fr'))mv(e)});addEventListener('pointerup',()=>drag=false);addEventListener('pointercancel',()=>drag=false);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();clearTimeout(timer)}});
/* iPhone, Home Screen: after iOS grows the window, fixed elements can stay short. Follow the real window height. */
const full=()=>{const a=$('#app');if(!navigator.standalone)return;a.style.height='';if(innerHeight>a.clientHeight+1){a.style.bottom='auto';a.style.height=innerHeight+'px'}else a.style.bottom='';size()};
addEventListener('resize',full);[300,1000,2000].forEach(t=>setTimeout(full,t));addEventListener('pageshow',full);document.addEventListener('visibilitychange',()=>document.hidden||full());
addEventListener('resize',size);new ResizeObserver(size).observe(cv);document.querySelectorAll('#nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',ic(b.dataset.v)));size();if(saved.intro){area=dueArea()||area;today()}else intro();requestAnimationFrame(frame);
// Offline und auf dem Home-Bildschirm
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
if(!canInstall())navigator.storage?.persist?.().catch(()=>{});
}
