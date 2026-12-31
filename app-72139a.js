{
// The clef shapes come from the Bravura typeface (SIL Open Font License).
const $=i=>document.getElementById(i), N=['C','D','E','F','G','A','B'], SEMI=[0,2,4,5,7,9,11];
// low = note name on the bottom line; line = the line the clef sits on; step 0 = bottom line
const CLEFS={
  treble:{name:'Treble clef',low:2,oct:5,line:2,min:-2,max:9,d:'M376 415C374 427 376 428 382 434C490 535 572 662 572 815C572 902 548 988 507 1048C492 1070 466 1098 455 1098C441 1098 410 1072 390 1050C316 968 292 843 292 739C292 681 299 616 306 575C308 563 309 561 297 551C153 432 0 289 0 87C0 -87 119 -252 364 -252C387 -252 413 -250 433 -246C444 -244 446 -243 448 -255C460 -322 475 -409 475 -456C475 -604 375 -622 316 -622C262 -622 236 -606 236 -593C236 -586 245 -583 268 -576C299 -567 335 -540 335 -482C335 -427 300 -380 239 -380C172 -380 132 -433 132 -495C132 -560 171 -658 322 -658C389 -658 519 -628 519 -458C519 -401 501 -306 490 -244C488 -232 489 -233 503 -227C604 -187 671 -102 671 11C671 139 577 252 430 252C404 252 404 252 401 270ZM470 943C503 943 530 916 530 861C530 750 435 660 356 591C349 585 345 586 343 599C339 625 337 659 337 691C337 847 409 943 470 943ZM361 262C364 243 364 244 346 238C258 208 201 129 201 44C201 -46 248 -110 316 -133C324 -136 336 -139 343 -139C351 -139 355 -134 355 -128C355 -121 347 -118 340 -115C298 -97 268 -54 268 -8C268 49 307 92 368 109C384 113 386 112 388 101L438 -197C440 -208 439 -208 424 -211C408 -214 388 -216 368 -216C193 -216 80 -119 80 20C80 79 90 158 173 252C233 319 279 356 326 394C336 402 338 401 340 390ZM430 103C428 115 429 118 441 117C522 110 589 42 589 -46C589 -109 551 -160 495 -188C483 -194 481 -194 479 -182Z'},
  bass:{name:'Bass clef',low:4,oct:3,line:6,min:-1,max:10,d:'M252 262C78 262 0 135 0 39C0 -41 42 -110 123 -110C186 -110 229 -66 229 -4C229 60 182 100 133 100C106 100 96 93 83 93C70 93 67 101 67 111C67 151 127 224 229 224C335 224 381 120 381 -37C381 -316 243 -472 10 -605C1 -610 -5 -615 -5 -623C-5 -629 -1 -635 8 -635C13 -635 19 -633 25 -630C271 -510 531 -332 531 -28C531 146 425 262 252 262ZM629 180C598 180 574 156 574 125C574 94 598 70 629 70C660 70 684 94 684 125C684 156 660 180 629 180ZM630 -71C599 -71 576 -94 576 -125C576 -156 599 -179 630 -179C661 -179 684 -156 684 -125C684 -94 661 -71 630 -71Z'}
};
const ORD=['bottom','second','middle','fourth','top'], ROOM=['bottom','second','third','top'];
const nameOf=q=>N[(CLEFS[q.clef].low+q.step+7)%7];
const place=s=>s==-2?'on the ledger line below the staff':s==-1?'just below the staff':s==9?'just above the staff':s==10?'on the ledger line above the staff':s%2?`in the ${ROOM[(s-1)/2]} space`:`on the ${ORD[s/2]} line`;
let shown=0, first=true, mode='menu', q=null, locked=false, timer=0;

const say=(t,c='')=>{$('msg').textContent=t;$('msg').className='msg '+c};
const clear=()=>document.querySelectorAll('#keys button').forEach(b=>b.classList.remove('yes','no'));
const midiOf=q=>{const c=CLEFS[q.clef],i=c.low+q.step;return 12*(c.oct+Math.floor(i/7))+SEMI[(i+7)%7]}; // middle C = 60
const key=m=>document.querySelector(`#keys [data-m="${m}"]`); // by MIDI number
const light=(m,ok)=>{const k=key(m);if(k)k.classList.add(ok?'yes':'no')};

function draw(){
  const both=radio('clef')=='both', h=q.clef=='treble'?'R':'L', hands=both?['R','L']:[h], S=both?18:26, x1=both?2*S:2, main=document.querySelector('main'), wideRoom=main.clientWidth-(railed.matches?310:0);
  // The staff takes the height that is left, times the chosen size. On a narrow page it gets shorter lines to make room for bigger notes.
  const room=Math.min(330,Math.max(innerHeight<500?70:130,main.clientHeight-(innerHeight<500?16:28)-document.querySelector('#single .tools').offsetHeight-$('msg').offsetHeight))*sized(), tall=rowH(S,both);
  const W=Math.round(Math.max(330,Math.min(620,wideRoom/room*tall)));
  $('staff').style.height=Math.min(room,Math.max(60,(wideRoom-34)/W*tall))+'px';
  $('staff').setAttribute('viewBox',`0 0 ${W} ${tall}`);
  $('staff').innerHTML=staves(hands,S,x1,W-2,0)+rule(W-2,btm(hands[0],S,both)-4*S,W-2,btm(hands[hands.length-1],S,both),2)
    +`<g class="n">${noteSvg({h,d:staffOf(h).bottom+q.step,u:2,st:''},draw.x=W*.56,btm(h,S,both),S)}</g>`;
  $('staff').setAttribute('class','');
  $('staff').setAttribute('aria-label',`${CLEFS[q.clef].name}, note ${place(q.step)}`);
}
// How each note went over the last 30 days: [asked, right first time, answer ms, answers timed]
function lately(){
  const o={}, from=back(30);
  for(const x of all())if(x.day>from)for(const k in x.notes){const a=o[k]=o[k]||[0,0,0,0];x.notes[k].forEach((v,i)=>a[i]+=v)}
  return o;
}
// The notes missed most, worst first. Only white keys, since Single notes has no sharps or flats.
let picked=null; // the notes chosen with Practise these
function weakest(){
  if(picked)return picked;
  const o=lately();
  return Object.keys(o).filter(k=>k.length==3&&o[k][0]>=3&&o[k][1]<o[k][0]).sort((a,b)=>o[a][1]/o[a][0]-o[b][1]/o[b][0]).slice(0,6);
}
// Any note can come, but the ones missed often or found slowly come up to about six times as often.
function pickNote(list,avoid){
  const o=lately(), c=list.length>1?list.filter(x=>x.h+x.d!=avoid):list;
  const w=c.map(x=>{const a=o[x.h+x.d];return a?1+4*(a[0]-a[1])/a[0]*Math.min(1,a[0]/4)+(a[3]?Math.min(1,Math.max(0,a[2]/a[3]/1000-2)/4):0):1});
  let z=Math.random()*w.reduce((a,b)=>a+b,0), i=0;while(i<c.length-1&&(z-=w[i])>0)i++;
  return c[i];
}
const span=(a,b)=>[...Array(b-a+1)].map((_,i)=>a+i);
function choices(){
  const clef=radio('clef'), hs=clef=='both'?['R','L']:[clef=='treble'?'R':'L'], p=$('pool').value;
  const full=hs.flatMap(h=>(h=='R'?span(28,39):span(17,28)).map(d=>({h,d})));
  if(p=='weak'){const k=weakest(), some=full.filter(x=>k.includes(x.h+x.d));return some.length?some:full}
  if(p=='marks'||p=='near'){const w=p=='near'?1:0;return full.filter(x=>[28,x.h=='R'?32:24].some(d=>Math.abs(d-x.d)<=w))} // middle C, the G the treble clef curls around, the F between the dots of the bass clef
  return p=='all'?full:full.filter(x=>Math.abs(x.d-28)<+p); // counted from middle C
}
// A round is 10 or 20 notes with a result at the end. Endless has size 0.
let round=null;
// One size for the notes in all modes, changed with - and + at the top, also while playing.
const SIZES=[.7,.85,1,1.2,1.45,1.75,2.1];
let zoom=1;
// The notes never get so big that the whole staff cannot be seen at once.
function sized(){
  const main=document.querySelector('main'), both=mode=='single'?radio('clef')=='both':mode=='sight'?P&&lines().length>1:fhands().length>1;
  const S=mode=='single'?0:mode=='sight'?(main.clientWidth<594||innerHeight<500?8:10):main.clientWidth<594?9:11;
  const top=mode=='single'?document.querySelector('#single .tools').offsetHeight+$('msg').offsetHeight:document.querySelector(`#${mode} .bar`)?.offsetHeight||0;
  const room=main.clientHeight-top-(innerHeight<500?16:28), max=Math.max(mode=='stream'?.5:1,mode=='single'?room/Math.min(330,Math.max(130,room)):room/rowH(S,both));
  $('smaller').disabled=zoom==SIZES[0];$('bigger').disabled=zoom==SIZES[SIZES.length-1]||zoom>=max;
  $('bigger').title=zoom>=max&&zoom<2.1?'This is as big as the page has room for. Hide the piano to go bigger.':'Bigger notes';
  return Math.min(zoom,max);
}
function resize(z){
  zoom=z;
  if(mode=='single'&&q)redraw();
  if(mode=='sight'&&P)engrave();
  if(mode=='stream'){
    const was={...flowStage};flowStage();
    if(F){for(const n of F.items){n.x=flowStage.line+(n.x-was.line)*flowStage.gap/was.gap;paint(n)}}
  }
}
const step=n=>{const at=sized();resize(n>0?SIZES.find(z=>z>zoom)||zoom:SIZES.filter(z=>z<at-.01).pop()||SIZES[0]);save()};

const bests=()=>store.read('nodetraener-best')||{};
function newRound(){rows();round={size:+$('rounds').value,done:0,ok:0,t0:now(),over:0};next()}
function endRound(){
  const sec=Math.round(now()-round.t0), id=[radio('clef'),$('pool').value,round.size].join('-'), b=bests(), was=b[id], top=!was||round.ok>was.ok||round.ok==was.ok&&sec<was.sec;
  if(top){b[id]={ok:round.ok,sec};store.write('nodetraener-best',b)}
  round.over=now();locked=true;
  say(`${round.ok} of ${round.size} right first time in ${sec} seconds. ${top?(was?'New personal best!':'That is your first result.'):`Your best is ${was.ok} in ${was.sec} seconds.`} Press any key for a new round.`,top?'yes':'');
}
// Shows the key that was pressed as a faint red note beside the right one.
function ghost(svg,h,m,x,b,S){
  svg.querySelectorAll('.ghost').forEach(e=>e.remove());
  const sharp=!N[SEMI.indexOf(m%12)], w=sharp?m-1:m, d=7*(Math.floor(w/12)-1)+SEMI.indexOf(w%12), st=d-staffOf(h).bottom;
  if(st<-6||st>14)return;
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','ghost');
  g.innerHTML=(sharp?glyph(G.sharp,x-1.3*S,b-st*S/2,S):'')+noteSvg({h,d,alt:sharp?1:0,u:2,st:'miss'},x,b,S);svg.append(g);
}
const redraw=()=>{const c=$('staff').getAttribute('class');draw();$('staff').setAttribute('class',c||'')};
function next(was){
  clearTimeout(timer);
  if(mode!='single')return;
  if(round.size&&round.done>=round.size)return endRound();
  const n=pickNote(choices(),q&&(q.clef=='treble'?'R':'L')+(staffOf(q.clef=='treble'?'R':'L').bottom+q.step));
  q={clef:n.h=='R'?'treble':'bass',step:n.d-staffOf(n.h).bottom};
  locked=false;clear();draw();shown=now();first=true;
  const nr=round.size?` Note ${round.done+1} of ${round.size}.`:'';
  if(typeof was=='string')say(`${was} was right.${nr||' Next note?'}`,'yes');
  else say(!round.done&&$('pool').value=='weak'&&!weakest().length?'No weak notes found yet, so all notes are in play.':`Which note is this? Press the key.${nr}`);
}
// Every way of playing ends here: m is the MIDI number of the key, and the octave has to match.
function played(m,v){
  if(mode=='sight')return pressSight(m,v);
  if(mode=='stream')return pressFlow(m);
  if(mode=='menu'||mode=='stats')return flash(m,true);
  if(round.over&&now()-round.over>1)return newRound();
  if(locked)return;
  const n=N[SEMI.indexOf(m%12)], want=midiOf(q), r=nameOf(q);
  clear();light(m,m==want);
  const hand=q.clef=='treble'?'R':'L';
  if(m!=want)first=false;
  if(m==want){
    locked=true;round.done++;if(first)round.ok++;$('staff').querySelectorAll('.ghost').forEach(e=>e.remove());$('staff').setAttribute('class','right');
    say(`Correct! ${r} is ${place(q.step)}.`,'yes');
    timer=setTimeout(()=>next(r),250); // just long enough to see the green
  }else say(!n?'That is a black key. Try a white one.':n==r?`${n} is the right note in the wrong octave. Play it ${m>want?'lower':'higher'}.`:`Not ${n}. Try again.`,'no');
  if(m!=want){const both=radio('clef')=='both', S=both?18:26;ghost($('staff'),hand,m,draw.x+3.4*S,btm(hand,S,both),S)};
}
let access=null;
const mstat=t=>{$('mstat').textContent=t;$('plug').setAttribute('aria-label',t)};
const trouble=t=>{mstat(t);$('plug').classList.add('bad')};
const panel=open=>{$('mbox').hidden=!open;if(open){const p=$('plug').getBoundingClientRect(), b=$('mbox');b.style.top=p.bottom+10+'px';b.style.left=Math.max(16,Math.min(p.left,innerWidth-b.offsetWidth-16))+'px'}$('plug').setAttribute('aria-expanded',open)};
function wire(){
  const ins=[...access.inputs.values()].filter(i=>i.state=='connected');
  for(const i of ins)i.onmidimessage=e=>{const [a,b,v]=e.data;if((a&240)==144&&v>0){heard(b,v);played(b,v)}else if((a&240)==128||(a&240)==144)releaseSight(b)};
  $('mbox').classList.toggle('on',!!ins.length);$('plug').classList.toggle('on',!!ins.length);$('plug').classList.remove('bad');$('midi').hidden=!!ins.length;
  if(!ins.length)$('heard').textContent='';else if(!$('heard').textContent)$('heard').textContent='Press any key to test it';
  mstat(ins.length?`Connected: ${ins.map(i=>i.name||'MIDI device').join(', ')}`:'No piano found yet. It connects by itself as soon as it is on and plugged in.');
}
// The meter jumps to how hard the key was struck, then falls back. It moves for every key the computer receives.
function heard(m,v){
  const n=N[SEMI.indexOf(m%12)];
  $('heard').textContent=`Heard ${n||N[SEMI.indexOf(m%12-1)]+'♯'}${Math.floor(m/12)-1}`;
  const bars=[$('force'),$('plug').querySelector('s')], size=x=>{for(const b of bars){b.classList.toggle('hit',x>0);b.firstChild.style.transform=`scaleX(${x})`}};
  size(Math.max(.08,v/127));clearTimeout(heard.t);heard.t=setTimeout(()=>size(0),180);;
}
async function connect(){
  if(access)return wire();
  if(!navigator.requestMIDIAccess)return trouble('This browser cannot use a digital piano. Open the page in Chrome or Edge on a computer.');
  mstat('Say yes when the browser asks about MIDI devices.');
  try{access=await navigator.requestMIDIAccess();access.onstatechange=wire;wire()}
  catch{trouble(self.claude?'The Claude app does not let this page use your piano. Use the web version in Chrome or Edge.':'The browser is blocking the piano. Click the icon to the left of the web address, open the site settings, set MIDI devices to Allow, and reload the page.')}
}
$('midi').addEventListener('click',connect);
$('plug').addEventListener('click',()=>{panel($('mbox').hidden);if(!access)connect()});
document.addEventListener('pointerdown',e=>{if(!$('mbox').hidden&&!e.target.closest('#mbox,#plug,#kb'))panel(false)});
addEventListener('keydown',e=>{if(e.key=='Escape')panel(false)});
// Plug and play: ask for the piano straight away. The browser remembers the yes, so it asks only the first time.
if(!self.claude)connect();
try{navigator.permissions.query({name:'midi'}).then(p=>{p.onchange=()=>{if(p.state=='granted')connect()}}).catch(()=>{})}catch{}
// 88 keys, A0 (21) to C8 (108)
{
  let w=0,h='';
  for(let m=21;m<=108;m++){
    const n=N[SEMI.indexOf(m%12)], o=Math.floor(m/12)-1;
    if(n){w++;h+=`<button type="button" class="w${m==60?' mid':''}" data-m="${m}" aria-label="${n}${o}"><b>${n}</b></button>`}
    else h+=`<button type="button" class="k" data-m="${m}" tabindex="-1" aria-label="Black key above ${N[SEMI.indexOf(m%12-1)]}${o}" style="left:${w/52*100}%"></button>`;
  }
  $('keys').innerHTML=h;
}
const tap=m=>{if($('sound').checked)tone(m);played(m)};
// A letter has no octave, so it plays the note asked for when the name is right, and the one nearest middle C if not.
function letter(n){
  const c=60+SEMI[N.indexOf(n)];
  if(mode=='menu'||mode=='stats')return tap(c);
  if(mode=='single')return tap(n==nameOf(q)?midiOf(q):c);
  if(mode=='stream'){const f=F&&F.items.find(x=>!x.st);return tap(f&&nameD(f.d)==n?midiD(f.d):c)}
  const f=run&&run.kind!='listen'&&(run.kind=='wait'?waiting():within()).find(x=>nameD(x.d)==n);
  tap(f?midiN(f):c); // F also answers F♯, since a letter key has no sharps
}
// On-screen keys react on the way down, so timing is fair. Keyboard activation arrives as a click with detail 0.
$('keys').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)tap(+b.dataset.m)});
// Letting go counts wherever the finger or the mouse ends up.
const down=new Map();
$('keys').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(b)down.set(e.pointerId,+b.dataset.m)});
for(const e of ['pointerup','pointercancel'])addEventListener(e,x=>{const m=down.get(x.pointerId);if(m!=null){down.delete(x.pointerId);releaseSight(m)}});
addEventListener('keyup',e=>{const n=e.key.toUpperCase();if(run&&N.includes(n))for(const m in run.held)if(nameD(run.held[m].d)==n)releaseSight(+m)});
$('keys').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.detail==0)tap(+b.dataset.m)});
addEventListener('keydown',e=>{const n=e.key.toUpperCase();if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&e.target.tagName!='SELECT'&&N.includes(n))letter(n)});
$('show').addEventListener('click',()=>{if(locked)return;const r=nameOf(q);first=false;clear();light(midiOf(q),true);say(`It is ${r}, ${place(q.step)}. Press ${r} to continue.`)});
/* ---------- Sound ---------- */
let ac=null;
function audio(){try{ac=ac||new AudioContext();if(ac.state!='running')ac.resume().catch(()=>{})}catch{}}
function blip(type,f,at,len,vol){
  const o=ac.createOscillator(), g=ac.createGain();
  o.type=type;o.frequency.value=f;
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+.005);g.gain.exponentialRampToValueAtTime(.0001,at+len);
  o.connect(g).connect(ac.destination);o.start(at);o.stop(at+len+.02);
}
/* A real grand piano: recordings of every third key, the keys between are tuned from the nearest one.
   Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0, shortened. Without them (the single file) a simple made tone is used. */
const grand={}, ringing=new Set(), SAMPLED=[...Array(17)].map((_,i)=>36+3*i);
let desk=null;
function loadGrand(){
  if(self.claude||!/^http/.test(location.protocol))return;
  const dec=new OfflineAudioContext(2,1,44100);
  for(const m of SAMPLED)fetch(`piano/${m}.mp3`).then(x=>x.ok?x.arrayBuffer():Promise.reject()).then(b=>dec.decodeAudioData(b)).then(b=>grand[m]=b).catch(()=>{});
}
// delay is in seconds from now, vol is 1 for a normal touch
function tone(m,delay=0,len=1.1,vol=1){
  audio();if(!ac)return;
  const f=440*2**((m-69)/12), at=ac.currentTime+Math.max(0,delay), s=Math.min(84,Math.max(36,Math.round(m/3)*3));
  if(!grand[s]){blip('triangle',f,at,len,.28*vol);blip('sine',f*2,at,len*.6,.08*vol);return}
  if(!desk||desk.context!=ac){desk=ac.createDynamicsCompressor();desk.threshold.value=-10;desk.ratio.value=4;desk.connect(ac.destination)}
  const o=ac.createBufferSource(), g=ac.createGain();
  o.buffer=grand[s];o.playbackRate.value=2**((m-s)/12);g.gain.setValueAtTime(1.3*vol,at);g.gain.setTargetAtTime(0,at+len,.09); // the damper falls when the key is let go
  o.connect(g).connect(desk);o.start(at);o.stop(at+len+.7);
  const v={o,g};ringing.add(v);o.onended=()=>ringing.delete(v);
}
const hush=()=>{for(const {o,g} of ringing){g.gain.cancelScheduledValues(0);g.gain.setTargetAtTime(0,ac.currentTime,.05);try{o.stop(ac.currentTime+.4)}catch{}}};
// Metronome sounds, all made in the browser. Each takes accent (first beat of the bar) and a start time.
function hiss(at,len,vol,low){
  if(!hiss.b||hiss.b.sampleRate!=ac.sampleRate){hiss.b=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate);const d=hiss.b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  const s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain();
  s.buffer=hiss.b;f.type='highpass';f.frequency.value=low;
  g.gain.setValueAtTime(vol,at);g.gain.exponentialRampToValueAtTime(.0001,at+len);
  s.connect(f).connect(g).connect(ac.destination);s.start(at);s.stop(at+len+.02);
}
const BEATS={
  click:(a,t)=>blip('square',a?1600:1050,t,.05,a?.16:.1),
  wood:(a,t)=>{blip('sine',a?1250:880,t,.09,a?.6:.42);blip('triangle',a?2700:1900,t,.035,.18)},
  beep:(a,t)=>blip('sine',a?1320:880,t,.13,a?.4:.28),
  bell:(a,t)=>{const f=a?1568:1175;blip('sine',f,t,.7,a?.32:.2);blip('sine',f*2.76,t,.35,.1);blip('sine',f*5.4,t,.15,.05)},
  drum:(a,t)=>{if(a){const o=ac.createOscillator(), g=ac.createGain();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.0001,t+.28);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.3);hiss(t,.03,.12,3000)}else hiss(t,.06,.32,7000)},
  shaker:(a,t)=>hiss(t,a?.12:.06,a?.5:.28,4500)
};
function tick(accent,delay){if(ac)BEATS[$('beatsound').value](accent,ac.currentTime+Math.max(0,delay))}
function tryBeat(){audio();for(let i=0;i<4;i++)tick(i==0,.05+i*.45)}

/* ---------- Drawing shared by all modes ----------
   A pitch is a diatonic number d: C4 (middle C) = 28, one more per white key. */
const G={"flat": "M12 -170C15 -174 18 -175 21 -175C24 -175 27 -173 27 -173C57 -156 81 -129 106 -112C195 -50 226 11 226 57C226 114 182 150 136 153C119 153 95 145 81 136C75 131 64 122 59 122C57 122 56 122 54 123C47 126 43 133 43 140C44 162 50 402 50 422C50 433 41 439 31 439C17 439 1 429 0 411C0 411 4 -160 12 -170ZM47 -81C47 -81 44 -21 44 19C44 35 45 47 46 51C53 71 93 100 116 100C145 100 157 67 157 42C157 -12 111 -66 68 -93C64 -95 61 -96 58 -96C49 -96 47 -86 47 -81Z",
  "sharp": "M237 118C244 121 249 129 249 135V206C249 211 246 214 242 214C240 214 239 214 237 213C237 213 217 205 212 204C205 204 198 209 198 217V339C198 345 192 350 184 350C174 350 168 345 168 339V209C167 199 164 186 155 180C143 173 109 159 92 155C83 155 80 167 80 175V295C80 301 73 306 66 306C56 306 50 301 50 295V160C50 146 44 136 38 133C32 130 12 122 12 122C5 120 0 112 0 106V35C0 29 3 26 9 26L11 27C12 27 27 33 35 37L36 38C44 38 50 28 50 20V-79C50 -90 45 -99 39 -102C33 -104 12 -113 12 -113C5 -115 0 -123 0 -129V-200C0 -206 3 -209 9 -209L11 -208C12 -208 26 -202 35 -199C36 -198 37 -198 38 -198C45 -198 50 -209 50 -214V-337C50 -343 56 -348 63 -348C73 -348 80 -343 80 -337V-198C80 -185 85 -178 90 -176L151 -151C151 -151 152 -151 152 -151L154 -150C163 -150 168 -162 168 -168V-293C168 -299 174 -304 181 -304C192 -304 198 -299 198 -293V-151C198 -143 202 -131 209 -128C216 -125 237 -117 237 -117C244 -114 249 -106 249 -100V-29C249 -24 246 -21 242 -21C240 -21 239 -21 237 -22L211 -32C205 -32 198 -26 198 -14V79C198 86 203 105 211 108ZM168 -45C162 -65 115 -85 92 -85C86 -85 81 -83 80 -80C78 -76 77 -54 77 -30C77 1 78 36 80 44C82 61 128 82 153 82C160 82 166 80 168 76C170 71 172 46 172 19C172 -8 170 -36 168 -45Z",
  "brace": "M20 498C49 516 82 587 82 646C82 651 82 657 81 662C74 722 44 815 44 869C44 921 67 971 72 980C75 986 77 987 77 990C77 993 74 997 71 997C69 997 67 995 63 990C41 963 14 905 14 805C14 706 49 666 49 603C49 556 30 530 2 498C20 478 49 462 49 397C49 327 14 265 14 192C14 92 41 34 63 6C67 1 69 0 71 0C74 0 77 3 77 6C77 9 76 11 72 17C67 25 44 75 44 128C44 181 74 275 81 334C82 339 82 344 82 350C82 409 49 480 20 498Z",
  "three": "M213 248C212 248 211 248 209 248L202 249C201 249 199 249 198 249C112 249 26 192 26 139C26 106 45 62 107 58H112C156 58 178 90 178 123V131C175 168 150 170 145 172C140 174 125 172 125 186V190C127 207 158 215 167 215C252 215 260 162 260 138V131C260 57 201 28 138 25C128 24 114 19 114 8C114 -4 131 -4 139 -4C254 -4 263 -82 263 -95C263 -201 209 -213 187 -213C183 -213 179 -212 178 -212C170 -211 151 -211 150 -196V-191C150 -169 172 -154 173 -125C173 -83 144 -53 101 -53C97 -53 94 -53 90 -54C73 -57 54 -67 42 -80C25 -95 20 -119 20 -141C22 -219 93 -249 191 -251H200C299 -251 401 -200 401 -112V-105C399 -76 392 -57 373 -35C367 -27 359 -20 349 -14L328 -2L295 7C290 8 287 8 285 12C284 14 284 15 284 17C284 21 285 25 288 26C299 29 310 30 319 35C359 54 380 80 380 126C380 218 255 245 213 248Z",
  "four": "M362 -74V140C362 148 361 157 350 157C341 157 336 155 330 148L235 33C231 28 226 22 226 10V-74H91C171 -6 331 221 334 233L335 236C335 245 328 251 320 251C311 251 270 249 252 249C234 249 189 251 181 251C172 251 158 248 158 232C158 108 60 -31 30 -73L24 -81C24 -81 24 -82 24 -82L23 -83C21 -88 20 -92 20 -95C20 -105 28 -112 40 -112H226V-175C226 -202 204 -210 186 -210C170 -210 163 -219 163 -229C163 -239 167 -250 182 -250H395C405 -250 415 -243 415 -229C415 -215 403 -209 393 -209C383 -209 362 -203 362 -171V-112H435C445 -112 450 -105 450 -93C450 -81 446 -74 435 -74Z",
  "whole": "M216 125C83 125 0 70 0 2C0 -65 57 -125 206 -125C370 -125 422 -68 422 2C422 73 309 125 216 125ZM111 63C122 98 159 103 190 103C259 103 314 29 314 -31C314 -62 301 -90 268 -98C258 -101 247 -102 237 -102C201 -102 164 -78 143 -50C123 -27 108 7 108 39C108 47 109 55 111 63Z",
  "half": "M97 -125C262 -125 295 9 295 42C295 93 254 125 196 125C47 125 0 10 0 -42C0 -95 42 -125 97 -125ZM75 -87C54 -87 42 -76 35 -64C32 -58 29 -51 29 -44C29 5 174 84 221 84C240 84 251 75 258 63C261 57 264 51 264 44C264 1 123 -87 75 -87Z",
  "black": "M97 -125C186 -125 295 -43 295 42C295 93 255 125 198 125C88 125 0 44 0 -42C0 -94 43 -125 97 -125Z",
  "flagUp": "M238 -790C238 -790 264 -695 264 -617C264 -492 212 -374 149 -274C98 -195 56 -109 40 -13C37 3 29 9 19 9C8 9 0 6 0 -6V-245C66 -257 161 -393 197 -478C212 -512 221 -569 221 -628C221 -673 214 -720 197 -765C195 -771 194 -776 194 -780C194 -796 204 -805 210 -809C216 -813 233 -807 238 -790Z",
  "flagDown": "M240 760C254 718 261 668 261 623C261 564 236 480 221 446C184 362 134 281 0 236V1C0 -9 8 -14 16 -14C25 -14 38 -8 40 8C57 103 131 190 182 269C245 368 306 487 306 612C306 690 286 761 278 793C275 804 269 808 262 808C247 808 230 789 240 760Z",
  "rest": "M78 -38C94 -58 108 -77 121 -98C123 -102 127 -110 127 -112C127 -113 127 -115 126 -116C124 -120 120 -121 115 -121C111 -121 103 -119 99 -118C98 -118 96 -118 95 -118L87 -115C35 -115 1 -162 1 -211C1 -261 44 -310 117 -366C125 -372 135 -375 143 -375C150 -375 157 -373 158 -369C159 -366 160 -364 160 -362C160 -353 152 -345 144 -338C131 -338 120 -311 118 -302C115 -294 114 -285 114 -276C114 -235 135 -203 177 -203C206 -203 239 -214 256 -220L257 -221C261 -222 263 -222 265 -222C268 -222 270 -221 270 -218C270 -206 244 -173 233 -161C195 -115 164 -78 164 -22C164 -21 164 -20 164 -19L165 -12C165 -11 165 -10 165 -9C169 49 205 97 231 138C234 143 235 148 235 153C235 163 231 172 231 172C231 172 83 348 66 365C61 370 54 373 48 373C38 373 28 366 28 352C28 347 29 342 32 336C36 325 93 274 93 202C93 165 78 122 33 75C23 65 19 54 19 46C19 32 29 22 29 22Z"};
const midiD=d=>12*(Math.floor(d/7)+1)+SEMI[d%7], nameD=d=>N[d%7];
const staffOf=h=>h=='R'?{bottom:30,line:2,clef:CLEFS.treble}:{bottom:18,line:6,clef:CLEFS.bass};
const glyph=(d,x,y,S)=>`<path fill="currentColor" transform="translate(${x} ${y}) scale(${S/250} ${-S/250})" d="${d}"/>`;
const rule=(x1,y1,x2,y2,w)=>`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="currentColor" stroke-width="${w}"/>`;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const btm=(h,S,both)=>S*(h=='R'||!both?8:19); // y of a staff's bottom line within one row
const rowH=(S,both)=>S*(both?23:12);
function staves(hands,S,x1,x2,oy){
  let s='';const both=hands.length>1;
  for(const h of hands){
    const b=oy+btm(h,S,both), c=staffOf(h);
    for(let i=0;i<5;i++)s+=rule(x1,b-i*S,x2,b-i*S,Math.max(1.3,.08*S));
    s+=glyph(c.clef.d,x1+.7*S,b-c.line*S/2,S);
  }
  const top=oy+btm(hands[0],S,both)-4*S, bot=oy+btm(hands[hands.length-1],S,both);
  s+=rule(x1,top,x1,bot,1.6);
  if(both)s+=`<path fill="currentColor" transform="translate(${x1-1.5*S} ${bot}) scale(${S/82*1.1} ${-(bot-top)/997})" d="${G.brace}"/>`;
  return s;
}
// One note without beam. u = length in eighths. beam = {up,y} when it belongs to a pair.
function noteSvg(n,x,b,S,beam){
  const st=n.d-staffOf(n.h).bottom, y=b-st*S/2, up=beam?beam.up:st<4, u=n.u, w=u==8?1.69*S:1.18*S;
  let s='';
  for(let l=-2;l>=st;l-=2)s+=rule(x-.45*S,b-l*S/2,x+w+.45*S,b-l*S/2,1.5);
  for(let l=10;l<=st;l+=2)s+=rule(x-.45*S,b-l*S/2,x+w+.45*S,b-l*S/2,1.5);
  s+=glyph(u==8?G.whole:u>=4?G.half:G.black,x,y,S);
  if(u!=8){
    const sx=up?x+w-.7:x+.7, ye=beam?beam.y:y+(up?-3.5:3.5)*S;
    s+=rule(sx,y+(up?-.15:.15)*S,sx,ye,Math.max(1.5,.11*S));
    if(u==1&&!beam)s+=glyph(up?G.flagUp:G.flagDown,sx-.7,ye,S);
  }
  if(u==3||u==6)s+=`<circle cx="${x+w+.55*S}" cy="${y-(st%2?0:S/2)}" r="${.2*S}" fill="currentColor"/>`;
  const label=n.st=='miss'?(n.tap?'×':nameN(n)):n.tag;
  if(label)s+=beam&&beam.chord?`<text x="${x+w+1.1*S}" y="${y+5}">${label}</text>`:`<text x="${x+w/2}" y="${up?y+2.2*S:y-1.1*S}">${label}</text>`;
  return s;
}
const flash=(m,ok)=>{clear();light(m,ok);clearTimeout(flash.t);flash.t=setTimeout(clear,260)};
const tell=(id,m,c='')=>{$(id).textContent=m;$(id).className='msg '+c};
const plural=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
let now=()=>performance.now()/1000;

/* ---------- Sight reading ---------- */
/* Stages: 1 five fingers moving by step, 2 five fingers with skips, 3 eighth notes over an octave,
   4 dotted notes, rests and leaps, 5 key signatures with one sharp or flat, 6 chords and up to two sharps or flats. */
const RANGE={R:[,[28,32],[28,32],[28,35],[28,39],[28,39],[28,39]],L:[,[21,25],[21,25],[18,25],[17,28],[17,28],[17,28]]};
const KEYS={C:{name:'C major',tonic:0,sign:0,on:[]},G:{name:'G major',tonic:4,sign:1,on:[3]},F:{name:'F major',tonic:3,sign:-1,on:[6]},D:{name:'D major',tonic:1,sign:1,on:[3,0]},Bb:{name:'B♭ major',tonic:6,sign:-1,on:[6,2]},
  Am:{name:'A minor',tonic:5,sign:0,on:[]},Em:{name:'E minor',tonic:2,sign:1,on:[3]},Dm:{name:'D minor',tonic:1,sign:-1,on:[6]}};
// The notes a stage uses. Stages 1 and 2 stay in one hand position, so there the five notes start on the key note of the chosen scale.
function rangeOf(h,lv){
  const k=KEYS[$('scale').value];if(!k||lv>2)return RANGE[h][lv];
  const lo=h=='R'?28+k.tonic:(k.tonic<3?21:14)+k.tonic;return [lo,lo+4];
}
const SIGN_AT={3:8,0:5,6:4,2:7}; // step on the treble staff for each sign; the bass staff is two lower
const midiN=n=>midiD(n.d)+(n.alt||0), nameN=n=>nameD(n.d)+(n.alt>0?'♯':n.alt<0?'♭':'');
/* How strict the check is. win = seconds off that still counts as the note, neat = seconds off that counts as in time,
   hold = share of the written length the key has to stay down, soft = MIDI strength below which a key was barely pressed,
   slack = share of the notes that may be off in a perfect run. */
const RULES={loose:{win:.4,neat:.2,hold:.4,soft:8,slack:.2},medium:{win:.3,neat:.12,hold:.6,soft:16,slack:.1},strict:{win:.2,neat:.06,hold:.8,soft:28,slack:0}};
const rules=()=>RULES[$('strict').value];
const TAGS={'◂':'early','▸':'late',S:'let go too soon',Q:'pressed too lightly'};
let P=null, run=null;

function rhythm(len,lv){
  const out=[];
  for(let u=0;u<len;){
    const o=[[2],[2]], strong=u%4==0&&len-u>=4;
    if(strong)o.push([4]);
    if(lv>2)o.push([1,1]);
    if(lv>3&&strong)o.push([3,1]);
    if(lv>3&&u>0)o.push([-2]); // rest
    const c=pick(o);out.push(...c);u+=c.reduce((a,b)=>a+Math.abs(b),0);
  }
  return out;
}
function backing(len,lv){return lv==1?[len]:lv<4?(len==8?[4,4]:[6]):lv==6?pick(len==8?[[4,4],[8]]:[[6]]):pick(len==8?[[4,4],[4,2,2],[2,2,4]]:[[2,2,2],[4,2]])}
// A wandering line that is always able to get home to the key note by the last note.
function melody(n,h,lv,tonic){
  const [lo,hi]=rangeOf(h,lv), leap=[,1,2,2,4,4,4][lv], all=[...Array(hi-lo+1)].map((_,i)=>lo+i);
  const home=pick(all.filter(d=>d%7==tonic)), out=[];
  for(let i=0;i<n;i++){
    const reach=all.filter(d=>Math.abs(d-home)<=leap*(n-1-i));
    if(!i){out.push(pick(reach.filter(d=>[0,2,4].includes((d-tonic+7)%7))));continue}
    const p=out[i-1], near=reach.filter(d=>Math.abs(d-p)<=leap), move=near.filter(d=>d!=p), step=move.filter(d=>Math.abs(d-p)==1);
    out.push(pick(step.length&&Math.random()<.6?step:move.length?move:near));
  }
  return out;
}
/* Old folk tunes and Beethoven, all long out of copyright, set here in C with a plain left hand.
   A note is [step from C, length in eighths]; bars are separated by |. The left hand is one or two long notes per bar. */
const TUNES={
  buns:{name:'Hot Cross Buns',top:'2:4 1:4|0:8|2:4 1:4|0:8|0:2 0:2 0:2 0:2|1:2 1:2 1:2 1:2|2:4 1:4|0:8',low:'0 4|0|0 4|0|0|4|0 4|0'},
  mary:{name:'Mary Had a Little Lamb',top:'2:2 1:2 0:2 1:2|2:2 2:2 2:4|1:2 1:2 1:4|2:2 4:2 4:4|2:2 1:2 0:2 1:2|2:2 2:2 2:2 2:2|1:2 1:2 2:2 1:2|0:8',low:'0|0|4|0|0|0|4|0'},
  ode:{name:'Ode to Joy',top:'2:2 2:2 3:2 4:2|4:2 3:2 2:2 1:2|0:2 0:2 1:2 2:2|2:3 1:1 1:4|2:2 2:2 3:2 4:2|4:2 3:2 2:2 1:2|0:2 0:2 1:2 2:2|1:3 0:1 0:4',low:'0|4|0|0 4|0|4|0|4 0'},
  star:{name:'Twinkle, Twinkle',top:'0:2 0:2 4:2 4:2|5:2 5:2 4:4|3:2 3:2 2:2 2:2|1:2 1:2 0:4|4:2 4:2 3:2 3:2|2:2 2:2 1:4|4:2 4:2 3:2 3:2|2:2 2:2 1:4|0:2 0:2 4:2 4:2|5:2 5:2 4:4|3:2 3:2 2:2 2:2|1:2 1:2 0:4',low:'0|3 0|3 0|4 0|0 3|0 4|0 3|0 4|0|3 0|3 0|4 0'},
  bells:{name:'Jingle Bells',top:'2:2 2:2 2:4|2:2 2:2 2:4|2:2 4:2 0:3 1:1|2:8|3:2 3:2 3:3 3:1|3:2 2:2 2:2 2:1 2:1|2:2 1:2 1:2 2:2|1:4 4:4|2:2 2:2 2:4|2:2 2:2 2:4|2:2 4:2 0:3 1:1|2:8|3:2 3:2 3:3 3:1|3:2 2:2 2:2 2:1 2:1|4:2 4:2 3:2 1:2|0:8',low:'0|0|0|0|3|0|4|4|0|0|0|0|3|0|4|0'}
};
function setTune(k){
  const T=TUNES[k], hands=$('hands').value=='B'?['R','L']:[$('hands').value], notes=[];
  const lay=(h,rows)=>rows.forEach((row,bar)=>{let u=0;for(const [d,len] of row){notes.push({h,bar,at:u,t:bar*4+u/2,u:len,rest:false,st:'',alt:0,d:(h=='R'?28:21)+d});u+=len}});
  const top=T.top.split('|').map(b=>b.split(' ').map(x=>x.split(':').map(Number))), low=T.low.split('|').map(b=>b.split(' ').map((x,_,a)=>[+x,8/a.length]));
  lay(hands[0],top);if(hands[1])lay('L',low);
  notes.sort((a,b)=>a.t-b.t);
  P={key:KEYS.C,hands,per:4,bars:top.length,len:8,notes,real:notes,title:T.name};
}
// Rhythm only: one line, and any key will do.
function setRhythm(){
  const lv=+$('lv').value, per=+$('meter').value, bars=+$('bars').value, len=per*2, notes=[];
  for(let bar=0;bar<bars;bar++){let u=0;for(const x of bar==bars-1?[len]:rhythm(len,lv)){notes.push({h:'R',bar,at:u,t:bar*per+u/2,u:Math.abs(x),rest:x<0,st:'',alt:0,d:34,tap:1});u+=Math.abs(x)}}
  P={key:KEYS.C,hands:['R'],per,bars,len,notes,real:notes.filter(n=>!n.rest),tap:1,title:'Rhythm only'};
}
// Both hands on one key cannot be played, so such a piece is written again.
const clash=()=>P.real.some(a=>a.h=='R'&&P.real.some(b=>b.h=='L'&&b.d==a.d&&a.t<b.t+b.u/2&&b.t<a.t+a.u/2));
function compose(){const k=$('tune').value;if(k=='rhythm')return setRhythm();if(TUNES[k])return setTune(k);let i=0;do write();while(clash()&&++i<200)}
function write(){
  const lv=+$('lv').value, hands=$('hands').value=='B'?['R','L']:[$('hands').value], per=+$('meter').value, bars=+$('bars').value, len=per*2, notes=[], key=KEYS[$('scale').value]||KEYS[lv<5?'C':lv==5?pick(['G','F']):pick(['C','G','F','D','Bb'])];
  const lay=(h,f)=>{const v=[];for(let b=0;b<bars;b++){let u=0;for(const x of b==bars-1?[len]:f(len,lv)){v.push({h,bar:b,at:u,t:b*per+u/2,u:Math.abs(x),rest:x<0,st:''});u+=Math.abs(x)}}notes.push(...v);return v.filter(n=>!n.rest)};
  const lead=lay(hands[0],rhythm), line=melody(lead.length,hands[0],lv,key.tonic), stack=(n,...up)=>{for(const i of up)notes.push({...n,d:n.d+i,extra:1})};
  lead.forEach((n,i)=>n.d=line[i]);
  if(hands[1]){
    const low=lay('L',backing), [lo,hi]=lv==6?[17,24]:rangeOf('L',lv);
    let end=lo;for(let d=lo;d<=hi;d++)if(d%7==key.tonic&&(end%7!=key.tonic||Math.abs(d-21)<Math.abs(end-21)))end=d;
    let p=end;
    low.forEach((n,i)=>{
      const m=lead.filter(x=>x.t<=n.t).pop()||lead[0], c=[];
      for(let d=lo;d<=hi;d++)if((lv==6||Math.abs(d-p)<=4)&&(lv==6?[0,2,4]:[0,2,4,5]).includes((m.d-d+70)%7))if(!lead.some(x=>x.t<n.t+n.u/2&&n.t<x.t+x.u/2&&(lv==6?[0,2,4]:[0]).includes(x.d-d)))c.push(d);
      p=n.d=i==low.length-1||!c.length?end:pick(c.filter(d=>d!=p).length?c.filter(d=>d!=p):c);
    });
    if(lv==6)low.forEach(n=>stack(n,2,4)); // triads
  }else if(lv==6)lead.forEach(n=>{if(n.u>3&&n.d-2>=RANGE[n.h][lv][0])stack(n,-2)}); // thirds on long notes
  for(const n of notes)n.alt=key.on.includes(n.d%7)?key.sign:0;
  notes.sort((a,b)=>a.t-b.t);
  P={key,hands,per,bars,len,notes,real:notes.filter(n=>!n.rest)};
}
// Every bar is equally wide, and the last one in a row has GAP extra, so the beat line keeps one speed from note to note and ends on the bar line.
const GAP=1.2;
const lines=()=>P.tap?P.hands:['R','L']; // the staves on show
function engrave(){
  const box=$('score'), W=box.clientWidth;if(!W||!P)return;
  const S=(W<560||innerHeight<500?8:10)*sized(), shown=lines(), both=shown.length>1, x1=both?2*S:1, x2=W-1, ks=P.key.on.length?P.key.on.length*S+.4*S:0, start=x1+6.4*S+ks, across=[4,2,1].find(a=>(x2-start-GAP*S)/a>=17*S)||1, bw=(x2-start-GAP*S)/across, R=rowH(S,both), rows=Math.ceil(P.bars/across);
  if(run)run.dim=run.lit=null; // drawn afresh, so faded bars fade again
  const digit={4:G.four,3:G.three};
  let s='';P.across=across;P.S=S;P.R=R;P.place=[];
  for(let r=0;r<rows;r++){
    const oy=r*R;
    s+=P.tap?rule(x1,oy+6*S,x2,oy+6*S,1.5):staves(shown,S,x1,x2,oy);
    const top=oy+btm(shown[0],S,both)-4*S, bot=oy+btm(shown[shown.length-1],S,both);
    for(const h of shown)P.key.on.forEach((k,i)=>s+=glyph(P.key.sign>0?G.sharp:G.flat,x1+(4+i)*S,oy+btm(h,S,both)-(SIGN_AT[k]-(h=='L'?2:0))*S/2,S));
    if(!r)for(const h of shown){const b=oy+btm(h,S,both);s+=glyph(digit[P.per],x1+4*S+ks,b-3*S,S)+glyph(G.four,x1+4*S+ks,b-S,S)}
    for(let i=0;i<across;i++){
      const bar=r*across+i, e=i==across-1?x2:start+(i+1)*bw, last=bar==P.bars-1;
      P.place[bar]={x:start+i*bw+.8*S,w:bw,row:r};
      if(last)s+=rule(e-.8*S,top,e-.8*S,bot,1.4)+rule(e-1.5,top,e-1.5,bot,4);else s+=rule(e,top,e,bot,1.4);
      for(const h of shown)if(!P.hands.includes(h)){const a=start+i*bw, y=oy+btm(h,S,both)-3*S;s+=`<rect class="rest" x="${(a+e)/2-.6*S}" y="${y}" width="${1.2*S}" height="${.55*S}" fill="currentColor"/>`} // a whole bar of rest
    }
  }
  const X=n=>P.place[n.bar].x+n.at/P.len*P.place[n.bar].w, B=n=>P.place[n.bar].row*R+btm(n.h,S,both);
  P.notes.forEach((n,i)=>{
    const x=X(n), b=B(n);
    if(n.rest){s+=`<g data-b="${n.bar}">${glyph(G.rest,x,b-2*S,S)}</g>`;return}
    // eighth pairs on the same beat share a beam
    const mate=n.u==1&&P.notes.find(o=>o!=n&&!o.rest&&o.u==1&&o.h==n.h&&o.bar==n.bar&&Math.floor(o.at/2)==Math.floor(n.at/2));
    let beam=null;
    if(mate){
      const bt=staffOf(n.h).bottom, up=(n.d+mate.d)/2-bt<4, ys=[n,mate].map(o=>b-(o.d-bt)*S/2);
      beam={up,y:up?Math.min(...ys)-3.2*S:Math.max(...ys)+3.2*S};
      if(n.at<mate.at){const o=up?1.18*S-.7:.7;s+=`<g data-b="${n.bar}"><path d="M${x+o-.7} ${beam.y}H${X(mate)+o+.7}" stroke="currentColor" stroke-width="${.5*S}"/></g>`}
    }
    const chord=P.notes.filter(o=>!o.rest&&o.h==n.h&&o.t==n.t);
    if(chord.length>1){
      const bt=staffOf(n.h).bottom, up=chord.reduce((a,o)=>a+o.d-bt,0)/chord.length<4, ys=chord.map(o=>b-(o.d-bt)*S/2);
      beam={up,y:up?Math.min(...ys)-3.5*S:Math.max(...ys)+3.5*S,chord:1};
    }
    s+=`<g data-i="${i}" data-b="${n.bar}" class="${n.st}${n.tag?' off':''}${n.bar<+$('from').value-1||n.bar>=+$('to').value?' out':''}">${noteSvg(n,x,b,S,beam)}</g>`;
  });
  if($('fing').checked)for(const {h,first,fingers} of starts()){
    const x=X(first[0])+.6*S, b=B(first[0]), ys=first.map(n=>b-(n.d-staffOf(h).bottom)*S/2), up=first.reduce((a,n)=>a+n.d-staffOf(h).bottom,0)/first.length<4;
    const y=h=='R'?Math.min(b-4*S,Math.min(...ys)-(up?3.5:.5)*S)-.6*S:Math.max(b,Math.max(...ys)+(up?.5:3.5)*S)+1.7*S;
    s+=`<text class="finger" data-b="${first[0].bar}" x="${x}" y="${y}" style="font-size:${1.6*S}px">${fingers.join(' ')}</text>`;
  }
  box.innerHTML=`<svg height="${rows*R}" role="img" aria-label="${P.title?P.title+', ':''}${P.bars} bars of music in ${P.key.name}, ${P.per}/4">${s}<path class="cur" id="cursor" d=""/></svg>`;
}
/* The finger to start with in each hand: the hand is placed over the first notes it can reach without moving.
   1 is the thumb. The right hand puts the thumb on the lowest of them, the left hand on the highest. */
function starts(){
  if(P.tap)return [];
  return P.hands.map(h=>{
    const notes=P.real.filter(n=>n.h==h&&n.bar>=+$('from').value-1), first=notes.filter(n=>n.t==notes[0].t).sort((a,b)=>a.d-b.d);
    if(first.length>1){const f=first.length==2?[1,3]:[1,3,5];return {h,first,fingers:h=='R'?f:f.slice().reverse()}}
    const n=first[0], lv=+$('lv').value;
    let lo=n.d, hi=n.d;
    if(!P.title&&lv<3)[lo,hi]=rangeOf(h,lv);
    else for(const x of notes){const a=Math.min(lo,x.d), b=Math.max(hi,x.d);if(b-a>4)break;lo=a;hi=b}
    const thumb=notes.find(x=>x.d==(h=='R'?lo:hi));
    if((P.title||lv>2)&&thumb&&thumb.alt&&(h=='R'?n.d-lo:hi-n.d)<4)h=='R'?lo--:hi++; // no thumb on a black key
    return {h,first,fingers:[h=='R'?n.d-lo+1:hi-n.d+1]};
  });
}
const fingerText=()=>starts().map(s=>`${s.h=='R'?'Right':'Left'} hand: finger${s.fingers.length>1?'s':''} ${s.fingers.join(', ')} on ${s.first.map(nameN).join(', ')}.`).join(' ')+' Finger 1 is the thumb.';
const signText=()=>P.key.on.length?`, so every ${P.key.on.map(d=>N[d]).join(' and ')} is ${P.key.sign>0?'sharp':'flat'}`:'';
// Misses wait until the next key press: if the player has left, they are dropped instead of counted.
const settle=()=>{for(const n of run.gone.splice(0)){touch();log(n.h,n.d,n.alt,false)}};
function mark(n,st){n.st=st;if(st=='miss'){if(run.used)run.gone.push(n)}else{touch();log(n.h,n.d,n.alt,!n.slip)}const g=document.querySelector(`#score [data-i="${P.notes.indexOf(n)}"]`);if(g)g.setAttribute('class',st+(n.tag?' off':''))}
const ready=()=>P.tap?'Rhythm only. Tap any key in time with the notes. Press Start for one bar of count-in.':`${P.title||P.key.name}${signText()}. ${$('fing').checked?(innerWidth<700?'Blue numbers are fingers, 1 is the thumb.':fingerText())+' Press':'Look through the piece, then press'} Start${$('pace').value=='wait'?'. It waits for you at every note.':' for one bar of count-in.'}`;
function newPiece(){halt();$('report').textContent='';compose();
  for(const i of ['from','to'])$(i).innerHTML=span(1,P.bars).map(b=>`<option>${b}</option>`).join('');
  $('from').value=1;$('to').value=P.bars;engrave();tell('smsg',ready());rows()}
function buttons(){
  $('play').textContent=run&&run.kind!='listen'?'Stop':'Start';
  $('listen').textContent=run&&run.kind=='listen'?'■ Stop':'▶ Hear the piece';
}
// While the piece is played for you, the notes that sound are lit in the music and on the keys.
function sounding(b){
  const on=P.seg.filter(n=>n.t<=b&&b<n.t+n.u/2-.08), id=on.map(n=>P.notes.indexOf(n)).join();
  if(id==run.lit)return;
  run.lit=id;clear();document.querySelectorAll('#score .sounds').forEach(g=>g.classList.remove('sounds'));
  for(const n of on){if(!P.tap)light(midiN(n),true);const g=document.querySelector(`#score [data-i="${P.notes.indexOf(n)}"]`);if(g)g.classList.add('sounds')}
}
function halt(){if(run)cancelAnimationFrame(run.raf);if(run&&run.kind=='listen'){if(P&&beat()<run.Z-.1)hush();clear();document.querySelectorAll('#score .sounds').forEach(g=>g.classList.remove('sounds'))}run=null;for(const g of document.querySelectorAll('#score [data-b]'))g.style.opacity='';document.body.classList.remove('playing');$('piece').inert=false;buttons();if($('cursor'))$('cursor').setAttribute('d','')}
function begin(kind,keep){
  audio();if(kind=='play'&&$('pace').value=='wait'&&!P.tap)kind='wait';
  const A=(+$('from').value-1)*P.per, Z=+$('to').value*P.per;P.seg=P.real.filter(n=>n.t>=A&&n.t<Z);
  P.notes.forEach(n=>{n.st='';n.tag=null});engrave();document.querySelector('main').scrollTop=0;
  for(const n of P.notes)n.slip=0,n.tag=n.on=n.len=n.vel=null;if(!keep)$('report').textContent='';
  run={held:{},force:false,gone:[],quiet:0,used:0,kind,A,Z,pos:A,b0:kind=='play'?A-P.per-.15:A-.15,t0:now(),bpm:+$('bpm').value,click:kind=='play'?A-P.per:A,note:0,wrong:0,early:0,late:0,row:-1};
  document.body.classList.add('playing');$('piece').inert=true;tell('smsg',{play:'Get ready',wait:'Take your time',listen:'Listen and follow the blue notes'}[kind]);buttons();
  seen=now();seenMode=mode;run.raf=requestAnimationFrame(sightFrame);
}
const beat=()=>run.b0+(now()-run.t0)*run.bpm/60;
// The page glides with the music. at = rows played so far, so 1.5 is halfway through the second row.
const still=matchMedia('(prefers-reduced-motion: reduce)');
function glide(at,V,R){
  const row=Math.floor(at), p=at-row;
  if(still.matches)return row*R;
  if(V>=2*R)return at*R-R; // room for two rows: one slow even movement, with the next row always coming in below
  const s=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}; // less room: stay put, then ease over around the line change
  return (row+(p>.5?s((p-.88)/.24):s((p+.12)/.24)-1))*R;
}
function follow(at){
  if(run.hands)return; // the player scrolled, so leave the page to them
  const m=document.querySelector('main'), head=document.querySelector('#sight .bar').offsetHeight;
  m.scrollTop=Math.max(0,$('score').offsetTop-m.offsetTop-head+glide(at,m.clientHeight-head,P.R));
}
for(const e of ['wheel','touchmove'])document.querySelector('main').addEventListener(e,()=>{if(run)run.hands=true},{passive:true});
function pointer(b){
  const bar=Math.min(Math.floor(b/P.per),Math.ceil((run?run.Z:b+1)/P.per)-1), p=P.place[bar], x=p.x+(b/P.per-bar)*p.w+.4*P.S, y=p.row*P.R;
  $('cursor').setAttribute('d',`M${x} ${y+2.5*P.S}V${y+P.R-2.5*P.S}`);
  follow(Math.min(b/(P.per*P.across),Math.ceil(P.bars/P.across)));
}
/* Wait for me: no clock. The line stands at the next notes until they are all pressed, in any order. */
const waiting=()=>{const n=P.seg.find(x=>!x.st);return n?P.seg.filter(x=>!x.st&&x.t==n.t):[]};
function waitFrame(){
  const g=waiting();
  if(!g.length){
    const k=run, n=P.seg.length, clean=P.seg.filter(x=>!x.slip).length;halt();engrave();
    tell('smsg',`${k.wrong?'':'Perfect! '}${clean} of ${plural(n,'note')} right first time${k.wrong?`, ${plural(k.wrong,'wrong key')}`:''}.`,k.wrong?'':'yes');
    if($('again').checked)begin('play',true);
    return;
  }
  run.pos+=(g[0].t-run.pos)*(still.matches||Math.abs(g[0].t-run.pos)<.01?1:.2);pointer(run.pos);
  run.raf=requestAnimationFrame(waitFrame);
}
function pressWait(m){
  const g=waiting(), fit=g.find(x=>midiN(x)==m), svg=document.querySelector('#score svg');if(!g.length)return;
  flash(m,!!fit);
  if(fit){svg.querySelectorAll('.ghost').forEach(e=>e.remove());mark(fit,'hit');tell('smsg','Take your time');return}
  const n=g.reduce((a,x)=>Math.abs(midiN(x)-m)<Math.abs(midiN(a)-m)?x:a), pl=P.place[n.bar], name=N[SEMI.indexOf(m%12)];
  run.wrong++;n.slip=1;touch();
  ghost(svg,n.h,m,pl.x+n.at/P.len*pl.w+1.9*P.S,pl.row*P.R+btm(n.h,P.S,lines().length>1),P.S);
  tell('smsg',name&&name==nameN(n)?`${name} is right, but play it ${m>midiN(n)?'lower':'higher'}`:`Not ${name||'that black key'}. Try again.`,'no');
}
function sightFrame(){
  if(!run)return;
  if(run.kind=='wait')return waitFrame();
  run.lag=lag()+(delay()-lag())*.03;
  const b=beat(), spb=60/run.bpm, A=run.A, end=run.Z, ahead=b+.12/spb;
  while(run.click<end&&run.click<=ahead){if($('metro').checked&&run.kind!='listen')tick(((run.click%P.per)+P.per)%P.per==0,(run.click-b)*spb);run.click++}
  if(run.kind=='listen')while(run.note<P.seg.length&&P.seg[run.note].t<=ahead){const n=P.seg[run.note++];tone(midiN(n),(n.t-b)*spb,Math.max(.35,n.u/2*spb*1.03),(n.h=='L'&&P.hands.length>1?.62:.9)*(n.at?1:1.12))}
  if(run.kind=='listen')sounding(heardBeat());
  if(b<A&&run.kind=='play')tell('smsg',`Count-in: ${Math.max(1,Math.floor(b-A+P.per)+1)}`);
  else if(run.kind=='play'&&!run.on){run.on=1;tell('smsg','Play')}
  pointer(Math.min(Math.max(heardBeat(),A),end)); // it waits at the first note during the count-in and moves with the click as it is heard
  if(run.kind=='play'&&$('ahead').checked&&b>=A){const now=Math.min(Math.floor(b/P.per),P.bars-1);if(now!=run.dim){run.dim=now;for(const g of document.querySelectorAll('#score [data-b]'))if(+g.dataset.b<=now)g.style.opacity=.06}}
  if(run.kind=='play')for(const n of P.seg)if(!n.st&&(b-n.t)*spb>rules().win+lag())mark(n,'miss');
  if(b<A)run.quiet=now();
  if(run.kind=='play'&&now()-run.quiet>Math.max(10,2*P.per*spb)&&P.seg.some(n=>n.st=='miss')){halt();tell('smsg','Stopped, because no keys were played for a while. Press Start to try again.');return}
  if(b>end+(run.kind=='play'?(rules().win+lag())/spb:0)){
    settle();const k=run;halt();
    if(k.kind=='listen')tell('smsg','Your turn. Press Start when you are ready.');
    else{
      const hit=P.seg.filter(n=>n.st=='hit').length;
      const q=review(), all=hit==P.seg.length&&!k.wrong, good=all&&q.off<=P.seg.length*rules().slack;
      engrave(); // now with names on the missed notes and letters on the ones that were off
      tell('smsg',`${good?'Perfect! ':''}${hit} of ${plural(P.seg.length,'note')} right${k.wrong?`, ${plural(k.wrong,'wrong key')}`:''}.`,good?'yes':'');
      const used=Object.keys(TAGS).filter(x=>P.notes.some(n=>n.tag==x));
      $('report').innerHTML=!hit?'':[
        `<span><b>In time</b> ${hit-q['◂']-q['▸']} of ${hit}${q['◂']||q['▸']?` (${[q['◂']&&q['◂']+' early',q['▸']&&q['▸']+' late'].filter(Boolean).join(', ')})`:''}</span>`,
        `<span><b>Held long enough</b> ${hit-q.S} of ${hit}</span>`,
        k.force?`<span><b>Pressed firmly</b> ${hit-q.Q} of ${hit}</span>`:'',
        used.length?`<small>${used.map(x=>`${x} = ${TAGS[x]}`).join(', ')}</small>`:''].join('');
    }
    if($('again').checked){
      const alone=k.kind=='play'&&!k.used?(k.alone||0)+now()-k.t0:0; // rounds in a row that nobody played
      if(alone>10){tell('smsg','Stopped, because no keys were played for a while. Press Start to try again.');return}
      begin(k.kind,true);run.alone=alone;
    }
    return;
  }
  run.raf=requestAnimationFrame(sightFrame);
}
// Loudspeakers and wireless headphones play the click a little after the screen shows it. The player follows the click, so that delay is taken off.
// The browser's figure can flicker, so it is followed slowly and the line stays steady.
const delay=()=>$('metro').checked&&ac?Math.min(.35,Math.max(0,ac.outputLatency||0)):0;
const lag=()=>run.lag==null?run.lag=delay():run.lag;
const heardBeat=()=>beat()-lag()*run.bpm/60;
// Notes still open that are close enough to now
const within=()=>{const b=heardBeat(), spb=60/run.bpm;return P.seg.filter(x=>!x.st&&Math.abs(x.t-b)*spb<=rules().win)};
function releaseSight(m){
  const n=run&&run.held[m];if(!n)return;
  delete run.held[m];n.len=heardBeat()-n.on;
}
// Looks at each note that was hit: in time, held long enough, pressed firmly.
function review(){
  const k=rules(), hit=P.seg.filter(n=>n.st=='hit'), t={'◂':0,'▸':0,S:0,Q:0};
  for(const n of hit){
    const short=n.len!=null&&n.len<n.u/2*k.hold, soft=n.vel!=null&&n.vel<k.soft;
    if(n.tag)t[n.tag]++;if(short)t.S++;if(soft)t.Q++;
    n.tag=n.tag||(short?'S':soft?'Q':null);
  }
  return {...t,hit:hit.length,off:hit.filter(n=>n.tag).length};
}
function pressSight(m,v){
  if(run&&run.kind=='wait')return pressWait(m);
  if(!run||run.kind!='play')return;
  const b=heardBeat(), spb=60/run.bpm;
  if((b-run.A)*spb<-rules().win)return;
  settle();run.used=1;run.quiet=now();
  const fit=P.tap?within().sort((x,y)=>Math.abs(x.t-b)-Math.abs(y.t-b))[0]:within().find(x=>midiN(x)==m); // the earliest one still open, or for rhythm the nearest
  flash(m,!!fit);
  if(!fit){ // it counts against the note it was meant for: the next one due within a second
    run.wrong++;touch();const aim=P.seg.find(x=>!x.st&&(x.t-b)*spb<=1);if(aim)aim.slip=1;return}
  const off=(b-fit.t)*spb, k=rules();if(off>k.neat){run.late++;fit.tag='▸'}else if(off<-k.neat){run.early++;fit.tag='◂'}
  fit.on=b;run.held[m]=fit;if(v!=null){fit.vel=v;run.force=true}
  mark(fit,'hit');
}

/* ---------- Note stream ---------- */
const ROUND=20;
let F=null;
const fhands=()=>F?F.hands:$('fclef').value=='B'?['R','L']:[$('fclef').value];
function flowStage(){
  const W=$('flow').clientWidth;if(!W)return;
  const hands=fhands(), both=hands.length>1, S=(W<560?9:11)*sized(), x1=both?2*S:1, line=x1+6*S;
  const bot=btm(hands[hands.length-1],S,both);
  $('flow').innerHTML=`<svg height="${rowH(S,both)}" role="img" aria-label="Notes moving in from the right">${staves(hands,S,x1,W-1,0)}<path class="cur" d="M${line} ${2*S}V${bot+2*S}"/><g id="moving"></g></svg>`;
  Object.assign(flowStage,{W,S,both,line,gap:Math.max(90,Math.min(170,W/4),7*S)});
  if(F)F.items.forEach(paint);
}
function paint(n){
  if(!n.el){n.el=document.createElementNS('http://www.w3.org/2000/svg','g')}
  n.el.innerHTML=noteSvg(n,0,btm(n.h,flowStage.S,flowStage.both),flowStage.S);n.el.setAttribute('class',n.st);
  if(n.el.parentNode!=$('moving'))$('moving').append(n.el);
  n.el.setAttribute('transform',`translate(${n.x} 0)`);
}
function flowStop(msg='Press each note on the piano before it reaches the red line.',c=''){if(F)cancelAnimationFrame(F.raf);F=null;document.body.classList.remove('flowing');$('fgo').textContent='Start';tell('fmsg',msg,c);flowStage()}
function flowStart(){
  audio();F={hands:fhands(),near:$('range').value=='near',used:0,idle:0,items:[],made:0,hit:0,wrong:0,missed:[],last:now(),since:now()};flowStage();
  for(let x=flowStage.line+2*flowStage.gap;x<=flowStage.W;x+=flowStage.gap)spawn(x); // no long wait for the first note

  seen=now();seenMode=mode;$('fgo').textContent='Stop';document.body.classList.add('flowing');tell('fmsg',`${ROUND} notes to catch`);resize(zoom);F.raf=requestAnimationFrame(flowFrame);
}
function spawn(x=flowStage.W){
  const h=pick(fhands()), near=F.near, [lo,hi]=h=='R'?(near?[28,35]:[28,39]):(near?[21,28]:[17,28]);
  const d=pickNote(span(lo,hi).map(d=>({h,d})),F.prev).d;
  F.prev=h+d;F.made++;
  const n={h,d,u:2,st:'',x,born:now()};F.items.push(n);paint(n);
}
function flowFrame(){
  if(!F)return;
  const t=now(), dt=Math.min(.1,t-F.last), {W,gap,line,S}=flowStage;F.last=t; // a hidden tab simply pauses
  if(F.idle>=5)return flowStop('Stopped, because no keys were played for a while. Press Start to try again.');
  const last=F.items[F.items.length-1];
  if(F.made<ROUND&&(!last||last.x<=W-gap))spawn();
  for(const n of F.items){
    if(n.st!='miss')n.x-=gap*$('spd').value/60*dt;
    if(!n.st&&n.x<=line){n.st='miss';n.left=1.2;if(F.used){touch();log(n.h,n.d,0,false)}F.idle++;F.since=now();F.missed.push(n);paint(n);tell('fmsg',`Missed ${n.h=='R'?'treble':'bass'} ${nameD(n.d)}`,'no')}
    if(n.st)n.left-=dt;
    n.el.setAttribute('transform',`translate(${n.x} 0)`);
    if(n.st)n.el.setAttribute('opacity',Math.max(0,Math.min(1,n.left*3)));
  }
  F.items=F.items.filter(n=>{const keep=!n.st||n.left>0;if(!keep)n.el.remove();return keep});
  if(F.made==ROUND&&!F.items.length){
    const k=F, miss=[...new Set(k.missed.map(n=>`${n.h=='R'?'treble':'bass'} ${nameD(n.d)}`))];
    return flowStop(`${k.hit==ROUND&&!k.wrong?'Perfect! ':''}${k.hit} of ${ROUND} caught${k.wrong?`, ${plural(k.wrong,'wrong key')}`:''}.${miss.length?` Practise ${miss.slice(0,4).join(', ')}.`:''}`,k.hit==ROUND&&!k.wrong?'yes':'');
  }
  F.raf=requestAnimationFrame(flowFrame);
}
function pressFlow(m){
  const f=F&&F.items.find(x=>!x.st);if(!f)return;
  const want=midiD(f.d), n=N[SEMI.indexOf(m%12)], ok=m==want;
  flash(m,ok);
  F.used=1;F.idle=0;touch();if(ok){f.st='hit';log(f.h,f.d,0,!f.bad,now()-Math.max(f.born,F.since));F.since=now();f.left=.5;F.hit++;paint(f);tell('fmsg',`${F.hit} caught`,'yes')}
  else{F.wrong++;f.bad=1;tell('fmsg',n==nameD(f.d)?`${n} is right, but play it ${m>want?'lower':'higher'}`:`Not ${n||'a black key'}. Try again.`,'no')}
}

/* ---------- Settings and modes ---------- */
/* ---------- Practice log ----------
   One record per day and browser: {day, ms:{mode:milliseconds}, notes:{"R32":[asked, right first time, answer ms, answers timed]}, by:{mode:the same notes for that mode alone}, last}
   base  = what the signed-in Claude account holds, delta = what this browser has not saved there yet (kept in localStorage).
   Without an account (the downloaded file) everything simply stays in delta. */
const dayKey=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fromKey=k=>{const [y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const store={
  read(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},
  write(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}
};
let dev=store.read('nodetraener-dev');if(!dev){dev=Math.random().toString(36).slice(2,8);store.write('nodetraener-dev',dev)}
const LOG='nodetraener-log';
let base={}, delta={}, flight=null, home=null, confirmed=false, writing=false, saveTimer=0;
const num=x=>typeof x=='number'&&isFinite(x)&&x>=0?x:0;
// Everything read back is data, so keep only the shape we know.
function clean(r){
  if(!r||typeof r!='object'||!/^\d{4}-\d\d-\d\d$/.test(r.day))return null;
  const o={day:r.day,ms:{},notes:{},by:{},last:typeof r.last=='string'?r.last:''};
  for(const m of ['single','sight','stream'])if(num(r.ms&&r.ms[m]))o.ms[m]=r.ms[m];
  const tidy=(from,to)=>{for(const k in from||{})if(/^[RL]\d\d[sf]?$/.test(k)&&Array.isArray(from[k]))to[k]=[0,1,2,3].map(i=>num(from[k][i]));return to};
  tidy(r.notes,o.notes);
  if(r.by)for(const m of ['sight','stream'])if(r.by[m])o.by[m]=tidy(r.by[m],{});
  // Records from before the two were kept apart: a day with only one of them is clear anyway.
  const only=Object.keys(o.ms);if(!r.by&&only.length==1&&only[0]!='single')o.by[only[0]]=tidy(r.notes,{});
  return o;
}
function add(a,b){
  if(!a)return clean(b);if(!b)return a;
  const o=clean(a);o.last=b.last||o.last;
  for(const m in b.ms)o.ms[m]=(o.ms[m]||0)+b.ms[m];
  const sum=(x,y)=>{for(const k in y)x[k]=(x[k]||[0,0,0,0]).map((v,i)=>v+y[k][i])};
  sum(o.notes,b.notes);for(const m in b.by||{})sum(o.by[m]=o.by[m]||{},b.by[m]);
  return o;
}
const keep=()=>store.write(LOG,{delta,flight});
{
  const s=store.read(LOG)||{};
  for(const id in s.delta||{}){const r=clean(s.delta[id]);if(r)delta[id]=r}
  if(s.flight&&clean(s.flight.rec))flight={id:s.flight.id,token:String(s.flight.token),rec:clean(s.flight.rec)};
}
const today=()=>{const id=dayKey()+'~'+dev;return delta[id]=delta[id]||{day:dayKey(),ms:{},notes:{},by:{},last:''}};
let seen=0, seenMode='';
// Time counts while something happens: gaps of over a minute are breaks.
// Single notes and "Wait for me" are for calm practice, so they leave no trace in Progress.
const counted=()=>mode=='stream'||mode=='sight'&&!(run&&run.kind=='wait');
function touch(){
  if(!counted())return;
  const t=now(), gap=t-seen;
  if(seenMode==mode&&gap>0&&gap<60){const r=today();r.ms[mode]=(r.ms[mode]||0)+Math.round(gap*1000);later()}
  seen=t;seenMode=mode;
}
function log(h,d,alt,right,sec){
  if(!counted()||mode=='sight'&&P&&P.tap)return; // a rhythm says nothing about knowing the notes
  const r=today(), k=h+d+(alt>0?'s':alt<0?'f':''), by=(r.by=r.by||{})[mode]=r.by[mode]||{};
  for(const o of [r.notes,by]){const n=o[k]=o[k]||[0,0,0,0];n[0]++;if(right){n[1]++;if(sec!=null&&sec<60){n[2]+=Math.round(sec*1000);n[3]++}}}
  later();
}
function later(){keep();clearTimeout(saveTimer);saveTimer=setTimeout(sync,5000)}
async function sync(){
  if(!home||!confirmed||writing)return;
  if(flight){ // a save was cut off: it either landed or goes back in the pile
    if(!(base[flight.id]&&base[flight.id].last==flight.token))delta[flight.id]=add(delta[flight.id],flight.rec);
    flight=null;keep();
  }
  const id=Object.keys(delta)[0];if(!id)return status();
  writing=true;
  const rec=delta[id], token=Math.random().toString(36).slice(2,10), whole=add(base[id],rec);whole.last=token;
  delete delta[id];flight={id,token,rec};keep();
  try{
    await home.doc(id).set(whole);
    base[id]=whole;flight=null;keep();writing=false;
    if(Object.keys(delta).length)sync();else status();
  }catch{
    delta[id]=add(rec,delta[id]);flight=null;keep();writing=false;status('Could not save to your account just now. Your practice is kept in this browser and will be sent later.');
  }
}
let account='wait';
function status(msg){
  $('saved').textContent=msg||(account=='on'?'Signed in with your Claude account. Your practice is saved there, and only you can see it.'
    :account=='wait'?'Looking for your Claude account…'
    :'Not signed in here, so your practice is saved in this browser only.');
}
async function signIn(){
  if(!(self.claude&&claude.use)){account='off';return status()}
  try{
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]), id=db&&user&&await user.id();
    if(!id){account='off';return status()}
    home=db.collection('data/users/'+id);
    const slow=setTimeout(()=>{if(!confirmed)status('Your account is slow to answer. Practice is kept in this browser meanwhile.')},10000);
    home.onSnapshot(s=>{
      const b={};for(const d of s.docs){const r=clean(d.data());if(r)b[d.id]=r}
      if(!writing)base=b;
      if(!s.metadata.fromCache){clearTimeout(slow);if(!confirmed){confirmed=true;account='on';status();sync()}}
      if(mode=='stats')report();
    },()=>{clearTimeout(slow);home=null;account='off';status()});
  }catch{account='off';status()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)sync()});

/* ---------- Progress page ---------- */
// Older records can hold time from Single notes. It is left out here, and so are notes from days with nothing else.
const all=()=>{const o=Object.values(base).slice();for(const id in delta)o.push(delta[id]);if(flight)o.push(flight.rec);
  return o.map(x=>{if(!x.ms.single)return x;const {single,...ms}=x.ms;return {...x,ms,notes:Object.keys(ms).length?x.notes:{}}})};
const only=(rs,m)=>rs.map(x=>({...x,ms:x.ms[m]?{[m]:x.ms[m]}:{},notes:(x.by||{})[m]||{}}));
const mins=r=>Object.values(r.ms).reduce((a,b)=>a+b,0)/60000;
const lasted=m=>m<1&&m>0?'<1 min':m<60?`${Math.round(m)} min`:`${Math.floor(m/60)} h ${Math.round(m%60)} min`;
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return dayKey(d)};
const tally=rs=>{const t=[0,0,0,0];for(const r of rs)for(const k in r.notes)r.notes[k].forEach((v,i)=>t[i]+=v);return t};
const pct=(a,b)=>b?Math.round(a/b*100):null;
/* What each page of Progress says about itself: title, what it shows, what the numbers are made of. */
const RIGHT='"Right first time" means you pressed the right key in time, without a wrong key first. A note you missed counts as not right.';
const ABOUT={
  now:['Overview',()=>'Every note you practise, placed on the staff. The colour shows how often you get it right the first time. Press a note to see its numbers.',p=>`${RIGHT} Strong is 90% or more, Needs work is under 70%, and a note needs at least four tries to get a colour. Covers ${p}.`],
  sides:['Strong and weak',()=>'The three notes you know best, and the three that need the most practice. The buttons take you straight to practising them: white keys in Single notes, sharps and flats in Sight reading.',p=>`Sorted by how often you get each note right first time, among notes you have tried at least four times. Covers ${p}.`],
  notes:['Every note',()=>'All the notes you have played, with the weakest at the top. The bar and the percentage show how often you were right first time.',(p,s)=>`${RIGHT} "8 of 10" means right first time in 8 of 10 tries.${s=='sight'?'':' The seconds are your average time to find the note, measured in Note stream.'} The period you choose here also counts for Overview and Strong and weak.`],
  facts:['Key figures',()=>'This week beside last week, so you can see if you practise more and get better.',(p,s)=>`The time counts only while you play, and breaks of more than a minute are left out. A week runs from Monday to Sunday, so this week is still filling up.${s=='sight'?'':' Time to find a note comes from Note stream.'}`],
  when:['Calendar',()=>'How long you practised each day. The darker the day, the longer you played.',()=>'The time counts only while you play, and breaks of more than a minute are left out.'],
  trend:['Development',()=>'Whether you are getting better, week by week. Each bar is one week, and the newest is on the right.',()=>'Shows the last twelve weeks, starting on Mondays. A week with no bar has no practice in it.']
};
const FROM={all:'Made from Note stream and Sight reading together.',stream:'Made from Note stream only.',sight:'Made from Sight reading only. Rhythm only adds to the time, but not to the notes.'};
let month=null;
const EMPTY=$('empty').textContent;
const noteName=k=>nameD(+k.slice(1,3))+(k[3]=='s'?'♯':k[3]=='f'?'♭':'')+Math.floor(k.slice(1,3)/7);
// the simplest scale that uses a sharp or flat
const scaleWith=k=>{const d=+k.slice(1,3)%7;return k[3]=='s'?(d==3?'G':'D'):d==6?'F':'Bb'};
function report(){
  const src=radio('src'), every=all(), rs=src=='all'?every:only(every,src), byDay={};
  $('mixed').hidden=src=='all'||!every.some(x=>tally([x])[0]>Object.values(x.by||{}).reduce((a,n)=>a+tally([{notes:n}])[0],0));
  for(const r of rs)byDay[r.day]=(byDay[r.day]||0)+mins(r);
  const some=rs.some(r=>mins(r)>0||Object.keys(r.notes).length);
  $('empty').hidden=some;$('empty').textContent=src=='all'?EMPTY:`Nothing from ${src=='stream'?'Note stream':'Sight reading'} here yet. Play a round and it fills in by itself.`;const view=radio('view');for(const v of ['now','sides','facts','notes','trend'])$(v).hidden=!some||v!=view;
  $('when').hidden=view!='when';$('keepbox').hidden=view!='when';
  {const [title,text,made]=ABOUT[view], span={7:'the last 7 days',30:'the last 30 days',all:'all your practice'}[$('period').value];
  $('atitle').textContent=title;$('atext').textContent=text();$('amade').textContent=`${FROM[src]} ${made(span,src)}`;}
  // key figures
  // calendar weeks from Monday, this one beside the last one
  const dow=(new Date().getDay()+6)%7, wk=rs.filter(r=>r.day>=back(dow)), pw=rs.filter(r=>r.day>=back(dow+7)&&r.day<back(dow));
  let run=0;for(let i=byDay[back(0)]?0:1;byDay[back(i)];i++)run++;
  const sum=x=>x.reduce((s,r)=>s+mins(r),0), none='<span class="none">–</span>';
  const date=k=>{const [y,m,d]=k.split('-');return new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short'})};
  const figures=x=>{const a=tally(x);return [sum(x)?lasted(sum(x)):none,`${new Set(x.filter(r=>byDay[r.day]>0).map(r=>r.day)).size} of 7`,a[0]?pct(a[1],a[0])+'%':none,a[3]?(a[2]/a[3]/1000).toFixed(1)+' s':none]};
  const A=figures(wk), B=figures(pw), what=['Practice time','Days practised','Right first time','Time to find a note'].slice(0,src=='sight'?3:4);
  $('facts').innerHTML=`<table><thead><tr><td></td><th scope="col">This week<small>${date(back(dow))} to today</small></th><th scope="col">Last week<small>${date(back(dow+7))} to ${date(back(dow+1))}</small></th></tr></thead><tbody>${what.map((w,i)=>`<tr><th scope="row">${w}</th><td>${A[i]}</td><td>${B[i]}</td></tr>`).join('')}</tbody></table>
    <p>In total you have practised for <b>${lasted(sum(rs))}</b> on <b>${plural(Object.keys(byDay).filter(d=>byDay[d]>0).length,'day')}</b>. ${run?`You are on a run of <b>${plural(run,'day')}</b> in a row.`:'Practise today to start a run of days in a row.'}</p>`;
  // calendar
  const m=month||(month=new Date(new Date().getFullYear(),new Date().getMonth(),1)), y=m.getFullYear(), mo=m.getMonth(), lead=(m.getDay()+6)%7, len=new Date(y,mo+1,0).getDate();
  $('mname').textContent=m.toLocaleDateString('en-GB',{month:'long',year:'numeric'});
  let cells=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<b>${d}</b>`).join('')+'<i></i>'.repeat(lead), tot=0;
  for(let d=1;d<=len;d++){
    const k=dayKey(new Date(y,mo,d)), v=byDay[k]||0;tot+=v;
    cells+=`<div class="${k==dayKey()?'now':''}" style="--p:${v?Math.round(12+38*Math.min(1,v/45)):0}%" title="${k}: ${v?lasted(v):'no practice'}"><span>${d}</span>${v?`<em>${v<60?Math.max(1,Math.round(v))+'m':Math.floor(v/60)+'h'+Math.round(v%60)+'m'}</em>`:''}</div>`;
  }
  $('cal').innerHTML=cells;$('mtotal').textContent=tot?`${lasted(tot)} this month`:'No practice this month';
  $('mnext').disabled=y==new Date().getFullYear()&&mo==new Date().getMonth();
  if(!some)return;
  // twelve weeks, oldest first, weeks start on Monday
  const mon=new Date();mon.setHours(12,0,0,0);mon.setDate(mon.getDate()-(mon.getDay()+6)%7);
  const weeks=[...Array(12)].map((_,i)=>{const s=new Date(mon);s.setDate(s.getDate()-7*(11-i));const e=new Date(s);e.setDate(e.getDate()+7);const w=rs.filter(r=>r.day>=dayKey(s)&&r.day<dayKey(e));return {s,m:sum(w),t:tally(w)}});
  const chart=(title,why,val,txt,max)=>{const vs=weeks.map(val), top=max||Math.max(...vs.map(v=>v||0),.001);
    return `<figure><figcaption>${title}</figcaption><p>${why}</p><div class="cols">${vs.map((v,i)=>{const w=weeks[i].s.toLocaleDateString('en-GB',{day:'numeric',month:'short'});return `<div title="Week from ${w}: ${v==null?'no data':txt(v)}"><small>${v==null?'':txt(v)}</small><u style="height:${v==null?0:Math.max(2,v/top*100)}px"></u><small>${i%3==2?w:''}</small></div>`}).join('')}</div></figure>`};
  $('charts').innerHTML=chart('Minutes practised','Total playing time in the week.',w=>w.m?w.m:null,v=>v<1?'<1':String(Math.round(v)))
    +chart('Right first time','Share of notes you got without a mistake. Higher is better.',w=>pct(w.t[1],w.t[0]),v=>v+'%',100)
    +(src=='sight'?'':chart('Seconds to find a note','Average time from a note is next until you press it, in Note stream. Lower is better.',w=>w.t[3]?w.t[2]/w.t[3]/1000:null,v=>v.toFixed(1)));
  // how each note goes in the chosen period
  const p=$('period').value, from=p=='all'?'':back(+p), n={};
  for(const r of rs)if(r.day>from)for(const k in r.notes)n[k]=(n[k]||[0,0,0,0]).map((v,i)=>v+r.notes[k][i]);
  const share=k=>pct(n[k][1],n[k][0]), many=k=>n[k]&&n[k][0]>=4, side=h=>h=='R'?'treble':'bass';
  const level=(v,min=4)=>!v||v[0]<min?'new':v[1]/v[0]>=.9?'good':v[1]/v[0]>=.7?'mid':'bad';
  const ks=Object.keys(n), good=ks.filter(k=>level(n[k])=='good').sort((a,b)=>share(b)-share(a)||n[b][0]-n[a][0]), bad=ks.filter(k=>many(k)&&level(n[k])!='good').sort((a,b)=>share(a)-share(b)||n[b][0]-n[a][0]);
  const hand=h=>ks.filter(k=>k[0]==h).reduce((a,k)=>a.map((v,i)=>v+n[k][i]),[0,0,0,0]), R=hand('R'), L=hand('L');
  const chip=k=>`<button type="button" class="k-${level(n[k])}" data-k="${k}"><span>${noteName(k)} ${side(k[0])}, ${share(k)}%</span></button>`;
  $('good').innerHTML=good.length?`<div class="chips">${good.slice(0,3).map(chip).join('')}</div>`:'<p>No note is at 90% yet. It takes at least four tries at a note.</p>';
  $('weak').innerHTML=bad.length?`<div class="chips">${bad.slice(0,3).map(chip).join('')}</div>`:`<p>${good.length?'Nothing right now. Try the whole staff or a higher stage.':'Play each note at least four times to see this.'}</p>`;
  const top3=bad.slice(0,3), white=top3.filter(k=>k.length==3), black=top3.find(k=>k.length>3);
  report.drill=white;$('drill').hidden=!white.length;$('drill').textContent=black&&white.length?`Practise ${white.map(noteName).join(' and ')}`:'Practise these';
  report.black=black;$('inscale').hidden=!black;
  if(black){const s=scaleWith(black);$('inscale').textContent=`Practise ${noteName(black)} in ${KEYS[s].name}`}
  // one sentence that sums it up
  const rp=pct(R[1],R[0]), lp=pct(L[1],L[0]), both=R[0]>=8&&L[0]>=8, gap=both?Math.abs(rp-lp):0;
  $('verdict').textContent=[bad.length?`${noteName(bad[0])} in the ${side(bad[0][0])} clef needs the most work: ${share(bad[0])}% right first time.`:good.length?'You are strong on every note you have played enough.':'Keep playing. After four tries at a note, you can see how well you know it.',
    gap>=8?`The ${rp<lp?'treble':'bass'} clef is harder for you than the ${rp<lp?'bass':'treble'} clef.`:both?'The two clefs go about equally well.':''].filter(Boolean).join(' ');
  // the staff with every note coloured by how well it goes
  const W=$('map').clientWidth;
  if(W){
    const S=W<560?7:8, x1=2*S, x0=x1+5*S, dx=(W-x0-4)/12;
    const spot=(h,d,i)=>{const k=h+d, v=n[k], b=btm(h,S,true), y=b-(d-staffOf(h).bottom)*S/2, x=x0+(i+.5)*dx, st=d-staffOf(h).bottom, lv=level(v), w=1.18*S;
      let led='';for(const l of st<=-2?[-2]:st>=10?[10]:[])led+=rule(x-.95*S,b-l*S/2,x+.95*S,b-l*S/2,1.5);
      return `<g data-k="${k}" class="k-${lv}" role="button" tabindex="0" aria-pressed="${report.k==k}" aria-label="${noteName(k)}, ${side(h)} clef, ${v?pct(v[1],v[0])+' percent of '+v[0]:'not played'}"><title>${noteName(k)}: ${v?pct(v[1],v[0])+'%':'not played yet'}</title><rect x="${x-dx/2+1}" y="${b-5.6*S}" width="${dx-2}" height="${9.2*S}" rx="5"/><g style="color:var(--ink)">${led}</g>${glyph(lv=='new'?G.half:G.black,x-w/2,y,S)}<text x="${x}" y="${b+3*S}" fill="var(--ink)">${nameD(d)}</text></g>`};
    $('map').innerHTML=`<svg height="${23*S}" role="group" aria-label="Your notes on the staff">${staves(['R','L'],S,x1,W-2,0)}${span(28,39).map((d,i)=>spot('R',d,i)).join('')}${span(17,28).map((d,i)=>spot('L',d,i)).join('')}</svg>`;
  }
  // a sharp or flat is shown at the place of its note on the staff
  if(report.k&&report.k.length>3){const g=$('map').querySelector(`[data-k="${report.k.slice(0,3)}"]`);if(g){g.classList.replace(g.classList[0],'k-'+level(n[report.k]));g.setAttribute('aria-pressed','true');g.querySelector('text').textContent=noteName(report.k).slice(0,2)}}
  const v=report.k&&n[report.k];
  $('one').innerHTML=!report.k?'':v?`<b>${noteName(report.k)}, ${side(report.k[0])} clef:</b> ${v[1]} of ${v[0]} right first time (${share(report.k)}%)${v[3]?`, found in ${(v[2]/v[3]/1000).toFixed(1)} seconds on average`:''}. ${{good:'You know this one.',mid:'You are on the way.',bad:'Give this one some extra time.',new:'Too few tries to say anything yet.'}[level(v)]}`:`<b>${noteName(report.k)}, ${side(report.k[0])} clef:</b> not played in this period.`;
  // the full list, weakest first, with rarely played notes last
  const row=k=>{const v=n[k];return `<li class="k-${level(v)}"><b>${noteName(k)}</b><span class="track"><u style="width:${share(k)}%"></u></span><span>${share(k)}%</span><small>${v[1]} of ${v[0]}${v[3]?`, ${(v[2]/v[3]/1000).toFixed(1)} s`:''}</small></li>`};
  const list=h=>{const x=ks.filter(k=>k[0]==h).sort((a,b)=>many(b)-many(a)||share(a)-share(b));return x.length?`<ul>${x.map(row).join('')}</ul>`:'<p>No notes here yet.</p>'};
  $('nlist').innerHTML=`<div><h3>Treble clef${rp==null?'':`, ${rp}%`}</h3>${list('R')}</div><div><h3>Bass clef${lp==null?'':`, ${lp}%`}</h3>${list('L')}</div>`;
}
const turn=n=>{month=new Date(month.getFullYear(),month.getMonth()+n,1);report()};
$('mprev').addEventListener('click',()=>turn(-1));$('mnext').addEventListener('click',()=>turn(1));
$('period').addEventListener('change',report);
$('nav').addEventListener('change',()=>{report();document.querySelector('main').scrollTop=0});
const choose=k=>{report.k=report.k==k?null:k;report();const g=$('map').querySelector(`[data-k="${k}"]`);if(g)g.focus({preventScroll:true})};
$('map').addEventListener('click',e=>{const g=e.target.closest('[data-k]');if(g)choose(g.dataset.k)});
// a note in the lists is shown on the staff in Overview
$('sides').addEventListener('click',e=>{const g=e.target.closest('[data-k]');if(g){$('v-now').checked=true;report.k=null;choose(g.dataset.k);$('one').scrollIntoView({block:'nearest'})}});
$('map').addEventListener('keydown',e=>{const g=e.target.closest('[data-k]');if(g&&(e.key=='Enter'||e.key==' ')){e.preventDefault();choose(g.dataset.k)}});
// Carrying practice from the downloaded file to the account page: a file out there, a file in here.
$('out').hidden=!!self.claude; // inside Claude the account keeps it
$('out').addEventListener('click',()=>{
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({noteTrainer:1,days:delta})],{type:'application/json'}));
  a.download=`note-trainer-practice-${dayKey()}.json`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
});
$('in').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  let days;try{days=JSON.parse(await f.text()).days}catch{}
  if(!days||typeof days!='object')return status('That file is not a practice file from the note trainer.');
  if(account=='wait'||(home&&!confirmed))return status('Still connecting to your account. Try again in a moment.');
  let n=0;
  for(const id in days){
    const r=clean(days[id]);if(!r||!/^\d{4}-\d\d-\d\d~\w+$/.test(id)||id.split('~')[1]==dev)continue;
    const big=x=>x?mins(x)+tally([x])[0]:0; // the same day again replaces the older copy, so nothing counts twice
    if(big(r)<=big(home?base[id]:delta[id]))continue;
    if(home){try{await home.doc(id).set(r);base[id]=r;n++}catch{return status('Could not save to your account just now. Try the file again later.')}}
    else{delta[id]=r;n++}
  }
  keep();report();status(n?`Added ${n} ${n==1?'day':'days'} of practice.`:'Everything in that file was already here.');
});
signIn();

/* ---------- Settings and modes ---------- */
const SET=['scale','fing','tune','ahead','pool','rounds','pace','strict','lv','hands','meter','bars','bpm','metro','line','spd','fclef','range','names','sound','look','piano','beatsound'];
const radio=n=>document.querySelector(`[name=${n}]:checked`).value;
// The menu: one card for each mode, with a small picture drawn from the same notes
const CARDS=[
  {m:'single',name:'Single notes',text:'One note at a time, at your own pace. Nothing is counted here.',notes:[['R',32,2,150]]},
  {m:'stream',name:'Note stream',text:'Notes slide in from the right. Press each one before it reaches the red line. Counts in Progress.',notes:[['L',24,2,120],['R',33,2,175],['L',19,2,230]],line:78},
  {m:'sight',name:'Sight reading',text:'A new random piece each time, only the rhythm, or an easy tune you know. With a metronome, for one hand or both. You can hear each piece first.',notes:[['R',28,2,95],['R',30,2,135],['R',32,4,175],['L',21,8,95],['R',31,2,230]],bar:215},
  {m:'stats',name:'Progress',text:'Your practice calendar, how well you know each note, and whether you are getting better.',pic:`<g fill="var(--data)">${[22,34,30,48,44,62,76].map((v,i)=>`<path d="M${34+i*30} ${118-v}h20v${v}h-20z"/>`).join('')}</g>${rule(24,118,246,118,1.3)}`}
];
$('cards').innerHTML=CARDS.map(c=>`<button type="button" data-go="${c.m}"><svg viewBox="0 0 270 ${rowH(7,true)}" aria-hidden="true">${c.pic||staves(['R','L'],7,14,268,0)}${(c.notes||[]).map(([h,d,u,x])=>noteSvg({h,d,u,st:''},x,btm(h,7,true),7)).join('')}${c.bar?rule(c.bar,btm('R',7,true)-28,c.bar,btm('L',7,true),1.2):''}${c.line?`<path class="cur" d="M${c.line} 14V${rowH(7,true)-14}"/>`:''}</svg><strong>${c.name}</strong><span>${c.text}</span></button>`).join('');
$('cards').addEventListener('click',e=>{const b=e.target.closest('button');if(b){show(b.dataset.go);save()}});
/* Today's practice: three timed steps. It never cuts anyone off, it only says when it is time to move on. */
const STEPS=[['Your weak notes',180,'single'],['Note stream',180,'stream'],['One piece in Sight reading',240,'sight']];
let guide=null;
function guiding(){
  if(!guide)return;
  const [name,sec]=STEPS[guide.i], left=Math.ceil(sec-(now()-guide.t0)), last=guide.i==STEPS.length-1;
  const text=left>0?`Step ${guide.i+1} of ${STEPS.length}: ${name}. ${left>60?`${Math.ceil(left/60)} minutes`:left>15?'1 minute':'A few seconds'} left.`:last?'That was today\'s practice. Well done!':`Time for step ${guide.i+2}: ${STEPS[guide.i+1][0]}. Finish what you are doing first.`;
  if($('gtext').textContent!=text)$('gtext').textContent=text;
  $('gnext').textContent=last?'See Progress':'Next step';
}
function guideTo(i){
  guide.i=i;guide.t0=now();$('guide').hidden=false;
  if(i==0){picked=null;$('pool').value='weak';$('rounds').value='0';$('c-both').checked=true}
  guiding();show(STEPS[i][2]);
}
function guideEnd(to){
  $('pool').value=guide.pool;$('rounds').value=guide.rounds;$('c-'+guide.clef).checked=true;
  clearInterval(guide.timer);guide=null;$('guide').hidden=true;show(to);save();
}
$('daily').addEventListener('click',()=>{if(!guide)guide={pool:$('pool').value,rounds:$('rounds').value,clef:radio('clef'),timer:setInterval(guiding,1000)};guideTo(0)});
$('gnext').addEventListener('click',()=>guide.i==STEPS.length-1?guideEnd('stats'):guideTo(guide.i+1));
$('gend').addEventListener('click',()=>guideEnd('menu'));
$('home').addEventListener('click',()=>{show('menu');save()});
const save=()=>{if(guide)return;try{const s={clef:radio('clef'),mode,zoom};for(const i of SET)s[i]=$(i).type=='checkbox'?$(i).checked:$(i).value;localStorage.setItem('nodetraener',JSON.stringify(s))}catch{}};
const names=()=>$('keys').classList.toggle('hide',!$('names').checked);
const paper=()=>{document.documentElement.dataset.look=$('look').value;document.body.classList.toggle('nopiano',!$('piano').checked)};
// The piece settings are folded away where they would push the music off the screen.
const roomy=()=>railed.matches||innerWidth>900&&innerHeight>=860;
const railed=matchMedia('(min-width:1000px) and (min-height:560px)'), RAILS=[['sset','single'],['piece','sight'],['fset','stream']].map(([i,s])=>({el:$(i),sec:$(s),spot:$(i).parentNode.insertBefore(document.createComment(i),$(i))}));
function dock(){
  document.body.classList.toggle('railed',railed.matches);
  for(const {el,sec,spot} of RAILS){el.classList.toggle('rail',railed.matches);if(el.id=='piece')el.classList.toggle('tools',!railed.matches);if(railed.matches)sec.prepend(el);else spot.after(el)}
  fold(roomy());
}
/* Each setting in the side menu is a row with its name and what is chosen. The real fields stay behind it and hold the value. */
const NAMED={from:'First bar',to:'Last bar'}, OPTS=[];
for(const {el} of RAILS)for(const f of el.querySelectorAll('select,input')){
  const b=document.createElement('button'), lab=f.closest('label');b.type='button';b.className='opt';b.dataset.for=f.id;b.title=lab.title;
  b.innerHTML=`<span>${NAMED[f.id]||lab.firstChild.textContent.trim()||lab.textContent.trim()}</span><em></em>`;
  if(f.tagName=='SELECT'){b.setAttribute('aria-haspopup','listbox');b.setAttribute('aria-expanded',false)}
  el.insertBefore(b,f.id=='to'?lab.nextSibling.nextSibling:lab);OPTS.push([b,f]);
}
function rows(){for(const [b,f] of OPTS){const on=f.checked, sel=f.tagName=='SELECT';b.disabled=f.disabled;b.lastChild.textContent=sel?(f.selectedOptions[0]||{}).textContent||'':on?'On':'Off';if(!sel){b.setAttribute('aria-pressed',on);b.classList.toggle('off',!on)}}}
let opened=null;
function flyShut(back){if(!opened)return;$('fly').hidden=true;opened.setAttribute('aria-expanded',false);if(back)opened.focus();opened=null}
function flyOpen(b,f){
  flyShut();opened=b;b.setAttribute('aria-expanded',true);const fly=$('fly');
  fly.className=f.id=='from'||f.id=='to'?'num':'';fly.setAttribute('aria-label',b.firstChild.textContent);fly.innerHTML='';
  let group=null;
  for(const o of f.options){
    const g=o.parentNode.tagName=='OPTGROUP'?o.parentNode:null;if(g&&g!=group){const h=document.createElement('b');h.textContent=g.label;fly.append(h)}group=g;
    const c=document.createElement('button');c.type='button';c.setAttribute('role','option');c.setAttribute('aria-selected',o.selected);c.textContent=o.textContent;
    c.onclick=()=>{flyShut(true);if(!o.selected){f.value=o.value;f.dispatchEvent(new Event('change'))}rows()};fly.append(c);
  }
  fly.hidden=false;const p=b.getBoundingClientRect();
  fly.style.left=p.right+8+'px';fly.style.top=Math.max(8,Math.min(p.top-8,innerHeight-fly.offsetHeight-8))+'px';
  (fly.querySelector('[aria-selected=true]')||fly.querySelector('button')).focus({preventScroll:true});
}
for(const [b,f] of OPTS)b.addEventListener('click',()=>{if(f.tagName!='SELECT'){f.checked=!f.checked;f.dispatchEvent(new Event('change'));rows()}else if(opened==b)flyShut();else flyOpen(b,f)});
$('fly').addEventListener('keydown',e=>{
  const all=[...$('fly').querySelectorAll('button')], i=all.indexOf(document.activeElement), wideBy=$('fly').className?4:1, to={ArrowDown:i+wideBy,ArrowUp:i-wideBy,ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:all.length-1}[e.key];
  if(e.key=='Escape'||e.key=='Tab'){e.preventDefault();flyShut(true)}
  else if(to!=null){e.preventDefault();if(all[to])all[to].focus()}
  if(e.key!='Enter'&&e.key!=' ')e.stopPropagation();
});
addEventListener('pointerdown',e=>{if(opened&&!e.target.closest('#fly,.opt'))flyShut()});
addEventListener('resize',()=>flyShut());for(const e of ['wheel','touchmove'])document.querySelector('main').addEventListener(e,()=>flyShut(),{passive:true});
railed.addEventListener('change',()=>{dock();resize(zoom)});

const fold=open=>{$('piece').hidden=!open;$('open').setAttribute('aria-expanded',open)};dock();
rows();
const LONG={R:'right hand',L:'left hand',B:'both hands'};
// On a phone 88 keys are too thin to hit, so the keyboard zooms in on the notes in use. The rest is a swipe away.
function fit(){
  const ks=$('keys');if(innerWidth>640){ks.style.width='';return}
  const span=(hs,f)=>{const a=hs.map(f);return [Math.min(...a.map(x=>x[0])),Math.max(...a.map(x=>x[1]))]};
  const c=radio('clef'), lv=+$('lv').value, h=$('hands').value;
  const [lo,hi]=mode=='sight'&&TUNES[$('tune').value]?[h=='R'?28:21,h=='L'?26:33]:mode=='sight'?span(h=='B'?['R','L']:[h],x=>x=='L'&&lv==6?[17,28]:rangeOf(x,lv))
    :mode=='stream'?span(fhands(),x=>$('range').value=='near'?(x=='R'?[28,35]:[21,28]):(x=='R'?[28,39]:[17,28]))
    :c=='treble'?[28,39]:c=='bass'?[17,28]:[17,39];
  const n=Math.max(12,hi-lo+2);
  ks.style.width=52/n*100+'%';$('kb').scrollLeft=((lo+hi)/2+.5-n/2-5)/52*ks.offsetWidth;
}
const labels=()=>{$('bpmo').value=$('bpm').value+' BPM';$('spdo').value=$('spd').value+' notes/min';const k=$('tune').value, tune=TUNES[k], hand=LONG[$('hands').value];
  for(const i of ['lv','meter','bars'])$(i).disabled=!!tune;$('hands').disabled=k=='rhythm';$('scale').disabled=!!tune||k=='rhythm';$('pace').disabled=k=='rhythm';$('fresh').disabled=!!tune;
  $('open').textContent=tune?`${tune.name}, ${hand}`:k=='rhythm'?`Rhythm, stage ${$('lv').value}, ${$('bars').value} bars`:`Stage ${$('lv').value}, ${hand}, ${$('bars').value} bars${KEYS[$('scale').value]?', '+KEYS[$('scale').value].name:''}`;rows()};
function show(m){
  halt();if(F)cancelAnimationFrame(F.raf);F=null;document.body.classList.remove('flowing');clearTimeout(timer);clear();mode=m;flyShut();
  for(const s of ['menu','single','sight','stream','stats'])$(s).hidden=s!=m;
  document.body.classList.toggle('reading',m=='stats');document.body.classList.toggle('atmenu',m=='menu');seenMode='';
  for(const i of document.querySelectorAll('[name=mode]'))i.checked=i.value==m;
  const seat={single:document.querySelector('#single .tools'),sight:document.querySelector('#sight .tools'),stream:document.querySelector('#stream .tools')}[m];panel(false);
  if(seat)seat.prepend($('plug'));else document.querySelector('header').insertBefore($('plug'),$('mbox'));
  if(m=='menu')$('setslot').append($('setup'));else document.querySelector('footer').prepend($('setup'));
  document.querySelector('main').scrollTop=0;
  if(m=='stats')report();
  fit();if(m=='sight')fold(roomy());
  if(m=='single')newRound();
  if(m=='sight'){if(P){engrave();tell('smsg',ready())}else newPiece()}
  if(m=='stream')flowStop();
}
$('modes').addEventListener('change',()=>{show(radio('mode'));save()});
for(const i of ['look','piano'])$(i).addEventListener('change',()=>{save();paper()});
$('beatsound').addEventListener('change',()=>{save();tryBeat()});$('trybeat').addEventListener('click',()=>tryBeat());
$('clefs').addEventListener('change',()=>{save();fit();newRound()});
for(const i of ['pool','rounds'])$(i).addEventListener('change',()=>{if(i=='pool')picked=null;save();newRound()});
$('inscale').addEventListener('click',()=>{const k=report.black;$('tune').value='random';$('scale').value=scaleWith(k);if($('hands').value!='B')$('hands').value=k[0];{const d=+k.slice(1,3),[lo,hi]=RANGE[k[0]][3];$('lv').value=Math.max(+$('lv').value,d>=lo&&d<=hi?3:4)}labels();show('sight');for(let i=0;i<60;i++){newPiece();if(P.real.some(n=>n.h==k[0]&&n.d==+k.slice(1,3)&&n.alt))break}save()});
$('drill').addEventListener('click',()=>{picked=report.drill.slice();$('pool').value='weak';$('c-both').checked=true;show('single');save()});
$('names').addEventListener('change',()=>{save();names()});
for(const i of ['metro','sound'])$(i).addEventListener('change',save);
for(const i of ['tune','lv','scale','hands','meter','bars'])$(i).addEventListener('change',()=>{save();labels();fit();newPiece()});
const idle=()=>{save();rows();if(!P)return;halt();P.notes.forEach(n=>{n.st='';n.tag=null});engrave();$('report').textContent='';tell('smsg',ready())};
for(const i of ['strict','pace','ahead','fing'])$(i).addEventListener('change',idle);
for(const i of ['from','to'])$(i).addEventListener('change',()=>{if(+$('from').value>+$('to').value)$(i=='from'?'to':'from').value=$(i).value;idle()});
for(const i of ['fclef','range'])$(i).addEventListener('change',()=>{save();fit();if(F)tell('fmsg','Your choice counts from the next round.');else flowStop()});
$('bpm').addEventListener('input',()=>{labels();save();if(run){run.b0=beat();run.t0=now();run.bpm=+$('bpm').value}});
$('spd').addEventListener('input',()=>{labels();save()});
$('fresh').addEventListener('click',newPiece);$('open').addEventListener('click',()=>fold($('piece').hidden));
for(const [i,k] of [['play','play'],['listen','listen']])$(i).addEventListener('click',()=>{const same=run&&(run.kind=='wait'?'play':run.kind)==k;halt();if(same){P.notes.forEach(n=>{n.st='';n.tag=null});engrave();tell('smsg',ready())}else begin(k)});
$('smaller').addEventListener('click',()=>step(-1));$('bigger').addEventListener('click',()=>step(1));
$('fgo').addEventListener('click',()=>F?flowStop():flowStart());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&run){halt();tell('smsg','Stopped. Press Start to play again.')}});
let wide=0, high=0;
const ro=new ResizeObserver(()=>{const m=document.querySelector('main'), w=m.clientWidth, h=m.clientHeight, same=w==wide;m.style.setProperty('--mh',h-20+'px');if(same&&h==high)return;wide=w;high=h;if(same){if(mode=='single'||mode=='stream')resize(zoom);return}fit();if(mode=='single'&&q)redraw();if(mode=='sight')engrave();if(mode=='stream')resize(zoom);if(mode=='stats')report()});
ro.observe(document.querySelector('main'));
try{const s=JSON.parse(localStorage.getItem('nodetraener'));if(s){
  if($('c-'+s.clef))$('c-'+s.clef).checked=true;
  for(const i of SET)if(s[i]!=null){if($(i).type=='checkbox')$(i).checked=s[i];else{const was=$(i).value;$(i).value=s[i];if(!$(i).value)$(i).value=was}}
  if(SIZES.includes(s.zoom))zoom=s.zoom;
  if($('m-'+s.mode))mode=s.mode;
}}catch{}
// On its own web address the page looks for a newer version each minute and switches when it does not disturb.
const own=(document.currentScript&&document.currentScript.src||'').split('/').pop();
const free=()=>!run&&!F&&!guide&&(document.hidden||mode=='menu'||mode=='stats'||now()-seen>60);
async function refresh(){
  try{
    const v=await (await fetch('version.json?'+Date.now(),{cache:'no-store'})).json();
    if(typeof v.app!='string'||v.app==own||!free())return;
    if(/last-good/.test(location.pathname)){if(v.app!=sessionStorage.getItem('nodetraener-failed'))location.replace('./');return}
    const tried=JSON.parse(sessionStorage.getItem('nodetraener-try')||'{}');
    if(tried.app==v.app&&Date.now()-tried.at<300000)return; // the host still hands out the old page, so wait
    sessionStorage.setItem('nodetraener-try',JSON.stringify({app:v.app,at:Date.now()}));
    location.reload();
  }catch{}
}
if(own&&!self.claude&&/^http/.test(location.protocol)){setInterval(refresh,60000);document.addEventListener('visibilitychange',refresh)}
const lined=()=>document.body.classList.toggle('noline',!$('line').checked);$('line').addEventListener('change',()=>{lined();save()});lined();loadGrand();
resize(zoom);
paper();names();labels();show(mode);
}

document.documentElement.dataset.started='yes';
