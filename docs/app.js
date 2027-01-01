{
const $=s=>document.querySelector(s),pick=a=>a[Math.floor(Math.random()*a.length)],calm=matchMedia('(prefers-reduced-motion: reduce)');
// Eine Lichtfarbe: blau, bei einer falschen Antwort grau. Je tief, leuchtend, Glanz
const P={blau:['#0b2fae','#2fa6ff','#e6f7ff'],grau:['#1d1f26','#70747f','#f4f5f8']};
// ---------- Lehrplan: fünf Klassen, sechs Bereiche, je zwei Schritte (leichter, dann voll) ----------
const AREA={ton:'Notes',intervall:'Intervals',akkord:'Chords',freq:'Frequencies',folge:'Progressions',takt:'Rhythm'},AK=Object.keys(AREA);
const upTo=n=>[...Array(n).keys()],W7=[0,2,4,5,7,9,11];
const K=[
 {n:'Listen',ton:[{o:[0,4,7],ref:1},{o:[0,2,4,5,7],ref:1}],intervall:[{o:[7,12],short:1},{o:[4,5,7,12],short:1}],akkord:[{o:['dur','moll'],roll:1},{o:['dur','moll']}],
  freq:[{db:16,tol:1},{db:13,tol:1}],folge:[{o:['I','IV','V'],len:3,keys:[0]},{o:['I','IV','V'],len:4,keys:[0]}],takt:[{o:['quarter'],bpm:88,tol:.14},{o:['quarter','eighth'],bpm:88,tol:.14}]},
 {n:'Place',ton:[{o:W7,ref:1},{o:W7,ref:1,keys:'block'}],intervall:[{o:[2,4,7]},{o:[1,2,3,4]}],akkord:[{o:['dur','sus']},{o:['dur','moll','sus']}],
  freq:[{db:13,tol:.7},{db:11,tol:.5}],folge:[{o:['I','IV','V','vi'],len:4,keys:[0]},{o:['I','IV','V','vi'],len:4,keys:[7,5,2,10,9]}],takt:[{o:['eighth'],bpm:92,tol:.12},{o:['eighth','offbeat'],bpm:92,tol:.12}]},
 {n:'Distinguish',ton:[{o:upTo(12),ref:1},{o:upTo(12),ref:1,keys:'any'}],intervall:[{o:[3,4,9]},{o:[3,4,8,9]}],akkord:[{o:['dur','moll','verm']},{o:['dur','moll','verm','ueber']}],
  freq:[{db:12,tol:.35},{db:10,tol:.25}],folge:[{o:['I','ii','IV','V','vi'],len:4,keys:[0]},{o:['I','ii','iii','IV','V','vi'],len:4,keys:[0,7,5,2,10,9,3]}],takt:[{o:['offbeat'],bpm:92,tol:.1},{o:['offbeat','sixteenth'],bpm:88,tol:.1}]},
 {n:'Refine',ton:[{o:[...W7,...W7.map(x=>x+12)],ref:1,keys:'any'},{o:upTo(24),ref:1,keys:'any'}],intervall:[{o:upTo(13).slice(1)},{o:upTo(13).slice(1),down:1}],akkord:[{o:['maj7','dom7','moll7']},{o:['maj7','dom7','moll7','halb']}],
  freq:[{db:9,tol:.25},{db:8,tol:.25,cut:1}],folge:[{o:['i','III','iv','VI','VII'],len:4,keys:[9],min:1},{o:['i','III','iv','V','VI','VII'],len:4,keys:[9,4,11,2,7,0],min:1}],takt:[{o:['sixteenth'],bpm:92,tol:.085},{o:['sync'],bpm:92,tol:.085}]},
 {n:'Master',ton:[{o:W7},{o:upTo(12)}],intervall:[{o:[3,4,5,7,8,9,12],both:1},{o:upTo(13).slice(1),both:1}],akkord:[{o:['grund','um2']},{o:['grund','um1','um2']}],
  freq:[{db:7,tol:.2,cut:1},{db:6,tol:1/6,cut:1}],folge:[{o:['I','ii','IV','V','vi','VII'],len:4,keys:[0,7,5,2]},{o:['I','iii','iv','IV','V','vi','VII'],len:4,keys:[0,7,5,2,10,9,3]}],takt:[{o:['triplet'],bpm:88,tol:.08},{o:['triplet','sync','sixteenth'],bpm:100,tol:.075}]}];
const rgb=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
// ---------- Licht ----------
const cv=$('#gl'),gl=cv.getContext('webgl',{antialias:false,alpha:false,powerPreference:'high-performance'});
const FS=`precision highp float;uniform vec2 R;uniform float T,L,A,F,H,B;uniform vec3 a,b,c;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 uv=gl_FragCoord.xy/R,p=(gl_FragCoord.xy-.5*R)/max(R.y,R.x*.62);float t=T*.1;
 float d=length(p),ring=sin(d*26.-A*11.)*exp(-A*1.9)*exp(-abs(d-A*.55)*5.)*1.6;
 vec2 q=mat2(.83,-.56,.56,.83)*p*1.25;
 q.x+=.34*sin(q.y*1.5+t*1.6)+.13*sin(q.y*3.1-t*1.3+q.x*1.7);q.y+=.24*sin(q.x*1.9-t*1.1);
 float s1=q.x*F*6.283+1.1*sin(q.y*2.1+t*1.9)+.5*sin(q.x*4.+q.y*3.-t*1.5);
 float m1=.5+.5*sin(q.y*2.6+s1*.32-t*2.1);
 float s=s1+ring+L*.42*sin(q.y*13.+T*9.)*(.5+.5*sin(q.y*4.-T*2.)),m=m1*m1*(3.-2.*m1);
 float w=.5+.5*sin(s),fold=pow(w,2.2),crest=pow(w,11.),edge=pow(w,70.);
 float th=.78+.22*sin(s*19.+sin(q.y*9.)*2.);
 vec3 col=a*fold*.55*m+b*crest*.85*m*th+c*edge*m*m*1.15+b*ring*ring*.12;
 col+=a*.05*(1.-d);col*=1.+L*.7;
 col*=B*smoothstep(1.25,.25,d);col*=1.-H*.86*smoothstep(1.,.35,length((uv-vec2(.16,.3))*mix(vec2(1.,1.5),vec2(1.7,2.5),step(1.,R.x/R.y))+(R.x<R.y?vec2(-.2,-.33):vec2(0.))));
 col=vec3(.0033)+col;col=pow(col/(1.+col*.35),vec3(1./2.2));col+=(h21(gl_FragCoord.xy+fract(T)*61.)-.5)*.022;
 gl_FragColor=vec4(col,1.);}`;
let U={},ok=false;
if(gl){const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x},g=gl.createProgram();
 gl.attachShader(g,sh(gl.VERTEX_SHADER,'attribute vec2 v;void main(){gl_Position=vec4(v,0.,1.);}'));gl.attachShader(g,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(g);ok=gl.getProgramParameter(g,gl.LINK_STATUS);
 if(ok){gl.useProgram(g);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(g,0,'v');const l=gl.getAttribLocation(g,'v');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);for(const n of 'RTLAFHBabc')U[n]=gl.getUniformLocation(g,n)}}
if(!ok)cv.style.background='radial-gradient(circle at 70% 40%,#3a3c46,#0b0b0b 60%)';
// Ist- und Zielwerte, alles gleitet
const now={F:1.5,H:1,B:1,L:0,pal:P.blau.map(rgb)},to={F:1.5,H:1,B:1,pal:P.blau.map(rgb)};
let hit=-9,T=20,last=0,slow=0,q=1;
const pal=n=>to.pal=P[n].map(rgb),pulse=()=>{if(!calm.matches)hit=T},flare=()=>{if(!calm.matches)now.B=Math.max(now.B,to.B*1.9)};
function size(){const r=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.round(cv.clientWidth*r);cv.height=Math.round(cv.clientHeight*r);if(ok)gl.viewport(0,0,cv.width,cv.height)}
function frame(ms){requestAnimationFrame(frame);if(!ok||document.hidden)return;const dt=Math.min(.05,(ms-last)/1e3||.016);last=ms;
 if(dt>.034){if(++slow>40&&q>.5){q*=.75;slow=0;size()}}else slow=Math.max(0,slow-1);
 T+=calm.matches?0:dt;const k=1-Math.exp(-dt*3.2);for(const n of 'FHB')now[n]+=(to[n]-now[n])*k;
 now.L+=((calm.matches?0:level())-now.L)*(1-Math.exp(-dt*12));now.pal.forEach((c,i)=>c.forEach((v,j)=>c[j]+=(to.pal[i][j]-v)*(1-Math.exp(-dt*2.6))));
 gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,T);for(const n of 'LFHB')gl.uniform1f(U[n],now[n]);gl.uniform1f(U.A,Math.min(9,T-hit));'abc'.split('').forEach((n,i)=>gl.uniform3fv(U[n],now.pal[i]));gl.drawArrays(gl.TRIANGLES,0,3)}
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
// Akkordfolgen: Stufe -> Abstand zum Grundton und Dreiklang. Bass tief, darüber liegende Stimmen in einer Lage
const DG={I:[0,1],ii:[2,0],iii:[4,0],IV:[5,1],V:[7,1],vi:[9,0],i:[0,0],III:[3,1],iv:[5,0],VI:[8,1],VII:[10,1]},beatOf=()=>isPad()?1.3:1.05;
function folge(k,seq=k.seq,t=0){const d=beatOf(),my=tok;seq.forEach((g,j)=>{const r=(k.key+DG[g][0])%12,pc=[0,DG[g][1]?4:3,7].map(x=>59+(r+x+1)%12).sort((a,b)=>a-b),end=j===seq.length-1;tone(48+r,t+j*d,end?2.4:d*.96,.85);chord(pc,t+j*d,end?2.4:d*.96,.6);
  if(!t)setTimeout(()=>{if(my===tok)document.querySelectorAll('.slots span').forEach((x,n)=>x.classList.toggle('play',n===j))},60+j*d*1e3)});if(!t)setTimeout(()=>{if(my===tok)$('.slots .play')?.classList.remove('play')},seq.length*d*1e3+400)}
// Rhythmus: Schläge in Sechzehnteln, vier Klicks vorweg. Schlag und Klick werden erzeugt, nicht geladen
const t3=4/3,RH={quarter:[[0,4,8,12],[0,4,8],[0,4,12],[0,8,12]],eighth:[[0,4,6,8,12],[0,2,4,8,12],[0,4,8,10,12],[0,2,4,6,8,12],[0,4,8,12,14]],offbeat:[[0,6,8,12],[0,4,10,12],[0,6,10,12],[0,2,6,8,12],[0,4,6,10,14]],
 sixteenth:[[0,2,3,4,8,12],[0,4,6,7,8,12],[0,4,5,6,8,12],[0,1,2,3,4,8],[0,4,8,9,10,12]],sync:[[0,3,6,8,12],[0,3,6,10,12],[0,3,8,11,12],[0,4,7,10,12],[0,3,6,9,12]],triplet:[[0,4,4+t3,4+2*t3,8,12],[0,t3,2*t3,4,8,12],[0,4,8,8+t3,8+2*t3,12],[0,t3,2*t3,4,4+t3,4+2*t3,8]]};
function blip(t,f0,f1,l,v,ty='sine'){const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+.06+t;o.type=ty;o.frequency.setValueAtTime(f0,s);o.frequency.exponentialRampToValueAtTime(f1,s+l*.5);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.001,s+l);o.connect(g).connect(bus);o.start(s);o.stop(s+l+.02)}
function takt(k,lead=4){const b=60/k.bpm,my=tok,at=(t,f)=>setTimeout(()=>{if(my===tok)f()},(t+.06)*1e3);for(let j=0;j<lead+4;j++)blip(j*b,1900,1700,.045,j<lead?.16:.07);
 for(const h of k.h){const t=lead*b+h*b/4;blip(t,420,190,.16,.75,'triangle');blip(t,1100,500,.03,.3,'square');at(t,flare)}return lead*b+k.h.at(-1)*b/4}
function notes(k,a=k.a,slow){const z=isPad()?1.4:1;if(k.t==='folge')folge(k);if(k.t==='akkord'){const c=C[a].map(x=>k.r+x);if(slow||k.roll){c.forEach((m,i)=>tone(m,i*.26*z,isPad()?.3:1.5,.8));chord(c,(c.length*.26+.25)*z,3)}else chord(c,0,3.2)}
 if(k.t==='intervall'){const u=k.r+a*(k.dir||1);if(k.both&&!slow){tone(k.r,0,3,.85,-.15);tone(u,.008,3,.85,.15)}else{tone(k.r,0,.85*z,1.45);tone(u,.85*z+(isPad()?.1:0),2.6,1.5)}}
 if(k.t==='ton')tone(base(k.key)+a,0,2.8,1.5)}
const rms=b=>{let s=0,n=0;for(let c=0;c<b.numberOfChannels;c++)for(const v of b.getChannelData(c)){s+=v*v;n++}return Math.sqrt(s/n)},gainTo=(b,t)=>{const g=t/rms(b);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)d[i]*=g}return b};
// Die Datei hat rund um die Schleife etwas Luft, deshalb ist jedes Stück der Länge N nahtlos
const loops={};async function song(i){if(loops[i])return loops[i];const[n,N,bpm]=SONG[i],B=await sample(n),r=B.sampleRate,L=Math.round(N*r/44100),o=Math.round(.06*r),S=ac.createBuffer(2,L,r);for(let c=0;c<2;c++)S.copyToChannel(B.getChannelData(c).subarray(o,o+L),c);return loops[i]={b:gainTo(S,.075),bar:240/bpm}}
async function eqLoop(k,f=k.a){fresh(false);const my=tok,out=bus;const{b:A,bar}=await song(k.song);if(my!==tok)return;const n=A.length,c=new OfflineAudioContext(2,n*2,A.sampleRate),s=c.createBufferSource(),p=c.createBiquadFilter();s.buffer=A;s.loop=true;p.type='peaking';p.frequency.value=f;p.gain.value=k.db;p.Q.value=1.3;s.connect(p).connect(c.destination);s.start();
 const R=await c.startRendering();if(my!==tok)return;const B=ac.createBuffer(2,n,A.sampleRate);for(let c=0;c<2;c++)B.copyToChannel(R.getChannelData(c).subarray(n),c);gainTo(B,.075);
 loop={s:[],g:[]};[A,B].forEach((b,i)=>{const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;g.gain.value=i?0:1;s.connect(g).connect(out);s.start(ac.currentTime+.05);loop.s.push(s);loop.g.push(g)});
 let on=0;const sw=()=>{on=1-on;if(!loop)return;loop.g.forEach((g,i)=>g.gain.setTargetAtTime(i===on?1:0,ac.currentTime,.015));mark(on)};mark(0);clock=setInterval(sw,bar*1e3)}
const mark=on=>{const e=$('#ab');if(e)e.textContent=on?k_().cut?'Changed':'Boosted':'Original'};
// ---------- Runde ----------
const NN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
// Tonart: key ist der Grundton (0 = C), a der Abstand dazu.
const FLAT=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'],KEYS=[0,1,2,3,4,5,7,8,9,10,11];
const spell=(key,a)=>([1,3,5,8,10].includes(key)?FLAT:NN)[(key+a)%12],base=key=>60+(key>6?key-12:key);
const DEG=['Root','Flat second','Second','Flat third','Third','Fourth','Sharp fourth','Fifth','Flat sixth','Sixth','Flat seventh','Seventh'],DS=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const IV={1:'Minor second',2:'Major second',3:'Minor third',4:'Major third',5:'Fourth',6:'Tritone',7:'Fifth',8:'Minor sixth',9:'Major sixth',10:'Minor seventh',11:'Major seventh',12:'Octave'};
const CH={dur:'Major',moll:'Minor',sus:'Sus4',verm:'Diminished',ueber:'Augmented',maj7:'Maj7',dom7:'Dominant 7',moll7:'Minor 7',halb:'Half-diminished',grund:'Root position',um1:'1st inversion',um2:'2nd inversion'};
const RN={quarter:'Quarters',eighth:'Eighths',offbeat:'Offbeats',sixteenth:'Sixteenths',sync:'Syncopation',triplet:'Triplets'};
// Notennamen richtig geschrieben: Buchstabe aus der Stufe, Vorzeichen aus dem Abstand
const LT='CDEFGAB',ST=[0,1,1,2,2,3,3,4,5,5,6,6,7],rootName=r=>([1,3,8,10].includes(r%12)?FLAT:NN)[r%12];
function above(r,n,s=ST[n]){const l=LT.indexOf(rootName(r)[0])+s,d=((r+n-W7[l%7])%12+18)%12-6;return Math.abs(d)>1?NN[(r+n)%12]:LT[l%7]+(d>0?'♯':d<0?'♭':'')}
const SP={verm:[0,2,4],ueber:[0,2,4],halb:[0,2,4,6],sus:[0,3,4]},parts=k=>{const c=['grund','um1','um2'].includes(k.a)?C[k.a]:C[k.a].filter(x=>x<12);return list(c.map((x,j)=>above(k.r,x,SP[k.a]?.[j])))},list=l=>l.length<2?l[0]:l.slice(0,-1).join(', ')+' and '+l.at(-1);
const cname=(k,g)=>{const fl=x=>[1,3,5,8,10].includes(x%12),r=(k.key+DG[g][0])%12;return((k.min?fl(k.key+3):fl(k.key)||['III','iv','VI','VII'].includes(g))?FLAT:NN)[r]+(DG[g][1]?'':'m')};
const LO=100,HI=10000,fOf=v=>LO*(HI/LO)**v,vOf=f=>Math.log(f/LO)/Math.log(HI/LO),ft=f=>f>=1000?(Math.round(f/100)/10)+' kHz':Math.round(f/10)*10+' Hz';
const FQ=[200,400,800,1600,3200,6400];
// ---------- Lernstand, nur auf diesem Gerät ----------
// step: geschaffte Schritte je Klasse und Bereich (0 bis 2) · done.test: Prüfung, bestanden ab 8 · last: letzter Tag je Bereich · mix: [Tag, Bereiche, Ergebnisse] des Daily mix
// done: beste Runde je Lektion · stat: [richtig, gesamt] je Klang · conf: was statt dessen gehört wurde · rep: Wiederholung [Tag, Stufe] · days: [richtig, gesamt] je Tag
const KEY='pitch.v1',TYPES={ton:[...Array(12).keys()].map(String),abs:[...Array(12).keys()].map(String),intervall:Object.keys(IV),akkord:Object.keys(CH),freq:FQ.map(String),folge:Object.keys(DG),takt:Object.keys(RN)};
const int=x=>Number.isInteger(x)&&x>=0&&x<1e7,pair=x=>Array.isArray(x)&&int(x[0])&&int(x[1])&&x[0]<=x[1]&&x[1]>0?[x[0],x[1]]:null;
// Nur Bekanntes übernehmen, auch aus einer fremden Sicherungsdatei
function clean(r){r=r&&typeof r==='object'?r:{};const o={v:1,intro:!!r.intro,phones:!!r.phones,klasse:K[r.klasse]?+r.klasse:0,area:Object.hasOwn(AREA,r.area)?r.area:'mix',sound:Object.hasOwn(SOUNDS,r.sound)?r.sound:'piano',done:[],step:[],last:{},mix:null,stat:{},conf:{},rep:{},days:{}};
 for(let c=0;c<5;c++){o.done[c]={};o.step[c]={};for(const a of[...AK,'test']){const n=r.done?.[c]?.[a];if(int(n)&&n<=10)o.done[c][a]=n}
  // Stände von vor den Schritten: eine Lektion mit 8 von 10 zählt als beide Schritte
  for(const a of AK){const n=r.step?r.step[c]?.[a]:o.done[c][a]>=8?2:0;o.step[c][a]=int(n)&&n<=2?n:0}}
 for(const a of AK)if(int(r.last?.[a]))o.last[a]=r.last[a];
 const m=r.mix;if(Array.isArray(m)&&int(m[0])&&Array.isArray(m[1])&&m[1].length===5&&m[1].every(a=>AK.includes(a))&&Array.isArray(m[2])&&m[2].length<=5&&m[2].every(n=>int(n)&&n<=10))o.mix=[m[0],[...m[1]],[...m[2]]];
 for(const t in TYPES){o.stat[t]={};o.conf[t]={};o.rep[t]={};for(const a of TYPES[t]){const s=pair(r.stat?.[t]?.[a]),q=r.rep?.[t]?.[a];if(s)o.stat[t][a]=s;if(Array.isArray(q)&&int(q[0])&&int(q[1])&&q[1]<5)o.rep[t][a]=[q[0],q[1]];for(const b of TYPES[t]){const n=r.conf?.[t]?.[a]?.[b];if(int(n)&&n&&a!==b)(o.conf[t][a]??={})[b]=n}}}
 for(const d in r.days||{}){const x=pair(r.days[d]);if(/^\d{5}$/.test(d)&&x)o.days[d]=x}return o}
const saved=clean((()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){}})()),{done,step,last:lastDay,stat,conf,rep,days}=saved;
const dump=()=>JSON.stringify({v:1,klasse,area,done,step,last:lastDay,mix,stat,conf,rep,days,sound:voice,phones:saved.phones,intro:true}),save=()=>{try{localStorage.setItem(KEY,dump())}catch(e){}};
const day=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),STEP=[1,3,7,14,30];
const typ=k=>k.t==='ton'&&!k.ref?'abs':k.t,near=f=>FQ.reduce((a,b)=>Math.abs(Math.log2(b/f))<Math.abs(Math.log2(a/f))?b:a),item=(k,a)=>String(k.t==='freq'?near(a):k.t==='ton'?a%12:a);
function learn(k,ok){const t=typ(k),a=item(k,k.a),D=day(),s=stat[t][a]??=[0,0],d=days[D]??=[0,0];s[1]++;d[1]++;
 if(ok){s[0]++;d[0]++;const r=rep[t][a];if(r&&r[0]<=D){if(r[1]>=4)delete rep[t][a];else rep[t][a]=[D+STEP[r[1]+1],r[1]+1]}}
 else{rep[t][a]=[D+1,0];const b=item(k,k.said);if(a!==b){const c=conf[t][a]??={};c[b]=(c[b]||0)+1}}save()}
// Was heute dran ist, mit der Klasse, in der es vorkommt
const home=(t,a)=>{const has=c=>t==='freq'||K[c][t][1].o.some(x=>String(t==='ton'?x%12:x)===a);return t==='abs'?4:has(klasse)&&!(t==='ton'&&klasse===4)?klasse:[0,1,2,3,4].find(has)};
const due=area=>Object.keys(rep).filter(t=>t===area||t==='abs'&&area==='ton').flatMap(t=>Object.entries(rep[t]).filter(([,r])=>r[0]<=day()).sort((x,y)=>x[1][0]-y[1][0]).map(([a])=>({a:isNaN(a)?a:+a,c:home(t,a)}))).filter(x=>x.c<=top_());
// Eine Klasse öffnet sich erst mit der bestandenen Prüfung der Klasse davor
const PASS=8,top_=()=>{let c=0;while(c<4&&done[c].test>=PASS)c++;return c};
let voice=saved.sound,klasse=Math.min(saved.klasse,top_()),area=saved.area,mix=saved.mix,run=null,Q=[],i=0,res=[],val=.5,timer,wait,state='today',taps=[],sel=null;
const k_=()=>{const k=Q[i];return K[k.c][k.t][k.s]};
const words=(t,o=0)=>t.split(' ').map((w,j)=>`<span class="w" style="--i:${j+o}">${w}</span>`).join(' ');
const letters=t=>{let n=0;return t.split(' ').map(w=>{const h=`<span class="lw" aria-hidden="true">${[...w].map(c=>`<i class="le" style="--i:${n++}">${c}</i>`).join('')}</span>`;n++;return h}).join(' ')};
const name=(k,a=k.a)=>k.t==='akkord'?CH[a]:k.t==='ton'?spell(k.key,a):k.t==='intervall'?(k.short&&a<5?'Third':IV[a]):k.t==='folge'?cname(k,a):k.t==='takt'?RN[a]:ft(a);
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
 folge:'<rect x="3" y="12" width="4" height="8" rx="1"/><rect x="10" y="5" width="4" height="15" rx="1"/><rect x="17" y="9" width="4" height="11" rx="1"/>',
 takt:'<path d="m2 2 8 8"/><path d="m22 2-8 8"/><ellipse cx="12" cy="9" rx="10" ry="5"/><path d="M7 13.4v7.9"/><path d="M12 14v8"/><path d="M17 13.4v7.9"/><path d="M2 9v8a10 5 0 0 0 20 0V9"/>',
 mix:'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
 vol:'<path d="M11 4.7a.7.7 0 0 0-1.2-.5L6.4 7.6A1.4 1.4 0 0 1 5.4 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.4a1.4 1.4 0 0 1 1 .4l3.4 3.4a.7.7 0 0 0 1.2-.5z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.4 18.4a9 9 0 0 0 0-12.8"/>',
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
// ---------- Aufstieg: zwölf Schritte je Klasse, dann die Prüfung ----------
const steps=c=>AK.reduce((s,a)=>s+step[c][a],0),passed=c=>done[c].test>=PASS,nextArea=c=>AK.filter(a=>step[c][a]<2).sort((a,b)=>step[c][a]-step[c][b])[0];
// Gezeigt wird die kleinere Zahl: am Anfang die geschafften, ab der Hälfte die fehlenden Schritte
const wayText=c=>{const n=steps(c);return passed(c)?'Passed':n>11?'Ready for the exam':n<6?`${n} of 12 steps`:`${12-n} ${n===11?'step':'steps'} to the exam`};
const mixToday=()=>mix&&mix[0]===day()?mix:null,mixDone=()=>mixToday()?.[2].length===5,startArea=()=>mixDone()?nextArea(klasse)||'mix':'mix';
const calmDown=v=>{state=v;stop();clearTimeout(timer);clearTimeout(wait);pal('blau');to.F=1.5;to.B=1;to.H=0;const n=$('#nav');n.hidden=v==='ask';n.querySelectorAll('button').forEach(b=>b.dataset.v===v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'))};
const RUN='<i aria-hidden="true" class="run s"></i><i aria-hidden="true" class="run"></i>',ED='<i aria-hidden="true" class="ed"></i>',title=()=>area==='mix'?'Daily mix':AREA[area];
function today(){calmDown('today');const L=['mix',...AK],m=mixToday(),dots=(n,of,t)=>`<span class="dots" role="img" aria-label="${n} of ${of} ${t} done">${upTo(of).map(j=>`<i class="${j<n?'on':''}"></i>`).join('')}</span>`;
 $('#m').innerHTML=`<button class="ic gear" data-a="settings" aria-label="Settings">${ic('gear')}</button><section class="home"><div><h1 id="ttl" aria-label="${title()}">${letters(title())}</h1><button class="pri glow" data-a="start">${RUN}${ic('play')}Start</button></div>
 <div class="glass list spt"><i aria-hidden="true" class="gl"></i>${L.map(a=>`<button data-a="area" data-v="${a}" aria-pressed="${a===area}">${ic(a)}${a==='mix'?'Daily mix':AREA[a]}${a==='mix'?(m?dots(m[2].length,5,'rounds'):''):dots(step[klasse][a],2,'steps')}</button>`).join('')}<i aria-hidden="true" class="sp"></i>${ED}</div></section>`;glide()}
const glide=()=>{const b=$('.list [aria-pressed=true]'),g=$('.gl');if(b&&g){g.style.transform=`translateY(${b.offsetTop}px)`;g.style.height=b.offsetHeight+'px'}};
// Klassen: ein ruhiger Lichtweg von unten nach oben, der geschaffte Teil leuchtet
function classes(){calmDown('classes');to.B=.55;const app=$('#app'),cs=getComputedStyle($('#nav')),H=app.clientHeight,top=$('#nav').offsetTop,sy=Math.max(74,(parseFloat(getComputedStyle($('#pr')).paddingTop)||0)+64),t=top_(),block=passed(klasse)||klasse!==t||steps(klasse)>11?150:192;
 const gap=Math.min(104,(top-24-block-sy)/4),y=j=>sy+(4-j)*gap+(j<klasse?block-20:0),X=v=>50+12*Math.cos((v-198)/200*Math.PI),path=(a,b)=>{let d='';const n=Math.max(2,Math.round(Math.abs(b-a)/5));for(let j=0;j<=n;j++){const v=a+(b-a)*j/n;d+=`${j?'L':'M'}${X(v).toFixed(1)} ${v.toFixed(1)}`}return d};
 const part=passed(t)?1:steps(t)/12,lit=t<4?y(t)+(y(t+1)-y(t))*part:y(4);
 $('#m').innerHTML=`<section class="way"><svg class="road" width="100%" height="${H}" aria-hidden="true"><path d="${path(y(0),y(4))}" class="dim"/>${lit<y(0)-1?`<path d="${path(y(0),lit)}" class="lit" pathLength="1"/>`:''}</svg>${part&&part<1&&t<4?`<i aria-hidden="true" class="tip" style="left:${X(lit)}px;top:${lit}px"></i>`:''}
 ${K.map((k,j)=>{const on=j===klasse,shut=j>t,ok=passed(j);return`<i aria-hidden="true" class="node ${on?'on':ok?'ok':shut?'shut':'open'}" style="left:${X(y(j))}px;top:${y(j)}px">${on||ok?ic(ok?'check':'c'+j):''}</i>${on?`<div class="here" style="top:${y(j)-30}px"><h1>${k.n}</h1><p>${wayText(j)}</p>${ok&&steps(j)>11?`<button class="pri" data-a="view" data-v="today">${ic('play')}Practise</button>`:steps(j)>11?`<button class="pri" data-a="exam">${ic('test')}Take the exam</button>`:`<button class="pri" data-a="step">${ic('play')}Next step</button>${j===t&&!ok?'<button class="lnk" data-a="exam">Take the exam now</button>':''}`}</div>`
  :`<button class="cl ${shut?'shut':''}" data-a="klasse" data-v="${j}" style="top:${y(j)-22}px" aria-label="${k.n}, ${shut?'locked':wayText(j)}">${k.n}</button>`}`}).join('')}</section>`}
const rate=x=>Math.round(x[0]/x[1]*100),sum=l=>l.reduce((s,x)=>[s[0]+x[0],s[1]+x[1]],[0,0]),areaOf=t=>t==='abs'?'ton':t,areaStat=a=>sum(Object.keys(stat).filter(t=>areaOf(t)===a).flatMap(t=>Object.values(stat[t])));
const say=(t,a)=>t==='freq'?ft(+a):t==='akkord'?CH[a]:t==='ton'?DEG[a]:t==='abs'?NN[a]:t==='takt'?RN[a]:t==='folge'?a+' chord':IV[a];
function weakest(only,all){let w;for(const t in stat)if(!only||areaOf(t)===only)for(const a in stat[t]){const x=stat[t][a];if(x[1]>=(all?1:4)&&(all||rate(x)<85)&&home(t,a)<=top_()&&(!w||rate(x)<rate(w.x)))w={t,a,x}}
 if(w){const m=Object.entries(conf[w.t][w.a]||{}).sort((x,y)=>y[1]-x[1])[0];if(m&&m[1]>1){w.b=m[0];w.n=m[1]}}return w}
// Kurve über Wochen (Montag bis Sonntag) und Übungstage dieser Woche
function weeks(){const wk=d=>Math.floor((d+3)/7),D=day(),now_=wk(D),W={};for(const d in days){const x=W[wk(+d)]??=[0,0];x[0]+=days[d][0];x[1]+=days[d][1]}
 const list=Object.keys(W).map(Number).filter(w=>w>now_-12&&w<=now_).sort((a,b)=>a-b);if(!list.length)return'';
 const mon=now_*7-3,ds=['M','T','W','T','F','S','S'].map((l,n)=>`<i class="${days[mon+n]?'on':''} ${mon+n===D?'now':''}">${l}</i>`).join(''),nd=[0,1,2,3,4,5,6].filter(n=>days[mon+n]).length;
 let c='<p class="soft">Your curve starts with your second week.</p>';
 if(list.length>1){const a=list[0],X=w=>14+(w-a)/(now_-a)*292,lo=Math.max(0,Math.min(...list.map(w=>rate(W[w])))-12),Y=w=>108-(rate(W[w])-lo)/(100-lo)*78,pt=list.map(w=>[X(w),Y(w)]),path=pt.map(([x,y],n)=>{if(!n)return`M${x} ${y}`;const[u,v]=pt[n-1],m=(u+x)/2;return`C${m} ${v} ${m} ${y} ${x} ${y}`}).join(''),f=list[0],l=list.at(-1),[g,h,k]=P.blau;
  c=`<svg class="curve" viewBox="0 0 320 136" role="img" aria-label="Right answers: ${rate(W[f])} percent in the first week, ${rate(W[l])} percent in the latest"><defs><linearGradient id="cg"><stop stop-color="${g}"/><stop offset=".6" stop-color="${h}"/><stop offset="1" stop-color="${k}"/></linearGradient><filter id="cb" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="7"/></filter></defs><path d="${path}" stroke="${h}" stroke-width="9" opacity=".65" filter="url(#cb)"/><path d="${path}" stroke="url(#cg)" stroke-width="3.5"/>${pt.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.5"/>`).join('')}<text x="8" y="${Y(f)-13}">${rate(W[f])} %</text><text x="312" y="${Y(l)-13}" text-anchor="end">${rate(W[l])} %</text><text class="dim" x="8" y="132">${now_-a===1?'Last week':now_-a+' weeks ago'}</text><text class="dim" x="312" y="132" text-anchor="end">This week</text></svg><p class="cred">Share of right answers. A harder class pulls it down at first.</p>`}
 return`${c}<div class="days" role="img" aria-label="${nd} practice days this week">${ds}</div><p class="soft">${nd===1?'1 day':nd+' days'} practised this week</p>`}
const canInstall=()=>window.top===window&&!matchMedia('(display-mode: standalone)').matches&&!navigator.standalone;
function progress(){calmDown('progress');to.B=.5;const L=AK.map(a=>[a,areaStat(a)]).sort((x,y)=>(x[1][1]?rate(x[1]):101)-(y[1][1]?rate(y[1]):101)),any=L[0][1][1];
 if(!sel||!areaStat(sel)[1])sel=areaOf(weakest()?.t||'')||L[0][0];const w=any&&(weakest(sel)||weakest(sel,1)),h=w?say(w.t,w.a):'Nothing here yet';
 $('#m').innerHTML=`${any?`<button class="ic gear" data-a="time" aria-label="Over time">${ic('progress')}</button>`:''}<section class="past"><div><h1 aria-label="${h}">${letters(h)}</h1><p class="soft">${!w?'Start with the Daily mix.':w.b?`Often heard as ${say(w.t,w.b)}`:`${w.x[0]} of ${w.x[1]} right`}</p><button class="pri" data-a="${w?'train':'start'}">${ic('play')}${w?'Practise':'Start'}</button></div>
 <div class="bars">${L.map(([a,x],j)=>`<button data-a="sel" data-v="${a}" aria-pressed="${!!any&&a===sel}" ${x[1]?'':'disabled'} aria-label="${AREA[a]}, ${x[1]?rate(x)+' percent right':'not practised yet'}"><span>${ic(a)}${AREA[a]}</span>${bar(x[1]?rate(x):0,j)}</button>`).join('')}</div></section>`}
const bar=(p,j=0)=>`<i class="bar" aria-hidden="true"><i class="gr" style="width:${p}%;--i:${j}"></i></i>`;
// ---------- Einstieg: zeigen, hören, eine Frage, los ----------
function intro(s=0){calmDown('intro');$('#nav').hidden=true;to.H=.6;
 const top=[`<h1>${words('Train your ear.')}</h1><p>Notes, chords, rhythm and more. About ten minutes a day.</p>`,
  `<h1>${words('Hear the difference.')}</h1><p>Tap both and listen. Hear nothing? Turn your volume up.</p><div class="words"><button data-a="demo" data-v="dur">Major</button><button data-a="demo" data-v="moll">Minor</button></div>`,
  `<h1>${words('Where do you start?')}</h1><p>Five classes. Each exam you pass opens the next one.</p>`][s];
 $('#m').innerHTML=`<section class="intro"><div>${top}</div>${s<2?`<button class="pri" data-a="intro" data-v="${s+1}">Continue${ic('next')}</button>`:`<div class="glass pickone">${[['I’m new to this','Starts with major and minor',0],['My ear is trained','Goes straight to the first exam',1]].map(([a,b,c])=>`<button data-a="level" data-v="${c}"><b>${a}</b><span>${b}</span></button>`).join('')}${ED}</div>`}</section>`}
const VIEW={today,classes,progress};
let deep=false;
const push=v=>{try{history[deep?'replaceState':'pushState']({v},'');deep=true}catch(e){}};
const go=v=>{if(v==='today'){if(deep)history.back();else today()}else{push(v);VIEW[v]()}};
addEventListener('popstate',e=>{document.querySelector('.sheet')?.remove();const v=e.state?.v;deep=!!v&&v!=='today';if(VIEW[v])VIEW[v]();else{today();if(v)try{history.replaceState({v:'today'},'')}catch(x){}deep=false}});
const shuffle=a=>{a=[...a];for(let j=a.length-1;j>0;j--){const n=Math.floor(Math.random()*(j+1));[a[j],a[n]]=[a[n],a[j]]}return a};
const weighted=(t,pool,c)=>{const s=stat[t==='ton'&&c===4?'abs':t],w=pool.map(a=>{const x=s[t==='ton'?a%12:a];return x&&x[1]>1?1+3*(1-x[0]/x[1]):1.5});let r=Math.random()*w.reduce((a,b)=>a+b,0);return pool[w.findIndex(v=>(r-=v)<0)]??pick(pool)};
function make(t,c,s,last,must,j=0,focus){const k=K[c][t][s],q={t,c,s},fits=(x,a)=>String(t==='ton'?x%12:x)===String(a),pool=t==='freq'?FQ:t==='folge'?k.o.filter(x=>DG[x][0]):k.o,hit=must!=null?pool.filter(x=>fits(x,must)):[];
 if(hit.length)q.a=pick(hit);
 else if(focus&&Math.random()<.65){const a=focus.b!=null&&Math.random()<.5?focus.b:focus.a,m=pool.filter(x=>fits(x,a));q.a=m.length?pick(m):weighted(t,pool,c)}
 else do q.a=weighted(t,pool,c);while(pool.length>2&&last&&last.a===q.a);
 if(t==='ton'){q.ref=!!k.ref;q.pool=pool;const l=last?.key;q.key=!k.keys?0:k.keys==='block'&&l!=null&&j%5?l:pick(KEYS.filter(x=>x!==l))}
 if(t==='akkord'){q.r=50+Math.floor(Math.random()*10);q.o=pool;q.roll=!!k.roll}
 if(t==='intervall'){q.dir=k.down&&Math.random()<.5?-1:1;q.both=!!k.both;q.short=!!k.short;q.r=55+Math.floor(Math.random()*8)+(q.dir<0?9:0);q.o=(pool.length>4?shuffle(pool.filter(x=>x!==q.a)).sort((x,y)=>Math.abs(x-q.a)-Math.abs(y-q.a)).slice(0,3).concat(q.a):pool).slice().sort((x,y)=>x-y)}
 if(t==='freq'){q.a=Math.round(q.a*2**(Math.random()*.6-.3));q.db=k.db*(k.cut&&Math.random()<.5?-1.3:1);q.tol=k.tol;q.song=songN++%2}
 // Folge: beginnt auf dem Grundakkord, der schon dasteht; q.a kommt sicher darin vor
 if(t==='folge'){q.key=pick(k.keys);q.min=!!k.min;const at=1+Math.floor(Math.random()*(k.len-1));let n=0;do{q.seq=[k.o[0]];for(let m=1;m<k.len;m++)q.seq.push(m===at?q.a:pick(k.o))}while(q.seq.some((x,m)=>m&&x===q.seq[m-1])&&++n<200);q.ans=[k.o[0]];
  const need=[...new Set(q.seq.slice(1))];q.o=need.concat(shuffle(k.o.filter(x=>!need.includes(x)))).slice(0,Math.min(4,k.o.length)).sort((x,y)=>k.o.indexOf(x)-k.o.indexOf(y))}
 if(t==='takt'){const l=RH[q.a];do q.h=pick(l);while(last?.h===q.h);q.bpm=k.bpm;q.tol=k.tol}
 return q}
// Zehn Fragen eines Bereichs: Fälliges zuerst, jede zweite Frage
function round(a,c,focus){const again=focus?[]:due(a).slice(0,5),L=[],s=focus?1:Math.min(1,step[c][a]);for(let j=0;j<10;j++){const d=j%2?null:again.shift();L.push(make(a,d?d.c:c,d?1:s,L.at(-1),d?.a,j,focus))}
 // Notes: eine Tonart für je fünf Fragen, auch wenn Wiederholungen aus anderen Klassen dazwischenliegen
 if(a==='ton'){const R=L.filter(q=>q.ref),free=R.some(q=>K[q.c].ton[q.s].keys);let key=0;R.forEach((q,j)=>{if(free&&!(j%5))key=pick(KEYS.filter(x=>!j||x!==key));q.key=key})}return L}
// Daily mix: fällige Bereiche, dann der schwächste, dann was am längsten nicht dran war
function mixAreas(){const n=a=>due(a).length,w=weakest(),L=AK.filter(n).sort((a,b)=>n(b)-n(a));if(w)L.push(areaOf(w.t));L.push(...[...AK].sort((a,b)=>(lastDay[a]??-1)-(lastDay[b]??-1)||step[klasse][a]-step[klasse][b]));return[...new Set(L)].slice(0,5)}
// r: areas (Runden), c (Klasse), dazu mix, exam oder focus
function start(r){push('ask');audio().catch(()=>{});$('#nav').hidden=true;
 if(r.mix){if(!mixToday()||mixDone())mix=[day(),mixAreas(),[]];r.areas=mix[1].slice(mix[2].length);save()}
 if(r.exam){const o=shuffle(AK);Q=[...o,...o].map((a,j)=>make(a,r.c,1,null,null,j));for(let j=6;j<12;j++)for(let n=0;n<9&&Q[j].a===Q[j-6].a;n++)Q[j]=make(Q[j].t,r.c,1)}
 else Q=r.areas.flatMap((a,n)=>round(a,r.c,r.focus).map(k=>({...k,n})));
 run=r;i=0;res=[];if(!saved.phones&&Q.some(k=>k.t==='freq'))phones();else ask()}
function phones(){calmDown('hint');$('#nav').hidden=true;to.H=.6;$('#m').innerHTML=`<section class="intro"><div><span class="hint">${ic('today')}</span><h1>${words('Headphones on.')}</h1><p>Phone speakers barely play low frequencies. With headphones you’ll hear all of it.</p></div><button class="pri" data-a="phones">Continue${ic('next')}</button></section>`}
const top=cmp=>{const n=run.mix?mix[1].length*10:Q.length,d=n-Q.length+res.length;return`<div class="top"><button class="ic" data-a="view" data-v="today" aria-label="End lesson">${ic('x')}</button><div class="meter" role="progressbar" aria-label="Question ${Math.min(n,d+(state==='ask'?1:0))} of ${n}" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${d}"><i style="width:${d/n*100}%"></i></div><button class="ic" data-a="${cmp?'cmp':'again'}" aria-label="${cmp?'Compare with your answer':'Play again'}">${ic(cmp?'cmp':'vol')}</button></div>`};
const sheetBox=(h,c='')=>`<div class="glass box spt ${c}">${h}<i aria-hidden="true" class="sp"></i>${ED}</div>`;
const slots=k=>k.seq.map((_,j)=>`<span class="${k.ans[j]?'':j===k.ans.length?'next':'later'}">${k.ans[j]?cname(k,k.ans[j]):'–'}</span>`).join('');
const slider=(q='')=>`<div class="sl"><div class="tr" aria-hidden="true"><i></i></div>${q}<i class="th" aria-hidden="true"></i></div><div class="ax" aria-hidden="true"><span>100 Hz</span><span>10 kHz</span></div>`;
function ask(){calmDown('ask');const k=Q[i];val=.5;taps=[];
 const q={akkord:k.a in{grund:1,um1:1,um2:1}?'Which position?':'Which chord?',ton:'Which note?',intervall:'Which interval?',freq:K[k.c].freq[k.s].cut?'Where does it change?':'Where is it louder?',folge:'What comes next?',takt:'Tap it back'}[k.t];let u='';
 if(k.o)u=sheetBox(k.o.map((x,j)=>`<button class="ans" data-a="${k.t==='folge'?'chord':'ans'}" data-v="${x}" style="--i:${j}">${name(k,x)}</button>`).join(''),'rows');
 if(k.t==='ton'){const two=k.pool.length>12,row=(from,to)=>{let x=0,R=[];for(let n=from;n<=to;n++){const p=(k.key+n)%12,w=W7.includes(p);R.push({n,w,l:w?x:x-.29,r:w?x+1:x+.29});if(w)x++}
   const a=Math.min(...R.map(e=>e.l)),s=Math.max(...R.map(e=>e.r))-a,pc=v=>(v/s*100).toFixed(3)+'%';return`<div class="keys">${R.map(e=>{const v=two?e.n:e.n%12;return`<button class="${e.w?'wk':'bk'}" data-a="ans" data-n="${e.n}" data-v="${v}" ${k.pool.includes(v)?'':'disabled'} aria-label="${spell(k.key,e.n)}" style="left:calc(${pc(e.l-a)} + ${e.w?1.5:0}px);width:calc(${pc(e.r-e.l)} - ${e.w?3:0}px)"></button>`}).join('')}</div>`};
  u=sheetBox(two?row(12,23)+row(0,11):row(0,12),'kb')}
 if(k.t==='freq')u=sheetBox(`<output id="fo" class="num">${ft(fOf(.5))}</output><p id="ab" class="msg" aria-hidden="true">Original</p>${slider('<input id="fr" type="range" min="0" max="1" step=".005" value=".5" aria-label="Frequency">')}<button class="vh" data-a="ans">Answer</button>`,'fq');
 if(k.t==='takt')u=sheetBox(`<button id="pad" class="pad" disabled><b>Listen</b><span class="dots" aria-hidden="true">${k.h.map(()=>'<i></i>').join('')}</span></button>`);
 $('#m').innerHTML=`<section class="ask">${top()}<div class="q"><h1 aria-label="${q}">${letters(q)}</h1>${k.t==='folge'?`<p class="slots">${slots(k)}</p>`:''}</div>${u}</section>`;

 if(k.t==='ton'){$('.q').setAttribute('aria-live','polite');if(opens()){opening(k);return}asks(k)}
 timer=setTimeout(hear,i?k.t==='ton'?120:350:500)}
// Notes: Die Tonart erklingt einmal, dann kommen nur noch Töne. Neu vorgestellt wird sie, wenn sie wechselt oder etwas anderes dazwischen war.
const opens=()=>{const k=Q[i];let p=i-1;if(k.t!=='ton'||!k.ref)return false;while(Q[p]?.t==='ton'&&!Q[p].ref&&Q[p].n===k.n)p--;const q=Q[p];return!(q?.t==='ton'&&q.ref&&q.n===k.n&&q.key===k.key)};
const after=(ms,f)=>{const my=tok;setTimeout(()=>{if(my===tok)f()},ms)},major=k=>spell(k.key,0)+' major';
const key=n=>document.querySelector(`.keys [data-n="${n}"]`),light=a=>{document.querySelectorAll('.keys .on').forEach(x=>x.classList.remove('on'));for(const n of[].concat(a))(key(n)||key(n-12))?.classList.add('on')};
const head=(h,p='')=>{$('.q').innerHTML=`<h1 aria-label="${h}">${letters(h)}</h1>${p}`},asks=k=>head('Which note?',k.ref?`<button class="keyb" data-a="key" aria-label="Hear ${major(k)} again">${ic('vol')}${major(k)}</button>`:'');
async function opening(k){k.phase=1;$('.ask').classList.add('open');head(major(k),'<p>This is home</p>');$('.ask').insertAdjacentHTML('beforeend','<button class="go skip" data-a="skip" aria-label="Skip to the first note"></button>');
 try{await audio()}catch(e){fail();return}if(state!=='ask'||Q[i]!==k||!k.phase)return;fresh();const b=base(k.key),d=isPad()?.9:.62;
 [[0,4,7],[0,5,9],[-1,2,7],[0,4,7]].forEach((c,j)=>{const l=j===3?1.5:d*.97;tone(b-12+[0,5,-5,0][j],j*d,l,.75);chord(c.map(x=>b+x),j*d,l,.55);after(60+j*d*1e3,()=>light(c.map(x=>(x+12)%12)))});timer=setTimeout(question,3*d*1e3+1350)}
function question(){const k=Q[i];if(state!=='ask'||!k.phase)return;k.phase=0;stop();light([]);$('.skip')?.remove();$('.ask').classList.remove('open');asks(k);hear()}
// Auflösung auf der Klaviatur: der Ton geht Schritt für Schritt zum Grundton, die Tasten leuchten mit. Gibt die Dauer zurück.
function resolve(k,ok,said){const a=k.a,b=base(k.key),o=Math.floor(a/12)*12,m=a-o,S=[0,2,4,5,7,9,11],way=!k.ref?[]:(m<=6?S.filter(x=>x<m).reverse():[...S.filter(x=>x>m),12]).map(x=>x+o),g=(ok?.27:.36)*(isPad()?1.4:1),t0=ok?.05:.25;
 $('.ask').classList.add('done',ok?'right':'wrong');$('.top').outerHTML=top(!ok);if(ok)$('.ask .glass').insertAdjacentHTML('beforeend',RUN);
 head(spell(k.key,a),`<p>${ok?'Right.'+(k.ref?` ${m?DEG[m]:'The root'} of ${major(k)}`:''):`Not quite. You said ${said}`}</p>${ok?'':'<p><span class="shy">Tap to continue</span></p>'}`);
 $('.ask').insertAdjacentHTML('beforeend','<button class="go" data-a="next" aria-label="Continue"></button>');if(!ok)key(k.said)?.classList.add('no');light(a);fresh();
 tone(b+a,t0,way.length?g*1.6:1.2,1.4);way.forEach((x,j)=>{const t=t0+g*1.7+j*g,end=j===way.length-1;tone(b+x,t,end?1.5:g*.95,end?1.4:1.05);after((t+.06)*1e3,()=>light(x))});
 $('.go').focus({preventScroll:true});shown=performance.now();return(way.length?t0+g*1.7+(way.length-1)*g+.75:1.3)*1e3}
function hear(){const k=Q[i];if(state!=='ask'&&state!=='show'||k.phase)return;if(k.t==='freq'){eqLoop(k).catch(fail);return}fresh(k.t!=='takt');
 if(k.t!=='takt'){notes(k);return}
 if(state==='show'){takt(k,0);return}
 // erst zuhören, dann tippen
 clearTimeout(wait);taps=[];const p=$('#pad'),b=60/k.bpm;p.disabled=true;p.firstChild.textContent='Listen';dotsOn();const end=takt(k);wait=setTimeout(()=>{if(state!=='ask'||Q[i]!==k)return;p.disabled=false;p.firstChild.textContent='Tap'},(end+b*.5+.06)*1e3)}
const fail=()=>{const p=$('.q h1');if(p)p.textContent='The sound isn’t loading. Check your connection.'};
const dotsOn=()=>document.querySelectorAll('.pad .dots i').forEach((d,j)=>d.classList.toggle('on',j<taps.length));
// Rhythmus: nur die Abstände zählen, nicht der Startpunkt. So stört auch die Verzögerung von Bluetooth-Kopfhörern nicht.
function beat(ms){const k=Q[i];if(state!=='ask'||k.t!=='takt'||$('#pad').disabled)return;taps.push(ms/1e3);dotsOn();flare();clearTimeout(wait);if(taps.length>=k.h.length){answer();return}
 const s=15/k.bpm,gap=Math.max(...k.h.slice(1).map((h,j)=>h-k.h[j]));wait=setTimeout(()=>answer(),(gap*s+1.2)*1e3)}
function match(taps,h,s){const sub=(n,from=0)=>n?upTo(h.length).slice(from,h.length-n+1).flatMap(a=>sub(n-1,a+1).map(r=>[a,...r])):[[]];let best;
 for(const g of sub(taps.length))for(let f=.94;f<1.061;f+=.02){const d=taps.map((t,j)=>t-h[g[j]]*s*f),m=[...d].sort((a,b)=>a-b)[d.length>>1],e=d.map(x=>x-m),c=e.reduce((a,b)=>a+Math.abs(b),0);if(!best||c<best.c-1e-9)best={c,g,e}}
 return h.map((_,j)=>{const n=best.g.indexOf(j);return n<0?null:best.e[n]})}
function judge(k){const e=match(taps,k.h,15/k.bpm),bad=e.map((x,j)=>[x,k.h[j]]).filter(([x])=>x==null||Math.abs(x)>k.tol),n=k.h.length-bad.length,ok=bad.length<=(k.h.length>4?1:0);let t='All on time';
 if(bad.length){const[x,h]=bad[0],w=Math.floor(h/4+.001)+1+(h%4===2?' and':'');t=x==null?'You missed one':`${Math.abs(x)<k.tol*1.8?'A little ':''}${x>0?'late':'early'} ${h%2?'after':'on'} ${w}`}return{ok,n,t:t[0].toUpperCase()+t.slice(1),e}}
function answer(v){if(state!=='ask'||Q[i].phase)return;const k=Q[i];let ok,said=null,big,sub='';clearTimeout(wait);
 if(k.t==='freq'){const f=fOf(val);ok=Math.abs(Math.log2(f/k.a))<=k.tol;said=ft(f);k.said=f}
 else if(k.t==='folge'){const j=k.seq.findIndex((g,n)=>g!==k.ans[n]);ok=j<0;said=k.ans.map(g=>cname(k,g)).join(', ');if(!ok){k.a=k.seq[j];k.said=k.ans[j]}big=k.seq.map(g=>`<span>${cname(k,g)}</span>`).join(' ');sub=`In ${spell(k.key,0)} ${k.min?'minor':'major'}`}
 else if(k.t==='takt'){k.r=judge(k);ok=k.r.ok;k.said=k.a}
 else{k.said=isNaN(v)?v:+v;ok=String(k.a)===String(v);said=name(k,k.said);big=name(k);sub=k.t==='akkord'?parts(k):k.t==='ton'?'':`${rootName(k.r)} to ${k.dir<0?below(k.r,k.a):above(k.r,k.a)}`}
 state='show';res.push(ok);learn(k,ok);clearTimeout(timer);
 if(k.t==='ton'){if(ok){to.B=1.3;pulse()}else{pal('grau');to.B=.6}const ms=resolve(k,ok,said);if(ok)timer=setTimeout(next,ms);return}
 if(ok){to.B=1.3;pulse();if(k.t==='folge'||k.t==='takt')stop()}else{pal('grau');to.B=.6;if(k.t!=='freq'){fresh(k.t!=='takt');k.t==='takt'?takt(k,0):notes(k,k.a,true)}}
 const len=Math.max(...name(k).split(' ').map(x=>x.length)),foot=`${ok?RUN:'<p class="foot"><span class="shy">Tap to continue</span></p>'}`;let h;
 if(k.t==='freq')h=`<p class="num bl">${ft(k.a)}</p><p class="msg">${ok?'Close enough. ':'Not quite. '}You said ${said}</p>${slider(`<i class="mk" style="--v:${val}"></i>`)}${ok?RUN:''}`;
 else if(k.t==='takt')h=`<p class="num bl sm">${k.r.n} of ${k.h.length}</p><p class="msg">${ok?'Right. ':'Not quite. '}${k.r.t}</p><div class="beat" aria-hidden="true"><div class="tr"></div>${upTo(4).map(n=>`<span style="--p:${n*4/15}">${n+1}</span>`).join('')}${k.h.map((x,j)=>{const e=k.r.e[j];return`<i class="${e==null?'miss':Math.abs(e)>k.tol?'off':''}" style="--p:${Math.max(0,Math.min(1,(x+(e==null||Math.abs(e)<=k.tol?0:Math.sign(e)*Math.max(.7,Math.abs(e)*k.bpm/15)))/15))}"></i>`}).join('')}</div>${foot}`;
 else h=`<div class="sol"><p class="big bl ${k.t==='folge'?'seq':big.includes(' ')?'two':''}" ${k.t==='folge'?'':`style="--n:${Math.max(len,4)}"`}>${big}</p><p class="msg">${ok?'Right. '+sub:`Not quite. You said ${said}`}</p></div>${foot}`;
 $('#m').innerHTML=`<section class="ask done ${ok?'right':'wrong'}">${top(!ok&&k.t!=='takt')}<div class="q"></div><div aria-live="polite">${sheetBox(h,k.t==='freq'?'fq':'res')}</div><button class="go" data-a="next" aria-label="Continue"></button></section>`;
 if(k.t==='freq')$('.ask .sl').style.setProperty('--v',vOf(k.a));$('.go').focus({preventScroll:true});shown=performance.now();
 if(ok)timer=setTimeout(next,{freq:1900,folge:2100,takt:2200}[k.t]||1700)}
let shown=0;
const below=(r,n)=>{const l=(LT.indexOf(rootName(r)[0])-ST[n]+14)%7,p=((r-n)%12+12)%12,d=((p-W7[l])%12+18)%12-6;return Math.abs(d)>1?NN[p]:LT[l]+(d>0?'♯':d<0?'♭':'')};
function compare(){const k=Q[i];if(k.t==='freq'){const mk=v=>$('.ask .sl')?.style.setProperty('--v',v);mk(vOf(k.said));eqLoop(k,k.said);wait=setTimeout(()=>{if(state==='show'&&Q[i]===k){mk(vOf(k.a));eqLoop(k)}},6200);return}
 fresh();if(k.t==='ton'){const b=base(k.key);light(k.said);tone(b+k.said,0,1.1,1.4);tone(b+k.a,1.4,2,1.4);after(1460,()=>light(k.a));return}
 if(k.t==='folge'){folge(k,k.ans);folge(k,k.seq,k.seq.length*beatOf()+1);return}notes({...k,roll:0},k.said);const my=tok;setTimeout(()=>{if(my===tok)notes({...k,roll:0})},isPad()?4000:2900)}
function next(){clearTimeout(timer);clearTimeout(wait);if(state!=='show')return;const k=Q[i];i++;if(!run.exam&&(!Q[i]||Q[i].n!==k.n))closeRound(k.n);i<Q.length?ask():end()}
// Runde zu Ende: ab 8 von 10 ist der Schritt geschafft
function closeRound(n){const a=run.areas[n],r=res.filter((_,j)=>Q[j].n===n&&_).length;lastDay[a]=day();if(r>=PASS&&!run.focus&&step[run.c][a]<2)step[run.c][a]++;if(run.mix)mix[2].push(r);(run.out??=[]).push([a,r,10]);save()}
function end(){calmDown('end');to.B=.7;$('#nav').hidden=true;pulse();const ok=res.filter(Boolean).length;let L=run.out||[],n=ok,of=res.length,s='',good=false,next_='';
 if(run.exam){L=AK.map(a=>[a,res.filter((x,j)=>Q[j].t===a&&x).length,2]);good=ok>=10&&L.every(x=>x[1]);const c=run.c;done[c].test=Math.max(done[c].test||0,good?ok-2:Math.min(7,ok));
  if(good){if(c<4&&klasse===c)klasse=c+1;save();passedView(c);return}s=ok>=10?'Every area needs one right':`10 right ${c<4?'open '+K[c+1].n:'pass the class'}`}
 else{if(run.mix){L=mix[1].map((a,j)=>[a,mix[2][j],10]);n=L.reduce((x,y)=>x+y[1],0);of=50}s=run.focus?ok>=PASS?'Getting steadier':'Worth another round':wayText(run.c);if(!run.focus&&!passed(run.c)&&steps(run.c)>11)next_=`<button class="pri wide" data-a="exam">${ic('test')}Take the exam</button>`}
 save();
 $('#m').innerHTML=`<section class="end"><div><h1 aria-label="${n} of ${of}"><span aria-hidden="true" class="cu" style="--n:${n}"></span><span aria-hidden="true"> of ${of}</span></h1><p><span class="shy">${s}</span></p></div><div><div class="bars">${L.map(([a,r,m],j)=>`<div><span>${ic(a)}${AREA[a]}<b>${r}</b></span>${bar(r/m*100,j)}</div>`).join('')}</div><div class="foots">${run.mix?'':`<button class="sec wide" data-a="redo">${ic('again')}Again</button>`}${next_||`<button class="pri wide" data-a="home">Done${ic('check')}</button>`}</div>${next_?'<button class="lnk mid" data-a="home">Later</button>':''}</div></section>`}
function passedView(c){to.B=1;$('#m').innerHTML=`<section class="won"><i class="node ok" aria-hidden="true">${upTo(10).map(j=>`<i class="sk" style="--r:${j*36}deg"></i>`).join('')}${ic('check')}</i><div><h1 aria-label="${K[c].n} passed">${letters(K[c].n+' passed')}</h1><p>${c<4?K[c+1].n+' is open':'You finished all five classes'}</p><button class="pri" data-a="view" data-v="classes">Continue${ic('next')}</button></div></section>`}
const single=(a,c)=>start({areas:[a],c});
const A={start:()=>area==='mix'?start({mix:1,c:klasse}):single(area,klasse),step:()=>{area=nextArea(klasse);single(area,klasse)},redo:()=>start({areas:run.areas,c:run.c,exam:run.exam,focus:run.focus}),again:hear,skip:()=>{clearTimeout(timer);question()},key:()=>{const k=Q[i],b=base(k.key);if(state!=='ask')return;fresh();chord([b-12,b,b+4,b+7],0,1.3,.5);tone(b+k.a,isPad()?2:1.5,2.8,1.5)},cmp:compare,next:()=>{if(performance.now()-shown>300)next()},ans:b=>answer(b.v),
 chord:b=>{const k=Q[i];if(state!=='ask'||k.ans.length>=k.seq.length)return;k.ans.push(b.v);$('.slots').innerHTML=slots(k);if(k.ans.length===k.seq.length)timer=setTimeout(answer,220)},
 home:()=>{area=startArea();save();go('today')},view:b=>{if(b.v!==state)go(b.v)},
 area:b=>{area=b.v;save();const h=$('#ttl');h.setAttribute('aria-label',title());h.innerHTML=letters(title());document.querySelectorAll('.list [aria-pressed]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.v===area));glide()},
 klasse:b=>{const t=top_();if(+b.v>t){open(`${K[b.v].n} is locked`,`<p class="soft">${+b.v===t+1?'':`It opens after ${K[b.v-1].n}. `}Get ten of twelve right in the ${K[t].n} exam to open ${K[t+1].n}.</p><button class="pri" data-a="exam">${ic('test')}Take the ${K[t].n} exam</button>`);return}klasse=+b.v;save();classes()},
 exam:()=>{$('.sheet')?.remove();start({exam:1,c:top_()})},
 sel:b=>{sel=b.v;progress()},time:()=>{const m=Object.keys(conf).flatMap(t=>Object.entries(conf[t]).flatMap(([a,o])=>Object.entries(o).map(([b,n])=>[n,say(t,a),say(t,b)]))).filter(x=>x[0]>1).sort((x,y)=>y[0]-x[0]).slice(0,5);open('Over time',`${weeks()}${m.length?`<h3>Mix-ups</h3><ul class="mixups">${m.map(([n,a,b])=>`<li>${a}<span>heard as ${b}</span><b>${n}×</b></li>`).join('')}</ul>`:''}`)},
 train:()=>{const w=weakest(sel)||weakest(sel,1),t=areaOf(w.t),has=c=>t==='freq'||[w.a,w.b??w.a].every(a=>K[c][t][1].o.some(x=>String(t==='ton'?x%12:x)===a)),c=w.t==='abs'?4:has(klasse)?klasse:upTo(5).find(c=>c<=top_()&&has(c))??home(w.t,w.a);start({areas:[t],c,focus:{a:w.a,b:w.b}})},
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
 intro:b=>intro(+b.v),tour:()=>{$('.sheet')?.remove();try{history.replaceState({v:'today'},'')}catch(e){}deep=false;intro()},level:b=>{klasse=0;area='mix';save();today();+b.v?A.exam():single('akkord',0)},
 demo:async b=>{await audio().catch(()=>{});fresh();notes({t:'akkord',a:b.v,r:57});pulse();flare();document.querySelectorAll('.intro .words button').forEach(x=>x.classList.toggle('heard',x.dataset.v===b.v))},
 install:async()=>{if(prompt_){prompt_.prompt();prompt_=null;return}const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);sheet('Add to Home Screen',ios?['Open this page in Safari','Tap Share, the square with the arrow','Choose Add to Home Screen']:['Open your browser’s menu','Choose Install app or Add to Home Screen'])},
 close:()=>{stop();$('.sheet')?.remove();if(history.state?.v==='settings')history.back()},
 reset:()=>{const x=document.querySelector('[data-a=reset]');if(x.dataset.sure){for(const o of[stat,conf,rep])for(const t in o)o[t]={};for(const o of[days,lastDay])for(const d in o)delete o[d];for(let c=0;c<5;c++){done[c]={};for(const a of AK)step[c][a]=0}mix=null;klasse=0;area='mix';save();A.close()}else{x.dataset.sure=1;x.lastChild.textContent='Tap again to delete everything'}}};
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
// Regler: ziehen und loslassen ist die Antwort. Mit der Tastatur antwortet Enter.
const setV=v=>{val=Math.max(0,Math.min(1,v));const r=$('#fr'),o=$('#fo');if(r)r.value=val;if(o)o.textContent=ft(fOf(val));$('.fq .sl')?.style.setProperty('--v',val)};
addEventListener('keydown',e=>{if(state!=='ask')return;if(e.target.id==='fr'&&e.key==='Enter')answer();if(e.target.id==='pad'&&!e.repeat&&(e.key===' '||e.key==='Enter')){e.preventDefault();beat(e.timeStamp)}if(e.key>='1'&&e.key<='4')document.querySelectorAll('.ans')[e.key-1]?.click()});
document.addEventListener('input',e=>{if(e.target.id==='fr')setV(+e.target.value)});
let drag=null;const mv=e=>{const r=$('.fq .sl').getBoundingClientRect();setV((e.clientX-r.left-15)/(r.width-30))};
document.addEventListener('pointerdown',e=>{const g=e.target.closest('.spt');if(g){spot(g,e);g.classList.add('lit')}
 if(state==='ask'&&e.target.closest('#pad'))beat(e.timeStamp);
 if(state==='ask'&&Q[i].t==='freq'&&e.target.closest('.fq')&&drag==null){drag=e.pointerId;$('.fq').classList.add('hold');mv(e)}});
const spot=(g,e)=>{const r=g.getBoundingClientRect();g.style.setProperty('--x',e.clientX-r.left+'px');g.style.setProperty('--y',e.clientY-r.top+'px')};
addEventListener('pointermove',e=>{if(drag===e.pointerId&&$('#fr'))mv(e);const g=e.target.closest?.('.spt');if(g)spot(g,e)});
const lift=e=>{document.querySelectorAll('.lit').forEach(g=>g.classList.remove('lit'));if(drag!==e.pointerId)return;drag=null;$('.hold')?.classList.remove('hold');if(e.type==='pointerup'&&state==='ask')answer()};addEventListener('pointerup',lift);addEventListener('pointercancel',lift);
addEventListener('resize',()=>{if(state==='classes')classes();if(state==='today')glide()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();clearTimeout(timer)}});
/* iPhone, Home Screen: after iOS grows the window, fixed elements can stay short. Follow the real window height. */
const full=()=>{const a=$('#app');if(!navigator.standalone)return;a.style.height='';if(innerHeight>a.clientHeight+1){a.style.bottom='auto';a.style.height=innerHeight+'px'}else a.style.bottom='';size()};
addEventListener('resize',full);[300,1000,2000].forEach(t=>setTimeout(full,t));addEventListener('pageshow',full);document.addEventListener('visibilitychange',()=>document.hidden||full());
addEventListener('resize',size);new ResizeObserver(size).observe(cv);document.querySelectorAll('#nav button').forEach(b=>b.insertAdjacentHTML('afterbegin',ic(b.dataset.v)));size();if(saved.intro){area=startArea();today()}else intro();requestAnimationFrame(frame);
// Offline und auf dem Home-Bildschirm
if('serviceWorker'in navigator&&location.protocol==='https:'||location.hostname==='localhost')navigator.serviceWorker?.register('sw.js').catch(()=>{});
if(!canInstall())navigator.storage?.persist?.().catch(()=>{});
}
